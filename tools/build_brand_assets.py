"""Render local branding sources. Optional development tool; no website build step.
Requires only the existing Playwright test environment and Chromium.
Existing crew artwork is composed unchanged by the browser, never regenerated.
"""
from pathlib import Path
import argparse,struct,tempfile
from playwright.sync_api import sync_playwright
from test_support import launch_chromium
ROOT=Path(__file__).resolve().parents[1]
a=argparse.ArgumentParser(description=__doc__);a.add_argument('--review',type=Path);args=a.parse_args()
with sync_playwright() as pw:
 b=launch_chromium(pw)
 with tempfile.TemporaryDirectory(prefix='kitty-brand-') as tmp:
  p=b.new_page(viewport={'width':512,'height':512},device_scale_factor=1)
  # A file-origin document allows the browser to load the local SVG.
  source=Path(tmp)/'icon.html';source.write_text('<style>*{margin:0}html,body,img{display:block;width:100%;height:100%;overflow:hidden}</style><img src="'+(ROOT/'deploy/assets/brand/paw.svg').as_uri()+'">')
  p.goto(source.as_uri());p.wait_for_function('document.images[0].complete&&document.images[0].naturalWidth>0')
  frames=[]
  for size in [16,32,48,180]:
   p.set_viewport_size({'width':size,'height':size});data=p.screenshot(type='png')
   if size==180:(ROOT/'deploy/apple-touch-icon.png').write_bytes(data)
   else:frames.append((size,data))
  # Standard ICO directory containing PNG frames, readable by modern browsers.
  offset=6+16*len(frames);entries=[];payload=[]
  for size,data in frames:
   entries.append(struct.pack('<BBBBHHII',size,size,0,0,1,32,len(data),offset));payload.append(data);offset+=len(data)
  (ROOT/'deploy/favicon.ico').write_bytes(struct.pack('<HHH',0,1,len(frames))+b''.join(entries)+b''.join(payload))
 p.set_viewport_size({'width':1200,'height':630});p.goto((ROOT/'tools/branding/share-card.html').as_uri())
 p.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth>0)');p.evaluate('document.fonts.ready')
 p.screenshot(path=str(ROOT/'deploy/assets/brand/kitty-arcade-share-v1.jpg'),type='jpeg',quality=90)
 if args.review:
  args.review.mkdir(parents=True,exist_ok=True);p.set_viewport_size({'width':840,'height':510});p.goto((ROOT/'tools/branding/icon-preview.html').as_uri());p.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth>0)');p.screenshot(path=str(args.review/'icons.jpg'),type='jpeg',quality=85)
 b.close()
print('Rendered apple-touch icon, multi-size favicon and 1200×630 sharing card from local sources.')
