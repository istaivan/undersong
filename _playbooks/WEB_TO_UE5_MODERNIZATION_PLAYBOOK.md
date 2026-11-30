# Web / Phaser / Three.js → UE5 Modernization Playbook

---

Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

Related extra: · `POLYGLOT_ITCH_PLAYBOOK` (polyitch — extra languages in the itch HTML zip)

**Polyglot:** extra languages graft *into* ItchWeb / `live/`. They do not
replace this dual-path skeleton. New integers go in a second `*_poly_kernel.c`;
do not break the rules ABI. If the user said "go polyglot", open
`POLYGLOT_ITCH_PLAYBOOK` §Standing rules before you write a line.
The main MD (`ROADMAP.md`) keeps a per-language line-count + grand total
**at the top**, same markers, every version — including every extra language.

**Polyasset:** extra *file formats* graft the same way, and they are how
art/audio cross the three floors (web primary · UE5 parallel · Electron
later). `polyasset convert --graft` feeds the page. `polyasset bridge`
stages PNG/WAV twins into `Content/<Game>/ImportStaging/Polyasset` and
writes `Bridge/polyasset_manifest.json` + CSVs. Electron, when it comes,
points at the **same** `live/` — do not fork assets. Doctrine:
`POLYASSET_PLAYBOOK` §The three floors.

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


**Sneaky legacy for future you.**  
When you open any old DPS web jam (Phaser 2/3, Three.js, canvas, Rosebud seed, half-broken itch HTML) and want it painlessly dual-pathed into Unreal Engine 5 **without losing the bare-browser playable**, this is the recipe.

Forged on **Occult Penthouse** (Horror Jam → Rosebud/Three → Claude structure → Grok Build expansion → UE5 C++ dual-path, through v4.09 articulation).  
© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**

