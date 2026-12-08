# Publishing HexCode on Google Play

HexCode is already an installable web app (PWA), so the simplest route to the Play Store is a
**Trusted Web Activity (TWA)**: a thin Android app that opens the live site full-screen, with no
browser bar. Google's **Bubblewrap** tool builds it. Updates then ship with a normal `git push`;
you only re-upload to Play when the Android wrapper itself changes.

> This replaces the Capacitor route in `ANDROID_CONVERSION.md` for most purposes. Capacitor bundles
> the files into the app instead, which means a store upload for every game update.

## What you need (one-time)

- A **Google Play developer account**: one-time $25 fee at <https://play.google.com/console>
- **Node.js** (already installed) and roughly 1 GB of space. Bubblewrap downloads its own JDK and
  Android SDK the first time.
- The **privacy policy** URL: already in this repo at `/privacy.html`
  (e.g. `https://darkangel9754.github.io/Hexcode/privacy.html`)

## 1. Pick the address the app opens

A TWA hides the browser bar only if the site proves the app belongs to it, using a file at
**`https://<domain>/.well-known/assetlinks.json`**, at the root of the domain.

- **GitHub Pages** serves HexCode from `/Hexcode/`, not the domain root. You'd need a second repo
  named `DarkAngel9754.github.io` just to hold that file.
- **Netlify** serves HexCode from the domain root, so the file can live in this repo.

**Use the Netlify address.** The steps below assume it; call it `https://YOUR-SITE.netlify.app`.

## 2. Generate the Android project

```bash
npm install -g @bubblewrap/cli
mkdir hexcode-android
cd hexcode-android
bubblewrap init --manifest https://YOUR-SITE.netlify.app/manifest.webmanifest
```

Bubblewrap reads the name, icons and colors from the app's manifest and asks a few questions:

- **Package ID**: something like `io.github.darkangel9754.hexcode`. It's permanent once published.
- **Signing key**: let it create one. **Back up the `.keystore` file and its passwords**: without
  them you can never update the app. Keep `hexcode-android/` out of this repo (it holds the key).

Then build:

```bash
bubblewrap build
```

This produces `app-release-bundle.aab` (for Play) and an `.apk` you can install on your own phone to test.

## 3. Link the site to the app

```bash
bubblewrap fingerprint generateAssetLinks
```

This writes an `assetlinks.json`. Copy it into this repo at `public/.well-known/assetlinks.json`, then
commit and push so Netlify serves it at `https://YOUR-SITE.netlify.app/.well-known/assetlinks.json`.

> After uploading to Play, also add the **Play App Signing** key's SHA-256 fingerprint (Play Console →
> your app → Setup → App signing) to the same file. Google re-signs the app, and without that
> fingerprint the browser bar shows up again for store installs.

## 4. Create the Play listing

In Play Console: **Create app**, then fill in:

- **Category**: Education (or Games → Puzzle)
- **Privacy policy**: the `/privacy.html` URL
- **Data safety**: *no data collected, no data shared* (everything stays on the device; see `privacy.html`)
- **Content rating** questionnaire: no violence, ads or user-generated content, so it's rated Everyone
- **Store graphics**: 512×512 icon (`public/pwa-512.png`), a 1024×500 feature graphic and at least
  2 phone screenshots

Upload `app-release-bundle.aab` to the **Internal testing** track first, install it from the test link,
and check that the browser bar is hidden and offline play works. Then promote it to Production.

## Updating later

- **Game changes**: just `git push`. The app loads the live site and its service worker updates itself.
- **Wrapper changes** (name, icon, package settings): bump the version in `twa-manifest.json`, run
  `bubblewrap update` and `bubblewrap build`, then upload the new `.aab`.
