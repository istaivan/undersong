"""Undersong hall textures: 9 seamless strips (4 x 256 cells) via `polyasset texstrip`.

Writes WebP + a 2x2 tile preview + provenance into tools/vork/out/tex/, then copies only the WebP
into live/assets/art/ (sidecars never ship). Run: python tools/vork/build_textures.py
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
GAME = HERE.parents[1]
OUT = HERE / "out" / "tex"
LIVE = GAME / "live" / "assets" / "art"
POLY = Path(r"D:\DPS Polyasset UE5 Tool")

# game name -> polyasset texstrip look
MAP = {
    "hearth": {"wall": "limestone_masonry", "floor": "limestone_flags", "ceil": "timber_coffer"},
    "verdigris": {"wall": "copper_patina_panels", "floor": "bronze_flooded_tiles", "ceil": "copper_riveted_vault"},
    "signal": {"wall": "basalt_circuit_wall", "floor": "basalt_circuit_floor", "ceil": "basalt_crystal_vault"},
}


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    LIVE.mkdir(parents=True, exist_ok=True)
    bad = 0
    for m, surf in MAP.items():
        for s, look in surf.items():
            name = f"tex_{m}_{s}.webp"
            dst = OUT / name
            cmd = [sys.executable, "-m", "polyasset", "texstrip", "--material", look, "--out", str(dst),
                   "--cells", "4", "--size", "256", "--seed", "7", "--quality", "82", "--check",
                   "--tile-preview", str(OUT / f"tile_{m}_{s}.png")]
            r = subprocess.run(cmd, cwd=POLY, capture_output=True, text=True)
            print((r.stdout + r.stderr).strip())
            if r.returncode:
                bad += 1
                continue
            shutil.copy2(dst, LIVE / name)
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
