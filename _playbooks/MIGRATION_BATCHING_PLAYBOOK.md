# Migration Batching Playbook — Marching a Directory of Jams into UE5

## Mandatory directory naming: plain English ASCII only

<!-- DIRECTORY_NAMES_ASCII_REQUIRED_20261020 -->
Douglas has repeated this instruction (2026-10-20): **Do not create directories
with partially kanji names. Every directory an agent creates or causes a tool
to create in a DPS game workspace must have a descriptive plain-English ASCII
name. This is a requirement, not a preference.**

- No kanji, kana, hanzi, mixed Latin/non-Latin names, emoji, invisible Unicode,
  encoding garbage, or opaque generated names. English words with ASCII digits,
  spaces, hyphens, underscores and periods are allowed; meaningful version,
  timestamp, seed or process-ID suffixes are allowed.
- This includes scratch, cache, profile, probe, asset-output and build-staging
  directories. An external tool creating the folder does not excuse it.
- Set explicit output/profile paths before launching a tool. Electron/Chromium
  probes must set both `userData` and `appData` to descriptive ASCII paths under
  the temporary directory, creating them before `app.setPath`. Check the project
  root for unexpected new directories after each probe; investigate the actual
  creating process and correct its paths instead of accepting the byproduct.
- When an existing mixed-script directory needs correction, first establish its
  ownership, contents, references and whether a process is using it. Preserve
  all contents, use a descriptive ASCII destination, and update affected
  references. Never delete its contents or overwrite a destination or build.
  Preserve fixed approved paths such as `_out/wonder`.


**Sneaky legacy for future you, volume four.**
Volumes one–three teach how to modernize ONE web jam (dual path, kernel,
exporter, the Phaser bounce, the many-engine grafts). This volume is the
**conveyor belt**: how to walk an entire folder of old DPS games and take each
one from "primitive itch build" to "modernized, dual-pathed, UE5-migrated,
versioned, shipped" — then hand the baton to Grok Build and keep going.

© 2026 Douglas P. Stoothoff · **Philosophy: additive by default; every game
leaves the belt strictly better and still playable; nothing is left half-migrated.**

Runs on top of, and never replaces:
- `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` — the dual path.
- `REMASTERING_PLAYBOOK` — kernel, exporter, the reality ladder (L0–L4).
- `MULTI_ENGINE_REMASTER_PLAYBOOK` — grafts to other engines.
- Tools: `env_probe.ps1`, `verify_migration.ps1`, `uht_lint.py`,
  `new_ue_project.py`, `glsl_lint.py`, `tools/wasm/*` (kernel + parity).

---

Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

Related extra: · `POLYGLOT_ITCH_PLAYBOOK` (polyitch — extra languages in the itch HTML zip)

## The one sentence

> **For each game in the directory, in order: carry the playbooks and tools in,
> probe the machine, recover or write its roadmap, modernize it into 2026 if it
> was primitive, robustly land one full interaction of its deferred features,
> perform the real UE5 migration to at least L2 (kernel wired + parity) and
> agentic L3 (UBT really ran), bump the version by 0.01 × the magnitude of
> change and show it on the title screen even if that mechanism never existed,
> ship BOTH the lean itch zip AND the FULL zip (with UE5 sources — never
> itch-only), ledger it — then the next game; when the directory runs out,
> write the Grok Build handoff and pass the belt.**

---

## Non-negotiable: itch + FULL every release (never drop FULL)

**User standing order (2026-07-29).** Agents — **Claude Code especially** —
have shipped high version numbers as **itch-only** and omitted the companion
**FULL** archive. That **disturbs the user** and breaks dual-path bookkeeping.

### What “ship both” means

| Zip | Contents | Audience |
|-----|----------|----------|
| **Itch / HTML** | Lean web root (`index.html` at zip root), under itch file limits | Players on itch/GameJolt |
| **FULL** | `live/` (or web root) + `tools/` + **`ue5/` C++/C# sources** + Build.cs / `.uproject` + L3 dll + `BUILD_RECEIPT_L3.txt` when present | Dual-path archive, UE work, next agent |

**Never** treat itch alone as ship-of-record for a new high version.

### Hard rule — restore FULL when missing

If **any** game under `D:\DPS Phaser Projects` (or Unreal remaster root when
that is ship-of-record) has:

1. A **highest** version number among its zips, and  
2. At that version an `*itch*` / `*itch_html*` zip exists, and  
3. **No** matching `*FULL*` / `*_FULL*` sibling at the **same** version  

→ **You must restore FULL before moving on** (repackage from the game tree;
prefer `tools/ship_*.ps1` so UBT actually runs). Do not “note for later.”

### What FULL must include (minimum)

- Web/`live/` playable tree  
- `tools/` (ubt_build, package scripts, wasm kernels)  
- `ue5/Source/**` and project files (not Intermediate/Saved noise)  
- L3: `Binaries/Win64/UnrealEditor-<Module>.dll` + `BUILD_RECEIPT_L3.txt` when L3 was claimed  

### How to ship (pattern)

1. **UBT for real** — `tools\ubt_build.ps1` or game `ship_*.ps1` (authord C++ ≠ L3).  
2. Package **both** zips in one ship step.  
3. FOTF reference (copy this pattern):  
   `powershell -ExecutionPolicy Bypass -File tools\ship_fotf.ps1`  
   which (a) compiles L3, (b) refuses package if L3 dll is missing/stale,  
   (c) emits itch + FULL.

### Do not rationalize

| Bad excuse | Answer |
|------------|--------|
| “Itch only needs HTML” | FULL is for dual-path / UE / tooling. Ship both. |
| “FULL is too big” | Still ship FULL; itch stays lean. |
| “UE didn’t compile” | Run UBT. Authored C++ is not L3. |
| “Previous agent only did itch” | Restore FULL for highest versions. End the regression. |

### Belt hygiene

- Ledger rows that claim dual-path / L3 must have **both** zips on disk at that version.  
- Session start (or any ship): scan game folders for high itch without FULL; queue restores.  
- Pointer file (same rule, dashboard): `FULL_BUILD_RESTORATION_BREADCRUMB.md` at Phaser Projects root — **this section in this playbook is authoritative**; the breadcrumb is a loud signpost to here.

---

## The per-game loop (do these rungs in order; each leaves the game shippable)

### Rung 0 — Adopt (carry the kit in)
The first thing every directory that lacks it receives:
- Copy the four playbooks (the three volumes + this one) into the game's folder
  (or a shared `_playbooks/` at the directory root, referenced by each game).
- Copy the `tools/` kit (`env_probe.ps1`, `verify_migration.ps1`, `uht_lint.py`,
  `new_ue_project.py`, `glsl_lint.py`, `tools/wasm/` kernel+parity scaffold).
- Requirement (a): **the playbooks travel WITH the belt** — a directory that
  didn't have them gets them before any work starts, so the next runner (you in
  autumn, or Grok) opens the folder already equipped.

### Rung 1 — Probe (never balk)
Run `env_probe.ps1`. Know what compiles on THIS machine (VS/MSVC, GCC, .NET,
node, python) before ever saying "can't." A Windows box with Visual Studio can
run UnrealBuildTool — that is a local build, not a blocker.

### Rung 2 — Inventory + Roadmap (requirement b, part 1)
- Read the shipped build the way vol. 2's Rung 0 audit says: grep the real
  listeners, registries, globals — not the design docs.
