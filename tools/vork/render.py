"""Drive `polyasset vork render` for Undersong's scenes (never bare vork, never --go).

    python render.py SCENE_NAME OUT_NAME [previs|final] [--res WxH] [--frames A B] [--samples N]

A GENTLE-REFUSED (exit 9: another heavy job holds gentle's machine-wide lock) is waited out and
retried (every 20 s, up to 30 times): the lock is respected, never bypassed. A FORECAST-CAUTION /
VORK-FORECAST-STOP (exit 6) is NOT retried: shrink the job instead. Every FORECAST-*, VORK-*,
GENTLE-* and RAM-release line is appended verbatim to out/render_log.txt for ART.md.
"""
from __future__ import annotations

import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
POLY = Path(r"D:\DPS Polyasset UE5 Tool")
LOG = HERE / "out" / "render_log.txt"
KEEP = re.compile(r"^(VORK-|FORECAST-|GENTLE-|  RAM |.*RELEASE|exposure:|  wrote|  FAILED|vork render: exit)")


def render(scene: str, out: str, profile: str = "previs", res: str | None = None, frames=None,
           samples: int | None = None) -> int:
    sc = HERE / "scenes" / f"{scene}.json"
    o = HERE / "out" / out
    cmd = [sys.executable, "-m", "polyasset", "vork", "render", str(sc), "--out", str(o),
           "--profile", f"std/{profile}"]
    if res:
        cmd += ["--set", f"resolution={res}"]
    if samples:
        cmd += ["--set", f"samples={samples}"]
    if frames:
        cmd += ["--frame-start", str(frames[0]), "--frame-end", str(frames[1])]
    LOG.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(30):
        r = subprocess.run(cmd, cwd=POLY, capture_output=True, text=True, encoding="utf-8", errors="replace")
        text = r.stdout + r.stderr
        kept = [ln for ln in text.splitlines() if KEEP.match(ln)]
        with LOG.open("a", encoding="utf-8") as f:
            f.write(f"\n## {time.strftime('%H:%M:%S')} {scene} -> {out} std/{profile} {res or ''} "
                    f"{frames or ''} samples={samples or '-'} rc={r.returncode}\n")
            f.write("\n".join(kept) + "\n")
        for ln in kept:
            print(ln[:420])
        if "GENTLE-REFUSED" in text and "holds the lock" in text:
            print(f"  (gentle lock held by another job; waiting 20 s, attempt {attempt + 1}/30)", flush=True)
            time.sleep(20)
            continue
        return r.returncode
    return 9


if __name__ == "__main__":
    a = sys.argv[1:]
    res = frames = samples = None
    if "--res" in a:
        i = a.index("--res"); res = a[i + 1]; del a[i:i + 2]
    if "--frames" in a:
        i = a.index("--frames"); frames = (int(a[i + 1]), int(a[i + 2])); del a[i:i + 3]
    if "--samples" in a:
        i = a.index("--samples"); samples = int(a[i + 1]); del a[i:i + 2]
    prof = a[2] if len(a) > 2 else "previs"
    raise SystemExit(render(a[0], a[1], prof, res, frames, samples))
