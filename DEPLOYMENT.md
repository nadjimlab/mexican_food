# Deployment — MEXICAN FOOD 39

## 1. Vercel environment variables

In Vercel → Project → Settings → Environment Variables, add:

- `VITE_SUPABASE_URL` = `https://xjyhyxarvfznpzihhsib.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = the project's publishable key

Add them to Production, Preview, and Development as appropriate, then redeploy.

**Never add the Supabase service-role key to Vercel frontend variables, browser code, or GitHub.** The frontend must use only the publishable key and rely on RLS.

## 2. Supabase Auth

- Enable Email provider in Supabase Authentication.
- Keep email confirmation enabled.
- The restaurant owner account is `jimiweb73@gmail.com`.
- The owner account must have confirmed email and server-managed `app_metadata.role = owner`.
- After changing app metadata, sign out and sign in again so the browser receives a fresh JWT.
- Configure the production site URL and allowed redirect URLs in Supabase Auth.

The app does not use Firebase Authentication, Firestore, or Firebase Storage.

Administrator management uses the deployed `manage-admins` Edge Function with JWT verification. A new manager must first be created in Supabase Authentication and confirm their email; the owner can then grant or revoke the `admin` app metadata role from the app. Only the owner can change administrator roles.

## 3. Supabase database and Storage

The live database already contains the initial schema and the application compatibility migration. Do not reset or recreate the project.

The `restaurant-assets` bucket is public for image delivery; uploads, updates, and deletes are restricted by Storage RLS to authenticated owner/admin users.

## 4. QR codes and production checks

Before printing QR codes, configure the final public URL in the QR Studio. Then test on a phone:

1. Open a table QR URL directly.
2. Confirm the correct table is resolved.
3. Browse products and customization options.
4. Sign in to `/admin` with the confirmed owner account.
5. Create, edit, and delete a test category/product.
6. Upload an image and verify it loads from Supabase Storage.
7. Verify updates appear on another open menu session.

**Release status:** Firebase code has been removed from the active application source on the migration branch. Do not point the production domain to this branch until CI and the above end-to-end checks pass.
