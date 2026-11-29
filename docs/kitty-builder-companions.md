# Kitty Builder: Pip and Mochi

An optional **Play together** sits alongside the existing **Let Pip play** and yarn hunts. Pip is the adventurous orange builder; Mochi is a curious silver-blue friend with a blue hat. Both explore the actual garden, climb connected ramps and bridges, and take turns on slides and trampolines. Mochi walks at a gentler pace and pauses to inspect each stop. No extra building tools are required, and every older saved garden remains usable.

## Play together

Choose **Play together** in Build. **Both** follows the pair and adjusts the framing as they separate; the pictured **Pip** and **Mochi** buttons follow one friend. Look, Fit, camera turns, zoom, Pause and Back to building remain available. Obstructing pieces fade around either kitty, and both characters remain in the ordinary depth order. The original solo garden rendering is unchanged.

**Roll yarn** brings the kitties to opposite ends of three connected, clear flat diamonds. They finish any current slide or bounce first, then approach real reachable places. Pip and Mochi face each other, bat a small shaded yarn ball across the middle, and celebrate six actual received passes. The ball rolls to a checked receiving position on the supporting surface; pass counts never depend on clicking a completion button. **Roll again** starts another visit. **Explore** returns to the playground, with no construction change or lost garden.

The yarn game can use grass or connected flat roofs. Slopes, trampolines, one-way edges, disconnected surfaces and unsafe approaches are excluded. If there is no suitable spot, play offers gentle space feedback and returns to exploration. If the gate has no reachable second ground diamond, the game keeps the design in Build and explains how to make room. A cat never spawns outside the garden or teleports to a roof.

The existing **Bouncy Kitty** sticker can be earned from a real companion trampoline interaction through the shared sticker system. Earlier sticker timestamps are retained. The optional award protects unreadable, malformed, oversized or newer-shaped books and leaves play available when saving fails. There is no new sticker family or progress requirement.

## Preserve and perform

This phase adds no construction type, save version, storage key, migration, image download, package or runtime network dependency. Version 1–5 gardens, four exact backups, recovery, pictured album copies, placed yarn, the original 2D Builder and other games remain independent. Team positions, personality timing, reserved routes, ball motion, pass counts, focus selection and replay state stay in memory. Returning to Build restores the exact editable construction; playing never becomes a recovery edit.

`companions.js` wraps the unchanged original simulation. Each kitty retains the proven ramp heights, directed slide route and bounded bounce. Full route reservations include both endpoints of moving edges and the complete slide exit, preventing shared tiles or head-on movement. A waiting friend can inspect another reachable patch. Shared-yarn approaches are checked before travel and run in a safe order. All play uses bounded 120Hz steps. Hidden/pause states stop both walkers and the ball; requests never interrupt an active ride. Rendering retains the two-million-pixel canvas and 20 MiB fragment-cache budgets, with two locally drawn kitties and a small drawn yarn ball. Pair framing uses half-step zoom changes with hysteresis so the scale-dependent scenery cache can be reused, while camera panning continues to ease smoothly. Reduced motion suppresses decorative lift, wiggles and spinning while preserving meaningful movement.

The friends controls use native buttons, visible focus, drawn portraits and targets of at least 44 pixels. Phone portrait uses two compact rows; short landscape uses a side panel. The narrowest phone view wraps existing camera controls. Sound continues using the shared setting and gesture unlock. Audible playback and physical-device behavior require device playtesting.

## Phone editor clarity

The phone portrait editor keeps its camera controls, preview confirmation and guidance outside the canvas. Solo play, the original yarn hunt and Play together remain visible; placed yarn adds the existing Surprise hunt choice in the same row. The placed-piece picker and Put away/Undo/Redo share a compact row, and Save/New/My gardens/Original Builder remain directly reachable. The narrowest phones use a swipeable piece row; wider phones retain both rows. Every control retains its original ID and action. Playing restores the familiar return/pause bar and the full garden view.

The layout correction addresses a verified clipping issue in the published source. New tests check actual hit targets, not only bounding boxes, before interacting with controls, and verify that preview guidance fits inside the garden. The same native Solo and Hunt actions remain usable in both engines. There is no changed construction or saved-data format.

## Files in this phase

| File | Change |
| --- | --- |
| `deploy/kitty-builder-isometric/companions.js` | Two deterministic walkers, route reservations and the shared rolling-yarn session. |
| `deploy/kitty-builder-isometric/art.js` | A silver-blue companion, ball/contact shadow, name labels and fading around both kitties. Original solo pixels retain parity. |
| `deploy/kitty-builder-isometric/game.js` | Optional mode, sound/sticker reuse, both/individual framing, compact editor and unchanged construction writers. |
| `deploy/kitty-builder-isometric/index.html`, `style.css` | Native play/camera choices and phone/landscape layout. |
| `tools/test_builder_companions_model.cjs`, `test_builder_companions.py`, `run_tests.py` | New mechanics/real-input tests and maintained runner registration. |

