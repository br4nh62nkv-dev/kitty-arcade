# Fish Catch production release — 26 November 2026

Published following the user’s express instruction: “Please go live.” PR #26 was merged through GitHub; main was never edited directly.

- Live game: https://playkittyarcade.com/kitty-catch/.
- Source: `98cf9561f1302be1b114c6bcd7642f5e5468e690`.
- Feature/release preparation: `5a85902b09ff24a88c17455cbdd505eb7a6b1263` on `codex/kitty-fish-catch-refresh`.
- Cloudflare Pages project: `kitty-arcade`; production branch `main`.
- Deployment: `2605939f-a790-4185-9dae-7e4743c9e49b`; succeeded at `2026-11-26T20:52:32.179988Z`.
- Immutable address: https://2605939f.kitty-arcade.pages.dev.
- Release marker: `2026-11-26-fish-pond-refresh`.
- Rollback reference: deployment `bb07e8d8-f5d2-416e-9c3d-ec459c1a22fc`, source `985149af1cef3f5e8c4a92670839ab66beae956e`.

The upload used an exact Git archive of the merged source’s deploy directory: 213 public files, 212 unique hashes, eight newly uploaded assets. Existing headers were retained. No account, DNS, access or build settings changed. Every public file matched its source bytes (excluding the pre-existing edge-injected analytics script when comparing HTML). Main and www version endpoints return the new marker with Cache-Control: no-store; the game retains public, max-age=0, must-revalidate.

## Verification

Before release, all recorded approved game hashes matched the reviewed implementation, whose checks were 13 model, 190 pond browser, 110 site safety, 303 Phase 1, 242 Phase 2 and 382 homepage checks. Release preparation changed only the version marker and release-status documentation; it did not change game behavior.

After release, four disposable Chromium/WebKit contexts at 390px phone and 1440px desktop checked the homepage cover/link, actual touchscreen catches, fast swept catches, empty-water behavior, pause/resume, bounded bitmap, muted sound preference, pictured book/discoveries, exact book reload, both original challenges and the existing timed sticker. Future pond data stayed byte-exact, and seeded old bests, other game saves, artwork and favorites were preserved. No page errors or missing first-party assets were reported. An initial harness attempt evaluated a game hook before navigation finished loading; waiting for initialization corrected the harness without changing gameplay assertions or site files.

Public-file verification used normal HTTPS verification. Browser checks used an environment-specific certificate-check override. Physical iPhone/iPad Safari, actual sound playback and child playtesting have not been performed.

Results and screenshots: `/workspace/kitty-fish-pond-live-review/`. Logs: `/tmp/kitty-fish-pond-public-verification.log` and `/tmp/kitty-fish-pond-live-smoke.log`.
