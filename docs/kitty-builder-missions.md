# Kitty Builder: little building adventures

Five optional pictured ideas add a gentle introduction to building. Open **Ideas** beside the story buttons, choose Pip or Mochi, then choose a picture. Every idea is available immediately. Free Build, solo exploring, custom yarn hunts, Play together and the original Builder remain available.

| Idea | Build | Actual success |
| --- | --- | --- |
| Little treehouse | A ramp to a raised deck | Climb the connected ramp, visit the deck, return to the gate |
| Cross the gap | A supported bridge between ledges | Cross the raised bridge to the far block and return |
| A bouncy hello | A trampoline on the star | Complete a real bounded trampoline bounce and return |
| Slide surprise | A slide with clear landings | Climb its ladder, finish the descent and return |
| Playground parade | A ramp and bridge beside an existing slide | Visit the far ledge, ride the slide, reach the finish and come home |

Each idea supplies a small garden and one or two building pieces. Use the existing preview, view turns, arrows, Turn, Place, Move, Put away and Undo/Redo. Authored pieces stay in place. **Hint** previews a suggested piece and orientation; **Place** remains the child's action. A valid slide may face any direction with clear landings. **Reset** starts that idea again. **Try with Pip/Mochi** runs the actual garden route. The player can pause, resume, change the camera, return to the idea, replay or leave through **Free build**. There are no deadlines, penalties, scores or locked cards. A star marks the goal, and a real completion earns the shared **Helpful Builder** sticker once.

## Garden preservation

Idea construction is visit-only. Starting an idea stores the original editor instance, Undo/Redo history, selected tool, unfinished preview, view, dirty state and original feedback. Its separate editor never calls the primary-save, recovery or album writers. Existing unsaved Free Build edits receive the normal recovery attempt before entering; returning restores the same editable garden and unfinished preview even if storage refuses a write. Reset and changing ideas affect only the idea workspace. Reload reopens the ordinary garden, with existing recovery behavior.

Version 1–5 primary gardens, all four exact backups, the recovery namespace, pictured album and earlier copies, placed yarn and the original 2D Builder keep their formats. The optional `kittyarcade-kitty-builder-missions-v1` book stores `{ "version": 1, "done": ["lookout"] }` only after actual success. It is bounded to five known unique IDs and 4,096 input characters. Future, malformed, unknown-shaped, unreadable or full storage remains protected and play stays available. Recording an already completed idea preserves exact book bytes. Shared sticker awards guard unreadable/malformed/newer-shaped records and preserve existing timestamps.

No construction schema, piece type, cover, game ID, navigation route, font, image download or runtime dependency is introduced. The original `model.js`, `art.js`, `companions.js`, garden-library files and original 2D Builder are unchanged. Shared changes consist of an additive Helpful Builder catalog item and its drawn sticker art.

## Authoring and validation

`deploy/kitty-builder-isometric/missions.js` owns the five definitions: fixed pieces, small inventories, hint positions, goal marker, ordered surface waypoints and required real interactions. `solved(id)` supplies a reference solution for previews and tests. Every unfinished fixture must pass construction validation, every reference solution must be valid and reachable, and both kitties must complete its real route and return home.

`assess` resolves targets in the existing graph, uses the original directed slide planner, checks the whole outward route and a safe way home, and verifies that the route includes the required toy/surface types. `Trial` extends the original fixed-step simulation and counts real visits and interactions. Completion requires reaching every waypoint, completing required ramps/bridge cells/slides/bounces, finishing any active toy ride, and returning to the gate. Clicking Try, waiting on an unfinished construction or clicking a completion control cannot create a win. Pause, hidden/resume and bounded catch-up remain shared behavior. Mochi's gentler pace changes traversal time, with the same solvability.

These are introductory construction missions using the established surface and toy model. Ball-on-ramp physics, basket puzzles and larger cooperative construction machines remain later phases.

