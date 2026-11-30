"""plate_01 First Choir: ring of tall robed silhouettes around a central light.
Vork previs trial (timeboxed). Writes scenes/plate01.json at 1280x720."""
from __future__ import annotations
import math
from vk import AMBER, BONE, INK, camera, cyl, env, glow, light, mat, scene, sphere, torus, write
from figures import robed

def build(res=(1280, 720)):
    dark = mat([0.02, 0.02, 0.03], rough=0.9, spec=0.2)
    robe = mat([0.03, 0.03, 0.05], rough=0.85, spec=0.25)
    robe2 = mat([0.06, 0.05, 0.08], rough=0.8, spec=0.25)
    floor = mat([0.05, 0.05, 0.07], rough=0.6, spec=0.4)
    nodes = [env([0.015, 0.014, 0.03], 1.0)]
    nodes.append(cyl(14, 0.4, floor, (0, -0.2, 0), seg=64))
    nodes.append(torus(5.2, 0.06, glow(AMBER, 25.0), (0, 0.08, 0), seg=96, rings=6))
    nodes.append(torus(5.8, 0.03, glow(BONE, 12.0), (0, 0.08, 0), seg=96, rings=6))
    # central light: orb + column + point
    nodes.append(sphere(0.55, glow(AMBER, 120.0), (0, 1.6, 0), seg=24, rings=12))
    nodes.append(cyl(0.35, 12, glow(AMBER, 3.5, opacity=0.03), (0, 6.0, 0), seg=24))
    nodes.append(light("point", [0, 1.8, 0], energy=9000, color=[1.0, 0.72, 0.35], radius=1.0))
    nodes.append(light("point", [0, 5.0, 0], energy=2500, color=[1.0, 0.85, 0.55], radius=2.0))
    # ring of 9 tall robed figures (scaled 1.7x) facing the centre
    R = 5.4
    for i in range(9):
        a = 2 * math.pi * i / 9 + 0.3
        x, z = R * math.cos(a), R * math.sin(a)
        yaw = -a + math.pi / 2  # face inward
        nodes.append({"type": "node", "name": f"cantor_{i}",
                      "translation": [x, 0, z], "rotation": {"euler": [0, yaw, 0]},
                      "scale": [1.7, 1.9, 1.7],
                      "children": robed(robe, robe2, dark)})
    # faint back pillars
    for i in range(6):
        a = 2 * math.pi * i / 6 + 0.15
        nodes.append(cyl(0.5, 12, mat([0.04, 0.04, 0.06], rough=0.9), (11*math.cos(a), 6, 11*math.sin(a)), seg=12))
    nodes.append(camera([0, 3.2, 13.5], [0, 1.7, 0], lens=38.0))
    return scene(nodes, res=res, background=[0.008, 0.007, 0.016], bloom=True, look="film", exposure=0.4)

if __name__ == "__main__":
    print(write("plate01", build()))
