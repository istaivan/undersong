#!/usr/bin/env python3
"""Post-ship verification for Undersong: re-read the five artifacts on disk and say PASS or FAIL for each.

The companion to tools/ship_release.py + tools/package_zips.py (docs/SHIP.md): the packager proves what it MEANT to
write; this proves what is actually THERE, after the ship, with one command. Nothing is written; nothing is renamed.

  undersong-vX_YY-itch.zip          index.html at the zip root, <= 1000 files, .ogg present, no .opus, no masters
  undersong-vX_YY_FULL.zip          the same Kind=HTML rules (still playable), <= 1000 files, no .opus, no masters
  undersong-vX_YY_ARCHIVE_FULL.zip  both masters inside (JasonGraceTheme.wav, THATJAM2.WAV)
  undersong-vX_YY-win-unpacked.zip  Undersong.exe + resources/app.asar, .opus in resources/app.asar.unpacked/,
                                    no .ogg/.wav/.mp3
  undersong-vX_YY-win64.exe         the portable exe's 7z payload is whole (package_zips.portable_whole)

Every zip must also list cleanly: forward-slash names only (itch serves from Linux) and testzip() finds no corrupt
member. One PASS/FAIL line per artifact, then a summary; exit 1 on any FAIL, 0 only when all five pass.

The exe check reuses package_zips.portable_whole when that module imports cleanly (it does: stdlib only, main() is
__main__-guarded); a minimal local copy of the same check stands by if the import ever fails, and the exe line says
which one ran.

  python tools/verify_ship.py                                    the project root, version from live/src/version.js
  python tools/verify_ship.py --dir _trial_ship --version 0.50   a dry run against a trial ship folder
  python tools/verify_ship.py <project-root>                     another checkout's root (its live/src/version.js)
"""
import argparse
import os
import re
import struct
import sys
import zipfile
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLUG = "undersong"
PRODUCT = "Undersong"
CAP = 1000
MASTERS = (".wav", ".mp3", ".flac", ".aiff", ".aif")
MASTER_FILES = ("JasonGraceTheme.wav", "THATJAM2.WAV")

# ---------------------------------------------------------------- the exe payload check (package_zips', reused)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    from package_zips import portable_whole as _package_portable_whole
    EXE_CHECK_SOURCE = "package_zips.portable_whole"
except Exception as exc:  # pragma: no cover - only if package_zips stops importing cleanly
    _package_portable_whole = None
    EXE_CHECK_SOURCE = f"local re-implementation (package_zips import failed: {exc})"

SIG7Z = b"7z\xbc\xaf\x27\x1c"


def _portable_whole_local(path):
    """Minimal copy of package_zips.portable_whole: a 7z start header whose CRC holds, its end header INSIDE the
    file, that CRC good. Only used when package_zips cannot be imported."""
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


def portable_whole(path):
    return (_package_portable_whole or _portable_whole_local)(path)


# ---------------------------------------------------------------- names and version

def read_version(root):
    p = os.path.join(root, "live", "src", "version.js")
    if not os.path.isfile(p):
        return None
    m = re.search(r"VERSION\s*=\s*['\"]([^'\"]+)['\"]", open(p, encoding="utf-8").read())
    return m.group(1) if m else None


def stem(ver):
    return f"{SLUG}-v{ver.replace('.', '_')}"


def resolve_dir(raw, root):
    """--dir as package_zips resolves --out: absolute as-is, else under the project root (falling back to the cwd
    spelling when only that one exists)."""
    if os.path.isabs(raw):
        return os.path.abspath(raw)
    under_root = os.path.abspath(os.path.join(root, raw))
    if os.path.isdir(under_root) or not os.path.isdir(os.path.abspath(raw)):
        return under_root
    return os.path.abspath(raw)


# ---------------------------------------------------------------- the checks. Each returns (problems, detail);
# PASS is an empty problems list. Detail is what a PASS line reports.

def _files(names):
    return [n for n in names if not n.endswith("/")]


def _count(names, ext):
    return sum(1 for n in names if n.lower().endswith(ext))


def read_zip(path, problems):
    """(names, mb) for a zip that lists cleanly -- forward slashes only, testzip() clean -- else ([], 0.0)."""
    try:
        with zipfile.ZipFile(path) as zf:
            names = zf.namelist()
            bad_names = [n for n in names if "\\" in n]
            if bad_names:
                problems.append(f"{len(bad_names)} name(s) with backslashes (e.g. {bad_names[0]})")
            bad = zf.testzip()
            if bad is not None:
                problems.append(f"corrupt member {bad} (testzip)")
    except (zipfile.BadZipFile, OSError, RuntimeError) as exc:
        problems.append(f"does not list cleanly: {exc}")
        return [], 0.0
    return names, os.path.getsize(path) / 1048576


