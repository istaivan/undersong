#!/usr/bin/env python3
"""Encode the soundtrack: Vorbis Ogg (itch, browsers) + Opus (the Electron exe), the house parameters of
polyitch -opus (libvorbis -q:a 5, libopus -b:a 96k -vbr on -compression_level 10). Transcode only: no edit,
no trim, no gain, no fade. Jason Grace's theme goes through the same two encoders untouched, and its master's
SHA-256 is written to docs/THEME_TRACK_PROVENANCE.json.

  python tools/encode_music.py <picked.json>
"""
import hashlib, json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "live", "assets", "music")
FF = r"D:\toolchains\ffmpeg\bin\ffmpeg.exe"
os.makedirs(OUT, exist_ok=True)

def enc(src, stem):
    did = 0
    for ext, args in ((".ogg", ["-c:a", "libvorbis", "-q:a", "5"]),
                      (".opus", ["-c:a", "libopus", "-b:a", "96k", "-vbr", "on", "-compression_level", "10"])):
        dst = os.path.join(OUT, stem + ext)
        if os.path.exists(dst) and os.path.getsize(dst) > 0 and os.path.getmtime(dst) >= os.path.getmtime(src):
            continue
        r = subprocess.run([FF, "-v", "error", "-y", "-i", src, "-vn", "-map_metadata", "-1", *args, dst])
        if r.returncode != 0:
            raise SystemExit(f"ffmpeg failed on {src}")
        did += 1
    return did

def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()

picked = json.load(open(sys.argv[1], encoding="utf-8"))["picked"]
n = 0
for p in picked:
    n += enc(p["mp3"], "s%03d" % p["release"])
grace = os.path.join(ROOT, "JasonGraceTheme.wav")
bridge = os.path.join(ROOT, "THATJAM2.WAV")
n += enc(grace, "theme_jason_grace")
n += enc(bridge, "bridge_thatjam2")
prov = {"theme": {"file": "JasonGraceTheme.wav", "bytes": os.path.getsize(grace), "sha256": sha(grace),
                  "composer": "Jason Grace", "use": "intro, played whole and unmodified; transcoded to Ogg Vorbis q5 (itch) and Opus 96k (exe) only"},
        "bridge": {"file": "THATJAM2.WAV", "bytes": os.path.getsize(bridge), "sha256": sha(bridge), "composer": "Douglas P. Stoothoff"}}
os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
json.dump(prov, open(os.path.join(ROOT, "docs", "THEME_TRACK_PROVENANCE.json"), "w"), indent=1)
print(f"encode_music: {n} encoded, {len(picked)} soundtrack masters + theme + bridge")
