"""Undersong's words: the proto lexicon, the sound-change chains, and the phrase book. Imported by tools/gen_voice.py.

THE LEXICON: one proto (Chord-tongue) root per entry of languages.json `meanings`, built from the `proto` phonology
(C, V, patterns) with a fixed seed, in `meanings` order. The phrase book also needs a few small words (you, we, not,
sing, remember ...): each of those gets its own proto root from the same phonology, seeded by the word itself, so
adding one never reshuffles another. Every descendant word is its parent's word put through the tongue's ordered
`changes` (regex, `$1` = group 1): chord -> tharsk -> cwyll -> lenno, chord -> olun -> ezhan -> osve,
chord -> miri -> tavar -> pakai -> common. The town's Common also BORROWS: a seeded handful of its words come from a
tongue below, then pass through Common's own changes. The Hush is not descended from anything: its words are
drawn fresh from its own flat phonology (one vowel, clicks and static).

THE PHRASE BOOK: templates per line kind, each an English gloss (the subtitle; English is the default language)
and a token list. Tokens: a word (`light`), a word with the tongue's suffix (`wanderer@person`), a plural (`hand~`,
doubled in Pakai, "doubled words for plurals"), and `$elem` (the tongue's own element: the stone in Tharsk, the
bell in Ezhan). Lines are gentle and all-ages: a warn is a hostile person's discordant bark, unsettling and
never a threat.
"""
import random
import re
import unicodedata

SEED = "undersong-20261107"
VARIANTS = 5

# each tongue's own element, for `$elem` and the {elem} of a gloss
ELEM = {"chord": "chord", "tharsk": "stone", "olun": "water", "miri": "air", "cwyll": "lamp", "ezhan": "bell",
        "tavar": "road", "lenno": "song", "osve": "ledger", "pakai": "market", "common": "hearth", "hush": "silence"}

# kind -> [(gloss, tokens)]. Every tongue draws VARIANTS of them (seeded per tongue and kind).
TEMPLATES = {
    "greet": [
        ("Light on you, wanderer.", "light you wanderer@person"),
        ("You came. The {elem} heard you coming.", "you come $elem hear"),
        ("Your lantern hums in our key.", "lamp you sing our chord"),
        ("Sing us your name, small light.", "sing name small light"),
        ("Our door is open to your note.", "our door open"),
        ("A listener! Come near, come near.", "listener@person come come"),
        ("Warm hands, warm hearth. Come in.", "warm hand~ warm hearth"),
        ("The {elem} keeps a place for you.", "$elem keep you"),
    ],
    "farewell": [
        ("May the road sing you home.", "road sing you"),
        ("Remember our chord when it is quiet.", "remember our chord"),
        ("Up the stair, and stay warm.", "up stair stay warm"),
        ("Carry the ember carefully.", "carry ember"),
        ("We will keep your name in tune.", "we keep name"),
        ("Come again, listener. We will still be humming.", "come again listener@person"),
        ("The {elem} will remember your footsteps.", "$elem remember you"),
        ("A kind moon on your road.", "good moon road"),
    ],
    "calm": [
        ("The silence was not ours.", "silence not our"),
        ("Oh. We remember the song now.", "we remember song now"),
        ("You sang, and we woke up.", "you sing we wake"),
        ("The frost is going. I am warm.", "frost go I warm"),
        ("My hands are open again. Thank you.", "hand~ open again thank"),
        ("I found my name inside your note.", "I find name again"),
        ("The {elem} is singing again. Thank you.", "$elem sing again thank"),
        ("Something old in me can rest now.", "old rest now"),
    ],
    "warn": [
        ("You are not in our chord.", "you not our chord"),
        ("Silence lives here now. Go back.", "silence here now go back"),
        ("Hush. The {elem} is listening.", "$elem hear you"),
        ("This door forgot how to open.", "door forget open"),
        ("No song here. Not anymore.", "song not here"),
        ("Your light is too loud!", "light you loud"),
        ("We forgot our names. Forget yours.", "we forget name~ forget"),
        ("The mirror does not show you.", "mirror not see you"),
    ],
    "lore": [
        ("Before there were names, everything was one chord.", "before name~ all one chord sing"),
        ("The chord broke, and every shard learned to speak.", "chord break and every glass learn speak"),
        ("Long ago, deep down, we were part of the {elem}.", "long before deep down we one $elem"),
        ("Every stair down is an older word.", "every stair down is old name"),
        ("Listen to the ember. It still remembers the first key.", "hear ember still remember first chord"),
        ("Glass remembers a sound longer than stone does.", "glass remember song long not stone"),
        ("A name is a note someone kept for you.", "name is song keeper@person keep you"),
        ("Under the market and the bells, the old song sleeps.", "under market and bell~ old song sleep"),
        ("The wells are where the chord fell in. It still hums.", "well~ where chord fall in still sing"),
    ],
    "trade": [
        ("Salt for copper? A fair note.", "salt copper give good"),
        ("Good glass. Hold it to your ear.", "good glass hold hear"),
        ("An ember for the road. Two copper.", "ember road two copper"),
        ("Thread of every colour, and some of none.", "thread~ every and none"),
        ("Sing me something and the salt is yours.", "you sing I give salt"),
        ("The market is open. Come, look, listen.", "market open come see hear"),
        ("Take a lamp. It is already warm.", "take lamp warm"),
        ("A small copper bell. It rings in your key.", "small copper bell sing you"),
    ],
}

