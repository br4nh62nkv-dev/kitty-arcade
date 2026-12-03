# Confirmed privacy details and analytics removal — December 3, 2026

**Publication status:** Cloudflare Web Analytics is disabled live. The revised privacy page and Racing cache refresh are in PR #41, unmerged and unpublished. Automatic approval review rejected the merge because this new PR requires explicit owner approval; no alternate merge or deployment was attempted. Release marker `2026-12-03-privacy-details` is prepared on the feature branch only.

Branch `codex/privacy-details` starts from current main `fbc5379ced495db37f1cbe69d237998dd32537c3`, the published parent guide and marked privacy draft. This follows the owner's publication request and subsequent privacy decisions. Main is not edited directly. PR #39 remains separate; older Builder PRs and both `chatgpt` branches are untouched.

## Confirmed information

- Public operator: **Ben Jenkins, Oklahoma, United States**. Oklahoma is treated as the supplied US state.
- Keep the personal Gmail address private. Continue using the existing feedback form. No dedicated public address is invented, configured or linked before the owner sets it up.
- Feedback: delete the message and related correspondence **within 30 days after resolution**, following the period proposed to and accepted by the owner. Unresolved feedback is retained while it is addressed. Requests for earlier removal use the existing form.
- Ko-fi currently uses **Stripe**. No downloaded supporter exports or separate supporter database. Provider account/transaction records follow the services' retention/deletion practices; the feedback period is not a 30-day payment-record erasure promise. PayPal is a possible future choice and is not described as currently active. Stripe's privacy policy is linked.
- Optional **Cloudflare Web Analytics disabled** at the owner's express request. Hosting/security, Turnstile and Email Sending remain configured.

The 30-day policy describes an **operator inbox practice**, not a deletion feature in the form. No inbox automation, mailbox access or scheduled task was created. The operator needs to apply the policy to received messages and related replies, including Sent/Trash copies as appropriate; provider handling and retention are separate. No feedback email was sent during this work.

The page remains a visible `noindex` review draft because additional public contact disclosures and applicable children's privacy review are still incomplete. This is not a claim that the form substitutes for required postal/telephone/email disclosures. No personal address or telephone number was inferred. The updated copy removes the now-resolved operator/retention placeholders and clearly identifies the remaining review. The draft date is updated, without inventing a final-policy effective date.

## Cloudflare change and evidence

The analytics site was matched specifically to `playkittyarcade.com` before mutation. `PUT /accounts/{account_id}/rum/site_info/{site_id}` set `enabled:false` with automatic-install mode retained, as required by this zone-backed configuration. Read-back confirmed the zone and disabled ruleset. This endpoint requires automatic-install mode for this site; a later attempt to switch that mode off returned `autoInstallRequired` and made no change. It is the ruleset's **disabled state**, not the mode label, that controls injection.

An initial HTTP check still observed the prior script while edge configuration propagated. A subsequent full check passed **30/30 live HTML responses**, covering all 28 repository HTML pages plus the www homepage/Racing routes, with no `static.cloudflareinsights.com` script or `data-cf-beacon` markup. This is verified response behavior, not just a dashboard setting. Pages' own analytics tag/token settings were already absent. No other zone, DNS, Access, security or private feedback settings were changed.

Disabling analytics does not erase previous measurements or remove already executed scripts from open tabs. The policy explains reconnection/reload for old open/offline copies and keeps the provider handling disclosures. There is no blanket zero-personal-data or zero-cookies claim.

## Racing offline cache and concurrent mobile work

The only Racing runtime edits are `kitty-racing-v8` → **`kitty-racing-v10`** and matching client version 8 → **10**. A new online worker installation fetches clean HTML; activation retires only older `kitty-racing-*` caches. Existing non-Racing caches, browser-local saves, artwork and gameplay stay intact, and open races are not reloaded.

**Version 9 is reserved by the separate mobile PR #39.** This branch does not import that PR's changes. When that work is rebased/merged after this release, its cache/client versions must advance beyond 10 (for example 11), so installed version 10 caches cannot mask its updated shared helpers. Do not downgrade production to version 9 or reuse version 10 for changed precached source.

## Validation

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
node tools/test_racing_model.cjs
python tools/test_family_info.py --screenshots /tmp/kitty-privacy-details-family
python tools/test_racing_offline.py http://127.0.0.1 /tmp/kitty-privacy-details-offline
```

- **35/35 Racing model checks**: existing physics, saves, future-data protection and scoped cache cleanup.
- **364/364 family-information browser checks** in Chromium/WebKit at five phone/landscape/tablet/desktop sizes, including explicit operator/private contact, 30-day manual retention, current Stripe/no separate database, analytics-off disclosure, draft/noindex, exact saved-data preservation, native FAQs, sound, keyboard access, readable no-JavaScript pages and unsent feedback preservation.
- **37/37 offline checks passed.** The offline suite exercises the real released version 7 client → version 10, an additional version 8 HTML cache containing an old analytics script, exact saved-progress preservation, retirement of the old analytics-bearing cache, non-Racing cache preservation, all required dependencies, an uninterrupted open race and complete offline races in both engines.
- The first new offline-cache fixture had a JavaScript quoting error; it was corrected by passing the injected markup as an argument. The subsequent run exposed a pre-existing fixture assumption: the game's shared catalog/sticker files have legitimately changed since version 7. Their current bytes exactly match main `fbc5379`. Original version 7 shared blobs are now retained and checked against the unchanged original manifest, and a separate assertion pins the current published catalog hashes. No historical artwork/hash assertion was removed.
- No new runtime package, remote asset, save schema or gameplay behavior. Physical iPhone/iPad Safari remains untested.

[Family results](privacy-details-review/family-results.json) · [Analytics HTTP verification](privacy-details-review/analytics-http-results.json)

![Privacy information on phone](privacy-details-review/privacy-phone.jpg)
![Privacy information on desktop](privacy-details-review/privacy-desktop.jpg)
