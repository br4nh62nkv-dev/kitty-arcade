# Kitty Car Wash — review guide

For the latest graphics and hands-on controls, see the [sunlit studio refresh](kitty-car-wash-refresh.md). This document records the original release.

Complete first-release game on `codex/kitty-car-wash`, branched from latest main `10504a2132d0b5e78bdd74a3a4916ddc151f9324`. This implements **Car Wash only**, following the full four-game brief. Bakery, Balloon Pop, and Rescue remain future individual projects. Originally delivered PR-only, then published with the owner’s approval through PR #16. See the [production release record](car-wash-production-release-2026-11-23.md).

## Play

Open `/kitty-car-wash/` from a local server or select Kitty Car Wash in the homepage's Create category. A muddy car is ready immediately, with a short arrival animation and a waving kitten. There is no start menu, timer, economy, punishment, or unlock requirement.

1. **Spray:** swipe a broad nozzle over the car, darkening wet mud with water feedback.
2. **Bubbles:** the sponge actually erases dirt beneath the pointer, revealing saturated paint and leaving bubbles.
3. **Rinse:** sweep the hose through an opaque foam layer to reveal the clean car.
4. **Polish:** wipe away the water film and droplets; highlights and sparkles appear where wiped.
5. **Decorate:** choose six paint colors, cycle three wheel finishes, and pick a star, paw, flower, lightning bolt, fish, or no decal. Choices update the real vehicle immediately.

**Show off** drives the car out and presents it with cheering kittens. **Keep decorating** preserves the design; **Wash another** introduces the next vehicle. The three silhouettes are an orange sports car, small truck, and cheerful van, with distinct default paint and kitten drivers. The sports car is a visual nod to Racing; no Racing code or artwork is changed or required.

Picture prompts and illustrated tools make reading optional. The large tool button washes a wide strip with each tap, providing an alternative to dragging. On the focused canvas, arrows position the tool and Space paints; Enter also paints, or shows off a finished design. The step pictures gently remind players of the current tool when tapped out of order. The meter turns gold around **80%**; a visible Next button also permits moving on whenever the player is ready. Tiny edge patches never trap a child. A short transition guard ignores accidental repeated Next taps.

Pause/Resume, P, and Escape use the shared pause helper. Help pauses the game and leaves an explicit Resume after closing. Tab hiding and focus loss freeze driving, kitten animation, tool effects, and transition clocks. Becoming visible does not resume automatically. Reduced motion removes the arrival/exit travel, animated driver poses, reactive particles, and celebration movement while keeping necessary progress and feedback.

## Real masks and touch controls

The game uses local Canvas rendering with an **800×500 offscreen overlay**. Pointer movement removes the overlay with round, continuous `destination-out` capsules. Dirt clearing is a direct effect of contact, rather than a whole-car animation triggered by Wash. Wet, dirty, foamy, and water-film layers are distinct. The driver remains visible and cheerful above the car's wash layer.

A separate 100×50 grid samples the relevant silhouette for coverage and compact persistence. Continuous segment-distance checks include the space between pointer samples, so fast strokes have no endpoint-only gaps. Brush radius is forgiving in CSS pixels and capped in world coordinates. The input transform accounts for letterboxing, CSS scaling, capped device pixel ratio, and the arrival position. Rendering and pointer coordinates share the same transform.

Pointer capture keeps strokes coherent at edges. Cancellation or secondary touch ends a stroke, retains already-painted progress, and prevents later movements from connecting to the previous contact. Resize cancels active input while preserving the vehicle, stage, marks, and custom design. The offscreen overlay stays in fixed world coordinates and is reconstructed from saved coverage after reload. Only the canvas suppresses touch gestures; other controls and Home remain ordinary accessible controls.

Particles are capped at **72**, the shared celebration uses its own bounded implementation, and the game retains one active overlay rather than a growing image cache. Delta time is capped; no timers advance the wash or drive-away while paused. No external requests, fonts, frameworks, accounts, analytics, or backend were added.

## Art and shared integration

Shaded vehicle bodies, rounded contours, chrome wheels, reflective windows, headlights, paint highlights, dirt splatters, bubbles, and the cyan/purple wash bay are drawn locally. Driver and celebration kittens reuse the existing detailed `assets/kitty-celebrations-v4.png` atlas. The new 800×600 WebP cover is rendered from the same local artwork. All previous artwork remains byte-identical.

The catalog adds stable ID **`carwash`**, category **`create`**, route `kitty-car-wash/index.html`, and cover `assets/covers/carwash.webp`. The shared Home map returns to Create. Sound remains governed by `kittyArcadeMuted` and the existing SFX helper; no audio context starts before user interaction. All gameplay works muted.

