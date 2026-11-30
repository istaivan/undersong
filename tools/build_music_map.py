"""Undersong v0.50: the music, measured, as one compact file the game reads (music-data agent, 2026-11-07).

    python tools/build_music_map.py list   -> tools/aesthetic_list.json   (151 originals 0573..0721 + theme + bridge)
    (then, under gentle:  cd "D:/DPS Polyasset UE5 Tool"; python -m polyasset aesthetic analyze
                          --list <GAME>/tools/aesthetic_list.json --out <GAME>/tools/aesthetic_analysis.json --workers 3)
    python tools/build_music_map.py map    -> live/data/music_map.json   (96 shipping soundtrack tracks + theme + bridge)

Only Douglas P. Stoothoff's own pieces are analysed (filenames ^NNNN_+Doug Stoothoff_ with no letter suffix: the
originals, not the Alpha remasters), plus the theme by Jason Grace. The shipping soundtrack is the 96 tracks of
tools/soundtrack_picked.json (catalogue releases, URLs from DPS_MUSIC_MASTER.txt); pieces on commercial properties
(game, film, TV, Tolkien) are analysed, never shipped. No URL is ever invented: an empty string means the master has none.

THE MEDLEY. Douglas: "partial songs which transition to a part of the next background music ... make it feel
unerringly like a human can't tell that you bridged ... always meant to be a Medley". Each track gets its 6
cheapest DISTINCT destinations. An EXIT sits on a downbeat at a section or 8-bar phrase END, an ENTRY on a downbeat
at a section or 8-bar phrase START; neither inside the first 8 s or the last 6 s; no exit before 35 % of the track.
cost = chroma cosine distance (2 s before the exit vs 2 s after the entry)
     + 0.6 x key distance on the circle of fifths / 6 (relative major/minor = 0, +0.05 for the mode change)
     + 0.6 x |loudness difference| (each 0..1 within its own track)
     + 0.8 x tempo-ratio penalty (|log2| distance to the nearest of 1, 2, 0.5, over 0.12, capped at 1)
     + energy-jump penalty (entry section energy minus exit section energy beyond 0.35: 0.3 + the excess)
xfade = two bars at the outgoing tempo, clamped to 2.5..6 s. The theme (Jason Grace) is never in the graph: it
always plays whole, unmodified. The bridge (ThatJam2) is a set piece, not a medley node either.
"""
from __future__ import annotations

import csv
import json
import math
import os
import re
import sys
from pathlib import Path

import numpy as np

GAME = Path(__file__).resolve().parents[1]
TOOLS = GAME / "tools"
COBY = Path(r"C:\Users\exede\OneDrive\Desktop\SoundCloud tracks\320 for COBY")
MASTER = Path(r"D:\dps phaser projects\DPS_MUSIC_MASTER.txt")
LIST = TOOLS / "aesthetic_list.json"
ANALYSIS = TOOLS / "aesthetic_analysis.json"
PICKED = TOOLS / "soundtrack_picked.json"
OUT = GAME / "live" / "data" / "music_map.json"
ORIGINAL = re.compile(r"^(\d{4})_+Doug Stoothoff_(.+)\.mp3$", re.I)
PC = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
SPOTIFY_ARTIST = "https://open.spotify.com/artist/4aN8I7Zl7HuhQQC0txGPYC"  # 935 hits across the other games' MusicManager.js (grep 2026-11-07); not in the master file
FALLBACK = {"spotify": None, "soundcloud": "https://soundcloud.com/doug-stoothoff/tracks",
            "tidal": "https://tidal.com/browse/artist/39373477",
            "amazon": "https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff",
            "apple": "https://music.apple.com/us/artist/doug-stoothoff/1687430940",
            "bandcamp": "https://dougstoothoff.bandcamp.com"}
SERVICES = ["spotify", "soundcloud", "tidal", "amazon", "apple", "bandcamp"]


def unmojibake(s: str) -> str:
    try:
        t = s.encode("cp1252").decode("utf-8")
        return t if t != s else s
    except (UnicodeEncodeError, UnicodeDecodeError):
        return s


def master_rows() -> tuple[list[str], list[list[str]]]:
    rows = list(csv.reader(MASTER.open(encoding="utf-8"), delimiter="\t"))
    return rows[0], rows[1:]


