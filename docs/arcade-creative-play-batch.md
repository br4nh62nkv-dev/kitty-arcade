# Tower, Dress-Up and Color Kitty review batch

These three projects start on independent feature branches from released main `732fc614`. `codex/arcade-creative-play-batch` combines them for one review PR. The preceding Claw/Rescue/Maze batch is [already live](garden-play-production-release-2026-11-27.md); PR #30 is approved for publication following user review. Release preparation changes only the site marker and status documentation; its production record will identify the merged source and live verification.

## What to try

- **[Kitty Tower](kitty-tower-landmarks.md):** choose Practice and a pictured building idea. Stack five, ten or twenty floors, then continue the same tower. Windows, balconies, flags and rooftop kitties appear as it grows. The original two modes and their records remain.
- **[Kitty Dress-Up](kitty-dressup-wardrobe.md):** make a look in the cozy wardrobe, Save here in My outfits, change clothes and Undo, then Wear an earlier look. Pictured ideas are optional. Surprise, Show Off, all original clothes and PNG export remain.
- **[Color Kitty](color-kitty-studio.md):** open Pages and choose a big-shape kitty. Fill a region, place colored star/heart/flower stamps, erase, Undo/Redo, zoom and make the picture dance. The original pages and drawings remain. Keyboard users can focus the picture, move with arrows and press Enter to color or stamp.

Run `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy` from this branch, then open `/kitty-tower/`, `/kitty-dressup/` or `/color-kitty/`. Local browser progress is separate from production.

## Pictures

![Tower pictured Practice goals](tower-landmark-screenshots/phone-ideas.webp)
![Windows, balconies and a cheering kitty on a growing tower](tower-landmark-screenshots/phone-building.webp)
![Reached a Tower goal with deliberate continuation](tower-landmark-screenshots/phone-goal.webp)
![Dress-Up's cozy wardrobe](wardrobe-screenshots/phone-room.webp)
![Saved outfit pictures](wardrobe-screenshots/phone-outfits.webp)
![All original and new coloring pages](color-studio-screenshots/phone-pages.webp)
![Big-shape coloring with stamps](color-studio-screenshots/phone-garden.webp)

Landscape and desktop pictures are in the individual screenshot folders. All existing clothing sprites and coloring PNGs remain; the wardrobe background is an original generated illustration optimized to approximately 92 KiB, and the beginner pages/masks are small closed-region SVG drawings. No runtime dependency is added.

## Preservation and scope

The homepage registry, covers, game IDs, shared sound setting, shared navigation/stickers and Racing's scoped worker are unchanged. Practice has its own best key; the wardrobe has an independent compact three-look library; each new coloring page has its own existing-style PNG key. Loading never migrates original records. Unedited coloring PNGs are not re-encoded when pages change. New clipped strokes retain every previously saved pixel, including older paint outside the silhouette. See [saved-data contracts](saved-data.md).

The Tower model suite compares both original modes against the actual released model, and the wardrobe browser suite compares every real clothing selection against released anchors. Original coloring assets are checked against released hashes. `chatgpt/color-kitty` remains at `7845af3`, `chatgpt/wheres-kitty` at `cf19724`; no overlapping open PR existed. Older stacked Builder PRs remain untouched.

## Verification

Reproduce the reviewed coverage with:

```sh
node tools/test_tower_model.cjs
node tools/test_tower_landmarks_model.cjs
node tools/test_wardrobe_model.cjs
node tools/test_color_studio_model.cjs
python tools/run_tests.py tower tower_landmarks wardrobe color_studio color_brushes phase1 phase2 arcade_progress kid_safe homepage
```

All selected suites passed. The browser suites ran sequentially to avoid contention in touch and animation checks.

| Verification | Result |
| --- | --- |
| Tower original model | 13/13 |
| Tower landmark model | 4/4 |
| Wardrobe model | 6/6 |
| Color studio model | 5/5 |
| Tower original browser suite | 328/328 |
| Tower landmarks, including leaving continuous Practice | 300/300 |
| Wardrobe | 500/500 |
| Color studio, including delayed page loading | 696/696 |
| Pencil, Marker, eraser and zoomed drawing follow-up | 20/20 |
| Phase 1 | 303/303 |
| Phase 2 | 242/242 |
| Shared arcade progress | 184/184 |
| Kid-safe controls | 110/110 |
| Homepage | 382/382 |

New suites use Chromium and WebKit at six phone, short-landscape, tablet and desktop sizes, with real actions, complete saves/reloads, original-data preservation, protected/full storage, PNG downloads, bounded art and missing-asset/runtime checks. Tower's original suite and model parity comparison supplement the new Practice checks. During review, Practice's misleading cut-off fragments were removed and a Choose mode exit was added to its goal and pause screens.

The first focused brush run passed 17/20 checks: WebKit rounded a tiny Pencil touch to a neighboring screen pixel while the test sampled the nominal coordinate. Inspection confirmed correct paint at the actual native pointer position. The corrected harness observes that position and checks brush widths within one raster pixel; the final run passed 20/20. Keyboard Pencil width was also corrected to match the existing touch brush.

Workspace logs: `/tmp/creative-play-final-models.log`, `/tmp/tower-landmarks-original-browser.log`, `/tmp/creative-play-regression.log`, and `/tmp/creative-play-final2.log`. Full-resolution review captures are in `/workspace/creative-play-regression/`, `/workspace/tower-landmarks-original-review/`, and `/workspace/creative-play-final2/`; the optimized pictures above are committed for durable PR review. These workspace-only artifacts are not deployed.

Physical iPhone/iPad Safari touch/rotation, real sound output and picture-download behavior remain unverified. Child playtesting would help assess Practice pacing, the pictured ideas, clothing-tray comfort and the new coloring regions.
