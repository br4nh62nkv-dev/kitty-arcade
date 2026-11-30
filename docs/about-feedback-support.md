# About, feedback and support

Prepared on `codex/about-feedback-support` from latest main `103b9fea5b52422be503bc93c51007b1f2bcf257`. This is repository/local-review work only. No merge, hosted preview, deployment, email, widget, DNS change or live account-setting change is included.

## Visitor experience

The homepage footer links to **About & contact** at `about/index.html`. The page tells Ben's supplied family story with light editing, retaining the son's kitty racing adventure and magic 8-ball boosts. The existing kitty-crew illustration is reused with the original brand colors, rounded panels and shared sound setting. A link opens the original Racing game. No game-count copy is added.

The feedback and support area is labeled **For grown-ups**. **Questions, comments, or snide remarks?** introduces a form with one required message (maximum 4,000 characters), optional reply email and optional game chosen from the live shared registry. Nothing is published as comments. The owner inbox is a server secret; it does not appear in HTML, browser JavaScript, configuration responses, screenshots or this repository. No visitor name is requested. Messages are sent to the owner only; there is no automatic visitor email, account, mailing list or feedback database.

**Support Kitty Arcade** opens https://ko-fi.com/playkittyarcade in a new tab with `noopener noreferrer`. The text makes clear that support is optional and every game is available. There is no payment widget, embedded checkout, supporter perk or in-game solicitation. The page permits ordinary text selection and browser zoom; it reuses `sfx.js` without loading the game gesture helper. Existing games keep their original helper and behavior.

Successful delivery acceptance clears the form and shows thanks. Invalid input, unavailable setup, network trouble, token expiry and delivery failures leave drafts available. A synchronous busy guard prevents repeated activation during a send. A failed or unconfirmed send never claims success. Resetting verification does not erase the success notice. Visitor drafts are not written to localStorage, cookies or a server database.

## Architecture and privacy

The site stays on the existing Cloudflare Pages project. `deploy/_worker.js` is an advanced-mode ES module with no imports or build step; `_routes.json` invokes it only for `/api/feedback` and `/api/feedback/config`. Every game, homepage, About document, image and other existing route remains a static Pages asset. Its fallback still passes unexpected non-feedback routes to `env.ASSETS.fetch(request)`.

The POST handler requires same-origin requests, rejects cross-site fetch metadata, enforces a 24,000-byte streaming body limit and field bounds, and never accepts a recipient or sender from the request. A honeypot stops basic form automation. Every real delivery requires successful **server-side** Cloudflare Turnstile Siteverify with action `feedback`, an exact deployment hostname match and the deployment's hostname allowlist. Expired/replayed tokens fail verification; the frontend obtains a new token for a retry. No IP address is included in the email, stored by this application or explicitly forwarded to Siteverify. Turnstile itself processes visitor/browser signals for spam protection.

Pages Functions do not expose the native `send_email` binding in the current supported bindings list, so this Pages endpoint uses the documented Email Sending REST API with a narrowly scoped secret token. Both plain text and escaped HTML are sent; the email subject and destination are fixed. An optional reply address is passed through the structured `reply_to` field. The response must report a message ID and an accepted queued/delivered owner recipient; suppressed or bounced messages fail. Waiting for the service response avoids false success from abandoned background work. Queue acceptance does not establish inbox delivery.

The application never logs message contents, personal addresses, tokens or provider responses. Its single delivery-error log is a static event name. All API responses use `Cache-Control: no-store` and do not expose infrastructure errors or private configuration. Cloudflare's normal service processing and the owner's email provider remain involved in delivery. One-time verification/domain setup is still required; the current production project has not been configured for feedback.

## Production setup — after approval

Latest read-only inspection on 2026-11-30 confirms the supplied owner inbox is verified. No sending subdomain, feedback widget or Pages feedback settings exist yet. The connection can read/configure the site but cannot create API credentials: the account token-permission endpoint returned HTTP 403 for missing Account API Tokens scope. Before publishing this feature:

1. **Completed:** the owner registered and verified the supplied inbox. Keep the actual address out of Git history and public configuration.
2. Onboard a sending domain in the existing zone. A dedicated sending subdomain such as `messages.playkittyarcade.com` avoids replacing root mailbox MX records. Verify the required sending DNS/authentication records. Set a fixed sender on that domain.
3. Create a managed Turnstile widget for the production apex/www hostnames with action `feedback`. Do not register localhost on the production widget or include localhost in production backend hostnames. Use separate test credentials for local checks. No widget has been created yet.
4. Create a narrowly scoped Email Sending API credential for the intended account and store it privately in Pages. Do not reuse a broad administrative token. Confirm the Email Sending entitlement and destination verification. Enable appropriate Pages function diagnostics without logging private content; use compatibility date `2026-11-30` for this new function.
5. Configure the production Pages environment values below. Preview environments need separate settings, if explicitly authorized later. Missing configuration disables sending with an honest error and Retry; it never substitutes fake credentials or claims a message was sent.
6. Publish the exact approved source including the Worker/routing parts, then validate a real fresh Turnstile token, a single real owner-inbox notification, structured Reply-To, and rejection of replay. Confirm inbox delivery with the owner; API acceptance alone is not enough. Update the release marker for the approved publication and verify all earlier games/assets.

