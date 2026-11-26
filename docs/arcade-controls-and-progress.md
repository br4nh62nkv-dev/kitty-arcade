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

The recovery record is separate from the primary garden and includes the exact primary bytes it belongs to. A stale recovery cannot replace a newer primary. Newer recovery formats and future primary schemas remain protected. Page hide flushes the latest committed edit; explicit Save retains the normal version-specific backup, commits the primary, and removes only its matching recovery. Failed recovery writes leave primary/backup data untouched, and explicit Save can still be tried. See [saved-data contracts](saved-data.md).

## Screenshots

![Builder phone Play without disabled editing tools](arcade-controls-screenshots/chromium-builder-390.webp)

![Color Kitty with larger colors and a visible custom-color wheel](arcade-controls-screenshots/chromium-color-kitty-phone.webp)

![Where’s Kitty with larger controls](arcade-controls-screenshots/chromium-wheres-kitty-phone.webp)

![Maze route records](arcade-controls-screenshots/chromium-kitty-maze-phone.webp)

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

The focused suite exercises real controls in Chromium/WebKit at five phone/tablet/desktop sizes, exact recovery/reload, page-hide flushing, stale/future records, quota/denied storage, Maze detours versus optimal routes, and replay/pause. The offline suite installs a previous-client fixture, updates the real worker without interrupting an open race, verifies exact progress and unrelated-cache preservation, then deliberately reopens and drives with the browser genuinely offline. Results and any remaining limitations are recorded in the PR.

No new runtime packages, artwork replacements, route changes, merge or deployment. The two existing ChatGPT art branches and older Builder PR branches are untouched. Real iPhone/iPad gestures, audio and installed-app updates remain device checks beyond browser emulation.
