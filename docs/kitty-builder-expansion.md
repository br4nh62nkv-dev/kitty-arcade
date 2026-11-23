# Kitty Builder: bigger garden and building pieces

This phase expands the isometric Builder in response to playtesting. It is on `codex/kitty-builder-expansion`, with the reviewed camera/orientation prototype from PR #9 as its dependency. The branch was created from current main `5e72e4c` and advanced to the reviewed prototype before expansion work. With express owner approval, this phase is published to the existing owner-only private playtest. The public website and GitHub main remain unchanged.

## Private publication

[Open the expanded garden](https://kitty-tower-playtest-61f2fac.ben-jenkins44.chatgpt.site/kitty-builder-isometric/index.html). The [original 2D Builder](https://kitty-tower-playtest-61f2fac.ben-jenkins44.chatgpt.site/kitty-builder/index.html) remains alongside it. Sign in with the owning ChatGPT account. Existing layouts load unchanged; New → Big playground example opens the new example as an undoable edit, without automatically replacing the saved garden.

Published 2026-11-16 at 00:28 UTC through Sites. Deployment `appgdep_6afa4e407200819184bf455a3bf0c54c` succeeded; saved version `appgprj_6af9ce260d608191aa4cf1e5127db735~appgver_122b03b9c0f48191aa47716c51f2b66b`. Hosted source `4e63e2b64c55ea9788683a8bd011681d7ddd0263` updates only the five experiment files from tested game commit `ce2a22b6b1610fb2a0597ac59ae2574379f055a3`. All 154 other runtime files remain byte-for-byte unchanged. All 159 packaged runtime files and hosting identity were verified against pushed source; sharing remains owner-only. Publication was verified by the successful native result and exact package checks. Authenticated hosted-browser QA was unavailable in the publishing environment.

## What changed

- **12×12 garden:** four times the building area of the 6×6 trial, with room for up to 72 pieces. Existing coordinates, IDs, gate, and flower destination stay in place.
- **Long bridge:** spans four diamonds, with a block or platform immediately beyond each end. The original two-diamond bridge remains available.
- **Raised platform:** a 2×2 wooden deck on posts. Ramps reach the top, bridges connect to its edges, and Pip can walk underneath.
- **Flowers and trees:** flower beds are walkable decorations; trees occupy a clearly marked patch that Pip walks around. They use the same local illustrated style as the garden.
- **Bigger-world camera:** zoom reaches 4×, panning reaches every corner, and Find brings a selected piece or the gate into view. Play follows Pip by default; Look and Fit release follow, and the Pip button toggles it. Turning or zooming preserves a selected piece in view.
- **Familiar editing:** preview/confirm, low-paw/high-flag ramp markers, bridge endpoints, camera-relative nudges, undo/redo, keyboard input, and the original save namespace remain. The dropdown now says **Select a placed piece**.

This remains a creative Free Build phase with one kitty and one elevated level. Slides, trampolines, extra cats, challenges, named save slots, arbitrary stacking, and additional scenes are separate future phases.

## Run and review

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/. It remains a direct experimental route outside the homepage registry; the original 2D Builder and its progress are independent.

Try New → Big playground example first. Pip travels up the original ramp and short bridge, crosses the new long bridge, and reaches the raised platform. Use the piece list to pick the platform, turn the view, and try Find. Add flowers and trees, then return to Play. To make another long bridge, place supports with four free diamonds between them, preview the bridge, and confirm only when both ends are supported.

Touch: choose a toy, tap or drag a preview, fine-tune with the large arrows, and Place/Done. Keyboard: arrows adjust, R/F turns directional pieces, Enter on the garden confirms, Escape cancels, Delete puts away, and Ctrl/Command + Z undoes. Native select navigation remains unchanged. Save is explicit; New offers an empty garden, the big example, or an earlier garden when a legacy backup exists.

The palette has two rows on phones, one row on wide screens, and a horizontally scrollable row in short landscape. Essential camera, placement, and Play controls fit the tested viewports; secondary tools may require scrolling. Find also makes distant objects selectable without precise canvas tapping.

## Saved creation preservation

The primary key remains `kittyarcade-kitty-builder-isometric-v1`; its suffix is historical. The current JSON writer is **version 2**, containing `objects:[{id,type,x,y,rot}]`. The reader accepts both the original version 1 and version 2. Version 1 records keep their original coordinates and types; loading does not write storage or move pieces.

When the owner explicitly saves an upgraded version 1 garden, its original raw JSON is first retained under **`kittyarcade-kitty-builder-isometric-backup-v1`**, if that key is absent. The earlier backup is not overwritten. If creating the backup fails, the primary record is left intact and the session remains playable. New → Restore earlier garden loads this backup as an undoable edit without automatically replacing the current save.

Version 2 supports the larger grid and new pieces; an older game build recognizes it as a future version and protects it from automatic replacement. A newer unknown version likewise requires confirmation before the expanded game overwrites it. The input cap remains 32,768 characters. Invalid types/IDs, duplicate IDs, overlap, bounds, object limits, and bridge supports are validated. The original 2D Builder, Racing, favorites, stickers, and Tower storage formats are untouched.

## Implementation and performance

The site remains buildless HTML/CSS/JavaScript with no new runtime dependencies or remote assets. The complete experimental HTML/CSS/JS totals approximately 70 KB uncompressed, 23 KB individually gzipped, plus the existing shared helpers. Construction occupies grid cells, and the surface graph distinguishes raised decks from walkable ground below them. Tree patches block ground routes; flower beds do not. The kitty moves along matched-height edges with fixed 1/120-second simulation steps and bounded catch-up. A single graph search selects the farthest reachable lookout, avoiding repeated searches for every platform tile.

Garden scenery is cached. During Play, static piece fragments use a pan-independent bitmap cache, retaining depth order around the kitty while following the camera. The bitmap budget is capped at 20 MiB and released on return to Build; zoom/rotation rebuild it. Only visible fragments are drawn. This is an allocation and rendering safeguard, not a claim of measured frame rate on physical iPhones.

## Validation

```sh
node tools/test_builder_iso_model.cjs
KITTY_ISO_CAPTURE_DEMO=1 python tools/run_tests.py builder_iso
```

The expanded suite retains regression coverage using an independent version 1 save fixture, then exercises the new default garden. It covers eight viewport sizes in Chromium and WebKit: 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Checks include every camera angle, far-corner placement, new piece placement/support rules, full save round trips, exact legacy backup and restoration, failed backup writes, unknown future records, pause/rotation, shared sound, and a full 72-piece rendering case.

The model checks cover four-direction long bridges, platform top/underside separation, scenery collision rules, expanded boundaries and object limit, unchanged version 1 layouts, version 2 round trips, deterministic 60/120 Hz movement, continuous ramp height, and bounded long play. Real iPhone/iPad Safari, physical gestures/audio, and older-device performance still need playtesting. Shared game code and the production catalog are unchanged; earlier homepage/Tower checks are recorded in the preceding prototype guide.

Results on 2026-11-16: **29/29 model checks and 724/724 browser checks passed**. The full 72-piece browser case stayed within the 20 MiB bitmap budget and released the cache when returning to Build. The optional demo records normal real-time play, not an accelerated test clock.

## Review media

![Larger garden with long bridge and platform](kitty-builder-expansion-screenshots/desktop-overview.webp)

[Phone overview](kitty-builder-expansion-screenshots/phone-overview.webp) · [Phone platform editing](kitty-builder-expansion-screenshots/phone-platform.webp) · [Pip at the far lookout](kitty-builder-expansion-screenshots/phone-lookout.webp) · [Landscape](kitty-builder-expansion-screenshots/landscape.webp) · [Editing and play demo](kitty-builder-expansion-screenshots/build-play-demo.mp4)

These artifacts are outside `deploy/` and do not add website download weight. The private publication was expressly approved; merging or releasing publicly still requires approval. After playtesting, prioritize reliable placement of combined structures and consider slides/trampolines before adding tutorial challenges or more autonomous cats.
