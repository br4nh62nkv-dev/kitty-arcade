# Color Kitty beginner studio

Development branch: `codex/color-kitty-studio`, from released main `732fc614`. Included in the creative-play review batch; review is required before publication. The existing `chatgpt/color-kitty` branch remains at `7845af3`; no overlapping open PR was present when work started.

Open `/color-kitty/`. Pages opens a pictured gallery containing all three original kitties plus Garden Kitty, Balloon Kitty and Cupcake Kitty. The new pages use larger closed regions, bold outlines and simple props. They have independent IDs (`garden-kitty`, `balloon-kitty`, `cupcake-kitty`) and local SVG lines/fill masks. Every original line/mask PNG remains byte-for-byte unchanged.

Fill, Pencil, Marker, Eraser, Undo/Redo, custom colors, recent colors, zoom/pan, dancing backgrounds/moves and PNG export remain. Drawn SVG icons replace emoji tools. Stamp adds stars, hearts and flowers in the selected color; tap the stamp button again to choose a shape. Stamps and new brush marks clip to the picture mask without cropping any existing saved painting. Cancelled stamp contacts do not paint. Keyboard users can focus the picture, move a visible cursor with arrows, and press Enter/Space to color or stamp.

Only the chosen page's drawing resources load into the editor. Saved PNG restoration finishes before input is accepted; a later page choice cannot be replaced by an earlier asynchronous load. Unedited pictures are never re-encoded when switching pages or dancing. The existing `kittyarcade-color-kitty-<template>` PNG keys remain, with separate entries for each new page, and the selected-template key accepts the new IDs. Unreadable PNGs are protected from writing; full/denied storage leaves temporary coloring and picture export available. No migration or unrelated key clearing occurs. See [saved-data contracts](saved-data.md).

Edit mode reuses the canvas until something changes; decorative show rendering is capped at 30fps and stops while hidden. Reduced motion retains a static picture. Pixel canvases remain at their original page dimensions (at most 751×1000 for existing pages and 700×1000 for new ones), with the original bounded eighteen-step history.

## Verification

Run new suites from the combined `codex/arcade-creative-play-batch` branch:

```sh
node tools/test_color_studio_model.cjs
python tools/run_tests.py color_studio color_brushes phase1 phase2 arcade_progress kid_safe
```

The suite uses actual fill/stamp/erase gestures, keyboard actions, Undo/Redo, gallery selection, zoom, rotation, PNG download, dance/visibility behavior, reload, unreadable/full storage and six-size Chromium/WebKit review. Original PNG paint fixtures include pre-existing marks outside the silhouette; they must remain byte-exact while playing with new pages. The [original artwork manifest](../tools/fixtures/color-v1/README.md) verifies all original image hashes.

Final results and screenshots are in the [batch review](arcade-creative-play-batch.md). Physical iPhone/iPad touch, rotation, audio and downloads, plus child playtesting, remain additional checks.
