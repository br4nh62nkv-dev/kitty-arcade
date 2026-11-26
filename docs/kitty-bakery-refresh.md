# Kitty Bakery — cozy bakehouse refresh

Developed on `codex/kitty-bakery-refresh` from main `111c0acfbfd299d311b4207e3d139e481a7b324b`. The owner approved production publication on November 26 after reviewing the realistic artwork, hands-on baking, and corrected ingredient depth. PR #20 was merged with reviewed head `585680a658ea1e31c8d8638bfb5be79a373d085b` pinned. This guide records implementation and pre-release verification; production deployment and live checks are recorded separately.

## What to play

Choose Cupcake, Cookie, or Little cake. Drag flour and milk into the bowl and hold to pour; lifting stops the flow, and partial amounts save. Tap the large egg twice to crack it open. Tapping the ingredient cards offers an immediate helping hand. The bowl also accepts simple preparation taps.

Stir with real swirls or broad strokes. Mixing progresses by distance, so a few tiny pointer events no longer instantly finish it. The batter transitions from separate flour/egg/milk through streaky batter to a smooth glossy mixture. The Mix button remains a forgiving alternative.

Each recipe now has its own preparation:

- **Cupcakes:** hold over each cup to fill it, or tap the three cups individually.
- **Cookies:** roll the dough back and forth to flatten it, then tap three circles to cut cookies for the tray.
- **Little cake:** hold over the round tin to pour batter, or use four taps.

A large pictured tool gives the same actions through ordinary taps or keyboard buttons. Clearly labeled Help & mix / Help & prepare tray / Help & bake shortcuts keep every activity optional. They do not silently bypass the hands-on step when a child uses the worktop.

Bake starts deliberately. The sage oven glows while the treats rise and become golden over five seconds. Reduced motion shortens the wait, and Skip to decorating is always available. No food burns and no precision, timer, penalty, or failure blocks progress.

Decorating retains six frostings, six toppings, individually positioned decorations, continuous topping trails, Add, Undo, confirmed Clear, and the full creation. Serve brings a happy kitty. Let kitty taste adds a repeatable purring reaction without altering the creation. Make another, Decorate more, optional Picture Orders, three saved recent creations, and real 800×800 PNG export remain available.

## Graphics

A sunlit kitchen with warm wood, cream tiles, sage cabinets, copper pans, glass jars, and garden flowers replaces the flat kitchen presentation. Detailed food sprites include all eighteen recipe/frosting combinations, realistic strawberries, chocolate chips, sugar stars and rosettes, reflective steel tools, ingredient containers, four mixing-bowl states, eight grounded preparation states, raw dough, and cake tins. The familiar detailed kitty characters and all existing shared art are reused unchanged.

Six local optimized WebP images supply the new materials and object atlases. They add approximately 1.91 MB in total, without runtime libraries, external image requests, fonts, or downloaded sound files. Frame rectangles are fixed and bounded; the render uses the existing one-body/six-topping cache structure. The original illustration source is retained unchanged in `art.js` as a loading/failure fallback, and no existing artwork files are replaced. A new matching homepage cover is registered separately; the original cover file remains intact. `studio.js` supplies the new rendering and photo-led recipe/ingredient controls.

Cream, sage, copper, and familiar purple controls tie the game together. Portrait, short landscape, tablets, desktop, safe areas, high pixel density, visible focus, large touch targets, reduced motion, and deliberate pause/resume remain supported. Sticker notices sit over the scene and leave controls clear.

## Existing data and integration

The game ID, route, Create category, shared sound settings, two sticker IDs, and unrelated games are unchanged. The catalog points Bakery to its new matching cover, retaining the original artwork file. The current design and all three recent creations retain exact recipe, frosting, customer, completion flag, and decoration kind/position/angle/size records.

The existing version 1 record at `kittyarcade-kitty-bakery-v1` gains optional bounded preparation amounts (`prep.flour`, `prep.egg`, `prep.milk`) and tray state (`shape.rolled`, three `shape.slots`, `shape.fill`), all fractions 0–1. These are small numeric fields, not pictures or gesture histories. Existing version 1 records without them load normally: ingredients already added remain complete, and an older saved oven/decorating step starts with its tray prepared. No migration write or backup is needed. Older readers ignore the optional fields; existing designs remain readable. Invalid optional activity values normalize without discarding a valid saved creation.