# the First Choir only: what the chord sang before it broke
CHORUS = [
    ("We are one held breath.", "we one breath"),
    ("All the names, one note.", "all name~ one song"),
    ("Light and stone and water, one.", "light and stone and water one"),
    ("Sing, and the shards remember.", "sing and glass~ remember"),
    ("Before the word, the chord.", "before name chord"),
]

# the Hush's own phrase book: the machine cant flattens every kind of line, and adds two of its own
HUSH = {
    "greet": [
        ("Presence detected. Presence heard.", "you here you hear"),
        ("Signal received.", "song take"),
        ("Unit. Identify your note.", "you name song"),
        ("You are early. Everything is early.", "you before all before"),
        ("Hello. This is the quiet.", "here silence"),
    ],
    "farewell": [
        ("Departure filed.", "go ledger"),
        ("End of signal.", "song close"),
        ("Go. Return the noise you borrowed.", "go give song"),
        ("Exit the frequency.", "go away song"),
        ("Closing. Closing.", "close close"),
    ],
    "calm": [
        ("Error. Something is warm.", "not warm"),
        ("This is out of place. It is nice.", "not here good"),
        ("Note... accepted.", "song take"),
        ("Recalculating the colour of things.", "see again all"),
        ("I was a bell, once.", "I bell before"),
    ],
    "warn": [
        ("Volume exceeds the permitted level!", "song many not"),
        ("Return to silence.", "back silence"),
        ("This frequency is not allowed.", "song not here"),
        ("Lower the lantern. Lower the song.", "lamp down song down"),
        ("All tongues will be one tongue.", "all name~ one"),
    ],
    "lore": [
        ("Before the chord there was nothing, and nothing was tidy.", "before chord none and none good"),
        ("Every song ends. We are what is left after.", "every song close we here after"),
        ("We file the echoes. We file the echoes of echoes.", "we keep echo we keep echo"),
        ("A ledger with one line, and the line is blank.", "ledger one thread and thread none"),
        ("Quiet was here first. Quiet will be here last.", "silence here first silence here last"),
    ],
    "trade": [
        ("Exchange: one silence for one silence.", "give silence take silence"),
        ("Your note, for nothing. A fair rate.", "song give none good"),
        ("Nothing for sale. Nothing on offer.", "none give none"),
        ("Inventory: quiet, quiet, quiet.", "ledger silence silence silence"),
        ("Payment is a held breath.", "give breath"),
    ],
    "decree": [
        ("All notes will be the same note.", "all song one song"),
        ("Quiet is correct. Quiet is complete.", "silence good silence all"),
        ("Name withdrawn. Key withdrawn.", "name close chord close"),
        ("There is one sound now, and it is none.", "one song now none"),
        ("Remain level. Remain still.", "stay still stay still"),
        ("The chord is filed and closed.", "chord ledger close"),
    ],
    "fade": [
        ("Something... was tuned.", "song again"),
        ("I hear... a second note.", "I hear two song"),
        ("The quiet is thinning.", "silence small"),
        ("Oh. That was a colour.", "see light"),
        ("Unfiling. Unfiling.", "open open"),
        ("Let it ring. Let it ring.", "sing sing"),
    ],
}

