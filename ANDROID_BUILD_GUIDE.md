# Android Build Guide (Capacitor 9)

SathiSarthi packages cleanly as a native Android APK/AAB (`com.sathisarthi.app`) via Capacitor 9.

---

## 1. Prerequisites
- **Node.js:** v24.x (verified `v24.18.1`)
- **Android Studio:** 2026.1.4 or newer with Android SDK Platform 37 (`compileSdkVersion = 37`, `targetSdkVersion = 37`, `minSdkVersion = 26`)
- **JDK:** Java 21 (bundled with Android Studio)

## 2. Environment Configuration for Mobile Binary
Mobile Android builds run inside Capacitor (`https://localhost` / `capacitor://localhost`) and **must** point API calls to your deployed Vercel HTTPS backend:
```bash
# In .env before building web bundle for Android:
VITE_API_BASE_URL=https://sathisarthi.vercel.app
```

## 3. Build & Sync Steps
```bash
# 1. Install dependencies & build production web assets
npm install
npm run build

# 2. Sync assets & plugins into native Android project
npx cap sync android

# 3. Open in Android Studio or build via Gradle
npx cap open android
```

Or via command line (with Android SDK + Java 21 configured):
```bash
cd android
./gradlew assembleDebug       # Creates debug APK for testing
./gradlew bundleRelease       # Creates Play Store .aab (requires signing keystore)
```

## 4. Key Native Integrations Included
- **Deep Links (`AndroidManifest.xml`)**: Verified App Links for `https://sathisarthi.vercel.app` and `sathisarthi://` custom scheme handled by `src/lib/capacitorBridge.ts`.
- **Hardware Back Button & Status Bar**: Graceful history navigation & theme-aware status bar styling (`#a83223` light / `#121110` dark).
- **Push Notifications Ready**: Includes `POST_NOTIFICATIONS` permission in `AndroidManifest.xml` and optional `google-services.json` auto-apply in `android/app/build.gradle`. Place your real `google-services.json` into `android/app/` before enabling FCM.
