# Sweet Crush World — Free Android APK & AdMob Setup

This project is pre-configured with **Capacitor** and **`@capacitor-community/admob`** using your real AdMob IDs, plus an automatic **GitHub Actions** APK builder (`.github/workflows/build-android.yml`).

## Option A: Build APK Automatically on GitHub (No PC Required)

1. Push this project to GitHub using the **GitHub** button in AI Studio.
2. Open your repository on GitHub and tap the **Actions** tab.
3. Open the latest **Build Android APK** run and download **`sweet-crush-world-apk`** from **Artifacts** (unzip it to get `app-debug.apk` and install on your phone).

## Option B: Build the Android Project Locally (PC / Android Studio)

After downloading or cloning this repository to your computer:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
```

## 2. Add Your AdMob App ID to AndroidManifest.xml

Open `android/app/src/main/AndroidManifest.xml` and add this `<meta-data>` inside `<application>`:

```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-4424282761396749~5748144838"/>
```

*(Replace with your own **App ID** from [admob.google.com](https://admob.google.com) if you create a new app.)*

## 3. Configured AdMob IDs

Your App ID, Banner ID, and Rewarded ID are already configured in `capacitor.config.ts` and `src/utils/admob.ts`:
- **App ID:** `ca-app-pub-4424282761396749~5748144838`
- **Banner (`Runing`):** `ca-app-pub-4424282761396749/5211737024`
- **Rewarded (`Rewards_1`):** `ca-app-pub-4424282761396749/2046371840`

*(Optional)* To override IDs or add an Interstitial ad unit later, create a `.env` file (see `.env.example`):

```env
VITE_ADMOB_APP_ID="ca-app-pub-4424282761396749~5748144838"
VITE_ADMOB_BANNER_ID="ca-app-pub-4424282761396749/5211737024"
VITE_ADMOB_INTERSTITIAL_ID=""
VITE_ADMOB_REWARDED_ID="ca-app-pub-4424282761396749/2046371840"
VITE_ADMOB_TESTING="false"
```

Then sync and open Android Studio:

```bash
npm run cap:android
```

In Android Studio, go to **Build > Build Bundle(s) / APK(s) > Build APK(s)** to generate your free APK!
