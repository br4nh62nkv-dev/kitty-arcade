# Kitty Arcade

Kitty Arcade is a free, cat-themed browser game collection at https://playkittyarcade.com. The main games are designed primarily for ages 4–8, with a separate Classic Arcade area for older players. The games have no ads, accounts, paid upgrades or public chat. Progress stays in the browser. Hosting, analytics, feedback and optional-support data handling are documented in the [privacy and parent information review](docs/privacy-and-parents.md).

## Repository map

- `deploy/`: static website served by Cloudflare Pages. Each game has its own folder.
- `deploy/games.js`: homepage game catalog, IDs, covers, categories, and addresses.
- [Game discovery and mobile polish](docs/arcade-discovery-and-mobile-polish.md): pictured game suggestions, device-local recent picks, description search, Memory fitting, interruption handling and review evidence (unpublished).
- [Sharing previews and home-screen icons](docs/sharing-home-screen.md): static link-card metadata, reusable paw icons, asset generation, review images and iPhone testing notes.
- `deploy/parents/` and `deploy/privacy/`: parent guide and privacy review draft, with links from the homepage and About. [Review and publication checklist](docs/privacy-and-parents.md); [confirmed privacy details and analytics removal](docs/privacy-details.md).
- `deploy/about/`: family story, private feedback form and optional Ko-fi support; linked from the homepage footer. [Review and email setup](docs/about-feedback-support.md).
- `deploy/_worker.js` and `_routes.json`: dependency-free Pages feedback endpoint; only `/api/feedback` and `/api/feedback/config` invoke it. Games and ordinary pages remain static.
- `deploy/assets/`: shared artwork, sound, celebrations, stickers, and navigation/pause helpers.
- `deploy/classic/`: shared Classic game engine and styling (also used by Kitty Claw).
- `deploy/kitty-racing/`: Racing, including its scoped service worker and offline assets.
- `chatgpt-starter-pack/`: game brief and example for drafting games. Existing local artwork and shared JS/CSS are appropriate for repository implementations.
- `tools/`: browser checks and page/art helper scripts.
- [AGENTS.md](AGENTS.md): contribution and approval rules.
- [docs/saved-data.md](docs/saved-data.md): existing device storage contracts.
- [Kitty Fish Catch pond refresh](docs/kitty-fish-catch-refresh.md): relaxed net catching, a saved pond book, original challenges, artwork and checks.
- [Controls and Feed production release](docs/controls-feed-production-release-2026-11-26.md): approved live source and verification.
- [Feed the Kitty cozy-care refresh](docs/kitty-feed-care.md): hands-on meals, kitten care, preserved quick game, artwork, and checks.
- [Graphics and gameplay roadmap](docs/arcade-refresh-roadmap.md): approved collection-wide projects and current review branches.
- [Controls and progress review](docs/arcade-controls-and-progress.md): the first audit-fix batch and validation.
- [Kitty Rescue review guide](docs/kitty-rescue.md): twelve draw-a-path scenes, directional kittens, bridges, safe retries, progress, media, and checks.
- [Bakery production release](docs/bakery-production-release-2026-11-24.md): approved live release and verification.
- [Kitty Bakery review guide](docs/kitty-bakery.md): baking, individual decorations, recent creations, PNG export, screenshots, and checks.
- [Bakery cozy bakehouse refresh](docs/kitty-bakery-refresh.md): realistic artwork, hands-on pouring/cracking/shaping, preserved creations, and review media (approved for release).
- [Balloon Pop production release](docs/balloon-pop-production-release-2026-11-24.md): approved live release and verification.
- [Kitty Balloon Pop review guide](docs/kitty-balloon-pop.md): free play, pictured challenges, touch controls, safe records, screenshots, and checks.
- [Car Wash production release](docs/car-wash-production-release-2026-11-23.md): approved live release and production verification.
- [Car Wash sunlit studio refresh](docs/kitty-car-wash-refresh.md): realistic vehicles/tools, hands-on foam and spray paint, movable decals, PNG pictures, preserved saves, and review media.
- [Kitty Car Wash review guide](docs/kitty-car-wash.md): tactile wash masks, three vehicles, customization, saves, screenshots, and checks.
- [Kitty Tower review guide](docs/kitty-tower.md): controls, screenshots, acceptance checks, and validation.
- [Builder production release](docs/builder-production-release-2026-11-23.md): latest garden, original version, preservation, and release verification.
- [Builder garden album production release](docs/builder-gardens-production-release-2026-11-26.md): published source, exact-file verification and live preservation checks.
- [Classic companions production release](docs/classic-companions-production-release-2026-11-28.md): published Parade and Classic Maze Cat source and live verification.
- [Classic companion review](docs/arcade-companions-batch.md): short untangled parades, an optional Starlight yard and beginner Classic Maze Cat lessons (published).
- [Classic variety production release](docs/classic-variety-production-release-2026-11-28.md): published Yarn pictures, Blocks puzzles and Invaders Voyage source and live verification.
- [Classic variety review](docs/arcade-classic-variety-batch.md): replayable Yarn pictures, untimed Blocks puzzles and the six-wave Kitchen Voyage (published).
- [Finishing play production release](docs/finishing-play-production-release-2026-11-28.md): approved Bakery gift boxes, pictured Car Wash garage and Pong Practice source and live verification.
- [Finishing play review](docs/arcade-finishing-play-batch.md): Bakery icing/gift boxes, pictured Car Wash garage and cooperative Pong Practice (published).
- [Picture play production release](docs/picture-play-production-release-2026-11-28.md): approved Search, Memory and Balloon making source and live verification.
- [Picture play review](docs/arcade-picture-play-batch.md): focused Where’s Kitty looks, themed Memory decks and handmade balloons.
- [Creative play production release](docs/creative-play-production-release-2026-11-27.md): approved Tower, Dress-Up and Color Kitty source and live verification.
- [Creative play review](docs/arcade-creative-play-batch.md): Tower milestones, saved Dress-Up looks and beginner Color Kitty pages.
- [Claw, Rescue and Maze production release](docs/garden-play-production-release-2026-11-27.md): approved source and live verification.
- [Claw, Rescue and Maze batch review](docs/arcade-garden-play-batch.md): plush collecting, editable trails, beginner hedge gardens, screenshots and validation.
- [Racing production release](docs/racing-production-release-2026-11-27.md): approved live source and verification.
- [Kitty Racing scenic refresh](docs/kitty-racing-refresh.md): short first drives, new courses, illustrated worlds, garage preservation and offline checks.
- [Builder companions production release](docs/builder-companions-production-release-2026-11-29.md): approved source and live verification.
- [Kitty Builder missions](docs/kitty-builder-missions.md): five pictured building ideas, safe garden isolation, actual goal trials and checks.
- [Kitty Builder companions](docs/kitty-builder-companions.md): optional two-kitty exploration, shared rolling yarn, preserved gardens and review checks.
- [Kitty Builder garden album](docs/kitty-builder-garden-library.md): pictured starters, extra saved gardens, earlier copies, preserved recovery and checks.
- [Fish Catch production release](docs/fish-catch-production-release-2026-11-26.md): approved live source and verification.
- [Kitty Builder prototype guide](docs/kitty-builder.md): controls, saving, physics limits, and review evidence.

