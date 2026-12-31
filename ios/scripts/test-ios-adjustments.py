#!/usr/bin/env python3
"""Exercise the iOS-only bundling adjustments on a temporary deploy copy."""
from __future__ import annotations

import hashlib
import importlib.util
import pathlib
import shutil
import tempfile
import unittest
from html.parser import HTMLParser

SCRIPT = pathlib.Path(__file__).resolve().parent
ROOT = SCRIPT.parent.parent
spec = importlib.util.spec_from_file_location("ios_adjustments", SCRIPT / "apply-ios-adjustments.py")
adjustments = importlib.util.module_from_spec(spec)
spec.loader.exec_module(adjustments)


class Links(HTMLParser):
    def __init__(self, source: str) -> None:
        super().__init__()
        self.anchors = []
        self.resource_urls = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a":
            self.anchors.append(attrs.get("href", ""))
        elif tag in {"script", "img", "iframe", "link"}:
            self.resource_urls.append(attrs.get("src", attrs.get("href", "")))


def digest(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


class IOSAdjustments(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.bundle = pathlib.Path(cls.temp.name) / "Web"
        cls.source_files = [
            "about/index.html", "privacy/index.html", "parents/index.html",
            "app/privacy/index.html", "app/support/index.html", "kitty-racing/app.js",
        ]
        cls.originals = {name: digest(ROOT / "deploy" / name) for name in cls.source_files}
        shutil.copytree(ROOT / "deploy", cls.bundle)
        cls.previous_root = adjustments.WEB_ROOT
        adjustments.WEB_ROOT = cls.bundle
        adjustments.main()

    @classmethod
    def tearDownClass(cls):
        adjustments.WEB_ROOT = cls.previous_root
        cls.temp.cleanup()

    def test_website_sources_untouched(self):
        self.assertEqual(self.originals, {
            name: digest(ROOT / "deploy" / name) for name in self.source_files
        })

    def test_same_app_privacy_on_both_paths(self):
        app_policy = (self.bundle / "app/privacy/index.html").read_text()
        self.assertEqual(app_policy, (self.bundle / "privacy/index.html").read_text())
        self.assertIn("/app/support/index.html", Links(app_policy).anchors)
        self.assertNotIn("Draft for review", app_policy)
        self.assertNotIn("Ko-fi", app_policy)

    def test_support_contact_is_explicit_and_gated_by_shell(self):
        support = (self.bundle / "app/support/index.html").read_text()
        self.assertIn("Ben Jenkins", support)
        self.assertEqual(
            [a for a in Links(support).anchors if a.startswith("https://")],
            ["https://playkittyarcade.com/about/index.html#feedback"],
        )
        self.assertIn('id="feedback"', (ROOT / "deploy/about/index.html").read_text())
        self.assertIn("/app/privacy/index.html", Links(support).anchors)

    def test_no_external_resources_on_app_information_pages(self):
        for name in ["about/index.html", "parents/index.html",
                     "app/support/index.html", "app/privacy/index.html"]:
            with self.subTest(name=name):
                html = (self.bundle / name).read_text()
                self.assertNotIn("feedbackForm", html)
                self.assertNotIn("ko-fi.com", html.lower())
                self.assertNotIn("challenges.cloudflare.com", html)
                self.assertFalse(any(u.startswith(("https:", "http:", "//")) for u in Links(html).resource_urls))

    def test_racing_does_not_register_site_worker(self):
        racing = (self.bundle / "kitty-racing/app.js").read_text()
        self.assertNotIn("navigator.serviceWorker.register(", racing)
        self.assertIn("Game files are included in this app", racing)
        self.assertTrue((self.bundle / "ios-prepare.html").is_file())
        self.assertIn("navigator.serviceWorker.register(", (ROOT / "deploy/kitty-racing/app.js").read_text())


if __name__ == "__main__":
    unittest.main()
