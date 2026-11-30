#!/usr/bin/env python3
"""Undersong's release artifacts (adapted from ALTARCATION's package_zips.py + package_steam_depot.py).

  undersong-vX_YY-itch.zip          live/ re-rooted (index.html at the archive root), the .ogg twins, no .opus,
                                    no masters, no working dirs. Kind=HTML. Upload this one. <= 1000 files.
  undersong-vX_YY_FULL.zip          the same playable + the authored source (tools, docs, desktop, the language
                                    dirs, ROADMAP, the seed text, THATJAM2.MID, package.json). Kind=HTML, <= 1000 files.
  undersong-vX_YY_ARCHIVE_FULL.zip  the full blossoming: the tree as it stands (project-relative paths), masters
                                    (JasonGraceTheme.wav, THATJAM2.WAV), both twins, the playbooks. Uncapped; not Kind=HTML.
  undersong-vX_YY-win-unpacked.zip  dist-desktop/win-unpacked/ under the archive folder win-unpacked/.
  undersong-vX_YY-win64.exe         the portable exe, copied from dist-desktop/ once it is proven whole.

AUDIO (MUSIC_CONVERSION_PLAYBOOK §polyitch -opus): itch and FULL carry .ogg and never .opus; the exe carries .opus and
never .ogg/.mp3/.wav/.flac (package.json build.files). So every sound under live/ must have BOTH twins, or one of the
two builds is silent: the audio gate refuses a master, an .ogg or an .opus whose twin is missing or empty.
Media that is already compressed is STORED, not deflated. Names are forward-slash only (itch serves from Linux).
Never Compress-Archive.

KEEP-FOREVER: an artifact that already exists is never rewritten (exit 2); an older version is never touched.
A killed write leaves only a .partial, never the final name.

  python tools/package_zips.py                         the real thing, into the project root
  python tools/package_zips.py --out _trial_ship --version 0.50 [--allow-no-index]   a trial into a scratch folder
  python tools/package_zips.py --no-exe                the three HTML/source zips only
  python tools/package_zips.py --check                 the gates only, nothing written
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import struct
import sys
import zipfile
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = os.path.join(ROOT, "live")
SLUG = "undersong"
PRODUCT = "Undersong"
CAP = 1000

# build outputs and caches: never in any zip
SKIP_DIRS = {".git", "__pycache__", "node_modules", "dist-desktop", "_stage", "_perf", "_trial_ship", "_ship_logs",
             "target", "zig-cache", ".zig-cache", "zig-out", "bin", "obj", ".vs", ".vscode", ".idea"}
MASTERS = (".wav", ".mp3", ".flac", ".aiff", ".aif")
TWINS = (".ogg", ".opus")
SOURCE_ONLY_EXTS = (".psd", ".blend", ".blend1", ".kra", ".xcf", ".aseprite", ".ase", ".partial")
BUILD_EXTS = (".zip", ".exe", ".partial", ".pdb", ".ilk", ".exp", ".obj", ".o", ".lib", ".dll", ".a", ".log", ".err")
STORED = (".ogg", ".opus", ".mp3", ".flac", ".webp", ".png", ".jpg", ".jpeg", ".gif", ".woff2", ".wasm", ".zip", ".pdf",
          ".mp4", ".webm", ".glb")
# FULL: the authored source beside the playable. Directories are walked (build outputs skipped); files are taken whole.
LANG_DIRS = ["c", "zig", "kernels", "rust/src", "assembly", "go", "d", "grain", "odin", "cpp", "csharp", "malbolge"]
SOURCE_DIRS = ["docs", "desktop"] + LANG_DIRS
TOOL_EXTS = (".py", ".ps1", ".mjs", ".cjs", ".js")
SOURCE_FILES = ["ROADMAP.md", "README.md", "AGENTS.md", "ThatGameJam02 MusicPiece Premise.txt", "THATJAM2.MID",
                "package.json", "package-lock.json", "rust/Cargo.toml", "rust/Cargo.lock"]
# a playable that reaches outside its own zip breaks on itch (and offline in the exe)
REMOTE_CODE = re.compile(r"""<script[^>]+src\s*=\s*["']https?://|<link[^>]+rel\s*=\s*["']stylesheet["'][^>]+href\s*=\s*["']https?://"""
                         r"""|\bfrom\s*["']https?://|\bimport\s*\(\s*["']https?://|fonts\.googleapis|esm\.sh/|unpkg\.com/|cdn\.jsdelivr|cdnjs\.cloudflare""", re.I)