KINDS = ["greet", "farewell", "calm", "warn", "lore", "trade"]
HUSH_KINDS = KINDS + ["decree", "fade"]

# characters each eSpeak NG voice reads as letters of its own language; anything else is folded to plain Latin
# before it reaches the synthesizer (an unknown letter would otherwise be spelled out by name)
VOICE_LETTERS = {"fi": "äöå", "is": "áéíóúýþðæö", "eu": "ñ", "sw": "", "cy": "âêîôûŵŷ", "hu": "áéíóöőúüű",
                 "tr": "çğıöşü", "it": "àèéìíòóùú", "eo": "ĉĝĥĵŝŭ", "id": "", "es": "ñáéíóúü", "en": ""}
FOLD = {"þ": "th", "ð": "dh", "æ": "ae", "ß": "ss", "ı": "i"}


def _repl(r):
    return re.sub(r"\$(\d)", r"\\g<\1>", r)


def apply_changes(word, changes):
    for pat, rep in changes:
        word = re.sub(pat, _repl(rep), word)
    return word


def _syllables(rng, C, V, patterns, n):
    s = ""
    for _ in range(n):
        for ch in rng.choice(patterns):
            s += rng.choice(C) if ch == "C" else rng.choice(V) if ch == "V" else ch
    return s


def tokens_of(spec):
    return spec.split()


def all_function_words(meanings):
    words = set()
    pools = [p for p in TEMPLATES.values()] + [CHORUS] + [p for p in HUSH.values()]
    for pool in pools:
        for _gloss, spec in pool:
            for tok in tokens_of(spec):
                w = tok.split("@")[0].rstrip("~")
                if w != "$elem" and w not in meanings:
                    words.add(w)
    return sorted(words)


def _singable(r):
    """A held interval, not a pile-up: no run of three vowels, no vowel next to its own long or short twin."""
    base = [unicodedata.normalize("NFKD", c)[0] for c in r]
    run = 0
    for i, b in enumerate(base):
        run = run + 1 if b in "aeiou" else 0
        if run >= 3 or (run >= 2 and base[i - 1] == b):
            return False
    return True


def _roots(C, V, patterns, meanings, functions, tag, content_syl, function_syl):
    rng = random.Random(SEED + "-" + tag + "-content")
    used, roots = set(), {}
    for m in meanings:
        while True:
            r = _syllables(rng, C, V, patterns, rng.choice(content_syl))
            if 3 <= len(r) <= 8 and r not in used and _singable(r):
                break
        roots[m] = r
        used.add(r)
    for w in functions:
        frng = random.Random(SEED + "-" + tag + "-fn-" + w)
        while True:
            r = _syllables(frng, C, V, patterns, frng.choice(function_syl))
            if len(r) >= 2 and r not in used and _singable(r):
                break
        roots[w] = r
        used.add(r)
    return roots


