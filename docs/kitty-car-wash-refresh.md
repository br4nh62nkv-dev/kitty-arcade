# Kitty Car Wash — sunlit wash-studio refresh

Developed on `codex/kitty-car-wash-refresh` from main `2fae647ce6c5270a9cfed8ce42619bd263b1e468`. The owner approved production publication after reviewing the studio and exact coating outlines. PR #22 was merged with reviewed head `99c47c8ffcfc3f9b33e07bd99e47ba85e2da0550` pinned. This guide records the implementation and pre-release checks; deployment identity and live verification are recorded separately. The approved direction is a bright, realistic wash bay with hands-on hose, foam, scrub, rinse, polish, and customization, welcoming to ages 4–8.

## Play

A muddy vehicle is ready immediately. Hold the hose to keep spraying, or swipe broad strokes. Water darkens the mud only where it lands. In Bubbles, use the foam cannon to build a fluffy coat, then choose the sponge and rub away muddy patches. Rinse removes the remaining foam, and the microfiber towel clears water film and droplets. The contact masks remain real, continuous paint/erase operations; a tiny gesture does not trigger an automatic whole-car wash.

Decorating now has **Spray paint** and **Wheels & decal** tabs. Choose any of six colors and spray it gradually over the old finish. A half-painted creation retains its original base color and exact local coverage after reload. Choose three wheel finishes or five illustrated decals (plus None), then tap or drag on the car's side to place the decal. Windows, tires and empty space reject placement. Every vehicle supports these controls.

Large pictured tool buttons wash, foam, or paint a wide strip without dragging. Arrows position a visible keyboard cursor; Space uses the tool or places the chosen decal. Enter also uses a wash tool, or shows off a decorated car. Around 80% coverage, the meter turns gold and the game offers gentle encouragement. Next remains a helping shortcut: **Use the sponge** finishes coating if needed; **Finish & show off** finishes a partial paint job. There is no time limit, precision requirement, economy, punishment, or unlock barrier.

Show off retains the drive-away and happy-kitty result. **Beep beep!** starts a repeatable kitty reaction without changing the creation or earning duplicate rewards. **Save picture** previews and downloads a real 1200×800 PNG with the actual paint, wheels, placed decal, driver, and cheering kitties. Keep decorating, Wash another, the three completed garage designs, and fresh-dirt restart remain available.

## Artwork and performance

The sunlit glass-roof wash bay has cream tiles, turquoise hardware, warm lamps, plants, garden flowers, a floor drain and reflections. Detailed sports-car, pickup and van atlases contain all eighteen vehicle/color combinations, with reflective glass, glossy bodywork, realistic tires and chrome. Pictured tools include the hose, foam cannon, porous sponge, microfiber towel and paint gun. Mud splashes, thick foam, droplets, contact highlights, a faint floor reflection and existing expressive kitty artwork complete the scene.

Five optimized local WebP assets total **1,681,684 bytes** (about 1.68 MB). There are no new runtime libraries, fonts, network services or remote image requests. `studio.js` extends the retained original `art.js`; that original renderer still handles loading or unavailable new images. Fixed frame rectangles and a fixed set of 800×500 working canvases avoid growing rendering caches. Pointer samples batch their redraw, held tools draw once per frame, particles remain capped at 72, and time steps remain bounded.

Cream, sage, turquoise and familiar purple controls tie the interface together. Portrait phone layouts expose one decoration tool set at a time, with the car picker available at the start. Short landscape uses a side column. Safe areas, high pixel density, visible focus, 44-pixel actions, explicit Pause/Resume, hidden-tab pausing and reduced motion remain supported. Sticker notices sit over the scene and leave controls clear. A new matching cover is registered separately; the original cover and all earlier artwork files remain intact.

## Saves and shared integration

The existing `carwash` catalog ID, `/kitty-car-wash/` route, Create category, Home behavior, sound preference, sticker IDs and shared helpers remain. The two existing stickers are earned through the same completion guards. Loading, taking pictures and repeating kitty reactions grant no additional rewards. Other games and browser records are untouched.

`kittyarcade-kitty-car-wash-v1` remains **version 1**, with its original stage numbers, marks, styles, completion flags and up to three garage designs. Optional fields add `soapTool`, `foamMarks`, `finishTool`, `paintBase`, `paintMarks`, and a bounded `spot: {x,y}` for the current/garage decal. Each coverage mask is a 1,250-character hex bitset, not a picture or gesture history. The largest tested three-design record with all masks remains below the existing **6,000-character** reader cap.

Original saves without additions retain their exact partial scrub marks, paint, wheels, decal and garage. They default to the existing sponge/decorating behavior with a finished paint coat. Invalid optional additions normalize independently of otherwise valid old data. Wash progress follows compact cells sampled from the actual sprites. Every painted cell from the original vehicle surfaces is also retained verbatim when loading old records. Fields and garage copies are validated and bounded; rejected points cannot affect decals. Saves debounce and flush on contact end, cancellation, pause, hide and departure. Newer schemas stay protected; denied/full storage keeps the game playable. No unrelated key or cache is cleared or migrated.

The preservation audit retains **all 194 previous runtime paths**: 189 remain byte-identical; only four Car Wash implementation files and its cover registration change. Seven new runtime files bring the package to 201. Shared helpers, existing artwork, cache rules and the release marker are unchanged.

## Validation

