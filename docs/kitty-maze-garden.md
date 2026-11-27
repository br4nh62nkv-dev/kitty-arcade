# Kitty Maze garden refresh

Development branch: `codex/kitty-maze-garden`, based on released main `313cd98`. Included in the Claw/Rescue/Maze review batch; review is required before publication.

Open `/kitty-maze/` on a local server. Little adds an independent 5×5 first maze. Small 9×9, Medium 15×15 and Large 21×21 keep their original generation rules and records; Small remains the default. Children can tap or hold the large arrows, use arrow keys, or swipe one square. Held movement uses a bounded fixed-step clock with identical cadence at 60/120Hz. Releases, cancellation, blur and hiding clear movement.

The maze becomes a hedge garden with warm paths, dimensional green hedges, small leaves placed on actual walls, contact shadows and short animated kitty steps. The original kitty, fish, hints, grid geometry, simple navigation and arrival celebration remain. Decoration does not cover intersections. Reduced motion makes steps immediate. The canvas and cached background stay bounded, and unchanged canvas sizes are reused.

Pause works through the button or P/Escape, with a focused modal and deliberate resume. Hint and Start Over stay available in short landscape as well as portrait. The old best-step and newer efficiency records retain their keys for each original size. Little writes only its own `beginner` best-step/efficiency records on completion. No migration or unrelated writes occur; sound and stickers remain shared. See [saved-data contracts](saved-data.md).

## Checks

Run these commands from the combined `codex/arcade-garden-play-batch` branch, which registers the new suites.

```sh
node tools/test_maze_garden_model.cjs
python tools/run_tests.py maze_garden arcade_progress phase1 phase2
```

Model coverage checks connected reciprocal spanning-tree mazes across 240 seeded layouts and held-input parity. Browser checks solve all four sizes with actual keyboard routes, exercise pointer/keyboard holding and release, pause/focus, hints, target fit, exact old records, separate beginner saves and reloads, reduced motion, bounded bitmaps and asset/runtime errors at six sizes in Chromium/WebKit. Final results and screenshots appear in the [batch review](arcade-garden-play-batch.md).

Physical iPhone/iPad touch/audio and child playtesting remain unverified.
