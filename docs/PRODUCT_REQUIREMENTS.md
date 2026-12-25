# MEXICAN FOOD 39 — Product Requirements

## Product scope
A premium, mobile-first, trilingual digital menu and in-restaurant order handoff system for MEXICAN FOOD 39. The product supports dine-in and takeaway only. It does not support delivery and has no kitchen interface.

## Roles
- Customer: browse the menu, customize dishes, build an order, review the full price, and confirm the order.
- Waiter: approach the customer after the customer confirms; retrieve the submitted order by scanning its order QR or by entering its human-readable order number; review it and record/confirm that it has been received.
- Administrator: sign in with email and password and manage the restaurant website, menu, product visibility, product photos, prices, sizes, ingredients, extras, tables, and staff access.

## Customer journey
1. Customer scans the restaurant/table QR and opens the menu.
2. Customer views real product photography, descriptions, ingredients, sizes/variants, and optional extras.
3. Customer can remove eligible ingredients and add extras. The item and cart totals update immediately.
4. Customer chooses dine-in or takeaway. A table QR may prefill the table for dine-in; takeaway does not require a table.
5. Customer reviews the complete order and confirms it.
6. The system creates a unique reference number and a unique QR for that submitted order. The confirmation screen instructs the customer to show this screen/QR to the waiter.
7. No waiter notification is sent when the customer submits. The waiter is expected to approach the customer and retrieve the order in person.

## Waiter journey
1. Waiter opens the waiter workspace when the customer presents the order.
2. Waiter scans the order QR or manually enters the order reference.
3. The order details are displayed for review, including variants, removed ingredients, extras, quantities, notes, and total.
4. Waiter confirms receipt. This is the explicit handoff point and records waiter identity and timestamp.
5. The same order reference cannot be accepted twice. Repeated scans must show the existing state rather than create a duplicate order.
6. Waiter may also enter a walk-up order manually on the customer's behalf, clearly marked as waiter-entered.

## Order lifecycle
- submitted: customer confirmed and order reference/QR issued; not yet received by waiter.
- received: waiter reviewed and explicitly confirmed receipt.
- completed: waiter marks the service handoff complete, if the restaurant wants this operational state.
- cancelled: administrator or authorized waiter records cancellation with an audit trail.

There is no kitchen state, kitchen account, kitchen dashboard, or kitchen notification.

## Order integrity and security
- Prices must be calculated and validated server-side from current active product/variant/extra data. Never trust totals sent by a browser.
- Order creation must be atomic: order, items, and customizations are saved together or not at all.
- Use an idempotency key to prevent duplicate submissions on refresh/retry.
- Public customers may submit orders but must not be able to read arbitrary orders, edit prices, change order status, or mark an order received.
- Order QR must contain an unguessable, high-entropy token; store only a hash where practical. Do not encode customer personal data or expose sequential order IDs as authorization.
- Waiter and administrator permissions must be enforced server-side with Supabase Auth roles/app metadata and RLS or narrowly scoped RPCs. Do not trust user-editable metadata.
- Every waiter receipt, manual order, cancellation, and admin action should be auditable.
- Keep service-role credentials out of browser code.

## Administration
- Email/password administrator login.
- Product create/edit/hide/delete, image upload, real product photography, multilingual names/descriptions/ingredients, variants, extras and prices.
- Category, promotion, table QR, website content, and staff management.
- Admin account email currently designated by the project owner: jimiweb73@gmail.com. Do not reset or change credentials as part of implementation.

## UX and quality
- Arabic (RTL), French and English.
- Mobile-first, accessible controls, clear empty/loading/error states, fast image loading, and a polished Mexican-inspired visual identity.
- Currency: DZD.
- No delivery checkout, delivery address, delivery fee, kitchen UI, or automatic waiter notification on customer submission.

## Delivery safeguards
- Develop only on feature/supabase-dine-in-order-flow.
- Do not modify production deployment settings or deploy automatically.
- Preserve the existing Firebase-backed production app until Supabase integration is complete, tested, and approved.
- Run typecheck/build and security checks before opening a review.