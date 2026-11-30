# MUSIC CONVERSION PLAYBOOK — Stoothoff streaming-catalogue Music System

---

Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)
Related extra: · `POLYGLOT_ITCH_PLAYBOOK` (polyitch — extra languages in the itch HTML zip)

## polyitch -opus — Ogg for itch, Opus for the exe (2026-10-22)

One command encodes **every master the game plays**: the music bed, the SFX, the steam-extra beds, and the ornament quotes. Not a per-file wrangle. Not a polyasset pass. Polyasset still does not rewrite `MusicManager.js`.

```text
polyitch -opus
polyitch -opus --path "<game>"
```

For each `.mp3`, `.wav`, `.flac`, or `.aiff` under `assets/music`, `assets/audio`, `assets/sfx`, `steam-extra`, and `polyasset/ornaments`:

- **Every itch zip** (the HTML itch zip and FULL, each of them) ships a Vorbis `.ogg` of that master. Opus is not an itch file. Itch already plays Ogg. Do not invent a new way to feed Opus to itch.
- **The Electron EXE** ships a 96 kbps `.opus` of the same master. Unpack it from the asar the way the mp3s already are: `asarUnpack` includes `**/*.opus`. The page asks for `.opus` in the desktop shell and `.ogg` in a browser.
- **The master stays.** Nothing is deleted. The soundtrack app still copies masters. That sale copy is not this re-encode.
- The list is `polyitch-audio.json` at the project root. It is the audit list. The packager does not parse it.

Measured on Rider's bed, before the command existed: 41 tracks, 105 minutes, 213.2 MB, mean 321 kbps. Opus at 96 kbps is about 72 MB. The Ogg is the itch-sized twin of the same masters, music and SFX both.

Run it alone. It is a heavy ffmpeg pass. Do not start it while a ship is packing `live/`.

### What the first pass taught (Rider 11.66, 2026-10-22)

The command is `polyitch -opus` or `polyitch --opus`, with an optional `--path` / `-p`. It is not `polyasset -opus`. Polyasset does not grow this flag and does not rewrite `MusicManager.js`.

