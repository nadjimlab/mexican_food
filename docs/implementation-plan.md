# mexican-food-39 — Delivery Plan

## Product scope

This product has exactly three user-facing roles:

1. **Customer** — browses the trilingual QR menu, customizes dishes, sees a live total, and prepares a confirmed order handoff.
2. **Waiter** — comes to the customer after the customer indicates they are ready, then retrieves the order by scanning its QR code or entering its reference, reviews it, and records/accepts it.
3. **Owner / administration** — manages the menu, product visibility, real product photography, sizes, ingredients, extras, tables/QR codes, staff access, and restaurant settings.

There is no kitchen role, kitchen screen, kitchen queue, or kitchen notification workflow.

## Agreed order journey

1. Customer scans the restaurant/table QR and opens the menu.
2. Customer selects products, variants/sizes, removable ingredients, and paid extras. The displayed total updates immediately.
3. Customer chooses **dine in** or **take away** and confirms the selection.
4. The customer screen displays a unique order reference and a QR code containing an opaque order lookup token. It also clearly prompts the customer to call the waiter; the system does not notify the waiter.
5. The waiter comes to the customer and either scans the order QR or manually enters the reference.
6. The waiter checks the full order and explicitly confirms taking it. Only then is the order marked as accepted/taken.
7. The order remains available to the waiter and administration for status/history. No kitchen handoff is implemented.

## Product and UX requirements

- Mobile-first, polished visual design with authentic food photography.
- Arabic (RTL), French, and English.
- Product details include descriptions, ingredients, size/variant choices, removable ingredients, paid extras/sauces, and a transparent price breakdown.
- Hide/unpublish products without deleting their history; deletion is reserved for safe cases with no order references.
- Dine-in and take-away only. Delivery is out of scope.
- Every order has a unique human-readable reference and an opaque QR lookup token.
- Duplicate submissions must be idempotent.
- Prices must be recalculated/validated by trusted database logic, not accepted from browser totals.
- Waiter confirmation is an explicit state transition. Customer confirmation alone must never count as waiter acceptance.

## Repository findings (initial audit)

- The customer cart in `src/components/menu/SelectionDrawer.tsx` is currently local-only. It explicitly says it does not submit online orders.
- `src/context/AppContext.tsx` and `src/services/firestoreService.ts` currently read the menu, settings, promotions, and tables from Firebase/Firestore.
- The customer-facing `/menu` route and admin `/admin` route exist. The admin sign-in uses Firebase email/password and an authorized-admin document check.
- The current menu checkout does not create an order or issue an order QR.
- The live Supabase project already contains order-related tables, waiter records, and notifications. Its current policies allow owner/admin access to orders and do not yet provide the agreed customer-to-waiter handoff.
- The live Supabase schema differs from the repository's older initial migration. Any migration must be written against the live schema after a full schema/policy review.
- The current application and database are therefore not yet connected into the agreed ordering workflow.

## Safe implementation sequence

1. Preserve production and work only on `feature/supabase-dine-in-order-flow`.
2. Complete a schema, RLS, authentication, storage, and deployment configuration audit. Do not expose service-role credentials or grant broad public table writes.
3. Define an atomic, server-validated order-creation operation. Customer lookup must use an unguessable token; public clients must not be able to enumerate orders or change order status.
4. Implement the customer confirmation screen and QR/reference handoff. Do not send a waiter notification.
5. Implement a protected waiter screen for QR scan/reference lookup, manual order entry, explicit acceptance, and order history. Do not add a kitchen screen.
6. Connect administration to product publishing, real image uploads, variants, ingredients, extras, tables, and waiter access.
7. Add automated checks for price tampering, duplicate submissions, token guessing/enumeration, unauthorized status changes, role separation, and dine-in/take-away constraints.
8. Run type checks and production build, review the diff, and open a pull request for approval. Do not merge or deploy without explicit approval.

## Release constraints

- Never change production deployment configuration, database policies, authentication users, or passwords as part of exploratory implementation.
- The restaurant owner login email supplied by the client is `jimiweb73@gmail.com`. Do not assume the account exists in Supabase or modify the existing Firebase account. Do not request or store the password in chat.
- No kitchen interface, delivery workflow, customer-to-waiter push notification, or automatic waiter notification is in scope.
