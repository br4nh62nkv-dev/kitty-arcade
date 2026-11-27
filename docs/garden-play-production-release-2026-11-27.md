# Claw, Rescue and Maze production release — 27 November 2026

Approved by “Looks good, go live. Move forward with the next few.” PR #29 merged through GitHub; main was never edited directly.

- Reviewed runtime: `c45c162fda4c4de126e7a19c95797e1c7be6f94a`.
- Release preparation: `e3a251aa981fead06dffefc5fd8bcb3d8786fb56`, changing only the site marker and status documentation.
- Merged source: `732fc614e070101a46aa47f494ab7193fad19d8f`.
- Marker: `2026-11-27-garden-play`.
- Cloudflare Pages `kitty-arcade`, main production, deployment `d02f2b2f-c195-4759-988e-c462d5639ffa`; success `2026-11-27T11:16:58.946933Z`.
- Live: https://playkittyarcade.com. Immutable address: https://d02f2b2f.kitty-arcade.pages.dev.
- Rollback: `f14afa66-560b-4402-a169-eb973197bc52`, source `313cd98acfcd92fa05561e632204351abb5e7b0d`.

All 229 public files matched the exact merged deploy archive, excluding the existing edge-injected analytics tag for HTML comparisons. There were 228 unique asset hashes and sixteen uploads. The existing headers are preserved; main/www version endpoints expose the new marker with `Cache-Control: no-store`. No DNS, access, account or build settings changed. Pages remains Direct Upload without automatic Git deployment.

The [batch review](arcade-garden-play-batch.md) records the reviewed model/browser/regression results. Release preparation reran all 55 model scenarios. Four disposable production browser contexts (Chromium/WebKit, phone/desktop) passed actual directional/Drop input and a naturally delivered Claw prize, pictured shelf, protected future shelf, a fully solved Little maze through real keys, editable multi-stroke Rescue with exact Undo and a natural reunion, pause, unchanged old records and unrelated saved art, existing stickers and mute. No first-party asset errors or page errors were reported. User browser storage was not accessed.

Logs: `/tmp/garden-play-public-verification.log`, `/tmp/garden-play-live-smoke.log`; captures/results: `/workspace/garden-play-live-review/`. Public asset/header requests used normal HTTPS verification; browser contexts used the environment-specific certificate override. Physical iPhone/iPad Safari, real audio and child playtesting were not performed.

The next batch develops Tower milestones/practice, a Dress-Up wardrobe and beginner Color Kitty pages from this release on independent branches. Those changes require their own review and publication approval.
