# Kitty Tower — review guide

Originally developed on `codex/kitty-tower` from main at `7eb4548`. Following owner playtesting, the unchanged Tower commit `61f2fac` is included in the combined `codex/homepage-redesign` release. See [homepage-redesign.md](homepage-redesign.md) for current release status. Kitty Builder remains deferred.

## Play locally

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-tower/. Choose Little Builder or Tower Challenge, then **Let's build!** Tap the canvas or Drop block, or press Space/Enter, when the moving platform lines up with the dotted landing guide. P/Escape or Pause takes a catnap. Restart asks before replacing the current run; bests and stickers stay. Results offer Play again and Choose mode. Home returns to Action.

Little Builder starts with wide, slow platforms and a generous perfect window. Challenge starts narrower and moves faster. Score is simply floors, with a separate best for each mode. A third consecutive perfect landing begins a small width recovery, capped at the mode's starting width and the playfield edges. Both modes use predictable, cosmetic spring/sway; neither has a random collapse rule. A miss or a nonviable sliver ends the run gently.

Garden covers floors 1–10, treetops 11–25, clouds 26–50, and space 51+. The scenes crossfade and the camera follows the stack; a brief results pullback leaves replay available immediately. The kitty crew reacts from a lookout away from the support edges, and space kitties have a helmet bubble.

## Screenshots

Captured from the actual local game in isolated browser contexts. Representative heights use the test-only clock and alignment controls to reach states reproducibly, then normal game rendering. Screenshots are WebP-compressed; no scene composition was edited. The shared sound preference was muted in these review contexts.

| State | Screenshot |
| --- | --- |
| Phone start / mode choices | [phone-start.webp](kitty-tower-screenshots/phone-start.webp) |
| A clipped overhang tumbling away | [phone-overhang.webp](kitty-tower-screenshots/phone-overhang.webp) |
| Phone garden | [phone-garden.webp](kitty-tower-screenshots/phone-garden.webp) |
| Desktop treetops | [desktop-treetops.webp](kitty-tower-screenshots/desktop-treetops.webp) |
| Phone space | [phone-space.webp](kitty-tower-screenshots/phone-space.webp) |
| Phone results | [phone-results.webp](kitty-tower-screenshots/phone-results.webp) |
| Landscape | [landscape-treetops.webp](kitty-tower-screenshots/landscape-treetops.webp) |

![Phone garden](kitty-tower-screenshots/phone-garden.webp)

![Desktop treetops](kitty-tower-screenshots/desktop-treetops.webp)

## Architecture and safeguards

Ordinary HTML/CSS/JavaScript, with no new runtime dependencies or build step. Separate model, renderer, and controller files make geometry and lifecycle behavior independently reviewable; this is the optional multi-file game structure allowed by the brief, not a site/framework migration.

- Platforms are intervals. Only the supported overlap is retained; a width below 20 virtual pixels in Little Builder or 15 in Challenge loses. Perfect tolerance is relative to width with a small absolute allowance.
- A fixed 120 Hz step makes 60/120 Hz display updates equivalent. Catch-up is capped at 0.1 seconds. The simulation stops while paused/hidden, and focus loss pauses rather than resuming unexpectedly.
- Rendering caps DPR at 2, caches the four scenery backgrounds, bounds fragments to ten, and retains at most 160 recent platforms. Score and altitude can continue growing. It stops repainting the idle start screen, paused game, and settled results screen.
- Sway is a deterministic spring response plus narrowness-based motion, applied equally to the active block and support. It never changes the overlap result. Reduced motion disables decorative sway, kitty dances, particles, and camera easing.
- The shared atlas, SFX preference, navigation/pause API, celebrations, and sticker book are reused. The cover is newly generated and locally compressed to 800×600 WebP (~144 KiB).
- Saves use only `kittyarcade-kitty-tower-best-little` and `kittyarcade-kitty-tower-best-challenge`. Bests save after landings, including if the player leaves before results. A higher best saved by another open tab is re-read before writing, so an older run retains it. Corrupt/unavailable storage falls back safely in memory. See [saved-data.md](saved-data.md).
- `tower-first`, `tower-ten`, and `tower-twenty-five` are idempotent awards in the existing sticker database. There is no migration or parallel reward store.
- A test interface exists only with `?test=1`; ordinary visits do not expose it. Deterministic tests still execute real drop/land transitions instead of setting score or forcing results.

