# Kitty Builder — Free Build prototype

Feature branch: codex/kitty-builder, based on main at 5e72e4c. This delivers the independent Builder prototype from the supplied handoff. It is not merged or hosted. Existing main, the live website, other developers' branches, previous artwork, and saved progress are preserved.

## Try it locally

From the repository root:

    python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy

Open http://127.0.0.1:8770/kitty-builder/ . The homepage also lists Builder under Create & Play.

The garden starts with a small, editable example. Press Play! to watch Pip, the adventurous orange kitty, and Mochi, the curious cream kitty, explore. They climb the ramp, cross the supported bridge, sit on the slide, bounce, nudge the ball, and do a small happy dance after their journey. There is no timer, score requirement, loss condition, or locked content.

## Build and play

- Pick a tray piece, then tap in the garden, or drag directly from its tray button. The six types are blocks, ramps, bridges, slides, trampolines, and toy balls. The Bounce button is the trampoline.
- Drag a placed piece to move it. A selected outline and separate Flip, Copy, and Delete buttons avoid tiny handles. Flip applies to ramps/slides; square blocks and symmetrical pieces do not need rotation.
- Objects snap to a 16-unit grid and nearby flat supports. Green/red placement previews show whether a move can be committed. Invalid or cancelled drags retain the last committed layout.
- A bridge needs support under both ends. Building pieces must sit on ground or suitable supports. Move dependent pieces before deleting their support; the game explains why the deletion is blocked. The left kitty gate stays clear.
- Undo/Redo handles placement, moves, flips, copies, deletion, and New. History is bounded to 40 edits. New offers an empty garden or the example, with a Keep mine option.
- Play locks construction and starts both kitties at the gate. Back to Build restores the exact design, including the original toy positions. Simulated ball movement never becomes a permanent edit.
- Save writes one active playground in this browser. Committed edits also autosave. Saved layouts can be reopened and edited after reload; no account or cloud sync is involved.
- Pause/Resume and P/Escape stop the simulation. Focus loss and hidden pages auto-pause, and returning requires resuming. Home returns to the Create collection. Sound uses the arcade's existing preference.

Keyboard: select a piece from the native piece selector, focus the garden, and use arrows to nudge it. F flips a ramp/slide, D copies, Delete removes, and Ctrl/Command Z or Shift Z undo/redo. A palette choice can also be positioned with arrows and added with Enter/Space. Escape cancels placement. Native dialogs retain keyboard focus.

## Physics and scope

Plain HTML/CSS/JavaScript and Canvas, with no new runtime libraries, framework, engine, build step, or network services. Separating editor/controller, pure model, and rendering keeps the construction rules and physics independently testable, as allowed by the handoff.

The world has one fixed camera and a hard cap of 40 objects. Editing uses stable construction geometry; Play copies it into a separate simulation. Structures stay fixed. Kitty movement uses explicit walkable surfaces and bounded hops: cats turn when a wall or steep ascent is not traversable, rather than teleporting onto it. Slides have a distinct sitting state and downhill motion. Trampolines apply a capped impulse. Balls use circle/convex-polygon collision against the drawn block/ramp/deck geometry and bounded ball-to-ball impulses.

Simulation runs at a fixed 120 Hz with capped 0.1-second catch-up, independently of rendering. Pause freezes time, cats, and balls. Two deterministic behavior styles provide different pacing without network AI. Renderer DPR is capped at 2; the garden illustration is cached, event queues and histories are bounded, and idle Build/paused states stop repainting after brief placement effects. Reduced motion removes decorative wiggles, tail motion, sparkles and spring effects while retaining essential physical movement.

The custom garden, construction pieces, kittens, helmets, stepping paws, slide pose, tail motion, and reactions are locally drawn. A generated title-bearing cover is compressed to 800×600 WebP. Shared Home/pause, sound, sticker art/book, and celebration-pose helpers are reused. The two prototype stickers reward saving a playground and an actual kitty bounce.

Prototype tradeoffs:

- One active local save, not named save slots. Concurrent Builder tabs use last-write-wins; no collaboration or merge UI.
- Fixed world view, not pan/zoom. Pieces have forgiving selection areas and a native selector. Physical-phone placement comfort remains an important playtest item.
- Snap/support rules deliberately reject overlapping structures and unsupported bridges. This is a toy construction sandbox, not a general rigid-body editor.
- Both cats can complete the supplied example. Arbitrary player constructions can be blocked or unreachable; cats respond with bounded hops and turns. There is no promise that every arrangement is traversable.
- Five guided challenges, hints, extra scenes, additional parts, export/import, and expanded save management remain Phase D after owner feedback.

## Saving and safety

Only the new kittyarcade-kitty-builder-playground-v1 key stores playgrounds. Versioned construction JSON contains safe IDs, type, position and orientation. It never stores HTML or executable strings. Bad/oversized records, unsupported pieces, duplicate IDs, out-of-bounds coordinates and excessive object counts are handled. Newer save versions are not automatically overwritten; explicit Save asks first. Saving failures leave the current session playable.

