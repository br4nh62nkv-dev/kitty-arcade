# Changelog

## 2026-12-12 — Approved discovery/mobile publication preparation

- Owner approved PR #44 for production. Prepared release marker `2026-12-12-discovery-mobile` on the feature branch; reviewed gameplay, artwork and saves are unchanged. Racing cache/client remain 12.
- Merge and exact-source production deployment are authorized. Live verification will be recorded separately.

## 2026-12-12 — Game discovery and mobile polish (unpublished)

- Added a pictured “Help me choose” dialog with creative, puzzle and action suggestions, deliberate Play links and different ideas before repeating. Classic remains separate; existing cover art and homepage filters, favorites, Surprise Me and stickers remain available.
- Added optional device-local recent picks and description search. The new bounded recent list contains only game IDs, writes only when a game is opened, protects unrecognized records and can be cleared without deleting progress, favorites or stickers. Updated parent/privacy information to describe it.
- Brought the reviewed PR #39 mobile runtime repairs forward onto current main: responsive Memory cards with concealed faces in WebKit, safer interruption pause/input handling and Safari sound recovery. Kept Kitty Dash, Jetpack Kitty, current Home mappings and Racing’s canonical redirect repair; advanced Racing cache/client together from 11 to 12.
- Review evidence and validation are in [the guide](docs/arcade-discovery-and-mobile-polish.md). Existing art and game-save formats are preserved. Feature branch only; no merge, deployment, live settings change or release-marker change.

## 2026-12-05 — Kitty Dash

- New Action game Kitty Dash: run, jump and duck the orange tabby through a backyard path. Goal run (about 70 seconds to the food bowl, Dinner Time sticker) and Endless (speeds up, day to sunset to night, Night Runner sticker), 3 hearts with Grown-up one-bump mode, fish treats (Fish Feast sticker), chiptune sounds that follow the arcade mute, pause, safe-area landscape layout. See [the guide](docs/kitty-dash.md).
- Registered in games.js (23 games, with Jetpack Kitty), Home mapping, three stickers, version marker `2026-12-05-kitty-dash`.
- Published to playkittyarcade.com after preview approval.

## 2026-12-05 — Jetpack Kitty

- New Action game Jetpack Kitty: tap to fly the orange tabby through cat trees and box stacks. Fly to bed (15 gaps to a cozy bed, sticker) and Endless sky (best score saved on the device), 3 hearts with Grown-up one-bump mode, fish treat bonus, chiptune sounds that follow the arcade mute, pause, safe-area layout. See [the guide](docs/jetpack-kitty.md).
- Registered in games.js (22 games), Home mapping, two stickers, version marker `2026-12-05-jetpack-kitty`. Home links on folder-style game URLs now use the game map, so `/jetpack-kitty/` returns to the arcade.
- Published to playkittyarcade.com after preview approval. Kitty Dash is not included in this release.

## 2026-12-03 — Approved sharing/icon publication preparation

- Owner approved PR #43: “Looks good, go live.” Prepared `2026-12-03-sharing-icons` on the feature branch so open screens can detect the update. Reviewed icons, sharing card, homepage metadata and game runtime remain unchanged.
- No Racing precache change is needed. Final production verification is recorded after deployment.

## 2026-12-03 — Sharing previews and home-screen branding (unpublished)

- Added a purple-and-white paw Apple touch icon, matching multi-size favicon/SVG and a 1200×630 sharing card using the existing kitty crew. Retained the original favicon as an archived asset.
- Added static homepage social metadata, public canonical/image URLs and an explicit Kitty Arcade shortcut name. No homepage body, game artwork, behavior, progress, shared helper or Racing cache change.
- Browser-decoded exports and raw crawler HTML passed 37/37 checks in Chromium/WebKit; 382/382 maintained homepage checks also passed. Review media and results are in [the guide](docs/sharing-home-screen.md). No merge/deployment; physical iPhone/Messages testing remains outstanding.

## 2026-12-03 — Racing canonical HTML cache repair (unpublished)

- The approved privacy release’s live verification exposed a pre-existing Racing installation failure: Cloudflare Pages redirects `index.html` to its folder URL, but the worker rejected every redirected response.
- Accept only the same-origin, exact canonical folder response for the index alias; continue rejecting other redirects and failed responses. Prepare cache/client version 11 without changing gameplay, artwork or saved data.
- Add deployment-style 308 coverage to the complete Chromium/WebKit offline-update suite and seven direct/redirect/error model scenarios. See [the repair review](docs/racing-offline-redirects.md). Publication needs separate approval.

## 2026-12-03 — Confirmed privacy details (PR #41; published)

- Owner confirmed public operator Ben Jenkins, Oklahoma; private personal inbox; feedback deletion within 30 days after resolution; and Stripe support without separate supporter exports. Updated the privacy review draft without inventing a public address or payment-record retention period.
- Disabled Cloudflare Web Analytics at the owner’s request and verified that 30 live HTML responses across apex/www no longer contain the injected analytics script. Hosting, security and feedback spam protection remain.
- Prepared Racing cache/client version 10 to replace older analytics-bearing offline HTML without clearing local saves, touching unrelated caches or interrupting an open race. Version 9 is already reserved by the separate mobile PR #39; that PR must use a newer cache version when rebased. No other game behavior changed.
- Validation and publication status are documented in [the follow-up guide](docs/privacy-details.md).

## 2026-12-02 — Approved parent guide and privacy draft publication preparation

- Owner approved publication of PR #40. Prepared release marker `2026-12-02-parents-privacy-draft` on the feature branch. The privacy notice stays visibly marked as an unfinished review draft with `noindex`; no operator details or retention promises were invented.
- Existing games, artwork, local saves, feedback handler and Cloudflare analytics/settings are unchanged. Publication verification will be recorded separately after deployment.

## 2026-12-02 — Privacy and parent information (draft PR; unpublished)

- Added a polished parent guide and plain-language privacy review draft using existing artwork and shared sound. Explain ages/Classic challenges, device-specific saves and removal, current Cloudflare analytics/security, private feedback, optional Ko-fi support and parent requests.
- Added homepage/About navigation and a separate-tab feedback privacy link so reading the notice preserves an unsent message. No game code, artwork, saved-data formats, feedback handler, analytics settings, DNS or live configuration changed.
- Operator/contact and retention details await confirmation; the privacy page is clearly marked as a draft and excluded from indexing. No legal compliance certification is implied.
- Passed 334 new family-information, 256 About and 382 homepage checks across Chromium/WebKit. Review images, sources and the publication checklist are in [the guide](docs/privacy-and-parents.md). No merge or deployment.


## 2026-11-30 — Approved About/contact launch preparation

- Owner approved launch of PR #38. Prepared `2026-11-30-about-feedback` on the feature branch; the reviewed About page, homepage link, feedback handler, routes and artwork remain unchanged.
- Deployment will include the Pages function and invocation routes as separate API upload parts. Production configuration is ready and a prior service-only email test reached the owner. A fresh real browser submission through the deployed form remains part of launch verification.

## 2026-11-30 — Feedback email delivery confirmed (page unpublished)

