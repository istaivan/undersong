"""Bespoke v0.56 8-direction orthographic turntable figures for Undersong.

Authors 5 element-specific billboard archetypes in Undersong's 5-colour house palette
(ink #0b0a14, amber #e8b45a, verdigris #4fb3a3, bone #e9e2cf, signal-magenta #e0408a),
using Vork 0.2.0 primitives (`std: "text"` with `live/assets/fonts/undersong-neume.ttf`,
`revolve`, `extrude`, `rounded_box`), OpenPBR (`subsurface_weight`, `thin_film_weight`,
`coat_weight`, `base_metalness`), and an original inline Slang procedural surface shader
(`signal_robe`: Voronoi plates + 5-line musical chant staves).

Turntable convention matches `figures.py` identically:
  - 192x256 per cell, 8 cells -> 1536x256 RGBA PNG on transparent background.
  - Cell i = yawed +i*45 deg about +Y (cell 0 front, cell 2 screen-right, cell 4 back, cell 6 screen-left).
  - Feet/base sit on the bottom 4% margin; frame height in metres = ORTHO[kind].

Usage:
    python tools/vork/figures_v056.py                          -> writes tools/vork/scenes/fig_<kind>.json
    (render each ONLY via `python tools/vork/render.py fig_<kind> fig_<kind>_previs previs --frames 0 7`,
     inspect, then `final --frames 0 7`)
    python tools/vork/figures_v056.py --pack [previs|final] [--dst DIR]
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

from vk import (
    AMBER,
    BONE,
    INK,
    MAG,
    OUT,
    VERD,
    box,
    capsule,
    cone,
    cyl,
    light,
    mesh,
    revolve,
    sphere,
    srgb,
    torus,
    write,
)

TAU = 2 * math.pi
W, H = 192, 256
EMIT_SCALE = 0.08  # std/standard maps linear 1.0 -> sRGB 255; keep post-scale lum <= ~1.2 so colours never clip

HERE = Path(__file__).resolve().parent
GAME = HERE.parents[1]
FONT_PATH = (GAME / "live" / "assets" / "fonts" / "undersong-neume.ttf").resolve().as_posix()

ORTHO = {
    "gel": 1.90,
    "gleam": 2.35,
    "warden": 3.15,
    "voicer": 2.30,
    "mender": 2.42,
}

# House-palette derived linear Rec.709 shades (staying strictly inside the 5-colour family)
INK_CLOTH = srgb("#161326")
INK_LEATHER = srgb("#1e1930")
BRONZE = srgb("#c98c38")
DARK_BRONZE = srgb("#784d1e")
HEARTH_APRON = srgb("#c47e35")
VERD_DEEP = srgb("#287065")
VERD_PALE = srgb("#9fdcd1")
BONE_WARM = srgb("#dfd4bc")
ALABASTER = srgb("#efe8d8")


def e(x=0.0, y=0.0, z=0.0) -> dict:
    return {"euler": [round(x, 5), round(y, 5), round(z, 5)]}


def pbr(
    color,
    rough=0.55,
    metal=0.0,
    spec=0.5,
    coat=0.0,
    coat_rough=0.08,
    subsurface=0.0,
    sub_color=None,
    sub_radius=0.35,
    thin_film=0.0,
    tf_thick=0.48,
    tf_ior=1.45,
    opacity=None,
    emit=None,
    lum=0.0,
    thin_walled=False,
) -> dict:
    inp: dict = {
        "base_color": [round(float(v), 4) for v in color],
        "specular_roughness": rough,
        "base_metalness": metal,
        "specular_weight": spec,
    }
    if coat > 0:
        inp["coat_weight"] = coat
        inp["coat_roughness"] = coat_rough
    if subsurface > 0:
        inp["subsurface_weight"] = subsurface
        inp["subsurface_color"] = [round(float(v), 4) for v in (sub_color or color)]
        inp["subsurface_radius"] = sub_radius
    if thin_film > 0:
        inp["thin_film_weight"] = thin_film
        inp["thin_film_thickness"] = tf_thick
        inp["thin_film_ior"] = tf_ior
    if emit is not None and lum > 0:
        inp["emission_color"] = [round(float(v), 4) for v in emit]
        inp["emission_luminance"] = lum
    if opacity is not None:
        inp["geometry_opacity"] = opacity
    if thin_walled:
        inp["geometry_thin_walled"] = True
    return {"inputs": inp}


def emitter(color, lum=12.0, base=None, opacity=None) -> dict:
    return pbr(base or [0.02, 0.02, 0.03], rough=0.85, spec=0.1, emit=color, lum=lum, opacity=opacity)


def rbox(size, m, pos=(0, 0, 0), rot=None, radius=0.03, seg=8, **k) -> dict:
    return mesh(
        {"std": "rounded_box", "size": list(size), "radius": radius, "segments": seg},
        m,
        pos,
        rot,
        **k,
    )


def bev_extrude(outline, depth, m, pos=(0, 0, 0), rot=None, bevel=0.01, bev_res=4, holes=None, **k) -> dict:
    geo: dict = {
        "std": "extrude",
        "outline": [list(p) for p in outline],
        "depth": depth,
        "bevel_depth": bevel,
        "bevel_resolution": bev_res,
    }
    if holes:
        geo["holes"] = [[list(p) for p in h] for h in holes]
    return mesh(geo, m, pos, rot, **k)


def neume_text(
    glyph: str,
    m: dict,
    pos=(0, 0, 0),
    rot=None,
    size=0.45,
    extrude_half=0.04,
    bevel=0.012,
    tag="neume",
    **k,
) -> dict:
    geo = {
        "std": "text",
        "name": tag,
        "body": glyph,
        "font": FONT_PATH,
        "size": size,
        "extrude": extrude_half,
        "bevel_depth": bevel,
        "bevel_resolution": 4,
        "align_x": "center",
        "align_y": "center",
    }
    return mesh(geo, m, pos, rot, **k)


# ---------------------------------------------------------------------------
# Custom Slang surface shader for Cadence-Warden (`signal_robe`)
# 100% original Undersong procedural pattern: basalt-ink cloth weave + Voronoi
# Hush-plate seams + 5-line musical chant staves in magenta, verdigris & amber.
# ---------------------------------------------------------------------------
SIGNAL_ROBE_SLANG = """
import vork;
import std.procedurals;

