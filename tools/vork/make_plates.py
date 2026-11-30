"""Undersong splash plates 01-08: procedural Pillow compositing from shipped art.

Fallback after the vork plate01 previs (fast but clipped/blocked composition).
Sources (read-only): live/assets/art/title_backdrop.webp, tex_*.webp, fig_*.png.
Output: tools/vork/out/plates/plate_0N.png (1280x720); ship with ship_plates().
Palette: ink #0b0a14, amber #e8b45a, verdigris #4fb3a3, bone #e9e2cf, magenta #e0408a.
"""
from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

HERE = Path(__file__).resolve().parent
ART = HERE.parents[1] / "live" / "assets" / "art"
OUT = HERE / "out" / "plates"
W, H = 1280, 720
INK = (11, 10, 20)
AMBER = (232, 180, 90)
VERD = (79, 179, 163)
BONE = (233, 226, 207)
MAG = (224, 64, 138)
CYAN = (63, 214, 230)
rng = random.Random(42)


def cover(im: Image.Image, w=W, h=H) -> Image.Image:
    im = im.convert("RGB")
    s = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def gradient(top, bottom, w=W, h=H) -> Image.Image:
    im = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / max(1, h - 1)
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return im


def darken(im, f):
    return ImageEnhance.Brightness(im).enhance(f)


def tint(im, color, f=0.35):
    ov = Image.new("RGB", im.size, color)
    return Image.blend(im.convert("RGB"), ov, f)


def glow_orb(base: Image.Image, cx, cy, r, color=AMBER, peak=255, power=2.2):
    """Additive radial glow via a small blurred disc, screen-blended."""
    lay = Image.new("RGB", base.size, (0, 0, 0))
    d = ImageDraw.Draw(lay)
    steps = 24
    for i in range(steps, 0, -1):
        rr = r * i / steps
        a = (1 - i / steps) ** power
        c = tuple(int(color[k] * a * peak / 255) for k in range(3))
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=c)
    lay = lay.filter(ImageFilter.GaussianBlur(max(2, r * 0.06)))
    return Image.blend(base, Image.new("RGB", base.size, (255, 255, 255)), 0) if False else _screen(base, lay)


def _screen(a, b):
    import numpy as np
    x = np.asarray(a).astype("float32") / 255
    y = np.asarray(b).astype("float32") / 255
    return Image.fromarray(((1 - (1 - x) * (1 - y)) * 255).astype("uint8"))


def grain(im, amt=7, seed=7):
    import numpy as np
    r = np.random.default_rng(seed)
    n = r.integers(-amt, amt + 1, (im.height, im.width, 1)).astype("int16")
    x = np.clip(np.asarray(im).astype("int16") + n, 0, 255).astype("uint8")
    return Image.fromarray(x)


def vignette(im, strength=0.55):
    import numpy as np
    yy, xx = np.mgrid[0:im.height, 0:im.width]
    dx = (xx - im.width / 2) / (im.width / 2)
    dy = (yy - im.height / 2) / (im.height / 2)
    v = 1 - strength * np.clip(dx * dx + dy * dy - 0.35, 0, 1)
    return Image.fromarray((np.asarray(im).astype("float32") * v[..., None]).astype("uint8"))


def fig_cell(name: str, cell: int) -> Image.Image:
    strip = Image.open(ART / f"fig_{name}.png").convert("RGBA")
    return strip.crop((cell * 192, 0, cell * 192 + 192, 256))


def silhouette(cell_im: Image.Image, color=(8, 8, 16), rim=None) -> Image.Image:
    a = cell_im.split()[3]
    out = Image.new("RGBA", cell_im.size, color + (255,))
    out.putalpha(a)
    if rim:  # faint coloured copy offset up-left sells a backlit edge
        r = Image.new("RGBA", cell_im.size, rim + (140,))
        r.putalpha(a.point(lambda v: int(v * 0.55)))
        base = Image.new("RGBA", (cell_im.width + 6, cell_im.height + 6), (0, 0, 0, 0))
        base.alpha_composite(r, (0, 0))
        base.alpha_composite(out, (3, 3))
        return base
    return out


def paste_fig(base: Image.Image, fig: Image.Image, feet_xy, height_px):
    s = height_px / fig.height
    f = fig.resize((max(1, int(fig.width * s)), height_px), Image.LANCZOS)
    base.alpha_composite(f, (int(feet_xy[0] - f.width / 2), int(feet_xy[1] - height_px)))


