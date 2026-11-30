#!/usr/bin/env python3
"""Undersong's voices: strange digitized speech for every speaking thing, one audio sprite per tongue.

  python -I tools/gen_voice.py
    -> live/assets/voice/voice_<tongue>.ogg (libvorbis q4) + .opus (libopus 64k), live/assets/voice/voices.json,
       docs/VOICE_LEDGER.md

  Run it under gentle (DPS doctrine, one heavy job at a time):
    python "D:/dps phaser projects/tools/gentle.py" run --preset encode --release -- python -I tools/gen_voice.py

THE WORDS (tools/voice/undersong_tongues.py): a proto lexicon of Chord-tongue roots from languages.json's `proto`
phonology (fixed seed, one root per `meanings` entry, plus small words the phrase book needs), every descendant
word made by its tongue's ordered sound changes, then 2-6 word phrases (lore 6-10) per line kind with an English
gloss for the subtitles.

THE MOUTH: eSpeak NG (D:\\toolchains\\espeak-ng), a rule-based formant synthesizer (GPL-3.0-or-later, called as an
exe and never shipped; it is not generative AI). Each tongue's base voice, pitch and speed come from languages.json
(`espeak.map` turns the display spelling into the voice's own orthography first); the line's kind nudges the
prosody (a warn is lower, quicker and doubled by a discordant second voice; lore is slow).

THE DIGITIZING (tools/voice/undersong_dsp.py): one pass per tongue's `digitize` style (choir, stone, water, air,
lamp, bell, caravan, chapel, ledger, market, clear, hush), then every line to -18 LUFS (BS.1770) under a -1.5 dBFS
look-ahead ceiling (air -3.0, hush -2.0: their noise overshoots more in the codec), with short fades.

THE SPRITE: each tongue is ONE file (250 ms of silence before every line and after the last), so the whole voice
cast costs 24 audio files plus voices.json (itch caps an HTML upload at 1000 files). voices.json gives every line's
start and duration in seconds.

THE TALENT (as ALTARCATION): a take at voice_talent/<line id>.wav (any rate, mono or stereo) replaces the
placeholder on the next run and the ledger marks it "talent". It goes through its tongue's digitizing like the
placeholder did, so a human voice still sounds of its age; VOICE_TALENT_RAW=1 ships takes clean (levelled only).

THE LISTEN-CHECK: every encoded sprite is decoded again and measured: duration, peak, RMS, and per line the peak and
RMS, so no line is silent or clipped. The numbers go to the console and the ledger.
"""
import json
import os
import shutil
import site
import subprocess
import sys
import wave
import zlib
from concurrent.futures import ThreadPoolExecutor

try:
    import numpy as np
except ImportError:      # python -I leaves out the user site-packages, where this machine keeps numpy and scipy:
    site.addsitedir(site.getusersitepackages())   # add that one known directory back, by name, and nothing else
    import numpy as np
from scipy.signal import fftconvolve  # noqa: E402

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
sys.path.insert(0, os.path.join(TOOLS, "voice"))   # run with python -I: our own helpers only, named explicitly
import undersong_dsp as D        # noqa: E402
import undersong_tongues as T    # noqa: E402

LANG = os.path.join(ROOT, "live", "data", "languages.json")
OUT = os.path.join(ROOT, "live", "assets", "voice")
TALENT = os.path.join(ROOT, "voice_talent")
STAGE = os.path.join(TOOLS, "voice", "_stage")
DOCS = os.path.join(ROOT, "docs")
ESPEAK_DIR = r"D:\toolchains\espeak-ng\eSpeak NG"
ESPEAK = os.path.join(ESPEAK_DIR, "espeak-ng.exe")
FFMPEG = r"D:\toolchains\ffmpeg\bin\ffmpeg.exe"
SR = D.SR
GAP = 0.25
TARGET_LUFS = -18.0
CEILING_DB = -1.5
# a noisier style overshoots more in the codec (Vorbis rings on breath noise and 4-bit steps): more headroom there
CEILING_BY_STYLE = {"air": -3.0, "hush": -2.0}

