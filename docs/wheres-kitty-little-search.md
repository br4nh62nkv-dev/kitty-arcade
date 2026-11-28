# Where’s Kitty: Little looks

Branch `codex/wheres-kitty-little-search`, based on released main `01588ea4`. Open `/wheres-kitty/` and choose Little looks. Treehouse, Windows and Little boats each frame two larger kittens from the existing Forest, Market Street and Seaside illustrations. The same original line art, color reveal, masks and exact cat identities are reused. No original artwork is replaced and no additional image download is needed.

Tap a pictured clue or Hint for a larger kitty thumbnail; Hint again centers and circles its hiding place. Clues never count as discoveries. Real taps retain forgiving hit areas. Zoom, pan, pinch and the original single-step hints remain; a focused board also supports arrow keys and Enter/Space. Canceled contacts never find a kitty. Completing a picture colors it in, immediately under reduced motion. Stale completion callbacks cannot cover a restarted picture.

Busy pictures remains the default and keeps all original scene indexes and discoveries. Beginner finds use an independent, bounded `kittyarcade-wheres-kitty-little-v1` record. Loading does not write either record. Malformed/future beginner data and unreadable original roots are protected while this visit remains playable. An explicit beginner Restart clears only that focused view. Original completion stickers, shared sound and Home remain.

## Review

From the combined next-batch branch, run:

```sh
node tools/test_little_search_model.cjs
python tools/run_tests.py little_search arcade_progress
```

The model checks compare focused views with released coordinates and all nine original artwork hashes. Browser checks use real taps and keys, cancellation, gradual hints, complete finds, restart/reload, old records, protected/full storage, six phone/landscape/tablet/desktop sizes and both Chromium/WebKit. Final counts and pictures are recorded in the combined review guide. Physical iPhone/iPad Safari, real audio and child playtesting remain additional checks. This feature requires review before publication.
