# Kitty Racing scenic refresh

Development branch: `codex/kitty-racing-refresh`, based on released main `c01d1c142894e110d6aa7e39a5897ffe955fcb99`. PR #28 is merged and live on 27 November 2026 as `2026-11-27-racing-scenic`. See the [production record](racing-production-release-2026-11-27.md). Release preparation changed only the site marker and status documentation; the reviewed Racing runtime remained unchanged.

## Playing

Open `/kitty-racing/` on a local server. Choose any of the four original kitties, one of the three worlds, and a ride:

- **Little lap** is a 4,200-unit first drive with broad bends, a more forgiving road edge, star pickups and positive Magic 8 Ball outcomes. Rivals, automatic acceleration, physical bumps, track features and earned cars remain active.
- **Adventure** retains the original 12,500-unit races. **Classic loop** retains the original curve, pickup generation, feature sequence and magic odds. **Scenic trail** adds a different corner sequence to each world and an optional three-star trail. Missing the stars never prevents a finish or a reward.

Hold the large arrows to steer; release to hold the lane. Mouse and arrow/A/D controls also work. Space throws a ready Magic 8 Ball; P/Escape pauses. Race-time magic waits for the child to continue after its reveal. Every finish, including Little lap, still counts toward the established three-race garage reward. New cars, permanent upgrades, outfits, pending rewards and existing stickers use their established IDs and rules. The first introduction retains its cat fact and countdown; repeat races start with the existing one-second countdown.

## Artwork and interaction

Three original illustrated landscape paintings give Bubble Beach, Sandy Dunes and Clover Hills different environments. Local WebP backgrounds total approximately 646 KiB. Lighthouse, beach hut, cottage, windmill, mesa and fence drawings enrich the moving roadside. Asphalt flecks, lane guides, colored shoulders, contact shadows and glass/paint highlights add depth without hiding pickups or cars. All original kitty sprites, celebration sheets, car shapes, customization art and covers remain.

Local SVG drawings replace emoji UI artwork in world choices, garage, upgrades, outfits, magic, rewards and finish actions. Picture choices have visible selected states. Start and garage remain anchored while choices can scroll on the smallest screens. Short landscape has a two-column choice grid and steering beside the road. Finish, pause and magic overlays use the full available screen; essential actions have at least 44px targets. Native garage/help/reward dialogs remain scrollable with reachable close buttons.

Physics runs at a fixed 120 steps per second with bounded catch-up. Rendering is limited to 30fps, the main scene and current cached backdrop each have a two-million-pixel ceiling, and only one backdrop bitmap is retained. Idle menus and open dialogs repaint the scene only when it changes. Hidden tabs stop simulation; pause clears held keys/touches. Pointer capture, cancellation and multiple contacts avoid stuck steering. Reduced motion stops decorative background/celebration movement, spins and shakes while retaining essential driving and static effect feedback.

A narrow collision correction also separates cars left overlapping after the original bounded solver when they are packed at the start boundary. Ordinary released Classic-race behavior remains checked against the real previous model.

## Saved data and offline play

No garage migration occurs on load. Optional ride/course choices use the independent `kittyarcade-kitty-racing-route-v1` key. Choosing a route writes only that key. Explicit existing-game writes retain unknown root, garage, upgrade and outfit fields, including unrecognized earned IDs, pending-ticket metadata and upgrades belonging to other car IDs. JSON roots that cannot be read, oversized primary records and higher garage versions are protected from overwriting; temporary play remains available. Failed storage writes leave earlier bytes intact. See [saved-data contracts](saved-data.md).

Racing's scoped worker/client versions advance together from v7 to v8. Every new runtime module, stylesheet and landscape is included in its install manifest alongside the original art and all shared sound/UI/sticker dependencies. Activation retains an open race and deletes only older `kitty-racing-` caches. It announces offline readiness after cleanup: announcing earlier let the v7 page reopen an empty retired cache from a stale list. New clients also query existing caches without opening/creating them. There is no forced navigation, broader cache cleanup, runtime dependency or external asset request.

## Validation and review

Commands:

```sh
node tools/test_racing_model.cjs
python tools/run_tests.py racing_refresh racing_offline arcade_progress phase1 phase2 kid_safe homepage
```

The model suite uses the actual released v7 model to check three full Classic races alongside the new fixed-step model, and covers 60Hz/120Hz parity, natural short finishes, analytic road headings, magic, pickups, collisions, every upgraded car, rewards and safe storage behavior. The browser suite exercises nine sizes from 320×568 to 2560×1440 in Chromium and WebKit, real pointer/keyboard actions, touchscreen menu taps, Chromium held/multi-touch contacts, pause/cancel/visibility behavior, natural complete short races, rewards, legacy records, future/malformed/full/denied storage, reduced motion, missing assets and console errors.

The offline suite starts with [unmodified released v7 runtime fixtures](../tools/fixtures/racing-v7/README.md), upgrades during a running old race, waits for the new worker to control the page, deliberately reloads, disconnects the site origin, and finishes a new Little lap in both engines. Chromium also uses Playwright’s offline-network switch. WebKit uses dropped origin connections because Playwright’s offline emulation can abort cached service-worker navigations internally; an uncached origin probe must fail before the cached reload. It checks all cached dependencies, exact old progress through the update, preserved unrelated caches, and the original garage earnings after the offline finish.

Final verification is recorded below. Physical iPhone/iPad Safari rotation, real audio output, Home Screen installation and child playtesting remain additional checks; browser emulation does not establish those results.


### Verification record — 26–27 November 2026

| Check | Result |
| --- | --- |
| Deterministic models, actual released Classic parity, storage and cache-order regression | 35 / 35 |
| Complete Racing browser suite, nine sizes, Chromium + WebKit | 967 / 967 |
| Final short-landscape follow-up, both sizes and engines, including side-by-side arrows | 208 / 208 |
| Real v7 → v8 upgrade and natural offline finishes, both engines | 32 / 32 |
| Shared controls/recovery/replay | 184 / 184 |
| Phase 1 | 303 / 303 |
| Phase 2 | 242 / 242 |
| Shared input safety | 110 / 110 |
| Homepage | 382 / 382 |

The 967-check run preceded the final short-landscape ordering and offline cleanup corrections. The 208-check follow-up covers both affected landscape sizes in both engines, including gameplay, focus, garage, rewards and reloads. The deterministic worker regression reproduced the premature ready announcement before the fix. The final offline rerun passed 32/32 checks in isolation after the cache fix. An earlier combined run failed its offline-cache assertion and led to this correction; the other six selected suites passed. Earlier harness corrections preserve the native visibility getter after simulated hiding, release the intended CDP touch contact, and poll resolved asynchronous cache conditions; no gameplay assertion was removed.

Selected screenshots (the complete captures and JSON checks remain in the development review folders):

![Phone course choices](racing-refresh-screenshots/phone-menu.webp)
![Little lap on a phone](racing-refresh-screenshots/little-lap-phone.webp)
![Beach course with final landscape steering](racing-refresh-screenshots/beach-landscape.webp)
![Clover Hills on a tablet](racing-refresh-screenshots/meadow-tablet.webp)
![Sandy Dunes on desktop](racing-refresh-screenshots/desert-desktop.webp)
![Natural finish with reduced motion](racing-refresh-screenshots/finish-phone.webp)
