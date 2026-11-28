# Little parades and Classic Maze Cat practice

Two independent projects start from published main `74d75c7ab07f93926215617ed413ece4e627d0aa`, combined in `codex/arcade-companions-batch` for review. The approved [Yarn, Blocks and Invaders release is now live](classic-variety-production-release-2026-11-28.md). The owner approved production publication on 28 November 2026. Release marker: `2026-11-28-classic-companions`. PR #34 is now merged and live. See the [production record](classic-companions-production-release-2026-11-28.md) for merged source, Cloudflare deployment, public-file verification and live-browser results.

## What to try

**Kitten Parade:** open Yards. Choose Garden or the optional Starlight party, then a short goal of three, five or eight friends. Little parades wrap at the edges and safely cross their own followers. Actual fish collections grow the parade; finishing adds a completed goal and offers Next little parade. Practice has the same gentle rules with no required finish count; Finish celebrates the friends you collected. Try tight turns, pause, switch the yard, resume and reload the records. Long practice sessions cap the drawn followers at 120 for bounded rendering; the score continues counting actual collections.

The original Easy/Normal options remain the initial menu. Easy wraps at its original pace and still ends on tangling; Normal retains fences and self-collision. The original animated kitties, coats, garden, flowers, fish, controls and scores remain. Starlight adds a quiet neon grid, a luminous procession ribbon, shadows and follower lighting matching the supplied cover; choosing it changes presentation, not rules. A deliberate yard choice is remembered independently and never resets the current parade.

**Classic Maze Cat:** choose Practice in the header or the original start menu. Meet the fish is a short eight-bite introduction without a puppy. A friendly chase adds one slower puppy; Twisty paths adds more corners and a faster puppy. All three small mazes use larger cells, clear fish silhouettes and a steady blue/white-ring vulnerability cue. Fish power lasts ten seconds. A puppy bump offers a short breather at the start while retaining every collected treat; there is no lost round in Practice. Blue puppies can genuinely be chased for points. Complete all treats, try Next little maze and reload the lesson badges.

Standard retains the original four maps, three dogs, lives, tunnels, fish timing and scoring. Its score continues using the exact original unsuffixed `kittyClassic_maze_best` key. The original neon walls gain local bevels/shadows, vulnerable dogs gain an outline, and the touch arrows become stronger drawn icons. Reduced motion suppresses decorative new-mode effects and flashing vulnerability feedback. The separate children's **Kitty Maze** game is unchanged.

Start locally with `python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy`. Visit `/classic-parade/` and `/classic-maze/` or the Classic Arcade homepage. A local browser origin has separate progress from the live website.

## Pictures

![A real six-friend Starlight parade](companions-screenshots/parade-phone-party.webp)
![The original garden remains available](companions-screenshots/parade-phone-garden.webp)
![Larger beginner maze and actual fish power](companions-screenshots/maze-phone-fish-power.webp)

Additional views: [Parade yard and goal choices](companions-screenshots/parade-phone-yards.webp), [Starlight on desktop](companions-screenshots/parade-desktop-party.webp), [Parade in short landscape](companions-screenshots/parade-landscape-party.webp), [pictured practice mazes](companions-screenshots/maze-phone-lessons.webp), [practice on desktop](companions-screenshots/maze-desktop-practice.webp), [tablet practice](companions-screenshots/maze-tablet-practice.webp), and [polished original Standard](companions-screenshots/maze-desktop-standard.webp).

## Preservation and implementation

Development branches are `codex/kitten-parade-party` and `codex/maze-cat-practice`. Existing `chatgpt/color-kitty`, `chatgpt/wheres-kitty` and older Builder PRs are untouched. The homepage keeps every game ID, category, URL and cover; only the two descriptions change. Every existing image asset stays byte-exact. Both activities reuse the old kitty/puppy artwork, navigation, sound setting and sticker families. There are no new runtime images, dependencies, fonts or external requests.

Original score writers retain their original key families and fallback rules. Optional score/yard/completion records never migrate older data and write only after actual collections, completed goals or deliberate yard choices. Readers protect malformed, unknown, oversized, later and unavailable records. Writes reread the current value and retain earlier bytes on failure. Active positions, collected practice treats, turns, fish timers and effects stay in memory. See [saved-data contracts](saved-data.md).

The new models use fixed 120Hz steps with bounded catch-up. Their random streams or deterministic puppy decisions are independent of the old games. The Classic engine, its base stylesheet, existing completion library and cabinet CSS remain unchanged. The new shared activity helper is loaded only by these two pages. It supplies protected records and native dialog/focus behavior. The original simulation paths stay intact; copied released fixtures verify that explicitly. Original inspection/test hooks remain for older tests, while new browser acceptance uses only read-only snapshots and native controls.

Both canvases cap their backing bitmaps at two million pixels. The optional Starlight background is cached once at 720×960; maze wall sprites are cached at their three used sizes. Pause/hidden events stop simulation, input is released on hide/blur, and a yard change can preserve a paused parade. Native dialogs keep keyboard input inside, Escape safely leaves an active game paused, and Play immediately focuses the canvas. Essential visible controls target at least 44 CSS pixels.

## Verification

```sh
node tools/test_classic_companions_model.cjs
python tools/run_tests.py classic_companions classic phase1 phase2 arcade_progress kid_safe homepage
```

The focused model suite covers all six short objectives, natural puppy bumps and blue-puppy chases, no-tangle crossings, bounded long parades, record/tab/fault handling, connected mazes, exact 60/120Hz timing, and 7,200 frames comparing original Easy/Normal Parade and Standard Maze Cat with released source, including rewards and exact end-of-round score keys.

Browser checks use native keyboard/mouse/taps, Chromium held-touch swipes, and read-only inspection. A controlled clock advances real animation frames; it never assigns game state. Movement automation plans the next junction and reissues cleared input after a bump; all collection, completion and chase assertions use actual game events. Run graphical suites sequentially, keeping the tested page in front. Visibility tests inject a platform hidden event. Storage tests inject quota/read failures and seed future records; no user data is accessed. Full-round runs use DPR 1; the separate responsive/art review uses DPR 2 across 320×568, 375×667, 390×844, 667×375, 844×390, 768×1024, 1024×768 and 1440×900 in Chromium/WebKit.

All **26 model/rally suites** and all selected scenarios across **seven browser suites** passed across the final verification runs: **574/574 new browser checks**, **1,221 existing named checks**, and **ten Classic smoke flows**. The focused model suite passes 18 checks. Tested deploy tree: `664454ed5ae4062b8ba4687317665b0eee91aebc`. [Machine-readable results](companions-test-results.json). A WebKit desktop action timed out during concurrent screenshot work; the remaining WebKit scenarios passed sequentially without dropping assertions. The final completion-cue check uses an instrumented sound helper and does not establish audible playback. Physical iPhone/iPad Safari, audible sound, 120Hz hardware and child playtesting remain untested. These screenshots are review artifacts, not a separate hosted preview. After this review, the next roadmap phase is Builder's second kitty and cooperative toys; it has not been started here.
