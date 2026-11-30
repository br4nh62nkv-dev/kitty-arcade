# Owner-supplied game covers

Prepared 2026-11-30 on `codex/refresh-four-game-covers`, based on current main `323d5dfb3015409c1835264fa74d593c16de3b1d`. Published with owner approval from merged main `103b9fe` on 2026-11-30; see the [production record](game-covers-production-release-2026-11-30.md). The About/contact page and Ko-fi integration are separate planned work.

## Artwork

The four attached illustrations replace the corresponding homepage covers through `deploy/games.js`. No illustration was generated, redrawn or cropped. Each original 1280×960 JPEG was oriented, resized to 960×720 and encoded as WebP at quality 86. The existing responsive cards display the entire 4:3 picture. Covers load locally through the existing lazy-loading behavior; no new scripts or dependencies are needed.

| Game | New cover | Bytes |
| --- | --- | ---: |
| Kitty Bakery | `assets/covers/bakery-16ebc210.webp` | 204,152 |
| Kitty Car Wash | `assets/covers/carwash-3032c0ae.webp` | 255,438 |
| Kitty Balloon Pop | `assets/covers/balloons-26c7d1fd.webp` | 179,710 |
| Kitty Rescue | `assets/covers/rescue-df88a907.webp` | 218,396 |

Total: 857,696 bytes, approximately 57.5% smaller than the 2,015,823-byte supplied JPEGs. These four detailed pictures are larger than the earlier displayed covers (403,150 bytes combined); existing lazy loading still bounds initial requests. The older artwork remains in the repository. Distinct source-checksum filenames avoid reusing the previous URLs. [Asset provenance](cover-refresh-2026-11-30/assets.json) records source and output checksums.

Only the four `cover` fields change in the game registry. Every game ID, route, category, description and other field is unchanged. No game runtime, shared helper, storage key, save format, sound control, sticker definition, navigation or cache rule changes. The approved release sets the production version marker to `2026-11-30-game-covers`.

## Screenshots

These are actual homepage cards in disposable local browser contexts, with the four games selected as favorites to show them together. The existing catalog order is retained. This is a screenshot fixture, not a new homepage arrangement or a change to a player's favorites.

![Chromium phone: all four new covers](cover-refresh-2026-11-30/chromium-phone.webp)

![Chromium desktop: all four new covers](cover-refresh-2026-11-30/chromium-desktop.webp)

[WebKit phone](cover-refresh-2026-11-30/webkit-phone.webp) · [WebKit desktop](cover-refresh-2026-11-30/webkit-desktop.webp)

## Validation

- Existing homepage suite: **382/382 checks passed** in Chromium and WebKit. Command: `PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 KITTY_HOME_WITH_TOWER=1 python tools/run_tests.py homepage --screenshots /tmp/kitty-cover-review`.
- Additional local capture review in Chromium and WebKit at 390×844 and 1440×1000, device scale factor 2: all four exact cover paths decode at 960×720, keep 4:3 card geometry, retain their original game links and render without page errors, failed HTTP requests or horizontal overflow. Phone and desktop captures were visually inspected.
- `node --check deploy/games.js`, `git diff --check`, image decoding/dimensions and a structural comparison with main: only the four intended catalog cover fields change.

The standard suite covers six phone, landscape, tablet and desktop sizes in each engine, all catalog image loads, navigation, favorites, shared mute, sticker display, search, filters, unavailable storage and future catalog entries. No new test suite or dependency was added for this artwork-only change.

Physical iPhone/iPad Safari and child playtesting were not performed. The first test launch could not open a loopback socket under the default sandbox; the suite was rerun with network access for its disposable local server. Those preparation checks used local hosting. The later approved production release and its additional live checks are recorded separately.
