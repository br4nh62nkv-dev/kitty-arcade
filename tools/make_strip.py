#!/usr/bin/env python3
"""Cut the kitty out of consecutive video frames into a contact sheet. Usage: make_strip.py FRAMEDIR START COUNT OUT [cols]"""
import sys, glob
from PIL import Image, ImageDraw
d, start, n, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 6
fs = sorted(glob.glob(d + '/*.png'))
box = (60, 200, 230, 345)
rows = (n + cols - 1) // cols
w, h = box[2] - box[0], box[3] - box[1]
sh = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), (30, 30, 40))
for i in range(n):
    im = Image.open(fs[start + i]).convert('RGB').crop(box)
    sh.paste(im, ((i % cols) * (w + 4), (i // cols) * (h + 4)))
    ImageDraw.Draw(sh).text(((i % cols) * (w + 4) + 3, (i // cols) * (h + 4) + 3), str(start + i), fill=(255, 255, 255))
sh.save(out)
print(sh.size)
