-- Smoke tests for 0001_identity_and_customer_account.sql.
-- Run on a disposable database. All inserted data is rolled back.
BEGIN;

DO $test$
DECLARE
  test_user_id uuid := gen_random_uuid();
  test_tenant_id uuid := gen_random_uuid();
  health_consent_id uuid := gen_random_uuid();
  nutrition_consent_id uuid := gen_random_uuid();
  test_grant_id uuid;
  rejected_wrong_consent boolean := false;
BEGIN
  IF to_regclass('public.platform_users') IS NULL
     OR to_regclass('public.customer_profiles') IS NULL
     OR to_regclass('public.tenant_customer_grants') IS NULL THEN
    RAISE EXCEPTION 'Core account tables are missing';
  END IF;

  IF to_regprocedure('app.current_user_id()') IS NULL THEN
    RAISE EXCEPTION 'app.current_user_id() is missing';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_class
    WHERE oid = 'public.customer_profiles'::regclass
      AND relrowsecurity
  ) THEN
    RAISE EXCEPTION 'Row-level security is not enabled on customer_profiles';
  END IF;

  INSERT INTO platform_users(id, display_name)
  VALUES (test_user_id, 'Migration test user');

  INSERT INTO tenants(id, name, slug)
  VALUES (test_tenant_id, 'Migration test tenant', 'migration-test-' || test_tenant_id::text);

  INSERT INTO consent_records(
    id, user_id, purpose, policy_version, consent_text_version, granted_at, method
  ) VALUES
    (health_consent_id, test_user_id, 'health_special_category', 'test-v1', 'test-v1', now(), 'web_checkbox'),
    (nutrition_consent_id, test_user_id, 'nutrition_profile', 'test-v1', 'test-v1', now(), 'web_checkbox');

  INSERT INTO tenant_customer_grants(tenant_id, user_id, scope, consent_record_id)
  VALUES (test_tenant_id, test_user_id, 'allergy_safety', health_consent_id)
  RETURNING id INTO test_grant_id;

  BEGIN
    INSERT INTO tenant_customer_grants(tenant_id, user_id, scope, consent_record_id)
    VALUES (test_tenant_id, test_user_id, 'allergy_safety', nutrition_consent_id);
  EXCEPTION WHEN raise_exception THEN
    rejected_wrong_consent := true;
  END;

  IF NOT rejected_wrong_consent THEN
    RAISE EXCEPTION 'Allergy grant accepted the wrong consent purpose';
  END IF;

  UPDATE consent_records
  SET withdrawn_at = now()
  WHERE id = health_consent_id;

  IF NOT EXISTS (
    SELECT 1
    FROM tenant_customer_grants
    WHERE id = test_grant_id
      AND revoked_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Withdrawing consent did not revoke the dependent restaurant grant';
  END IF;
END;
$test$;

ROLLBACK;
