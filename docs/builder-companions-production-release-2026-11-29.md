# Builder companions production release — 29 November 2026

Owner approval: “Looks great, publish and move to the next phase.” PR #35 was merged through GitHub with its exact release head pinned. Main was never edited directly.

- Reviewed source: `e68e2dad9bfdc2f36a7e97be43fe1c4fd207fb4a`.
- Release preparation: `219a36e4d4f755d63b43ab0111eabfe4180f0872`; only the version marker and release-status text changed. All 27 model/rally suites passed again.
- Merged/deployed source: `9f2b7598d43b597523b486d827fa0e89b4569853`.
- Marker: `2026-11-29-builder-companions`.
- Cloudflare Pages project `kitty-arcade`; production deployment `92c4b300-4b5d-432e-95b5-b2492f2dcb8c`; success `2026-11-29T03:56:45.568733Z`.
- [Live Builder](https://playkittyarcade.com/kitty-builder-isometric/) · [Immutable release](https://92c4b300.kitty-arcade.pages.dev).
- Rollback reference: deployment `75435c9b-dd38-457e-84c7-f371f6aad67b`, source `ae124c38ccb770753a9b0517aad57e123a0ac28c`.

All 281 public files match the exact merged deploy archive, excluding only the pre-existing Cloudflare analytics script injected into HTML at the edge. There were 280 unique asset hashes and six uploads. Existing headers were retained; both domain version endpoints expose the marker with Cache-Control: no-store. Direct Upload, DNS, Access, build settings and runtime dependencies are unchanged.

Four disposable Chromium/WebKit contexts at 390×844 and 1440×900 passed **188/188 live browser checks**. Native homepage launch, two-kitty exploration, actual slides and bounces, pause, real yarn approaches and six received passes, replay, camera turns/focus, rotation, hidden/resume behavior, exact construction/backups/album/sticker preservation, reload, shared sound setting and console/missing assets were checked. Current phone/desktop captures were visually reviewed. Native controls and read-only snapshots drive the checks; no production game state is assigned. Only fresh disposable browser data was used.

Pre-release evidence: 27 model/rally suites, 552 new browser checks, 3,521 existing checks and 40 original-art comparisons. Physical iPhone/iPad Safari, audible sound, real 120Hz hardware and child playtesting remain outstanding. HTTPS byte/header checks used normal certificate validation; automated browsers used the environment-specific certificate override. Logs: `/tmp/builder-companions-public-verification.log`, `/tmp/builder-companions-live-smoke.log`; results/captures: `/workspace/builder-companions-production-review/`.

The next phase starts separately from this released main on `codex/kitty-builder-missions`: optional pictured building missions with gentle hints and real play-tested goals. It requires its own review and future publication approval.