- **Find the roadmap.** Look for `ROADMAP.md`, TODO comments, `README`, design
  jpgs, dead flags, and **latent contracts** (reads of things nothing writes —
  the game's own confession of what it wanted).
- **If there is no roadmap, CREATE `ROADMAP.md`** by best-guessing intent from
  the code + assets + the jam's theme: what it is, its core loop, what it clearly
  wanted to become, and a ranked list of **deferred features** (the ones the jam
  clock ate).

### Rung 3 — Judge primitiveness, then modernize (requirement b, part 2)
Date-stamp the game (git/mtime/version). **March 2025 onward = assume early and
primitive** unless the code says otherwise. If primitive:
- **Best-guess 2026 uplift, additive and pleasant** — never a rewrite:
  - **Assets:** replace or regenerate flat/placeholder art with something with
    depth (procedural texture, palette discipline, simple lighting, particle
    accents). Keep provenance in an Asset Origin note.
  - **Level layouts:** if super-primitive (one screen, no variety), widen and
    vary — more rooms/waves/biomes, a difficulty curve, a reason to continue.
  - **Feel:** delta-scaled motion, a little juice (screen-shake, hit-stop,
    audio layering), a splash + title if missing.
- Modernization is bounded by taste and time; leave the soul intact.

### Phaser code moves to the latest 4.x (new games and refurbishments)

Standing order (2026-10-30). A new DPS game, and an existing DPS game that is being refurbished or refreshed, moves its Phaser **code** onto the latest Phaser 4.x. Copying in a newer `phaser.min.js` and leaving the old calls in place is not the job. The first pass is It's Time To Get Catty! v3.01 (`Rosebud Cat Blaster 2025-06-27`): the Rosebud 3.55.2 API onto 4.2.1.

What was wrong before on that pass: the page still called the 3.55 particle manager, `Phaser.Geom.Point`, and `group.children.each`. Phaser 4 creates an emitter with `this.add.particles(x, y, key, config)` and the flag is `emitting`, not `on`. `Geom.Point` is `Math.Vector2`. A Group's `children` is a Set, so iterate with `getChildren()`. `roundPixels` now defaults to false; set it on the game config when the sprites should stay on whole pixels. Do not set `pixelArt` on a game that uses photos. Do not `preventDefault` the arrows or Space on the page before Phaser's keyboard listener. Phaser drops a key whose default is already prevented. Capture those keys inside Phaser, after it has read them.

Vendor the build inside that game (`live/vendor/.../phaser.min.js`). Phaser is not a machine-wide toolchain. WebFont Loader stays where it is. Leave a game on 3.x only when Douglas says that game is frozen.

### Rung 4 — One full interaction of deferred features (requirement d)
Pick the highest-value cluster from the roadmap's deferred list and **land it
robustly — one full interaction's worth**, done properly (tested, wired, not a
stub), before moving on. Not exhaustive; one solid, shippable increment per game.
This is what keeps the belt honest: every game gains something real, not just a
version bump.

### Rung 5 — The real UE5 migration (to L2, then **agentic L3**)
Follow vols. 1–2: kernel promotion for any shared numbers, DataTable exports,
the merge-shaped C++ payload obeying the stands-alone rule, `uht_lint` clean,
native kernel compile + parity battery green. Then:
- **`verify_migration.ps1 -Payload <extracted> -Module <Name>` MUST print L2**
  (kernel single-source + the UE `.cpp` actually calls it + parity @1e-9) before
  the word "migrated" is used. Authored ≠ migrated.
- **Agentic UBT is mandatory on every migration, on the real machine.** Do not
  stop at L2 and leave "UBT unrun" as the default. Immediately after L2 is green:
  1. `powershell -ExecutionPolicy Bypass -File tools\ubt_build.ps1`
     (auto-finds `ue5\*.uproject`, UE_5.x via Epic launcher, MSVC via vswhere;
     runs `-projectfiles` then `Build.bat <Module>Editor Win64 Development`).
  2. Confirm **L3 receipt**: `ue5\Binaries\Win64\UnrealEditor-<Module>.dll`
     newer than source, **and** `ue5\BUILD_RECEIPT_L3.txt` written by the script.
  3. Re-run `verify_migration.ps1` — it must now report **L3**.
- L4 (press Play in the editor) remains human. Predict the first-compile residue;
  don't apologise for it — but **do** run UBT. "I can't compile" is only legal
  after `env_probe.ps1` shows no MSVC **and** no engine.

### Rung 6 — Version + title stamp (requirement c)
- **Bump = 0.01 × magnitude of change, ABOVE the highest existing zip version.**
  Read the highest `<Game>_vX.YY*.zip` in the folder; a modernization pass +
  deferred-feature interaction + UE5 payload is cross-cutting-to-foundational,
  so typically **+0.05 … +0.20** over that number.
- **Show it on the title screen.** If the game never had a version display,
  **inject the mechanism**: the smallest possible title-corner text bound to a
  single `VERSION` constant (mirror it in `export-metadata.json`). A game that
  can't show its own version can't be batched cleanly — give it the ability.

### Rung 7 — Ship both paths, gates green (itch **and** FULL — mandatory)
Dual path forever: the itch/GameJolt web build stays the guaranteed playable;
the UE5 payload ships beside it. **Two zips every release** (lean itch:
`index.html` at root, forward slashes, under itch's ~1000-file limit; **FULL**
dev archive: live + tools + **ue5 sources** + L3 dll/receipt). Run every gate
the game has green before ship (parity / glsl_lint / any test harness /
uht_lint).

**This rung fails if only the itch zip is produced.** See the playbook section
**“Non-negotiable: itch + FULL every release”** above — restore FULL for any
high version that has itch only. Prefer a single ship script that runs UBT then
packages both (FOTF: `tools/ship_fotf.ps1`).

Checklist before you mark the game shipped:
- [ ] UBT actually ran this version (L3 dll + `BUILD_RECEIPT_L3.txt` fresh)
- [ ] Itch zip exists at the new version
- [ ] **FULL zip exists at the same version** (with `ue5/Source`)
- [ ] Title shows the new version
- [ ] Ledger row updated

### Rung 7b — Electron capstone from JS (only when the user says Steam)

Not automatic. The belt's default ship is still itch HTML + FULL. When
Douglas names **Steam** / **Electron depot** for an **extant Phaser JS**
title, that sitting is `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK`: same web
root in Electron, `npm run dist:steam` → `win-unpacked/`, file saves,
crash-safe boot, Standard Gamepad. Valve's sequence stays
`CONFORMING_TO_VALVE_PLAYBOOK`. Do not upload the portable as the depot.
Do not block the depot on UBT. Package ALONE.

Restored 2026-10-01. The heading was in Warmth and Write This Down
(2026-09-09 / 09-12) and absent from the Riders v8.51 archive (2026-09-21),
which is before the Copilot field notes. `tools/drift_guard.py` keeps it.

### Rung 8 — Ledger + next
One session-log entry (vol.-2 template) and one breadcrumb line. Then the next
game in the directory. **Before leaving a game:** confirm FULL zip exists at
the version you just stamped (Rung 7).

### Rung 9 — Directory exhausted → Grok Build handoff
When the folder runs out, write `GROK_BUILD_HANDOFF.md`: which games are done and
to what level (L0–L4), which remain, where each roadmap lives, and the exact
`env_probe → …roadmap… → verify_migration(L2) → version → ship` loop so Grok
picks up cold and keeps marching.

---

## Batch order & bookkeeping

Keep a `BATCH_LEDGER.md` at the directory root: one row per game — name, highest
prior version, new version, migration level reached (L0–L4), the one deferred
interaction landed, date. It is the belt's dashboard and the Grok handoff's spine.

