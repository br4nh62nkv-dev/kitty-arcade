# Kitty Fish Catch: Pip’s little pond

The default activity now opens beside an illustrated garden pond. Children can tap the original fish or sweep a broad net through the water, say hello, and let the fish return home. There is no clock, mistake penalty, or lost progress in relaxed play. Both original challenges remain available through the welcome card, pause menu, and desktop sidebar.

## Play and controls

- Choose **Play by the pond**. Four familiar fish swim at a gentle pace over water, shadows and ripples. Real net strokes catch between their endpoints, including fast swipes; hit geometry accounts for portrait and landscape proportions.
- Tap a fish or sweep the net. A small lift, splash and sound mark each encounter. The same fish cannot count twice. Empty water never removes progress.
- **Help me scoop** meets a nearby visible fish with a large button. It works through touch or Tab/Enter and offers a complete alternative to aiming. Arrow keys move the net; Space or Enter scoops when the pond has keyboard focus.
- **My pond book** shows the fish actually encountered, their pictures, counts and small facts. Water lilies, the little bridge and a dragonfly become discoveries through repeated encounters. A dragonfly visits the pond after its discovery.
- Pause/Resume, P, backgrounding and loss of focus freeze play. The book pauses the pond; closing it resumes only when appropriate. **Choose a mode** returns to the welcome card without clearing the book.

## Original challenges and saved data

**Catch 20 Fish** still uses its original mistake limit and fastest-time record. **60-Second Challenge** retains its timer, junk penalty, best score and existing sticker. Both run at `kitty-catch/quick.html`, optionally with `?mode=goal` or `?mode=timed` to start directly. Their inline gameplay JavaScript is byte-identical to main `985149a` (SHA-256 `5bb33d4fe3faa32af68c629b4fe496ca7bb86d083e913f97268cf558a49a4ed5` for the original game closure). Only the surrounding navigation, background, and optional mode-entry script are added.

The new pond book writes only `kittyarcade-kitty-pond-v1`. It stores version 1, four bounded integer encounter counts, and their total; the reader derives the total from valid counts rather than trusting it. Discoveries derive from total encounters. No fish positions, net state, elapsed time, or animations are persisted. A new visit begins a fresh session and retains the book.

Future schemas remain byte-exact and permit temporary play without writing them. Corrupt records fall back safely. Oversized or unreadable records also remain protected from writes while temporary play stays available. Denied or full storage shows a brief save status and leaves play available. Original Catch records, existing stickers, favorites, saved artwork and other game data are preserved. See [saved-data contracts](saved-data.md).

## Artwork, performance and compatibility

A new original illustrated background is optimized to a **204KB WebP**. All four existing fish, original junk images, homepage cover, and kitty atlas remain intact. The net, woven basket, shadows, ripples, splashes, dragonfly and journal illustrations are drawn locally. There are no new runtime packages, external art requests or fonts.

The setting is a static CSS background. Fish simulation uses bounded fixed 120Hz steps, with equivalent results at 60/120Hz display rates. Painting is capped at 30fps, the bitmap is bounded to approximately two million pixels, live fish are capped at seven, and effect/event lists are bounded. Reduced motion suppresses decorative rings, splashes, jumping catches, decorative fish rotation and the moving dragonfly; fish still swim for gameplay. Pausing stops animation scheduling. Resize and cancellation clear active contacts and held keys.

The responsive layout uses a quiet desktop sidebar and compact phone controls, including short landscape. Controls are at least 44 CSS pixels with visible keyboard focus. The book uses a native modal dialog with a sticky close/header region.

## Local review

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-catch/. The original challenges are at http://127.0.0.1:8770/kitty-catch/quick.html. Local browser progress is separate from production.

```sh
node tools/test_pond_model.cjs
python tools/run_tests.py pond phase1 phase2 kid_safe homepage
```

The model suite covers swept contact, generous taps, empty-water behavior, pause, deterministic timing, bounded long play, discovery thresholds, validated compact records, future data, nonfinite input, fresh sessions and portrait hit geometry. Browser checks use actual touch taps, fast pointer sweeps, keyboard alternatives, journal interactions, repeated encounters, reloads, preserved unrelated records, future/corrupt/denied/quota data and both original challenges. The original challenge checks have moved to their retained route; their assertions remain intact.

![The illustrated pond on desktop](kitty-fish-catch-screenshots/chromium-desktop-pond.webp)

<img src="kitty-fish-catch-screenshots/chromium-phone-pond.webp" width="250" alt="Pond play with large phone controls"> <img src="kitty-fish-catch-screenshots/chromium-phone-book.webp" width="250" alt="Pictured fish journal on a phone">

![Phone landscape layout](kitty-fish-catch-screenshots/chromium-landscape-pond.webp)

| Check | Passed |
| --- | --- |
| Pond model | 13/13 |
| Pond browser checks | 190/190 |
| Site safety guards | 110/110 |
| Original Phase 1 / Phase 2 regressions | 303/303 and 242/242 |
| Homepage | 382/382 |

Chromium and WebKit cover all eight phone/tablet/desktop sizes listed in the [validation record](kitty-fish-catch-validation.json). Pond and site-safety checks were rerun after the final localized save, keyboard-observation and viewport-guard fixes. Original challenge assertions remain intact. Physical iPhone/iPad Safari, audio and child playtesting remain additional checks. The user approved production publication on 26 November 2026. This guide records the reviewed implementation and its checks; production verification is recorded separately.
