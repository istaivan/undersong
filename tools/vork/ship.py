"""Finish a vork final with `polyasset finish` (filmic curve, vignette, CA, grain), resize to the
deliverable size, and encode WebP q82 with D:\\toolchains\\libwebp\\bin\\cwebp into live/assets/art/.

    python tools/vork/ship.py out/title_final.png title_backdrop.webp 1920x1080 [--vignette 0.32] [--exposure 0]
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
GAME = HERE.parents[1]
LIVE = GAME / "live" / "assets" / "art"
POLY = Path(r"D:\DPS Polyasset UE5 Tool")
CWEBP = Path(r"D:\toolchains\libwebp\bin\cwebp.exe")


def ship(src: Path, name: str, size: str, vignette=0.32, grain=0.012, ca=0.5, exposure=0.0, finish=True) -> Path:
    w, h = (int(v) for v in size.lower().split("x"))
    work = HERE / "out" / "finished"
    work.mkdir(parents=True, exist_ok=True)
    fin = work / (Path(name).stem + ".finished.png")
    if finish:
        r = subprocess.run([sys.executable, "-m", "polyasset", "finish", str(src), "-o", str(fin),
                            "--exposure", str(exposure), "--vignette", str(vignette), "--grain", str(grain),
                            "--ca", str(ca)], cwd=POLY, capture_output=True, text=True)
        print((r.stdout + r.stderr).strip())
        if r.returncode:
            raise SystemExit(r.returncode)
    else:
        fin = src
    im = Image.open(fin).convert("RGB")
    if im.size != (w, h):
        im = im.resize((w, h), Image.LANCZOS)
        im.save(fin)
    LIVE.mkdir(parents=True, exist_ok=True)
    dst = LIVE / name
    r = subprocess.run([str(CWEBP), "-quiet", "-q", "82", "-m", "6", str(fin), "-o", str(dst)],
                       capture_output=True, text=True)
    if r.returncode:
        print(r.stderr)
        raise SystemExit(r.returncode)
    print(f"SHIP {dst.name} {w}x{h} {dst.stat().st_size} bytes")
    return dst


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("src", type=Path)
    ap.add_argument("name")
    ap.add_argument("size")
    ap.add_argument("--vignette", type=float, default=0.32)
    ap.add_argument("--grain", type=float, default=0.012)
    ap.add_argument("--ca", type=float, default=0.5)
    ap.add_argument("--exposure", type=float, default=0.0)
    ap.add_argument("--raw", action="store_true", help="skip polyasset finish")
    a = ap.parse_args()
    src = a.src if a.src.is_absolute() else (HERE / a.src)
    ship(src, a.name, a.size, a.vignette, a.grain, a.ca, a.exposure, not a.raw)
