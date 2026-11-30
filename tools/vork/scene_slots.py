"""NEW rationalised backdrops (sit ALONGSIDE shipped plates; nothing replaced):
  codex  Hush machine-choir flanking the Codex lectern  -> live/assets/art/vork_codex.webp (drawCodex)
  shop   Town shop interior at lamp-light               -> live/assets/art/vork_shop.webp  (drawShop)
  win    Dawn release, lanterns let go (eye-level)      -> live/assets/art/vork_win.webp   (drawEnd win)

MUSIC SEEDS (live/data/music_map.json + live/src/lore.js; sections drive counts/colours below):
  codex <- Movement 3 Signal (strata 19-27, eldest tongues; chord tongue holds 27, the First Choir)
           + s086 "Memory Hole" (Eb minor, 88.3 bpm; Chronicle: "The forgetting"). 6 sections A-F ->
           6 choir constructs; wall tracery bars = the 6 sections (width ~ duration, colour by beh:
           march=cyan, charge=magenta, drift=amber); climax = s.B (wild_hunt/charge, Eb major, e=1.0)
           is the brightest magenta bar; s.F (selkie/drift, e=0) = the amber orb over the open book.
  shop  <- Movement 1 Hearthstone / the Town; pakai "the Age of Markets" (strata 1-3)
           + s008 "(Well I Guess) Maybe I'll Bribe Her With Some Fruit" (D major, 148.1 bpm; Chronicle:
           "The grammar of wanting" - bargain, offer fruit). Climax s.A (sidhe/swarm, dens=1.0) = the
           dense fruit piles; s.B (siren/lure, e=0, br=1.0) = the single bright lure-lantern.
  win   <- bridge "ThatJam2" (the Breaking) s.D (selkie/drift, A major, e=0: the chord lets go, after
           the s.C wild_hunt/charge climax in F minor) cross-keyed to s119 "Dawn Prowl" (F major,
           selkie/drift). Dawn Prowl's 6 sections = 6 lantern height bands, lanterns per band ~ dens
           (s.E climax dens=1.0 crowds the rail, s.F drift thins into the high sky).

SLOT GEOMETRY (live/src/ui.js, VW=1280 VH=720 so 1280x720 maps 1:1):
  drawShop  panel(260,90,760,540)   -> backdrop reads in left/right 20% + top/bottom ~12% margins.
  drawCodex panel(120,60,1040,600)  -> margins only ~9% sides, ~8% top/bottom: edge glow matters.
  drawEnd   panel(240,120,800,480) + backdrop dim 0.6 -> keep cantors low, lanterns high/side.
Fix recipe vs the failed previs in docs/ART.md (edge-clipping / blocked light / washed palette):
  camera back + longer lens, subjects inset; centre aisle clear with the light IN it; no flood or
  white light (small tinted points only, near-black indigo env); figure emission dimmed; glow thin
  and dim (lum 2-6); saturated brand materials only (pale brown/grey washes out under std/agx).
Gate every render with quality.py; PASS + eyes before std/final. Render ONLY via render.py.
    python scene_slots.py   -> scenes/{codex,shop,win}.json
"""
from __future__ import annotations
import json, math, random
from pathlib import Path
from vk import (AMBER, BONE, CYAN, MAG, VERD, box, camera, cone, cyl, env, euler, glow,
                instanced, light, mat, scene, sphere, write)
from figures import construct, robed

MAP = json.loads((Path(__file__).resolve().parents[2] / "live" / "data" / "music_map.json").read_text(encoding="utf-8"))
TRACKS = {t["id"]: t for t in MAP["tracks"]}
BEH_COL = {"march": CYAN, "charge": MAG, "drift": AMBER, "swarm": AMBER, "lure": BONE,
           "circle": VERD, "dance": VERD, "guard": MAG, "herd": VERD, "flee": CYAN, "flit": CYAN, "ambush": MAG}


def dim(nodes, scale):
    for nd in nodes:
        for m in nd.get("materials", []):
            i = m.get("inputs", {})
            if "emission_luminance" in i:
                i["emission_luminance"] = round(i["emission_luminance"] * scale, 3)
        dim(nd.get("children", []), scale)
    return nodes


