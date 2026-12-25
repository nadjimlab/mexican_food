# Implementation Plan — mexican-food-39

## Current baseline (verified)
- React 19 + Vite application.
- Customer menu is routed at /menu; administrator UI is routed at /admin.
- Existing customer selection/cart is browser-local only; it is not a persisted order workflow.
- Current admin authentication and catalog subscriptions use Firebase.
- A Supabase project and order-related tables exist, but current order policies are administrator-only and do not implement the agreed customer-to-waiter handoff.
- No waiter route or kitchen interface is part of the current app baseline.

## Agreed target workflow
- Customer scans restaurant/table QR, browses and customizes menu items, selects dine-in or takeaway, checks the full total, and submits once.
- Submission creates a human-readable reference and a separate unguessable order QR. It does not send a waiter notification.
- Customer shows the order screen/QR to the waiter.
- Waiter retrieves the order by scanning QR or entering its reference, checks all details, and explicitly records receipt.
- Waiter may also enter a walk-up order manually.
- No kitchen role, kitchen screen, kitchen notification, or delivery workflow.

## Delivery phases
1. Schema and security: map the existing Supabase schema; implement atomic server-side order creation with server-calculated prices, idempotency, unguessable QR token hashing, waiter receipt RPC, role enforcement, and audit events. Do not grant broad public table writes or order reads.
2. Customer checkout: add dine-in/takeaway selection, order review, submit state, retry-safe submission, and order confirmation QR/reference.
3. Waiter workspace: add protected waiter access, QR scanning and manual reference lookup, order review, explicit receipt confirmation, and manual order entry.
4. Admin integration: preserve email/password login, support product/category/image/variant/extra/table/staff management, and ensure only authorized administrators can manage the restaurant.
5. Quality: add Arabic RTL/French/English coverage, mobile accessibility, empty/loading/error states, unit/integration tests, typecheck, production build, and Supabase security advisor review.

## Security and rollout gates
- Do not trust prices, totals, product names, or role claims submitted by the browser.
- Customer can create an order only through a narrow server-side operation; customer cannot read arbitrary orders or change order status.
- Waiter can retrieve/receive orders only through an authenticated and authorized waiter path.
- Administrator privileges must come from trusted server-side authorization (e.g. app_metadata/role table), never user-editable metadata.
- Keep service-role secrets server-side only.
- Keep all code changes on feature/supabase-dine-in-order-flow.
- Do not change production Firebase data, Vercel production settings, or deploy without explicit approval.
- Do not alter existing account credentials. The designated administrator email is jimiweb73@gmail.com; password setup remains with the account owner.

## Verified implementation dependencies (2026-12-25)
See [VERIFIED_INTEGRATION_READINESS.md](./VERIFIED_INTEGRATION_READINESS.md) for the current source-of-truth audit. In particular, Supabase's catalog is empty while the live app reads its catalog from Firestore; there is no Supabase client/API layer or waiter identity bridge yet. Do not enable order submission until catalog synchronization and trusted waiter/admin identity are implemented and verified.