- [Kitty Builder isometric experiment](docs/kitty-builder-isometric.md): separate trial route, controls, demo, preservation, and scope.
- [Kitty Builder expansion](docs/kitty-builder-expansion.md): larger garden, long bridges, platforms, scenery, camera access, and saved-layout compatibility.
- [Kitty Builder multi-story phase](docs/kitty-builder-multistory.md): supported stacking, three-story exploration, floor visibility, and preserved earlier gardens.
- [Kitty Builder stairs and yarn hunt](docs/kitty-builder-stairs.md): ready-made stairs, tap-to-walk adventures, King Boo design review, and validation.
- [Kitty Builder playground pieces](docs/kitty-builder-playground.md): slides, trampolines, adjustable stair height, and version 4 save preservation.
- [Kitty Builder garden polish](docs/kitty-builder-garden-polish.md): automatic fading near Pip, player-placed yarn hunts, refreshed artwork, and version 5 save preservation.

The catalog grows through `deploy/games.js`; the homepage organizes it automatically. Preserve the existing covers and in-game artwork as the collection grows.

## Run locally

The site has no build step or runtime package installation. The root `package.json` is metadata only; there is no npm test script. From the repository root, using Python 3.10 or later:

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770. Use HTTP rather than opening HTML files directly. Saved progress belongs to a browser profile and origin (scheme, host, and port); local progress is separate from production. Service workers require localhost or HTTPS.

