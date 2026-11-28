# Authentication and customer data model

## Approved registration choice

Registration and sign-in support **both phone number and email**. The intended first release is passwordless: a one-time verification code is delivered through the selected channel.

- Phone: normalize to E.164, send SMS OTP, verify, then create/sign in to the matching platform account.
- Email: normalize address, send an email OTP or single-use verification link, verify, then create/sign in to the matching account.
- One platform account may link both verified identities.
- Adding a second identity requires an authenticated session and fresh proof of control of that channel. Never merge accounts solely because unverified contact details match.
- If an email and phone already point to different accounts, do not auto-merge. Provide a secure recovery/merge flow.
- Responses should not disclose whether an unauthenticated phone/email already has an account.

## OTP and session security

- Generate codes using a cryptographically secure random generator.
- Store only a keyed digest/HMAC of the code, never the clear-text code.
- Suggested starting policy: 6-digit code, 5-minute lifetime, no more than 5 verification attempts, resend cooldown and per-target/IP rate limits. Final settings must be threat-modelled and configurable.
- Invalidate previous active codes after successful verification and prevent replay.
- Do not put OTP codes, session tokens or full addresses in logs.
- Store session tokens as hashes; issue them in Secure, HttpOnly, SameSite cookies; support revocation and log-out of all sessions.
- Require recent verification before adding/removing login methods, exporting data or sensitive profile changes.
- Staff and restaurant-owner accounts need stronger authentication and role checks.
- Apply anti-automation controls, monitoring, alerting and account recovery.

## Account and access model

- One `platform_users` row represents one person.
- One or more `auth_identities` rows connect verified phone/email identities to that person.
- `auth_challenges` is server-only. Browser code cannot read challenge digests.
- The profile, measurements, allergies, preferences, consents, nutrition assessments, plans and food diary belong to the customer, not an individual restaurant.
- Orders include `tenant_id` and `customer_user_id`, and preserve a snapshot of menu item name, ingredients, allergens, portion and nutrition at purchase time.
- The unified customer account can show orders from several restaurants. Restaurant staff can only read orders belonging to their tenant.
- Profile data is private by default. Share only necessary contact or food-safety data with a restaurant for a specific purpose after an explicit, recorded consent. Food diary entries are never visible to restaurant staff by default.

## Database migration

Initial PostgreSQL schema: `db/migrations/0001_identity_and_customer_account.sql`.

It defines platform users, verified identities, OTP challenges, sessions, tenant memberships, purpose-specific grants, consent records, customer profiles and measurements, allergies/preferences, nutrition assessments, meal plans, food diary, tenant-scoped orders, item snapshots, status history and initial row-level security policies.

This is an initial schema draft. Apply it only to a disposable development database first. Before production, run SQL review, test every RLS policy using restricted database roles, validate query plans and prepare a rollback plan. The production application role must not own tables or have BYPASSRLS. Server-side context variables such as `app.user_id` must only be set by trusted server code after validating the signed session, inside a transaction. Never accept them from browser input.

## Russian personal-data requirements

Under the current text of Federal Law 152-FZ, Article 18(5) restricts collecting and recording personal data of Russian citizens using databases outside the Russian Federation, subject to statutory exceptions. Article 10 governs special categories including health-related data. Allergy data may in context reveal health status, so the exact data categories and lawful basis require counsel review. Before onboarding real customers, review operator/processor roles, consent form requirements, privacy notice, retention/deletion rules, Roskomnadzor notification obligations and data-subject request handling.

The first production data store should be hosted in Russia. Yandex Cloud Managed Service for PostgreSQL is one candidate, but the exact region, backups, logs, sub-processors, contracts and configuration still require verification. A provider's general compliance statement does not by itself make the platform compliant.

GitHub Pages is a public static demo only. It must not collect or persist actual profile, allergy, health or order information.

References:
- 152-FZ Article 18: https://www.consultant.ru/document/cons_doc_LAW_61801/cbf4e15b7c330f9372e876cdf2bc928bad7950ef/
- 152-FZ Article 10: https://www.consultant.ru/document/cons_doc_LAW_61801/26edb2934b899bf9c74c3a8f7e574651c6565e6d/
- Yandex Managed PostgreSQL docs: https://yandex.cloud/ru/docs/managed-postgresql/

## Work remaining before real authentication

1. Select the Russian SMS provider and transactional email provider; sign up and configure sender identities.
2. Provision Russian PostgreSQL and server-side secret storage.
3. Implement API routes for start challenge, verify challenge, attach identity, create session and revoke session.
4. Add account recovery, account enumeration safeguards, audit log and security monitoring.
5. Connect live profile, diary, progress and order APIs.
6. Test that users cannot access another user's data and restaurants cannot access another tenant's orders or unrelated profile data.
7. Deploy behind HTTPS on a server-capable host. Static GitHub Pages cannot host the required auth API or database connections.
