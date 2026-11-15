# Kitty Arcade repository instructions

## Audience and design
- Develop the main collection primarily for children ages 4–8. Keep Classic Arcade distinct for older players.
- Keep artwork bright, colorful, polished, and cohesive. Follow the existing rounded panels, purple controls, system fonts, and drawn kitty art. Do not introduce emoji in UI or artwork.
- Use short instructions, large controls, gentle feedback, and forgiving initial difficulty. Avoid frightening or violent content.
- Keep games free of ads, tracking, accounts, chat, and external runtime requests.

## Workflow and approval
- Never modify or commit directly on main. Start a separate feature branch for each approved project from current main.
- Inspect current remote branches and open pull requests before editing overlapping files, especially chatgpt/color-kitty and chatgpt/wheres-kitty. Preserve existing work; do not reset or force-push others' branches.
- Complete only the approved scope. Do not merge pull requests, enable auto-merge, or deploy to production or preview hosting without express user approval. Publishing a feature branch or draft PR is not deployment approval.
- Use focused commits and describe the problem, resulting behavior, validation, and limitations in PRs. Distinguish repository changes, hosted previews, and production releases in the changelog.

## Preservation and architecture
- Preserve existing gameplay, artwork, routes, game IDs, earned progress, and storage formats unless explicitly directed otherwise. See docs/saved-data.md. Never clear unrelated localStorage or caches. Necessary migrations must retain existing data.
- deploy/ is the static site; prefer HTML, CSS, and modern JavaScript without a build step. Reuse shared assets and helpers rather than duplicating them. Justify new dependencies and bundle runtime resources locally.
- Register new games in deploy/games.js, update navigation mappings in deploy/assets/kitty-ui.js where needed, and retain existing category hashes and Home links.
- Use chatgpt-starter-pack/ as design guidance. Its single-file delivery format is for drafts; separate local JS/CSS files are appropriate in the repository.
- Treat Racing's overlapping stylesheets and scoped service worker carefully. Validate affected layouts and offline updates before changing them; do not broaden cache deletion.

## Input, animation, and accessibility
- Prioritize iPhone, iPad, and desktop browsers, both orientations, resizing, safe areas, and high pixel density. Keep essential play controls visible without scrolling while playing.
- Provide touch and suitable keyboard/mouse input, targets at least 44 CSS pixels, visible keyboard focus, accessible control names, and sufficient contrast.
- Restrict scroll/gesture suppression to interactive surfaces where possible; preserve ordinary page navigation.
- Use requestAnimationFrame with time-based movement. Use fixed simulation steps and bounded catch-up for physics. Difficulty must behave consistently on 60Hz and 120Hz displays.
- Pause active simulations when hidden, support pause/resume for timed games, respect reduced motion, and use the shared sound setting with audio unlocked through user interaction.

## Validation
- Follow README.md for local setup and test commands. Run relevant suites and all suites affected by shared changes. Do not weaken assertions merely to obtain a pass.
- Check gameplay, pause/restart, saved-data round trips, existing-data preservation, missing assets, console errors, touch controls, and viewport fit as applicable. Update game-count assertions intentionally when adding games.
- Use Chromium and WebKit automation where applicable. Real iPhone/iPad Safari checks remain necessary for touch, rotation, audio, downloads, and offline updates; emulation does not establish device compatibility.
- Report commands, results, baseline failures, and untested browsers/devices accurately. Document environment limitations; do not claim checks that were not run.