def fail(msg):
    print("PACKAGE-FAIL " + msg, flush=True)
    sys.exit(1)


def read_version():
    p = os.path.join(LIVE, "src", "version.js")
    if not os.path.isfile(p):
        return None
    m = re.search(r"VERSION\s*=\s*['\"]([^'\"]+)['\"]", open(p, encoding="utf-8").read())
    return m.group(1) if m else None


def stem(ver):
    return f"{SLUG}-v{ver.replace('.', '_')}"


def walk(base, skip_dirs=SKIP_DIRS, skip_exts=(), prune=None):
    """[(abs path, posix relpath)] under base. prune(abs dir) -> True drops that directory."""
    out = []
    for dp, dn, fns in os.walk(base):
        dn[:] = sorted(d for d in dn if d not in skip_dirs and not (prune and prune(os.path.join(dp, d))))
        for fn in sorted(fns):
            if fn in {".DS_Store", "Thumbs.db", "desktop.ini"} or (skip_exts and fn.lower().endswith(skip_exts)):
                continue
            ap = os.path.join(dp, fn)
            out.append((ap, os.path.relpath(ap, base).replace("\\", "/")))
    return out


def live_items():
    """All of live/ (ARCHIVE keeps everything; the playable view below filters it)."""
    return walk(LIVE)


def playable(items):
    """The itch / FULL view of live/: the .ogg twins; never an .opus, a master, a working dir (_name/) or a source-only file."""
    out = []
    for ap, arc in items:
        low = arc.lower()
        if low.endswith(".opus") or low.endswith(MASTERS) or low.endswith(SOURCE_ONLY_EXTS):
            continue
        if any(part.startswith("_") for part in arc.split("/")[:-1]):
            continue
        out.append((ap, arc))
    return out


def audio_gate(items):
    """Every sound under live/ has a non-empty .ogg (itch) AND .opus (exe) twin; else one build is silent."""
    have = {arc.lower(): ap for ap, arc in items}
    problems = []
    for ap, arc in items:
        low = arc.lower()
        if not low.endswith(MASTERS + TWINS):
            continue
        base = arc.rsplit(".", 1)[0]
        for ext in TWINS:
            if low.endswith(ext):
                continue
            tp = have.get((base + ext).lower())
            if not tp or os.path.getsize(tp) == 0:
                problems.append(f"{arc} has no {ext} twin")
    if problems:
        for p in problems[:20]:
            print("  " + p)
        fail(f"audio gate: {len(problems)} missing twins (run polyitch -opus --path <game>, through gentle --preset encode)")
    n_ogg = sum(1 for _, a in items if a.lower().endswith(".ogg"))
    n_opus = sum(1 for _, a in items if a.lower().endswith(".opus"))
    print(f"audio gate OK: {n_ogg} .ogg / {n_opus} .opus twins")
    return n_opus


def html_gate(label, items, allow_no_index=False):
    names = [arc for _, arc in items]
    if len(set(names)) != len(names):
        dup = sorted({n for n in names if names.count(n) > 1})
        fail(f"{label}: duplicate archive names {dup[:5]}")
    if "index.html" not in names:
        if not allow_no_index:
            fail(f"{label}: no index.html at the archive root (live/index.html is missing)")
        print(f"WARN {label}: no index.html at the archive root (allowed for this trial only)")
    if len(items) > CAP:
        fail(f"{label}: {len(items)} files; the itch ceiling is {CAP}")
    for ap, arc in items:
        low = arc.lower()
        if low.endswith(".opus"):
            fail(f"{label}: an .opus reached it ({arc}); Opus is the exe's file, Ogg is itch's")
        if low.endswith(MASTERS):
            fail(f"{label}: a master reached it ({arc})")
        if "\\" in arc:
            fail(f"{label}: backslash in {arc}")
    for ap, arc in items:
        if not arc.lower().endswith((".html", ".js", ".mjs", ".css")) or arc.split("/")[0] in SOURCE_DIRS + ["tools"]:
            continue
        m = REMOTE_CODE.search(open(ap, encoding="utf-8", errors="replace").read())
        if m:
            fail(f"{label}: {arc} loads code from outside the zip: {m.group(0)!r}")
    upper = [arc for _, arc in items if arc.startswith("assets/") and arc != arc.lower()]
    if upper:
        print(f"WARN {label}: {len(upper)} asset paths carry uppercase (Linux itch is case-sensitive): {upper[:3]}")