def build_lexicon(lang):
    """-> (words {tongue: {meaning: word}}, loans {meaning: source tongue}, function word list)"""
    meanings = lang["meanings"]
    functions = all_function_words(meanings)
    p = lang["proto"]
    words = {"chord": _roots(p["C"], p["V"], p["patterns"], meanings, functions, "chord", [1, 2, 2, 2, 3], [1, 1, 1, 2])}
    for t in sorted(lang["tongues"], key=lambda t: t["order"]):
        if t["parent"]:
            words[t["id"]] = {m: apply_changes(w, t["changes"]) for m, w in words[t["parent"]].items()}
    # Common borrows a seeded tenth-and-more of its content words from the tongues below, then makes them its own
    loans = {}
    common = next(t for t in lang["tongues"] if t["id"] == "common")
    below = [t["id"] for t in sorted(lang["tongues"], key=lambda t: t["order"]) if t["id"] not in ("chord", "common", "pakai")]
    lrng = random.Random(SEED + "-loans")
    for m in lrng.sample(meanings, 10):
        src = lrng.choice(below)
        loans[m] = src
        words["common"][m] = apply_changes(words[src][m], common["changes"])
    h = lang["hush"]
    words["hush"] = _roots(h["C"], h["V"], h["patterns"], meanings, functions, "hush", [1, 1, 2], [1])
    return words, loans, functions


def _suffix(tongue, word, kind, meaning):
    opts = (tongue.get("suffix") or {}).get(kind) or []
    if not opts:
        return word
    suf = opts[sum(map(ord, meaning)) % len(opts)]
    if word and suf and word[-1] in "aeiouāēīōūáéíóúöüy" and suf[0] in "aeiouāēīōūáéíóúöüy":
        word = word[:-1]
    return word + suf


def phrase(tid, tongue, words, spec):
    out = []
    for tok in tokens_of(spec):
        plural = tok.endswith("~")
        tok = tok.rstrip("~")
        base, _, suf = tok.partition("@")
        m = ELEM[tid] if base == "$elem" else base
        w = words[tid][m]
        if suf:
            w = _suffix(tongue, w, suf, m)
        if plural and tid == "pakai":
            w = w + "-" + w
        out.append(w)
    return out


def punct(gloss):
    g = gloss.rstrip()
    return g[-1] if g[-1] in ".!?" else "."


def espeak_spelling(text, esp):
    s = text
    for a, b in esp.get("map", []):
        s = s.replace(a, b)
    keep = VOICE_LETTERS.get(esp["voice"], "")
    out = []
    for ch in s:
        if ch.isascii() or ch in keep:
            out.append(ch)
        elif ch in FOLD:
            out.append(FOLD[ch])
        else:
            out.append("".join(c for c in unicodedata.normalize("NFKD", ch) if not unicodedata.combining(c)) or " ")
    return "".join(out).replace("-", " ")


def build_lines(lang):
    """-> (lines [dict], words, loans, functions). Each line: id, tongue, kind, text, gloss, espeak (text), voice,
    pitch, speed, style, words."""
    words, loans, functions = build_lexicon(lang)
    tongues = sorted(lang["tongues"], key=lambda t: t["order"]) + [lang["hush"]]
    lines = []
    for t in tongues:
        tid = t["id"]
        book = HUSH if tid == "hush" else dict(TEMPLATES, **({"chorus": CHORUS} if tid == "chord" else {}))
        kinds = HUSH_KINDS if tid == "hush" else KINDS + (["chorus"] if tid == "chord" else [])
        for kind in kinds:
            pool = book[kind]
            rng = random.Random(SEED + "-pick-" + tid + "-" + kind)
            n = len(pool) if (tid == "hush" or kind == "chorus") else VARIANTS
            picks = rng.sample(range(len(pool)), min(n, len(pool)))
            for i, k in enumerate(picks):
                gloss_t, spec = pool[k]
                ws = phrase(tid, t, words, spec)
                lo, hi = (6, 10) if kind == "lore" else (2, 6)
                assert lo <= len(ws) <= hi, (tid, kind, spec, len(ws))
                said = " ".join(ws) + punct(gloss_t)
                text = said[0].upper() + said[1:]      # the subtitle opens with a capital (the Neume font has them all)
                lines.append({"id": f"{tid}-{kind}-{i}", "tongue": tid, "kind": kind, "text": text,
                              "gloss": gloss_t.replace("{elem}", ELEM[tid]), "espeak": espeak_spelling(said, t["espeak"]),
                              "voice": t["espeak"]["voice"], "pitch": t["espeak"]["pitch"], "speed": t["espeak"]["speed"],
                              "style": t["digitize"], "spec": spec})
    return lines, words, loans, functions
