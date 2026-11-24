# Kitty Bakery production release — 2026-11-24

The owner approved going live after reviewing [PR #18](https://github.com/br4nh62nkv-dev/kitty-arcade/pull/18). The PR was merged with reviewed head `1866f334fcc82793cc0e7a9d1b69e639bb7de5d8` pinned. No direct main edits were made.

- Public game: https://playkittyarcade.com/kitty-bakery/
- Homepage: https://playkittyarcade.com — Create collection.
- Merged source: `126fa8928764fc7009835fa6c8728aed56b5242e`.
- Existing Cloudflare Pages project/account: `kitty-arcade` / `9b9256bc86462f367895d7f6ad366a50`; production branch `main`.
- Successful production deployment: `2a25c4fb-4f48-4422-9d17-a11227479557`, 2026-11-24 19:17:53 UTC.
- Immutable deployment: https://2a25c4fb.kitty-arcade.pages.dev
- Previous production retained for rollback: `c0587f70-5d01-4d4b-88ac-c1538964a6bb`.

The release archive came from the exact merged commit. All 171 prior runtime paths remain; 168 are byte-identical. Only the approved catalog, Home map, and appended sticker integration change. Six runtime files are added. All 177 release files were included, with nine new/changed assets uploaded. DNS, domains, access, analytics configuration, build settings, bindings, other artwork, storage formats, and service-worker scopes were preserved. A short-lived project asset upload token was passed through hidden stdin without saving credentials.

Normal HTTPS requests verified **177/177 public files** against the release archive, removing only the existing Cloudflare-injected beacon from HTML before comparison. Disposable Chromium/WebKit contexts passed live checks at 390×844 and 1440×1000: catalog/cover launch, actual ingredient touches and stirring, oven completion, twelve positioned toppings, serving and further decoration, PNG preview, exact saved-design reload, shared stickers and mute, deliberate pause/resume, Home to Create, unrelated records, layouts, assets, and console errors.

Managed browsers required their existing HTTPS certificate override; Python HTTPS verification remained enabled. Production TLS was unchanged. Physical iPhone/iPad Safari, real-device audio/downloads, and child playtesting remain recommended. Pre-release validation is recorded in the [Bakery guide](kitty-bakery.md): 24 model checks, 616 game browser checks, and 3,407 existing maintained regression checks.

Kitty Rescue starts independently from this merged source on `codex/kitty-rescue`. Bakery publication does not authorize merging or deploying Rescue.
