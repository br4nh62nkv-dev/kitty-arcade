#!/usr/bin/env python3
"""Apply App Store adjustments to the bundled iOS copy of Kitty Arcade.

This script edits only the synced files under ios/KittyArcade/Web/.
It never writes to deploy/.
"""

from __future__ import annotations

import pathlib
import re
import sys

WEB_ROOT = pathlib.Path(__file__).resolve().parent.parent / "KittyArcade" / "Web"


def read(path: pathlib.Path) -> str:
    return path.read_text(encoding="utf-8")


def write(path: pathlib.Path, text: str) -> None:
    path.write_text(text, encoding="utf-8")




def adjust_about(html: str) -> str:
    html = html.replace(
        'content="The family story behind Kitty Arcade. Share a question, a comment, or a little support for free kitty games."',
        'content="The family story behind Kitty Arcade."',
    )
    html = html.replace(
        "<title>Our story, feedback & support | Kitty Arcade</title>",
        "<title>Our story | Kitty Arcade</title>",
    )
    html = html.replace(
        '<nav aria-label="Page navigation"><a href="../index.html">Games</a><a href="#feedback">Feedback</a><a href="#support">Support</a></nav>',
        '<nav aria-label="Page navigation"><a href="../index.html">Games</a><a href="../parents/index.html">For parents</a><a href="../privacy/index.html">Privacy</a></nav>',
    )

    grown_ups = re.search(
        r'<div class="grown-ups">.*?</div>\s*<div class="contact-layout">.*?</aside></div>',
        html,
        flags=re.DOTALL,
    )
    if not grown_ups:
        raise SystemExit("Could not find About feedback/support sections to remove")

    replacement = """<div class="grown-ups"><span class="grown-up-mark" aria-hidden="true"><svg class="icon"><use href="#paw"/></svg></span><div><p class="eyebrow">FOR GROWN-UPS</p><h2>Made for little paws.</h2><p>This app plays fully offline. Games stay free, with no ads, accounts, or chat. Progress stays on this device. Read the parent guide and privacy information for more.</p></div></div>
<div class="contact-layout">
<section class="panel" aria-labelledby="offlineTitle">
<h2 id="offlineTitle">Play stays on this device.</h2>
<p class="section-lead">Kitty Arcade for iPhone and iPad plays offline. Grown-ups can contact us through the app support page.</p>
<p>Favorites, stickers, and game saves use local storage on this device. A grown-up can read more in the parent guide and privacy pages, or <a class="text-link" href="/app/support/index.html">contact app support</a>.</p>
<p><a class="text-link" href="../parents/index.html">For parents</a> · <a class="text-link" href="../privacy/index.html">Privacy</a></p>
</section>
<aside class="support-column">
<section class="little-note" aria-labelledby="playTitle"><svg class="icon" aria-hidden="true"><use href="#paw"/></svg><h3 id="playTitle">Made for little imaginations.</h3><p>The main collection is made especially for ages 4–8. Classic Arcade has familiar challenges for older players, too.</p><a class="text-link" href="../index.html">Back to the games</a></section>
</aside></div>"""
    html = html[: grown_ups.start()] + replacement + html[grown_ups.end() :]
    html = html.replace('<script src="../games.js"></script><script src="../assets/sfx.js"></script><script src="about.js"></script>',
                        '<script src="../assets/sfx.js"></script>')
    if "ko-fi.com" in html.lower() or "feedbackForm" in html or "turnstile" in html.lower():
        raise SystemExit("About page still contains Ko-fi, feedback form, or Turnstile after adjustment")
    return html


