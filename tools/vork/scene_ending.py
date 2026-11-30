"""Win cutscene and credits roll for Undersong.

OpenPBR only, so a previs stays small. Render through polyasset, never bare vork:

    python tools/vork/scene_ending.py
    python tools/vork/render.py win_cut win_cut_previs.mp4 previs --res 640x360 --frames 0 23
    python tools/vork/render.py credits_roll credits_roll_previs.mp4 previs --res 640x360 --frames 0 31
"""
from __future__ import annotations

import math

from vk import AMBER, BONE, INK, MAG, VERD, box, euler, light, mat, mesh, torus, write

FONT = "../../../live/assets/fonts/undersong-neume.ttf"


def glyph(body, color, pos, size=0.42, name=None, lum=1.2):
    geo = {
        "std": "text", "body": body, "font": FONT, "size": size,
        "extrude": 0.03, "bevel_depth": 0.008, "bevel_resolution": 1,
        "align_x": "center", "align_y": "center",
    }
    return mesh(geo, mat(color, rough=0.45, metal=0.05, spec=0.4, emit=color, lum=lum), pos=pos, name=name)


def ending_scenes() -> None:
    door = mat([0.04, 0.012, 0.028], rough=0.55, metal=0.15, spec=0.35, emit=MAG, lum=0.6)
    stone = mat([0.08, 0.07, 0.09], rough=0.85, spec=0.2)
    ring_m = mat(AMBER, rough=0.35, metal=0.4, spec=0.6, emit=AMBER, lum=4.0)
    hush_m = mat([0.02, 0.01, 0.03], rough=0.4, emit=MAG, lum=6.0)
    title_m = mat(BONE, rough=0.4, spec=0.45, emit=AMBER, lum=0.4)

    aim = box([0.05, 0.05, 0.05], mat(INK, opacity=0.0), pos=(0, 1.2, -2.4), name="aim")
    nodes = [
        {"type": "light", "name": "world", "shape": "environment", "color": [0.02, 0.018, 0.04], "energy": 0.6},
        light("point", [0, 3.2, 1.4], energy=280, color=[1.0, 0.78, 0.45], radius=1.2, name="key"),
        light("point", [0, 1.4, -2.2], energy=160, color=[0.95, 0.35, 0.55], radius=0.6, name="seam"),
        light("point", [-2.2, 2.4, 0.4], energy=70, color=[0.35, 0.85, 0.75], radius=0.8, name="fill"),
        box([8, 0.2, 6], stone, pos=(0, -0.1, -1), name="floor"),
        box([1.15, 3.2, 0.16], door, pos=(-0.62, 1.6, -2.2), name="door_l"),
        box([1.15, 3.2, 0.16], door, pos=(0.62, 1.6, -2.2), name="door_r"),
        torus(0.85, 0.07, ring_m, pos=(0, 0.08, -0.4), rot=euler(math.pi / 2, 0, 0), name="stair"),
        mesh({"std": "sphere", "radius": 0.42, "segments": 24, "rings": 16}, hush_m, pos=(0, 1.7, -2.05), name="hush"),
        mesh(
            {"std": "text", "body": "the last cadence", "font": FONT, "size": 0.34,
             "extrude": 0.025, "bevel_depth": 0.006, "bevel_resolution": 1,
             "align_x": "center", "align_y": "center"},
            title_m, pos=(0, 2.55, -1.6), name="title",
        ),
        {"type": "camera", "name": "cam", "translation": [0.2, 1.7, 4.6], "target": "aim",
         "material": {"program": "std/camera", "inputs": {"lens": 32}}},
        aim,
    ]
    tracks = [
        {"path": ["nodes", "cam", "translation"], "keys": [[0, [0.35, 1.85, 5.1]], [1.5, [0.1, 1.55, 4.2]], [3, [0.0, 1.35, 3.35]]]},
        {"path": ["nodes", "aim", "translation"], "keys": [[0, [0, 1.45, -2.2]], [3, [0, 1.15, -1.2]]]},
        {"path": ["nodes", "door_l", "translation"], "keys": [[0, [-0.62, 1.6, -2.2]], [1.2, [-1.15, 1.6, -2.2]], [3, [-2.05, 1.6, -2.2]]]},
        {"path": ["nodes", "door_r", "translation"], "keys": [[0, [0.62, 1.6, -2.2]], [1.2, [1.15, 1.6, -2.2]], [3, [2.05, 1.6, -2.2]]]},
        {"path": ["nodes", "hush", "translation"], "keys": [[0, [0, 1.7, -2.05]], [1.6, [0, 2.3, -2.05]], [3, [0, 3.4, -2.05]]]},
        {"path": ["nodes", "hush", "scale"], "keys": [[0, [1, 1, 1]], [1.6, [0.45, 1.4, 0.45]], [3, [0.02, 0.02, 0.02]]]},
        {"path": ["nodes", "stair", "translation"], "keys": [[0, [0, 0.06, -0.4]], [3, [0, 0.22, 0.15]]]},
    ]
    win = {
        "version": 2,
        "nodes": nodes,
        "animation": [{"tracks": tracks}],
        "render": {
            "resolution": [960, 540],
            "fps": 8,
            "duration": 3.0,
            "background": [0.012, 0.01, 0.028],
            "display": {"program": "std/agx", "inputs": {"exposure": 0.05}},
        },
    }
    write("win_cut", win)

    lines = [
        ("The Last Cadence", 0.42, AMBER, 2.4),
        ("Douglas P. Stoothoff", 0.28, BONE, 1.1),
        ("design, direction, and the music", 0.16, VERD, 0.7),
        ("Jason Grace", 0.26, BONE, 1.1),
        ("the jam theme, played whole", 0.16, VERD, 0.7),
        ("thatgamejam #02", 0.24, AMBER, 1.3),
        ("hosted by thatgamecompany", 0.16, VERD, 0.7),
        ("the Undersong resolves", 0.22, BONE, 1.4),
    ]
    roll = box([0.02, 0.02, 0.02], mat(INK, opacity=0.0), pos=(0, 0, 0), name="roll")
    y = 1.6
    for i, (body, size, color, lum) in enumerate(lines):
        roll.setdefault("children", []).append(glyph(body, color, (0, y, 0), size=size, lum=lum, name=f"line{i}"))
        y -= 0.62 if size > 0.2 else 0.42
    credits = {
        "version": 2,
        "nodes": [
            {"type": "light", "name": "world", "shape": "environment", "color": [0.03, 0.025, 0.05], "energy": 0.8},
            light("rectangle", [0, 0.4, 3.2], target=[0, 0.2, 0], energy=90, color=[1, 0.94, 0.82], size=4.0, name="soft"),
            roll,
            {"type": "camera", "name": "cam", "translation": [0, 0.15, 5.4], "target": [0, 0.15, 0],
             "material": {"program": "std/camera", "inputs": {"lens": 42}}},
        ],
        "animation": [{"tracks": [
            {"path": ["nodes", "roll", "translation"], "keys": [[0, [0, -1.35, 0]], [4, [0, 3.15, 0]]]},
        ]}],
        "render": {
            "resolution": [960, 540],
            "fps": 8,
            "duration": 4.0,
            "background": [0.015, 0.012, 0.03],
            "display": {"program": "std/agx", "inputs": {"exposure": -0.15}},
        },
    }
    write("credits_roll", credits)
    print("wrote scenes/win_cut.json and scenes/credits_roll.json")


if __name__ == "__main__":
    ending_scenes()
