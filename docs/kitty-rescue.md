# Kitty Rescue — review guide

Implemented independently on `codex/kitty-rescue` from latest main `126fa8928764fc7009835fa6c8728aed56b5242e`, after the approved Bakery release. **Rescue is PR-only and has not been merged, hosted as a preview, or deployed.** The existing live games remain on their approved releases.

## Play

Open `/kitty-rescue/` locally or choose Kitty Rescue in the homepage's Puzzles collection. A little kitten glows beneath a start arrow; Mom waits inside a heart-marked home ring. Draw from the kitten around the large obstacles to Mom, then lift your finger. The kitten walks the actual curved line, turns with the route, and nuzzles Mom on arrival. A happy reunion offers Play Again and, when available, Next.

Twelve handcrafted open landscapes span four backyard scenes, four park scenes, and four creek scenes. Early puzzles use one puddle, bush, or sandbox. Later scenes add two obstacles, wide wooden bridges, and two kittens to rescue one after the other. The final scenes combine familiar elements. Large raised objects block walking; tiny flat grass/flowers decorate the ground. The illustrated creek blocks every crossing except its visible bridge. All designed sample routes have room beyond the kitten's collision padding.

If a route meets an obstacle, the kitten stops before it, looks curious, and walks back along the safe part. Short trails also invite another try. Try Again can reset the current attempt immediately. Hint briefly shows part of a safe route; the child still draws the way home. Each attempt is gentle, with earlier adventures always available after unlocking.

**Tap trail** offers an alternative to dragging: tap the kitten, tap waypoints, then tap Mom or Go. Keyboard users can Tab to controls, use arrows on the garden to move a cursor, Space to begin/add a point, and Enter to send the kitten. Arrow directions follow the displayed garden; Home returns the cursor to the kitten.

The garden turns a quarter turn to fit portrait screens. Cats, labels, and controls stay upright. Drawing, collision, and saved progress use the same fixed world coordinates, so rotation preserves committed paths and moving kittens. An interrupted freehand contact cancels safely; committed tap waypoints remain available after rotation. Short landscape places tools beside the scene, keeping them away from the playfield.

## Implementation and artwork

`model.js` contains the level data, bounded path processing, collision math, movement, and progress contract. `art.js` renders the garden and characters; `game.js` connects real input, shared helpers, and storage. There are no added runtime libraries, remote assets, backend requests, or frameworks.

Input points are resampled and simplified, with a maximum of 192 raw points, 256 final points, and 2,400 world units of drawn distance. Two corner-rounding passes produce gentle curves. When rounding would reduce clearance near an obstacle, the child's original safe polyline is retained. Drawing and walking use the exact same resulting polyline. Segment/circle and segment/expanded-rectangle intersections find the first collision continuously; fast swipes cannot jump through an obstacle. The walking clock advances by path distance in capped small simulation steps, with bounded catch-up and consistent speed at 60/120 Hz.

New transparent kitten artwork matches the existing detailed characters: four fur markings with two front, two rear, and two side walking frames. The 24 poses share one optimized local WebP atlas. Natural body direction, alternating strides, slight step movement, hearts, shadows, and nuzzles respond to the route. A small local drawn fallback keeps the scene usable while the atlas loads. Existing shared artwork is unchanged. Garden illustrations, bridges, water, bushes, rocks, sandboxes, wagons, benches, and the matching cover are local Canvas/SVG assets.

Rendering retains one backdrop, one decoded atlas, and bounded fallback sprites. Each scene retains at most two completed trails. Idle reduced-motion scenes repaint only when content changes. Reduced motion suppresses idle wiggles/stride changes and shortens reunions while retaining visible travel along the drawn route. Effects use the existing bounded celebration helper.

Pause, P, and Escape freeze movement, return/reunion animations, hints, and input. Help and the scene chooser pause. Explicit action buttons return to play; Escape leaves a deliberate Resume. Hidden tabs and focus loss pause, without automatic catch-up or resuming on return. Pointer capture/cancellation, lost capture, extra contacts, resizing, and rapid input have explicit handling.

## Progress and integration

Stable game ID `rescue`, route `/kitty-rescue/`, and Puzzles category are registered with a local cover and correct Home mapping. Shared mute/SFX, pause, celebrations, and sticker formats are reused. Two stickers append to the existing catalog: `rescue-first` (Home Together, first completed rescue scene) and `rescue-all` (Kind Paws, every adventure). Session and shared-book guards prevent repeated awards. Loading a completed record never emits a new completion event.

The source-preservation audit retains all 177 prior runtime paths: 174 files are byte-identical, and only the catalog, Home mapping, and appended sticker catalog change. Seven new runtime files bring the static package to 184 files. The existing development branches are untouched.

