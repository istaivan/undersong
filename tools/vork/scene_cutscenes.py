"""Grounded plot-point Vork cutscenes for Undersong ("The Four Cadence Thresholds").

Themes every shot on existing non-Vork visual elements already in the game:
  - Exact 256x256 tiles sliced from live/assets/art/tex_{hearth,verdigris,signal}_{wall,floor,ceil}.webp
  - 3D bevelled Undersong Neume glyphs sculpted from live/assets/fonts/undersong-neume.ttf (std: "text")
  - Exact render3d.js & ui.js props: Torus Stair-Down (#e8b45a), Cadence Door (#3a0d22/#e0408a),
    Echo-Stone octahedron (#c8c0e8), Mending Well (#4fb3a3), Calming Bell (#c89a4a), Signal Crystals (#e0408a),
    Robed Cantor & Hush Construct (figures.py), 5-line cantillation staff & 12-note attunement wheel
  - High-relief 4-line medieval square-plus-stem chant friezes on the chamber walls (punctum, virga,
    podatus, porrectus, climacus, custos) with playful notation visual gags!
  - Custom Slang shaders (tiled_stone, cadence_fracture, ripple_water) + OpenPBR thin-film/bronze/subsurface
    + std/camera physical DoF + std/agx + std/bloom + 3-beat keyframe animation (frames 0..2 at fps=1).

Build scenes & tiles:
    python tools/vork/scene_cutscenes.py
Render previs (then inspect + quality.py --arch, then final):
    python tools/vork/render.py cs1_stair cs1_previs previs --res 640x360 --frames 0 2
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from PIL import Image

from vk import (
    AMBER, BONE, CYAN, INK, MAG, VERD,
    box, camera, cone, cyl, env, euler, extrude, glow, instanced, light, mat, mesh,
    revolve, scene, sphere, torus, srgb, SCENES, OUT,
)
from figures import construct, robed

HERE = Path(__file__).resolve().parent
GAME = HERE.parents[1]
ART = GAME / "live" / "assets" / "art"
TILES = OUT / "tiles"
FONT_REL = "../../../live/assets/fonts/undersong-neume.ttf"

BRONZE = srgb("#c89a4a")
PLUM = srgb("#3a0d22")
ECHO_LAV = srgb("#c8c0e8")
WELL_STONE = srgb("#8a7a66")
WARM_LAMP = srgb("#ffc87a")


# ---------------------------------------------------------------------------
# 1. Slice exact in-game texture strips into tools/vork/out/tiles/*.png
# ---------------------------------------------------------------------------

def ensure_tiles() -> None:
    TILES.mkdir(parents=True, exist_ok=True)
    for m in ("hearth", "verdigris", "signal"):
        for s in ("wall", "floor", "ceil"):
            src = ART / f"tex_{m}_{s}.webp"
            im = Image.open(src).convert("RGB")
            cw = im.width // 4
            for i in range(4):
                cell = im.crop((i * cw, 0, (i + 1) * cw, im.height))
                cell.save(TILES / f"{m}_{s}_{i}.png")


def images_table(*names: str) -> dict:
    return {nm: {"file": f"../out/tiles/{nm}.png"} for nm in names}


# ---------------------------------------------------------------------------
# 2. Custom Slang Surface Programs (UV tiling + procedural harmonic waves/seams)
# ---------------------------------------------------------------------------

SLANG_TILED_STONE = """
import vork;
import std.procedurals;

struct Inputs {
  Image tex;
  float uv_u = 4.0;
  float uv_v = 2.0;
  float3 tint = float3(1.0, 1.0, 1.0);
  float rough = 0.76;
  float metal = 0.0;
  float coat = 0.0;
  float vein_w = 0.0;
  float3 vein_col = float3(0.85, 0.45, 0.12);
  float vein_lum = 2.4;
  float phase = 0.0;
};

Closure surface(ShadingContext ctx, Inputs inputs) {
  Closure c = {};
  float2 uv = frac(ctx.TEXCOORD_0 * float2(inputs.uv_u, inputs.uv_v));
  float4 texel = sample(inputs.tex, uv, ctx);
  c.base_color = texel.rgb * inputs.tint;
  c.specular_roughness = inputs.rough;
  c.base_metalness = inputs.metal;
  c.specular_weight = 0.42;
  c.coat_weight = inputs.coat;
  c.coat_roughness = 0.14;
  if (inputs.vein_w > 0.001) {
    float3 p = ctx.POSITION * 0.75;
    float n = noise(p, 2.2, 3, 0.55);
    float wv = 0.5 + 0.5 * sin(ctx.POSITION.y * 3.2 - ctx.POSITION.z * 1.1 - inputs.phase * 6.28318 + n * 5.2);
    float mask = smoothstep(0.76, 0.95, wv);
    c.emission_color = inputs.vein_col;
    c.emission_luminance = inputs.vein_lum * inputs.vein_w * mask;
  }
  return c;
}
"""

SLANG_CADENCE_FRACTURE = """
import vork;
import std.procedurals;

struct Inputs {
  float3 base_col = float3(0.042, 0.006, 0.020);
  float3 seam_col = float3(0.75, 0.05, 0.28);
  float crack = 0.35;
  float lum = 4.2;
  float scale = 2.2;
};

Closure surface(ShadingContext ctx, Inputs inputs) {
  Closure c = {};
  float3 p = ctx.rest_position * inputs.scale;
  float dist = voronoi(p, 1.9, 0.88, VoronoiFeature.Distance_To_Edge).distance;
  float edge = 1.0 - smoothstep(0.0, 0.048 + inputs.crack * 0.075, dist);
  float pulse = 0.72 + 0.28 * sin(ctx.POSITION.y * 3.8 - inputs.crack * 5.0);
  c.base_color = inputs.base_col;
  c.specular_roughness = 0.26;
  c.coat_weight = 0.7;
  c.coat_roughness = 0.1;
  c.thin_film_weight = 0.45;
  c.thin_film_thickness = 0.44 + 0.14 * dist;
  c.emission_color = inputs.seam_col;
  c.emission_luminance = inputs.lum * edge * pulse;
  return c;
}
"""

SLANG_RIPPLE_WATER = """
import vork;
import std.procedurals;

struct Inputs {
  Image tex;
  float uv_s = 5.0;
  float3 tint = float3(0.18, 0.55, 0.48);
  float3 ring_col = float3(0.20, 0.68, 0.58);
  float phase = 0.0;
  float ring_lum = 1.8;
  float cx = 0.0;
  float cz = -1.5;
};

