#!/usr/bin/env python3
"""Focused floating-balloon regression; included in the maintained default run."""
import sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
from balloon_motion_checks import run_motion_checks
BASE,SHOT=test_options('balloon_motion');results=[]
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
with sync_playwright() as pw:
 for engine,launch in [('chromium',lambda:launch_chromium(pw)),('webkit',lambda:pw.webkit.launch())]:
  b=launch()
  try:run_motion_checks(b,engine,BASE,SHOT,rec)
  finally:b.close()
print(f'{sum(results)}/{len(results)} floating balloon browser checks passed',flush=True)
sys.exit(0 if all(results) else 1)
