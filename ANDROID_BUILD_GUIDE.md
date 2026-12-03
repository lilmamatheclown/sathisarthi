# Android Build Guide (Capacitor 9)

SathiSarthi (`com.sathisarthi.app`) packages cleanly as a production Android `.apk` (direct test/install) and `.aab` Android App Bundle (Google Play Store release) using Capacitor 9.

---

## 1. Prerequisites (Install Once on Your Build Machine)
- **Node.js:** v24.x (`node -v`)
- **Java JDK 21:** Required by Gradle 9.8.2 (`java -version`). Installed automatically inside Android Studio JBR, or install Eclipse Temurin JDK 21 (`winget install EclipseAdoptium.Temurin.21.JDK`).
- **Android Studio + Android SDK Platform 37:**
  - Configured in `android/variables.gradle`: `compileSdkVersion = 37`, `targetSdkVersion = 37`, `minSdkVersion = 26`.
  - Set `ANDROID_HOME` (`C:\Users\<USER>\AppData\Local\Android\Sdk`) or create `android/local.properties` with `sdk.dir=C:\\Users\\<USER>\\AppData\\Local\\Android\\Sdk`.

---

## 2. Production API Origin for Mobile Binary
Inside the Android WebView (`https://localhost`), API requests are routed cleanly to your deployed HTTPS backend with full CORS support in `server/app.ts`.
Verify `.env` contains your live HTTPS deployment before building:
```bash
VITE_API_BASE_URL=https://sathisarthi.vercel.app
```

---

## 3. Generate Upload Signing Keystore (One-Time Setup)
Never commit `.jks` keystores or signing passwords to Git. Create the upload key outside the repository:
```powershell
keytool -genkey -v -keystore C:\Users\<USER>\sathisarthi-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias sathisarthi
```
Then copy `android/keystore.properties.example` to `android/keystore.properties` (already gitignored) and fill in your keystore path and passwords:
```properties
SATHI_UPLOAD_STORE_FILE=C:/Users/<USER>/sathisarthi-upload.jks
SATHI_UPLOAD_KEY_ALIAS=sathisarthi
SATHI_UPLOAD_STORE_PASSWORD=your_store_password
SATHI_UPLOAD_KEY_PASSWORD=your_key_password
```

---

## 4. Build Web Bundle, Sync Capacitor & Compile APK / AAB
```powershell
# 1. Build web assets + sync into native Android project
npm run android:prepare

# 2. Build signed Release AAB for Google Play Store upload
npm run android:aab
# Output: android/app/build/outputs/bundle/release/app-release.aab

# 3. Build Release APK (device install) or Debug APK (USB testing)
npm run android:apk:release
npm run android:apk:debug
# Output: android/app/build/outputs/apk/release/app-release.apk
```
To bump versions on future Play Store releases:
```powershell
cd android
.\gradlew bundleRelease -PsathiVersionCode=2 -PsathiVersionName=1.0.1
```

---

## 5. Production Security & Native Integrations Pre-Configured
- **Branded Adaptive Icons & Splash Screens:** Generated from SathiSarthi branding across `mdpi`–`xxxhdpi` (`npm run android:assets`).
- **HTTPS-Only Network Security:** `android:usesCleartextTraffic="false"` and `res/xml/network_security_config.xml` block insecure HTTP traffic.
- **No Sensitive Auto Backup Leakage:** `android:allowBackup="false"` in `AndroidManifest.xml`.
- **R8 / ProGuard Hardening:** `minifyEnabled true` + `shrinkResources true` + Capacitor WebView keep rules in `android/app/proguard-rules.pro`.
- **Android 11+ `<queries>` Package Visibility:** Configured for UPI payments (`upi://`), WhatsApp alerts (`com.whatsapp`), SOS dialer (`tel:`), support mail (`mailto:`), and external browser links.
- **Verified App Links & Back Handling:** Handled via `src/lib/capacitorBridge.ts` + `public/.well-known/assetlinks.json`.