Two modest stickers are appended without renaming or rearranging old records: **Sparkle Paws** (`carwash-first`) for the first shown-off car, and **My Dream Car** (`carwash-custom`) for showing off a customized car. Completion and sticker delivery are guarded within the session, including when storage writes fail. Returning to decorate and showing the same car again does not duplicate rewards. A player can earn the customization sticker later by revising an already-completed default design.

## Saved data

Only **`kittyarcade-kitty-car-wash-v1`** stores the new game. Version 1 contains:

- Vehicle, current stage 0–4, validated paint/wheel/decal IDs, completion flag, and wash/result view.
- A 1,250-character hexadecimal coverage bitset, preserving partial strokes as compact structured data rather than image URLs. Reconstruction ignores bits outside the selected vehicle's surface.
- Up to three completed vehicle designs, at most one per vehicle. Restart or switching cars always creates a fresh dirty mask; completed appearances can be reused.

Changes save after a short debounce and flush when a stroke ends, input is cancelled, or the page is hidden. Reload restores the current stage, partial coverage, design, and completed result. Pending arrival/drive-away animation time is not saved; an unfinished show-off returns to decoration. Known malformed data falls back to a usable dirty car and is replaced only after player activity. A higher schema version is protected from every automatic write, while the session remains playable. Denied/full storage reports a short status and keeps the entire game usable in memory.

The reader caps JSON at 6,000 characters, whitelists fields, validates enums/stage/flags/coverage, and bounds the recent-design collection. No other game's records, favorites, stickers, or caches are cleared or migrated. Existing sticker records retain the shared API's format and IDs. See [saved-data contracts](saved-data.md).

## Validation

```sh
node tools/test_car_wash_model.cjs
python tools/run_tests.py car_wash
python tools/run_tests.py
```

All checks passed:

| Checks | Result |
| --- | --- |
| Car Wash model (`node tools/test_car_wash_model.cjs`) | 19/19 |
| Final Car Wash Chromium/WebKit suite (`python tools/run_tests.py car_wash`) | 556/556 |
| Existing maintained suites from `python tools/run_tests.py` | 2,001/2,001 |

The existing-suite breakdown is phase1 303, phase2 239, new_games 104, yarn_breaker 112, tower 328, homepage 382, and builder 533. The complete default run passed, and the final targeted run also verifies earning the custom-design sticker after initially showing off an undecorated car. Together, the existing suites and final Car Wash suite cover **2,557 passing browser checks**. JavaScript syntax, Python compilation, and Git whitespace checks also passed.

The targeted suite uses Chromium and WebKit at 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. It performs actual touchscreen taps and mouse strokes, checks alpha at contacted and untouched mask pixels, reloads partial strokes, completes all five stages, customizes and shows cars, replays, switches silhouettes, and verifies exact unrelated records. It also covers pause/resize, wrong-step taps, keyboard input, pointer cancellation/secondary touch, bounded repeated effects, hidden-tab behavior, malformed/future/denied/quota-limited storage, shared sound/stickers/Home, console errors, and missing assets.

The pure model checks exercise all three surfaces, continuous fast strokes, duplicate coverage, compact persistence, validation, tap assistance, restart, transition guards, customization, bounded designs, paused state, reduced-motion completion, and repeat completion protection. Existing game-count expectations intentionally move from 17 to 18; homepage totals remain absent from the UI. The maintained default test run now includes Car Wash.

Physical iPhone/iPad Safari, audio output/unlocking on actual devices, and older-device performance remain untested. Browser automation and high-DPI emulation do not certify hardware behavior. The next review priority is children's understanding of the picture-led sequence and how the broad spray/sponge feel under a real finger.

## Review media

- [Dirty car](kitty-car-wash-screenshots/desktop-dirty.webp)
- [Local scrub clearing](kitty-car-wash-screenshots/desktop-scrub.webp)
- [Foam rinse](kitty-car-wash-screenshots/desktop-rinse.webp)
- [Customized sports car](kitty-car-wash-screenshots/desktop-custom.webp)
- [Show-off result](kitty-car-wash-screenshots/desktop-result.webp)
- [Truck on a phone](kitty-car-wash-screenshots/phone-truck.webp)
- [Phone celebration](kitty-car-wash-screenshots/phone-result.webp)
- [Van scrub](kitty-car-wash-screenshots/phone-van-scrub.webp)
- [Short landscape](kitty-car-wash-screenshots/landscape-scrub.webp)
- [Real gameplay recording](kitty-car-wash-screenshots/wash-demo.mp4)

These are actual local gameplay captures, not hosted previews. Set `KITTY_CAR_WASH_CAPTURE=1` when running the targeted suite to regenerate the media sources. For local review, run `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy`, then open http://127.0.0.1:8770/kitty-car-wash/.
