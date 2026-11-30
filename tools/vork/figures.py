"""Billboard figures for Undersong: 4 archetypes composed from vork's own primitives (no glTF needed:
vork's scene format nests mesh nodes, and a turntable rotates the parent), rendered as 8 directions
at 192x256 on a transparent background, orthographic, then packed into one 1536x256 RGBA strip each.

Cell i = the figure yawed +i*45 degrees about +Y (counter-clockwise seen from above). Cell 0 faces the
viewer, cell 2 faces screen-right, cell 4 shows the back, cell 6 faces screen-left.
Feet sit on the bottom edge (4% margin); frame height in metres = ORTHO[kind] (art.json worldH).

    python figures.py            -> scenes/fig_<kind>.json
    (render through polyasset vork render, then python figures.py --pack)
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

from PIL import Image

from vk import (AMBER, BONE, MAG, CYAN, VERD, box, capsule, cone, cyl, extrude, glow, mat, revolve, sphere,
                torus, write, OUT)

TAU = 2 * math.pi
ORTHO = {"robed": 2.25, "beast": 2.2, "winged": 2.6, "construct": 2.95}
EMIT_SCALE = 0.08   # std/standard shows emission literally: 40 nits clips to white, magenta must stay magenta
W, H = 192, 256


def e(x=0.0, y=0.0, z=0.0):
    return {"euler": [x, y, z]}


def robed(g=None, g2=None, dark=None):
    g = g or mat([0.62, 0.62, 0.62], rough=0.85, spec=0.3)      # near-neutral light grey: tinted at runtime
    g2 = g2 or mat([0.48, 0.48, 0.48], rough=0.8, spec=0.3)
    dark = dark or mat([0.05, 0.05, 0.05], rough=0.9, spec=0.2)
    n = []
    n.append(revolve([[0, 0.0], [0.44, 0.0], [0.41, 0.2], [0.31, 0.8], [0.25, 1.2], [0.3, 1.36],
                      [0.15, 1.5], [0, 1.52]], g, seg=40))
    n.append(sphere(0.13, g2, (0, 1.64, 0.02)))
    # hood: an open shell around the head, opening forward
    n.append(revolve([[0.0, 1.9], [0.12, 1.86], [0.19, 1.74], [0.2, 1.6], [0.17, 1.48]], g, (0, 0, -0.04), seg=32))
    n.append(sphere(0.12, dark, (0, 1.64, 0.12), scale=[1.0, 1.15, 0.45]))           # the face in shadow: front
    # sleeves meeting in front (hands together: a cantor's pose), wide cuffs
    for s in (-1, 1):
        n.append(capsule(0.1, 0.62, g, (s * 0.2, 1.17, 0.13), e(0.75, 0, s * 0.35)))
        n.append(cone(0.13, 0.2, g2, (s * 0.09, 0.98, 0.3), e(1.2, 0, 0)))
    n.append(sphere(0.07, g2, (0, 0.98, 0.33)))
    # a stole down the front, so front and back differ at a glance
    n.append(box([0.16, 0.85, 0.03], g2, (0, 0.62, 0.3), e(-0.12, 0, 0)))
    n.append(torus(0.27, 0.035, g2, (0, 0.82, 0.0), seg=40, rings=8, scale=[1, 1, 1.05]))   # a cord belt
    return n


def beast():
    fur = mat([0.62, 0.55, 0.45], rough=0.9, spec=0.25)
    fur2 = mat([0.42, 0.36, 0.3], rough=0.9, spec=0.25)
    n = []
    n.append(capsule(0.27, 1.15, fur, (0, 0.78, -0.05), e(math.pi / 2, 0, 0)))
    n.append(sphere(0.31, fur, (0, 0.84, 0.38)))
    n.append(capsule(0.12, 0.55, fur, (0, 1.08, 0.62), e(0.65, 0, 0)))
    n.append(sphere(0.17, fur, (0, 1.3, 0.78)))
    n.append(cone(0.09, 0.32, fur2, (0, 1.25, 0.97), e(math.pi / 2, 0, 0)))
    n.append(sphere(0.045, fur2, (0, 1.25, 1.12)))
    for s in (-1, 1):
        n.append(cone(0.065, 0.24, fur2, (s * 0.1, 1.48, 0.72), e(-0.25, 0, -s * 0.35)))
        n.append(sphere(0.032, glow(AMBER, 80.0), (s * 0.085, 1.34, 0.92)))
        for zz in (0.42, -0.42):
            n.append(cyl(0.065, 0.62, fur2, (s * 0.15, 0.33, zz), seg=12))
            n.append(sphere(0.08, fur2, (s * 0.15, 0.04, zz + 0.03), scale=[1, 0.6, 1.3]))
        n.append(capsule(0.09, 0.36, fur, (s * 0.15, 0.6, 0.42 if s else 0)))
    n.append(capsule(0.065, 0.75, fur, (0, 1.02, -0.78), e(-0.75, 0, 0)))
    n.append(sphere(0.11, fur2, (0, 1.3, -1.02)))
    return n


def winged():
    body = mat([0.6, 0.56, 0.48], rough=0.8, spec=0.3)
    wingm = mat([0.32, 0.6, 0.55], rough=0.6, spec=0.3)
    wing2 = mat([0.75, 0.72, 0.62], rough=0.7, spec=0.3)
    n = []
    lift = 0.35   # it hovers
    n.append(capsule(0.17, 0.75, body, (0, 0.85 + lift, 0)))
    n.append(sphere(0.16, body, (0, 1.36 + lift, 0.03)))
    for s in (-1, 1):
        n.append(sphere(0.05, glow(AMBER, 90.0), (s * 0.065, 1.39 + lift, 0.16)))
        n.append(cyl(0.012, 0.35, body, (s * 0.09, 1.62 + lift, 0.05), e(0.3, 0, -s * 0.45), seg=6))
        n.append(sphere(0.03, glow(AMBER, 40.0), (s * 0.16, 1.77 + lift, 0.1)))
        # wings: flat extruded blades raised in a V and swept back a little
        outline = [[x * 0.78, y * 0.82] for x, y in
                   [[0, 0], [0.55, 0.15], [0.95, 0.55], [1.0, 0.95], [0.72, 1.02], [0.38, 0.72], [0.08, 0.3]]]
        if s < 0:
            outline = [[-x, y] for x, y in outline]
        n.append(extrude(outline, 0.025, wingm, (s * 0.1, 0.8 + lift, -0.05), e(0.0, s * 0.45, 0)))
        lower = [[x * 0.8, y * 0.8] for x, y in [[0, 0], [0.45, -0.1], [0.6, -0.4], [0.35, -0.55], [0.1, -0.3]]]
        if s < 0:
            lower = [[-x, y] for x, y in lower]
        n.append(extrude(lower, 0.025, wing2, (s * 0.1, 0.85 + lift, -0.05), e(0.0, s * 0.45, 0)))
        # eye-spots on the upper wing, both faces
        for zf in (0.02, -0.02):
            n.append(sphere(0.06, glow(AMBER, 25.0), (s * 0.1 + s * math.cos(0.45) * 0.5, 1.3 + lift,
                                                     -0.05 - math.sin(0.45) * 0.5 + zf), scale=[1, 1, 0.2]))
    n.append(cone(0.08, 0.25, body, (0, 0.38 + lift, -0.02), e(math.pi, 0, 0)))
    return n


def construct():
    stone = mat([0.06, 0.06, 0.08], rough=0.35, spec=0.6)
    mask = mat([0.85, 0.83, 0.78], rough=0.4, spec=0.5)
    n = []
    n.append(cone(0.55, 1.45, stone, (0, 0.72, 0), e(0, math.pi / 4, 0), seg=4))     # angular skirt
    n.append(box([0.5, 0.75, 0.32], stone, (0, 1.75, 0)))
    n.append(cone(0.36, 0.5, stone, (0, 1.32, 0), e(math.pi, math.pi / 4, 0), seg=4))
    n.append(box([1.15, 0.14, 0.42], stone, (0, 2.18, 0)))
    for s in (-1, 1):
        n.append(cone(0.2, 0.42, stone, (s * 0.56, 2.32, 0), e(0, 0, -s * 0.5), seg=3))
        n.append(box([0.11, 1.15, 0.13], stone, (s * 0.53, 1.55, 0.02), e(0.08, 0, s * 0.06)))
        n.append(cone(0.08, 0.28, stone, (s * 0.56, 0.84, 0.06), e(math.pi, 0, 0), seg=3))
        n.append(box([0.025, 1.0, 0.025], glow(MAG, 40.0), (s * 0.235, 1.76, 0.165)))
    n.append(box([0.025, 0.55, 0.025], glow(MAG, 40.0), (0, 0.95, 0.27), e(-0.36, 0, 0)))   # inside the skirt face
    n.append(cyl(0.07, 0.25, stone, (0, 2.3, 0), seg=8))
    n.append(box([0.32, 0.4, 0.3], stone, (0, 2.6, -0.04)))
    # the mask: every Hush construct wears the same one
    n.append(sphere(0.2, mask, (0, 2.6, 0.13), scale=[0.85, 1.15, 0.38]))
    for s in (-1, 1):
        n.append(box([0.1, 0.025, 0.03], glow(MAG, 60.0), (s * 0.075, 2.64, 0.205)))
    n.append(box([0.02, 0.12, 0.03], mat([0.1, 0.1, 0.1], 0.5), (0, 2.5, 0.2)))
    n.append(box([0.02, 0.1, 0.03], glow(CYAN, 50.0), (0, 2.79, 0.18)))
    return n


KINDS = {"robed": robed, "beast": beast, "winged": winged, "construct": construct}


def _dim(nodes):
    for nd in nodes:
        for m in nd.get("materials", []):
            i = m.get("inputs", {})
            if "emission_luminance" in i:
                i["emission_luminance"] = round(i["emission_luminance"] * EMIT_SCALE, 3)
        _dim(nd.get("children", []))
    return nodes


def scene(kind: str) -> dict:
    s = ORTHO[kind]
    cy = s / 2 - 0.04 * s
    nodes = [
        {"type": "node", "name": "subject", "children": _dim(KINDS[kind]())},
        {"type": "light", "name": "key", "shape": "rectangle", "translation": [-3, 4, 4], "target": [0, cy, 0],
         "energy": 170, "size": 3, "color": [1, 0.97, 0.92]},
        {"type": "light", "name": "fill", "shape": "rectangle", "translation": [3.5, 1.5, 3], "target": [0, cy, 0],
         "energy": 60, "size": 3, "color": [0.9, 0.93, 1]},
        {"type": "light", "name": "rim", "shape": "rectangle", "translation": [0, 3.5, -4], "target": [0, cy, 0],
         "energy": 150, "size": 3, "color": [1, 1, 1]},
        {"type": "light", "name": "world", "shape": "environment", "color": [0.1, 0.1, 0.11], "energy": 1.0},
        {"type": "camera", "name": "cam", "translation": [0, cy, 12], "target": [0, cy, 0],
         "material": {"program": "std/camera", "inputs": {"projection": "ortho", "ortho_scale": s}}},
    ]
    return {"version": 2, "nodes": nodes,
            "animation": [{"tracks": [{"path": ["nodes", "subject", "rotation"],
                                       "keys": [[0, {"euler": [0, 0, 0]}], [1, {"euler": [0, TAU, 0]}]],
                                       "interpolation": "LINEAR"}]}],
            "render": {"resolution": [W, H], "background": "transparent", "fps": 8, "duration": 1.0,
                       "display": {"program": "std/standard", "inputs": {"dither_intensity": 0}}}}


def pack(kind: str, frames_dir: Path, dst: Path) -> Path:
    fr = sorted(frames_dir.glob("[0-9]*.png"))[:8]
    if len(fr) != 8:
        raise SystemExit(f"{kind}: expected 8 frames in {frames_dir}, found {len(fr)}")
    strip = Image.new("RGBA", (W * 8, H), (0, 0, 0, 0))
    for i, f in enumerate(fr):
        im = Image.open(f).convert("RGBA")
        if im.size != (W, H):
            im = im.resize((W, H), Image.LANCZOS)
        strip.paste(im, (i * W, 0))
    dst.parent.mkdir(parents=True, exist_ok=True)
    strip.save(dst, optimize=True)
    return dst


if __name__ == "__main__":
    if "--pack" in sys.argv:
        live = Path(__file__).resolve().parents[2] / "live" / "assets" / "art"
        prof = sys.argv[sys.argv.index("--pack") + 1] if len(sys.argv) > sys.argv.index("--pack") + 1 else "final"
        for k in KINDS:
            p = pack(k, OUT / f"fig_{k}_{prof}", live / f"fig_{k}.png")
            print("PACK", p, p.stat().st_size)
    else:
        for k in KINDS:
            print(write(f"fig_{k}", scene(k)))