- At the owner's request, sent one clearly labeled delivery test through the configured Cloudflare Email Sending service. The owner confirmed receipt. No private Pages credential was read or used, and the About page remains unmerged/unpublished.
- This confirms sender-to-inbox delivery; the saved Pages credential, deployed handler and real browser Turnstile challenge still require a published-form integration check during an approved launch. See the [delivery record](docs/about-feedback-delivery-test-2026-11-30.json).

## 2026-11-30 — Approved feedback service configuration (page unpublished)

- With explicit owner approval, configured the Kitty Arcade feedback Turnstile widget, dedicated sending subdomain/DNS and private production Pages form settings. Preserved the owner-saved email credential, both original DNS records, unrelated widgets and the existing live deployment.
- Sending DNS reports ready with no errors; the widget secret passed a negative Siteverify probe. The About page/handler remain unmerged and unpublished, and no email was sent. Actual browser challenge/inbox delivery still require verification during an approved launch. See the [setup record](docs/about-feedback-cloudflare-setup-2026-11-30.json).

## 2026-11-30 — About, feedback and support (PR only; not merged or deployed)

- Added a family-story page featuring the original kitty racing and magic 8-ball idea, the shared kitty artwork and sound control, and an optional Ko-fi support link for grown-ups. The homepage footer now links to About & contact.
- Added a private feedback form with required message, optional reply email/game, verified spam checks, bounded server validation and fixed-recipient email delivery. Drafts survive errors; success requires the email service to accept the message. No personal inbox address or credentials enter the public page or repository.
- Added a narrowly routed Pages function, local-only review adapter and server/browser checks. Real inbox/domain/widget activation and delivery verification remain prerequisites for an approved publication; no live settings or email were changed. See [the review and setup guide](docs/about-feedback-support.md).

## 2026-11-30 — Approved game-cover release preparation

- Owner approved publication of PR #37. Prepared `2026-11-30-game-covers` so existing open homepages can offer the usual refresh button. Deployment verification will be recorded after publication.
- The reviewed illustrations, game registry and gameplay remain unchanged from tested cover commit `f2b532a`; release preparation changes only this log and the version marker.

## 2026-11-30 — Owner-supplied game covers (PR only; not merged or deployed)

- Replaced the homepage covers for Kitty Bakery, Kitty Car Wash, Kitty Balloon Pop and Kitty Rescue with the four supplied illustrations. Optimized local WebP files retain the complete 4:3 composition and use distinct filenames for reliable cache updates.
- Kept every earlier artwork file and all game IDs, routes, gameplay and saved data. Review screenshots, source checksums and validation are in [the cover review](docs/game-cover-refresh.md).

## 2026-11-29 — Builder missions approved release preparation

- Owner approved publication of PR #36. Prepared `2026-11-29-builder-missions`; deployment verification will be recorded after publication.
- Added five optional pictured building ideas, Pip/Mochi selection, small inventories, editable previews, hints and reset. Genuine ramps, bridge traversal, bounces, slides and safe home arrivals determine completion.
- Kept the original Free Build editor, history, unfinished preview, gardens, recovery, backups and album independent. Completed cards use one separate guarded namespace; Helpful Builder extends the shared sticker catalog with an idempotent real-play award.
- Passed 28 model/rally suites, 831 new browser checks, 4,315 existing browser checks and 40 original-art comparisons. Screenshots, a real-time demo and limitations are in [the building missions guide](docs/kitty-builder-missions.md).

## 2026-11-29 — Builder companions production release

- Owner approved publication of PR #35. Published `2026-11-29-builder-companions` from merged main `9f2b759`. All 281 public files and 188 live browser checks passed; see the [production record](docs/builder-companions-production-release-2026-11-29.md).
- Added optional Play together with orange Pip and silver-blue Mochi, distinct walking paces, real ramp/bridge/slide/bounce traversal and reserved routes to keep the kitties apart. Solo exploration, all yarn hunts and original Builder remain available.
- Added a cooperative rolling-yarn visit with reachable flat stations, six real received passes, replay, positive feedback and a return to exploring. Requests finish the current walking edge or complete toy ride, then approach without teleporting.
- Added pictured camera choices for Both/Pip/Mochi, framing for the pair, fading around either friend, compact phone/landscape controls and the existing Bouncy Kitty sticker for real companion bounces. New-mode sticker feedback stays inside the garden.
- No construction/schema/key migration, new image dependency or external runtime request. Existing gardens, backup/recovery/album bytes and earned sticker timestamps remain protected. All 27 model/rally suites, 552 new browser checks, 3521 existing browser checks and 40 solo-art pixel comparisons pass. Actual captures and limitations are in [the review guide](docs/kitty-builder-companions.md).


## 2026-11-28 — Approved Classic companions publication

- Owner-approved production release of PR #34: Kitten Parade short goals, no-tangle Practice and optional Starlight yard; Classic Maze Cat small fish/puppy lessons with original challenges and records retained.
- Release marker: `2026-11-28-classic-companions`. PR #34 is merged and live. Production source, deployment identity, exact public-file checks and post-publication browser results are recorded in the [production record](docs/classic-companions-production-release-2026-11-28.md).
- Existing full validation: 26 model/rally suites, 574 new browser checks, 1,221 existing named checks and ten Classic smoke flows. Physical-device and child playtesting remain outstanding.


## 2026-11-26 — Car Wash refresh release preparation

- With owner approval, merged PR #22 with reviewed head `99c47c8ffcfc3f9b33e07bd99e47ba85e2da0550` pinned, producing `c68ccc9024dbe1b9352c326ca46d641194a732d1`. The realistic studio and corrected coating outlines retain old artwork and saved designs.
- Prepared the required `2026-11-26-car-wash-refresh` version marker on a separate release branch. All reviewed gameplay and cache rules remain unchanged. Deployment identity and live verification are recorded separately after publication.

## 2026-11-26 — Car Wash coating outlines (PR #22 follow-up; not merged or deployed)

- Dirt, wet mud, foam and water film now use the exact displayed car sprite alpha in every vehicle/color combination. Removed obsolete body/wheel clipping so coatings reach the real mirrors, bumpers, lower panels and tire edges without extending into the background.
- Updated compact coverage cells from the actual artwork so restored edges wash, foam and save correctly. Every old painted cell remains intact; no schema, key, dimensions or size-cap changes. Added pixel and edge-reload regression checks for all eighteen sprites in Chromium/WebKit and updated actual review media. The follow-up passes 36 model checks and 1,426 Car Wash browser checks (556 existing, 482 studio, 388 exact-outline).

## 2026-11-26 — Car Wash sunlit studio refresh (PR only; not merged or deployed)

