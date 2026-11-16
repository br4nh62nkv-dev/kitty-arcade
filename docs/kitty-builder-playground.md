# Kitty Builder: slides, trampolines, and adjustable stairs

This phase is on `codex/kitty-builder-playground`, created from latest main `5e72e4c` and advanced to reviewed stairs/adventure commit `6a31543` before editing. Its review is stacked on PR #12, with the preceding isometric, expansion, and multi-story reviews as dependencies. With express owner approval, this phase is now published to the existing owner-only private playtest, Sites version 9. It remains unmerged; GitHub main and the public website are unchanged.

## Private publication

[Play the updated Builder](https://kitty-tower-playtest-61f2fac.ben-jenkins44.chatgpt.site/kitty-builder-isometric/index.html). Sign in with the owning ChatGPT account. Choose New garden → Playground starter to try the slide and trampoline, or choose Stairs and its height to build a climb. Existing saved gardens load in place; switching examples is undoable and Save remains explicit.

Published 2026-11-16 at 15:03 UTC through Sites, version **9**. Deployment `appgdep_6afb1b55fac08191a32c49edf370ab55` succeeded; saved version `appgprj_6af9ce260d608191aa4cf1e5127db735~appgver_8ef986630a588191ad3a2cdf5356fedb`. Hosted source `57205a5a0da728a352d33fd864f46e50d5dbd46d` updates only the five isometric game files from tested game commit `ad1ca19e41b8fb4a2d6fed310ad3c97095c12320`. All 154 other runtime files were preserved exactly, and all 159 packaged runtime files plus hosting identity were byte-verified against pushed source. Post-publication access remains owner-only with no groups or external visitors. Deployment was verified by the successful native result and package checks; authenticated hosted-browser QA was not performed.

## New playground pieces

**Slide** is a complete two-diamond piece: a ladder climbs one story, and the pink chute descends to the next landing. Its climbing/descending arrow shows the ride's direction. Pip climbs slowly, accelerates down the chute, and exits onto a clear flat landing. The slide can rotate four ways. Ground placement needs clear entry and exit diamonds; an upper-floor slide additionally needs flat support beneath every diamond and matching-height landings. Necessary foundations and landing space are protected by the usual atomic editing checks.

**Bounce** adds a trampoline. Pip makes two contained bounces, returns to the same pad, then continues exploring. The piece can stand on ground or a supported flat roof. Overhead clearance is checked to keep the bounce clear of another deck. The animation stays on its own diamond and has no launch, falling, or precision-landing requirement. Reduced motion keeps the kitty at the pad while preserving the action and feedback.

**Stairs height 1/2/3** chooses a short, medium, or tall complete staircase. Its footprint is two, four, or six diamonds; placement adds two, six, or twelve ordinary ramps/blocks. The height choice changes only the preview until Place. Turn, Cancel, Undo, and Redo retain their behavior. Each placed component remains independently editable. When another tool is selected, the numbered controls return to their familiar Build story function.

New garden → **Playground starter** opens a small creation with one-story stairs, a slide, and a trampoline. Earlier starters, examples, and restore options remain available. Changing to an example is undoable and never saves automatically.

## Using the toys

Let Pip play automatically visits reachable playground pieces alongside lookouts and the flower patch. Find the yarn retains its collection goal; tap a slide or trampoline to use it along the way. The whole slide route includes the ladder, chute, and exit, rather than stopping halfway down. Tapping a trampoline again while Pip is standing on it starts another bounce.

If a new destination is chosen during a ride or bounce, Pip completes the action and then follows the queued route. Pause freezes the exact slide or bounce state, including across camera turns and orientation changes. Camera follow, Fit, Look, zoom, and all four views remain available. Toy and yarn targets use generous tap areas, with the nearest target chosen when those areas overlap.

Slides introduce directed paths. Controlled movement and hunts require a route home, so a one-way dead end cannot strand Pip or an objective. Yarn locations exclude ramps, slides, trampolines, and obstructed surfaces. Disconnected toys remain in the creation and can be made reachable through further building; there is no timed failure.

## Local playtest

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/.

1. Choose Stairs in an empty garden. Try heights 1, 2, and 3, turn the preview, then Place. Undo and Redo the complete stamp.
2. Choose New garden → Playground starter, then Let Pip play. Watch the ladder climb, slide, and trampoline bounces.
3. Pause during a slide or bounce, turn the view, rotate the device, and resume. The action should continue from the same point.
4. Return to building and try Find the yarn. Tap the slide, then a new destination while riding; tap Bounce and choose another destination mid-bounce. Pip finishes safely before continuing.
5. Put a toy on supported roofs or try obstructing its landing/headroom. Invalid edits must leave the whole creation unchanged.
6. Save and reload the new pieces. When upgrading an earlier version 3 garden, confirm its exact backup and New → Restore earlier stairs garden. Restoration is undoable and does not replace the current save until Save garden.

## Saved creation preservation

The primary key remains `kittyarcade-kitty-builder-isometric-v1`. The version **4** writer adds only the `slide` and `trampoline` type values to the existing `{id,type,x,y,rot,z}` object shape. Stair height is a tool setting; placed stairs expand into ordinary objects. No animation state, hunt progress, or queued destination is persisted.

Versions 1/2/3 load without moving, renaming, rotating, or discarding pieces. Loading does not write storage. Before the first explicit version 4 save of a valid version 3 garden, its exact original JSON is retained under `kittyarcade-kitty-builder-isometric-backup-v3` when absent. A failed backup write leaves the primary record intact. Earlier version 1/2 backup rules remain, and existing backups are never overwritten. New → Restore earlier stairs garden loads a valid version 3 backup as an undoable edit.

Earlier version 3 builds recognize version 4 as a future record and protect it from automatic replacement. Earlier formats cannot smuggle the new toy types into their records. Unknown future saves retain the replacement confirmation. Bounds, protected cells, IDs, object count, supports, landing/headroom rules, and the 32,768-character cap remain validated. Other games and their progress are unchanged. See [saved-data documentation](saved-data.md).

## Implementation and validation

The five experimental runtime files total approximately 103 KB uncompressed / 32 KB individually gzipped, plus existing shared helpers. The game remains buildless HTML/CSS/JavaScript and Canvas with no new dependencies or external assets. The 12×12 garden, 72-piece limit, shared audio setting, celebration helper, and bounded 20 MiB Play bitmap cache remain.

Slides use matched-height ladder/chute surfaces and a directed route through the whole piece. Movement accelerates down the chute with fixed 1/120-second steps. Trampolines use a bounded, deterministic animation with a separate visual lift; construction and walking surface coordinates remain intact. Destination changes are queued during committed actions. Automatic and controlled exploration share the same validated surfaces and safe return checks.

```sh
node tools/test_builder_iso_model.cjs
KITTY_ISO_CAPTURE_DEMO=1 python tools/run_tests.py builder_iso
```

Model checks retain previous behavior and cover all stair heights in four directions, slides at all supported elevations, directional edges, clear landings and support removal, trampoline clearance, contained/repeated bounces, queued destinations, one-way dead ends, hunt completion, new save types, and 60/120 Hz equivalence. Browser checks retain the earlier regressions and exercise all height choices, atomic placement/undo/reload, new piece selection from four views, real touch interactions, mid-action pause/resize, and exact version 3 backup/restoration and failure behavior.

Chromium and WebKit viewport coverage: 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Physical iPhone/iPad Safari gestures/audio and older-device performance still need owner playtesting.

Results on 2026-11-16: **65/65 model checks and 1,720/1,720 browser checks passed**. Both engines passed the full prior regressions and the new height, toy, pause, picking, and save-preservation cases. Separate elevated-deck spot checks passed in both engines, verifying a slide climb above the first floor, a bounce on a raised pad, and a route back to the ground. Phone/desktop artwork and the 17-second real-time demo were visually reviewed. Physical-device playtesting remains outstanding.

## Review media

![Playground starter](kitty-builder-playground-screenshots/desktop-build.webp)

[Stairs height selection](kitty-builder-playground-screenshots/desktop-height.webp) · [Phone slide](kitty-builder-playground-screenshots/phone-slide.webp) · [Phone bounce](kitty-builder-playground-screenshots/phone-bounce.webp) · [Desktop bounce](kitty-builder-playground-screenshots/desktop-bounce.webp) · [Raised-floor pieces](kitty-builder-playground-screenshots/elevated-toys.webp) · [Landscape](kitty-builder-playground-screenshots/landscape.webp) · [Build and playground demo](kitty-builder-playground-screenshots/build-play-demo.mp4)

Review media is outside `deploy/` and adds no runtime download weight. This private publication was expressly approved. Merging or releasing publicly still requires express approval under [AGENTS.md](../AGENTS.md).
