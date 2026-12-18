# Hostinger Deployment Guide (ITPL Website)

## Option 1: Upload Built Files to Hostinger File Manager (Recommended for Shared Hosting)
1. Run the production build locally:
   ```bash
   npm install
   npm run build
   ```
2. Open **Hostinger hPanel → File Manager → `public_html`**.
3. Remove old placeholder files (like `default.php`) from `public_html`.
4. Upload **all files and folders inside `dist/`** (including `.htaccess`, `index.html`, `logo.png`, `robots.txt`, `sitemap.xml`, `assets/`, and `img/`) directly into `public_html`.
5. Make sure `.htaccess` is present in `public_html` (enable "Show Hidden Files" in File Manager if needed) so HTTPS redirect, Gzip compression, and SPA routing work properly.

## Option 2: Hostinger Git / Vite Deployment
- **Build Command:** `npm install && npm run build`
- **Output / Publish Directory:** `dist`

## Post-Deployment Checks
- Verify **Firebase (`itpl-new`)** → **Cloud Firestore** is enabled and Security Rules allow reads/writes for `enquiries`, `agencies`, `notes`, `premiumMembers`, `config`, and `talukaStats`.
- Verify **Razorpay** Live Key ID (`rzp_live_...`) is active and your domain is whitelisted in Razorpay if required.
- Open the **Admin Panel** by clicking the company logo **2 times** (or visiting `/#admin`).
