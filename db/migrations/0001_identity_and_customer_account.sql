-- EmPolezno customer identity and account schema (PostgreSQL 15+).
-- Initial draft only: test on a disposable DB before production.
CREATE SCHEMA IF NOT EXISTS app;
CREATE TABLE tenants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL, slug text NOT NULL UNIQUE, primary_domain text UNIQUE,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','suspended','closed')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE platform_users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 display_name text, status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','blocked','deletion_requested','deleted')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE auth_identities (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 method text NOT NULL CHECK(method IN ('phone','email')),
 identifier_normalized text NOT NULL, verified_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(method,identifier_normalized), UNIQUE(user_id,method,identifier_normalized)
);
CREATE INDEX auth_identities_user_idx ON auth_identities(user_id);

-- Server-only. Store a keyed digest of the OTP, never the clear-text code.
CREATE TABLE auth_challenges (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 method text NOT NULL CHECK(method IN ('phone','email')),
 identifier_normalized text NOT NULL,
 purpose text NOT NULL CHECK(purpose IN ('register','login','add_identity','change_identity','recovery')),
 code_digest bytea NOT NULL, expires_at timestamptz NOT NULL,
 attempts smallint NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 10),
 max_attempts smallint NOT NULL DEFAULT 5 CHECK(max_attempts BETWEEN 1 AND 10),
 requested_at timestamptz NOT NULL DEFAULT now(), consumed_at timestamptz,
 request_ip_digest bytea, CHECK(expires_at > requested_at)
);
CREATE INDEX auth_challenges_lookup_idx ON auth_challenges(method,identifier_normalized,purpose,requested_at DESC);
CREATE TABLE auth_sessions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 token_digest bytea NOT NULL UNIQUE, created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL, last_seen_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz, user_agent_digest bytea, ip_digest bytea,
 CHECK(expires_at > created_at)
);
CREATE INDEX auth_sessions_user_idx ON auth_sessions(user_id,expires_at);
CREATE TABLE tenant_memberships (
 tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 role text NOT NULL CHECK(role IN ('owner','manager','kitchen_staff','courier','support')),
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(tenant_id,user_id)
);
CREATE TABLE consent_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 purpose text NOT NULL CHECK(purpose IN ('account','order_fulfilment','nutrition_profile','health_special_category','marketing','cross_tenant_profile_sharing')),
 policy_version text NOT NULL, consent_text_version text NOT NULL,
 granted_at timestamptz, withdrawn_at timestamptz,
 method text NOT NULL CHECK(method IN ('web_checkbox','e_signature','paper','other')),
 source_tenant_id uuid REFERENCES tenants(id) ON DELETE SET NULL, evidence_digest bytea,
 created_at timestamptz NOT NULL DEFAULT now(), CHECK(withdrawn_at IS NULL OR granted_at IS NOT NULL), UNIQUE(id,user_id)
);
CREATE TABLE customer_profiles (
 user_id uuid PRIMARY KEY REFERENCES platform_users(id) ON DELETE CASCADE,
 age_years smallint CHECK(age_years BETWEEN 18 AND 100),
 sex_for_formula text CHECK(sex_for_formula IN ('female','male','not_provided')),
 height_cm numeric(5,2) CHECK(height_cm BETWEEN 120 AND 230),
 activity_level text CHECK(activity_level IN ('low','light','moderate','high','very_high')),
 goal text CHECK(goal IN ('lose','maintain','gain')),
 goal_pace text CHECK(goal_pace IN ('gentle','moderate')),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE profile_measurements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 metric text NOT NULL CHECK(metric IN ('weight_kg','height_cm')), value numeric(7,2) NOT NULL CHECK(value>0),
 measured_at timestamptz NOT NULL DEFAULT now(), note text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX profile_measurements_history_idx ON profile_measurements(user_id,measured_at DESC);
CREATE TABLE customer_allergies (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 allergen_name text NOT NULL, notes text, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,allergen_name)
);
CREATE TABLE customer_preferences (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 preference_key text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,preference_key)
);
CREATE TABLE tenant_customer_grants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 scope text NOT NULL CHECK(scope IN ('order_contact','allergy_safety','nutrition_profile')),
 consent_record_id uuid NOT NULL, granted_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz,
 FOREIGN KEY(consent_record_id,user_id) REFERENCES consent_records(id,user_id)
);
CREATE INDEX tenant_customer_grants_idx ON tenant_customer_grants(tenant_id,user_id,scope) WHERE revoked_at IS NULL;

