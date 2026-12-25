# Verified Integration Readiness — 2026-12-25

## Confirmed runtime architecture
- The current browser application reads its catalog, promotions, tables, and restaurant settings from Firebase Firestore.
- Administrator sign-in is Firebase email/password. Authorization is checked against the Firestore `admins/{uid}` document.
- The customer selection drawer is local-only. It explicitly does not submit online orders.
- There is no waiter route, Supabase client module, Supabase JS dependency, or application server/API route in the inspected source tree.
- The admin login form currently has a generic prefilled email. Do not change account credentials or infer an administrator identity from an email string.

## Confirmed Supabase state
- The configured Supabase project is healthy and has the restaurant/order schema and seven migrations.
- The public catalog tables currently contain zero products and zero categories. Therefore the existing Firestore catalog has not been synchronized into the database.
- The order-related tables have RLS enabled. Existing order, item, customization, notification, and waiter policies are administrator-only and use the trusted JWT `app_metadata.role` claim.
- There are no order-creation, order-lookup, waiter-receipt, or order-audit RPCs in the public schema.
- The `orders.table_id` column is currently NOT NULL, so the existing schema cannot represent takeaway orders without a reviewed schema change.
- The order status enum currently contains legacy values `new`, `waiter_notified`, `taken`, `served`, and `cancelled`; it does not yet represent the agreed `submitted` and `received` handoff lifecycle.
- The `waiters` table stores a PIN hash but has no link to a Supabase Auth user. No waiter identity can safely be inferred from a PIN or client-provided name.
- `audit_logs` exists, but its current schema and permissions need to be incorporated into narrowly scoped server-side order operations.

## Blocking dependencies before live checkout
1. Define a secure bridge and migration plan for the existing Firebase catalog/admin identity. Never trust client-supplied prices or editable JWT metadata.
2. Populate and verify the Supabase catalog from the actual Firestore records before enabling any order RPC. The database is currently empty, so price validation against it would reject all real menu items.
3. Establish authenticated waiter identities linked to `waiters` rows without changing the existing administrator password or assuming the manager's Supabase account exists.
4. Add reviewed atomic order creation, idempotency, unguessable order QR tokens stored as hashes, waiter-only order retrieval/receipt, and audit logging. Customer submission must not create waiter notifications.
5. Align order schema with dine-in and takeaway; keep kitchen and delivery workflows out of scope.
6. Add UI and tests only after the API contracts and trusted identity bridge are fixed.

## Safety
- Work remains confined to `feature/supabase-dine-in-order-flow`.
- No Supabase schema changes, Firebase data writes, account changes, production settings changes, or deployment were performed during this verification.
- Production remains on the existing Firebase-backed application until the full flow and security tests pass.
