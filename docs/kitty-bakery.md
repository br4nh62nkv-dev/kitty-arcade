# Kitty Bakery — review guide

Implemented independently on `codex/kitty-bakery` from latest main `f656dc1393ec3abd8a751ea8afcbdd0e25bc4fd8`, after the approved Balloon Pop release. **Bakery was approved and released publicly on 2026-11-24.** See the [production release record](bakery-production-release-2026-11-24.md). Rescue proceeds independently on its own feature branch.

The separate [cozy bakehouse refresh](kitty-bakery-refresh.md) adds realistic materials and hands-on recipe preparation. The owner approved the refresh on November 26 and PR #20 was merged; this page documents the original release.

## Play

Open `/kitty-bakery/` locally, or choose Kitty Bakery in the homepage's Create collection. Free Bake begins immediately with a large bowl and three pictured recipes: cupcake, cookie, and little cake. Tap ingredients or drag them into the bowl. Flour puffs, the egg becomes a yolk, and milk splashes into the mixture. Each ingredient adds only once. Stir with broad swirls/swipes, or use the large Mix button. The mixture loses its separate patches as it combines.

The large pictured Bake control starts the pretend oven. Each recipe has its own dough/tray artwork and short golden transformation. Skip to decorating avoids the wait. A visible primary action also offers a gentle shortcut at preparation/mixing, so precision never blocks progress.

Decorating takes as long as the child likes. Six frosting colors and six illustrated toppings—sprinkles, berries, stars, chocolate chips, flowers, and fish-shaped fondant—are ready. Tap the treat, draw a trail, or drag a topping to place it. **Add** places the selected topping without requiring precise contact. Near-edge taps snap gently onto the frosting. Undo removes the most recent topping; Clear asks before removing toppings and leaves the recipe/frosting intact.

Serve brings a delighted kitty to the worktop while the complete treat stays prominent. Three distinct customers take turns. Make Another starts a fresh treat, Decorate More returns to the exact design, and the camera exports the real creation as an 800×800 PNG. The picture dialog also supports the phone's normal press-and-hold image interaction. My Treats keeps the latest three creations, including decorated drafts when switching recipes, and restores their individual toppings for further play.

**Picture Orders** is an optional invitation, available when choosing a treat. A pictured card opens a larger reference. Matching the base treat and either its frosting or topping earns a small star. Different creations still delight the customer and always finish. There is no timer, score penalty, hunger meter, failure, or restaurant-management pressure. This is pretend baking, independent of Feed the Kitty.

## Controls and rendering

Touch, mouse, and native keyboard buttons work. The worktop supports arrows to move a visible topping preview and Space/Enter to place; Mix and Add offer tap/keyboard alternatives. Pointer capture follows drags across the palette/worktop. Cancellation, secondary contacts, lost capture, rotation, and focus loss release the gesture without connecting unrelated strokes. Canvas coordinates share one inverse transform with drawing, including CSS scale, letterboxing, and high-density displays.

Pause, P, and Escape freeze clocks, mixing, effects, baking, and serving. Help/dialogs pause; Escape leaves a deliberate Resume. Explicit dialog action buttons return to play. Hidden tabs and focus loss pause and flush pending saves, with no automatic catch-up. Reduced motion removes idle movement and particles and shortens oven/customer transitions. Idle reduced-motion scenes repaint only when their content changes.

The illustrated kitchen, shaded treats, frosting, toppings, ingredient icons, and cover are local Canvas/SVG artwork. Detailed kitties reuse the existing atlas unchanged. Rendering retains one backdrop, one bowl cache, one treat body, six small topping sprites, and at most 72 short-lived particles. Each design has at most 60 decorations; recent history has at most three designs. There are no added runtime libraries, remote assets, backend calls, or audio downloads.

## Saves and integration

Stable game ID `bakery`, route `/kitty-bakery/`, Create category, Home mapping, shared sound preference/SFX, pause helper, celebrations, and sticker book are integrated. Two stickers append to the existing catalog without reordering old entries: `bakery-first` (Little Baker, first served treat) and `bakery-artist` (Sweet Creation, served custom frosting/toppings). Session guards and the existing sticker API prevent duplicate award attempts, including repeated serving and failed writes. Rewards never gate play.