-- Only an active consent for the matching purpose may create a restaurant grant.
CREATE OR REPLACE FUNCTION app.validate_customer_grant_consent()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE consent_purpose text;
DECLARE consent_granted timestamptz;
DECLARE consent_withdrawn timestamptz;
BEGIN
 SELECT purpose, granted_at, withdrawn_at
 INTO consent_purpose, consent_granted, consent_withdrawn
 FROM consent_records
 WHERE id = NEW.consent_record_id AND user_id = NEW.user_id;

 IF consent_granted IS NULL OR consent_withdrawn IS NOT NULL THEN
   RAISE EXCEPTION 'A current consent record is required for this grant';
 END IF;

 IF NEW.scope = 'allergy_safety' AND consent_purpose <> 'health_special_category' THEN
   RAISE EXCEPTION 'Allergy sharing requires health special-category consent';
 END IF;
 IF NEW.scope = 'nutrition_profile' AND consent_purpose <> 'nutrition_profile' THEN
   RAISE EXCEPTION 'Nutrition profile sharing requires nutrition profile consent';
 END IF;
 IF NEW.scope = 'order_contact' AND consent_purpose <> 'order_fulfilment' THEN
   RAISE EXCEPTION 'Order contact sharing requires order fulfilment consent';
 END IF;
 RETURN NEW;
END;
$$;

CREATE TRIGGER validate_customer_grant_consent
BEFORE INSERT OR UPDATE OF consent_record_id, user_id, scope
ON tenant_customer_grants
FOR EACH ROW EXECUTE FUNCTION app.validate_customer_grant_consent();

-- Withdrawing consent revokes every active restaurant grant created from it.
-- Revocation itself must not re-run the consent-validation trigger above.
CREATE OR REPLACE FUNCTION app.revoke_customer_grants_after_consent_change()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.withdrawn_at IS NOT NULL OR NEW.granted_at IS NULL THEN
   UPDATE tenant_customer_grants
   SET revoked_at = COALESCE(NEW.withdrawn_at, now())
   WHERE consent_record_id = NEW.id
     AND revoked_at IS NULL;
 END IF;
 RETURN NEW;
END;
$$;

