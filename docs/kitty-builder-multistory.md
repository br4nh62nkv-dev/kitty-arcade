# Kitty Builder: three-story construction

This phase adds supported stacking to the isometric garden on `codex/kitty-builder-multistory`. The branch started from current main `5e72e4c` and advanced to the reviewed expansion `558a594` before edits. Its review depends on the larger-garden PR #10; that PR and the earlier isometric PR #9 remain separate. This phase is now included in the expressly approved private publication of the later stairs/yarn update. See the [current private playtest and release details](kitty-builder-stairs.md#private-publication). Its original review remains unmerged.

## Building and exploring

- **Three stories:** blocks stack on flat blocks or platforms. Higher ramps climb one story at a time. Higher 2×2 platforms require support beneath every diamond; bridges require matching-height supports immediately beyond both ends.
- **Clear previews:** choose a block and tap a flat roof to preview stacking. Place confirms; a fourth story is blocked. Story 1/2/3 sets the building height and fades higher pieces so lower foundations can be picked. All reveals the full creation. Green support diamonds mark valid foundations; red diamonds mark missing support.
- **Safe editing:** moving, turning, or putting away a necessary support is blocked while pieces depend on it. Remove upper pieces first. Cancellation leaves the construction unchanged; undo/redo restores complete supported layouts.
- **Real height in Play:** Pip travels through connected surfaces with matching edge heights and sufficient headroom. Buried roofs cannot be walked on, and a high block cannot be climbed from adjacent grass without a ramp. The new example climbs three ramps, crosses a third-story bridge, and reaches a rooftop platform before returning to the flower patch.
- **Roof gardens:** flowers can sit on flat blocks, platforms, and bridges. Trees stay on the ground. Existing pieces, orientation cues, camera rotation, zoom, panning, Find, and kitty follow remain available.

The garden stays 12×12 with at most 72 pieces and one exploring kitty. These are predictable supported structures, without falling/collapse physics. Ready-made stairs, movable destinations, extra cats, slides/trampolines, challenges, and named save slots are outside this phase.

## Local playtest

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/. This remains an experimental route alongside the original 2D Builder, outside the public homepage registry.

1. Choose New garden → Empty garden. Choose Block and Place it.
2. Choose Block again, tap the first block's roof, and Place. Repeat once to make a three-story stack. Try a fourth to see the limit.
3. Cancel the preview. Choose Story 1 to fade upper pieces and pick the bottom block. Put away is blocked until its upper pieces have been removed. Undo restores removed pieces.
4. Choose New garden → Three-story example, then Let Pip play. Follow Pip up the staircase and elevated bridge. Rotate/zoom while playing or paused; use Fit for the full layout and Pip to resume following.
5. Return to building. Save garden, reload, and verify the same heights. If an earlier version 1/2 garden was loaded before saving, New garden offers its retained backup as an undoable restoration.

On short landscape screens, the palette hides while adjusting a preview to keep floor, camera, and placement controls within reach. Cancel or confirm returns it. Secondary piece/save tools may require page scrolling.

## Saved gardens

The primary key remains `kittyarcade-kitty-builder-isometric-v1`; its suffix is historical. Version **3** writes `objects:[{id,type,x,y,rot,z}]`, where `z` is the piece's base height: 0, 1, or 2. A block at `z:2` has its roof at height 3. The version 3 reader requires an explicit valid `z` and checks supports, bounds, occupied volumes, IDs, object count, and protected gate/flower cells.

Original version 1 and expanded version 2 saves retain every ID, coordinate, type, and orientation, with only `z:0` added in memory. Loading never writes storage. The first explicit upgrade save keeps the exact original JSON in `kittyarcade-kitty-builder-isometric-backup-v1` or `kittyarcade-kitty-builder-isometric-backup-v2`, respectively, when that backup is absent. If creating the backup fails, the primary record stays intact. Earlier backups are not overwritten. Restoration loads an undoable edit; only Save replaces the primary record.

Unknown future versions still require explicit replacement confirmation. The input size cap remains 32,768 characters. Older experiment builds protect version 3 as a future save. The original 2D Builder, Racing, stickers, Tower scores, favorites, and other progress are unchanged. See [saved-data documentation](saved-data.md).

## Implementation and validation

The game remains local HTML/CSS/JavaScript and Canvas with no added runtime dependencies or external assets. Its five runtime files total approximately 77 KB uncompressed / 25 KB individually gzipped, plus existing shared helpers. Piece geometry, hit regions, previews, cached sprites, camera framing, and routes all use the same saved height. The surface graph filters buried or obstructed surfaces, retains ground below suitably raised decks, and uses the existing fixed 1/120-second simulation with bounded catch-up. The Play bitmap cache remains capped at 20 MiB and is released on return to Build.

```sh
node tools/test_builder_iso_model.cjs
KITTY_ISO_CAPTURE_DEMO=1 python tools/run_tests.py builder_iso
```

The model suite covers supported stacking and removal, three-story limits, all four ramp directions at each elevated level, platform/bridge support heights, headroom, roof scenery, save validation, unchanged version 1/2 fixtures, continuous traversal, and identical 60/120 Hz state. Browser checks retain the previous regression fixtures and exercise real touch stacking, floor visibility/picking, explicit confirmation, backup/restoration and write failures, exact reload round trips, third-story traversal/follow, pause/resize, and 72-piece gardens at one and three stories.

Viewport coverage in Chromium and WebKit: 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Physical iPhone/iPad Safari gestures, audio, and older-device performance still need owner playtesting; browser emulation does not establish physical-device compatibility. Shared runtime files and other games are unchanged.

Results on 2026-11-16: **43/43 model checks and 986/986 browser checks passed**. Third-story selection passed from all four camera angles at every viewport. Both browser engines preserved version 1/2 records until an explicit save, retained exact upgrade backups, and reloaded the three-story stack exactly. The full 72-piece, three-story stress garden remained below the 20 MiB bitmap budget and released the cache on return to Build. The 25-second demo records normal real-time input and traversal.

## Review media

![Three-story garden](kitty-builder-multistory-screenshots/desktop-overview.webp)

[Phone overview](kitty-builder-multistory-screenshots/phone-overview.webp) · [Lower-floor visibility](kitty-builder-multistory-screenshots/phone-cutaway.webp) · [Touch-built stack](kitty-builder-multistory-screenshots/phone-stack.webp) · [Pip on the roof](kitty-builder-multistory-screenshots/phone-rooftop.webp) · [Landscape rooftop](kitty-builder-multistory-screenshots/landscape-rooftop.webp) · [Build and exploration demo](kitty-builder-multistory-screenshots/build-play-demo.mp4)

Review artifacts stay outside `deploy/` and add no website download weight. Private publication was approved with the later stairs/yarn update. Merging or releasing publicly still requires express approval under [AGENTS.md](../AGENTS.md).
