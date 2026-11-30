#!/usr/bin/env python3
"""One command ships Undersong: version check -> line count -> 3 HTML/source zips -> electron-builder dir -> smoke -> win-unpacked zip -> portable EXE strictly LAST -> verify -> table -> courtesy RAM release.

EASYBUTTON SURFEIT UNTHROTTLE (Douglas, 2026-11-07):
Before each heavy step, `ship_release.py` measures available physical RAM (`GlobalMemoryStatusEx.ullAvailPhys`).
If available RAM is below `--surfeit-gb` (default 12.0 GB), it presses `gentle.py release` (the easy button) once to free RAM
and echoes `GENTLE-RELEASE RAM before X GB available -> after Y GB available` verbatim.
Whenever available RAM is `>= --surfeit-gb` (unless `--force-gentle` is passed), `gentle.py` throttling is TURNED OFF so the
build vigorously uses the freed RAM at full Normal CPU priority and Normal disk I/O instead of starving under `ProcessIoPriority = 0`.
Only if free RAM remains below `--surfeit-gb` after pressing the easy button does a step run inside `gentle.py run --preset ship --release`.

Every `GENTLE-RELEASE RAM before X GB available -> after Y GB available` line and every verdict line is echoed here and kept
in the receipt, so the agent can repeat them in chat without exception.
Fail-closed: the first failed step stops the ship. KEEP-FOREVER is package_zips.py's: nothing shipped is rewritten.

  python tools/ship_release.py                   the real ship, artifacts in the project root (4 zips first, EXE last)
  python tools/ship_release.py --version-check   only check that live/src/version.js, package.json and the lock agree
  python tools/ship_release.py --no-exe          the three HTML/source zips only (no electron-builder, no smoke)
  python tools/ship_release.py --force-gentle    force gentle.py throttling even when >= 12 GB free RAM is available
  python tools/ship_release.py --out _trial_ship --version 0.50 --allow-no-index   a trial, all output in _trial_ship/
Logs and receipt.json: <dist>/_ship_logs-v<X_YY>/ (dist-desktop/ for the real ship; <out>/dist-desktop for a trial).
"""
import argparse
import ctypes
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import package_zips as pz  # noqa: E402  (the same gates and names the packager uses)

GENTLE = "D:/dps phaser projects/tools/gentle.py"
PY = sys.executable
NODE = shutil.which("node") or "C:/Program Files/nodejs/node.exe"
VERDICT = re.compile(r"^(GENTLE-RELEASE|GENTLE-OK|GENTLE-FAIL|GENTLE-STOP|GENTLE-REFUSED|GENTLE-DEADLINE)\b")
gentle_lines = []
LOCK_PAUSE = 30   # s between tries (house rule: wait 30-60 s on GENTLE-REFUSED 9)
LOCK_TRIES = 60   # x 30 s: how long a step waits for another agent's heavy job (--lock-wait minutes)


class _MEMORYSTATUSEX(ctypes.Structure):
    _fields_ = [
        ("dwLength", ctypes.c_ulong),
        ("dwMemoryLoad", ctypes.c_ulong),
        ("ullTotalPhys", ctypes.c_ulonglong),
        ("ullAvailPhys", ctypes.c_ulonglong),
        ("ullTotalPageFile", ctypes.c_ulonglong),
        ("ullAvailPageFile", ctypes.c_ulonglong),
        ("ullTotalVirtual", ctypes.c_ulonglong),
        ("ullAvailVirtual", ctypes.c_ulonglong),
        ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
    ]


def free_ram_gb():
    if os.name != "nt":
        return 16.0
    st = _MEMORYSTATUSEX()
    st.dwLength = ctypes.sizeof(_MEMORYSTATUSEX)
    if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(st)):
        return st.ullAvailPhys / (1024.0 ** 3)
    return 0.0


def say(msg):
    print(msg, flush=True)


