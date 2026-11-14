#!/usr/bin/env python3
"""Draw simple arcade-style covers for Kitty Claw and Kitten Parade."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parents[1] / 'deploy' / 'assets' / 'covers'
FONT = '/usr/share/fonts/truetype/sand-box/google/Comic Neue/ComicNeue-Bold.ttf'
W, H = 800, 600
S = 2
CW, CH = W * S, H * S


def font(size):
    return ImageFont.truetype(FONT, size * S)


def sc(v):
    return int(v * S)


def box(x, y, w, h):
    return [sc(x), sc(y), sc(x + w), sc(y + h)]


def ellipse(d, x, y, w, h, fill, outline=None, width=3):
    d.ellipse([sc(x), sc(y), sc(x + w), sc(y + h)], fill=fill, outline=outline, width=width if outline else 0)


def rounded(d, x, y, w, h, r, fill, outline=None, width=3):
    d.rounded_rectangle([sc(x), sc(y), sc(x + w), sc(y + h)], radius=sc(r), fill=fill, outline=outline, width=width if outline else 0)


def line(d, x1, y1, x2, y2, fill, width=3):
    d.line([sc(x1), sc(y1), sc(x2), sc(y2)], fill=fill, width=max(1, width))


def poly(d, pts, fill, outline=None):
    d.polygon([(sc(x), sc(y)) for x, y in pts], fill=fill, outline=outline)


def cat(d, cx, cy, r, body='#f6a04d', dark='#5a3a24', stripes=None, look=0):
    # ears
    for side in (-1, 1):
        poly(d, [
            (cx + side * r * 0.85, cy - r * 0.1),
            (cx + side * r * 0.8, cy - r * 1.25),
            (cx + side * r * 0.1, cy - r * 0.72),
        ], body, dark)
        poly(d, [
            (cx + side * r * 0.68, cy - r * 0.28),
            (cx + side * r * 0.7, cy - r * 1.0),
            (cx + side * r * 0.28, cy - r * 0.68),
        ], '#ffb3c8')
    ellipse(d, cx - r, cy - r * 0.9, r * 2, r * 1.8, body, dark, 4)
    if stripes:
        for ox in (-0.22, 0, 0.22):
            line(d, cx + r * ox, cy - r * 0.85, cx + r * ox * 0.7, cy - r * 0.35, stripes, max(4, int(r * 0.12)))
    lx = look * r * 0.1
    ellipse(d, cx - r * 0.62, cy - r * 0.4, r * 0.5, r * 0.62, '#fff')
    ellipse(d, cx + r * 0.12, cy - r * 0.4, r * 0.5, r * 0.62, '#fff')
    ellipse(d, cx - r * 0.46 + lx, cy - r * 0.22, r * 0.24, r * 0.36, '#2a2140')
    ellipse(d, cx + r * 0.26 + lx, cy - r * 0.22, r * 0.24, r * 0.36, '#2a2140')
    ellipse(d, cx - r * 0.4 + lx, cy - r * 0.18, r * 0.1, r * 0.1, '#fff')
    ellipse(d, cx + r * 0.32 + lx, cy - r * 0.18, r * 0.1, r * 0.1, '#fff')
    poly(d, [(cx - r * 0.12, cy + r * 0.22), (cx + r * 0.12, cy + r * 0.22), (cx, cy + r * 0.38)], '#ff7aa2')
    # smile
    d.arc([sc(cx - r * 0.28), sc(cy + r * 0.22), sc(cx + r * 0.28), sc(cy + r * 0.58)], 20, 160, fill=dark, width=max(3, int(r * 0.08)))
    # whiskers
    line(d, cx - r * 0.45, cy + r * 0.28, cx - r * 1.25, cy + r * 0.16, '#ffffff', max(2, int(r * 0.05)))
    line(d, cx - r * 0.45, cy + r * 0.4, cx - r * 1.2, cy + r * 0.5, '#ffffff', max(2, int(r * 0.05)))
    line(d, cx + r * 0.45, cy + r * 0.28, cx + r * 1.25, cy + r * 0.16, '#ffffff', max(2, int(r * 0.05)))
    line(d, cx + r * 0.45, cy + r * 0.4, cx + r * 1.2, cy + r * 0.5, '#ffffff', max(2, int(r * 0.05)))


def yarn(d, cx, cy, r, col, gold=False):
    fill = '#f2c43a' if gold else col
    outline = '#a07410' if gold else '#5a3a24'
    ellipse(d, cx - r, cy - r, r * 2, r * 2, fill, outline, 3)
    d.arc([sc(cx - r * 0.65), sc(cy - r * 0.55), sc(cx + r * 0.7), sc(cy + r * 0.75)], 20, 210, fill='#ffffffcc', width=max(3, int(r * 0.12)))
    d.arc([sc(cx - r * 0.5), sc(cy - r * 0.15), sc(cx + r * 0.55), sc(cy + r * 0.85)], 200, 40, fill=outline, width=max(3, int(r * 0.1)))
    line(d, cx + r * 0.7, cy + r * 0.2, cx + r * 1.15, cy + r * 0.9, fill, max(3, int(r * 0.1)))


def mouse(d, cx, cy, r, col='#c8c0d8', gold=False):
    fill = '#f2c43a' if gold else col
    dark = '#a07410' if gold else '#5a4a70'
    ellipse(d, cx - r * 1.15, cy - r * 1.2, r * 0.95, r * 0.95, fill, dark, 3)
    ellipse(d, cx + r * 0.2, cy - r * 1.2, r * 0.95, r * 0.95, fill, dark, 3)
    inner = '#ffe08a' if gold else '#ffc6d6'
    ellipse(d, cx - r * 0.95, cy - r * 1.0, r * 0.55, r * 0.55, inner)
    ellipse(d, cx + r * 0.4, cy - r * 1.0, r * 0.55, r * 0.55, inner)
    ellipse(d, cx - r * 1.05, cy - r * 0.5, r * 2.1, r * 1.45, fill, dark, 3)
    ellipse(d, cx - r * 0.42, cy - r * 0.18, r * 0.28, r * 0.28, '#2a2140')
    ellipse(d, cx + r * 0.14, cy - r * 0.18, r * 0.28, r * 0.28, '#2a2140')
    ellipse(d, cx - r * 0.14, cy + r * 0.18, r * 0.28, r * 0.28, '#ff7aa2')
    d.arc([sc(cx + r * 0.5), sc(cy), sc(cx + r * 1.7), sc(cy + r * 0.9)], 200, 20, fill='#ffb3c8', width=max(3, int(r * 0.14)))


def fish(d, cx, cy, r, col='#3aa7d4', gold=False):
    fill = '#f2c43a' if gold else col
    dark = '#a07410' if gold else '#1a5f7a'
    ellipse(d, cx - r * 1.2, cy - r * 0.7, r * 1.9, r * 1.4, fill, dark, 3)
    poly(d, [(cx + r * 0.5, cy), (cx + r * 1.35, cy - r * 0.8), (cx + r * 1.35, cy + r * 0.8)], fill, dark)
    ellipse(d, cx - r * 0.7, cy - r * 0.22, r * 0.28, r * 0.28, '#163848')
    ellipse(d, cx - r * 0.66, cy - r * 0.22, r * 0.12, r * 0.12, '#fff')
    if gold:
        ellipse(d, cx - r * 0.3, cy - r * 0.35, r * 0.25, r * 0.18, '#fff3b0')


def title(img, text):
    d = ImageDraw.Draw(img)
    f = font(70)
    bbox = d.textbbox((0, 0), text, font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (CW - tw) // 2
    y = sc(22)
    pad = sc(20)
    d.rounded_rectangle([x - pad, y - sc(4), x + tw + pad, y + th + sc(14)], radius=sc(20), fill='#fffefa', outline='#ddd6ff', width=5)
    d.text((x + sc(3), y + sc(5)), text, font=f, fill='#4d39af')
    d.text((x, y), text, font=f, fill='#7153e6')


def finish(img, name):
    img = img.resize((W, H), Image.Resampling.LANCZOS)
    path = OUT / name
    img.save(path, 'WEBP', quality=92, method=6)
    print('wrote', path, path.stat().st_size)


def cover_claw():
    img = Image.new('RGB', (CW, CH), '#f7e7c8')
    d = ImageDraw.Draw(img)
    for i in range(90):
        x = (i * 97) % W
        y = (i * 53) % 200
        ellipse(d, x, y, 14, 14, '#efd4a8')
    # cabinet fills most of the card
    rounded(d, 70, 120, 660, 455, 30, '#8a5a32')
    rounded(d, 90, 140, 620, 415, 24, '#6b3f18')
    # glass window
    rounded(d, 120, 165, 560, 300, 18, '#c8ebff', '#eaf7ff', 6)
    rounded(d, 135, 180, 530, 270, 14, '#9ad0ea')
    # inner floor cushion
    d.ellipse([sc(200), sc(380), sc(600), sc(445)], fill='#e7d3b0')
    # rail
    rounded(d, 150, 175, 500, 22, 8, '#d0cbe4', '#9a93b6', 3)
    # rod down to paw
    rounded(d, 392, 186, 16, 70, 4, '#c5c0d8', '#8a84a8', 2)
    # paw
    px, py = 400, 300
    for tx in (-38, -13, 13, 38):
        ellipse(d, px + tx - 20, py - 36, 40, 48, '#f6a04d', '#5a3a24', 4)
        ellipse(d, px + tx - 9, py - 22, 18, 18, '#ffb3c8')
    ellipse(d, px - 46, py - 8, 92, 70, '#f6a04d', '#5a3a24', 4)
    ellipse(d, px - 18, py + 8, 36, 28, '#ffb3c8')
    # toys inside the box, under the paw
    yarn(d, 230, 400, 38, '#ff6f9c')
    yarn(d, 310, 418, 30, '#5aa7e8')
    mouse(d, 400, 410, 32, '#c8c0d8')
    fish(d, 505, 405, 34, '#f08a3a')
    yarn(d, 590, 400, 30, '#f2c43a', gold=True)
    fish(d, 330, 355, 24, '#f2c43a', gold=True)
    mouse(d, 470, 360, 22, '#e0c79a')
    # glass shine
    shine = Image.new('RGBA', img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shine)
    sd.polygon([
        (sc(150), sc(185)), (sc(280), sc(185)),
        (sc(210), sc(430)), (sc(145), sc(410))
    ], fill=(255, 255, 255, 55))
    img = Image.alpha_composite(img.convert('RGBA'), shine).convert('RGB')
    title(img, 'Kitty Claw')
    finish(img, 'claw.webp')


def cover_parade():
    img = Image.new('RGB', (CW, CH), '#86c64f')
    d = ImageDraw.Draw(img)
    for y in range(0, H, 28):
        for x in range(0, W, 28):
            if ((x // 28) + (y // 28)) % 2 == 0:
                d.rectangle([sc(x), sc(y), sc(x + 28), sc(y + 28)], fill='#97d462')
    sky = Image.new('RGBA', img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sky)
    for i in range(sc(240)):
        a = int(220 * (1 - i / sc(240)))
        sd.line([(0, i), (CW, i)], fill=(191, 233, 255, a))
    img = Image.alpha_composite(img.convert('RGBA'), sky).convert('RGB')
    d = ImageDraw.Draw(img)
    for x, y, c in ((90, 210, '#ff8fb8'), (710, 250, '#ffd76a'), (80, 520, '#c97bff'), (730, 500, '#ff8fb8'), (50, 380, '#ffd76a'), (760, 380, '#ff8fb8')):
        ellipse(d, x - 7, y - 7, 14, 14, c)
        ellipse(d, x + 6, y + 8, 9, 9, '#ffe27d')
    # shadows
    for x, y, r in ((200, 455, 48), (300, 465, 38), (385, 468, 36), (465, 465, 36), (540, 468, 34)):
        ellipse(d, x - r, y + r * 0.55, r * 2, r * 0.35, '#6aa63e88')
    fish(d, 660, 350, 40, '#3aa7d4')
    cats = [
        (200, 400, 52, '#f6a04d', '#d97a28'),
        (300, 415, 40, '#f3d39a', None),
        (385, 420, 38, '#c8c0d8', None),
        (465, 415, 38, '#e0a070', '#c48a4a'),
        (540, 420, 36, '#d4b48c', None),
    ]
    for x, y, r, col, st in cats:
        cat(d, x, y, r, col, stripes=st, look=1)
    title(img, 'Kitten Parade')
    finish(img, 'parade.webp')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    cover_claw()
    cover_parade()