# ---------------------------------------------------------------- list
def build_list() -> list[dict]:
    old = {}
    if LIST.exists():
        for it in json.loads(LIST.read_text(encoding="utf-8")):
            old[os.path.normcase(it["path"])] = it
    picked = json.loads(PICKED.read_text(encoding="utf-8"))["picked"]
    by_mp3 = {os.path.normcase(p["mp3"]): p for p in picked}
    head, rows = master_rows()
    hi, gi, ti = head.index("hearthis"), head.index("sc_genre"), head.index("sc_tags")
    tags_by_no = {}
    for r in rows:
        m = re.search(r"hearthis\.at/doug-stoothoff/(\d{4})doug", r[hi] if len(r) > hi else "")
        if m:
            tg = " ".join(x for x in (r[gi] if len(r) > gi else "", r[ti] if len(r) > ti else "") if x).strip()
            if tg:
                tags_by_no.setdefault(m.group(1), tg)
    items, seen = [], {}
    for f in sorted(os.listdir(COBY)):
        m = ORIGINAL.match(f)
        if not m or not (573 <= int(m.group(1)) <= 721):
            continue
        path = str(COBY / f)
        no, title = m.group(1), unmojibake(m.group(2))
        p = by_mp3.get(os.path.normcase(path))
        o = old.get(os.path.normcase(path), {})
        if p:
            iid = f"s{p['release']:03d}"
            title = p["title"]
            tags = " ".join(x for x in (p.get("genre", ""), p.get("tags", "")) if x) or o.get("tags", "")
        else:
            iid = f"h{no}"
            tags = o.get("tags") or tags_by_no.get(no, "")
        if iid in seen:  # two originals share a file number (0675, 0710): the second gets a "b"
            iid += "b"
        seen[iid] = 1
        it = {"id": iid, "path": path, "title": title}
        if tags:
            it["tags"] = tags
        if o.get("mid") and os.path.exists(o["mid"]):
            it["mid"] = o["mid"]
        items.append(it)
    items.append({"id": "theme", "path": str(GAME / "JasonGraceTheme.wav"), "title": "Theme (Jason Grace)"})
    items.append({"id": "bridge", "path": str(GAME / "THATJAM2.WAV"), "title": "ThatJam2", "mid": str(GAME / "THATJAM2.MID")})
    LIST.write_text(json.dumps(items, indent=1, ensure_ascii=False), encoding="utf-8")
    n_s = sum(i["id"].startswith("s") for i in items)
    print(f"LIST {len(items)} items: {len(items) - 2} originals ({n_s} soundtrack s-ids, {len(items) - 2 - n_s} h-ids), "
          f"{sum('mid' in i for i in items)} with MIDI, {sum('tags' in i for i in items)} with catalogue tags -> {LIST}")
    missing = [p["release"] for p in picked if f"s{p['release']:03d}" not in {i['id'] for i in items}]
    if missing:
        print("  ! soundtrack releases not found among the originals:", missing)
    return items


# ---------------------------------------------------------------- map
def find_spotify_artist() -> str:
    """The full Spotify artist URL: from the master file, else from any MusicManager.js under D:/dps phaser projects."""
    rx = re.compile(r"https?://open\.spotify\.com/artist/[A-Za-z0-9]{22}")
    hits = rx.findall(MASTER.read_text(encoding="utf-8"))
    if not hits and SPOTIFY_ARTIST:
        return SPOTIFY_ARTIST
    if not hits:
        root = Path(r"D:\dps phaser projects")
        for dirpath, dirnames, filenames in os.walk(root):
            dirnames[:] = [d for d in dirnames if d not in ("node_modules", ".git", "_cache", "dist", "build")]
            if "MusicManager.js" in filenames:
                try:
                    hits += rx.findall(Path(dirpath, "MusicManager.js").read_text(encoding="utf-8", errors="ignore"))
                except OSError:
                    pass
            if len(hits) >= 3:
                break
    if not hits:
        return ""
    return max(set(hits), key=hits.count)


def norm01(v):
    v = np.asarray(v, float)
    lo, hi = float(v.min()), float(v.max())
    return np.full(len(v), 0.5) if hi - lo < 1e-9 else (v - lo) / (hi - lo)


def r3(x):
    return round(float(x), 3)


FIFTHS = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5]


def key_pc_mode(k: str) -> tuple[int, str]:
    t, m = k.split()
    return PC.index(t), m