def press_easybutton(tag):
    """Press gentle's easy button (`gentle.py release`), echo every GENTLE-RELEASE line verbatim, return free GB."""
    if not os.path.isfile(GENTLE):
        return free_ram_gb()
    p = subprocess.run([PY, GENTLE, "release"], cwd=ROOT, capture_output=True, text=True,
                       encoding="utf-8", errors="replace", env=dict(os.environ, PYTHONUTF8="1"))
    for line in (p.stdout + "\n" + p.stderr).splitlines():
        line = line.strip()
        if VERDICT.match(line):
            gentle_lines.append(f"{tag}: {line}")
            say(f"  {line}")
    return free_ram_gb()


def run_step(name, cmd, logs, preset="ship", deadline=1800, guard_ok=False, surfeit_gb=12.0, force_gentle=False):
    """Run one heavy step. If free RAM < surfeit_gb, press the easy button once; if free RAM >= surfeit_gb (and not
    force_gentle), turn gentle OFF and run direct at full CPU & Normal disk I/O! Otherwise run under gentle --release."""
    log = os.path.join(logs, name + ".log")
    guard = os.path.join(logs, name + "-guard.log")
    avail = free_ram_gb()
    if avail < surfeit_gb and not force_gentle:
        say(f"  {name}: {avail:.1f} GB available < {surfeit_gb:.1f} GB surfeit threshold -> pressing easybutton first")
        avail = press_easybutton(f"{name}-pre")
    if avail >= surfeit_gb and not force_gentle:
        t0 = time.time()
        say(f"[{time.strftime('%H:%M:%S')}] {name} [SURFEIT-UNTHROTTLE: {avail:.1f} GB free >= {surfeit_gb:.1f} GB, gentle OFF]: {' '.join(str(c) for c in cmd)}")
        with open(log, "w", encoding="utf-8") as lf:
            p = subprocess.run(cmd, cwd=ROOT, stdout=lf, stderr=subprocess.STDOUT, timeout=deadline + 120,
                               env=dict(os.environ, PYTHONUTF8="1"))
        dt = time.time() - t0
        after_gb = free_ram_gb()
        with open(guard, "w", encoding="utf-8") as gf:
            gf.write(f"SURFEIT-DIRECT rc={p.returncode} seconds={dt:.1f} start_free_gb={avail:.2f} end_free_gb={after_gb:.2f}\n")
        say(f"  SURFEIT-OK {name}: {dt:.1f} s (free RAM {avail:.1f} GB -> {after_gb:.1f} GB, gentle OFF)")
        job = open(log, encoding="utf-8", errors="replace").read() if os.path.isfile(log) else ""
        if p.returncode:
            tail = "\n".join(job.splitlines()[-25:])
            raise RuntimeError(f"{name} failed (exit {p.returncode}); log {log}\n{tail}")
        return 0, job

    for attempt in range(1, LOCK_TRIES + 1):
        command = [PY, GENTLE, "run", "--preset", preset, "--release", "--deadline", str(deadline), "--log", log, "--", *cmd]
        say(f"[{time.strftime('%H:%M:%S')}] {name} [GENTLE {preset}, {avail:.1f} GB free]: {' '.join(str(c) for c in cmd)}")
        with open(guard, "w", encoding="utf-8") as f:
            p = subprocess.run(command, cwd=ROOT, stdout=f, stderr=subprocess.STDOUT, timeout=deadline + 120,
                               env=dict(os.environ, PYTHONUTF8="1"))
        text = open(guard, encoding="utf-8", errors="replace").read()
        for line in text.splitlines():
            if VERDICT.match(line):
                gentle_lines.append(f"{name}: {line}")
                say(f"  {line}")
        if p.returncode == 9 and "lock" in text.lower() and attempt < LOCK_TRIES:
            say(f"  {name}: refused, another heavy job holds gentle's lock; retrying in {LOCK_PAUSE} s ({attempt}/{LOCK_TRIES})")
            time.sleep(LOCK_PAUSE)
            continue
        break
    job = open(log, encoding="utf-8", errors="replace").read() if os.path.isfile(log) else ""
    if p.returncode in (3, 9) and guard_ok:
        say(f"  {name}: stopped/refused by gentle's guard ({p.returncode}): written down as NOT RUN, never as passed")
        return p.returncode, job
    if p.returncode:
        tail = "\n".join((job or text).splitlines()[-25:])
        raise RuntimeError(f"{name} failed (exit {p.returncode}); log {log}\n{tail}")
    return 0, job


