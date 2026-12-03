# Privacy and parent information — review draft

**December 3 update:** the owner confirmed Ben Jenkins, Oklahoma; private recipient email; feedback deletion 30 days after resolution; Stripe without separate supporter exports; and disabling optional analytics. See [confirmed details, cache coordination and verification](privacy-details.md). The December 2 inventory below is historical; analytics is now disabled. Public contact disclosures and privacy review remain outstanding.

Feature branch `codex/privacy-and-parents`, based on latest main `583770ea2df04b389f97005957c89a08dacea1e2`. This project adds information pages and navigation. It is not a merge, preview-hosting deployment, production publication, analytics change, DNS/mail-routing change, or legal certification.

## What is implemented

- `/parents/`: family-made/free play, age guidance, separate Classic challenges, touch/keyboard expectations, sound and Pause/Resume, device-specific saves, optional Racing offline caching, native FAQs and a private-contact link. Existing local crew artwork and About styling are reused.
- `/privacy/`: a clearly marked, `noindex` review draft describing browser storage and removal, hosting/security, the **currently enabled** Web Analytics beacon, Turnstile, Cloudflare Email Sending, the private Gmail inbox, optional Ko-fi transactions and parent requests.
- Homepage and About footer links to both pages. The feedback-form privacy link opens a separate tab with `noopener noreferrer`, preserving an unfinished message and optional reply address.
- New pages remain readable with JavaScript disabled, allow normal text selection/browser zoom and use the existing shared sound component. There is no new runtime JavaScript, package, font, image or tracking service. One small stylesheet is added; the existing kitty illustration is unchanged.

The existing game registry, game code/assets/routes, saved-data contracts, sound helper, Racing cache and feedback handler/configuration remain unchanged. PR #39 remains a separate mobile project; it has not been merged into this branch. `chatgpt/color-kitty`, `chatgpt/wheres-kitty` and older stacked Builder PRs are untouched.

## Initial reviewed data inventory — December 2, 2026

| Information | Current handling | Review implications |
| --- | --- | --- |
| Saved progress, drawings, designs, favorites, stickers and mute | Browser storage; no game-progress account/database. Racing also caches static files. | Keep browser/origin-specific wording. Removal instructions warn about losing saves and offline files; there is no destructive reset button. Downloaded pictures and sent messages are separate. |
| Website requests | Cloudflare serves the site and processes technical/security information. | Do not promise zero data collection, zero cookies under all security conditions, or a universal provider-log deletion time. |
| Optional Web Analytics | Read-only Cloudflare API verification on 2 December 2026 confirmed `playkittyarcade.com` enabled, auto-install true, lite true. The preceding live review also observed the beacon. | Copy discloses the actual current setting. If analytics is disabled later, verify normal and Racing-cached pages and update the wording before publication. This PR does not change analytics. |
| Feedback | Message plus optional email/game; Turnstile browser signals; Email Sending delivers to a private Gmail inbox. Supplied email becomes Reply-To. App logging does not include message contents. | Personal recipient/credentials stay server-side. No feedback is sent by this feature or its tests. The form already asks grown-ups to omit children’s private details. |
| Unsent feedback | DOM/page memory, not localStorage or a database. | Privacy notice opens separately so reading it retains the draft. Closing/reloading the form can discard it. |
| Ko-fi | Separate adult-facing link, no embedded checkout. Ko-fi/payment providers can share supporter and transaction information with a creator. | Do not claim the operator receives no supporter data. Confirm actual payment setup, record keeping and retention. |

## Information needed before publication

These are content/practice decisions, not a claim that a generic template establishes compliance:

