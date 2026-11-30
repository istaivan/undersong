"""Tiny vork scene-JSON authoring helpers for Undersong (build-time only; nothing here ships).

vork 0.2 scene format: Y-up, metres, camera looks down local -Z, materials are OpenPBR inputs.
Every material input we care about is stated (vork 0.2 moved the default roughness 0.5 -> 0.3).
Write scenes, then render them ONLY through polyasset:
    python -m polyasset vork render SCENE --out X.png --profile std/previs   (look)  then std/final
"""
from __future__ import annotations

import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCENES = HERE / "scenes"
OUT = HERE / "out"


def srgb(h: str) -> list[float]:
    """'#e8b45a' -> linear Rec.709 (what vork's base_color wants)."""
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [round(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4, 4) for x in c]


INK, AMBER, VERD, BONE, MAG = srgb("#0b0a14"), srgb("#e8b45a"), srgb("#4fb3a3"), srgb("#e9e2cf"), srgb("#e0408a")
CYAN = srgb("#3fd6e6")


def mat(color, rough=0.7, metal=0.0, emit=None, lum=0.0, opacity=None, spec=0.5, coat=0.0) -> dict:
    i = {"base_color": list(color), "specular_roughness": rough, "base_metalness": metal, "specular_weight": spec}
    if coat:
        i["coat_weight"] = coat
        i["coat_roughness"] = 0.1
    if emit is not None and lum > 0:
        i["emission_color"] = list(emit)
        i["emission_luminance"] = lum
    if opacity is not None:
        i["geometry_opacity"] = opacity
    return {"inputs": i}


def glow(color, lum=40.0, opacity=None) -> dict:
    """An emitter that is (almost) only its light: dark base, bright emission."""
    return mat([0.0, 0.0, 0.0], rough=1.0, spec=0.0, emit=color, lum=lum, opacity=opacity)


_n = [0]


def _name(prefix: str) -> str:
    _n[0] += 1
    return f"{prefix}_{_n[0]}"


def euler(x=0.0, y=0.0, z=0.0) -> dict:
    return {"euler": [x, y, z]}


def mesh(geo: dict, m: dict, pos=(0, 0, 0), rot=None, scale=None, name=None, **extra) -> dict:
    n = {"type": "mesh", "name": name or _name(geo.get("std", "m")), "geometry": geo, "materials": [m],
         "translation": list(pos)}
    if rot is not None:
        n["rotation"] = rot
    if scale is not None:
        n["scale"] = list(scale)
    n.update(extra)
    return n


def box(size, m, pos=(0, 0, 0), rot=None, **k) -> dict:
    return mesh({"std": "box", "size": list(size)}, m, pos, rot, **k)


def cyl(r, h, m, pos=(0, 0, 0), rot=None, seg=24, **k) -> dict:
    return mesh({"std": "cylinder", "radius": r, "height": h, "segments": seg}, m, pos, rot, **k)


def cone(r, h, m, pos=(0, 0, 0), rot=None, seg=24, **k) -> dict:
    return mesh({"std": "cone", "radius": r, "height": h, "segments": seg}, m, pos, rot, **k)


def sphere(r, m, pos=(0, 0, 0), seg=24, rings=12, **k) -> dict:
    return mesh({"std": "sphere", "radius": r, "segments": seg, "rings": rings}, m, pos, **k)


def torus(r, tube, m, pos=(0, 0, 0), rot=None, seg=64, rings=12, **k) -> dict:
    return mesh({"std": "torus", "radius": r, "tube": tube, "segments": seg, "rings": rings}, m, pos, rot, **k)


def capsule(r, h, m, pos=(0, 0, 0), rot=None, **k) -> dict:
    return mesh({"std": "capsule", "radius": r, "height": h, "segments": 20, "rings": 12}, m, pos, rot, **k)


def revolve(profile, m, pos=(0, 0, 0), rot=None, seg=32, **k) -> dict:
    return mesh({"std": "revolve", "profile": [list(p) for p in profile], "segments": seg}, m, pos, rot, **k)


def extrude(outline, depth, m, pos=(0, 0, 0), rot=None, **k) -> dict:
    return mesh({"std": "extrude", "outline": [list(p) for p in outline], "depth": depth}, m, pos, rot, **k)


def quat_y(a: float) -> list[float]:
    return [0.0, math.sin(a / 2), 0.0, math.cos(a / 2)]


def quat_mul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]


def quat_euler(x=0.0, y=0.0, z=0.0):
    qx = [math.sin(x / 2), 0, 0, math.cos(x / 2)]
    qy = [0, math.sin(y / 2), 0, math.cos(y / 2)]
    qz = [0, 0, math.sin(z / 2), math.cos(z / 2)]
    return quat_mul(qz, quat_mul(qy, qx))   # Blender XYZ: X first


def instanced(geo: dict, m: dict, translations, rotations=None, scales=None, name=None) -> dict:
    """One mesh drawn many times (vork node.mesh.instances, EXT_mesh_gpu_instancing semantics)."""
    a = {"TRANSLATION": {"type": "vec3", "data": [[round(v, 4) for v in t] for t in translations]}}
    if rotations is not None:
        a["ROTATION"] = {"type": "vec4", "data": [[round(v, 6) for v in q] for q in rotations]}
    if scales is not None:
        a["SCALE"] = {"type": "vec3", "data": [[round(v, 4) for v in s] for s in scales]}
    return {"type": "mesh", "name": name or _name("inst"), "geometry": geo, "materials": [m],
            "instances": {"attributes": a}}


def camera(pos, target, lens=35.0, name="cam", **inputs) -> dict:
    i = {"lens": lens}
    i.update(inputs)
    return {"type": "camera", "name": name, "translation": list(pos), "target": list(target),
            "material": {"program": "std/camera", "inputs": i}}


def light(shape, pos, target=None, energy=100.0, color=(1, 1, 1), size=1.0, name=None, **k) -> dict:
    n = {"type": "light", "name": name or _name("light"), "shape": shape, "translation": list(pos),
         "energy": energy, "color": list(color)}
    if target is not None:
        n["target"] = list(target)
    if shape in ("rectangle", "ellipse"):
        n["size"] = size
    n.update(k)
    return n


def env(color, energy=1.0) -> dict:
    return {"type": "light", "name": "world", "shape": "environment", "color": list(color), "energy": energy}


BLOOM = [
    {"name": "highlights", "material": {"program": "std/bloom",
                                        "inputs": {"stage": "prepare", "original": {"channel": "color"}}}},
    {"material": {"program": "std/bloom", "inputs": {"stage": "combine", "original": {"channel": "color"},
                                                     "source": {"node": "highlights"}}}},
]


def scene(nodes, res=(1280, 720), background=None, bloom=True, look="film", exposure=0.0, **render) -> dict:
    r = {"resolution": list(res), "display": {"program": "std/agx" if look == "film" else "std/standard",
                                              "inputs": {"exposure": exposure}}}
    if background is not None:
        r["background"] = background if isinstance(background, str) else list(background)
    if bloom:
        r["compositor"] = BLOOM
    r.update(render)
    return {"version": 2, "nodes": nodes, "render": r}


def write(name: str, sc: dict) -> Path:
    SCENES.mkdir(parents=True, exist_ok=True)
    p = SCENES / f"{name}.json"
    p.write_text(json.dumps(sc, indent=1), encoding="utf-8")
    return p