The existing Racing, favorites, Tower bests and sticker storage formats are unchanged. Existing earned sticker entries are retained when the new Builder awards are added. See [saved-data.md](saved-data.md).

## Validation

Commands:

    node tools/test_builder_model.cjs
    python3 tools/run_tests.py builder homepage tower phase1 phase2 new_games yarn_breaker classic
    python3 -m compileall -q tools
    node --check deploy/kitty-builder/model.js
    node --check deploy/kitty-builder/art.js
    node --check deploy/kitty-builder/game.js
    git diff --check

| Suite | Result |
| --- | --- |
| Builder browser | 529 checks in Chromium and WebKit |
| Builder model | 19 checks |
| Homepage | 382 checks |
| Tower browser | 328 checks |
| Phase 1 | 303 checks |
| Phase 2, including Builder load coverage | 239 checks |
| Claw / Parade | 104 checks |
| Yarn | 112 checks |
| Classic smoke | Phone and desktop play/pause passed |

All listed suites passed, with no remaining automated failures.

The Builder browser suite covers 375×667, 390×844, 430×932, 844×390, 768×1024 and 1440×1000 in Chromium and WebKit: six pieces, actual placement/dragging, keyboard tools, snapping, support rejection, copied/deleted objects, undo/redo, reset confirmation, Build/Play restoration, both kitty personalities and interactions, pause and rotation, hidden/blurred pages, real and manual clocks, saved-data preservation, corrupt/denied/quota/future saves, shared mute/stickers, Home, reduced motion, 44px controls, console errors, missing files and test hooks absent on ordinary visits.

Touch checks include native emulated taps in both engines, Chromium one-finger dragging and multi-touch cancellation via CDP, plus WebKit pointer-cancellation logic. These are automation checks, not physical-device results.

This workspace uses Playwright 1.62.0, downloaded browsers and the existing local WebKit libraries:

    PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 python3 tools/run_tests.py builder

Only the system-cache host preflight is overridden; actual browser assertions run. Local HTTP tests do not use the certificate override needed for the earlier production smoke checks. No physical iPhone/iPad Safari, physical 120 Hz device, battery profiling, or child usability test was performed.

## Screenshots and demonstration

Actual local-browser captures use disposable test profiles. The recording shows real-time animation and ordinary UI actions: flip/undo, Play, pause/resume, Back to Build, copying a ball, undo, and Save. No private playground was uploaded.

| View | Screenshot |
| --- | --- |
| Phone Build | [phone-build.webp](kitty-builder-screenshots/phone-build.webp) |
| Phone Play | [phone-play.webp](kitty-builder-screenshots/phone-play.webp) |
| Phone Pause | [phone-pause.webp](kitty-builder-screenshots/phone-pause.webp) |
| Desktop Build | [desktop-build.webp](kitty-builder-screenshots/desktop-build.webp) |
| Desktop Play | [desktop-play.webp](kitty-builder-screenshots/desktop-play.webp) |
| Landscape tools | [landscape-build.webp](kitty-builder-screenshots/landscape-build.webp) |
| Selected ramp | [selected-piece.webp](kitty-builder-screenshots/selected-piece.webp) |
| Confirmed New / example choice | [new-confirmation.webp](kitty-builder-screenshots/new-confirmation.webp) |

[Short editing/play demonstration](kitty-builder-screenshots/build-play-demo.mp4)

![Phone Build](kitty-builder-screenshots/phone-build.webp)

![Desktop Play](kitty-builder-screenshots/desktop-play.webp)

## Files and shared changes

New runtime files: deploy/kitty-builder/index.html, style.css, model.js, art.js, game.js; deploy/assets/covers/builder.webp.

Shared runtime changes: one Builder registry entry in deploy/games.js, one Home mapping in deploy/assets/kitty-ui.js, and two catalog entries/drawings plus the Builder name in deploy/assets/stickers.js. The homepage HTML/CSS/JS and all earlier game folders/assets are unchanged.

Tests: tools/test_builder.py, tools/test_builder_model.cjs, runner registration/default, intentional catalog-count updates to the existing Phase 1/Phase 2/Claw-Parade tests, Builder load coverage in Phase 2, and the required Builder ID in the homepage suite. Supporting changes are this guide, screenshots/demonstration, README, changelog and saved-data inventory.

## Review priorities

1. Try selecting, moving, flipping and deleting pieces on a real iPhone and iPad. Check finger comfort, portrait/landscape, app switching, native dialogs and sound unlock.
2. Let children try Play, Back to Build, the palette, Undo and New without coaching. Observe whether support hints need more pictures.
3. Try a few original playgrounds and tune movement or permitted placements from feedback before expanding the object list.
4. Only after the prototype is enjoyable and reliable, consider named saves and the five starter challenges from the original brief.

No merge, preview publication, production deployment or Builder expansion is included in this prototype task.
