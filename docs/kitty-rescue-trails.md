# Kitty Rescue storybook trails

Development branch: `codex/kitty-rescue-trails`, based on released main `313cd98`. Included in the Claw/Rescue/Maze review batch; review is required before publication.

Open `/kitty-rescue/` on a local server. The new default, Plan first, leaves a draft after drawing. Continue from its last dot, Undo a section, switch to Tap trail to drag a dot, then press Go. A soft band shows the kitten's actual clearance, and an amber marker identifies the first blocked section. Preview and Go use the same smoothed route and collision geometry. Draft history is bounded to 24 edits and stays in memory.

Quick send retains the original lift-to-walk drawing and tap-Mom interaction. The same twelve scenes, scene order, bridges, collision boundaries, hints, unlocks, two-kitten rescues, safe returns, directional kitten artwork and reunions remain. Switching Draw/Tap keeps the draft; cancelling a pointer restores its previous draft. Pause freezes activity; rotation keeps the path in world coordinates.

An original generated grass painting sits beneath the existing scene artwork and actual obstacles, with softened mowing stripes. The decorative texture adds no false bridges, paths, water or collision boundaries. The local optimized WebP is approximately 100 KiB, and the existing kitten atlas is unchanged. The display bitmap is capped at two million pixels; its existing static scene cache remains bounded. No new runtime dependency is added.

No saved-data migration, key or schema change occurs. Planning, editing, Undo, route previews and the Quick send choice never write progress. Completion/scene selection retain the version-1 contract and protection behavior. Shared sound, stickers, navigation and pause remain in use. See [saved-data contracts](saved-data.md) and the [original Rescue guide](kitty-rescue.md).

## Checks

Run these commands from the combined `codex/arcade-garden-play-batch` branch, which registers the new suites.

```sh
node tools/test_rescue_model.cjs
node tools/test_rescue_trails_model.cjs
python tools/run_tests.py rescue rescue_trails
```

The new model checks compare preview with actual Go geometry in every scene, exact Undo/point editing and bounded history. New browser coverage checks real multi-stroke drafts, draggable dots, unsafe/safe previews, Undo, natural reunions, Quick send, saved-data preservation and fit at six sizes in Chromium/WebKit. The maintained original Rescue suite explicitly selects Quick send and retains its twelve-scene gameplay assertions. Final results and screenshots appear in the [batch review](arcade-garden-play-batch.md).

Physical iPhone/iPad touch/audio and child playtesting remain unverified.