def sections(tid):
    t = TRACKS[tid]
    return t, t["sections"], t["sections"][t["climax"]]


def choir_member(x, z, yaw, s=1.0, name="hush"):
    return {"type": "node", "name": name, "translation": [x, 0, z],
            "rotation": {"euler": [0, yaw, 0]}, "scale": [s, s, s],
            "children": dim(construct(), 0.18)}


def codex(res=(1280, 720)):
    # s086 Memory Hole: secs A golem/march(28.3s) B CLIMAX wild_hunt/charge(18.0s) C golem/march(15.8s)
    # D+E wild_hunt/charge(14.0+18.9s) F selkie/drift(16.1s). 6 sections -> 6 constructs, 6 tracery
    # bars (width ~ section duration, climax B brightest), 6 glowing lines across the open pages.
    t, secs, clim = sections("s086")
    wall = mat([0.022, 0.022, 0.038], rough=0.85, spec=0.2)
    floor_m = mat([0.028, 0.028, 0.042], rough=0.42, spec=0.5)
    ped = mat([0.05, 0.045, 0.07], rough=0.6, spec=0.3)
    page = mat(BONE, rough=0.85, spec=0.15)
    nodes = [env([0.008, 0.008, 0.018], 1.0)]
    nodes.append(cyl(20, 0.4, floor_m, (0, -0.2, 0), seg=48))
    nodes.append(box([36, 17, 1.0], wall, (0, 7.5, -10)))
    tot = t["dur"]
    x = -8.5
    for i, s in enumerate(secs):
        w = 17.0 * (s["t1"] - s["t0"]) / tot - 0.35
        col = BEH_COL.get(s["beh"], MAG)
        lum = 5.0 if s is clim else (2.0 + 2.2 * s["e"])
        nodes.append(box([w, 0.06, 0.05], glow(col, lum), (x + w / 2, 8.9 - (i % 3) * 1.35, -9.4)))
        x += w + 0.35
    for gx in range(-7, 8, 2):
        nodes.append(box([0.045, 0.02, 9], glow(CYAN, 1.8), (gx, 0.02, -1.5)))
    for gz in (-5, -3, -1, 1, 3):
        nodes.append(box([15, 0.02, 0.045], glow(CYAN, 1.5), (0, 0.02, gz)))
    # one construct per section, flanking a clear central aisle; outermost pair sits in the
    # drawCodex side margins so the masks frame the panel in-game.
    spots = ((-3.0, 0.4, 1.0), (3.0, 0.4, 1.0), (-6.1, -0.8, 1.05), (6.1, -0.8, 1.05),
             (-4.3, -3.8, 1.15), (4.3, -3.8, 1.15))
    for i, (cx, cz, cs) in enumerate(spots[:len(secs)]):
        nodes.append(choir_member(cx, cz, -cx * 0.05, cs, f"hush_{secs[i]['label']}"))
    nodes.append(box([1.5, 1.35, 1.1], ped, (0, 0.68, -1.6)))
    nodes.append(box([2.9, 0.10, 1.2], ped, (0, 1.40, -1.6)))
    for sx in (-1, 1):
        nodes.append(box([1.30, 1.55, 0.06], page, (sx * 0.62, 2.18, -1.62), euler(-0.16, -sx * 0.38, 0)))
        half = secs[:3] if sx < 0 else secs[3:]
        for k, s in enumerate(half):   # 6 section-lines over the two leaves, colour by beh
            nodes.append(box([0.95, 0.055, 0.03], glow(BEH_COL.get(s["beh"], AMBER), 3.4 if s is clim else 2.6),
                             (sx * 0.60, 2.52 - k * 0.34, -1.47), euler(-0.16, -sx * 0.38, 0)))
        nodes.append(cyl(0.05, 0.42, page, (sx * 1.62, 1.62, -1.35), seg=10))
        nodes.append(sphere(0.085, glow(AMBER, 9.0), (sx * 1.62, 1.89, -1.35), seg=10, rings=6))
    # F (selkie/drift, e=0): what drifts free of the hole - a faint thread and the orb.
    nodes.append(cyl(0.16, 3.2, glow(AMBER, 1.2, opacity=0.035), (0, 4.4, -1.7), seg=20))
    nodes.append(sphere(0.20, glow(AMBER, 7.0), (0, 3.35, -1.65), seg=16, rings=8))
    nodes.append(light("point", [0, 2.6, 0.4], energy=560, color=[1.0, 0.72, 0.38], radius=0.6))
    nodes.append(light("point", [0, 7, 9], energy=1150, color=[0.62, 0.76, 0.92], radius=2.0))
    for sx in (-1, 1):
        nodes.append(light("point", [sx * 8.5, 3.2, -1.5], energy=420, color=[0.9, 0.22, 0.52], radius=1.5))
    nodes.append(camera([0, 2.8, 16.5], [0, 1.95, -1], lens=48.0))
    return scene(nodes, res=res, background=[0.006, 0.005, 0.013], bloom=True, look="film", exposure=0.0)


