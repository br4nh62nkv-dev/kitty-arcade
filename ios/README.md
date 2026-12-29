# Kitty Arcade for iPhone and iPad

This folder packages the existing static Kitty Arcade site as a native iOS app. The games run offline inside `WKWebView`. The live website in `deploy/` is not modified.

## What the app does

- Copies `deploy/` into the app bundle with `scripts/sync-web-assets.sh`.
- Leaves Cloudflare-only hosting files behind: `_worker.js`, `_headers`, and `_routes.json`.
- Serves the bundled files from a stable loopback origin (`http://127.0.0.1`, preferred port `18770`) so root-relative URLs such as `/assets/...` and `/kitty-dash/...` resolve the same way they do on the website.
- Keeps `localStorage` on that origin across launches, including the existing keys `kitty-racing`, `kittyarcade-favorites`, `kittyarcade-stickers`, and `kittyArcadeMuted`.
- Supports iPhone and iPad in portrait and landscape, with inline audio, no pinch-zoom, and no rubber-band bounce during play.
- Keeps web content inside the safe area so game controls stay clear of the status bar and home indicator. The native chrome matches each page’s background, and the status bar uses light or dark text for contrast.
- Applies App Store adjustments only to the bundled iOS copy: no Ko-fi donation UI, no Turnstile feedback form or `about/about.js`, browser-specific save wording rewritten for the device, and a privacy page that stays readable offline without outbound links. Any remaining external navigation is held behind a grown-up math check.

## Sync website files

From the repository root:

```sh
ios/scripts/sync-web-assets.sh
```

The Xcode target also runs this script as a build phase, so a normal Simulator build refreshes the bundled games first. Icon generation runs from Terminal; Xcode reuses the committed AppIcon and launch artwork.

Generated files:

- `ios/KittyArcade/Web/` (gitignored; rebuilt from `deploy/`)
- `ios/KittyArcade/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png`
- `ios/KittyArcade/Assets.xcassets/LaunchPaw.imageset/LaunchPaw.png`

## Open and run in Xcode

1. Run the sync script once.
2. Open `ios/KittyArcade.xcodeproj`.
3. Choose an iPhone or iPad Simulator.
4. Run the `KittyArcade` scheme.

Simulator builds do not need a signing team. The bundle identifier is `com.playkittyarcade.app`.

Command-line Simulator build:

```sh
ios/scripts/sync-web-assets.sh
xcodebuild \
  -project ios/KittyArcade.xcodeproj \
  -scheme KittyArcade \
  -destination 'platform=iOS Simulator,name=iPhone 27.2' \
  -configuration Debug \
  CODE_SIGNING_ALLOWED=NO \
  build
```

## Xcode Cloud

1. In App Store Connect, create an Xcode Cloud workflow for this repository.
2. Set the project to `ios/KittyArcade.xcodeproj` and the scheme to `KittyArcade`.
3. Keep the bundle identifier `com.playkittyarcade.app`.
4. The Sync Web Assets build phase copies `deploy/` during CI, so the workflow does not need a separate asset upload.
5. Assign the Apple Developer team in the Xcode Cloud workflow (or in Signing & Capabilities) before a device or TestFlight build. Simulator CI can leave signing disabled.
6. After the first archive, complete App Store privacy answers from the in-app privacy page: no tracking, no accounts, local saves only.

## App Store notes

- Submit as a kids / family game collection with no ads and no account.
- Do not restore the website Ko-fi button or Cloudflare Turnstile form in the iOS bundle.
- Keep outbound links behind the parental gate, or omit them as the bundled privacy page does.
- Saved progress stays on device. Do not rename or clear the existing Kitty Arcade storage keys.