| Game | Prior ver | New ver | Level | Deferred landed | Date |
|------|-----------|---------|-------|-----------------|------|
| _(filled as the belt moves)_ | | | | | |

**Order:** alphabetical within the directory unless a game is obviously the
cheapest graft (validates the belt) or the user names one. Do the cheapest /
most-primitive first to prove the loop, then the richer ones.

---

## Standing rules (inherited, restated for the belt)

1. **One game fully leaves the belt before the next starts.** No half-migrations
   accumulating; Rung 5 must print L2 or the delivery says "authored, not migrated."
2. **Additive only.** Modernization and deferred features add; subtraction is
   Douglas's call.
3. **Probe before you balk** (Rung 1). The limitation is almost never the toolchain.
4. **The web build never stops being playable.** UE5 is the album edition beside it.
5. **Every numeric truth has one home** (the kernel) the moment two builds share it.
6. **UBT always runs agentically on the real machine** (`tools\ubt_build.ps1`) after
   L2. L3 receipt or the ledger says L2, never "L3 assumed." Chat-only runners
   that cannot invoke local UBT must hand off with an explicit "L3 pending —
   run `ubt_build.ps1`" line; agentic runners on this box have no such excuse.
7. **Mine the highest post-jam zip** when the workspace lags it (e.g. Archipelago
   Zero: live tree was behind `v2_08-itch_post-jam…` — restore that base, then
   layer the UE kernel). Never "modernize" by discarding untested post-jam work.

---

## Field notes

- **2026-07-22 (v1.0, forged after Pac Wyrm III v7.90):** Pac Wyrm III proved the
  full per-game loop end to end — modernized arcade silhouette across every
  renderer (deferred visual the jam never finished), biome-warden colour, a
  step-stair generation fix, fruit-icon de-matte, versioned to 7.90 on the title
  screen, both zips shipped with four gates green, UE 5.8 payload at L2. The belt
  is the generalization: do that, once per game, down the directory, then Grok.
- **2026-07-22 (v1.0 + agentic UBT, Archipelago Zero v2.18):** Claude hit spend
  limit after shipping AZ L2 zips without mining the full **v2.08 post-jam** zip
  and without UBT. Grok resumed: restored 2.04–2.08 innovations into 2.18, kept
  `az_kernel` dual-path, authored `tools\ubt_build.ps1`, and made **agentic UBT
  a standing Rung-5 requirement** so the next game never stops at "pretty C++."
---

## Generative asset & edutainment toolchain (pointer)

Art, diagrams, and science visuals are made **from code** (the generative pipeline
these games are judged on). Before generating assets or `pip install`-ing, read the
**Python asset/edutainment libraries** section of `TOOLCHAIN_REGISTRY.md` — the
single source of truth. Resident set: `numpy`, `pillow`, `scipy`, `matplotlib`,
`sympy`, `networkx`, `opensimplex`, `svgwrite`, `imageio` (each with its core +
edutainment "extra use"). Reference generator: `Token Jam 5-31-2026/tools/gen_assets.py`
(Pillow+numpy → `live/assets/gen/*.png`).

**⚠ Run Python via the PowerShell tool, not git-bash** — the Store-Python alias
returns silent exit-127 in bash. Always set `PYTHONUTF8=1`. Full gotcha in the registry.

- **2026-08-12 — polyitch (extra languages, still a browser zip).**
  UE5 does not export HTML5. To impress jam runners with Rust / Zig / Go /
  AssemblyScript / Python / clang kernels *without* replacing the JS client,
  use `D:\DPS Polyglot UE5 Tool\polyitch` (`tools\polyitch.ps1`). Doctrine
  and graft rules: `POLYGLOT_ITCH_PLAYBOOK.md` on both landing pads.

- **2026-08-12 — go-polyglot standing rules (Rider of the Nine Planes).**
  Douglas: every "go polyglot" / "fully showcase the languages" ask is
  additive. Each language does a real job (not a decorative add). JS twin
  for every export. Do not break an existing kernel ABI. If polyitch
  breaks the page, fix the tool. HOW THIS WAS MADE (last in the deck) may
  name languages by job; title/story stay in-fiction. Full doctrine:
  `POLYGLOT_ITCH_PLAYBOOK.md` §Standing rules.

- **2026-08-12 — itch HTML zip just works (every go-polyglot).**
  Douglas: after a polyglot graft the usual itch HTML zip must still
  Play in a browser. Glue fetches Wasm via `import.meta.url` (page-
  relative `pkg-clang/…` 404s on itch). Version = `0.01 × magnitude`,
  same title-screen spot as before the graft. Ship itch **and** FULL,
  keep-forever. Doctrine: `POLYGLOT_ITCH_PLAYBOOK` §Itch HTML zip just works.

- **2026-08-12 — playbook and tool grow together (every polyitch stumble).**
  Douglas: each time polyitch hits a problem, fix the *tool* and append
  a dated field note to `POLYGLOT_ITCH_PLAYBOOK` in the same sitting.
  Sync landing pads. Do not leave a game-only workaround. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §The playbook and the tool grow together.

- **2026-08-12 — installs stay on D: (C: was reclaimed).**
  Douglas: C: space was restored on purpose. When tweaking polyitch *or
  any other needed tool*, new compilers / workloads / SDKs unpack under
  `D:\toolchains`. Probe `TOOLCHAIN_REGISTRY.md` first. Do not spend
  reclaimed C: on a default winget / emsdk / VS install.

- **2026-08-12 — obviously no brand-new ~50 GB on C:.**
  Douglas: C: was reclaimed on purpose. Do not install a new UE / emsdk /
  VS / wasm-tools / any ~50 GB tree onto C:. That upsets the balance we
  just achieved and it upsets the user. Large = `D:\toolchains` or ask.

- **2026-08-12 — line-count block, every DPS game.**
  Douglas: the per-language table + grand total at the top of the main
  MD (`ROADMAP.md`) is house convention, not one title. Same markers,
  same spot. A go-polyglot adds a row for every extra language.
  `tools/linecount.py` owns the block. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §Line count.

- **2026-08-12 — first go-polyglot version jump is large.**
  Douglas: still `0.01 × magnitude`, but a first polyglot is
  +0.08–0.15 (cross-cutting / foundational), not a UE5-only or
  one-language +0.01. Modestly impressive. Later polyglot polish
  can be small. Doctrine: `POLYGLOT_ITCH_PLAYBOOK` §Versioning a go-polyglot.

- **2026-08-12 — first go-polyglot jump: do it and say so.**
  Douglas: first polyglot is +0.08–0.15, modestly impressive. Also
  *write* the arithmetic in the ROADMAP log and name the increment.
  A silent VERSION change is not a ship. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §Versioning a go-polyglot.

- **2026-08-12 — FULL zip is not the itch HTML upload.**
  Douglas: itch HTML playables choke past ~1000 files. After a
  go-polyglot the FULL zip often exceeds that. Upload only `-itch.zip`
  as Kind=HTML. FULL is the archive. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §Itch HTML zip just works.

- **2026-08-12 — peristaltic loop (JS front-foot, then a sweep).**
  Douglas: after a game is polyglot, new features still land in JS first
  — casual chat, agent writing in tandem. Then a fresh sweep looks for
  targets of opportunity; those distillates go in the flashy languages
  on the new version. JS twins stay. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §The peristaltic loop.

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
  Audio bytes are not a polyasset convert: `polyitch -opus` writes Vorbis
  Ogg for every itch zip and Opus for the Electron exe, music and SFX,
  masters kept. Opus is not an itch file. `MUSIC_CONVERSION_PLAYBOOK`
  §polyitch -opus and §What the first pass taught.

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



