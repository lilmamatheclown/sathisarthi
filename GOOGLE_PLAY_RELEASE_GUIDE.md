# Google Play Store Release Guide

Checklist for publishing **SathiSarthi — Apni Vibe. Apne Log.** (`com.sathisarthi.app`) to Google Play Console.

---

## 1. App Signing & Release Build
1. Generate a private upload keystore outside this repository:
   `keytool -genkey -v -keystore sathisarthi-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias sathisarthi`
2. Configure signing properties locally via `~/.gradle/gradle.properties` or Android Studio **Build -> Generate Signed Bundle / APK -> Android App Bundle (.aab)**. **Never commit `.jks` keystores or signing passwords.**
3. Enable Play App Signing in Google Play Console.

## 2. Store Listing & Branding Assets
- **App Name**: `SathiSarthi`
- **Short Tagline**: `Apni Vibe. Apne Log.`
- **Feature Graphic / OG Preview**: `public/og-image.jpg` (1200x630 — resize to 1024x500 for Play Console header graphic if needed)
- **Launcher Icon**: 512x512 high-res PNG (`public/pwa-512x512.png`)

## 3. Mandatory Google Play Compliance
1. **Account Deletion URL (Data Safety)**:
   - Enter `https://sathisarthi.vercel.app/delete-account` in Play Console **App Content -> Data Safety -> Delete account URL**.
   - In-app instant self-deletion (`DELETE /api/account`) is also built directly into *Dashboard -> My Profile & Pics*.
2. **Digital vs Physical Services Billing**:
   - `physical_meetup` bookings qualify under physical/in-person services; ensure any pure `digital_subscription` perks sold inside the Play Store APK comply with Google Play Billing or remain web-managed per Play policy.
3. **Safety & Moderation**:
   - Play Store User-Generated Content / Social policy requires reporting, blocking, and moderation: all three (`user_reports`, `user_blocks`, admin/moderator queues) are implemented and active.
4. **App Access Credentials for Play Reviewers**:
   - Provide a standard demo test account (NOT an admin account) in Play Console **App Access** instructions so reviewers can verify signup/login, browsing, safety reporting, and account deletion.
