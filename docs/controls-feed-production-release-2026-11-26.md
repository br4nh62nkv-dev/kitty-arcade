# Controls and Feed production release — 26 November 2026

Published following the user’s instruction: “Looks good. Go live and move on to the next step.” PR #24 and PR #25 were merged through GitHub; no commit was made directly on main. Small README and suite-registration conflicts retained both contributions.

- Source: `985149af1cef3f5e8c4a92670839ab66beae956e`.
- Site: https://playkittyarcade.com.
- Cloudflare Pages project: `kitty-arcade`, production branch `main`.
- Deployment: `bb07e8d8-f5d2-416e-9c3d-ec459c1a22fc`; succeeded at `2026-11-26T20:03:31.085656Z`.
- Immutable address: https://bb07e8d8.kitty-arcade.pages.dev.
- Release marker: `2026-11-26-controls-feed-refresh`.
- Rollback reference: deployment `93cf25b6-6d23-44fd-90d8-e79101368cef`, source `f7049966618c6719909fdcf45867ede40650efe5`.

The upload came from an exact Git archive of the merged source’s `deploy/` tree: 208 public files, 207 unique asset hashes, 21 newly uploaded assets. Existing cache headers were supplied unchanged. No DNS, account, access or build settings changed. The 208 public responses matched the source bytes, excluding the pre-existing edge-injected analytics script when comparing HTML. `version.json` returns `Cache-Control: no-store`; pages retain `public, max-age=0, must-revalidate`.

## Verification

The combined release passed 6 Pong model scenarios, 79 Builder model checks, 13 Feed model checks, 184 controls/progress browser checks, 200 Feed care checks, 110 kid-safe checks, 382 homepage checks, 303 Phase 1 checks, 242 Phase 2 checks, and the desktop/phone Classic Arcade suite. Racing’s update condition timed out in the first combined run. An isolated rerun using the same assertions passed 10/10 checks, including uninterrupted open-race updates, genuine offline replay, scoped cache cleanup, and exact saved-progress preservation. No assertion or runtime change was made to obtain that rerun.

After publication, four disposable browser contexts (Chromium/WebKit × 390px phone/1440px desktop) completed a Feed care cycle and partial-progress reload, opened the original Quick game, recovered an edited Builder garden, reopened the exact primary saved garden, checked larger puzzle controls and the bounded Builder bitmap, and preserved seeded unrelated artwork, favorites and records byte-for-byte. No page errors or missing first-party assets were reported. The shared muted setting remained active.

Live browser automation used an environment-specific certificate-check override; the exact-file and cache-header checks used normal HTTPS verification. Physical iPhone/iPad Safari gestures, audio and child playtesting have not been performed.

## Next project

Kitty Fish Catch starts independently on `codex/kitty-fish-catch-refresh`, based on this merged source. It requires its own review and future release approval. Its new gameplay is not included in this deployment.
