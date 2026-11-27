# Kitty Claw plush refresh

Development branch: `codex/kitty-claw-plush`, based on released main `313cd98`. Included in the Claw/Rescue/Maze review batch; no new game changes are approved for publication.

Open `/kitty-claw/` on a local server. Practice starts with dependable aligned grabs: line up the ring, tap Drop, and collect three toys. Misses do not use up tries and held toys never randomly slip in Practice. Easy and Normal retain their original five tries, grab probabilities, random slips and separate best records. The old Normal legacy-score fallback is unchanged.

The original cabinet, glass, rail, pile, yarn, mice and fish remain. Soft fiber marks, stitched seams and golden shimmer enrich the toys. The aiming ring uses the same reachable-toy geometry as the claw. In Practice, the claw gently centers on an aligned toy as the pile settles, so edge movement cannot spoil the promised grab. Toys are cached as small local canvas sprites, physics advances at bounded 120Hz steps, and only Claw opts into the shared engine's new 800,000-pixel canvas budget. Other Classic games retain their original sizing behavior. No runtime dependency or external request is added.

My toys opens a pictured shelf of the six toy types, using the actual first collected color and cumulative counts. It is independent of the existing scores and stickers. The bounded version-1 record protects unreadable, oversized and newer records; unavailable/full storage leaves temporary collecting usable. See [saved-data contracts](saved-data.md).

Tap or hold the arrows; left/right keyboard controls work as well. A short initial nudge makes quick taps responsive. Pointer capture, cancellation, multiple contacts and pause clear held input. Native option buttons and the shelf retain their keyboard behavior without starting a round accidentally. Reduced motion keeps decoration and feedback static. Home, shelf, sound, pause and play controls fit phone portrait, short landscape, tablet and desktop.

## Checks

Run these commands from the combined `codex/arcade-garden-play-batch` branch, which registers the new suites.

```sh
node tools/test_claw_plush_model.cjs
python tools/run_tests.py claw_plush new_games classic over
```

The model checks use the actual game physics at 60/120Hz, genuine prize delivery and the original challenge probability formulas. Browser checks use real menu/arrow/Drop interactions in Chromium and WebKit at six sizes, including natural three-prize Practice finishes on phones, exact old records, pictured discoveries, reloads, protected/full storage, pause, keyboard options, targets and bounded bitmaps. Shared Classic and older Claw suites provide regression coverage. The final combined results and screenshots are recorded in the [batch review](arcade-garden-play-batch.md).

Physical iPhone/iPad touch and audio, and child playtesting, remain unverified.
