# Deployment Instructions (Vercel & Production)

## 1. Deploy Frontend to Vercel
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in **Vercel** (`vercel.com/new`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. `vercel.json` is already included to rewrite all routes (`/menu`, `/admin`, `/offline`) to `/index.html` so scanned QR URLs like `/menu?table=T01` resolve cleanly on direct navigation.

## 2. Production Domain & QR Codes
1. After deploying, attach your custom domain in Vercel (e.g., `https://menu.mexicanfood39.com`).
2. Add your production domain to **Firebase Console -> Authentication -> Settings -> Authorized domains** so Admin Google Sign-In works on the live domain.
3. Open `/admin` -> **QR & Tables** -> set **Public Production Domain** to your final production URL before exporting PNG, SVG, or A4 PDF QR sheets.

## 3. Going Live Checklist
- Open `/admin` -> **Settings** and enter the verified **Phone Number** and **WhatsApp Ordering Number** (`213...`).
- Review or replace all **Demo** categories and products with live prices in **DZD**, or click **Remove Demo Data** to start clean.
- Print A4 QR tent sheets from **QR & Tables** and place them on tables `T01`–`T08` and the takeaway counter.
