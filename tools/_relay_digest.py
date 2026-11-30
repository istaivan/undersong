"""Compact relay digest. Paths from AGENTIC_SESSION_HYGIENE_PLAYBOOK (2026-11-06)
and ARGON_PLAYBOOK §1.1. Writes tools/_relay_digest.txt. Does not print transcripts.
"""
from __future__ import annotations

import json
import os
from datetime import datetime
from pathlib import Path

HOME = Path(r"C:\Users\exede")
ROOT = Path(r"D:\DPS Phaser Projects\Thatgamejam02 piece of music thatgamecompany November 2026")
OUT = Path(os.environ.get("TEMP", r"C:\Users\exede\AppData\Local\Temp")) / "undersong_relay_digest.txt"
CUTOFF = datetime(2026, 11, 7, 21, 0, 0).timestamp()  # after the stopped 0.55 attempt
NEEDLE = ("undersong", "thatgamejam", "thatgame", "piece of music", "jason grace")

STORES = [
    HOME / ".claude" / "projects",
    HOME / ".cursor" / "projects",
    HOME / ".local" / "share" / "muse" / "sessions",
    HOME / ".config" / "muse",
    HOME / ".gemini" / "antigravity-cli",
    HOME / ".gemini" / "antigravity",
    HOME / ".grok" / "sessions",
    HOME / ".codex",
]


def interesting(path: Path) -> bool:
    s = str(path).lower()
    if any(n in s for n in ("node_modules", "dist-desktop", ".git")):
        return False
    return any(n in s for n in ("thatgame", "undersong", "music thatgame", "november 2026", "thatgamejam"))


def walk_hits(root: Path, limit=40):
    hits = []
    if not root.exists():
        return [("MISSING", str(root), 0)]
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in ("node_modules", ".git", "Cache")]
        for name in filenames:
            p = Path(dirpath) / name
            try:
                st = p.stat()
            except OSError:
                continue
            if interesting(p) or (st.st_mtime >= CUTOFF and p.suffix.lower() in {".jsonl", ".json", ".pb", ".log", ".txt", ".md"}):
                if interesting(p) or "antigravity" in str(p).lower() or "muse" in str(p).lower():
                    hits.append((st.st_mtime, st.st_size, str(p)))
    hits.sort(reverse=True)
    return hits[:limit]


def text_of(obj, depth=0):
    if depth > 6:
        return ""
    if isinstance(obj, str):
        return obj
    if isinstance(obj, dict):
        parts = []
        for k in ("text", "content", "message", "prompt", "input", "output", "thinking"):
            if k in obj:
                parts.append(text_of(obj[k], depth + 1))
        if not parts:
            for v in obj.values():
                if isinstance(v, (str, dict, list)):
                    t = text_of(v, depth + 1)
                    if t:
                        parts.append(t)
                        if sum(len(x) for x in parts) > 4000:
                            break
        return "\n".join(p for p in parts if p)
    if isinstance(obj, list):
        return "\n".join(text_of(x, depth + 1) for x in obj[:8])
    return ""


def role_of(obj):
    if not isinstance(obj, dict):
        return ""
    for k in ("role", "type", "kind", "author"):
        v = obj.get(k)
        if isinstance(v, str):
            return v.lower()
        if isinstance(v, dict):
            r = v.get("role") or v.get("type")
            if isinstance(r, str):
                return r.lower()
    return ""


def tail_messages(path: Path, n=24):
    """Last n user/assistant text blobs from a jsonl, capped."""
    rows = []
    try:
        size = path.stat().st_size
    except OSError:
        return ["unreadable"]
    # Read at most the last 1.5 MB
    try:
        with path.open("rb") as f:
            if size > 1_500_000:
                f.seek(size - 1_500_000)
                f.readline()
            raw = f.read().decode("utf-8", errors="replace")
    except OSError as e:
        return [f"read error {e}"]
    for line in raw.splitlines():
        line = line.strip()
        if not line or line[0] not in "{[":
            continue
        try:
            obj = json.loads(line)
        except json.JSONDecodeError:
            continue
        # muse frames nest a JSON string
        if isinstance(obj, dict) and isinstance(obj.get("payload"), str) and obj["payload"][:1] in "{[":
            try:
                obj = json.loads(obj["payload"])
            except json.JSONDecodeError:
                pass
        blob = text_of(obj).strip()
        if not blob:
            continue
        role = role_of(obj) or "?"
        if role in ("system", "tool", "function", "tool_result", "function_call"):
            continue
        rows.append(f"[{role}] {blob[:1800]}")
    return rows[-n:]


def project_mtime():
    lines = []
    skip = {"node_modules", "dist-desktop", "_trial_ship", ".git", "tools"}
    newest = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in skip and not d.startswith(".")]
        for name in filenames:
            p = Path(dirpath) / name
            try:
                st = p.stat()
            except OSError:
                continue
            if st.st_mtime >= CUTOFF and p.suffix.lower() in {
                ".js", ".cjs", ".mjs", ".py", ".md", ".html", ".json", ".css", ".ps1"
            }:
                newest.append((st.st_mtime, st.st_size, str(p.relative_to(ROOT))))
    newest.sort(reverse=True)
    for ts, sz, rel in newest[:80]:
        lines.append(f"{datetime.fromtimestamp(ts):%H:%M:%S}  {sz:8d}  {rel}")
    return lines


def main():
    parts = ["# RELAY DIGEST", f"written {datetime.now():%Y-%m-%d %H:%M:%S}", ""]
    parts.append("## project files touched after 21:00")
    parts.extend(project_mtime())
    parts.append("")
    for store in STORES:
        parts.append(f"## STORE {store}")
        if not store.exists():
            parts.append("MISSING")
            parts.append("")
            continue
        hits = walk_hits(store, limit=18)
        if not hits:
            parts.append("(no name-matched or post-21:00 files in first walk cap)")
        for item in hits:
            if item[0] == "MISSING":
                parts.append("MISSING " + item[1])
                continue
            ts, sz, p = item
            parts.append(f"-- {datetime.fromtimestamp(ts):%H:%M:%S} {sz} {p}")
            # Only dump tails of files that look like this game OR are today's antigravity/muse logs under 8 MB
            low = p.lower()
            dump = interesting(Path(p)) or ("antigravity" in low and sz < 8_000_000) or ("muse" in low and sz < 8_000_000)
            if dump and Path(p).suffix.lower() in {".jsonl", ".json", ".log", ".txt", ".md"} and sz < 20_000_000:
                for row in tail_messages(Path(p), n=16):
                    parts.append(row)
                    parts.append("")
        parts.append("")
    text = "\n".join(parts)
    # hard cap
    if len(text) > 180_000:
        text = text[:180_000] + "\n\n[TRUNCATED]\n"
    OUT.write_text(text, encoding="utf-8")
    print(f"WROTE {OUT} bytes={OUT.stat().st_size} lines={text.count(chr(10))+1}")


if __name__ == "__main__":
    main()
