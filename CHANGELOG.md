# Changelog

## 2026-11-10 — Phase 1 phone and play fixes (preview only)

These changes are on the preview site only. They have not been merged to the live site.

### Fixed
- **Kitty Maze**: the maze and arrow buttons now fit on one phone screen. Setup hides once a maze starts, with a New Maze button to bring it back. The GitHub Pages footer and the house/title emojis are gone.
- **Feed the Kitty**: the board locks as soon as the 5th good food is caught, so the score cannot go past 5. Good foods are fish, chicken, cooked egg, and cat food. Foods that are not for kitties are onion, chocolate, and grapes. Each food has a short name under the picture. The "no thanks" reaction is gentler.
- **Kitty Memory**: starting a new game or a new level now cancels any leftover mismatch timer from the previous round.
- **Fish Catch**: Pause and Resume (button and the P key), plus auto-pause when you leave the tab. The timer and new fish do not keep going while paused, in both game modes.
- **Dress-Up**: Surprise Me, Take All Off, and Show Off stay on the screen on a phone even when the Hats tab is open.
- **Racing and Classic games**: pause, sound, and help buttons are at least 44 pixels so they are easier to tap. Racing's Home link no longer uses a house emoji.
- **Landscape**: Classic games, Fish Catch, Racing, and Kitty Maze now fit the board plus the important controls or Start button on short landscape phone screens.

### Tests
- Added `tools/test_phase1.py` for the fixes above, including a Memory test that restarts right after a mismatch.


## 2026-11-10 — Color Kitty and Where's Kitty go live

### Added
- **Color Kitty** (`color-kitty/`): three kitty coloring pages (Tabby, Fluffy, and Curious). Fill, pencil, marker, and eraser tools, undo and redo, and a dance celebration when you finish.
- **Where's Kitty?** (`wheres-kitty/`): find hidden kitties in three picture-book scenes (Forest Friends, Market Street, and Seaside Fun). Found kitties color in, and the whole picture fills with color when you find them all. Progress is saved on the device.
- Homepage cards for both games in the same grid as the existing adventures, plus a small site favicon so the browser no longer requests a missing icon.

### Preserved
- All existing family games and Classic Arcade games are unchanged.
- Sound on/off, Home links, and saved progress in the older games are left as they were.


## 2026-10-30 — Bigger celebrations and sound effects in every game

### Added
- **`assets/celebrate.js`** (shared, no libraries): full-screen confetti, fireworks (rockets that burst with pops), falling stars, floating hearts and sparkles. Each celebration rotates through combinations of 2-3 effects. Particle count is capped (about 200, 40 with reduced motion). 8 random kitty dances (Wiggle, Spin, Happy Hops, Swing and Sway, Moonwalk Slide, Shimmy Shake, Disco Point, Twist Time) for canvas kitties and CSS dances for page elements. With "reduce motion" turned on there are no fireworks or flashes, just a few slow stars and sparkles and a gentle sway.
- **`assets/sfx.js`** (shared): every sound is made with Web Audio (no audio files). The sounds are tap, click, card flip, good catch, match, gentle oops, countdown tick and final tick, kitty step, meow chirp, fanfare, firework whoosh and pop, and sparkle. A Sound on/off button (speaker icon plus text) is on the homepage and in every game. The setting is saved in localStorage (`kittyArcadeMuted`) and shared across all games. Sound unlocks on the first tap for iPhone.

### Changed
- **All 6 games** now use the shared celebration and sound scripts. Dress-Up's Show Off dances with the outfit on, and a new "New Dance" button picks another dance.
- **Kitty Maze**: the celebration emoji row in the win popup is now a dancing-kitty canvas. "New Maze" and "Fish found!" no longer have emojis. There is a step sound and a soft bump sound at walls.
- **Kitty Racing**: the finish-screen trophy and party emojis were removed and the emote buttons now read Dance, Wave and Jump. The header sound button controls the shared sound setting, which is now on by default. The service worker cache was bumped to v5 so phones get the update.