CREATE TRIGGER revoke_customer_grants_after_consent_change
AFTER UPDATE OF granted_at, withdrawn_at ON consent_records
FOR EACH ROW
WHEN (
  (NEW.granted_at IS NULL OR NEW.withdrawn_at IS NOT NULL)
  AND (
    OLD.granted_at IS DISTINCT FROM NEW.granted_at
    OR OLD.withdrawn_at IS DISTINCT FROM NEW.withdrawn_at
  )
)
EXECUTE FUNCTION app.revoke_customer_grants_after_consent_change();
CREATE TABLE nutrition_assessments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 formula_key text NOT NULL, formula_version text NOT NULL, inputs_snapshot jsonb NOT NULL,
 estimated_maintenance_kcal integer, target_kcal integer, protein_g numeric(7,2), fat_g numeric(7,2), carbs_g numeric(7,2),
 explanation text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE meal_plans (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 title text NOT NULL, start_date date NOT NULL, end_date date NOT NULL,
 assessment_id uuid REFERENCES nutrition_assessments(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(end_date>=start_date)
);
CREATE TABLE meal_plan_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), meal_plan_id uuid NOT NULL REFERENCES meal_plans(id) ON DELETE CASCADE,
 planned_for date NOT NULL, meal_type text NOT NULL CHECK(meal_type IN ('breakfast','lunch','dinner','snack')),
 tenant_id uuid REFERENCES tenants(id) ON DELETE SET NULL, dish_id uuid, dish_snapshot jsonb NOT NULL, position smallint NOT NULL DEFAULT 0
);
CREATE TABLE food_diary_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 eaten_at timestamptz NOT NULL, meal_type text NOT NULL CHECK(meal_type IN ('breakfast','lunch','dinner','snack')),
 source text NOT NULL CHECK(source IN ('manual','meal_plan','order')), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE food_diary_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entry_id uuid NOT NULL REFERENCES food_diary_entries(id) ON DELETE CASCADE,
 name_snapshot text NOT NULL, portion_g numeric(8,2), calories_kcal numeric(8,2), protein_g numeric(8,2),
 fat_g numeric(8,2), carbs_g numeric(8,2),
 consumed_fraction numeric(4,3) NOT NULL DEFAULT 1 CHECK(consumed_fraction BETWEEN 0 AND 1)
);
CREATE TABLE customer_orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
 customer_user_id uuid NOT NULL REFERENCES platform_users(id), order_number text NOT NULL,
 status text NOT NULL CHECK(status IN ('pending','confirmed','preparing','ready','courier_assigned','in_delivery','delivered','cancelled','refunded')),
 currency char(3) NOT NULL DEFAULT 'RUB', subtotal_minor bigint NOT NULL CHECK(subtotal_minor>=0),
 delivery_minor bigint NOT NULL DEFAULT 0 CHECK(delivery_minor>=0), total_minor bigint NOT NULL CHECK(total_minor>=0),
 payment_method text CHECK(payment_method IN ('cash_on_delivery','card','sbp')),
 payment_status text NOT NULL DEFAULT 'pending' CHECK(payment_status IN ('pending','authorized','paid','failed','refunded','partially_refunded')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,order_number)
);
CREATE INDEX customer_orders_user_history_idx ON customer_orders(customer_user_id,created_at DESC);
CREATE INDEX customer_orders_tenant_history_idx ON customer_orders(tenant_id,created_at DESC);
CREATE TABLE customer_order_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES customer_orders(id) ON DELETE CASCADE,
 dish_id uuid, dish_name_snapshot text NOT NULL, portion_snapshot text,
 ingredients_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb, allergens_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb,
 nutrition_snapshot jsonb, unit_price_minor bigint NOT NULL CHECK(unit_price_minor>=0),
 quantity integer NOT NULL CHECK(quantity>0), line_total_minor bigint NOT NULL CHECK(line_total_minor>=0)
);
CREATE TABLE order_status_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES customer_orders(id) ON DELETE CASCADE,
 status text NOT NULL, message text, actor_user_id uuid REFERENCES platform_users(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_status_events_idx ON order_status_events(order_id,created_at);

-- Server sets app.user_id only after validating the signed session. Use a non-owner,
-- non-BYPASSRLS application DB role in production. Context never comes from browser input.
CREATE OR REPLACE FUNCTION app.current_user_id() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('app.user_id',true),'')::uuid
$$;
CREATE OR REPLACE FUNCTION app.is_tenant_member(target_tenant uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER AS $$
 SELECT EXISTS(SELECT 1 FROM tenant_memberships tm WHERE tm.tenant_id=target_tenant AND tm.user_id=app.current_user_id())
$$;

ALTER TABLE platform_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_allergies ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_customer_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrition_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_diary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_self ON platform_users USING(id=app.current_user_id()) WITH CHECK(id=app.current_user_id());
CREATE POLICY identity_self ON auth_identities USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY session_self ON auth_sessions USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY membership_self ON tenant_memberships USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY consent_self ON consent_records USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY profile_self ON customer_profiles
 USING(
   user_id=app.current_user_id()
   OR EXISTS(
     SELECT 1 FROM tenant_customer_grants g
     WHERE g.user_id=customer_profiles.user_id
       AND g.scope='nutrition_profile'
       AND g.revoked_at IS NULL
       AND app.is_tenant_member(g.tenant_id)
   )
 )
 WITH CHECK(user_id=app.current_user_id());
CREATE POLICY measurement_self ON profile_measurements USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY allergy_access ON customer_allergies USING(
 user_id=app.current_user_id() OR EXISTS(SELECT 1 FROM tenant_customer_grants g WHERE g.user_id=customer_allergies.user_id AND g.scope='allergy_safety' AND g.revoked_at IS NULL AND app.is_tenant_member(g.tenant_id))
) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY preference_self ON customer_preferences USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY grants_access ON tenant_customer_grants USING(user_id=app.current_user_id() OR app.is_tenant_member(tenant_id)) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY assessment_self ON nutrition_assessments USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY meal_plan_self ON meal_plans USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY diary_self ON food_diary_entries USING(user_id=app.current_user_id()) WITH CHECK(user_id=app.current_user_id());
CREATE POLICY diary_items_self ON food_diary_items USING(EXISTS(SELECT 1 FROM food_diary_entries e WHERE e.id=entry_id AND e.user_id=app.current_user_id())) WITH CHECK(EXISTS(SELECT 1 FROM food_diary_entries e WHERE e.id=entry_id AND e.user_id=app.current_user_id()));
CREATE POLICY meal_plan_items_self ON meal_plan_items USING(EXISTS(SELECT 1 FROM meal_plans p WHERE p.id=meal_plan_id AND p.user_id=app.current_user_id())) WITH CHECK(EXISTS(SELECT 1 FROM meal_plans p WHERE p.id=meal_plan_id AND p.user_id=app.current_user_id()));
CREATE POLICY order_access ON customer_orders USING(customer_user_id=app.current_user_id() OR app.is_tenant_member(tenant_id)) WITH CHECK(customer_user_id=app.current_user_id() OR app.is_tenant_member(tenant_id));
CREATE POLICY order_item_access ON customer_order_items USING(EXISTS(SELECT 1 FROM customer_orders o WHERE o.id=order_id AND (o.customer_user_id=app.current_user_id() OR app.is_tenant_member(o.tenant_id)))) WITH CHECK(EXISTS(SELECT 1 FROM customer_orders o WHERE o.id=order_id AND (o.customer_user_id=app.current_user_id() OR app.is_tenant_member(o.tenant_id))));
CREATE POLICY order_event_access ON order_status_events USING(EXISTS(SELECT 1 FROM customer_orders o WHERE o.id=order_id AND (o.customer_user_id=app.current_user_id() OR app.is_tenant_member(o.tenant_id)))) WITH CHECK(EXISTS(SELECT 1 FROM customer_orders o WHERE o.id=order_id AND app.is_tenant_member(o.tenant_id)));

-- auth_challenges remains server-only: grant access only to a restricted auth-service DB role.