Rebuild the bin before you trust it. `cargo test --lib` compiles the library and leaves `polyitch.exe` stale, and a stale bin hands `-opus` to clap as the clustered shorts `-o -p -u -s` (`unexpected argument '-o'`). Build with `cargo build --bin polyitch` from `D:\polyitch`, the tree whose source contains `src/opusbed.rs`. The checkout at `D:\DPS Polyglot UE5 Tool\polyitch` does not contain that module, and a bin built there has no `-opus`. Do not run `cargo test` from the game directory: it writes a `target\` there.

One ffmpeg failure fails the whole pass. The encoder is ffmpeg (`libvorbis -q:a 5`, `libopus -b:a 96k -vbr on -compression_level 10`), found on PATH, then `D:\toolchains\ffmpeg\bin\ffmpeg.exe`, then the WinGet link. `opusenc` is not the tool. Do not capture the run with PowerShell `*>`: that log is UTF-16 and looks binary. The success line is `polyitch -opus: N encoded, M already current, K masters.` A twin that is already non-empty and at least as new as the master is left alone.

Do not start the version's line count or battery while ffmpeg is still writing twins. Do not ship a partial bed. The exe's file list cannot say "drop the master only when its opus exists," so the negations cover the whole bed, and a missing twin is silence.

`polyitch-audio.json` is not under `live/`, so a playable zip does not pick it up by walking `live/`. An itch zip and FULL skip every `.opus`, and they skip a master only when the sibling `.ogg` exists and is non-empty. ARCHIVE keeps the master, the ogg, and the opus. `steam-extra` is already omitted from itch and FULL, so its ogg stays out the same way.

The page has one resolver. `MusicManager.js` is a classic script, not a module, so the function lives in the audio module and is exposed as `window.RNPPlayed`. A rejected `play()` from the autoplay policy is not a missing file: swapping to the master on that rejection sticks the bed on the master. Fall back on the media error, and only if playback was already asked. Quotes and the sound test ask that same function after the house file misses. Thoroughfare wavs sit outside these beds and stay masters.

Rider's first pass encoded 93 masters, 0 of them already current. The masters weighed 431.7 MB, the ogg twins 234.1 MB, the opus twins 160.4 MB. The itch zip stayed 527 files and fell from 244.2 MB to 147.1 MB. The exe fell from 531.3 MB to 288.3 MB. FULL stayed under the file cap at 991 files and 178.4 MB. Hosting the wider catalogue stays soon.

`.opus` is not source. It belongs beside `.ogg` and `.mp3` in the line-count ignore list. A directory named `assets` is excluded from that walk, so music twins under it never appear in the uncounted-extension warning; ornament and steam-extra opus do, until the ignore list names them.

The exe unpacks `**/*.opus` and serves `.opus` as `audio/ogg`, because libopus writes an Ogg page. HTMLAudio cannot play a file that stayed inside `app.asar`. The asar text check cannot see unpacked media: the verify looks on disk for the opus and for the absence of the master and the ogg.

## Release numbers and remasters (every DPS game)

Douglas P. Stoothoff. **These are two different numbers and they were being
conflated in every game.**

### The four sources of truth

| # | Path | What it gives |
|---|---|---|
| **1** | `…\SoundCloud tracks\320 for COBY` | the **catalogue serial** + full title (~1,150 base, ~59 remasters) |
| **2** | `…\Desktop\OST-JAM` | jam submissions, same filespec |
| **3** | `…\SoundCloud tracks\Enlarged for Bandcamp` | **THE RELEASE NUMBER** — it leads the art filename |
| **4** | OST-JAM track-art squares | the same, for jam releases |

Plus a fifth, and the best of all where it exists: **the oldest DPS games'
music DBs, whose release numbers and URLs were done painstakingly by hand.**
Those are ground truth. Check new work against them.

### The two numbers are NOT the same, and NOT a formula apart

```
320 for COBY          0577_Doug Stoothoff_Whimsy #1.mp3          ← serial
Enlarged for Bandcamp 04- Whimsy Number 1 - JPG.jpg              ← RELEASE 4
```

- **The CATALOGUE SERIAL** (`NNNN`, `0xxx`/`1xxx`) counts **files**, and
  includes reference material that is not Douglas's at all — `0572` is a
  10cc track; `0573` (Eärendillinwë) is where the Stoothoff catalogue
  begins. **It is a serial, not an ordinal. Never romanise it.** Show it
  as `#0949`. Romanising it produced `CMXLIX` for The Crystal Castle —
  a numeral that meant nothing about anything.
- **The RELEASE NUMBER** counts **releases**, and it is what the Roman
  numeral is for. `#0577` is release **IV**.

**They drift, so no `catalogue − N` rule is correct.** `0575 ShogunFave`
and `0576 ShogunFaveHorn` share release **03**; the observed gap runs
**570–573** across one game and down to **569** in older work. Anyone who
"fixes" this with a subtraction will be wrong on a different track than
the last person was.

> **The release number is a LOOKUP. Read it from source 3 or 4, per track.**

### How to resolve a track (mechanical, ~a minute each)

1. Take the catalogue serial from the game's DB.
2. Find that serial in **320 for COBY** → full title.
3. Find the matching **Enlarged for Bandcamp** art whose shortened hint
   matches that title (`241 - DarkForestWalk`, `01 - Earendillinwe`).
   The leading number **is** the release number.
4. **Sanity-check the gap**: `serial − release` must land in ~**569–575**.
   Outside that band the art match is a false positive, not a discovery —
   *Barozek T**rain**s* matching the art for `52 - Rain` implies a gap of
   942, which is nonsense.
5. Cross-check against a hand-done old game if the track appears in one.

**A track you cannot resolve shows its catalogue serial and NO numeral.**
An invented numeral is worse than none, and it will be copied forward.

### Remasters — A / B / C → α / β / γ

The suffix letters are **consecutive**, verified in the catalogue:

```
0643A  Ars Goetica … (Alpha Remaster)      → α
0643B  Ars Goetica … (VocalZap Beta)       → β
0757C  Supremely Poised … (Akai Gamma)     → γ
```

**Not `G` for gamma.** Every DPS game shipped `{ A:'α', B:'β', G:'γ' }`,
which can never match, because no file is ever numbered `G`. Gamma
remasters rendered as a bare `C` or vanished. Corrected in **10 shipping
copies** on 2026-08-13.

### Greek readability (house standard)

α/β/γ are small-x-height glyphs and disappear at UI size in a monospace
face. Never render one at body size. Give it:

```css
font-family: 'Segoe UI Symbol','Cambria Math','DejaVu Sans','Noto Sans Symbols 2',serif;
font-size: 1.35em;  line-height: 1;  vertical-align: -0.06em;
margin-left: .28em; font-weight: 600;
```

…and a `title=` tooltip spelling out *Alpha / Beta / Gamma remaster*, so
the letter is identifiable even where the font stack falls through.

### Display order

```
<title>  #0949  [IV]  α
 title · catalogue serial · release numeral (only if real) · remaster letter
```

**Cross-index, do not guess.** When adding or auditing a game's music DB,
match each track's catalogue serial against the `320 for COBY` filenames
and read the ordinal out of the filespec. If the filespec has no ordinal,
the track has no numeral. That check is mechanical and takes a minute; a
guessed numeral is wrong forever.

---

Polyasset does **not** replace this playbook. The 32-track Stoothoff
catalogue, the HUD, and the streaming buttons stay here. Polyasset is
for game SFX, tracker/chip modules, and house formats (DOI/DOA/TLD/GLD).
A `.mod` may get a WAV twin. `MusicManager.js` is not rewritten.

## ⛔ THE KEEP-FOREVER RULE — never delete a shipped build

**Every version ever packaged stays on disk, side by side, forever.**

Do not delete, overwrite, prune, "tidy up", "clean up", or otherwise remove a
prior version's artifacts. This covers:

- `*-itch.zip` and `*_FULL.zip` for every version ever built
- frozen reference trees (`Reference/WebSource/`, the original export folder)
- per-version `BATCH_NOTE_v*.md`
- `_playbooks/` copies carried inside a project

**Packaging is ADDITIVE.** A new version writes a NEW filename beside the old
ones. A packaging script should *refuse to overwrite* an existing zip without an
explicit `--force`, and should print the builds already on disk every run so the
history stays visible.

**Never do this:**

```bash
rm -f mygame-v*.zip && python tools/package_zips.py    # ← NO
```

`rm` from git-bash on Windows **hard-deletes and bypasses the Recycle Bin**.
There is no undo.

**Why this rule exists (2026-08-11, Riders of the Nine Planes):** an agent ran
`rm -f rider-of-the-nine-planes-v0_*.zip` before each repackage as routine
hygiene. It destroyed the shipped v0.75, v0.80 and v0.84 builds. They were
unrecoverable — not in the Recycle Bin, and not rebuildable because the source
tree had already advanced three versions past them. Douglas: *"never ever do
that again."*

If disk space is genuinely a problem, **that is a conversation, not a cleanup.**

This is the packaging half of the project-wide **additive philosophy**: the same
reason agents do not delete modules, data tables, mechanics or assets applies to
the builds those things shipped in.

---


How to add the shared **Music System** to a DPS Phaser game that lacks one. This is
the single reference the per-game `BATCH_NOTE`s assume. The system: a self-contained
`MusicManager.js` (`window.MUSIC_DATABASE`, 32 tracks) + a transparent "now playing"
HUD (5 streaming-service buttons + mute + MUSIC/SFX sliders + shuffle), driven by the
game's live phase, with all audio bundled locally.

> The music is **Douglas P. Stoothoff's own instrumental catalogue** (the user).
> Only his own, **no-vocal** tracks — never other/commercial artists. "Stoothoff" in
> a game is his copyright name, in *every* game — do NOT use it as a "has-music"
> marker; detect `MUSIC_DATABASE` / `MusicManager.js` / bundled `assets/music/*.mp3`.

## 0. Is it actually a conversion target?
Genuinely-silent game (no `assets/music` mp3s, no `MUSIC_DATABASE`) whose live tree
is real (not a template / not another artist). Games with bespoke music keep it unless
asked. Confirm the game boots first.

**Ship note (all AI styles):** bundling ~30–70 local mp3s makes the dual zip
**heavy**. After a music conversion, package **alone** and avoid stacking other
heavy work — same freeze class as the 2026-08-05 Glacier packaging freezes.
See `AGENTIC_SESSION_HYGIENE_PLAYBOOK.md`.

## 1. Source the tracklist (reuse verified entries first)
The 5 HUD buttons need **real per-service URLs**. Two sources, in order:

1. **Reuse already-converted games' DBs.** Cask, Spiracle, Life of Rixlor, Archipelago
   Zero, Kernogram, Necromilk, Faithful, Penguin, Meaty each ship a curated 32-track
   `MusicManager.js` with verified URLs + the matching `assets/music/*.mp3`. Pick a
   thematically-close game, **copy its `assets/music/` folder**, and adapt its DB. This
   is the reliable path (no fabricated URLs).
2. **New tracks from the desktop library** (`OneDrive\Desktop\OST-JAM`,
   `OneDrive\Desktop\SoundCloud tracks`): instrumental/no-vocal only. To get their
   streaming URLs, use **the metadata decoder** ↓ — do NOT hand-type or guess URLs.

### 🍞 The metadata trick — feature.fm + hearthis.at decoder (USE THIS)
`FEATURE_FM_DECODER.md` + `docs/scripts/feature_fm_decoder.py` (in the Life Of Rixlor
tree; promote a copy to root when convenient). It gets **all platform URLs at once**
without auth:
- **feature.fm smart links** — `https://ffm.to/<slug>` (slug = album name lowercased
  or a distinctive track keyword). Each service button's href is
  `https://api.ffm.to/sl/e/c/<slug>?cd=<base64>`; the base64 blob decodes to JSON with
  a `destUrl` — that's the real platform URL. No redirect-follow needed.
- **hearthis.at descriptions** — the artist posts on hearthis.at and each track's
  description text carries a **full cross-platform URL list** (Spotify/Tidal/Amazon/
  Apple/SoundCloud/Bandcamp + an ffm.to slug). The decoder scrapes these verbatim, so
  even with no usable slug you still get a clean URL table. Usernames to try:
  `doug-stoothoff`, `dougstoothoff`, `douglas-p-stoothoff`, `exedexes1`.
- Modes: `--slug <s>` (direct), `--discover "<title>"` (find slug, walks
  exedexes1.com / audio.com / hearthis.at), or paste-HTML fallback when Cloudflare
  blocks the sandbox (use Claude's WebFetch to get the page, paste into `HTML_PASTES`).

Whenever manual music-URL entry looms, **offer the decoder proactively** — the user
should not have to remember it exists.

## 2. Curate to the game's theme
32 slots: `title`, `hiscore`, `bgm01..bgm30`. Match tone (cozy/whimsical, gothic,
romantic-soft, nautical-calm, energetic…). For **soft/ambient** games, default the
music volume low and pick gentle cuts so it sits under SFX/voice.

## 3. Write `MusicManager.js`
Copy a recent one (e.g. Kernogram/Archipelago) verbatim and swap the `DB` object +
the header/theme + the global name + the bridge name. Structure:
- URL helpers `sp/sc/td/az/ap`; `DB` entries `{title, release, album, file, urls:{spotify,soundcloud,tidal,amazon,apple}}` (empty string allowed per service).
- `class MusicManager`: `play/updateUI/setVolume/toggleMute/resumeCurrent/shuffleGameplay`, `toRoman` (release → Roman numeral; an `A/B/G` suffix → Greek `α/β/γ`).
- `boot()`: instantiate `window.<Game>Music`, wire HUD controls, first-gesture unlock, `Shift+M` shuffle, and a `requestAnimationFrame` **drive loop** that reads the phase bridge → title / gameplay-shuffle / hiscore / hold-on-pause.

## 4. Bundle assets
Copy 32 mp3s into `live/assets/music/` as `titlebgm.mp3`, `hiscore.mp3`, `bgm01..30.mp3`
(short asset names; full names live only in the DB). ~230–255 MB per game.

## 5. Add the HUD + wire the bridge
- **HUD**: inline `<style>` + a `#music-hud` block in `index.html` (copy from a done
  game; re-theme colors to the game). Required IDs: `track-title`, `music-album`,
  `music-{spotify,soundcloud,tidal,amazon,apple}`, `music-shuffle`, `music-mute`,
  `music-vol`, `sfx-vol`. Load `MusicManager.js` (defer / after the game script).
- **Bridge**: expose `window.<GAME>.getState()` → `SPLASH|PLAYING|GAMEOVER|PAUSED`
  (plain-script games: a global object reading the game's flags; ES-module/Phaser
  games: derive from the active Scene key). Also `setSfxVolume(v)` (route to the
  game's SFX master — add a master gain / multiplier if none) and `unlock()` (resume
  the AudioContext). First pointer/key press calls `resumeCurrent()` + `unlock()`.

## 6. Version + verify + package
- Bump the game version (minor bump for the new subsystem) in title + kernel/version const.
- **Verify in a real browser** (Playwright + system Chrome; see `TOOLCHAIN_REGISTRY.md`):
  boots, phase→track follows state, HUD renders, a track HEADs 200, **0 console / 0 page
  errors**. `node --check` the JS. A stubbed-DOM node smoke of the DB (32 entries,
  every entry has 5 url fields, files exist, `toRoman` correct) is a good pre-check.
- Write a `BATCH_NOTE_v<ver>.md`; re-package the itch/FULL zips.

## Reference implementations
`Kernogram Smashers/live/MusicManager.js` (cyber), `Archipelago Zero/js/MusicManager.js`
(calm/nautical), `Faithful Or Fickle/live/MusicManager.js` (gothic; layered over
bespoke ambient), `Token Jam .../live/` (plain-script bridge `SQUISHGAME`).

## Field notes

- **2026-08-13 — every game is a recursion; console over GUI.** Two
  standing rules Douglas states for **both** house tools (`polyitch`,
  `polyasset`):
  **(1)** They are **agentically, recursively improved on every game they
  are used with** — the first time and all subsequent times, not only
  when something breaks. A real game finds what a fixture cannot. Expect
  a tool change per go-polyglot / go-polyasset; a sitting that shipped a
  game and left the tool folder untouched is the suspicious one.
  **(2) Console over GUI, always.** "Do not open Mixcraft / Photoshop /
  Unity / the UE editor" generalises: if a job has a command-line
  version, run that. Heavy desktop UIs eat RAM, are slow to drive, and
  push pixels instead of information. The CLI is sleek, quiet,
  low-bandwidth, and it leaves a log. Host-health rule — see this
  playbook's own RAM guidance.
  Full text: `POLYASSET_PLAYBOOK` / `POLYGLOT_ITCH_PLAYBOOK`
  §The playbook and the tool grow together · §Console over GUI.

- **2026-08-13 — two tools, one file budget.** polyitch and polyasset
  graft into the **same** runnable itch build, which has two hard-ish
  ceilings: **~1000 files** (warn at 800) and **500 MB** (warn at 400).
  polyasset is the expensive one — a naive convert writes four files per
  still, so a 200-still game is +800 files by itself. Both tools now keep
  a shared, additive ledger at `.polybudget.json` beside `index.html` and
  report the **combined** headroom, nagging early on either ceiling.
  Room is bought with `polyasset convert --pack` (all house files ride
  inside one `bundle.pax`, read back via the browser's native
  `DecompressionStream` — N files become 1), `--best` (only the format
  that wins), `--why better`, and automatic twin reuse. The PNG/WAV twin
  is never packed away or skipped. **`_ARCHIVE_FULL.zip` is not
  Kind=HTML and may blossom — it cannot hurt the `-itch.zip` or the
  `_FULL.zip`, because it is built from a different file set** — but say
  that only after verifying the overflow really sits outside the web
  root; both tools check before offering the reassurance.
  Full doctrine: `POLYASSET_PLAYBOOK` / `POLYGLOT_ITCH_PLAYBOOK`
  §Two tools, one file budget.

- **2026-08-13 — prior versions of the tools, and dating one.** The
  counterweight to "improve the tool on every game": both `polyitch` and
  `polyasset` now keep `prior versions\` exactly the way the games do
  (`tools\snapshot.py` in each). Snapshot **after** the tests pass —
  the shelf holds verified-good states — never overwrite, never delete
  one to tidy up. Without this, enough eager self-improvement in a row
  gives you *"these tools used to work great, now there's a runaway
  worsening"* with nothing to diff against.
  **Paleontology:** `POLYASSET_PLAYBOOK` `ROADMAP.md` §1 and
  `polyitch/CHANGELOG.md` are stratigraphic columns, newest layer on top.
  Every entry must say what changed **and what was wrong before it** —
  that second half is the fossil that lets a future agent *date* a tool
  it did not build, from the behaviour it observes, and pick the right
  snapshot. A layer that says only "added X" has no fossils in it. The
  same habit is worth keeping in a game's ROADMAP.
  See §Prior versions (and how to date a tool you find) in both
  playbooks.

- **2026-08-12 — we talk in JS because the frame is a web game.**
  Douglas: JS is the chat / front-foot language *because* the shipping
  frame is a browser zip. Exception: the jam says no web game, it has
  to be an EXE — then the front-foot is the native trunk. Do not invent
  a JS client to keep the loop. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §The peristaltic loop.

- **2026-08-13 — polyasset (extra file formats, still a browser zip).**
  Sibling of polyitch. Niche / retro / house formats (DOI, DOA, TLD, GLD)
  ride inside the Kind=HTML zip with a PNG/WAV twin. Tool:
  `D:\DPS Polyasset UE5 Tool` (`tools\polyasset.ps1`). Doctrine:
  `POLYASSET_PLAYBOOK.md`. Agents: run `suggest` and *ask* before a
  convert. Do not replace the Music System. Installs on D:\toolchains.

- **2026-08-13 — the polyasset brag-board, under the line count.** House
  convention for **every** DPS game, current and upcoming. If a game has
  had a go-polyasset, its **main `ROADMAP.md`** carries a second generated
  block **directly beneath the line-count totals** — right after
  `<!-- LINECOUNT:END -->`, between `<!-- POLYASSET:START -->` and
  `<!-- POLYASSET:END -->`. It lists the **unusual formats** actually in
  the zip, one row per extension with a leading dot (`.doa`, `.tld`,
  `.ndc`, `.dxf`, `.mdl`, …), file counts, bytes, and a sentence on **why
  each was worth making**; then what polyasset **derived rather than
  converted** (ornaments with the track and notes they quote, accents with
  coverage, 9-patches with the shrink factor), each with its honest ratio;
  then **what was dropped as brag**. Keep that last part — a board that
  only lists wins is an advertisement, one that shows what was thrown away
  is a record.
  Generated by `polyasset inventory --path <game> --write`, regenerated
  every version, **never hand-edited and never moved**, exactly like the
  line-count block above it. **Code first, then the formats** — that
  ordering is deliberate. A game that never ran polyasset gets no block at
  all rather than an empty one.
  Full doctrine: `POLYASSET_PLAYBOOK` §The brag-board ·
  `POLYGLOT_ITCH_PLAYBOOK` §Line count (every DPS game).

- **2026-08-13 — the compression menu, and making the advice outlive the
  chat.** When a build nears itch's ~1000-file / 500 MB Kind=HTML ceilings,
  room is bought **in this order**: `convert --pack` (every house file inside
  **one** `bundle.pax`, read back with the browser's native
  `DecompressionStream` — **N files become 1**, by far the biggest saving) ·
  `convert --best` (only the format that wins, ~3→1) · `--why better` (drop
  pure brag) · twin reuse (an already-shipping `.png` IS the twin — free) ·
  `--nineslice` (a UI frame at ~1% of its size) · `cycle` / `--mood`
  (animation with no new frames; a new creature from a remap) ·
  `polyasset_archive\` (outside the web root, ships in the uncapped
  `_ARCHIVE_FULL.zip`).
  **And the advice gets written down, not said.** A recommendation that lives
  only in a chat log is already lost, so `polyasset budget --path <game>
  --write` splices the ceilings and that menu into the game's **main
  `ROADMAP.md`**, between `<!-- POLYBUDGET:START/END -->`, directly under the
  brag-board — regenerated, never hand-edited. **Standing rule: any pass that
  pushes a game past 800 files or 400 MB ends with `budget --write`**, so the
  next person to open the ROADMAP gets the reminder whether or not anyone
  remembered to give it.
  Full doctrine: `POLYASSET_PLAYBOOK` §Buying room (the compression menu).

- **2026-08-15 — need vs brag.** A need run is not a brag run. Brag
  picks costumes off the shelf. Need may **invent** a file format —
  tokenization or another compression trick — drawn from stale or
  current internet (a data-scientist post or preprint examining
  something just found) or from a rare niche advantage of a strange
  existing format. Need is the sitting; better is the file verdict
  after. `--why need` is the next tool sitting (v1.16); until it
  ships, the agent researches by hand, writes spec + Python + JS +
  twin, and names the motive. Do not invent a format to have invented
  one. Full doctrine: `POLYASSET_PLAYBOOK` §Need vs brag.



## 2026-09-19 — THE MASTER MUSIC FILE (Riders v7.98): one table, every track, every URL

**Standing rule.** `D:\DPS Phaser Projects\DPS_MUSIC_MASTER.txt` (tab-separated,
one header, columns `release_no · catalogue · suffix · title · album ·
release_date · isrc · spotify · soundcloud · tidal · amazon · apple · youtube ·
bandcamp · featurefm · hearthis · musescore · sources`) is the ONE place every
DPS track's streaming links, release number and album live. **Whenever new
tracks exist that are not in it — a new release, a new jam submission, a new
game's music DB — rebuild it in the same sitting:**

    .\tools\polyasset.ps1 musicdb --path "<game>"            # harvest + write
    .\tools\polyasset.ps1 musicdb --path "<game>" --apply    # and fill live/MusicManager.js

A copy lands in the game root, in `D:\DPS Phaser Projects\`, and in `_out/`.
The game-local twin is `tools/music_master.py` in Riders.

**The reminder rule (Douglas, 2026-09-19).** When DPS music is integrated into
a game and its music database shows a lot of blankness — service buttons that
redirect to the ARTIST page rather than the track because no per-track URL
was on file, `—` albums, no release number — **ask Douglas whether he wants
the metadata fixed now**, and offer `musicdb --apply`. A button that opens the
artist profile is the fallback, not the answer; the point of the buttons is
that every one spawns for the right track. Read the coverage line the tool
prints (`spotify N/M …`) back to him.

**What the harvest learned about scraping (so the next pass starts here):**

- **The Desktop texts come first.** `MysticAdventure Texts\*.txt` hold the
  MUSIC SCHEME blocks (`song title / spotify URL / … / release number /
  album`), the Instagram post texts (`NNN : Title  released Month D, YYYY`
  + labelled links) and `bgmNN: title` / `bgmNN: url` lists — 998 labelled
  links in one read. Parse the five shapes; do not regex URLs blind.
- **hearthis.at is an open API** (`api-v2.hearthis.at/doug-stoothoff/?type=
  tracks&page=N&count=50`, 498 tracks) and every description is the same
  Instagram post text. hearthis TRUNCATES the middle of long URLs (`head…tail`)
  — but a Tidal id and an Amazon ASIN sit at the head and survive, and a
  Spotify id is exact whenever head+tail = 22 characters.
- **SoundCloud api-v2 works with the site's own client_id**, read from the
  last few `a-v2.sndcdn.com/assets/*.js` bundles (`client_id:"…"`); user
  1197917080; `linked_partitioning=1` pages 646 tracks with full descriptions
  (full URLs) and `publisher_metadata.isrc`. **ISRC is the join key** between
  SoundCloud and Apple when the title drifted.
- **iTunes Lookup is the Apple spine**: `lookup?id=1687430940&entity=album&
  limit=200&offset=N` pages the artist's albums (stop when a page adds no
  new collectionId), then `lookup?id=<collectionId>&entity=song` per album
  gives trackViewUrl, collectionName, releaseDate, isrc. ~3 s between calls.
- **oEmbed names an orphan id** (open.spotify.com/oembed, soundcloud.com/
  oembed, oembed.tidal.com) — a title for a bare URL, no auth.
- **Dead ends, recorded:** Odesli/song.link's public API answers 401
  `PUBLIC_API_ACCESS_DEPRECATED`; the song.link page's server render carries
  only the origin platform's link (the rest load client-side); Instagram's
  `web_profile_info` endpoint answers `require_login` and stays shut. The tiles
  are a different door: §2026-10-09 — Instagram tiles. MuseScore's
  search answers 403 to a plain client. Spotify's anonymous web-player
  token endpoint is blocked. Amazon has no public catalogue call — its ASINs
  come from the texts and the hearthis heads only.
- **Local ground truth beats all of it:** `D:\SoundCloud tracks\320 for COBY`
  (recursive) is `NNNN[S]_Doug Stoothoff_<title>.mp3` with ID3 TALB (album)
  — 1,012 files; `Enlarged for Bandcamp\NN - <hint>.jpg` carries release
  numbers in the art filename; OST-JAM holds the jam submissions.
- **A release number is a lookup, never a formula** — and the sanity filter
  is the gap: every honest `catalogue − release` sits in 540..600. The
  master's numbers agreed with all 23 hand-verified entries in Riders'
  table before 381 more were added; anything outside the band (six zeros
  from a "00 - …" sleeve) was rejected and reported, not written.
- **Merge by normalised title, fold jam suffixes onto the catalogue title**
  (cut at " submission for ", " hosted by", " for itch") but NEVER fold a
  versioned tail (alpha/beta remaster, acoustic, synth, draft, cover, mix…)
  onto its original — those are different tracks.
- **Bash heredocs eat backslashes here.** A regex patched through a heredoc
  turned `\b` into a literal backspace byte and matched nothing; the
  duplicate-guard silently failed twice. Patch regexes with the Edit tool or
  a script file, and `cat -A` the line when a guard "does nothing".

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked. Before that trim, `polyitch -opus` writes the played twin: Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe, masters kept. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Preserve requested music and source provenance; verify decoding with muted probes and inspect the runtime route.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.

## 2026-10-09 — Instagram tiles (the login wall is the wrong door)

Agents fail this because the first HTTP 200 has no pictures. Three doors. Two of them open.

**Stays shut.** `https://www.instagram.com/api/v1/users/web_profile_info/?username=exedexes1` answers `require_login`. Recorded 2026-09-19. Still shut on 2026-10-09. Do not retry it.

**Looks open, contains nothing.** A plain HTTP GET of `https://www.instagram.com/exedexes1/` (urllib or requests, no browser) returns HTTP 200 and a ~600 KB shell whose embedded JSON says `"pageID":"httpErrorPage"`. That body has zero `scontent` urls and zero `/p/` shortcodes. A browser-grade fetch of the same URL returns the first grid only: about a dozen `/exedexes1/p/{shortcode}/` links and CDN jpgs, and no `end_cursor`. The live grid is a peek at the newest tiles. CDN urls expire (`oe=`). Do not store them.

**One known post, plain GET.** With a shortcode in hand:

    https://www.instagram.com/p/{shortcode}/media/?size=l

Verified 2026-10-09, stock user-agent, no cookie. Status 200, final host `scontent`, body begins `FF D8` (JPEG). `size=l` is the large square. This fetches a tile you already named. It does not list the grid.

**Every tile, from the download already on disk.** Do not unzip it. Five parts, about 11 GB:

    D:\DPS Phaser Projects\Instagram Info Dump suspension 2027-03-27\exedexes1_20260327_part_1.zip
    through part_5.zip (same folder, same prefix).
    The original download also remains at D:\Instagram Info Dump suspension 2027-03-27.
    Use the Phaser Projects copy above.

- The caption index is only in part 3: `your_instagram_activity/media/posts_1.html`. 639 posts in the 2026-03-27 export.
- Each post is one `div.uiBoxWhite`. The caption is the `h2`. The tile path is `img src="media/posts/YYYYMM/<id>.jpg"`. HTML-unescape the caption.
- The jpg is often in a different part. `ZipFile.namelist()` the five zips and `ZipFile.read()` the one path. Checked: `media/posts/202308/17994657361944293.jpg` is in part 1, 196,129 bytes.
- The release numeral is painted on the tile. That August 2023 square reads **XXXVIII** in the bottom corner, under the DPS mark. Its caption is only "going through all my tracks #1-#91 from 1/24/2023 to date…". Read the image.
- Newer captions do carry the release line as text: `NNN : Title released Month D, YYYY`, the same line hearthis and SoundCloud use. A letter suffix (`239A`, `144B`) is the remaster. The digits are the release number.

**Order.** Whole catalogue: read `posts_1.html` from part 3, then pull each jpg from the part that names it. One post you already have a shortcode for: `/p/{shortcode}/media/?size=l`, and stop when the body is a JPEG.

## 2026-10-10 — SoundCloud genre and secondary tags

Formal genre and the secondary tags stay two fields. oEmbed carries neither. Bandcamp's public HTML, on the tracks checked while making canvases, returned the title only.

**One track.** The public track page embeds `window.__sc_hydration`. The item with `hydratable` `"sound"` has `data.genre` (one string) and `data.tag_list` (space-separated; a tag that contains a space is quoted; the stored text usually has no `#`, though a tag can contain one). The canvas kit's `soundcloud_meta.py` reads that. A browser fetch of the HTML is often blocked. urllib with a stock user-agent is the fetch that worked. Four canvases already had `audio/soundcloud.json` (A Brief Arrangement of Consequences, The Pause That Refreshes, A Better Thing To RAM Her With, Mind In Head). On 2026-10-10 those four agreed exactly with the listing below on genre and tag_list, so those pages were not fetched again.

**The catalogue, in four calls.** The client id is the hydration object `hydratable: "apiClient"`, field `data.id`. The same id still appears as `client_id:"…"` in a later `a-v2.sndcdn.com` bundle. A scan that stops after the first eight bundles misses it. User `1197917080`. No OAuth token.

    https://api-v2.soundcloud.com/users/1197917080/tracks?client_id=ID&limit=200&linked_partitioning=1&representation=full

Follow `next_href`, and append `client_id` when that URL dropped it. Each track object has `genre` and `tag_list`. Checked 2026-10-10: 647 tracks, every one had a genre, 614 had a tag_list.

**Columns on the master.** Appended at the end, so the original eighteen stay in order: `sc_genre`, then `sc_tags`. `sc_tags` is the raw `tag_list`. Split a tag list on spaces, and keep a quoted phrase as one tag. The same bytes were written to all three resident copies:

- `D:\DPS Phaser Projects\DPS_MUSIC_MASTER.txt`
- `D:\DPS Phaser Projects\Rider Of The Nine Planes\DPS_MUSIC_MASTER.txt`
- `D:\DPS Phaser Projects\Rider Of The Nine Planes\_out\DPS_MUSIC_MASTER.txt`

916 rows. 672 joined on `soundcloud.com/doug-stoothoff/<slug>`. Catalogue 0715, title Theory Versus Application III, had a truncated URL `https://soundcloud.com/dou` and joined because that title is unique on both sides (same track as the full permalink on the sibling row). Ephemeral (`https://soundcloud.com/d`) and Extinct (`https://soundcloud.com/dou`) did not join. Their genre cells stay blank. 241 rows have no SoundCloud URL, and those cells stay blank.

Eleven public tracks were not already rows, so they were not inserted: I'm Not Sure How To Tell My Friend I'm Imaginary; I Weird You Out For Your Own Good, You Know (Alpha Remaster for Vinyl); Wah-Wah Walk (Lyrical Alpha); Encomium Uxoribus : The Quotidian Reality Of Love; Just Your Little Hypnagogia; Your Surface Reasons Are Hilarious; Terrible Idea, You Should Do That Right Away; Spittin' Game; Ballad Of The Listless (Late Nite Remaster); Back To The Edge; I Believe You Promised Me Unpleasantness.

`Rider Of The Nine Planes\tools\music_master.py` carries `sc_genre` and `sc_tags` from the prior master through `write_master`, and copies them off an official SoundCloud track object when `SOUNDCLOUD_OAUTH_TOKEN` is set. A writer from before this date rebuilds the table from a fixed column list and drops the two columns.

**Same-pass notes for the games.**

- When one catalogue number has two audio files, use the file whose name says `Mastered with`. Mind In Head is the Clear Sky master. The Pause That Refreshes is the Aurora master. Neutral Moloch Hotel and A Brief Arrangement of Consequences are the Sunroof masters.
- OST-JAM is `C:\Users\exede\OneDrive\Desktop\OST-JAM`. A mirror is often `D:\Users\exede\Desktop\OST-JAM`. `C:\Users\exede\Desktop` does not exist.
- Open only Doug Stoothoff files numbered 0573 and higher. 0572 and below are commercial.
- A release number is still a lookup. The honest `catalogue − release` band remains 540..600. Anchors read off the filenames: release 513 is catalogue 1083, 514 is 1084, 515 is 1085, so the gap in that band is 570. The gap is a sanity check, not a formula. Mirror Fall, matched 2026-11-05 to the `320 for COBY` filenames and the hearthis slugs (the catalogue column had been one higher than the file): release 517 Sunny Skies is catalogue 1086, 518 Getting Spicy is 1087, 519 Fanfare Of Plummet is 1088, 520 Procession Of The Luminaries is 1089, 521 Bobbing And Weaving is 1090, 522 Stratospheric Starkness is 1091. That gap is 569, inside the band. Do not push those six back to gap 570. Meneldil stays catalogue 1092. The same bytes live in every resident `DPS_MUSIC_MASTER.txt` (Phaser root, Rider and its `_out`, Damnatio). Damnatio's older 18-column `_out` copy carries the same six serials.
- In `MysticAdventure Texts\Lyrical #2.txt` a piece starts at an all-caps header and ends at a divider line made of `=` and `-`. The next header is a different piece.

## Shorter is not cryptic: a refactor keeps its names and earns its comments (2026-10-17)

Douglas, 2026-10-17: "always remember in refactoring shorter to stay away from that thing where in the Grok / Twitter sidebar in the days when i was making 2D scrolling shooters and i was nearing Grok's effective about 2,000 code line max, i would do things like refactor to 600 lines but then you got unintelligible variables that were only one or two letters. it's okay to use the innovations as long as the commenting is top-notch."

The failure this names: a tool's line budget squeezes a 2,000-line game to 600 lines, and the savings come from names. `p`, `e`, `t2` and `q` replace `player`, `enemy`, `spawnTimer` and `bulletQueue`. The code still runs, but nobody, including the next agent, can read it or change it safely. That is not a refactor; it is losing the program's meaning to save lines.

The rule, for every agent and every language on the belt:

- **Shorter must come from structure, never from names.** Fold duplicated code into one function, turn a repeated `if` ladder into a table, share one rule between both sides. Never rename `spawnTimer` to `t2` to save a line.
- **Names stay whole words in the code's own vocabulary.** A variable is named for what it holds in the game's terms (`garrisonStrength`, `menPerUnit`, `routsFelt`). Single letters are fine only for loop indices and a short local whose meaning is plain from the line it sits on (`x`, `y`, `i`, `dt`), and only in the idiom the surrounding code already uses.
- **The innovations are welcome. They must be commented to a high standard.** A lookup table, a bit-packed field, a fixed-point trick, a generated dispatch, a carried fraction: each one gets a comment saying *what* it replaces, *why* it is safe, and *what breaks it*. The cleverer the code, the better the comment must be. A trick nobody can read is technical debt, however good it is.
- **The why survives the cut.** When a refactor removes lines, the comments that explain a decision (a measured cause, Douglas's words, a doctrine reference) move with the code they explain. They are not deleted to make the count look better. Additive applies to understanding, not only to files.
- **Count what matters.** A line count, or a file count (see the budget sweeps), is a means. If hitting the number costs readability, the number gives way and the reason is written down.
- **Check before handing off.** Read the refactored code as the next agent would: cold, with no context. Can you say what each name means and why each trick is there? If not, rename it or comment it before you ship.

## A portrait must show the person it stands for: verify art by looking, not by filename (2026-10-17)

Douglas, 2026-10-17: "can we make sure that female portraits go to female individuals in the game and so forth we do have early instances of it backwards because the visual harness in some LLMs is either absent or not great" — "add that problem of gender portraiture to the playbooks with reference to Rosebud fast-prototyping the wrong visuals as a warning."

**The warning: Rosebud.** Fast-prototyping tools such as Rosebud AI produce a game in minutes, and they wire up visuals by prompt and filename, not by looking. Douglas has watched them put the wrong picture on a thing with complete confidence: a woman's portrait on a man, a king on a queen's house, a beast where a person should be. The agents on this belt can do the same, for the same reason. A model with no working visual check, or a weak one, believes `aura-noble-red-queen.png` is a queen because the file says so. It also believes a generated "set 1 (female)" panel shows a woman because the generator was asked for one. Riders of the Nine Planes carries early instances of exactly this: house plates keyed by field colour, not by the ruler's sex, and job plates with one face for both sexes.

The rule, for every game on the belt:

- **Every person-depicting asset carries a verified tag** for who it shows: woman, man, or neutral (helmeted, hooded, or a figure whose sex the picture does not commit to). The tag is set by **looking at the image**, in a contact sheet if there are many. The filename, the prompt and the generator's intent are not evidence. Record who looked and when.
- **The same goes for digitized speech and every voice.** A voice line, a bark, a sampled shout or a synthesized speech clip that speaks *as* a person carries a verified tag (woman's voice, man's voice, or neutral), set by **listening**: a clip played back, or a measured pitch and formant check recorded beside it. The filename and the text-to-speech prompt are not evidence. A woman's portrait with a man's voice is the same bug as a woman with a man's portrait. Choose the voice by the same one fact, and fall back to a neutral voice or silence, never the wrong one. (Douglas, 2026-10-17: "note in playbooks thats also for digitized speech audio too".)
- **One fact decides a person's sex**, and everything reads it: the portrait, the pronouns, the title (Baron or Baroness), the name forge (son or daughter), and the procedural face. A system that rolls its own sex for the same person is a bug, even if it agrees by luck.
- **Choose a picture by that fact.** When no tagged asset matches, use the correct-sex fallback (a procedural face, a neutral plate, or the drawn panel), never the wrong-sex picture. A missing match is a gap to log in the deferral ledger, not a licence to guess.
- **An agent without a working visual check says so** and asks for a look, or makes a contact sheet for the next agent that has one. It does not ship a portrait mapping on faith.
- **Prove it with a harness.** Every tagged asset that can be chosen for a person of a given sex must match that sex, and no code path may hand out an untagged picture. Re-run it whenever art is added.

### Which polyitch tree (correction, Claude, 2026-10-22)

The paragraphs above say to build the `-opus` bin from `D:\polyitch` and that "the checkout at `D:\DPS Polyglot UE5 Tool\polyitch` does not contain that module". Both are true as of 2026-10-22, and the order of authority is the other way round. `D:\polyitch` is the **decoupled product copy** (its `DECOUPLING.md`: extracted 2026-09-05 from the canonical tool at about 0.1.13, "the original stays put and keeps working; this is the product copy"). Its "0.1.14" is not the canonical 0.1.14 of 2026-09-09. The **canonical tool is `D:\DPS Polyglot UE5 Tool\polyitch`**, at 0.1.27 (Rider 10.94's budget lean switch, tandem, the Zig house layout), and it does not yet have `-opus`. Until `opusbed.rs` and the `main.rs` intercept are ported there (Douglas's call, recorded in Riders' `docs/DEFERRAL_LEDGER.md` row `opus-canonical`), build `-opus` from `D:\polyitch` for the encode only, and build every other polyitch command from the canonical tool.

<!-- HARVEST 2026-10-27 (Damnatio Memoriae): sections below existed only in sibling copies; unioned so no layer is lost. -->

## 2026-09-19 — the three music-only releases (Riders 7.98, Glacier 8.17, FoF 12.21)

Same ritual in all three: `DPS_MUSIC_MASTER.txt` → `polyasset musicdb` applier →
`node --check` → version bump (+0.01 × magnitude) → all zips → electron exe → asar
payload check → sha256. Riders used the `t()` shape (126 URLs, 506 RELEASE
entries, 98 interpolated roman numerals); Glacier the object shape (72 track
links, kernel AC_VERSION 817); FoF the object shape (one Amazon fix). Public
routes only (feature.fm smart-link pages, iTunes Lookup, Spotify/SoundCloud
oEmbed, hearthis public API); no borrowed client ids, no Instagram private
endpoints, no MuseScore probing. Official SoundCloud listing waits on Douglas's
own `SOUNDCLOUD_OAUTH_TOKEN`.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## 2026-09-19 — v12.21, music-only release from the master file

- Source of truth for every DPS track link is `D:\DPS Phaser Projects\DPS_MUSIC_MASTER.txt`
  (927 rows; also at each game root that has been reconciled). Apply with
  `polyasset musicdb --apply-object-db "live/MusicManager.js"` (object shape
  `{title, release, album, urls}`; `release` here is the DPS release NUMBER, not
  the catalogue serial — the applier matches by title first, release number only
  when unique).
- FoF result: 22 tracks, all five buttons already existed, exactly one value
  changed (bgm27 Amazon artist page → track B0FX1NQCNJ). Turn Of The Screw's
  blanks stay blank: the only ids on offer were Encomium Uxoribus's (copy-paste
  from the Cask DB, caught by Spotify oEmbed `verify_ids`). Never fill a blank
  with a link the service itself attributes to another song.
- FoF has no `az()` helper; the applier writes a plain URL string when the
  helper is undefined. Check `node --check live/MusicManager.js` after every apply.
- Release ritual for a music-only bump (+0.01 per change magnitude): stamps in
  package.json / live/index.html (title + `?v=`) / live/ffx-core.js GAME_VERSION /
  tools/package_ffx_zips.py (names + BATCH_NOTE list) / tools/build_soundtrack.py,
  BATCH_NOTE_v<ver>.md, `python tools/package_ffx_zips.py`, `python tools/build_soundtrack.py`,
  `node node_modules/electron-builder/out/cli/cli.js --win portable dir` (≈4 min),
  asar check (`@electron/asar extractFile live/ffx-core.js`), sha256 → `_out/release-v<ver>.sha256`.
- Rule (standing): whenever new DPS tracks exist, update the master first, then
  re-apply to every game DB. If a game's DB is mostly blank or its buttons land on
  artist pages, ask Douglas whether to fix the metadata before shipping.

## 2026-09-19 — v12.24, shuffle button + music/SFX sliders

- The HUD had `setVolume`/`shuffleGameplay` with no controls attached. Added
  `#music-controls` (Shuffle, ♫ range, SFX range) between the album line and the
  streaming buttons; `MusicManager.setupControls` + `shuffleNext` (never repeats
  the current bgm); one line in `ffx-game.js playSfx` multiplies by
  `window.FOF_SFX_GAIN`. Persist keys `fof_music_volume`, `fof_sfx_volume`.
- Range inputs eat arrow keys: stopPropagation on keydown/keyup inside the
  controls row, blur on pointerup, or the slider steals Orthon's controls.
- Smoke on the packaged app via CDP (`_out/smoke_controls_v12_24.mjs`, remote
  debugging port on `win-unpacked/Faithful or Fickle.exe`): controls present,
  shuffle changes track, sliders drive Audio.volume / FOF_SFX_GAIN, no exceptions.
  Restore defaults at the end so the depot's storage is clean.
- +0.01 × 3 controls → 12.24. Artefacts hashed in `_out/release-v12_24.sha256`.


Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)


<!-- BROWSER-KEYS -->


## 2026-10-27 — Damnatio Memoriae v1.12: the Music System beside generated beds, and a master that lied

**Douglas:** "pick 32 musics from douglas p. stoothoff's catalog ... intelligently using the
AI-derived prior musics, choose plot-appropriate pieces only, and then import ... the music
display system with the bobbing 8th notes and the streaming URL buttons and load all the URL's
so the buttons work as usual."

- **Plot first, then the measure.** The title list was read by hand for the story: Memory Hole,
  Oubliette Echoes, the Palimpsest suite, the erased city, the Archons' dominions. Each track on
  the shortlist was then measured exactly like the game's Rosebud bed for each place (mode,
  brightness, percussiveness, onset rate, folded tempo) and placed where it sounds at home.
  Where the plot outranks the measure, it is written down (`FORCE` in `tools/pick_music.py`).
- **Generated beds in the same bag.** The beds and their polyasset variations join the DB as
  unlinked entries (serial 0). The bar dims the buttons for them and says why in a tooltip.
- **One place, one shuffled bag.** A place's catalogue tracks and its beds share one bag,
  chained on `ended`. This replaces the per-plane bias, which never chains.
- **Every link verbatim from the master.** Through the house helpers (`sp sc td az ap`) when a
  helper rebuilds the link byte for byte, otherwise through `u()`. The master holds
  `music.amazon.com/albums/...?trackAsin=` and `tidal.com/album/.../track/...`, and
  `apply_to_game`'s patterns cannot read either shape.
- **The master can be wrong.** 1100 Fortunato's Hope carries 0946 Rumbling Cave's links, and
  0590 and 0669 share an Amazon link. A track whose links the master also gives another song
  is not eligible, because its button could open the wrong music.
- **Never run an unguarded `musicdb --apply`.** One rewrote the shared master: it dropped two
  columns and folded rows across serials. Restore from `_out/master_backups/`. polyasset 1.28
  refuses such a rewrite (`guard_master`).
- **Release numerals are lookups only.** The DB's `RELEASE` map holds only looked-up numbers,
  with no interpolated ones.
- **The exe opens the buttons in the system browser.** `shell.openExternal`, through
  `setWindowOpenHandler`, allowlisted to the five services' hosts. Nothing else may open a
  window.

<!-- DPS:GENTLE-POINTER:2026-10-29 -->
## Heavy work goes through gentle.py (pointer) — 2026-10-29

On 2026-10-29 two pip installs of the 2.5 GB CUDA torch wheel ran into one venv at once. The
Windows Audio service hung every nine minutes, and the laptop needed its power button. Since then
every heavy step runs through `python "D:/dps phaser projects/tools/gentle.py"`:
installs (`pip`, `wheel`), big downloads (`fetch`), packaging, electron-builder, UBT, `polyitch
-opus`, smokes and probes, music and art generation, and GPU separation (`run --preset ...`).
It keeps one heavy job at a time machine-wide, puts a memory cap and kill-on-close round the
whole tree, gives it low I/O and memory priority, and stops at once if free RAM, the audio service
or the GPU falter. Its ledger records each job's measured peak. Before a ship, run
`gentle.py preflight`. After a freeze, run `gentle.py postmortem`. A venv made from the Store
Python needs gentle's redirect, or its interpreter escapes any cap. Full doctrine:
AGENTIC_SESSION_HYGIENE_PLAYBOOK.md §One heavy install at a time and §gentle.py.

<!-- DPS:RECAST-AND-RIFFS:2026-10-29 -->
## Recast and riffs: a game's own music, played live in Douglas's instruments (Damnatio Memoriae, 2026-10-29)

This is part of the DPS music ecosystem for any future DPS game, beside the Music System bar,
`polyitch -opus` and `polyasset variations`. Douglas's words:
- "recast all the rosebud derived music in an aggregate of instruments lifted from the entirety of the DPS source audio ... in ways that never play the same twice nor the same twice every session"
- "give the rosebud yet-more-melodic variation including at their START as well as key transpositions that are also random"
- "consider also using the newly acquired capabilities for incidental riffs when events occur in the game ... and playbook that for future DPS games as part of the music ecosystem available"

**The pipeline.** Each step is one gentle.py job, alone.
1. **Separate.** `polyasset separate <files> --tag <source>` runs Demucs (6 stems) on the GPU from
   `.venv-sep`, with local models. Separate the game's own short music (its beds) and the catalogue
   tracks it ships.
2. **Transcribe the beds** on polyasset's own bar grid (`variations.analyse`), the very bars its
   developed songs were cut from. For each bar: the bass line and the tune from pYIN on the stems,
   median-filtered, one note per grid step, repeats merged; the chords beat by beat from chroma,
   rooted on the bass; the drums sorted kick, snare and hat; and the grid straight or triplet,
   whichever the onsets sit on. Copy each developed song's plan (form, key plan, `prog`, melodic
   treatment, bar order) beside it. Reference implementation: Damnatio `tools/gen_recast.py transcribe`.
3. **Harvest and choose kits.** `polyasset harvest --tag <source>` builds the shared stem library.
   The game copies the cleanest kits it wants (basses, keys, guitars, leads, drum kits), each named
   for the track it came from, into `live/assets/recast/` with `library.json`. `polyitch -opus`
   then writes each note's Ogg and Opus twins like any other master.
4. **Play it live** (`live/src/recast.js`). `DMPlayed.open()` hands the Music System something that
   behaves like an `<audio>` element (play, pause, volume, paused, `ended`). Each play draws:
   - whose bass, whose keys or guitar under it, whose lead, whose drums;
   - a key, at random;
   - a feel: pad, arpeggio, strum or pulse, with swing, tempo, room and drum density;
   - an opening: a pickup run, an ornamented or mirrored first phrase, a later section first, a
     sparse intro, or the tune handed to another instrument;
   - a phrase variation for every later section: ornament, mirror, reverse, octave leap or rhythm,
     always snapped into the key it sits in, on top of the song's own treatments.

   The seed is the browser's own randomness salted with a session counter kept in `dm.` storage,
   and the last 400 arrangement signatures are remembered so none comes round again. The bar
   credits the play: "recast in E♭ major: bass from <track> · keys from <track> · ...". If Web
   Audio or the kits fail, the song's pre-rendered file plays instead, silently.
5. **Riffs at the game's events.** `cue(name)` plays a short figure on the next beat of the song
   that is playing, in the key that bar is in, on that play's instruments. Over a catalogue
   track, the same figure plays on a kit set of its own. Damnatio's set:
   - **forget:** a fall to the root over a held chord;
   - **push:** the bass slides down;
   - **found:** a rising arpeggio;
   - **hush:** an open chord with a high note;
   - **gift:** a quick climb;
   - **snare:** a close cluster over a low pedal;
   - **free:** a suspension resolving;
   - **mansion:** a flat-six descent;
   - **stuck:** a tritone pulse;
   - **light:** a scale to the octave.

   They are silent when muted, in probes, or before the first key.

**Proof, never by ear in a harness** (§Audio is verified, never heard):
- **The node battery** (Damnatio smoke §17):
  - every song of every bed builds into notes with any arrangement;
  - every kit file is on disk;
  - 1,980 plays must draw at least 99% different arrangements, with none repeated while remembered;
  - every key, opening and phrase operation turns up;
  - every riff builds in every key.
- **The Chrome probe** renders 4 s of three recasts with `OfflineAudioContext` and measures RMS,
  peak and NaNs.

**House rules that still hold.**
- MUST 11: catalogue tracks are read, never written; only single notes are taken.
- Nothing on the glass names an influence. The riff idea's lineage, interactive game-music
  engines of the 1990s, lives in this playbook only.
- itch-clean: every kit note ships beside the page; no remote fetch.
- The title deck gets making-of pages about it, before the credits; the line count stays last.

**For the next DPS game.**
1. Copy `recast.js` and `tools/gen_recast.py`.
2. Point `BEDS` at its own music and `KITS` at what it wants.
3. Wire `cue()` to its own events (pick 6 to 10, each with a figure that means something).
4. Add a smoke section like §17 and a probe render.
5. Nibble a few more tracks into the stem library (POLYASSET ROADMAP §The stem library) while
   you are there.

<!-- DPS:MELODY-PYRAMID:2026-10-29 -->
## polyasset melody: the aesthetic pyramid, for tunes that sound composed and not stitched (2026-10-29)

**For any AI picking this up (Claude, Grok, Codex/Astra, Gemini): what it is and why.**
Douglas heard the 128 songs that `polyasset variations --method develop` made from Rosebud's four
beds, and said they "sounded a little too obviously random-segment". Each song is the bed's own bars
re-ordered and re-keyed, and the joins between bars give it away. His fix: "teach it to recursively
fractally re check sort of like a finite-differences pyramid yet a recursive aesthetics sweep of
several layers deep". `polyasset/melody.py` does that.

**The model.** It is learned once, offline, from public-domain melodies in music21's corpus:
- Bach's chorales (soprano lines);
- Ryan's Mammoth Collection (1883);
- O'Neill's Music of Ireland (1903);
- the Essen folk songs.

Nothing from the corpus ships; only the statistics do, in `_cache/melody_model.json`. For each layer of
the pyramid the model holds the distribution real tunes show, and the spread of that layer across
real tunes:

| Layer | What it reads | Finite-difference sense |
|---|---|---|
| L1 notes | the interval from each note to the next | 1st difference of pitch |
| L2 shape | the change between successive intervals (a leap, then its recovery) | 2nd difference |
| J joins | the interval across every bar line | where stitched segments show |
| B bars | each bar's pitch centre, and its step to the next bar's | the line seen from further off |
| P phrases | each 4-bar phrase's centre step | the line from further off still |
| cad | the scale degree each phrase ends on | cadences |
| end | the degree the song ends on | home |

**Scoring** (`melody.score`) rebuilds the pyramid for any line and gives a z-score per layer against
the corpus. 0 means as typical as real tunes; negative means less like them, at that scale.

**Planning** (`melody.plan_song`) is top-down, then a recursive sweep bottom-up.
1. The song's form and key plan come from `variations` (or the game).
2. A beam search chooses which bed bar plays at each step, by the pyramid's layers. A section that
   comes back is offered its earlier bar order first, so motifs return.
3. **The sweep:**
   1. score every layer;
   2. find the worst layer;
   3. re-plan the worst window at that layer's own scale (2 bars for notes and joins, 4 for bars, 8 for
      phrases, the whole song for the ending) with a wider beam;
   4. score again, and repeat up to three layers deep, until no layer is below z = -0.5.

```text
python -m polyasset.melody learn                  # once: the corpus -> the model
python -m polyasset.melody plan <score.json> [N]  # re-plan a game's songs -> <score>.planned.json, before/after z per layer
```

**Use it whenever a DPS game's music is assembled from parts:** bar re-orderings, loop chains,
generated tunes, recast lines. Report the per-layer z before and after. A tune that scores well on
L1 but badly on J is stitched, and one that scores badly on P wanders. Next steps are in the polyasset
ROADMAP: `variations --method compose` takes a planned sequence, and the pyramid becomes a gate in
smoke batteries.

## A copied twin looked older than its master and was re-encoded every run — ALTARCATION v0.85, 2026-11-04

<!-- DPS:ALTARCATION-V085-MUSIC:2026-11-04 -->
- **`shutil.copy2` keeps the SOURCE file's modification time.** A pick script that copies catalogue masters into the
  game with `copy2` gives every copy an old mtime, so an mtime-based "is the twin stale?" check (polyitch `-opus`, or
  any make-style rule) sees master-newer-than-twin wrongly, or misses a real change. Copy, then `os.utime(dst)` to
  now (or compare content hashes). Seen in `tools/pick_music.py`.
- **Douglas may force a vocal track into the title slot over the instrumental rule** ("allow yes-no column come to
  life. force it into the musics over the rules"). Keep it in a FIXED map with an explicit `VOCAL_OK` set, so the
  exception is written down, not accidental.

- **2026-11-07 — vork is on D: (headless 3D/VFX, called through polyasset).** The official, unmodified
  vork renderer (Nullframe, Inc.; source-available, free during its research preview, commercial use and
  agents allowed) lives at `D:\toolchains\vork` (on PATH; retired versions in
  `D:\toolchains\vork-prior`). Call it **through polyasset**, never bare:
  `polyasset vork render | turntable | scenes | guard | status`. Every call checks GitHub for a newer vork
  and upgrades it cleanly (hash-checked, licence-gated, smoke-tested, the old tree kept), and the learnings
  from that install come back into polyasset and the playbooks. Every render is **forecast first** (time
  and RAM; a slow or "ambitiously slow even for vork" job stops for `--go`, which only the user gives) and
  runs under **gentle with the easy button** (every before -> after RAM line is repeated in chat). Use it
  for our own stills, pre-rendered sprite turntables and clips: previs, look, then final. Never ship vork
  inside a game, never run it as a render service; what we render is ours, assets keep their own terms.
  Full doctrine: `POLYASSET_PLAYBOOK` §vork · `TOOLCHAIN_REGISTRY` (vork row).

