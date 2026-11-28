# Yarn pictures, Blocks puzzles and Kitchen Voyage

Three independent feature branches start from published main `db65ed2697458bb415ba30ac48192a12716a653c`, combined in `codex/arcade-classic-variety-batch` for review. The approved [Bakery, Car Wash and Pong batch is now live](finishing-play-production-release-2026-11-28.md). PR #33 is approved for publication following user review. Release preparation changes only the marker and status documentation; a production record will identify the merged source and live verification.

## What to try

- **Yarn Breaker:** open Pictures in Classic Arcade. Pick any of six new Little Wonders or an original picture you have reached. Choose Gentle or Classic pace, bounce the yarn, catch the original gifts and clear your chosen picture. Completed cards remain marked after reload. Each picture offers a small optional idea, such as reaching both wings or catching a gift; these are invitations rather than additional scored requirements. The original ten-stage Normal/Easy adventures remain available. Wool balls, fabric bricks, impact cracks and a restrained directional trail improve readability; reduced motion removes the trail/particles.
- **Kitty Blocks:** open Puzzles for ten untimed plans, from a first straight row through turning, corners, two-piece plans and Hold. Nothing falls until you move or drop it. The bright dashed ghost shows the real landing position. Undo (or Z) restores the last placed/held piece; a failed plan also offers Undo last piece. Completed plans offer Next puzzle. Next/Hold panels, a clear Last piece label, bevelled cat blocks and row-clear feedback retain the original layout. Normal and Easy remain the original endless challenges.
- **Kitty Invaders:** choose Voyage for six distinct formations in a tiled moonlit kitchen. Drag to move and fire, use the buttons, or arrows/Space. Each cleared formation gives a genuine breather: choose Wide yarn, Quick paws or a Bubble shield. Wide/Quick remain equipped; their buttons then show Ready and disable, while Bubble can always refill or keep your shield. The next formation starts only after a choice. Four initial lives and a visible bubble make the separate voyage welcoming. Finish all six or retry. Original Normal/Easy/Hard waves, shields and scores retain their rules.

Open locally with `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy`. Visit `/classic-yarn/`, `/classic-blocks/` and `/classic-invaders/`, or use the Classic Arcade homepage. Local storage belongs to that local origin and is separate from the live website.

## Pictures

![Yarn's pictured replay shelf](classic-variety-screenshots/yarn-phone-book.webp)
![New illustrated Yarn picture](classic-variety-screenshots/yarn-phone-picture.webp)
![Untimed Blocks with a real landing outline](classic-variety-screenshots/blocks-phone-puzzle.webp)
![Voyage helper choices](classic-variety-screenshots/invaders-phone-choice.webp)

Additional views: [Yarn on desktop](classic-variety-screenshots/yarn-desktop.webp), [Blocks puzzle shelf](classic-variety-screenshots/blocks-desktop-book.webp), [short landscape controls](classic-variety-screenshots/blocks-landscape.webp), [moonlit kitchen on desktop](classic-variety-screenshots/invaders-desktop.webp), and [tablet puzzle](classic-variety-screenshots/blocks-tablet.webp), [equipped helpers on a small phone](classic-variety-screenshots/invaders-small-choices.webp), and [helper choices in short landscape](classic-variety-screenshots/invaders-landscape-choices.webp).

## Preservation and implementation

The homepage retains every ID, category, route and cover; only the three card descriptions change. Existing shared Home links, mute setting and first/best sticker families are reused. Every preexisting image asset stays byte-exact. Classic's engine and base stylesheet, Pong, Claw, Racing's scoped worker and unrelated games are unchanged. The new materials are drawn locally and cache one 720×960 background per loaded game. The three game canvases cap their backing bitmaps at two million pixels. There is no build, font, dependency or external runtime request added.

Original highest-level and score strings never migrate. Each added mode has an independent high score and completion book; loading writes nothing. Completion writers merge known achievements across tabs and protect malformed, unknown, oversized and newer records. Full/unavailable storage leaves old bytes intact and play continues for the visit. Active puzzles, Undo history, selected pictures, current voyage and helper choices stay in memory. See [saved-data contracts](saved-data.md).

Voyage uses fixed 120Hz simulation with at most twelve catch-up steps. The original Invaders difficulties and Yarn physics stay exact to the published rules. Puzzles have no gravity. Pausing, hiding or losing window focus stops active simulations through the existing Classic lifecycle; modals pause active games and keep keyboard input inside the native dialog. Escape closes a shelf while leaving its paused game safe. New shelf/Undo/helper buttons support keyboard activation and 44px targets.

Development branches are `codex/yarn-breaker-picture-book`, `codex/kitty-blocks-puzzles` and `codex/kitty-invaders-voyage`. `chatgpt/color-kitty`, `chatgpt/wheres-kitty` and the older Builder PRs remain untouched.

## Verification

```sh
node tools/test_classic_variety_model.cjs
python tools/run_tests.py classic_variety yarn_breaker classic phase1 phase2 arcade_progress kid_safe homepage
```

The model suite includes all ten physical puzzle solutions with Undo, strict storage protection/tab merging, bounded voyage formations and projectiles, real projectile collisions through all six waves, shields/loss, exact 60/120Hz voyage comparisons, and immutable released fixtures for seven original difficulty variants. Original state, score events and writes match through 2,400 frames per variant (16,800 frames total).

The browser suite uses native keyboard, mouse and touchscreen input. A controlled clock advances actual animation frames; it never assigns game state. It exercises genuine picture clears, all ten row solutions and all six voyage formations, actual helper choices, pause/rotation, save/reload, old-record preservation and failed/newer storage. Chromium additionally uses held native touch streams. WebKit uses native taps plus mouse/keyboard; its emulation is not a physical iOS gesture check. Layout/screenshot review covers 320×568, 375×667, 390×844, 667×375, 844×390, 768×1024, 1024×768 and 1440×900 in both engines.

All **25 model/rally suites and eight browser suites passed** across the final verification runs: **670/670 new Classic-variety browser checks**, plus **1,333 named existing checks and ten Classic smoke flows**. Tested deploy tree: `068ae1ce2f6d87c8c45a0f7d7a2271c4c308f7dd`. [Machine-readable results](classic-variety-test-results.json). The last WebKit desktop layout was rerun alone after a Pictures click timed out while another WebKit review was running; its unchanged assertions passed. Full-round scripts use DPR 1 to keep software-rendered automation efficient; the dedicated layout/art matrix and review captures use DPR 2. Real iPhone/iPad Safari, audible sound, 120Hz hardware and child playtesting remain untested. For a focused rerun, set `KITTY_VARIETY_ENGINES=webkit` and/or `KITTY_VARIETY_SCENARIOS=core-phone` (also core-desktop, future, quota, layout); the default runs all scenarios in both engines. Screenshots and a PR provide review evidence; they are not a hosted preview.
