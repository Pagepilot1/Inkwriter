# InkWriters apps for iPhone and Android

These are the store versions of the InkWriters app. They open the live app at
https://www.inkwriters.co/app/ inside a native shell (Capacitor 9), so every change
to the website app shows up in the phone apps straight away, with no new store release.

What the shell adds: the InkWriters icon and launch screen, a status bar in the brand
colours, an offline screen, links to other sites (such as Amazon) opening in the phone's
browser, and a marker (`InkWritersApp` in the user agent) that hides membership plans
and resource kits, which the stores would require to be sold through their own billing.

## Store requirements already in place

- Account deletion inside the app: Profile, Delete account. Web page: /delete-account.html
- Privacy policy: /privacy.html. Terms of use: /terms.html
- Report and block on posts and replies, and team moderation
- Nothing is sold in the app

## Building in the cloud (no Mac needed)

Two GitHub Actions workflows in `.github/workflows/` do the builds:

| Workflow | What it makes | Needs |
|---|---|---|
| **Android app** | A test APK on every run (download it from the run's Artifacts and install it on an Android phone). With the signing secrets, also the signed `.aab` for Google Play. | Nothing for the test APK. For Play: the 4 Android secrets below. |
| **iPhone app** | Builds on a cloud Mac and uploads to App Store Connect, where it appears in TestFlight. | An Apple Developer account and the 4 Apple secrets below. |

Run either one from the repository's **Actions** tab, then **Run workflow**.

### Android signing secrets (GitHub, Settings, Secrets and variables, Actions)

Create an upload key once. On any computer with Java installed:

```
keytool -genkeypair -v -keystore inkwriters-upload.jks -alias inkwriters -keyalg RSA -keysize 2048 -validity 10000
```

Keep the file and its passwords somewhere safe (a password manager). Then add these secrets:

- `ANDROID_KEYSTORE_BASE64`: the file encoded as base64 (`base64 -i inkwriters-upload.jks`)
- `ANDROID_KEYSTORE_PASSWORD`: the keystore password
- `ANDROID_KEY_ALIAS`: `inkwriters`
- `ANDROID_KEY_PASSWORD`: the key password

Use Play App Signing when you create the app in the Play Console (it's the default), so Google keeps the final signing key.

### Apple secrets

In App Store Connect, open Users and Access, Integrations, App Store Connect API, and create a key with the **App Manager** role. Then add:

- `APP_STORE_CONNECT_KEY_ID`: the key's ID
- `APP_STORE_CONNECT_ISSUER_ID`: the Issuer ID shown above the keys
- `APP_STORE_CONNECT_KEY_BASE64`: the downloaded `.p8` file encoded as base64
- `APPLE_TEAM_ID`: your Team ID, from the Membership page of developer.apple.com

Before the first upload, create the app record in App Store Connect with the bundle ID `co.inkwriters.app`.

## Store listing

Text, privacy answers, review notes and screenshots are in `store/`. See `store/LISTING.md`.

## Changing the app

- Website app changes: edit and deploy the site as usual. The phone apps pick them up.
- Shell changes (icon, name, version): edit this folder. Bump `versionName` in
  `android/app/build.gradle` and `MARKETING_VERSION` in the Xcode project, then run both workflows.
  Build numbers come from the workflow run number.
- To regenerate icons and launch screens from `assets/`: `npx @capacitor/assets generate --ios --android`
- After changing plugins or `capacitor.config.json`: `npx cap sync` (Node 24 or newer).
