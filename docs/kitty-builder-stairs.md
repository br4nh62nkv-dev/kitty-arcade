# Kitty Builder: ready-made stairs and a yarn adventure

This phase is on `codex/kitty-builder-stairs`, created from current main `5e72e4c` and advanced to multi-story commit `a323d56` before editing. Its review is stacked on multi-story PR #11, which depends on the expansion and isometric reviews. Existing branches remain independent. With express owner approval, this phase and its preceding multi-story changes are now published to the existing owner-only private playtest. It remains unmerged; GitHub main and the public website are unchanged.

For the current private playtest with slides, trampolines, adjustable stairs, and version 4 saves, see the [playground phase](kitty-builder-playground.md#private-publication). The publication below records this earlier phase.

## Private publication

[Play the updated Builder](https://kitty-tower-playtest-61f2fac.ben-jenkins44.chatgpt.site/kitty-builder-isometric/index.html). Sign in with the owning ChatGPT account. Existing gardens load in place; New garden → Stairs starter opens the smaller introduction as an undoable edit. Try Stairs to build a complete climb or Find the yarn to guide Pip. Save remains explicit. The original 2D Builder remains alongside this experiment.

Published 2026-11-16 at 04:17 UTC through Sites, version **8**. Deployment `appgdep_6afa83ba71b081918dd1db50acbd8bd7` succeeded; saved version `appgprj_6af9ce260d608191aa4cf1e5127db735~appgver_2ec87cef043c8191887e0ca5d44a1648`. Hosted source `70a050a0d2cc40a2f5908018317585216f311e0a` updates only the five isometric game files from tested game commit `fe19849714063c04003fb3307b7bf7ee8de6bdd2`. All 154 other runtime files were preserved exactly, and all 159 packaged runtime files plus hosting identity were byte-verified against pushed source. Post-publication sharing remains owner-only with no groups or external visitors. Publication was verified by the successful native result and package checks; authenticated hosted-browser QA was unavailable in the publishing environment.

## King Boo review and adaptation

Reviewed King Boo's official Steam description, store screenshots, and developer announcements on 2026-11-16. This is a review of those published materials; the Steam desktop game was not installed or playtested here.

The [Steam description](https://store.steampowered.com/app/1778210/King_Boo/) emphasizes colorful isometric exploration, collecting a small set of items, varied pickup locations, and simple low-stress play for young children. The developer's [accessibility update](https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/5035620387707315337) describes protected edges and guidance to nearby pickups. The [version 2.0 announcement](https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/4224936849670169289) discusses a smaller introduction and overview navigation aids.

These observations led to the following Kitty Builder choices:

| Useful design idea | Adaptation in this phase |
| --- | --- |
| A small, understandable collecting goal | Optional Find the yarn: collect the reachable yarn balls and return to Pip's basket. |
| Fresh reasons to explore | New pickup locations each hunt, including a reachable high roof when one exists. No construction is moved or randomized. |
| Simple movement with forgiving edges | Tap a yarn ball or diamond and Pip follows a valid surface route. There are no falls, timed failures, or jumping requirements. |
| Navigation help | Help Pip draws a golden route and walks to the next pickup, then home. Existing Fit, rotate, zoom, Look, and Pip follow remain available. |
| A gentle introduction | Optional Stairs starter: one complete climb in a small, readable example before trying a busy creation. |

The three-story construction system remains the creative center of this game. Progress never locks building pieces or requires a hunt. Kitty artwork, yarn, basket, UI, and garden geometry use the existing local drawing style; no King Boo assets, character, levels, or code are included.

## Ready-made stairs

Choose **Stairs**, preview its position and direction, and tap **Place**. It builds a six-diamond staircase from the ground to story three, including its flat landings and all necessary foundations. The paw/flag and climbing arrow show its direction. Turn rotates the whole preview; Cancel changes nothing.

The placement adds twelve ordinary blocks/ramps as one history action. One Undo removes the complete stamp; Redo restores it. Afterwards, each component can be selected and edited as before. The usual support checks protect dependent pieces. A blocked footprint, protected gate/flower patch, garden edge, or insufficient room under the 72-piece limit rejects the entire stamp without partially placing it. Story controls are disabled while previewing the ground-based staircase; other pieces retain normal floor selection.

New garden offers **Stairs starter** alongside the empty garden, full example, and available earlier-save restorations. Loading an example is undoable and does not save automatically.

## Find the yarn

The **Find the yarn** button starts a separate play session in the current creation. **Let Pip play** still starts the original automatic exploration.

- Tap a visible yarn ball or a walkable diamond to choose a destination. Pip walks over connected ground, ramps, bridges, and roofs at their actual heights. Retargeting mid-step finishes the current segment before changing route, without teleporting or snapping height.
- Three yarn balls are chosen from reachable flat surfaces when enough destinations exist. The first comes from the highest reachable roof; the rest favor visual separation in all four views. None are placed on ramps or beneath an obstructing higher piece. A very restricted garden can offer fewer; an isolated gate explains that a path is needed and disables guidance.
- Yarn targets have a 44-pixel tap area and use the actual drawn yarn position, including its gentle bob. Height-aware surface selection handles diamonds independently of the static render cache. Reduced motion removes the bob.
- **Help Pip** guides the kitty to the nearest remaining yarn along the golden dots. After collecting everything, it guides Pip home. The basket fills, the shared celebration plays, and **Again** starts a fresh hunt in the same garden. Help exits Look mode and resumes following Pip.
- Fit gives an overview, and Pip resumes follow. View/zoom remain usable while paused. Pausing, hiding the page, or opening Help freezes traversal. Help Pip is disabled while paused.
- With the garden focused, arrow keys choose a connected adjacent diamond relative to the camera. Enter requests Help Pip; P/Escape pauses. Native select navigation and building controls retain their behavior.

There is no countdown, falling, combat, or required score. Collection stays in memory and resets on a new hunt. Returning to building restores the same creation; only an explicit Save garden writes it. On short landscape screens, the hunt uses the full width and hides the heading and secondary piece tools to keep the stage and essential controls usable.

## Run and review

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/.

1. Choose New garden → Empty garden, then Stairs. Turn the preview, Place, Undo, and Redo.
2. Try a blocked or out-of-bounds stamp and verify that nothing is partly placed.
3. Save and reload. Select an individual ramp or foundation; its normal support rules still apply.
4. Choose New garden → Stairs starter, then Find the yarn. Tap the rooftop yarn, watch Pip climb, and use Help Pip for the remaining pickups and the return home.
5. Try Fit, Look, all four views, pause/resume, and Again. Return to building, then Let Pip play to check the familiar automatic mode.

## Preservation and implementation

No format migration or new key is needed: stairs save as ordinary version 3 block/ramp objects. An independent version 3 fixture supplements the earlier version 1/2 regression fixtures. Earlier saves remain byte-for-byte intact until an explicit save, with the existing upgrade backups/restorations retained. Hunt locations, movement targets, and completion never enter storage. The original 2D Builder, shared runtime, artwork, homepage registry, and other game progress are unchanged.

The site remains buildless HTML/CSS/JavaScript and Canvas, with no new runtime dependency or remote request. The five experimental runtime files total approximately 90 KB uncompressed / 29 KB individually gzipped, plus existing shared helpers. Hunt movement reuses the existing fixed 1/120-second simulation, surface graph, pause behavior, camera, sound preference, and shared celebration. It uses a separate controlled simulation; automatic exploration keeps its original arrival behavior. The 20 MiB static bitmap budget remains in effect. Destination selection works from projected surfaces rather than requiring full redraws of cached pieces for hit testing.

## Validation

```sh
node tools/test_builder_iso_model.cjs
KITTY_ISO_CAPTURE_DEMO=1 python tools/run_tests.py builder_iso
```

The model suite covers all previous construction/navigation behavior plus staircase support and four-way orientation, atomic invalid placement and history, compatible saves, reachable randomized objectives, safe mid-ramp retargeting, guided completion, isolated gates, and 60/120 Hz equivalence. Browser checks retain the prior regressions and exercise real touch on the visible rooftop yarn, whole-stamp confirmation/history/reload, four-view pickup selection, pause/camera/keyboard behavior, a complete assisted adventure, replay, and unchanged saved bytes.

Viewport coverage in Chromium and WebKit: 375×667, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, and 1440×1000. Physical iPhone/iPad Safari gestures/audio and older-device performance remain for owner playtesting.

Results on 2026-11-16: **53/53 model checks and 1,306/1,306 browser checks passed**. All four camera views selected the visible yarn targets at the correct heights across all eight viewports in both engines. The complete adventure, keyboard ramp traversal, old-save preservation, and the original automatic mode passed. The previous version 3 reader also loaded a newly stamped staircase exactly in a separate compatibility check. Phone/desktop screenshots and the 41-second real-time demo were visually reviewed. Existing 72-piece cache and save-failure regressions remain included.

## Review media

![Ready-made stairs](kitty-builder-stairs-screenshots/desktop-build.webp)

[Phone staircase preview](kitty-builder-stairs-screenshots/phone-preview.webp) · [Small starter](kitty-builder-stairs-screenshots/phone-starter.webp) · [Desktop hunt](kitty-builder-stairs-screenshots/desktop-hunt.webp) · [Yarn hunt overview](kitty-builder-stairs-screenshots/phone-hunt.webp) · [Rooftop collection](kitty-builder-stairs-screenshots/phone-roof.webp) · [Completion](kitty-builder-stairs-screenshots/phone-complete.webp) · [Build and adventure demo](kitty-builder-stairs-screenshots/build-play-demo.mp4)

Review media stays outside `deploy/` and adds no runtime download weight. This private publication was expressly approved. Merging or releasing publicly still requires approval.