def key_distance(a: str, b: str) -> float:
    (pa, ma), (pb, mb) = key_pc_mode(a), key_pc_mode(b)
    ra = (pa + 3) % 12 if ma == "minor" else pa      # compare on the relative major: relative major/minor = 0
    rb = (pb + 3) % 12 if mb == "minor" else pb
    d = abs(FIFTHS.index(ra) - FIFTHS.index(rb)); d = min(d, 12 - d)
    return d / 6.0 + (0.05 if ma != mb else 0.0)


def tempo_penalty(a: float, b: float) -> float:
    if a <= 0 or b <= 0:
        return 0.5
    r = b / a
    d = min(abs(math.log2(r / m)) for m in (1.0, 2.0, 0.5))
    return float(min(1.0, d / 0.12))


def track_entry(t: dict, meta: dict) -> dict:
    secs = t["sections"]
    dur = float(t["duration"])
    e = norm01([s["energy_db"] for s in secs]); br = norm01([s["brightness_hz"] for s in secs]); dn = norm01([s["density"] for s in secs])
    sections = [{"t0": r3(s["t0"]), "t1": r3(s["t1"]), "label": s["label"], "e": r3(e[i]), "br": r3(br[i]), "dens": r3(dn[i]),
                 "folk": s["folk"]["archetype"], "beh": s["folk"]["behaviour"], "key": s["key"]} for i, s in enumerate(secs)]
    hand = t["handoffs"]
    ld = [h["loud_db"] for h in hand] or [0.0]
    lo, hi = min(ld + [s["energy_db"] for s in secs]), max(ld + [s["energy_db"] for s in secs])
    def loud01(x):
        return 0.5 if hi - lo < 1e-9 else (x - lo) / (hi - lo)
    exits, entries = [], []
    for h in hand:
        tt = float(h["t"])
        if tt < 8.0 or tt > dur - 6.0:
            continue
        rec = {"t": round(tt, 2), "sec": int(h["section"]), "loud": r3(loud01(h["loud_db"])), "ch": [r3(c) for c in h["chroma"]]}
        if h["kind"] == "exit" and tt >= 0.35 * dur:
            exits.append(rec)
        elif h["kind"] == "entry" and tt <= dur - 24.0:  # an entry leaves at least ~24 s of the piece to be heard
            entries.append(rec)
    gm = t["genre_mood"]
    key = f"{t['key']['tonic']} {t['key']['mode']}"
    v = 0.0
    out = {"id": t["id"], "release": meta.get("release"), "title": meta.get("title", t.get("title", "")), "album": meta.get("album", ""),
           "file": f"assets/music/{t['id']}", "dur": round(dur, 2), "bpm": round(float(t["tempo"]), 1), "key": key,
           "pc": int(t["key"]["tonic_pc"]), "mode": t["key"]["mode"],
           "val": r3(gm["valence"]), "aro": r3(gm["arousal"]),
           "bright": r3(np.clip((t["brightness_hz"] - 500) / 2500, 0, 1)), "dens": r3(np.clip(t["onset_rate"] / 8, 0, 1)),
           "genre": gm["genres"][0]["genre"], "genres": [[g["genre"], g["p"]] for g in gm["genres"][:3]],
           "folk": t["folk"]["archetype"], "beh": t["folk"]["behaviour"], "meaning": t["meaning"],
           "urls": {s: (meta.get(s) or "") for s in SERVICES},
           "sections": sections, "climax": int(t["climax"]), "twists": [round(float(x), 1) for x in t["twists"]],
           "exits": exits, "entries": entries}
    return out


