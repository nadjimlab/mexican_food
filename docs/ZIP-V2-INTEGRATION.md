# ZIP v2 integration review

## Decision

The uploaded `mexicain-food-39-v2.zip` is a separate React/Vite application, not a drop-in update for the current application. Its components must be adapted to the existing Supabase-only architecture rather than copied over the active source tree.

## Existing application architecture

- React, TypeScript, Vite and React Router.
- Supabase Auth, PostgreSQL, Realtime and Storage.
- The current menu model is defined in `src/types/restaurant.ts`.
- `src/context/AppContext.tsx` owns the current customer selection and Supabase-backed catalog state.
- `src/services/supabaseService.ts` is the data-access and realtime boundary.
- The current selection is local-only; the repository README explicitly records that database order creation and waiter notifications are not yet implemented.

## Useful material in the uploaded ZIP

- Product customization UI: variants/sizes, removable ingredients, sauces/extras and quantity.
- Customer order review and order-success/tracking UI.
- Staff login and waiter order-list concepts.
- Supabase client setup and initial SQL examples.

## Must not be copied as-is

- The ZIP has a different product and cart type system, so its components do not compile against the current `Product` and `SelectionItem` contracts without adaptation.
- Its order context assumes a separate `orders` table with a JSON payload and an RPC named `get_order`; that schema is not interchangeable with the current normalized schema.
- Its staff model uses a `staff` table and `admin/waiter` roles, while the active application uses Supabase Auth app metadata for owner/admin authorization. A waiter role must be designed and authorized server-side before it is exposed.
- The ZIP contains home-delivery fields and flows. These are out of scope: only dine-in and takeaway should remain.
- The ZIP includes payment options and delivery charges. Do not import online-payment or delivery behavior.
- `MustacheLogo.tsx` is not the approved restaurant logo and must not replace the official brand asset.

## Integration rules

1. Keep `development` based on `migration/supabase-only`; do not replace the current app with the ZIP project.
2. Reuse visual patterns only after adapting them to the existing trilingual product types and component conventions.
3. Implement order submission against the current Supabase schema with explicit RLS policies; do not introduce a parallel legacy order schema.
4. Add a waiter role using server-managed authorization (never editable user metadata), and restrict order visibility and status changes to authorized staff.
5. Support dine-in and takeaway only. A table QR may associate a dine-in order with a table; takeaway must not require a delivery address.
6. Preserve the official logo and existing Supabase project/configuration. Never commit secrets or service-role keys.

## Verification required before merge

- TypeScript check and production build.
- Verify order insert, waiter realtime notification, order status update and customer order lookup against the actual Supabase schema.
- Review RLS policies and Supabase security advisors.
- Confirm no Firebase imports, delivery flow, online payment flow or replacement logo entered the active application.
