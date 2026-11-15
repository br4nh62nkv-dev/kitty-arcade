# Homepage redesign — review guide

Branch: `codex/homepage-redesign`, originally based on main at `7eb4548`. Following owner playtesting and approval to go live, it now includes Kitty Tower PR #4 (`61f2fac`) for one combined release. The homepage portion changes the landing page and adds one illustration; Tower's own game files, registry entry, and shared integrations are described in [kitty-tower.md](kitty-tower.md). Published to the existing Cloudflare Pages project at https://playkittyarcade.com on 2026-11-15. See [production-release-2026-11-15.md](production-release-2026-11-15.md) for deployment provenance and live verification.

## What changes for players

- The complete collection remains available under All games, grouped into Create & Play, Puzzles & Discovery, Action & Adventure, and a distinct Classic Arcade section at the end. Original game IDs, names, URLs, covers, and category assignments come from `games.js`.
- Classic Arcade also has a dedicated view from the top navigation. Its older-player description and darker panels distinguish it from the children's collection.
- Game totals are omitted throughout the homepage, including the hero, collection heading, category badges, and search announcements. Earned sticker progress stays visible.
- A compact illustrated hero, readable card labels, and large image links make games easy to recognize. On 375×667 phones, the first complete game covers are visible without scrolling. Primary controls have targets at least 44 CSS pixels.
- Search is available beside the category filters on larger screens and expands from the magnifier on phones. It filters the current category, accepts word tokens and apostrophe variations, and shows a helpful reset when nothing matches. Query text is not saved or sent anywhere.
- Surprise Me respects category and search. The All games view chooses from children's games, and the Classic view chooses from Classic games. A Classic-only search in the All games view does not send a child to a random older-player game; Surprise Me is disabled until there are eligible children's results or Classic is selected.
- Favorites stay near the games for the current context: children's favorites in the main/category views, Classic favorites in Classic view. Every saved favorite remains in storage, even when absent from the current catalog. Hearts also stay marked on their collection cards.
- The existing sticker book starts compact, with the earned count and up to three picture previews. Its native details control expands the full book, including all original artwork and earned stickers. `#stickers` opens it directly. Returning from a game refreshes new awards, including browser Back/page-cache restoration.

## Preservation and implementation

No new application storage keys, accounts, analytics, network services, libraries, or build step. The homepage only updates `kittyarcade-favorites` after a favorite action; it reads the sticker book through its existing API and leaves Racing, game bests, and other saves alone. Unknown favorite IDs are retained, so favorites survive when a game is absent from an older checkout. Unavailable storage or a full quota leaves hearts and favorites usable for the current visit. Native storage events synchronize other tabs.

The page uses ordinary HTML with local `assets/home.css` and `assets/home.js`. Search text and catalog text are placed into DOM text nodes. Hero content and icons are static local markup. No user-provided HTML is rendered. Existing category hashes `#create`, `#puzzles`, `#action`, and `#classic` work; browser Back and game Home links remain compatible. Sticker navigation retains the originating category in browser history, without changing stored progress.

The new `assets/home/kitty-crew.webp` is an 800×600 compressed transparent illustration. Original game covers are unchanged and still render at 4:3. Each collection render has one shared budget of four eager cover images; later images are lazy. Favorites also limit eager images to their first four. Dimensions reserve image space before loading. The page has no animation loop, external fonts, or remote asset dependencies, and respects reduced motion.

Selected text contrast was strengthened, including muted labels, search placeholders, and favorite controls. Native links/buttons, search labeling, a keyboard skip link, visible focus, and native details semantics are used. This is not a claim of a complete accessibility audit or real-device certification.

## Screenshots

Images are captured from the actual local page and compressed to WebP. Full-collection captures explicitly load all lazy images before capture; this changes neither artwork nor layout. Favorite/sticker examples use isolated test data.

