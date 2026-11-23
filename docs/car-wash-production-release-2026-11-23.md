# Kitty Car Wash production release — 2026-11-23

The owner approved publishing Car Wash after reviewing PR #16. The PR was merged through GitHub with its reviewed head pinned to `33c58c61bc4087a963786b705af2708fbd98b2d5`; no direct main edits were made.

- Public game: https://playkittyarcade.com/kitty-car-wash/
- Homepage: https://playkittyarcade.com — Kitty Car Wash is in Create.
- Merged source: `6e35e01a81cf6eae5f0dc0f968b223fee153d8ff`
- Existing Cloudflare Pages project/account: `kitty-arcade` / `9b9256bc86462f367895d7f6ad366a50`, production branch `main`.
- Successful production deployment: `8f2ec056-1ec5-4c4b-9176-fe63b3d66def`, 2026-11-23 04:50:40 UTC.
- Immutable deployment: https://8f2ec056.kitty-arcade.pages.dev
- Previous deployment retained for rollback: `3f6df322-18f4-45df-a92f-43ee71c1ca8f`.

The deployment archive was read directly from the exact merged Git commit. All 159 prior runtime paths remain present; 156 are byte-identical. Only the approved game registry, shared Home map, and sticker integration change. Six runtime files are added: the cover and Car Wash's HTML/CSS/JavaScript. All 165 release files were included, with nine new/changed assets uploaded. No DNS, domain, access, build, analytics, binding, saved-data, or service-worker settings were changed. A project-scoped short-lived asset upload token was passed through hidden stdin, without writing credentials to source or files.

Cloudflare confirmed production success with the exact source SHA. Normal HTTPS requests verified **165/165 custom-domain files** against the release archive, removing only the existing Cloudflare-injected beacon from HTML before comparison. Live Chromium/WebKit checks passed at 390×844 and 1440×1000: homepage cover/launch, real touch/mouse mask contact, untouched mask pixels, partial-save reload, pause, customization, show-off, shared stickers, Home to Create, viewport fit, prior records, missing assets, and page errors. Checks used disposable browser contexts with seeded records; no visitor's storage was accessed or cleared.

The managed browsers required their existing HTTPS certificate override; normal Python HTTPS validation remained enabled. This does not change production TLS. Physical iPhone/iPad checks and children's playtesting remain recommended. Pre-release validation is recorded in the [Car Wash guide](kitty-car-wash.md): 556 game browser checks, 19 model checks, and 2,001 existing maintained browser checks.

This publication does not authorize deploying Balloon Pop or subsequent games. They require their own review and approval.
