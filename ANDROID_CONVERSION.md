# Android Conversion Guide

This guide will help you convert the HexCode Guessing Game web app to an Android app for Google Play Store.

## Option 1: Using Capacitor (Recommended)

Capacitor allows you to wrap your existing React web app as a native Android app with minimal code changes.

### Prerequisites
- Android SDK installed
- Android Studio installed
- Java Development Kit (JDK) 11+
- Node.js and npm

### Steps

1. **Build the web app for production:**
   ```bash
   npm run build
   ```

2. **Install Capacitor CLI and core:**
   ```bash
   npm install @capacitor/core @capacitor/cli
   ```

3. **Initialize Capacitor in your project:**
   ```bash
   npx cap init
   ```
   When prompted:
   - App name: HexCode Game
   - App Package ID: com.hexcodegame.app
   - Project type: web
   - Web assets directory: dist

4. **Add Android platform:**
   ```bash
   npx cap add android
   ```

5. **Sync web files to Android:**
   ```bash
   npx cap sync
   ```

6. **Open Android Studio:**
   ```bash
   npx cap open android
   ```

7. **In Android Studio:**
   - Let it build the project (Gradle sync)
   - Select your device or create an emulator
   - Click "Run" (or Shift + F10)

### Building APK for Release

1. **In Android Studio:**
   - Go to Build → Generate Signed Bundle/APK
   - Select APK
   - Create or select a keystore
   - Choose release build type
   - Click Finish

2. **Upload to Google Play Console:**
   - Create a Google Play Developer account ($25 one-time fee)
   - Create new app
   - Fill in store listing details
   - Upload your signed APK
   - Set pricing and distribution
   - Submit for review

## Option 2: Using React Native Expo

If you prefer a pure React Native approach:

```bash
npx create-expo-app HexCodeGame
cd HexCodeGame
npm install expo-dev-client
```

Then refactor the App.tsx to use React Native components instead of HTML/web components.

## Option 3: Progressive Web App (PWA)

Make it installable from browsers:

1. **Install PWA dependencies:**
   ```bash
   npm install workbox-cli
   ```

2. **Create a web manifest (manifest.json):**
   ```json
   {
     "name": "HexCode Game",
     "short_name": "HexCode",
     "start_url": "/",
     "display": "standalone",
     "background_color": "#ffffff",
     "theme_color": "#000000",
     "icons": []
   }
   ```

3. **Add to index.html:**
   ```html
   <link rel="manifest" href="/manifest.json">
   <meta name="theme-color" content="#000000">
   ```

4. **Wrap with TWA (Trusted Web Activity) for Google Play:**
   - Use Bubblewrap tool
   - Package PWA as native app

## Post-Launch Checklist

- [ ] Test on multiple Android devices
- [ ] Check color display accuracy
- [ ] Verify input validation
- [ ] Test scoring system
- [ ] Check performance on low-end devices
- [ ] Set up analytics (optional)
- [ ] Configure crash reporting (optional)
- [ ] Create app icon (1024x1024px)
- [ ] Create screenshots for Play Store
- [ ] Write compelling app description
- [ ] Set content rating
- [ ] Configure pricing

## Google Play Store Requirements

- Minimum API level: 21 (Android 5.0)
- Target API level: Latest (33+)
- 64-bit APK required
- Valid app signing certificate
- Privacy policy (required for all apps)
- Content rating questionnaire

## Helpful Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Android Studio Guide](https://developer.android.com/studio)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [React Native Docs](https://reactnative.dev/)
