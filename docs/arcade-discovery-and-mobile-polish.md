# Game discovery and mobile polish

December 12, 2026. Review branch: `codex/arcade-discovery-and-mobile-polish`, based on current main `7646256141b1bad80bde95db7ea936be8184e597`. This work is not merged or deployed. The published release marker remains `2026-12-05-kitty-dash`.

## What players get

The growing collection is easier to explore. **Help me choose** opens a pictured suggestion with four large choices: Anything, Make something, Find & solve, and Move & play. Another idea offers a different game; **Let’s play!** follows its ordinary game link. The chooser prefers games absent from the recent list, draws from the actual registry and exhausts a topic’s suggestions before repeating. Classic games stay in their own area.

The chooser sits in the existing hero controls so a first-time phone visitor still sees game art promptly. Surprise Me, the sticker book, favorites, categories, search, game addresses and sharing icons stay available. Searching now includes each game’s description: words such as “fly”, “jump” and “path” can find games even without knowing their title. There are no new game totals in the interface.

**Your recent picks** provides real links to up to three relevant games already opened in this browser. These are shortcuts; games retain their own continue/reset behavior. The compact phone strip scrolls normally. Clearing recent picks affects only that list. Reading or exploring suggestions does not add a game to it.

Memory’s board now fits the actual available width and height, including after rotation and responsive-header reflow. Concealed card faces remain concealed in WebKit. Shared pause handlers also respond to page lifecycle interruptions, Classic/Racing release held input, and shared sound handles Safari’s interrupted audio state. These focused runtime changes come from the earlier reviewed mobile work in PR #39.

## Screenshots

| Returning player on phone | Pictured chooser on phone |
| --- | --- |
| ![Recent game shortcuts on the homepage](arcade-discovery-review/home-phone.jpg) | ![Pictured game suggestion with large topic controls](arcade-discovery-review/chooser-phone.jpg) |

![Desktop game chooser](arcade-discovery-review/chooser-desktop.jpg)

[Short landscape chooser](arcade-discovery-review/chooser-landscape.jpg) · [Memory hard board](arcade-discovery-review/memory-hard-phone.jpg) · [Real matched pair with other pictures concealed](arcade-discovery-review/memory-match-phone.jpg)

## Preservation and coordination

- All 23 current game entries, IDs, routes and covers are retained, including Kitty Dash and Jetpack Kitty. All 144 existing image/icon files are byte-identical to the starting main. Neither new runner’s game code was rewritten.
- Existing progress, artwork saves, stickers, favorite IDs, sound preference and game storage formats stay intact. [Saved-data contracts](saved-data.md) describe the new independent `kittyarcade-recent-games-v1` record: version 1, at most 12 short game IDs, with no names, visit times or device identifiers.
- Recent picks are never uploaded. Startup reads do not write. Unsupported versions, unknown fields, malformed/oversized records and unavailable storage use a visit-only fallback while preserving existing bytes. Clear recent does not clear game progress or unrelated keys. Parent and privacy pages describe this; the privacy notice remains a review draft with `noindex`.
- The new homepage assets total 17,578 bytes raw / 5,805 bytes gzip, excluding normal HTTP overhead. They use existing art, icons, registry and sound and introduce no runtime dependency or external request.
- PR #39 remains unmerged and its branch untouched. Only its reviewed mobile runtime repairs and related tests were carried forward, rather than replacing newer shared files. Original source: `8c91d9714eb67ef184fd2357ccb4b3d66b75c81e`.
- Racing’s cache and client advance together from 11 to **12** because its cached shared helpers changed. The exact canonical-index redirect repair remains in place. Offline tests install an authentic archived v7 client, preserve its open race, update through deployment-style redirects, disconnect the real origin and finish an actual offline race. Cache cleanup remains scoped to Racing. Do not publish an older cache version from PR #39 over this version.
- `chatgpt/color-kitty` and `chatgpt/wheres-kitty` remain unchanged, as do older stacked Builder PRs #10–#14. No Cloudflare setting, production file, email service or feedback inbox was changed.

## Validation

See [validation.json](arcade-discovery-review/validation.json) for commands, final results, environment and limitations. The browser checks use Chromium and WebKit, exercise actual links and browser Back, verify storage bytes and errors, and include narrow phones, landscape, tablet and desktop layouts. The mobile lifecycle probes dispatch synthetic page events; they do not establish physical iOS Back/Forward-cache behavior.

| Area | Passed |
| --- | --- |
| Discovery model / browser flows | 27 / 474 |
| Collection-wide mobile rotation, navigation and interruption | 580 |
| Maintained homepage / Memory decks | 382 / 360 |
| Racing model / redirects / real offline update and finish | 35 / 7 / 37 |
| Saved progress / kid-safe collection | 184 / 118 |
| Kitty Dash isolated / Jetpack Kitty | 148 / 102 |
| Parent/privacy / mocked About form | 364 / 256 |
| Controlled audio interruption and restored mute | 10 |

These suites total 3,084 counted assertions. Additional maintained Classic desktop/phone gameplay checks and 16 final native-dialog/fallback smoke checks passed. The latter verify the closed-panel CSS safeguard and ordinary game links when the dialog API is unavailable. The full repository default selection was not run in this pass.

The maintained homepage checks retain their first-screen art, accessibility, favorites and navigation assertions. Their registry expectations now explicitly include Tower, Dash and Jetpack. The mobile review dismisses existing welcome/orientation dialogs through their real controls before testing navigation. Racing’s older shared helpers are archived as fixtures so the historical-update checks remain meaningful; current catalog hashes are pinned to the starting main.

The mocked About check now waits for the post-send replacement token before expiring it. Previously the mock could issue its scheduled replacement after the expiry probe, making the result depend on scheduling. The expiry assertion and production feedback handler are unchanged; no real messages were sent.

Run the new checks with:

```sh
node tools/test_discovery_model.cjs
node tools/test_mobile_audio.cjs
python tools/run_tests.py discovery mobile_reliability --screenshots /tmp/kitty-discovery-review
```

Before an approved publication, playtest the chooser, recent links, Memory rotation and leaving/resuming a game on a physical iPhone and iPad. Confirm sound after backgrounding and browser Back. Physical devices, child playtesting and screen-reader testing remain additional checks. This PR neither publishes the work nor finalizes the privacy policy.
