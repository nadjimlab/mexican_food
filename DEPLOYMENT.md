# Deployment Instructions (Vercel & Production)

## 1. Deploy Frontend to Vercel
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in **Vercel** (`vercel.com/new`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. `vercel.json` is already included to rewrite all routes (`/menu`, `/admin`, `/offline`) to `/index.html` so scanned QR URLs like `/menu?table=T01` resolve cleanly on direct navigation.

## 2. Firebase Security & Storage Rules
1. Ensure **Firebase Authentication -> Sign-in method -> Google** is enabled and add your production domain under **Authentication -> Settings -> Authorized domains**.
2. Deploy `firestore.rules` and `storage.rules` to your Firebase project (`gen-lang-client-0294436636`):
   ```bash
   firebase deploy --only firestore:rules,storage
   ```
3. Only the owner email (`jimiweb73@gmail.com`) and UIDs added under `/admin` -> **Settings** -> **Authorized Administrators** can sign in and edit products, categories, branding, or dining tables.

## 3. Production Domain & Table QR Codes
1. Open `/admin` -> **QR & Tables** -> set **Public Production Domain** to your final production URL (e.g., `https://menu.mexicanfood39.com`) before exporting PNG, SVG, or A4 PDF QR sheets.
2. Print A4 QR tent sheets for dining tables `T01`–`T08` and place them on tables.
3. Menu, ingredients, availability, and DZD price edits synchronize to customers in real time via Firestore without reprinting table QR codes.
4. Customer selections in the **Selection Summary** remain local to the customer's device so guests can read or show their choices to their waiter manually.

