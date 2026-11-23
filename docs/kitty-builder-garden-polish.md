# Kitty Builder: a brighter garden and your own yarn hunt

This phase is on `codex/kitty-builder-garden-polish`, created from latest main `5e72e4c` and advanced to reviewed playground commit `742894c` before editing. Its draft review is stacked on the playground branch (PR #13). The preceding isometric, expansion, multi-story, stairs, and playground changes remain dependencies. With express owner approval, this phase is now published to the existing owner-only private playtest, Sites version 10. It remains unmerged; GitHub main and the public website are unchanged.

## Private publication

[Play the updated Builder](https://kitty-tower-playtest-61f2fac.ben-jenkins44.chatgpt.site/kitty-builder-isometric/index.html). Sign in with the owning ChatGPT account. Refresh an already-open game tab to load the updated version. Existing saved gardens stay in place; choose Yarn to make a hunt, or Let Pip play to try automatic fading.

Published 2026-11-23 at 03:39 UTC through Sites, version **10**. Deployment `appgdep_6b03b55724188191809eff92e9310899` succeeded; saved version `appgprj_6af9ce260d608191aa4cf1e5127db735~appgver_763b0773ac148191bcf37205fba5455a`. Hosted source `cb811ceda20553321dba871f003aeec9d2728496` updates only the five isometric game files from tested game commit `83217adab104600994d687ba1da19185c11631e6`. All 154 other runtime files were preserved exactly, and all 159 packaged runtime files plus hosting identity were byte-verified against pushed source. Post-publication access remains owner-only with no groups or external visitors. The successful native deployment result and package checks verify publication; fresh authenticated hosted-browser QA was unavailable in this environment and was not performed. The published source is the previously tested build.

## Play and build

Choose **Yarn** to preview a ball, then tap clear grass or a flat roof and choose **Place**. Roof taps snap to the surface. **Grass / 1 / 2 / 3** explicitly chooses the yarn floor, including the highest roof. Add up to three balls. Select a placed ball to move or put it away; the existing arrows, keyboard, Done, Cancel, Undo, and Redo work as before. Large yarn selection targets do not intercept placement of another piece when zoomed out.

**Play my hunt** uses exactly the placed goals. **Help Pip** guides Pip to the next ball and home to the basket. Colored yarn tokens show collected goals. **Again** repeats the custom layout with fresh goals. **Surprise hunt** retains the original randomized adventure. With no placed yarn, **Find the yarn** behaves as before. **Let Pip play** keeps automatic exploration of connected toys and lookouts.

Yarn can be placed before its route is built. A custom hunt starts only when every ball has a route from the gate and back; otherwise a short explanation asks for ramps or bridges. Surprise hunt remains available. Goals must stand on clear grass or a flat walkable roof, including bridge/platform roofs; slopes and trampoline pads are excluded. Removing a necessary roof, moving its foundation, covering a grass goal, duplicate goals, and a fourth ball are rejected atomically. Safely walkable grass beneath a deck is allowed.

## Seeing Pip

While playing, blocks, decks, bridges, ramps, slides, or trees that cover Pip fade automatically. The whole obstructing piece eases to 18% opacity and returns to full opacity as Pip moves clear. The current supporting floor remains solid. Detection follows Pip's height and camera direction, and accounts for trampoline lift. Reduced motion and paused camera changes resolve opacity immediately. Returning to building clears automatic fading; the existing manual story cutaway remains available.

This is visual only: geometry, physical headroom, path selection, saved positions, and picking surfaces do not change. Static piece fragments remain in the bounded 20 MiB renderer cache while their draw opacity changes.

## Visual refresh

The game keeps its lightweight local Canvas renderer. The storybook garden adds a warm paper-like sky, grass tufts and tiny daisies, a beveled island rim and layered shadows, shaded pastel blocks with inset paw details, wooden platforms with grain and knots, curved flower stems and leaves, and illustrated trees with bark, leafy canopies, and little golden fruits. The placement grid stays visible while building; playing reveals a continuous meadow. Pip gains richer fur and eyes, inner ears, blush, and a lavender bandana with a bell while keeping the builder hat and familiar silhouette. No new runtime images, fonts, dependencies, or external requests were introduced.

Cream, mint, and lilac panels, clearer tool states, improved spacing, and a full-width playing area carry the same palette through the controls. Phone and landscape layouts retain large buttons and visible essential play controls. Existing game assets, starter layouts, routes, and other games remain intact.

## Save compatibility

The storage key stays `kittyarcade-kitty-builder-isometric-v1`. Version **5** adds a `yarn` type using the existing `{id,type,x,y,rot,z}` shape. Only yarn can use `z:3`; physical pieces retain bases 0–2. Version 1/2/3/4 gardens load without coordinate, height, ID, or orientation changes. Versions 1/2 receive zero height only in memory. Earlier builds recognize version 5 as a newer protected save.

Loading, selecting, starting, completing, and replaying never write the garden. The first explicit Save after a version 4 load preserves its exact original JSON under `kittyarcade-kitty-builder-isometric-backup-v4` if absent, then saves version 5. Existing version 1/2/3 backups retain their rules. Failed backup creation leaves the primary untouched. **New garden → Restore earlier playground** is an undoable, unsaved edit; Save alone replaces the current primary record. Found yarn and automatic fading are never saved. Other games' progress and the original 2D Builder remain untouched.

## Validation and review

```sh
node tools/test_builder_iso_model.cjs
python tools/run_tests.py builder_iso
```

**79/79 model checks and 1,962/1,962 browser checks passed.** JavaScript/Python syntax and diff whitespace checks also passed. The expanded isometric suite has a 20-minute budget; the initial run reached the earlier 10-minute limit without a failed assertion, so the runner budget was extended without removing checks. New coverage includes all four yarn floors, custom and randomized hunts, roof snapping in short landscape layouts, undo/reload, route checks, exact version 4 backup/restoration and backup failure, real guided collection beneath a deck, all four camera views, easing/restoration, and unchanged simulation/storage. Existing placement, stacking, toys, camera, hidden/pause, touch, resize, legacy-save, and render-cache checks remain in the suite.

Chromium and WebKit cover 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Visual review also covers 1280×900. These are browser automation checks; physical iPhone/iPad Safari, audio unlocking, and device rotation still need a device playtest.

Eight screenshots and a 16-second real-time demo were reviewed. Review media uses a constructed garden with existing bridges, scenery, toys, stairs, and placed yarn; it does not replace the child's saved garden or any starter layout. To regenerate media, set `KITTY_ISO_CAPTURE_DEMO=1` when running the browser suite.

- [Desktop garden](kitty-builder-garden-polish-screenshots/desktop-build.webp)
- [Placing rooftop yarn](kitty-builder-garden-polish-screenshots/desktop-yarn.webp)
- [Automatic bridge fading](kitty-builder-garden-polish-screenshots/desktop-fading.webp)
- [Phone garden](kitty-builder-garden-polish-screenshots/phone-build.webp)
- [Phone roof editing](kitty-builder-garden-polish-screenshots/phone-roof.webp)
- [Phone hunt and fading](kitty-builder-garden-polish-screenshots/phone-fading.webp)
- [Landscape hunt](kitty-builder-garden-polish-screenshots/landscape.webp)
- [Tablet hunt](kitty-builder-garden-polish-screenshots/tablet.webp)
- [Real-time demo](kitty-builder-garden-polish-screenshots/build-play-demo.mp4)

For local play, run `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy` and open http://127.0.0.1:8770/kitty-builder-isometric/. Try a goal under a platform, a goal on the third roof, an unreachable roof followed by adding stairs, and a complete custom hunt. Compare camera turns while Pip is below a deck and standing on top of it. Reload a saved garden and verify the goals return with the construction.

Next playtest priority is children's understanding of the four yarn floor choices and visibility in dense gardens. Further character or scenery artwork can build on this material palette after that feedback. Further hosted updates, merging, or a public release require separate approval.
