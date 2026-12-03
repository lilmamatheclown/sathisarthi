# Google Play Store Release Guide

Complete production submission checklist for **SathiSarthi — Apni Vibe. Apne Log.** (`com.sathisarthi.app`).

---

## 1. Upload Key, Play App Signing & App Links Setup
1. Build your signed Android App Bundle:
   - Follow `ANDROID_BUILD_GUIDE.md` to generate your upload keystore and run `npm run android:prepare` -> `npm run android:aab`.
   - Upload `android/app/build/outputs/bundle/release/app-release.aab` to Play Console (**Internal Testing -> Closed Testing -> Production**).
2. Enable **Play App Signing** in Google Play Console (**Release -> Setup -> App integrity**).
3. Copy the **App signing key certificate (SHA-256 fingerprint)** from Play Console -> App integrity, replace `REPLACE_WITH_PLAY_CONSOLE_APP_SIGNING_SHA256_FINGERPRINT` inside `public/.well-known/assetlinks.json`, and redeploy Vercel so Android App Links auto-verify cleanly (`https://sathisarthi.vercel.app/.well-known/assetlinks.json`).

---

## 2. Pre-Generated Play Console Store Listing Graphics
Located in `android/play-store-assets/`:
- **App Icon (512×512 PNG)**: `android/play-store-assets/play-store-icon-512x512.png`
- **Feature Graphic (1024×500 PNG)**: `android/play-store-assets/feature-graphic-1024x500.png`
- **Mobile & Tablet Screenshots**: Capture 4–8 clean light/dark screenshots from Home, Discovery filters, Companion Profile, LGBTQ+ Circle, Safety/Venues, and Checkout on phone + 7"/10" tablet aspect ratios.

Store Listing Copy:
- **App Name**: `SathiSarthi`
- **Short Description**: `Verified platonic hangout companions across 50 Indian cities. Safe public venues only.`
- **Target Audience**: **18+ Only** (Strictly prohibit minors; mark "Not designed for children" under Families policy).
- **Content Rating (IARC)**: Complete Social / Peer-to-Peer Companion questionnaire accurately (user-generated profiles, moderation, 18+ age gate, safety controls).

---

## 3. Mandatory Google Play Policy & Data Safety Compliance
1. **Account Deletion URL (Data Safety)**:
   - Submit `https://sathisarthi.vercel.app/delete-account` in Play Console **App Content -> Data Safety -> Delete account URL**.
   - In-app 1-click erasure (`DELETE /api/account`) is active in *Dashboard -> My Profile & Pics*.
2. **Privacy Policy URL**:
   - Submit `https://sathisarthi.vercel.app/legal/privacy-policy`.
3. **Data Safety Disclosures**:
   - Declare Personal Info (name, email/phone, optional city/address, user photos), Financial Info (Razorpay transaction IDs processed via PCI-compliant gateway — card/UPI PINs never stored on SathiSarthi servers), and App Activity/Safety Reports (strictly encrypted in transit via HTTPS/TLS, deletable on user request).
4. **UGC Safety, Moderation & LGBTQ+ Protection Policy**:
   - Play Console requires active moderation, reporting, and blocking on social/companion apps. SathiSarthi ships with `user_reports`, `user_blocks`, automated chat word/contact filtering (`moderateMessageContent`), and admin/moderator approval queues.
5. **Physical Services vs Digital Billing Policy**:
   - In-person hangout bookings (`physical_meetup`) comply as physical real-world services under Google Play's Payments Policy (Razorpay / UPI / Escrow supported).
   - If you sell **purely digital in-app membership unlocks** inside the Play Store APK without a web-only flow, Google Play requires using Google Play Billing for Android users. Keep digital memberships web-managed or add Play Billing SDK (`@revenuecat/purchases-capacitor` or Google Play Billing Library) before offering in-app digital subscriptions inside the Play binary.
6. **App Access Credentials for Play Store Reviewers**:
   - Under Play Console **App Content -> App Access**, provide a non-admin reviewer test phone/email login or clearly document the **Quick Guest / Reviewer Access** flow plus sample booking/delete-account test flow so automated & human Play reviewers can test without getting blocked at KYC/auth gates.
