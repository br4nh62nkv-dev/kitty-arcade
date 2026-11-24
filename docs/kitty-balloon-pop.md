# Kitty Balloon Pop — review guide

Implemented independently on `codex/kitty-balloon-pop` from main `6e35e01a81cf6eae5f0dc0f968b223fee153d8ff`, after the approved Car Wash production release. **Balloon Pop was approved and released publicly on 2026-11-24.** See the [production release record](balloon-pop-production-release-2026-11-24.md). Bakery proceeds independently on its own feature branch; Rescue awaits its own review.

## Play

Open `/kitty-balloon-pop/` on a local server, or choose Kitty Balloon Pop in the homepage's Action collection. Four balloons are immediately ready. Tap anywhere on their broad target to pop; a tiny calm sound, bounded confetti, and Pip's happy reaction respond immediately. Missed balloons have no consequences. Replacements appear shortly afterward. Balloons visibly rise through the garden at roughly 14 CSS pixels per second, weaving sideways, gently tilting, and trailing swaying strings. Fresh balloons briefly inflate, and untouched departures are replaced without losing anything. Free Pop has no countdown, lives, mandatory record, or end screen.

Six saturated colors have distinct little surface patterns, with round, heart, and star silhouettes. Every sixth pop reveals a brief butterfly, star, or kitten surprise. The scene uses locally rendered glossy balloons, reflective highlights, strings, a sunny garden, flowers, and the existing detailed kitten atlas. No framework, external runtime asset, audio file, or backend is added. The matching cover uses the game's own artwork.

**Little challenges** is optional. A large pictured sample and three to five progress dots ask for a color, a shape, or any balloons. There are ten short target sets, including all six colors, hearts, stars, and counting. Matching balloons remain available. A different balloon still pops happily and never removes progress. Completion offers another challenge; the player decides when to continue. Balloons remain playable while waiting. Free Pop is always available. Fresh Balloons refreshes the scene/current challenge without clearing earned records.

Use mouse or touch, or Tab to a balloon and press Space/Enter. Targets are larger than the artwork, with visible keyboard focus. Pointer capture handles small finger movements. Touching or keyboard-focusing a balloon holds its entire flight still; other balloons keep moving, and a following balloon leaves a generous gap. Dragging away, secondary touch, cancellation, rotation, and lost capture cancel a pending contact without an unintended pop. Touch gesture suppression is limited to the play scene. Portrait phones use two separated rows; wide/short scenes use four columns so balloons and controls stay accessible.

Pause, P, and Escape freeze movement, effects, replacement delays, and challenge play. Help pauses and leaves deliberate Resume after closing. Hiding a tab or losing focus pauses; returning never automatically resumes. The Floating/Calm control is available in the footer and Help. Device reduced-motion preferences default to Calm; a deliberate Floating choice allows balloons to move while keeping reduced-motion effects calm. The choice lasts only for the current visit. Changing the device preference follows that new preference again. Movement uses bounded small simulation steps and capped catch-up, so slower drawing does not make the balloons almost stationary. Calm mode avoids continuous repainting when nothing visual changes.

## Records and shared integration

The optional **My pops** control reveals a friendly local record. Its visibility is not needed for play. Only `kittyarcade-kitty-balloon-pop-v1` stores game-specific data: JSON `{version:1,popped,completed}`. Each counter is an integer from zero to 1,000,000. The reader caps input at 512 characters, whitelists fields, and rejects malformed counters. Active balloons, effects, challenge progress, and coordinates are session-only. Every visit starts with immediately playable Free Pop; saved counters remain.

Pops debounce a compact save; pausing, hiding, and leaving flush pending changes. Invalid known data stays playable and is replaced only after activity. Future versions are protected from automatic writes. Denied/full storage leaves the game fully usable in memory. No other game's record, favorite, sticker, cache, or storage schema is cleared or migrated. See [saved-data contracts](saved-data.md).

Stable game ID `balloons`, Action category, the shared Home map, mute preference, SFX, pause helper, and celebration helper are integrated. Existing catalog IDs/artwork remain unchanged. Two modest stickers are appended: `balloons-five` (Pop Party, five pops) and `balloons-challenge` (Little Star, first little challenge). Session guards prevent repeated award attempts, including storage failures. Rewards never unlock gameplay.

