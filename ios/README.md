# Kitty Arcade for iPhone and iPad

This folder packages the existing static Kitty Arcade site as a native iOS app. The games run offline inside `WKWebView`. The existing web games in `deploy/` are not modified. The shared static site also contains dedicated app support and privacy pages.

## What the app does

- Copies `deploy/` into the app bundle with `scripts/sync-web-assets.sh`.
- Leaves Cloudflare-only hosting files behind: `_worker.js`, `_headers`, and `_routes.json`.
- Serves the bundled files from a stable loopback origin (`http://127.0.0.1`, preferred port `18770`) so root-relative URLs such as `/assets/...` and `/kitty-dash/...` resolve the same way they do on the website.
- Keeps `localStorage` on that origin across launches, including the existing keys `kitty-racing`, `kittyarcade-favorites`, `kittyarcade-stickers`, and `kittyArcadeMuted`.
- Supports iPhone and iPad in portrait and landscape, with inline audio, no pinch-zoom, and no rubber-band bounce during play.
- Keeps web content inside the safe area so game controls stay clear of the status bar and home indicator. The native chrome matches each page’s background, and the status bar uses light or dark text for contrast.
- Applies App Store adjustments only to the bundled iOS copy: no Ko-fi donation UI, no Turnstile feedback form or `about/about.js`, browser-specific save wording rewritten for the device, and app support/privacy pages that stay readable offline. The only permitted external navigation is to first-party Kitty Arcade support or website pages, behind a one-time grown-up multiplication/addition challenge.
- Adds native iPhone and iPad touches without changing `deploy/`: haptic feedback, an ambient audio session, Home Screen Quick Actions, and a native Parents sheet.

## Native iOS features

These features live only in the iOS app. The 23 web games are unchanged.

- **Haptics.** A `WKScriptMessageHandler` bridge, injected at document start, asks UIKit for light impact, selection, or success feedback when a child taps a game card, favorite heart, sound toggle, area tab, or other key buttons. Feedback is on by default, stored in `UserDefaults` as `kittyArcadeHapticsEnabled`, and no-ops on devices without a Taptic Engine. iPad play stays silent unless the hardware supports haptics.
- **Audio session.** The app uses `AVAudioSession` category `.ambient` with `.mixWithOthers`, so the silent switch is respected and other apps’ audio can continue. Phone-call interruptions and backgrounding pause WebView media and tracked `AudioContext` playback; returning to the app resumes only what the native shell paused. The existing `kittyArcadeMuted` preference is left untouched.
- **Home Screen Quick Actions.** Long-pressing the Kitty Arcade icon offers up to four games. On first launch the defaults are Kitty Racing, Feed the Kitty, and Kitty Dash. After play, the list follows recent picks and favorites reported from the WebView. The shortcuts are registered at runtime so the Home Screen list stays unique. Cold launch and warm launch both open the chosen game.
- **Parents sheet.** Home shows a native Parents button. The homepage “For parents” link also opens this sheet. It uses UIKit controls for the haptics switch, app version, offline status, and links to About, Privacy, the parent guide, and App support. Opening the public website still requires the grown-up math check. Gameplay screens keep the existing safe-area inset and status-bar contrast, with no extra native bar over the games.

- **Native picture export.** Existing PNG downloads in Color Kitty, Kitty Dress-Up, Kitty Bakery (including gift boxes), and Kitty Car Wash (including saved garage designs) use the native Files picker. The parent check protects access to other storage providers. A temporary PNG is removed after success/cancel, or cleaned at next launch. No photo-library permission is requested.
- **Offline hardening.** The loopback port is persisted and never silently changed after it has been selected. Startup retries do not block the UI thread. The local server declares a resource policy that permits bundled assets, data/blob media, and same-origin game requests while blocking unexpected external subresources and form posts. Native messages are accepted only from our local main-frame documents. At launch a preparation page unregisters only the old Racing service worker and deletes only its own named caches; the iOS copy of Racing no longer registers a site worker. Existing saved-progress keys are untouched.

## App Store support and privacy URLs

After the dedicated pages are published with explicit approval, use:
- Support URL: `https://playkittyarcade.com/app/support/`
- Privacy Policy URL: `https://playkittyarcade.com/app/privacy/`

The support page links to the existing private, grown-up website contact form. A separate public support email has **not** been verified or provisioned. The policy is app-specific and is also bundled offline (including the legacy Privacy path). Review the policy and contact workflow before publication and accurately complete App Store Connect privacy answers against the final archived binary.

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

## Automated preflight checks

From the repository root:

```sh
python3 ios/scripts/test-ios-adjustments.py
node ios/scripts/test-native-bridge.cjs
```

These tests exercise bundling on a temporary website copy, the actual injected JS bridge, picture-export routing, and repeated audio suspension. The tests do not compile Swift or prove native file picker behavior. See [App Store readiness roadmap](../docs/ios-app-store-readiness.md) for release validation.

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
- Keep outbound links behind the parental gate; only the first-party website and support destinations are allowed.
- Saved progress stays on device. Do not rename or clear the existing Kitty Arcade storage keys.
- Native haptics, Quick Actions, and the Parents sheet are part of the iOS app shell. They do not add tracking, accounts, or outbound gameplay requests.
