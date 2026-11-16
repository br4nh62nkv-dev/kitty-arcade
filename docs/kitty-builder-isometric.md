# Kitty Builder: isometric experiment

This guide records the initial small prototype. The [garden expansion guide](kitty-builder-expansion.md) covers the subsequent 12×12 garden and additional building pieces on its separate feature branch.

An independent, playable 2.5D experiment on `codex/kitty-builder-isometric`, based on main `5e72e4c4e79c1140ba0b487efecc9b6a44981c6f`. It tests isometric construction before converting the larger Builder prototype. The published control revision adds quarter-turn views, zoom, panning, explicit placement previews, and orientation markers. The owner-only private playtest hosts this revision alongside the original 2D Builder. Neither Builder PR has been merged, and the public website remains unchanged.

## Private playtest

- [Isometric garden](https://kitty-tower-playtest-61f2fac.ben-jenkins44.chatgpt.site/kitty-builder-isometric/index.html)
- [Original 2D Builder](https://kitty-tower-playtest-61f2fac.ben-jenkins44.chatgpt.site/kitty-builder/index.html)

Sign in with the owning ChatGPT account. Both versions use separate save keys on the same origin; existing creations stay available in the original Builder.

Initial build published on 2026-11-15 at 20:59 UTC through Sites. Deployment `appgdep_6afa1d2bbb7c81918c9f90cc50625e59` succeeded; saved version `appgprj_6af9ce260d608191aa4cf1e5127db735~appgver_c623e1732e2c819187ebdc7822841ff4`. Hosted source commit `3dbe4a1cec2909139303de881c308c8d94f99e36` added only the five experiment files from game commit `301bfffb65ef3536222d6b754f870bdebf3dc549`.

The owner expressly approved the camera/orientation revision, published on 2026-11-15 at 21:55 UTC. Deployment `appgdep_6afa2a36e5fc8191bad58481b8ed44a4` succeeded; saved version `appgprj_6af9ce260d608191aa4cf1e5127db735~appgver_baef4f68b6248191a47d7cf5a9ce2e64`. Hosted source `a1d201f1072bbc12d40c1301310adcfd5381808a` updates only the five experiment files to tested game commit `54dd4da21ed300ca20aff1f5aa47e18de33c24b1`. All 154 other runtime files remain byte-for-byte unchanged; all 159 packaged files and hosting identity were verified against pushed source. Sharing remains owner-only, with no groups or external visitors. The existing homepage still opens the original Builder; use the direct isometric link above for the revised experiment.

The completed experiment browser checks and model checks apply to the tested game build. Publication was verified by the native successful deployment result and exact package checks. An authenticated hosted-browser check was unavailable in the publishing environment.

## Try locally

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/. This is a direct experimental route, deliberately absent from the production game registry and homepage. It has no production stickers or rewards yet. Home returns to the existing Create category.

## What to try

1. Tap **Let Pip play**. Pip climbs the golden ramp, crosses the turquoise bridge, dances at the lookout, and visits the flower patch. Return to building whenever you like.
2. Choose a block or ramp from the palette above the garden, then tap a grass diamond to preview. The four large arrow buttons adjust the preview one diamond in the direction shown on screen. **Turn piece** rotates the piece, and **Place** confirms it. A paw marks the ramp’s low end, a flag marks its high end, and the arrow shows the climb. Bridge dots mark both ends. Symmetric blocks need no turning. **Cancel** leaves the construction unchanged. Invalid previews show an outline and cannot be committed.
3. A bridge spans two diamonds, with a supporting block immediately beyond each end. Remove a bridge before moving its supports. Pieces cannot overlap or stack in this experiment. The gate and flower patch stay clear.
4. Choose **Move** and tap a piece, or use the list to select a hidden piece. Drag or use the arrows to adjust its preview; **Done** confirms the change. A released drag is still a preview, so a slip does not immediately move a piece. Arrow keys follow the current view; R/F turns the preview, Enter on the garden confirms it, Escape cancels, Delete puts away, and Ctrl/Command + Z undoes. Native select arrow keys retain their usual behavior; Tab to a button or focus the canvas for game keyboard input.
5. **Save garden** explicitly saves this experiment in this browser. **New garden** offers an empty garden or the example, with Undo available. New does not overwrite the saved design. P/Escape or Pause pauses exploration; hiding the page, losing window focus, or opening Help also pauses. Resume is explicit.
6. The curved-arrow buttons labelled **View** show all four sides, revealing pieces hidden behind others. **+ / −** change zoom. Toggle **Look**, then drag to pan; toggle it again to build. **Fit** restores the default view. Camera changes preserve the construction, pending preview, and simulation state; they do not dirty or change the saved garden. Save and Play wait until a changed preview is placed or cancelled.

Golden dots show a reachable lookout route in Build mode. Pip plans routes through connected surfaces, including ground under a bridge. Unreachable pieces stay in the garden and can be edited; there is no failure timer or penalty.

## Architecture and preservation

- Canvas rendering with an orthographic projection, height-aware picking, cached garden scenery, and depth-sorted piece fragments. Camera transforms update inverse picking, visible sides, depth order, kitty facing, and screen-relative nudge directions together. Four discrete views and bounded zoom/panning provide access without a free-orbit 3D camera. No WebGL, CDN, model downloads, build step, or new runtime dependencies.
- The complete experimental HTML/CSS/JS is approximately 57 KB uncompressed, 19 KB individually gzipped, plus the existing shared helpers. Revision query strings refresh the changed CSS and scripts without changing game routes or save keys.
- One kitty, a 6×6 garden, three part types, four orientations, and a single elevated level. The kitty has actual grid X/Y and surface Z coordinates. Graph edges connect only neighboring surfaces with matching boundary heights; ramps connect only along their slope. Movement uses fixed 1/120-second steps and bounded catch-up.
- Existing sound preferences, shared pause handling, and celebration poses are reused. Reduced motion removes walking bounce, tail sway, and dance movement while retaining necessary travel. Canvas density is capped at 2×; stationary backgrounds are cached.
- Only `kittyarcade-kitty-builder-isometric-v1` stores this experiment: `{version:1,objects:[{id,type,x,y,rot}]}`. The reader whitelists fields and validates types, IDs, bounds, overlap, and bridge support; it caps input at 32,768 characters and 18 pieces. Corrupt records fall back visibly to an example. A newer version requires confirmation before explicit replacement. Storage failures leave the session playable.
- The 2D key `kittyarcade-kitty-builder-playground-v1`, Tower records, stickers, and other game progress are preserved. There is no automatic conversion between 2D and isometric saves. Undo/redo is in memory, capped at 30 edits, and not part of the save format.
- Camera and placement drafts are session state only. Existing version 1 isometric saves load unchanged; no migration is needed. One confirmation commits a position/orientation edit as a single undoable action. Cancelled pointer gestures restore the prior preview, and Look mode cannot place pieces. The ghost of a new toy is excluded from ground picking so it cannot intercept taps aimed at another diamond.
- No shared game runtime, artwork, registry, hosting configuration, or existing game route changes. The optional `builder_iso` browser suite is not added to the default runner while the experiment remains independent.

## Review artifacts

| Build on a phone | Pip at the lookout |
| --- | --- |
| ![Phone build screen](kitty-builder-isometric-screenshots/phone-build.webp) | ![Pip on the raised block](kitty-builder-isometric-screenshots/desktop-lookout.webp) |

[Desktop build](kitty-builder-isometric-screenshots/desktop-build.webp) · [Phone preview controls](kitty-builder-isometric-screenshots/phone-preview.webp) · [Turned and zoomed view](kitty-builder-isometric-screenshots/desktop-controls.webp) · [Phone play](kitty-builder-isometric-screenshots/phone-play.webp) · [Landscape](kitty-builder-isometric-screenshots/landscape-build.webp) · [Camera, placement and play demo](kitty-builder-isometric-screenshots/build-play-demo.mp4)

The demo records normal real-time camera turning, zoom/panning, preview adjustment, piece turning and confirmation, ramp/bridge traversal, the lookout celebration, pause/resume, a flower visit, return to building, and Save. It is muted for recording. Screenshots and video are repository review artifacts; they are outside `deploy/`. To capture a new demo while running the suite, set `KITTY_ISO_CAPTURE_DEMO=1`.

## Validation

```sh
node tools/test_builder_iso_model.cjs
python tools/run_tests.py builder_iso
python tools/run_tests.py homepage tower
```

The model suite covers validation, atomic support edits, history, safe persistence, under-bridge separation, routes, four-way ramp and bridge connections, continuous surface height, 60/120 Hz equivalence, pause/catch-up, and bounded long play. Browser coverage includes Chromium and WebKit at 375×667, 390×844, 430×932, 844×390, 768×1024, and 1440×1000; actual touch taps, mouse dragging, keyboard edits, top-face picking, projection, save/reload and unrelated-data preservation, unavailable storage, future/corrupt records, natural traversal, pause/rotation, focus/visibility, cancelled drags, 44px controls, and hovered Pause contrast.

Initial validation on 2026-11-15 passed 17 model checks, 226 experiment browser checks, 382 homepage checks, and 328 Tower browser checks. The control revision additionally covers inverse transforms, camera-relative nudges, correct picking from all four views, camera/preview preservation, explicit confirmation, zoom/panned picking, and placement controls fitting in phone viewports. No shared runtime, homepage, Tower, or original 2D Builder source files were changed by this revision.

The control revision includes Chromium and WebKit coverage at 667×375 small-phone landscape and 1024×768 tablet landscape in addition to the six original viewport sizes. It also checks ramp orientation preview/confirmation/undo, all four piece rotations, low/high marker guidance, and the disabled Turn control for symmetric blocks. Fresh screenshots and the optional real-clock demo are captured from the checked revision.

Final control/orientation revision: **19/19 model checks and 492/492 browser checks passed**.

Real iPhone/iPad Safari, physical touch dragging, audio output/unlocking on Apple devices, and older-device performance remain untested. Automated WebKit is evidence about the browser engine, not a device certification. Zoom and nudge buttons reduce the need to hit tiny grid diamonds precisely; the piece list provides an alternative for selecting occluded pieces. Secondary tools may require vertical scrolling on phones; the palette, camera and preview controls fit in tested build viewports, and essential play controls stay visible while Pip explores.

## Recommendation after playtesting

Evaluate whether children can reliably distinguish grass from raised surfaces, orient ramps, place supported bridges, and use Look versus Move without confusion. Playtest the preview/confirm step and large nudge buttons before adding slides, trampolines, scenery, and more kitty interactions in small phases. Arbitrary stacking, full rigid-body physics, free camera rotation, multi-kitty avoidance, and migration of existing 2D gardens each need separate design and validation. This experiment establishes rendering, surface navigation, and usable construction controls before replacing the larger 2D prototype.