- Added a realistic glass-roof wash bay, eighteen glossy vehicle/color sprites, detailed tools and material textures, a subtle floor reflection, pictured controls, and a matching cover. Five local WebP assets add 1.68 MB; all earlier art and the original loading/failure renderer remain.
- Added held spraying, independent foam coating and sponge scrubbing, gradual spray paint, movable side decals, a repeatable kitty reaction and real PNG postcards. Wide-strip/keyboard alternatives, helping shortcuts, responsive controls, shared settings and stickers remain.
- Preserved exact legacy partial marks, styles, garage designs, stable IDs/routes and unrelated data. Optional validated coverage/tool/decal fields extend version 1 within its existing size cap. Added mechanics/browser coverage and actual phone/desktop/tablet/landscape review media; see `docs/kitty-car-wash-refresh.md`. Validation passes 34 model checks and 1,769 browser checks across Car Wash, its new studio, homepage, Phase 2 and kid-safe suites.

## 2026-11-26 — Bakery refresh release preparation

- With owner approval, merged PR #20 with reviewed head `585680a658ea1e31c8d8638bfb5be79a373d085b` pinned. The realistic bakehouse, hands-on recipes, and seated ingredient artwork retain all previous game routes, artwork files, and saved creations.
- Prepared the required `2026-11-26-bakery-refresh` version marker on a separate release branch so open homepages can offer the existing refresh button. The reviewed gameplay files and cache rules are unchanged. Deployment IDs and live verification are recorded separately after publication.

## 2026-11-26 — Bakery ingredients seated inside the bowl (PR follow-up; not deployed)

- Removed the flat preparation layer across the bowl opening. Eight realistic ingredient combinations now rest on the steel bottom, with contact shadows and front-rim occlusion; partial quantities blend in a bounded cache. Pouring streams land in the basin and the whisk sits deeper in the mixture.
- Retained the existing bowl/art assets, preparation rules, saves, and shared helpers. Added one optimized 225,520-byte local atlas and updated actual review media in `docs/kitty-bakery-refresh.md`. The follow-up passes all 276 studio Chromium/WebKit browser checks; model/save logic is unchanged.

## 2026-11-25 — Cozy Kitty Bakery refresh (PR only; not merged or deployed)

- Added a realistic sunlit bakehouse, detailed pastries in all six frosting colors, reflective tools, ingredient/food textures, four bowl states, raw dough and cake tins. Five local WebP images total 1.68 MB; all existing artwork remains and the original renderer serves as a loading/failure fallback.
- Added gradual held pouring, two-contact egg cracking, distance-based mixing, individual cupcake filling, cookie rolling/cutting, cake-tin pouring, a golden rising bake, and repeatable kitty taste reactions. Tap/keyboard alternatives and clearly labeled helping shortcuts keep play welcoming.
- Preserved exact creations, gallery, all decoration controls, optional orders, PNG export, sound/sticker IDs, and unrelated records. Optional bounded activity fields extend version 1 without replacing or migrating existing designs. Added mechanics/browser coverage and actual review media; see `docs/kitty-bakery-refresh.md`. Validation passes 34 model checks and 1,671 browser checks across the new studio, existing Bakery, homepage, Phase 2, and kid-safe suites.

## 2026-11-24 — Kid-safe touch, Home to All, update banner, and screen-size pass (preview only; not merged or deployed to production)

- Home from any game now returns to the All view; homepage filter chips still work. Updated the tests that expected the old category links.
- Every page blocks accidental text selection, long-press menus, image dragging, double-tap zoom and two-finger page zoom. Text boxes still work, and two-finger touches inside game canvases still reach the game.
- Added `deploy/version.json` (served `no-store`) and a homepage "New games are ready! Tap to refresh" button that appears when a new release is published. All other files revalidate on each load. Kitty Racing's offline cache moved from `kitty-racing-v5` to `kitty-racing-v6` so installed copies pick up the changes.
- Screen-size pass for phone portrait, phone landscape, and 1280x800 / 1920x1080 touch screens: the six Classic games are no longer capped at a small size and stay crisp on sharp screens (same speed and rules); landscape screens put controls in a side column; Feed, Dress-Up, Memory, Color Kitty (layout CSS only), Where's Kitty (layout CSS only), Builder, Fish Catch, Maze and Racing were fitted so nothing needed to play is cut off and the page does not scroll.
- Added `tools/check_layout_fit.py` and `tools/test_kid_safe.py`.

## 2026-11-24 — Kitty Rescue (PR only; not merged or deployed)

- Added twelve handcrafted draw-a-path puzzles across backyard, park, and creek environments, with continuous segment collision checks, safe bridges, gentle stop/return behavior, temporary hints, and later sequential rescues of two kittens.
- Added exact path-distance walking with directional fur-marked kitten artwork, natural strides, happy nuzzles, replay, scene selection, and compact validated unlock/selection records. Mouse, touch drawing, tap-waypoint and keyboard alternatives, rotation-aware world mapping, deliberate pause/resume, reduced motion, and failed/future storage are supported.
- Integrated Puzzles catalog/Home navigation, an optimized matching cover and local walking atlas, shared sound/celebrations, and two appended stickers. Existing art, routes, records, and cache scopes remain unchanged. Added model/browser checks and actual review media; see `docs/kitty-rescue.md` for final results.
- Validation passed: 34 model checks, 604 Rescue Chromium/WebKit browser checks, and 4,023 existing maintained checks. Another 16 focused layouts confirm sticker notices leave controls clear. Actual phone/desktop/tablet screenshots and a gameplay recording accompany the review guide; physical iPhone/iPad playtesting remains recommended before release.

## 2026-11-24 — Kitty Bakery public release

- With owner approval, merged PR #18 with reviewed head `1866f334fcc82793cc0e7a9d1b69e639bb7de5d8` pinned and published exact merged source `126fa8928764fc7009835fa6c8728aed56b5242e` to the existing Cloudflare Pages project and playkittyarcade.com.
- All 177 public runtime files match the approved release. Chromium/WebKit phone/desktop checks passed for actual ingredient/mixing interactions, baking, twelve positioned toppings, serving/redecoration, PNG preview, exact saved reload, shared integration, Home, layouts, old records, assets, and errors. All previous paths/art remain. See `docs/bakery-production-release-2026-11-24.md` for deployment and rollback details.

## 2026-11-24 — Kitty Bakery (PR only; not merged or deployed)

- Added a complete pretend bakery: three distinct treats, pictured ingredient taps/drags, real bowl mixing plus a Mix alternative, a short skippable oven, and six frosting colors/six individually positioned toppings. Serve delights three rotating kitty customers; Make Another, Decorate More, and local PNG export keep the full creation available.
- Added optional forgiving Picture Orders with a small matching star, last-topping Undo, confirmed Clear, three recent creations, exact compact saved decorations, and safe play with malformed/future/denied/full storage. Integrated the Create catalog, local cover, Home, shared sound/pause/celebrations, and two appended stickers while preserving existing assets and progress.
- Added model/browser checks, responsive review media, and the guide at `docs/kitty-bakery.md`. Bakery validation passes 24 model checks and 616 Chromium/WebKit browser checks; all ten existing maintained suites pass another 3,407 checks. Bakery is independent on `codex/kitty-bakery`; Rescue is not started.

## 2026-11-24 — Kitty Balloon Pop public release

