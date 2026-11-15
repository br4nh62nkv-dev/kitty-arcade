# Production release — 2026-11-15

The owner approved publishing the reviewed homepage and Kitty Tower after removing homepage game totals. PR #5 merged both features; PR #4 is included and marked merged. Kitty Builder remains deferred.

- Production: https://playkittyarcade.com
- Tower: https://playkittyarcade.com/kitty-tower/
- Source commit: `a4c6be3a49fb52a7fb2a8208a486526ce12ab566`
- Existing Cloudflare Pages project: `kitty-arcade`, production branch `main`
- Successful deployment: `fedc4ce6-0da0-4bd9-ad3b-0e5a4910f034`, 2026-11-15 18:03:06 UTC
- Immutable deployment URL: https://fedc4ce6.kitty-arcade.pages.dev
- Prior production deployment, retained for rollback: `b1122f9c-acd0-46ed-aadd-011fa781fc20`

The Cloudflare plugin authorized the existing project and created the production deployment. A short-lived project upload token was passed to the local asset uploader through hidden stdin; it was not saved in files or source. All 146 release files were included in the manifest. Cloudflare reused unchanged content; 13 assets required uploading. No DNS, domain, build, analytics, access, or other project settings were changed. The separate Sites playtest was not substituted for production.

## Verification

Cloudflare reported the production deployment successful with the exact source commit. All 146 files served from the live domain matched the release after removing only the existing Cloudflare-injected beacon from HTML. The immutable deployment homepage matched the original HTML byte for byte. The custom domain injects its existing `static.cloudflareinsights.com` beacon; that was identified separately and left unchanged.

Live browser smoke checks passed in Chromium and WebKit at 390×844 and 1440×1000. They checked the grouped catalog, game totals absent, Classic navigation, Tower play and pause, Home returning to Action (including Pages' extensionless redirects), best height and sticker persistence, preservation of seeded Racing/favorites/sticker data, no page JavaScript exceptions, and no failed site asset responses. Browser contexts were disposable; no visitor's browser storage was accessed or cleared. Production screenshots and results are generated locally under ignored `review-screens/production-release/`.

The live browser run required `ignore_https_errors=True` because the managed browser runtime did not trust the environment's HTTPS certificate chain. Functional assertions still ran. Python HTTPS requests used their normal certificate validation. The existing workspace WebKit host-cache preflight override was also used, as documented in the homepage guide. These checks do not certify physical iPhone/iPad Safari, physical high-refresh displays, or child usability. No source change or production TLS setting was made to accommodate the test environment.

Pre-release validation remains recorded in the homepage and Tower guides: homepage 382 checks, Tower 328 browser checks and 13 model checks, Phase 1 303, Phase 2 227, Claw/Parade 104, Yarn 112, and Classic phone/desktop smoke checks all passed. This release record changes documentation only; the deployed runtime remains the tested source commit above.
