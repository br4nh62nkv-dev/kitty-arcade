# Kitty Builder production release — 2026-11-23

The owner approved publishing Builder to playkittyarcade.com after reviewing the private playtest. This release combines the reviewed original Builder (PR #8) and the complete isometric garden history (PRs #9–14) through a separate release branch and pull request to main. It preserves the existing Cloudflare Pages project, domains, settings, homepage design, and supplied artwork.

## Public entry points

- Homepage → Create & play → Kitty Builder opens the latest garden at https://playkittyarcade.com/kitty-builder-isometric/.
- Play original Builder below the garden opens https://playkittyarcade.com/kitty-builder/.
- The original Builder's Help includes Play the 3D garden to return to the latest version.

The existing game ID `builder` and its cover stay stable. The original and isometric URLs both remain available. Creations use separate existing storage keys, with no automatic conversion or clearing. Isometric version 1/2/3/4 gardens retain their coordinates and heights; version 5 adds custom yarn with explicit upgrade saving and exact backups. Both versions' gameplay JavaScript matches the reviewed builds. Release integration changes only discovery/navigation, combines both test runners, and preserves their documented storage contracts.

## Release validation

Release integration passed **382 homepage, 533 original Builder, 239 shared-feature, 328 Tower, and 88 version-navigation browser checks** (1,570 total). JavaScript/Python syntax and diff whitespace checks passed. The landscape version-link layout was corrected before the final checks. The latest garden already passed 79 model and 1,962 Chromium/WebKit browser checks; its gameplay JavaScript remains identical. The original model also passes 19 checks. New release checks exercise homepage launch, both version links, separate saved creations, pause, layout, asset loading, and Home in Chromium/WebKit at phone, short-landscape, tablet, and desktop sizes.

All 148 previous production files remain present. The 145 files outside the reviewed catalog/shared integrations are byte-identical, including all previous game art. The other three files are `games.js`, `assets/kitty-ui.js`, and `assets/stickers.js`, containing the reviewed Builder catalog/navigation/sticker integration. The release contains 159 runtime files. No DNS, analytics, access, storage bindings, service-worker scope, or existing game save keys change.

Deployment uses the existing `kitty-arcade` Pages project and production branch `main`. The exact merged source and all manifest assets are verified before publication. The release PR records the deployment identifier, immutable deployment URL, custom-domain checks, and previous deployment retained for rollback. The separate owner-only Sites playtest remains private.

Browser automation is not physical iPhone/iPad testing. Live checks may require the managed browser's existing HTTPS certificate override; that does not change production TLS settings or Python's normal HTTPS verification.