def shop(res=(1280, 720)):
    # s008 Bribe Her With Some Fruit: A CLIMAX sidhe/swarm dens=1.0 (16.6s), B siren/lure e=0 br=1.0.
    # Margin-weighted for drawShop's panel(260,90,760,540): keeper + fruit piles in the side
    # margins, lanterns across the top margin, counter along the bottom; ink room (a brand
    # colour) so saturated amber/verdigris wares carry the palette - never the v1 brown wash.
    t, secs, clim = sections("s008")
    wall = mat([0.020, 0.018, 0.032], rough=0.9, spec=0.15)
    wood = mat([0.13, 0.075, 0.035], rough=0.8, spec=0.2)
    wood2 = mat([0.06, 0.035, 0.018], rough=0.85, spec=0.15)
    gold = mat([0.55, 0.36, 0.10], rough=0.32, metal=0.9, spec=0.6)
    amber_m, verd_m, bone_m = mat(AMBER, rough=0.5, spec=0.3), mat(VERD, rough=0.5, metal=0.2, spec=0.35), mat(BONE, rough=0.7, spec=0.25)
    nodes = [env([0.010, 0.009, 0.018], 1.0)]
    nodes.append(box([34, 0.4, 22], wood2, (0, -0.2, 0)))
    nodes.append(box([34, 15, 1.0], wall, (0, 7.0, -8)))
    nodes.append(box([24, 5.2, 0.15], mat([0.040, 0.145, 0.12], rough=0.6, metal=0.3, spec=0.3), (0, 4.6, -7.85)))
    # two shelf tiers = the track's two sections; tier A crowded (swarm), tier B sparse (lure)
    rng = random.Random(8)
    for si, sy in enumerate((3.4, 5.3)):
        nodes.append(box([23, 0.14, 1.1], wood, (0, sy, -7.2)))
        n = 22 if secs[si] is clim else 7
        for k in range(n):
            x = -10.5 + 21.0 * k / max(1, n - 1) + rng.uniform(-0.25, 0.25)
            m = [amber_m, verd_m, bone_m, gold][(k + si) % 4]
            if k % 3 == 0:
                nodes.append(cyl(0.24, 0.58, m, (x, sy + 0.36, -7.2), seg=14))
            elif k % 3 == 1:
                nodes.append(sphere(0.28, m, (x, sy + 0.35, -7.2), seg=14, rings=8))
            else:
                nodes.append(cone(0.26, 0.52, m, (x, sy + 0.33, -7.2), seg=14))
    # the fruit itself: dense amber/verd piles in both side margins (climax dens=1.0)
    fruit_a, fruit_v = [], []
    for sx in (-1, 1):
        for k in range(round(46 * clim["dens"])):
            p = [sx * rng.uniform(6.4, 9.6), 1.35 + rng.random() ** 2 * 1.5, rng.uniform(-4.4, -1.6)]
            (fruit_v if k % 5 == 2 else fruit_a).append(p)
    nodes.append(instanced({"std": "sphere", "radius": 0.21, "segments": 12, "rings": 6}, amber_m, fruit_a, name="fruit_amber"))
    nodes.append(instanced({"std": "sphere", "radius": 0.19, "segments": 12, "rings": 6}, verd_m, fruit_v, name="fruit_verd"))
    for sx in (-1, 1):   # crates the piles spill from
        nodes.append(box([3.6, 1.1, 3.2], wood2, (sx * 8.0, 0.55, -3.0), euler(0, sx * 0.12, 0)))
    # counter along the bottom margin, bell + scrolls + the offered fruit
    nodes.append(box([24, 1.15, 2.2], wood, (0, 0.58, -2.2)))
    nodes.append(box([24.4, 0.12, 2.5], wood2, (0, 1.2, -2.2)))
    nodes.append(cone(0.34, 0.5, gold, (4.8, 1.5, -2.0), seg=20))
    nodes.append(sphere(0.09, gold, (4.8, 1.82, -2.0), seg=10, rings=6))
    for k in range(3):
        nodes.append(cyl(0.09, 1.15, bone_m, (-3.4 + k * 0.28, 1.35, -2.1), euler(0, 0, math.pi / 2), seg=10))
    # hanging lanterns in the top margin; ONE bright bone lure-lantern (s.B siren/lure, br=1.0)
    for x in (-8.5, -4.6, 4.6, 8.5):
        nodes.append(cyl(0.022, 1.6, wood2, (x, 7.2, -2.8), seg=6))
        nodes.append(sphere(0.27, glow(AMBER, 4.6), (x, 6.3, -2.8), seg=14, rings=8))
        nodes.append(light("point", [x, 6.1, -2.3], energy=120, color=[1.0, 0.72, 0.38], radius=0.3))
    nodes.append(sphere(0.34, glow(BONE, 5.5), (0, 6.35, -3.0), seg=16, rings=8))
    nodes.append(light("point", [0, 6.1, -2.4], energy=180, color=[1.0, 0.92, 0.75], radius=0.5))
    # shop sign at centre (behind the panel in-game; keeps the probe's centre honest)
    nodes.append(box([2.6, 1.2, 0.08], bone_m, (0, 4.4, -5.4)))
    for dx, c in ((-0.75, AMBER), (0.0, VERD), (0.75, MAG)):
        nodes.append(sphere(0.15, glow(c, 4.2), (dx, 4.4, -5.3), seg=12, rings=6))
    # the keeper, large in the LEFT margin, an amber fruit held out at hand height
    robe = mat([0.34, 0.19, 0.09], rough=0.85, spec=0.25)
    robe2 = mat([0.22, 0.12, 0.06], rough=0.8, spec=0.25)
    dark = mat([0.04, 0.03, 0.03], rough=0.9, spec=0.2)
    nodes.append({"type": "node", "name": "keeper", "translation": [-6.9, 0, 0.6],
                  "rotation": {"euler": [0, 0.5, 0]}, "scale": [1.45, 1.45, 1.45],
                  "children": robed(robe, robe2, dark)})
    nodes.append(sphere(0.24, glow(AMBER, 3.8), (-6.35, 1.55, 1.15), seg=14, rings=8))
    nodes.append(light("point", [-6.6, 2.2, 2.2], energy=300, color=[1.0, 0.74, 0.40], radius=0.6))
    nodes.append(light("point", [0, 5.4, 1.5], energy=1050, color=[1.0, 0.74, 0.40], radius=2.0))
    nodes.append(light("point", [8, 3, 3], energy=300, color=[0.42, 0.80, 0.70], radius=1.5))
    nodes.append(camera([0, 2.7, 17], [0, 2.4, -2], lens=42.0))
    return scene(nodes, res=res, background=[0.008, 0.006, 0.012], bloom=True, look="film", exposure=0.0)