def title_bg(dim=0.5, blur=0):
    im = cover(Image.open(ART / "title_backdrop.webp"))
    im = darken(im, dim)
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur))
    return im


def finish(im: Image.Image, name: str):
    im = grain(vignette(im.convert("RGB")))
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / f"{name}.png"
    im.save(p)
    print("PLATE", p, im.size)
    return p


# ---- 01 First Choir -------------------------------------------------------
def plate01():
    im = title_bg(0.42).convert("RGBA")
    # floor of light
    im = glow_orb(im.convert("RGB"), 640, 470, 420, AMBER, 150).convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    for r, a in ((300, 90), (230, 130), (160, 170)):
        d.ellipse([640 - r, 470 - r * 0.28, 640 + r, 470 + r * 0.28], outline=AMBER + (a,), width=3)
    # far side of the ring: smaller front-facing cantors
    far = silhouette(fig_cell("robed", 0), (16, 14, 28))
    for x, h in ((300, 250), (420, 280), (860, 280), (980, 250)):
        paste_fig(im, far, (x, 500), h)
    # near side: big backs to the viewer, flanking (centre left open for the light)
    near = silhouette(fig_cell("robed", 4), (5, 5, 12), rim=AMBER)
    for x, h in ((105, 620), (265, 540), (1015, 540), (1175, 620)):
        paste_fig(im, near, (x, 745), h)
    im = glow_orb(im.convert("RGB"), 640, 430, 230, AMBER, 255)
    im = glow_orb(im, 640, 430, 70, BONE, 255)
    d = ImageDraw.Draw(im)
    d.ellipse([640 - 26, 430 - 26, 640 + 26, 430 + 26], fill=(255, 246, 220))
    return finish(im, "plate_01")


# ---- 02 Breaking ----------------------------------------------------------
def _shard(d, cx, cy, ang, size, color, alpha=235):
    pts = []
    for da, rr in ((0, 1.0), (2.4, 0.45), (3.6, 0.8), (5.2, 0.4)):
        a = ang + da
        pts.append((cx + size * rr * math.cos(a), cy + size * rr * math.sin(a)))
    d.polygon(pts, fill=color + (alpha,))
    d.line([pts[0], pts[2]], fill=BONE + (120,), width=1)


def plate02():
    im = gradient((16, 13, 30), (5, 5, 12)).convert("RGBA")
    cx, cy = 640, 350
    im = glow_orb(im.convert("RGB"), cx, cy, 460, (120, 70, 110), 90).convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    # broken rings behind
    for r, col in ((250, MAG), (300, VERD)):
        for a0 in range(0, 360, 45):
            if rng.random() < 0.75:
                d.arc([cx - r, cy - r, cx + r, cy + r], a0, a0 + rng.randint(18, 34), fill=col + (150,), width=4)
    # the crystal chord: tall faceted diamond, split by a jagged crack
    top = [(cx, 90), (cx + 130, 320), (cx - 10, 360)]
    top2 = [(cx, 90), (cx - 10, 360), (cx - 130, 320)]
    bot = [(cx + 130, 320), (cx, 610), (cx - 10, 380)]
    bot2 = [(cx - 10, 380), (cx, 610), (cx - 130, 320)]
    for poly, col in ((top, (250, 220, 170)), (top2, (190, 165, 150)), (bot, (160, 140, 165)), (bot2, (120, 110, 150))):
        d.polygon(poly, fill=col + (255,))
    d.line([(cx, 90), (cx - 10, 365), (cx, 610)], fill=BONE + (200,), width=2)
    # cracks
    for _ in range(9):
        x, y = cx - 8, 365
        pts = [(x, y)]
        ang = rng.uniform(0, 6.28)
        for _ in range(4):
            ang += rng.uniform(-0.6, 0.6)
            x += rng.randint(25, 60) * math.cos(ang)
            y += rng.randint(25, 60) * math.sin(ang)
            pts.append((x, y))
        d.line(pts, fill=(20, 16, 30, 255), width=3)
    # bursting shards + sparks
    for i in range(26):
        a = rng.uniform(0, 6.28)
        rr = rng.randint(170, 560)
        _shard(d, cx + rr * math.cos(a), cy + rr * 0.72 * math.sin(a), a, rng.randint(12, 42),
               rng.choice([AMBER, BONE, VERD, MAG]))
    for _ in range(70):
        x, y = rng.randint(60, 1220), rng.randint(40, 680)
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=rng.choice([AMBER, MAG, CYAN]) + (200,))
    im = glow_orb(im.convert("RGB"), cx, 365, 200, AMBER, 220)
    return finish(im, "plate_02")


