# Bakery, Car Wash and Pong review

Three independent projects start from published main `cb753416`, combined in `codex/arcade-finishing-play-batch` for one review PR. The approved [Search, Memory and Balloon making release](picture-play-production-release-2026-11-28.md) is already live. PR #32 is approved for publication following user review. Release preparation changes only the site marker and status documentation; the production record will identify the merged source and live verification.

## What to try

- **[Kitty Bakery](kitty-bakery-piping.md):** bake as before, choose Piping bag and draw icing on any recipe. Tap for a rosette, undo a whole line, switch back to Toppings, and save your postcard. Gift box copies mixed baked treats into four spaces. Tap or drag to arrange them, choose a ribbon, pack and share with kitties. Reopen, Undo or make another box; the original bake and recent treats stay intact.
- **[Kitty Car Wash](kitty-car-wash-garage.md):** finish different cars and open My cars. Compare their actual paint, wheels and decals; view without interrupting a partially washed car, deliberately Keep decorating, or Wash again with the saved look. Try a postcard and notice the quiet water runoff/floor response. Dirt, foam and paint still follow each car's exact silhouette.
- **[Paw Pong](paw-pong-practice.md):** in Classic Arcade choose Practice, rally with the helpful kitty, miss and try again with your returns retained. Pause, rotate, reload the record, then return to the original Easy or Hard match. The felt court, stitched paddles and wool ball use the original green layout and kitty faces.

Start locally with `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy`. Visit `/kitty-bakery/`, `/kitty-car-wash/` and `/classic-pong/`. A local browser origin has its own progress, separate from production.

## Pictures

![Pipe icing onto the existing realistic Bakery treats](finishing-play-screenshots/bakery-phone-piping.webp)
![View an actual finished car without resetting the current wash](finishing-play-screenshots/car-wash-phone.webp)
![Pong Practice retains returns after a friendly retry](finishing-play-screenshots/pong-phone-practice.webp)

Additional captures: [cupcake icing](finishing-play-screenshots/bakery-cupcake-icing.webp), [cookie icing](finishing-play-screenshots/bakery-cookie-icing.webp), [Pong playing on desktop](finishing-play-screenshots/pong-desktop-practice.webp), [complete first-visit vehicle pictures](finishing-play-screenshots/car-wash-first-visit.webp), [mixed-treat gift box on desktop](finishing-play-screenshots/bakery-desktop-gift.webp), [gift box in short landscape](finishing-play-screenshots/bakery-landscape-gift.webp), [pictured garage on desktop](finishing-play-screenshots/car-wash-desktop.webp), [finished car in landscape](finishing-play-screenshots/car-wash-landscape.webp), and [Pong pause in landscape](finishing-play-screenshots/pong-landscape-pause.webp).

## Preservation and coordination

Every existing artwork file stays byte-for-byte intact. No image file is added to the runtime: icing, boxes, previews, runoff and the felt court are drawn locally using existing sprites and canvas. No runtime dependency or external request is added. Additional review images live only under docs.

The homepage registry, covers, routes/IDs, shared sound/navigation/sticker catalog, Classic engine, Racing worker and other games remain unchanged. Original Bakery designs retain every decoration coordinate; optional bounded icing extends them without migration. The gift box stores independent copies and protects newer/unknown/externally changed data. Oversized primary writes and full storage preserve earlier saved bytes. Car Wash uses the original model, schema, mask indices and three-design garage. Pong Practice has separate records, and deterministic full-match comparisons prove Easy/Hard retain their released physics, scores, rallies and writes. See [saved-data contracts](saved-data.md).

Development branches are `codex/kitty-bakery-piping`, `codex/kitty-car-wash-garage` and `codex/paw-pong-practice`. Existing `chatgpt/color-kitty` and `chatgpt/wheres-kitty` branches and older stacked Builder work remain untouched.

## Verification