## Browser checks

About/contact checks run through a local-only Pages adapter that simulates email and Turnstile; no messages are sent:

```sh
node tools/test_feedback.mjs
python tools/test_family_info.py
python tools/test_about.py --screenshots /tmp/kitty-about-review
```

The adapter can also be run with `node tools/serve_about_review.mjs`; it prints a loopback URL. Production email setup and Direct Upload packaging requirements are in [the About guide](docs/about-feedback-support.md). The ordinary static Python server cannot process feedback.

Use Node.js 18+ alongside Python: several browser suites generate validated fixtures with the JavaScript models. Create a local Python environment and install the pinned browser driver and matching browsers:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r tools/requirements-test.txt
python -m playwright install chromium webkit
```

On Windows, activate with `.venv\Scripts\activate`. On Linux, Playwright may also require OS libraries; use `python -m playwright install-deps chromium webkit` where authorized.

Run the maintained regression suites with an automatically started loopback server on a temporary port:

```sh
python tools/run_tests.py
```

Run selected suites, or include the older Classic checks:

```sh
node tools/test_discovery_model.cjs
node tools/test_mobile_audio.cjs
python tools/run_tests.py discovery mobile_reliability --screenshots /tmp/kitty-discovery-review
node tools/test_classic_companions_model.cjs
python tools/run_tests.py classic_companions
node tools/test_classic_variety_model.cjs
python tools/run_tests.py classic_variety
```

```sh
python tools/run_tests.py phase1 phase2 new_games yarn_breaker classic over
python tools/run_tests.py phase2 --screenshots /tmp/kitty-checks
python tools/run_tests.py tower
python tools/run_tests.py bakery_piping car_wash_garage pong_practice finishing_review
node tools/test_bakery_piping_model.cjs
node tools/test_car_wash_garage_model.cjs
node tools/test_pong_practice_model.cjs
python tools/run_tests.py wheres_kitty memory_decks balloon_workshop picture_review
node tools/test_wheres_kitty_model.cjs
node tools/test_memory_decks_model.cjs
node tools/test_balloon_workshop_model.cjs
python tools/run_tests.py tower_landmarks wardrobe color_studio color_brushes
node tools/test_tower_landmarks_model.cjs
node tools/test_wardrobe_model.cjs
node tools/test_color_studio_model.cjs
python tools/run_tests.py jetpack_kitty
node tools/test_jetpack_kitty_model.cjs
python tools/run_tests.py kitty_dash
python tools/run_tests.py pond
node tools/test_pond_model.cjs
python tools/run_tests.py feed_care
node tools/test_feed_care_model.cjs
python tools/run_tests.py arcade_progress
node tools/test_pong_rally.cjs
node tools/test_racing_cache_redirects.cjs
python tools/test_racing_offline.py
python tools/run_tests.py racing_refresh
node tools/test_racing_model.cjs
node tools/test_tower_model.cjs
python tools/run_tests.py car_wash car_wash_studio car_wash_outline
node tools/test_car_wash_model.cjs
python tools/run_tests.py balloon_pop
python tools/run_tests.py balloon_motion
node tools/test_balloon_model.cjs
python tools/run_tests.py bakery
python tools/run_tests.py bakery_studio
node tools/test_bakery_model.cjs
python tools/run_tests.py claw_plush rescue_trails maze_garden
node tools/test_claw_plush_model.cjs
node tools/test_rescue_trails_model.cjs
node tools/test_maze_garden_model.cjs
python tools/run_tests.py rescue
node tools/test_rescue_model.cjs
python tools/run_tests.py builder_gardens
node tools/test_builder_missions_model.cjs
python tools/run_tests.py builder_missions
node tools/test_builder_companions_model.cjs
python tools/run_tests.py builder_companions
node tools/test_builder_gardens_model.cjs
python tools/run_tests.py builder builder_iso
node tools/test_builder_model.cjs
node tools/test_builder_iso_model.cjs
```

The optional Node commands check Rescue, Bakery, Balloon Pop, Car Wash, Tower, and the Builder models, plus Claw and Maze, including safe persistence and 60/120 Hz physics equivalence where applicable (Node 18+; no npm dependencies). The default browser run includes Bakery piping/gift boxes, the pictured Car Wash garage, cooperative Pong Practice, focused Search, Memory decks, Balloon making, Tower milestones, Wardrobe, Color Studio and the Claw/Rescue/Maze refresh suites, Tower, original Builder, two-kitty Builder companions, pictured Builder missions, Rescue, Bakery (including its hands-on studio), Car Wash (including its hands-on studio), Balloon Pop (content and floating-motion checks), and the homepage; use builder_iso explicitly for the expanded isometric suite.

All selected suites run even if one fails; the runner exits nonzero if any fails or exceeds its time budget (twenty minutes for builder_iso/classic_variety/classic_companions, fifteen for rescue/car_wash_studio, ten for other suites). Screenshots default to ignored `review-screens/<suite>/` directories. Run checks against a disposable local server: suites deliberately seed and overwrite test browser storage.

| Suite | Coverage |
| --- | --- |
| `classic_companions` | Real short-parade collections and untangled turns, theme choices, all three small Maze Cat wins, genuine puppy bumps/chases, original score keys, storage failures and eight-size Chromium/WebKit review |
| `classic_variety` | Real Yarn picture clears, ten physical Blocks solutions/Undo/Hold, all six voyage waves/helper choices, original records, safe storage, and eight-size Chromium/WebKit review |
| `phase1` | Earlier gameplay fixes, phone/landscape fit, touch target sizes, pause, and Memory restart regression |
| `pond` | Relaxed Fish Catch: real touch/swipe and keyboard catches, pictured book/discoveries, original challenges, exact old records, storage failures, pause, and eight-size Chromium/WebKit review |
| `feed_care` | Cozy Feed: six meals, genuine held scoop/jug and brush gestures, tap/keyboard alternatives, pause, partial saves, legacy quick-game records, stickers, storage failures, and eight-size Chromium/WebKit review |
| `arcade_progress` | Larger puzzle controls, bounded Builder bitmap, Play layout and exact recovery/reload, Maze efficiency versus legacy records, and faster Racing replay in Chromium/WebKit |
| `racing_refresh` | Nine sizes in Chromium/WebKit, course choices, genuine short finishes, pointer/keyboard and Chromium held touch, garage/reward round trips, safe storage and reduced motion |
| `racing_offline` | Real released v7 → v11 client update with Cloudflare-style canonical HTML redirects, retired analytics-bearing v8 cache cleanup, exact saved progress and unrelated-cache preservation, complete dependency cache, and genuine offline short-race finishes in Chromium/WebKit |
| `phase2` | Shared features, homepage, saved data, stickers, and broader game checks |
| `new_games` | Kitty Claw and Kitten Parade gameplay, saves, stickers, and layout |
| `yarn_breaker` | Power-ups, picture levels, level-clear freezing regressions; Chromium plus WebKit |
| `finishing_review` | Every recipe’s real icing/export pixels stay inside its original surface; phone/desktop pictures and actual Pong keyboard play in both engines |
| `bakery_piping` | Real held icing, whole-line Undo/cancel, independent mixed-treat tap/drag/keyboard gift boxes, PNGs, old data, protected/full storage, seven sizes in Chromium/WebKit |
| `car_wash_garage` | Actual saved-look thumbnails, read-only visits, deliberate clean reopening/fresh washing, exact decal coordinates, postcards, runoff and old/full storage across seven sizes in Chromium/WebKit |
| `pong_practice` | Real cooperative returns, native touch/drag, retries, a complete original match, separate records, pause/cancel, saved-data preservation and seven sizes in Chromium/WebKit |
| `picture_review` | Additional tablet-landscape flows, 36 original balloon rendering comparisons and eight handmade star attachment pixel checks in Chromium/WebKit |
| `wheres_kitty` | Dec 2026 coloring-page pictures: pixel-exact kitty fills, 44px tap forgiveness that never picks a farther kitty, layout fit (no kitty under a button panel), in-game restart card, little looks, v2 progress, protected/full storage and byte-exact older records in Chromium/WebKit |
| `memory_decks` | Actual wins in every theme, original levels/records, optional previews and missed-pair peeks, hidden timing, save/reload and responsive Chromium/WebKit |
| `balloon_workshop` | Genuine held/tap/keyboard pumping, design choices, floating and freeze-under-finger, canceled pops, pause/rotation, old/future/full records and responsive Chromium/WebKit |
| `tower_landmarks` | Separate full-width Practice, pictured goals and continuation, visible building transformations, original mode records, real play, bounded art and six-size Chromium/WebKit checks |
| `wardrobe` | Real clothing selections against released anchors, saved outfits/Wear/Undo, optional ideas, exact old metadata, picture export, Show Off, protected/full storage and six-size Chromium/WebKit checks |
| `color_brushes` | Real Pencil/Marker/eraser gestures, confirmed Clear and Undo, keyboard/pointer brush consistency, clipping and zoomed drawing in Chromium/WebKit |
| `color_studio` | Original PNG/artwork preservation, all beginner pages, actual fills/stamps/erase/Undo, delayed loading, keyboard cursor, zoom, dance/visibility, PNG export and responsive Chromium/WebKit checks |
| `tower` | Kitty Tower: both modes, stacking, persistence, mobile/tablet/desktop fit, pause, input, reduced motion, Chromium and WebKit |
| `builder_missions` | Five actual build-and-try goals for both kitties, native construction/hints/reset, exact free-garden/history/recovery preservation, protected progress/stickers and nine Chromium/WebKit sizes |
| `builder_companions` | Native two-kitty rides, actual yarn passes/replay, both-camera choices, protected old saves/stickers, pause/rotation and nine sizes in Chromium/WebKit |
| `builder_gardens` | Pictured starters, extra garden copies, earlier-copy opening/Undo, exact legacy saves, recovery, other-tab conflicts, protected/denied/quota data and responsive Chromium/WebKit checks |
| `builder` | Kitty Builder: construction, support rules, kitty/toy interactions, saving, touch/keyboard, pause, responsive Chromium/WebKit checks |
| `classic` | Older keyboard/touch play and pause smoke checks for five Classic games |
| `over` | Older five-game game-over checks; can take several minutes |
| `homepage` | Homepage groups, search, category links, favorites, stickers, storage failures, and mobile/desktop Chromium/WebKit checks |
| `claw_plush` | Dependable Practice grabs, natural three-prize finishes, pictured shelf, original challenge scores, pause, native keyboard choices, safe storage and six-size Chromium/WebKit review |
| `rescue_trails` | Real multi-stroke planning, Undo, draggable tap dots, exact clearance preview/Go routes, reunions, original Quick send and progress preservation in Chromium/WebKit |
| `maze_garden` | All four maze sizes solved through real keys, held input/release, beginner saves, old records, pause/focus, hints, fit and bounded bitmaps in Chromium/WebKit |
| `rescue` | All twelve open-landscape puzzles, actual drawing/tap trails, bridges/collisions, two kittens, progress, pause/rotation, storage failures, and responsive Chromium/WebKit |
| `bakery` | Three complete recipes, real ingredient/mixing/decor gestures, pictured orders, recent designs, exact saves/PNG, pause, storage failures, and responsive Chromium/WebKit |
| `bakery_studio` | Gradual pouring and partial saves, two-contact egg cracking, cupcake filling, cookie rolling/cutting, cake pouring, taste reactions, legacy creations, and responsive Chromium/WebKit |
| `balloon_motion` | Visible rise, weave/tilt, moving-target alignment, held-touch assistance, Calm/Floating, reduced motion, and long idle recycling in Chromium/WebKit |
| `balloon_pop` | Immediate free popping, pictured color/shape/count challenges, input/cancellation, records, pause/replay, reduced motion, and responsive Chromium/WebKit |
| `car_wash_outline` | Pixel comparisons for all eighteen vehicle/color sprites, exact coating outlines, restored-edge washing and saved progress |
| `car_wash_studio` | Held hose/foam/paint, independent contact masks, legacy saves, movable decals, PNG downloads, reactions, and eight-size Chromium/WebKit review |
| `car_wash` | Pointer-driven wet/scrub/rinse/polish masks, customization, persistence, pause, replay, storage failures, and mobile/desktop Chromium/WebKit |
| `builder_iso` | Optional independent isometric Builder trial: surface traversal, editing, isolated saves, pause, touch/keyboard, phone/tablet/desktop Chromium/WebKit |

Each suite also accepts an existing server URL and an optional screenshot directory:

```sh
python tools/test_phase2.py http://127.0.0.1:8770 /tmp/kitty-phase2
python tools/test_phase2.py --help
```

Chromium defaults to Playwright's matching installed browser. Set `KITTY_CHROMIUM_EXECUTABLE` to use an explicit system executable (driver compatibility becomes your responsibility). Yarn and Tower WebKit checks still require the Playwright WebKit installation. `PLAYWRIGHT_BROWSERS_PATH` can place downloaded browsers in a writable directory; use the same value during installation and testing.

See [docs/testing-baseline.md](docs/testing-baseline.md) for the foundation review results and remaining gaps.

These suites contain historical selectors, fixed game-count assertions, test hooks, and some shallow checks. Passing them does not establish complete coverage. Expand WebKit coverage and check real iPhone/iPad Safari for touch, rotation, audio unlocking, picture downloads, and offline updates. Desktop and mobile emulation checks are not real-device results.

## Development and releases

Create a separate feature branch from current `main` for each approved project. Check related remote branches and open PRs before overlapping edits, including `chatgpt/color-kitty` and `chatgpt/wheres-kitty`. Preserve their work and all existing progress. A feature branch or draft PR does not authorize merging or deployment.

Cloudflare Pages project: `kitty-arcade`; output directory: `deploy/`. Deployment requires express approval, including preview hosting. For an explicitly approved production deployment only:

```sh
npx wrangler pages deploy deploy --project-name kitty-arcade --branch main
```

### Letting open screens know about an update

Every page loads `assets/kitty-ui.js`, which checks `deploy/version.json` when a page opens, when the screen wakes up, and every five minutes. `_headers` serves that file with `Cache-Control: no-store`, and all other files revalidate on each load. **Change the `version` value in `deploy/version.json` in every release** (for example `2026-12-01-new-game`). Screens already showing the homepage then show a "New games are ready! Tap to refresh" button; games are never interrupted, and the next Home tap loads the new files.

Kitty Racing also keeps an offline copy through `kitty-racing/sw.js`. When any Racing file changes, bump its cache name (`kitty-racing-vN`) and the matching `client-version` number in `kitty-racing/app.js` together, or installed copies keep the old files. Use a fresh cache number above the current production release when merging parallel branches; never reuse a cache number for changed precached source. See [privacy/cache coordination](docs/privacy-details.md) before publishing the separate mobile PR #39.

### Kid-safe touch

`assets/kitty-ui.js` also turns off text selection, long-press menus, image dragging, double-tap and two-finger page zoom on every page. Two-finger touches inside a `<canvas>` or an element with `data-ka-gestures` still reach the game (for picture zoom). Text boxes stay selectable. `python tools/run_tests.py kid_safe` checks all of this.

GitHub `main`, a branch preview, and the live website can differ. Historical changelog entries marked “preview only” are not authoritative deployment records; verify the deployed commit separately when planning a release.

## Homepage review

[Homepage review guide](docs/homepage-redesign.md) includes screenshots, behavior changes, validation, and coordination with Kitty Tower. Run its focused suite with:

```sh
python3 tools/run_tests.py homepage
```
