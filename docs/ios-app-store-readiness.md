# Kitty Arcade for iOS – release readiness

Status: feature-branch implementation; not merged, deployed, signed, or submitted.

## Preflight implementation

- App-specific support and privacy pages. Both can be read offline; the external contact form is linked only behind the native parent check. The public website's existing privacy information and games are not replaced.
- Grown-up math challenge for each external website or native Files export request. No persistent unlock.
- Native PNG exports for Color Kitty, Dress-Up, Bakery (design and gift box), Car Wash (postcard and saved garage design). Save via Files only; no Photos permission. Do not share externally without the adult gate.
- Loopback startup runs off the main thread and offers retry. Once a preferred port is saved, a failure never silently changes the storage origin. All existing game data keys remain unchanged.
- Content security policy on local responses; main-frame native bridge check and first-party outbound URL allowlist.
- Racing’s old site worker is unregistered before initial gameplay. Only the Racing cache prefix is removed; the iOS copy stops installing that service worker. Website Racing behavior and all localStorage are preserved.

## Release blockers and follow-up

1. [ ] Confirm the app privacy policy's factual statements and operator contact details, international children's privacy obligations, and support availability. The existing website private feedback form is the intended contact route; provision an optional dedicated public support address only if its owner confirms it.
2. [ ] Approve publication of the new app-specific support/privacy URLs; check both URLs in Safari and verify the actual feedback form receives a test message without child details. This branch does not publish anything.
3. [ ] Run a clean signed Xcode archive using the currently accepted iOS SDK. Inspect archive resources, privacy manifest/reason declarations, bundle identifier, icon, and App Store Connect disclosures.
4. [ ] Run an iPhone and iPad simulator build and the native smoke tests below.
5. [ ] Install via TestFlight on physical iPhone and iPad. Validate each game, portrait/landscape, iPad resizing, backgrounding, sound, haptics, accessibility, Quick Actions, and first launch in airplane mode.
6. [ ] Confirm all age-rating questionnaire answers and category. The current Kitty Invaders instructions mention shooting mice and red laser dots; evaluate actual gameplay under Apple's cartoon/fantasy violence descriptors. Also review the simulated claw machine, older-player arcade modes, and all licensed/original art and audio. This PR does not change game content or assert a 4+ rating.
7. [ ] Prepare accurate screenshots (native home, games, Parents, offline play), description, support and privacy metadata, review notes, and distribution selection.
8. [ ] Submit for Apple review only with owner approval and promptly address reviewer feedback.

## Native smoke and regression matrix

- Fresh install with airplane mode enabled: launch, play all 23 games without downloads, navigate to home (All), view Privacy and Support offline.
- Update from the prior app build after saving favorites, stickers, Racing upgrades, creative designs, and recent-game choices. Verify identical progress, including a populated legacy Racing service-worker cache; Racing should load the new bundled version without resetting saves.
- Force the previously persisted loopback port to be unavailable using a debug test; check the friendly retry and no switch of origin, then release the port and retry.
- Contact: tap the Parents Support row, open the form, cancel/enter a wrong answer, then answer correctly; only the correct challenge opens Safari. Repeat via local privacy and support pages. Try tapping rapidly; no stale action may run.
- Exports: Color Kitty, Dress-Up, Bakery design, Bakery gift box, Car Wash postcard, and saved garage postcard. Cancel or answer incorrectly; no file is exported. Solve the challenge and export to On My iPhone/iPad; inspect the PNG; cancel the picker; repeat. Test a cloud provider only with a grown-up.
- Try unexpected external links, scripts, images, fetch and form posts in a development-only test. None should load inside the game WebView.
- Audio: mute/silent mode, lock screen, calls and switching apps; verify repeated pause/resume never loses manually selected mute.
- Check VoiceOver labels, Dynamic Type in Parents, and safe areas on small iPhones, portrait/landscape and iPad.

## App Review notes (draft; match to final tested binary)

Kitty Arcade is a self-contained collection of 23 original cat-themed games and creative activities. All game code, graphics and sounds are included with the application. Native features include haptics, a Parents settings interface, Home Screen Quick Actions, audio interruption management, and a Files export for creations. Parent checks protect external navigation and export. There are no ads, accounts, in-app purchases, subscriptions, or chat. Progress is stored locally. No login or network connection is needed for gameplay.

## Validation record for this branch

The source-level Python tests and Node bridge tests are intended to be repeatable from a full checkout. A successful Linux test is not evidence of a working iOS build; do not mark native device testing complete until the signed build is verified. The repo's web game suites should be rerun from a full checkout if shared gameplay files change.
