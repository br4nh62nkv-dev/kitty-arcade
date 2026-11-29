# Builder missions production release — 29 November 2026

Owner approval: “Looks good, please publish.” PR #36 was merged through GitHub with its exact release head pinned. Main was never edited or committed directly.

- Reviewed source: `8adb3f70758e2767fe5212cb8717d923c0dfba69`.
- Release preparation: `5d692389a0874e57b998367e5f6b1ef6f6356318`, changing only the version marker and release-status text. Approved gameplay, artwork and cache rules remained exact.
- Merged/deployed source: `323d5dfb3015409c1835264fa74d593c16de3b1d`.
- Marker: `2026-11-29-builder-missions`.
- Cloudflare Pages project `kitty-arcade`; production deployment `5062308f-5530-4e94-a672-342cbb7d55df`; success `2026-11-29T14:55:14.70634Z`.
- [Live Builder](https://playkittyarcade.com/kitty-builder-isometric/) · [Immutable release](https://5062308f.kitty-arcade.pages.dev).
- Rollback reference: deployment `92c4b300-4b5d-432e-95b5-b2492f2dcb8c`, source `9f2b7598d43b597523b486d827fa0e89b4569853`.

All **283/283 public files** match the exact merged deploy archive, excluding only the pre-existing Cloudflare analytics script injected into HTML at the edge. There were 282 unique asset hashes and seven uploads. Existing headers were retained; main/www version endpoints expose the marker with Cache-Control: no-store. Direct Upload, DNS, Access, build settings and runtime dependencies remain unchanged.

Production passed **533/533 Chromium/WebKit browser checks**. Four disposable phone/desktop profiles played all five ideas with Pip or Mochi, completing 20 actual goal-and-home journeys. Native homepage launch, shared sound toggling, manual piece movement, preview-only hints, real placement and toy rides, pause/hidden/resume during a bounce, replay, correct camera names, idempotent Helpful Builder awards, reload and all completed cards were checked. Two additional small-phone layouts verify real touch targets and a native Chromium picture-area swipe. Future mission-book bytes, unfinished Free Build previews, original Undo history, recovery, four backups, album, favorite IDs, muted preference, old sticker timestamps, artwork and primary gardens remain protected. No script errors or missing first-party assets were reported. Only fresh disposable browser data was used; user data was not accessed.

[Release metadata](builder-missions-production-2026-11-29/release.json) · [Browser results](builder-missions-production-2026-11-29/browser-results.json) · [Phone chooser](builder-missions-production-2026-11-29/phone-ideas.webp) · [Desktop completion](builder-missions-production-2026-11-29/desktop-mochi.webp) · [Small-phone preview](builder-missions-production-2026-11-29/small-phone.webp). These fresh production captures were visually reviewed; only screenshot compression/resizing was applied.

Pre-release validation remains 831 new browser checks, 4,315 existing browser checks, 28 model/rally suites and 40 original-art comparisons. Native controls and read-only snapshots drive the live checks with a controlled animation clock; only storage faults and platform visibility are injected in disposable contexts. HTTPS file/header verification uses normal certificate validation. Automated browsers use the environment-specific certificate override. Physical iPhone/iPad Safari, audible sound, real 120Hz hardware and child playtesting were not performed. Logs: `/tmp/builder-missions-public-verification.log`, `/tmp/builder-missions-live-smoke.log`.

Publication is complete. This separate release-record branch adds documentation and evidence only; it changes no deployed runtime files and authorizes no further feature development or deployment.