| Pages environment value | Purpose |
| --- | --- |
| `TURNSTILE_SITEKEY` | Public widget sitekey; the config endpoint exposes only this and readiness |
| `TURNSTILE_SECRET` | Widget secret, private |
| `TURNSTILE_HOSTNAMES` | `playkittyarcade.com,www.playkittyarcade.com` for production |
| `FEEDBACK_ACCOUNT_ID` | Target account ID |
| `FEEDBACK_EMAIL_TOKEN` | Private credential with only the required email-sending scope |
| `FEEDBACK_TO` | Owner's verified inbox, private |
| `FEEDBACK_FROM` | Fixed sender on the verified sending domain |

### Prepared settings and approval checkpoint

The setup action was rejected by automatic approval review before application. It requires explicit approval for persistent production widget creation and Pages secret/runtime changes. A fresh read confirms no widget or settings were created and production still points to deployment `2819e498-a2af-47a5-824b-bea61052355b`, source `103b9fe`. No deployment was attempted.

The concrete proposed changes are:

- A managed **Kitty Arcade feedback** Turnstile widget limited to `playkittyarcade.com` and `www.playkittyarcade.com`, with no clearance cookies.
- A sending subdomain `messages.playkittyarcade.com`. The DNS preview contains only three Cloudflare bounce MX records plus SPF, DKIM and DMARC records beneath this subdomain. No root-domain mailbox MX change is needed. Proposed sender: `feedback@messages.playkittyarcade.com`.
- Production Pages values from the table above: widget sitekey and hostname list; private widget secret and recipient; target account ID and sender. Set the new function's compatibility date to `2026-11-30`. Keep unrelated settings and existing secrets intact.
- No merge, hosted preview, website deployment or test email as part of this configuration-only step. The new page remains unpublished until separately approved.

The owner can supply the remaining email-only credential without sending it in chat:

1. Open Cloudflare **My Profile → API Tokens → Create Token → Create Custom Token**.
2. Name it **Kitty Arcade feedback email**. Grant only **Account → Email Sending → Edit**, restricted to the account containing Kitty Arcade.
3. Save its value directly under **Workers & Pages → kitty-arcade → Settings → Variables and Secrets**, in the **Production** environment, as a **Secret** named `FEEDBACK_EMAIL_TOKEN`.
4. Report only that the secret was saved. Subsequent setup must preserve this secret rather than attempting to read its value or overwrite it.

### Direct Upload packaging

The previous static-only upload helper **must not be used unchanged** for this release. `_worker.js` and `_routes.json` are special deployment parts, not ordinary assets. Preserve the original `_headers` as its separate text part. Exclude `_worker.js`, `_routes.json` and `_headers` from the public content-hash manifest; attach `_worker.js` as the module Worker part with JavaScript module content type and `_routes.json` as its JSON part when creating the Pages deployment. Do not publish the handler source as a static asset or omit it. The existing manifest upload procedure still handles all other static files. Validate the resulting invocation routes and static fallback before reporting a release.

Do not use the Cloudflare dashboard drag-and-drop static uploader, which cannot build a `/functions` directory. This feature's explicit advanced-mode Worker avoids a build dependency but still requires Worker-aware Direct Upload packaging.

## Tests and local review

| Check | Result |
| --- | --- |
| Backend validation, origin/size limits, challenge checks, replay, delivery failures and escaping | 46/46 passed |
| New About/form browser checks, Chromium and WebKit, five sizes per engine | 256/256 passed |
| Existing homepage regression suite, Chromium and WebKit, six sizes per engine | 382/382 passed |

[Machine-readable summary](about-feedback-test-results.json) · [All About browser checks](about-feedback-screenshots/browser-results.json)

Commands (Node 18+ with Web APIs, Python and the repository's pinned Playwright/browsers):

```sh
node tools/test_feedback.mjs
python tools/test_about.py --screenshots /tmp/kitty-about-review
python tools/run_tests.py homepage --screenshots /tmp/kitty-home-review
```

The new browser script starts `tools/serve_about_review.mjs`, a loopback-only static/Pages adapter using the actual handler. The adapter hardcodes **fake** test addresses/credentials, forbids unexpected external fetches and simulates Siteverify and email acceptance. Its in-memory review message endpoint exists only in this tool, never in the deployed handler. Browser automation substitutes a test widget and exercises successful submissions through the real HTTP handler, new tokens, anonymous/reply feedback, errors, preserved drafts and double activation. No actual email or production resource is touched.

Production Turnstile, the live Pages runtime and real email delivery remain **unverified**. This local adapter exercises Web Request/Response behavior in Node, not Cloudflare's deployed runtime. Physical iPhone/iPad Safari, real touch keyboards and inbox delivery need verification before final launch claims. The existing game runtime and all game artwork are byte-for-byte unchanged; only the homepage footer/link styling changes among earlier public files.

## Screenshots

Actual local-review captures; spam verification/email are simulated for this review.

![Desktop About, feedback and support](about-feedback-screenshots/chromium-desktop.webp)

![Phone feedback form](about-feedback-screenshots/chromium-phone-feedback.webp)

[Full phone page](about-feedback-screenshots/chromium-phone.webp) · [WebKit phone](about-feedback-screenshots/webkit-phone.webp) · [WebKit desktop](about-feedback-screenshots/webkit-desktop.webp)

## References checked

- [Pages advanced mode](https://developers.cloudflare.com/pages/functions/advanced-mode/) and [invocation routing](https://developers.cloudflare.com/pages/functions/routing/).
- [Supported Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/) and [Email Sending REST API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/).
- [Server-side Turnstile validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
