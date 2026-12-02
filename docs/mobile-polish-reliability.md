# Mobile polish and reliability

Feature branch `codex/mobile-polish-reliability`, from main `583770ea2df04b389f97005957c89a08dacea1e2`. Approved scope: mobile usability, rotation, interruption recovery and existing progress. No merge or deployment is included.

## Reproduced issues and changes

- Memory's board uses content-box sizing with a 5px decorative border on each side. The height calculation omitted that border, causing 9–10px of unwanted page scrolling at tested portrait sizes in Chromium. The calculation now includes both border widths and the actual safe-area-aware body padding. A later full-deck WebKit check also reproduced an old-width grid after rotating from a wide screen. The app can now shrink below the previous grid width, sizing is bounded to the viewport, and actual layout/visual-viewport changes trigger recalculation. Cards, artwork, deck choice, matches and all records stay intact through rotation.
- WebKit browser captures also exposed unturned Memory faces despite their model state. Explicit face opacity now keeps hidden pictures concealed and reveals only flipped/matched/preview cards, retaining the existing flip transforms and artwork. The rotation regression checks actual conceal/reveal styles as well as card bounds and a retained matched pair.
- The sound helper only resumed `suspended` audio. Safari also exposes `interrupted` after calls or audio-session changes. Interaction and sound requests now attempt recovery from either state, keeping the existing mute preference and rejected-resume handling. A controlled audio regression fails on the released helper and passes with this fix; it is not proof of physical Safari behavior.
- Cached history restoration can miss a mute setting change on another page. A persisted `pageshow` rereads the shared setting and refreshes buttons/listeners without creating or unlocking audio. Unavailable storage retains the current session choice.
- Shared Pause, Classic and Racing handlers now pause on `pagehide` and persisted `pageshow`, covering cases without an ordinary blur/visibility sequence. Returning waits for explicit Resume. Classic also releases held keys/button highlights on departure. Existing hidden/blur handlers remain.

No storage keys, schemas, artwork, routes, homepage registry entries or game rules change. Color's horizontal palette and Dress-Up's scrolling accessory trays remain intentionally scrollable. The original 2D Builder is included in the page review.

## Offline preservation

Racing precaches the shared sound/UI helpers, so its cache and client marker advance together to `kitty-racing-v9`/9. Cleanup remains restricted to `kitty-racing-` caches. New v8 source fixtures retain the exact released main files and checksums; the v7 fixture now also retains the original shared helpers instead of accidentally using new ones. Both update flows must preserve an open race, garage/unrelated data/caches and finish a real short race offline after deliberate reload.

## Checks

Use the pinned Playwright setup in README. In this Cloud environment:

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
python tools/test_runner_cleanup.py
node tools/test_mobile_audio.cjs
python tools/run_tests.py mobile_reliability
python tools/run_tests.py builder_missions builder_companions classic_companions classic_variety
python tools/run_tests.py racing_offline
KITTY_RACING_FIXTURE=racing-v8 python tools/run_tests.py racing_offline
python tools/test_about.py
```

The rotation suite visits the homepage and every game route in Chromium/WebKit with touch enabled, moves through 375×667 → 667×375 → 768×1024 → 1024×768 → 1440×1000 → 375×667 without reloading, checks fit, taps Home, uses browser Back, verifies seeded storage bytes and checks missing assets/uncaught errors. Additional Memory checks retain a real matched pair at all three levels while rotating. Lifecycle events are dispatched explicitly for repeatable handler checks; browser Back does not guarantee BFCache eligibility. The audio test uses a controlled context, not audible hardware output. About tests use only the local mock adapter and send no email.

Completed checks: **540/540** mobile reliability assertions in Chromium/WebKit, **10/10** controlled audio checks, **4/4** POSIX runner checks, **256/256** local About checks, and **32/32** offline checks for each released v7/v8 client upgrading to v9. The maintained `kid_safe`, `phase1`, `phase2`, `new_games`, `yarn_breaker`, `classic`, `over`, `homepage`, `arcade_progress` and `racing_offline` suites passed. The additional Bakery piping suite passed **402/402** checks. The directly affected Memory deck suite passed **360/360** assertions on an isolated rerun after resource cleanup.

The four previously incomplete scenario suites now pass in full, in both engines, after sequential isolated runs and the test-clock setup correction:

| Suite | Passed |
| --- | --- |
| [builder_missions](mobile-polish-review/builder_missions-results.json) | 831/831 |
| [builder_companions](mobile-polish-review/builder_companions-results.json) | 552/552 |
| [classic_companions](mobile-polish-review/classic_companions-results.json) | 594/594 |
| [classic_variety](mobile-polish-review/classic_variety-results.json) | 670/670 |

The Builder helpers now pause the simulated clock safely in the future on the blank page before loading the game. This removes the race with a 100ms target on a busy host; every existing gameplay, preservation and layout assertion remains. All previously reported automated gaps are closed. Physical-device and child playtests below remain unperformed.

[Machine-readable validation](mobile-polish-review/validation.json) · [All rotation measurements](mobile-polish-review/rotation-results.json)

![WebKit hard deck on a narrow phone](mobile-polish-review/webkit-memory-hard-375.jpg)
![A real pair revealed while remaining pictures stay concealed](mobile-polish-review/webkit-memory-match-375.jpg)
![WebKit hard deck after landscape rotation](mobile-polish-review/webkit-memory-hard-667.jpg)
![Existing Builder desktop layout preserved](mobile-polish-review/chromium-builder-1440.jpg)

Initial concurrent runs reached the old 600-second runner limit in the long Builder and collection-wide suites, without failing assertions. The Builder mission/companion and collection-wide rotation suites now have the same 1,200-second allowance as the other long scenario suites; Memory deck coverage has 900 seconds. Reruns retain every assertion. Timeouts had left test browser descendants running and competing for resources. These task-owned processes were stopped; the runner now isolates POSIX suites and terminates their owned process groups on timeout, including detached browser sessions. A real parent/detached-descendant integration check verifies cleanup. The initial interrupted attempts are retained as history in the validation JSON; the complete isolated follow-up results supersede them. An early About run also ran out of temporary disk space; old generated screenshots were recompressed and all 256 About checks passed on rerun.

## Physical iPhone/iPad review before publication

These checks require real devices and remain unperformed here:

- On a small iPhone and an iPad, start play, rotate both ways and return to portrait. Essential controls should remain reachable, with no clipped board or unintended page scrolling.
- Test real finger holds/drags in Racing, Car Wash, Bakery, Color and Builder; rotate during a hold and verify releasing never leaves a tool/steering active.
- Switch apps or lock the screen mid-game, return and deliberately Resume. Timed gameplay should stay paused and prior progress should remain.
- Interrupt sound with a call/audio-session change, then tap a game control. Check sound returns when enabled and stays silent when muted.
- Change sound on the homepage, use browser Back, and verify the restored game's sound button agrees.
- Reload saved creations/gardens/stickers and confirm they reopen. Test Racing's Home Screen/offline update without losing the garage.
- Complete the live grown-up feedback flow with the touch keyboard and genuine verification only when a delivery test is wanted; no new email was sent in this phase.

A short child playtest should also confirm that Pause/Resume and returning Home are understandable without adult prompting. Automation does not establish those findings.
