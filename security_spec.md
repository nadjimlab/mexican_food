# Security Specification – MEXICAN FOOD 39

## 1. Data Invariants
1. **Menu & Settings Integrity**: Only verified administrators (`isAdmin()`) may create, update, or delete `restaurant_settings`, `categories`, `products`, `promotions`, `tables`, or `admins`.
2. **Order Creation Atomicity**: Every `orders/{orderId}` write MUST be paired atomically in the same batch with `order_status/{orderId}` via `existsAfter()`.
3. **Price & Delivery Fee Enforcement**: New orders must start with `status: 'pending'`, match `total == subtotal + deliveryFee`, verify `deliveryFee` against `restaurant_settings/default`, and verify `items[0]` against an existing available product document in `products`.
4. **PII Isolation**: Customer phone numbers, names, and delivery addresses reside exclusively in `orders/{orderId}`, where `get`, `list`, `update`, and `delete` are restricted strictly to `isAdmin()`. Public customers only track their live status via `order_status/{orderId}` (no PII, `allow list: if isAdmin()`).
5. **Privilege Escalation Prevention**: No public self-registration for admins. Non-admin users cannot write to `admins/{uid}`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Promotion to Admin**: Unauthenticated or non-admin user writes `{ uid, email, role: 'owner' }` to `/admins/{uid}`.
2. **Spoofed Email Claim Without Verification**: User with `email_verified: false` attempts admin write on `/products/p1`.
3. **Shadow Field Injection on Order**: Customer includes `{ ..., isPaid: true, adminOverride: true }` in `/orders/{orderId}`.
4. **Pre-Completed Order Fraud**: Customer submits `/orders/{orderId}` with `status: 'completed'` instead of `'pending'`.
5. **Negative or Zero Subtotal**: Customer submits `/orders/{orderId}` with `subtotal: -500` or `total: 0`.
6. **Tampered Delivery Fee**: Customer submits `orderType: 'delivery'` with `deliveryFee: 0` when `subtotal` is below `freeDeliveryThreshold`.
7. **Mismatched Order Total Math**: Customer submits `subtotal: 850, deliveryFee: 200, total: 100`.
8. **Orphaned Order Without Status Projection**: Customer writes `/orders/{orderId}` outside a batch without `/order_status/{orderId}`.
9. **Public Order List Scraping (PII Leak)**: Unauthenticated client calls `getDocs(collection(db, 'orders'))`.
10. **Public Single-Order PII Read**: Unauthenticated client calls `getDoc(doc(db, 'orders', orderId))`.
11. **Oversized ID Poisoning**: Client attempts `setDoc(doc(db, 'orders', 'a'.repeat(200)), ...)`.
12. **Immutable Audit Log Tampering**: Admin attempts to `update` or `delete` `/activity_logs/{logId}`.