- With owner approval, merged PR #17 with reviewed head `309b602df00e06fe6c1acaa99a991226909164d2` and published exact merged source `f656dc1393ec3abd8a751ea8afcbdd0e25bc4fd8` to the existing Cloudflare Pages project and playkittyarcade.com.
- All 171 public runtime files match the approved release. Live Chromium/WebKit phone/desktop checks passed for automatic flight, held targets, real pops, Calm, picture challenges, stickers, saves, Home, layouts, old records, assets, and errors. All previous paths/art remain. See `docs/balloon-pop-production-release-2026-11-24.md` for deployment and rollback details.

## 2026-11-23 — Livelier Balloon Pop motion (PR only; not merged or deployed)

- Made the balloons visibly rise, weave, tilt, and sway their strings, with a brief inflation for fresh balloons. Touching or keyboard-focusing holds a balloon still; neighboring targets retain a generous gap.
- Added an explicit Floating/Calm choice that follows device reduced motion by default. Flight uses bounded small steps, and the garden/balloon artwork uses bounded drawing caches for smoother animation. Existing saves, artwork, sound, stickers, and challenge rules are preserved.
- Added dedicated motion checks across eight screen sizes in Chromium/WebKit, expanded model checks, and a new actual phone gameplay recording. Validation passed: 24 model checks, 578 general game checks, and 272 motion checks. The guide links a new 14-second actual phone recording.

## 2026-11-23 — Kitty Balloon Pop (PR only; not merged or deployed)

- Added immediately playable Free Pop with four large glossy balloons, six saturated colors/patterns, round/heart/star silhouettes, a local sunny garden, happy kitten reactions, and occasional gentle surprises.
- Added optional picture-led color, shape, and counting challenges. Other pops remain welcome; completion offers the next challenge without forcing it. Touch/mouse/keyboard, broad separated targets, cancellation, pause/help, reduced motion, and fresh-balloon replay are supported.
- Added bounded effects, compact validated optional records, future-data protection, storage-failure play, two appended shared stickers, an Action catalog entry, Home mapping, a matching cover, and automated model/browser checks. Existing art and saves are preserved. Validation passed: 18 model checks, 578 Balloon Pop browser checks, and 2,557 existing maintained browser checks. Actual screenshots and a 16-second recording are linked in `docs/kitty-balloon-pop.md`.

## 2026-11-23 — Kitty Car Wash public release

- With owner approval, merged PR #16 and published exact merged source `6e35e01a81cf6eae5f0dc0f968b223fee153d8ff` to the existing Cloudflare Pages project and playkittyarcade.com.
- All 165 runtime files match the approved source, with all prior paths/art preserved. Live Chromium/WebKit phone and desktop checks passed for actual washing, saves, customization, completion, shared integration, Home, layout, and assets. See `docs/car-wash-production-release-2026-11-23.md` for deployment and rollback identifiers.

## 2026-11-23 — Kitty Car Wash (PR only; not merged or deployed)

- Added a complete, independent five-stage car wash with three vehicles, real contact-erased dirt/foam/water masks, broad touch strokes, a tap/keyboard alternative, generous completion feedback, and a visible Next shortcut.
- Added six paint colors, three wheel finishes, five picture decals, a drive-away/show-off result, preserved decoration revisits, and fresh-dirt replay. Local shaded vehicle/wash-bay artwork reuses the shared detailed kitten atlas and adds an optimized matching cover.
- Added compact validated version 1 progress/design storage, partial-mask reload, future-record protection, storage-failure play, and two appended shared-system stickers. Existing routes, game artwork, saves, and cache scopes remain unchanged.
- Integrated Create catalog/Home navigation and the shared sound, pause, and celebration helpers. Added model and Chromium/WebKit interaction checks, updated intentional catalog-count assertions, and added screenshots/demo in `docs/kitty-car-wash.md`. Validation passed: 19 model checks, 556 Car Wash Chromium/WebKit checks, and 2,001 existing maintained browser checks. Bakery, Balloon Pop, and Rescue are not started.

## 2026-11-23 — Kitty Builder public release

- Prepared the approved original and latest Builder phases for playkittyarcade.com in one release. The homepage opens the latest garden, with the original Builder retained alongside it through version links. Existing game IDs, artwork, routes, and separate saved creations are preserved.
- Passed 1,570 release integration browser checks and both model suites (19 original / 79 isometric checks). Combined both Builder test suites and retained their legacy-save, support, physics, navigation, and progress assertions. Added release navigation/save-isolation coverage and documented the production release in `docs/builder-production-release-2026-11-23.md`.

## 2026-11-23 — Storybook Builder published to private playtest

- Published the approved automatic fading, custom yarn hunts, and illustrated storybook update to the existing owner-only playtest, Sites version 10, at 03:39 UTC. Deployment `appgdep_6b03b55724188191809eff92e9310899` succeeded from hosted source `cb811ceda20553321dba871f003aeec9d2728496`, containing tested game commit `83217ad`.
- Only five isometric game files changed. All 154 other runtime files were preserved, and all 159 packaged runtime files plus hosting identity were verified against pushed source. Sharing remains owner-only. Fresh authenticated hosted-browser QA was unavailable; publication was verified by the native success result and package checks.
- GitHub main, the public website, and all pull-request merge states remain unchanged. See `docs/kitty-builder-garden-polish.md` for the link, release identifiers, saved-data behavior, and prior 79 model / 1,962 browser check results.

## 2026-11-16 — Storybook garden, automatic fading, and custom yarn (private playtest; not merged or released publicly)

- Pieces covering Pip fade automatically while playing and return to full opacity when clear. Camera direction, roof height, reduced motion, and paused views are respected; the supporting floor stays solid and construction does not change.
- Added player-placed yarn on grass and all three roof levels, exact custom hunts, colored collection tokens, replay, and a separate Surprise hunt retaining randomized adventures. Existing placement, move, undo, and save controls work for yarn. Custom hunts require a safe route to every goal and home.
- Refreshed the game in the requested illustrated storybook direction: a warm meadow, daisies and grass tufts, detailed leaves/bark/flowers, pastel shaded blocks, wood grain and knots, layered island shadows, and a more detailed Pip. Updated cream/mint/lilac controls and full-width play layouts without new dependencies or runtime downloads.
- Added version 5 saves and exact version 4 upgrade backups with undoable restoration. Earlier gardens load untouched; failed backup creation preserves the primary. Other artwork, games, and progress remain unchanged.
- Passed 79 model checks and 1,962 Chromium/WebKit browser checks across eight viewport sizes. The expanded suite has a 20-minute budget; its initial run reached the previous 10-minute limit without a failed assertion. Added eight screenshots, a 16-second real-time demo, and the review guide at `docs/kitty-builder-garden-polish.md`. Published privately on 2026-11-23; no merge or public release.

## 2026-11-16 — Slides, trampolines, and adjustable stairs (private playtest; not merged or released publicly)

