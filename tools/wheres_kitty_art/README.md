# Where's Kitty art pipeline

The three pictures (Forest Friends, Market Street, Seaside Fun) are made the same way:

1. **Color picture**: an AI image generator makes a 16:9 hand-drawn storybook scene (1280x720) with 8 small kittens and no other animals or text. Small fixes such as removing a bird are done as edits of that picture. Saved as `source/<scene>-color.jpg`.
2. **Coloring page**: the same generator turns the color picture into black-and-white line art, with the color picture as the reference (`source/<scene>-lines.jpg`). `pipeline.py` reports how well the lines line up (about 85-90% of the ink lands within 1.5 px of an edge in the color picture).
3. **Kitty masks**: Segment Anything (vit_b) cuts out each kitty from the color picture, starting from a rough box per kitty in `source/<scene>-cats.json` (plus optional `fg`/`bg` points for tricky spots). Boxes use 1024-wide coordinates.
4. **Game files** (`pipeline.py <scene>`, run inside `source/`'s folder): everything is upscaled to 1920x1080, the ink is darkened, and each kitty gets a thin ink outline. `final.webp` is the color picture with the coloring-page ink on top, so a found kitty (its mask pixels copied from `final.webp`) always matches the finished picture exactly.

Outputs: `out/<scene>-lines.webp`, `out/<scene>-final.webp`, `out/<scene>-masks.png` (pixel value = kitty number 1-8), `out/<scene>-cats.json`, and close-up checks in `checks/`. Copy the first three into `deploy/wheres-kitty/art/` and the kitty list into `deploy/wheres-kitty/search-data.js` (x,y there is the most interior point of each mask).

Setup (not committed): a Python venv with `torch torchvision segment-anything opencv-python-headless`, and the `sam_vit_b_01ec64.pth` weights in `/workspace/sam-weights/`.
Always look at every kitty close up (`catcheck.py <scene> 1 2 ...`) for patches or holes before shipping.
