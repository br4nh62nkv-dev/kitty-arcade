# Kitty Tower building milestones

Development branch: `codex/kitty-tower-landmarks`, from released main `732fc614`. The creative-play review batch combines Tower, Dress-Up and Color Kitty. These changes require review before publication.

Open `/kitty-tower/`. Practice is a separate, gentle option: overlapping blocks keep their full width and center on the existing tower. A complete miss retries without deleting the tower. Its best uses only `kittyarcade-kitty-tower-best-practice`. Little Builder remains the default; both original modes retain their exact released overlap rules, narrowing, perfect streaks, recovery, speeds, best keys and stickers.

Practice offers three pictured ideas: Treehouse at five floors, Rainbow house at ten, and Sky castle at twenty. Reaching the chosen height pauses for a happy picture and a deliberate Keep building or Choose mode. Continuing keeps the entire tower and cannot award the same goal again. Choose mode is also available from Pause, so continuous Practice never needs a reload to change games. Goal choice and celebration state remain in memory.

Landed blocks gain lit windows and panel seams. Every fifth sufficiently wide floor gains a tiny balcony, flag and cheering kitty, using the existing shared kitty atlas. Decoration never adds support or changes physics. A restrained landing squash finishes before the next block spawns; reduced motion makes it static. The original colorful blocks and four environments remain. The main bitmap is capped at two million pixels; at most two one-million-pixel scenery images are cached.

## Verification

Run new suites from the combined `codex/arcade-creative-play-batch` branch, which registers them:

```sh
node tools/test_tower_model.cjs
node tools/test_tower_landmarks_model.cjs
python tools/run_tests.py tower tower_landmarks
```

The model comparison uses the actual [released fixture](../tools/fixtures/tower-v1/README.md) to check original overlap results across widths, offsets and streaks, plus complete sixty-floor simulations. Practice retains width through eighty imperfect landings and retries a complete miss; 60/120Hz states match. Browser checks include actual five-floor Practice sessions, all three pictured goals, continuation, keyboard play, pause, separate saves, original records, six viewport sizes in both engines, visible decoration, bitmap budgets, asset errors and old Tower regressions.

Final counts and screenshots are in the [creative-play batch review](arcade-creative-play-batch.md). Physical iPhone/iPad touch, rotation, real audio and child playtesting remain additional checks.