- Added a two-diamond slide with its own ladder and chute, directional climbing/sliding, and protected landing space. Added trampolines with a contained two-bounce animation and checked overhead clearance. Both can stand on supported upper floors.
- Automatic exploration visits connected playground pieces. In yarn hunts, tapping a toy uses it; destination changes wait until the slide exit or trampoline landing. Hunts choose reachable, returnable pickups away from moving toys.
- Added one-, two-, and three-story stair previews, placing two, six, or twelve ordinary parts in one undoable action. Added a smaller Playground starter and kept the earlier starters and examples.
- Added version 4 saves, an exact version 3 upgrade backup, and undoable restoration. Earlier layouts load unchanged and are never written automatically. Existing progress, artwork, original Builder, and shared runtime are preserved. See `docs/kitty-builder-playground.md` for implementation, validation, and review media.
- Passed 65 model checks and 1,720 Chromium/WebKit browser checks across eight screen sizes, including all stair heights, real toy interaction, mid-action pause/resize, version 3 backup/restoration and write failures, and the prior regressions. Additional elevated slide/trampoline checks passed in both engines. Added screenshots and a 17-second real-time demo.
- Published the expressly approved playground update to the existing owner-only private playtest at 15:03 UTC, Sites version 9. Deployment `appgdep_6afb1b55fac08191a32c49edf370ab55` succeeded from hosted source `57205a5a0da728a352d33fd864f46e50d5dbd46d`, containing tested game commit `ad1ca19`. Only five isometric files changed; all 154 other runtime files were preserved. GitHub main, the public website, and owner-only sharing remain unchanged.

## 2026-11-16 — Ready-made stairs and garden adventures (private playtest; not merged or released publicly)

- Added a ready-made three-story Stairs tool with a complete preview, turn/confirm/cancel controls, and atomic placement/undo. It places twelve ordinary blocks and ramps that remain individually editable and readable by earlier version 3 builds.
- Added a small Stairs starter garden and an optional Find the yarn adventure in the player's creation: tap-to-walk, randomized reachable pickups, a rooftop destination, Help Pip guidance, return to the basket, shared celebration, and replay. Existing automatic exploration remains available.
- Adapted low-stress collecting and navigation ideas from King Boo's official Steam description and developer updates, using Kitty Arcade's own artwork and construction model. See `docs/kitty-builder-stairs.md` for the research and implementation choices.
- Added height-aware walking destination selection, generous yarn tap targets, camera-relative keyboard walking, and a landscape adventure layout. Hunt progress stays in memory; saved creations and other games are preserved. The public website and GitHub main remain unchanged.
- Passed 53 model checks and 1,306 Chromium/WebKit browser checks across eight screen sizes, including whole-stamp history/reload, four-view yarn picking, real touch on rooftop yarn, controlled stair climbing, complete guided hunts, pause/keyboard behavior, and earlier-save preservation. Added review screenshots and a 41-second real-time demo.
- Published the expressly approved update, including the preceding multi-story phase, to the existing owner-only private playtest at 04:17 UTC, Sites version 8. Deployment `appgdep_6afa83ba71b081918dd1db50acbd8bd7` succeeded from hosted source `70a050a0d2cc40a2f5908018317585216f311e0a`, containing tested game commit `fe19849`. Only five isometric files changed; all 154 other runtime files were preserved. Sharing remains owner-only.

## 2026-11-16 — Multi-story Kitty Builder (feature branch; not published or merged)

- Added supported construction up to three stories: stacked blocks, higher ramps, elevated bridges/platforms, and flowers on flat roofs. Unsupported pieces and removal of needed foundations are rejected without changing the garden.
- Added Story 1/2/3 controls that fade higher pieces, All to reveal the whole creation, tap-to-stack previews, and green/red support diamonds. All edits retain explicit Place/Done confirmation, cancellation, and undo/redo.
- Added height-aware navigation with safe headroom and a three-story example that Pip climbs using three ramps and an elevated bridge. Retained the 12×12 garden, camera follow, existing pieces, and bounded rendering cache.
- Added version 3 saves with explicit `z` values. Versions 1/2 load without moving pieces or writing storage; the first explicit upgrade save preserves the exact earlier record in its version-specific backup. Added restoration of the expanded version 2 garden.
- Added model/browser regression coverage and review media. See `docs/kitty-builder-multistory.md` for validation and scope. This phase has not updated the private playtest, public site, or GitHub main.
- Passed 43 model checks and 986 Chromium/WebKit browser checks across eight screen sizes, including third-story picking from all four views, real touch stacking, old-save backups/restoration, height-preserving reload, and full 72-piece multi-story rendering.

## 2026-11-16 — Larger Kitty Builder garden and pieces (private playtest; not merged or released publicly)

- Expanded the isometric garden from 6×6 to 12×12, retaining existing coordinates and adding room for up to 72 pieces. Added four-diamond bridges, 2×2 raised platforms, flower beds, and trees.
- Added 4× zoom, full-world panning, Find for a selected piece/gate, and a camera that follows Pip during Play. Preserved preview/confirm editing and made the placed-piece selector clearer.
- Added version 2 saves with unchanged version 1 layout loading. Explicit upgrade saves first retain an original version 1 backup when absent; earlier gardens can be restored through New without automatically overwriting the current save.
- Kept static scenery lightweight with a bounded play-rendering cache. Added larger-world model/browser coverage and review media. The public website, original 2D Builder, and shared game runtime are unchanged. See `docs/kitty-builder-expansion.md`.
- Passed 29 model checks and 724 Chromium/WebKit browser checks across eight screen sizes, including version 1 backup/restoration, four-angle platform focus, far-corner placement, long-bridge traversal, full 72-piece play, and bounded rendering memory.
- Published the expressly approved expansion to the existing owner-only playtest at 00:28 UTC. Deployment `appgdep_6afa4e407200819184bf455a3bf0c54c` succeeded from hosted source `4e63e2b64c55ea9788683a8bd011681d7ddd0263`, containing tested game commit `ce2a22b`. All 154 other runtime files remain unchanged; only the five isometric game files were updated. GitHub main remains unchanged.

## 2026-11-15 — Isometric Builder control improvements (private playtest; not merged or released publicly)

- Added four camera angles, zoom, bounded panning in an explicit Look mode, and Fit to restore the view. Picking, draw order, kitty facing, and move directions follow the camera.
- Replaced immediate placement with a visible draft, large directional nudge buttons, Turn, and Place/Done confirmation. Cancel leaves the construction unchanged. Moved the toy palette next to the garden and kept preview controls visible on tested phone layouts.
- Added a low-end paw, high-end flag, and climbing arrow to ramp previews, plus endpoint markers for bridges. Labelled View and Turn piece separately; symmetric blocks no longer offer a misleading Turn action. Existing saved orientations remain intact.
- Preserved the existing save format and original 2D Builder. Camera changes do not edit saved constructions or advance paused play. Added model/browser coverage and refreshed the review screenshots/demo in `docs/kitty-builder-isometric.md`.
- Passed 19 model checks and 492 Chromium/WebKit browser checks across eight screen sizes, covering camera transforms, picking, orientation, explicit placement, gesture cancellation, paused view changes, and existing saved-data preservation.
- Published the expressly approved control/orientation update to the existing owner-only playtest at 21:55 UTC. Deployment `appgdep_6afa2a36e5fc8191bad58481b8ed44a4` succeeded from hosted source `a1d201f1072bbc12d40c1301310adcfd5381808a`, containing tested game commit `54dd4da21ed300ca20aff1f5aa47e18de33c24b1`. All 154 other runtime files, including original Builder, were preserved exactly. GitHub main and the public website remain unchanged.

