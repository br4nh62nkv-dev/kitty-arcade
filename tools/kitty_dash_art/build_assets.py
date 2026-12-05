#!/usr/bin/env python3
"""Build Kitty Dash runtime art from the approved v2 pixel sprites (Ben picked option A, Dec 5 2026).

Outputs deploy/kitty-dash/art/sheet.png (all sprites on one atlas), deploy/kitty-dash/art/sheet.json,
plus the homepage cover deploy/assets/covers/dash.webp. Sources live in tools/kitty_dash_art/src/.
"""
import json
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
SRC = HERE / 'src'
ROOT = HERE.parents[1]
OUT = ROOT / 'deploy' / 'kitty-dash' / 'art'
OUT.mkdir(parents=True, exist_ok=True)
SKY = (41, 173, 255)

yard = Image.open(SRC / 'yard-480.png').convert('RGBA')
W, H = yard.size  # 480 x 270
SPLIT = 183  # rows above scroll with the fence (mid layer); rows below are the path (ground layer)


def cut_sky_sprite(box):
    """Copy a box from the yard and make sky pixels transparent."""
    im = yard.crop(box)
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][:3] == SKY:
                px[x, y] = (0, 0, 0, 0)
    return im.crop(im.getbbox())

# ---------------------------------------------------------------------------------------------
# Scene art (rebuilt Dec 5 for the "one continuous backyard" fix).
#   backyard layer : house, fence tile, trees (scroll ~0.55x)
#   ground layer   : ONE tile of grass + path + tufts (scrolls 1.0x, seam healed, never mirrored)
# ---------------------------------------------------------------------------------------------
import random
ypx = yard.load()
OUTL = (59, 42, 32, 255)
GREEN = (0, 228, 54, 255)
DGREEN = (0, 135, 81, 255)
CREAM = (236, 204, 150, 255)
PINK = (240, 130, 140, 255)
BROWN = (171, 82, 54, 255)
FENCE_COLS = {(171, 82, 54), (222, 118, 14), (255, 163, 0), (59, 42, 32), (240, 130, 140), (255, 241, 232), (236, 204, 150)}


def cut_sky_sprite(box):
    im = yard.crop(box)
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][:3] == SKY:
                px[x, y] = (0, 0, 0, 0)
    return im.crop(im.getbbox())

sun = cut_sky_sprite((135, 4, 210, 78))
cloud1 = cut_sky_sprite((18, 6, 116, 48))
cloud2 = cut_sky_sprite((356, 14, 450, 52))


def seam_cost(src, x0, period, ov, rows):
    """Cost of the cheapest top-to-bottom cut through the overlap strip (lower = less visible join)."""
    y0, y1 = rows
    s = src.load()
    n = y1 - y0
    d = [[sum(abs(a - b) for a, b in zip(s[x0 + x, y0 + y][:3], s[x0 + period + x, y0 + y][:3])) for x in range(ov)] for y in range(n)]
    cost = [d[0][:]]
    for y in range(1, n):
        prev = cost[-1]
        cost.append([d[y][x] + min(prev[max(0, x - 1):x + 2]) for x in range(ov)])
    return min(cost[-1]) / n


def healed_tile(src, x0, period, ov, rows):
    """Cut a tile of `period` px whose left `ov` columns are swapped, along a minimum-difference ragged cut, for the
    pixels that really follow the right edge. Repeating the tile then has no visible seam and no pattern."""
    y0, y1 = rows
    s = src.load()
    n = y1 - y0
    d = [[sum(abs(a - b) for a, b in zip(s[x0 + x, y0 + y][:3], s[x0 + period + x, y0 + y][:3])) for x in range(ov)] for y in range(n)]
    cost = [d[0][:]]
    for y in range(1, n):
        prev = cost[-1]
        cost.append([d[y][x] + min(prev[max(0, x - 1):x + 2]) for x in range(ov)])
    # backtrack the cheapest cut
    x = min(range(ov), key=lambda i: cost[-1][i])
    cut = [0] * n
    for y in range(n - 1, -1, -1):
        cut[y] = x
        if y:
            lo = max(0, x - 1)
            x = min(range(lo, min(ov, x + 2)), key=lambda i: cost[y - 1][i])
    out = Image.new('RGBA', (period, n))
    o = out.load()
    for y in range(n):
        for x in range(period):
            if x < ov:
                # left of the cut: what follows the right edge (B); right of it: the original tile (A)
                o[x, y] = s[x0 + period + x, y0 + y] if x < cut[y] else s[x0 + x, y0 + y]
            else:
                o[x, y] = s[x0 + x, y0 + y]
    return out

# --- fence tile: 4 pickets = 89 px, rows 126..172 (bottom hidden by the grass). Weeds removed.
FEN_Y0, FEN_Y1 = 126, 173
fence = healed_tile(yard, 125, 89, 8, (FEN_Y0, FEN_Y1))
fp = fence.load()
for y in range(fence.height):
    for x in range(fence.width):
        c = fp[x, y]
        if c[:3] == SKY or c[:3] not in FENCE_COLS:
            fp[x, y] = (0, 0, 0, 0)

