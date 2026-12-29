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


def strip_external_anchors(html: str) -> str:
    """Keep link text, drop outbound http(s) anchors so kids cannot tap out."""
    return re.sub(
        r'<a\s+[^>]*href=["\']https?://[^"\']+["\'][^>]*>(.*?)</a>',
        r"\1",
        html,
        flags=re.IGNORECASE | re.DOTALL,
    )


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
<p class="section-lead">Kitty Arcade for iPhone and iPad does not send messages or open other websites from this page.</p>
<p>Favorites, stickers, and game saves use local storage on this device. A grown-up can read more in the parent guide and privacy pages.</p>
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
        """<section class="family-contact" aria-labelledby="helloTitle"><div><p class="eyebrow">FOR GROWN-UPS</p><h2 id="helloTitle">A little guide for families.</h2><p>Read our family story and the privacy information for how this offline app keeps play on the device.</p></div><a class="button family-primary" href="../about/index.html">Read our story</a></section>""",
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


def adjust_privacy(html: str) -> str:
    html = html.replace(
        'content="Privacy information for Kitty Arcade: browser saves, hosting and analytics, private feedback, optional support, and parent requests."',
        'content="Privacy information for the Kitty Arcade iPhone and iPad app: local saves and parent requests."',
    )
    html = html.replace(
        "<title>Privacy information — review draft | Kitty Arcade</title>",
        "<title>Privacy information | Kitty Arcade</title>",
    )
    html = html.replace(
        "How Kitty Arcade handles local saves, website requests, feedback, and optional support.",
        "How the Kitty Arcade app handles local saves on this device.",
    )
    html = html.replace(
        """<aside class="draft-notice" aria-labelledby="draftTitle"><strong id="draftTitle">Draft for review</strong><p>Additional public contact disclosures are awaiting confirmation, and privacy review is still to be completed. The operator, feedback retention, and current payment provider are described below. This remains a review draft.</p><span>Draft updated December 12, 2026</span></aside>""",
        """<aside class="draft-notice" aria-labelledby="draftTitle"><strong id="draftTitle">App privacy</strong><p>This page describes the offline iPhone and iPad app. Games do not use ads, accounts, chat, or tracking. Progress stays on this device.</p></aside>""",
    )
    html = html.replace(
        '<a href="#hosting">Hosting &amp; analytics</a><a href="#feedback-data">Private feedback</a><a href="#support-data">Optional support</a>',
        '<a href="#hosting">This app</a><a href="#feedback-data">Messages</a><a href="#support-data">Purchases</a>',
    )
    html = html.replace(
        "Kitty Arcade is a family-made collection of browser games.",
        "Kitty Arcade is a family-made collection of games.",
    )
    html = html.replace(
        "Saved game data stays in the browser. Website hosting and security services still process technical requests. If a grown-up sends feedback or chooses to support the project, those activities involve the services described below.",
        "Saved game data stays on this device. This app does not include a feedback form, donation link, or advertising.",
    )
    html = html.replace(
        "Picture exports are created in the browser and downloaded to your device.",
        "Picture exports are created on this device and saved to Photos or Files.",
    )
    html = html.replace(
        "The homepage can keep a short list of recent game picks in this browser, with no names or visit times.",
        "The homepage can keep a short list of recent game picks on this device, with no names or visit times.",
    )
    html = html.replace(
        "Games store progress, records, stickers, favorites, sound preferences, and some creations in your browser’s local storage.",
        "Games store progress, records, stickers, favorites, sound preferences, and some creations in local storage on this device.",
    )
    html = html.replace(
        "Local data can remain until you remove it, the browser clears it, or a game’s own save/reset choices replace it. It is specific to the browser, device, and website address you used. Private browsing and browser storage limits can make saves temporary or unavailable.",
        "Local data can remain until you delete the app, a game’s own save/reset choices replace it, or the device clears app data. Saves stay on this device.",
    )
    html = html.replace(
        """<h3>To remove local information</h3><ol><li>Open your browser’s settings and find its website data or site-storage controls.</li><li>Find <strong>playkittyarcade.com</strong>. If you used <strong>www.playkittyarcade.com</strong>, check that address too.</li><li>Remove that website’s data. Menu names differ between browsers; you do not need to clear every website’s history.</li></ol>""",
        """<h3>To remove local information</h3><ol><li>Delete Kitty Arcade from the device, or use a game’s own reset choices where offered.</li><li>Reinstalling the app starts with empty local saves.</li></ol>""",
    )
    html = html.replace(
        "It can also remove stickers, favorites, sound preferences, and Racing’s cached offline files. Download pictures you want to keep first. We cannot restore deleted browser saves from a server account.",
        "It can also remove stickers, favorites, and sound preferences. Save pictures you want to keep first. We cannot restore deleted local saves from a server account.",
    )
    html = html.replace(
        "Clearing website data does not delete pictures already saved in Photos or Files, messages already sent to us, or records held by an external payment service. Contact us about information sent to the project.",
        "Deleting the app does not delete pictures already saved in Photos or Files.",
    )
    html = html.replace(
        "<h2>Hosting, security, and current analytics</h2>",
        "<h2>This offline app</h2>",
    )
    html = html.replace(
        """<p>Cloudflare hosts and delivers Kitty Arcade. Serving requests and protecting the website can involve technical information such as an IP address, browser/device details, requested URLs, request times, and security signals. These requests occur even without a game account.</p><p><strong>Cloudflare Web Analytics is disabled.</strong> New online page loads do not receive its optional visitor-analytics script. An already open page or an older offline copy can still contain the previous script until you reconnect and reload. Racing refreshes its offline files after an online visit without deleting your saved progress.</p><p>Disabling optional analytics does not disable hosting, security, or contact-form spam protection, and does not erase measurements already collected. Cloudflare’s processing and retention of earlier analytics and hosting/security information are described in its policies.</p><p><a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">Cloudflare privacy policy</a> · <a href="https://developers.cloudflare.com/web-analytics/faq/" rel="noreferrer">Cloudflare analytics details</a></p>""",
        """<p>The iPhone and iPad app includes the games on the device and does not need a network connection to play. It does not load advertising, analytics, or third-party game services.</p>""",
    )
    html = html.replace(
        "<h2>Private feedback from grown-ups</h2>",
        "<h2>Messages</h2>",
    )
    html = html.replace(
        """<p>The contact form asks for a message and optionally a reply email and game choice. Please do not send children’s names, school details, addresses, photos, or other private information. Feedback is intended for grown-ups.</p><p>Cloudflare Turnstile processes technical signals such as an IP address and browser information for spam protection. Cloudflare also describes using these signals to improve its bot detection. After verification, Cloudflare’s Email Sending service delivers your message to our private Gmail inbox. A supplied reply email becomes the message’s Reply-To address. We use feedback to respond and address problems or ideas; it is not published on the website or added to a mailing list.</p><p>The form keeps unfinished text in the open page while you edit or retry; it does not save a feedback draft in local storage. Reloading or closing the page can discard it. Sending a message creates an email record outside your device.</p><p class="choice-note retention-policy"><strong>Feedback retention:</strong> we keep feedback while addressing it and delete the message and related correspondence within <strong>30 days after the matter is resolved</strong>. You can use the contact form to request earlier removal. This is our inbox-management practice; the form does not automatically delete email.</p><p>Cloudflare and Google process delivery and mailbox data under their own service policies. If you send information about a child by mistake, use the contact form to request review or removal without repeating the sensitive details.</p><p><a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">Cloudflare privacy policy</a> · <a href="https://www.cloudflare.com/turnstile-privacy-policy/" rel="noreferrer">Turnstile privacy addendum</a> · <a href="https://policies.google.com/privacy" rel="noreferrer">Google privacy policy</a></p>""",
        """<p>This app does not include a contact form and does not send messages from the device. Games do not ask for a name, email, or other personal information.</p>""",
    )
    html = html.replace(
        "<h2>Optional Ko-fi support</h2>",
        "<h2>Purchases</h2>",
    )
    html = html.replace(
        """<p>Support is optional and intended for grown-ups. The link opens Ko-fi on a separate website; there is no embedded payment widget in the games. Every game remains available without contributing.</p><p>Ko-fi and its payment providers process support transactions. The project can receive supporter information made available to creators, such as a chosen name, email, message, and transaction details. We do not receive payment-card numbers through the Kitty Arcade website.</p><p>Payments through our Ko-fi page are currently processed by <strong>Stripe</strong>. We do not download supporter records or maintain a separate supporter database. We can access information available in our Ko-fi and Stripe accounts to address payment questions. Records held in those accounts are subject to Ko-fi’s and Stripe’s retention and deletion practices, including transaction record requirements; the feedback-email period above is not a promise to delete payment-provider records after 30 days. Clearing browser game data does not remove those records.</p><p>If we add another payment provider, we will update this information.</p><p><a href="https://more.ko-fi.com/privacy" rel="noreferrer">Ko-fi privacy policy</a> · <a href="https://help.ko-fi.com/hc/en-us/articles/360009392953-What-information-do-supporters-share-Public-private-options" rel="noreferrer">Information Ko-fi shares with creators</a> · <a href="https://stripe.com/privacy" rel="noreferrer">Stripe privacy policy</a></p>""",
        """<p>Every game in this app is included. There are no in-app purchases, donation links, or paid upgrades.</p>""",
    )
    html = html.replace(
        "A parent or guardian can contact us to ask what information was sent to the project, request access or correction, ask for deletion, or ask that it no longer be used. Include only the information needed to locate the message or transaction, such as the approximate date and the reply address used.",
        "A parent or guardian can review local saves on the device. This app does not send children’s information to Kitty Arcade.",
    )
    html = html.replace(
        "We may need to confirm that a request comes from the appropriate person. Please do not send identity documents or a child’s private details through the form. We will discuss an appropriate next step if more information is needed.",
        "Please do not include a child’s private details in any note a grown-up keeps outside the app.",
    )
    html = html.replace(
        "Browser saves are held on your device, so removal uses the browser settings described above. Information held by Cloudflare, Google, Ko-fi, or payment providers is also subject to those services’ policies.",
        "Saves are held on this device, so removal uses the steps described above.",
    )
    html = html.replace(
        '<a class="text-link" href="../about/index.html#feedback">Send a privacy request</a>',
        '<a class="text-link" href="../about/index.html">Read our family story</a>',
    )
    html = html.replace(
        "The contact form sends privately to the operator and can be used for feedback or privacy requests. The recipient’s personal email address is kept private. A dedicated public email address has not yet been set up, so no unverified address is listed here. Additional public contact disclosures and applicable privacy review remain to be completed before this policy is finalized.",
        "The iPhone and iPad app is an offline copy of the games. It does not include a contact form.",
    )
    html = html.replace(
        '<a class="text-link" href="../about/index.html#feedback">Contact the operator</a>',
        '<a class="text-link" href="../about/index.html">Read our family story</a>',
    )
    html = html.replace(
        "When the project’s information practices change, this page should be updated to describe those practices. A publication date will be added when the final version is approved.",
        "When the app’s information practices change, this page should be updated to describe those practices.",
    )
    html = strip_external_anchors(html)
    if re.search(r'href=["\']https?://', html, flags=re.IGNORECASE):
        raise SystemExit("Privacy page still contains outbound links after adjustment")
    if "Ko-fi" in html or "Turnstile" in html or "ko-fi.com" in html.lower():
        raise SystemExit("Privacy page still mentions Ko-fi or Turnstile after adjustment")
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
    for path in (about, parents, privacy):
        if not path.is_file():
            raise SystemExit(f"Missing synced file: {path}")

    write(about, adjust_about(read(about)))
    write(parents, adjust_parents(read(parents)))
    write(privacy, adjust_privacy(read(privacy)))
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