## 2026-11-15 — Kitty Builder isometric experiment (private playtest; not merged or released publicly)

- Added a separate isometric garden trial at `kitty-builder-isometric/`, with blocks, four-way ramps, supported bridges, one animated kitty, and connected width/depth/height navigation.
- Added touch placement, raised-piece dragging, keyboard editing, orientation feedback, undo/redo, explicit isolated saves, new/example gardens, pause/auto-pause, and reduced motion. Existing Builder PR #8, the original Builder files and creations, all existing game artwork/progress, and the homepage catalog remain unchanged.
- Added focused model/browser checks and phone/desktop review images plus a short real-time demo. See `docs/kitty-builder-isometric.md` for the scope, local route, commands, limitations, and next steps.
- With express owner approval, published the experiment alongside the original Builder in the existing owner-only Sites playtest at 20:59 UTC. Deployment `appgdep_6afa1d2bbb7c81918c9f90cc50625e59` succeeded from hosted source `3dbe4a1cec2909139303de881c308c8d94f99e36`. All 154 prior runtime files remain byte-for-byte unchanged; only five experiment files were added. GitHub main and the public website were not changed.

## 2026-11-15 — Kitty Builder Free Build prototype (feature branch; not merged or hosted)

- Added an independent garden construction sandbox with blocks, ramps, bridges, slides, trampolines and toy balls. Includes tap/drag placement, support rules, selection, flip/copy/delete, undo/redo, confirmed New/example reset and Build/Play switching.
- Added two animated kitty personalities, predictable surface movement, sit-and-slide behavior, bounded bounces, rolling/colliding toys and a small celebration. Fixed-step simulation keeps structures and saved designs separate.
- Added versioned local saving, safe recovery, protected newer saves, storage-failure behavior, shared navigation/sound/pause, a title-bearing compressed cover and two existing-system stickers.
- Added pure model and Chromium/WebKit acceptance checks, including touch, responsive layouts, saved-data preservation and pause/rotation. See docs/kitty-builder.md for scope, evidence, files and review priorities. Challenges and named save slots remain deferred.

## 2026-11-15 — Supplied Claw and Parade cover art (feature branch; not merged or live)

- Replaced the homepage cards for Kitty Claw and Kitten Parade with the owner-supplied artwork, optimized to 800×600 WebP without cropping the composition.
- Used new content-hashed asset URLs for fresh browser loads. Previous cover files remain available; gameplay, game IDs, routes, categories, and saved progress are unchanged.
- Passed 382 homepage checks in Chromium/WebKit and reviewed actual phone/desktop card screenshots in `docs/cover-art-screenshots/`.

## 2026-11-15 — Production release: homepage redesign and Kitty Tower

- Published the approved release from commit `a4c6be3a49fb52a7fb2a8208a486526ce12ab566` to https://playkittyarcade.com using the existing Cloudflare Pages project. Deployment `fedc4ce6-0da0-4bd9-ad3b-0e5a4910f034` succeeded at 18:03 UTC.
- Removed changing game totals throughout the redesigned homepage. Kitty Tower is available in Action, with both modes and its shared sticker integration.
- Verified all 146 deployed files against the release, accounting for the existing domain-injected Cloudflare beacon. Live phone/desktop smoke checks passed in Chromium and WebKit, including play/pause/Home, earned progress, existing saves, and console/site-asset errors.
- Preserved domains and hosting settings. The owner-only Sites playtest remains separate. See `docs/production-release-2026-11-15.md` for provenance, verification limits, and the prior deployment.

## 2026-11-15 — Homepage redesign (released in the production deployment above)

- Removed game totals from the hero, collection headings, category badges, and search announcements; earned sticker progress remains visible.
- Grouped the collection into Create & Play, Puzzles, Action, and a distinct Classic Arcade section, with a dedicated Classic view and preserved category links.
- Added larger, clearer game cards, optional search, a new compressed kitty-crew illustration, and responsive layouts. Existing game covers and game code are unchanged.
- Kept Surprise Me within the selected category/search; its default pool contains children's games. Classic view picks Classic games.
- Made the existing sticker book expandable, with a collected count and picture preview. Deep links open it, and returning from a game refreshes earned stickers.
- Preserved favorite IDs and formats, including unknown IDs from other branches. Added cross-tab updates and in-memory behavior when saving is unavailable.
- Added Chromium/WebKit homepage tests, including small-screen art visibility, control size, contrast, persistence, navigation, and future registry entries. See `docs/homepage-redesign.md` for screenshots and validation.

## 2026-11-15 — Kitty Tower (released in the production deployment above)

- Added a one-tap stacking game in Action with Little Builder and Tower Challenge, separate best heights, fair overlap clipping, perfect-streak recovery, cosmetic sway, and a garden-to-space journey.
- Added touch/keyboard controls, restart confirmation, pause/auto-pause, reduced-motion support, responsive phone/tablet/desktop layouts, and a title-bearing 4:3 cover.
- Reused the shared kitty atlas, sound preference, navigation/pause helper, celebrations, and sticker book. Added three Tower stickers without changing existing saves.
- Added deterministic model checks and Chromium/WebKit browser coverage, including short landscape camera fit and paused rotation. Updated existing catalog-count checks for 16 games.
- See `docs/kitty-tower.md` for controls, storage, screenshots, validation, and remaining device checks. Kitty Builder remains deferred.

## 2026-11-15 — Repository foundation (feature branch; not deployed)

- Added root contributor instructions, local setup/testing documentation, and a saved-data inventory.
- Added pinned Playwright test dependencies, shared portable browser/screenshot configuration, and a local-server test runner with failure exit codes.
- Updated all six browser-check entry points; corrected the older Classic homepage selector and made the older game-over/pause checks report failures to automation.
- Stabilized Yarn test timing with bounded state-based waits. The older game-over test now checks visible terminal controls, moves focus off Start, and verifies natural loss of all three Yarn lives.
- Documented validation results, workspace-local WebKit dependencies, and remaining real-device gaps in `docs/testing-baseline.md`.
- No game source, artwork, saved-data format, or deployment configuration changed.

## 2026-11-15 — Yarn Breaker freeze after clearing a level (preview only)

These changes are on the preview site only. They have not been merged to the live site.

- **Yarn Breaker**: fixing a freeze that could happen after you cleared a picture if laser whiskers, extra yarn balls, or other gifts were still on the screen. The game now starts the next picture and shows the "Level N!" sign, and a leftover error can no longer stop the game from running.

## 2026-11-15 — Yarn Breaker layout polish (preview only)

These changes are on the preview site only. They have not been merged to the live site.

- **Yarn Breaker**: the heart picture is now a clean, even heart. The paw print, yarn ball, star, flower, fish, and mouse pictures were tidied so they are easier to recognize. A leftover decorative moon on the right side of the board, which looked like a stray gray circle, was removed.


## 2026-11-15 — Yarn Breaker power-ups and picture levels (preview only)

These changes are on the preview site only. They have not been merged to the live site.

