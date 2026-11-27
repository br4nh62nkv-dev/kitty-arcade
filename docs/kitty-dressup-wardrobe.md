# Kitty Dress-Up wardrobe

Development branch: `codex/kitty-dressup-wardrobe`, from released main `732fc614`. Included in the creative-play review batch; review is required before publication.

Open `/kitty-dressup/`. The original kitty and every clothing image/anchor remain. A new locally generated warm wardrobe illustration supplies sunlight, wood, cabinets and a rug behind the existing stage. Its optimized WebP is approximately 92 KiB. Phone framing leaves a complete clothing row reachable while keeping all main actions visible; landscape retains the side-by-side wardrobe.

My outfits offers three pictured saved looks. Save here fills a spot, Replace deliberately updates it, and Wear opens it as an undoable outfit change. Pictures are regenerated from the original sprites, not saved as image data. Undo retains up to forty real edits, including Surprise, Take All Off, and wearing a saved look. Rainy walk, Garden party and Super kitty ideas display actual clothing pictures; choosing an idea never changes or restricts an outfit.

The original `kitty-dressup-outfit` remains a plain slot-to-item map. Loading never writes it; unknown fields stay intact, while unrecognized items are safely omitted from rendering. Unreadable primary data is protected and styling remains available for the visit. The independent `kittyarcade-kitty-dressup-wardrobe-v1` holds three compact known-item maps. Future, nested-unknown, oversized and unreadable libraries are protected. Saving rereads the library, merges other-slot changes and refuses an externally changed target. Failed writes keep earlier records intact. See [saved-data contracts](saved-data.md).

Surprise, Take All Off, Show Off, New Dance, PNG export, all categories, sound and existing sticker IDs remain. No runtime dependency is added.

## Verification

Run new suites from the combined `codex/arcade-creative-play-batch` branch:

```sh
node tools/test_wardrobe_model.cjs
python tools/run_tests.py wardrobe phase1 phase2
```

The browser suite selects every clothing item through real category/card controls and checks all rendered anchors against an independent [released metadata fixture](../tools/fixtures/dressup-v1/README.md). It also covers save/Wear/Undo/reload, optional ideas, old/unknown data, real PNG export, Show Off and rewards, phone rotation, six sizes in Chromium/WebKit, complete clothing rows, target fit, future/full storage and runtime/assets.

Final counts and screenshots appear in the [batch review](arcade-creative-play-batch.md). Physical iPhone/iPad touch/audio/download behavior and child playtesting remain unverified.