# ---- 03 Tongues -----------------------------------------------------------
def _arch(d, x, base_y, w, hgt, wall, inner):
    d.rectangle([x, base_y - hgt, x + w, base_y], fill=inner)
    d.pieslice([x, base_y - hgt - w * 0.5, x + w, base_y - hgt + w * 0.5], 180, 360, fill=inner)
    d.rectangle([x - 14, base_y - hgt - 6, x + 8, base_y], fill=wall)
    d.rectangle([x + w - 8, base_y - hgt - 6, x + w + 14, base_y], fill=wall)
    d.arc([x - 6, base_y - hgt - w * 0.5 - 6, x + w + 6, base_y - hgt + w * 0.5 + 6], 180, 360, fill=wall, width=14)


def plate03():
    im = title_bg(0.34).convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    # colonnade of lit halls across the lower frame
    wall = (12, 10, 22, 255)
    d.rectangle([0, 430, W, 720], fill=wall)
    for i, x in enumerate(range(30, 1280, 205)):
        inner = (74, 44, 22, 255) if i % 2 else (52, 34, 20, 255)
        _arch(d, x, 720, 120, 215, wall, inner)
    # shards low-left becoming free-floating lanterns rising to the right
    path = []
    for i in range(16):
        t = i / 15
        path.append((90 + t * 1100, 500 - t * 360 + math.sin(t * 6) * 22, t))
    for x, y, t in path:
        if t < 0.38:
            _shard(d, x, y, t * 5, 34 - t * 30, rng.choice([BONE, AMBER, VERD]))
        else:
            r = int(11 + t * 13)
            d.ellipse([x - r, y - r * 1.15, x + r, y + r * 1.15], fill=(70, 42, 18, 255), outline=AMBER + (255,), width=2)
            d.line([(x - r, y), (x + r, y)], fill=AMBER + (140,), width=1)
            d.ellipse([x - r * 0.42, y - r * 0.5, x + r * 0.42, y + r * 0.5], fill=(255, 222, 152, 255))
    for _ in range(16):  # distant small lanterns
        x, y = rng.randint(40, 1240), rng.randint(60, 380)
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=AMBER + (210,))
    base = im.convert("RGB")
    for x, y, t in path:
        if t >= 0.32:
            base = glow_orb(base, int(x), int(y), int(48 + t * 55), AMBER, 165)
    for x in range(90, 1280, 205):
        base = glow_orb(base, x, 620, 90, (200, 120, 55), 70)
    return finish(base, "plate_03")


# ---- 04 Town at dusk ------------------------------------------------------
def _house(d, x, base_y, w, hgt, col, lit=True):
    d.rectangle([x, base_y - hgt, x + w, base_y], fill=col)
    d.polygon([(x - 8, base_y - hgt), (x + w / 2, base_y - hgt - w * 0.55), (x + w + 8, base_y - hgt)], fill=col)
    if lit:
        for _ in range(rng.randint(1, 4)):
            wx, wy = x + rng.randint(8, max(9, w - 16)), base_y - rng.randint(12, max(13, hgt - 14))
            d.rectangle([wx, wy, wx + 7, wy + 10], fill=AMBER + (255,))


def _tower(d, x, base_y, hgt, col):
    d.rectangle([x, base_y - hgt, x + 54, base_y], fill=col)
    d.polygon([(x - 8, base_y - hgt), (x + 27, base_y - hgt - 64), (x + 62, base_y - hgt)], fill=col)
    d.rectangle([x + 12, base_y - hgt + 16, x + 42, base_y - hgt + 52], fill=(50, 34, 20, 255))
    d.ellipse([x + 21, base_y - hgt + 22, x + 33, base_y - hgt + 40], fill=AMBER + (255,))