Only `kittyarcade-kitty-rescue-v1` stores game-specific data: JSON `{version:1,completed,selected}`. `completed` is the contiguous completed-scene count, 0–12; the highest unlocked index is `min(completed,11)`. `selected` is a valid earlier/open scene index. The reader caps input at 256 characters and whitelists integers. Saved data stays under 80 characters, without routes, artwork, or encoded images.

Progress saves on completion and selection, debounces ordinary writes, and flushes on pause/hide/leave. Finished selections reload as a happy reunion with Play Again/Next. Unfinished scenes restart ready to draw. Earlier scenes remain selectable and replaying never reduces progress. Future versions are protected from writes. Malformed/oversized/denied/full storage falls back safely and keeps play available in memory. No other keys, favorites, stickers, game IDs, artwork, routes, caches, or service-worker scopes are cleared or migrated. See [saved-data contracts](saved-data.md).

## Validation and review

```sh
node tools/test_rescue_model.cjs
python tools/run_tests.py rescue
python tools/run_tests.py phase1 phase2 new_games yarn_breaker tower homepage builder car_wash balloon_pop balloon_motion bakery
```

Validation passed: **34/34 model checks, 604/604 Rescue browser checks, and 4,023/4,023 existing-game checks**. The Rescue suite has a fifteen-minute budget to cover real completion of all twelve scenes in both browser engines, alongside responsive interaction cases.

| Existing suite | Passing checks |
| --- | ---: |
| Phase 1 | 303 |
| Phase 2 | 239 |
| New games | 104 |
| Yarn Breaker | 112 |
| Tower | 328 |
| Homepage | 382 |
| Builder | 533 |
| Car Wash | 556 |
| Balloon Pop | 578 |
| Balloon motion | 272 |
| Bakery | 616 |

An additional 16 focused Chromium/WebKit layout checks passed after positioning Rescue's sticker notice above the action controls, including compact phone landscape. Node syntax, Python compilation, and Git whitespace checks passed. Catalog-count assertions intentionally advance from 20 to 21; no game totals were added to the homepage.

Playthrough review identified a tight second-kitten creek route. The reeds and final bridge opening now provide extra clearance, and curve smoothing retains the original safe line whenever rounding would remove its margin. Both engines subsequently completed every scene through player controls; model checks also cover rounded touch coordinates and extra clearance around all designed routes.

Tests use actual mouse drawing and touchscreen waypoint taps in Chromium/WebKit, plus real CDP touch dragging in Chromium. They cover all twelve levels, both kittens where applicable, first/last unlocks, replay, saved selection, collision under fast swipes, generous snapping, path following, hints, cancellation, secondary touches, rotation, hidden tabs, pause/keyboard, rapid input, bounded data/art caches, future/failed storage, sound settings, Home/cover, unrelated progress, script errors, and assets. Model checks include sampled touch-coordinate rounding, smoothing clearance, continuous geometry, and 60/120 Hz travel equivalence. Tests observe a read-only state/coordinate API and use player controls to change game state.

Chromium and WebKit cover 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Real iPhone/iPad Safari, physical-device touch drawing/audio, and older-device performance remain untested. Prioritize an unassisted child playtest of the first scene and bridge crossing, then physical-device drawing, rotation, and audio checks before release.

Actual input-driven review media is included below. The short recording shows an unsuccessful puddle crossing, a gentle return, a partial hint, and a successful curved walk home. Later-scene screenshots load valid unlocked progress before exercising player controls. No hosted preview has been published.

- [Phone gameplay recording](kitty-rescue-screenshots/rescue-demo.mp4)
- Phone: [start](kitty-rescue-screenshots/phone-start.webp), [obstacle stop](kitty-rescue-screenshots/phone-blocked.webp), [hint](kitty-rescue-screenshots/phone-hint.webp), [walking](kitty-rescue-screenshots/phone-walking.webp), [reunion](kitty-rescue-screenshots/phone-reunion.webp), [first sticker](kitty-rescue-screenshots/phone-first-home.webp).
- Later adventures: [phone bridge](kitty-rescue-screenshots/phone-bridge.webp), [two kittens](kitty-rescue-screenshots/phone-two-kittens.webp), [pictured scene chooser](kitty-rescue-screenshots/phone-scene-picker.webp).
- Larger views: [desktop backyard](kitty-rescue-screenshots/desktop-backyard.webp), [desktop pond](kitty-rescue-screenshots/desktop-pond.webp), [desktop family](kitty-rescue-screenshots/desktop-family.webp), [landscape bridge](kitty-rescue-screenshots/landscape-bridge.webp), [tablet bridge](kitty-rescue-screenshots/tablet-bridge.webp).

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-rescue/.
