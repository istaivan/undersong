"""Quality probe for vork renders (Undersong). Pillow + numpy only.

    python quality.py IMG [IMG ...] [--json]

Per image reports:
  clip_hi   % pixels blown to white (min channel >= 248)
  clip_lo   % pixels crushed black  (max channel <= 5)
  pal_mean  mean RGB distance (0-441) to nearest of the five brand colours
  pal_in    % pixels within 45 of a brand colour (palette adherence)
  edge      % of the outer 3px border that is non-background (subject touching frame)
  occl      % of the central disc (r = 18% of min dimension) that is dark (lum < 22):
            high = centre light blocked / centre dead; paired with centre mean luminance.

Thresholds (calibrated 2026-11-07 on failed previs vs shipped plates, see docs/ART.md):
  PASS needs clip_hi <= 1.5, pal_mean <= 85, pal_in >= 25, edge <= 35, occl <= 45, clip_lo <= 45.
  (pal_in is the washed-palette tripwire: failed previs scored 1-15%, shipped plates 44-79%.)
  Architecture full-bleed backdrops (title-style) legitimately touch edges; use
  --arch to relax edge to <= 95 (edge then informational only).
"""
from __future__ import annotations
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

BRAND = np.array([[0x0b, 0x0a, 0x14], [0xe8, 0xb4, 0x5a], [0x4f, 0xb3, 0xa3],
                  [0xe9, 0xe2, 0xcf], [0xe0, 0x40, 0x8a]], dtype=np.float32)
LIMITS = dict(clip_hi=1.5, clip_lo=45.0, pal_mean=85.0, edge=35.0, occl=45.0)

def probe(path: Path) -> dict:
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    n = h * w
    clip_hi = 100.0 * float(np.mean(np.min(a, axis=2) >= 248))
    clip_lo = 100.0 * float(np.mean(np.max(a, axis=2) <= 5))
    small = np.asarray(im.resize((max(1, w // 4), max(1, h // 4)), Image.BILINEAR)).astype(np.float32).reshape(-1, 3)
    d = np.sqrt(((small[:, None, :] - BRAND[None, :, :]) ** 2).sum(axis=2)).min(axis=1)
    pal_mean, pal_in = float(d.mean()), 100.0 * float(np.mean(d <= 45))
    # background = median of the four 20x20 corners
    corners = np.concatenate([a[:20, :20].reshape(-1, 3), a[:20, -20:].reshape(-1, 3),
                              a[-20:, :20].reshape(-1, 3), a[-20:, -20:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
    border = np.zeros((h, w), bool); border[:3, :] = border[-3:, :] = True; border[:, :3] = border[:, -3:] = True
    edge = 100.0 * float(np.mean(dist[border] > 30))
    lum = 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
    yy, xx = np.mgrid[0:h, 0:w]
    r = 0.18 * min(h, w)
    disc = (xx - w / 2) ** 2 + (yy - h / 2) ** 2 <= r * r
    occl = 100.0 * float(np.mean(lum[disc] < 22))
    return dict(file=path.name, w=w, h=h, clip_hi=round(clip_hi, 2), clip_lo=round(clip_lo, 2),
                pal_mean=round(pal_mean, 1), pal_in=round(pal_in, 1), edge=round(edge, 1),
                occl=round(occl, 1), centre_lum=round(float(lum[disc].mean()), 1),
                mean_lum=round(float(lum.mean()), 1))

def verdict(m: dict, arch=False) -> tuple[bool, list[str]]:
    lim = dict(LIMITS);  lim["edge"] = 95.0 if arch else lim["edge"]
    bad = [f"{k}={m[k]}>{v}" for k, v in lim.items() if m[k] > v]
    if m["pal_in"] < 25.0:
        bad.append(f"pal_in={m['pal_in']}<25.0")
    return (not bad), bad

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    arch, as_json = "--arch" in sys.argv, "--json" in sys.argv
    rows = [probe(Path(p)) for p in args]
    if as_json:
        print(json.dumps(rows, indent=1))
    else:
        print(f"{'file':28s} {'clipHi':>7s} {'clipLo':>7s} {'palMean':>8s} {'palIn%':>7s} {'edge%':>6s} {'occl%':>6s} {'cenL':>6s}  verdict")
        for m in rows:
            ok, bad = verdict(m, arch)
            print(f"{m['file']:28s} {m['clip_hi']:7.2f} {m['clip_lo']:7.2f} {m['pal_mean']:8.1f} {m['pal_in']:7.1f} {m['edge']:6.1f} {m['occl']:6.1f} {m['centre_lum']:6.1f}  {'PASS' if ok else 'FAIL ' + ','.join(bad)}")