```sh
node tools/test_builder_missions_model.cjs
python tools/run_tests.py builder_missions
python tools/run_tests.py builder_companions builder_gardens builder_release arcade_progress kid_safe homepage phase2
KITTY_1962_ENGINE=chromium python tools/run_tests.py builder_iso
KITTY_1962_ENGINE=webkit python tools/run_tests.py builder_iso
```

For local play, serve `deploy/` and open `/kitty-builder-isometric/`. Mission browser checks use disposable profiles, real buttons/touch/keyboard, read-only snapshots and a controlled animation clock. Storage and platform-visibility faults are injected only into test contexts. They do not assign production game state. Physical iPhone/iPad Safari, audible sound, real 120Hz hardware and child playtesting remain outstanding.

## Results and pictures

All **28 model/rally suites** passed, including **27 mission-model checks** and actual completion by both kitties for all five reference solutions. The final frozen runtime passed **831/831 new Chromium/WebKit browser checks** across nine phone/tablet/desktop sizes. Eight affected existing suites passed **2353/2353 checks**, and the full six-phase isometric suite passed **1962/1962** across both engines. Original solo artwork matches in **40/40 pixel comparisons**. No existing assertion was weakened. [Machine-readable results](kitty-builder-missions-validation.json).

Native tests cover all five builds and real home returns with Pip and Mochi, manual arrow placement, preview-only hints, replay, active-bounce hidden/pause/resume, exact original garden/unfinished-preview/history/recovery preservation, versions 1–4, malformed/future/unavailable/full storage, idempotent real-play stickers and genuinely tappable 44px controls. Core journeys use DPR 1 with a controlled animation clock; nine-size reviews use DPR 2. Initial manual review corrected exposed editing controls and cramped hints. Stronger hit testing caught overlapping mission piece buttons at 375px and 390px; the palette CSS was corrected without weakening checks, then all sizes and the full suite were rerun. A final chooser-only rule lets native swipes pass over decorative pictures; the complete mission suite and real-time demo were rerun after that rule, with native Chromium finger-swipe coverage and computed gesture checks in both engines.

![Choose a pictured building idea and a kitty](kitty-builder-missions-screenshots/phone-ideas.webp)
![A real playground mission ready to test](kitty-builder-missions-screenshots/desktop-parade.webp)

[Real-time build, try and return demo](kitty-builder-missions-screenshots/build-try-return.mp4) · [Phone building](kitty-builder-missions-screenshots/phone-build.webp) · [Phone completion](kitty-builder-missions-screenshots/phone-complete.webp) · [Mochi completion](kitty-builder-missions-screenshots/desktop-mochi.webp) · [Desktop ideas](kitty-builder-missions-screenshots/desktop-ideas.webp) · [320px preview](kitty-builder-missions-screenshots/small-preview.webp) · [Landscape](kitty-builder-missions-screenshots/landscape.webp) · [Tablet](kitty-builder-missions-screenshots/tablet.webp) · [Tablet landscape](kitty-builder-missions-screenshots/tablet-landscape.webp) · [Larger phone](kitty-builder-missions-screenshots/large-phone.webp). Screenshots show actual native play with compression/resizing only. The two construction overviews use the real Fit control; construction stays unchanged. The muted demo uses real time and native controls, completes two adventures and restores the same original garden.

Runtime: `c3173a2`; deploy tree: `bbc78cc87ab0d98ccd345de706fd3eed707517b4`. Models remained byte-exact through the final hit-target and camera-name corrections. Original model, renderer, companions engine, library files, existing test assertions, artwork files, homepage registry and Racing worker remain unchanged. Physical iPhone/iPad Safari, audible sound, real 120Hz hardware and child playtesting remain necessary.

The preceding companions phase is live in PR #35. This missions phase is **merged and live** following owner approval of PR #36. See the [production record](builder-missions-production-release-2026-11-29.md).