def adjust_parents(html: str) -> str:
    html = html.replace(
        'content="A grown-up’s guide to Kitty Arcade: ages, free play, device support, local saves, feedback, and optional support."',
        'content="A grown-up’s guide to Kitty Arcade: ages, free play, device support, and local saves."',
    )
    html = html.replace(
        """<article class="family-card"><span class="card-marker" aria-hidden="true">04</span><h3>Support is for grown-ups</h3><p>Optional Ko-fi support lives on the About page and opens a separate website. Supporting the project does not unlock games or change a child’s rewards.</p><a class="text-link" href="../about/index.html#support">About optional support</a></article>""",
        """<article class="family-card"><span class="card-marker" aria-hidden="true">04</span><h3>Play stays on this device</h3><p>The iPhone and iPad app is fully offline. Every game is included, with no ads, accounts, or chat. Progress stays on this device.</p><a class="text-link" href="../privacy/index.html">Read the privacy information</a></article>""",
    )
    html = html.replace(
        "No app installation is required. Kitty Arcade is designed for modern browsers on iPhone, iPad, and desktop computers. Browser versions and devices vary; if something feels difficult to use, please tell us.",
        "Kitty Arcade is designed for iPhone and iPad, in portrait and landscape. If something feels difficult to use, a grown-up can check the privacy page for how local saves work.",
    )
    html = html.replace(
        "Kitty Racing can cache its game files after an online visit for optional offline play. Check its offline status before relying on it without a connection. The whole collection is not promised to work offline.",
        "Every game in this app is included on the device and can be played offline.",
    )
    html = html.replace(
        """<p>We cannot recover local saves from a server account. You can report what happened without including a child’s personal information.</p><a class="text-link" href="../about/index.html#feedback">Report a save problem</a>""",
        """<p>We cannot recover local saves from a server account.</p>""",
    )
    html = html.replace(
        """<section class="family-contact" aria-labelledby="helloTitle"><div><p class="eyebrow">QUESTIONS, COMMENTS, OR SNIDE REMARKS?</p><h2 id="helloTitle">We’re listening. Kitty ears and all.</h2><p>Grown-ups can report a problem, share an idea, or ask a privacy question through the private contact form. Nothing is posted publicly.</p></div><a class="button family-primary" href="../about/index.html#feedback">Contact Kitty Arcade</a></section>""",
        """<section class="family-contact" aria-labelledby="helloTitle"><div><p class="eyebrow">FOR GROWN-UPS</p><h2 id="helloTitle">A little guide for families.</h2><p>Read our privacy information or contact us for help with the offline app.</p></div><a class="button family-primary" href="/app/support/index.html">App support</a></section>""",
    )
    html = html.replace(
        "The separate feedback area is intended for grown-ups, and its reply-email field is optional. Please leave children’s names and other private details out of messages.",
        "The games never ask for a name or email.",
    )
    html = html.replace(
        "Free browser games for little imaginations. No game accounts, ads, or public chat.",
        "Free games for little imaginations. No game accounts, ads, or public chat.",
    )
    html = html.replace(
        "Open a browser. Pick a game.",
        "Open the app. Pick a game.",
    )
    html = html.replace(
        "That choice is shared across games in the same browser.",
        "That choice is shared across games on this device.",
    )
    html = html.replace(
        "Progress stays in this browser.",
        "Progress stays on this device.",
    )
    html = html.replace(
        "Stickers, favorites, records, and saved creations use your browser’s local storage. They are not tied to an account and do not automatically move between phones, tablets, computers, or browsers.",
        "Stickers, favorites, records, and saved creations stay on this device. They are not tied to an account and do not automatically move between phones, tablets, or other devices.",
    )
    html = html.replace(
        "Private browsing, storage limits, clearing website data, or changing the website address can affect saved information. Download any pictures you want to keep using the games’ picture-save options.",
        "Deleting the app or clearing its data can remove saved information. Save any pictures you want to keep using the games’ picture-save options.",
    )
    html = html.replace(
        "Try the same browser and website address you used before. Check that you are not in a private-browsing session. Some games, especially Builder, offer saved gardens or recovery choices. Please avoid clearing website data while trying to recover a save.",
        "Open Kitty Arcade on this same device. Some games, especially Builder, offer saved gardens or recovery choices. Please avoid deleting the app while trying to recover a save.",
    )
    html = html.replace(
        "You can remove Kitty Arcade’s website data in your browser settings. This also removes local progress, stickers, favorites, creations, and cached offline files for that website address.",
        "You can delete Kitty Arcade from the device. This also removes local progress, stickers, favorites, and creations.",
    )
    if "ko-fi.com" in html.lower() or "Ko-fi" in html:
        raise SystemExit("Parents page still mentions Ko-fi after adjustment")
    return html




COPY_REPLACEMENTS = (
    ("About &amp; contact", "About"),
    ("About & contact", "About"),
    ("in this browser", "on this device"),
    ("on this browser", "on this device"),
    ("This browser", "This device"),
    ("this browser", "this device"),
    ("same browser", "same device"),
    ("your browser’s local storage", "local storage on this device"),
    ("your browser's local storage", "local storage on this device"),
)


def rewrite_browser_copy(root: pathlib.Path) -> None:
    """Make bundled website copy read naturally in the offline iOS app."""
    for path in root.rglob("*"):
        if path.suffix.lower() not in {".html", ".js"} or not path.is_file():
            continue
        original = read(path)
        updated = original
        for old, new in COPY_REPLACEMENTS:
            updated = updated.replace(old, new)
        if updated != original:
            write(path, updated)


def main() -> int:
    about = WEB_ROOT / "about" / "index.html"
    parents = WEB_ROOT / "parents" / "index.html"
    privacy = WEB_ROOT / "privacy" / "index.html"
    app_privacy = WEB_ROOT / "app" / "privacy" / "index.html"
    app_support = WEB_ROOT / "app" / "support" / "index.html"
    for path in (about, parents, privacy, app_privacy, app_support):
        if not path.is_file():
            raise SystemExit(f"Missing synced file: {path}")

    write(about, adjust_about(read(about)))
    write(parents, adjust_parents(read(parents)))
    # Keep legacy privacy links working with the same app-specific policy.
    write(privacy, read(app_privacy))
    # The app bundle is already offline. Do not let Racing install a web
    # service worker that could serve old code after an App Store update.
    racing = WEB_ROOT / "kitty-racing" / "app.js"
    original = read(racing)
    marker = "if('serviceWorker' in navigator){window.addEventListener('load',"
    lines = original.splitlines(keepends=True)
    matches = [i for i, line in enumerate(lines) if line.startswith(marker)]
    if len(matches) != 1:
        raise SystemExit("Racing service-worker registration changed; review the iOS adjustment")
    lines[matches[0]] = "document.getElementById('offline-status').textContent='Game files are included in this app. Play offline any time.';\n"
    write(racing, "".join(lines))
    # This page is outside Racing's worker scope. On app launch the native
    # shell removes only the old Racing registration/caches before gameplay.
    write(WEB_ROOT / "ios-prepare.html", "<!doctype html><html lang='en'><head><meta charset='utf-8'><title>Preparing Kitty Arcade</title></head><body>Preparing the games…</body></html>\n")
    rewrite_browser_copy(WEB_ROOT)
    leftover = []
    for path in WEB_ROOT.rglob("*"):
        if path.suffix.lower() not in {".html", ".js"} or not path.is_file():
            continue
        text = read(path)
        if "in this browser" in text or "on this browser" in text or "About &amp; contact" in text:
            leftover.append(str(path.relative_to(WEB_ROOT)))
    if leftover:
        raise SystemExit("iOS copy still mentions the browser or website contact: " + ", ".join(leftover))
    print("Applied iOS App Store adjustments to about, parents, and privacy pages")
    return 0


if __name__ == "__main__":
    sys.exit(main())