- **Yarn Breaker**: broken bricks sometimes drop friendly gifts you catch with your paw: a bigger paddle, three yarn balls, a slower ball, a sticky paw for aiming, laser whiskers, and a rare extra life. A small timer shows which gift is active. There are 10 picture levels (cat face, heart, fish, paw print, yarn ball, mouse, rainbow, castle, star, and flower). Some bricks need two hits and show a crack after the first. A "Level N!" sign appears between pictures. Easy stays slower and drops more gifts. Your best score is still saved the same way, and a highest level is saved too. New stickers for reaching level 5 and for clearing every picture.


## 2026-11-14 — Kitty Claw and Kitten Parade art polish (preview only)

These changes are on the preview site only. They have not been merged to the live site.

- **Kitty Claw**: a full visual upgrade to a colorful claw-machine cabinet, with a lit "Kitty Claw" sign, glass reflections, a prize chute, a mechanical three-prong claw with kitty paw pads, a heaped pile of plush toys, and a "You won!" burst when a prize is caught. The claw now carries a prize to the chute before it appears on the shelf. Left, Drop, and Right buttons use bigger, bolder arrows.
- **Kitten Parade**: a richer grassy yard with flowers, tufts, and a sun, plus larger, cuter mama and kitten drawings (bodies, tails, and faces) that face the way they walk. Collecting a fish makes a little sparkle. Arrow buttons are bigger and bolder.
- Both games (and the other Classic Arcade games) now draw more sharply on high-resolution phones. Homepage covers were updated to match the new look.


## 2026-11-14 — Kitty Claw and Kitten Parade (preview only)

These changes are on the preview site only. They have not been merged to the live site.

- **Kitty Claw**: a claw-machine game in the Action section. Move a big kitty paw with left and right buttons or the arrow keys, then press Drop. You get 5 tries each round, and won prizes line up on a shelf. Easy is more forgiving when a toy might slip. Rare golden toys are worth more and earn a sticker. A best score is saved for each difficulty.
- **Kitten Parade**: a gentle snake-style game in Classic Arcade. Steer the mama cat to eat fish; each fish adds a kitten to the line. Easy is slower and wraps through the sides of the yard. Normal is a little faster and the fence stops you. Bumping your own kittens ends the round. Your best is the longest parade. A sticker is awarded at 10 kittens.
- Both games use the shared Home, sound, and Pause controls, drawn art only (no emoji), and new sticker pictures grouped by game. Existing saved data (`kitty-racing`, `kittyarcade-favorites`, and `kittyarcade-stickers`) is left alone. Simple drawn covers were added; Ben can swap in his own later.
- The starter pack game list now includes Color Kitty, Where's Kitty?, Kitty Claw, and Kitten Parade.
- Added `tools/test_new_games.py` for the new games, and updated the homepage game counts in the Phase 1 and Phase 2 tests.


## 2026-11-10 — Onion and sticker-book polish (preview only)

These changes are on the preview site only. They have not been merged to the live site.

- **Feed the Kitty**: the onion is redrawn as a round golden bulb with a pointed top, green sprouts, papery layers, and a little root tuft, in the same style as the other eight foods.
- **Sticker book**: every sticker now has its own colorful drawn picture (no emoji), with a white die-cut border, a slight shadow, and a bit of shine. Unearned stickers show a soft silhouette of that picture. The "New sticker!" note shows the picture too. Stickers are grouped by game. The saved sticker list on the device is unchanged.

## 2026-11-10 — Phase 2 gameplay and Phase 3 arcade-wide items (preview only)

These changes are on the preview site only. They have not been merged to the live site.

### Feed the Kitty
- Cat food is now a drawn bowl of kibble, not a scoop that looked like ice cream.
- There are 9 foods in all: 6 good (fish, chicken, cooked egg, cat food, turkey, shrimp) and 3 that are not for kitties (onion, chocolate, grapes). Milk is not used.
- Each turn shows 3 random choices, always including at least one good food. After a pick, a new set of 3 is dealt.
- All 9 pictures are matching drawn illustrations (no emoji). The game still locks at 5 happy points, with a gentle "No thanks."
- The kitty has more yum reactions, and a best score is saved (fewest misses, then fastest time).

### Gameplay
- **Maze Cat**: four different maze layouts rotate as you go up in level. Every treat is reachable. Treats, power-ups, and scoring are unchanged.
- **Kitty Maze**: a Hint button briefly shows the next step or two along the shortest path. Best step counts are saved for each maze size.
- **Dress-Up**: the last outfit is remembered on the next visit. A Save Picture button downloads a PNG of the dressed kitty, like Color Kitty.
- **Saved bests**: Fish Catch (each mode), Memory (fewest moves per difficulty), Feed the Kitty, and Kitty Maze.
- **Yarn Breaker, Kitty Blocks, and Kitty Invaders**: a new Easy option (slower and gentler; Yarn gets a bigger paw). The existing mode is now called Normal. High scores are kept separately for each difficulty. Older Yarn / Blocks / Invaders scores still count as Normal. Invaders also has a Hard option, plus an occasional one-hit shield bubble.
- **Kitty Blocks**: Hold Piece is finished (a Hold button and the C or Shift key; one hold per piece).
- **Paw Pong**: shows the longest rally, and that record is saved.

### Arcade-wide
- The homepage game cards are built from a shared `games.js` list (name, address, cover, category, and id). The card grid looks the same.
- A shared `kitty-ui.js` helper gives every game the same Home button (no emoji, pointing back to the right homepage view), the same sound toggle, and Pause (button, P key, and auto-pause when you leave the tab) where a game needs it.
- A sticker book is saved on the device (`kittyarcade-stickers`). Each game can award 1-3 stickers for easy milestones such as a first win or a new best. A gentle "New sticker!" note appears, and a "Your stickers" section is on the homepage. Stickers are drawn (no emoji). You can play every game without collecting any.
- Shared titles and control buttons use the homepage purple. Each game keeps its own background colors.
- Racing only had its header, Home, sound, and pause buttons restyled to match the arcade and stay easy to tap. Racing gameplay, the garage, upgrades, 8-ball, and saved progress were not changed. The extra Racing CSS cleanup was skipped, because the stylesheets overlap and a safe screenshot comparison was not done.

### Tests
- Added `tools/test_phase2.py` covering every game (load, start, pause where it applies, restart, input, save/load, phone portrait and landscape, desktop, console errors, missing files, and rapid restarts), plus the new Feed, maze, sticker, and homepage checks.
- Updated `tools/test_phase1.py` for the new Feed foods and 3-choice board.


## 2026-11-10 — Phase 1 phone and play fixes (preview only)

These changes are on the preview site only. They have not been merged to the live site.

