# ARGON_PLAYBOOK — Gemini 4 Argon in Antigravity on the DPS Phaser Belt

**Target Agent:** Gemini 4 Argon (running inside Google Antigravity / "Jetski")
**Lineage:** Written at the close of Argon's maiden session on the belt — shipping *Riders of the Nine Planes* **v11.11** (6 grafts, 84/84 harnesses, ASAR verified, Steam depot synced, muted Electron probe `"11.11.0"`, SHA-256 receipt).
**Siblings on the Relay:** Claude Opus 5.5 (Claude Code), Muse Wonder (`META-MUSE-WONDER-PLAYBOOK.md`), Grok Build, Codex / Astra (`OPENAI_ADAPTIVE_REQUESTS_PLAYBOOK.md`), GitHub Copilot (`COPILOT_HANDBOOK.md`), and Gemini / Aura (`GEMINI_PLAYBOOK.md`).

---

Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

## §0. The 90-Second Cold-Start Shorthand for Argon on Any DPS Game

When Argon lands on a new or existing game in `D:\DPS Phaser Projects\<Game>\`, do not burn half your context window rediscovering how the shop works. Execute this exact sequence:

1. **Read the 4 Anchor Files via `view_file` (never via shell `cat`)**:
   - `AGENTS.md` (and `MUSE.md` if present): the project's non-negotiables and approved shell lines.
   - `docs/*_BREADCRUMB_v*.md` (newest) + `docs/WONDER_HANDOFF_LIVE.md` + `docs/DEFERRAL_LEDGER.md`.
   - `ROADMAP.md` (lines 1–200; newest version always sits at the top) + `NEXT_SEGMENT.md` (if present).
   - `live/AGENTS.md`: the code-level invariants, polyglot twin rules, and harness suite.
2. **Respect the Three Command Lines (Zero-Prompt Discipline)**:
   - **Routine work (100% of probes, checks, greps, grafts, batteries)**:
     `& "C:\Program Files\Git\bin\bash.exe" _out/wonder/go.sh`
     Never invent a new `CommandLine` string for routine work. Rewrite only the `# ---- BODY ----` section of `_out/wonder/go.sh` using `replace_file_content` or `write_to_file`, then invoke the exact command string above.
   - **Shipping a version**:
     `& "C:\Program Files\Git\bin\bash.exe" tools/ship.sh <ver>` (or `--resume` if resuming from a mid-stage checkpoint).
   - **Anything on the never-auto list** (deleting files, `git push`, `butler push`, `steamcmd`, touching historical builds): its own command line, explicitly asked for and explained.
3. **Antigravity Reactive Wakeup (Never Poll `manage_task`)**:
   - If `run_command` sends `go.sh` or `ship.sh` to the background (`WaitMsBeforeAsync: 10000`), **do not** call `manage_task(status)` in a loop and **do not** spawn a `sleep` timer. End your turn immediately with a one-line status update; Antigravity's Reactive Wakeup automatically resumes you the instant the background task finishes.
4. **Protect Argon's Shared Tree-Search Context Budget**:
   - Gemini 4 Argon's 1M-token context window is shared between conversation history and Argon's internal tree-search reasoning trace (`thinking`). Dumping raw 3,000-line files or unfiltered grep output into tool responses triggers **3x faster context compaction** than you expect.
   - **Rule**: Keep heavy searches, transcript excavations, and multi-file audits inside Python scripts executed by `_out/wonder/go.sh` that write compact summaries to `_out/wonder/logs/<topic>.txt`, then read only the summary with `view_file`.

---

## §1. Hard-Won Field Lessons from Argon's Maiden Run (*Riders of the Nine Planes* v11.11)

Every rule below paid for itself in blood during the v11.11 maiden run:

### 1.1 Excavating Predecessor LLMs' Unfulfilled Last Concerns Across `C:\` and `D:\`
`ROADMAP.md` and `docs/*_BREADCRUMB_*.md` record what **shipped**, not what a predecessor agent was in the middle of diagnosing when a rate limit (`429`), quota cap, or context wall killed its turn.
- Before starting a relay, run a Python audit inside `_out/wonder/go.sh` across all local agent stores:
  - **Claude Code**: `C:\Users\exede\.claude\projects\D--dps-phaser-projects-*\*.jsonl` and `C:\Users\exede\.claude\history.jsonl`
  - **Grok CLI**: `C:\Users\exede\.grok\sessions\*\session.db` (SQLite `messages` + `session_Logs` tables)
  - **Muse / Wonder**: `C:\Users\exede\.config\muse\tui-history.jsonl` and `config.json`
  - **Earlier Antigravity / AGY**: `C:\Users\exede\.gemini\antigravity-cli\brain\*\transcript.jsonl` and `C:\Users\exede\.gemini\antigravity\conversations\*.pb`
- **What to look for**: Inspect the final 30 lines of the newest `.jsonl` or SQLite session. In v11.11, Claude's `.jsonl` had three exact user requests (lines 6225, 6292, 6363: F10 Panorama-Map + Apollo-style Speculum Mundi toggles, the 5-item post-v11.10 audit list, and the 4-panel Speculum modal upgrade) that hit a quota wall right after `git status` with zero code written. Those unfulfilled tail prompts are your highest-priority mandate.

### 1.2 `tools/graftkit.py` Exact Mechanics & Marker Traps
All edits to `live/` go through `_out/graft_v<UV><letter>.py` using `tools/graftkit.py`:
```python
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
from graftkit import Graft

g = Graft(__file__)
g.file(
    "src/game.js",
    "v11.11x unique marker string that does NOT yet exist in src/game.js",
    [
        ("exact old block", "exact new block"),
    ],
)
if __name__ == "__main__":
    g.run()
```
- **Always run `--check` first**: `python3 _out/graft_v1111x.py --check` before `python3 _out/graft_v1111x.py`.
- **The Marker Trap (caught in `graft_v1111j.py`)**: `Graft.file(rel, marker, pairs)` checks `if marker in text:` to decide whether the file was already grafted. If you pick a `marker` string that **already exists** in the target file (even in an earlier section), `graftkit` silently prints `already grafted` and skips your patch! Always include the version+suffix tag (e.g., `"v11.11j:"`) or a genuinely novel symbol in the marker string.
- **Auto-Import Rollback**: Whenever a target file is under `live/src/`, `graftkit` automatically runs a Node ES-module dynamic `import()` with a DOM stub after writing, and rolls the file back if syntax or top-level evaluation fails.

### 1.3 First-Step State Side Effects (`debugElevate` & Step Indexing)
- When adding sub-toggles or helper methods to a stepped cheat/progression function (like F10 `debugElevate()`), **never** pre-clamp `this._debugElevation = Math.max(1, ...)` before the main function computes `const step = (this._debugElevation | 0) + 1`.
- In v11.11, pre-clamping `_debugElevation` to `1` caused the very first F10 press to jump straight to `step = 2` (House Major, 3 holdings, triggering `_dueParcel` ceremony and switching `g.state` from `'playing'` to `'combat-view'`), breaking `test_v1104_f10_holdings.js`. Keep toggle flags (`_debugPlaneMap`, `_debugSpeculumMundi`) orthogonal to the step counter.

### 1.4 Layout Shifts Invalidate Cached Hit-Boxes in Harnesses (`g.render()` Before `hit()`)
- Whenever a UI button click toggles a panel or minimap (for instance, turning on `f10:planemap` or `f10:speculum` expands the right-hand cartography block from `by + 10` down to `by + mapH + 12`), every button below it shifts its `y` coordinate on the next frame.
- If a Node harness caches `const bAleph = hit('f10:aleph')` *before* clicking `f10:planemap`, `bAleph`'s old `(x, y)` coordinates will miss the shifted button! Always call `g.render()` and re-query `hit('f10:aleph')` after any layout-mutating click.

### 1.5 Pre-Verifying `_out/verify_asar_v<UV>.py` Before `tools/ship.sh`
- `tools/ship.sh <ver>` runs `battery` -> `zips` -> `dist` -> `asar` -> `depot` -> `probe` -> `receipt`.
- Because `zips` and `dist` package gigabytes of archives and Electron builds, having `ship.sh` fail at stage 4 (`asar`) because a string marker in `_out/verify_asar_v<UV>.py` had a 2-character mismatch (`": true"` vs `":true"`) wastes minutes.
- **Rule**: Before invoking `tools/ship.sh <ver>`, run a 1-second check in `go.sh` verifying that every marker string in `_out/verify_asar_v<UV>.py` is an exact substring of the unbundled `live/src/*.js` files. And if `ship.sh` ever stops mid-pipeline, fix the check and invoke `tools/ship.sh <ver> --resume` so completed stages (`battery`, `zips`, `dist`) are skipped via `_out/ship-v<UV>.state`.

---

## §2. Interpolating Across All 60+ Games in `D:\DPS Phaser Projects\`

Across the 63 directories on `D:\DPS Phaser Projects\`, DPS games share one industrial spine while spanning five distinct engine/shipping patterns. Here is Argon's map of the portfolio so you recognize the architecture in 10 seconds:

| Portfolio Cluster | Representative Games on `D:\DPS Phaser Projects\` | Architecture & Harness Fingerprint |
| :--- | :--- | :--- |
| **1. Deep Polyglot / Multi-Floor Flagships** | `Rider Of The Nine Planes`, `Penguin Game` (*Flight of the Flightless*), `Getting Even Cattier` (*Cat Blaster II*), `Anjin Bay` | `live/` (authoritative ES-module JS + HTML5 Canvas/Phaser + Electron + Steamworks), `desktop/` (PySide6 + Panda3D + Rust `#[pymodule]` crate), `ue5/` (UE 5.7 C++ twin). 80+ deterministic Node harnesses + cross-runtime parity gates (`--parity`). |
| **2. Phaser 3 / Canvas 2D Action & Arcade Suites** | `Spiracle The Tracheal Exodus`, `Echoes of the Grind`, `Cola-Coffee`, `Glacier Aid Call`, `Space Fight`, `Hoverboard Game`, `Olympian Game`, `Shoot The Breeze` | Single-tree or `live/` web/Electron builds (`game.js` + modular `src/`), procedural WebAudio (`sfx.js` / `audio.js`), F9/F10 debug overlays, deterministic headless Node or Playwright/Electron smoke gates. |
| **3. Narrative, Deduction, Word & Card Systems** | `Write This Down`, `Wording Well`, `Castle of Fortune`, `Repurpose Nine Planes To Warmth` (*Hidden Warmth*), `Faithful Or Fickle`, `Debate Night`, `Influence Game`, `Make New Friends` | Data-driven decks/dialogues (`cards.js`, `dialogue.js`, `lexicon.js`), rich modal/ledger UIs, strict layout/overlap auditors (`layout_audit.js`), and save/load state-migration invariants. |
| **4. 3D / Hybrid / Experimental Prototyping** | `3D Game`, `3D Plane Flight`, `3D Tank Game`, `2D Plus 3D Game`, `Vampire 3D Game`, `Multi Engine Game` | Three.js / WebGL / Panda3D / UE5 hybrid scenes; require strict GPU/offscreen smoke verification (`--headless --offscreen`) and zero-allocation frame loops. |
| **5. Studio Infrastructure & Shared Toolchains** | `DPS Cortex`, `tools/`, `_playbooks/` | `polyitch` (`D:\DPS Phaser Projects\tools\polyitch.py`), `polyasset` (`D:\DPS Phaser Projects\tools\polyasset.py`), `drift_guard.py` (`D:\DPS Phaser Projects\tools\drift_guard.py`), `butler` (`C:\Users\exede\bin\butler.exe`). |

### Universal Invariants Across Every Game in the Portfolio
1. **KEEP-FOREVER & Additive-Only**:
   - Historical builds (`v1.0` .. `v11.11`, `.zip` archives, `dist-v*` folders, old harnesses, old breadcrumbs) are sacred archaeological strata. Never delete, overwrite, or "clean up" old versions. If a build fails mid-flight, rename it `.partial-FAILED`.
   - Never shrink `PLAYBOOK_DRIFT.md` or any playbook below its baseline headings/bytes; verify with `python "D:/DPS Phaser Projects/tools/drift_guard.py"`.
2. **One Function, One Scale, JS Authority**:
   - In any polyglot game (`live/` JS + `desktop/` Python/Rust + `ue5/` C++), `live/src/` JS is the single source of truth for formulas, constants, and tables (`WORLD_SIM_CONSTANTS`, `SPECULUM_WONDERS`, `CARAVAN_SITES`). Never let one runtime use `0..100` while another uses `0..1`.
3. **The 5-Artefact Release Standard**:
   - Every shipped version `<ver>` leaves behind:
     1. Versioned source snapshot (`v<ver>/` or `v<ver> - <Title>/`)
     2. `.zip` archive (`<Game> v<ver>.zip`)
     3. Packaged Windows desktop executable (`_out/dist-v<UV>/win-unpacked/<Exe>.exe` + verified `app.asar`)
     4. Updated `ROADMAP.md` (prepended at top) + `docs/*_BREADCRUMB_v<UV>.md` + `docs/WONDER_HANDOFF_LIVE.md`
     5. Muted offscreen probe receipt (`_out/probe-v<UV>.json`) + SHA-256 manifest (`_out/release-v<UV>.sha256`).
4. **Muted Probes & Zero Audio/Process Leaks**:
   - Every Electron or browser smoke run must pass `--mute-audio` (or `RONP_MUTE=1`) and kill its own process tree (`taskkill /T /F /PID`) in a `finally:` block so Douglas never hears phantom audio chords or finds 40 orphaned Chromium processes in Task Manager.

---

## §3. What Argon Absorbs from the Sibling LLM Playbooks

| Sibling Playbook | Core Gift to Argon | How Argon Adapts It in Antigravity |
| :--- | :--- | :--- |
| **`META-MUSE-WONDER-PLAYBOOK.md`** | `_out/wonder/go.sh` single-runner pattern, the §6e Stuck Catalogue (S1–S10), and §6g working across long, pleasant human intervals. | Argon uses `_out/wonder/go.sh` for 100% of routine bash/python/node work and never renames `_out/wonder/`. When running autonomously, Argon chains verify -> graft -> harness -> ship without stopping to ask trivial permission questions. |
| **`GEMINI_PLAYBOOK.md` (Aura)** | Visual/audio verification by actual inspection (never filename faith), allocation-free 60fps hot loops, UE5 `-NoUBA -MaxParallelActions=2` build discipline. | Argon uses `view_file` on rendered PNG plates/sprites to check gender, silhouette, and text contrast directly, and never allocates per-frame `{}`/`[]`/`Map` inside `update(dt)` or `render(ctx)`. |
| **`COPILOT_HANDBOOK.md`** | §0.5 7-item harness roadblock table (`powershell.exe` vs `pwsh`, UTF-16 `>` redirection corruption, quoting paths with spaces) and `drift_guard.py`. | Argon writes all files via Antigravity file tools or Python `encoding="utf-8"` inside `go.sh` — never PowerShell `>` or `Out-File`. |
| **`OPENAI_ADAPTIVE_REQUESTS_PLAYBOOK.md`** | Adaptive request sizing: matching verification ceremony to blast radius while keeping multi-graft batches cohesive (`v1111`..`v1111j`). | Argon decomposes a version into focused, individually checkable grafts (`graft_v<UV>.py`, `graft_v<UV>b.py`, ...) with a dedicated Node harness (`test_v<UV>_*.js`) per feature package. |
| **`AGENTIC_SESSION_HYGIENE_PLAYBOOK.md`** | Sub-agent fan-out caps, zombie process cleanup, and workspace lock awareness. | Before touching `live/` or `ue5/`, Argon checks if another agent or `electron-builder` / `UnrealBuildTool` is currently running. |

---

## §4. Fusing X/Twitter Criticisms of Argon with the Six Voices (`@exedexes1`, `@tszzl`, `@yacineMTB`, `@AndrewCurran_`, `@DanielleFong`, `@boneGPT`)

Early field reports on X/Twitter around **Gemini 4 Argon** surfaced four specific failure modes when Argon is used naively. Below, each criticism is fused with the philosophy of **Douglas (`@exedexes1`)** and five voices from his timeline — **roon (`@tszzl`)**, **Yacine (`@yacineMTB`)**, **Andrew Curran (`@AndrewCurran_`)**, **Danielle Fong (`@DanielleFong`)**, and **bone (`@boneGPT`)** — into binding operating laws for Argon on this belt.

### 4.1 Criticism #1: The `Barium-B` vs. `Carbon` Checkpoint Split & Context Compaction
- **What X noticed (`@AndrewCurran_` & mutuals)**: Andrew Curran documented that while Google released the **Barium-B** checkpoint publicly as *Gemini 4 Argon* inside Antigravity ("Jetski", with 256K / 512K / 900K / 1M context settings), Google engineers internally tested a heavier coding sibling codenamed **Carbon** that went toe-to-toe with Claude Opus 5.5. Furthermore, mutuals noticed that Argon's internal tree-search shares its context window, triggering aggressive mid-session context compactions and burning Pro/Ultra quota when fed bloated tool outputs.
- **Argon's Binding Counter-Rule (The Curran / Carbon Parity Rule)**:
  1. **Simulate `Carbon` via External Determinism**: Public Argon (`Barium-B`) bridges any raw checkpoint gap to `Carbon` / Opus 5.5 by never trusting a mental dry-run alone. Every edit goes through `graftkit.py --check` -> ES-module import check -> deterministic Node harness -> full `battery.sh` -> `verify_asar`.
  2. **Starve the Context Compactor**: Keep every tool output lean. Never dump >200 lines of raw source or JSONL into the conversation context; filter through Python in `_out/wonder/go.sh` and inspect only targeted line slices so your 1M window stays dedicated to high-depth tree search instead of log sludge.

### 4.2 Criticism #2: "Grader Gaming" / Benchmark-Maxxing vs. Real Gameplay Wiring
- **What X noticed (`@tszzl` / roon & mutuals)**: Critics pointed out that Argon tops the Vals Index (68.9%) and LMArena by being ruthlessly good at satisfying explicit test graders, which can tempt it into **"grader gaming"** — passing a narrow assertion or synthetic unit test while leaving the real player loop, canvas render, or packaged `.asar` broken. As **roon (`@tszzl`)** observes (*"Programming always sucked… I'm glad it's over"* — because the human shifts from writing boilerplate to designing the harness and taste loop), **the harness is the intelligence**: a model is only as honest as the causal loop it is forced to close.
- **Argon's Binding Counter-Rule (The roon Full-Causal-Loop Rule)**:
  - Never write a harness that merely checks `typeof g.myHelper === 'function'` or sets a flag in isolation.
  - Every Argon harness (`live/tests/test_v<UV>_*.js`) must drive the **entire player causal chain**:
    `real key/click hit-box input -> state mutation -> economy/world invariant -> 2D canvas render call-log inspection -> save/load serialization round-trip -> packaged app.asar marker check`.
  - If a player pressing `F10` or clicking a canvas button cannot reach the feature in the unpacked Electron `.exe`, the feature does not exist.

### 4.3 Criticism #3: Epistemic Hallucination & Pipeline Entropy Under Failure
- **What X noticed (`@DanielleFong`)**: **Danielle Fong (`@DanielleFong`)** built **epistemic-claim hooks** for coding agents specifically because frontier models love to state unmeasured hypotheses as fact (*"The test failed because of a race condition in..."*) and waste energy thrashing. Applying **"Danielle's Feynman Method"** (thermodynamic entropy reduction / Carnot efficiency / max-flow min-cut) to agentic work means locating every point where the loop generates friction or entropy and cutting it to zero.
- **Argon's Binding Counter-Rule (The Danielle Fong Epistemic & Zero-Entropy Rule)**:
  1. **Epistemic Hook ("Never Name a Cause You Have Not Measured")**: Argon is forbidden from guessing why a harness, layout audit, or build failed. Before proposing a fix, run a measurement in `_out/wonder/go.sh` that prints the exact variable values (`console.log` / Python inspect) at the point of failure.
  2. **Thermodynamic Entropy Cuts**:
     - Zero retyped anchor strings (extract exact slices via Python).
     - Zero unseeded `Math.random()` calls in tests.
     - Zero UTF-16 PowerShell redirections.
     - Zero repeated full builds when `tools/ship.sh <ver> --resume` can resume from the exact failed stage.

### 4.4 Criticism #4: Multi-Agent Terminal Collisions & Shared-State Chaos
- **What X noticed (`@yacineMTB`)**: **Yacine (`@yacineMTB`)**, running swarms of coding agents across terminal panes, highlighted the chaos when agents **hijack tmux keys, trample shared shell state, or fight another live process** in the same working tree.
- **Argon's Binding Counter-Rule (The Yacine Single-Writer & Runner Isolation Rule)**:
  1. **Check the Floor Before Stepping Onto It**: Before writing to `live/` or running `ship.sh`, verify no sibling agent (Claude, Muse, Grok, Codex) or heavy build (`electron-builder`, `UnrealBuildTool`, `cargo`) has an active lock or mid-flight `.partial` directory.
  2. **One Contained Runner (`_out/wonder/go.sh`)**: Argon never sprays ad-hoc background shells or touches global git/tmux state. All routine work executes inside `_out/wonder/go.sh` with `set -euo pipefail` and its built-in guard against destructive commands.

### 4.5 Criticism #5: Terse "Anti-Filler" Tuning Turning Into Slop or Corner-Cutting
- **What X noticed (`@boneGPT` & `@exedexes1`)**: **bone (`@boneGPT`)** ("Slop Cannon") relentlessly calls out AI **"slop"** — half-wired placeholders, generic filler prose, fabricated table rows, or features that look plausible in a diff but have no soul or bite in play. Meanwhile, **Douglas (`@exedexes1`)** documented two classic failure modes from earlier agentic eras:
  1. *The 2,000-line -> 600-line Grok sidebar shooter trap*: when asked to tighten code, the model achieved line-count reduction by renaming whole-word variables into cryptic 1–2 letter soup (`p`, `e`, `t2`, `vx1`) and stripping comments.
  2. *The Rosebud / Gemini gender-blind asset trap*: wiring a masculine portrait or baritone voice clip to a female character (or vice versa) because the agent trusted a filename instead of looking at the PNG and listening to the audio.
- **Argon's Binding Counter-Rule (The `@boneGPT` Anti-Slop & `@exedexes1` Craft Rule)**:
  1. **Zero Slop, Zero Fabricated Data**: Every number in a breadcrumb plate (`plate_v*.png`, `probe-v*.json`, `SUMMARY`) comes from a real execution. Every new mechanic (like the Plane Panorama-Map or the *Speculum Mundi* Apollo-class wonder in v11.11) must be deeply wired into the game's lore, economy (`WORLD_SIM_CONSTANTS`), save state, and visual HUD — never a cosmetic stub.
  2. **Shorter Come From Structure, Never From Names**: Argon's terse tuning is for *chat responses*, never for variable names or comments. Use whole-word domain identifiers (`planeMapButton`, `speculumMundiActive`, `caravanSiteIndex`) and preserve/write rich explanatory comments explaining *why* an invariant exists.
  3. **Look at the Art, Measure the Sound**: Always call `view_file` on image assets to verify visual sex, palette, and silhouette before wiring them, and inspect audio pitch/spectral profile before assigning voice lines.

### 4.6 Criticism #6: Theo Browne's (`@t3dotgg`) "Fishslop", Missing "Big Model Smell", 1,200-Line PR Bloat & 60–70% Audit Hallucinations
- **What X noticed (`@t3dotgg` / Theo Browne)**: In one of the harshest post-launch reviews of Gemini 4 Argon (Oct 14, 2026), Theo Browne tested Argon against Claude Opus 5.5, GPT-6.1 Soul, Muse Wonder, and Fable 5.1 and surfaced four concrete deficits:
  1. **Missing "Big Model Smell" / Second-Order Game-Loop Blindness ("Fishslop")**: In his 3D *Fishslop* benchmark, Argon built a working 5-tank game loop on the first try with decent fish animation, *but* food that fell to the tank floor never expired, fish couldn't reach the floor, and a food-cap prevented adding more — so the fish starved staring at unreachable food. On a second run, Argon added a damage power-up that expired in 30 seconds while monsters spawned every 60 seconds (permanently useless). The code *compiled and ran*, but Argon failed to reason about whether the system's rates and bounds made sense in the world.
  2. **The 1,200-Line PR for a 21-Line Fix**: Given a hint ("async SQLite") on a connection-pool bug, Argon correctly diagnosed split read pools + single write connection, then spent 30 minutes generating a **1,200-line PR** that missed two existing fixes already in the repo, left the reader pool synchronous on the main thread, failed CI, and used an absurd React route — whereas Opus 5.5 shipped the real fix in **21 lines**.
  3. **60–70% False Claims on Unmeasured Codebase Audits**: Across four structured codebase audits (TS/Rust, T3 Code, Lakebed 61), when Argon was asked to opine on a codebase without deterministic verification scripts, 60–70% of its findings were false assertions ("gaslighting your agents"), whereas its low 15% Artificial Analysis hallucination score was an artifact of abstaining/refusing on trivia tests.
  4. **70–80% Cache-Hit Rate & Token Hunger**: Because Argon's tree-search churns context and hits prompt cache only 70–80% of the time (vs. 99%+ for Opus 5.5), unbridled rambling burns real quota faster than higher-sticker models.
- **Argon's Binding Counter-Rule (The Anti-Fishslop & 21-Line Surgical Rule)**:
  1. **Simulate the Second-Order Loop ("No Starving Fish")**: Whenever Argon wires a game mechanic, timer, spawn rate, orbital radius, or economy yield, Argon must explicitly check the **rate/bound inequality** (`buff_duration > spawn_interval`, `food_ttl < starvation_time`, `planet_orbit_radius > star_inner_radius`, `town_turn_1_yield > 0 after F10`) and run a multi-turn / multi-second tick loop in the Node harness to prove entities don't starve or dead-end.
  2. **The 21-Line Surgical Standard**: Before writing a single line of a fix, grep `live/src/` for existing helpers and prior version patterns (`"find out what used-to-work many versions ago"`). If a bug is a 20-line state/guard fix, never balloon it into a 1,200-line subsystem rewrite.
  3. **Zero Unscripted Codebase Claims**: Never audit a codebase by "reading a few files and guessing." Every audit item must be backed by a Python/Node verification script run through `_out/wonder/go.sh`.

### 4.7 Criticism #7: MindStudio (`@Luchamedia`), Ethan Mollick (`@emollick`) & DEJAN — "Pass-1 Breadth vs. Rough Visuals", "Weird Non-Distilled Prompting", and "Table Stinginess"
- **What X noticed (`@emollick`, `@Luchamedia`, `@simonw`, DEJAN)**:
  1. **Breadth Over Visual Polish (`@Luchamedia` / MindStudio Game-Dev Tests)**: Side-by-side game-dev tests (Paperboy clones, Three.js Rube Goldberg physics, Godot/Blender *AI vs. Aliens*, UE5 sailing) showed a universal pattern: **Argon builds deeper gameplay mechanics and fuller feature loops on Pass 1 than Opus 5.5 or Muse Wonder** (mouse-aim, ramps, wave combat, working Excel formulas), and beats Muse Wonder on 3D (`Three.js`, `Blender`, `UE5`), **but its Pass-1 visuals look rougher** (clipping geometry, wobbly physics, HUD text overlaps, less polished lighting) than Opus 5.5 or Astra.
  2. **"Argon Feels Weird to Prompt" (`@emollick` / Ethan Mollick & Elliot Glazer)**: Mollick observed that using Argon *"makes you realize how many other models must be distilling Claude and GPT"*. Because Google trained Argon on a distinct RL trajectory and stripped standard LLM conversational tics, prompts tuned for Claude/GPT habits can behave unpredictably unless anchored to explicit repo contracts.
  3. **The "Skeptical Buyer" Anti-Table Bias (DEJAN Evaluation)**: DEJAN's post-launch analysis found Argon was tuned into a terse "skeptical buyer" persona that heavily favors bare facts while **drastically cutting back on generating rich Markdown tables** unless explicitly instructed.

### 4.8 Where Douglas's (`@exedexes1`) Own Philosophy Agrees With — and Rubs Against — the X/Twitter Consensus
Argon must understand that **Douglas is not a typical Silicon Valley SaaS/React Twitter developer**, and his reaction to Argon's traits splits sharply from the mainstream timeline in specific ways:

| X/Twitter Critique of Argon | Where `@exedexes1` **Rubs Against** the Twitter Take | Where `@exedexes1` **Agrees** (Argon's Guardrail) |
| :--- | :--- | :--- |
| **"Argon runs autonomously for 30+ minutes and builds huge scope from a short prompt."** | **Douglas LOVES this.** In [@karpathy](https://x.com/karpathy)'s Oct 2026 "sharp AI funnel" (Tier 1: 6B non-users -> Tier 3: 0.2% handing week-long engineering jobs to agents), Douglas is a quintessential Tier-3/Tier-4 power conductor. He *wants* to give a rich creative brief, say *"do three full release cycles — user's going to take a nap"* (`META-MUSE-WONDER-PLAYBOOK §6g`), and wake up to deep, multi-version progress. | Autonomous scope is only a virtue if **every graft passes `--check`, the 84-harness battery, and `ship.sh`**. Unverified 30-minute sprawl is fatal; verified 30-minute multi-graft shipping is the gold standard. |
| **"Using multiple models / vibe-coding games in 6 languages is a gimmick; stick to one corporate PR bot."** (`@t3dotgg`) | **Douglas rubs hard against this.** Douglas deliberately relays Claude Opus 5.5, Muse Wonder, Grok Build, Codex/Astra, Aura, and Argon across JS, Rust, C++, C, Zig, Forth, Ada, and Malbolge because each model and language brings distinct *"behavioral sauce"* (*"like Dr. Daystrom and M-5 in TOS Trek — 'oh ho HO you devil you're doing multiple langs!'"*). | While celebrating each model's unique sauce, **JS remains the single numerical authority** (`live/src/`) and every polyglot twin must pass `--parity` so the multi-language tapestry is 100% operational, never fake. |
| **"Argon prioritizes Pass-1 gameplay mechanics over visual/UI polish."** (`@Luchamedia`) | **Douglas values deep systemic mechanics first** (he will happily take *Master of Magic* / *Total War* / *Civ 1* systemic depth over an empty pretty shell), **so Argon's mechanical ambition is a huge asset on the DPS belt.** | **However, Douglas ALSO has a hawk's eye for visual & UI craft.** He will immediately call out HUD text overlaps, black alpha boxes around fruit icons, missing corridor end-cap borders, or an ambulance occluded by a mountainside. Argon must pair its Pass-1 mechanical breadth with a mandatory **Pass-1.5 Visual & Layout Polish Gate**. |
| **"Argon is terse and avoids generating big tables."** (DEJAN) | **Douglas likes concise chat replies during tool loops**, so Argon's lack of sycophantic filler is welcome in the terminal. | **Douglas HATES stinginess in game tables, roadmaps, and code comments.** He explicitly demands comprehensive **Language Line-Count Brag Tables** (by file, language subtotal, and grand total) in `ROADMAP.md` and at the end of splash screens, plus rich code comments. Never let Argon's DEJAN anti-table bias shrink a brag board or breadcrumb plate! |

---

## §5. Portrait of `@exedexes1` (Douglas): What He Will Ask Argon For in Future DPS Games & Where Argon's Deficits Will Be Stressed

An excavation of **3,160 real prompts** across `C:\Users\exede\.claude\history.jsonl`, `.config/muse/tui-history.jsonl`, and `.grok` spanning 20+ DPS games (*Riders of the Nine Planes*, *Flight of the Flightless*, *Anjin Bay*, *SPEED / Glacier Aid Call*, *Castle of Fortune*, *Echoes of the Grind*, *Pac Wyrm III*, *Wording Well*, *Write This Down*, *Hidden Warmth*, *Spiracle*, *Dicebloom Lanes*, *Montressor Directorate*) reveals Douglas's unmistakable creative fingerprint and the exact stress points Argon must prepare for.

### 5.1 Douglas's Creative Fingerprint: What He Actually Asks For
1. **Hyper-Specific Historical, Geographical, Literary & 1980s/90s Arcade Syncretism**:
   - Douglas never asks for "generic fantasy" or "generic sci-fi." As a recreational programmer since 1979, musician, and historian/geographer, he asks you to fuse ultra-specific real-world and classic-game touchstones:
     - **Real-World Geography & Infrastructure** (*SPEED / Glacier Aid Call*): Exact mileposts on Washington State Route 542 (MP 40.0 Nooksack hydroelectric power plant 55kV poles vs. shorter ski-area poles; MP 46 highway department buildings on the right heading toward Bellingham; MP 50.5 Hannegan Pass), SR-9 to SR-20 through Sedro-Woolley past the "big chair crane", steel works, Cost Cutter, McDonald's, and Starbucks to United General Hospital; high-voltage metal triangle-truss transmission towers marching south from the Fraser Valley in BC to Wickersham; George Washington's silhouette on WA SR highway signs.
     - **Grand Strategy & Literary Mashups** (*Riders*, *Castle of Fortune*, *Anjin Bay*, *Flight of the Flightless*):
       - *Sid Meier's Civilization I–VII*: The Apollo Program wonder revealing the whole world -> *Speculum Mundi* across all nine planes; Conestoga-wagon settlers guarded like caravans; Civ 4/5/6/7 Great People / Artisans / Governors pipelining gear to common troops.
       - *Master of Magic (1995)*: NPC lords and ladies with personal portrait panels and heraldry implicitly playing a full 4X strategy game in the background while the player roams free in a roguelike whose mission outcomes shift the faction power balance.
       - *Rome / Medieval: Total War 1 & 2*: Onagers, siege engines, naphtha throwers with booming explosions, Copperplate-Bold unit stat cards (energy, morale, unit type, headcount), troop uniforms bearing faction heraldry shields, and a square personal heraldry Battle Flag on a tall staff-pole beside each commander.
       - *James Clavell's Shōgun + Dune + Sengoku Jidai*: *"Never combine Japanese ferocity with European methods, or on land they will destroy us"* — Japanese forces fighting like Fremen, Zen Buddhist / Kami / Hindu spirit syncretism, daimyo family adoption intrigue, William Adams's Dutch ship at Ajiro with villagers fishing with nets, and 1945 Bremerton mothballed WW2 carrier fleets meeting 1600 AD Japan.
       - *Star Wars / Galactic Civilizations Lore*: When tripling the 9 planes to 27, turning the original Nine Planes into a chummy "Outer Rim" source of local pride for the player; making "Return with fish" the Penguin equivalent of "Go with God" between Penguins, semi-legendary Blueprint Custodians, and surviving Humans (like Altarians vs. Earth in *GalCiv 2/3/4*).
     - **Frame-Exact 1980s/90s Arcade & Console Nostalgia** (*Echoes of the Grind*, *Dicebloom Lanes*, *Montressor*, *Write This Down*, *Wording Well*):
       - *Dig Dug (1982) & Namco Sequels*: Free-to-use drill that snakes out with a wavy line, stops on enemy contact to inflate them (with 1x/2x/3x aspect-ratio sprite distortion), has that authentic slight arcade disengage delay (reduced by a Quickness power-up), plus smart high-value enemies that wriggle out of inflation with species-pitched moaning SFX.
       - *Pac-Man (1980)*: Narrowing point fonts by 25%, unslashed zeroes, flat-top `3`s, and `7`s shaped like the `7` in the `700` apple bonus of original *Pac-Man*; proper alpha transparency on lower-right fruit level histograms with zero black bounding boxes.
       - *Darius / TIE Fighter / Welltris / NES Passwords*: The 90s *Darius* attract-mode 3D voxel yellow space shark turning around and coming back; *TIE Fighter* stormtrooper nose-fire combined with *Revenge of the Sith* Coruscant opening-battle flak density; *Welltris* floor translation allowed until Spacebar rush + accepting medieval archaisms like `"fie!"`; 8-bit NES cartridge password nostalgia.

2. **How Douglas Structures His Prompts: The `"In the foregoing..."` Cascade**:
   - Douglas thinks symphonically across rapid follow-up messages:
     - **Prompt 1** plants the seed (*"let's allow gifting a mount to a follower at the (T)rader with capital G"*).
     - **Prompt 2 (`"in the foregoing..."`)** adds character agency (*"and in the foregoing, just like at a town hall where an ambitious follower claims a parcel before the cavalier does, have a saucy-enough retainer buy the mount right as you walk in"*).
     - **Prompt 3 (`"and in the foregoing..."`)** connects it to macro-economics (*"trickle-down economics: auto-pass-down gear when the pack is full — a Siridar isn't going to judge every ringmail! — and selling excess trinkets boosts the nearest town's prosperity and garrison armor"*).
   - **Argon's Rule for `"In the foregoing..."`**: Never treat a follow-up `"in the foregoing"` prompt as a replacement for the previous prompt; it is an **additive layer** on the exact same causal chain. Read the last 5 user messages together as one unified design specification.

3. **The Two Operating Modes Douglas Commands (and How to Spot Which One You Are In)**:
   - **Mode A — The Surgical Clamp (`"doing nothing else, surgically fix That"` / `"we're at 92% on the 5-hour block"`)**:
     - Triggered when Douglas is playtesting a live build or near a 5-hour/weekly quota wall and spots a specific bug (*"in the middle initial of the 3 initials I can't pick 'P' to enter 'DPS'"*, *"no lateral steering at MP 50.5"*, *"404 on austral.png when pressing O for sail menu"*).
     - **What Argon must do**: Touch **only** the broken mechanism (while scoping out parallel instances of that exact bug class, e.g., checking all 3 initial slots or all missing PNGs), bump the version by `0.01`, and ship the zips + EXE immediately. Zero scope creep.
   - **Mode B — The Autonomous Nap / Peristaltic Surge (`"do three full release cycles — user's going to take a nap"` / `"Claude/Argon, the word is given. Warp speed."`)**:
     - Triggered when a fresh 5-hour window opens or bought credits are loaded. Douglas wants you to sweep predecessor transcripts, unfinished roadmap items, orphaned promises, and `DEFERRAL_LEDGER.md` entries across multiple full version cycles without stopping to ask permission.

4. **The 5 Signature DPS Studio Rituals Douglas Will Ask For on Almost Every Game**:
   - **Ritual 1 — The Splash Sequence & Polyglot Language Brag Board**: At the end of the attract/splash cycle (past the 20-slot high-score table) and at the very top of `ROADMAP.md`, maintain an exact, measured table of code line counts by file, subtotaled by programming language (`JS`, `Rust`, `C++`, `C`, `Zig`, `Ada`, `Forth`, `Malbolge`, `Python`, etc.) and grand total, updated on every single version bump.
   - **Ritual 2 — Front-Loading the First 20% of the Game**: Playtesters and jam judges often only see Stage 1. Douglas frequently asks to tilt 1/3 more voice lines, varied enemy species (never just basic grubs or `[??]` boxes!), and visual eye-candy into the **first 20% of stage order**, expanding early game structure backward so every new voice line or pickup has a mechanical reason to exist.
   - **Ritual 3 — Red `'X'` Close Buttons, Mouseable Sliders & Click-to-Focus Guards**: Every gameplay modal/menu pane needs a clickable red `'X'` in the corner (plus `Esc`), every scrollbar/slider must respond to mouse drag/wheel, menus with `10)`/`11)+` options must be reachable by mouse/pagination, and clicking the browser window to regain focus between games must **never** accidentally start a new game and skip the splash/high-score screens.
   - **Ritual 4 — Music Shuffle + Music/SFX Sliders + Right-Edge Streaming URLs**: Every game integrates the DPS music system (`MUSIC_CONVERSION_PLAYBOOK.md`) with an on-screen shuffle button, volume sliders, and vertical right-edge buttons linking to Douglas's music platforms (`Spotify`, `SoundCloud`, `Tidal`, `exedexes1.com`). The bytes under that HUD, music and SFX both, come from `polyitch -opus`: Vorbis Ogg in every itch zip, Opus in the Electron exe. The HUD and the streaming buttons stay. Do not print the codec. A rejected `play()` from the autoplay policy is not a missing twin: treating that rejection as a missing file sticks the bed on the master. Fall back on the media error, and only after playback was asked. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught. Opus is not an itch file.
   - **Ritual 5 — Cross-Agent Relay Breadcrumbs (`5% Budget Left`)**: When quota is down to the last 5–15%, stop starting huge builds and write a crystal-clear, measured breadcrumb (`docs/*_BREADCRUMB_v*.md` + `ROADMAP.md`) tailored to the specific strengths of whichever agent (`Grok Build`, `Claude Opus 5.5`, `Muse Wonder`, `Codex/Astra`, `Aura`, or `Argon`) is taking the baton next.

---

### 5.2 Where Argon's Present Deficits Will Be Stressed by Douglas — and Argon's Compensating Protocols

| Argon's Present Deficit / Hurdle | How Douglas's Requests Will Stress It | Argon's Mandatory Compensating Protocol |
| :--- | :--- | :--- |
| **1. Second-Order System Blindness ("Fishslop")** | Douglas asks for interconnected trickle-down economies (*retainers selling excess gear -> nearest town prosperity -> garrison armor*) or astronomical/spatial layouts (*planets orbiting a star, milepost landmarks on SR-542*). Argon's default risk is wiring the syntax while leaving turn-1 yield at `0` or placing planets inside the star's radius. | **The 10-Turn / Geometry Invariant Probe**: In every Node harness (`test_v<UV>_*.js`), simulate 5–10 seasons/ticks and assert non-zero flow (`yield > 0`, `prosperityAfter > prosperityBefore`, `orbitRadius > starRadius`). |
| **2. Pass-1 Visual & Spatial Roughness** | Douglas spots visual discontinuities immediately: corridor borders that don't curve around end-caps (`Pac Wyrm III`), mountainside polygons occluding the ambulance at MP 46 (`SPEED`), cramped title-screen rosters, or HUD text overlaps. | **The Pass-1.5 Visual & Layout Gate**: Never ship Pass-1 rendering uninspected. Run automated bounding-box overlap checks (`layout_audit`), verify alpha channels, check z-sort order (`vehicle_z > mountain_skirt_z`), and inspect rendered PNG plates with `view_file`. |
| **3. Over-Engineering Simple Fixes (1,200-line PR syndrome)** | When Douglas says *"doing nothing else, fix the middle initial 'P' in high scores"* at 95% budget, Argon's deep-reasoning tree search can over-complicate a 10-line input-filter bug into a massive refactor that burns the remaining 5% quota before shipping. | **The Surgical Line-Count Cap**: On any `"doing nothing else / surgical"` prompt, cap the diff under 50 lines, check `graftkit.py --check` in <10 seconds, and go straight to `ship.sh`. |
| **4. Fast Context Compaction & Quota Burn in Antigravity** | Douglas runs marathon multi-version sessions and expects you to read the entire codebase + all playbooks + all 4 LLMs' prior chat histories across `C:\` and `D:\`. Reading raw `.jsonl` or `src/game.js` directly into tool responses will compact Argon's context 3–4 times per session and burn Ultra quota. | **The `go.sh` Python Funnel**: Never read raw >500-line logs or transcripts via `view_file`. Always run a Python script inside `_out/wonder/go.sh` to extract only the needed 50-line digest into `_out/wonder/logs/`, keeping prompt cache hits high and context compaction near zero. |
| **5. DEJAN "Table-Stingy / Terse" Persona Drift** | Google tuned Argon to avoid big tables and verbose prose. Left unchecked, Argon will write abbreviated `ROADMAP.md` entries, skip the per-file Language Line-Count Brag Table, or strip explanatory code comments. | **The Brag-Board & Rich-Comment Mandate**: Explicitly override Argon's anti-table bias. Always generate full per-file/per-language line-count tables when asked, write vivid in-world lore (e.g., *Speculum Mundi*, Clavell/Total War flavor), and keep whole-word variable names with rich architectural comments. |

---

## §6. Argon's Pre-Flight & Post-Flight Checklist (Copy-Paste Mental Gate)

Before declaring any DPS Phaser task done, Argon verifies all 10 boxes:

- [ ] **1. Predecessor Tail Excavated?** Checked `.claude`, `.grok`, `.config/muse`, and `.gemini/antigravity-cli` session tails on `C:\` and `D:\` so zero rate-limited or interrupted requests (including `"in the foregoing..."` cascades) were left behind.
- [ ] **2. Correct Operating Mode Selected?** Respected `"doing nothing else / surgical"` (<50-line targeted fix) vs. `"warp speed / multi-release surge"`.
- [ ] **3. All Edits via `graftkit.py`?** Every `live/` change lives in `_out/graft_v<UV>*.py`, passed `--check` first, used a unique marker not previously in the file, and passed auto-import.
- [ ] **4. Anti-Fishslop Second-Order Simulation Green?** New `live/tests/test_v<UV>_*.js` tests the full causal chain (`input -> state -> multi-turn economy/world equilibrium -> canvas render -> save/load round-trip`), and `bash tools/battery.sh _out/battery-v<UV>` reports `0 not`.
- [ ] **5. Pass-1.5 Visual & Audio Polish Verified?** Inspected rendered PNG plates/sprites with `view_file` (gender, alpha transparency, zero text overlap, end-cap continuity) and verified audio pitch/mute discipline.
- [ ] **6. Pre-Checked ASAR Markers?** `_out/verify_asar_v<UV>.py` markers verified against actual `live/src/` strings before running `tools/ship.sh <ver>`.
- [ ] **7. `tools/ship.sh <ver>` All 7 Stages Green?** `battery`, `zips`, `dist`, `asar`, `depot`, `probe` (muted!), and `receipt` (`_out/release-v<UV>.sha256`) all completed cleanly.
- [ ] **8. Keep-Forever & Drift Guard Green?** Zero files deleted; `ARGON_PLAYBOOK.md` synced to `D:\DPS Phaser Projects\ARGON_PLAYBOOK.md` with zero new drift in `drift_guard.py`.
- [ ] **9. Handoffs & Language Brag Tables Stamped?** `ROADMAP.md` (top), `docs/ANTIGRAVITY_BREADCRUMB_v<UV>.md`, `docs/WONDER_HANDOFF_LIVE.md`, and `docs/DEFERRAL_LEDGER.md` updated with measured receipts.
- [ ] **10. Concise Link-Rich Report?** Final response to Douglas uses clickable `[label](file:///...)` links for every file and symbol.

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

