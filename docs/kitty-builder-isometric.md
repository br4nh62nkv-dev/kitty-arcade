# Kitty Builder: isometric experiment

An independent, playable 2.5D experiment on `codex/kitty-builder-isometric`, based on main `5e72e4c4e79c1140ba0b487efecc9b6a44981c6f`. It tests whether a fixed isometric garden feels good before converting the larger Builder prototype. It has not been merged or deployed. The original 2D Builder on PR #8 and its existing private playtest remain separate.

## Try locally

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/. This is a direct experimental route, deliberately absent from the production game registry and homepage. It has no production stickers or rewards yet. Home returns to the existing Create category.

## What to try

1. Tap **Let Pip play**. Pip climbs the golden ramp, crosses the turquoise bridge, dances at the lookout, and visits the flower patch. Return to building whenever you like.
2. Choose a block or ramp, then tap a grass diamond. **Turn** changes its orientation; the arrow shows its direction. Choose **Move**, tap a piece, then drag it or tap its new location. Invalid changes leave the original construction intact.
3. A bridge spans two diamonds, with a supporting block immediately beyond each end. Remove a bridge before moving its supports. Pieces cannot overlap or stack in this experiment. The gate and flower patch stay clear.
4. Select a piece from the list if another piece hides it. Arrow keys move the selected piece along the garden axes; R/F turns it, Delete puts it away, and Ctrl/Command + Z undoes. Native select arrow keys retain their usual behavior; Tab to a button or focus the canvas for game keyboard input.
5. **Save garden** explicitly saves this experiment in this browser. **New garden** offers an empty garden or the example, with Undo available. New does not overwrite the saved design. P/Escape or Pause pauses exploration; hiding the page, losing window focus, or opening Help also pauses. Resume is explicit.

Golden dots show a reachable lookout route in Build mode. Pip plans routes through connected surfaces, including ground under a bridge. Unreachable pieces stay in the garden and can be edited; there is no failure timer or penalty.

## Architecture and preservation

- Canvas rendering with an orthographic projection, height-aware picking, cached garden scenery, and depth-sorted piece fragments. No WebGL, CDN, model downloads, build step, or new runtime dependencies. New HTML/CSS/JS totals approximately 44 KB uncompressed, 16 KB individually gzipped, in addition to the existing shared helpers.
- One kitty, a 6×6 garden, three part types, four orientations, and a single elevated level. The kitty has actual grid X/Y and surface Z coordinates. Graph edges connect only neighboring surfaces with matching boundary heights; ramps connect only along their slope. Movement uses fixed 1/120-second steps and bounded catch-up.
- Existing sound preferences, shared pause handling, and celebration poses are reused. Reduced motion removes walking bounce, tail sway, and dance movement while retaining necessary travel. Canvas density is capped at 2×; stationary backgrounds are cached.
- Only `kittyarcade-kitty-builder-isometric-v1` stores this experiment: `{version:1,objects:[{id,type,x,y,rot}]}`. The reader whitelists fields and validates types, IDs, bounds, overlap, and bridge support; it caps input at 32,768 characters and 18 pieces. Corrupt records fall back visibly to an example. A newer version requires confirmation before explicit replacement. Storage failures leave the session playable.
- The 2D key `kittyarcade-kitty-builder-playground-v1`, Tower records, stickers, and other game progress are preserved. There is no automatic conversion between 2D and isometric saves. Undo/redo is in memory, capped at 30 edits, and not part of the save format.
- No shared game runtime, artwork, registry, hosting configuration, or existing game route changes. The optional `builder_iso` browser suite is not added to the default runner while the experiment remains independent.

## Review artifacts

| Build on a phone | Pip at the lookout |
| --- | --- |
| ![Phone build screen](kitty-builder-isometric-screenshots/phone-build.webp) | ![Pip on the raised block](kitty-builder-isometric-screenshots/desktop-lookout.webp) |

[Desktop build](kitty-builder-isometric-screenshots/desktop-build.webp) · [Phone play](kitty-builder-isometric-screenshots/phone-play.webp) · [Landscape](kitty-builder-isometric-screenshots/landscape-build.webp) · [12-second editing and play demo](kitty-builder-isometric-screenshots/build-play-demo.mp4)

The demo records normal real-time editing, Undo, ramp/bridge traversal, the lookout celebration, pause/resume, a flower visit, return to building, and Save. It is muted for recording. Screenshots and video are repository review artifacts; they are outside `deploy/`.

## Validation

```sh
node tools/test_builder_iso_model.cjs
python tools/run_tests.py builder_iso
python tools/run_tests.py homepage tower
```

The model suite covers validation, atomic support edits, history, safe persistence, under-bridge separation, routes, four-way ramp and bridge connections, continuous surface height, 60/120 Hz equivalence, pause/catch-up, and bounded long play. Browser coverage includes Chromium and WebKit at 375×667, 390×844, 430×932, 844×390, 768×1024, and 1440×1000; actual touch taps, mouse dragging, keyboard edits, top-face picking, projection, save/reload and unrelated-data preservation, unavailable storage, future/corrupt records, natural traversal, pause/rotation, focus/visibility, cancelled drags, 44px controls, and hovered Pause contrast.

Validation on 2026-11-15: **17/17 model checks**, **226/226 experiment browser checks**, **382/382 homepage checks**, and **328/328 Tower browser checks passed**. The browser suites ran both Chromium and WebKit using Playwright's matching installed engines. No original 2D Builder source files were changed.

Real iPhone/iPad Safari, physical touch dragging, audio output/unlocking on Apple devices, and older-device performance remain untested. Automated WebKit is evidence about the browser engine, not a device certification. Tiny grid diamonds are harder touch targets than the surrounding controls; the piece list provides an alternative for selecting occluded pieces. Build tools may require vertical scrolling on phones; essential play controls stay visible while Pip explores.

## Recommendation after playtesting

Evaluate whether children can reliably distinguish grass from raised surfaces, orient ramps, place supported bridges, and follow Pip across depth. If the fixed view works well, improve placement assistance and touch precision first, then add slides, trampolines, scenery, and more kitty interactions in small phases. Arbitrary stacking, full rigid-body physics, free camera rotation, multi-kitty avoidance, and migration of existing 2D gardens each need separate design and validation. This experiment establishes the rendering and surface-navigation approach, rather than replacing the larger 2D prototype.
