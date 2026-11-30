# About/contact production release — 30 November 2026

The owner approved launch of [PR #38](https://github.com/br4nh62nkv-dev/kitty-arcade/pull/38). The family story, feedback form and optional Ko-fi support are live at **https://playkittyarcade.com/about/**, linked from the homepage footer.

- Merged source: `583770ea2df04b389f97005957c89a08dacea1e2`.
- Approved release head pinned during merge: `34f27ba5bef7ec23cf47f3000ebf6bdd7ebcbbef`.
- Version marker: `2026-11-30-about-feedback`.
- Deployment: `9205f5b4-f97f-46b2-b46e-47bc7a149247`, production, successful at **3:44:46 p.m. America/Chicago** (21:44:46 UTC), 30 November 2026.
- Immutable deployment: https://9205f5b4.kitty-arcade.pages.dev.
- Retained previous deployment: `2819e498-a2af-47a5-824b-bea61052355b`.

The package comes from the exact merged Git archive. All **290 public static files** match source; HTML comparison removes only the existing edge-injected Cloudflare analytics tag. Both apex/www serve the correct release marker with no-store. The original `_headers` was retained. The reviewed Worker and `_routes.json` were attached as separate deployment parts, excluded from the public manifest. Cloudflare reports `uses_functions: true`. Only `/api/feedback` and `/api/feedback/config` invoke the function; all game routes remain static.

The reviewed runtime matches feature `6ec87e0` apart from the required release marker. Among existing public files only the homepage, its footer CSS and the marker change. All game scripts, covers, sounds, stickers, saved-data contracts and the original Racing offline files are preserved. No commit was made directly on main. This publication record is on a separate documentation branch and requires no further runtime deployment.

## Verification

- **684 pre-release checks:** 46 backend, 256 About/form browser and 382 existing homepage checks. The backend checks were also rerun before this release, 46/46 passing. Final release preparation changed only the marker and changelog.
- **68 live layout/navigation/data checks** passed across Chromium and WebKit at phone 390×844 and desktop 1440×1000. These exercise the native homepage/About/Games links, actual page assets, configuration readiness/privacy, no-store, registry game choices, Ko-fi destination, normal grown-up text selection/zoom, shared mute, 44px controls, overflow and exact existing browser records.
- **Seven live endpoint/source checks** passed: unsupported method, foreign origin, wrong content type, malformed body and invalid challenge are rejected with no-store; the Worker and route configuration are not exposed as public static source. These negative requests never send email.
- The live configuration endpoint returns exactly `{ready:true,sitekey:...}` and no private inbox or credential. Private production settings and the saved email token remain configured.

## Real-form check confirmed

After launch, the owner reported **“Test complete.”** and supplied the received form email. It shows the expected subject, selected game **Kitty Bakery**, submitted message and a Reply-To matching the optional reply address. This confirms the real public form → production spam verification → live handler → saved Pages email credential → owner inbox flow. The launch checklist is complete. The screenshot and personal email addresses are not copied into this public repository.

The automated Chromium browser displayed the genuine Verify-you-are-human checkbox. Waiting for automatic verification and then a normal pointer activation did not produce a valid challenge; the final UI offered Retry while preserving the draft. No fake keys, verification bypass or extra delivery were used. No real-form submission/test email was sent by automation. The later owner submission confirms the saved credential and genuine production flow. An automated real-token replay check was not performed because the automated browser never obtained a valid token.

Automated WebKit also reported a third-party Turnstile cross-origin frame error. That is retained in the results as a vendor challenge limitation, separate from the passing own-script/asset checks. These results do **not** establish real Safari challenge completion. The owner's receipt now confirms actual inbox delivery. Independent physical iPhone/iPad Safari and touch-keyboard testing were not performed; the email screenshot alone does not identify the submitting browser. No production verification was weakened to obtain a pass.

The first smoke attempt had a URL predicate bug in the temporary test script, corrected without a site change. Direct HTTP negative checks also required a browser-like verification user agent to receive the ordinary API response. Public byte/header checks and the successful endpoint checks are independent of the browser challenge.

[Release metadata](about-feedback-production-2026-11-30/release.json) · [Live layout checks and vendor observations](about-feedback-production-2026-11-30/layout-results.json) · [Endpoint checks](about-feedback-production-2026-11-30/endpoint-results.json) · [Real-challenge attempt](about-feedback-production-2026-11-30/automated-challenge-result.json) · [Prior confirmed email service delivery](about-feedback-delivery-test-2026-11-30.json)

![Live desktop About, feedback and support](about-feedback-production-2026-11-30/live-desktop.webp)

![Live phone About, feedback and support](about-feedback-production-2026-11-30/live-phone.webp)