---

## Standing rule: smoke tests are muted

Every automated smoke, probe, perf harness or screenshot run launches with audio **muted** (Electron `--mute-audio` / `app.commandLine.appendSwitch('mute-audio')`, or the engine's equivalent) **unless the user explicitly asks for sound**. The user may be asleep, in a meeting, or away from the machine; a smoke run must never blast music or SFX. When a run needs audio verified, check it silently where possible (e.g. audio graph and state assertions), and only unmute when asked.


## Itch lean, Archive and EXE extravagant (every DPS game) — 2026-09-24

Only the **`-itch.zip`** is bound by itch.io's Kind=HTML ceilings (~1000 files, ~500 MB). Everything else we ship is **not**, and may carry the extravagant set:

| Artifact | Bound by itch limits? | Carries |
|---|---|---|
| `*-itch.zip` (web root) | **yes** | the lean set: what the game needs to play well in a browser |
| `*_FULL.zip` | no (not uploaded as HTML) | live + tools + sources |
| `*_ARCHIVE_FULL.zip` | no | everything, including in-excess dumps and raw masters |
| Steam / Electron EXE, `win-unpacked` depot zip | no | the full extravagant set (e.g. every music track at full size, big asset packs) |

**Rules**
- When a feature bloats assets (a music catalogue growing from 32 to 122 tracks, HD texture sets, video), **trim or transcode only on the itch packaging path**. The game must still run correctly on the lighter set: read the catalogue from what is present, and never hard-require a file only the EXE has.
- Ship the full set in `_ARCHIVE_FULL` and the EXE/depot. Don't make the desktop build poorer to satisfy a web limit.
- **Check the itch zip's size and file count on every ship**, next to the existing "confirm `PORTABLE ->` and the root EXE size" check. If it nears a ceiling, work down the compression menu (pack, best format, drop pure brag, twins, nine-slice, cycle/mood), then the lean-set split above.
- Write the split down in the game's ship notes (what the itch build omits or transcodes) so a player on itch isn't surprised and the next session doesn't "fix" it.

**Why:** said by the user when FOTF's music went to 122 tracks: "we can still keep extravagant junk in archive_full zips and in the Steam EXE (the electron) since its not subject to the Itch restricts".

**2026-10-22 — the played bed is the light set.** The transcode in the rule above is `polyitch -opus`: Vorbis Ogg on the itch path, and on FULL wherever that zip is also a Kind=HTML upload. Opus in the EXE. Masters in ARCHIVE. The EXE stays extravagant in catalogue and art. Once the Opus twin exists, the file the game plays is that twin. Do not drop tracks to make a zip fit before that encode has run. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.

## Budget-aware shipping: ship before the meter runs out (every DPS game, every agent) — 2026-09-26

**Why this exists.** On 2026-09-26 Codex/Astra (GPT-6 Astra) spent its whole
5-hour window in **34 minutes** on FOTF (00:46 → 01:20 UTC, about 3%/min and
accelerating: imagegen, probes and a UBT build are all expensive). It began the
ship at 81% used, and was cut off inside `npm run dist:ship`. The build ran in
the agent's own exec session and died with it. Codex's auto-approval reviewer
also spends usage, so it then refused the next command. Opus has not shown this
pattern. Published reports agree:
[openai/codex #43201](https://github.com/openai/codex/issues/43201) (a full window gone in 20 minutes),
[#42987](https://github.com/openai/codex/issues/42987) (100% in two short turns),
[#42007](https://github.com/openai/codex/issues/42007) (0 → 100% of 5h in 23 minutes while the weekly moved 1pp).
OpenAI's help article says usage scales with task scope, input/output length,
reasoning level, tool activity and Fast mode.

**The meter is already on disk.** Every Codex `token_count` event in
`~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl` carries
`rate_limits.primary.used_percent` (the rolling 5-hour window, `window_minutes: 300`)
and `rate_limits.secondary.used_percent` (weekly, 10080), each with `resets_at`.
Inside Codex, `/status` shows the same numbers. An agent that reads it can
tell when it is about to be caught.

**MUST (Codex / Astra, and any agent with a readable meter)**
1. **Run the gate** between work items and before any expensive step (imagegen,
   a build, a long probe): `python tools/budget_gate.py`. The reference copy
   is in FOTF `tools/budget_gate.py`; copy it into the game. Exit code: 0 GREEN,
   1 AMBER, 2 SHIP NOW.
   - GREEN: < 45% of 5h and < 80% of the week.
   - AMBER: 45–60% of 5h, or under 30 minutes of runway at the current burn.
     Finish the item in hand, verify it, and start nothing new.
   - SHIP NOW: ≥ 60% of 5h, ≥ 85% of the week, or under 15 minutes of runway.
     Start the detached ship (below) *immediately*, then stop spending.
   **The burn-rate projection matters more than the percentage.** Replayed on
   Astra's real log, the gate would have gone AMBER at 00:55 (22% used, but 29
   minutes of runway) and SHIP NOW at 01:03 (51%, 14 minutes). That is 17 minutes
   before the cutoff, and a full FOTF ship needs 8–10.
2. **Ship detached.** Never run the ship inside the agent's own session near the
   limit. `powershell -ExecutionPolicy Bypass -File tools\ship_detached.ps1`
   starts `tools\ship_all.ps1` as its own Windows process. It runs the ES-module
   check, muted smoke, UBT + itch/FULL/ARCHIVE_FULL, `dist:ship`, and the EXE
   probe, and it finishes even if the agent is cut off. Progress, and a final
   `SHIPPED <five artifacts with sizes>` or `FAILED: <step>`, go to
   `tools\_perf\SHIP_STATUS.txt`.
3. **Keep the tree shippable between items.** Version bump, notes and a green
   smoke happen as each item lands, not all at the end. Then a SHIP NOW is only
   a detached launch, not an hour of catch-up.
4. **Order work cheap-to-expensive near the end.** When AMBER, no imagegen, no
   new graft, and no exploratory browsing. Write roadmap rows for what did not
   fit (the user's standing rule: nothing dies to orphaning).
5. **Say the number.** When the user asks "how much is left", read the meter
   (`budget_gate.py --json`) rather than estimating.

**NEVER**
- Start `dist:ship`/`ship_fotf.ps1` in-session when the gate says AMBER or worse.
- Treat "the user said N% left" as early warning. By then it is late. The meter
  already knew.
- Spend the last 15% on a feature. It goes to the ship.

Claude sessions do not write a readable meter. Claude follows rules 2–4 anyway,
because the detached ship is cheaper and safer for everyone.

### Astra tailings: the end-of-window dance (user clarification, 2026-09-27)

For Astra/Codex, the budget gate changes the kind of work; when the user explicitly
authorizes **tailings**, it does not mean immediately ending a useful session.
Tailings are requested assets and small wiring changes that extend existing mechanics:
radio portraits through the existing portrait pipeline, or painted ship surfaces
through established material consumers. New gameplay systems, broad refactors and
exploratory mechanics are not tailings. Do not ask the user to explain this distinction
again. Explicit tailings authorization overrides the generic prohibition on starting
asset generation after AMBER/SHIP NOW, for that bounded work only.

- Read the actual usage meter between small items and before generation or probes;
  check during large document-reading batches too, since context ingestion itself
  can consume the window rapidly. Report the measured number, not a presumed reset.
- Prioritize usable art plus its existing consumer, not unconnected files or a new
  framework. Preserve source masters and provenance. Tailings still require the
  normal visual/crop, missing-asset fallback, saved-identity and focused runtime checks.
- Keep a shippable checkpoint. Reserve enough usage to finish the current checks,
  write the version/notes, and launch `tools/ship_detached.ps1` before the hard cutoff.
  The user's "ship right at the hard limit" means maximize useful tailings while
  retaining this launch reserve; do not deliberately spend the last usable command
  or leave a release attached to the agent session. Never edit `live/` during packaging.
- Once detached, report its real state and log path; STARTED is not SHIPPED.
  If no files changed and the current version already shipped, do not rebuild or
  overwrite its artifacts just because the gate printed SHIP NOW.
- A progress update or a new clarification does not end the authorized task.
  Continue working without repeated permission questions; record unfinished scope
  and exact continuation points if the remaining reserve prevents safe completion.

This clarification was requested after Astra consumed much of a fresh window reading
playbooks, then treated SHIP NOW as a complete stop. The user explicitly chose Human
and Blueprint Custodian radio portraits as tailings: generated art, existing wiring,
normal acceptance, then a detached ship. It is not permission to skip gates.

## Boot labels, the dump, and failing fast (every DPS web game) — 2026-09-26

**Why this exists.** Twice in one FOTF sitting (v26.47, v26.49) a single
bad token in one ES module (an unescaped quote; a doubled `else`) stopped
the whole module graph loading. The page sat on the static title art, the music
HUD read "no track", and the probe harness waited forever for a game object
that would never exist. **`node --check` passed both files.** Without
`"type": "module"` it does not reliably parse these files as modules. The
user spotted the symptom before the agent did, both times.

**MUST**
1. **A classic (non-module) trace script loads first** (FOTF `live/fotf-trace.js`,
   referenced right after `<meta charset>` in `index.html`). It still runs when
   every module fails. It defines a tiny line language for the console, one
   greppable label per line:
   `§TAG key=value key="value with spaces" …`
   - `§BOOT stage=trace-ready|dom-ready|game-object|NO-GAME-OBJECT`
   - `§ERR file=… line=… col=… msg="…"` (every uncaught error, module parse errors included)
   - `§REJECT msg="…"` (unhandled promise rejections)
   - `§FRAMEERR n=… msg="…" at="…"` (per-frame exceptions in the game loop)
   - `§MARK what=…` (any system's own breadcrumb: `window.__fotfTrace('MARK', {...})`)

   The last 400 lines are kept in `window.__fotfTraceLog`, for probes and for a
   player's bug report. Add your own labels freely for tricky subsystems. The
   format is the contract, not the tag list.
2. **The harness fails fast and dumps.** `tools/eval_probe.cjs` gives up after
   45 s with no game object: `EVAL-BOOTFAIL [...]`, exit 4, printing the `§ERR`
   lines with file and line. Every run writes `tools/_perf/boot_dump.txt`
   (console errors with source file:line, then the § lines). A hung probe is
   never "still running"; it is a finding.
3. **Syntax-gate as the browser does.** `node --experimental-vm-modules tools/esm_check.mjs live`
   parses every `live/*.js` as an ES module and prints `ESM-FAIL file message`
   or `ESM-CHECK OK`. Run it after every edit batch and before every ship.
   `tools/ship_all.ps1` runs it as step 1. Proven on the real bug: `node --check`
   exited 0 on a doubled `else`; `esm_check` failed it with the message.
4. **Never pipe probe output through `grep -v "at "`** or any filter that can eat
   the `EVAL` line. Grep *for* `EVAL|EVAL-|PAGE-ERRORS` instead.

**How to apply to a new game.** Copy `fotf-trace.js`, `esm_check.mjs` and the
fail-fast block of `eval_probe.cjs`. Rename the game global it waits for
(`window.__fotfGame`) to yours. Keep the § format so every DPS game's
dumps read the same.

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked. Before that trim, `polyitch -opus` writes the played twin: Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe, masters kept. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.

## Hull livery and running lights: every ship, station and platform (any DPS space game) — 2026-09-26

**The rule, in one line.** A running light sits ON the body, never in space.
All hull lettering (the formal name, the prefix, the registry) is laid ON the
hull surface and conforms to it, never as a flat card floating beside it.
This applies to every model of every faction, including models not yet written.

**Why this exists.** On FOTF (v26.51) an exhaustive audit of **793 capital
types** found hundreds of lights and plates adrift. Lights had been placed at
bounding-box corners or fixed coordinates, and registry plates as cards on
the box faces plus an outward offset. On any hull that is not a box, both
float.

**Livery styles (take the SPIRIT of classic starship livery; never copy a
franchise's marks).** A fleet paints its names in more than one way, and
the style is part of each class's character:
- **flat:** straight lettering pressed onto the hull. It still reads as a
  straight line across a curved saucer. Examples: a name across the saucer
  top near the bridge, or a registry across a flank.
- **arc:** lettering that follows a circle, each letter turning with the
  curve, laid onto a saucer's dome. Example: a registry or name curving
  around the rim.
- **band:** lettering wrapped around a cylinder's circumference, on hubs,
  drums and engineering hulls.
- **Mix them by class.** FOTF's Humans: most classes carry the registry flat
  forward of the bridge and the name arcing along the aft rim, while the
  "refit" classes arc the registry around the forward rim with the name flat
  aft. Cruisers also carry the registry on each outboard nacelle flank.
- **Orientation:** lettering reads correctly bow-up from above. On forward
  arcs the letter tops point to the rim; on aft arcs, to the centre.

**How to build it (FOTF reference: `live/hull-conform.js`)**
1. **Conform by snapping.** A lettering strip is a fine grid in the style's
   shape. Every vertex is dropped onto the hull along the surface normal
   (raycast), so the letters follow the dome, flank or drum exactly.
2. **Never bridge.** Draw only quads whose four corners landed on hull at
   continuous depths. Where a strip would cross a gap between hull parts,
   search nearby placements and smaller sizes for a continuous patch. If none
   exists, **omit that plate: no lettering beats floating lettering.** Thin
   rails and gappy trusses get no lettering; put the name on a solid drum
   instead.
3. **Seat every light.** Raycast toward the model's centre, then from outside
   along the dominant axis. If both miss (a light on the axis of a split
   hull), use the nearest hull vertex, offset along its surface normal.
4. **Cache** snapped layouts per model + placement, so each ship's own name
   is only a new texture (no raycasting per spawn).
5. **Mark them:** `userData.runLight` (meshes) or `userData.__runLights`
   (Points); `userData.hullText` for lettering. Builders call the shared
   utility on finish, and never hand-place a light or a plate at coordinates.
6. **Prototypes: conform synchronously, before cloning.** If a model is built once and cloned per ship, deferred work lands on the prototype after the clones were copied, and every clone keeps the old floating positions (FOTF v26.51: 14 capital types failed this way). Seat a prototype's lights before it is cloned (cheap, once per type); defer only per-instance work (a ship's own name and registry), 4 ms per frame, with lights hidden until seated. FOTF cold capital build: 3.5 ms median, 13 ms worst.

**The gate (new models conform automatically, or the ship fails)**
- `hullAudit(root)` measures every light and every drawn lettering vertex's
  distance to the hull, as a fraction of model size. The limit is 1%.
- **Smoke:** a per-faction sample of capitals and stations, on every ship.
- **Exhaustive probe** (FOTF `tools/probe_hull_conform.js`): every capital type
  of every faction, built, named, registered and dressed exactly as the game
  does. Run it whenever model builders change. FOTF: 793 types, about 5 minutes.

## No stalls: every wait ends, every long job shows a pulse (every DPS game, every agent) — 2026-09-26
Origin: a FOTF waiter looped 11 h on a dead job, and another reported success on `EVAL-FATAL`.

1. Wait only with `python tools/await_marker.py LOG "^MARKER" --deadline N [--proc "<cmdline regex>"]`. It always ends: MATCH 0 · FAIL 3 · DEADLINE 4 · ERROR 5 · OWNER-GONE 6.
2. It checks failures before success and ignores case. Anchor the marker, and take it from the job's source (ship_all: `SHIPPED `).
3. Never pipe a waiter or a long job (`| tail`, `| head`, anything): it hides exit codes and progress. Redirect to a file.
4. Quiet is not stalled. Measure with `tools/stall_check.ps1 -Match <cmdline> -Dir <out>` (WORKING / IDLE / GONE). A GONE printed after a CIM "Access denied" is no evidence of death; recheck through approved access (AGENTS.md).
5. Long steps (over ~2 min) write a heartbeat file every ~15 s (`SWEEP_STATUS.txt`, `SHIP_STATUS.txt`).
6. On Windows, never test liveness with `os.kill(pid, 0)`: it terminates the process.
7. At each checkpoint, list your background jobs and what each waits on. Stop any whose job is done. Never edit what a running job reads.

## Generated directory names are ASCII-only

See the mandatory directory-naming rule at the top; the operational notes below remain in force.

Never create generated, scratch, cache, profile, probe, or asset-output directories with non-ASCII, random, garbled, or opaque names. Use descriptive ASCII `kebab-case` or `snake_case` names. Give Electron/Chromium probes explicit ASCII-only `userData` AND `appData` paths under `%TEMP%`, creating them before `app.setPath`; an explicit user-data-dir alone still allowed Windows Chromium to create `Microsoft\Spelling\neutral` sidecars under garbled project-root names. After every Electron probe, check that the project root gained no unexpected directory. If an external tool creates one, stop and redirect its output; establish ownership before renaming any existing directory.

## Release checker version source — 2026-09-28

Compare an executable's reported runtime version with the canonical runtime metadata (`package.json` for Electron); never reconstruct a three-part version from a display or marketing version. FOTF v27.00 built all five artifacts and the EXE reported `27.0.0`, but the stale checker transformed `27.00` into an empty expected version and falsely failed the release gate.

## Smoke and probe learnings: capture, then condense (standing practice, every DPS game, every agent) — 2026-09-26

**Capture.** Whenever a smoke test or probe teaches you something (a false pass or fail, a hang, a wrong launcher, a
check that proved nothing), add one line to the Inbox below in the same session, before you ship.

**Condense.** The Rules are the product. The Inbox is only a staging area. At every ship:
- Fold each Inbox line into a Rule: sharpen an existing Rule, or add one. Then delete the Inbox line.
- A Rule is one imperative sentence plus at most one clause of evidence. No stories.
- Keep **12 Rules at most**. When a new Rule would make 13, merge two, or drop the one a tool now enforces.
- Never write the same lesson in two sections. Point to the other section instead (§No stalls owns waiting).
- The Inbox stays under 5 lines. If it is longer, condense before you add anything new.

**Rules**
1. Every new system ships a `selfCheck()` and a smoke `checks` key in the same version. An empty array passes. Wire every existing `selfCheck()` into the smoke too: an uncalled one rots (FOTF steamach asserted 54 honours while the list held 59), and a tick behind a silent `catch(_)` hides its errors, so probe it by calling it directly (FOTF v26.64's frozen clock). A selfCheck runs on an isolated fake and leaves live counters unchanged, and it is mutation-tested: break each rule it guards and watch it fail (FOTF v26.68 fauna). Assert that every anchor of a scripted patch matched: a missed replace leaves a dangling name that only a probe catches (FOTF v26.74 SOLO_ATLAS).
2. Check every polyglot graft byte for byte against its JS twin inside `selfCheck()` (FOTF: Go history, D heraldry). Tag a Grain integer as `(n<<1)|1`, compare the return after `>>1`, and start the index at 0; match a C++ motion buffer within 1e-9 (ALTARCATION v1.20).
3. Probe the effect, not the existence. Drive the real path (a save is serializeState → change the world → deserializeState, because a load overlays a fresh world whose setup already ran), measure the change within the band live systems drift, use small fakes, and swap globals in `try/finally`. A probe books its own delta (the reward event or the system's stat), never a shared wallet or stockpile the economy also spends (FOTF v26.70-72); a data twin and its real twin each advance through exactly one path; generation-time code reads only seeded data, and a probe regenerates and compares (a mesh radius made 32 worlds dress differently). For raster surfaces, compare each rendered object with/without its texture and inspect the screenshot; a fixed bright-pixel quota rejects valid dark terrain. Capture fixture identities before any step that changes the world, and assert each fixture is what it claims (FOTF v26.78: an earlier invasion made the 'rival' the player, and a roster without a TT1 spawned a fighter as the 'carrier'). A picture's `ready` state is not a painted picture: assert the computed background and look at the screenshot (FOTF v26.75: `url("…")` inside a double-quoted style attribute blanked every card). Force a rare configuration on an `Object.create(g)` view with overridden settings rather than mutating the live game (FOTF v26.82: the default galaxy has no stargates, so a gate probe on it proves nothing). Never compare one actor's gain with a global counter across a real-time window that a periodic tick can land in; hold that tick for the window (FOTF v26.82 probe_mining: the 2 s economy tick added +61.7). Before probe-local UI dismissals, assert that normal starts have no tutorial popup; for cockpit overlays, test window/frame alpha pixels and inspect a gameplay screenshot. For MAX-start performance, preserve the actual campaign seed and quick-start choices, retain slow outliers, and do not compare distinct campaigns as an A/B (FOTF v27.01 seeds 10/12 versus lighter seed 13). Measure a derived bill before the step that changes its inputs, and give a later check its own fixtures when an earlier check replaced a live collection (Rider v10.79). Pick a fixture the scale can still move after rounding (Rider v10.80: a dip of 1 times 0.70 rounds back to 1). Pin a check that rolls on world coordinates to a coordinate whose roll is the outcome it claims (Rider v10.80: a march press leans when its salt is 95 or more). When a combat check searches an unseeded cave for a floor tile, cut that lane in the fixture (Rider v10.80: three open tiles on the archer's row). A town unlock the battle never adds to a wing is not a troop (Rider v10.81: levy, foot and horse were summed and never fielded). A generated twin of a plate the archive already carries is not source for the capped zip (Rider v10.81: twenty-four grayscale achievement plates put the FULL zip one file over the cap). A flat pay per holding, beside a produce table the season already reads, is a second economy (Rider v10.82: the board turn still added holdings times two). A modal opened inside the call that files the fact eats the next key, and a key that used to decide a screen must still decide it while the picture plays (Rider v10.83: the house veil took the garrison's D, and Enter on the coronation had to reign at once). Do not graft-check a page entry that runs at import, and do not open a second renderer on a canvas whose lost context is kept for a restore the layer never performs (Rider v10.84: live/main.js appends to a null container under node and rolls the graft back; the depth canvas then logged uniformMatrix4fv and uniform1f). A full-screen draw that returns before its parent's close control is its own modal and needs its own close-X (Rider v11.10: drawAleph). A layout fit that takes the max of a floor and the free room still covers the bar when the room is shorter than the floor (Rider v11.10). Put a // comment on its own line: on the same line as code it swallows the rest of that line and the page never boots (ALTARCATION arcade.js, three times, caught only when the probe failed to boot). Measure a chase, a drain, a heal and a shot by the numbers, and only then frame the screenshot; framing the camera before the measurement makes a passed check prove nothing (ALTARCATION v1.00 apple). Click the title before ready in every web probe: the first real click arrives while assets still load, so accessors must exist from parse and input must wait for ready (ALTARCATION v1.00 itch blanked on that focus click; the v1.05 probe clicks early and proves the swallow). A boot bar is visible before ready, then carries class done and aria 100, and Space on a pristine seed must not rebuild the world (ALTARCATION v1.20).
4. Escape fixtures must head away from the entire herd, hold a commanded heading without teleporting, and measure real propulsion and pursuit; close-render benchmarks must assert camera/hull distance at draw time after AI and collision movement. Measure combat where damage lands (hull + shields before and after each hit), over a fixed time window rather than N frames, beside the target's own recovery, and only after spawn-time rescaling settles. Pick fixture actors by the property the assertion depends on (a juvenile cannot carry an adult's damage test), and size waits from the mechanism, including projectile flight after the final shot before asserting a hit (v26.80: a kill arrived 154ms after the old verdict). Hold a fixture still by re-anchoring after the ship's own update and zeroing throttle, targetSpeed and speed (FOTF v26.68: RivalTraits' spawn rescale read as "−30 regen" and a 6-frame window, so a working pet was misdiagnosed as too weak). Read the live constants before placing a fixture (FOTF v26.75: a 450u anomaly sat inside the 480u auto-harvest bubble, and wing recovery took it first). Keep the target alive and log its deaths before blaming attackers (v26.76), and prove a real attacker can damage every targetable proxy (v26.77: 55 shots, 0 damage, the proxy sat inside the planet). A fixture an earlier probe stage teleported is not at its spawn: assert its cell is open and sight-visible before judging an effect on it (ALTARCATION v1.05: parade clearing stacked hunters inside the edge wall belt, and the Gorgon's line-of-sight rule rightly saved all but one; the game was correct, the staging was not).
5. Launch as the product runs with `npx electron tools/eval_probe.cjs … --mute-audio`, and distinguish sandbox GPU/scheme launch failures from game boot failures. Drive inputs as a player does: one synthetic keydown/keyup on `document` (it bubbles to window; dispatching on both fires every handler twice), never Escape to close panels (with nothing open it pauses), and run title-flow probes without `--init` (`*_launch.js`). Test input with and without a connected device, because the user's own machine may have one (FOTF v26.83: a Logitech stick's poll erased Q/E roll everywhere, and a device-less probe would have passed). Emulate phones with `eval_probe --emulate WxH@dpr` (CDP needs a live page first), hit-test any overlay against the game's own tappable HUD with `elementsFromPoint`, and look at the screenshot: rects that only avoid each other passed while the side bar, radar filters and music panel sat under the controls. Under PowerShell 5.1, launch Electron through `cmd /c` so native stderr does not abort the run. Classify harmless startup `ERR_FILE_NOT_FOUND` console noise using the evaluator result and game/frame errors; a clean verdict remains valid (FOTF v27.01). Set PW_HOME to a playwright-core folder before `node tools/probe.mjs`, or the probe dies on MODULE_NOT_FOUND (ALTARCATION).
6. Sweep model sameness by rasterizing three orthographic silhouettes per model (32-48 px, no raycasting) and clustering by IoU; score the form the game actually builds, and flag single-box fallbacks (FOTF v26.65: 89 types silently rendered as a box). Judge a model transform against the raw build of the same type, not an absolute bar (FOTF v26.80: a frigate's light already floated 9.46% before the HD pass), and re-measure anything sized before a later transform (v26.80: four capitals shrunk to class drifted 5-10% after the HD pass). When raycasting hull surfaces for decoration/refit, traverse supported solid meshes only; never pass `THREE.Sprite` to a camera-less `Raycaster` (FOTF v27.01 hull-refit).
7. Judge a run only with `node tools/eval_verdict.mjs <log> smoke|focused`: harness failures first, one anchored `EVAL {json}`, typed fields, and fail closed. A build error inside a census is a failure, never a footnote (FOTF v26.76: 56 capitals threw). An intermittent failure is a bug until shown otherwise: diff the failing run's fields against a passing run's before any retry (FOTF v26.80: a stale matrixWorld and a near-only filter hid behind a 1-in-3 flake). Never use the exit code, the duration or a substring match (FOTF v26.68: ship_all passed smoke on two substrings; the v26.52 EXE probe took 1 s and was genuine). Keep visual evidence under `tools/_perf/`. Resolve probe targets through the actual scene graph and assert the effect across frames: the Yellow Shark tail is `getObjectByName("SharkTailJoint")`, not a nonexistent `userData.tailJoint` (FOTF v27.01).
8. Scale every distance a probe or system relies on from the world's own size (`_galaxyRadius`). A fixed 400k reach never found worlds 0.4-3.5M apart.
9. Waiting and job identity: see §No stalls (`await_marker.py`, failures first, deadlines, no pipes; in Git Bash `$!` is not a Windows pid; read the output for a verdict before attaching `--proc`, which errors when the job already ended or when the regex is not on that process's CommandLine — `go.sh` was absent from a live bash line, Rider v10.80).
10. The eval harness keeps no storage between runs, and a cached read-back can hide a failed write. Hand state between multi-boot probe phases through the driver (`window.__seed`), and read the raw store.
11. Measure sound offline: render the real synth into an `OfflineAudioContext` through a fake game, then check RMS, peak, clipping and the spectral distance between voices. A shared load promise must hand its result to every caller, not only the first. Consult another model only through a CLI that answers, and record a failure verbatim (Grok `-p`: 402). A muted probe cannot hear a speech queue; call the mouth selfCheck and do not treat silence as a pass (ALTARCATION v1.15). When a voice ledger gains lines, reuse the existing masters and encode only the new ids: rewriting every wav makes every ogg twin look stale (ALTARCATION v1.25).
12. Portrait art is accepted through its real radio route: measured crops, review page, pixel probe and hash gate (POLYASSET §Created method). Test saved-identity upgrade, reload and missing-file fallback, and give non-face beings an explicit no-face animation mode (FOTF v26.68: far-weird, crowd, civilians). A single-cell picture can exceed the SVG crop threshold from downscaling alone: prove alignment (unshifted beats every ±3 px shift, FOTF v26.74 3.14 vs 9.58) instead of loosening it.

Input-calibration addendum to Rule 5: calibrate a fake pad while held off-centre, then release it; preset rest values cannot catch held-start calibration drift (FOTF v26.83).

**Inbox** (date · game · symptom → cause; empty after each condense)

_(condensed 2026-11-05 at the ALTARCATION v1.20 ship: Grain tags and the motion tolerance into Rule 2, the boot bar into Rule 3, PW_HOME into Rule 5, the muted mouth into Rule 11.)_










<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Recover the latest evidenced checkpoint, preserve local additions, and finish a verified increment with an executable handoff.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.


## Release follow-through contract (2026-09-29)

Follow [Release ownership and follow-through](RELEASE_FOLLOW_THROUGH.md): monitor through a final verdict, verify every required artifact and runtime receipt, report failures promptly, and track each chained version separately. A detached launcher returning a PID does not complete the task. If a hard limit forces handoff, state that completion remains unverified and record the exact recovery state.

### Smoke and probe learnings — Inbox (Castle of Fortune v0.88, 2026-09-29)
- A turn loop that animates in real time needs a harness speed factor (`S.speed` in the pause-aware `wait()`),
  or the smoke times out on a long year; speed the clock, never skip the logic.
- Test the Hall of Fame by highlight, not by presence: `record()` matched rows by `r.when === entry.when` while the
  entry had no `when` and the seed rows' `undefined` matched — the wrong row lit up. Compare object identity.
- Boot the EXTRACTED itch zip in the smoke (`COF_LIVE=_stage/itch`), and probe the packaged exe (`probe_wrap.mjs`)
  before the KEEP copy; both passed first time here only because both were run.

### Smoke and probe learnings — Inbox (Instagram tiles, 2026-10-09)
- A plain GET of instagram.com/exedexes1 returns HTTP 200 with pageID httpErrorPage and no tiles, and web_profile_info stays require_login. The tiles are in D:\DPS Phaser Projects\Instagram Info Dump suspension 2027-03-27 (posts_1.html in part 3; the jpg in whichever part names it). A known shortcode is instagram.com/p/{shortcode}/media/?size=l and that returns the JPEG. Steps: MUSIC_CONVERSION_PLAYBOOK §2026-10-09 — Instagram tiles.

### Smoke and probe learnings — Inbox (SoundCloud genre, 2026-10-10)
- SoundCloud's client id is the hydration object hydratable "apiClient", data.id. On 2026-10-10 the first eight a-v2.sndcdn.com bundles had no client_id string; a later bundle still had client_id:"…". api-v2 users/1197917080/tracks?limit=200&linked_partitioning=1 returns genre and tag_list with no OAuth token. The master columns and the steps are MUSIC_CONVERSION_PLAYBOOK §2026-10-10 — SoundCloud genre and secondary tags.

### Smoke and probe learnings — Inbox (ALTARCATION islands, 2026-11-05)
- `tools/world_check.mjs` walks floor, doors and locks only. The east-course eye sits in a room joined by a mouth, so the flood reports that one item unreachable even when the course is intact. The check jumps `veil.mouths`. Do not cut a corridor into that room to satisfy the flood.

<!-- DPS:FAB-PLUGIN:2026-10-28 -->
## Fab plugin and UBT (pointer) — 2026-10-28
In the per-game loop, fix it at that game's own UBT rung, not by sweeping the directory. If UBT fails with a RulesError naming a Fab module (first seen as `FabToolset`, after a launcher update to UE 5.8 on 2026-10-28), switch Fab off in that project's `.uproject` (`"Plugins": [{ "Name": "Fab", "Enabled": false }]`) and log it. At every later UBT pass, try it back on, and keep it on if UBT passes. Ask the user (Douglas) first when the project uses Fab content, when the fix would touch the engine install every project shares, when it would change a shipped artifact, or when it would go across a batch of projects. Full rule: TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK §Fab switched off for UBT, and when to switch it back on.

## Three zips and the exe from the first agentic version of a 2025 game — It's Time To Get Catty! v2.55–v2.64 (`Rosebud Cat Blaster 2025-06-27`), 2026-10-29

<!-- DPS:CATTY-V264:2026-10-29 -->
A mid-2025 Rosebud web-chat game came onto the belt for the first time. What was wrong before: it had
an itch zip and a FULL only, every asset hot-linked from play.rosebud.ai, no exe, and its own
hand-rolled packager (`tools/package_catblaster_zips.py`) with a hard-coded version string.

- **ARCHIVE_FULL is inaugurated on the first agentic version** (Douglas: "start inaugurating having
  archive_full's zip too"). It is the whole tree — audio masters + `.ogg` + `.opus`, original `assets/`,
  `docs/`, the desktop wrap, root notes and promo art. Only re-derivable or bulky things stay out:
  prior zips, videos, `node_modules`, build output, the old source-zip shelf. Catty v2.64: 301 files,
  358 MB, beside a 100-file 72 MB itch zip.
- **Order held:** vendor → `polyitch -opus` → zips → exe, each alone through `gentle.py`; zips may be
  re-cut after the exe when only `desktop/` changed (the `.ico` fix), never when `live/` changed.
- **Version = 0.01 × the counted changes**, even mid-sitting: 2.30 → 2.55 (25 changes, hybrid) → 2.58
  (3 fixes from the owner's play-test) → 2.64 (6). Each layer gets its own `BATCH_NOTE_vX.md` that names
  what was wrong before; FULL carries every note of the sitting.
- **A legacy packager is extended, not replaced:** the doctrine rules (skip `.opus`, drop a master only
  when its non-empty `.ogg` sibling exists) went into the game's own script as `skip_audio_master()`.

## The NP zip joins the designations — It's Time To Get Catty! v2.66 (`Rosebud Cat Blaster 2025-06-27`), 2026-10-30

<!-- DPS:CATTY-V266:2026-10-30 -->
Douglas: "roll the no-promo build option into the playbooks i think we might need it a bunch".

| Designation | Kind=HTML | What |
|---|---|---|
| `*-NP-itch.zip` | yes | the itch zip with the build-flag file flipped to `noPromo: true` — promotion (streaming-service / store / link buttons) hidden for portals that refuse it (Y8) |

The packager writes it by overriding one file (`live/<game>-build.js`) in an otherwise identical itch zip,
and asserts the source says `noPromo: false` so a normal zip can never ship NP. Same file count as the
itch zip. Doctrine and verification: `PLATFORM_PRESENTATION_PLAYBOOK` §The NP (no-promo) build.
Also: ARCHIVE_FULL skips built `.exe` files — the exe is kept forever on its own; sweeping the previous
exe into the archive added 146 MB of a re-derivable artifact.


## Y8 ads join the NP zip only — It's Time To Get Catty! v5.42 (`Rosebud Cat Blaster 2025-06-27`), 2026-11-01

<!-- DPS:CATTY-V542:2026-11-01 -->
Douglas: "ordinary itch shouldn't have Y8's advertising at all, and the windows executable doesn't
pertain to Y8 either so should also not have the ads."

| Designation | Ad module `live/<game>-y8-ads.js` | Y8 CDN tag | What |
|---|---|---|---|
| `*-itch.zip` | **excluded** (`pack(..., exclude={ADS_NAME})`) | no | itch.io / Game Jolt web build: no ad code |
| `*-NP-itch.zip` | included, tag before `<game>-y8.js` | yes | the Y8 build, and the only one with ads |
| `*_FULL.zip` / `*_ARCHIVE_FULL.zip` | source only (under `live/`) | no | archives of the tree; `live/index.html` never loads it |
| `*-win64.exe` | excluded in `package.json` `build.files` | no | desktop build: no ad code |

What was wrong before: the ad code sat in the services bridge that every zip and the exe carried,
switched off only by `noPromo`. The packager now proves the split on every run: `assert_no_ads` on the
itch zip, `assert_np_ads` on the NP zip. Ship repeats both and scans the exe's `app.asar`.
Doctrine: `Y8_COMPLIANCE_PLAYBOOK` §Ads ride only in the NP zip.

## Version stamps that never shipped — It's Time To Get Catty! v2.68–v2.72 (`Rosebud Cat Blaster 2025-06-27`), 2026-10-30

<!-- DPS:CATTY-V272:2026-10-30 -->
Fixes found mid-sitting moved the stamp 2.68 → 2.70 → 2.71 → 2.72 before anything was packaged. Only
2.72 shipped; its single `BATCH_NOTE_v2.72.md` says "2.68 → 2.72 (4 changes)" and lists all four. A
stamp is a count of changes, not a promise of a release — never cut zips just to give every stamp an
artifact, and never leave a shipped version's note silent about changes that rode in under an unshipped
stamp.

ALTARCATION v1.58 clarification to Rule 7: asset packing must measure transferred bytes as well as request count; prove the lean payload without loose originals. D: gentle contingency: see AGENTIC_SESSION_HYGIENE_PLAYBOOK.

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