def source_items():
    """The authored source for FULL, at its project-relative path beside the re-rooted live/."""
    items = []
    tools = os.path.join(ROOT, "tools")
    if os.path.isdir(tools):
        items += [(ap, "tools/" + rel) for ap, rel in walk(tools) if rel.lower().endswith(TOOL_EXTS)]
    for d in SOURCE_DIRS:
        base = os.path.join(ROOT, *d.split("/"))
        if os.path.isdir(base):
            items += [(ap, f"{d}/{rel}") for ap, rel in walk(base, skip_exts=BUILD_EXTS + MASTERS + TWINS + (".wasm",))]
    for fn in SOURCE_FILES:
        ap = os.path.join(ROOT, *fn.split("/"))
        if os.path.isfile(ap):
            items.append((ap, fn))
    return items


def archive_items(out_dir):
    """Everything except node_modules, dist-desktop, prior zips/exes, caches, dot dirs and this run's out folder."""
    out_abs = os.path.normcase(os.path.abspath(out_dir))
    root_abs = os.path.normcase(ROOT)

    def prune(d):
        a = os.path.normcase(os.path.abspath(d))
        name = os.path.basename(d)
        return (a == out_abs and a != root_abs) or name.startswith(".") or name.startswith("dist-")
    return walk(ROOT, skip_exts=(".zip", ".exe", ".partial"), prune=prune)


