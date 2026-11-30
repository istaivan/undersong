"""Short vork previs scenes for Undersong v0.50 (19:1x PT passes).

Builds small scene JSON for plates 05 (Strata), 06 (Hush), 08 (Last Cadence),
an alternate title-backdrop angle, and a figure close-up sanity check.
All geometry from vk.py / figures.py primitives; house palette; previs-first.
    python scene_previs2.py   -> scenes/{plate05,plate06,plate08,title_alt,fig_close}.json
"""
from __future__ import annotations
import math
from vk import (AMBER, BONE, CYAN, MAG, VERD, box, camera, cyl, env, glow,
                instanced, light, mat, quat_y, scene, sphere, torus, write)
from figures import robed, construct


def plate05(res=(1280, 720)):
    amber_m = mat([0.55, 0.38, 0.16], rough=0.8, spec=0.3)
    verd_m = mat([0.10, 0.36, 0.30], rough=0.5, metal=0.4, spec=0.4)
    dark_m = mat([0.05, 0.03, 0.07], rough=0.6, spec=0.3)
    stair_m = mat([0.05, 0.05, 0.07], rough=0.8, spec=0.3)
    nodes = [env([0.02, 0.018, 0.035], 1.0)]
    # three strata slabs (cutaway bands), slight offsets for depth
    nodes.append(box([26, 3.2, 14], amber_m, (0, 5.6, -6)))
    nodes.append(box([26, 3.0, 14], verd_m, (0, 2.55, -5.2)))
    nodes.append(box([26, 4.2, 14], dark_m, (0, -1.1, -4.4)))
    # glowing seams between bands + magenta vein in the dark band
    nodes.append(box([26, 0.12, 0.12], glow(BONE, 18.0), (0, 4.05, 1.9)))
    nodes.append(box([26, 0.12, 0.12], glow(VERD, 14.0), (0, 1.0, 2.7)))
    nodes.append(box([26, 0.10, 0.10], glow(MAG, 22.0), (0, -1.4, 3.1)))
    nodes.append(box([26, 0.08, 0.10], glow(CYAN, 12.0), (0, -0.6, 3.1)))
    # descending stair zig-zag in front of the bands
    for k in range(14):
        x = -7.5 + k * 1.05
        y = 6.8 - k * 0.72
        nodes.append(box([1.1, 0.28, 3.2], stair_m, (x, y, 3.0)))
        nodes.append(cyl(0.07, 1.6, stair_m, (x, y - 0.9, 4.4), seg=8))
    # a small robed figure mid-stair for scale
    nodes.append({"type": "node", "name": "climber", "translation": [1.2, 1.55, 3.0],
                  "rotation": {"euler": [0, -0.5, 0]}, "scale": [0.8, 0.8, 0.8],
                  "children": robed()})
    # warm key + cool fill
    nodes.append(light("point", [6, 9, 10], energy=4000, color=[1.0, 0.78, 0.45], radius=2.0))
    nodes.append(light("point", [-8, 2, 10], energy=1800, color=[0.55, 0.85, 0.8], radius=2.0))
    nodes.append(light("point", [0, -2, 8], energy=1200, color=[0.95, 0.3, 0.55], radius=1.5))
    nodes.append(camera([0, 2.6, 19], [0, 2.4, 0], lens=40.0))
    return scene(nodes, res=res, background=[0.008, 0.007, 0.016], bloom=True, look="film", exposure=0.35)


def plate06(res=(1280, 720)):
    wall = mat([0.04, 0.04, 0.06], rough=0.7, spec=0.3)
    floor_m = mat([0.05, 0.05, 0.07], rough=0.5, spec=0.4)
    nodes = [env([0.012, 0.012, 0.028], 1.0)]
    nodes.append(cyl(16, 0.4, floor_m, (0, -0.2, 0), seg=48))
    nodes.append(box([30, 14, 1.0], wall, (0, 7, -7)))
    # magenta / cyan signal lines on the wall (horizontal + vertical ticks)
    for y, c, lum in ((9.5, MAG, 20.0), (7.5, CYAN, 12.0), (5.5, MAG, 16.0), (3.5, MAG, 10.0)):
        nodes.append(box([28, 0.09, 0.06], glow(c, lum), (0, y, -6.4)))
    for x in (-10, -6, -2, 2, 6, 10):
        nodes.append(box([0.09, 10, 0.06], glow(MAG, 8.0), (x, 6.5, -6.4)))
    # cold machine choir: two rows of constructs
    for i, x in enumerate((-6.0, -3.0, 0.0, 3.0, 6.0)):
        nodes.append({"type": "node", "name": f"hush_f{i}", "translation": [x, 0, 0.5],
                      "rotation": {"euler": [0, x * -0.04, 0]}, "scale": [1.15, 1.15, 1.15],
                      "children": construct()})
    for i, x in enumerate((-4.5, -1.5, 1.5, 4.5)):
        nodes.append({"type": "node", "name": f"hush_b{i}", "translation": [x, 0, -3.2],
                      "rotation": {"euler": [0, 0.15 if i % 2 else -0.15, 0]},
                      "scale": [1.3, 1.3, 1.3], "children": construct()})
    nodes.append(light("point", [0, 6, 8], energy=2600, color=[0.75, 0.85, 1.0], radius=2.0))
    nodes.append(light("point", [0, 2, -4], energy=3000, color=[0.95, 0.25, 0.55], radius=2.0))
    nodes.append(light("point", [-9, 4, 4], energy=1200, color=[0.35, 0.85, 0.9], radius=1.5))
    nodes.append(camera([0, 2.6, 12.5], [0, 2.0, 0], lens=42.0))
    return scene(nodes, res=res, background=[0.007, 0.006, 0.015], bloom=True, look="film", exposure=0.35)