- Confirm the public operator identity and jurisdiction. Review which postal address, telephone and email contact details are required under applicable rules. **Do not publish a home address or personal mailbox by inference.** The existing form works, but it is not automatically a replacement for required operator-notice fields.
- Confirm an actual feedback-retention period and deletion practice. No mail-deletion automation is implied or implemented. The page currently states that this is awaiting confirmation.
- Confirm Ko-fi/payment-provider setup, what supporter records the operator receives, and applicable accounting/support retention. A feedback-email period should not silently become a financial-record policy.
- Decide whether to keep the optional analytics service; this draft describes its current enabled state. Essential hosting/security and Turnstile processing still require accurate disclosure if visitor analytics is later disabled.
- Review provider-specific handling/retention and applicable children’s privacy requirements, including accidental child submissions and how parent access/deletion requests are handled. A “for grown-ups” label is not proof of consent or a legal exemption.
- If a public alias is desired, configure and verify it before adding an active email link. No unverified `contact@` address or personal Gmail address has been placed in the public pages.
- After review, replace draft-only operator/retention language, set the actual policy publication/update date, remove the draft notice/title/`noindex` as appropriate and intentionally update corresponding draft guards in the tests. Recheck the live configuration at that point.

The draft remains deliberately identifiable as a draft. There is no COPPA/compliance badge, consent checkbox, account registration or implied legal approval.

## Sources reviewed

- [FTC COPPA FAQs](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions)
- [2026 rule: operator notice](https://www.govinfo.gov/content/pkg/CFR-2026-title16-vol1/xhtml/CFR-2026-title16-vol1-sec312-4.html) and [retention](https://www.govinfo.gov/content/pkg/CFR-2026-title16-vol1/xhtml/CFR-2026-title16-vol1-sec312-10.html)
- [Cloudflare privacy policy](https://www.cloudflare.com/privacypolicy/), [Web Analytics FAQs](https://developers.cloudflare.com/web-analytics/faq/) and [Turnstile privacy addendum](https://www.cloudflare.com/turnstile-privacy-policy/)
- [Google privacy policy](https://policies.google.com/privacy)
- [Ko-fi privacy policy](https://more.ko-fi.com/privacy) and [supporter information](https://help.ko-fi.com/hc/en-us/articles/360009392953-What-information-do-supporters-share-Public-private-options)

Cloudflare’s published analytics retention description covers seven days of unsampled beacon data followed by aggregated storage; six-month dashboard availability is not a guarantee that every provider record is erased after six months. These are provider statements, not an independent audit of their infrastructure.

## Validation

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
python tools/test_family_info.py --screenshots /tmp/kitty-family-final
python tools/test_about.py --screenshots /tmp/kitty-family-about
python tools/run_tests.py homepage --screenshots /tmp/kitty-family-home
```

- **334/334 family-information checks**, Chromium and WebKit at 320×568, 390×844, 844×390, 768×1024 and 1440×1000. Actual routes, links, FAQs, narrow layouts, 44px targets, keyboard skip links, static/no-JavaScript content, ordinary zoom/selection, exact saved bytes/no extra storage keys, shared mute and missing-assets/script errors are checked.
- The real local navigation flow goes homepage → parents → privacy → About, fills an unsent message/reply address, opens the actual privacy notice in another tab and verifies the original draft remains and **zero messages** were submitted.
- **256/256 existing About checks** passed through the local mock adapter, including valid/invalid sends and preserved game data. Those tests use only simulated email/verification; no real inbox is contacted.
- **382/382 homepage checks** passed, preserving filters, favorites, sticker book, Classic navigation, artwork and storage behavior.
- A first WebKit pass exposed a 43px skip link; it is now at least 44px and the full family suite passed on rerun. All assertions were retained.
- Physical iPhone/iPad Safari and legal review are not established by browser automation.

[Family check results](privacy-parent-review/family-results.json)

![Parent guide on a phone](privacy-parent-review/parents-phone.jpg)
![Parent guide on desktop](privacy-parent-review/parents-desktop.jpg)
![Privacy draft on desktop](privacy-parent-review/privacy-desktop.jpg)

## Approved publication preparation — 2 December 2026

The owner subsequently requested: “Looks good, please publish.” This authorizes publication of the parent guide and the explicitly marked privacy draft, not invented operator details, retention practices or a compliance claim. The draft banner and `noindex` remain. Its banner now makes clear that this is not a final privacy policy. Release marker: `2026-12-02-parents-privacy-draft`. Analytics, DNS, mail routing, feedback configuration and games remain unchanged. The checklist above still applies before the privacy policy can be finalized.