def version_check(ver_override=None):
    """live/src/version.js, package.json and package-lock.json agree; the page knows the desktop bridge."""
    problems, notes = [], []
    ver = pz.read_version()
    if not ver:
        if ver_override:
            notes.append(f"live/src/version.js missing: using --version {ver_override} (trial)")
            ver = ver_override
        else:
            problems.append("live/src/version.js has no VERSION (export const VERSION = '0.50';)")
            return None, problems, notes
    elif ver_override and ver_override != ver:
        problems.append(f"--version {ver_override} disagrees with live/src/version.js {ver}")
    want = f"{ver}.0" if ver.count(".") == 1 else ver
    pkg = json.load(open(os.path.join(ROOT, "package.json"), encoding="utf-8"))
    if pkg.get("version") != want:
        problems.append(f"package.json version {pkg.get('version')} is not {want}")
    lock_p = os.path.join(ROOT, "package-lock.json")
    if os.path.isfile(lock_p):
        lock = json.load(open(lock_p, encoding="utf-8"))
        lv = (lock.get("packages", {}).get("", {}) or {}).get("version")
        if lock.get("version") != want or lv != want:
            problems.append(f"package-lock.json version {lock.get('version')}/{lv} is not {want}")
    b = pkg.get("build", {})
    if b.get("productName") != pz.PRODUCT or b.get("portable", {}).get("artifactName") != "undersong-v${version}-win64.exe":
        problems.append("package.json build.productName / portable.artifactName changed")
    if "**/*.opus" not in b.get("asarUnpack", []) or "!live/**/*.ogg" not in b.get("files", []):
        problems.append("package.json build must unpack **/*.opus and exclude live/**/*.ogg")
    # the exe carries .opus only: the page must ask for it when window.undersongDesktop is there
    js = [os.path.join(dp, f) for dp, dn, fs in os.walk(pz.LIVE) for f in fs if f.endswith((".js", ".mjs", ".html"))
          and "vendor" not in dp]
    asks = any("undersongDesktop" in open(p, encoding="utf-8", errors="replace").read() for p in js)
    if not asks:
        notes.append("WARN no live/ script mentions window.undersongDesktop: the exe has no .ogg, so the page must ask for .opus there")
    road = os.path.join(ROOT, "ROADMAP.md")
    if not os.path.isfile(road) or "<!-- LINECOUNT:START -->" not in open(road, encoding="utf-8").read():
        notes.append("WARN ROADMAP.md (with LINECOUNT markers) is missing: the line count cannot be written")
    return ver, problems, notes


