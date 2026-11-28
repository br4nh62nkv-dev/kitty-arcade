# Paw Pong Practice and court polish

Development branch: `codex/paw-pong-practice`, from published main `cb753416`. Included in the finishing-play review batch; publication requires separate approval.

Open Classic Arcade → Paw Pong. Easy remains the default and Hard remains beside it. **Practice** adds a cooperative kitty, a wider player paddle, a slower wool ball and friendly retries. Keep the ball going together; each genuine player return earns one point, and the rally counts both players' contacts. A miss restarts the serve without taking away collected returns or ending in a seven-point loss. Pause → Quit returns to the original level choices.

Drag on the board or use Left/Right (A/D). Captured primary pointers retain the paddle during a drag; cancellation or blur releases it. Practice uses a fixed 120Hz simulation with bounded catch-up and a 240-unit speed ceiling. Five real player returns award the existing Pong sticker. Returns and longest rallies save immediately to Practice-only keys, so leaving a session retains the improvement. Invalid record values fall back to zero; quota/denied storage leaves play available.

The court keeps the original green layout and kitty faces, with felt texture, stitched paw paddles, warm edging, soft shadows and a small wool trail. Reduced motion removes the trail. The cached background is 720×960 and the display bitmap is capped at two million pixels. No image file or runtime dependency is added. Styling is scoped to Pong; the shared Classic engine remains unchanged.

Easy and Hard retain their released collision equations, paddle/ball dimensions, AI, scores, seven-point rules and separate records. An independent released-game fixture compares both complete matches against the current runtime, including timing, scores, rallies and every stored value. Practice's `kittyClassic_pong_best_practice` and `kittyClassic_pong_rally_practice` do not replace original bests or the legacy fallback. It remains exclusively in Classic Arcade. See [saved-data contracts](saved-data.md).

## Review

Run these suites from the combined `codex/arcade-finishing-play-batch` checkout:

```sh
node tools/test_pong_rally.cjs
node tools/test_pong_practice_model.cjs
python tools/run_tests.py pong_practice classic
```

The model suite covers real cooperative volleys, retained returns after misses, 60/120Hz equivalence, bounded deltas/records and exact original-match parity. Browser checks use real paddle drags (including Chromium touch events), genuine returns and a complete original Hard match, retry/pause/cancel, separate save/reload, invalid/full storage, shared mute/stickers, seven viewport sizes and both Chromium/WebKit. See the [batch review](arcade-finishing-play-batch.md) for final counts and screenshots. Physical iPhone/iPad Safari, sound output and child playtesting remain unverified.