```sh
node tools/test_bakery_model.cjs
node tools/test_bakery_piping_model.cjs
node tools/test_car_wash_model.cjs
node tools/test_car_wash_garage_model.cjs
node tools/test_pong_rally.cjs
node tools/test_pong_practice_model.cjs
python tools/run_tests.py bakery_piping car_wash_garage pong_practice finishing_review bakery bakery_studio car_wash_studio car_wash car_wash_outline classic phase1 phase2 arcade_progress kid_safe homepage
```

All 24 model/rally suites and 15 selected browser suites passed across the final verification runs: **4,573 named browser checks plus ten original Classic smoke flows**. Tested deploy tree: `3b25ea3812ce56345f49e3f64f5cf2f899853645`. [Machine-readable results](finishing-play-test-results.json).

| Verification | Passed |
| --- | --- |
| Original Bakery model / piping and gift-box model | 34/34; 9/9 |
| Original Car Wash model / garage model | 36/36; 4/4 |
| Pong Practice model / original rally scenarios | 5/5; 6/6 |
| New Bakery piping and gift-box browser | 402/402 |
| Pictured garage browser | 308/308 |
| Cooperative Pong Practice browser | 220/220 |
| All-recipe export pixels and additional visual review | 56/56 |
| Original Bakery / hands-on Bakery studio | 664/664; 276/276 |
| Original Car Wash / hands-on studio / exact outlines | 556/556; 482/482; 388/388 |
| Original Classic smoke review | Ten Chromium phone/desktop flows |
| Phase 1 / Phase 2 | 303/303; 242/242 |
| Shared progress / kid-safe / homepage | 184/184; 110/110; 382/382 |

The initial logs retain the pre-fix layout and loading/history-wait failures; corrected Bakery and homepage reruns pass in full. The half-painted fixture was corrected to use the real color-selection action, which starts a genuinely partial paint layer, before the final garage suite passed. Strict assertions remain, including the 195px worktop, actual image loading, exact catalog, real contact growth, and colored-contact/untouched-body pixels.

The new mechanics cover 375×667, 390×844, 667×375, 844×390, 768×1024, 1024×768 and 1440×900 in both Chromium and WebKit. Browser cases use actual gestures/keys, completed creations/returns and an original seven-point match, native dialogs, full PNG downloads, save/reload, shared mute/stickers, quota/future data, pause/cancel, viewport fit and asset/runtime checks. Supplemental pixel comparisons check icing on all three recipes' actual exported food surfaces. The final garage cases also preserve actual half-painted pixels, all three partial coating masks and exact saved bytes.

Review corrected short-landscape gift-box fitting, retained the original 195px minimum decorating worktop on the smallest phone, and moved the small-screen garage shortcut into the existing action row. First-visit vehicle pictures now fit completely; garage actions have distinct accessible names and return keyboard focus after Back or Escape. Held washing now starts from its actual contact radius. The original studio harness also captures initial coverage within the native contact event, preserving its strict growth assertion while avoiding a race with animation during automation's round trip. The original Bakery navigation check now waits for its lazy homepage cover to load after scrolling it into view, retaining the same image assertion. Homepage Back verification waits for the asynchronous hash render and reads a settled, nonempty exact category instead of mixing locator indexes across changing grids. Homepage runtime is unchanged. A valid 29,968-character full-precision saved collection exercises the primary size guard: an over-budget edit remains playable without replacing the earlier loadable record.

Physical iPhone/iPad Safari, real sound output, download/share behavior on devices and child playtesting remain unverified. Child playtesting should focus on the difference between Toppings and Piping bag, tap/drag packing, the garage's separate viewing/editing/washing choices, and the pace of cooperative Pong.

## Following this review

Continue the approved Classic Arcade work with Yarn Breaker stage replay/picture packs, Kitty Blocks practice and placement clarity, and Kitty Invaders presentation/gentle variety. A later Builder phase can add a second kitty and cooperative toys. Each remains a separate feature project with review before publication.
