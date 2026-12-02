#!/usr/bin/env python3
"""Serve deploy/ on a temporary loopback port and run selected browser suites."""
import argparse
import os
import signal
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]
SUITES = ('mobile_reliability', 'builder_missions', 'builder_companions', 'classic_companions', 'classic_variety', 'bakery_piping', 'car_wash_garage', 'pong_practice', 'finishing_review', 'little_search', 'memory_decks', 'balloon_workshop', 'picture_review', 'tower_landmarks', 'wardrobe', 'color_studio', 'color_brushes', 'claw_plush', 'rescue_trails', 'maze_garden', 'racing_refresh', 'builder_gardens', 'pond', 'feed_care', 'arcade_progress', 'racing_offline', 'kid_safe', 'phase1', 'phase2', 'new_games', 'yarn_breaker', 'classic', 'over', 'tower', 'homepage', 'builder', 'builder_iso', 'builder_release', 'car_wash', 'car_wash_studio', 'car_wash_outline', 'balloon_pop', 'balloon_motion', 'bakery', 'bakery_studio', 'rescue')
DEFAULT_SUITES = ('mobile_reliability', 'builder_missions', 'builder_companions', 'classic_companions', 'classic_variety', 'bakery_piping', 'car_wash_garage', 'pong_practice', 'finishing_review', 'little_search', 'memory_decks', 'balloon_workshop', 'picture_review', 'tower_landmarks', 'wardrobe', 'color_studio', 'color_brushes', 'claw_plush', 'rescue_trails', 'maze_garden', 'racing_refresh', 'builder_gardens', 'pond', 'feed_care', 'arcade_progress', 'racing_offline', 'kid_safe', 'phase1', 'phase2', 'new_games', 'yarn_breaker', 'tower', 'homepage', 'builder', 'car_wash', 'car_wash_studio', 'car_wash_outline', 'balloon_pop', 'balloon_motion', 'bakery', 'bakery_studio', 'rescue')


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass



def suite_groups(pid):
    # Browser drivers can start their own sessions. Include detached descendants.
    parents = {}
    for line in subprocess.check_output(['ps', '-eo', 'pid=,ppid='], text=True).splitlines():
        child, parent = map(int, line.split())
        parents[child] = parent
    family = {pid}
    while True:
        children = {child for child, parent in parents.items() if parent in family}
        if children <= family:
            break
        family |= children
    groups = {pid}
    for child in family:
        try:
            group = os.getpgid(child)
            if group != os.getpgrp():
                groups.add(group)
        except ProcessLookupError:
            pass
    return groups


def run_suite(command, timeout):
    """Stop the browser/driver tree too when a scenario exceeds its budget."""
    with subprocess.Popen(command, start_new_session=os.name == 'posix') as process:
        try:
            return process.wait(timeout=timeout)
        except subprocess.TimeoutExpired:
            groups = suite_groups(process.pid) if os.name == 'posix' else set()
            if os.name == 'posix':
                for group in groups:
                    try:
                        os.killpg(group, signal.SIGTERM)
                    except ProcessLookupError:
                        pass
            else:
                process.kill()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
            finally:
                for group in groups:
                    try:
                        os.killpg(group, signal.SIGKILL)
                    except ProcessLookupError:
                        pass
            raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('suites', nargs='*', help='Suites: '+', '.join(SUITES)+' (default: maintained game suites)')
    parser.add_argument('--screenshots', type=Path, default=ROOT / 'review-screens')
    args = parser.parse_args()
    suites = args.suites or list(DEFAULT_SUITES)
    if any(suite not in SUITES for suite in suites):
        parser.error('Unknown suite; choose from '+', '.join(SUITES))
    failures = []
    handler = partial(QuietHandler, directory=str(ROOT / 'deploy'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            base = f'http://127.0.0.1:{server.server_port}'
            for suite in suites:
                print(f'Running {suite} against {base}', flush=True)
                # Isometric Builder covers successive construction phases and hunts
                # at eight sizes in both engines, including real-time toy journeys.
                suite_timeout = 1200 if suite in ('mobile_reliability','builder_iso','builder_missions','builder_companions','classic_variety','classic_companions') else 900 if suite in ('rescue','car_wash_studio','memory_decks') else 600
                try:
                    returncode = run_suite([sys.executable, '-u', str(ROOT / 'tools' / f'test_{suite}.py'),
                                             base, str(args.screenshots.resolve() / suite)],
                                            timeout=suite_timeout)
                    if returncode:
                        failures.append(suite)
                except subprocess.TimeoutExpired:
                    print(f'{suite} exceeded {suite_timeout} seconds', flush=True)
                    failures.append(suite)
        finally:
            server.shutdown()
            thread.join()
    print('Failed suites: '+', '.join(failures) if failures else 'All selected suites passed')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