def plate08(res=(1280, 720)):
    floor_m = mat([0.05, 0.05, 0.07], rough=0.6, spec=0.4)
    nodes = [env([0.03, 0.028, 0.05], 1.0)]
    nodes.append(cyl(15, 0.4, floor_m, (0, -0.2, 0), seg=48))
    # central beam (nested translucent glow cylinders)
    for rad, op, lum in ((1.6, 0.02, 3.0), (0.9, 0.03, 5.0), (0.45, 0.05, 8.0)):
        nodes.append(cyl(rad, 26, glow(AMBER, lum, opacity=op), (0, 10, 0), seg=24))
    nodes.append(sphere(0.7, glow(AMBER, 90.0), (0, 1.2, 0), seg=20, rings=10))
    nodes.append(torus(3.2, 0.06, glow(AMBER, 20.0), (0, 0.1, 0), seg=72, rings=6))
    nodes.append(torus(4.6, 0.04, glow(BONE, 10.0), (0, 0.1, 0), seg=72, rings=6))
    # lanterns spiralling up the beam
    T, Q, S = [], [], []
    for k in range(42):
        t = k / 41
        a = 0.4 + 2 * math.pi * 2.4 * t
        r = 2.2 + 3.8 * t
        y = 0.6 + 13.5 * t
        T.append([r * math.cos(a), y, r * math.sin(a)])
        Q.append(quat_y(-a))
        S.append([1, 1, 1])
    nodes.append(instanced({"std": "sphere", "radius": 0.22, "segments": 12, "rings": 6},
                           glow(AMBER, 55.0), T, Q, S, name="lanterns_up"))
    # a ring of small robed figures below, looking up
    robe = mat([0.05, 0.05, 0.07], rough=0.85, spec=0.25)
    robe2 = mat([0.09, 0.08, 0.11], rough=0.8, spec=0.25)
    dark = mat([0.02, 0.02, 0.03], rough=0.9, spec=0.2)
    for i in range(7):
        a = 2 * math.pi * i / 7 + 0.25
        x, z = 4.6 * math.cos(a), 4.6 * math.sin(a)
        yaw = -a + math.pi / 2
        nodes.append({"type": "node", "name": f"watcher_{i}", "translation": [x, 0, z],
                      "rotation": {"euler": [0, yaw, 0]}, "scale": [0.9, 0.9, 0.9],
                      "children": robed(robe, robe2, dark)})
    nodes.append(light("point", [0, 3, 0], energy=6000, color=[1.0, 0.74, 0.36], radius=1.5))
    nodes.append(light("point", [0, 14, 0], energy=5000, color=[1.0, 0.85, 0.6], radius=3.0))
    nodes.append(camera([0, 3.4, 15.5], [0, 5.2, 0], lens=36.0))
    return scene(nodes, res=res, background=[0.03, 0.028, 0.05], bloom=True, look="film", exposure=0.4)


def title_alt(res=(1280, 720)):
    """Alternate angle on the shipped title scene: low at the deep floor, looking up the beam."""
    import scene_title
    sc = scene_title.build(res=res)
    for nd in sc["nodes"]:
        if nd.get("type") == "camera":
            nd["translation"] = [10, -52, 16]
            nd["target"] = [0, 10, 0]
            nd["material"]["inputs"]["lens"] = 20.0
    sc["render"]["resolution"] = list(res)
    return sc


def fig_close(res=(1280, 720)):
    """Figure close-up: robed cantor + construct shoulder-to-shoulder, perspective camera."""
    nodes = [env([0.03, 0.028, 0.05], 1.0)]
    nodes.append({"type": "node", "name": "close_robed", "translation": [-0.65, 0, 0],
                  "rotation": {"euler": [0, 0.35, 0]}, "scale": [1.25, 1.25, 1.25],
                  "children": robed()})
    nodes.append({"type": "node", "name": "close_construct", "translation": [0.85, 0, -0.4],
                  "rotation": {"euler": [0, -0.3, 0]}, "scale": [0.62, 0.62, 0.62],
                  "children": construct()})
    nodes.append(cyl(8, 0.3, mat([0.06, 0.06, 0.08], rough=0.7, spec=0.3), (0, -0.15, 0), seg=32))
    nodes.append(light("point", [-2.5, 3.5, 4], energy=900, color=[1.0, 0.8, 0.5], radius=1.0))
    nodes.append(light("point", [3, 2, 3], energy=500, color=[0.7, 0.85, 1.0], radius=1.0))
    nodes.append(light("point", [0, 2.5, -3], energy=700, color=[0.95, 0.3, 0.55], radius=1.0))
    nodes.append(camera([0, 1.7, 4.2], [0.1, 1.4, 0], lens=55.0))
    return scene(nodes, res=res, background=[0.02, 0.018, 0.035], bloom=True, look="film", exposure=0.3)


if __name__ == "__main__":
    print(write("plate05", plate05()))
    print(write("plate06", plate06()))
    print(write("plate08", plate08()))
    print(write("title_alt", title_alt()))
    print(write("fig_close", fig_close()))
