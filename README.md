# PDVR Gaming — Digital Loyalty & Referral Pass

A mobile-first, cloud-synced loyalty and referral Progressive Web App (PWA) for **PDVR Gaming**, built for **GitHub Pages** and **Firebase (Spark Free Tier)**.

## Portals & Separate Mobile PWAs

Each portal has its own dedicated URL and PWA manifest so you can install **3 separate apps** on iPhone Safari or Android Chrome (*Share -> Add to Home Screen*):

- **Customer Pass & Self-Signup (`PDVR Pass`):** `./` (or `?member=PDVR-1001`)
- **Staff Booth Scanner (`PDVR Staff`):** `./staff.html`
- **Admin HQ Dashboard (`PDVR Admin`):** `./admin.html`

*(Small **Staff Login** and **Admin Login** links are also available at the bottom of the Customer screen, and `?portal=staff` / `?portal=admin` also work.)*

## Features

- **Customer Portal:** Selfie capture (auto-compressed in browser), Mobile Number + 4-digit Pass PIN protection (database-locked so other players cannot open your card by guessing an ID), unique Member ID (`PDVR-1001`), scannable QR pass, `0/9` stamp tracker + banked free plays (no lost overflow stamps), gaming & stamp history, referral tracker (`PENDING` / `QUALIFIED`), WhatsApp & mobile share, offline-queued referral notifications, and PWA "Install" support.
- **Staff Booth:** Minimalistic User ID + PIN login, live camera QR scanner, Member ID / mobile lookup, customer photo verification, 1-tap `+1 Paid Play Stamp` & `Redeem Free Play`, shift activity log, and transaction Undo with audit reason.
- **Admin HQ:** Minimalistic Admin login (with one-time **Owner First-Time Setup**), Add/Edit/Delete/Search members, Create/Disable/Remove Staff logins (no emails entered; no self-signup for employees), Top Referrers Leaderboard, 7-day play reports, printable stall QR codes, and CSV/JSON export & JSON import.

## Setup Instructions

Follow **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** for step-by-step instructions.

### Important Firebase & Google Cloud Checklist (Fixes `403 Forbidden`)

If you see `POST .../accounts:signUp 403 (Forbidden)` in the browser console:

1. **Enable Auth Providers in Firebase Console:**
   - Go to **Build -> Authentication -> Sign-in method**.
   - Enable **both** **Email/Password** and **Anonymous**.
   - Under **Authentication -> Settings -> User actions**, ensure **Enable create (sign-up)** is enabled.
2. **Check Google Cloud API Key Restrictions:**
   - Open **Google Cloud Console -> APIs & Services -> Credentials** and click your **Browser key**.
   - Under **Application restrictions (Websites)**, either select **None** while testing or allow both your GitHub Pages URL (`https://pdvrgaming.github.io/*`) and local dev server (`http://localhost:*/*`, `http://127.0.0.1:*/*`). Opening `index.html` as `file:///...` will be blocked if Website restrictions are enabled.
   - Under **API restrictions**, choose **Don't restrict key** (or ensure **Identity Toolkit API**, **Token Service API**, and **Cloud Firestore API** are allowed).
3. **Publish Firestore Rules:**
   - Copy the contents of **[firestore.rules](./firestore.rules)** into **Firestore Database -> Rules** and click **Publish**.

## Privacy & Git Security

- **No passwords, PINs, or customer data are stored in this repository.**
- `firebase-config.js` contains only public Firebase project identifiers required by static GitHub Pages hosting; database access is enforced by `firestore.rules`.
- `.gitignore` excludes `.env`, service account keys (`*firebase-adminsdk*.json`, `serviceAccount*.json`), and exported `.csv` / `.backup.json` backups.
