# Supabase-only migration blueprint

**Decision:** The application runtime will use Supabase exclusively. Firebase is not an approved fallback, identity provider, database, storage provider, or dual-write target.

## Target stack
- **Auth:** Supabase Auth. Owner/admin/waiter roles live in trusted `app_metadata`, never client-editable user metadata.
- **Database:** Supabase Postgres. RLS is the default access boundary; order creation and waiter receipt use narrow server-side RPCs with atomic writes.
- **Realtime:** Supabase Realtime for admin/waiter views only where authenticated subscriptions and RLS have been verified.
- **Files:** Supabase Storage bucket `restaurant-assets` with explicit upload/read policies.
- **Frontend:** React + Vite using Supabase public URL and anon/publishable key only. Service-role keys remain server-side.

## Migration sequence
1. Introduce Supabase client and typed row-to-domain adapters.
2. Move public menu/settings/promotions/table reads to Postgres; move admin CRUD to RLS-protected Supabase operations.
3. Move admin sign-in, password reset, session restore, and authorization to Supabase Auth. Securely verify the existing owner identity before production cutover; never derive role from email.
4. Move image upload/URLs to Supabase Storage.
5. Move audit trail to `audit_logs`.
6. Build and test atomic customer order creation, QR reference verification, and waiter receipt.
7. Export existing Firebase data and import into Supabase; compare counts and content before cutover.
8. Remove Firebase SDK, imports, configuration, rules, tests, and scripts from the app repository and regenerate lockfiles.
9. Run frozen install, typecheck, production build, RLS negative tests, and end-to-end scenarios.
10. Cut Vercel production over only after all gates pass. Keep the Firebase project/data as an untouched rollback archive until the new production path is verified; do not ship any Firebase integration.

## Current blockers verified
- Supabase products and categories tables are empty.
- Existing frontend currently relies on Firebase Auth, Firestore, and Firebase Storage.
- Current order schema requires `table_id`, so it cannot represent takeaway.
- Existing order policies are admin-only; there is no secure customer submit or waiter receipt RPC.
- The current waiters table has a PIN hash but no Supabase Auth user link.
- The existing Supabase Storage bucket is `restaurant-assets`.

## Safety and cutover
Do not alter existing owner passwords. Do not put service-role keys in Vite environment variables or browser code. Do not enable ordering against an empty catalog. Do not delete Firebase cloud data or disable the old production site before verified Supabase cutover.
