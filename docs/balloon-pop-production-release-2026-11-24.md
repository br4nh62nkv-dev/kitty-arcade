# Kitty Balloon Pop production release — 2026-11-24

The owner approved going live after reviewing the moving balloons. PR [#17](https://github.com/br4nh62nkv-dev/kitty-arcade/pull/17) was merged with the reviewed head pinned to `309b602df00e06fe6c1acaa99a991226909164d2`. No direct main edits were made.

- Public game: https://playkittyarcade.com/kitty-balloon-pop/
- Homepage: https://playkittyarcade.com — Action collection.
- Merged source: `f656dc1393ec3abd8a751ea8afcbdd0e25bc4fd8`.
- Existing Cloudflare Pages project/account: `kitty-arcade` / `9b9256bc86462f367895d7f6ad366a50`, production branch `main`.
- Successful production deployment: `c0587f70-5d01-4d4b-88ac-c1538964a6bb`, 2026-11-24 17:41:28 UTC.
- Immutable deployment: https://c0587f70.kitty-arcade.pages.dev
- Previous production retained for rollback: `8f2ec056-1ec5-4c4b-9176-fe63b3d66def`.

The release archive came directly from the exact merged commit. All 165 previous runtime paths remain; 162 are byte-identical. Only the approved catalog, Home map, and sticker integration change. Six new runtime files comprise Balloon Pop and its cover. Nine new/changed assets were uploaded; all 171 runtime files were included. DNS, domains, access, build settings, analytics configuration, bindings, other artwork, storage schemas, and service-worker scopes were preserved. A short-lived project upload token was passed through hidden stdin without saving credentials.

Normal HTTPS requests verified **171/171 public files** against the release archive, removing only the existing Cloudflare-injected beacon from HTML for comparison. Disposable Chromium/WebKit contexts passed live checks at 390×844 and 1440×1000: catalog/cover launch, visible automatic flight, held-pointer assistance, real touch pops, Calm, pictured challenge completion, stickers, deliberate pause/resume, saved-record reload, Home to Action, unrelated records, layout, assets, and console errors.

Managed browsers required their existing HTTPS certificate override; Python's HTTPS verification remained enabled. Production TLS was unchanged. Physical iPhone/iPad Safari and child playtesting remain recommended. Pre-release model/browser results and actual media are in the [game guide](kitty-balloon-pop.md).

Kitty Bakery begins independently from this merged source on `codex/kitty-bakery`. Publishing Balloon Pop does not authorize merging or deploying Bakery or Rescue.
