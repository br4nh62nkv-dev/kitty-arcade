# Game covers production release — 30 November 2026

The owner approved publication of [PR #37](https://github.com/br4nh62nkv-dev/kitty-arcade/pull/37). Kitty Bakery, Kitty Car Wash, Kitty Balloon Pop and Kitty Rescue now display the supplied cover illustrations at [playkittyarcade.com](https://playkittyarcade.com/).

- Reviewed artwork: `f2b532a1435b21d197140864753a25aa8ce9231f`.
- Release head, pinned during squash merge: `25a9c56061551e9433dd6d0e1da6cdd738d1230e`. Release preparation added only the marker and changelog.
- Merged production source: `103b9fea5b52422be503bc93c51007b1f2bcf257`.
- Version: `2026-11-30-game-covers`.
- Cloudflare Pages project: `kitty-arcade`, existing production branch `main`, Direct Upload.
- Deployment: `2819e498-a2af-47a5-824b-bea61052355b`, successful at **2026-11-30 01:00:36 UTC**.
- Immutable deployment: https://2819e498.kitty-arcade.pages.dev.
- Previous production deployment retained: `5062308f-5530-4e94-a672-342cbb7d55df`.

The uploaded manifest came from `git archive` of the exact merged source. Its runtime matches the approved release head. All **287 public files** match the source byte-for-byte, allowing only the pre-existing Cloudflare-injected analytics tag when comparing HTML. Both apex and www addresses return the correct version marker with `Cache-Control: no-store`. The original `_headers` rules were included unchanged. Six new asset hashes were uploaded; the rest reused existing content.

Runtime differences from the previous release are exactly four new WebP files, the four corresponding cover fields in `games.js`, and the version marker. Earlier artwork files remain. There are no gameplay, shared-helper, sound, sticker, storage-schema, service-worker, domain, DNS, account-setting or hosting-setting changes. No commit was made directly on main.

## Validation

The reviewed feature passed **382/382 existing homepage checks** in Chromium and WebKit, including six phone/landscape/tablet/desktop sizes per engine. The final version/changelog-only release preparation did not change those tested assets or scripts.

After publication, **104/104 live browser checks** passed in Chromium and WebKit at 390×844 and 1440×1000, device scale 2. All four covers decode at 960×720, retain full 4:3 card geometry, and link to available original games. The release marker, no-store header, overflow, reload and clean script/asset checks pass. Seeded progress, unknown favorites, old sticker timestamps and mute values remain byte-exact on the homepage and after reload. These were disposable browser contexts; no real visitor data was accessed. The original Bakery/Car Wash/garden byte sentinels test homepage non-mutation, not the games' save readers.

The environment's Playwright API client initially attempted an unavailable IPv6 route; the completed smoke check used native browser `fetch` for the same assertions. Public byte verification used independent HTTP requests. There was no website change for this environment issue.

Physical iPhone/iPad Safari, audio unlocking and child playtesting were not performed for this cover-only release. No new gameplay was introduced.

[Deployment metadata](cover-refresh-2026-11-30/production-release.json) · [All 104 live checks](cover-refresh-2026-11-30/production-checks.json) · [Artwork provenance and initial review](game-cover-refresh.md)

![Actual live phone homepage covers](cover-refresh-2026-11-30/production-phone.webp)

![Actual live desktop homepage covers](cover-refresh-2026-11-30/production-desktop.webp)

Screenshots select the four games as favorites solely inside the disposable review contexts so the actual cards can be shown together. Player favorites and catalog ordering are unchanged. This documentation is recorded on a separate release-record branch; it does not require another runtime deployment.
