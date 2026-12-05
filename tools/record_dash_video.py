#!/usr/bin/env python3
"""Record a short Kitty Dash gameplay clip (844x390) with a tiny auto-player, for review.
Usage: python tools/record_dash_video.py BASE OUTDIR [seconds] [mode]"""
import sys, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE = sys.argv[1].rstrip('/'); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
SECS = float(sys.argv[3]) if len(sys.argv) > 3 else 10; MODE = sys.argv[4] if len(sys.argv) > 4 else 'endless'
BOT = r'''() => { if (window.__bot) return; window.__bot = setInterval(() => {
  const s = KittyDash.state(); if (s.phase !== 'play') return;
  const fire = (t, k) => document.dispatchEvent(new KeyboardEvent(t, {key: k, bubbles: true, cancelable: true}));
  const hb = KittyDash.hitbox(); const kb = hb.kitty;
  for (const o of KittyDash.list()) {
    const d = o.l - kb.r;
    if (o.kind === 'bird') { if (d > -10 && d < 70) { fire('keydown', 'ArrowDown'); setTimeout(() => fire('keyup', 'ArrowDown'), 420); } }
    else if (d > 20 && d < 62 && !s.kitty.air) { fire('keydown', ' '); setTimeout(() => fire('keyup', ' '), 160); }
  } }, 16); }'''
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=1, has_touch=True,
                        record_video_dir=str(OUT / 'raw'), record_video_size={'width': 844, 'height': 390})
    pg = ctx.new_page()
    pg.goto(BASE + '/index.html', wait_until='networkidle')
    pg.evaluate("()=>{localStorage.setItem('kittyArcadeMuted','1')}")
    pg.goto(BASE + '/kitty-dash/', wait_until='networkidle'); pg.wait_for_timeout(400)
    if pg.locator('#rotateCard').is_visible(): pg.click('#rotateOk')
    pg.click('#goalBtn' if MODE == 'goal' else '#endlessBtn'); pg.click('#tapStart')
    pg.wait_for_function('KittyDash.state().phase==="play"')
    pg.evaluate(BOT)
    pg.wait_for_timeout(int(SECS * 1000))
    pg.screenshot(path=str(OUT / 'last.png'))
    ctx.close(); b.close()
vids = sorted((OUT / 'raw').glob('*.webm'), key=lambda f: f.stat().st_mtime)
print(vids[-1])