# weed in the second gap (dark squiggle) is not part of the fence
for yy in range(38, fence.height):
    for xx in range(36, 49):
        fp[xx, yy] = (0, 0, 0, 0)
for yy in range(30, 35):
    for xx in range(37, 45):
        if fp[xx, yy][:3] == (59, 42, 32):
            fp[xx, yy] = (0, 0, 0, 0)

# the strip of sky seen through the gaps right above the lawn becomes dark grass so the fence base sits in the grass
for yy in range(40, fence.height):
    for xx in range(fence.width):
        if fp[xx, yy][3] == 0:
            fp[xx, yy] = DGREEN if (yy > 41 or (xx * 7 + yy) % 3) else GREEN

# --- ground tile: grass + path, 440 px wide, one piece. Tree trunk base patched out first.
gyard = yard.copy()
gp = gyard.load()
for y in range(170, 190):
    for x in range(36, 90):
        gp[x, y] = ypx[x + 100, y]
GROUND_Y0 = 170
TUFT = 8  # rows of grass blades that rise above the tile
best = min(range(400, 441), key=lambda P: seam_cost(gyard, 0, P, W - P, (GROUND_Y0, H)))
GP = best
print('ground tile period', GP, 'seam cost', round(seam_cost(gyard, 0, GP, W - GP, (GROUND_Y0, H)), 1))
ground_core = healed_tile(gyard, 0, GP, W - GP, (GROUND_Y0, H))
ground = Image.new('RGBA', (GP, TUFT + ground_core.height), (0, 0, 0, 0))
ground.paste(ground_core, (0, TUFT))
gpx = ground.load()
rng = random.Random(7)
x = 0
while x < GP:
    hgt = rng.choice([2, 3, 3, 4, 5, 6])
    col = rng.choice([GREEN, GREEN, DGREEN])
    for yy in range(hgt):
        for xx in range(2 if rng.random() < 0.7 else 1):
            gpx[(x + xx) % GP, TUFT - 1 - yy + 0] = col if yy < hgt - 1 or rng.random() < 0.7 else GREEN
    if hgt >= 4 and rng.random() < 0.5:  # second blade leaning right
        for yy in range(hgt - 2):
            gpx[(x + 2 + yy // 2) % GP, TUFT - 1 - yy] = col
    x += rng.choice([2, 3, 3, 4, 5])
# fill any gaps directly above the solid grass top so the tufts are connected
for x in range(GP):
    for y in range(TUFT):
        if gpx[x, y][3] == 0 and gpx[x, TUFT][3] != 0:
            pass
# the first solid row is ragged in the source; make sure row TUFT is opaque everywhere
for x in range(GP):
    if gpx[x, TUFT][3] == 0:
        gpx[x, TUFT] = DGREEN

# --- tree: crown and trunk without the fence, base left in the grass layer
def keep_tree():
    im = yard.crop((0, 50, 114, 184)).copy()
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            c = px[x, y]
            ry = y + 50
            if c[:3] == SKY:
                px[x, y] = (0, 0, 0, 0)
            elif ry >= 131:
                if not (44 <= x <= 82 and c[:3] in ((59, 42, 32), (171, 82, 54), (222, 118, 14), (255, 163, 0))):
                    px[x, y] = (0, 0, 0, 0)
    return im.crop(im.getbbox())
tree = keep_tree()
treeF = tree.transpose(Image.Transpose.FLIP_LEFT_RIGHT)

# --- house: left gable + stretched middle + mirrored right gable, wall carried down behind the fence
def sky_to_clear(im):
    px = im.load()
    seen = set()
    stack = [(x, y) for x in range(im.width) for y in (0, im.height - 1)] + [(x, y) for y in range(im.height) for x in (0, im.width - 1)]
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not (0 <= x < im.width and 0 <= y < im.height):
            continue
        seen.add((x, y))
        if px[x, y][:3] == SKY:
            px[x, y] = (0, 0, 0, 0)
            stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return im
HOUSE_TOP, HOUSE_CUT, HOUSE_BOT = 56, 127, 174
left = sky_to_clear(yard.crop((376, HOUSE_TOP, 462, HOUSE_CUT)).copy())
mid_band = yard.crop((462, HOUSE_TOP, 480, HOUSE_CUT)).copy()
house = Image.new('RGBA', (86 + 18 * 3 + 86, HOUSE_BOT - HOUSE_TOP), (0, 0, 0, 0))
house.alpha_composite(left, (0, 0))
for i in range(3):
    house.alpha_composite(mid_band, (86 + 18 * i, 0))
house.alpha_composite(left.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (86 + 54, 0))
hp = house.load()
ry = HOUSE_CUT - HOUSE_TOP
HW = house.width
for x in range(HW):
    if x in (20, 21, HW - 22, HW - 21):
        fill = PINK
    elif 86 <= x < HW - 86:
        fill = BROWN
    elif 22 <= x < 86 or HW - 86 <= x < HW - 22:
        fill = CREAM
    else:
        continue
    for y in range(ry, house.height):
        hp[x, y] = fill

sprites = {}
for n in ['run1', 'bump', 'cucumber', 'puddle', 'gnome', 'bird', 'fish', 'bowl', 'duck', 'jump', 'land', 'takeoff'] + [f'gallop{i}' for i in range(1, 9)]:
    sprites[n] = Image.open(SRC / f'{n}.png').convert('RGBA')


def reanchor(name, lowest_row=62):
    """Shift a 64x64 sprite vertically so its lowest opaque row sits on `lowest_row` (feet on the ground line)."""
    im = sprites[name]
    bb = im.getbbox()
    dy = lowest_row - (bb[3] - 1)
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    out.paste(im, (0, dy))
    sprites[name] = out

for n in ['jump', 'duck', 'bump', 'takeoff']:
    reanchor(n)
sprites['bowlSmall'] = sprites['bowl'].resize((26, 22), Image.Resampling.NEAREST)
sprites['sun'] = sun
sprites['cloud1'] = cloud1
sprites['cloud2'] = cloud2
sprites['tree'] = tree
sprites['treeF'] = treeF
sprites['house'] = house
sprites['fence'] = fence
sprites['ground'] = ground

# Pack: big layers first, then sprites in rows.
items = sorted(sprites.items(), key=lambda kv: -kv[1].height)
SHEET_W = 960
x = y = 0
row_h = 0
frames = {}
placed = []
for name, im in items:
    if x + im.width > SHEET_W:
        x = 0
        y += row_h + 1
        row_h = 0
    frames[name] = {'x': x, 'y': y, 'w': im.width, 'h': im.height}
    placed.append((im, x, y))
    x += im.width + 1
    row_h = max(row_h, im.height)
sheet = Image.new('RGBA', (SHEET_W, y + row_h))
for im, px_, py_ in placed:
    sheet.paste(im, (px_, py_))
sheet.save(OUT / 'sheet.png', optimize=True)
meta = {'frames': frames, 'yard': {'groundTop': GROUND_Y0, 'tuft': TUFT, 'fenceTop': FEN_Y0, 'treeTop': 50, 'houseTop': HOUSE_TOP, 'sky': '#%02x%02x%02x' % SKY}}
(OUT / 'sheet.json').write_text(json.dumps(meta, indent=1))
(OUT / 'sheet.js').write_text('/* Generated by tools/kitty_dash_art/build_assets.py */\nwindow.KITTY_DASH_ART=' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('sheet', sheet.size, len(frames), 'frames')

# ---------- Homepage cover (800x600, pixel art scaled 4x from a 200x150 scene) ----------
FONT = {
    'K': ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    'I': ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
    'T': ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    'Y': ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    'D': ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    'A': [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    'S': [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    'H': ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    ' ': [".....", ".....", ".....", ".....", ".....", ".....", "....."],
}
CW, CH = 400, 300
cover = Image.new('RGBA', (CW, CH), SKY + (255,))
TOP = CH - H  # extra sky rows above the yard
yG = TOP + GROUND_Y0  # cover row of the first solid grass row
cover.alpha_composite(house, (176, yG - (GROUND_Y0 - HOUSE_TOP)))
for fx in range(-30, CW, fence.width):
    cover.alpha_composite(fence, (fx, yG - (GROUND_Y0 - FEN_Y0)))
cover.alpha_composite(tree, (-6, yG - (GROUND_Y0 - 50)))
cover.alpha_composite(ground.crop((14, 0, 14 + 400, ground.height)), (0, yG - TUFT))
cover.alpha_composite(sun, (292, 6))
cover.alpha_composite(cloud2, (190, 40))
kit = sprites['jump']
cuc = sprites['cucumber']
ground_y = TOP + 216
cover.alpha_composite(cuc, (128, ground_y - cuc.height + 16))
cover.alpha_composite(kit, (140, ground_y - 62 - 53))
cover.alpha_composite(sprites['fish'], (236, ground_y - 112))
cover.alpha_composite(sprites['gnome'], (330, ground_y - 79 + 3))
def text(img, x, y, s, scale, fill, outline):
    def plot(ox, oy, col):
        cx = x
        for ch in s:
            g = FONT[ch]
            for gy, row in enumerate(g):
                for gx, c in enumerate(row):
                    if c == '#':
                        for yy in range(scale):
                            for xx in range(scale):
                                px_, py_ = cx + gx * scale + xx + ox, y + gy * scale + yy + oy
                                if 0 <= px_ < img.width and 0 <= py_ < img.height:
                                    img.putpixel((px_, py_), col)
            cx += 6 * scale
    for dx, dy in [(a, b) for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2, 3, 4)]:
        plot(dx, dy, outline)
    plot(0, 0, fill)

def width(s, scale):
    return len(s) * 6 * scale - scale

text(cover, 16, 16, 'KITTY', 6, (255, 236, 39, 255), (59, 42, 32, 255))
text(cover, 16, 66, 'DASH', 6, (255, 163, 0, 255), (59, 42, 32, 255))
big = cover.resize((800, 600), Image.Resampling.NEAREST).convert('RGB')
cov = ROOT / 'deploy' / 'assets' / 'covers' / 'dash.webp'
big.save(cov, 'WEBP', lossless=True)
print('cover', cov, cov.stat().st_size)
