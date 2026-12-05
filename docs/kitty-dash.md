# Kitty Dash

A cat-themed runner in the spirit of the offline dinosaur game, built Dec 5 2026 from the pixel art Ben approved (orange tabby, option A).

- Page: `deploy/kitty-dash/` (`index.html`, `style.css`, `game.js`, `art/sheet.png` + `art/sheet.js`).
- Art: `tools/kitty_dash_art/build_assets.py` rebuilds the sprite sheet and the homepage cover (`deploy/assets/covers/dash.webp`) from `tools/kitty_dash_art/src/`. `build_run.py` generates the 8-frame gallop (`gallop1..8`), `land` (squash) and `takeoff` (stretch) from the approved `run1` pose, so face, size and colors never change between frames. The grounded frames keep the paw outline on row 62 of the 64x64 grid; the two flight frames lift off it. Jump, duck, bump and takeoff are re-anchored to the same ground row at build time.
- Scene: one continuous yard. The grass and path are ONE tile (`ground`, about 428 px, scrolls 1.0x, never mirrored, seam hidden by a minimum-difference cut) with grass blades drawn over the fence base. The backyard (fence tile of 4 pickets, trees, house) scrolls at 0.55x. Trees and houses are placed from a deterministic slot hash (`slotItem` in game.js), and trees flip individually, so the yard never looks mirrored. The sun is a fixed sky object.
- Run animation: `gallopRate(speed)` = 1.4 + speed/120 cycles per second (about 2.6 at the start, 3.7 at top speed) so the legs follow the ground speed. Landing plays a short squash, jump start a short stretch.
- Canvas: 480 logical pixels wide, 222 to 380 tall depending on the screen, drawn with crisp pixels. Phone held sideways is the main layout; held upright shows a "Turn your phone sideways" card and still plays letterboxed.
- Modes: Goal run (70 seconds to the food bowl, progress bar, Dinner Time sticker) and Endless (speeds up slowly, day, sunset, then night, best score saved). 3 hearts with a wobble and 1.6 s of invincibility after a bump; Grown-up mode is one bump.
- Controls: tap, Space, Up, or W to jump (hold for higher); swipe down, Down, S, or the Duck button to duck (fast-fall in the air). P or Escape pauses.
- Tuning for ages 6 to 8: start speed 144 px/s (obstacles appear about 2.7 s before they reach kitty), 1 s tap jump, small hitboxes. An autopilot check finished the Goal run with no bumps when jumping anywhere from 0.15 to 0.45 s before an obstacle.
- Saved data: `kittyarcade-kitty-dash-v1` (`best.goal`, `best.goalGrown`, `best.endless`, `best.endlessGrown`, `wins`, `grownUp`). Stickers: `dash-goal`, `dash-night`, `dash-fish` in the shared sticker book.
- Sounds: small square-wave chiptunes made with Web Audio; they stay silent when the arcade sound is off.
- Test hook: `window.KittyDash` (`state`, `spawn`, `clear`, `treat`, `nearGoal`, `addScore`, `list`, `hitbox`, `timeScale`).
- Tests: `python3 tools/run_tests.py kitty_dash` (844x390 and 390x844, Chromium and WebKit).