```sh
node tools/test_car_wash_model.cjs
python tools/run_tests.py car_wash car_wash_studio car_wash_outline homepage phase2 kid_safe
```

All selected checks pass:

| Checks | Passing |
| --- | ---: |
| Car Wash model | 36/36 |
| Existing Car Wash browser regression | 556/556 |
| New studio browser suite | 482/482 |
| Exact sprite-outline browser suite | 388/388 |
| Homepage | 382/382 |
| Phase 2 shared navigation and stickers | 239/239 |
| Kid-safe touch, Home and update behavior | 110/110 |

The latest focused pass covers **1,426 Car Wash browser checks**, plus **36 model checks**. The 731 shared-suite checks above passed before this outline follow-up; their runtime files are unchanged. Node syntax, Python compilation and Git whitespace checks also pass. The existing browser assertions remain, with explicit sponge/tab selection for the new flow. The new WebKit drag assertion measures accuracy in CSS pixels because that engine quantizes mouse coordinates; saved positions and subsequent reloads still compare exactly. Missing-image fallback is exercised in both engines. No baseline failures remain.

The original Car Wash and studio suites cover Chromium and WebKit at 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. They use real mouse strokes, touchscreen taps, and a Chromium touch hold, and inspect rendered contact-mask pixels as well as saved coverage. Coverage includes independent foam/dirt, gradual held tools, exact partial reloads, old records, paint locality, decal dragging, PNG downloads, reaction repeatability, pause/rotation/cancellation, layout and targets, notices, garage replay, sound/stickers/Home, storage failures, future-record preservation, missing assets and script errors.

Physical iPhone/iPad Safari, older-device performance, real-device sound/download behavior, and unassisted child playtesting remain to be reviewed before release. Browser emulation does not establish hardware compatibility.

## November 26 outline correction

Dirt, wet mud, foam and water film now take their exact full-resolution alpha mask from the **displayed vehicle sprite in its current paint color**, using the same crop, scale and position as the car. Removed the additional clipping against the older illustrated body polygon and wheel circles. This restores the actual mirrors, bumpers, sills, wheel arches and tire edges without spreading coatings into the background. The mask cache includes paint color so revisiting a saved recolored vehicle also matches correctly.

The existing 100×50 coverage grid now samples the union of the six real sprite footprints per vehicle. This makes the newly covered lower panels and tire edges washable, foamable and persistable. Existing painted cells remain bit-for-bit intact, including legacy cells outside the new visible footprint; only cells in the sampled sprite footprint contribute to the meter. The storage key, version, bitset dimensions and size cap are unchanged. `python tools/update_car_wash_surfaces.py` regenerates these small static cell masks from the production sprite positioning; runtime play gains no dependencies or asset requests.

The new `car_wash_outline` suite compares every mask pixel against all eighteen rendered vehicle/color variants in Chromium and WebKit, verifies no coating outside the car or missing opaque body pixels across all six wash layers, and reloads scrub/foam/polish at newly restored edges. Actual phone and desktop touch/reload checks cover all three cars. All **388/388 outline checks** and **36/36 model checks** pass. The existing Car Wash suite also passes **556/556**, and the studio suite **482/482**, for **1,426 passing Car Wash browser checks** in this follow-up. Earlier shared-suite results above remain unchanged; this follow-up changes no shared runtime code.

Updated gameplay captures below show the corrected outlines. Additional actual views: [muddy truck](kitty-car-wash-refresh-media/outline-truck-dirt.webp), [foamy truck](kitty-car-wash-refresh-media/outline-truck-foam.webp), [muddy van](kitty-car-wash-refresh-media/outline-van-dirt.webp), [van foam on a phone](kitty-car-wash-refresh-media/outline-phone-van-foam.webp).

## Actual review media

- [Phone gameplay video](kitty-car-wash-refresh-media/washing-adventure.mp4).
- Phone: [muddy arrival](kitty-car-wash-refresh-media/phone-dirty.webp), [hose](kitty-car-wash-refresh-media/phone-shower.webp), [foam](kitty-car-wash-refresh-media/phone-foam.webp), [sponge](kitty-car-wash-refresh-media/phone-sponge.webp), [rinse](kitty-car-wash-refresh-media/phone-rinse.webp), [polish](kitty-car-wash-refresh-media/phone-polish.webp), [spray paint](kitty-car-wash-refresh-media/phone-spray-paint.webp), [placed decal](kitty-car-wash-refresh-media/phone-decorate.webp), [result](kitty-car-wash-refresh-media/phone-result.webp), [postcard](kitty-car-wash-refresh-media/phone-postcard.webp).
- Larger views: [desktop bay](kitty-car-wash-refresh-media/desktop-dirty.webp), [desktop foam](kitty-car-wash-refresh-media/desktop-foam.webp), [partial paint](kitty-car-wash-refresh-media/desktop-spray-paint.webp), [finished car](kitty-car-wash-refresh-media/desktop-result.webp), [tablet truck](kitty-car-wash-refresh-media/tablet-decorate.webp), [landscape van](kitty-car-wash-refresh-media/landscape-decorate.webp).

These are actual local gameplay captures. Regenerate with `python tools/capture_car_wash_refresh.py` (Playwright, Pillow and ffmpeg); the capture also renders the matching homepage cover from the game's local art. For local play, run `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy` and open http://127.0.0.1:8770/kitty-car-wash/. Local saves belong to that browser and origin. These captures document pre-release review.
