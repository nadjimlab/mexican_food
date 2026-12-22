# MEXICAN FOOD 39 – Digital Menu & QR Ordering Platform

A production-ready, mobile-first digital restaurant menu, QR ordering system, and live kitchen management platform built for **MEXICAN FOOD 39** in **El Oued, Algeria** (currency: **DZD / DA**).

## Key Capabilities
- **Trilingual Instant Switching**: Arabic (**RTL**), French (**LTR**), and English (**LTR**) across categories, dishes, descriptions, options, cart, and checkout.
- **Customer Digital Menu (`/menu`)**:
  - Branded Charcoal (`#101010`), Mexican Red (`#E53935`), and Premium Gold (`#D4AF37`) restaurant interface.
  - 9 categories: Burgers, Tacos, Pizza, Sandwiches, Panini, Snacks, Drinks, Menu & Combos, Extras & Sauces.
  - Real-time search, category filters, featured dishes, special offers, and product detail modal with sizes/variants, extras/sauces, and custom kitchen instructions.
- **Cart, Ordering & WhatsApp Checkout**:
  - Supports **Dine-In** (auto-fills table number from `/menu?table=T01`), **Takeaway** (`/menu?mode=takeaway`), and **Delivery** (with configurable delivery fee & free-delivery threshold).
  - Authoritative price verification against database product records before writing orders.
  - Live non-PII kitchen status tracker (`Pending -> Accepted -> Preparing -> Ready -> Completed`).
  - Formatted **WhatsApp Order Builder** using the editable WhatsApp business number in Restaurant Settings.
- **Protected Admin Dashboard (`/admin`)**:
  - Role-restricted Google authentication (public admin registration disabled).
  - Real-time KPIs (Today's Orders, Today's Sales in DZD, Best-Selling Products, Activity Logs).
  - Live Order Queue with Accept, Preparing, Ready, Complete, Reject, and Cancel actions.
  - Full CRUD for Categories, Products (including Storage image uploads, sizes, extras), Promotions, Settings, and Authorized Staff Admins.
  - **DEMO DATA Controls**: Clear `DEMO DATA` notice + one-click seed & one-click removal of demo items.
- **QR Code Studio**:
  - Generates permanent QR codes for the restaurant menu (`/menu`), takeaway counter (`/menu?mode=takeaway`), and each table (`/menu?table=T01`...).
  - Downloadable **PNG**, **SVG**, and multi-card **Printable A4 PDF Sheets**.
- **Progressive Web App (PWA) & SEO**:
  - Installable standalone app on Android, iOS, and Desktop (`vite-plugin-pwa`), offline menu shell caching, `/offline` fallback page, OpenGraph tags, and `Schema.org/Restaurant` JSON-LD.

## Project Structure
- `src/pages/MenuPage.tsx` — Customer digital menu & QR route entry
- `src/pages/AdminPage.tsx` — Protected restaurant management console
- `src/pages/OfflinePage.tsx` — Graceful offline fallback view
- `src/services/firestoreService.ts` — Real-time data streams, seeding, Storage uploads, and authoritative order verification
- `src/data/demoSeed.ts` — Complete trilingual demo catalog in Algerian Dinars (DZD)
- `firestore.rules` & `firebase-blueprint.json` — Database security rules & schema blueprint
- `supabase/migrations/001_initial_schema.sql` & `supabase/seed.sql` — PostgreSQL/Supabase migration deliverables

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run locally on port `3000`:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```
4. Sign in to `/admin` with the authorized owner Google account, click **Seed Demo Catalog to Firestore**, configure your **WhatsApp Number** in **Settings**, and replace demo prices with your live restaurant menu.