| View | Screenshot |
| --- | --- |
| Phone homepage | [phone-home.webp](homepage-screenshots/phone-home.webp) |
| Desktop homepage | [desktop-home.webp](homepage-screenshots/desktop-home.webp) |
| Full desktop collection | [desktop-collection.webp](homepage-screenshots/desktop-collection.webp) |
| Phone Classic Arcade | [phone-classic.webp](homepage-screenshots/phone-classic.webp) |
| Phone search | [phone-search.webp](homepage-screenshots/phone-search.webp) |
| Favorites | [desktop-favorites.webp](homepage-screenshots/desktop-favorites.webp) |
| Expanded sticker book | [desktop-stickers.webp](homepage-screenshots/desktop-stickers.webp) |

![Phone homepage](homepage-screenshots/phone-home.webp)

![Desktop homepage](homepage-screenshots/desktop-home.webp)

## Validation

```sh
python3 tools/run_tests.py homepage tower phase1 phase2 new_games yarn_breaker classic
node tools/test_tower_model.cjs
python3 -m compileall -q tools
node --check deploy/assets/home.js
git diff --check
```

| Suite | Result |
| --- | --- |
| Focused homepage, combined release | 382 checks across Chromium and WebKit, including Tower play/Home and saved progress |
| Phase 1 | 303 checks |
| Phase 2 | 227 checks |
| Claw / Parade | 104 checks |
| Tower browser | 328 checks across Chromium and WebKit |
| Tower model | 13 checks |
| Yarn | 112 checks across Chromium and WebKit |
| Classic smoke checks | Desktop and phone play/pause checks |

All listed suites passed on the combined release, with no failures. The focused suite requires all original IDs, derives the expected collection from the current registry (so Tower and later games do not require count edits), and covers all original covers; category grouping; six viewport sizes; no horizontal overflow; first covers within the small-phone screen; 44px controls; 4:3 dimensions; bounded eager image loading; omission of game totals; direct legacy hashes and browser Back; search, safe text, reset, and empty states; correct Surprise Me pools; unknown-ID and cross-tab favorites; storage denial/quota/corrupt data; earned stickers, book links, keyboard behavior and returning from a game; shared sound preferences; future catalog entries; console and HTTP asset errors.

Viewports: 375×667, 390×844, 430×932, 844×390, 768×1024, and 1440×1000. Tests use Playwright 1.62.0 on Linux with its Chromium and WebKit builds. In this workspace, the command uses the existing local browser/dependency setup:

```sh
PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 python3 tools/run_tests.py homepage
```

Only the host system-cache preflight is overridden; real browsers and all assertions run. Repository scripts do not set this override. See [testing-baseline.md](testing-baseline.md) for the dependency setup. Real iPhone/iPad Safari, mobile keyboard behavior on physical devices, and child usability testing still need owner playtesting.

## Coordination with Kitty Tower

The approved Tower commit `61f2fac` is merged into this feature branch. Its runtime files are unchanged. This gives the release a single homepage/catalog/game snapshot and avoids an intermediate production state. The homepage automatically includes Tower under Action and future games through the existing registry. Kitty Builder remains deferred.

The combined suite plays Tower through the new homepage, returns using its shared Home link, and checks that best height and earned stickers survive. The owner-only playtest site is separate from `playkittyarcade.com`; a private preview refresh does not publish the production domain.

## Files

Homepage runtime changes are limited to:

- `deploy/index.html`
- `deploy/assets/home.css` (new)
- `deploy/assets/home.js` (new)
- `deploy/assets/home/kitty-crew.webp` (new)

Supporting changes: `tools/test_homepage.py`, one suite registration in `tools/run_tests.py`, this guide and seven screenshots, `README.md`, `CHANGELOG.md`, and the favorites description in `docs/saved-data.md`.

The homepage portion does not change `deploy/games.js`, older game folders, existing game covers, or shared sound/pause/sticker modules. The combined release additionally contains Tower's documented registry/navigation/sticker additions; deployment configuration is unchanged. The `chatgpt/color-kitty`, `chatgpt/wheres-kitty`, and existing `homepage/redesign` histories were checked; their committed work is already included in main. Their branches were not edited.

## Review priorities

1. Check card size, scrolling, search/keyboard, and area navigation on real iPhone and iPad Safari.
2. Check the first-choice experience with children: recognizable artwork, clear groups, and whether the main screen needs any further simplification.
3. After publication, verify the production homepage, Tower route, shared sound setting, and retained saves on the existing domain. The owner approved going live after removal of the game totals.
