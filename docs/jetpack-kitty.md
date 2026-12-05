# Jetpack Kitty

A Flappy-style flying game for ages 6 to 8, approved by Ben on 2026-12-05. The orange tabby (character option A) flies with a jet pack through gaps between cat trees and cardboard box stacks over a little pixel town.

## Play
- Portrait phone first. The 270 x 480 pixel playfield scales crisply (nearest neighbour) to the largest 9:16 board that fits, letterboxed on tablets, desktop, landscape phones and the Skylight. The board sits inside the safe area, so hearts and the goal counter stay clear of the notch and home bar.
- Tap, click, Space, W or Up arrow boosts. A "Get ready, tap to fly" hover means kitty never starts falling on its own.
- **Fly to bed** (goal): fly through 15 gaps, then kitty lands in a cozy cat bed on a cat tree. Win card plus the `Cozy Landing` sticker.
- **Endless sky**: keeps going and slowly speeds up (capped) while gaps shrink a little (never below 142). Best score is saved on the device. Passing 20 gaps earns `Sky High`.
- 3 hearts by default. A bump costs one heart, kitty wobbles and gets 1.6 seconds of invincibility. **Grown-up mode** is faster with classic one-bump flights.
- Fish treats are worth 2 bonus points. Gaps are worth 1.
- Kid tuning: gaps start at 172 px (kitty art is 64 px), slow 58 px/s start speed, gentle gravity, one tap rises about 35 px.
- Pause button (also P or Escape, and automatically when the page is hidden). Restart and mode choice from the pause and end cards. No pop-up dialogs.
- Chiptune sounds (boost, treat, bump, win, game over) are synthesized locally and stay silent when the arcade sound is off.

## Files
- `deploy/jetpack-kitty/model.js`: rules only (fixed 1/120 s steps, seeded for tests).
- `deploy/jetpack-kitty/game.js`: drawing, input, sound, cards, saved data, test hook `window.JetpackKitty`.
- `deploy/jetpack-kitty/art/`: generated sprite atlas. Rebuild with `python tools/jetpack_kitty_art/build_art.py` (sources in `tools/jetpack_kitty_art/src/`, from the approved v2 sample art). Also writes `deploy/assets/covers/jetpack.webp`.

## Tests
```
node tools/test_jetpack_kitty_model.cjs
python tools/run_tests.py jetpack_kitty
```