def plate04():
    im = gradient((24, 18, 48), (120, 62, 40)).convert("RGBA")
    for y in range(300, 470):  # amber horizon band
        pass
    base = glow_orb(im.convert("RGB"), 640, 470, 700, (200, 110, 55), 120).convert("RGBA")
    d = ImageDraw.Draw(base, "RGBA")
    d.ellipse([982, 66, 1048, 132], fill=(150, 200, 188, 255))  # pale verdigris moon
    d.ellipse([1002, 58, 1064, 124], fill=(36, 26, 56, 255))
    for _ in range(60):
        x, y = rng.randint(0, 1280), rng.randint(0, 260)
        d.ellipse([x, y, x + 2, y + 2], fill=BONE + (150,))
    # three roofline depths
    for base_y, col, s in ((540, (34, 28, 58, 255), 0.6), (620, (20, 17, 38, 255), 0.8), (720, (9, 8, 18, 255), 1.0)):
        x = -20
        while x < W + 40:
            w = int(rng.randint(80, 150) * s)
            _house(d, x, base_y, w, int(rng.randint(50, 110) * s), col, lit=s > 0.65)
            x += w + rng.randint(2, 14)
    _tower(d, 250, 720, 330, (9, 8, 18, 255))
    _tower(d, 950, 720, 270, (9, 8, 18, 255))
    _tower(d, 600, 620, 200, (20, 17, 38, 255))
    out = glow_orb(base.convert("RGB"), 640, 500, 500, AMBER, 60)
    return finish(out, "plate_04")


# ---- 05 Strata cutaway ----------------------------------------------------
def _band(tex, y0, y1, dim, tint_col=None, tf=0.25):
    im = Image.open(ART / tex).convert("RGB")
    im = im.resize((W, y1 - y0), Image.LANCZOS)
    im = darken(im, dim)
    if tint_col:
        im = tint(im, tint_col, tf)
    return im


def plate05():
    im = gradient((26, 20, 50), (90, 50, 38))  # dusk sky strip
    im.paste(_band("tex_hearth_wall.webp", 130, 320, 0.62, AMBER, 0.18), (0, 130))
    im.paste(_band("tex_verdigris_wall.webp", 320, 510, 0.7, VERD, 0.15), (0, 320))
    im.paste(_band("tex_signal_wall.webp", 510, 720, 0.85), (0, 510))
    im = im.convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    # town silhouette on the surface
    x = -10
    while x < W + 30:
        w = rng.randint(60, 120)
        _house(d, x, 132, w, rng.randint(34, 70), (8, 7, 16, 255))
        x += w + rng.randint(2, 10)
    _tower(d, 150, 132, 110, (8, 7, 16, 255))
    _tower(d, 1050, 132, 90, (8, 7, 16, 255))
    # stratum seams
    for y, col in ((320, BONE), (510, (200, 140, 90))):
        d.line([(0, y), (W, y)], fill=col + (200,), width=3)
    # the stair cutting down through all three strata
    sx, sy = 180, 140
    steps = 26
    for i in range(steps):
        t = i / (steps - 1)
        x = sx + t * 760
        y = sy + t * 520
        d.rectangle([x, y, x + 52, y + 10], fill=BONE + (230,))
        d.rectangle([x, y + 10, x + 52, y + 22], fill=(60, 48, 34, 255))
    d.line([(sx, sy - 6), (sx + 760, sy + 514)], fill=AMBER + (120,), width=2)
    # tiny lantern-cantor mid-descent + deep signal glow
    paste_fig(im, silhouette(fig_cell("robed", 2), (8, 8, 16), rim=AMBER), (560, 415), 120)
    out = glow_orb(im.convert("RGB"), 585, 345, 90, AMBER, 190)
    out = glow_orb(out, 1000, 640, 260, MAG, 90)
    return finish(out, "plate_05")


