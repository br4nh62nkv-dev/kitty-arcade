#!/usr/bin/env python3
"""Build the Kitty Dash 8-frame gallop (option A orange tabby) from the approved run1 sprite.

The head, chest and back come straight from run1 (same face and proportions in every frame). Legs and tail are
redrawn per frame in the same palette so the paws always land on the same ground row (62) and the body bobs, stretches
and the tail follows through. Writes src/gallop1..8.png, src/land.png, src/takeoff.png and a review sheet.
"""
import math
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
SRC = HERE / 'src'
OUTL = (59, 42, 32, 255)
ORG = (255, 163, 0, 255)
TAB = (222, 118, 14, 255)
TAN = (236, 204, 150, 255)
WHT = (255, 241, 232, 255)
PNK = (240, 130, 140, 255)
DORG = (200, 100, 12, 255)   # far-side fur: a little darker so it sits behind
GROUND = 62                    # outline row of a planted paw
BELLY = 51                     # first row below the torso in run1

base = Image.open(SRC / 'run1.png').convert('RGBA')
B = base.load()


def blank():
    return [[None] * 64 for _ in range(64)]


def put(g, x, y, c):
    if 0 <= x < 64 and 0 <= y < 64:
        g[y][x] = c


def to_img(g):
    im = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    px = im.load()
    for y in range(64):
        for x in range(64):
            if g[y][x]:
                px[x, y] = g[y][x]
    return im


# ---------------- Body layer (from run1: no legs, no tail) ----------------
def body_layer():
    g = blank()
    for y in range(64):
        for x in range(64):
            p = B[x, y]
            if p[3] == 0:
                continue
            if y >= BELLY:            # legs and paws
                continue
            if x >= 46 and y >= 45:   # raised front arm
                continue
            if x <= 11 and y <= 40:   # tail
                continue
            if x <= 14 and 33 <= y <= 40 and p[:3] == OUTL[:3]:
                continue
            g[y][x] = tuple(p)
    # drop tail remnants that no longer touch the body (tiny islands)
    return g


BODY = body_layer()


def stretch(g, n):
    """n>0 duplicates torso rows (longer), n<0 deletes them. Rows 38-41 are plain fur."""
    if n == 0:
        return [r[:] for r in g]
    rows = [r[:] for r in g]
    if n > 0:
        for _ in range(n):
            rows.insert(40, rows[40][:])
        rows = rows[:64] if len(rows) >= 64 else rows
        # keep the bottom anchored: drop top empty rows
        while len(rows) > 64:
            rows.pop(0)
    else:
        for _ in range(-n):
            del rows[40]
        rows = [[None] * 64 for _ in range(-n)] + rows
    return rows


def shift(g, dy):
    rows = [r[:] for r in g]
    if dy < 0:
        rows = rows[-dy:] + [[None] * 64 for _ in range(-dy)]
    elif dy > 0:
        rows = [[None] * 64 for _ in range(dy)] + rows[:64 - dy]
    return rows


def belly_edge(g, y_belly):
    """Close the cut at the bottom of the torso and the cut tail root with outline pixels."""
    for x in range(64):
        for y in range(63):
            if g[y][x] and not g[y + 1][x] and g[y][x] != OUTL:
                if y + 1 >= y_belly - 1 or x < 16 or x > 44:
                    g[y + 1][x] = OUTL
    for y in range(64):
        for x in range(1, 63):
            if g[y][x] and not g[y][x - 1] and g[y][x] != OUTL and x < 20 and 30 < y < 55:
                g[y][x - 1] = OUTL
    return g


