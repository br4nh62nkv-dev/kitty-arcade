# Sharing previews and iPhone home-screen icons

Prepared on `codex/sharing-and-home-screen-icons` from latest main `219a25204f008f225a430b2928006ce3dc85d563`. This is a review branch/PR, not a merge or hosted deployment.

The homepage previously supplied only a small pixel-art favicon. It had no explicit Apple touch icon, home-screen name or social-card metadata, which allowed generic iPhone home-screen lettering and small link previews. The update uses the existing site paw and unchanged three-kitty crew illustration for consistent branding.

## Files and behavior

- `/apple-touch-icon.png`: opaque 180×180 PNG, white paw on a purple gradient. Square artwork fills the entire image; iOS supplies its own rounded mask. No tiny lettering.
- `/favicon.ico`: matching 16×16, 32×32 and 48×48 PNG frames in a standard multi-resolution ICO. The original icon is retained byte for byte at `/assets/brand/favicon-legacy.ico`.
- `/assets/brand/paw.svg`: compact scalable icon using the homepage's existing paw geometry.
- `/assets/brand/kitty-arcade-share-v1.jpg`: 1200×630 JPEG, approximately 113 KB, featuring the existing crew, wordmark and “Let’s play!” The crew image is composed unchanged by the browser; no game artwork is regenerated or replaced.
- The homepage supplies Apple touch-icon/application-name metadata, an explicit “Kitty Arcade” shortcut label, canonical public URL, Open Graph title/description/site/image/type/dimensions/alternative text, and a large Twitter-style summary card. Crawler metadata is present in the original static HTML and does not depend on JavaScript.

The homepage title, body, game registry, navigation, filters, saved-data formats and scripts remain unchanged. All **294 other existing deployed files** match the released source byte for byte, including all artwork, game icons, sound/sticker helpers and Racing's offline worker. No root manifest, standalone-mode flag, service worker, package or external runtime request is introduced. Racing retains its own explicit installation icons. No release marker/cache bump is needed until publication is approved; Racing's precached files are unchanged.

Scope is the main arcade homepage and shared root icons. Individual game-specific rich link cards are not introduced in this change.

## Rebuilding the assets

The optional developer tool uses the existing Playwright/Chromium test environment and Python standard library; the website still has no build step or new runtime dependency.

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
python tools/build_brand_assets.py --review docs/sharing-icons-review
python tools/run_tests.py homepage --screenshots /tmp/kitty-sharing-homepage
```

The editable card layout is `tools/branding/share-card.html`; icon review source is `tools/branding/icon-preview.html`. The browser renders local SVG/HTML and the existing local crew illustration without external assets or fonts. System-font/browser variations can slightly alter rasterization; inspect regenerated assets before committing. To intentionally redesign the social card later, use a new versioned filename and update both metadata references, rather than relying on social services to refresh a previously cached image URL.

## Validation and limits

- **37/37 sharing/icon checks**: raw HTTP crawler metadata without script execution; unique canonical/public image URLs, label and alternative text; valid MIME types; complete ICO frame directory/bounds; actual 180/16/32/48-pixel icon decoding and opaque readable paw in Chromium/WebKit; actual 1200×630 JPEG decoding; original favicon and all other runtime files preserved; homepage body/scripts byte-identical to main.
- **382/382 maintained homepage checks passed** in Chromium/WebKit across phone/tablet/desktop sizes, including filters, favorites, stickers, Classic navigation, controls, layout and saved data.
- The sharing card is about 113 KB. New touch icon is about 21 KB; multi-resolution ICO about 4.7 KB; SVG about 1 KB. The sharing card is referenced by metadata, not added as a visible image/download to the homepage layout.
- Chromium/WebKit browser checks are emulation, not a test of Apple's actual Messages crawler or physical iPhone Add to Home Screen UI. The icon review image is a labeled browser-rendered concept, not a claimed iOS screenshot.

[Asset verification results](sharing-icons-review/validation.json)

![New icon at home-screen and browser sizes](sharing-icons-review/icons.jpg)
![Sharing card](../deploy/assets/brand/kitty-arcade-share-v1.jpg)

## After an approved publication

1. Verify the actual public HTML and absolute image/icon endpoints, including correct content types, before testing a newly sent link. Apple/other services choose whether to show a large or compact card and may retain earlier previews; metadata cannot force a particular Messages layout or immediate cache refresh.
2. Add a fresh shortcut from Safari to check the icon and “Kitty Arcade” label. Existing shortcuts may retain their old artwork. Keep existing shortcuts until the new one is checked; do not clear website data to refresh branding, because doing so removes game progress and creations.
3. Check real iPhone/iPad Safari and a newly sent Messages link. Do not claim those tests from desktop emulation alone.

## Approved publication preparation — December 3, 2026

Owner subsequently approved: “Looks good, go live.” The feature branch adds release marker `2026-12-03-sharing-icons`; the 419 checked implementation and artwork are otherwise unchanged. Merge and exact-source production publication are authorized. Final deployment/source and live checks will be recorded in PR #43. Physical iPhone/Messages rendering still needs verification after publication.