def check_playable(names, mb, problems):
    """itch and FULL share the Kind=HTML rules (docs/SHIP.md): playable from the zip root, under the itch ceiling,
    the .ogg twins only -- never an .opus, never a master."""
    files = _files(names)
    if "index.html" not in names:
        problems.append("no index.html at the zip root")
    if len(files) > CAP:
        problems.append(f"{len(files)} files; the itch ceiling is {CAP}")
    ogg, opus = _count(names, ".ogg"), _count(names, ".opus")
    if ogg == 0:
        problems.append("no .ogg inside (itch plays the .ogg twins)")
    if opus:
        problems.append(f"{opus} .opus inside; Opus is the exe's file, Ogg is itch's")
    masters = [n for n in files if n.lower().endswith(MASTERS)]
    if masters:
        problems.append(f"{len(masters)} master(s) inside (e.g. {masters[0]})")
    return f"{len(files)} files  {mb:.1f} MB  index.html@root  {ogg} .ogg / {opus} .opus"


def check_archive(names, mb, problems):
    files = _files(names)
    for need in MASTER_FILES:
        if not any(n == need or n.endswith("/" + need) for n in names):
            problems.append(f"master {need} is not inside")
    found = [need for need in MASTER_FILES if any(n == need or n.endswith("/" + need) for n in names)]
    return f"{len(files)} files  {mb:.1f} MB  masters: {', '.join(found) if found else 'none'}"


def check_win_unpacked(names, mb, problems):
    files = _files(names)
    if not any(n == "win-unpacked/" + PRODUCT + ".exe" or n.endswith("/win-unpacked/" + PRODUCT + ".exe")
               for n in names):
        problems.append(f"no win-unpacked/{PRODUCT}.exe")
    if not any(n.endswith("win-unpacked/resources/app.asar") for n in names):
        problems.append("no win-unpacked/resources/app.asar")
    unpacked_opus = [n for n in names
                     if "win-unpacked/resources/app.asar.unpacked/" in n and n.lower().endswith(".opus")]
    if not unpacked_opus:
        problems.append("no .opus under win-unpacked/resources/app.asar.unpacked/")
    for ext in (".ogg", ".wav", ".mp3"):
        n_ext = _count(names, ext)
        if n_ext:
            problems.append(f"{n_ext} {ext} inside; the exe plays .opus only")
    return (f"{len(files)} files  {mb:.1f} MB  {PRODUCT}.exe + resources/app.asar  "
            f"{len(unpacked_opus)} .opus unpacked  0 .ogg/.wav/.mp3")


ZIP_CHECKS = {
    "-itch.zip": check_playable,
    "_FULL.zip": check_playable,
    "_ARCHIVE_FULL.zip": check_archive,
    "-win-unpacked.zip": check_win_unpacked,
}


def check_artifact(path, suffix):
    """(ok, one-line report body) for the artifact at path."""
    if not os.path.isfile(path):
        return False, "MISSING from " + os.path.dirname(path)
    if suffix == "-win64.exe":
        try:
            ok, why = portable_whole(path)
        except OSError as exc:
            return False, f"cannot read the exe: {exc}"
        detail = f"{why}  [{EXE_CHECK_SOURCE}]"
        return ok, detail if ok else f"7z payload not whole: {why}  [{EXE_CHECK_SOURCE}]"
    problems = []
    names, mb = read_zip(path, problems)
    detail = ZIP_CHECKS[suffix](names, mb, problems) if names else ""
    if problems:
        return False, "; ".join(problems)
    return True, detail


ARTIFACTS = ("-itch.zip", "_FULL.zip", "_ARCHIVE_FULL.zip", "-win-unpacked.zip", "-win64.exe")


def main():
    ap = argparse.ArgumentParser(description="Verify Undersong's five ship artifacts on disk (read-only).")
    ap.add_argument("root", nargs="?", default=ROOT,
                    help="the project root (default: this tool's project root); live/src/version.js is read there")
    ap.add_argument("--dir", help="where the artifacts are (default: the project root; e.g. _trial_ship)")
    ap.add_argument("--version", help="override live/src/version.js (a trial shipped under an older version)")
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    out = resolve_dir(a.dir, root) if a.dir else root
    ver = a.version or read_version(root)
    if not ver:
        print(f"VERIFY-FAIL no VERSION in {os.path.join(root, 'live', 'src', 'version.js')} and no --version", flush=True)
        return 1
    s = stem(ver)
    print(f"Undersong v{ver} verify -> {out}  (stem {s})", flush=True)
    passed = 0
    for suffix in ARTIFACTS:
        ok, detail = check_artifact(os.path.join(out, s + suffix), suffix)
        passed += 1 if ok else 0
        print(f"{'PASS' if ok else 'FAIL'} {s}{suffix}  {detail}", flush=True)
    total = len(ARTIFACTS)
    if passed == total:
        print(f"VERIFY-OK {passed}/{total} artifacts pass (Undersong v{ver}, {out})", flush=True)
        return 0
    print(f"VERIFY-FAIL {passed}/{total} artifacts pass (Undersong v{ver}, {out})", flush=True)
    return 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
