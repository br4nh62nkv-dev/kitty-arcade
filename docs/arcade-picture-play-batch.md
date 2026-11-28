# Where’s Kitty, Memory and Balloon Pop review

Three independent projects start from released main `01588ea4`, combined in `codex/arcade-picture-play-batch` for one review PR. The approved Tower/Dress-Up/Color batch is [already live](creative-play-production-release-2026-11-27.md). PR #31 is merged and live as `2026-11-28-picture-play` following express user approval. See the [production record](picture-play-production-release-2026-11-28.md) for merged source, exact-file checks and live browser verification.

## What to try

- **[Where’s Kitty](wheres-kitty-little-search.md):** choose Little looks, then Treehouse, Windows or Little boats. Find two enlarged kitties, try a pictured clue and a second Hint, then switch back to the original Busy pictures. Complete, reload and restart a focused view; the original discoveries stay intact.
- **[Kitty Memory](kitty-memory-decks.md):** try Kitty friends, Pond picnic, Bakery treats and Little garage at the existing levels. Try an optional starting look or make two missed pairs to reveal Little peek. Help has its own records. Turn help off to retain the original unassisted challenge.
- **[Kitty Balloon Pop](kitty-balloon-workshop.md):** choose Make a balloon, pick its color/shape/pattern, hold or tap the pump, and Let it fly. Pop your creation or make another. Pause and rotate during pumping. Free Pop and its pictured challenges remain one mode choice away.

Run `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy` from this branch. Open `/wheres-kitty/`, `/kitty-memory/` or `/kitty-balloon-pop/`. Local progress belongs to that local browser origin and is separate from production.

## Pictures

![A focused Treehouse search with its original color reveal](little-search-screenshots/phone-treehouse.webp)
![Memory’s original and new pictured decks](memory-decks-screenshots/phone-decks.webp)
![Optional starting look at Bakery treat cards](memory-decks-screenshots/phone-bakery.webp)
![Make a colorful balloon, pump it up and let it fly](balloon-workshop-screenshots/phone-making.webp)

Landscape, tablet landscape and desktop captures are in the individual screenshot folders:

- [Where’s Kitty on a landscape tablet](little-search-screenshots/tablet-landscape.webp)
- [Memory’s garage deck on a landscape tablet](memory-decks-screenshots/tablet-landscape-garage.webp)
- [Balloon making on a landscape tablet](balloon-workshop-screenshots/tablet-landscape.webp)

## Preservation and coordination

All original artwork files remain byte-for-byte intact. New content reuses existing local pictures and cropped atlas frames; no new artwork file, runtime dependency or external request is added. The themed Memory previews load existing local Bakery/Car Wash atlases, which are shared by normal browser caching. Focused searches crop existing line/color/mask data in memory, and all new deck pictures reference existing artwork. Balloon making reuses the original glossy renderer and kitty atlas alongside a small drawn picnic garden and pump.

The homepage registry, covers, game routes/IDs, shared navigation, mute, sticker catalog, other games and Racing’s scoped worker remain unchanged. Original search arrays retain their exact three-scene order. Original Memory bests remain unassisted and separate from new deck/help records. Balloon making does not write original totals. See [saved-data contracts](saved-data.md).

`chatgpt/wheres-kitty` remains at `cf19724`; `chatgpt/color-kitty` remains at `7845af3`. Existing work and older stacked Builder PRs are untouched. Each project has its own branch: `codex/wheres-kitty-little-search`, `codex/kitty-memory-decks`, and `codex/kitty-balloon-workshop`.

## Verification

```sh
node tools/test_little_search_model.cjs
node tools/test_memory_decks_model.cjs
node tools/test_balloon_workshop_model.cjs
node tools/test_balloon_model.cjs
python tools/run_tests.py little_search memory_decks balloon_workshop picture_review balloon_pop balloon_motion phase1 phase2 arcade_progress kid_safe homepage
```

| Verification | Passed |
| --- | --- |
| Little Search model / Memory deck model | 5/5; 5/5 |
| Balloon workshop / original balloon model | 6/6; 24/24 |
| Little Search browser | 332/332 |
| Memory decks browser | 360/360 |
| Balloon workshop browser | 528/528 |
| Original Balloon Pop browser | 578/578 |
| Original floating balloon browser | 272/272 |
| Phase 1 / Phase 2 | 303/303; 242/242 |
| Shared progress / kid-safe / homepage | 184/184; 110/110; 382/382 |
| Additional tablet landscape flows | 6/6 |
| Original balloon rendering comparisons | 36/36 |
| Handmade star attachment pixel checks | 8/8 |

All selected model and browser suites passed across the final verification runs. New game suites cover six phone/short-landscape/tablet/desktop sizes in Chromium and WebKit, supplemented by real interactions on a 1024×768 landscape tablet in both engines. They use real gestures and keys, completed rounds/creations, original-data preservation, protected/full storage and save/reload, plus missing-asset/runtime and viewport checks. Shared regressions and the original balloon content/movement suites supplement the new mechanics. The maker also checks simulated 44px phone insets, help focus after native dialog close, explicit Floating under device reduced motion and return to a genuinely partially completed challenge.

Review corrected Memory’s short-landscape picker and kept the additional balloon mode out of the original play area. The first maker run found that hiding Free Pop could zero its cached backdrop; retaining that canvas and resizing before return fixes the transition. Help returns focus to the active activity, and explicit Floating works consistently with device reduced motion while effects stay quiet. A native-coordinate touch helper is used for moving targets, since automation’s stable-element wait is unsuitable for a floating balloon.

The initial combined log retains the pre-fix maker failure; the final focused run verifies its correction. The next maker run passed 527/528 checks: Chromium sometimes returned from the close-button click before the native dialog `close` event restored focus. Six instrumented Chromium closes confirmed focus moves to the correct Resume button on that event; the harness now waits for it and the final run passed 528/528. The Phase 2 server also logged two canceled-request connection resets during navigation; all 242 browser assertions passed.

Final graphics review also attached the handmade star’s knot/hose to its actual lower edge. The original 18 color/shape renderings remain pixel-identical in both engines against the exact [released renderer fixture](../tools/fixtures/balloon-v1/README.md). Additional phone, landscape and desktop pixel checks confirm the handmade star is connected. The `picture_review` suite reproduces these checks and the tablet flows without a Git history dependency.

Workspace logs: `/tmp/picture-play-browser.log`, `/tmp/picture-play-workshop-final2.log`, `/tmp/picture-play-art-review.log` and `/tmp/maker-help-native-events.log`. Full-size captures/results: `/workspace/picture-play-review/`, `/workspace/picture-play-final2/` and `/workspace/picture-play-art-review/`. Optimized copies above are committed for durable PR review; workspace-only logs and captures are not deployed.

Physical iPhone/iPad Safari touch/rotation, real sound and child playtesting remain unverified. Child playtesting should assess the focused search difficulty, the distinction between helped and unassisted Memory rounds, and how pumping feels on a small phone.