struct Inputs {
    float emit_luminance = 10.5;
};

Closure surface(ShadingContext ctx, Inputs inputs) {
    float3 p = ctx.rest_position;

    // Fine woven basalt-cloth grain
    float weave = noise(p * float3(18.0, 28.0, 18.0), 2.0, 2.0, 0.55);
    float3 inkA = float3(0.010, 0.009, 0.022);
    float3 inkB = float3(0.032, 0.026, 0.058);

    // Voronoi Hush-plate tessellation in object space (rotates cleanly with turntable)
    let vEdge = voronoi(p * float3(1.0, 0.85, 1.0), 5.2, 0.82, VoronoiFeature.Distance_To_Edge);
    let vCell = voronoi(p * float3(1.0, 0.85, 1.0), 5.2, 0.82, VoronoiFeature.F1);
    float cellTone = clamp(vCell.color.x, 0.0, 1.0);
    float seam = 1.0 - smoothstep(0.016, 0.052, vEdge.distance);

    // 5-line musical chant staves wrapping the robe horizontally + cadence hem trim
    float bandEnv = smoothstep(0.30, 0.82, sin(p.y * 5.8 - 0.4));
    float staffLines = smoothstep(0.76, 0.96, cos(p.y * 46.0)) * bandEnv;
    float hemBand = 1.0 - smoothstep(0.05, 0.16, p.y);

    float3 mag = float3(0.745, 0.051, 0.254);
    float3 verd = float3(0.078, 0.451, 0.366);
    float3 amber = float3(0.807, 0.456, 0.102);
    float3 bone = float3(0.815, 0.761, 0.624);

    float3 cellAccent = lerp(mag, verd, smoothstep(0.35, 0.70, cellTone));
    float3 cloth = lerp(inkA, inkB, 0.55 * weave + 0.45 * cellTone);
    cloth = lerp(cloth, amber * 0.65, hemBand * 0.75);
    cloth = lerp(cloth, bone * 0.35, staffLines * 0.45);

    float trace = clamp(seam * 0.85 + staffLines * 0.72 + hemBand * 0.45, 0.0, 1.0);
    float3 sigCol = lerp(cellAccent, amber, hemBand * 0.8);

    Closure c = {};
    c.base_color = cloth;
    c.base_metalness = lerp(0.12, 0.82, max(hemBand * 0.8, staffLines * 0.4));
    c.specular_roughness = lerp(0.56, 0.20, trace);
    c.coat_weight = 0.42;
    c.coat_roughness = 0.12;
    c.emission_color = sigCol;
    c.emission_luminance = inputs.emit_luminance * trace;
    return c;
}
""".strip()


# ---------------------------------------------------------------------------
# 1. Rest-Gel (`fig_gel.png`)
#    Translucent subsurface/coated droplet dome housing a bevelled 3D
#    `undersong-neume.ttf` neume note-core & orbiting harmonic ring.
# ---------------------------------------------------------------------------
def gel() -> list[dict]:
    # Pale bone-pearl/verdigris subsurface dome so runtime rank-tinting (Amber/Verdigris/Signal)
    # multiplies cleanly while remaining unmistakably house-palette standalone.
    dome_mat = pbr(
        srgb("#d6ebe4"),
        rough=0.14,
        spec=0.85,
        coat=1.0,
        coat_rough=0.05,
        subsurface=0.62,
        sub_color=VERD_PALE,
        sub_radius=0.45,
        thin_film=0.38,
        tf_thick=0.44,
        opacity=0.54,
    )
    rim_mat = pbr(
        srgb("#bfe0d6"),
        rough=0.22,
        spec=0.7,
        coat=0.9,
        subsurface=0.5,
        sub_color=VERD,
        opacity=0.82,
    )
    neume_gold = pbr(BONE, rough=0.22, metal=0.65, coat=0.6, emit=BONE, lum=6.5)
    neume_back = pbr(DARK_BRONZE, rough=0.38, metal=0.88)
    ring_brass = pbr(AMBER, rough=0.20, metal=0.92, coat=0.4, emit=AMBER, lum=3.5)
    ring_verd = pbr(VERD, rough=0.25, metal=0.78, emit=VERD, lum=4.5)

    n = []
    # Basal meniscus cushion (high alpha so bottom sits crisply above alphaTest)
    n.append(torus(0.52, 0.065, rim_mat, (0, 0.068, 0), seg=48, rings=14, scale=[1.04, 0.85, 1.08]))
    n.append(cyl(0.50, 0.06, rim_mat, (0, 0.035, 0), seg=40))

    # Surface-tension droplet dome profile with cohesive apical crest
    droplet_profile = [
        [0.0, 0.02],
        [0.54, 0.02],
        [0.61, 0.14],
        [0.62, 0.34],
        [0.56, 0.62],
        [0.44, 0.92],
        [0.28, 1.18],
        [0.13, 1.37],
        [0.045, 1.47],
        [0.0, 1.51],
    ]
    n.append(revolve(droplet_profile, dome_mat, (0, 0.0, 0), seg=48))
    # Apical droplet bead + forward (+Z) meniscus dew-lens so front vs back reads clearly
    n.append(sphere(0.065, emitter(BONE, 9.0, base=BONE), (0, 1.54, 0.02), seg=18, rings=10))
    n.append(sphere(0.11, emitter(AMBER, 8.5, base=AMBER, opacity=0.88), (0, 0.66, 0.44), scale=[1.15, 0.85, 0.45]))

    # Bevelled 3D `undersong-neume.ttf` podatus/virga neume note-core suspended inside!
    # \ue002 = podatus (stacked square-neume noteheads + vertical stem)
    n.append(
        neume_text(
            "\ue002",
            neume_gold,
            pos=(0.0, 0.68, 0.04),
            size=0.68,
            extrude_half=0.055,
            bevel=0.016,
            tag="neume_gel_core",
        )
    )
    # Bronze resonance spine behind (-Z) the neume core for strong front/back contrast
    n.append(rbox([0.16, 0.50, 0.045], neume_back, (0.02, 0.68, -0.05), radius=0.018))
    n.append(torus(0.24, 0.022, ring_verd, (0.0, 0.68, -0.02), seg=36, rings=10))

    # Orbiting tilted harmonic ring + 3 interval satellite beads outside the dome
    tilt = e(0.46, 0.18, -0.34)
    n.append(
        {
            "type": "node",
            "name": "gel_orbit",
            "translation": [0, 0.68, 0],
            "rotation": tilt,
            "children": [
                torus(0.71, 0.024, ring_brass, (0, 0, 0), seg=56, rings=12),
                sphere(0.062, emitter(AMBER, 11.5, base=AMBER), (0.0, 0.0, 0.71), seg=16, rings=10),
                sphere(0.048, emitter(BONE, 9.5, base=BONE), (-0.615, 0.0, -0.355), seg=14, rings=8),
                sphere(0.048, emitter(VERD, 10.5, base=VERD), (0.615, 0.0, -0.355), seg=14, rings=8),
            ],
        }
    )
    return n


# ---------------------------------------------------------------------------
# 2. Bell-Gleam / False Keepsake (`fig_gleam.png`)
#    Undersong's Echo-Stone octahedron + bronze Calming Bell silhouette with
#    OpenPBR thin-film iridescence and twin gimbal rings.
# ---------------------------------------------------------------------------
def gleam() -> list[dict]:
    irid_bronze = pbr(
        BRONZE,
        rough=0.17,
        metal=0.95,
        coat=0.55,
        coat_rough=0.06,
        thin_film=0.72,
        tf_thick=0.49,
        tf_ior=1.46,
    )
    dark_bronze = pbr(DARK_BRONZE, rough=0.28, metal=0.90, thin_film=0.35, tf_thick=0.40)
    echo_crystal = pbr(
        BONE,
        rough=0.10,
        metal=0.80,
        spec=0.95,
        coat=1.0,
        coat_rough=0.03,
        thin_film=0.95,
        tf_thick=0.56,
        tf_ior=1.52,
        emit=BONE,
        lum=2.4,
    )
    verd_gimbal = pbr(VERD, rough=0.22, metal=0.86, coat=0.5, thin_film=0.55, tf_thick=0.62)

    n = []
    # Grounding harmonic plinth ring & suspended bronze clapper near y = 0.08
    n.append(torus(0.36, 0.022, dark_bronze, (0, 0.05, 0), seg=48, rings=10))
    n.append(cyl(0.024, 0.46, dark_bronze, (0, 0.42, 0), seg=12))
    n.append(sphere(0.095, emitter(AMBER, 9.5, base=AMBER), (0, 0.19, 0.02), seg=20, rings=12))

    # Hollow flared Calming Bell body (closed-loop revolve profile with inner & outer walls!)
    bell_profile = [
        [0.10, 1.12],
        [0.18, 1.10],
        [0.24, 0.98],
        [0.28, 0.78],
        [0.35, 0.56],
        [0.48, 0.36],
        [0.54, 0.28],
        [0.50, 0.26],
        [0.43, 0.34],
        [0.30, 0.55],
        [0.23, 0.78],
        [0.18, 0.96],
        [0.10, 1.05],
        [0.10, 1.12],
    ]
    n.append(revolve(bell_profile, irid_bronze, (0, 0, 0), seg=48))
    # Bell crown canon loop & decorative sound-bow bands
    n.append(cyl(0.12, 0.09, dark_bronze, (0, 1.15, 0), seg=24))
    n.append(torus(0.09, 0.028, irid_bronze, (0, 1.23, 0), e(0, 0, math.pi / 2), seg=28, rings=10))
    n.append(torus(0.49, 0.020, verd_gimbal, (0, 0.34, 0), seg=48, rings=10))
    n.append(torus(0.29, 0.018, verd_gimbal, (0, 0.76, 0), seg=40, rings=10))

    # Front (+Z) False-Keepsake keyhole escutcheon & magenta/amber glint eye (strong front vs back cue!)
    escutcheon = [[-0.11, -0.16], [0.11, -0.16], [0.14, 0.04], [0.0, 0.17], [-0.14, 0.04]]
    n.append(bev_extrude(escutcheon, 0.04, dark_bronze, (0, 0.64, 0.31), e(-0.24, 0, 0), bevel=0.008))
    n.append(rbox([0.13, 0.042, 0.03], emitter(MAG, 11.5, base=MAG), (0, 0.69, 0.335), e(-0.24, 0, 0), radius=0.01))
    n.append(sphere(0.036, emitter(AMBER, 11.5, base=AMBER), (0, 0.59, 0.35), seg=14, rings=8))

    # Upper Core: Undersong's faceted Echo-Stone Octahedron (y = 1.66)
    oct_y = 1.68
    n.append(cone(0.32, 0.40, echo_crystal, (0, oct_y + 0.20, 0), e(0, math.pi / 4, 0), seg=4))
    n.append(cone(0.32, 0.40, echo_crystal, (0, oct_y - 0.20, 0), e(math.pi, math.pi / 4, 0), seg=4))
    # Bevelled neume C-clef (\ue009) emblazoned on the front (+Z) of the Echo-Stone!
    n.append(
        neume_text(
            "\ue009",
            emitter(AMBER, 10.5, base=AMBER),
            pos=(0, oct_y, 0.23),
            size=0.28,
            extrude_half=0.025,
            bevel=0.007,
            tag="neume_gleam_clef",
        )
    )

    # Twin orthogonal astrolabe gimbal rings with rounded_box trunnion lugs
    n.append(
        {
            "type": "node",
            "name": "gimbal_inner",
            "translation": [0, oct_y, 0],
            "rotation": e(0.48, 0.28, 0.38),
            "children": [
                torus(0.46, 0.022, irid_bronze, (0, 0, 0), seg=52, rings=10),
                rbox([0.07, 0.07, 0.09], dark_bronze, (0.46, 0, 0), radius=0.015),
                rbox([0.07, 0.07, 0.09], dark_bronze, (-0.46, 0, 0), radius=0.015),
            ],
        }
    )
    n.append(
        {
            "type": "node",
            "name": "gimbal_outer",
            "translation": [0, oct_y, 0],
            "rotation": e(-0.42, -0.35, -0.52),
            "children": [
                torus(0.57, 0.024, verd_gimbal, (0, 0, 0), seg=56, rings=10),
                sphere(0.045, emitter(BONE, 10.5, base=BONE), (0, 0, 0.57), seg=14, rings=8),
                sphere(0.042, emitter(MAG, 10.5, base=MAG), (0, 0, -0.57), seg=14, rings=8),
            ],
        }
    )
    return n


# ---------------------------------------------------------------------------
# 3. Cadence-Warden / Movement Lieutenant (`fig_warden.png`)
#    Towering Hush lieutenant with alabaster subsurface mask, 3-spire
#    tuning-fork cadence crown, and custom Slang Voronoi/chant-line signal robe.
# ---------------------------------------------------------------------------
def _tuning_fork_spire(height: float, span: float, brass_m: dict, glow_m: dict) -> list[dict]:
    c = [
        rbox([span * 2.2, 0.045, 0.055], brass_m, (0, 0.04, 0), radius=0.014),
        cyl(0.022, 0.08, brass_m, (0, 0.0, 0), seg=12),
    ]
    for sx in (-1, 1):
        c.append(rbox([0.032, height, 0.042], brass_m, (sx * span, 0.04 + height / 2, 0), radius=0.010))
    c.append(sphere(0.028, glow_m, (0, 0.04 + height * 0.78, 0), seg=12, rings=8))
    return c


def warden() -> list[dict]:
    sig_robe = {"program": "signal_robe", "inputs": {"emit_luminance": 10.5}}
    obsidian = pbr(INK_CLOTH, rough=0.32, metal=0.35, coat=0.55, coat_rough=0.10)
    alabaster = pbr(
        ALABASTER,
        rough=0.28,
        spec=0.55,
        coat=0.45,
        coat_rough=0.10,
        subsurface=0.78,
        sub_color=srgb("#f2d5b8"),
        sub_radius=0.38,
    )
    crown_bronze = pbr(BRONZE, rough=0.22, metal=0.92, coat=0.4)
    stole_gold = pbr(AMBER, rough=0.26, metal=0.86, coat=0.35)

    n = []
    # Sweeping cathedral robe shaded by custom Slang `signal_robe`
    robe_profile = [
        [0.0, 0.0],
        [0.64, 0.0],
        [0.58, 0.22],
        [0.44, 0.72],
        [0.32, 1.25],
        [0.27, 1.56],
        [0.38, 1.92],
        [0.50, 2.12],
        [0.22, 2.26],
        [0.0, 2.28],
    ]
    n.append(revolve(robe_profile, sig_robe, (0, 0, 0), seg=52))

    # Broad angular Hush mantle pauldrons + high dorsal collar on back (-Z)
    n.append(rbox([1.22, 0.13, 0.40], obsidian, (0, 2.14, -0.02), radius=0.03))
    for sx in (-1, 1):
        pauldron = [[0.0, 0.0], [0.34 * sx, 0.18], [0.26 * sx, -0.10], [0.0, -0.08]]
        n.append(bev_extrude(pauldron, 0.34, sig_robe, (sx * 0.42, 2.20, -0.02), bevel=0.012))
        # Outstretched conductor arms + wide ceremonial bell-cuffs
        n.append(capsule(0.095, 0.74, sig_robe, (sx * 0.48, 1.72, 0.12), e(0.58, 0, sx * 0.22)))
        n.append(cone(0.16, 0.28, obsidian, (sx * 0.36, 1.38, 0.34), e(1.05, 0, sx * 0.18), seg=20))
        # Dorsal resonance fins on the back (-Z) so rear silhouette is regal & distinct
        n.append(rbox([0.045, 0.92, 0.16], obsidian, (sx * 0.18, 1.68, -0.26), e(-0.10, 0, 0), radius=0.012))
        n.append(box([0.018, 0.82, 0.02], emitter(VERD, 9.5, base=VERD), (sx * 0.18, 1.68, -0.345), e(-0.10, 0, 0)))

    # Front (+Z) ceremonial cadence stole + bevelled 3D `undersong-neume.ttf` torculus glyph (\ue004)
    stole_outline = [[-0.14, 0.0], [0.14, 0.0], [0.11, 1.48], [-0.11, 1.48]]
    n.append(bev_extrude(stole_outline, 0.035, obsidian, (0, 0.52, 0.34), e(-0.14, 0, 0), bevel=0.008))
    n.append(rbox([0.25, 0.03, 0.045], stole_gold, (0, 0.54, 0.44), radius=0.008))
    n.append(
        neume_text(
            "\ue004",
            emitter(AMBER, 10.0, base=AMBER),
            pos=(0, 1.72, 0.37),
            rot=e(-0.08, 0, 0),
            size=0.30,
            extrude_half=0.022,
            bevel=0.006,
            tag="neume_warden_stole",
        )
    )

    # Floating Cadence Chord-Ring held before the Warden's hands (+Z = 0.48)
    n.append(torus(0.24, 0.022, stole_gold, (0, 1.28, 0.48), e(0.25, 0, 0), seg=44, rings=10))
    n.append(sphere(0.055, emitter(MAG, 11.5, base=MAG), (0, 1.28, 0.48), seg=16, rings=10))

    # Neck & Hooded Obsidian Cowl Backing + Sculpted Alabaster Subsurface Mask
    n.append(cyl(0.085, 0.24, obsidian, (0, 2.32, -0.02), seg=16))
    n.append(rbox([0.34, 0.44, 0.28], obsidian, (0, 2.52, -0.06), radius=0.06))
    n.append(sphere(0.22, alabaster, (0, 2.52, 0.11), seg=32, rings=20, scale=[0.84, 1.18, 0.44]))
    # Brow & nose ridge on the alabaster mask
    n.append(rbox([0.24, 0.032, 0.05], alabaster, (0, 2.60, 0.19), radius=0.012))
    n.append(rbox([0.034, 0.14, 0.05], alabaster, (0, 2.52, 0.20), radius=0.010))
    # Glowing Signal-Magenta harmonic eye-slits + amber mute-seal bar across the lips
    for sx in (-1, 1):
        n.append(rbox([0.085, 0.024, 0.03], emitter(MAG, 12.0, base=MAG), (sx * 0.072, 2.56, 0.205), radius=0.006))
    n.append(rbox([0.09, 0.022, 0.03], stole_gold, (0, 2.40, 0.195), radius=0.006))

    # 3-Spire Tuning-Fork Cadence Crown (y = 2.72 .. 3.04)
    n.append(torus(0.20, 0.024, crown_bronze, (0, 2.72, 0.0), seg=40, rings=10))
    n.append(
        {
            "type": "node",
            "name": "crown_centre",
            "translation": [0, 2.74, 0.06],
            "children": _tuning_fork_spire(0.26, 0.052, crown_bronze, emitter(MAG, 11.5, base=MAG)),
        }
    )
    for sx in (-1, 1):
        n.append(
            {
                "type": "node",
                "name": f"crown_{sx}",
                "translation": [sx * 0.17, 2.73, 0.0],
                "rotation": e(0, -sx * 0.35, -sx * 0.22),
                "children": _tuning_fork_spire(0.20, 0.042, crown_bronze, emitter(VERD, 11.0, base=VERD)),
            }
        )
    return n


# ---------------------------------------------------------------------------
# 4. Town Brass-Voicer NPC & Instrumentwright (`fig_voicer.png`)
#    Friendly town artisan in warm hearth apron holding a flared bronze
#    bell-mouthed chord-blunderbuss horn across his chest + waist lantern.
# ---------------------------------------------------------------------------
def voicer() -> list[dict]:
    linen = pbr(BONE_WARM, rough=0.78, spec=0.30, subsurface=0.25, sub_color=BONE)
    apron = pbr(HEARTH_APRON, rough=0.68, spec=0.35)
    apron_trim = pbr(DARK_BRONZE, rough=0.55, metal=0.35)
    ink_wool = pbr(INK_LEATHER, rough=0.75, spec=0.28)
    verd_cloth = pbr(VERD_DEEP, rough=0.62, spec=0.35)
    brass = pbr(AMBER, rough=0.19, metal=0.94, coat=0.45, coat_rough=0.08)
    bronze = pbr(BRONZE, rough=0.24, metal=0.90, coat=0.35)
    skin_warm = pbr(srgb("#dfc5a4"), rough=0.55, subsurface=0.45, sub_color=srgb("#e8a87c"), sub_radius=0.25)

    n = []
    # Sturdy grounded artisan boots & trousers (ink leather)
    for sx in (-1, 1):
        n.append(rbox([0.17, 0.13, 0.29], ink_wool, (sx * 0.16, 0.065, 0.04), radius=0.04))
        n.append(cyl(0.095, 0.42, ink_wool, (sx * 0.15, 0.28, 0.0), seg=18))

    # Tunic skirt & broad artisan torso
    tunic_profile = [
        [0.0, 0.36],
        [0.36, 0.36],
        [0.34, 0.72],
        [0.30, 1.05],
        [0.33, 1.38],
        [0.20, 1.54],
        [0.0, 1.56],
    ]
    n.append(revolve(tunic_profile, linen, (0, 0, 0), seg=40))
    # Verdigris artisan shoulder yoke
    n.append(revolve([[0.28, 1.32], [0.35, 1.40], [0.22, 1.55], [0.12, 1.57]], verd_cloth, (0, 0, 0), seg=36))

    # Warm Hearth Founder's Apron: thick front bib & split skirt (+Z) + crossed X-straps on back (-Z)
    apron_skirt = [[-0.27, 0.0], [0.27, 0.0], [0.24, 0.68], [-0.24, 0.68]]
    n.append(bev_extrude(apron_skirt, 0.045, apron, (0, 0.24, 0.31), e(-0.07, 0, 0), bevel=0.010))
    apron_bib = [[-0.19, 0.0], [0.19, 0.0], [0.17, 0.42], [-0.17, 0.42]]
    n.append(bev_extrude(apron_bib, 0.04, apron, (0, 0.92, 0.30), e(0.05, 0, 0), bevel=0.010))
    # Leather tool-belt + crossed back straps + brass buckle
    n.append(torus(0.31, 0.036, apron_trim, (0, 0.90, 0.01), seg=40, rings=10, scale=[1.02, 1.0, 1.06]))
    n.append(rbox([0.10, 0.09, 0.04], brass, (0, 0.90, 0.35), radius=0.012))
    for sx in (-1, 1):
        n.append(rbox([0.055, 0.56, 0.025], apron_trim, (sx * 0.02, 1.20, -0.30), e(-0.10, 0, sx * 0.48), radius=0.008))
    # Small brass pitch-pipes tucked into a tool pouch on his back hip
    n.append(rbox([0.14, 0.16, 0.08], apron_trim, (0.20, 0.84, -0.29), radius=0.02))
    for k in range(3):
        n.append(cyl(0.015, 0.22 - k * 0.03, brass, (0.16 + k * 0.04, 0.96, -0.29), seg=10))

    # Friendly Artisan Head, Beard/Scarf & Beret-Cap + Acoustic Brass Spectacles
    n.append(sphere(0.155, skin_warm, (0, 1.72, 0.03), seg=24, rings=16))
    # Warm full beard on front (+Z) so front read is unmistakable and friendly
    n.append(sphere(0.125, linen, (0, 1.62, 0.11), seg=20, rings=12, scale=[0.95, 1.05, 0.72]))
    # Artisan's verdigris & ink beret cap tilted jauntily
    cap_prof = [[0.0, 1.96], [0.20, 1.93], [0.23, 1.84], [0.16, 1.77]]
    n.append(revolve(cap_prof, ink_wool, (0.02, 0.0, -0.02), e(-0.12, 0, -0.10), seg=32))
    n.append(torus(0.165, 0.022, verd_cloth, (0, 1.79, 0.01), e(-0.08, 0, 0), seg=32, rings=8))
    # Brass spectacles / voicer's loupe on face
    for sx in (-1, 1):
        n.append(torus(0.042, 0.009, brass, (sx * 0.058, 1.74, 0.17), e(math.pi / 2, 0, 0), seg=20, rings=8))

    # Rolled-up sleeves & arms cradling the chord-blunderbuss horn across his chest
    n.append(capsule(0.095, 0.46, linen, (-0.28, 1.30, 0.10), e(0.55, 0, -0.38)))
    n.append(capsule(0.082, 0.36, skin_warm, (-0.22, 1.08, 0.28), e(1.05, 0.35, -0.20)))
    n.append(capsule(0.095, 0.46, linen, (0.28, 1.30, 0.12), e(0.65, 0, 0.35)))
    n.append(capsule(0.082, 0.36, skin_warm, (0.20, 1.14, 0.32), e(1.15, -0.35, 0.22)))

    # Flared Bronze Bell-Mouthed Chord-Blunderbuss Choir-Horn held diagonally across chest!
    # Built as a coiled brass triad-horn with hyperbolic flared bell mouth (100% musical instrument)
    horn_children = [
        # Warm dark-wood crook handle
        rbox([0.08, 0.30, 0.10], apron_trim, (0, -0.38, -0.03), e(0.32, 0, 0), radius=0.025),
        # Coiled French-horn / serpent resonance loop
        torus(0.14, 0.032, bronze, (0, -0.10, -0.04), e(0, math.pi / 2, 0), seg=36, rings=10),
        # Three parallel triad harmonic tubes (root, third, fifth)
        cyl(0.028, 0.56, brass, (0.0, 0.06, 0.035), seg=16),
        cyl(0.024, 0.52, bronze, (-0.045, 0.05, 0.0), seg=14),
        cyl(0.024, 0.52, verd_cloth, (0.045, 0.05, 0.0), seg=14),
        # Brass valve keys
        rbox([0.13, 0.14, 0.06], brass, (0, 0.04, 0.03), radius=0.014),
        # Grand flared bell-mouth (closed-loop revolve so inside & rim gleam!)
        revolve(
            [
                [0.065, 0.30],
                [0.09, 0.44],
                [0.15, 0.56],
                [0.26, 0.66],
                [0.31, 0.70],
                [0.28, 0.71],
                [0.13, 0.56],
                [0.055, 0.32],
                [0.065, 0.30],
            ],
            brass,
            (0, 0, 0.02),
            seg=40,
        ),
        # Warm golden acoustic glow deep inside the bell throat
        sphere(0.085, emitter(AMBER, 10.5, base=AMBER), (0, 0.52, 0.02), seg=16, rings=10),
    ]
    n.append(
        {
            "type": "node",
            "name": "chord_blunderbuss_horn",
            "translation": [-0.04, 1.14, 0.38],
            "rotation": e(0.18, 0.16, -1.12),
            "children": horn_children,
        }
    )

    # Waist Lantern hanging on left hip (-X = -0.34) with real warm point-light spill!
    lx, ly, lz = -0.35, 0.76, 0.12
    n.append(torus(0.045, 0.010, bronze, (lx, ly + 0.15, lz), e(0, math.pi / 2, 0), seg=20, rings=8))
    n.append(cyl(0.085, 0.03, bronze, (lx, ly + 0.10, lz), seg=18))
    n.append(cone(0.105, 0.07, bronze, (lx, ly + 0.14, lz), seg=18))
    n.append(cyl(0.068, 0.15, emitter(AMBER, 12.5, base=AMBER), (lx, ly + 0.01, lz), seg=18))
    n.append(cyl(0.088, 0.035, bronze, (lx, ly - 0.08, lz), seg=18))
    n.append(light("point", [lx - 0.05, ly + 0.02, lz + 0.10], energy=12.0, color=[1.0, 0.72, 0.35], radius=0.08))
    return n


# ---------------------------------------------------------------------------
# 5. Friendly Mender / Listener Cantor (`fig_mender.png`)
#    Welcoming robed ally carrying a glowing verdigris mending-well vessel in
#    one hand and a tall tuning-fork/pitch-pipe cantor staff in the other.
# ---------------------------------------------------------------------------
def mender() -> list[dict]:
    bone_robe = pbr(
        ALABASTER,
        rough=0.72,
        spec=0.32,
        subsurface=0.35,
        sub_color=BONE_WARM,
        sub_radius=0.30,
    )
    verd_mantle = pbr(VERD, rough=0.48, metal=0.18, spec=0.45, coat=0.25)
    verd_vessel = pbr(VERD_DEEP, rough=0.28, metal=0.65, coat=0.75, coat_rough=0.08)
    amber_trim = pbr(AMBER, rough=0.28, metal=0.82, coat=0.35)
    staff_bronze = pbr(BRONZE, rough=0.24, metal=0.90, coat=0.35)
    warm_visage = pbr(srgb("#e6d2b5"), rough=0.50, subsurface=0.50, sub_color=srgb("#f0b88a"), sub_radius=0.28)

    n = []
    # Graceful pleated bone-linen cantor robe
    robe_prof = [
        [0.0, 0.0],
        [0.46, 0.0],
        [0.43, 0.18],
        [0.34, 0.75],
        [0.27, 1.18],
        [0.32, 1.44],
        [0.18, 1.60],
        [0.0, 1.62],
    ]
    n.append(revolve(robe_prof, bone_robe, (0, 0, 0), seg=44))
    # Golden-amber hem border & cord girdle
    n.append(torus(0.445, 0.022, amber_trim, (0, 0.03, 0), seg=44, rings=10))
    n.append(torus(0.285, 0.028, amber_trim, (0, 1.04, 0), seg=40, rings=10))

    # Verdigris Choir Mantle / Shoulder Capelet + Long Back Choir-Ribbon (-Z)
    mantle_prof = [[0.27, 1.24], [0.36, 1.38], [0.34, 1.50], [0.21, 1.61], [0.14, 1.62]]
    n.append(revolve(mantle_prof, verd_mantle, (0, 0, 0), seg=40))
    # Front (+Z) amber-and-verdigris stole with bevelled 3D `undersong-neume.ttf` virga (\ue001)
    n.append(bev_extrude([[-0.09, 0.0], [0.09, 0.0], [0.075, 0.92], [-0.075, 0.92]], 0.03, verd_mantle, (0, 0.34, 0.34), e(-0.13, 0, 0), bevel=0.007))
    n.append(
        neume_text(
            "\ue001",
            amber_trim,
            pos=(0, 1.36, 0.35),
            rot=e(-0.18, 0, 0),
            size=0.26,
            extrude_half=0.022,
            bevel=0.006,
            tag="neume_mender_badge",
        )
    )
    # Back (-Z) double choir-streamers so rear view reads clearly as an allied cantor
    for sx in (-1, 1):
        n.append(rbox([0.08, 0.95, 0.025], verd_mantle, (sx * 0.09, 0.82, -0.32), e(0.11, 0, sx * 0.05), radius=0.008))

    # Serene Welcoming Head + Folded Cowl + Listener's Golden Acoustic Halo-Circlet
    n.append(sphere(0.145, warm_visage, (0, 1.76, 0.03), seg=24, rings=16))
    # Softly folded bone hood resting behind the head (leaving face open & welcoming!)
    n.append(torus(0.17, 0.055, bone_robe, (0, 1.65, -0.03), e(-0.35, 0, 0), seg=32, rings=12))
    # Listener's golden halo-circlet tilted behind head — unmistakable friendly ally silhouette!
    n.append(torus(0.24, 0.018, emitter(AMBER, 8.5, base=AMBER), (0, 1.80, -0.06), e(1.28, 0, 0), seg=40, rings=10))

    # Left Side (+X = +0.37): Tall Tuning-Fork & Pitch-Pipe Cantor Staff (y = 0.02 .. 2.28)
    n.append(capsule(0.085, 0.48, bone_robe, (0.27, 1.34, 0.08), e(0.45, 0, 0.32)))
    n.append(cone(0.12, 0.22, verd_mantle, (0.35, 1.18, 0.20), e(0.95, 0, 0.20), seg=18))
    sx_staff, sz_staff = 0.38, 0.22
    n.append(cyl(0.028, 1.72, staff_bronze, (sx_staff, 0.87, sz_staff), seg=16))
    n.append(sphere(0.048, amber_trim, (sx_staff, 1.73, sz_staff), seg=14, rings=10))
    # Grand Tuning-Fork Yoke & Twin Prongs (y = 1.76 .. 2.26) + 4 Graduated Brass Pitch-Pipes inside!
    n.append(rbox([0.24, 0.042, 0.048], staff_bronze, (sx_staff, 1.77, sz_staff), radius=0.014))
    for ts in (-1, 1):
        n.append(rbox([0.030, 0.48, 0.038], staff_bronze, (sx_staff + ts * 0.105, 2.02, sz_staff), radius=0.010))
    for p_i in range(4):
        px = sx_staff - 0.054 + p_i * 0.036
        ph = 0.18 + p_i * 0.055
        n.append(cyl(0.013, ph, amber_trim, (px, 1.79 + ph / 2, sz_staff), seg=10))
    n.append(sphere(0.042, emitter(AMBER, 11.5, base=AMBER), (sx_staff, 2.20, sz_staff), seg=14, rings=10))

    # Right Side (-X = -0.27, forward +Z = +0.28): Glowing Verdigris Mending-Well Vessel
    n.append(capsule(0.085, 0.50, bone_robe, (-0.26, 1.32, 0.12), e(0.75, 0, -0.25)))
    n.append(cone(0.12, 0.22, verd_mantle, (-0.26, 1.12, 0.28), e(1.22, 0, -0.10), seg=18))
    vx, vy, vz = -0.26, 0.94, 0.34
    well_prof = [
        [0.0, 0.0],
        [0.10, 0.0],
        [0.08, 0.04],
        [0.17, 0.12],
        [0.19, 0.22],
        [0.15, 0.28],
        [0.17, 0.31],
        [0.13, 0.31],
        [0.13, 0.24],
        [0.0, 0.24],
    ]
    n.append(revolve(well_prof, verd_vessel, (vx, vy, vz), seg=32))
    # Two curved bronze amphora handles
    for hs in (-1, 1):
        n.append(torus(0.065, 0.014, amber_trim, (vx + hs * 0.16, vy + 0.19, vz), e(0, 0, 0), seg=24, rings=8))
    # Luminous verdigris mending-water meniscus + rising harmonic mote + gentle verdigris point spill
    n.append(cyl(0.135, 0.03, emitter(VERD, 13.0, base=VERD), (vx, vy + 0.265, vz), seg=24))
    n.append(sphere(0.042, emitter(BONE, 11.0, base=BONE), (vx, vy + 0.38, vz), seg=14, rings=8))
    n.append(light("point", [vx, vy + 0.34, vz + 0.08], energy=10.0, color=[0.30, 0.90, 0.78], radius=0.08))
    return n


KINDS = {
    "gel": gel,
    "gleam": gleam,
    "warden": warden,
    "voicer": voicer,
    "mender": mender,
}


def _dim(nodes: list[dict]) -> list[dict]:
    for nd in nodes:
        for m in nd.get("materials", []):
            inp = m.get("inputs", {})
            for ek in ("emission_luminance", "emit_luminance"):
                if ek in inp:
                    inp[ek] = round(inp[ek] * EMIT_SCALE, 4)
        _dim(nd.get("children", []))
    return nodes


def build_scene(kind: str) -> dict:
    s = ORTHO[kind]
    cy = s / 2 - 0.04 * s
    nodes = [
        {"type": "node", "name": "subject", "children": _dim(KINDS[kind]())},
        {
            "type": "light",
            "name": "key",
            "shape": "rectangle",
            "translation": [-3.0, 4.0, 4.2],
            "target": [0, cy, 0],
            "energy": 150,
            "size": 3.2,
            "color": [1.0, 0.96, 0.90],
        },
        {
            "type": "light",
            "name": "fill",
            "shape": "rectangle",
            "translation": [3.5, 1.6, 3.2],
            "target": [0, cy, 0],
            "energy": 58,
            "size": 3.2,
            "color": [0.88, 0.94, 1.0],
        },
        {
            "type": "light",
            "name": "rim",
            "shape": "rectangle",
            "translation": [0.0, 3.6, -4.2],
            "target": [0, cy, 0],
            "energy": 130,
            "size": 3.2,
            "color": [0.98, 0.95, 1.0],
        },
        {
            "type": "light",
            "name": "world",
            "shape": "environment",
            "color": [0.11, 0.11, 0.13],
            "energy": 1.0,
        },
        {
            "type": "camera",
            "name": "cam",
            "translation": [0, cy, 12],
            "target": [0, cy, 0],
            "material": {"program": "std/camera", "inputs": {"projection": "ortho", "ortho_scale": s}},
        },
    ]
    sc: dict = {
        "version": 2,
        "nodes": nodes,
        "animation": [
            {
                "tracks": [
                    {
                        "path": ["nodes", "subject", "rotation"],
                        "keys": [[0, {"euler": [0, 0, 0]}], [1, {"euler": [0, TAU, 0]}]],
                        "interpolation": "LINEAR",
                    }
                ]
            }
        ],
        "render": {
            "resolution": [W, H],
            "background": "transparent",
            "fps": 8,
            "duration": 1.0,
            "display": {"program": "std/standard", "inputs": {"dither_intensity": 0}},
        },
    }
    if kind == "warden":
        sc["programs"] = {"signal_robe": {"source": SIGNAL_ROBE_SLANG}}
    return sc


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
    argv = sys.argv[1:]
    if "--pack" in argv:
        pi = argv.index("--pack")
        prof = argv[pi + 1] if len(argv) > pi + 1 and not argv[pi + 1].startswith("--") else "final"
        dst_dir = OUT / f"strips_{prof}"
        if "--dst" in argv:
            di = argv.index("--dst")
            dst_dir = Path(argv[di + 1])
        only = [a for a in argv if a in KINDS] or list(KINDS)
        for k in only:
            p = pack(k, OUT / f"fig_{k}_{prof}", dst_dir / f"fig_{k}.png")
            print(f"PACK {p} {p.stat().st_size} bytes")
    else:
        only = [a for a in argv if a in KINDS] or list(KINDS)
        for k in only:
            print(write(f"fig_{k}", build_scene(k)))
