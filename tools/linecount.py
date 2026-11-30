#!/usr/bin/env python3
"""Per-language line count for Undersong (POLYGLOT_ITCH_PLAYBOOK MUST 12; ALTARCATION's linecount.py, adapted).

Rewrites the block between <!-- LINECOUNT:START --> and <!-- LINECOUNT:END --> in ROADMAP.md: the hand-written code
per language, its total, then the generated / docs / data rows, then the GRAND TOTAL. Never hand-edit that block.
Not counted: assets/, vendor/, node_modules, dist-desktop, _playbooks, build outputs and caches, generated Wasm
(.wasm is binary; generated glue dirs pkg/ pkg-*/ generated/ polyitch/ are skipped), package-lock.json.

  python tools/linecount.py                    rewrite ROADMAP.md (the lead creates it with the markers)
  python tools/linecount.py --print            print the block, write nothing
  python tools/linecount.py --roadmap <path>   write into another file (a test against a scratch ROADMAP)
  python tools/linecount.py --version 0.50     when live/src/version.js does not exist yet
"""
import argparse
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRODUCT = "Undersong"
SKIP = {".git", "__pycache__", "node_modules", "dist-desktop", "_playbooks", "assets", "vendor", "_stage", "_perf",
        "_trial_ship", "_ship_logs", "target", "zig-cache", ".zig-cache", "zig-out", "bin", "obj", "pkg", "generated",
        "polyitch", ".vs", ".vscode", ".idea", ".claude", ".codex"}
SKIP_FILES = {"package-lock.json"}
START, END = "<!-- LINECOUNT:START -->", "<!-- LINECOUNT:END -->"

# (label, what it is, test(posix relpath, ext) -> bool). First match wins, so the specific rows come first.
HAND = [
    ("JavaScript", "the game in live/, the Electron wrap, the Node tools",
     lambda p, e: e in (".js", ".mjs", ".cjs")),
    ("Python", "tools: packaging, line count, music and art passes", lambda p, e: e == ".py"),
    ("C", "native kernels (Wasm)", lambda p, e: e in (".c", ".h") and not p.startswith("cpp/")),
    ("C++", "emcc kernels", lambda p, e: e in (".cpp", ".cc", ".cxx", ".hpp", ".hh") or (e == ".h" and p.startswith("cpp/"))),
    ("Rust", "rust/src", lambda p, e: e == ".rs"),
    ("Zig", "zig/", lambda p, e: e == ".zig"),
    ("WAT", "hand-written WebAssembly text", lambda p, e: e == ".wat"),
    ("AssemblyScript / TS", "assembly/ and any TypeScript", lambda p, e: e == ".ts"),
    ("Go (TinyGo)", "go/", lambda p, e: e == ".go"),
    ("D", "d/", lambda p, e: e == ".d"),
    ("Grain", "grain/", lambda p, e: e == ".gr"),
    ("Odin", "odin/", lambda p, e: e == ".odin"),
    ("C#", "csharp/", lambda p, e: e == ".cs"),
    ("Malbolge", "malbolge/", lambda p, e: e in (".mb", ".mal")),
    ("PowerShell", "build scripts", lambda p, e: e == ".ps1"),
    ("HTML", "the page", lambda p, e: e in (".html", ".htm")),
    ("CSS", "the look", lambda p, e: e == ".css"),
]
OTHER = [
    ("JSON data", "data the game and tools read (live/data, tools, docs); package-lock.json excluded", lambda p, e: e == ".json"),
    ("Markdown docs", "ROADMAP, docs/, readme", lambda p, e: e == ".md"),
]


def read_version():
    p = os.path.join(ROOT, "live", "src", "version.js")
    if not os.path.isfile(p):
        return None
    m = re.search(r"VERSION\s*=\s*['\"]([^'\"]+)['\"]", open(p, encoding="utf-8").read())
    return m.group(1) if m else None


def files():
    for dp, dn, fns in os.walk(ROOT):
        dn[:] = sorted(d for d in dn if d not in SKIP and not d.startswith("pkg-") and not d.startswith("dist-"))
        for fn in sorted(fns):
            if fn in SKIP_FILES or fn.endswith((".min.js", ".bundle.js")):
                continue
            ap = os.path.join(dp, fn)
            yield ap, os.path.relpath(ap, ROOT).replace("\\", "/"), os.path.splitext(fn)[1].lower()


def tally():
    rows = {label: [0, 0] for label, _, _ in HAND + OTHER}
    for ap, rel, ext in files():
        for label, _, test in HAND + OTHER:
            if test(rel, ext):
                with open(ap, encoding="utf-8", errors="replace") as f:
                    rows[label][0] += sum(1 for _ in f)
                rows[label][1] += 1
                break
    return rows


def block(ver):
    rows = tally()
    out = [START, f"## Line count: {PRODUCT} v{ver}", "",
           "| Language | lines | files | what it is |", "|---|---:|---:|---|"]
    hand_l = hand_f = 0
    for label, what, _ in HAND:
        l, f = rows[label]
        if f:
            out.append(f"| {label} | {l} | {f} | {what} |")
            hand_l += l
            hand_f += f
    out.append(f"| **HAND-WRITTEN CODE** | **{hand_l}** | **{hand_f}** | every language above |")
    grand_l, grand_f = hand_l, hand_f
    for label, what, _ in OTHER:
        l, f = rows[label]
        out.append(f"| {label} | {l} | {f} | {what} |")
        grand_l += l
        grand_f += f
    out.append(f"| **GRAND TOTAL** | **{grand_l}** | **{grand_f}** | |")
    out.append("")
    out.append("_Written by `python tools/linecount.py`; do not hand-edit. Not counted: assets/, vendor/, node_modules, "
               "dist-desktop, _playbooks, build outputs, generated Wasm._")
    out.append(END)
    return "\n".join(out) + "\n"


def main():
    ap = argparse.ArgumentParser(description="Per-language line count into ROADMAP.md's LINECOUNT block.")
    ap.add_argument("--roadmap", default=os.path.join(ROOT, "ROADMAP.md"))
    ap.add_argument("--version", help="when live/src/version.js does not exist yet")
    ap.add_argument("--print", action="store_true", help="print the block only")
    a = ap.parse_args()
    ver = read_version() or a.version
    if not ver:
        sys.exit("LINECOUNT-FAIL no VERSION in live/src/version.js and no --version")
    text = block(ver)
    print(text)
    if a.print:
        return 0
    if not os.path.isfile(a.roadmap):
        sys.exit(f"LINECOUNT-FAIL {a.roadmap} does not exist (the lead creates ROADMAP.md with the markers)")
    src = open(a.roadmap, encoding="utf-8").read()
    if START not in src or END not in src:
        sys.exit(f"LINECOUNT-FAIL {os.path.basename(a.roadmap)} has no {START} ... {END} markers")
    new = re.sub(re.escape(START) + r".*?" + re.escape(END) + r"\n?", lambda m: text, src, count=1, flags=re.S)
    with open(a.roadmap, "w", encoding="utf-8", newline="\n") as f:
        f.write(new)
    print(f"LINECOUNT-OK {PRODUCT} v{ver} -> {a.roadmap}")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