Closure surface(ShadingContext ctx, Inputs inputs) {
  Closure c = {};
  float r = length(ctx.POSITION.xz - float2(inputs.cx, inputs.cz));
  float rip = sin(r * 5.2 - inputs.phase * 6.28318) * exp(-r * 0.12);
  float2 uv = frac(ctx.TEXCOORD_0 * inputs.uv_s + float2(rip * 0.02, rip * 0.02));
  float4 texel = sample(inputs.tex, uv, ctx);
  c.base_color = texel.rgb * inputs.tint * 0.62;
  c.specular_roughness = 0.08 + 0.05 * abs(rip);
  c.coat_weight = 0.92;
  c.coat_roughness = 0.04;
  float crest = smoothstep(0.58, 0.94, rip);
  c.emission_color = inputs.ring_col;
  c.emission_luminance = inputs.ring_lum * crest;
  return c;
}
"""


# ---------------------------------------------------------------------------
# 3. OpenPBR Specialty Materials + Octahedron + 3D Font + Medieval Neume Frieze
# ---------------------------------------------------------------------------

def mat_bronze(emit=None, lum=0.0) -> dict:
    i = {
        "base_color": BRONZE,
        "base_metalness": 0.92,
        "specular_roughness": 0.24,
        "specular_roughness_anisotropy": 0.62,
        "coat_weight": 0.25,
        "coat_roughness": 0.12,
    }
    if emit is not None and lum > 0:
        i["emission_color"] = list(emit)
        i["emission_luminance"] = lum
    return {"inputs": i}


def mat_crystal(color, emit=None, lum=1.8, film_t=0.48) -> dict:
    i = {
        "base_color": list(color),
        "specular_roughness": 0.09,
        "specular_weight": 1.0,
        "coat_weight": 0.85,
        "coat_roughness": 0.05,
        "thin_film_weight": 0.88,
        "thin_film_thickness": film_t,
        "thin_film_ior": 1.44,
        "subsurface_weight": 0.35,
        "subsurface_color": list(color),
        "subsurface_radius": 0.35,
    }
    if emit is not None and lum > 0:
        i["emission_color"] = list(emit)
        i["emission_luminance"] = lum
    return {"inputs": i}


def mat_bone_carved(emit=None, lum=0.8) -> dict:
    i = {
        "base_color": BONE,
        "specular_roughness": 0.42,
        "subsurface_weight": 0.55,
        "subsurface_color": BONE,
        "subsurface_radius": 0.22,
    }
    if emit is not None and lum > 0:
        i["emission_color"] = list(emit)
        i["emission_luminance"] = lum
    return {"inputs": i}


def octahedron_geo(r: float = 0.5) -> tuple[dict, dict]:
    """Exact flat-faceted 8-face octahedron geometry + buffers (matches THREE.OctahedronGeometry)."""
    top = (0.0, r, 0.0)
    bot = (0.0, -r, 0.0)
    eq = [(r, 0.0, 0.0), (0.0, 0.0, -r), (-r, 0.0, 0.0), (0.0, 0.0, r)]
    pos, nrm, uvs, idx = [], [], [], []
    faces = []
    for i in range(4):
        a, b = eq[i], eq[(i + 1) % 4]
        faces.append((top, b, a))
        faces.append((bot, a, b))
    for fi, (p0, p1, p2) in enumerate(faces):
        ux, uy, uz = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        vx, vy, vz = p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]
        nx, ny, nz = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
        ln = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
        n = [round(nx / ln, 5), round(ny / ln, 5), round(nz / ln, 5)]
        base = len(pos)
        pos.extend([list(p0), list(p1), list(p2)])
        nrm.extend([n, n, n])
        uvs.extend([[0.5, 0.0], [0.0, 1.0], [1.0, 1.0]])
        idx.extend([base, base + 1, base + 2])
    return (
        {
            "oct_pos": {"type": "vec3", "data": pos},
            "oct_nrm": {"type": "vec3", "data": nrm},
            "oct_uv": {"type": "vec2", "data": uvs},
            "oct_idx": {"type": "u32", "data": idx},
        },
        {
            "octahedron": {
                "topology": "triangles",
                "attributes": {"POSITION": "oct_pos", "NORMAL": "oct_nrm", "TEXCOORD_0": "oct_uv"},
                "indices": "oct_idx",
            }
        },
    )


def neume_text(body: str, m, pos=(0, 0, 0), size=0.65, ext=0.045, bev=0.012, rot=None, name=None) -> dict:
    geo = {
        "std": "text",
        "body": body,
        "font": FONT_REL,
        "size": size,
        "extrude": ext,
        "bevel_depth": bev,
        "bevel_resolution": 3,
        "align_x": "center",
        "align_y": "center",
    }
    return mesh(geo, m, pos=pos, rot=rot, name=name)


def dim_nodes(nodes: list[dict], scale: float) -> list[dict]:
    for nd in nodes:
        for m in nd.get("materials", []):
            if isinstance(m, dict):
                i = m.get("inputs", {})
                if "emission_luminance" in i:
                    i["emission_luminance"] = round(i["emission_luminance"] * scale, 3)
        dim_nodes(nd.get("children", []), scale)
    return nodes


# ---------------------------------------------------------------------------
# 4. Medieval Square-Plus-Stem Wall-Notation Frieze Builder + Visual Jokes!
# ---------------------------------------------------------------------------

def staff_tablet(name: str, pos, rot, width=3.4, height=1.25, ls=0.17, slab_mat=None, line_mat=None) -> tuple[dict, float]:
    """Carved stone frieze tablet with 4 medieval chant staff lines + C-clef on the left.
    Local coordinates: tablet centred at (0,0,0), front face at z = +0.04, staff lines at z = +0.052.
    Staff line k in 0..3 (0 = bottom line, 3 = top line): y = (k - 1.5) * ls.
    """
    slab_mat = slab_mat or mat([0.032, 0.026, 0.044], rough=0.72, spec=0.35, coat=0.25)
    line_mat = line_mat or mat(BONE, rough=0.45, emit=AMBER, lum=1.4)
    kids = [
        mesh({"std": "rounded_box", "size": [width, height, 0.08], "radius": 0.02, "segments": 4}, slab_mat, (0, 0, 0)),
        # top & bottom carved cornice mouldings
        box([width + 0.08, 0.045, 0.11], line_mat, (0, height / 2 - 0.02, 0.01)),
        box([width + 0.08, 0.045, 0.11], line_mat, (0, -height / 2 + 0.02, 0.01)),
    ]
    sw = width - 0.28
    for k in range(4):
        yk = (k - 1.5) * ls
        kids.append(box([sw, 0.020, 0.026], line_mat, (0, yk, 0.048)))
    # Medieval C-clef at far left (line 2): vertical stem + two flanking puncta
    cx = -sw / 2 + 0.16
    cy = (2 - 1.5) * ls
    kids.append(box([0.028, ls * 1.9, 0.042], line_mat, (cx - 0.055, cy, 0.055)))
    kids.append(box([0.10, 0.075, 0.045], line_mat, (cx + 0.01, cy + 0.065, 0.058)))
    kids.append(box([0.10, 0.075, 0.045], line_mat, (cx + 0.01, cy - 0.065, 0.058)))
    node = {"type": "node", "name": name, "translation": list(pos), "rotation": rot, "children": kids}
    return node, ls


def add_punctum(tab: dict, x: float, step: float, ls: float, m, s: float = 0.115, diamond: bool = False):
    """Square medieval notehead (or 45-deg climacus rhombus if diamond=True). step=0 is bottom line, step=0.5 is first space."""
    y = (step * 0.5 - 1.5) * ls
    rot = euler(0, 0, math.pi / 4) if diamond else None
    sz = s * 0.82 if diamond else s
    tab["children"].append(box([sz, sz * 0.92, 0.048], m, (x, y, 0.062), rot))


def add_virga(tab: dict, x: float, step: float, ls: float, m, s: float = 0.115, stem_up: bool = False):
    """Square notehead + right-hand vertical virga stem."""
    add_punctum(tab, x, step, ls, m, s)
    y = (step * 0.5 - 1.5) * ls
    sh = ls * 1.65
    sy = y + sh * 0.45 if stem_up else y - sh * 0.45
    tab["children"].append(box([0.026, sh, 0.044], m, (x + s * 0.42, sy, 0.060)))


def add_podatus(tab: dict, x: float, step_lo: float, step_hi: float, ls: float, m, s: float = 0.112):
    """Two vertically stacked square notes joined by a right stem (ascending interval)."""
    add_punctum(tab, x, step_lo, ls, m, s)
    add_punctum(tab, x, step_hi, ls, m, s)
    y0 = (step_lo * 0.5 - 1.5) * ls
    y1 = (step_hi * 0.5 - 1.5) * ls
    tab["children"].append(box([0.026, abs(y1 - y0) + s * 0.8, 0.044], m, (x + s * 0.42, (y0 + y1) / 2, 0.060)))


def add_porrectus(tab: dict, x: float, step_a: float, step_b: float, step_c: float, ls: float, m, w: float = 0.34):
    """Sweeping medieval porrectus ligature: left stem + diagonal dipping band + terminal right square."""
    ya = (step_a * 0.5 - 1.5) * ls
    yb = (step_b * 0.5 - 1.5) * ls
    yc = (step_c * 0.5 - 1.5) * ls
    outline = [[-w / 2, ya + 0.045], [w * 0.18, yb + 0.045], [w * 0.18, yb - 0.045], [-w / 2, ya - 0.045]]
    tab["children"].append(extrude(outline, 0.046, m, (x, 0, 0.062)))
    tab["children"].append(box([0.026, ls * 1.5, 0.044], m, (x - w / 2 + 0.013, ya - ls * 0.65, 0.060)))
    tab["children"].append(box([0.026, abs(yc - yb) + 0.08, 0.044], m, (x + w * 0.18, (yb + yc) / 2, 0.060)))
    tab["children"].append(box([0.11, 0.10, 0.048], m, (x + w * 0.18, yc, 0.064)))


def add_climacus(tab: dict, x: float, top_step: float, count: int, ls: float, m):
    """Virga on the left followed by `count` tumbling diamond puncta stepping downward."""
    add_virga(tab, x, top_step, ls, m)
    for i in range(count):
        add_punctum(tab, x + 0.15 + i * 0.125, top_step - 1 - i, ls, m, s=0.105, diamond=True)


def add_ledger(tab: dict, x: float, step: float, ls: float, m, w: float = 0.28):
    y = (step * 0.5 - 1.5) * ls
    tab["children"].append(box([w, 0.018, 0.028], m, (x, y, 0.050)))


def add_fermata(tab: dict, x: float, step: float, ls: float, m, scale: float = 1.0):
    """Curved medieval fermata arch + square punctum eye underneath."""
    y = (step * 0.5 - 1.5) * ls
    # half-torus arch built from 7 small angled blocks + central square dot
    r = 0.18 * scale
    for k in range(7):
        a = math.pi * (0.12 + 0.76 * k / 6)
        px = x + r * math.cos(a)
        py = y + r * 0.75 * math.sin(a)
        tab["children"].append(box([0.065 * scale, 0.032 * scale, 0.046], m, (px, py, 0.064), euler(0, 0, a - math.pi / 2)))
    tab["children"].append(box([0.075 * scale, 0.075 * scale, 0.050], m, (x, y + 0.02 * scale, 0.066)))


# ---------------------------------------------------------------------------
# 5. Scene Composition Helpers (AgX + gentle Bloom + DoF camera)
# ---------------------------------------------------------------------------

def cs_bloom(threshold=1.15, strength=0.28):
    return [
        {
            "name": "highlights",
            "material": {
                "program": "std/bloom",
                "inputs": {"stage": "prepare", "threshold": threshold, "original": {"channel": "color"}},
            },
        },
        {
            "material": {
                "program": "std/bloom",
                "inputs": {
                    "stage": "combine",
                    "strength": strength,
                    "original": {"channel": "color"},
                    "source": {"node": "highlights"},
                },
            },
        },
    ]


def dof_cam(pos, target_node: str, lens=34.0, focus_dist=7.5, fstop=3.2) -> dict:
    return {
        "type": "camera",
        "name": "cam",
        "translation": list(pos),
        "target": target_node,
        "material": {
            "program": "std/camera",
            "inputs": {
                "lens": lens,
                "use_dof": True,
                "focus_distance": focus_dist,
                "aperture_fstop": fstop,
                "aperture_blades": 6,
            },
        },
    }


def make_scene(nodes, images, programs, tracks, res=(960, 540), exposure=0.1, bg=None, bloom_s=0.26) -> dict:
    return {
        "version": 2,
        "images": images,
        "programs": programs,
        "nodes": nodes,
        "animation": [{"tracks": tracks}] if tracks else [],
        "render": {
            "resolution": list(res),
            "fps": 1,
            "duration": 3.0,
            "background": list(bg or [0.008, 0.007, 0.018]),
            "display": {"program": "std/agx", "inputs": {"exposure": exposure}},
            "compositor": cs_bloom(threshold=1.2, strength=bloom_s),
        },
    }


# ===========================================================================
# CUTSCENE I (cs1_stair) — The First Step Below (Town Stair-Down -> Stratum 1)
# ===========================================================================

def build_cs1() -> dict:
    imgs = images_table("hearth_wall_0", "hearth_wall_1", "hearth_floor_0", "hearth_ceil_0")
    progs = {"tiled_stone": {"source": SLANG_TILED_STONE}}

    materials = {
        "wall_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "hearth_wall_1"},
                "uv_u": 4.0,
                "uv_v": 2.0,
                "tint": [0.85, 0.62, 0.36],
                "rough": 0.78,
                "vein_w": 0.20,
                "vein_col": AMBER,
                "vein_lum": 2.4,
                "phase": 0.0,
            },
        },
        "floor_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "hearth_floor_0"},
                "uv_u": 5.0,
                "uv_v": 5.0,
                "tint": [0.72, 0.52, 0.32],
                "rough": 0.68,
                "coat": 0.25,
                "vein_w": 0.15,
                "vein_col": AMBER,
                "vein_lum": 1.8,
                "phase": 0.0,
            },
        },
        "stair_ring_m": glow(AMBER, 4.8),
        "glyph_m": mat_bone_carved(emit=AMBER, lum=1.6),
        "arrow_gag_m": mat(AMBER, rough=0.35, metal=0.6, emit=AMBER, lum=2.2),
    }

    n_amber = mat(AMBER, rough=0.38, metal=0.5, emit=AMBER, lum=2.2)
    n_verd = mat(VERD, rough=0.38, metal=0.4, emit=VERD, lum=2.0)
    n_bone = mat_bone_carved(emit=AMBER, lum=1.1)
    dark_arch = mat([0.016, 0.013, 0.026], rough=0.88, spec=0.2)

    nodes = [
        env([0.014, 0.011, 0.026], 1.0),
        {"type": "node", "name": "aim", "translation": [0.0, 1.35, -2.6]},
        # Back & side Hearthstone stairwell walls (mapped with actual in-game tex_hearth_wall_1!)
        box([14.0, 9.5, 0.6], "wall_m", (0, 3.8, -7.8)),
        box([0.6, 9.5, 14.0], "wall_m", (-5.6, 3.8, -2.0)),
        box([0.6, 9.5, 14.0], "wall_m", (5.6, 3.8, -2.0)),
        # Foreground framing arch columns (gives crisp ink frame borders)
        cyl(0.65, 9.0, dark_arch, (-4.3, 3.5, 2.6), seg=18),
        cyl(0.65, 9.0, dark_arch, (4.3, 3.5, 2.6), seg=18),
        box([11.0, 1.1, 0.9], dark_arch, (0, 7.6, 2.6)),
        # Descending stone steps leading down to the sunken Stair-Down platform
        box([12.0, 0.5, 12.0], "floor_m", (0, -0.85, -2.5)),
    ]
    for k in range(5):
        sy = 0.55 - k * 0.28
        sz = 2.6 - k * 0.85
        nodes.append(box([5.2 - k * 0.25, 0.28, 0.92], "floor_m", (0, sy, sz)))

    # Sunken well rim + the exact render3d.js #e8b45a Torus Stair-Down ring!
    nodes.append(torus(1.85, 0.16, mat_bronze(), (0, -0.52, -2.8), seg=56, rings=12))
    nodes.append(torus(1.32, 0.15, "stair_ring_m", (0, -0.35, -2.8), seg=64, rings=14, name="stair_ring"))
    nodes.append(torus(0.76, 0.08, glow(VERD, 2.6), (0, -0.44, -2.8), seg=48, rings=10, name="inner_ring"))

    # Flanking F.LAMP lantern posts from render3d.js
    for sx in (-2.45, 2.45):
        nodes.append(cyl(0.07, 2.4, mat_bronze(), (sx, 0.6, -2.5), seg=10))
        nodes.append(sphere(0.20, glow(AMBER, 4.2), (sx, 1.88, -2.5), seg=14, rings=8))
        nodes.append(light("point", [sx, 2.05, -2.2], energy=160, color=[1.0, 0.74, 0.38], radius=0.4))

    # 5-line glowing cantillation staff curving across the stairwell + 3D undersong-neume.ttf "Pakai"
    staff_kids = []
    for li in range(5):
        ly = 1.65 + (li - 2) * 0.16
        col = AMBER if li in (0, 4) else (VERD if li == 2 else BONE)
        staff_kids.append(box([4.8, 0.018, 0.018], glow(col, 2.6), (0, ly, -2.8)))
    staff_kids.append(neume_text("Pakai", "glyph_m", (0, 2.48, -2.75), size=0.72, ext=0.045, bev=0.012, name="pakai_word"))
    staff_kids.append(neume_text("α", mat_bronze(emit=AMBER, lum=2.2), (-1.95, 1.68, -2.72), size=0.68, ext=0.04, bev=0.01))
    nodes.append({"type": "node", "name": "chant_staff", "translation": [0, 0, 0], "children": staff_kids})

    # Rising sung motes spiralling up out of the Torus Stair-Down
    mote_pts = []
    for i in range(18):
        a = i * 0.72
        r = 0.45 + (i % 4) * 0.22
        mote_pts.append([r * math.cos(a), -0.2 + i * 0.19, -2.8 + r * math.sin(a)])
    nodes.append({
        "type": "node",
        "name": "motes_spiral",
        "translation": [0, 0, 0],
        "children": [
            instanced({"std": "sphere", "radius": 0.065, "segments": 10, "rings": 6}, glow(AMBER, 3.8), mote_pts[::2], name="motes_a"),
            instanced({"std": "sphere", "radius": 0.055, "segments": 10, "rings": 6}, glow(VERD, 3.0), mote_pts[1::2], name="motes_v"),
        ],
    })

    # Robed Lantern-Cantor (from figures.py) on the left step holding out a warm lantern!
    robe = mat([0.16, 0.11, 0.18], rough=0.82, spec=0.25)
    robe2 = mat([0.32, 0.21, 0.12], rough=0.78, spec=0.3)
    dark_face = mat([0.02, 0.018, 0.03], rough=0.92, spec=0.1)
    cantor_kids = robed(robe, robe2, dark_face)
    cantor_kids.append(sphere(0.14, glow(AMBER, 4.8), (0.34, 1.18, 0.36), seg=12, rings=8))
    nodes.append({
        "type": "node",
        "name": "cantor",
        "translation": [-1.85, 0.22, 0.85],
        "rotation": euler(0, 2.55, 0),
        "scale": [1.12, 1.12, 1.12],
        "children": cantor_kids,
    })

    # --- MEDIEVAL WALL-NOTATION VISUAL JOKES (angled toward camera so every square note reads!) ---
    # Left wall frieze: podatus -> virga -> 5-diamond climacus tumbling right off the bottom of the staff,
    # crashing through an emergency ledger line into a giant CUSTOS arrow pointing DOWN at the stair!
    tab_l, ls = staff_tablet("frieze_left", (-3.55, 2.35, -3.6), euler(0, 0.46, 0), width=3.1, height=1.25)
    add_podatus(tab_l, -0.88, 2, 5, ls, n_bone)
    add_virga(tab_l, -0.52, 6, ls, n_amber)
    add_climacus(tab_l, -0.18, 5, 5, ls, n_bone)  # tumbles down to step -1!
    add_ledger(tab_l, 0.56, -2, ls, n_verd, w=0.36)
    add_punctum(tab_l, 0.56, -2, ls, n_verd)
    # Oversized comical Custos check-mark turning 90 degrees straight DOWN into a stair arrow!
    add_punctum(tab_l, 0.98, 0, ls, "arrow_gag_m", s=0.14)
    tab_l["children"].append(box([0.042, 0.52, 0.052], "arrow_gag_m", (1.08, -0.44, 0.066)))
    tab_l["children"].append(cone(0.11, 0.20, "arrow_gag_m", (1.08, -0.74, 0.066), euler(0, 0, math.pi), seg=4))
    nodes.append(tab_l)

    # Right wall frieze: porrectus wave + descending step-notes + startled "!" virga ("mind the step!")
    tab_r, ls_r = staff_tablet("frieze_right", (3.55, 2.35, -3.6), euler(0, -0.46, 0), width=3.1, height=1.25)
    add_porrectus(tab_r, -0.72, 5, 2, 4, ls_r, n_verd, w=0.38)
    for st_i, st_p in enumerate((4, 2, 0)):
        add_virga(tab_r, -0.05 + st_i * 0.28, st_p, ls_r, n_bone)
    tab_r["children"].append(neume_text("!", "arrow_gag_m", (0.98, -0.02, 0.068), size=0.56, ext=0.032, bev=0.008))
    nodes.append(tab_r)

    # Focused warm lighting keeping centre disc well-illuminated and zero blown white
    nodes += [
        light("point", [0.0, 2.1, -1.8], energy=420, color=[1.0, 0.74, 0.38], radius=0.9, name="hero_key"),
        light("point", [0.0, 4.6, 1.8], energy=340, color=[0.95, 0.78, 0.55], radius=1.5),
        light("point", [-3.0, 2.8, -2.0], energy=180, color=[1.0, 0.68, 0.32], radius=0.8),
        light("point", [3.0, 2.8, -2.0], energy=180, color=[0.42, 0.85, 0.75], radius=0.8),
        dof_cam([0.0, 2.75, 5.1], "aim", lens=34.0, focus_dist=7.6, fstop=3.2),
    ]

    tracks = [
        {"path": ["nodes", "cam", "translation"], "keys": [[0, [0.0, 2.85, 5.3]], [1, [0.0, 2.55, 4.5]], [2, [0.0, 2.25, 3.85]]]},
        {"path": ["nodes", "aim", "translation"], "keys": [[0, [0.0, 1.55, -2.7]], [1, [0.0, 1.20, -2.8]], [2, [0.0, 0.95, -2.8]]]},
        {"path": ["nodes", "cantor", "translation"], "keys": [[0, [-1.95, 0.38, 1.15]], [1, [-1.72, 0.12, 0.55]], [2, [-1.52, -0.12, 0.05]]]},
        {"path": ["nodes", "motes_spiral", "translation"], "keys": [[0, [0, -0.35, 0]], [1, [0, 0.15, 0]], [2, [0, 0.65, 0]]]},
        {"path": ["nodes", "motes_spiral", "rotation"], "keys": [[0, euler(0, 0.0, 0)], [1, euler(0, 1.1, 0)], [2, euler(0, 2.2, 0)]]},
        {"path": ["materials", "wall_m", "inputs", "vein_w"], "keys": [[0, 0.18], [1, 0.45], [2, 0.72]]},
        {"path": ["materials", "wall_m", "inputs", "phase"], "keys": [[0, 0.0], [1, 0.45], [2, 0.9]]},
        {"path": ["materials", "stair_ring_m", "inputs", "emission_luminance"], "keys": [[0, 3.4], [1, 5.0], [2, 6.4]]},
        {"path": ["materials", "glyph_m", "inputs", "emission_luminance"], "keys": [[0, 0.6], [1, 1.8], [2, 2.8]]},
        {"path": ["materials", "arrow_gag_m", "inputs", "emission_luminance"], "keys": [[0, 1.2], [1, 2.6], [2, 3.6]]},
    ]

    sc = make_scene(nodes, imgs, progs, tracks, exposure=0.15, bloom_s=0.25)
    sc["materials"] = materials
    return sc


# ===========================================================================
# CUTSCENE II (cs2_cadence1) — The Hearth Unsealed (Stratum 9 Cadence Door -> Verdigris)
# ===========================================================================

def build_cs2() -> dict:
    imgs = images_table("hearth_wall_1", "hearth_floor_0", "verdigris_wall_2", "verdigris_floor_0")
    progs = {
        "tiled_stone": {"source": SLANG_TILED_STONE},
        "cadence_fracture": {"source": SLANG_CADENCE_FRACTURE},
        "ripple_water": {"source": SLANG_RIPPLE_WATER},
    }
    oct_buf, oct_geo = octahedron_geo(0.62)

    materials = {
        "hearth_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "hearth_wall_1"},
                "uv_u": 3.0,
                "uv_v": 2.0,
                "tint": [0.78, 0.56, 0.34],
                "rough": 0.78,
                "vein_w": 0.25,
                "vein_col": AMBER,
                "vein_lum": 2.0,
                "phase": 0.0,
            },
        },
        "verd_wall_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "verdigris_wall_2"},
                "uv_u": 4.0,
                "uv_v": 2.0,
                "tint": [0.42, 0.85, 0.76],
                "rough": 0.46,
                "metal": 0.45,
                "vein_w": 0.35,
                "vein_col": VERD,
                "vein_lum": 2.4,
                "phase": 0.0,
            },
        },
        "pool_m": {
            "program": "ripple_water",
            "inputs": {
                "tex": {"image": "verdigris_floor_0"},
                "uv_s": 5.0,
                "tint": [0.22, 0.68, 0.58],
                "ring_col": VERD,
                "phase": 0.0,
                "ring_lum": 2.2,
                "cx": 0.0,
                "cz": -3.2,
            },
        },
        "door_m": {
            "program": "cadence_fracture",
            "inputs": {
                "base_col": PLUM,
                "seam_col": MAG,
                "crack": 0.30,
                "lum": 4.6,
                "scale": 2.1,
            },
        },
        "echo_m": mat_crystal(ECHO_LAV, emit=VERD, lum=2.6, film_t=0.50),
        "sprout_m": mat(VERD, rough=0.35, emit=VERD, lum=0.4),
    }

    n_amber = mat(AMBER, rough=0.38, metal=0.5, emit=AMBER, lum=2.0)
    n_mag = mat(MAG, rough=0.35, emit=MAG, lum=2.6)
    n_bone = mat_bone_carved(emit=BONE, lum=1.0)
    well_rim = mat(WELL_STONE, rough=0.72, spec=0.3)

    nodes = [
        env([0.012, 0.012, 0.026], 1.0),
        {"type": "node", "name": "aim", "translation": [0.0, 1.85, -2.5]},
        # Flooded Hearth-to-Verdigris floor + distant Verdigris organ-pipe back wall
        box([16.0, 0.4, 16.0], "pool_m", (0, -0.2, -2.5)),
        box([16.0, 10.0, 0.6], "verd_wall_m", (0, 4.5, -8.2)),
        # Verdigris columns & Mending Well + spinning Echo-Stone octahedron beyond the Cadence Door!
        cyl(0.55, 8.5, "verd_wall_m", (-2.6, 4.0, -6.2), seg=20),
        cyl(0.55, 8.5, "verd_wall_m", (2.6, 4.0, -6.2), seg=20),
        revolve([[0.95, 0.0], [1.05, 0.0], [1.02, 0.55], [0.88, 0.55], [0.88, 0.05]], well_rim, (0, 0.0, -3.4), seg=28),
        cyl(0.86, 0.14, glow(VERD, 3.2), (0, 0.36, -3.4), seg=24),
        mesh("octahedron", "echo_m", (0, 1.95, -3.4), rot=euler(0.2, 0.4, 0.1), name="echo_stone"),
        neume_text("Voltīn", mat_bone_carved(emit=VERD, lum=2.0), (0, 3.15, -3.35), size=0.68, ext=0.04, bev=0.01, name="voltin_word"),

        # Foreground Hearthstone threshold piers framing the Cadence Door
        box([4.2, 8.5, 0.85], "hearth_m", (-4.3, 4.0, -0.8)),
        box([4.2, 8.5, 0.85], "hearth_m", (4.3, 4.0, -0.8)),
        box([13.0, 1.5, 1.0], "hearth_m", (0.0, 7.6, -0.8)),

        # The two fracturing halves of the #3a0d22/#e0408a Cadence Door monolith!
        box([1.85, 5.8, 0.42], "door_m", (-1.12, 2.9, -1.1), name="door_left"),
        box([1.85, 5.8, 0.42], "door_m", (1.12, 2.9, -1.1), name="door_right"),
        # Glowing central harmonic unsealing seam pillar (ensures centre is never dark even at frame 0!)
        box([0.16, 5.6, 0.16], glow(AMBER, 4.2), (0.0, 2.8, -1.15), name="seam_beam"),

        # Calmed Lieutenant ("the Clerk of Unsaid Things" construct) rising in golden light on the right!
        {
            "type": "node",
            "name": "clerk_lt",
            "translation": [2.25, 0.15, 0.55],
            "rotation": euler(0, -0.55, 0),
            "scale": [0.92, 0.92, 0.92],
            "children": dim_nodes(construct(), 0.16) + [sphere(0.18, glow(AMBER, 3.8), (0, 1.6, 0.25), seg=12, rings=8)],
        },
    ]

    # --- MEDIEVAL WALL-NOTATION VISUAL JOKES ---
    # Left Hearth pier frieze: "The Forbidden Tone-Cluster" — an absurd 8-square stacked chord skyscraper
    # bursting 3 ledger lines above the staff, stamped with a glowing magenta cancel slash + tiny '?' neume!
    tab_l, ls = staff_tablet("frieze_cluster", (-3.45, 2.55, -0.25), euler(0, 0.28, 0), width=2.85, height=1.45)
    for st_k in range(0, 11, 2):  # 6 stacked squares up to step 10!
        if st_k >= 8:
            add_ledger(tab_l, -0.28, st_k, ls, n_amber, w=0.34)
        add_punctum(tab_l, -0.28, st_k, ls, n_bone if st_k < 6 else n_amber, s=0.115)
    # Clerk's bureaucratic magenta cancel slash across the chord + bewildered '?' neume beside it!
    tab_l["children"].append(box([0.82, 0.036, 0.056], n_mag, (-0.28, 0.12, 0.070), euler(0, 0, 0.68)))
    tab_l["children"].append(neume_text("?", n_amber, (0.48, 0.22, 0.068), size=0.62, ext=0.035, bev=0.01))
    nodes.append(tab_l)

    # Right Hearth pier frieze: "Approved Silence" — four strict vertical longa rest bars in a row,
    # from which a rebellious verdigris podatus + virga melody sprouts in keyframes 1 -> 2!
    tab_r, ls_r = staff_tablet("frieze_rests", (3.45, 2.55, -0.25), euler(0, -0.28, 0), width=2.85, height=1.45)
    for ri in range(4):
        rx = -0.68 + ri * 0.38
        tab_r["children"].append(box([0.045, ls_r * 1.9, 0.048], n_bone, (rx, 0.0, 0.060)))
    add_podatus(tab_r, 0.68, 3, 7, ls_r, "sprout_m")
    add_virga(tab_r, 0.96, 8, ls_r, "sprout_m")
    nodes.append(tab_r)

    nodes += [
        light("point", [0.0, 2.4, -2.6], energy=520, color=[0.42, 0.92, 0.80], radius=1.1),
        light("point", [0.0, 2.8, 1.6], energy=420, color=[1.0, 0.74, 0.40], radius=1.4),
        light("point", [-3.2, 2.6, 1.4], energy=190, color=[1.0, 0.68, 0.35], radius=0.9),
        light("point", [3.2, 2.6, 1.4], energy=190, color=[0.92, 0.35, 0.62], radius=0.9),
        dof_cam([0.0, 2.25, 5.6], "aim", lens=36.0, focus_dist=7.8, fstop=3.2),
    ]

    tracks = [
        {"path": ["nodes", "cam", "translation"], "keys": [[0, [0.0, 2.25, 5.8]], [1, [0.0, 2.15, 5.0]], [2, [0.0, 2.05, 4.2]]]},
        {"path": ["nodes", "door_left", "translation"], "keys": [[0, [-1.08, 2.9, -1.1]], [1, [-1.72, 2.9, -1.1]], [2, [-2.42, 2.9, -1.1]]]},
        {"path": ["nodes", "door_right", "translation"], "keys": [[0, [1.08, 2.9, -1.1]], [1, [1.72, 2.9, -1.1]], [2, [2.42, 2.9, -1.1]]]},
        {"path": ["nodes", "seam_beam", "scale"], "keys": [[0, [1.0, 1.0, 1.0]], [1, [0.45, 1.0, 0.45]], [2, [0.01, 0.01, 0.01]]]},
        {"path": ["materials", "door_m", "inputs", "crack"], "keys": [[0, 0.25], [1, 0.65], [2, 0.95]]},
        {"path": ["materials", "door_m", "inputs", "seam_col"], "keys": [[0, MAG], [1, AMBER], [2, VERD]]},
        {"path": ["nodes", "echo_stone", "rotation"], "keys": [[0, euler(0.15, 0.2, 0.0)], [1, euler(0.25, 1.05, 0.1)], [2, euler(0.15, 1.95, -0.1)]]},
        {"path": ["nodes", "clerk_lt", "translation"], "keys": [[0, [2.25, 0.10, 0.55]], [1, [2.25, 0.65, 0.55]], [2, [2.25, 1.30, 0.55]]]},
        {"path": ["materials", "pool_m", "inputs", "phase"], "keys": [[0, 0.0], [1, 0.5], [2, 1.0]]},
        {"path": ["materials", "verd_wall_m", "inputs", "phase"], "keys": [[0, 0.0], [1, 0.4], [2, 0.8]]},
        {"path": ["materials", "sprout_m", "inputs", "emission_luminance"], "keys": [[0, 0.2], [1, 2.2], [2, 3.6]]},
    ]

    sc = make_scene(nodes, imgs, progs, tracks, exposure=0.12, bloom_s=0.25)
    sc["buffers"] = oct_buf
    sc["geometry"] = oct_geo
    sc["materials"] = materials
    return sc


# ===========================================================================
# CUTSCENE III (cs3_cadence2) — The Bell and the Signal (Stratum 18 -> Signal)
# ===========================================================================

def build_cs3() -> dict:
    imgs = images_table("verdigris_wall_1", "verdigris_wall_2", "verdigris_floor_0", "signal_wall_0", "signal_wall_3")
    progs = {
        "tiled_stone": {"source": SLANG_TILED_STONE},
        "ripple_water": {"source": SLANG_RIPPLE_WATER},
    }
    oct_buf, oct_geo = octahedron_geo(0.45)

    materials = {
        "verd_panel_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "verdigris_wall_1"},
                "uv_u": 3.0,
                "uv_v": 2.0,
                "tint": [0.48, 0.85, 0.76],
                "rough": 0.44,
                "metal": 0.55,
                "vein_w": 0.22,
                "vein_col": VERD,
                "vein_lum": 2.0,
                "phase": 0.0,
            },
        },
        "sig_wall_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "signal_wall_0"},
                "uv_u": 4.0,
                "uv_v": 2.0,
                "tint": [0.95, 0.78, 0.95],
                "rough": 0.52,
                "vein_w": 0.40,
                "vein_col": MAG,
                "vein_lum": 2.8,
                "phase": 0.0,
            },
        },
        "water_m": {
            "program": "ripple_water",
            "inputs": {
                "tex": {"image": "verdigris_floor_0"},
                "uv_s": 5.0,
                "tint": [0.20, 0.62, 0.56],
                "ring_col": AMBER,
                "phase": 0.0,
                "ring_lum": 2.4,
                "cx": 0.0,
                "cz": -1.8,
            },
        },
        "bell_m": mat_bronze(emit=AMBER, lum=0.6),
        "clapper_m": glow(AMBER, 4.2),
        "crystal_m": mat_crystal(MAG, emit=MAG, lum=3.0, film_t=0.42),
        "wheel_ring_m": mat_bronze(emit=AMBER, lum=1.6),
    }

    n_amber = mat(AMBER, rough=0.35, metal=0.5, emit=AMBER, lum=2.2)
    n_verd = mat(VERD, rough=0.35, metal=0.4, emit=VERD, lum=2.2)
    n_bone = mat_bone_carved(emit=BONE, lum=1.0)
    n_mag = mat(MAG, rough=0.35, emit=MAG, lum=2.4)

    nodes = [
        env([0.012, 0.012, 0.026], 1.0),
        {"type": "node", "name": "aim", "translation": [0.0, 2.05, -2.4]},
        # Flooded Verdigris gallery floor + deep Signal basalt chamber beyond
        box([16.0, 0.4, 16.0], "water_m", (0, -0.2, -2.5)),
        box([16.0, 10.0, 0.6], "sig_wall_m", (0, 4.5, -8.5)),
        # Flanking Verdigris copper gallery piers & top beam supporting the Calming Bell
        box([3.8, 8.2, 0.9], "verd_panel_m", (-4.4, 3.9, -1.4)),
        box([3.8, 8.2, 0.9], "verd_panel_m", (4.4, 3.9, -1.4)),
        box([12.0, 0.9, 1.0], "verd_panel_m", (0, 6.8, -1.6)),
    ]

    # Signal Crystals (#e0408a octahedra scaled [0.7, 1.8, 0.7] just like render3d.js!) in the deep vault
    for cx, cz, sy in ((-1.85, -5.6, 1.85), (-0.85, -6.2, 1.45), (0.85, -6.2, 1.45), (1.85, -5.6, 1.85)):
        nodes.append(mesh("octahedron", "crystal_m", (cx, 0.85, cz), rot=euler(0, cx * 0.4, 0), scale=[0.75, sy, 0.75]))

    # Sliding copper gate bars that part as the 12-note wheel aligns!
    nodes.append(cyl(0.12, 5.2, "verd_panel_m", (-0.95, 2.5, -3.5), seg=14, name="gate_l"))
    nodes.append(cyl(0.12, 5.2, "verd_panel_m", (0.95, 2.5, -3.5), seg=14, name="gate_r"))

    # The 12-note Attunement Wheel from ui.js rendered in 3D behind/around the Bell!
    SCALE_MAJOR = {0, 2, 4, 5, 7, 9, 11}
    wheel_kids = [
        torus(1.62, 0.045, "wheel_ring_m", (0, 0, 0), euler(math.pi / 2, 0, 0), seg=64, rings=10),
        neume_text("Cwyll", mat_bone_carved(emit=VERD, lum=1.9), (0, -1.15, 0.05), size=0.52, ext=0.035, bev=0.01),
    ]
    for i in range(12):
        ang = math.pi / 2 - (i / 12.0) * 2 * math.pi
        wx, wy = 1.62 * math.cos(ang), 1.62 * math.sin(ang)
        if i == 0:
            wheel_kids.append(sphere(0.16, glow(AMBER, 5.0), (wx, wy, 0.04), seg=14, rings=8))
        elif i in SCALE_MAJOR:
            wheel_kids.append(sphere(0.105, glow(VERD, 3.6), (wx, wy, 0.04), seg=12, rings=6))
        else:
            wheel_kids.append(sphere(0.075, n_bone, (wx, wy, 0.04), seg=10, rings=6))
    nodes.append({"type": "node", "name": "attune_wheel", "translation": [0.0, 2.25, -2.45], "rotation": euler(0, 0, -0.52), "children": wheel_kids})

    # The #c89a4a Calming Bell (OpenPBR brushed bronze revolved bell profile + glowing clapper), swinging from y=4.6!
    bell_prof = [[0.0, 0.92], [0.16, 0.90], [0.30, 0.72], [0.38, 0.36], [0.52, 0.08], [0.62, 0.0], [0.54, 0.0], [0.42, 0.10], [0.30, 0.40], [0.18, 0.76], [0.0, 0.80]]
    nodes.append({
        "type": "node",
        "name": "calming_bell",
        "translation": [0.0, 4.35, -1.65],
        "rotation": euler(0, 0, -0.24),
        "children": [
            cyl(0.035, 1.3, mat_bronze(), (0, -0.45, 0), seg=10),
            revolve(bell_prof, "bell_m", (0, -1.65, 0), seg=40),
            torus(0.58, 0.045, "bell_m", (0, -1.63, 0), seg=40, rings=10),
            sphere(0.15, "clapper_m", (0, -1.72, 0), seg=14, rings=8),
        ],
    })

    # --- MEDIEVAL WALL-NOTATION VISUAL JOKES ---
    # Left copper frieze: Giant "DO NOT WAKE" Fermata over a sleeping bell-note -> startled climacus + "!" jumping off!
    tab_l, ls = staff_tablet("frieze_fermata", (-3.55, 2.45, -0.85), euler(0, 0.34, 0), width=2.85, height=1.30)
    add_punctum(tab_l, -0.58, 2, ls, n_amber, s=0.14)
    add_fermata(tab_l, -0.58, 5.2, ls, n_amber, scale=1.25)
    add_climacus(tab_l, 0.05, 6, 3, ls, n_verd)
    tab_l["children"].append(neume_text("!", n_mag, (0.86, 0.08, 0.068), size=0.58, ext=0.035, bev=0.008))
    nodes.append(tab_l)

    # Right copper frieze: The Archivist's "Erased Staff" — two staff lines have a comedic gap bridged by a porrectus detour!
    tab_r, ls_r = staff_tablet("frieze_erased", (3.55, 2.45, -0.85), euler(0, -0.34, 0), width=2.85, height=1.30)
    add_podatus(tab_r, -0.72, 1, 4, ls_r, n_bone)
    # Dark "erasure patch" over the middle of the staff with a porrectus leaping clean over the hole!
    tab_r["children"].append(box([0.52, 0.38, 0.036], mat([0.02, 0.018, 0.032], rough=0.9), (-0.08, 0.0, 0.052)))
    add_ledger(tab_r, -0.08, 8, ls_r, n_amber, w=0.62)
    add_porrectus(tab_r, -0.08, 7, 9, 7, ls_r, n_amber, w=0.52)
    add_virga(tab_r, 0.66, 4, ls_r, n_verd)
    nodes.append(tab_r)

    nodes += [
        light("point", [0.0, 2.6, -0.4], energy=460, color=[1.0, 0.76, 0.42], radius=1.2),
        light("point", [0.0, 2.2, -4.8], energy=420, color=[0.92, 0.28, 0.58], radius=1.2),
        light("point", [-3.2, 2.8, 0.8], energy=210, color=[0.40, 0.88, 0.78], radius=0.9),
        light("point", [3.2, 2.8, 0.8], energy=210, color=[1.0, 0.72, 0.38], radius=0.9),
        dof_cam([0.0, 2.25, 5.4], "aim", lens=35.0, focus_dist=7.2, fstop=3.2),
    ]

    tracks = [
        {"path": ["nodes", "cam", "translation"], "keys": [[0, [0.0, 2.30, 5.5]], [1, [0.0, 2.20, 4.85]], [2, [0.0, 2.12, 4.15]]]},
        {"path": ["nodes", "calming_bell", "rotation"], "keys": [[0, euler(0, 0, -0.26)], [1, euler(0, 0, 0.28)], [2, euler(0, 0, -0.06)]]},
        {"path": ["nodes", "attune_wheel", "rotation"], "keys": [[0, euler(0, 0, -0.55)], [1, euler(0, 0, -0.18)], [2, euler(0, 0, 0.0)]]},
        {"path": ["nodes", "gate_l", "translation"], "keys": [[0, [-0.85, 2.5, -3.5]], [1, [-1.55, 2.5, -3.5]], [2, [-2.35, 2.5, -3.5]]]},
        {"path": ["nodes", "gate_r", "translation"], "keys": [[0, [0.85, 2.5, -3.5]], [1, [1.55, 2.5, -3.5]], [2, [2.35, 2.5, -3.5]]]},
        {"path": ["materials", "water_m", "inputs", "phase"], "keys": [[0, 0.0], [1, 0.55], [2, 1.1]]},
        {"path": ["materials", "clapper_m", "inputs", "emission_luminance"], "keys": [[0, 2.6], [1, 6.2], [2, 4.4]]},
        {"path": ["materials", "sig_wall_m", "inputs", "phase"], "keys": [[0, 0.0], [1, 0.45], [2, 0.9]]},
    ]

    sc = make_scene(nodes, imgs, progs, tracks, exposure=0.14, bloom_s=0.25)
    sc["buffers"] = oct_buf
    sc["geometry"] = oct_geo
    sc["materials"] = materials
    return sc


# ===========================================================================
# CUTSCENE IV (cs4_lastcadence) — The Chord Restored (Stratum 27 Hush Resolution)
# ===========================================================================

def build_cs4() -> dict:
    imgs = images_table("signal_wall_0", "signal_wall_3", "signal_floor_0")
    progs = {"tiled_stone": {"source": SLANG_TILED_STONE}}
    oct_buf, oct_geo = octahedron_geo(0.46)

    materials = {
        "basalt_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "signal_wall_3"},
                "uv_u": 4.0,
                "uv_v": 2.0,
                "tint": [0.85, 0.72, 0.92],
                "rough": 0.48,
                "vein_w": 0.45,
                "vein_col": MAG,
                "vein_lum": 2.4,
                "phase": 0.0,
            },
        },
        "sig_floor_m": {
            "program": "tiled_stone",
            "inputs": {
                "tex": {"image": "signal_floor_0"},
                "uv_u": 5.0,
                "uv_v": 5.0,
                "tint": [0.75, 0.65, 0.88],
                "rough": 0.36,
                "coat": 0.55,
                "vein_w": 0.30,
                "vein_col": AMBER,
                "vein_lum": 2.0,
                "phase": 0.0,
            },
        },
        "crystal_m": mat_crystal(MAG, emit=MAG, lum=2.6, film_t=0.46),
        "oculus_m": glow(AMBER, 3.2),
        "sava_m": mat_bone_carved(emit=AMBER, lum=2.4),
    }

    n_amber = mat(AMBER, rough=0.35, metal=0.5, emit=AMBER, lum=2.4)
    n_verd = mat(VERD, rough=0.35, metal=0.4, emit=VERD, lum=2.4)
    n_bone = mat_bone_carved(emit=BONE, lum=1.4)
    n_mag = mat(MAG, rough=0.35, emit=MAG, lum=2.4)

    nodes = [
        env([0.012, 0.011, 0.026], 1.0),
        {"type": "node", "name": "aim", "translation": [0.0, 2.35, -2.8]},
        # Signal basalt cathedral floor & walls
        box([16.0, 0.4, 16.0], "sig_floor_m", (0, -0.2, -2.5)),
        box([16.0, 11.0, 0.6], "basalt_m", (0, 5.0, -8.4)),
        box([0.6, 11.0, 16.0], "basalt_m", (-5.8, 5.0, -2.5)),
        box([0.6, 11.0, 16.0], "basalt_m", (5.8, 5.0, -2.5)),

        # Warm town-dusk oculus high above + ascending Torus Stair rings (#e8b45a & #4fb3a3)!
        torus(2.3, 0.16, mat_bronze(emit=AMBER, lum=1.8), (0, 5.35, -3.6), euler(0.18, 0, 0), seg=64, rings=12),
        cyl(2.15, 0.08, "oculus_m", (0, 5.42, -3.6), euler(0.18, 0, 0), seg=48),
        torus(1.65, 0.11, glow(VERD, 3.2), (0, 3.95, -3.2), euler(0.12, 0, 0), seg=56, rings=10, name="ring_mid"),
        torus(1.25, 0.10, glow(AMBER, 3.6), (0, 2.75, -2.8), euler(0.08, 0, 0), seg=56, rings=10, name="ring_low"),

        # The Hush Construct at the centre dais, letting go of the last cadence
        cyl(1.4, 0.32, mat([0.035, 0.028, 0.052], rough=0.55), (0, 0.16, -3.4), seg=32),
        {
            "type": "node",
            "name": "hush_boss",
            "translation": [0.0, 0.32, -3.4],
            "rotation": euler(0.0, 0.0, 0.0),
            "scale": [0.95, 0.95, 0.95],
            "children": dim_nodes(construct(), 0.18),
        },
    ]

    # Signal Crystals flanking the dais
    for cx, cz in ((-2.3, -3.2), (2.3, -3.2), (-3.1, -1.6), (3.1, -1.6)):
        nodes.append(mesh("octahedron", "crystal_m", (cx, 0.82, cz), rot=euler(0, cx, 0), scale=[0.7, 1.8, 0.7]))

    # The Hush's flat magenta line -> fanning open into the 5-line amber/verdigris/bone staff!
    line_cols = [AMBER, VERD, BONE, VERD, MAG]
    for li in range(5):
        nodes.append(box([5.4, 0.030, 0.030], glow(line_cols[li], 3.4), (0, 1.85, -2.2), name=f"staff_ln_{li}"))

    # Rising 3D bevelled undersong-neume.ttf glyphs ("Savā" = light, "©", "Ōm") + sung lantern orbs!
    nodes.append({
        "type": "node",
        "name": "rising_chord",
        "translation": [0.0, 1.85, -2.05],
        "children": [
            neume_text("Savā", "sava_m", (0.0, 0.0, 0.0), size=0.76, ext=0.048, bev=0.012),
            neume_text("©", mat_bronze(emit=AMBER, lum=2.6), (-1.45, 0.42, -0.25), size=0.58, ext=0.04, bev=0.01),
            neume_text("Ōm", mat_bone_carved(emit=VERD, lum=2.2), (1.45, 0.48, -0.25), size=0.58, ext=0.04, bev=0.01),
            sphere(0.14, glow(AMBER, 4.2), (-0.85, 0.75, -0.35), seg=12, rings=8),
            sphere(0.14, glow(VERD, 3.8), (0.85, 0.82, -0.35), seg=12, rings=8),
        ],
    })

    # --- MEDIEVAL WALL-NOTATION VISUAL JOKES ---
    # Left Basalt frieze: "The Hush's One-Note Law" — four stubborn flat magenta unison squares on line 1,
    # then at the barline a rebellious amber podatus + verdigris virga leaping clean off the top of the staff!
    tab_l, ls = staff_tablet("frieze_rebel", (-3.75, 2.35, -2.6), euler(0, 0.42, 0), width=2.95, height=1.35)
    for ui in range(4):
        add_punctum(tab_l, -0.82 + ui * 0.24, 2, ls, n_mag, s=0.11)
    tab_l["children"].append(box([0.026, ls * 3.2, 0.046], n_bone, (0.12, 0.0, 0.060)))  # barline
    add_podatus(tab_l, 0.44, 2, 6, ls, n_amber)
    add_ledger(tab_l, 0.84, 8, ls, n_verd, w=0.34)
    add_virga(tab_l, 0.84, 9, ls, n_verd, stem_up=True)
    nodes.append(tab_l)

    # Right Basalt frieze: "The Finalis Cadence" — porrectus -> rising podatus -> crowned finalis virga with peaceful fermata!
    tab_r, ls_r = staff_tablet("frieze_finalis", (3.75, 2.35, -2.6), euler(0, -0.42, 0), width=2.95, height=1.35)
    add_porrectus(tab_r, -0.68, 2, 0, 4, ls_r, n_verd, w=0.38)
    add_podatus(tab_r, -0.05, 3, 6, ls_r, n_bone)
    add_virga(tab_r, 0.48, 6, ls_r, n_amber)
    add_fermata(tab_r, 0.48, 8.5, ls_r, n_amber, scale=1.1)
    # Double finalis barline!
    tab_r["children"].append(box([0.024, ls_r * 3.1, 0.046], n_amber, (0.94, 0.0, 0.060)))
    tab_r["children"].append(box([0.052, ls_r * 3.1, 0.048], n_amber, (1.04, 0.0, 0.062)))
    nodes.append(tab_r)

    nodes += [
        light("point", [0.0, 2.3, -1.2], energy=480, color=[1.0, 0.76, 0.42], radius=1.2),
        light("point", [0.0, 4.8, -3.2], energy=520, color=[1.0, 0.78, 0.45], radius=1.5),
        light("point", [-3.2, 2.4, -1.2], energy=210, color=[0.42, 0.88, 0.78], radius=0.9),
        light("point", [3.2, 2.4, -1.2], energy=210, color=[0.92, 0.32, 0.62], radius=0.9),
        dof_cam([0.0, 2.05, 5.5], "aim", lens=34.0, focus_dist=7.6, fstop=3.2),
    ]

    tracks = [
        {"path": ["nodes", "cam", "translation"], "keys": [[0, [0.0, 1.95, 5.6]], [1, [0.0, 2.15, 4.9]], [2, [0.0, 2.35, 4.3]]]},
        {"path": ["nodes", "aim", "translation"], "keys": [[0, [0.0, 1.95, -2.6]], [1, [0.0, 2.55, -2.9]], [2, [0.0, 3.25, -3.2]]]},
        {"path": ["nodes", "rising_chord", "translation"], "keys": [[0, [0.0, 1.75, -2.05]], [1, [0.0, 2.55, -2.45]], [2, [0.0, 3.55, -2.95]]]},
        {"path": ["nodes", "hush_boss", "rotation"], "keys": [[0, euler(0.0, 0.0, 0.0)], [1, euler(0.18, 0.0, 0.0)], [2, euler(0.28, 0.0, 0.0)]]},
        {"path": ["materials", "basalt_m", "inputs", "vein_col"], "keys": [[0, MAG], [1, VERD], [2, AMBER]]},
        {"path": ["materials", "basalt_m", "inputs", "phase"], "keys": [[0, 0.0], [1, 0.5], [2, 1.0]]},
        {"path": ["materials", "crystal_m", "inputs", "emission_color"], "keys": [[0, MAG], [1, VERD], [2, AMBER]]},
        {"path": ["materials", "oculus_m", "inputs", "emission_luminance"], "keys": [[0, 1.6], [1, 3.4], [2, 5.2]]},
    ]
    # Fan the 5 staff lines apart from a single flat line at t=0 to full 5-line staff at t=1..2!
    for li in range(5):
        dy = (li - 2) * 0.24
        tracks.append({
            "path": ["nodes", f"staff_ln_{li}", "translation"],
            "keys": [[0, [0.0, 1.82 + (li - 2) * 0.012, -2.2]], [1, [0.0, 2.05 + dy, -2.35]], [2, [0.0, 2.35 + dy * 1.15, -2.55]]],
        })

    sc = make_scene(nodes, imgs, progs, tracks, exposure=0.14, bloom_s=0.25)
    sc["buffers"] = oct_buf
    sc["geometry"] = oct_geo
    sc["materials"] = materials
    return sc


def write_scene(name: str, sc: dict) -> Path:
    SCENES.mkdir(parents=True, exist_ok=True)
    p = SCENES / f"{name}.json"
    p.write_text(json.dumps(sc, indent=1), encoding="utf-8")
    return p


if __name__ == "__main__":
    ensure_tiles()
    for nm, fn in (
        ("cs1_stair", build_cs1),
        ("cs2_cadence1", build_cs2),
        ("cs3_cadence2", build_cs3),
        ("cs4_lastcadence", build_cs4),
    ):
        p = write_scene(nm, fn())
        print("WROTE", p, p.stat().st_size, "bytes")