def write_zip(path, items, label):
    if os.path.exists(path):
        print(f"KEEP-FOREVER {os.path.basename(path)} exists; not rewritten")
        return 2, None
    tmp = path + ".partial"
    if os.path.exists(tmp):
        os.remove(tmp)
    total = 0
    try:
        with zipfile.ZipFile(tmp, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
            for ap, arc in items:
                if "\\" in arc or arc.startswith("/") or ".." in arc.split("/"):
                    fail("bad archive name " + arc)
                zi = zipfile.ZipInfo.from_file(ap, arc, strict_timestamps=False)
                zi.compress_type = zipfile.ZIP_STORED if arc.lower().endswith(STORED) else zipfile.ZIP_DEFLATED
                zi.external_attr = 0o644 << 16
                with open(ap, "rb") as src, zf.open(zi, "w", force_zip64=True) as dst:
                    shutil.copyfileobj(src, dst, 1024 * 1024)
                total += os.path.getsize(ap)
        with zipfile.ZipFile(tmp) as zf:
            if any("\\" in n for n in zf.namelist()):
                fail("backslash in " + path)
            bad = zf.testzip()
            if bad is not None:
                fail(f"corrupt member {bad} in {path}")
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    mb = os.path.getsize(path) / 1048576
    print(f"WROTE {os.path.basename(path)}  {len(items)} files  {mb:.1f} MB  ({label})", flush=True)
    return 0, {"file": os.path.basename(path), "files": len(items), "mb": round(mb, 1)}


# ---------------------------------------------------------------- the desktop pieces

SIG7Z = b"7z\xbc\xaf\x27\x1c"


def portable_whole(path):
    """Is this electron-builder portable exe whole? (Riders' check_portable.py, v8.72.) The exe is an NSIS stub carrying
    the app as one 7z archive; whole = a 7z start header whose CRC holds, its end header INSIDE the file, that CRC good."""
    size = os.path.getsize(path)
    arcs, seen = [], set()
    with open(path, "rb") as f:
        off, prev = 0, b""
        while True:
            buf = f.read(1 << 24)
            if not buf:
                break
            data, base = prev + buf, off - len(prev)
            i = data.find(SIG7Z)
            while i >= 0:
                pos = base + i
                if pos not in seen:
                    seen.add(pos)
                    with open(path, "rb") as g:
                        g.seek(pos)
                        hdr = g.read(32)
                    if len(hdr) == 32 and (zlib.crc32(hdr[12:32]) & 0xffffffff) == struct.unpack("<I", hdr[8:12])[0]:
                        no, ns, nc = struct.unpack("<QQI", hdr[12:32])
                        arcs.append((pos, pos + 32 + no + ns, no, ns, nc))
                i = data.find(SIG7Z, i + 1)
            prev = buf[-8:]
            off += len(buf)
    if not arcs:
        return False, "no 7z app archive inside: not a portable build, or cut off before it"
    start, end, no, ns, nc = max(arcs, key=lambda a: a[1] - a[0])
    if end > size:
        return False, f"its app archive ends {(end - size) / 1048576:.1f} MB past the end of the file (cut off)"
    with open(path, "rb") as f:
        f.seek(start + 32 + no)
        if (zlib.crc32(f.read(ns)) & 0xffffffff) != nc:
            return False, "the app archive's end header fails its CRC"
    return True, f"{size / 1048576:.1f} MB exe; its {(end - start) / 1048576:.1f} MB app archive is whole"


def asar_files(asar_path):
    """{posix path: {'size', 'unpacked'}} from an app.asar header."""
    with open(asar_path, "rb") as f:
        f.read(4)
        header_size = struct.unpack("<I", f.read(4))[0]
        f.read(4)
        json_len = struct.unpack("<I", f.read(4))[0]
        header = json.loads(f.read(json_len).decode("utf-8"))
        data_at = 8 + header_size
        out = {}

        def rec(node, prefix):
            for name, ent in node.get("files", {}).items():
                p = prefix + name
                if "files" in ent:
                    rec(ent, p + "/")
                else:
                    out[p] = {"size": int(ent.get("size", 0)), "unpacked": bool(ent.get("unpacked")), "offset": ent.get("offset")}
        rec(header, "")
        ent = out.get("package.json")
        pkg = None
        if ent and ent["offset"] is not None and not ent["unpacked"]:
            f.seek(data_at + int(ent["offset"]))
            pkg = json.loads(f.read(ent["size"]).decode("utf-8"))
        return out, pkg


def desktop_gate(dist, ver, live_opus, need_portable=True):
    """win-unpacked holds Undersong.exe and an app.asar of this version; every live .opus sits unpacked beside it;
    no .ogg or master rode in; when need_portable is True, the portable exe exists and is whole."""
    unpacked = os.path.join(dist, "win-unpacked")
    exe = os.path.join(unpacked, PRODUCT + ".exe")
    asar = os.path.join(unpacked, "resources", "app.asar")
    if not os.path.isfile(exe) or not os.path.isfile(asar):
        fail(f"{unpacked} has no {PRODUCT}.exe or no resources/app.asar: run electron-builder first")
    files, pkg = asar_files(asar)
    want = f"{ver}.0" if ver.count(".") == 1 else ver
    if not pkg or pkg.get("version") != want:
        fail(f"app.asar package.json version {pkg and pkg.get('version')} is not {want}: bump package.json")
    leaked = [p for p in files if p.lower().endswith((".ogg",) + MASTERS)]
    if leaked:
        fail(f"app.asar carries {len(leaked)} .ogg/master files (e.g. {leaked[0]}); the exe plays .opus only")
    unp_root = os.path.join(unpacked, "resources", "app.asar.unpacked")
    unp_opus = [a for _, a in walk(unp_root)] if os.path.isdir(unp_root) else []
    unp_opus = [a for a in unp_opus if a.lower().endswith(".opus")]
    if len(unp_opus) != live_opus:
        fail(f"app.asar.unpacked holds {len(unp_opus)} .opus; live/ has {live_opus} (asarUnpack **/*.opus)")
    if not os.path.isdir(os.path.join(unp_root, "live")) and live_opus:
        fail("app.asar.unpacked has no live/")
    if "live/index.html" not in files:
        print("WARN desktop: app.asar has no live/index.html")
    portable = None
    if need_portable:
        portable = os.path.join(dist, f"{SLUG}-v{want}-win64.exe")
        if not os.path.isfile(portable):
            fail(f"no portable exe {os.path.basename(portable)} in {dist}")
        ok, why = portable_whole(portable)
        print(("portable OK: " if ok else "portable FAIL: ") + why)
        if not ok:
            bad = portable + ".partial-FAILED"
            if not os.path.exists(bad):
                os.replace(portable, bad)
            fail(f"the portable exe is not whole ({why}); renamed to {os.path.basename(bad)}, never shipped")
    print(f"desktop gate OK: {PRODUCT}.exe, app.asar v{pkg['version']}, {len(unp_opus)} .opus unpacked, no .ogg/master inside")
    return unpacked, portable


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def roadmap_gate(ver):
    road = os.path.join(ROOT, "ROADMAP.md")
    if not os.path.isfile(road):
        print("WARN ROADMAP.md is missing: no line-count block to check")
        return
    head = open(road, encoding="utf-8").read()
    if "<!-- LINECOUNT:START -->" not in head:
        print("WARN ROADMAP.md has no LINECOUNT markers")
        return
    block = head.split("<!-- LINECOUNT:START -->", 1)[1].split("<!-- LINECOUNT:END -->", 1)[0]
    if f"{PRODUCT} v{ver}" not in block:
        fail(f"the ROADMAP line-count block is stale (no '{PRODUCT} v{ver}'): run python tools/linecount.py")


def main():
    ap = argparse.ArgumentParser(description="Undersong's four zips and the exe (KEEP-FOREVER).")
    ap.add_argument("--out", default=ROOT, help="where the artifacts go (default: the project root)")
    ap.add_argument("--dist", default=os.path.join(ROOT, "dist-desktop"), help="electron-builder's output folder")
    ap.add_argument("--version", help="override live/src/version.js (a trial before the page has one)")
    ap.add_argument("--no-exe", action="store_true", help="skip the win-unpacked zip and the exe copy")
    ap.add_argument("--desktop-only", action="store_true", help="write only -win-unpacked.zip and -win64.exe (after --no-exe already built the HTML/source zips)")
    ap.add_argument("--unpacked-only", action="store_true", help="write only -win-unpacked.zip (before building portable -win64.exe)")
    ap.add_argument("--portable-only", action="store_true", help="write only -win64.exe strictly last (after all 4 zips)")
    ap.add_argument("--allow-no-index", action="store_true", help="TRIAL ONLY: let a live/ without index.html through")
    ap.add_argument("--check", action="store_true", help="run the gates, write nothing")
    a = ap.parse_args()
    out = os.path.abspath(a.out if os.path.isabs(a.out) else os.path.join(ROOT, a.out))
    dist = os.path.abspath(a.dist if os.path.isabs(a.dist) else os.path.join(ROOT, a.dist))
    ver = a.version or read_version()
    if not ver:
        fail("no VERSION in live/src/version.js (export const VERSION = '0.50';) and no --version")
    if a.version and read_version() and a.version != read_version():
        fail(f"--version {a.version} disagrees with live/src/version.js {read_version()}")
    roadmap_gate(ver)
    s = stem(ver)
    print(f"Undersong v{ver} -> {out}  (stem {s})", flush=True)

    every_live = live_items()
    live_opus = audio_gate(every_live)
    play = playable(every_live)
    html_gate("itch", play, a.allow_no_index)
    full = play + source_items()
    html_gate("FULL", full, a.allow_no_index)
    archive = archive_items(out)
    for need in ("JasonGraceTheme.wav", "THATJAM2.WAV"):
        if not any(arc == need for _, arc in archive):
            print(f"WARN ARCHIVE_FULL: master {need} is not in the tree")
    need_unpacked = not a.no_exe and not a.portable_only
    need_portable = not a.no_exe and not a.unpacked_only
    unpacked = portable = None
    if not a.no_exe:
        unpacked, portable = desktop_gate(dist, ver, live_opus, need_portable=need_portable)
    print(f"gates OK: itch {len(play)} files, FULL {len(full)} files, ARCHIVE_FULL {len(archive)} files", flush=True)
    if a.check:
        return 0

    os.makedirs(out, exist_ok=True)
    code, made = 0, []
    if not a.desktop_only and not a.unpacked_only and not a.portable_only:
        for suffix, items, label in (("-itch.zip", play, "Kind=HTML, upload this"), ("_FULL.zip", full, "Kind=HTML + source"),
                                     ("_ARCHIVE_FULL.zip", archive, "the full blossoming")):
            c, info = write_zip(os.path.join(out, s + suffix), items, label)
            code |= c
            if info:
                made.append(info)
    if need_unpacked:
        win = [(ap_, "win-unpacked/" + rel) for ap_, rel in walk(unpacked, skip_dirs=set())]
        c, info = write_zip(os.path.join(out, s + "-win-unpacked.zip"), win, "the desktop folder")
        code |= c
        if info:
            made.append(info)
    if need_portable:
        dst = os.path.join(out, s + "-win64.exe")
        if os.path.exists(dst):
            print(f"KEEP-FOREVER {os.path.basename(dst)} exists; not rewritten")
            code |= 2
        else:
            tmp = dst + ".partial"
            shutil.copy2(portable, tmp)
            if os.path.getsize(tmp) != os.path.getsize(portable) or sha256(tmp) != sha256(portable):
                os.remove(tmp)
                fail("the exe copy does not match its source")
            os.replace(tmp, dst)
            mb = os.path.getsize(dst) / 1048576
            print(f"WROTE {os.path.basename(dst)}  {mb:.1f} MB  (portable, whole)", flush=True)
            made.append({"file": os.path.basename(dst), "files": 1, "mb": round(mb, 1)})
    if made and code == 2:
        # Earlier step(s) already built part of this version's set; this pass cleanly added new artifacts without rewriting anything.
        code = 0
    print("PACKAGE-DONE " + json.dumps({"version": ver, "out": out, "made": made, "code": code}), flush=True)
    return code


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
