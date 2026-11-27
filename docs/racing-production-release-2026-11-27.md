# Racing production release — 27 November 2026

Approved by “Go live and continue on. Do multiple games this time.” PR #28 merged through GitHub; main was never edited directly.

- Live: https://playkittyarcade.com/kitty-racing/.
- Reviewed runtime: `26ad99b84601394e892914043f2a56d36a25221a`; release preparation `607b3f2dd3fa1aa6946a1f0ca3fef3b35ce381e4` changes only marker/status documentation.
- Merged source: `313cd98acfcd92fa05561e632204351abb5e7b0d`.
- Marker: `2026-11-27-racing-scenic`.
- Cloudflare Pages `kitty-arcade`, main production; deployment `f14afa66-560b-4402-a169-eb973197bc52`, success `2026-11-27T04:15:16.971146Z`.
- Immutable address: https://f14afa66.kitty-arcade.pages.dev.
- Rollback: `e9d727c5-d93b-4897-8045-3b9d3073388e`, source `c01d1c142894e110d6aa7e39a5897ffe955fcb99`.

Exact merged deploy archive: 222 public files, 221 unique hashes, fourteen new uploads; all public files matched source bytes (excluding the existing edge-injected analytics script for HTML comparisons). Existing headers remain; main/www version endpoints expose the new marker with Cache-Control: no-store. No DNS, access, build or account settings changed. The project remains Direct Upload without automatic Git deployments.

The reviewed model/browser/regression results are in the [Racing guide](kitty-racing-refresh.md). Release preparation reran all 35 model scenarios. Live checks used four disposable Chromium/WebKit phone/desktop contexts: homepage navigation, byte-exact old progress loading, separate course preferences, actual steering and pause, friendly magic, upgraded cars/outfits, preserved pending rewards and unrelated art, and protected future garage records. Both phone contexts finished naturally; desktop finish checks used the existing test helper. Muted preferences remained active; no missing first-party assets or page errors were reported.

Logs: `/tmp/racing-scenic-public-verification.log`, `/tmp/racing-scenic-live-smoke.log`. Captures/results: `/workspace/racing-scenic-live-review/`. Public/header requests used normal HTTPS verification; browser contexts used the environment-specific certificate override. Physical iPhone/iPad Safari, real audio and child playtesting were not performed.

The next batch develops Claw, Rescue and beginner Maze on separate branches from this release. Those changes need their own review and release approval.