Only `kittyarcade-kitty-bakery-v1` stores game-specific data. Version 1 holds preparation stage/ingredients/mix, mode/order, a current recipe, and up to three recent designs. Each decoration retains its own kind, normalized position, rotation, and size; no PNGs are stored. Readers whitelist recognized choices, reject malformed/oversized data, and cap records at 30,000 characters. Future versions are protected from writes. Failed/denied/full storage keeps play usable in memory.

Saves debounce, then flush on gesture completion, pause, hide, and page exit. An interrupted oven waits for deliberate activation after reload; interrupted serving returns to decoration without discarding toppings. Completed served designs and every individual decoration survive reload. Choosing another recipe archives a decorated draft; the gallery restores it without moving or flattening its decorations. No other keys, game IDs, art, routes, favorites, earned stickers, caches, or saved-data formats are cleared or migrated. See [saved-data contracts](saved-data.md).

## Validation and review

```sh
node tools/test_bakery_model.cjs
python tools/run_tests.py bakery
python tools/run_tests.py phase1 phase2 new_games yarn_breaker tower homepage builder car_wash balloon_pop balloon_motion
```

Final Bakery validation passes **24/24 model checks and 616/616 browser checks**. The browser run includes all eight sizes in Chromium and WebKit, normal/reduced motion, actual PNG downloads, rapid Next/Serve guards, repeated-reward preservation, shared audio preference/unlock state, and protected/denied/full storage.

All ten existing maintained suites also pass: **3,407/3,407 checks**.

| Suite | Passed |
| --- | --- |
| `phase1` | 303/303 |
| `phase2` | 239/239 |
| `new_games` | 104/104 |
| `yarn_breaker` | 112/112 |
| `tower` | 328/328 |
| `homepage` | 382/382 |
| `builder` | 533/533 |
| `car_wash` | 556/556 |
| `balloon_pop` | 578/578 |
| `balloon_motion` | 272/272 |

All 171 prior runtime paths remain present; 168 are byte-identical to main. The only changed existing runtime files are the approved catalog, Home map, and appended sticker integration. Six runtime files are added. JavaScript syntax, Python compilation, and Git whitespace checks pass. Tests drive actual tap, drag, mouse, keyboard, and download controls; the game exposes only a read-only snapshot/coordinate API for observation. Coverage includes all three recipes, ten-plus positioned decorations, exact PNG/save round trips, undo/confirmed clear, recent creations, matching/different orders, three customers, rapid input, storage failures/future records, cancellation, pause/hidden tabs, rotation, old-data preservation, responsive fit, 44px controls, and asset/script failures. Count assertions intentionally change from 19 to 20; homepage game totals remain absent.

Chromium and WebKit cover 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Real iPhone/iPad Safari, actual audio output/unlocking, download behavior on physical iOS devices, and older-device performance have not been tested. Prioritize a non-reading child playtest of the pictured sequence and physical-device drag/rotation/PNG checks before release.

Actual review media (input-driven play, not mock-ups):

- [Phone ingredients](kitty-bakery-screenshots/phone-ingredients.webp), [decorated cupcake](kitty-bakery-screenshots/phone-decorate.webp), and [happy customer](kitty-bakery-screenshots/phone-customer.webp).
- [Phone cookie](kitty-bakery-screenshots/phone-cookie.webp), [optional picture order](kitty-bakery-screenshots/phone-orders.webp), and [saved creations](kitty-bakery-screenshots/phone-gallery.webp).
- [Desktop mixing](kitty-bakery-screenshots/desktop-mix.webp), [golden oven](kitty-bakery-screenshots/desktop-oven.webp), [decorated cake](kitty-bakery-screenshots/desktop-cake.webp), and [serving](kitty-bakery-screenshots/desktop-customer.webp).
- [Short landscape](kitty-bakery-screenshots/landscape-decorate.webp) and [tablet](kitty-bakery-screenshots/tablet-decorate.webp).
- [23-second actual baking recording](kitty-bakery-screenshots/bake-demo.mp4).

The approved public version is playable at https://playkittyarcade.com/kitty-bakery/.

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-bakery/.
