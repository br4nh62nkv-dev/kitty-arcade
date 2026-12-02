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
node tools/test_mobile_audio.cjs
python tools/run_tests.py mobile_reliability
python tools/run_tests.py racing_offline
KITTY_RACING_FIXTURE=racing-v8 python tools/run_tests.py racing_offline
python tools/test_about.py
```

The rotation suite visits the homepage and every game route in Chromium/WebKit with touch enabled, moves through 375×667 → 667×375 → 768×1024 → 1024×768 → 1440×1000 → 375×667 without reloading, checks fit, taps Home, uses browser Back, verifies seeded storage bytes and checks missing assets/uncaught errors. Additional Memory checks retain a real matched pair at all three levels while rotating. Lifecycle events are dispatched explicitly for repeatable handler checks; browser Back does not guarantee BFCache eligibility. The audio test uses a controlled context, not audible hardware output. About tests use only the local mock adapter and send no email.

Validation results and selected actual browser captures are recorded below after the checks complete.

Initial concurrent runs reached the old 600-second runner limit in the long Builder and collection-wide suites, without failing assertions. The Builder mission/companion and collection-wide rotation suites now have the same 1,200-second allowance as the other long scenario suites; Memory deck coverage has 900 seconds. Reruns retain every assertion. The final results distinguish completed engine runs from interrupted attempts. An early About run also ran out of temporary disk space; old generated screenshots were recompressed and all 256 About checks passed on rerun.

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