# ---------------- Limbs and tail ----------------
def bez(p0, p1, p2, n=40):
    pts = []
    for i in range(n + 1):
        t = i / n
        pts.append(((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
                    (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1], t))
    return pts


def stamp(mask, pts, r0, r1):
    for (cx, cy, t) in pts:
        r = r0 + (r1 - r0) * t
        for y in range(int(cy - r) - 1, int(cy + r) + 2):
            for x in range(int(cx - r) - 1, int(cx + r) + 2):
                if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r:
                    mask.add((x, y))


def outline_of(mask):
    out = set()
    for (x, y) in mask:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in mask:
                out.add(q)
    return out


def draw_leg(g, root, paw, bend, far, clip_y, phase_seed=0):
    """Thick tapered leg from root to paw (paw = centre of the white paw)."""
    rx, ry = root
    px, py = paw
    top = (px, py - 2.5)
    mid = ((rx + top[0]) / 2 + bend[0], (ry + top[1]) / 2 + bend[1])
    pts = bez((rx, ry), mid, top)
    leg = set()
    stamp(leg, pts, 3.7, 3.0)
    # paw: rounded rectangle 8 wide, 5 tall, bottom fill row is GROUND-1 when planted
    paw_mask = set()
    for y in range(int(py) - 2, int(py) + 3):
        for x in range(int(px) - 4, int(px) + 4):
            dx = abs(x + 0.5 - px) / 4.2
            dy = abs(y + 0.5 - py) / 2.9
            if dx * dx + dy * dy <= 1.0:
                paw_mask.add((x, y))
    allm = leg | paw_mask
    ol = outline_of(allm)
    fur = DORG if far else ORG
    stripe = TAB if far else TAB
    # fur with tabby bands across the leg
    for (x, y) in leg:
        if y < clip_y:
            continue
        d = min(range(len(pts)), key=lambda i: (pts[i][0] - x - .5) ** 2 + (pts[i][1] - y - .5) ** 2)
        band = int(pts[d][2] * 12 + phase_seed) % 4 == 0
        put(g, x, y, stripe if band else fur)
    for (x, y) in paw_mask:
        if y < clip_y:
            continue
        low = y >= int(py) + 1
        put(g, x, y, (TAN if low else (WHT if not far else TAN)))
    # little toe line on the paw
    for (x, y) in paw_mask:
        if y == int(py) and (x - int(px)) in (0, 2) and not far:
            put(g, x, y, TAN)
    for (x, y) in ol:
        if y < clip_y - 1:
            continue
        if g[y][x] is None or (x, y) not in allm and g[y][x] not in (OUTL,):
            if g[y][x] is None:
                put(g, x, y, OUTL)
    return g


def draw_tail(g, root, theta_deg, length, wave, far=False):
    th = math.radians(theta_deg)
    tip = (root[0] - math.cos(th) * length, root[1] - math.sin(th) * length)
    ctrl = ((root[0] + tip[0]) / 2 + math.sin(th) * wave, (root[1] + tip[1]) / 2 - math.cos(th) * wave)
    pts = bez(root, ctrl, tip, 50)
    m = set()
    stamp(m, pts, 3.3, 2.5)
    tipm = set()
    tx, ty = tip
    for y in range(int(ty) - 4, int(ty) + 5):
        for x in range(int(tx) - 4, int(tx) + 5):
            if (x + 0.5 - tx) ** 2 + (y + 0.5 - ty) ** 2 <= 3.4 ** 2:
                tipm.add((x, y))
    allm = m | tipm
    ol = outline_of(allm)
    for (x, y) in m:
        d = min(range(len(pts)), key=lambda i: (pts[i][0] - x - .5) ** 2 + (pts[i][1] - y - .5) ** 2)
        band = int(pts[d][2] * 9) % 2 == 1
        put(g, x, y, TAB if band else ORG)
    for (x, y) in tipm:
        put(g, x, y, WHT)
    for (x, y) in ol:
        if g[y][x] is None if 0 <= x < 64 and 0 <= y < 64 else False:
            put(g, x, y, OUTL)
    return g


# ---------------- Gait ----------------
def interp(keys, ph):
    n = len(keys)
    f = (ph % 1.0) * n
    i = int(f) % n
    t = f - int(f)
    t = t * t * (3 - 2 * t)
    return keys[i] + (keys[(i + 1) % n] - keys[i]) * t

# 8 keyframes per cycle: reach, front lands, front weight, gather, hind lands, push, push-off, lift-off
FRONT_X = [54, 53, 45, 36, 29, 33, 43, 51]
FRONT_LIFT = [3, 0, 0, 0, 2, 6, 7, 5]
HIND_X = [8, 15, 23, 29, 24, 17, 10, 6]
HIND_LIFT = [4, 6, 4, 0, 0, 0, 0, 3]
BODY_UP = [3, 1, 0, 0, 1, 1, 2, 3]
STRETCH = [1, 0, 0, -1, 0, 0, 1, 1]
TAIL_ANG = [66, 72, 78, 84, 76, 64, 58, 60]
TAIL_WAVE = [4, 3, 1, -3, -5, -2, 3, 5]
HEAD_DY = [-1, 0, 1, 1, 0, -1, -1, -1]   # head lags the body a little (applied through stretch rows)


def frame(k, cycle_phase=None):
    ph = k / 8 if cycle_phase is None else cycle_phase
    up = round(interp(BODY_UP, ph))
    st = round(interp(STRETCH, ph))
    g = blank()
    # far legs first (behind the body)
    far_off = 0.09
    fl = round(interp(FRONT_LIFT, ph - far_off)); fx = interp(FRONT_X, ph - far_off) - 4
    hl = round(interp(HIND_LIFT, ph - far_off)); hx = interp(HIND_X, ph - far_off) + 3
    body = shift(stretch(BODY, st), -up)
    body = belly_edge(body, BELLY - up)
    clip = BELLY - up - 1
    draw_leg(g, (40 - 1, 46 - up), (fx, 59 - fl), (-1, 2), True, clip, 1)
    draw_leg(g, (19, 47 - up), (hx, 59 - hl), (-3, 1), True, clip, 2)
    # tail behind the body
    ang = interp(TAIL_ANG, ph)
    wav = interp(TAIL_WAVE, ph)
    draw_tail(g, (15, 41 - up), ang, 20 + (ang - 60) * 0.12, wav)
    # body on top
    for y in range(64):
        for x in range(64):
            if body[y][x]:
                g[y][x] = body[y][x]
    # near legs in front
    fl = round(interp(FRONT_LIFT, ph)); fx = interp(FRONT_X, ph)
    hl = round(interp(HIND_LIFT, ph)); hx = interp(HIND_X, ph)
    draw_leg(g, (42, 47 - up), (fx, 59 - fl), (-1, 2), False, clip, 0)
    draw_leg(g, (13, 47 - up), (hx, 59 - hl), (-3, 1), False, clip, 3)
    return g


def squash(img, kind):
    """Landing squash / takeoff stretch by removing or adding fur rows in the torso, feet stay on the ground."""
    g = [[tuple(img.getpixel((x, y))) if img.getpixel((x, y))[3] else None for x in range(64)] for y in range(64)]
    rows = [r[:] for r in g]
    if kind == 'land':
        for _ in range(4):
            del rows[40]
        # widen: duplicate two columns in the torso
        rows = [[None] * 64 for _ in range(4)] + rows
        for y in range(64):
            r = rows[y]
            for c in (28, 20):
                r.insert(c, r[c])
            del r[-2:]
        # shift left by one so it stays centred
    else:
        for _ in range(3):
            rows.insert(40, rows[40][:])
        rows = rows[3:]
        for y in range(64):
            r = rows[y]
            for c in (30, 22):
                if r[c] is not None and r[c + 1] is not None:
                    del r[c]
                    r.append(None)
    return to_img(rows)


if __name__ == '__main__':
    frames = []
    for k in range(8):
        g = frame(k)
        im = to_img(g)
        im.save(SRC / f'gallop{k + 1}.png')
        frames.append(im)
        print(k + 1, im.getbbox())
    squash(frames[3], 'land').save(SRC / 'land.png')
    squash(frames[7], 'takeoff').save(SRC / 'takeoff.png')
    Z = 5
    sheet = Image.new('RGBA', (64 * Z * 8 + 90, 64 * Z + 20), (90, 90, 120, 255))
    for i, im in enumerate(frames):
        sheet.alpha_composite(im.resize((64 * Z, 64 * Z), Image.NEAREST), (10 + i * (64 * Z + 10), 10))
    sheet.save('/tmp/gallop_sheet.png')