## 2026-10-30 — Dress-Up fit pass, Feed the Kitty update

### Changed
- **Kitty Dress-Up**: neckwear (scarf, bow tie, bell collar), outfits (sailor top, tutu, cape) and shoes (pink sneakers, red high-tops, rain boots) are now cut from AI edits of this exact kitty wearing each item (`kitty-dressup/assets/wear-*.webp`), aligned 1:1 with `base.webp`, so arms, paws, chin fur and tail stay in front where they should. Shoes swap the base to `base-nofeet.webp` so no bare toes poke out. Hats and glasses unchanged.
- **Feed the Kitty**: a wrong food takes 1 happy point away (never below 0). The cat emojis are replaced by kitty art with hungry / yum / yuck moods (`kitty-feed/assets/`). Food emojis kept; the house and plate emojis in the back link and title were removed.

## 2026-10-30 — Ben's requests: real cover art, no emojis, game upgrades

### Changed
- **Homepage**: all 6 emoji/SVG covers replaced with generated kitty-style cover art (`assets/covers/*.webp`, 640x480). Emojis removed from homepage text.
- **Kitty Fish Catch**: mode picker ("Catch 20 Fish": win at 20 fish, the 6th mess-up loses; "60-Second Challenge": each mess-up takes 1 fish off the total, never below 0). 8 junk items (boot, tin can, seaweed, rubber duck, sock, bottle, tire, kettle) and 4 fish as art sprites in `kitty-catch/assets/`. Counters for fish, mess-ups and timer. End screen with Play Again and Change Mode. Only catching junk counts as a mess-up; fish that fall past are not counted.
- **Kitty Dress-Up**: rebuilt. Kitty-style base cat with 19 transparent clothing layers (hats, glasses, neck items, outfits, shoes) positioned on the cat. Show Off now shows the same dressed kitty, dancing, with every item still on.
- **Kitty Memory**: Easy (8 cards), Medium (12) or Hard (20) picker before play, phone-fitted grid, kitty-style picture cards instead of emojis.

## 2026-10-30 — Four new games added

### Added
- **Kitty Fish Catch** (`kitty-catch/`): Tap falling fish before they swim away. Simple, forgiving, large touch targets.
- **Kitty Memory** (`kitty-memory/`): Classic memory match with 6 pairs of kitty-themed cards.
- **Kitty Dress-Up** (`kitty-dressup/`): Tap to put hats, scarves, and bows on a kitty, then show off.
- **Feed the Kitty** (`kitty-feed/`): Choose good foods (fish, milk, etc.) to make the kitty happy; bad foods get a silly reaction.
- Shared celebration atlas at `assets/kitty-celebrations-v4.png` (copied from racing).
- Every new game ends with a random dancing kitty celebration (dance / jump / wave poses from the atlas, random cat).
- Homepage updated with four new colorful game cards.

### Preserved
- Kitty Racing and Kitty Maze unchanged in mechanics and assets.
- Relative paths and Home navigation on all games.

## 2026-10-30 — Initial combined release

### Added
- Root `.nojekyll` file for reliable GitHub Pages deployment.
- Updated root `README.md` with clear structure and beginner upload instructions.
- This changelog.

### Verified / Preserved
- Merged all three source archives into a single project directory.
- Homepage (`index.html`) links correctly to both games.
- Kitty Racing retains all original mechanics, artwork, garage, rewards, Magic 8 Ball, service worker, and localStorage progress.
- Kitty Maze retains randomized solvable mazes, size options, cat color selection, and one-step directional controls.
- Both games include a Home navigation link back to the Arcade.
- All referenced assets (sprites, icons, CSS, JS modules) are present and load.

### Notes
- No gameplay changes were made to existing games.
- Progress migration between old and new hosting origins is intentionally not implemented; it requires explicit approval.