def medley(tracks: list[dict], analysis: dict[str, dict]) -> dict:
    graph = {}
    for a in tracks:
        if not a["exits"]:
            graph[a["id"]] = []
            continue
        ta = analysis[a["id"]]
        bpb = int(ta.get("beats_per_bar", 4))
        xfade = float(np.clip(2 * bpb * 60.0 / max(a["bpm"], 1), 2.5, 6.0))
        EX = np.array([x["ch"] for x in a["exits"]], float)
        EX /= np.linalg.norm(EX, axis=1, keepdims=True) + 1e-9
        ex_loud = np.array([x["loud"] for x in a["exits"]])
        ex_e = np.array([a["sections"][x["sec"]]["e"] for x in a["exits"]])
        ex_key = [a["sections"][x["sec"]]["key"] for x in a["exits"]]
        best = []
        for b in tracks:
            if b["id"] == a["id"] or not b["entries"]:
                continue
            EN = np.array([x["ch"] for x in b["entries"]], float)
            EN /= np.linalg.norm(EN, axis=1, keepdims=True) + 1e-9
            chroma = 1.0 - EX @ EN.T                                     # exits x entries
            en_key = [b["sections"][x["sec"]]["key"] for x in b["entries"]]
            kd = np.array([[key_distance(ka, kb) for kb in en_key] for ka in ex_key])
            loud = np.abs(ex_loud[:, None] - np.array([x["loud"] for x in b["entries"]])[None, :])
            de = np.array([b["sections"][x["sec"]]["e"] for x in b["entries"]])[None, :] - ex_e[:, None]
            jump = np.where(de > 0.35, 0.3 + (de - 0.35), 0.0)
            cost = chroma + 0.6 * kd + 0.6 * loud + 0.8 * tempo_penalty(a["bpm"], b["bpm"]) + jump
            i, j = np.unravel_index(int(np.argmin(cost)), cost.shape)
            best.append((float(cost[i, j]), b["id"], a["exits"][i]["t"], b["entries"][j]["t"]))
        best.sort()
        graph[a["id"]] = [{"to": bid, "exit": ex, "entry": en, "cost": round(c, 3), "xfade": round(xfade, 2)} for c, bid, ex, en in best[:6]]
    return graph


def build_map() -> dict:
    picked = json.loads(PICKED.read_text(encoding="utf-8"))["picked"]
    by_mp3 = {os.path.normcase(p["mp3"]): p for p in picked}
    meta = {}  # id -> picked entry, by mp3 path (release 139 has two masters rows/pieces: s139 and s139b)
    for it in json.loads(LIST.read_text(encoding="utf-8")):
        p = by_mp3.get(os.path.normcase(it["path"]))
        if p:
            meta[it["id"]] = p
    if len(meta) != len(picked):
        raise SystemExit(f"MAP: {len(picked)} picked but {len(meta)} found in the list")
    data = json.loads(ANALYSIS.read_text(encoding="utf-8"))
    an = {t["id"]: t for t in data["tracks"] if "error" not in t}
    missing = [k for k in meta if k not in an]
    if missing:
        raise SystemExit(f"MAP: no analysis for {missing}")
    tracks = [track_entry(an[k], meta[k]) for k in sorted(meta, key=lambda k: meta[k]["release"])]
    th, br = an["theme"], an["bridge"]
    bsec = track_entry(br, {"title": "ThatJam2"})["sections"]
    spotify = find_spotify_artist()
    fb = dict(FALLBACK); fb["spotify"] = spotify
    m = {"version": 1,
         "theme": {"id": "theme", "file": "assets/music/theme_jason_grace", "title": "Theme", "composer": "Jason Grace", "dur": round(th["duration"], 2)},
         "bridge": {"id": "bridge", "file": "assets/music/bridge_thatjam2", "title": "ThatJam2", "composer": "Douglas P. Stoothoff",
                    "dur": round(br["duration"], 2), "bpm": round(float(br["tempo"]), 1), "key": f"{br['key']['tonic']} {br['key']['mode']}",
                    "sections": bsec},
         "tracks": tracks,
         "medley": medley(tracks, an),
         "fallback_urls": fb}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(m, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size = OUT.stat().st_size
    costs = [e["cost"] for v in m["medley"].values() for e in v]
    print(f"MAP {len(tracks)} tracks + theme + bridge, {size / 1e6:.3f} MB -> {OUT}")
    print(f"  medley: {sum(len(v) for v in m['medley'].values())} edges, {sum(1 for v in m['medley'].values() if len(v) == 6)}/{len(tracks)} tracks with 6, "
          f"cost median {np.median(costs):.3f} p90 {np.percentile(costs, 90):.3f}; exits/track median {np.median([len(t['exits']) for t in tracks]):.0f}, "
          f"entries/track median {np.median([len(t['entries']) for t in tracks]):.0f}")
    print(f"  spotify artist: {spotify or '(not found)'}; urls empty: " + ", ".join(f"{s} {sum(not t['urls'][s] for t in tracks)}" for s in SERVICES))
    return m


if __name__ == "__main__":
    op = sys.argv[1] if len(sys.argv) > 1 else "map"
    if op == "list":
        build_list()
    elif op == "map":
        build_map()
    else:
        raise SystemExit(__doc__)