| Quick jumps | |
|-------------|--|
| Start a new port tomorrow | [90-minute bare playable](#90-minute-bare-playable) |
| Folder layout to copy | [Canonical project skeleton](#canonical-project-skeleton) |
| What not to do | [Anti-patterns](#anti-patterns-learned-the-hard-way) |
| itch zip that actually works | [Ship HTML without tears](#ship-html-without-tears) |
| Web module → UE type | [System map cheat sheet](#system-map-cheat-sheet) |

**Also lives at:**  
`D:\DPS Unreal Engine Projects\WEB_TO_UE5_MODERNIZATION_PLAYBOOK.md`  
(same file — parent-folder landing pad for every DPS Unreal port.)

---

## The one sentence

> **Keep a full static web client that always boots on page load; grow UE5 as the same design language with richer pillars; never subtract systems, IDs, or verbs; ship itch as HTML zip with forward-slash paths.**

UE5 does **not** produce a Unity-WebGL-style offline binary for itch. Pixel Streaming needs a live GPU host. So “play on itch today” = **static client**. “Showcase UE5” = editor / packaged host / optional stream. Dual-path is not a compromise — it is the only honest architecture.

**The third floor is later.** Electron / Steam is the *same* `live/`
folder in a desktop window (`ELECTRON_DESKTOP_PLAYBOOK`). It is not a
reason to start a second art pipeline. Polyasset writes the web twins
and the UE5 staging; the EXE inherits floor 1 for free.

### Polyasset on a dual-path port

```powershell
cd "D:\DPS Polyasset UE5 Tool"
.\tools\polyasset.ps1 suggest --path "<game>"
.\tools\polyasset.ps1 convert --path "<game>" --graft    # floor 1, if blessed
.\tools\polyasset.ps1 bridge  --path "<game>"            # floor 2
.\tools\polyasset.ps1 bridge  --path "<game>" --dry-run
```

- **Web** stays design authority for content. `export_bridge.mjs` still
  owns Mounts/Planes/Enemies CSVs.
- **Bridge IDs** for art/audio are `pa_still_*` / `pa_sound_*`. Do not
  rename them mid-port.
- **ImportStaging/Polyasset/Art|Audio** is what the editor Python
  (`Scripts/import_polyasset.py`) imports into `/Game/Imported/Polyasset/`.
  Run that *inside* UE, never from this CLI.
- If `ItchWeb/static` is a separate tree from `live/`, `bridge` mirrors
  `live/polyasset/` across.
- House formats (DOI/TLD/DOA/GLD) are optional showcase. The PNG/WAV
  twin is what UE imports and what Electron plays if a decoder misses.
- **From nothing.** `polyasset create` / `invent` author a house or
  retro file from a seed. Do not invent a PNG first so you have
  something to encode. Stage the twin with `bridge` the same as any
  other still. Doctrine: `POLYASSET_PLAYBOOK` §Create / invent.

---

## Why ports fail (and how this avoids it)

| Failure mode | Fix used here |
|--------------|----------------|
| “Port to UE5” means rewrite and ship a smaller game | **Feature loss = none intended.** Archive full web under `Reference/WebSource/`. |
| Stable progress breaks when names change | **Stable IDs** for rooms, interactables, abilities, codex, enemies, saves. |
| itch zip 404s all CSS/JS | Package with **forward-slash** zip entries (not PowerShell `Compress-Archive` alone). |
| UE-only features block web ship | **Tag** Niagara / Lumen / MetaSounds / flipbooks; approximate on web; never gate core loop on them. |
| Agents delete “legacy” systems | **Additive philosophy** in AGENTS.md; subtraction is a *user* decision only. |
| Version chaos | Single `VERSION` / `OCCULT_*_VERSION` bumped `0.01 × magnitude`; mirror in config + export-metadata. |
| Asset origin unknown at jam time | **Provenance in `docs/` only** (Asset Origin Catalog). On splash/title: **short dry credits**, never a methodology lecture — see **`SPLASH_AND_CREDITS_PLAYBOOK.md`**. |
| Static art never moves; UE looks alive, web looks dead | **Articulation / showcase modules** on web that map 1:1 to UE tags (flipbook, Niagara secondary, door swings). |

---

## Canonical project skeleton

Copy this shape for every new DPS port. Names can change; **roles** should not.

```
D:\DPS Unreal Engine Projects\DPS_<GameName>\DPS_<GameName>\
├── AGENTS.md                          # Agent entry: philosophy, start-here, dual-path
├── AURA_READ_ME_FIRST.md              # Living handoff + Session Log (Aura / Grok)
├── Docs/
│   ├── WEB_TO_UE5_MODERNIZATION_PLAYBOOK.md  # this playbook (or symlink/copy)
│   ├── AURA_BREADCRUMBS.md            # what-goes-where ledger [AURA-BRIDGE lines]
│   ├── ue5_mapping.md                 # web file → UE type map for THIS game
│   ├── ITCH_WEB_SHIP.md               # upload rules
│   ├── PORT_MANIFEST.json             # source path, transferred lists, systemsPorted
│   └── export-metadata.json           # version stamps for jam runners
├── ItchWeb/                           # what itch actually hosts
│   ├── index.html                     # shell (boot static; optional stream)
│   ├── config.json                    # version, streamUrl, notes
│   └── static/                        # FULL playable client (always works offline)
│       ├── main.js                    # VERSION, loop, input, progression
│       ├── world.js / scenes…         # layout, interactables, enemies
│       ├── audio.js                   # dual-layer banks OK
│       ├── combat_fx.js / articulation.js / …
│       ├── assets/                    # art + audio (no CDN required for play)
│       └── vendor/                    # three.js / phaser offline copies
├── Reference/WebSource/               # frozen original (or early port) — DO NOT DELETE
├── Source/DPS_<GameName>/             # C++ modules (live design authority for UE)
│   ├── Public/Core/                   # GameMode, GameState, GameInstance, Types
│   ├── Public/Systems/                # Audio, Quest, Codex, Showcase, …
│   ├── Public/Interactables/
│   ├── Public/Combat/ or Character/
│   └── Private/...
├── Content/<GameName>/
│   ├── Bridge/                        # JSON + CSV data tables (room modules, bestiary…)
│   └── ImportStaging/                 # Art/, Audio/, Generated/ for editor import
├── Scripts/
│   ├── Itch/package-itch-web.ps1      # forward-slash zip → Dist/itch + parent publish
│   ├── Itch/sync-static-assets.ps1
│   └── import_level.py                # editor spawn from bridge
└── Dist/itch/                         # staged zip output
```

**Phaser note:** if the source is Phaser 2/3 2D, `ItchWeb/static` can stay Phaser. UE still gets C++/BP systems + DataTables. You do **not** have to rewrite the web client in Three.js to dual-path. Occult happened to be Three.js; the playbook is engine-agnostic on the web side.

---

## Philosophy (tattoo these)

1. **Additive only.** Prefer new modules, new codex wings, new showcase tags. Never “clean away” a verb the player once had unless Douglas says so.
2. **Stable IDs.** `weapon_trowel`, `scry_shower`, `enemy_archon_projection` outlive renames of display strings.
3. **Dual path forever.** Static HTML = default ship. UE5 = editor + optional Pixel Stream. Same loop, same IDs.
4. **Web approximates; UE performs.** Canvas flipbooks ≈ PaperFlipbook; WebAudio pan ≈ NaturalSound; procedural silhouettes ≈ Niagara. Document the mapping; don’t block ship on the fat path.
5. **Version = `0.01 × magnitude`.** One constant in the web client; mirror in `config.json` / C++ types / export-metadata.
6. **Breadcrumb every bridge.** One `[AURA-BRIDGE vX.Y-NAME]` line in `AURA_BREADCRUMBS.md` in the same session you ship a web↔UE change.
7. **Feature loss: none intended.** `PORT_MANIFEST.json` lists what transferred; parity questions go to `Reference/WebSource/`.

---

## 90-minute bare playable

Goal: **something boots on itch and something opens in UE** with shared IDs. Polish later.

### Minute 0–15 — Inventory the old game

From the Phaser/web folder, list without rewriting:

| Bucket | Examples | Capture as |
|--------|----------|------------|
| Core loop | explore / shoot / match-3 / ritual | one paragraph + win/lose |
| Player verbs | move, interact, attack, inventory | stable ability IDs |
| Content tables | items, enemies, rooms, dialogue | JSON/CSV draft |
| Soft state | score, day, flags, unlocks | run-state fields |
| Assets | sprites, SFX, music | provenance notes |
| Tech debt | CDN three, broken paths, missing vendor | fix list for static ship |

Write `Docs/PORT_MANIFEST.json` with `"source"`, `"destination"`, `"philosophy": "additive"`.

### Minute 15–35 — Freeze + dual folders

1. Copy the entire playable web tree → `ItchWeb/static/` (or keep Phaser project as static root).
2. Copy again → `Reference/WebSource/` (immutable archive).
3. Vendor engines offline (`vendor/three` or `vendor/phaser`) — **no CDN required for play**.
4. Fix paths to **relative, forward slash, case-stable** (`assets/generated` lowercase).
5. Add `const VERSION = '0.01'` (or keep existing) and a visible build note.

### Minute 35–55 — Minimal UE shell

1. Create UE5 C++ project `DPS_<GameName>` (or blank + add module).
2. Add thin types first:
   - `F<Game>RunState` (sets, floats, flags mirroring web state)
   - `A<Game>GameMode` / `GameState` / `GameInstance`
   - One `A<Game>Interactable` with `FName Id`, `FName Kind`
   - One subsystem stub: Audio or Quest
3. `Content/<Game>/Bridge/level_manifest.json` (or rooms.json) with spawn + first 5 interactable IDs matching web.
4. `Docs/ue5_mapping.md` one-pager: each web file → UE type.

### Minute 55–75 — Bridge + package script

1. Copy Occult’s `Scripts/Itch/package-itch-web.ps1` pattern (forward-slash zip).
2. `Docs/ITCH_WEB_SHIP.md`: Kind HTML, index at zip root, Ctrl+F5.
3. `AGENTS.md` + `AURA_READ_ME_FIRST.md` Session Log entry #1.
4. Package once; open zip; confirm `index.html` at root and no `\` in entry names.

### Minute 75–90 — Prove both paths

| Path | Proof |
|------|--------|
| Web | Open `ItchWeb/index.html` or static entry — title → start → one interact |
| UE | PIE or compile: GameMode loads, one interactable TargetPoint/BP spawns from bridge |
| IDs | Same `id` string on web interactable and bridge row |

You now have a **bare modernized dual-path**. Everything else is additive expansion.

---

## System map cheat sheet

Map web modules to UE once per game; keep the table in `Docs/ue5_mapping.md`.

| Web (typical) | UE5 home | Notes |
|---------------|----------|--------|
| `main.js` state + loop | GameMode / GameState / PlayerController | Run state struct mirrors Sets |
| `world.js` / scene files | WorldSubsystem + level modules + Actors | Colliders → blocking volumes |
| Interact `kind` switch | `AInteractable` hierarchy or Kind enum + dispatch | **Stable kind strings** |
| Codex / journal | DataTable / Primary DataAsset + CodexSubsystem | Unlock by FName |
| Audio director | AudioDirector subsystem + MetaSounds soft paths | Dual-layer: keep original bank |
| Combat / weapons | Character + Enemy actors + UI weapon widget | Web canvas ≈ FP montage later |
| Minigames | Widget + MinigameComponent | Same fail/backlash numbers |
| Saves / high scores | SaveGame + GameInstance | Slot names player-facing |
| Difficulty | DifficultySubsystem + score multiplier glyphs | Persist preference |
| Traps / gauntlets | TrapSubsystem + volumes | Ability-gated like secrets |
| Procedural PRNG / score | Shared `.c` kernel native in UE **or** pure C++ port of JS | Prefer one source of truth |
| Showcase (Lumen, Niagara…) | `UE5Showcase` subsystem + feature enum | Soft paths; fail soft |
| Articulation / VFX | PaperFlipbook, Niagara, Sequencer tags | Web module names the gaits |
| Pixel Streaming | Optional shell attach | Never required for static ship |

### Coordinate convention (3D web → UE)

If source is Three.js-style Y-up meters:

```
UE cm:  X_ue = x_m * 100
        Y_ue = z_m * 100   // forward
        Z_ue = y_m * 100   // up
```

Document your convention once in `ue5_mapping.md`. 2D Phaser ports often skip world mesh import and rebuild levels in UE from room data only.

---

## Stable ID discipline

**Do**

- IDs: `snake_case`, durable, never reuse for a different meaning.
- Gates: `requiredAbility`, `requiredTechnique`, `reveal` keys as strings shared web/UE.
- Completed flags: `state.completed.has('scry_shower')` ↔ `GS->MarkCompleted("scry_shower")`.
- Codex: one id → title/body; wings unlock *arrays* of ids (additive clusters).

**Don’t**

- Rename an id because the display name got funnier.
- Encode progress only in mesh visibility without a flag.
- Ship two different strings for the same gate on web vs C++.

---

## Dual-path audio (keep the old bank)

Pattern that survived Occult:

1. **Foundation bank** (Rosebud / jam / original) — **never discarded**.
2. **Enhanced bank** — new one-shots layered on top; same cue names where possible.
3. **Music beds** — optional third layer; MP3 for web size, WAV for UE import.
   **2026-10-22.** The played web bed is a Vorbis `.ogg` from `polyitch -opus`, music and SFX both. The Electron exe plays the 96 kbps `.opus` of the same master. UE import still takes the master (WAV when that is the bank). Masters stay. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.
4. Web: `AudioDirector` with dual buffers / fallbacks.
5. UE: `U…AudioDirector` + room acoustic profiles + MetaSound soft paths + spatial attenuation.
6. Document provenance in **`docs/`** (Asset Origin Catalog). On-glass credits stay short and dry — **not** a splash catalog. See **`SPLASH_AND_CREDITS_PLAYBOOK.md`**.

Rule: **new audio is additive layering**, not a replace-and-delete of the jam soul.

---

## Making static things move (articulation lesson)

Old web jams look dead next to UE marketing. Fix on **both** sides:

| Layer | Web | UE5 |
|-------|-----|-----|
| Enemies | Canvas flipbook / gait from silhouette or sprite sheet | PaperFlipbook / AnimBP / Control Rig |
| Secondary FX | Overlay particles on canvas | Niagara (ink, dust, ribbons) |
| Interactables | Per-`kind` hover/spin/pulse | Timeline / rotating components |
| Doors / unlocks | Swing + fade; `pulseEvent` | Sequencer + MetaSound latch |
| Weapons | Canvas idle breath + swipe montage | FP AnimMontage + trail Niagara |
| Showcase docs | Splash “UE5 Articulation/Audio Showcase” | `GetShowcaseBlurb()` + feature enum |

Infer motion from **what the asset already is** (film frame → flicker; blob → ooze; wheel → spin). Name the gait in data so Aura can bind systems without re-deriving intent.

---

## Ship HTML without tears

### itch settings

- **Kind of project:** HTML  
- Zip has **`index.html` at archive root**  
- Prefer landscape / fullscreen allowed  

### Zip rules (critical)

PowerShell `Compress-Archive` alone can embed **backslashes** → Linux itch CDN 404s every asset.

Use a packager that:

1. Stages `ItchWeb` → `Dist/itch/_stage`
2. Creates zip entries with **`/` only**
3. Forces `assets/generated/` lowercase if needed
4. Publishes `Occult_Penthouse_vX.YY_itch_html.zip` (or your title) to a known parent folder

After upload: **Ctrl+F5** (hard refresh).

### Budget

- Stay aware of itch file-count soft limits (~1000). Lean art; regenerate procedurals from tools, don’t duplicate masters.

---

## Agent / Aura / Grok handoff (smooth multi-tool)

| File | Owner use |
|------|-----------|
| `AURA_READ_ME_FIRST.md` | Session Log: newest entry = “start here next time” |
| `AGENTS.md` | Philosophy, controls, dual-path, do-not-delete |
| `Docs/AURA_BREADCRUMBS.md` | Bridge ledger lines every web↔UE change |
| `Docs/ue5_mapping.md` | Per-game type map |
| `Docs/PORT_MANIFEST.json` | Source archive path + transferred inventory |
| `Reference/WebSource/` | Parity oracle |

**Session Log entry template:**

```markdown
### YYYY-MM-DD — vX.YY — short title
- **What:** …
- **Web:** files / VERSION
- **UE:** classes / bridge JSON
- **Ship:** zip name
- **Next:** one concrete step for Aura/Grok
```

---

## Expansion waves (after bare playable)

Add in this order so the game stays playable every night:

1. **Verbs** — all interact kinds dispatch on both paths  
2. **Progression** — XP, gates, abilities, day/phase  
3. **Content tables** — codex, enemies, rooms via Bridge JSON  
4. **Feel** — combat feedback, articulation, audio dual-layer  
5. **Showcase pillars** — UE-only tags + web approximations + splash docs  
6. **Narrative polish** — journal, cutscenes, difficulty glyphs  
7. **Optional stream** — Pixel Streaming URL in config; static still default  

Version bumps: small systems +0.01–0.05; deep infusions (audio showcase, articulation) +0.05–0.10; layout/port magnitude larger.

---

## Shared logic kernel (optional but golden)

When score/PRNG must match exactly:

1. Extract pure C functions (`omen_kernel.c` style).
2. Web: compile WASM **or** keep identical JS fallback.  
3. UE: compile the **same `.c`** into the game module (Unreal is not a WASM host by default).  
4. Test harness: N samples must match bit-for-bit.

If parity is soft (most jams), port formulas to C++ by hand and document differences.

---

## Checklist: “Is this port healthy?”

- [ ] Static client boots with **no** network and **no** UE host  
- [ ] `Reference/WebSource` (or original path in PORT_MANIFEST) still complete  
- [ ] Every interactable/enemy/codex id stable across web + Bridge + C++  
- [ ] VERSION visible in UI; zip name matches  
- [ ] Zip: forward slashes, index at root, vendor offline  
- [ ] Additive: last week’s verb still exists  
- [ ] UE showcase features tagged, not required for win  
- [ ] Asset origin known in **Docs** (not a splash process catalog); on-glass credits = short dry template per **SPLASH_AND_CREDITS_PLAYBOOK**  

- [ ] Session Log updated this session  
- [ ] One breadcrumb line if bridge changed  
- [ ] If art moved this sitting: `polyasset bridge` written (or `--dry-run` shown)  
- [ ] Electron, if any, still points at `live/` — no forked `desktop/assets`  

---

## Anti-patterns (learned the hard way)

1. **Deleting Rosebud/jam audio** when adding a “better” bank — layer instead.  
2. **Rewriting the whole web client in UE widgets only** — then itch has nothing to play.  
3. **Using `Compress-Archive` as the only ship step** — path separators.  
4. **CDN-only Three/Phaser** — jam judges offline or blocked CDNs = black screen.  
5. **Rebuilding enemy textures every rAF** — cache flipbook frames; dirty on state change.  
6. **Soft UI (codex/journal) eating combat keys** — combat priority under threat.  
7. **Renaming IDs mid-port** — saves and gates die.  
8. **Feature-gated “real” game only in stream** — stream is optional sauce.  
9. **Methodology dump on splash/attract** — influence shopping lists, “remounted / design energy / non-infringing / DNA / no asset rips.” Jam runners get a short credit; process stays in docs. (**SPLASH_AND_CREDITS_PLAYBOOK**.)  

9. **Hand-editing procedural generated assets** — regenerate from tools; edit the generator.  
10. **Silent subtraction during “cleanup”** — forbidden without explicit user order.

---

## Copy-paste: minimal `config.json` (ItchWeb)

```json
{
  "title": "Your Game Title",
  "version": "0.01",
  "copyright": "© 2026 Douglas P. Stoothoff",
  "mode": "static-first",
  "streamUrl": "",
  "notes": "v0.01 dual-path scaffold from WEB_TO_UE5 playbook"
}
```

## Copy-paste: minimal Bridge interactable

```json
{
  "id": "pickup_key_alpha",
  "name": "Alpha Key",
  "kind": "pickup",
  "position": [0, 1, 2],
  "prompt": "A key that opens something fair."
}
```

Same `id` / `kind` / meaning on web.

## Copy-paste: package script intent

```text
Stage ItchWeb → Dist/itch/_stage
Zip with System.IO.Compression, entry names use /
Publish to parent Unreal projects folder as <Title>_vX.YY_itch_html.zip
Verify: zero backslash entries, index.html present
```

(Steal Occult’s `Scripts/Itch/package-itch-web.ps1` and rename paths.)

---

## Phaser-specific notes

| Phaser reality | Dual-path move |
|----------------|----------------|
| Scene list + registry | RunState + QuestSubsystem |
| Arcade physics bodies | CharacterMovement / simple overlap volumes |
| Tilemaps | PaperTileMap **or** rebuild in UE from exported layer JSON |
| `this.load.atlas` | ImportStaging sprites → Paper2D / UMG / flipbooks |
| Particle emitter zones | Niagara systems tagged per room |
| Mobile touch | Enhanced Input contexts; web keeps touch if it had it |

You can leave Phaser as the **static ship forever** while UE becomes the “album edition.” That is a valid end state, not a failure.

---

## Where Occult proved each lesson

| Lesson | Occult artifact |
|--------|-----------------|
| Dual-path itch | `ItchWeb/` + `Docs/ITCH_WEB_SHIP.md` |
| Additive expansion | lore wings, traps, veils, bestiary, music beds, articulation |
| Bridge data | `Content/OccultPenthouse/Bridge/*` |
| Showcase tags | `UOccultUE5Showcase`, audio + articulation blurbs |
| Shared kernel idea | `omen_kernel.c` / wasm + native |
| Articulation | `ItchWeb/static/articulation.js` v4.09 |
| Forward-slash zip | `Scripts/Itch/package-itch-web.ps1` |
| Handoff | `AURA_READ_ME_FIRST.md`, `Docs/AURA_BREADCRUMBS.md` |
| Source freeze | `Reference/WebSource/`, `PORT_MANIFEST.json` |

---

## Returning after months away

1. Open **`D:\DPS Unreal Engine Projects\WEB_TO_UE5_MODERNIZATION_PLAYBOOK.md`** (this file).  
2. Open the **target jam** under `D:\DPS Phaser Projects\…`.  
3. Create `D:\DPS Unreal Engine Projects\DPS_<Name>\…` skeleton.  
4. Run **[90-minute bare playable](#90-minute-bare-playable)**.  
5. Only then expand content — always additive, always static-first.

That’s the whole trick: **bare dual-path first, soul never deleted, UE5 as showcase of the same game.**

---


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


- **2026-08-12 — three zip designations, third only when needed.**
  `-itch.zip` = lean HTML playable. `_FULL.zip` = source-included HTML
  (≤ ~1000). `_ARCHIVE_FULL.zip` = in-excess dumps, not Kind=HTML.
  If FULL already holds the complete tree, ship two zips. Doctrine:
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
  Audio bytes are not that convert. `polyitch -opus` writes a Vorbis
  `.ogg` of every played master (music and SFX) into the itch zips, and
  a 96 kbps `.opus` of the same master into the Electron exe. Masters
  stay. Opus is not an itch file. Doctrine:
  `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.

- **2026-08-13 — three floors (web · UE5 · Electron).**
  Web is the ship. UE5 is the parallel native path (`polyasset bridge`
  → ImportStaging + Bridge CSVs). Electron/Steam is later and is the
  same `live/` folder. Do not fork assets for the EXE. Doctrine:
  `POLYASSET_PLAYBOOK` §The three floors · `ELECTRON_DESKTOP_PLAYBOOK`.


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

*End of playbook. When you improve the process on the next port, append a dated “Field note” section below rather than rewriting history.*

### Field notes

- **2026-07-18 (Occult v4.09):** Articulation director + dual-layer audio + family approach SFX showed that *feel* ports (motion, sound) should be modules with UE tag maps, not one-off hacks in `update()`. Prefer `articulation.js` / `audio.js` style isolation for the next jam.
- **2026-07-30 (Psionic Xybots / standing rule):** Do **not** put Asset Origin Catalog or influence methodology on splash. Short dry credits only. Full doctrine: `D:\DPS Phaser Projects\SPLASH_AND_CREDITS_PLAYBOOK.md`. Older “catalog on splash” guidance above is superseded.

## The stripped-project handoff (getting UE into a sandbox)

An AI runner cannot host Unreal. UBT needs the engine's headers, a .NET
host and a platform toolchain — tens of gigabytes that will never fit in a
container, and no amount of cleverness changes it. What the runner needs is
not the engine but the project's **identity**, and identity is about sixty
kilobytes.

### What to attach

Zip exactly this, from the project the human created in the editor:

```
<Project>.uproject                 engine association, module list, plugins
Config/DefaultEngine.ini           RHI, renderer features, redirects
Config/DefaultGame.ini             project id, CommonUI settings
Config/DefaultInput.ini            axis config baseline
Config/DefaultEditor.ini           (often empty; send it anyway)
Source/<Project>.Target.cs         build settings + include order version
Source/<Project>Editor.Target.cs   ditto for the editor target
Source/<Project>/<Project>.Build.cs module dependencies
Source/<Project>/<Project>.h/.cpp  the module implementation stub
```

Ten files. Under 100 KB. **Never attach** `Content/`, `Binaries/`,
`Intermediate/`, `Saved/`, `DerivedDataCache/`, or `.vs/` — they are large,
mostly binary, and carry no information the runner can act on.

### Why those ten files are sufficient

They pin every fact a payload must agree with, and getting any of them
wrong means a build failure with a confusing message:

| From | The runner learns |
|---|---|
| `.uproject` | Engine version (5.4 vs 5.8 changes real API), module name, enabled plugins |
| `*.Target.cs` | `BuildSettingsVersion`, `EngineIncludeOrderVersion` — these decide which deprecations bite |
| `*.Build.cs` | Existing dependencies, so additions are additive rather than a rewrite |
| `<Project>.h/.cpp` | The exact module name for `IMPLEMENT_PRIMARY_GAME_MODULE` and therefore the `<MODULE>_API` macro spelling |
| `DefaultEngine.ini` | RHI, Lumen/Substrate/VSM state, name redirects from the template |

The module name is the sharpest of these. A project called `Wyrm_Pac_III`
exports with `WYRM_PAC_III_API`; guess `WYRMPACIII_API` and every exported
class fails to link.

### What the runner sends back

A **merge payload**, never a replacement project: new `Public/` headers,
new `Private/` sources, a `.Build.cs` that adds dependencies to the ones
already there, and a `.uproject` that adds plugins while preserving the
project id. Plus a README that states the three manual steps (generate
project files, build editor target, set the GameMode override) and nothing
else.

### The stands-alone rule

The payload must run with **zero authored assets**. No `.umap`, no
material, no imported texture, no Blueprint, no input asset. Concretely:

- **Rendering:** Instanced Static Meshes over `/Engine/BasicShapes`, with
  dynamic material instances for colour. A Niagara path may exist, but only
  behind a null check — assigning the system is an upgrade, never a
  requirement.
- **Input:** construct the `UInputMappingContext` and `UInputAction` in C++
  at `BeginPlay` and map keys with `MapKey` plus `UInputModifierNegate` /
  `UInputModifierSwizzleAxis`. Nobody should have to author an IMC to test
  whether WASD works.
- **World:** generate it. A procedural level in C++ means any empty map is a
  valid starting point.
- **HUD:** `AHUD::DrawHUD` with canvas text beats a UMG widget nobody has
  built yet.

This rule is what makes the handoff *agentic*: the next runner opens the
project and plays the game, rather than opening the project and reading a
list of things to make first.

### The UBT substitute

Since the compiler cannot run, lint for the errors it would raise. A
two-hundred-line static checker catches the whole class of first-compile
killers:

1. `.generated.h` must be the **last** include in any header with reflected
   types — and must be present if there are any, absent if there are none.
2. Every `UCLASS`/`USTRUCT`/`UINTERFACE` needs `GENERATED_BODY()`.
3. `#pragma once` in every header.
4. Exported types in `Public/` carry the `<MODULE>_API` macro.
5. Anything bound with `AddDynamic` must be declared `UFUNCTION()`.
6. Raw `UObject*` in a `UPROPERTY` should be `TObjectPtr`.

Run it before shipping the payload, and compile the C kernel natively with
gcc in the same pass. Both are cheap; both catch things that would
otherwise cost a round trip through a human's machine.

**State the caveat plainly in the delivery.** The lint stands in for UHT's
rejections, not for the compiler's. A first pass of ordinary compile fixes
on the real machine is normal and should be predicted, not apologised for.

---
## You do not need the blank project

The chapter above tells a human which ten files to send. This one retires
that request: **those ten files are derivable from three facts** — project
name, engine version, and (implicitly) module name. Everything the editor
writes into a blank C++ project is template text with three substitutions.

This was not assumed, it was **measured**. `tools/ue5/new_ue_project.py`
generates the set from `--name Wyrm_Pac_III --engine 5.8 --modeling`, and
diffed against the real editor-created project it reports **7/7 identical**
on every file whose content is not a random GUID:

```
  ok  Wyrm_Pac_III.uproject
  ok  Source/Wyrm_Pac_III.Target.cs
  ok  Source/Wyrm_Pac_IIIEditor.Target.cs
  ok  Source/Wyrm_Pac_III/Wyrm_Pac_III.Build.cs
  ok  Source/Wyrm_Pac_III/Wyrm_Pac_III.h
  ok  Source/Wyrm_Pac_III/Wyrm_Pac_III.cpp
  ok  Config/DefaultGame.ini            (ProjectID normalised)
  VERIFY OK
```

### The three substitutions

| Input | Derives |
|---|---|
| **Name** | `.uproject` module entry, both `*.Target.cs` class names, `.Build.cs` class name, `IMPLEMENT_PRIMARY_GAME_MODULE`, the name redirects in `DefaultEngine.ini`, and — the sharp one — the export macro: `Wyrm_Pac_III` → **`WYRM_PAC_III_API`**, never `WYRMPACIII_API` |
| **Engine version** | `EngineAssociation`, `EngineIncludeOrderVersion.Unreal<M>_<m>`, and `BuildSettingsVersion` (V7 for 5.6+, V5 for 5.3–5.5, V2 before) |
| **Plugin list** | `.uproject` plugins; `ModelingToolsEditorMode` with an `Editor` allow-list is what the editor's own template adds |

`ProjectID` is a fresh GUID and genuinely arbitrary. If you are merging into
a project that already exists, carry the human's across; if you are
originating, generate one.

### What this changes about the workflow

Old: *"Make a blank C++ project, zip these ten files, send them."*
New: *"What is it called and which engine?"* — and if the human already has
a project, they send the set anyway and the runner **verifies against it**
rather than guessing. Same generator, two directions:

```
# originate
python3 new_ue_project.py --name My_Game --engine 5.8 --modeling \
        --plugins Niagara EnhancedInput --c-standard C99 --cpp-standard Cpp20

# validate an existing one (catches version drift and macro spelling)
python3 new_ue_project.py --name My_Game --engine 5.8 --modeling \
        --verify-against /path/to/their/project
```

The verify direction is worth as much as the originate direction: it is how
you discover that the human is on 5.8 while your payload assumed 5.4, before
the mismatch becomes a compile error nobody can read.

### The standing answer to "but you don't have UBT"

**Never open with it.** It is true and useless, and it converts a solvable
task into a refusal wearing candour's coat. The sequence is:

1. **Establish identity.** Generate the skeleton, or accept and verify the
   human's ten files.
2. **Write the payload.** Full module, merge-shaped, obeying the
   stands-alone rule so it runs with no authored asset.
3. **Run the substitutes you actually have.** Compile the C kernel with
   gcc. Run the static UHT lint. Run kernel↔twin parity. These are not
   consolation prizes — on this project the lint caught `USwizzleAxis`
   (the real class is `UInputModifierSwizzleAxis`) and a `USaveGame` used
   without its header, both of which would have cost a round trip.
4. **State the caveat once, at the end, in the delivery note:** UBT has not
   run; expect ordinary first-compile fixes. Predicted, not apologised for.

A runner that follows those four steps has done the whole job except the
part that requires a hundred gigabytes of engine — and has done it in a way
that lets the next agent, on a real machine, go straight to compiling.

---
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


---

## AURA EDITOR LANE (added v6.63 session, 2026-08-06)

The classic conversion lane is unchanged and remains the ship of record:
the UE5 module obeys the STANDS-ALONE RULE (zero authored assets -- no
.umap, no materials, no imported meshes; Bridge JSON + procedural only),
and every release ships from the live tree via package_zips.py.

What is NEW: Aura (the in-editor agent) can generate real 3D assets
directly inside an open Unreal editor -- text-to-mesh StaticMeshes with
PBR materials, textures, audio -- and verify them with in-editor
screenshots and PIE. That capability is a THIRD source of art the classic
lane never had (first-party procedural, vendor, now generated).

EASING-IN RULES (so the two lanes never fight):

1. Generated assets live in the EDITOR PROJECT ONLY (/Game/AuraModelGen/...)
   and are never referenced by the code module. The stands-alone rule
   holds: dropping the module into an empty project must still work.
2. A generated asset is REFERENCE MATERIAL first: scale checks, silhouette
   studies for the procedural builders (e.g. does the voxel lattice tower
   read like the generated 46 m one from 300 m out?).
3. FUTURE GAMES may promote generated assets to authored content -- when a
   game is born UE-first, the Aura lane is the asset pipeline, and the
   playbook rule flips: the module may reference /Game content, and the
   web build becomes the derived target (or is dropped).
4. Provenance still applies (GEODATA_PROVENANCE ranks): a generated mesh
   is a GUESS unless checked against survey/testimony. Label confidence.
5. Session hygiene unchanged: generation is GPU/RAM-light but editor work
   competes with packaging -- one package alone, still law.

First assets parked under this lane (Glacier Aid Call editor project,
2026-08-06): SM_GAC_Ambulance_TypeIII (6.7 m), SM_GAC_Car_1970s_Sedan,
SM_GAC_Car_1990s_Aero, SM_GAC_Helicopter_EMS (13 m),
SM_GAC_LatticeTower_500kV (46 m BPA class).

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked. Before that trim, `polyitch -opus` writes the played twin: Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe, masters kept. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.

## Gemini production relay

Use the shared D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md together with this project's local rules. Gemini can contribute synthesis, art generation, implementation, tests and review wherever the active host supports them; Astra, Claude, Grok and Gemini have overlapping strengths, so judge work by code, runtime evidence and receipts rather than fixed roles or personality claims. For UE5, call UBT complete only with a fresh current-source build and matching receipt; preserve the web consumer and asset provenance.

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

<!-- HARVEST 2026-10-27 (Damnatio Memoriae): sections below existed only in sibling copies; unioned so no layer is lost. -->

## THE REALITY CHECK (see POLYASSET_PLAYBOOK §The reality check)

Any project with more than one setting — several eras, several planes, a hub and
theatres — must declare where and when each prop, backdrop and character belongs,
**with a sentence saying why**, and must enforce it in two lanes: one over the
rule table, one over the live built artefact.

This is specifically an LLM-assisted failure mode: a model adding a new prop is
working on the thing in front of it and has no way to notice that a file three
directories away now contradicts it. Anjin Bay shipped eighty versions with its
1946 opening standing in 1600 Japan. Keep the broken scene as a fixture forever.

`polyasset realitycheck --path <game>` scaffolds it.

### The exception: authored jumble

A jam brief sometimes says, in so many words, **be weird**. Anachronism is then
the deliverable, not the defect — and a checker that cannot tell an authored
anachronism from an accidental one is worse than no checker at all, because it
either blocks the good one or gets switched off. A switched-off checker is
exactly how the original conflation survived eighty versions.

So the rule is not *no anachronism*. The rule is **no UNSIGNED anachronism**.
Two ways to sign one:

* **MODE.** If the whole game is meant to be a jumble, set the rule table's
  `MODE` to `'jumble'`. The check still runs and still names every collision,
  but the lanes print them as a *manifest of intentional weirdness* rather than
  failing the release. You still get to see the torii on the Tagus — you just
  chose it, and you can see the list of what you chose.
* **DELIBERATE.** If the game is otherwise coherent and ONE thing is meant to be
  wrong — a vision, a bleed, a haunting, one glorious brief-mandated gag —
  declare that exact combination in the `DELIBERATE` list with a reason.
  Anything not on the list is still a bug.

The reason field is not decoration. An exemption without one is
indistinguishable from the bug it exempts, six months later.



**Sneaky legacy for future you.**  
When you open any old DPS web jam (Phaser 2/3, Three.js, canvas, Rosebud seed, half-broken itch HTML) and want it painlessly dual-pathed into Unreal Engine 5 **without losing the bare-browser playable**, this is the recipe.

Forged on **Occult Penthouse** (Horror Jam → Rosebud/Three → Claude structure → Grok Build expansion → UE5 C++ dual-path, through v4.09 articulation).  
© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**

| Quick jumps | |
|-------------|--|
| Start a new port tomorrow | [90-minute bare playable](#90-minute-bare-playable) |
| Folder layout to copy | [Canonical project skeleton](#canonical-project-skeleton) |
| What not to do | [Anti-patterns](#anti-patterns-learned-the-hard-way) |
| itch zip that actually works | [Ship HTML without tears](#ship-html-without-tears) |
| Web module → UE type | [System map cheat sheet](#system-map-cheat-sheet) |

**Also lives at:**  
`D:\DPS Unreal Engine Projects\WEB_TO_UE5_MODERNIZATION_PLAYBOOK.md`  
(same file — parent-folder landing pad for every DPS Unreal port.)

---

## Vite web trunk (when the source is a browser game)

For a new or actively maintained JavaScript web client, use Vite as the development/build layer before the UE5 conversion lane. Vite owns local iteration, dependency bundling, and production emission to a static `dist/` tree; it does not replace the itch client, Three.js/Phaser, the UE5 project, or the dual-path architecture.

The web proof is: `npm run build` succeeds, `dist/index.html` exists, asset URLs are relative, and the built tree runs without a network. For itch HTML zips, configure `base: './'` when needed and package the contents of `dist/` with `index.html` at archive root and forward-slash entries. Keep UE5 source/assets and generated editor output out of the web zip. The UE5 bridge consumes authored data and staged twins; it never depends on the Vite dev server.

When polyitch or polyasset is applicable, use the Vite production tree as their web input, preserve the JS fallback/twin, and keep optional Wasm/house-format work additive and fail-soft. Vite is the web trunk's build layer; UE5 remains the parallel native path.

---

## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Distinguish payload/static verification from a fresh native UBT pass; preserve web and native delivery paths.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.
## Standing rule: smoke tests are muted

Every automated smoke, probe, perf harness, screenshot run, and headless browser (Edge or Electron) launches muted **before the process starts**, with both `--mute-audio` and `--disable-audio-output` (Electron: `app.commandLine.appendSwitch` for each), unless the user explicitly asks for sound. That mute includes the game drone, the clear chime, and any system or phone beep: clicking Play in a harness must stay silent. The user may be asleep, in a meeting, or away from the machine. When a run needs audio verified, check it silently (audio graph and state assertions) and only unmute when asked. Tree-kill and the rest of the quiet-harness rule: `AGENTIC_SESSION_HYGIENE_PLAYBOOK` §THE QUIET-HARNESS RULE. (Wording Well v0.56.)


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

## Release follow-through contract (2026-09-29)

Follow [Release ownership and follow-through](RELEASE_FOLLOW_THROUGH.md): monitor through a final verdict, verify every required artifact and runtime receipt, report failures promptly, and track each chained version separately. A detached launcher returning a PID does not complete the task. If a hard limit forces handoff, state that completion remains unverified and record the exact recovery state.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.
## Probe before you balk (2026-07-21)

The oldest reflex in this document is *"an AI runner cannot host Unreal."*
True in a container. But the runner is frequently talking **through** a
container **to a real Windows machine** where the whole toolchain already
lives — and it should find out which world it is in before it narrates
limits. The rule now has a name and a script.

> **Never say "I can't compile" before `tools/env_probe.ps1` has run.**

`env_probe.ps1` is thirty lines of detection with no arguments. It reports:
Visual Studio instances (via `vswhere`) and their `cl.exe` / `vcvars64.bat`
paths; the GNU stack (`gcc/g++/gfortran/gdb/make/cmake`); `dotnet/node/
python/git`; and a one-line verdict. It also self-heals a stale `PATH` (a
freshly-spawned shell inherits the parent's pre-install `PATH`, so a
just-installed toolchain can look absent — the probe repairs it from the
WinGet Packages store before reporting).

### The toolchain reality, measured on Douglas's laptop

Not assumed — printed by the probe on 2026-07-21:

| Need | What's there | Notes |
|---|---|---|
| **MSVC C/C++** (UBT's compiler) | **VS 2022 Community** *and* **VS 2026 (v18) Community**, `cl.exe` 14.44 / 14.50 / 14.51 | UBT is a **local build**, not a missing capability |
| **GNU C/C++** (kernel + parity) | **MinGW-w64 GCC 16.1.0 (UCRT)**, installed via `winget BrechtSanders.WinLibs.POSIX.UCRT`, user-scope on C: | brought `g++`, **`gfortran` 16.1**, `gdb` 17.2, `make` 4.4.1, `cmake` 4.3 for free |
| **C# / F#** | **.NET 10** (`dotnet`) | covers the UBT Build/Target `.cs` and any gameplay-C# graft |
| **JS / tooling** | Node 22, Python 3.12, Git 2.52 | exporter, JS twin, UHT lint, skeleton generator |

**Which GNU languages to install:** the WinLibs GCC *is* the relevant GNU
set (C, C++, Fortran, binutils, gdb, make). `gccgo`/`gnat`(Ada)/`gdc`(D)
need a heavier distro and no DPS playbook urges them — skip. Graft-only
runtimes (`Rust`, `JDK`, `emscripten`, `Lua`, `Go`) are **on-demand, per
engine** from vol. 3, never pre-staged — they cost gigabytes and sit on the
UE5 critical path not at all. On a 130-GB-free disk that restraint is the
whole point.

### Installing GCC harmoniously with Windows 11

One line, no elevation, lands on C: under the user profile, persists to PATH:

```
winget install --id BrechtSanders.WinLibs.POSIX.UCRT --exact --scope user `
  --accept-package-agreements --accept-source-agreements --disable-interactivity
```

UCRT (not MSVCRT) because it is the modern Windows 11 C runtime. POSIX
threads because the kernel's `-lm` C99 math wants libm the ordinary way.

---

### Field note — 2026-07-21 (Pac Wyrm III v7.70, toolchain arc)

The sandbox reported "no C compiler," so the earlier session honestly logged
the kernel parity as *unrun*. On the real laptop the probe found two Visual
Studios and a one-line `winget` gave GCC 16.1; the parity battery then went
**green, 193 lines at 1e-9**, the exact number the metadata claimed. Lesson
banked: *the missing piece was never the toolchain — it was looking.* The
`env_probe.ps1` + the "step 0" above exist so the next runner looks first.


<!-- DPS:FAB-PLUGIN:2026-10-28 -->
## Fab plugin and UBT (pointer) — 2026-10-28
A port's `.uproject` keeps the engine's default plugins until UBT says otherwise. If UBT fails with a RulesError naming a Fab module (first seen as `FabToolset`, after a launcher update to UE 5.8 on 2026-10-28), switch Fab off in that project's `.uproject` (`"Plugins": [{ "Name": "Fab", "Enabled": false }]`) and log it. At every later UBT pass, try it back on, and keep it on if UBT passes. Ask the user (Douglas) first when the project uses Fab content, when the fix would touch the engine install every project shares, when it would change a shipped artifact, or when it would go across a batch of projects. Full rule: TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK §Fab switched off for UBT, and when to switch it back on.
