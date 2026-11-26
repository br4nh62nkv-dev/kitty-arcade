# Controls and progress: first review batch

The collection review found small controls, lost rally records, unequal random-maze comparisons, unused phone Builder controls, and slow Racing replays. This branch addresses those issues before the larger graphics projects in [the approved roadmap](arcade-refresh-roadmap.md).

## What changes

- Paw Pong writes a new rally record immediately after a hit, before another hit or a point can reset it. Existing difficulty-specific records and score keys stay intact.
- Color Kitty has 44px colors, recent colors, tabs and utility controls. The color tray scrolls horizontally; the custom-color wheel stays visible at its end. Drawing data, templates and artwork are unchanged.
- Where’s Kitty scene/utility controls and Maze utility/kitty controls retain at least 44px touch targets on short screens.
- Maze shows best route efficiency as well as the original fewest-step record. Two equally optimal random routes now both earn 100%, even when one takes more steps. Original step records still update under their original keys.
- Builder hides editing tools while playing on every layout, returning them when building resumes. Selecting a piece also refocuses after the preview toolbar changes the available garden space. Large-screen rendering uses a bounded bitmap and paints at up to 30fps while keeping the fixed-step simulation unchanged. Committed edits receive an automatic recovery copy; previews and gameplay do not modify construction. Save garden still commits the finished layout and retains exact earlier-version backups.
- Racing keeps the first introduction, then uses a short countdown for replays and returning players. Version 7 includes the shared UI/sticker assets needed offline. Offline updates keep an open race running; the next deliberate reload/navigation reads the new cache. This also removes the circular activation/navigation wait in the previous worker.

## Recovery behavior

The recovery record is separate from the primary garden and includes the exact primary bytes it belongs to. A stale recovery cannot replace a newer primary. Newer recovery formats and future primary schemas remain protected. Page hide flushes the latest committed edit; explicit Save retains the normal version-specific backup, commits the primary, and removes only its matching recovery. Failed recovery writes leave primary/backup data untouched, and explicit Save can still be tried. New garden → My saved garden opens the last explicit save without rewriting it; Undo can bring the recovered edits back. Unknown/newer recovery records are retained even by explicit Save, including a newer nested garden schema. See [saved-data contracts](saved-data.md).

## Screenshots

![Builder phone Play without disabled editing tools](arcade-controls-screenshots/chromium-builder-390.webp)

![Color Kitty with larger colors and a visible custom-color wheel](arcade-controls-screenshots/chromium-color-kitty-phone.webp)

![Where’s Kitty with larger controls](arcade-controls-screenshots/chromium-wheres-kitty-phone.webp)

![Maze route records](arcade-controls-screenshots/chromium-kitty-maze-phone.webp)

<img src="arcade-controls-screenshots/saved-garden-choice.webp" width="270" alt="Open the saved garden or choose a starter; Undo remains available">

## Local review

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open the affected game routes at that origin. Local saves belong to that local origin and do not alter production progress. No hosting publication is included.

## Validation commands

```sh
node tools/test_pong_rally.cjs
node tools/test_builder_iso_model.cjs
python tools/run_tests.py arcade_progress phase1 phase2 classic builder_iso
python tools/test_racing_offline.py
```

The isometric suite accepts `KITTY_ISO_ENGINE=chromium` or `KITTY_ISO_ENGINE=webkit` for complete per-engine runs, and `KITTY_ISO_PHASES=expansion` (or a comma-separated list of phases) for targeted diagnosis. Its default still runs every phase in both engines without removing any assertions.

The focused suite exercises real controls in Chromium/WebKit at five phone/tablet/desktop sizes, exact recovery/reload, page-hide flushing, stale/future records, quota/denied storage, Maze detours versus optimal routes, and replay/pause. The offline suite installs a previous-client fixture, updates the real worker without interrupting an open race, verifies exact progress and unrelated-cache preservation, then deliberately reopens and drives with the browser genuinely offline. Results:

| Check | Result |
| --- | --- |
| Pong rally simulation | 6/6 scenarios |
| Builder model | 79/79 |
| Complete Builder, Chromium | 981/981 |
| Complete Builder, WebKit | 981/981 |
| Final focused controls/recovery checks | 184/184 Chromium/WebKit checks |
| Real Racing offline update/replay | 10/10 |
| Existing Phase 1 / Phase 2 | 303/303 and 239/239 |
| Classic desktop/phone smoke | Passed, including play/pause/resume and round restart |

The complete Builder suites validate the camera/rendering changes. The final localized saved-garden/recovery addition is covered by the focused checks, including undo, exact v1/v4 backups, future nested schemas, quota, denied storage and unrelated data. [Machine-readable validation](arcade-controls-validation.json) records the tested source relationship. No assertions were removed; the old Classic smoke check now respects genuine game-over overlays before independently checking pause.

No new runtime packages, artwork replacements, route changes, merge or deployment. The two existing ChatGPT art branches and older Builder PR branches are untouched. Real iPhone/iPad gestures, audio and installed-app updates remain device checks beyond browser emulation.
