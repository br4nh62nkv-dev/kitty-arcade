# Racing canonical HTML cache repair

Branch `codex/racing-offline-redirects` starts from latest main `a4ef9314369687f0c874f8ad644e987cdc705e9d`. This is a separate, unpublished repair discovered during the approved privacy publication. No merge/deployment is included.

Cloudflare Pages canonicalizes `/kitty-racing/index.html` to `/kitty-racing/` with a 308 redirect. The existing version 8 worker (and counter-only version 10) rejects all redirected responses, so first installation cannot finish. A real live check reproduced this failure; its prior local server never redirected the index alias.

The repair permits a redirected response only for the `./index.html` asset **and** only when the final URL exactly equals the Racing scope's folder URL. It still requires an OK response. Cross-origin, wrong-page, script and image redirects stay rejected; a failed installation never calls `skipWaiting`. The original index alias is cached with the canonical HTML response so both offline navigation forms continue working.

Prepare cache/client **version 11** and marker `2026-12-03-racing-offline-redirect`. An open race is not reloaded, and activation still deletes only older `kitty-racing-*` caches. No game physics, artwork, storage formats, shared helpers or private feedback settings change. The separate mobile PR #39 must use a fresh cache/client number above the final production version (12 if this repair is released); neither that PR nor the existing `chatgpt` branches is changed.

## Validation

- `node tools/test_racing_cache_redirects.cjs`: **7/7** scenarios. Direct and exact canonical HTML installations cache all 29 dependencies; wrong-page, cross-origin, JavaScript, image and non-OK destinations cannot activate a replacement worker.
- `node tools/test_racing_model.cjs`: **35/35** existing Racing model/save/cleanup scenarios.
- `python tools/test_racing_offline.py http://127.0.0.1 /tmp/kitty-racing-redirect-offline`: **37/37 passed**, full real version 7 → version 11 updates and offline races in Chromium/WebKit, with the new server reproducing the **308 canonical redirect during installation**. Retains the old analytics-bearing v8 cache, exact save/unrelated-cache preservation and all prior assertions.
- The privacy page and all other game/shared files remain byte-identical to the approved release. No physical iPhone/iPad test or production publication of this repair has occurred.

Source preservation: all 293 other deployed files match the published release byte for byte. Test totals: **79/79 passed**. The live privacy release verification separately passed 108 browser checks and 293 exact-file comparisons.
