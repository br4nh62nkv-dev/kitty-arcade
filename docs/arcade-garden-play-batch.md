# Claw, Rescue and Maze review batch

This batch follows the [approved Racing production release](racing-production-release-2026-11-27.md). Each game starts on its own feature branch from released main `313cd98`; `codex/arcade-garden-play-batch` combines them for one review PR. PR #29 was approved, merged and published on 27 November 2026 as `2026-11-27-garden-play`. See the [production record](garden-play-production-release-2026-11-27.md). Release preparation changed only the site marker and status documentation; the reviewed game runtime remained unchanged.

## What to play

- **[Kitty Claw](kitty-claw-plush.md):** dependable aligned Practice grabs, three-prize finishes, a real-toy discovery shelf, aiming feedback, stitched plush materials and more responsive taps. Original Easy/Normal rules and records remain.
- **[Kitty Rescue](kitty-rescue-trails.md):** plan a multi-stroke route, Undo a section or drag a tap dot, check the kitten-width corridor, then Go. Quick send keeps lift-to-walk play. Storybook grass enriches the original twelve scenes without changing obstacles or kittens.
- **[Kitty Maze](kitty-maze-garden.md):** a new 5×5 Little maze, held-arrow movement, hedge-garden artwork and smooth kitty steps. Pause and essential utility controls fit short landscape. The original three sizes, hints, step records and efficiency remain.

Run `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy` from this branch, then open `/kitty-claw/`, `/kitty-rescue/` or `/kitty-maze/`. Local progress belongs to that test origin; it does not read production progress.

The homepage registry, routes, covers, navigation, sound setting and sticker IDs stay unchanged. Claw adds a separate compact toy shelf and Practice best; Maze adds only beginner records. Rescue drafts stay in memory. Existing saved data and unrelated artwork remain compatible; see [saved-data contracts](saved-data.md).

The only shared runtime change is an optional canvas pixel budget in the Classic engine, used by Claw. Other Classic games retain their original default sizing. New runtime files are local HTML/CSS/JavaScript plus one approximately 100 KiB grass painting. No runtime dependency is added. Racing's scoped worker dependencies are unchanged.

## Review pictures

![Claw cabinet on a phone](claw-plush-screenshots/phone-cabinet.webp)
![Actual collected toys on the shelf](claw-plush-screenshots/phone-shelf.webp)
![Rescue route planning on a phone](rescue-trails-screenshots/phone-plan.webp)
![Rescue in short landscape](rescue-trails-screenshots/landscape-plan.webp)
![Little hedge maze on a phone](maze-garden-screenshots/little-phone.webp)
![Little maze completed](maze-garden-screenshots/little-finish.webp)

## Verification

To reproduce the reviewed coverage (runs were split by suite during development):

```sh
node tools/test_claw_plush_model.cjs
node tools/test_rescue_model.cjs
node tools/test_rescue_trails_model.cjs
node tools/test_maze_garden_model.cjs
python tools/run_tests.py claw_plush rescue_trails maze_garden rescue new_games yarn_breaker classic over phase1 phase2 arcade_progress kid_safe homepage
```

| Final check | Result |
| --- | --- |
| Claw model, actual 60/120Hz play and edge-grab regression | 9 / 9 |
| Existing Rescue model, all scenes and safe storage | 34 / 34 |
| Rescue planning model | 5 / 5 |
| Maze generation and held-input model | 7 / 7 |
| Original Rescue progression, input, navigation and storage, Chromium/WebKit | 604 / 604 |
| Claw Practice, shelf, original scores, input and layout, Chromium/WebKit | 306 / 306 |
| Maze garden, all four sizes and held input, Chromium/WebKit, isolated final run | 732 / 732 |
| Rescue editor, including 44px drag handles and draft rotation, Chromium/WebKit | 304 / 304 |
| Enter launch and pause follow-up, five real keyboard trials per engine | 32 / 32 |
| Existing Claw and Parade gameplay, scores, stickers and layout | 104 / 104 |
| Yarn Breaker mechanics and level-freeze regressions, Chromium/WebKit | 112 / 112 |
| Classic play/pause, Chromium phone and desktop | All five games in both layouts |
| Classic natural game-over checks, Chromium | All five games |
| Phase 1 | 303 / 303 |
| Phase 2 | 242 / 242 |
| Controls, recovery and replay | 184 / 184 |
| Shared input safety | 110 / 110 |
| Homepage, Chromium/WebKit | 382 / 382 |

New model checks use actual mechanics and seeded generation; browser checks use real controls and separate disposable browser storage. Chromium/WebKit phone, landscape, tablet and desktop coverage includes complete play, pause/restart, saved-data round trips, exact legacy record preservation, missing assets and runtime errors.

An early run exposed genuine Practice edge misses, slow large-canvas input, a paused-canvas redraw issue and a missing pointer-capture fallback. These were corrected and received focused and full follow-ups. The maintained Rescue setup now measures eager sound before its deliberate Quick send selection, scrolls to and waits for the lazy homepage cover, and observes the actual Enter launch before a short walk can finish. Gameplay assertions remain in place. A concurrent browser run also missed three WebKit Maze hold-timing checks; the same assertions passed 732/732 when the suite ran by itself. Earlier logs contain discovery failures; the table records final coverage rather than claiming every development run passed.

Final artifacts are in `/workspace/garden-play-regression/`, `/workspace/garden-play-followup/`, `/workspace/garden-play-rescue-final/` and `/workspace/garden-play-trails-final/` and `/workspace/garden-play-maze-final/`. Their logs are `/tmp/garden-play-regression.log`, `/tmp/garden-play-followup.log`, `/tmp/garden-play-rescue-final.log` and `/tmp/garden-play-trails-final.log` and `/tmp/garden-play-maze-final.log`; the keyboard follow-up is `/tmp/rescue-enter-followup.log`. Selected shareable captures are committed above; browser result JSON remains in the review artifact folders.

Physical iPhone/iPad Safari rotation and touch, real audio output and child playtesting remain unverified. Those checks would help decide whether Practice pacing, route-preview clarity and held-arrow speed feel comfortable before release.

After review, the roadmap continues with Tower milestone art and creative-game additions. A second Builder kitty and cooperative toys remain a separate later phase.
