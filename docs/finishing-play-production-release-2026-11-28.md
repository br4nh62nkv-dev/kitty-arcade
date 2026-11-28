# Bakery, Car Wash and Pong production release — 28 November 2026

Approved by “Looks good, publish and move forward.” PR #32 merged through GitHub; main was never edited directly.

- Reviewed source: `8fcb2cb0b49ab13b2005d70cc84725ca5772ee87`.
- Release preparation: `0aee3d369126c705c21a9a8e430a03b335b2816f`, changing only the marker and two status documents; all 24 model/rally suites passed again.
- Merged source: `db65ed2697458bb415ba30ac48192a12716a653c`.
- Marker: `2026-11-28-finishing-play`.
- Cloudflare Pages `kitty-arcade`, production deployment `d260bd20-a35d-4271-a6cd-fe689e1a66a6`; success `2026-11-28T14:25:12.646007Z`.
- Live: https://playkittyarcade.com. Immutable: https://d260bd20.kitty-arcade.pages.dev.
- Rollback: `55b0179c-6319-4c64-899f-46cab67f95f8`, source `cb753416c207a367fc38093c66a4820e0958f537`.

All 264 public files matched the exact merged archive, excluding only the existing edge-injected analytics tag for HTML comparisons. There were 263 unique hashes and twenty asset uploads. Existing headers stayed intact. Main/www markers and no-store version headers were verified. Pages remains Direct Upload; no DNS, Access, account or build configuration changed.

Four disposable production contexts (Chromium/WebKit, phone/desktop) passed real piping, mixed-treat packing/sharing and reload; preserving an actual half-painted car while viewing another, deliberate clean reopening, fresh washing and reload; and real cooperative Pong returns, pause and record reload. Old records, unrelated art, mute and original sticker timestamps stayed intact. No first-party asset or runtime errors were reported. User browser storage was not accessed.

Pre-release: all 24 model/rally suites and 15 browser suites, with 4,573 named browser checks and ten original Classic smoke flows; see the [review](arcade-finishing-play-batch.md). Release logs: `/tmp/finishing-play-release-models.log`, `/tmp/finishing-play-public-verification.log`, `/tmp/finishing-play-live-smoke.log`; captures/results: `/workspace/finishing-play-live-review/`. Public-file requests used normal HTTPS verification; browser contexts used the environment-specific certificate override. Physical iPhone/iPad Safari, real sound and child playtesting were not performed.

Next: independent Yarn picture shelf, Blocks puzzle and Invaders voyage projects. Their publication requires separate review and approval.