def zip_facts(path):
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        bad = z.testzip()
    return names, bad


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def verify(out, s, live_opus, no_exe):
    """Each zip opens; itch/FULL: index.html at root, <= 1000 files, no .opus; ARCHIVE: the masters; the exe is there and
    whole; win-unpacked: the exe, app.asar, and every .opus in resources/app.asar.unpacked, no .ogg."""
    rows, problems = [], []

    def row(name, files, ok, why):
        p = os.path.join(out, name)
        mb = os.path.getsize(p) / 1048576 if os.path.isfile(p) else 0
        rows.append(dict(file=name, files=files, mb=round(mb, 1), sha256=sha256(p)[:16] if os.path.isfile(p) else "",
                         ok=ok, why=why))
        if not ok:
            problems.append(f"{name}: {why}")

    for suffix in ("-itch.zip", "_FULL.zip"):
        name = s + suffix
        p = os.path.join(out, name)
        if not os.path.isfile(p):
            row(name, 0, False, "missing")
            continue
        names, bad = zip_facts(p)
        why = []
        if bad:
            why.append(f"corrupt {bad}")
        if "index.html" not in names:
            why.append("no index.html at root")
        if len(names) > pz.CAP:
            why.append(f"{len(names)} > {pz.CAP} files")
        if any(n.lower().endswith(".opus") for n in names):
            why.append("carries .opus")
        if any("\\" in n for n in names):
            why.append("backslash name")
        row(name, len(names), not why, "; ".join(why) or "opens; index.html at root; no .opus; under the cap")
    name = s + "_ARCHIVE_FULL.zip"
    p = os.path.join(out, name)
    if os.path.isfile(p):
        names, bad = zip_facts(p)
        missing = [m for m in ("JasonGraceTheme.wav", "THATJAM2.WAV") if m not in names]
        why = ([f"corrupt {bad}"] if bad else []) + ([f"no master {', '.join(missing)}"] if missing else [])
        row(name, len(names), not why, "; ".join(why) or "opens; masters inside")
    else:
        row(name, 0, False, "missing")
    if not no_exe:
        name = s + "-win-unpacked.zip"
        p = os.path.join(out, name)
        if os.path.isfile(p):
            names, bad = zip_facts(p)
            unp = [n for n in names if n.startswith("win-unpacked/resources/app.asar.unpacked/") and n.lower().endswith(".opus")]
            why = [f"corrupt {bad}"] if bad else []
            if f"win-unpacked/{pz.PRODUCT}.exe" not in names:
                why.append(f"no win-unpacked/{pz.PRODUCT}.exe")
            if "win-unpacked/resources/app.asar" not in names:
                why.append("no app.asar")
            if len(unp) != live_opus or not unp:
                why.append(f"{len(unp)} .opus in app.asar.unpacked, live/ has {live_opus}")
            if any(n.lower().endswith((".ogg", ".wav", ".mp3", ".flac")) for n in names):
                why.append("an .ogg or master rode in")
            row(name, len(names), not why, "; ".join(why) or f"opens; {pz.PRODUCT}.exe; {len(unp)} .opus unpacked; no .ogg")
        else:
            row(name, 0, False, "missing")
        name = s + "-win64.exe"
        p = os.path.join(out, name)
        if os.path.isfile(p):
            ok, why = pz.portable_whole(p)
            row(name, 1, ok, why)
        else:
            row(name, 0, False, "missing")
    return rows, problems