# kind -> (pitch offset, speed offset) on the tongue's own eSpeak pitch and speed
PROSODY = {"greet": (0, 0), "farewell": (-2, -10), "calm": (5, -12), "warn": (-8, 12), "lore": (-4, -18),
           "trade": (4, 10), "decree": (0, -15), "fade": (0, -45), "chorus": (0, -25)}
WARN_DISCORD = 17        # a warn's second voice, this far up eSpeak's pitch scale, mixed at 40 %
CHOIR_PITCHES = {"choir": [0, -9, 8], "chorus": [0, -14, -6, 6, 13]}
WORD_GAP = {"chord": 3, "hush": 1}   # eSpeak -g, in 10 ms: the Chord-tongue holds every word


def say(msg):
    print(msg, flush=True)


def read_wav16(p):
    with wave.open(p, "rb") as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float64) / 32768
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    return x, sr


def write_wav16(p, x):
    with wave.open(p, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).round().astype("<i2").tobytes())


def decode(path, sr=SR):
    """Any audio file -> mono float at sr, through ffmpeg."""
    r = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                       check=True, stdout=subprocess.PIPE)
    return np.frombuffer(r.stdout, dtype="<f4").astype(np.float64)


def espeak(text, voice, pitch, speed, gap, wav):
    txt = wav[:-4] + ".txt"
    with open(txt, "w", encoding="utf-8") as f:
        f.write(text)
    subprocess.run([ESPEAK, f"--path={ESPEAK_DIR}", "-v", voice, "-b", "1", "-s", str(speed), "-p", str(pitch),
                    "-g", str(gap), "-w", wav, "-f", txt], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def plan_renders(line):
    """The eSpeak calls one line needs: [(pitch, speed)], the first is the line's own voice."""
    dp, ds = PROSODY[line["kind"]]
    jitter = 0 if line["tongue"] == "hush" else (zlib.crc32(line["id"].encode()) % 7) - 3   # five people, not one
    p = max(0, min(99, line["pitch"] + dp + jitter))
    s = max(80, line["speed"] + ds)
    line["say_pitch"], line["say_speed"] = p, s
    if line["style"] == "choir":
        offs = CHOIR_PITCHES["chorus" if line["kind"] == "chorus" else "choir"]
        return [(max(0, min(99, p + o)), s) for o in offs]
    if line["kind"] == "warn" and line["style"] != "hush":
        return [(p, s), (min(99, p + WARN_DISCORD), s)]
    return [(p, s)]


def line_audio(line, raws):
    """The renders (or the talent take) -> one finished, levelled line."""
    rng = np.random.default_rng(zlib.crc32(line["id"].encode()))
    talent = os.path.join(TALENT, line["id"] + ".wav")
    if os.path.isfile(talent):
        R = [decode(talent)]
        line["status"] = "talent"
        if os.environ.get("VOICE_TALENT_RAW") == "1":
            s, e = D.trim(R[0])
            x, lu = D.finish(R[0][s:e], TARGET_LUFS, CEILING_DB)
            return x, lu
    else:
        R = []
        for p in raws:
            x, sr = read_wav16(p)
            if sr != SR:
                x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
            R.append(x)
        line["status"] = "placeholder"
    s, e = D.trim(R[0])
    R = [D.pad(r, e - len(r))[s:e] for r in R]
    R = [r / (float(np.max(np.abs(r))) or 1) * 0.9 for r in R]
    if line["kind"] == "warn" and len(R) == 2 and line["style"] != "choir":
        x = R[0] + 0.4 * R[1]
        R = [x / (float(np.max(np.abs(x))) or 1) * 0.9]
    y = D.STYLES[line["style"]](R, line["kind"], rng)
    return D.finish(y, TARGET_LUFS, CEILING_BY_STYLE.get(line["style"], CEILING_DB))


def db(v):
    return round(20 * np.log10(max(v, 1e-9)), 1)


def listen_check(tid, src, lines):
    """Decode both shipped files and measure them against the timings in voices.json."""
    res = {}
    for ext in ("ogg", "opus"):
        y = decode(os.path.join(OUT, f"voice_{tid}.{ext}"))
        per = []
        for l in lines:
            a, b = int(l["start"] * SR), int((l["start"] + l["dur"]) * SR)
            seg = y[a:b]
            pk = float(np.max(np.abs(seg))) if len(seg) else 0.0
            per.append({"id": l["id"], "peak": pk, "rms": D.rms(seg) if len(seg) else 0.0})
        # where the sound really is, against the master: a decoder's offset would misplace every line
        n = min(len(src), len(y), SR * 4)
        c = fftconvolve(y[:n], src[:n][::-1], "full")[n - 1 - 400:n - 1 + 401] if n > 800 else np.zeros(801)
        res[ext] = {"seconds": round(len(y) / SR, 2), "peak_dbfs": db(float(np.max(np.abs(y)))), "rms_dbfs": db(D.rms(y)),
                    "line_peak_max_dbfs": db(max(p["peak"] for p in per)), "line_rms_min_dbfs": db(min(p["rms"] for p in per)),
                    "line_rms_max_dbfs": db(max(p["rms"] for p in per)),
                    "silent": [p["id"] for p in per if p["rms"] < 10 ** (-40 / 20)],
                    "clipped": [p["id"] for p in per if p["peak"] >= 0.999],
                    "offset_ms": round((int(np.argmax(c)) - 400) / SR * 1000, 2)}
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    for p in (ESPEAK, FFMPEG, LANG):
        if not os.path.isfile(p):
            raise SystemExit("missing: " + p)
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(TALENT, exist_ok=True)
    raw_dir = os.path.join(STAGE, "raw")
    shutil.rmtree(raw_dir, ignore_errors=True)
    os.makedirs(raw_dir, exist_ok=True)
    with open(LANG, encoding="utf-8") as f:
        lang = json.load(f)
    lines, words, loans, functions = T.build_lines(lang)
    spec = os.path.join(TOOLS, "fonts", "undersong-neume.spec.json")
    if os.path.isfile(spec):   # every display letter must be one the Undersong Neume font can draw
        with open(spec, encoding="utf-8") as f:
            cov = set(chr(c) for c in range(32, 127)) | set("".join(json.load(f)["coverage"][1:]))
        missing = sorted(set(c for l in lines for c in l["text"]) - cov)
        if missing:
            raise SystemExit("display letters outside the Neume font: " + "".join(missing))
        say("display text: every letter inside the Undersong Neume font's coverage")
    tongue_info = {t["id"]: t for t in lang["tongues"]}
    tongue_info["hush"] = lang["hush"]
    order = [t["id"] for t in sorted(lang["tongues"], key=lambda t: t["order"])] + ["hush"]
    say(f"lexicon: {len(lang['meanings'])} meanings + {len(functions)} small words; {len(lines)} lines in {len(order)} tongues")

    # 1. the mouth: every eSpeak render, four at a time
    jobs = []
    for l in lines:
        l["raws"] = []
        if os.path.isfile(os.path.join(TALENT, l["id"] + ".wav")):
            continue
        for k, (p, s) in enumerate(plan_renders(l)):
            wav = os.path.join(raw_dir, f"{l['id']}_{k}.wav")
            l["raws"].append(wav)
            jobs.append((l["espeak"], l["voice"], p, s, WORD_GAP.get(l["tongue"], 1), wav))
    for l in lines:
        if "say_pitch" not in l:
            plan_renders(l)
    with ThreadPoolExecutor(max_workers=4) as ex:
        list(ex.map(lambda j: espeak(*j), jobs))
    say(f"eSpeak NG renders: {len(jobs)}")

    # 2. the digitizing, the levelling, the sprites
    voices = {"about": "Undersong voice sprites (tools/gen_voice.py). Each tongue is one file; play [start, start+dur) "
                       "seconds. Pick .ogg in browsers and .opus in the desktop build. Glosses are the English subtitles.",
              "tongues": {}}
    checks = {}
    for tid in order:
        tl = [l for l in lines if l["tongue"] == tid]
        gap = np.zeros(int(GAP * SR))
        parts, pos = [gap], len(gap)
        for l in tl:
            x, lu = line_audio(l, l["raws"])
            l["lufs"] = round(lu, 1)
            l["start"] = round(pos / SR, 3)
            l["dur"] = round(len(x) / SR, 3)
            l["peak_master"] = db(float(np.max(np.abs(x))))
            parts += [x, gap]
            pos += len(x) + len(gap)
        sprite = np.concatenate(parts)
        master = os.path.join(STAGE, f"voice_{tid}.wav")
        write_wav16(master, sprite)
        base = os.path.join(OUT, f"voice_{tid}")
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", master, "-ac", "1", "-c:a", "libvorbis", "-q:a", "4", base + ".ogg"], check=True)
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", master, "-ac", "1", "-ar", "48000", "-c:a", "libopus", "-b:a", "64k", base + ".opus"], check=True)
        voices["tongues"][tid] = {"file": f"assets/voice/voice_{tid}", "digitize": tongue_info[tid]["digitize"],
                                  "lines": [dict({k: l[k] for k in ("id", "kind", "text", "gloss", "start", "dur")},
                                                 **({"talent": True} if l["status"] == "talent" else {})) for l in tl]}
        src = np.concatenate(parts)
        checks[tid] = listen_check(tid, src, tl)
        c = checks[tid]["ogg"]
        say(f"{tid:7s} {tongue_info[tid]['digitize']:8s} lines {len(tl):2d}  {c['seconds']:6.2f} s  peak {c['peak_dbfs']:6.1f} dBFS  "
            f"rms {c['rms_dbfs']:6.1f} dBFS  line rms {c['line_rms_min_dbfs']:.1f}..{c['line_rms_max_dbfs']:.1f}  "
            f"line LUFS {min(l['lufs'] for l in tl):.1f}..{max(l['lufs'] for l in tl):.1f}  "
            f"silent {len(c['silent'])} clipped {len(c['clipped'])} | opus offset {checks[tid]['opus']['offset_ms']} ms "
            f"silent {len(checks[tid]['opus']['silent'])} clipped {len(checks[tid]['opus']['clipped'])}")
    with open(os.path.join(OUT, "voices.json"), "w", encoding="utf-8") as f:
        json.dump(voices, f, ensure_ascii=False, indent=1)
    with open(os.path.join(STAGE, "listen_check.json"), "w", encoding="utf-8") as f:
        json.dump(checks, f, indent=1)
    shutil.rmtree(raw_dir, ignore_errors=True)
    write_ledger(lang, lines, words, loans, functions, order, tongue_info, checks)
    bad = [(t, e, k) for t, r in checks.items() for e in r for k in ("silent", "clipped") if r[e][k]]
    say(f"voice lines {len(lines)}  talent {sum(1 for l in lines if l['status'] == 'talent')}  files {len(os.listdir(OUT))}  "
        f"problems {bad if bad else 'none'}")
    if bad:
        raise SystemExit(2)


STYLE_NOTES = {
    "choir": "three eSpeak voices at different pitches (a chorus line: five), detuned by 4-8 cents so they beat slowly, each swelling on its own 0.27-0.51 Hz breath; a tall room (RT 1.6 s, chorus 2.4 s)",
    "stone": "four semitones down (tape-slow), tanh grit, 2 kHz low-pass, 8-bit sample-and-hold at 11 kHz, a cave (RT 0.55 s)",
    "water": "flanger (2-5 ms sweep at 0.23 Hz) plus two chorus heads (8-24 ms), fed back once, 5.2 kHz low-pass",
    "air": "a semitone up, band-passed 320-3600 Hz, plus band noise (1.3-7.8 kHz) that follows each syllable: a breath",
    "lamp": "warm: 3.4 kHz low-pass, saturation, 6-bit at 11 kHz, a lifted bottom, a flame's 7 / 12 Hz flicker",
    "bell": "ring modulation against a 587 Hz carrier (with 5 Hz vibrato), a short 880 Hz resonating comb, a bell-tower room",
    "caravan": "worn tape: wow 0.55 Hz and flutter 6.3 Hz on the read head, 140 Hz-5.5 kHz channel, saturation, hiss",
    "chapel": "a small stone room: Schroeder reverb, RT 0.95 s, 12 ms pre-delay",
    "ledger": "a clerk's speech chip, Gauntlet-like: 3.4 kHz, held at 8 kHz, 5 bits, tinny 180 Hz high-pass",
    "market": "bright and quick: 7 % faster (and higher), top lifted from 2.8 kHz, squeezed, a 9 ms busy double",
    "clear": "a light touch: 80 Hz high-pass and a little room",
    "hush": "no pitch at all: the speech's spectral envelope vocoded onto one fixed 92 Hz sawtooth, heavy ring modulation (311 Hz, 78 %), 4-bit at 11 kHz, 3-6 bursts of 4-bit static",
}


def md_cell(s):
    return str(s).replace("|", "\\|")


def write_ledger(lang, lines, words, loans, functions, order, info, checks):
    md = ["# Undersong — Voice Ledger", "",
          "Generated by `tools/gen_voice.py`; do not hand-edit (re-run the tool). Every spoken line of every sentient thing in",
          "the game, its tongue, its kind, its display text (romanised, the game's display spelling) and its English gloss (the",
          "subtitle; English is the default language). Line ids are the contract: record `voice_talent/<id>.wav` and re-run to",
          "replace a placeholder.", "",
          "## Method", "",
          "1. **Words.** A proto lexicon of Chord-tongue roots is drawn from `live/data/languages.json` `proto` (consonants, vowels,",
          f"   syllable patterns) with the fixed seed `{T.SEED}`: one root per `meanings` entry ({len(lang['meanings'])}), plus one per small",
          f"   word the phrase book needs ({len(functions)}: {', '.join(functions)}), each seeded by the word itself. Roots with three",
          "   vowels in a row, or a vowel beside its own twin, are redrawn (a held interval, not a pile-up). Every descendant word is",
          "   its parent's word through the tongue's ordered sound changes (chord -> tharsk -> cwyll -> lenno; chord -> olun -> ezhan",
          "   -> osve; chord -> miri -> tavar -> pakai -> common). The town's Common borrows ten words from the tongues below and",
          "   makes them its own with its changes: " + ", ".join(f"{m} (from {s})" for m, s in loans.items()) + ".",
          "   Person-words take the tongue's `suffix` (one per word, fixed); Pakai doubles a word for a plural. The Hush's",
          "   words are drawn fresh from its own flat phonology (C k t x z q, the one vowel e, CVC / CVCC).",
          "2. **Phrases.** Per line kind a phrase book of templates (an English gloss and a token list); each tongue draws",
          f"   {T.VARIANTS} per kind (seeded per tongue and kind), so tongues share some meanings and not others. Greet, farewell,",
          "   calm (a hostile person, calmed, thanks you), warn (a hostile person's discordant bark: unsettling, never a threat),",
          "   lore (a sage, 6-10 words), trade (a shopkeeper) for every tongue; chorus for the Chord-tongue only; decree and fade",
          "   for the Hush only, which also flattens every other kind. 2-6 words a line, lore 6-10. All-ages: no harm, no",
          "   politics, no religion.",
          "3. **Mouth.** eSpeak NG speaks the line in the tongue's base voice, pitch and speed (`espeak` in languages.json),",
          "   after `espeak.map` turns the display spelling into the voice's orthography (letters a voice does not own are",
          "   folded to plain Latin, so none is ever spelled out by name; hyphens become spaces). Kinds nudge prosody",
          "   (pitch, speed): " + ", ".join(f"{k} {p:+d}/{s:+d}" for k, (p, s) in PROSODY.items()) +
          "; each variant also shifts pitch by -3..+3 so five lines sound like five people. A warn is doubled by a second",
          f"   voice {WARN_DISCORD} steps up eSpeak's pitch scale at 40 % (discord). The Chord-tongue holds a 30 ms gap between words.",
          "4. **Digitizing.** One pass per tongue (table below), then every line is brought to -18 LUFS (ITU-R BS.1770",
          "   K-weighted, gated: the measure polyasset's `master` uses) under a look-ahead peak ceiling (-1.5 dBFS; air -3.0",
          "   and hush -2.0, whose noise the codec overshoots more; a 9.5 kHz low-pass first so the codec has no edge to ring on),",
          "   6 ms fade-in, 30 ms fade-out.",
          "5. **Sprites.** Each tongue is one file, 250 ms of silence before every line and after the last:",
          "   `live/assets/voice/voice_<tongue>.ogg` (libvorbis -q:a 4, browsers) and `.opus` (libopus 64k, the desktop build),",
          "   indexed by `live/assets/voice/voices.json` (`start` and `dur` in seconds). 24 audio files and one JSON in all.",
          "6. **Talent.** A take at `voice_talent/<id>.wav` replaces the placeholder (status `talent` below and `\"talent\": true`",
          "   in voices.json); it is digitized in its tongue's style unless `VOICE_TALENT_RAW=1`.", "",
          "## The synthesizer and its licence", "",
          "The placeholders are spoken by **eSpeak NG** (`D:\\toolchains\\espeak-ng\\eSpeak NG\\espeak-ng.exe`), a rule-based",
          "formant synthesizer: hand-written pronunciation rules and a parametric source-filter voice. It is **not generative",
          "AI** and was trained on nothing. Licence **GPL-3.0-or-later**; it is called as a separate program at build time and",
          "is **not shipped** with the game: only its rendered audio, further processed, is. The digitizing passes, the words",
          "and the phrases are this game's own (numpy / scipy), written fresh for Undersong after ALTARCATION's voice pipeline",
          "and polyasset's `voiceprint` / `master` / `radio` tools.", "",
          "## Digitize styles", "", "| tongue | era | eSpeak voice | pitch | speed | style | the pass |", "|---|---|---|---|---|---|---|"]
    for tid in order:
        t = info[tid]
        e = t["espeak"]
        md.append(f"| {tid} | {t['era']} | {e['voice']} | {e['pitch']} | {e['speed']} | {t['digitize']} | {STYLE_NOTES[t['digitize']]} |")
    md += ["", "## Listen-check (measured from the encoded files, decoded again)", "",
           "| tongue | lines | ogg seconds | ogg peak dBFS | ogg RMS dBFS | line RMS dBFS (min..max) | line peak max dBFS | line LUFS (master) | opus seconds | opus peak | opus offset ms | silent | clipped |",
           "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for tid in order:
        tl = [l for l in lines if l["tongue"] == tid]
        o, p = checks[tid]["ogg"], checks[tid]["opus"]
        md.append(f"| {tid} | {len(tl)} | {o['seconds']} | {o['peak_dbfs']} | {o['rms_dbfs']} | {o['line_rms_min_dbfs']}..{o['line_rms_max_dbfs']} | "
                  f"{o['line_peak_max_dbfs']} | {min(l['lufs'] for l in tl)}..{max(l['lufs'] for l in tl)} | {p['seconds']} | {p['peak_dbfs']} | "
                  f"{p['offset_ms']} | {len(o['silent']) + len(p['silent'])} | {len(o['clipped']) + len(p['clipped'])} |")
    md += ["", "Silent = a line's RMS under -40 dBFS; clipped = a decoded sample at or over 0.999 full scale.", ""]
    for tid in order:
        t = info[tid]
        tl = [l for l in lines if l["tongue"] == tid]
        md += [f"## {tid} — {t['era']} ({t['digitize']}, eSpeak `{t['espeak']['voice']}`)", "", f"*{t['character']}*", "",
               "| id | kind | text | gloss | eSpeak input | pitch / speed | dur s | status |", "|---|---|---|---|---|---|---|---|"]
        for l in tl:
            md.append(f"| `{l['id']}` | {l['kind']} | {md_cell(l['text'])} | {md_cell(l['gloss'])} | {md_cell(l['espeak'])} | "
                      f"{l['say_pitch']} / {l['say_speed']} | {l['dur']} | {l['status']} |")
        md.append("")
    md += ["## Lexicon", "", "Every word the lines use, in every tongue (the Chord-tongue column is the proto root).", "",
           "| meaning | " + " | ".join(order) + " |", "|---|" + "---|" * len(order)]
    for m in lang["meanings"] + functions:
        md.append(f"| {m}{' *' if m in loans else ''} | " + " | ".join(md_cell(words[t][m]) for t in order) + " |")
    md += ["", "\\* borrowed into Common (see Method).", ""]
    os.makedirs(DOCS, exist_ok=True)
    with open(os.path.join(DOCS, "VOICE_LEDGER.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(md))


if __name__ == "__main__":
    main()
