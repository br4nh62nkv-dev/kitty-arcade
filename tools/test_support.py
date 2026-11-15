"""Shared CLI and Chromium setup for the standalone browser checks."""
import argparse
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_options(suite):
    parser = argparse.ArgumentParser(description=f'Kitty Arcade {suite} browser checks')
    parser.add_argument('base_url', nargs='?', default='http://127.0.0.1:8770',
                        help='URL of a local test server (default: %(default)s)')
    parser.add_argument('screenshots', nargs='?', type=Path,
                        default=ROOT / 'review-screens' / suite,
                        help='Screenshot output directory')
    options = parser.parse_args()
    options.screenshots.mkdir(parents=True, exist_ok=True)
    return options.base_url.rstrip('/'), options.screenshots


def launch_chromium(playwright):
    # Default to the browser installed by Playwright, matching its driver version.
    executable = os.environ.get('KITTY_CHROMIUM_EXECUTABLE')
    options = {'executable_path': executable} if executable else {}
    return playwright.chromium.launch(**options)
