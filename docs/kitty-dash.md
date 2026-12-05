# Kitty Dash

A cat-themed runner in the spirit of the offline dinosaur game, built Dec 5 2026 from the pixel art Ben approved (orange tabby, option A).

- Page: `deploy/kitty-dash/` (`index.html`, `style.css`, `game.js`, `art/sheet.png` + `art/sheet.js`).
- Art: `tools/kitty_dash_art/build_assets.py` rebuilds the sprite sheet and the homepage cover (`deploy/assets/covers/dash.webp`) from `tools/kitty_dash_art/src/`. The backyard is mirrored so it scrolls seamlessly (the mirror turns the half house into a full cottage).
- Canvas: 480 logical pixels wide, 222 to 380 tall depending on the screen, drawn with crisp pixels. Phone held sideways is the main layout; held upright shows a "Turn your phone sideways" card and still plays letterboxed.
- Modes: Goal run (70 seconds to the food bowl, progress bar, Dinner Time sticker) and Endless (speeds up slowly, day, sunset, then night, best score saved). 3 hearts with a wobble and 1.6 s of invincibility after a bump; Grown-up mode is one bump.
- Controls: tap, Space, Up, or W to jump (hold for higher); swipe down, Down, S, or the Duck button to duck (fast-fall in the air). P or Escape pauses.
- Tuning for ages 6 to 8: start speed 144 px/s (obstacles appear about 2.7 s before they reach kitty), 1 s tap jump, small hitboxes. An autopilot check finished the Goal run with no bumps when jumping anywhere from 0.15 to 0.45 s before an obstacle.
- Saved data: `kittyarcade-kitty-dash-v1` (`best.goal`, `best.goalGrown`, `best.endless`, `best.endlessGrown`, `wins`, `grownUp`). Stickers: `dash-goal`, `dash-night`, `dash-fish` in the shared sticker book.
- Sounds: small square-wave chiptunes made with Web Audio; they stay silent when the arcade sound is off.
- Test hook: `window.KittyDash` (`state`, `spawn`, `clear`, `treat`, `nearGoal`, `addScore`, `list`, `hitbox`, `timeScale`).
- Tests: `python3 tools/run_tests.py kitty_dash` (844x390 and 390x844, Chromium and WebKit).
