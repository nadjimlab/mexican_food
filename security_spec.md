# Security Specification – MEXICAN FOOD 39 QR Digital Menu

## 1. Data Invariants
1. **Menu, Table & Settings Integrity**: Only verified administrators (`isAdmin()`, authenticated via Google Sign-In with `email_verified == true` and matching owner email or `admins/{uid}`) may create, update, or delete `restaurant_settings`, `categories`, `products`, `promotions`, `tables`, or `admins`.
2. **Public Menu Read-Only Access**: Customers scanning QR codes can read `restaurant_settings`, `categories`, `products`, `promotions`, and `tables` to browse the menu and validate active dining tables. Customers cannot write any document to Firestore.
3. **Zero Online Order Creation**: Customer-facing online ordering is completely disabled. All `create`, `update`, and `delete` operations on `orders` and `order_status` are unconditionally denied (`if false`), and all reads on legacy `orders` / `order_status` are restricted to `isAdmin()`.
4. **Privilege Escalation Prevention**: Public administrator registration is disabled. Non-admin users cannot read the admin list or write to `admins/{uid}`.
5. **Storage Protection**: Firebase Storage image uploads under `products/`, `categories/`, and `branding/` require an authenticated, email-verified administrator (`image/*`, `< 5 MB`).

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Promotion to Admin**: Unauthenticated or non-admin user writes `{ uid, email, role: 'owner' }` to `/admins/{uid}`.
2. **Spoofed Email Claim Without Verification**: User with `email_verified: false` attempts admin write on `/products/p1`.
3. **Public Category Creation**: Customer attempts to create a document in `/categories/{categoryId}`.
4. **Public Product Price Tampering**: Customer attempts to update `/products/{productId}` price.
5. **Public Table Spoofing / Activation**: Customer attempts to create or activate a table in `/tables/{tableId}`.
6. **Customer Order Creation Attempt**: Customer attempts to write a new order in `/orders/{orderId}`.
7. **Customer Order Status Creation Attempt**: Customer attempts to write `/order_status/{orderId}`.
8. **Legacy Order PII Scraping**: Unauthenticated client calls `getDocs(collection(db, 'orders'))` or `getDoc(doc(db, 'orders', orderId))`.
9. **Shadow Field Injection on Product**: Admin/client includes unexpected ghost field (e.g., `isAdminOverride: true`) in `/products/{productId}`.
10. **Actor UID Spoofing in Audit Log**: Client writes `/activity_logs/{logId}` with `actorUid != request.auth.uid`.
11. **Oversized ID Poisoning**: Client attempts write on `/tables/` + `'x'.repeat(200)`.
12. **Immutable Audit Log Tampering**: Admin attempts to `update` or `delete` `/activity_logs/{logId}`.
