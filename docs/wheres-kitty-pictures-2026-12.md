# Where's Kitty: realistic coloring-page pictures (Dec 2026)

Branch `feature/wheres-kitty-realistic` (from main `bd4f5ae`). Preview only until Ben approves.

- **Pictures:** Forest Friends, Market Street and Seaside Fun were redrawn as 16:9 hand-drawn coloring pages (1920x1080), calmer than the old portrait pages, with 8 small kitties each (about 3-4% of the picture width), many tucked behind or among things. No other animals, no text.
- **Exact fills:** each kitty has its own pixel mask. A found kitty copies only its own pixels from the finished picture, so it matches the final colors exactly and nothing around it is colored. Finding all 8 fades in the whole colored picture.
- **Layout:** the picture fills the screen in landscape (Skylight 1920x1080 edge to edge). Slim button rails float at the left (Home, Pictures, Sound) and right (count, Hint, Restart, zoom). If a kitty would start under a panel, the picture shrinks to the space between the rails. Portrait: two button rows on top, picture in the middle, kitty thumbnails below. Pinch, drag, wheel and +/- zoom (1-4x).
- **Taps:** 44 CSS px forgiveness (capped at 160 picture px). The nearest kitty always wins, so a tap is never given to a different kitty farther away.
- **Hint:** the existing Hint button zooms to a random hidden kitty and draws a dashed circle for 4.5 s. No idle or glow hint.
- **Restart:** an in-game "Start this picture again?" card replaces the browser confirm.
- **Little looks:** rebuilt as close crops of the new pictures with 3 kitties each: Treehouse Camp, Fruit Stall, Little Boats (in the Pictures card).
- **Saved data:** new key `kittyarcade-wheres-kitty-v2`. The old `kittyarcade-wheres-kitty-progress` and `kittyarcade-wheres-kitty-little-v1` records are left exactly as they are. Stickers `wheres-scene` (any picture) and `wheres-all` (all three big pictures) are unchanged.
- **Art pipeline:** see `tools/wheres_kitty_art/README.md`.

Tests: `node tools/test_wheres_kitty_model.cjs`, `python tools/run_tests.py wheres_kitty kid_safe picture_review arcade_progress`.