The original `model.js`, both garden-library files, original 2D Builder, existing test assertions, shared runtime assets, Racing worker and homepage registry are unchanged. README, saved-data contracts, roadmap and changelog document the phase. The earlier Classic companions production record is included as release bookkeeping in its own commit.

## Local review

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/. Try Play together in the small playground, wait for both kitties to slide and bounce, follow each friend, rotate the view, roll yarn, pause during a pass, replay, return to exploring and then Build. Reload and verify your construction, pictured gardens, backups and placed yarn remain. The original solo and yarn-hunt buttons remain separate.

```sh
node tools/test_builder_companions_model.cjs
python tools/run_tests.py builder_companions
python tools/run_tests.py builder builder_release builder_gardens arcade_progress kid_safe homepage
KITTY_ISO_ENGINE=chromium python tools/run_tests.py builder_iso
KITTY_ISO_ENGINE=webkit python tools/run_tests.py builder_iso
```

The companion browser suite uses real buttons, mouse/touch/keyboard input and read-only snapshots. A controlled animation clock advances the actual simulation; acceptance never assigns game state. Storage faults and simulated platform visibility events run in disposable browser contexts. Native flows cover actual rides, approaches, six received passes, replay, focus, rotation, pause, muted/unmuted preference changes, original-save preservation, versions 1–4, denied/full/future/malformed data, idempotent real bounce awards and nine phone/tablet/desktop sizes in Chromium/WebKit. This does not establish physical iPhone/iPad Safari compatibility, audible playback, actual 120Hz hardware performance or child playtesting.

## Results and pictures

All **27 model/rally suites** passed, including **21 companion-model checks**. The final frozen runtime passed **552/552 new browser checks** in Chromium/WebKit. Existing Builder/navigation/album/progress/touch/homepage suites passed **1,559/1,559 checks**, and all six phases of the full isometric suite passed **1962/1962** across both engines. Original solo canvas artwork matches the published source in **40/40 pixel comparisons** across four views and five simulation states in both engines. No existing assertion was weakened. [Machine-readable results](kitty-builder-companions-validation.json).

Core native journeys use DPR 1 with a controlled animation clock; nine-size responsive captures use DPR 2. Camera allocation instrumentation delegates real canvas creation and confirms cache reuse during the actual two-kitty toy journeys. Tests use disposable profiles; no user's saved browser data is accessed. The first short-landscape and 320px checks exposed layout overflow, which was corrected. Screenshot review also found a clipping problem in the published phone editor: bounding boxes could look valid while the old camera/solo Play controls were covered. The compact editor correction now passes five-point real hit testing, visible preview guidance, and native Solo/Hunt/Back round trips. The original test assertions remain unchanged. One initial WebKit run reported a ResizeObserver delivery warning; deferring and coalescing responsive resize work into the next animation frame fixed the cause. The failing base phase passed 248/248 with the same assertions, followed by final full-engine verification.

Tested runtime: `a62c32d`; deploy tree `b6423e3efeeeb1a3ca7f77794bd0b87f4d224832`. Main, production, the original model/2D Builder, shared asset files and parallel development branches remain unchanged. The mode reuses the shared sound preference and existing sticker catalog. Physical iPhone/iPad gestures, audible sound, actual 120Hz hardware and child playtesting remain necessary.

![Pip and Mochi really roll yarn to each other](kitty-builder-companions-screenshots/phone-yarn.webp)
![The two-kitty garden on desktop](kitty-builder-companions-screenshots/desktop-exploring.webp)

More actual views: [phone editor](kitty-builder-companions-screenshots/phone-editor.webp), [320px placement](kitty-builder-companions-screenshots/small-editor.webp), [desktop yarn](kitty-builder-companions-screenshots/desktop-yarn.webp), [phone exploring](kitty-builder-companions-screenshots/phone-exploring.webp), [320px phone](kitty-builder-companions-screenshots/small-phone.webp), [short landscape](kitty-builder-companions-screenshots/landscape.webp), [tablet](kitty-builder-companions-screenshots/tablet.webp), [tablet landscape](kitty-builder-companions-screenshots/tablet-landscape.webp), and [larger phone](kitty-builder-companions-screenshots/large-phone.webp). Captures show native gameplay; only screenshot compression/resizing is applied. A [short real-time build, share and save demo](kitty-builder-companions-screenshots/build-play-share.mp4) shows native controls and six actual yarn passes. It is muted and uses no virtual clock.

This completes the small two-kitty/shared-yarn phase for review. Future cooperative construction toys or gentle guided building goals should follow owner/child playtesting. The feature has not been merged or deployed.
