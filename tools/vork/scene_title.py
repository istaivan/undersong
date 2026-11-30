"""title_backdrop: a vast cavern-cathedral seen from a high gallery; an amber shaft from an oculus,
a stair spiralling down a well, the three strata (limestone, verdigris, basalt) banded down the walls,
and a faint magenta signal glow far below. Writes scenes/title.json."""
from __future__ import annotations

import math

from vk import (AMBER, BONE, INK, MAG, VERD, CYAN, box, camera, cyl, env, glow, instanced, light, mat,
                quat_euler, quat_y, revolve, scene, sphere, torus, write)


def align_y_to(d):
    """Quaternion turning +Y onto unit vector d."""
    x, y, z = d
    n = math.sqrt(x * x + y * y + z * z)
    x, y, z = x / n, y / n, z / n
    ax, ay, az = z, 0.0, -x            # +Y cross d
    s = math.sqrt(ax * ax + az * az)
    ang = math.acos(max(-1, min(1, y)))
    if s < 1e-9:
        return [0, 0, 0, 1]
    ax, az = ax / s, az / s
    return [ax * math.sin(ang / 2), 0.0, az * math.sin(ang / 2), math.cos(ang / 2)]


def build(res=(1920, 1080)):
    lime = mat([0.62, 0.50, 0.36], rough=0.85)
    lime_dark = mat([0.38, 0.29, 0.20], rough=0.9)
    verd = mat([0.10, 0.36, 0.30], rough=0.45, metal=0.55)
    copper = mat([0.45, 0.22, 0.10], rough=0.4, metal=0.9)
    basalt = mat([0.025, 0.022, 0.03], rough=0.55)
    stair = mat([0.55, 0.44, 0.32], rough=0.8)
    nodes = [env([0.022, 0.02, 0.045], 1.0)]

    # the well: outer wall in three strata bands (viewed from inside)
    R = 40.0
    # open tubes (vork's cylinder is capped at both ends; a revolve with no radius-0 end stays open)
    nodes += [revolve([[R, -6], [R, 40]], lime, seg=96), revolve([[R, -30], [R, -6]], verd, seg=96),
              revolve([[R, -60], [R, -30]], basalt, seg=96)]
    # stratum seams: thin bright-ish rings at the boundaries
    nodes += [torus(R - 0.4, 0.5, lime_dark, (0, -6, 0), seg=128), torus(R - 0.4, 0.5, copper, (0, -30, 0), seg=128)]
    # the ceiling with an oculus
    nodes.append(revolve([[5.5, 40], [R + 1, 40]], lime_dark, seg=64))
    nodes.append(torus(5.6, 0.6, lime, (0, 40, 0)))
    # the deep floor
    nodes.append(cyl(R, 1, basalt, (0, -60.5, 0), seg=96))

    # ring of cathedral columns, banded like the wall
    cols = 18
    for i in range(cols):
        a = 2 * math.pi * i / cols
        x, z = (R - 3.5) * math.cos(a), (R - 3.5) * math.sin(a)
        nodes += [cyl(1.3, 46, lime, (x, 17, z), seg=20), cyl(1.25, 24, copper, (x, -18, z), seg=20),
                  cyl(1.3, 30, basalt, (x, -45, z), seg=20)]
        nodes += [cyl(1.8, 1.0, lime_dark, (x, 39.4, z), seg=20), cyl(1.8, 1.0, lime_dark, (x, -5.5, z), seg=20)]
        # signal circuitry running down the basalt columns
        nodes.append(box([0.08, 28, 0.08], glow(MAG if i % 2 else CYAN, 6.0),
                         (x * 0.965, -45, z * 0.965)))
    # pointed ribs between columns near the ceiling (arches as torus segments approximated by tilted boxes)
    for i in range(cols):
        a0, a1 = 2 * math.pi * i / cols, 2 * math.pi * (i + 1) / cols
        am = (a0 + a1) / 2
        rr = R - 3.5
        for side, aa in ((0, a0), (1, a1)):
            x0, z0 = rr * math.cos(aa), rr * math.sin(aa)
            xm, zm = rr * math.cos(am), rr * math.sin(am)
            cx, cz = (x0 + xm) / 2, (z0 + zm) / 2
            dx, dz = xm - x0, zm - z0
            L = math.hypot(dx, dz)
            yaw = math.atan2(-dz, dx)
            tilt = 0.6 if side == 0 else -0.6
            nodes.append(box([L * 1.1, 0.8, 0.9], lime_dark, (cx, 37.0, cz), {"euler": [0, yaw, tilt]}))

    # the spiral stair down the well: steps on a helix hugging the wall
    steps, turns = 520, 3.0
    top, bottom = 14.0, -58.0
    T, Q, S = [], [], []
    for k in range(steps):
        t = k / (steps - 1)
        a = 0.9 + 2 * math.pi * turns * t
        y = top + (bottom - top) * t
        r = R - 8.5
        T.append([r * math.cos(a), y, r * math.sin(a)])
        Q.append(quat_y(-a))
        S.append([1, 1, 1])
    nodes.append(instanced({"std": "box", "size": [4.6, 0.35, 1.45]}, stair, T, Q, S, name="steps"))
    # the stair's stringer wall under the steps (a thick helical band, as many stacked slabs)
    T2 = [[t[0], t[1] - 0.9, t[2]] for t in T]
    nodes.append(instanced({"std": "box", "size": [4.6, 1.6, 1.6]}, lime_dark, T2, Q, S, name="stringer"))
    # lanterns on the inner edge, every 13 steps: the path down
    LT = []
    for k in range(0, steps, 22):
        t = k / (steps - 1)
        a = 0.9 + 2 * math.pi * turns * t
        y = top + (bottom - top) * t
        r = R - 11.0
        LT.append([r * math.cos(a), y + 0.9, r * math.sin(a)])
    deep = [p for p in LT if p[1] < -30]
    warm = [p for p in LT if p[1] >= -30]
    nodes.append(instanced({"std": "sphere", "radius": 0.28, "segments": 12, "rings": 6}, glow(AMBER, 60.0), warm,
                           name="lanterns"))
    nodes.append(instanced({"std": "sphere", "radius": 0.22, "segments": 12, "rings": 6}, glow(MAG, 40.0), deep,
                           name="signal_lamps"))
    for p in warm[::3]:
        nodes.append(light("point", p, energy=700, color=[1.0, 0.72, 0.38], radius=0.3))

    # the signal glow far below: concentric rings and a radiating lattice on the deep floor
    for rr, c in ((3, MAG), (6.5, CYAN), (10.5, MAG), (15, MAG), (21, CYAN)):
        nodes.append(torus(rr, 0.14, glow(c, 30.0), (0, -59.85, 0), seg=128, rings=6))
    for i in range(16):
        a = 2 * math.pi * i / 16
        nodes.append(box([30, 0.05, 0.12], glow(MAG, 14.0), (15 * math.cos(a), -59.95, 15 * math.sin(a)),
                         {"euler": [0, -a, 0]}))
    nodes.append(light("point", [0, -56, 0], energy=22000, color=[0.95, 0.25, 0.55], radius=2))

    # the shaft: a sun through the oculus, plus a visible fake beam (nested translucent glowing cylinders)
    sun_from = [6.0, 60.0, -9.0]
    d = [-sun_from[0], -sun_from[1], -sun_from[2]]
    nodes.append(light("sun", sun_from, [0, 0, 0], energy=14.0, color=[1.0, 0.78, 0.45], angle=0.02))
    up = [-v for v in d]
    q = align_y_to(up)
    n = math.sqrt(sum(v * v for v in d))
    u = [v / n for v in d]
    L = 101.0
    mid = [0 + u[0] * L / 2 * 0.98, 40 + u[1] * L / 2 * 0.98, 0 + u[2] * L / 2 * 0.98]
    for rad, op, lum in ((3.4, 0.016, 2.5), (2.3, 0.022, 3.5), (1.3, 0.03, 5.0)):
        nodes.append(cyl(rad, L, glow(AMBER, lum, opacity=op), mid, q, seg=32))

    # the high gallery: a balustrade in the foreground, candles on the rail
    gy = 16.0
    nodes.append(box([40, 1.0, 8], basalt, (0, gy - 0.5, 28)))
    nodes.append(box([40, 0.5, 0.9], lime_dark, (0, gy + 2.4, 24.0)))
    nodes.append(box([40, 0.6, 1.1], lime_dark, (0, gy + 0.3, 24.0)))
    bal = [[x * 0.7, gy + 1.35, 24.0] for x in range(-28, 29)]
    nodes.append(instanced({"std": "cylinder", "radius": 0.16, "height": 1.8, "segments": 10}, lime, bal,
                           name="balusters"))
    for x in (-7.5, 6.0):
        nodes.append(cyl(0.12, 0.5, mat(BONE, 0.6), (x, gy + 2.9, 24.0)))
        nodes.append(sphere(0.12, glow(AMBER, 200.0), (x, gy + 3.25, 24.0), seg=10, rings=6))
        nodes.append(light("point", [x, gy + 3.4, 23.8], energy=120, color=[1.0, 0.7, 0.35], radius=0.1))

    nodes.append(camera([0, 23.55, 25.5], [0, 23.55 - 40 * 0.9004, 25.5 - 40], lens=16.0))
    return scene(nodes, res=res, background=[0.01, 0.009, 0.02], bloom=True, look="film", exposure=0.6)


if __name__ == "__main__":
    print(write("title", build()))
