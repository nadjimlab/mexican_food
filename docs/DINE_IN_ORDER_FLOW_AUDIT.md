# Dine-in Order Flow — Live Supabase Audit

Date: 2026-12-26
Target code branch: `development`
Supabase project: `mexican-food-39` (`xjyhyxarvfznpzihhsib`)

## Scope

This audit inspects the live Supabase schema and the current `development` application. It does not modify the live database, production data, authentication users, QR codes, or deployed Edge Functions.

## Verified live database state

The live project is healthy and currently contains the following order-related tables:

- `orders`: order number, table, optional waiter, source, status, totals, idempotency key, and lifecycle timestamps.
- `order_items`: product snapshot, unit price, quantity, line total, and note.
- `order_item_customizations`: removed ingredients, extras, and options.
- `waiters`: display name, PIN hash, active flag; no Supabase Auth user link exists yet.
- `notifications`: optional order/waiter references, notification type, payload, and read timestamp.

The existing enums already define:

- `order_source`: `customer_qr`, `waiter`.
- `order_status`: `new`, `waiter_notified`, `taken`, `served`, `cancelled`.
- `customization_type`: `removed_ingredient`, `extra`, `option`.

All five order/staff tables have RLS enabled. Their current policies permit only `owner` and `admin` app_metadata roles. No order-creation, waiter-receipt, or notification RPC was found. The tables `orders`, `order_items`, and `notifications` are not currently in the `supabase_realtime` publication.

There are 10 active restaurant tables (T01–T10). Their `qr_token_hash` values are all NULL. Consequently, the current table-code QR is not yet a secure proof of access to a table. There are currently no waiter rows.

The current database has 5 categories and 10 products. The inspected sample products have no variants or extras configured yet.

## Verified application state on `development`

- The customer selection/cart is persisted only in browser local storage.
- `CustomerOrderReview` is a review-only screen; its continue/submit button is disabled.
- No waiter workspace or order subscription exists in the current app.
- The current `AdminUser` role type is owner/manager; it does not model a waiter identity.
- The current app resolves a table from a human-readable table code.

## Security and product constraints

1. Do not insert orders directly from the browser or trust browser-supplied prices, totals, product names, or order status.
2. Add a narrow server-side order-creation operation that validates an active table credential, reads current product/options pricing from Postgres, computes totals, and is idempotent.
3. Existing QR tokens must be provisioned securely and the QR Studio must generate/print tokenized table links. Until then, table-code QR links are not a secure in-restaurant access control.
4. Link each waiter to a confirmed Supabase Auth identity using a server-managed `app_metadata.role = waiter` and a trusted waiter record. Do not treat the current PIN hash as a complete authentication system.
5. Add waiter-only order/notification access and a narrow receipt RPC; preserve owner/admin management access.
6. Publish only the required order and notification tables to Supabase Realtime after RLS and column grants are reviewed.
7. Keep the workflow dine-in only. No delivery, remote ordering, delivery address, delivery fee, or external checkout.
8. Keep the official restaurant logo unchanged.

## Important grant review

Postgres table grants currently include broad table privileges for `anon` and `authenticated` on the order tables, even though RLS policies restrict row access. Before enabling customer order submission, replace these broad grants with least-privilege grants and expose writes only through the narrow RPC.

## Next implementation sequence

1. Add an additive migration for waiter Auth linkage, token provisioning, server-calculated idempotent order creation, waiter receipt, notification policies, least-privilege grants, and Realtime publication.
2. Add the protected waiter interface and real-time notification subscription.
3. Connect customer confirmation to the order-creation operation and show the resulting reference/QR.
4. Update QR Studio to issue secure table credentials and regenerate table QR codes.
5. Remove or disable any legacy delivery-only paths without changing unrelated catalog or branding behavior.
6. Run typecheck, production build, RLS negative tests, RPC tests, and a complete in-restaurant workflow test before opening a merge PR.

## Implementation status — 2026-12-26

The following additive changes have now been applied:

- Live Supabase migration `secure_dine_in_orders`: adds private table-token hashes, server-side order submission with database pricing and idempotency, waiter read/take policies, least-privilege order-table grants, and Realtime publication for orders, order items, and notifications.
- Live Supabase migration `waiter_complete_order`: adds the authenticated waiter's serve/complete action.
- Edge Function `manage-waiters` is deployed and active (JWT verification enabled). It provisions or revokes waiter identities using confirmed Supabase Auth users and server-managed `app_metadata`.
- The `development` branch now includes the customer confirmation call, secure QR issuance UI, waiter administration UI, and the `/waiter` workspace.
- GitHub Actions passed both TypeScript checking and production build on the current development head.

## Remaining rollout gates

The live database currently reports 10 active tables, 0 issued secure QR tokens, 0 active waiter accounts, and 0 orders. Therefore the flow is implemented but not yet operational for the restaurant.

Before production use:
1. In Admin → QR Studio, issue a secure token for each active table and immediately download/print the replacement QR. The raw token is returned only once and held in the current admin page session; rotating it invalidates the previous QR.
2. Create and confirm waiter accounts in Supabase Auth, then assign them in Admin → Waiters.
3. Scan a printed table QR from inside the restaurant, submit a real test order, confirm the waiter receives it live, take it, and mark it served.
4. Review the intentional Supabase linter warning for the token-gated public `SECURITY DEFINER` order RPC, plus the pre-existing Auth password protection warning.
5. Do not merge the draft PR or enable production ordering until the physical end-to-end test passes.
