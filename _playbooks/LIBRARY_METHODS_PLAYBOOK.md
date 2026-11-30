# Library Methods Playbook — the coding books, routed into DPS Phaser games

**v1.0 · 2026-10-29 · born from a full census of every `*coding*` directory on
C: and D: (2,064 PDFs + 20 EPUBs) reconciled against every game in
`D:\DPS Phaser Projects` (~58 shipped jam folders).**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only. The itch zip is
still a web browser game. A book method earns its place only when it survives
the DPS belt: itch-clean, twin-proved, smoke-passed.**

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\LIBRARY_METHODS_PLAYBOOK.md`
`D:\DPS Phaser Projects\_playbook_shelf\2026-10-01\LIBRARY_METHODS_PLAYBOOK.md`
Game copies: `<game>/_playbooks/LIBRARY_METHODS_PLAYBOOK.md`

Related: `POLYGLOT_ITCH_PLAYBOOK` · `POLYASSET_PLAYBOOK` ·
`MIGRATION_BATCHING_PLAYBOOK` · `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` ·
`REMASTERING_PLAYBOOK` · `MULTI_ENGINE_REMASTER_PLAYBOOK` ·
`NATIVE_WASM_3D_PLAYBOOK` · `MUSIC_CONVERSION_PLAYBOOK` ·
`SEED_AND_EXPAND_DOCTRINE` · `ADDITIVE_IDENTITY_PLAYBOOK` ·
`TOOLCHAIN_REGISTRY.md` · `AGENTIC_SESSION_HYGIENE_PLAYBOOK`

**Innovations lead. Books suggest.** Douglas's own methods (§5) are the
default in every interaction: role-solving, physics-read text, kernel +
twin, seed-and-expand, the belt. A book below is an *alternative to weigh
out loud* while working a future game — never a silent replacement. When
an agent spots a book alternative mid-task, it says so in one line
("DPS way is X; *Title* offers Y — keeping X / trying Y because …"),
Douglas's call or the premise decides, and the decision lands in the
ROADMAP log. If the book and the DPS innovation disagree and nothing in
the premise forces a choice, the DPS innovation wins.

**The PDFs are a guard against not thinking, not an authority over
thinking.** Use them to force the questions an agent would otherwise skip
(what is the invariant, what fails at the join, what does the ending owe).
Then use common sense: books age, APIs move, and the model's own verified
knowledge of a current Phaser/WebAudio/Wasm behaviour beats a stale page.
When a book looks outdated against the code on disk or a measured probe,
say so in one line, follow the evidence, and log it. Never follow a PDF
into a worse result out of deference — and never skip the jog out of
confidence. The point of the shelf is that the AI thought about enough.

**Do not simplify unless simplicity is the goal.** Douglas watches for
this specifically. Agents scaffold — a minimal stub, a toy version, a
"first pass" with the hard permutations left out — usually because they
are unsure of intent. That uncertainty is honest; dragging its heels on
it is not. The cure is never a smaller thing: check the premise (it is
the spec, every line), check this file and the game's ROADMAP, and if
intent is still genuinely open, ask *one* grouped question — then build
the full interaction. "Simple" is correct only when the brief asks for
simple (a minimal jam game, a leaf kernel, a twin). Everywhere else,
every permutation must make sense, the proof must cover the awkward
cases, and a scaffold left standing where a system was asked for counts
as not done, however clean it looks.

**Agents (Claude Code, Codex, Grok, Gemini, any other game LLM):** this file
is a **router**, not a summary to memorise. When a task below matches what
you are about to write, **stop, open the PDF at the exact path given, jog
your memory there, then write DPS code in your own hand.** See §2.

**Ownership note.** These are Douglas's legally bought copies, for his own
use on this machine. This playbook holds only bibliographic pointers
(title + local path), search terms, and original DPS-facing translations.
It holds no copied book text and no copied book code. Keep it that way:
read the PDF locally, close it, reimplement the *idea* in the game's own
idiom, and name the book once in the `ROADMAP.md` interaction log
("method after *Title*"). Never paste PDF prose or listings into `live/`,
a playbook, or a commit. If a method cannot be stated without the book's
words, you have not understood it yet — re-read.

---

## 1. The library, as found (census 2026-10-29)

There is **no `*coding*` directory on C:**. All of it lives on D:.

| Root | PDFs | What it is |
|---|---|---|
| `D:\Coding by Subject A-L` | 826 | Subject-sorted master library, A–L |
| `D:\Coding by Subject M-Z` | 434 | Subject-sorted master library, M–Z |
| `D:\Coding HumbleBundle Books` | 387 | 2021 bundles (incl. *Game Design Taylor & Francis 2021*) |
| `D:\2023 Coding Humble Bundle Books` | 216 | Incl. *Game Design and AI Taylor & Francis 03-2023* |
| `D:\2024 Coding Humble Bundle Books` | 167 | Incl. *2024-07 Game Programming Taylor & Francis*, *04-2024 Rust by Packt* |
| `D:\2025 Coding Humble Bundle Books` | 22 | *08-2025 C++ MasterClass Packt* |
| `D:\2025 Coding AnnaArchive` | 12 PDFs (+ EPUBs) | Godot/Unity *Zero to Proficiency* (Felicia) set |
| `D:\2026 Coding Humble Bundle Books` | 0 PDFs, 20 EPUBs | *Agentic AI and LLM Apress 5-2026* — agent process only, see §9 |
| **Total** | **2,064 PDFs** | Duplicates across roots are common; §3 names one canonical path each |

Subject counts that matter for Phaser work (subject library only):
Python 80 · C/C++ 39 · Game Design 38 · JavaScript 27 · Go 25 · Unity 21 ·
Functional Programming 18 · C# 17 · Blender 11 · Elixir 6 · Godot 6 ·
Algorithms 5 · TypeScript 4 · Graphics 4 · Rust 3. The long tail
(Cybersecurity 94, Machine Learning 74, Linux 71, DevOps/Cloud/Kubernetes,
certifications) is real but mostly **out of scope for an itch zip** — §9
says what, if anything, each tail family may contribute, and §10 names the
big gaps the library does *not* cover.

To search beyond this playbook, from PowerShell:

```powershell
Get-ChildItem "D:\Coding by Subject A-L","D:\Coding by Subject M-Z" -Recurse -Filter *pathfind*.pdf
Get-ChildItem "D:\2024 Coding Humble Bundle Books\2024-07 Game Programming Taylor & Francis"
```

**Rule: check this file / the path before downloading anything.** The same
rule as `TOOLCHAIN_REGISTRY.md`, applied to knowledge. If the book is
already on D:, open it. Do not fetch a second copy and do not fetch at
runtime — itch-clean forbids remote fetch of any kind in the shipped game.

---

## 2. The jog protocol (how an AI uses this in realtime)

This is the whole point of the file. Follow it literally.

1. **Match the task.** Before writing a new system (AI, solver, camera,
   audio, save, tutorial, kernel…), find its row in §4. If no row matches,
   search §11's subject map, then search D: with the one-liners in §1.
2. **Open the PDF at the exact path.** Read the table of contents first,
   then only the chapters the *Jog terms* point at. Skim for the method —
   the data structure, the loop, the invariant — not for prose to copy.
3. **Translate, don't transplant.** Restate the method as DPS code: vanilla
   JS in `live/src/`, a leaf kernel in `c/`/`zig/`/`kernels/` with a JS
   twin, or a Python generator in `tools/`. DPS idioms win every tie:
   roles over names (`catalog.js fits()`), one fact in `themes.js`,
   `dm.`-namespaced storage, lowercase forward-slash paths, no remote fetch.
4. **Prove it the DPS way.** Every borrowed method lands with its gate:
   a `selfCheck()` entry, a smoke section in `tools/smoke.mjs`, boot-time
   parity probes (`polyglot.js` / `tools/parity.mjs`), or a muted probe shot
   you actually look at (`docs/shots/`, `docs/contact/`). A method with no
   gate is not landed, however elegant the book made it sound.
5. **Log it.** One line in the game's `ROADMAP.md` interaction log: version
   arithmetic (`0.01 × magnitude`), what landed, "method after *Title*
   (`D:\…\file.pdf`)". Future agents jog from that line back to §4.
6. **Feed the playbook.** If the method generalises past one game, add a row
   to §4 (or a "Smoke and probe learnings" inbox line in
   `MIGRATION_BATCHING_PLAYBOOK`) in the same sitting. If it failed, log
   that too — a rejected method with a reason saves the next agent a day.

**Two hard stops.** (a) If the book's method needs a server, a framework
runtime, or a network call inside the itch iframe, it does not ship — see
§9. (b) If adopting it would delete or rename something a prior zip shipped,
it does not ship — additive only, prior zips and exes are never deleted.

---

## 3. The DPS Phaser style, as observed (what every method must fit)

Read from the folders themselves, not from aspiration. Every recommendation
in §5–§8 is reconciled against this fingerprint.

**The shape of a mature DPS game** (Wyrm Blaster, Cat Blaster II, Spiracle,
Rider of the Nine Planes, Damnatio Memoriae, Wording Well…):

- `live/` is the game: `index.html` + `live/src/*.js` (plain script modules,
  no bundler), `live/version.js` the one version, `live/MusicManager.js`
  (DPS Music System; DB block written by `tools/pick_music.py` from
  `DPS_MUSIC_MASTER.txt` — never hand-type a link).
- `tools/` is the factory: Python generators (`gen_*.py`), Node parity and
  smoke (`parity.mjs`, `smoke.mjs`, `probe_shots.mjs`), PowerShell belt
  steps. Every heavy step runs **alone** through `gentle.py` (32 GB box).
- Kernels beside the game: `c/`, `zig/`, `kernels/` (+ in older Rider-line
  games `go/ rust/ cpp/ csharp/ odin/ d/ grain/ assembly/ wat/ malbolge/`),
  compiled to `live/polyitch/` by polyitch; every kernel function has a JS
  twin and boot adoption probes. Delete `live/polyitch/` and the page plays
  identically. That fail-soft rule is non-negotiable.
- `ue5/` dual path: the same `c/*.c` kernel compiled natively via UBT (L3
  receipt in `ue5/` and `docs/`). FULL zip always carries it.
- `desktop/` + electron-builder wrap (`--dm-smoke`), Steam depot zip.
  Four zips + exe every release: `-itch.zip`, `_FULL.zip`,
  `_ARCHIVE_FULL.zip`, `-win-unpacked.zip`, `-win64.exe`.
- `_playbooks/` carried in per game; `ROADMAP.md` the living log;
  `BATCH_NOTE_v*.md` per belt pass; the seed/premise file and Rosebud
  prototype are canon, never edited.

**The code style** (Damnatio as the current exemplar):

- **Ask for a role, never name a thing.** `catalog.js fits()` + `solver.js`
  prove a template works for *any* permutation; `{DOES}` (`gen.js
  whatItDoes`) reads what a thing is doing off the physics — never write a
  physical claim by hand. Villager lines must hold for ANY plural noun as
  `{I}`. Voice: dry, plain, warm.
- **One fact, one home.** A person's portrait and voice follow the one fact
  in `themes.js` (sex); check art by looking (`docs/contact/`), never by
  filename. `ADDITIVE_IDENTITY_PLAYBOOK`: never let a naming distinction
  become a code path.
- **Prove, then play.** `proveKit`, `proveSnare`, walk proofs (smoke §9),
  quest playthroughs through `game.js` (§10–§17). A new kind of room goes
  through a smoke section alone first. Smokes and probes are always muted.
- **Seed and expand.** Reach outside once for primitives, then generate
  locally, deterministically, offline (`SEED_AND_EXPAND_DOCTRINE`). The
  shipped artefact carries no external footprint: no key, no call, no
  licence question.
- **The 1,000-file cap is structural.** Strips for anything that tiles,
  atlases for anything that doesn't, pair files merged, `find dist -type f
  | wc -l` in the verify chain (`POLYGLOT_ITCH_PLAYBOOK`). Anjin Bay hit
  1,566 files at packaging time; never again.

**The recurring struggles** (from `BATCH_NOTE`s and the `*.txt` breadcrumbs
in the game folders — §6 gives the per-game ledger):

1. **Monolith outgrowth.** Rosebud exports arrive as one huge `main.js`;
   Cat Blaster II's notes say it plainly ("if 2.07 wont refactor youre
   GONNA have to bite the bullet and ROLLBACK", "IMMEDIATELY on import,
   split it to scenes"). Damnatio's `game.js` is 103 KB, `deck.js` 78 KB,
   `country.js` 64 KB. Splitting late is the single most expensive habit.
2. **Music arriving late and breaking things.** Cask's `3.10 now has
   music` → `3.11 music fix 1` → `3.13 music fix 2`; CONNECTIONS: "the
   shell of the music system is here there just wasnt time"; Penguin:
   "fotf-v22_10 is the prior-to-music-system one". Music is a system, not
   a garnish — wire `MusicManager` on day one.
3. **Deferred features rotting in logs** until a belt pass lands "one full
   interaction" (Cask's Recall Generals **R**, Demons II mastery stars,
   Pac Wyrm II fruit frenzy). The kernel + twin pattern is what made them
   landable years later.
4. **Version confusion across itch / disk / zips** ("3.80 is the one on
   itch but 3.83 exists", "2.32 is last stable give the fails to Claude
   later"). Cured by one `live/version.js` + `0.01 × magnitude` arithmetic
   in the ROADMAP log — keep curing it.
5. **Agent-session hazards:** compaction mid-game ("Claude hit compaction
   so do a new convo"), host freezes on the 32 GB box, unguarded tool runs
   (the 2026-10-27 `polyasset musicdb --apply` corruption of the shared
   master). Hence `gentle.py`, `await_marker.py`, `stall_check.ps1`,
   heartbeats, and read-only-until-proved tool discipline.
6. **Legibility of loss.** "2.70 is beautiful BUT need clearer reasons why
   you lose", "worker rescue still doesnt happen", "halving cost didnt
   work and finished zones werent credited". Feedback and crediting bugs
   outnumber physics bugs. Tutorial/feedback design is a first-class book
   row (§4), not polish.

---

## 4. The router — task → book (exact path) → DPS landing

One canonical path per title (duplicates exist elsewhere on D:; use these).
*Jog terms* are PDF full-text searches to run on opening. *Lands as* names
the DPS file/gate the method must become. Read §2 before using any row.

| # | When you are… | Open this (exact path) | Jog terms | Lands as (DPS) |
|---|---|---|---|---|
| R1 | Splitting a Rosebud monolith; module boundaries | `D:\Coding by Subject A-L\Javascript\masteringmodularjavascript.pdf` + `D:\Coding by Subject A-L\Javascript\secretsofthejavascriptninjasecondedition.pdf` | `module`, `closure`, `generator`, `proxy` | `live/src/*.js` split on import (Frozen Tetris `*Manager.js` shape); `node --check` clean |
| R2 | Touching a 60 KB+ file without breaking it | `D:\Coding by Subject A-L\Advanced Coding Insights NOS\refactoringatscale_V2.pdf` + `…\Advanced Coding Insights NOS\artofreadablecode.pdf` | `strangler`, `seam`, `characterization` | Extract-leaf-first; `selfCheck()` before/after identical; smoke green both sides |
| R3 | Adding types without a bundler | `D:\Coding by Subject M-Z\TypeScript\effectivetypescript.pdf` (+ `programmingtypescript.pdf` same folder) | `inference`, `narrowing`, `discriminated union` | JSDoc typedefs + `// @ts-check` in `tools/` first; shipped `live/` stays vanilla JS (§10) |
| R4 | Solver / search / generation correctness | `D:\2023 Coding Humble Bundle Books\Databases and Data Management Pragmatic Programmers 02-2023\acommon-senseguidetodatastructuresandalgorithmssecondedition.pdf` + `D:\Coding by Subject A-L\Algorithms\algorithmsinanutshell.pdf` | `binary search`, `graph`, `recursion`, `dynamic programming` | `solver.js`, `architect.js`, `gen.js`; 150-mission sweep + `audit_spread.mjs` |
| R5 | Pathfinding, steering, formations, horde AI | `D:\2023 Coding Humble Bundle Books\Game Design and AI Taylor & Francis 03-2023\gameaipro360_guidetomovementandpathfinding.pdf` (siblings: `gameaipro.pdf`, `gameaipro2.pdf`, `gameaipro3.pdf`, `…guidetocharacterbehavior.pdf`, `…guidetotacticsandstrategy.pdf`, `…guidetoarchitecture.pdf` — same folder) | `A*`, `steering`, `utility`, `behavior tree`, `influence map` | `mobs.js` (utility-lite, no framework), Demons horde/formation kernels; smoke playthrough, not just existence |
| R6 | Enemy/boss behaviour that must stay legible | `D:\Coding by Subject A-L\Game Design\bettergamecharactersbydesign_apsychologicalapproach.pdf` + Game AI Pro 360 *Character Behavior* (R5 folder) | `telegraph`, `archetype`, `personality` | Boss tells + named patterns (Cat Blaster II bosses); probe shots looked at |
| R7 | Designing the core loop / mission grammar | `D:\Coding by Subject A-L\Game Design\basicsofgamedesign.pdf` + `…\Game Design\craftandscienceofgamedesign_avideogamedesignersmanual.pdf` + `…\Game Design\gamedesigntheory.pdf` | `core loop`, `MDA`, `progression`, `economy` | `templates.js` machines + `themes.js` issue bank; premise line must force the loop |
| R8 | Studying a classic before cloning its feel | `D:\Coding by Subject A-L\Game Design\20essentialgamestostudy.pdf` + `…\Game Design\reversedesign_supermarioworld.pdf` (+ `reversedesign_*.pdf` siblings) | `reverse design`, `skill atom`, `cadence` | Reverse-design note in `ROADMAP.md` before code (Pac-Wyrm, Starshake lineage) |
| R9 | Platformer / jump feel / room cadence | `D:\Coding by Subject A-L\Game Design\gamedesigndeepdive_platformers.pdf` | `coyote`, `jump buffering`, `camera` | Input constants in one place; feel proved by autoplay + human probe |
| R10 | Camera (scroll rooms, screen-flip country) | `D:\2024 Coding Humble Bundle Books\2024-07 Game Programming Taylor & Francis\realtimecameras_aguideforgamedesignersanddevelopers.pdf` | `lookahead`, `dead zone`, `smoothing` | `render.js` (the glass); Mansion scroll vs country flip chosen per region, logged |
| R11 | Roguelike / procedural country generation | `D:\2024 Coding Humble Bundle Books\2024-07 Game Programming Taylor & Francis\exploringroguelikegames.pdf` | `procedural`, `BSP`, `cellular automata`, `permadeath` | `country.js` seed discipline; every region one walk (smoke §9) or it does not ship |
| R12 | Narrative that must stay true under permutation | `D:\Coding by Subject A-L\Game Design\narrativedesign_thecraftofwritingforgames.pdf` + `D:\2024 Coding Humble Bundle Books\2024-07 Game Programming Taylor & Francis\onceuponapixel_storytellingandworldbuildinginvideogames.pdf` (+ `dramaticstorytelling…pdf` same folder) | `branching`, `emergent narrative`, `worldbuilding bible` | `text.js` chisel + `{DOES}` off the physics; lines hold for ANY `{I}` |
| R13 | Magic / verb systems (forgetting, edicts, powers) | `D:\Coding by Subject A-L\Game Design\gamemagic_adesignersguidetomagicsystemsintheoryandpractice.pdf` | `cost`, `limitation`, `hard magic`, `soft magic` | One verb, priced everywhere (torch/Lethe); `blocks.js` edicts as law-until-pushed |
| R14 | Fun / loss legibility / pacing | `D:\Coding by Subject A-L\Game Design\onthewaytofun_anemotion-basedapproachtosuccessfulgamedesign.pdf` | `emotion`, `feedback`, `failure` | Loss must name its reason on screen (Secret Garden lesson); crediting smoke checks |
| R15 | Tutorials / title deck | `D:\Coding by Subject A-L\Game Design\learntoplaydesigningtutorialsforvideogames.pdf` | `scaffolding`, `safe practice`, `signposting` | `deck.js`: every page plays its verb; line-count page last, always |
| R16 | Rendering from scratch / palettes / pixart | `D:\Coding by Subject A-L\Graphics\computergraphicsfromscratch.pdf` + `…\Graphics\gettingstartedwithp5js.pdf` | `rasterization`, `shading`, `color` | `pixart.js`, `paint.js`, `render.js`; contact sheets looked at (`docs/contact/`) |
| R17 | Wasm kernel design (any language) | `D:\2024 Coding Humble Bundle Books\04-2024 Rust by Packt\hands-ongamedevelopmentwithwebassembly.pdf` + `…\04-2024 Rust by Packt\learnwebassembly.pdf` + `D:\2023 Coding Humble Bundle Books\Web Development Pragmatic 04-2023\programmingwebassemblywithrust.pdf` | `linear memory`, `imports/exports`, `wasm-bindgen` | Leaf integer kernels + JS twins; `build_wasm.ps1` → `parity.mjs` at scale (§7) |
| R18 | Proving code (unit / property / parity) | `D:\Coding by Subject A-L\Advanced Coding Insights NOS\artofunittestingsecondedition.pdf` + `D:\2024 Coding Humble Bundle Books\2024-06 Elixir and Phoenix by Pragmatic\propertybasedtestingwithpropererlangandelixir.pdf` | `arrange act assert`, `property`, `generator`, `shrinking` | `selfCheck()` + seeded property sweeps in `smoke.mjs`; red-first for bugfixes |
| R19 | Performance (frame budget, GC, pools) | `D:\Coding by Subject M-Z\Unity\unitygameoptimizationthirdedition.pdf` (read for method, land in Phaser) + `D:\Coding by Subject A-L\Javascript\multithreadedjavascript.pdf` | `object pool`, `batching`, `worker`, `sharedarraybuffer` | Pools/typed arrays in hot loops; workers **only** behind feature-detect (itch iframe) — §10 |
| R20 | Game audio architecture / adaptive music | `D:\Coding by Subject A-L\Game Design\gameaudioprogramming3_principlesandpractices.pdf` + `D:\2024 Coding Humble Bundle Books\2024-07 Game Programming Taylor & Francis\composingmusicforgames_thearttechnologyandbusinessofvideogamescori.pdf` | `adaptive`, `stem`, `mixer`, `ducking` | `MusicManager.js`, `audio.js`, `recast.js`; muted smoke, offline render probe (§8) |
| R21 | Design patterns without framework lock-in | `D:\Coding by Subject M-Z\Unity\gamedevelopmentpatternswithunity2021secondedition.pdf` (translate patterns, ignore engine API) | `object pool`, `observer`, `state`, `command` | Hand-rolled in vanilla JS; pattern named in ROADMAP log only |
| R22 | Async loading / asset pipeline | `D:\2023 Coding Humble Bundle Books\Web Development Pragmatic 04-2023\modernasynchronousjavascript.pdf` + `D:\Coding by Subject A-L\Javascript\javascriptcookbook3e.pdf` | `promise`, `async iteration`, `fetch` | Phaser loader + local files only; never a runtime CDN (Wyrm "local Phaser (offline)") |
| R23 | Tuning by search (difficulty, spread, balance) | `D:\2023 Coding Humble Bundle Books\Databases and Data Management Pragmatic Programmers 02-2023\geneticalgorithmsandmachinelearningforprogrammers.pdf` | `fitness`, `crossover`, `mutation` | Offline `tools/audit_spread.mjs` tuning; never a live net in the zip (§9) |
| R24 | Building/using belt tools humans must trust | `D:\Coding by Subject A-L\Game Design\designingtheuserexperienceofgamedevelopmenttools.pdf` | `feedback`, `undo`, `preview` | `tools/*`: dry-run first, heartbeat files, bounded waits (`await_marker.py`) |
| R25 | Engine-gem tricks (particles, culling, RNG) | `D:\2023 Coding Humble Bundle Books\Game Design and AI Taylor & Francis 03-2023\gameenginegems2.pdf` + `gameenginegems3.pdf` (same folder) | `spatial hash`, `particle`, `random` | `rng.js`, `world.js`; C twin parity (`c/dm_kernel.c`) |
| R26 | Safe JS under deadline (jam code that lasts) | `D:\Coding by Subject A-L\Javascript\reliablejavascript_howtocodesafelyintheworldsmostdangerouslanguage.pdf` + `…\Advanced Coding Insights NOS\97thingseveryprogrammershouldknow.pdf` | `defensive`, `contract`, `simplicity` | Fail-soft glue everywhere (`polyglot.js`); missing compiler = twin only |

**How to add a row.** Task first, book second, landing third. If you cannot
name the DPS file and gate, the row is not ready — the book stays a
suggestion in the game's ROADMAP until it can.

---

## 5. DPS innovations (keep doing these — and the book that deepens each)

These already exist in DPS games and playbooks. They are written here so a
future agent does not "improve" them away with a textbook default. Each
pairs the DPS original with the shelf book that takes it further.

1. **Role-solving generation** — `fits()` + solver-proved templates; every
   permutation must make sense (Damnatio `catalog.js`/`templates.js`/
   `architect.js`/`gen.js`). *Deepen with* R4 (search/graphs) + R7 (mission
   grammar). *Never replace with* hand-placed levels or name-matching.
2. **Physics-read text** — `{DOES}` derives claims from `world.js`; past
   tense once forgotten. *Deepen with* R12. *Never* hand-write a physical
   claim a template might falsify.
3. **Combinational proofs as smoke sections** — `proveKit` (every
   seated/moved stone combo keeps the country one walk), `proveSnare`
   (one answer, nothing structural), walk/quest playthroughs through
   `game.js`. *Deepen with* R18 property-based thinking: generators over
   seeds, shrinking to the smallest failing world. This is DPS's strongest
   testing idea; extend it, don't downgrade it to example tests.
4. **Kernel + twin + arbitration** — C/Zig/WAT/Rust/Go leaf functions,
   JS twins, three-way boot probes (Cat Blaster II v4.32: WAT spiral +
   C `well_pull_x100` + JS `wellTwin`; graft audit 107,501 WAT probes
   agreeing). *Deepen with* R17. Twin-only fallback is the feature.
5. **Polyasset seed-expansion** — tiny seed (speech timbre = pipeline, not
   files) crossed locally into thousands of variants; strips/atlases beat
   the 1,000-file cap. *Deepen with* R16/R20 + §8.
6. **Music as data discipline** — `DPS_MUSIC_MASTER.txt` → `pick_music.py`
   → DB block; recast plays Rosebud pieces live in harvested kits, new
   key/arrangement each play, `cue()` riffs on the beat. *Deepen with*
   R20. *Never* hand-type a link; never run unguarded `musicdb --apply`.
7. **Deck-as-tutorial** — title pages draw with the game's own sprites and
   pick things by role; each page plays its verb. *Deepen with* R15.
8. **The belt itself** — `gentle.py` one-heavy-job rule, bounded waits,
   heartbeats, `drift_guard.py` heading/size tripwires, version arithmetic
   in the ROADMAP. *Deepen with* R24. Process books (Agile/Kanban shelf:
   `D:\Coding by Subject A-L\Agile\`, `…\Kanban\`) may inform *how a sitting
   is run* — one full interaction per pass — but never rename belt steps.
9. **Mastery-star deferred landings** — kernel-sourced scoring
   (`dm_mastery_stars`, `wp2_mastery_stars`, `wp2_fruit_bonus`, Cask wine
   cost) so a feature deferred in the jam lands years later on both paths
   at once. *Deepen with* R21 (command/state) kept hand-rolled.
10. **Ghost/hush country systems** — `GHOST` walkable memories,
    listening stones (`hush` opens a stair on another screen), edict
    hollows (`blocks.js` one `step()` for game and solver). *Deepen with*
    R11/R13. These are the template for "new room kind = new smoke section
    alone first."

---

## 6. Per-game ledger — struggle → innovation → pertinent book

Every folder in `D:\DPS Phaser Projects`, grouped by era. *Struggle* is
taken from that folder's `BATCH_NOTE`s / `*.txt` breadcrumbs / ROADMAP
where they exist; where a folder left no note, the entry says so and the
book pointer is by genre — an agent picking that game up again should
replace the genre guess with evidence in its ROADMAP first. *Book* gives
the router row (§4); open the path there.

### 6.1 Rosebud first wave (2025) — learning to ship at all

| Game | Struggle (evidence) | Innovation that stuck | Book |
|---|---|---|---|
| Rosebud Frozen Tetris / Grok Multifile Frozen Tetris | Single-file jam code vs multifile rewrite (`*Manager.js` split) | Manager-shaped modules as the import-split target | R1, R21 |
| Rosebud Star Shooter (+ Starshake Clone / starshake pxai) | Clone fidelity, splash/video pipeline by hand | Versioned `main.js` snapshots, itch splash sizes | R8, R24 |
| Rosebud Cat Blaster (2025-06-27) | "hi level air targets not connecting", "make sure dog ship is actually killable", hard deadline | Killability/connectivity as explicit checks, not vibes | R6, R18 |
| FluxWobble July 2025 | Early physics toy, thin notes (`BATCH_NOTE_v2.50`) | Belt-note habit begins | R4, R25 |
| Rosebud Jazztown Citylifer | "building height progression", "fancy architecture/cars" art-on-geometry asks | Procedural city dressing from data | R11, R16 |
| March of the 72 Demons | Rosebud→itch index plumbing; kernel seed (`demons1-kernel.js`) | First demon kernel + dual zips (v1.10→v1.25) | R5, R17 |
| Wyrm Blaster Nov 2025 | "3.80 is the one on itch but 3.83 exists"; CDN/music URLs | Local Phaser offline, local music, `wyrm://app` wrap (v4.50) | R22, R20 |
| Rosebud Cat Blaster II | Monolith refusal ("ROLLBACK to 1.7", "split it to scenes", "no way…code smaller…self-remix") | Polyglot graft audit; WAT gravity wells + spiral infall, three-way arbitration (v4.32) | R1, R2, R17 |
| Vampire Hunter Reconquest / Galactica II Retribution | Sequel scope without shared systems yet | Series kernel reuse begins (`BATCH_NOTE_v1.50`) | R7, R21 |

### 6.2 The Claude-fork winter (Feb–Mar 2026) — systems get teeth

| Game | Struggle | Innovation | Book |
|---|---|---|---|
| Cask of Amontillado | Compaction mid-build; music fix 1→2; two version lines (1.99K / 4.13) | Kernel-sourced costs + Recall Generals **R**; `displayName` everywhere (v5.00) | R20, R17, R2 |
| Meaty Tesseract Ham Jam | "we never DID claude fork"; music integration last ("just needs music integration now") | Music HUD album title; villain-perspective design notes kept as canon txt | R20, R14 |
| The Montressor Directorate | Cask-universe sequel pressure (v1.80–1.90 notes) | Shared-universe data discipline | R12, R7 |
| Kernogram Smashers | Word/letter mechanics tuning (v1.50–1.60) | Letterplay as system (ancestor of Wording Well) | R13, R4 |
| The Vibe Shift — Latent Space | "Arkanoid and Klax at the same time with Poker and a Planet" genre collision | Yuga-as-planet progression framing | R7, R8 |
| PuddleFish Saga | Due-day failure ("2.85 it failed on due day"), visual regressions vs 2.50 | 16 batch notes; post-jam systems/assets split made explicit | R2, R18, R24 |
| Pac-Wyrm → Pac Wyrm II Claude Fork | No `live/` in I (prior-versions only); ghost/fruit rules by feel | Kernel score tables + mastery stars + fruit frenzy (v1.90) | R5, R8, R17 |
| Marginalia Chronicles Of The Weird | Weird-fiction scope control (v1.55) | Marginalia as data, not hardcode | R12 |
| Spiracle — The Tracheal Exodus | "i just rawdogged it"; speech/identity problem | Seed-and-expand speech (pipeline = voice, v5.70); `spi://app`, 24 honours (v6.30) | R20, R26 |
| Clover Delve (WyrmBlaster II) | Distinguishing fork from original ("Not Clover Delve" warnings) | Fork identity discipline (name/version/zip hygiene) | R2 |
| March of the 72 Demons II | Boss-intro race (v3.41 fix); formation asks in txt | Kernel owns formations/horde AI; mastery stars (v3.50) | R5, R17 |

### 6.3 Spring jams (Apr–May 2026) — many small games, same belt

| Game | Struggle | Innovation | Book |
|---|---|---|---|
| Penguin Game (Flight of the Flightless) | Version sprawl to v27; "2.32 is last stable"; music-system before/after split | Batch-note-per-step ledger at extreme scale | R24, R20, R2 |
| Return To Castle Hu-Nam | "worker rescue still doesnt happen" (crediting bug) | Rescue/credit as smoke-checked outcome | R14, R18 |
| DPS Conquer Seele | Console-dump debugging (`seele_console_dump`) | Dump-first fault isolation habit | R26, R24 |
| Chiral Mirror (Noether's Logic) | Symmetry/logic premise in micro-jam time; `Rosebud 1.00 then go 0.05's` | Small-increment versioning discipline | R4, R13 |
| Machinist's Boots | GameDev.js scope (ROADMAP kept) | Roadmap-first micro-jam | R7, R15 |
| Find Cosmo | "music system but console errors"; "halving cost didnt work…zones werent credited" | Zone-unlock crediting checks | R14, R18, R20 |
| Tidal Genesis | Micro-jam water/genesis sim in days | Sim constants in kernel/twin shape | R25, R4 |
| CONNECTIONS (Library of Babel) | "shell of the music system…just wasnt time"; asset re-use ("will need A's again") | Asset-shell honesty in notes; manifold-as-data | R20, R11 |
| Life Of Rixlor | Many managers at once (`ShipFactory`, `TacticSystem`, `ReliefWasm`…) | Wasm relief + entity/roster split done early | R1, R17, R5 |
| Necromancy Milk | "grok can prototype but drifts"; anti-intimidation design goal | Minimal-game clarity as a design target | R15, R14 |
| Token Jam | "post-jam force it to be logical with Opus" | Logic pass as named deferred interaction | R4, R18 |

### 6.4 Summer belt games (Jun–Sep 2026) — polyglot/polyasset maturity

| Game | Struggle | Innovation | Book |
|---|---|---|---|
| Pac Wyrm III (Opus big guns) | Third-generation scope (v7.91) | Series kernel lineage I→II→III | R5, R8 |
| Faithful Or Fickle | Long version climb (v11–v12), splash/currency hardening | Currency + roadmap hardening as one pass | R7, R14 |
| Cola-Coffee AI Jam #1 | AI-jam novelty vs shippability | Belt applied unmodified to AI jam | R24 |
| DPS Cortex | Tool-vs-game boundary (`requirements.txt`) | Cortex kept as tooling, not shipped runtime | R24, §9 |
| Mini Jam 214 Machines | Machine-theme systems in mini time (ROADMAP kept) | Template-machine thinking generalises | R7, R13 |
| Archipelago Zero | Belt pass ordering (after Pac Wyrm III, before Cask) | Directory-order belt discipline | R24 |
| Horror Jam 24 Occult Penthouse | "LATER goes unreal 5" dual-path intent from day one | UE-intent noted at birth, web ships first | R17 |
| Days Of Horror 4 Secret Garden | "need clearer reasons why you lose" | Loss-reason UI requirement (now R14 rule) | R14, R15 |
| Mini Jam 216 Psionic Xybots | 23 batch notes in a mini jam; twin-stick + psionics scope | Fine-grained (0.04-ish) version steps | R5, R9 |
| SPEED Micro Jam 62 | Pathing audit (`audit_pathing.txt`), Glacier Aid calls | Pathing as audited artefact | R5, R18 |
| Echoes of the Grind | AI-critic concept, design-doc-first | Critic loop outside the shipped zip | §9, R12 |
| Rider Of The Nine Planes | 200+ `live/src` modules; 13 kernel language dirs; recovered folders | The polyglot showcase: per-language leaf grafts, `polyglot.js` gates (§7) | R17, R1, R2 |
| DPS Roids | "2.20 is so well balanced just add asset PNGs" | Freeze-balance-then-dress discipline | R23, R16 |
| Anjin Bay | **1,566 files** at packaging (980 rasters, 220 heightfields) | Strips-not-atlases cap doctrine (§8) | R16, R19 |
| Mountains Micro Jam 064 | Diagrams/schematics/orrery as game systems | `diagrams.js`/`schematics.js` drawn-by-code UI | R16, R15 |
| Repurpose Nine Planes To Warmth | Re-theming Rider systems without forking chaos | `sfxrom.js`, transport/ledger reuse by copy-with-identity | R2, R21 |
| Write This Down | Belt linchpin game (drift-guard prior) | Kept as regression reference | R24 |
| Castle of Fortune SlapJam AI | Jam-guidelines compliance under AI rules | Guidelines txt kept beside ROADMAP | R24 |

### 6.5 Autumn 2026 — word games and the forgetting engine

| Game | Struggle | Innovation | Book |
|---|---|---|---|
| Wording Well AI Jam | Submitted with "no screenshots yet"; topic-art + polyitch passes in parallel | Art-pass/polyitch-pass lanes kept separate | R13, R16, R17 |
| AI Browser Jam 5 — Damnatio Memoriae | Premise demands every permutation make sense; country must stay one walk under every stone move; music master nearly corrupted by unguarded tool | `fits()` role-solving, `{DOES}`, `proveKit`/`proveSnare`, ghost/hush systems, recast kits, deck-by-role (§5) | R4, R11–R15, R18, R20 |

**Standing instruction.** When you pick up any game above, read its row,
then its `ROADMAP.md`/`BATCH_NOTE`s, then open its router books. In that
order. The row tells you what already hurt there once.

---

## 7. Polyitch × language — what each language is *for* in a DPS zip

Tool: `D:\DPS Polyglot UE5 Tool\polyitch` (see `POLYGLOT_ITCH_PLAYBOOK`).
Config per game: `polyitch.toml` (`graft = true`, e.g. Damnatio:
`[clang] c/*.c`, `[wat] kernels/chisel.wat`, `[zig] zig/roll.zig`).
Resident toolchains: `TOOLCHAIN_REGISTRY.md` (probe before install; C:
stays above 150 GB free; new SDKs go on D:).

**The contract every language signs.** Extra-language code is *leaf*
computation only: pure integer/float functions over plain values
(costs, stars, well pulls, RNG rolls, chisel steps). No language owns
the loop, the DOM, storage, or loading — `live/` JS does, so the JS twin
can replace any kernel whole. Every export gets: (1) a JS twin,
(2) boot adoption probes in `polyglot.js`, (3) scale parity in
`tools/parity.mjs`, (4) a HOW THIS WAS MADE row naming its language.
Missing compiler = twin only. `wasm_opt` stays off unless a probe proves
optimised output identical (Cat Blaster II's WAT ships unoptimised).

| Language (dir) | DPS use today | Library backing (open this) | Rule |
|---|---|---|---|
| **C** (`c/`) | The dual-path kernel: same `.c` → Wasm (clang) **and** UE native (UBT L3). `dm_kernel.c`, `cask_kernel.c`, `wyrmpacii_kernel`, Demons kernels | `D:\Coding by Subject A-L\C C++\` (39 PDFs; incl. modern/effective C in `Advanced Coding Insights NOS`) + R17 | Freestanding, no libm assumptions; `w×h` always passed, never assumed (world/kernel both take the room's size) |
| **C++** (`cpp/`) | Rider-line grafts; heavier leaf math | `D:\2025 Coding Humble Bundle Books\08-2025 C++ MasterClass Packt\` + `C C++` shelf | Same leaf contract; no exceptions/RTTI across the boundary |
| **WAT** (`wat/`, `kernels/*.wat`) | Hand-written modules where the *point* is auditability (singularity spiral, chisel) | R17 (`learnwebassembly.pdf` — text format chapters) | Tiny on purpose (656 B class); never optimised; twin in JS beside it |
| **Zig** (`zig/`) | `wasm32-freestanding` jam modules (`roll.zig`) | **No Zig book in the library (§10 gap).** Jog from R17 Wasm chapters + resident `D:\toolchains\zig` docs | Keep Zig kernels to the leaf contract so the missing book never bites |
| **Rust** (`rust/`) | polyitch itself; `wasm32-unknown-unknown` + wasm-bindgen kernels (2,000-probe grafts) | `D:\2023 Coding Humble Bundle Books\Web Development Pragmatic 04-2023\programmingwebassemblywithrust.pdf`; `D:\2024 Coding Humble Bundle Books\04-2024 Rust by Packt\gamedevelopmentwithrustandwebassembly.pdf`; subject shelf `D:\Coding by Subject M-Z\Rust\` (3 PDFs) | Rustup stays on C: (rejects copies); glue fail-soft; fix tool + playbook in the same sitting |
| **Go / TinyGo** (`go/`) | TinyGo `-target wasm` grafts (8,640-probe class). Stock `go` cannot ship a browser module | `D:\Coding by Subject A-L\Go\` (25 PDFs) — jog *language* there, *Wasm targeting* from R17 | Always TinyGo for browser; stock Go only for offline `tools/` helpers |
| **AssemblyScript** (`assembly/`) | TypeScript-flavoured kernels via `asc` (npm) | R3 TypeScript books for language feel + R17 for the Wasm boundary | Never let AS types leak into shipped JS design; twin stays plain JS |
| **C#** (`csharp/`) | Rider-line grafts; UE-adjacent tooling | `D:\Coding by Subject A-L\C Sharp\` (17 PDFs) + Blazor/Wasm titles in the web bundles | Desktop/UE side only unless a probed Wasm path exists; never `\\?\` paths to `dotnet publish` |
| **Python** (`webpy/`, `tools/*.py`) | **Not a shipped runtime.** The factory: generators, recast, packaging gates | `D:\Coding by Subject A-L\Python\` + `D:\Coding by Subject M-Z\Python\` (80 PDFs in subject library) — §8 | Python output ships; Python itself never ships in the zip |
| **Odin / D / Grain / Malbolge** (`odin/ d/ grain/ malbolge/`) | Rider showcase grafts; bragging-rights leaf functions (`malbolge.js`, `polybrag.js` lineage) | **No books for these languages in the library (§10).** R17 + twin contract only | Showcase = one leaf fn + full parity, or it doesn't graft. Novelty never owns a system |
| **JS twins** (`live/src/`) | The game itself; every kernel's replacement | R1, R22, R26 | The twin is written **first** or **same sitting**. A kernel without a twin is drift |

**Peristaltic reminder** (`POLYGLOT_ITCH_PLAYBOOK`): JS because the frame
is a web game; EXE-only jams are the exception. Steam may carry
extra-language Wasm the itch zip omits — the *job* is still required on
both paths. When in doubt, add a language, never replace one.

---

## 8. Polyasset × language/format — what each stage is *for*

Tool: `D:\DPS Polyasset UE5 Tool\polyasset` (see `POLYASSET_PLAYBOOK`).
Polyasset is polyitch's sibling: polyitch adds *languages* to the zip,
polyasset adds *file formats* — with PNG/WAV fallbacks so the lean itch
build always plays.

| Stage (belt order) | Language(s) | What it does | Library backing / gate |
|---|---|---|---|
| Art seeds → sheets (`pixart_sheet.mjs`, `country_sheet.mjs`, `gen_people.py`, `gen_tiles.py`, `gen_font.py`, `gen_icon.py`) | Node + Python (Pillow-class) | Villagers, tiles, fonts, country dressing from the run seed | R16; **look** at `docs/contact/contact-*.png` — art checked by eye, never by filename |
| Variations (`gen_music.py` — 32 songs per Rosebud piece, FLAC masters) | Python | `polyasset variations --method develop`; key/arrangement material banked offline | R20 (composition system); masters stay, encodes derive |
| Separate (`gen_recast.py separate` — Demucs on GPU under `gentle`) | Python + ML runtime (offline only) | Beds + catalogue tracks | ML shelf (`Machine Learning` 74 PDFs) informs *method choice offline only* — §9. One heavy job machine-wide |
| Transcribe (`gen_recast.py transcribe`) | Python | Scores/plans → `live/assets/recast/score-*.json` | Data, not code: score JSON is the shipped artefact |
| Kits + harvest (`gen_recast.py kits` → `library.json`) | Python → JS (`recast.js`) | Kits lifted from catalogue; live re-arrangement every play | R20 adaptive/stem ideas land as `recast.js` + `cue()`; smoke §17 + offline render probe |
| Consolidate (`polyasset consolidate --pack --atlas`) | Python | Atlases for non-tiling art; strips for tiling art | 1,000-file doctrine (§3); count in verify chain, not at packaging |
| Encode (`polyitch -opus`) | Rust CLI + ffmpeg-class tools (`D:\toolchains`) | Every master → `.ogg` (itch) + `.opus` (exe) | Masters never deleted; both encodes every release |
| House formats (DOI/DOA/TLD/GLD, QOI, retro stills) | Python writers, JS readers | Dense game-native assets with standard-format twins | Reader must fail soft to the PNG/WAV twin, same rule as kernels |
| Speech (Spiracle lineage) | JS (`speechSynthesis` + DSP chain) | Pipeline-is-voice; only *text* is seeded | `SEED_AND_EXPAND_DOCTRINE` Tier 0; R20 for chain design |
| Packaging gates (`package_zips.py`, `package_steam_depot.py`) | Python | Refuses non-itch-clean trees (remote refs, bad paths, wrong storage) | Never `Compress-Archive`; gate refusal = fix the tree, never bypass |

**Rule of thumb.** If it *computes during play*, it belongs to §7
(kernel + twin). If it *manufactures content before play*, it belongs
here (generator + shipped data). A method that wants to do both (e.g.
live ML inference) is split at the belt: train/search offline, ship the
resulting tables/kits, play them back deterministically.

---

## 9. Adopt / defer / reject — the rest of the 2,064

Most of the library is not game code. That is fine. Each family gets one
verdict so no future agent re-litigates it per jam.

**Adopt (method only, via §4 rows).** Algorithms/DS, Game AI Pro,
game-design canon, narrative, tutorials, cameras, roguelike generation,
graphics-from-scratch, Wasm/kernel craft, unit/property testing,
optimisation *methods* (pools, batching), audio programming, readable-code
and refactoring discipline, Python tooling craft (generators/gates),
Blender→sprite/3D stills pipeline where a game already paints that way
(`D:\Coding by Subject A-L\Blender\`, 11 PDFs; stills ship, Blender doesn't).

**Adopt for process, never for runtime.** Agile/Kanban (one full
interaction per belt pass), SRE/DevOps *habits* translated to the belt
(heartbeats, postmortems, bounded waits — already DPS doctrine),
Git craft (`D:\Coding by Subject A-L\GIT\`), docs-for-developers habits
in ROADMAPs. The 2026 *Agentic AI and LLM* EPUBs
(`D:\2026 Coding Humble Bundle Books\Agentic AI and LLM Apress 5-2026\`)
belong here too: they may improve *how agents work a sitting*
(orchestration, retrieval jogs like this file) — they put **no** LLM call
inside a shipped zip.

**Defer (real, but needs a DPS-shaped door first).**
- *TypeScript in `live/`* (R3): JSDoc + `@ts-check` in `tools/` now;
  compiled TS only if the belt gains a no-network build step that still
  ships plain JS files an itch iframe loads directly. No bundler by
  default — the current script-tag module graph is debuggable in view-source.
- *Web Workers / multithreaded JS* (R19): only behind feature-detect with
  a main-thread twin; `SharedArrayBuffer` needs cross-origin isolation
  headers itch does not guarantee. Solver-off-thread is the first
  candidate, never rendering.
- *Godot/Unity ports as primary*: the Felicia sets
  (`D:\2025 Coding AnnaArchive\`, `D:\Coding by Subject A-L\Godot\`,
  Unity 21 PDFs) are remaster references under
  `MULTI_ENGINE_REMASTER_PLAYBOOK` — graft targets, not replacements for
  the Phaser `live/` path. UE5 remains the dual-path native home (L3).
- *Shaders beyond Phaser pipelines*: Unity shader cookbook ideas
  (`unity2021shadersandeffectscookbookfourthedition.pdf`, Unity shelf)
  translate as *effects vocabulary*; land only what Phaser/WebGL in the
  shipped build actually runs, probe-shot proved.
- *Functional-programming purism* (18 PDFs + Haskell/Elixir/Clojure):
  steal immutability-at-boundaries and property testing (R18); don't
  re-platform a jam onto a paradigm its twins can't mirror.

**Reject for the shipped game (keep the books; use them elsewhere).**
Cloud/microservices/Kubernetes/Docker/serverless runtimes, databases
(SQL/MySQL shelves) as game saves — saves are `dm.`-namespaced local
storage / files the game owns; web frameworks (React/Angular/Vue/Next)
inside the playfield; live ML inference, runtime LLM calls, analytics
beacons (no remote fetch, full stop); cybersecurity/pentesting *content*
except save-integrity common sense; certification/interview prep (no
game landing); anything needing an account, key, or heartbeat server.
If a jam brief seems to demand one of these, seed-and-expand it (§5.5):
take the *content/grammar* offline, ship the expansion.

---

## 10. Big things missed — gaps the library does not cover

Named so an agent doesn't hallucinate a shelf that isn't there. "Missed"
means: no (or too thin) book support on D: for something DPS games
already do or plausibly need. The fix column is the standing workaround
until a (legally acquired) book fills the gap.

1. **No Phaser book at all.** Zero Phaser-specific PDFs in 2,064. The
   engine itself is learned from `phaser.js`/docs on disk and prior DPS
   games. *Workaround:* R1/R21/R25 give the architecture; the API jog is
   the resident `D:\DPS Phaser Projects\phaser.js` + a working game's
   `live/`. Flagged: highest-value future acquisition.
2. **No Zig / Odin / D / Grain / AssemblyScript / Malbolge books,** yet
   all six ship Rider-line grafts. *Workaround:* leaf contract (§7) +
   R17 Wasm boundary knowledge. Do not grow these kernels past leaf size
   until backed.
3. **WebAssembly shelf is thin in the subject library (1 PDF)** — the real
   backing lives in bundles (Packt Rust 2024, Pragmatic Web Dev 2023).
   R17 names them; without this playbook they'd be undiscoverable by
   subject. Keep R17 paths exact.
4. **No dedicated procedural-generation / wave-function-collapse /
   grammar-based generation book** beyond the roguelike title (R11) —
   yet generation (`gen.js`, `country.js`, `architect.js`) is the DPS
   core. *Workaround:* R4 search + R11 + DPS proof sections; treat
   `proveKit`-style combinational proofs as the missing chapter, written
   in smoke.
5. **No save-system / versioning / migration book** aimed at local game
   saves. DPS learned `displayName`, version stamps, and FULL-archive
   discipline the hard way. *Workaround:* §3 rules + `store.js` pattern;
   any save-shape change ships a migrator + old-save smoke fixture.
6. **Accessibility is nearly absent** (UX-UI 17 PDFs are generalist).
   DPS games are keyboard-heavy with glass-keeps-keys rules
   (`PLAYBOOK_DRIFT` BROWSER-KEYS). *Gap risk:* colour-only signalling
   (gold ring / red seal), no remap story. *Standing minimum until a book
   lands:* every colour signal pairs with shape/text; deck states the
   keys; loss names its reason (R14).
7. **Localisation/i18n: nothing.** `locales.js` exists in Rider by
   invention. *Workaround:* keep all player text through `text.js`-style
   chisels so a future locale pass has one door; `{I}`-any-noun discipline
   already helps.
8. **No itch.io / GameJolt / Steam-shipping book** (platform rules live
   in DPS playbooks only: 1,000-file cap, splash sizes, AppID honesty).
   Correct by default — vendor docs change faster than books — but an
   agent must not invent platform limits from a generalist title.
9. **Testing shelf skews enterprise** (Selenium, API testing, TDD-in-Java).
   The DPS shape — seeded whole-game playthroughs through `game.js`,
   muted real-Chrome probes, contact-sheet looking — has no book twin.
   R18 is the bridge; the smoke file *is* the text.
10. **Audio shelf is deep on composition, thin on WebAudio implementation.**
    `audio.js`/`recast.js` DSP craft (Tone chains, squelch/bandpass/
    bitcrusher identities) is DPS-original. R20 covers architecture;
    implementation jogs come from prior games' `audio.js`, not a PDF.
11. **No book for the belt's own failure modes** (32 GB freezes, agent
    compaction, drift). `AGENTIC_SESSION_HYGIENE_PLAYBOOK` +
    `LOW_RAM_SHIP_PLAYBOOK` are the literature. A generalist SRE title
    must never override a measured DPS postmortem.

When a gap above bites during a jam, log it in that game's ROADMAP under
the version that felt it. Gaps with dates become the acquisition list;
gaps without dates become folklore.

---

## 11. Reading order & subject map

**First fifteen (in order) for any new DPS Phaser game.** R-numbers are §4.

1. *Basics of Game Design* (R7) — loop before systems.
2. *Game AI Pro 360: Movement and Pathfinding* (R5) — mobs that read well.
3. *Mastering Modular JavaScript* (R1) — split on day one.
4. *Secrets of the JavaScript Ninja* 2e (R1) — the language, properly.
5. *A Common-Sense Guide to Data Structures and Algorithms* 2e (R4).
6. *Hands-On Game Development with WebAssembly* (R17) — kernel craft.
7. *The Art of Unit Testing* 2e (R18) — then property thinking (R18b).
8. *Narrative Design: The Craft of Writing for Games* (R12).
9. *Learn to Play: Designing Tutorials for Video Games* (R15).
10. *On the Way to Fun* (R14) — loss legibility.
11. *Game Audio Programming 3* (R20) — wire music day one.
12. *Exploring Roguelike Games* (R11) — if anything generates.
13. *Real-Time Cameras* (R10) — before the second room size ships.
14. *Refactoring at Scale* (R2) — before touching any inherited monolith.
15. *Reliable JavaScript* (R26) — jam code that survives the belt.

**Subject map (where to browse when §4 has no row).**

| Need | Browse |
|---|---|
| JS language/cookbook | `D:\Coding by Subject A-L\Javascript\` (27) |
| Types | `D:\Coding by Subject M-Z\TypeScript\` (4) |
| Algorithms | `D:\Coding by Subject A-L\Algorithms\` (5) + R4 bundle paths |
| Game design/AI/audio canon | `D:\Coding by Subject A-L\Game Design\` (38); `D:\2023 Coding Humble Bundle Books\Game Design and AI Taylor & Francis 03-2023\`; `D:\2024 Coding Humble Bundle Books\2024-07 Game Programming Taylor & Francis\` |
| Graphics/p5 | `D:\Coding by Subject A-L\Graphics\` (4) |
| Python factory craft | `D:\Coding by Subject A-L\Python\`, `D:\Coding by Subject M-Z\Python\` (80 total) |
| C/C++ kernels, UE native | `D:\Coding by Subject A-L\C C++\` (39); `D:\2025 Coding Humble Bundle Books\08-2025 C++ MasterClass Packt\` |
| Rust/polyitch source work | `D:\Coding by Subject M-Z\Rust\` (3) + R17 paths |
| Go/TinyGo grafts | `D:\Coding by Subject A-L\Go\` (25) |
| C# desktop/UE adjacency | `D:\Coding by Subject A-L\C Sharp\` (17) |
| Remaster targets | `D:\Coding by Subject M-Z\Unity\` (21); `D:\Coding by Subject A-L\Godot\` (6); `D:\2025 Coding AnnaArchive\` |
| 3D stills/sprites | `D:\Coding by Subject A-L\Blender\` (11) |
| Craft/process | `D:\Coding by Subject A-L\Advanced Coding Insights NOS\` (31); `…\Software Engineering\` (12) |

---

## 12. Maintenance

- On every ship: if a book method landed, the ROADMAP log line (§2.5)
  exists. If a router path moved (library re-sorted), fix §4 in the same
  sitting — a stale exact path is worse than no path.
- On every playbook harvest/snapshot (`drift_guard.py --snapshot`), this
  file snapshots with the belt. Heading cuts need a `PLAYBOOK_DRIFT.md`
  row, same as every other playbook. Do not add a row to hide a cut.
- New acquisitions: file the PDF under its subject (or bundle folder),
  add/adjust one §4 row with its exact path, and note it in the acquiring
  game's ROADMAP. One row per *task*, not per book — books without a DPS
  landing stay browsable, not routed.
- Census date above is 2026-10-29 (2,064 PDFs). Re-count with §1's
  one-liners when a new `*coding*` root appears on C: or D:.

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

- **2026-08-13 — polyasset (extra file formats, still a browser zip).**
  Sibling of polyitch. Niche / retro / house formats (DOI, DOA, TLD, GLD)
  ride inside the Kind=HTML zip with a PNG/WAV twin. Tool:
  `D:\DPS Polyasset UE5 Tool` (`tools\polyasset.ps1`). Doctrine:
  `POLYASSET_PLAYBOOK.md`. Agents: run `suggest` and *ask* before a
  convert. Do not replace the Music System. Installs on D:\toolchains.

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

