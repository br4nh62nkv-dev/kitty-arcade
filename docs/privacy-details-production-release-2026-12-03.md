# Privacy details production release — December 3, 2026

Owner explicitly approved “Merge and publish.” PR #41 was merged through GitHub with the exact head pinned; main was not edited directly.

- Reviewed head: `f2fbb0354fdda172b832efc2f1d10971dc19e3b6`.
- Merged/deployed source: `a4ef9314369687f0c874f8ad644e987cdc705e9d`.
- Cloudflare Pages production deployment: `eb3d0280-56bb-4fb0-b521-1d2d82040b93`, successful at `2026-12-03T02:01:13.866102Z`.
- Release marker: `2026-12-03-privacy-details`, confirmed with `Cache-Control: no-store` on apex and www.
- All **293/293 public files** matched the exact merged archive, with no removal/normalization of injected scripts. Four assets uploaded; 292 unique hashes. Existing headers, API-only worker routes and private feedback settings preserved.
- **108/108 live Chromium/WebKit phone/desktop checks** passed: current operator, private contact, manual 30-day feedback retention, Stripe/provider records, draft/noindex, native navigation/FAQs, normal zoom/selection, saved bytes/shared mute, ready private feedback configuration, preserved unsent message, zero email submissions and no optional analytics requests. Captures were reviewed.
- Cloudflare Web Analytics remains disabled; source read-back matches the deployed production revision. The policy stays a review draft pending additional public contact disclosures and applicable review. Physical iPhone/iPad Safari remains untested.

## Discovered Racing offline limitation

A supplementary live cache test did **not** pass. Chromium first hit the environment's certificate interception when fetching a service worker; with the environment-only certificate override, installation fetched only the folder HTML into version 10 and failed before activating. Normal certificate-validated HTTP requests with a browser user agent confirmed that `kitty-racing/index.html` returns **308** to `/kitty-racing/`. The worker rejects every `response.redirected`, including that legitimate canonicalization. The same rejection exists in released version 8; the privacy release changed only the cache/client counter. The local test server previously served index aliases directly and did not expose the deployment behavior.

This means the privacy publication and ordinary game checks passed, but the Racing cache-refresh/installation claim is **not established live**. A separate [canonical redirect repair](racing-offline-redirects.md) reproduces the real 308 behavior in browser tests and preserves all other redirect protection. It is not included in this production release and awaits separate merge/publication approval. Existing local saves are unaffected. No live Cloudflare configuration was altered to work around the issue.

Rollback reference: deployment `00dd2755-5857-4c75-b32c-dd35d858aecb`, source `fbc5379ced495db37f1cbe69d237998dd32537c3`. Rolling back code would not re-enable analytics; do not restore that setting without owner approval.

Verification logs: `/tmp/kitty-privacy-details-public-verification.log`, `/tmp/kitty-privacy-details-live-smoke.log`, `/tmp/kitty-privacy-details-racing-live.log`. Live results/captures: `/workspace/privacy-details-production-review/`.
