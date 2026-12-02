# Kitty Arcade graphics and gameplay roadmap

Approved for development on 26 November 2026 after the collection-wide review. This is a sequence of reviewable projects, with a feature branch for each. Development approval does not authorize merging or any hosting deployment. Existing artwork, routes, saved records, and earned stickers stay compatible.

## Current phase — mobile polish and reliability

The initial improvement batches, Builder companions/missions, supplied game covers and About/contact/Ko-fi page are published. The owner confirmed actual feedback delivery after launch. Some historical review notes below describe earlier stages; they are not outstanding launch tasks.

Approved on 2 December 2026: `codex/mobile-polish-reliability`, based on main `583770e`, reviews mobile rotation, touch/navigation, interruption recovery and existing saves. See the [review guide](mobile-polish-reliability.md). This is a feature-branch review, not a publication. Physical iPhone/iPad checks remain separate from browser automation.

## Released and current review

- Controls/progress [PR #24](https://github.com/br4nh62nkv-dev/kitty-arcade/pull/24) and cozy Feed [PR #25](https://github.com/br4nh62nkv-dev/kitty-arcade/pull/25) are merged and live following express user approval. See the [production release record](controls-feed-production-release-2026-11-26.md).
- `codex/kitty-fish-catch-refresh` starts from released main `985149a`. It adds a detailed pond, relaxed net catching, fish collections and discoveries, with the original challenges and records preserved. See the [review guide](kitty-fish-catch-refresh.md). PR #26 is merged and live following user approval. See the [production record](fish-catch-production-release-2026-11-26.md).

- `codex/kitty-builder-garden-library` starts from released main `98cf956`: pictured starters, independent garden copies with earlier versions, and material/story visibility polish. See the [garden album review guide](kitty-builder-garden-library.md). PR #27 is merged and published as `2026-11-26-builder-gardens`; see the [production record](builder-gardens-production-release-2026-11-26.md). The second kitty and cooperative toys subsequently shipped in PR #35.
- `codex/kitty-racing-refresh` starts from released main `c01d1c1`: illustrated worlds, distinct scenic courses, optional Little lap, drawn UI icons, garage preservation and v7-to-v8 offline validation. See the [Racing review guide](kitty-racing-refresh.md). PR #28 is merged and live as `2026-11-27-racing-scenic`; see the [production record](racing-production-release-2026-11-27.md).
- The next batch develops `codex/kitty-claw-plush`, `codex/kitty-rescue-trails` and `codex/kitty-maze-garden` from released main `313cd98`, combined for review in `codex/arcade-garden-play-batch`. It adds dependable Practice grabs/pictured toys, editable Rescue trails/clearance previews/storybook ground, and beginner hedge Maze/held movement. See the [batch review](arcade-garden-play-batch.md). PR #29 is merged and live as `2026-11-27-garden-play`; see the [production record](garden-play-production-release-2026-11-27.md).
- `codex/kitty-tower-landmarks`, `codex/kitty-dressup-wardrobe` and `codex/color-kitty-studio` start from released main `732fc614`, combined in `codex/arcade-creative-play-batch`: independent Practice/pictured Tower goals and visible milestones, a cozy saved-look wardrobe with Undo, and beginner coloring pages/stamps with saved-paint preservation. See the [creative-play review](arcade-creative-play-batch.md). PR #30 is merged and live as `2026-11-27-creative-play`; see the [production record](creative-play-production-release-2026-11-27.md).

- The next batch starts `codex/wheres-kitty-little-search`, `codex/kitty-memory-decks` and `codex/kitty-balloon-workshop` from released main `01588ea4`, combined for review in `codex/arcade-picture-play-batch`: focused two-kitty looks and pictured clues, themed Memory decks/optional peeks, and gradual pump/release/pop balloon making. See the [picture-play review](arcade-picture-play-batch.md). PR #31 is merged and live as `2026-11-28-picture-play`; see the [production record](picture-play-production-release-2026-11-28.md).

- `codex/kitty-bakery-piping`, `codex/kitty-car-wash-garage` and `codex/paw-pong-practice` start from published main `cb753416` and combine in `codex/arcade-finishing-play-batch`: actual icing gestures and mixed-treat gift boxes, pictured garage viewing/clean reopening, and separate cooperative Practice with court polish. See the [review](arcade-finishing-play-batch.md). PR #32 is merged and live as `2026-11-28-finishing-play`; see the [production record](finishing-play-production-release-2026-11-28.md).

- `codex/yarn-breaker-picture-book`, `codex/kitty-blocks-puzzles` and `codex/kitty-invaders-voyage` start from published main `db65ed2`, combined in `codex/arcade-classic-variety-batch`: sixteen pictured replays, ten untimed placement puzzles with Undo, and a six-wave voyage with helper choices. Standard rule sets and records remain intact. See the [review guide](arcade-classic-variety-batch.md). PR #33 is merged and live as `2026-11-28-classic-variety`; see the [production record](classic-variety-production-release-2026-11-28.md).

- `codex/kitten-parade-party` and `codex/maze-cat-practice` start from published main `74d75c7`, combined for review in `codex/arcade-companions-batch`: short/no-tangle parades, optional Starlight artwork, and smaller fish/puppy lessons for Classic Maze Cat. This finishes the remaining first-pass Classic recommendations; Builder’s second-kitty/cooperative-toy project subsequently shipped in PR #35. See the [review guide](arcade-companions-batch.md). PR #34 is merged and live as `2026-11-28-classic-companions`; see the [production record](classic-companions-production-release-2026-11-28.md).

No artwork or saves on `chatgpt/color-kitty` or `chatgpt/wheres-kitty` are replaced. Older stacked Builder PRs #10–#14 remain open, but their reviewed runtime is already present on current main. Do not retarget, close, reset or merge those PRs as part of this work.

## Sequence after the first reviews

1. Fish Catch: pond setting and relaxed catching.
2. Builder: pictured simple starters, garden slots, material/visibility polish, then a second kitty and cooperative toys. The initial recovery copy is separate from the explicit finished-garden save.
3. Racing: scenery, course variety and optional short beginner races. Retain garage, Magic 8 Ball and offline support.
4. Claw and Rescue: introductory fairness and plush prizes; richer environments and editable trails.
5. Puzzle/creative content: beginner Maze and held movement; Tower transformations; saved Dress-Up outfits; Color pages/stamps; easier Where’s scenes; themed Memory decks.
6. Balloon making, Bakery piping/gift boxes, the pictured Car Wash garage and Pong Practice are live.
7. Yarn pictures, Blocks puzzles and Invaders Voyage are live. Kitten Parade party/practice and Classic Maze Cat lessons are live (PR #34). Builder’s second-kitty/shared-yarn phase is merged and live as PR #35, `2026-11-29-builder-companions`; see the [production record](builder-companions-production-release-2026-11-29.md).

Builder’s pictured-missions phase is published through PR #36: five optional pictured build-and-try ideas, gentle hints, real kitty-goal checks and an independent mission workspace. See the [review guide](kitty-builder-missions.md). It is already live; additional mission content would be a new project.

## Per-game approved recommendations

The following records retain the original audit findings and full scope; they describe the starting point before the published improvement batches. They are not a current queue of unfinished work. Further expansions require a new scoped project. Each project must include real pointer/keyboard checks, phone/tablet/desktop review, persistence round trips and relevant maintained suites. Real iPhone/iPad Safari and child playtesting remain additional release checks.

### Feed the Kitty

Priority: Major refresh - first choice.

The expressive kitty is appealing, but play is mostly choosing one of three food buttons against an empty background. A disliked choice removes an already-earned happy point; this was reproduced in the browser.

Graphics: Build a cozy feeding corner with a grounded bowl, detailed food, soft window light, and visible eating and purring reactions. Animate food arriving in the bowl and being eaten rather than disappearing from a menu.

Gameplay: Add a hands-on prepare, place, and offer loop with pictured requests and a gentle care sequence. Offer relaxed play where experimenting does not remove earned progress. Keep the existing quick food-choice challenge and its records available.

Preserve: Existing kitty artwork, quick challenge, best records, sound preference, and earned stickers.

### Kitty Fish Catch

Priority: Major refresh - second choice.

The fish and kitty assets are attractive, but they sit in a largely empty blue field. Current choices are a fish-count goal with a mistake limit and a timed challenge.

Graphics: Create an illustrated pond or dock with water depth, ripples, contact splashes, and a clearer relationship between the falling fish and the kitty. Keep moving targets large and easy to distinguish from junk.

Gameplay: Add a relaxed, timer-free mode with forgiving catches, fish collections, and pond discoveries. An optional broad drag-net interaction could add variety without demanding precise hook control. Retain the current goal and timed modes.

Preserve: Existing fish and kitty assets, both challenge modes, and their separate best records.

### Kitty Builder

Priority: High - usability before expansion.

The isometric garden already supports three stories, ready-made stairs, slides, trampolines, yarn hunts, camera controls, following Pip, and automatic fading. On phone, disabled editing controls remain visible during Play; this garden still requires explicit saving.

Graphics: Strengthen material detail, rounded edges, contact shadows, and contrast between levels. Make Pip easier to see in the focused view. Use illustrated starter previews and garden language in place of experimental wording.

Gameplay: Hide edit-only controls during phone Play. Front-load the existing simple playground starter before the complex example. Add safe autosave/recovery and pictured garden slots while retaining backups. Later, consider a second kitty and a few toys that reward building together.

Preserve: Current camera/fading behavior, all existing layouts and version-specific backups, and the separate original Builder.

### Kitty Racing

Priority: High - replay flow and scenery.

A complete phone race, steering, magic reveal, and finish were reviewed. Each start took about 6.1 seconds: a deliberate loading/fact screen followed by a countdown. The roads are readable but the scenery and shading are comparatively simple.

Graphics: Enrich the trackside landmarks, car lighting, road texture, and contact shadows while keeping hazards readable. Replace remaining emoji menu art with drawn icons. Give the existing worlds more distinct visual landmarks and course layouts.

Gameplay: Shorten or skip the repeat introduction after the first race. Offer a short beginner race alongside the existing races, and vary course objectives and corner sequences. Keep auto-acceleration, upgrades, rivals, and the Magic 8 Ball; make repeated reward reveals quicker if desired.

Preserve: Garage, permanent upgrades, existing races and magic rewards, and scoped offline-cache update behavior.

### Kitty Claw

Priority: High - fairness and toy appeal.

The cabinet, glass, rail, and prize pile already make a coherent scene. Prizes are simpler than the rich cover art. Even a successful Easy grab can randomly slip; this is a design choice rather than a broken control.

Graphics: Give toys softer plush materials, stitched details, stronger lighting, and contact shadows. Add a clear aiming shadow so children can understand exactly which toy the claw is above.

Gameplay: Make well-aligned grabs dependable in an introductory Practice or youngest-player mode, with uncertainty retained in harder play. Build an illustrated discovery shelf that celebrates the actual toys collected rather than only the score.

Preserve: Existing cabinet artwork, Easy/Normal challenge options, saved bests, and current controls.

### Kitty Rescue

Priority: Medium - world detail and path feedback.

The animated kittens and reunions are strong. Twelve handcrafted scenes already include bridges, hazards, hints, tap trails, and later two-kitten rescues; the environments look plainer than the character art.

Graphics: Add storybook garden and creek detail, textured ground, flowers, and clearer bridge/obstacle edges. Keep decorative detail away from the safe route so visual scenery agrees with collision boundaries.

Gameplay: Let children undo or edit a trail segment before sending the kitten. Show a gentle kitten-width route preview to explain tight gaps. Later scenes could introduce simple gate or bridge interactions without adding timers.

Preserve: All current scenes, gentle retries, existing drawing/tap alternatives, hints, unlocks, and reunion animation.

### Kitty Maze

Priority: Medium - beginner flow and fair records.

The clean grid is readable and hints already show upcoming moves. Two perfectly solved Small mazes required 32 and 56 steps, yet the second was compared with the first route's 32-step record. Hint and Start Over were 36px tall on phone.

Graphics: Frame the clear grid as a hedge garden or playground, with animated kitty steps and a more satisfying fish arrival. Retain strong path contrast and do not cover intersections with decoration.

Gameplay: Add a smaller beginner maze and held-direction or route-tracing input to reduce repeated taps. Introduce route efficiency or extra-step scoring alongside the existing raw step records, so different random layouts can be compared fairly. Enlarge the small utility controls.

Preserve: Existing maze sizes, raw best-step records, hints, and simple navigation.

### Kitty Tower

Priority: Medium - stronger visual rewards.

The colorful blocks, perfect-drop feedback, narrowing/recovery, height progression, and two modes form a sound core. The tower itself remains visually similar as it grows.

Graphics: Turn milestones into visible changes: tiny windows, flags, balconies, rooftop kittens, and richer themed surroundings. Add restrained landing squash and contact shadows while preserving clear block edges.

Gameplay: Offer optional no-width-loss practice for younger players and a few short pictured building goals. Make existing milestone achievements produce more visible tower transformations rather than primarily HUD feedback.

Preserve: Both existing modes, stacking physics, perfect streaks and recovery, height records, and earned stickers.

### Kitty Dress-Up

Priority: Medium - setting and saved creativity.

The kitty and clothing art are attractive. Surprise outfits, picture export, show-off animation, and multiple clothing categories already work; the room is visually sparse.

Graphics: Add a cozy wardrobe or mirror setting, soft floor shadows, and more coherent display trays for accessories. New coat variants should use the same pose and tested clothing anchors.

Gameplay: Add multiple saved outfits, Undo, and optional pictured prompts such as a rainy walk or garden party. Let children freely ignore the prompt and create their own look.

Preserve: Existing clothing, current outfit, export/show-off features, and verified accessory alignment.

### Color Kitty

Priority: Small controls pass, then new content.

The line art, fill/drawing tools, undo/redo, custom colors, zoom, saved pictures, dance, and export are established. Phone swatches and tabs measured 36px, and recent colors were 28px.

Graphics: Keep every current coloring page. Replace emoji tool icons with clear drawn tools, improve selected-tool feedback, and simplify the phone toolbar with touch targets of at least 44px.

Gameplay: Add more pages, including large-area beginner pictures, plus optional stamps or textured crayons. Retain easy fill coloring and saved artwork rather than replacing the drawing system.

Preserve: Per-template drawings, template IDs, custom colors, zoom, undo/redo, and export. Coordinate with chatgpt/color-kitty before editing.

### Where's Kitty?

Priority: Small controls pass, then easier scenes.

The detailed illustrations and color reveal are distinctive. Zoom, pan, hints, and saved discoveries already exist; all eight cats in the first scene were found and retained after reload. Phone tabs and Hint/Restart were 37-38px tall.

Graphics: Preserve the existing scenes and their reveal artwork. Improve the size and clarity of clue thumbnails and toolbar controls; use less crowded compositions for additional beginner scenes.

Gameplay: Add optional beginner scenes or focused crops with fewer, larger kittens, and more gradual pictured clues. Keep the existing dense scenes for players who enjoy a harder search.

Preserve: Scene order, found-kitty indexes, all illustrations, zoom/pan, hints, and completion reveal. Coordinate with chatgpt/wheres-kitty.

### Kitty Memory

Priority: Light polish and content.

The large photo cards are attractive and the core matching loop is clear. An Easy round was completed through actual card clicks; matching, celebration, and the best-move result worked.

Graphics: Polish card backs and frames, add a restrained tabletop setting, and normalize image scale. Keep large card targets and avoid busy decoration behind the pictures.

Gameplay: Add themed picture decks using bakery, garden, or vehicle art. Offer an optional brief preview or gentle hint after repeated misses, while leaving the straightforward matching mode intact.

Preserve: Current card art, all three pair counts, matching rules, and separate best-move records.

### Kitty Balloon Pop

Priority: Light environment polish; optional new mode.

Balloons already rise, weave, tilt, recycle, and support held-touch assistance. Calm/Floating, picture challenges, surprise effects, and friendly saved totals are present; the setting is much simpler than recent games.

Graphics: Add an illustrated picnic or garden setting, with subtle balloon reflections and satisfying burst ribbons. Keep the central target area uncluttered and respect Calm/reduced-motion settings.

Gameplay: Add a separate make-a-balloon activity: choose its color, shape, and pattern, press/hold a pump to inflate it, then release and pop it. Keep immediate Free Pop and existing challenges one tap away.

Preserve: Dynamic movement, held-touch help, Calm mode, forgiving challenges, and saved totals.

### Kitty Bakery

Priority: Light additions - retain current art direction.

The warm kitchen, detailed food, grounded ingredients, hands-on preparation, picture orders, recent creations, export, and kitty reactions make this a strong visual benchmark.

Graphics: Focus on small tactile details: icing appearing continuously under the piping tip, sprinkles landing on the treat, and subtle tray/bowl contact shadows. Keep the refreshed kitchen and ingredient placement.

Gameplay: Extend decoration with real piping gestures. Add an optional mixed-treat picnic or gift box, where children arrange, pack, and serve their creations. Build on existing orders rather than adding pressure or timers.

Preserve: All recipes, preparation gestures, frosting/toppings, recent creations, exact decoration positions, orders, and free baking.

### Kitty Car Wash

Priority: Light additions - retain current art direction.

The sunlit bay, detailed cars, local foam/paint, movable decal, export, saved styles, and reactions are strong. Coatings now match each car silhouette. Saved-style selectors do not fully show the finished customization at a glance.

Graphics: Keep the exact car-shaped masks. Add restrained water runoff, wet-floor response, and reflection polish. Show each saved design's actual paint, wheels, and decal in a garage shelf thumbnail.

Gameplay: Let children clearly choose View my finished car or Wash again when reopening a garage design. Later, add different dirt patterns or weather stories without replacing the satisfying wash sequence.

Preserve: All vehicle artwork, silhouette masks, partial wash/paint progress, three garage designs, decal placement, and picture export.

### Paw Pong

Priority: Record fix released; cooperative play and court polish in review.

The clean court, angled hits, Easy/Hard opponents, and rally counter already work. The original audit found a longest-rally write bug; the first controls/progress release corrected it. The finishing-play review adds separate cooperative Practice and a felt court, with full-match parity checks against the released standard modes.

Graphics: Improve court materials, paddle/ball shadows, and a restrained yarn trail. Keep a strong visual distinction between the ball, court, and scoring overlays.

Gameplay: First repair longest-rally persistence without changing stored key names or existing records. Later add cooperative/practice rally play and more distinctive opponent styles alongside the current matches.

Preserve: Existing scores, difficulty-specific rally keys, seven-point matches, and angled-hit controls.

### Yarn Breaker

Priority: Later Classic content pass.

Picture stages, multiple power-ups, two difficulties, and saved highest-level progress already provide variety. The graphics are readable but can feel more tactile.

Graphics: Give bricks and yarn stronger fabric detail, clearer impact/row-break effects, and readable power-up symbols. Use a subtle ball trail without filling the board with particles.

Gameplay: Let players choose or replay unlocked picture stages. Add picture packs and short optional stage goals that build on the existing power-ups rather than adding another layer of controls.

Preserve: Current stages and power-ups, difficulty-specific records, saved level progress, and readable ball physics.

### Kitty Blocks

Priority: Later Classic content pass.

Cat-faced blocks, ghost placement, Hold/Next, touch gestures, two speeds, and level progression are already present. The core board is clear.

Graphics: Improve block depth, locking feedback, and row-clear animation. Increase visual emphasis and contrast for Next/Hold on phone while keeping the stack easy to read.

Gameplay: Add optional untimed, handcrafted clear-the-row puzzles and a short training sequence. Preserve the current endless challenge; keep separate records for any new rule set.

Preserve: Ghost placement, Hold/Next, gestures, existing difficulties, and saved scores.

### Kitty Invaders

Priority: Later Classic variety pass.

Mouse formations, waves, shield drops, several difficulties, and drag-to-move with automatic firing are already implemented. The star field and repeated enemy layout are visually simple.

Graphics: Add a richer arcade or kitchen backdrop, clearer enemy/projectile silhouettes, and more legible shield feedback. Keep the play area dark and uncluttered behind incoming shots.

Gameplay: Vary formations and enemy movement, then offer a small choice of power-ups between waves. Retain the existing simple drag/fire controls rather than requiring additional on-screen buttons.

Preserve: Current difficulties, automatic firing during drag, shield behavior, waves, and saved scores.

### Maze Cat

Priority: Later Classic accessibility pass.

Pellet collection, dogs, power fish, multiple maps, lives, and score progression already form a recognizable arcade game. The whole maze makes character and vulnerability cues small on phone.

Graphics: Polish the neon maze style and distinguish the cat, dogs, and vulnerable dogs with readable shape/animation cues. Keep pellets and intersections clear at the smallest supported board size.

Gameplay: Add a slower Practice mode with fewer dogs and a brief interactive introduction to power fish. Keep the current rules as Standard, with separate practice records or no score pressure.

Preserve: Current maps, Standard score history, pellet rules, power fish, and touch/keyboard navigation.

### Kitten Parade

Priority: Later Classic goals and skins.

The animated kittens and garden are appealing. Easy already wraps at the edges, Normal has fences, and self-collision ends both. The supplied neon cover promises a stronger party atmosphere than the current yard.

Graphics: Keep the garden and add an optional neon/party skin that echoes the cover. Strengthen procession contrast and add small follower reactions and themed yards without hiding the next turn.

Gameplay: Add short collect-a-few-friends objectives or an optional no-tangle practice mode. Preserve the current Easy/Normal survival rules and length records for older players.

Preserve: User-supplied cover, animated cats, current yard, Easy wrapping, Normal fences, and saved longest parades.

### Original Kitty Builder

Priority: Preserve as a simpler companion.

The retained 2D Builder has larger, simpler construction and independent saved playgrounds. It is not the Builder linked by the current homepage card.

Graphics: Keep its existing artwork and straightforward side view. Limit changes to clarity and compatibility rather than funding a second complete visual overhaul.

Gameplay: Retain the route and saved gardens as a simpler option. Direct major new construction features toward the isometric Builder, with a clearly named link if both versions are offered to children.

Preserve: Original route, independent storage key, existing playgrounds, and original kitten/toy behavior.