## Acceptance and validation

| Requirement | Evidence |
| --- | --- |
| Both modes, default Little Builder | Browser mode-selection, starting width/speed, independent records |
| Perfect, clipped, missed, tiny-overlap outcomes | Model edge cases; browser land/miss/result flows; overhang screenshot |
| Bounded recovery and fair sway | Model tests include off-center edge limits, long runs, and speed caps; no collapse path exists |
| Four environments and upward camera | Browser runs through floors 10/11/25/26/50/51; camera checks at every boundary |
| Responsive touch/keyboard controls | Both browser engines at all six requested viewports; control sizes, no page overflow, pointer and keyboard tests |
| Pause, restart, app switching | Frozen snapshots, real-clock pause, blur/visibility events, restart confirmation, paused high-tower rotation |
| Persistence and integration | Reload, separate mode bests, malformed/unavailable storage, old Racing/favorites/sticker preservation, Home/Action, favorite card and shared sound toggle |
| Child-safe input and motion | Rapid inputs, held keyboard repeat across a new block, reduced motion, bounded catch-up, visible-focus styles |
| Art and rewards | 4:3 title-bearing cover, shared expressive cats, shaded illustrated scenery, three unique sticker drawings |

Commands:

```sh
node tools/test_tower_model.cjs
python3 tools/run_tests.py tower
python3 tools/run_tests.py phase1 phase2 new_games yarn_breaker classic
python3 -m compileall -q tools
git diff --check
```

Tower browser coverage passed 328/328 checks (164 per engine). The independent model suite passed 13/13 checks. Regression results: Phase 1 303/303, Phase 2 227/227 (now includes Tower load checks), Claw/Parade 104/104, Yarn 112/112, and Classic desktop/phone smoke checks all passed. Existing catalog-count checks were intentionally updated from 15 to 16. No baseline failures remain in these selected suites.

Tests ran on Linux with Playwright 1.62.0 and its downloaded Chromium and WebKit. Viewports: 375×667, 390×844, 430×932, 844×390, 768×1024, 1280×900. Screenshots and browser console/network checks were reviewed. 60/120 Hz equivalence and long tab gaps were simulated; physical 120 Hz hardware was not used.

This workspace uses the local WebKit libraries prepared during task one. Its invocation is:

```sh
PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 python3 tools/run_tests.py tower
```

The host preflight override is environment-specific because Playwright's system-cache scan cannot see the workspace libraries. Actual WebKit launch and all assertions run. Repository scripts do not set it. On a regular machine, install Playwright system dependencies as described in README and omit the override. See [testing-baseline.md](testing-baseline.md) for details.

## Files

Added game files: `deploy/kitty-tower/index.html`, `style.css`, `model.js`, `art.js`, `game.js`; cover `deploy/assets/covers/tower.webp`; tests `tools/test_tower.py`, `tools/test_tower_model.cjs`; this review guide and the seven screenshots listed above.

Shared runtime changes are limited to `deploy/games.js` (one registry entry), `deploy/assets/kitty-ui.js` (one path mapping), and `deploy/assets/stickers.js` (three catalog entries/drawings and the game name). `deploy/index.html` and all older game folders/artwork are unchanged.

Other modified files: `tools/run_tests.py` (Tower suite/default), `tools/test_phase1.py`, `tools/test_phase2.py`, `tools/test_new_games.py` (catalog count plus Tower load coverage), `README.md`, `CHANGELOG.md`, and `docs/saved-data.md`.

## Review next

1. Playtest on real iPhone and iPad Safari, including app switching, sound unlock, rotation, pinch/zoom outside the board, and device performance/battery. Emulation is not device certification.
2. Let children try the first minute of Little Builder; tune speed/tolerance only after observing their timing. No actual child playtest has been performed here.
3. Review the four scenes, kitty reactions, and generated cover for the desired art polish. Further bespoke background detail can follow feedback without changing stacking rules.

No known functional failures remain in the automated checks. Challenge deliberately has no instability-collapse mechanic; its faster, narrower placements and stronger cosmetic sway provide difficulty without an unexplained failure. The preview is for owner playtesting; there is no claim of full real-device QA. Kitty Builder remains deferred. After owner playtesting, Tower was combined with the approved homepage redesign for release; see [homepage-redesign.md](homepage-redesign.md) for current integration and release status.