def table(rows):
    w = max(len(r["file"]) for r in rows)
    lines = [f"{'artifact'.ljust(w)}  {'files':>6}  {'MB':>8}  {'sha256[:16]':16}  verdict",
             f"{'-' * w}  {'-' * 6}  {'-' * 8}  {'-' * 16}  -------"]
    for r in rows:
        lines.append(f"{r['file'].ljust(w)}  {r['files']:>6}  {r['mb']:>8.1f}  {r['sha256']:16}  {'OK  ' if r['ok'] else 'FAIL'} {r['why']}")
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser(description="Ship Undersong: linecount, electron-builder, smoke, zips, verify.")
    ap.add_argument("--version-check", action="store_true", help="only check the versions agree, then stop")
    ap.add_argument("--no-exe", action="store_true", help="skip electron-builder, the smoke, the win-unpacked zip and the exe")
    ap.add_argument("--no-smoke", action="store_true", help="skip the unpacked exe's --us-smoke")
    ap.add_argument("--out", default=ROOT, help="where the artifacts go (default: the project root)")
    ap.add_argument("--version", help="TRIAL: the version to use while live/src/version.js does not exist")
    ap.add_argument("--allow-no-index", action="store_true", help="TRIAL ONLY: let a live/ without index.html through")
    ap.add_argument("--lock-wait", type=float, default=30, help="minutes a step waits for gentle's lock (default 30)")
    ap.add_argument("--surfeit-gb", type=float, default=12.0, help="free RAM GB threshold at/above which gentle is turned OFF (default 12.0)")
    ap.add_argument("--force-gentle", action="store_true", help="always use gentle.py even when free RAM >= --surfeit-gb")
    ap.add_argument("--no-courtesy-release", action="store_true", help="skip the post-ship courtesy RAM release press")
    ap.add_argument("--roadmap", help="line-count target (default ROADMAP.md; a trial may point at a scratch copy)")
    a = ap.parse_args()
    global LOCK_TRIES
    LOCK_TRIES = max(1, int(a.lock_wait * 60 / LOCK_PAUSE))
    out = os.path.abspath(a.out if os.path.isabs(a.out) else os.path.join(ROOT, a.out))
    trial = os.path.normcase(out) != os.path.normcase(ROOT)
    dist = os.path.join(out, "dist-desktop") if trial else os.path.join(ROOT, "dist-desktop")

    ver, problems, notes = version_check(a.version)
    for n in notes:
        say(n)
    if problems:
        for p in problems:
            say("VERSION-FAIL " + p)
        return 1
    want = f"{ver}.0" if ver.count(".") == 1 else ver
    s = pz.stem(ver)
    say(f"VERSION-OK Undersong v{ver} (package.json {want}) -> {s}-*  out={out}")
    if a.version_check:
        taken = [n for n in (s + x for x in ("-itch.zip", "_FULL.zip", "_ARCHIVE_FULL.zip", "-win-unpacked.zip", "-win64.exe"))
                 if os.path.exists(os.path.join(out, n))]
        say("KEEP-FOREVER: already shipped, will not be rewritten: " + (", ".join(taken) if taken else "none (all five names free)"))
        return 0

    logs = os.path.join(dist, f"_ship_logs-v{ver.replace('.', '_')}")
    os.makedirs(logs, exist_ok=True)
    started = time.time()
    steps, smoke = [], None
    try:
        # 1. the line count (light: no gentle)
        road = a.roadmap or os.path.join(ROOT, "ROADMAP.md")
        lc = subprocess.run([PY, os.path.join(ROOT, "tools", "linecount.py"), "--roadmap", road] + (["--version", ver] if a.version else []),
                            cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
        open(os.path.join(logs, "linecount.log"), "w", encoding="utf-8").write(lc.stdout + lc.stderr)
        if lc.returncode:
            if trial:
                say("linecount: " + (lc.stderr or lc.stdout).strip().splitlines()[-1] + " (trial: noted, not fatal)")
                steps.append("linecount:skipped")
            else:
                raise RuntimeError("linecount failed: " + (lc.stderr or lc.stdout).strip()[-400:])
        else:
            grand = re.search(r"GRAND TOTAL\*\* \| \*\*(\d+)\*\*", lc.stdout)
            say(f"linecount OK: GRAND TOTAL {grand.group(1) if grand else '?'} lines -> {road}")
            steps.append("linecount")
        live_opus = pz.audio_gate(pz.live_items())

        # 2. ZIPS 1..3 FIRST: -itch.zip, _FULL.zip, _ARCHIVE_FULL.zip
        extra_pz = (["--version", a.version] if a.version else []) + (["--allow-no-index"] if a.allow_no_index else [])
        cmd_html = [PY, os.path.join(ROOT, "tools", "package_zips.py"), "--out", out, "--dist", dist, "--no-exe", *extra_pz]
        run_step("package-zips-html", cmd_html, logs, preset="ship", deadline=1500, surfeit_gb=a.surfeit_gb, force_gentle=a.force_gentle)
        steps.append("package-zips-html")

        # 3. Desktop unpacked -> smoke -> ZIP 4 (-win-unpacked.zip) -> portable EXE STRICTLY LAST (-win64.exe)
        if not a.no_exe:
            rel = os.path.relpath(dist, ROOT).replace("\\", "/")
            unpacked_rel = f"{rel}/win-unpacked"
            run_step("electron-builder-dir", [NODE, "node_modules/electron-builder/out/cli/cli.js", "--win", "dir",
                                              f"--config.directories.output={rel}"], logs, preset="ship", deadline=1800,
                     surfeit_gb=a.surfeit_gb, force_gentle=a.force_gentle)
            steps.append("electron-builder-dir")
            exe = os.path.join(dist, "win-unpacked", pz.PRODUCT + ".exe")
            if not a.no_smoke:
                rc, job = run_step("desktop-smoke", [exe, "--us-smoke"], logs, preset="test", deadline=180, guard_ok=True,
                                   surfeit_gb=a.surfeit_gb, force_gentle=a.force_gentle)
                lines = [l for l in job.splitlines() if l.startswith("US-SMOKE ")]
                if rc in (3, 9):
                    steps.append("desktop-smoke:not-run(gentle guard)")
                elif not lines:
                    raise RuntimeError("desktop smoke printed no US-SMOKE line")
                else:
                    smoke = json.loads(lines[-1].split("US-SMOKE ", 1)[1])
                    say("  US-SMOKE " + json.dumps(smoke))
                    if smoke.get("failed"):
                        if trial and a.allow_no_index:
                            steps.append("desktop-smoke:failed(trial, no index.html yet)")
                        else:
                            raise RuntimeError("desktop smoke failed: " + "; ".join(smoke["failed"]))
                    else:
                        steps.append("desktop-smoke")
            # ZIP 4: -win-unpacked.zip (written BEFORE building the portable .exe!)
            cmd_unp = [PY, os.path.join(ROOT, "tools", "package_zips.py"), "--out", out, "--dist", dist, "--unpacked-only", *extra_pz]
            run_step("package-zips-unpacked", cmd_unp, logs, preset="ship", deadline=1500, surfeit_gb=a.surfeit_gb, force_gentle=a.force_gentle)
            steps.append("package-zips-unpacked")

            # ARTIFACT 5 (STRICTLY LAST): build portable exe from prepackaged win-unpacked, verify whole, copy to -win64.exe
            run_step("electron-builder-portable", [NODE, "node_modules/electron-builder/out/cli/cli.js", "--win", "portable",
                                                   "--prepackaged", unpacked_rel, f"--config.directories.output={rel}"],
                     logs, preset="ship", deadline=1800, surfeit_gb=a.surfeit_gb, force_gentle=a.force_gentle)
            steps.append("electron-builder-portable")
            cmd_port = [PY, os.path.join(ROOT, "tools", "package_zips.py"), "--out", out, "--dist", dist, "--portable-only", *extra_pz]
            run_step("package-exe-last", cmd_port, logs, preset="ship", deadline=900, surfeit_gb=a.surfeit_gb, force_gentle=a.force_gentle)
            steps.append("package-exe-last")

        # 4. verify what landed + courtesy RAM release press
        rows, problems = verify(out, s, live_opus, a.no_exe)
        say("")
        say(table(rows))
        if not a.no_courtesy_release:
            press_easybutton("courtesy-post-ship")
        receipt = dict(version=ver, out=out, trial=trial, steps=steps, smoke=smoke, artifacts=rows, gentle=gentle_lines,
                       seconds=round(time.time() - started, 1))
        json.dump(receipt, open(os.path.join(logs, "receipt.json"), "w", encoding="utf-8"), indent=2)
        if problems:
            raise RuntimeError("verify: " + "; ".join(problems))
        say(f"\nSHIPPED Undersong v{ver}: {len(rows)} artifacts verified in {time.time() - started:.0f} s"
            + (" (TRIAL)" if trial else "") + f"; receipt {os.path.join(logs, 'receipt.json')}")
        code = 0
    except Exception as e:
        say(f"\nSHIP-FAILED {e}")
        code = 1
    finally:
        if gentle_lines:
            say("\nGENTLE lines (repeat every one in chat):")
            for g in gentle_lines:
                say("  " + g)
    return code


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