def win(res=(1280, 720)):
    # Bridge ThatJam2 s.D (selkie/drift, A major, e=0) + s119 Dawn Prowl (F major): its 6 sections
    # stack as lantern bands, count ~ dens - A 0.00 B 0.34 C 0.07 D 0.22 E CLIMAX 1.00 F 0.55(drift).
    # Low small sun (the resolved chord), dawn glow hugging the horizon so the sky stays ink;
    # cantors in the drawEnd bottom margin, lanterns drifting into the top/side margins.
    t, secs, clim = sections("s119")
    terrace = mat([0.03, 0.03, 0.045], rough=0.7, spec=0.3)
    nodes = [env([0.010, 0.009, 0.020], 1.0)]
    nodes.append(box([70, 34, 0.5], mat([0.012, 0.011, 0.024], rough=1.0, spec=0.0), (0, 10, -26.5)))
    # dawn: three low, dim horizon washes (not full-frame bands) + a small sun with a faint halo
    nodes.append(box([70, 1.6, 0.4], mat([0.050, 0.15, 0.125], rough=1.0, spec=0.0), (0, 6.3, -26)))
    nodes.append(box([70, 2.6, 0.4], mat([0.20, 0.13, 0.065], rough=1.0, spec=0.0), (0, 4.1, -26)))
    nodes.append(sphere(1.9, glow(AMBER, 1.1, opacity=0.05), (0, 4.9, -23.5), seg=24, rings=12))
    nodes.append(sphere(0.68, glow(AMBER, 3.0), (0, 4.9, -23), seg=24, rings=12))
    nodes.append(box([26, 1.0, 10], terrace, (0, -0.5, -2)))
    nodes.append(box([20, 0.35, 0.5], terrace, (0, 1.05, -6.2)))
    for x in range(-9, 10, 2):
        nodes.append(cyl(0.09, 1.1, terrace, (x, 0.5, -6.2), seg=8))
    robe = mat([0.026, 0.024, 0.040], rough=0.9, spec=0.25)
    robe2 = mat([0.055, 0.045, 0.065], rough=0.85, spec=0.25)
    dark = mat([0.012, 0.012, 0.018], rough=0.95, spec=0.1)
    for i, x in enumerate((-5.6, -2.8, 0.0, 2.8, 5.6)):
        nodes.append({"type": "node", "name": f"cantor_{i}", "translation": [x, 0, -4.6],
                      "rotation": {"euler": [0, math.pi + x * 0.03, 0]}, "scale": [1.1, 1.1, 1.1],
                      "children": robed(robe, robe2, dark)})
        nodes.append(sphere(0.17, glow(AMBER, 4.0), (x, 1.35, -4.1), seg=12, rings=6))  # hand lanterns
    rng = random.Random(119)
    TA, TV = [], []
    for bi, s in enumerate(secs):          # one height band per section, count ~ dens
        n = round(3 + 15 * s["dens"])
        for k in range(n):
            y = 2.0 + bi * 1.25 + rng.uniform(-0.35, 0.35)
            spread = 2.2 + bi * 0.85        # higher bands drift wider (s.F selkie/drift)
            p = [rng.uniform(-spread, spread), y, -4.8 - bi * 0.7 + rng.uniform(-0.6, 0.6)]
            (TV if (bi + k) % 9 == 4 else TA).append(p)
    nodes.append(instanced({"std": "sphere", "radius": 0.24, "segments": 12, "rings": 6},
                           glow(AMBER, 3.6), TA[::2], name="lanterns_lg"))
    nodes.append(instanced({"std": "sphere", "radius": 0.17, "segments": 12, "rings": 6},
                           glow(AMBER, 3.2), TA[1::2], name="lanterns_sm"))
    nodes.append(instanced({"std": "sphere", "radius": 0.19, "segments": 12, "rings": 6},
                           glow(VERD, 2.2), TV, name="lanterns_verd"))
    nodes.append(light("sun", [0, 7, -20], [0, 2, 4], energy=4.5, color=[1.0, 0.76, 0.42], angle=0.05))
    nodes.append(light("point", [0, 3.8, -7], energy=950, color=[1.0, 0.78, 0.45], radius=2.0))
    nodes.append(light("point", [0, 2.5, 8], energy=200, color=[0.55, 0.70, 0.85], radius=2.0))
    nodes.append(camera([0, 2.5, 12.5], [0, 3.0, -4], lens=44.0))
    return scene(nodes, res=res, background=[0.010, 0.009, 0.020], bloom=True, look="film", exposure=0.0)


if __name__ == "__main__":
    print(write("codex", codex()))
    print(write("shop", shop()))
    print(write("win", win()))
