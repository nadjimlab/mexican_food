# MEXICAN FOOD 39

Digital restaurant menu and management application for **MEXICAN FOOD 39**, El Oued, Algeria. The application uses React, TypeScript, Vite, Supabase Auth, PostgreSQL, Supabase Realtime, and Supabase Storage.

## Current application surfaces

- Customer menu at `/menu`: Arabic, French, and English; responsive RTL/LTR layout; product browsing, variants, extras, removable ingredients, and a local selection summary.
- Restaurant administration at `/admin`: Supabase email/password authentication; catalog, categories, promotions, QR tables, branding, and restaurant settings.
- Installable PWA with offline shell support.

**Important current limitation:** the selection summary in this repository is local to the customer's device. It does not yet create a database order or send a live waiter notification. No cashier, online payment, or delivery workflow is included.

## Supabase configuration

Set these Vite environment variables in local development and Vercel:

```env
VITE_SUPABASE_URL=https://xjyhyxarvfznpzihhsib.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Use only the Supabase publishable key in browser code. Never put a `service_role` or secret key in a `VITE_` variable or commit it to Git.

The owner account must exist in Supabase Auth, have a confirmed email, and have the server-managed `app_metadata.role = owner` claim. The application checks this claim; it does not trust editable user metadata.

## Development

```bash
bun install
bun run dev
bun run lint
bun run build
```

## Database and storage

- `supabase/migrations/202612250001_legacy_app_compatibility_and_storage.sql` — additive compatibility fields for the current UI, promotions, Realtime publication, and the `restaurant-assets` Storage bucket.
- `supabase/archive/` — archived prototype schema and seed files; these are not active migrations and must not be applied to the current project.

The normalized base schema and the compatibility migration are already applied to the existing Supabase project. Demo catalog data is seeded from the owner-only admin screen. Do not reset or recreate the database as part of deployment.

## Project structure

- `src/lib/supabase.ts` — browser Supabase client.
- `src/services/supabaseService.ts` — data access, realtime subscriptions, Storage uploads, and Edge Function calls.
- `supabase/functions/manage-admins/index.ts` — owner-authorized administrator role management; the service-role key remains server-side.
- `src/context/AppContext.tsx` — language, catalog state, table resolution, and Supabase Auth state.
- `src/pages/MenuPage.tsx` — customer menu.
- `src/pages/AdminPage.tsx` — protected admin console.
- `src/runtime/adaptiveSurface.ts` — automatic adaptive surface and input-mode detection.
