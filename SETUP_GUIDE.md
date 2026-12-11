# PDVR Gaming Loyalty App — Step-by-Step Beginner Setup Guide (100% Free)

Follow these steps in order. You do **not** need a credit card or any coding experience.

---

## Part 1: Create Your Free Firebase Database (5 Minutes)

### Step 1: Create a Firebase Project
1. Go to **[console.firebase.google.com](https://console.firebase.google.com/)** and sign in with your Gmail/Google account.
2. Click **Create a project** (or **Add project**).
3. Enter a project name like `pdvr-gaming-loyalty` and click **Continue**.
4. Turn **OFF** Google Analytics (keeps setup simple) and click **Create project**.
5. Wait a few seconds and click **Continue**.
   *(Make sure the bottom-left corner says **Spark** — that is the 100% free plan with no credit card.)*

### Step 2: Turn On Login Support in Firebase
**Important — Do not worry about the word "Email" here:**
- In our app, **nobody enters an email**, and **employees cannot register themselves**.
- Inside **Admin Panel -> Staff**, **you (the Admin)** create each employee's **User ID** (like `rahul01`) and **PIN** (like `4829`).
- Firebase simply happens to call its internal login switch **"Email/Password"**. Our app converts `rahul01` + `4829` silently behind the scenes so you only ever type **User ID + PIN**.

1. In the left menu, click **Build** -> **Authentication** -> **Get started**.
2. Under **Sign-in providers**, click **Email/Password**:
   - Turn **ON** the first switch (**Email/Password**).
   - Leave *Email link (passwordless)* OFF.
   - Click **Save**.
3. Click **Add new provider** -> **Anonymous**:
   - Turn **ON** the switch.
   - Click **Save**.
   *(Anonymous lets customer phones talk securely to Firebase without any login screen.)*

### Step 3: Turn On the Database (Firestore)
1. In the left menu, click **Build** -> **Firestore Database** -> **Create database**.
2. Choose a location closest to your shop (for example: `asia-south1 (Mumbai)` if in India) and click **Next**.
3. Select **Start in production mode** and click **Create**.

### Step 4: Paste the Security Rules
This protects your stamps and staff logins so customers cannot cheat or edit data.

1. Inside **Firestore Database**, click the **Rules** tab at the top.
2. Open the file `firestore.rules` from this folder, select all text (`Ctrl+A`), and copy it (`Ctrl+C`).
3. Replace everything inside the Firebase Rules box with what you copied.
4. Click **Publish** at the top right.

### Step 5: Copy Your Firebase Keys into `firebase-config.js`
1. In Firebase Console, click the **Gear icon** next to *Project Overview* -> **Project settings**.
2. Scroll down to **Your apps** and click the **`</>` (Web)** icon.
3. Type nickname `PDVR Web` -> click **Register app** (do not check Firebase Hosting).
4. You will see `const firebaseConfig = { ... };`.
5. Open `firebase-config.js` in this folder and replace the placeholder values inside `window.PDVR_FIREBASE_CONFIG = { ... };` with your copied values. Save the file!

> **Is `firebase-config.js` safe on GitHub?**
> **Yes!** Those keys only identify which Firebase project to connect to. Real security is enforced by `firestore.rules` and your Admin/Staff passwords, which are **never** stored in GitHub.

---

## Part 2: Put Your App Online with GitHub Pages (3 Minutes, Free HTTPS)

Camera QR scanning only works over `https://` links. GitHub Pages gives you free HTTPS automatically.

1. Go to **[github.com](https://github.com/)** and sign in (or create a free account).
2. Click **`+`** (top right) -> **New repository**.
3. Name it `pdvr-loyalty` (choose **Public** for free GitHub Pages) -> click **Create repository**.
4. Click **uploading an existing file** on the next screen.
5. Drag and drop **all files** from this folder (`index.html`, `staff.html`, `admin.html`, `app.js`, `firebase-config.js`, `manifest.webmanifest`, `manifest-staff.webmanifest`, `manifest-admin.webmanifest`, `sw.js`, `icon.svg`, `.nojekyll`, `.gitignore`) and click **Commit changes**.
   *(Tip: Never upload `.csv` or `.backup.json` files to GitHub — `.gitignore` already hides them.)*
6. Go to your repo's **Settings** -> **Pages** (left sidebar).
7. Under **Build and deployment**:
   - **Source**: Deploy from a branch
   - **Branch**: `main` and `/ (root)` -> click **Save**.
8. Wait 1–2 minutes and refresh the **Settings -> Pages** page. Your live HTTPS link will appear at the top, for example:
   `https://YOUR-USERNAME.github.io/pdvr-loyalty/`

---

## Part 3: First-Time Admin & Staff Setup (2 Minutes)

1. Open your Admin link in a browser:
   `https://YOUR-USERNAME.github.io/pdvr-loyalty/admin.html`
   *(On iPhone Safari or Android Chrome, tap Share -> **Add to Home Screen** on this exact page to install the dedicated **PDVR Admin** app.)*
2. The first time you open it, you will see **Owner First-Time Setup**:
   - Enter your private **Admin User ID** (e.g., `owner`), **Display Name**, and **PIN / Password** (minimum 4 characters).
   - Click **Create Owner Account**.
   *(Once created, that setup screen disappears forever and becomes a private User ID + PIN login screen.)*
3. Inside Admin HQ:
   - Tap **Staff** at the bottom -> create logins for your employees (**Staff User ID**, **Display Name**, **PIN** min 4 digits/chars). Employees cannot sign up on their own — only you can add, disable, or remove them.
   - Tap **Setup/QR** at the bottom -> **Print** the **Customer Self-Signup** QR code and stick it at your VR booth!
4. Open the **Staff Booth** link on your counter tablet/phone and add it to the home screen (**PDVR Staff**):
   `https://YOUR-USERNAME.github.io/pdvr-loyalty/staff.html`

---

## How Daily Operations Work
- **Customers** scan the counter QR code on their phone -> sign up with Name, Mobile, Selfie, and optional Friend Member ID -> tap **Install** (or *Add to Home Screen*) to keep their pass like an app.
- **Staff** sign in at `?portal=staff` -> scan the customer's QR code -> verify their face photo -> tap **Add +1 Paid Play Stamp** (or **Redeem Free Play**).
- **Referrals**: When a new player signs up with a friend's Member ID, the referral starts as `PENDING`. When **3 referred friends** each complete their **1st paid play**, the referrer gets **+1 extra free stamp** (1 bonus per 9-stamp card; once that card completes, they can refer 3 more friends for another bonus stamp).

---

## Keeping Firebase 100% Free & Safe
- **Spark Free Limits:** 50,000 reads/day, 20,000 writes/day, 1 GB storage.
- This app caches data locally, loads only 1 customer per lookup, and stores dashboard totals in pre-aggregated counters — meaning even **200+ daily VR plays** use under 5% of your free daily quota.
- **Weekly Backups:** Open **Admin HQ -> Setup/QR -> Export CSV** or **Export JSON** once a week to save a copy on your laptop or Google Drive.
