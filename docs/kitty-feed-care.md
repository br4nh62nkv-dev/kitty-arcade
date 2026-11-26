# Feed the Kitty: Pip’s cozy corner

The previous game paired a kitty portrait with three food-choice buttons. The new default activity puts a full kitten in a sunlit feeding nook and lets children prepare a meal, serve it, pour fresh water, and brush Pip. The original challenge remains one tap away as **Quick game**, with its original logic, art, records and stickers.

## Play

- Choose any of six familiar foods. Picture meals suggest a food; alternatives are always welcome. Free play hides the suggestion.
- Hold the scoop over the big bowl to gradually fill it. Add a scoop is a four-tap/keyboard alternative. Food stays inside the bowl and behind its front rim.
- Serve Pip when the bowl is full. The kitten lowers its head, eats, and leaves an empty bowl. Meals count only after serving finishes.
- Hold the jug over the blue bowl to pour fresh water; the water level rises inside the bowl. Pour water also works through four taps.
- Stroke across Pip to brush; progress depends on the distance actually crossing the kitten. A little brush offers an equivalent five-tap alternative.
- A happy finish offers another care moment. There is no timer, punishment for food choices, offline hunger, or lost progress.

Large controls, semantic pictured choices, visible focus, and Tab/Enter/Space alternatives support mouse, keyboard and touch. P or Escape pauses; Escape closes Help. Backgrounding or losing focus pauses the activity and saves committed progress. Multitouch/cancel/resize ends an active tool contact safely.

## Artwork and performance

Original generated artwork supplies the detailed sunlit room and matching sitting/eating kitten poses. Existing kitty portraits and food SVGs are retained in the original quick game. New food pieces, ceramic bowls, tools and care icons are drawn locally with Canvas/SVG; no emoji or external runtime assets are introduced.

The room is a static CSS layer. Animated artwork paints at up to 30fps, while held-tool progress uses bounded elapsed time independent of rendering rate. Reduced motion removes bobbing, drifting hearts, moving water rings and tool particles. Canvas rendering has a fallback for older browsers without roundRect. There are no runtime packages or build step.

![Cozy feeding nook on desktop](kitty-feed-care-screenshots/desktop-choose.webp)

![Pip eating from the bowl](kitty-feed-care-screenshots/desktop-eating.webp)

![Phone care completion](kitty-feed-care-screenshots/phone-happy.webp)

<img src="kitty-feed-care-screenshots/phone-scooping.webp" width="230" alt="Scoop filling food inside the bowl"> <img src="kitty-feed-care-screenshots/phone-pouring.webp" width="230" alt="Pouring fresh water into the blue bowl"> <img src="kitty-feed-care-screenshots/phone-brushing.webp" width="230" alt="Brushing Pip with a real stroke">

## Saved data and existing functionality

The new care activity writes only `kittyarcade-kitty-feed-care-v1`, through a bounded, validated schema. Partial scoop/water/brush progress and food discoveries survive reload. Interrupted serving waits with a full bowl for deliberate Serve, preventing duplicate meals. Future schemas remain byte-exact, and denied/quota-limited storage leaves play available. The new record is under 400 characters and contains no image data.

Quick game is at `kitty-feed/quick.html`; its original inline game JavaScript is byte-identical. It uses the same original `kittyFeed_best_wrongs` and `kittyFeed_best_time` keys. Cozy care never rewrites these or other game records. After five actual care meals, the shared helper can award the existing feed stickers. The homepage keeps the original feed ID, cover, category and route, with a description of the new activity. See [saved-data contracts](saved-data.md).

## Review locally

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open `http://127.0.0.1:8770/kitty-feed/`. Quick game returns to the new activity through Cozy care. This branch starts independently from main `f704996`; it does not contain the separate controls/progress branch. Both touch README, saved-data documentation and test registration, so retain both additions during an approved integration. No merge or hosting publication is included.

## Checks

```sh
node tools/test_feed_care_model.cjs
python tools/run_tests.py feed_care phase1 phase2
```

The model suite covers genuine path intersections, bounded tools, single completion, pause, timing equivalence at 60/120Hz, partial records, interrupted servings, unknown/future data, nonfinite input and bounded long play. Browser checks cover eight phone/tablet/desktop sizes in Chromium and WebKit, real held tools and brushing, keyboard alternatives, all six meals, stickers, exact unrelated-data preservation, legacy quick-game records, interrupted/reloaded activities, reduced motion, older Canvas API, and denied/quota storage. Original challenge assertions still run against its preserved quick-game route; none were removed. Results on the reviewed implementation:

| Check | Result |
| --- | --- |
| `node tools/test_feed_care_model.cjs` | 13/13 |
| `python tools/run_tests.py feed_care` | 200/200 Chromium/WebKit checks |
| `kid_safe` | 110/110 |
| `homepage` | 382/382 |
| Original `phase1` / `phase2` checks | 303/303 and 242/242 |
| Responsive review | Eight phone/tablet/desktop sizes, including 320px portrait and short landscape |

The retained quick game also fits 320px phones. Its original game JavaScript remains byte-identical; only navigation and the smallest-screen food tray styling change.

Physical iPhone/iPad Safari gestures, audio and child playtesting remain additional checks before release.
