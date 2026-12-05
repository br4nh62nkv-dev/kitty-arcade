#!/usr/bin/env python3
"""Build Jetpack Kitty pixel art: one sprite atlas + coordinates + homepage cover.

Inputs: tools/jetpack_kitty_art/src/*.png (approved v2 sample art, option A tabby).
Outputs: deploy/jetpack-kitty/art/sprites.png, deploy/jetpack-kitty/art/atlas.js,
         deploy/assets/covers/jetpack.webp
Run: python tools/jetpack_kitty_art/build_art.py
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SRC = HERE / 'src'
ROOT = HERE.parents[1]
OUT = ROOT / 'deploy' / 'jetpack-kitty' / 'art'
COVER = ROOT / 'deploy' / 'assets' / 'covers' / 'jetpack.webp'
FONT = '/usr/share/fonts/truetype/sand-box/google/Press Start 2P/PressStart2P-Regular.ttf'

OL = (59, 42, 32)
SKY = (168, 220, 247)
P8 = dict(black=(0, 0, 0), navy=(29, 43, 83), maroon=(126, 37, 83), brown=(171, 82, 54), dgray=(95, 87, 79),
          lgray=(194, 195, 199), cream=(255, 241, 232), red=(255, 0, 77), orange=(255, 163, 0), yellow=(255, 236, 39),
          sky=(41, 173, 255), lavender=(131, 118, 156), pink=(255, 119, 168), peach=(255, 204, 170), green=(0, 228, 54),
          dgreen=(0, 135, 81))
TABBY = (222, 118, 14)


def load(name):
    return Image.open(SRC / name).convert('RGBA')


def tight(im):
    b = im.getbbox()
    return im.crop(b) if b else im


def from_grid(rows, keymap):
    h, w = len(rows), max(len(r) for r in rows)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            c = keymap.get(ch)
            if c:
                px[x, y] = (*c, 255)
    return im


def recolor(im, mapping):
    a = np.array(im)
    for src, dst in mapping.items():
        m = (a[..., 0] == src[0]) & (a[..., 1] == src[1]) & (a[..., 2] == src[2]) & (a[..., 3] > 0)
        a[m, :3] = dst
    return Image.fromarray(a, 'RGBA')


def sky_to_alpha(im):
    a = np.array(im.convert('RGBA'))
    m = (a[..., 0] == SKY[0]) & (a[..., 1] == SKY[1]) & (a[..., 2] == SKY[2])
    a[m, 3] = 0
    return Image.fromarray(a, 'RGBA')



def largest_component(im):
    """Keep only the biggest connected blob (drops slivers of neighbouring clouds)."""
    a = np.array(im)
    m = a[..., 3] > 0
    h, w = m.shape
    seen = np.zeros_like(m)
    best = None
    for y0 in range(h):
        for x0 in range(w):
            if m[y0, x0] and not seen[y0, x0]:
                stack = [(y0, x0)]; seen[y0, x0] = True; pts = []
                while stack:
                    y, x = stack.pop(); pts.append((y, x))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; stack.append((ny, nx))
                if best is None or len(pts) > len(best):
                    best = pts
    keep = np.zeros_like(m)
    for y, x in best or []:
        keep[y, x] = True
    a[~keep, 3] = 0
    return Image.fromarray(a, 'RGBA')

# ---------------- pieces ----------------
pieces = {}
for n in ('fly1', 'fly2', 'fly3', 'bump', 'front'):
    pieces['kitty_' + n] = load(f'A-{n}-64.png')

pieces['box'] = tight(load('box.png'))

# Cozy bed: the extractor turned the red rim brown; restore red and a blue blanket.
bed = tight(load('bed.png'))
bed = recolor(bed, {P8['brown']: (226, 52, 64), P8['maroon']: (150, 30, 52), P8['lgray']: P8['sky'],
                    P8['lavender']: (30, 120, 200), SKY: P8['sky'], P8['dgray']: (30, 120, 200)})
pieces['bed'] = bed


def split_post(im, kind):
    """Split a post into head / repeatable shaft slice / tail by finding the narrow sisal run."""
    im = tight(im)
    a = np.array(im)[..., 3] > 0
    h, w = a.shape
    widths = a.sum(1)
    narrow = (widths > 3) & (widths <= int(w * 0.45))
    best, i = (0, 0), 0
    while i < h:
        if narrow[i]:
            j = i
            while j < h and narrow[j]:
                j += 1
            if j - i > best[1] - best[0]:
                best = (i, j)
            i = j
        else:
            i += 1
    s0, s1 = best
    mid = (s0 + s1) // 2
    shaft = im.crop((0, mid - 4, w, mid + 4))
    head = im.crop((0, 0, w, s0 + 2))
    tail = im.crop((0, s1 - 2, w, h))
    return head, shaft, tail, (s0, s1, h)


hh, hs, ht, info_h = split_post(load('post-hang.png'), 'hang')
sh, ss, st, info_s = split_post(load('post-stand.png'), 'stand')
print('hang split', info_h, 'stand split', info_s)
pieces.update(hang_head=hh, hang_shaft=hs, hang_tail=ht, stand_head=sh, stand_shaft=ss, stand_tail=st)

# Fish treat: hand-drawn so it reads as a fish at phone size (eye, fins, forked tail, belly).
FISH = [
    "..........###...........",
    ".........#ddd#..........",
    "......#########.......##",
    "....##oooooooooo##...#dd#",
    "...#oocccoooooodoo#.#ddd#",
    "..#owkoccoooooodooo#dddd#",
    ".#oowkooooooooooddoodddd#",
    "#ooooooooooooooodooodddd#",
    ".#yyyyyyyyooooodooo#dddd#",
    "..#yyyyyyyyyyyydyy#.#ddd#",
    "...#yyyyyyyyyyyyy#...#dd#",
    "....##yyyyyyyyy##.....##",
    "......##dd#####.........",
    "........##..............",
]
FISHMAP = {'#': OL, 'o': P8['orange'], 'd': TABBY, 'y': P8['peach'], 'c': P8['cream'], 'w': P8['cream'], 'k': P8['black']}
pieces['fish'] = from_grid(FISH, FISHMAP)
# tiny HUD fish (12x7)
MINI = [
    "..#####...##",
    ".#ooooo#.#d#",
    "#okoooood#d#",
    "#ooooooood##",
    ".#yyyyyy#.#d",
    "..######...#",
]
pieces['fish_mini'] = from_grid(MINI, FISHMAP)

HEART = [
    ".###..###.",
    "#####.####",
    "##########",
    "##########",
    "##########",
    ".########.",
    "..######..",
    "...####...",
    "....##....",
]


def heart(filled):
    s = 2
    w, h = 10, 9
    im = Image.new('RGBA', ((w + 2) * s, (h + 2) * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    fill = P8['red'] if filled else (233, 222, 214)
    for y, row in enumerate(HEART):
        for x, ch in enumerate(row):
            if ch == '#':
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    ny, nx = y + dy, x + dx
                    if not (0 <= ny < h and 0 <= nx < w and HEART[ny][nx] == '#'):
                        d.rectangle(((nx + 1) * s, (ny + 1) * s, (nx + 2) * s - 1, (ny + 2) * s - 1), fill=OL)
    for y, row in enumerate(HEART):
        for x, ch in enumerate(row):
            if ch == '#':
                d.rectangle(((x + 1) * s, (y + 1) * s, (x + 2) * s - 1, (y + 2) * s - 1), fill=fill)
    if filled:
        d.rectangle((3 * s, 3 * s, 4 * s - 1, 4 * s - 1), fill=P8['cream'])
        d.rectangle((4 * s, 3 * s, 5 * s - 1, 4 * s - 1), fill=P8['peach'])
    return tight(im)


pieces['heart'] = heart(True)
pieces['heart_empty'] = heart(False)

BEDICON = [
    "..#########..",
    ".#RRRRRRRRR#.",
    "#RRCCCCCCCRR#",
    "#RCCCCCCCCCR#",
    "#RRCCCCCCCRR#",
    ".#RRRRRRRRR#.",
    "..#########..",
]
pieces['bed_icon'] = from_grid(BEDICON, {'#': OL, 'R': (226, 52, 64), 'C': P8['cream']})

# Sky pieces from the approved background.
bg = load('bg-270x480.png')
pieces['sun'] = tight(sky_to_alpha(bg.crop((160, 20, 262, 125))))
for i, box in enumerate(((0, 55, 145, 136), (124, 122, 262, 196), (164, 286, 268, 346))):
    pieces[f'cloud{i}'] = tight(largest_component(sky_to_alpha(bg.crop(box))))
# Town strip: rows 348..480, then a mirrored copy so it tiles seamlessly at 540 px.
TOWN_Y = 348
town = sky_to_alpha(bg.crop((0, TOWN_Y, 270, 480)))
tile = Image.new('RGBA', (540, town.height), (0, 0, 0, 0))
tile.paste(town, (0, 0))
tile.paste(town.transpose(Image.FLIP_LEFT_RIGHT), (270, 0))
pieces['town'] = tile

# 8 px pixel font glyphs (Press Start 2P is crisp at 8 px).
font = ImageFont.truetype(FONT, 8)
GLYPHS = '0123456789/ABCDEFGHIJKLMNOPQRSTUVWXYZ!:+x'
for ch in GLYPHS:
    g = Image.new('L', (8, 8), 0)
    ImageDraw.Draw(g).text((0, 0), ch, font=font, fill=255)
    arr = (np.array(g) > 128)
    im = Image.new('RGBA', (8, 8), (0, 0, 0, 0))
    a = np.array(im)
    a[arr] = (255, 255, 255, 255)
    pieces['g_' + ('slash' if ch == '/' else 'colon' if ch == ':' else 'bang' if ch == '!' else 'plus' if ch == '+' else ch)] = Image.fromarray(a, 'RGBA')

# ---------------- pack atlas (simple shelves) ----------------
order = sorted(pieces.items(), key=lambda kv: (-kv[1].height, kv[0]))
W = 600
x = y = shelf = 0
coords = {}
pad = 1
for name, im in order:
    if x + im.width > W:
        x = 0
        y += shelf + pad
        shelf = 0
    coords[name] = [x, y, im.width, im.height]
    x += im.width + pad
    shelf = max(shelf, im.height)
H = y + shelf
atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for name, im in pieces.items():
    cx, cy, _, _ = coords[name]
    atlas.paste(im, (cx, cy))
OUT.mkdir(parents=True, exist_ok=True)
atlas.save(OUT / 'sprites.png', optimize=True)
def cols(im):
    a = np.array(im)[..., 3] > 0
    xs = np.where(a.any(0))[0]
    return [int(xs.min()), int(xs.max()) + 1]


def platform_rows(im, frac=0.7):
    a = np.array(im)[..., 3] > 0
    w = a.shape[1]
    rows = np.where(a.sum(1) >= frac * w)[0]
    return [int(rows.min()), int(rows.max()) + 1]


def platform_cols(im, frac=0.7):
    a = np.array(im)[..., 3] > 0
    w = a.shape[1]
    rows = np.where(a.sum(1) >= frac * w)[0]
    xs = np.where(a[rows].any(0))[0]
    return [int(xs.min()), int(xs.max()) + 1]


meta = {'townY': TOWN_Y,
        'hang': {'w': hh.width, 'pole': cols(hs), 'plat': platform_rows(ht), 'platX': platform_cols(ht)},
        'stand': {'w': sh.width, 'pole': cols(ss), 'plat': platform_rows(sh), 'platX': platform_cols(sh)},
        'box': {'w': pieces['box'].width, 'h': pieces['box'].height, 'overlap': 5}}
print('meta', meta)
(OUT / 'atlas.js').write_text('/* Generated by tools/jetpack_kitty_art/build_art.py. Do not edit by hand. */\n'
                              'window.JK_ATLAS=' + json.dumps(coords, separators=(',', ':')) + ';\n'
                              'window.JK_ART_META=' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('atlas', atlas.size, len(coords), 'pieces')

# ---------------- homepage cover 800x600 (200x150 pixel scene at 4x) ----------------
cv = Image.new('RGBA', (200, 150), (*SKY, 255))
sun = pieces['sun']
cv.alpha_composite(sun, (4, -18))
cv.alpha_composite(pieces['cloud1'], (78, 12))
cv.alpha_composite(pieces['cloud2'], (-30, 84))


def post(img_x, top, bottom, head, shaft, tail, anchor):
    """Draw a post spanning top..bottom by repeating the shaft slice."""
    total = bottom - top
    n = max(0, (total - head.height - tail.height + 7) // 8)
    y = top
    if anchor == 'bottom':
        y = bottom - (head.height + n * 8 + tail.height)
    cv.alpha_composite(head, (img_x, y)); y += head.height
    for _ in range(n):
        cv.alpha_composite(shaft, (img_x, y)); y += 8
    cv.alpha_composite(tail, (img_x, y))


post(146, -60, 52, hh, hs, ht, 'top')
post(146, 112, 170, sh, ss, st, 'bottom')
bx = pieces['box']
for k in range(3):
    cv.alpha_composite(bx, (-18, 150 - 30 - (k + 1) * (bx.height - 5)))
cv.alpha_composite(tile.crop((60, 0, 260, tile.height)), (0, 150 - 64))
cv.alpha_composite(pieces['fish'], (120, 82))
cv.alpha_composite(pieces['kitty_fly2'], (44, 50))
cover = cv.resize((800, 600), Image.NEAREST).convert('RGB')
cover.save(COVER, 'WEBP', quality=92, method=6)
cv.resize((400, 300), Image.NEAREST).save('/tmp/jk-cover-2x.png')
print('cover', COVER)