# ---- 06 Hush --------------------------------------------------------------
def plate06():
    bg = Image.open(ART / "tex_signal_wall.webp").convert("RGB").resize((W, H), Image.LANCZOS)
    bg = darken(bg, 0.55)
    im = bg.convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    # cold perspective floor
    for i in range(9):
        y = 520 + i * i * 3
        d.line([(0, y), (W, y)], fill=CYAN + (70,), width=1)
    for i in range(-6, 7):
        d.line([(640 + i * 60, 520), (640 + i * 260, 720)], fill=CYAN + (50,), width=1)
    # the machine choir: two rigid rows of the real constructs (bone masks read cold)
    cell = fig_cell("construct", 0)
    back = cell.copy()
    back = Image.merge("RGBA", (*darken(back.convert("RGB"), 0.75).split(), back.split()[3]))
    for x in (200, 410, 620, 830, 1040, 1210):
        paste_fig(im, back, (x, 540), 320)
    for x in (100, 330, 565, 800, 1035, 1245):
        paste_fig(im, cell, (x, 735), 470)
    out = im.convert("RGB")
    # sparse magenta signal lines + cold top light
    d2 = ImageDraw.Draw(out)
    for y in (150, 330, 510):
        d2.line([(0, y), (W, y)], fill=(150, 36, 88), width=2)
    out = glow_orb(out, 640, 60, 600, (70, 90, 160), 70)
    out = glow_orb(out, 640, 380, 700, MAG, 45)
    return finish(out, "plate_06")


# ---- 07 Lantern-Cantor ----------------------------------------------------
def plate07():
    im = title_bg(0.30, blur=1).convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    # a grand diagonal stair, lower-left to upper-right
    steps = 22
    for i in range(steps):
        t = i / (steps - 1)
        x = 60 + t * 1080
        y = 660 - t * 430
        wdt = 150 - t * 55
        d.rectangle([x, y, x + wdt, y + 14], fill=(104, 84, 58, 255))
        d.rectangle([x, y + 14, x + wdt, y + 30], fill=(44, 34, 24, 255))
        d.rectangle([x, y, x + wdt, y + 4], fill=BONE + (120,))
    # small lanterns receding up the stair
    base = im.convert("RGB")
    for i in range(0, steps, 5):
        t = i / (steps - 1)
        base = glow_orb(base, int(90 + t * 1080), int(640 - t * 430), int(46 - t * 20), AMBER, 130)
    im = base.convert("RGBA")
    # the lone cantor, profile, mid-stair
    paste_fig(im, silhouette(fig_cell("robed", 2), (6, 6, 13), rim=AMBER), (620, 470), 300)
    out = im.convert("RGB")
    d = ImageDraw.Draw(out)
    # lantern in hand: cage + flame
    lx, ly = 668, 330
    d.rectangle([lx - 13, ly - 18, lx + 13, ly + 20], outline=BONE, width=3)
    d.line([(lx, ly - 30), (lx, ly - 18)], fill=BONE, width=3)
    d.ellipse([lx - 7, ly - 8, lx + 7, ly + 12], fill=(255, 226, 160))
    out = glow_orb(out, lx, ly, 190, AMBER, 230)
    out = glow_orb(out, lx, ly, 55, BONE, 200)
    return finish(out, "plate_07")


# ---- 08 Last Cadence ------------------------------------------------------
def plate08():
    # the title well, brightened: the beam resolves upward into dawn
    im = cover(Image.open(ART / "title_backdrop.webp"))
    im = ImageEnhance.Brightness(im).enhance(0.95)
    im = glow_orb(im, 640, 120, 650, BONE, 120)
    im = glow_orb(im, 640, 300, 380, AMBER, 130)
    im = im.convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    # ascending spiral of lanterns/shards resolving into the beam
    pts = []
    for i in range(18):
        t = i / 17
        ang = t * 9.0
        rr = 330 * (1 - t) + 30
        x = 640 + rr * math.cos(ang)
        y = 660 - t * 540
        pts.append((x, y, t))
    for x, y, t in pts:
        r = int(5 + t * 9)
        col = AMBER if t < 0.7 else BONE
        d.ellipse([x - r, y - r, x + r, y + r], fill=col + (255,))
    # small choir silhouettes at the foot, looking up
    fig = silhouette(fig_cell("robed", 4), (6, 6, 13))
    for x, h in ((330, 150), (430, 170), (850, 170), (950, 150)):
        paste_fig(im, fig, (x, 725), h)
    out = im.convert("RGB")
    for x, y, t in pts[::2]:
        out = glow_orb(out, int(x), int(y), int(36 + t * 40), AMBER, 130)
    out = glow_orb(out, 640, 60, 420, (255, 244, 214), 150)
    return finish(out, "plate_08")


PLATES = [plate01, plate02, plate03, plate04, plate05, plate06, plate07, plate08]

if __name__ == "__main__":
    import sys
    only = [int(a) for a in sys.argv[1:]] or list(range(1, 9))
    for n in only:
        PLATES[n - 1]()