The simulation always retains four balloon slots, at most 80 particles, and at most two short-lived surprises. Rendering caches one garden background and at most 18 color/shape balloon sprites; resize replaces these bounded caches. Replacement does not append unbounded objects. Shared celebration counts are bounded by the existing helper. There is no hidden-tab catch-up or background gameplay timer.

## Validation

```sh
node tools/test_balloon_model.cjs
python tools/run_tests.py balloon_pop
python tools/run_tests.py balloon_motion
python tools/run_tests.py
```

The motion revision passes **850 game browser checks and 24 model checks**:

| Check | Result |
| --- | --- |
| `node tools/test_balloon_model.cjs` | 24/24 |
| Final `python tools/run_tests.py balloon_pop` | 578/578 |
| `python tools/run_tests.py balloon_motion` | 272/272 |

The initial PR also passed the existing maintained suites with `python tools/run_tests.py phase1 phase2 new_games yarn_breaker tower homepage builder car_wash`: phase1 303, phase2 239, new_games 104, yarn_breaker 112, tower 328, homepage 382, builder 533, and car_wash 556 (2,557 total). Those unaffected runtime files remain unchanged for this motion revision; their initial results are retained rather than claimed as a fresh run. The default runner now includes all ten suites. JavaScript syntax, Python compilation, and Git whitespace checks pass.

The independent motion suite samples 15 seconds of actual rendered flight at every tested size in both engines, checking target separation/alignment, bounded sprites/effects, and missed-balloon recycling. It also measures visible movement without any first tap, holds a balloon with real pointer input, checks click-timed Resume behavior, and exercises Calm and reduced-motion opt-in. Browser clocks drive the long frame sampling; game state is inspected through a read-only API, without direct advancement hooks.

Tests use actual touch, mouse, and keyboard input in Chromium/WebKit at 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Coverage includes immediate play, generous targets, wrong/missed/rapid taps, color/shape/count completion, optional continuation, records, pause/help/hidden tabs, cancellation/secondary touch, rotation, reduced motion, bounded effects, storage failures/future records, homepage cover/Home, old data, console errors, and assets. Model checks include all ten challenge sets and 60/120 Hz drift equivalence. Catalog count assertions intentionally change from 18 to 19; homepage counts remain absent.

Physical iPhone/iPad Safari, actual audio output/unlocking, and older-device performance have not been tested. Before release, prioritize a child playtest of the large picture prompts and a real-device check of repeated quick taps and rotation.

## Review media and local play

Updated floating-balloon captures:

- [Phone: floating on arrival](kitty-balloon-pop-screenshots/phone-floating.webp)
- [The same phone a few seconds later](kitty-balloon-pop-screenshots/phone-after-floating.webp)
- [Fresh balloons continuing to rise](kitty-balloon-pop-screenshots/phone-new-balloons.webp)
- [Desktop floating layout](kitty-balloon-pop-screenshots/desktop-floating.webp)
- [New floating gameplay recording](kitty-balloon-pop-screenshots/floating-demo.mp4)

Initial-release gameplay captures:

- [Desktop Free Pop](kitty-balloon-pop-screenshots/desktop-free.webp)
- [Butterfly surprise and happy Pip](kitty-balloon-pop-screenshots/desktop-surprise.webp)
- [Completed little challenge](kitty-balloon-pop-screenshots/desktop-complete.webp)
- [Small phone Free Pop](kitty-balloon-pop-screenshots/phone-free.webp)
- [Phone color prompt](kitty-balloon-pop-screenshots/phone-challenge.webp)
- [Phone shape prompt](kitty-balloon-pop-screenshots/phone-shapes.webp)
- [Phone counting prompt](kitty-balloon-pop-screenshots/phone-counting.webp)
- [Short landscape completion](kitty-balloon-pop-screenshots/landscape-complete.webp)
- [Tablet Free Pop](kitty-balloon-pop-screenshots/tablet-free.webp)
- [16-second actual gameplay recording](kitty-balloon-pop-screenshots/balloon-demo.mp4)

These show real input-driven gameplay, not mock-ups. The approved public version is playable at https://playkittyarcade.com/kitty-balloon-pop/.

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-balloon-pop/.