### Fixed
- **Kitty Maze**: the maze and arrow buttons now fit on one phone screen. Setup hides once a maze starts, with a New Maze button to bring it back. The GitHub Pages footer and the house/title emojis are gone.
- **Feed the Kitty**: the board locks as soon as the 5th good food is caught, so the score cannot go past 5. Good foods are fish, chicken, cooked egg, and cat food. Foods that are not for kitties are onion, chocolate, and grapes. Each food has a short name under the picture. The "no thanks" reaction is gentler.
- **Kitty Memory**: starting a new game or a new level now cancels any leftover mismatch timer from the previous round.
- **Fish Catch**: Pause and Resume (button and the P key), plus auto-pause when you leave the tab. The timer and new fish do not keep going while paused, in both game modes.
- **Dress-Up**: Surprise Me, Take All Off, and Show Off stay on the screen on a phone even when the Hats tab is open.
- **Racing and Classic games**: pause, sound, and help buttons are at least 44 pixels so they are easier to tap. Racing's Home link no longer uses a house emoji.
- **Landscape**: Classic games, Fish Catch, Racing, and Kitty Maze now fit the board plus the important controls or Start button on short landscape phone screens.

### Tests
- Added `tools/test_phase1.py` for the fixes above, including a Memory test that restarts right after a mismatch.


## 2026-11-10 — Color Kitty and Where's Kitty go live

### Added
- **Color Kitty** (`color-kitty/`): three kitty coloring pages (Tabby, Fluffy, and Curious). Fill, pencil, marker, and eraser tools, undo and redo, and a dance celebration when you finish.
- **Where's Kitty?** (`wheres-kitty/`): find hidden kitties in three picture-book scenes (Forest Friends, Market Street, and Seaside Fun). Found kitties color in, and the whole picture fills with color when you find them all. Progress is saved on the device.
- Homepage cards for both games in the same grid as the existing adventures, plus a small site favicon so the browser no longer requests a missing icon.

### Preserved
- All existing family games and Classic Arcade games are unchanged.
- Sound on/off, Home links, and saved progress in the older games are left as they were.


## 2026-10-30 — Bigger celebrations and sound effects in every game

### Added
- **`assets/celebrate.js`** (shared, no libraries): full-screen confetti, fireworks (rockets that burst with pops), falling stars, floating hearts and sparkles. Each celebration rotates through combinations of 2-3 effects. Particle count is capped (about 200, 40 with reduced motion). 8 random kitty dances (Wiggle, Spin, Happy Hops, Swing and Sway, Moonwalk Slide, Shimmy Shake, Disco Point, Twist Time) for canvas kitties and CSS dances for page elements. With "reduce motion" turned on there are no fireworks or flashes, just a few slow stars and sparkles and a gentle sway.
- **`assets/sfx.js`** (shared): every sound is made with Web Audio (no audio files). The sounds are tap, click, card flip, good catch, match, gentle oops, countdown tick and final tick, kitty step, meow chirp, fanfare, firework whoosh and pop, and sparkle. A Sound on/off button (speaker icon plus text) is on the homepage and in every game. The setting is saved in localStorage (`kittyArcadeMuted`) and shared across all games. Sound unlocks on the first tap for iPhone.

### Changed
- **All 6 games** now use the shared celebration and sound scripts. Dress-Up's Show Off dances with the outfit on, and a new "New Dance" button picks another dance.
- **Kitty Maze**: the celebration emoji row in the win popup is now a dancing-kitty canvas. "New Maze" and "Fish found!" no longer have emojis. There is a step sound and a soft bump sound at walls.
- **Kitty Racing**: the finish-screen trophy and party emojis were removed and the emote buttons now read Dance, Wave and Jump. The header sound button controls the shared sound setting, which is now on by default. The service worker cache was bumped to v5 so phones get the update.

## 2026-10-30 — Dress-Up fit pass, Feed the Kitty update

### Changed
- **Kitty Dress-Up**: neckwear (scarf, bow tie, bell collar), outfits (sailor top, tutu, cape) and shoes (pink sneakers, red high-tops, rain boots) are now cut from AI edits of this exact kitty wearing each item (`kitty-dressup/assets/wear-*.webp`), aligned 1:1 with `base.webp`, so arms, paws, chin fur and tail stay in front where they should. Shoes swap the base to `base-nofeet.webp` so no bare toes poke out. Hats and glasses unchanged.
- **Feed the Kitty**: a wrong food takes 1 happy point away (never below 0). The cat emojis are replaced by kitty art with hungry / yum / yuck moods (`kitty-feed/assets/`). Food emojis kept; the house and plate emojis in the back link and title were removed.

## 2026-10-30 — Ben's requests: real cover art, no emojis, game upgrades

### Changed
- **Homepage**: all 6 emoji/SVG covers replaced with generated kitty-style cover art (`assets/covers/*.webp`, 640x480). Emojis removed from homepage text.
- **Kitty Fish Catch**: mode picker ("Catch 20 Fish": win at 20 fish, the 6th mess-up loses; "60-Second Challenge": each mess-up takes 1 fish off the total, never below 0). 8 junk items (boot, tin can, seaweed, rubber duck, sock, bottle, tire, kettle) and 4 fish as art sprites in `kitty-catch/assets/`. Counters for fish, mess-ups and timer. End screen with Play Again and Change Mode. Only catching junk counts as a mess-up; fish that fall past are not counted.
- **Kitty Dress-Up**: rebuilt. Kitty-style base cat with 19 transparent clothing layers (hats, glasses, neck items, outfits, shoes) positioned on the cat. Show Off now shows the same dressed kitty, dancing, with every item still on.
- **Kitty Memory**: Easy (8 cards), Medium (12) or Hard (20) picker before play, phone-fitted grid, kitty-style picture cards instead of emojis.

## 2026-10-30 — Four new games added

### Added
- **Kitty Fish Catch** (`kitty-catch/`): Tap falling fish before they swim away. Simple, forgiving, large touch targets.
- **Kitty Memory** (`kitty-memory/`): Classic memory match with 6 pairs of kitty-themed cards.
- **Kitty Dress-Up** (`kitty-dressup/`): Tap to put hats, scarves, and bows on a kitty, then show off.
- **Feed the Kitty** (`kitty-feed/`): Choose good foods (fish, milk, etc.) to make the kitty happy; bad foods get a silly reaction.
- Shared celebration atlas at `assets/kitty-celebrations-v4.png` (copied from racing).
- Every new game ends with a random dancing kitty celebration (dance / jump / wave poses from the atlas, random cat).
- Homepage updated with four new colorful game cards.

### Preserved
- Kitty Racing and Kitty Maze unchanged in mechanics and assets.
- Relative paths and Home navigation on all games.

## 2026-10-30 — Initial combined release

### Added
- Root `.nojekyll` file for reliable GitHub Pages deployment.
- Updated root `README.md` with clear structure and beginner upload instructions.
- This changelog.

### Verified / Preserved
- Merged all three source archives into a single project directory.
- Homepage (`index.html`) links correctly to both games.
- Kitty Racing retains all original mechanics, artwork, garage, rewards, Magic 8 Ball, service worker, and localStorage progress.
- Kitty Maze retains randomized solvable mazes, size options, cat color selection, and one-step directional controls.
- Both games include a Home navigation link back to the Arcade.
- All referenced assets (sprites, icons, CSS, JS modules) are present and load.

### Notes
- No gameplay changes were made to existing games.
- Progress migration between old and new hosting origins is intentionally not implemented; it requires explicit approval.