The 30,000-character cap and three-design/60-topping limits remain. Future schemas stay protected, failed/denied/full storage allows in-memory play, and partial steps flush on pointer completion, pause/hide/leave. Loading creates no new rewards. No unrelated keys, routes, artwork, caches, or service workers are cleared or changed.

## Validation

```sh
node tools/test_bakery_model.cjs
python tools/run_tests.py bakery_studio bakery homepage kid_safe
```

Initial refresh validation passed (before the bowl-depth follow-up):

| Checks | Passing |
| --- | ---: |
| Bakery model | 34/34 |
| New hands-on studio browser checks | 276/276 |
| Existing Bakery browser checks, expanded for the new tray/art | 664/664 |
| Homepage browser checks | 382/382 |
| Phase 2 shared/navigation/sticker regression | 239/239 |
| Kid-safe guards, Home, refresh banner, and touch regression | 110/110 |

That is 1,671 browser checks, plus 34 model checks. Node syntax, Python compilation, and Git whitespace checks pass. The kid-safe test runner now uses the repository's existing Chromium launch helper instead of assuming `/usr/bin/google-chrome`; its assertions are unchanged. The studio fixtures load legacy records from the homepage to avoid replacing an active game's pending save, and wait for measured pouring progress rather than a fixed wall-clock delay on slower automated WebKit runs.

The preservation audit retains all 186 previous runtime paths, with 181 byte-identical files. Only four Bakery implementation files and Bakery's cover registration change. Eight new runtime files bring the package to 194; all original artwork and shared helpers remain.

 The model checks cover old records, all decoration mechanics, new partial preparation, unique tray portions, rolling/cutting, cake pouring, safe bounds, pause, taste reactions, invalid activity clocks, and distance-based stirring. The new studio browser suite uses real mouse actions, touchscreen taps, and Chromium touch dragging; it verifies partial pouring and reload, two egg contacts, pause, gradual stirring, all three preparation activities, taste/replay, old creations, sticker notice placement, layout, and errors. The existing Bakery suite continues to verify all recipes, optional orders, exact design/PNG round trips, gallery/Undo/Clear, keyboard, cancellation, rotation, sound, stickers, storage failures, and unrelated records.

Both suites cover Chromium and WebKit at 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Screenshots and the recording below show actual input-driven play. Physical iPhone/iPad Safari, older-device performance, real-device audio/downloads, and unassisted child playtesting remain recommended before release.

## November 26 bowl-depth follow-up

Preparation no longer draws a flat cream-colored plane across the bowl opening. A separate 225,520-byte local atlas shows all eight flour/egg/milk combinations resting on the concave steel bottom, with natural contact shadows and the front wall/lip covering the lower contents. Partial pours blend these seated states in a fixed 760×440 cache; quantities and saved records are unchanged. Streams now end in the basin, and the whisk reaches down into the mixture. Mixing begins from the same grounded all-ingredients view.

The original artwork, preparation/mixing rules, saved data, and shared files are unchanged. Updated actual screenshots and the phone recording show this follow-up. Follow-up validation passed all 276/276 studio browser checks in Chromium and WebKit across the eight documented sizes. Reviewed preparation screenshots and the updated input-driven phone recording confirm the depth and layering. Node syntax and Git whitespace checks also pass. The broader initial regression results above remain recorded separately.

## Review media

- [Actual phone baking adventure](kitty-bakery-refresh-media/baking-adventure.mp4).
- Preparation: [kitchen](kitty-bakery-refresh-media/phone-kitchen.webp), [pouring](kitty-bakery-refresh-media/phone-pour.webp), [cracking](kitty-bakery-refresh-media/phone-egg.webp), [ingredients in the bowl](kitty-bakery-refresh-media/phone-in-bowl.webp), [stirring](kitty-bakery-refresh-media/phone-stir.webp).
- Baking and decorating: [cupcake tray](kitty-bakery-refresh-media/phone-cupcakes.webp), [oven](kitty-bakery-refresh-media/phone-oven.webp), [decorated cupcake](kitty-bakery-refresh-media/phone-decorate.webp), [kitty tasting](kitty-bakery-refresh-media/phone-taste.webp).
- Larger views: [desktop cake](kitty-bakery-refresh-media/desktop-decorated.webp), [tablet rolling dough](kitty-bakery-refresh-media/tablet-shape.webp), [landscape decorating](kitty-bakery-refresh-media/landscape-decorated.webp).

Run `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy` and open http://127.0.0.1:8770/kitty-bakery/ locally. No hosted preview has been published.
