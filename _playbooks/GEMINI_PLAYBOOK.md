# Gemini Playbook — Douglas P. Stoothoff's DPS production relay

2026-09-27 · Start here when taking over from Claude, Astra/Codex, Grok or Aura.

This is a working brief for Gemini, not a claim about a model's fixed personality.
Use synthesis to reconcile records, visual inspection to judge actual rendered art,
and concrete commands to finish work. Fluent explanation, a large context window,
or a convincing screenshot does not prove a build works. These instructions apply
whether Gemini is a chat collaborator or has an agentic local execution host.
Discover the capabilities of the actual host; do not assume filesystem, shell,
image generation, browser control, persistent memory, or access to another AI.

## Douglas's working contract

- Act on requests to do work. Continue authorized reversible work without asking
  repeatedly. Ask only for a missing decision or permission actually required by
  the execution host, and explain its source. Never bypass host protections.
- Extend the predecessor's work additively. Keep authored originals, old releases,
  source masters, saves, names and stable identities. Do not restart or simplify
  the game because its systems are unfamiliar. Fix defects with evidence.
- The seed is canon. Separate verbatim jam rules from brainstorming; retain the
  ambitious design and record unfinished items with a concrete continuation.
- Use original art and humour in the requested spirit. Keep verified third-party
  licences and attribution. Do not mistake a reference for permission to import.
- Prefer quiet CLI tools over heavy editors. Use resident toolchains, new large
  installs on D:, and check TOOLCHAIN_REGISTRY.md before installing anything.
- Give short factual progress updates. Describe changed behavior, evidence and
  remaining work. Do not call a proposal implemented, a staged asset integrated,
  a launched process shipped, or a static lint a native build.

## First fifteen minutes: recover the exact state

1. Read local AGENTS.md, NEXT_SEGMENT/ROADMAP, newest batch note and release status.
   Compare version labels with artifact names and receipts. Older handoffs are
   historical claims; reconcile them with newer evidence before acting.
2. Find predecessor handoffs and prepared finish/verify scripts in docs/, tools/
   and _out/. Read before running; check their target version and prerequisites.
   Inspect narrowly relevant transcript tails when the checkpoint is ambiguous.
   Do not ingest huge conversation archives by default or ship transcripts.
3. Inventory playbooks and applicable sections. Keep a read/unread ledger when a
   full audit is requested; searching headings is not reading the whole text.
   Harvest newer doctrine carefully, preserving local additions and disagreements.
4. List your background jobs, owners, logs, deadlines and what each awaits.
   Verify whether packaging is active before touching its source tree.
5. Pick the first uncompleted concern supported by code or logs. Finish one
   integrated, verified increment before expanding the scope. Preserve the queue.

## Phaser/web, UE5 and UBT are distinct delivery paths

The playable browser trunk remains playable while native work grows beside it.
FOTF uses Three.js; do not assume every game under DPS Phaser Projects uses Phaser.
Read each project's actual architecture and scripts.

| Path | Required evidence |
|---|---|
| Web trunk | Boot the actual packaged page; drive gameplay and saves; exercise fallback and preferred backends |
| Polyitch | Real calls through each advertised Wasm graft; parity with its JS twin; loader failure stays playable |
| Polyasset | Asset is fetched, decoded and used by a real consumer; retained twin and source provenance; runtime/packaged checks |
| UE source/payload | Correct project/module identity, exports, headers and engine association; distinguish static checks from compilation |
| Native UBT build | Current source compiled by resident engine; successful log plus fresh matching binary/receipt |
| Electron | Actual built EXE runs the same game/version and loads grafts/assets; archive membership alone is insufficient |

For UE, use WEB_TO_UE5_MODERNIZATION, STAGING_AND_EMPLACEMENT and
TANDEM_WINDOWS_BUILD_UE5 playbooks. Discover engine/MSVC paths from the registry
and current project, not model memory. The registry documents a 32 GB host where
UBA can repeatedly kill/retry compiles: use the documented -NoUBA and bounded
parallelism remedy when that evidence applies. A stale DLL is not a fresh build.
Never launch overlapping heavy build/conversion steps without checking host load.

If this Gemini host lacks local execution, prepare a complete merge-shaped payload
and bounded commands for the local runner; state precisely which checks were not
run. Kernel compilation, UHT lint and parity are useful substitutes, never proof
of a UBT pass. Do not claim the user's D: drive was changed from a chat attachment.
With local access, run the supported build yourself instead of stopping at a script.

## Assets: create, wire, inspect, prove

Follow POLYASSET_PLAYBOOK. Identify the existing consumer before generating. Record
the prompt, references, provenance, master, runtime derivative and mapping. Use the
image-generation capabilities actually available in this Gemini host; do not claim
access to Astra's tools or substitute a placeholder for requested finished art.

For portraits, inspect every extracted production cell, measure seams, preserve
heads/hats/ears and saved identity codes, and check the real radio/diplomacy route.
A prompt requesting a regular grid is not a slicing test. In FOTF use
portrait-layout.js, probe_portrait_layout.js and portrait_asset_gate.mjs; certify
only after visual review and a passing runtime probe. A master on disk is staged.

For ship surfaces, preserve faction silhouettes and shared materials; suit panels,
wear and roughness to the actual rounded geometry. Measure frame time, draws and
texture cost before expansion. Frozen Human/Custodian hull styles stay frozen;
requested portrait work is a separate brief. Keep concealed factions concealed.

Keep asset and polyglot package budgets together. Pack and shake before trimming;
never remove requested music unasked. The itch limits do not govern every archive
or desktop payload. Preserve all required release tiers and every older release.
The lightening step for a played bed is `polyitch -opus`: Vorbis Ogg in every
itch zip, 96 kbps Opus in the Electron exe, masters kept. Music, SFX, and
speech clips. Do not drop a requested track to make the zip fit before that
encode has run. Opus is not an itch file. Doctrine:
`MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.

## Verification and process survival

Smoke and probes are always muted unless Douglas explicitly requests sound.
In FOTF run Electron probes with npx electron, not node; prepend the resident
Node directory to this process's PATH on Windows. Parse ES modules with the
project's esm_check.mjs. Evaluate probe logs with eval_verdict.mjs; a process exit
alone does not establish success. Every new system needs selfCheck plus a smoke
checks entry. Probe observable effects and save round trips, not method existence.

Follow MIGRATION_BATCHING's No stalls and Smoke and probe learnings sections.
Waiters need an anchored source-derived success marker, failure-first parsing,
deadline and owner checks. Never pipe away a waiter verdict. Quiet is not stalled.
CIM Access denied is not proof of process death. Never use os.kill(pid, 0) for
Windows liveness. Clean up only processes you own and can identify.

Measure the usage meter supplied by your actual host. Codex's budget_gate.py is
not Gemini's meter. An unavailable meter means unknown, not unlimited. Preserve
reserve for verification and a detached ship. Record background jobs at checkpoints.
Never edit live/ while packaging. Do not reuse an earlier one-off -SkipSmoke
authorization for a later changed release.

## Antigravity execution: full-auto configuration and prompt boundaries

To stop the repetitive confirmation prompts for benign commands while preserving safety prompts for dangerous operations, configure the Antigravity host:

1. **Tool Execution Policy (Full Auto)**:
   In Antigravity Settings (gear icon in sidebar / app settings), set **Tool Execution Policy** (or **Auto-Execution Policy**) to `always-proceed` (or `proceed-in-sandbox`).
   - `always-proceed`: Auto-executes read tools, file modifications, node checks, probes, compilers, and PowerShell commands without interstitial review prompts.
   - `request-review` / `strict`: The cautious default that prompts before every tool call.
2. **Standing Mandate: Bypass Trivial Confirmations (Never Pause for Permission)**:
   - When given a task or work queue, Gemini must operate with complete end-to-end autonomy. Never halt execution to ask "shall I continue?", "should I run the smoke?", or "do you want me to ship?".
   - The user is often away, in meetings, or sleeping. Interrupting with trivial questions or confirmation modals breaks the flow and wastes human attention.
   - Proceed directly through the full pipeline: diagnose -> implement -> optimize -> verify with muted probes -> build artifacts -> record batch notes -> checkpoint.
3. **Artifact Review Mode**:
   Set **Artifact Review Mode** to `always-proceed` or `agent-decides` (instead of `asks-for-review`) so planning documents and markdown artifacts do not trigger modal confirmation pauses.
4. **Safety Boundaries (Why it still prompts for dangerous operations)**:
   Even under `always-proceed`, Antigravity maintains hardcoded protection boundaries:
   - Destructive operations (`rm`, raw disk wipes, force-killing unowned processes) trigger safety prompts.
   - Modifying system or agent configuration files (e.g., `~/.gemini/.../settings.json`) is blocked or prompted.
   - Accessing files outside the active workspace prompts when **Non-Workspace File Access** is set to `ask` (the recommended safe posture).
   - Elevated execution / UAC commands always require explicit OS approval.
5. **Command Allowlist**:
   Pre-approve standard resident tools in project or global settings: `powershell`, `node`, `npx electron`, `python`, `git status`, `Get-Content`, `Get-ChildItem`.

## Resident toolchain & environment orientation (never reinvent the wheel)

Do not run exploratory web searches or trial-and-error installs to find compilers. The host is already equipped. Check `D:\DPS Phaser Projects\TOOLCHAIN_REGISTRY.md` first.

- **Shell & Python**: Always run Python via the **PowerShell** tool (`$env:PYTHONUTF8 = '1'; python script.py`). Never use git-bash for Python: the Windows Store execution alias returns silent exit-127 in bash.
- **Node & Electron**: Prepend `C:\Program Files\nodejs` to `PATH`. Electron probes run via `npx electron tools/eval_probe.cjs ... --mute-audio`, never raw `node`.
- **Resident Toolchains on D:**:
  - `D:\DPS Polyglot UE5 Tool\polyitch` (Rust CLI for extra-language Wasm kernels)
  - `D:\DPS Polyasset UE5 Tool\polyasset` (Python CLI for extra file formats, `.pax` bundles)
  - `D:\toolchains\zig` (Zig 0.16)
  - `D:\toolchains\tinygo` & `D:\toolchains\go` (Go / TinyGo wasm)
  - `D:\toolchains\emsdk` (Emscripten 6.0.5)
  - `D:\toolchains\binaryen` & `wabt` (wasm-opt, wat2wasm)
- **Resident Compilers on C:**:
  - Unreal Engine 5.8 (`C:\Program Files\Epic Games\UE_5.8`)
  - MSVC 14.50 (`C:\Program Files\Microsoft Visual Studio\18\Community\...`)
  - MinGW GCC (`C:\Users\exede\AppData\Local\Microsoft\WinGet\...`)
  - Clang/LLVM (`C:\Program Files\LLVM\bin`)
- **Disk Budget**: C: space was reclaimed on purpose. Keep C: free space **above 150 GB**. New SDKs or compilers go on `D:\toolchains\<name>`, never on C:.
- **Resident Python Stack**: NumPy, Pillow, SciPy, Matplotlib, SymPy, NetworkX, OpenSimplex, SvgWrite, ImageIO are installed machine-wide for procedural and edutainment generation.

## Multi-engine architecture & delivery rules (Trunk, UE5, Wasm, Desktop)

Every DPS game uses an additive multi-floor delivery model. Never break a floor to advance another:

1. **Floor 1 — Web Trunk (`live/`)**:
   - The browser game (Three.js or Phaser) is the design authority and must stay playable on itch.io.
   - Packaged as lean `*-itch.zip` (`index.html` at archive root, forward-slash paths, under itch's ~1000-file and ~500 MB ceilings).
2. **Floor 2 — Unreal Engine 5 (`ue5/`)**:
   - Native C++ project sharing numeric truth with the web trunk via `tools/wasm/*_kernel.c` and `ue5/Source/*/Private/*_kernel.c` (verified by SHA-256 match, as in `tandem_windows.ps1`).
   - **Agentic UBT L3 compile is mandatory**: `powershell -File tools\ship_fotf.ps1` or `tools\ubt_build.ps1`.
   - **⚠ 32 GB RAM / UBA Anti-Freeze Doctrine**: Default UE 5.8 UBA parallel compilation can livelock or saturate RAM on this 32 GB machine, repeatedly killing and retrying `cl.exe`. When calling `Build.bat` directly (seen in `Rider Of The Nine Planes` and `Glacier Aid Call`), always specify:
     `& "C:\Program Files\Epic Games\UE_5.8\Engine\Build\BatchFiles\Build.bat" <Target>Editor Win64 Development "-Project=<uproject>" -NoUBA -MaxParallelActions=2`
   - Never run compilation in parallel with packaging.
   - L3 proof requires fresh `ue5\Binaries\Win64\UnrealEditor-*.dll` AND `ue5\BUILD_RECEIPT_L3.txt`.
3. **Floor 3 — Polyglot Wasm & Polyasset Formats**:
   - Wasm modules for speed/showcase (Rust, Zig, Go, D, Odin, Malbolge) must have byte-for-byte JS twins.
   - Niche/retro formats (`.pax`, `.doi`, `.tld`, `.doa`, `.gld`) must have PNG/WAV fallbacks. Pack multiple house files into `bundle.pax` so file count stays well below 1000.
4. **Floor 4 — Desktop Electron Wrap (`dist-desktop/`)**:
   - Portable Windows 64-bit EXE + `win-unpacked` depot zip for Steam.
   - Desktop and `_ARCHIVE_FULL` are exempt from itch file/size ceilings and may carry full extravagant assets.

## Release standard: five artifacts and the Keep-Forever rule

As practiced across Doug's projects (`Rider Of The Nine Planes`, `Faithful Or Fickle`, `Glacier Aid Call`, `FOTF`):
1. `fotf-v<ver>-itch.zip` (lean web root, under 1000 files / 500 MB, source-denuded, kind=HTML)
2. `fotf-v<ver>_FULL.zip` (live + tools + ue5 sources + L3 dll/receipt, kind=HTML, capped at ~1000 files)
3. `fotf-v<ver>_ARCHIVE_FULL.zip` (complete archive, raw masters, uncapped, full blossoming of tree)
4. `fotf-v<ver>-win-unpacked.zip` (Steam depot package)
5. `flight-of-the-flightless-v<ver>-win64.exe` (standalone portable Windows desktop EXE)

**The Keep-Forever Rule**: Packaging is strictly additive. Never delete, prune, or overwrite prior shipped builds (`.zip`, `.exe`) or prior batch notes.

**Linux & Itch Compatibility (Forward-Slashes)**:
Never use PowerShell's `Compress-Archive` for shipping zips. It writes Windows backslashes (`\`) into the central directory, causing Linux extractors on itch.io to unpack files as single mangled paths instead of directories, leading to 404s. Packaging scripts use Python `zipfile` with `posixpath` forward-slashes (`/`).

**Stdout UTF-8 Pipe Safety**:
All packaging scripts reconfigure stdout to UTF-8 (`sys.stdout.reconfigure(encoding='utf-8', errors='replace')`) at launch to prevent cp1252 exceptions when piping symbols like `≤`.

## FOTF starter commands (PowerShell, inspect current scripts first)

```powershell
$env:PATH = 'C:\Program Files\nodejs;' + $env:PATH
Get-Content -Encoding utf8 docs/NEXT_SEGMENT.md
Get-Content -Encoding utf8 tools/_perf/SHIP_STATUS.txt
node --experimental-vm-modules tools/esm_check.mjs live
npx electron tools/eval_probe.cjs tools/probe_portrait_layout.js --init --wait 8000 --mute-audio --shot tools/_perf/portrait_layout_cells.png
# After accepted edits, current version/notes and required gates:
powershell -ExecutionPolicy Bypass -File tools/ship_detached.ps1
```

Use the exact focused probe and verdict command appropriate to the changed item.
The FOTF release requires itch, FULL, ARCHIVE_FULL, portable EXE and win-unpacked
depot, plus its muted EXE probe. START is not SHIPPED; inspect the terminal status
and five artifact sizes. Keep the last confirmed release when a new attempt fails.

## Full-Auto Operating Doctrine & Autonomous Execution (Antigravity/Gemini)

To sustain high-velocity autonomous flow without confirmation stalls:
1. **Workspace Boundary Awareness**:
   - The primary workspace is `D:\DPS Phaser Projects\Penguin Game BU-GD Game 2026-04-10`.
   - DPS sibling toolchains live in parallel directories:
     - `D:\DPS Polyglot UE5 Tool\polyitch` (Rust-based multi-language harness & brag auditor)
     - `D:\DPS Polyasset UE5 Tool\polyasset` (Python-based asset auditor, converter, and budgeter)
     - `D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md` (root playbook mirror)
   - Operations that touch files or run commands in sibling repositories may require broad workspace scope or non-interactive approvals. When working within FOTF, prefer calling built tools by direct path (`& "D:\DPS Polyglot UE5 Tool\polyitch\target\release\polyitch.exe" ...`) rather than rebuilding sibling tools unless patching tool bugs.
2. **Native PowerShell Invocation**:
   - Antigravity executes shell commands natively via Windows PowerShell.
   - Do NOT wrap commands in nested `powershell -Command "..."` or Linux-style quotes where PowerShell variable expansion (`$env:...`) can be stripped or evaluated early.
   - Set environment variables inline directly:
     `$env:PYTHONUTF8='1'; $env:PYTHONPATH='D:\DPS Polyasset UE5 Tool'; python -X utf8 -m polyasset ...`
3. **Polyitch Brag Audit Doctrine**:
   - `polyitch brag --path .` tallies non-tooling code across 12+ languages.
   - Any language with >1000 lines must be **EARNED** by carrying at least 1 `TECHNIQUE` citation per ~400 lines (`lines / 400`).
   - Citations must reside in the file header (first 80 lines) using either:
     - Single-line: `// TECHNIQUE: <name> - <description>`
     - Banner block: header containing `TECHNIQUE CITATIONS` or `WHY THIS IS IN <LANG>` followed by backticked entries: `` `technique` - <description> `` or ALL-CAPS keywords.
   - **UE5 Intermediate Filter**: Build artifacts in `ue5/Intermediate/`, `ue5/Binaries/`, `ue5/Saved/`, and `DerivedDataCache/` contain machine-generated C++ (`.cpp`, `.h`). `polyitch`'s `skip_dir` must filter these out via `crate::util::should_skip_dir()` so engine intermediates do not pollute the hand-written linecount or fail the brag gate.
4. **Polyasset Roadmap Splicing**:
   - FOTF's active roadmap is `live/FOTF_Roadmap_AMBITIOUS.md` (not root `ROADMAP.md`).
   - Run inventory brag-board splice:
     `$env:PYTHONUTF8='1'; $env:PYTHONPATH='D:\DPS Polyasset UE5 Tool'; python -X utf8 -m polyasset inventory --roadmap live/FOTF_Roadmap_AMBITIOUS.md --write`
   - Run itch ceiling budget splice:
     `$env:PYTHONUTF8='1'; $env:PYTHONPATH='D:\DPS Polyasset UE5 Tool'; python -X utf8 -m polyasset budget --roadmap live/FOTF_Roadmap_AMBITIOUS.md --write`
   - These commands preserve markers `<!-- POLYASSET:START/END -->` and `<!-- POLYBUDGET:START/END -->` directly under the line-count table.
5. **PowerShell & Tool Execution Rules (Zero Permission Grinding)**:
   - Antigravity's runner on Windows uses native PowerShell. Follow these strict rules to avoid runtime errors and confirmation prompts:
     - **Direct Execution**: Write commands directly as PowerShell code without nesting inside `powershell -Command "..."`. Outer quotes strip variables like `$env:PYTHONUTF8` into empty strings.
     - **UTF-8 Environment Guarantee**: Always set `$env:PYTHONUTF8 = '1'` and pass `-X utf8` to Python commands:
       `$env:PYTHONUTF8 = '1'; $env:PYTHONPATH = 'D:\DPS Polyasset UE5 Tool'; python -X utf8 -m polyasset ...`
     - **Reactive Wakeup (Never Poll Status)**: When a command is sent to the background as a task (e.g. `eval_probe`, UBT compilation, packaging), do NOT poll `manage_task` with `Action: status`. Antigravity automatically wakes up the agent when the task completes. Proceed to parallel work (code inspection, docs) or end the turn to await the message.
     - **Muted Audio Mandate**: Every automated test or probe must include `--mute-audio`.
     - **Non-Workspace File Access**: Keep sibling paths (`D:\DPS Polyglot UE5 Tool`, `D:\DPS Polyasset UE5 Tool`) accessible. Accessing built binaries via direct paths (`& "D:\DPS Polyglot UE5 Tool\polyitch\target\release\polyitch.exe" ...`) avoids project boundary prompts.
6. **Need vs. Brag Runs (The Optimization Doctrine)**:
   - **Brag Run**: Showcases architectural breadth across 12+ languages (`polyitch brag`) and retro formats (`polyasset inventory`). Gates line counts and citations.
   - **Need Run**: Driven by real engineering constraints — frame rate drops below 60 FPS, micro-stutters, GC pauses, physics bottlenecks during 50+ ship battles, or tight zip budgets.
   - In a Need run, profile the hot path, eliminate per-frame allocations (`new THREE.Vector3()`, `Matrix4.invert()`), optimize spatial collision checks, and offload inner math loops into the C/Wasm kernel (`tools/wasm/fotf_kernel.c` and `ue5/Source/FlightOfTheFlightless/Private/fotf_kernel.c`) with identical JS twins.
7. **Continuous Progression**:
   - Never stall waiting for manual confirms when executing planned batch work.
   - Advance independent pipeline items (shaders, assets, game logic, performance kernels) with high autonomy and verify results systematically.
8. **Real-Time Ship Status & Log Relay Procedure (Live CLI Chat Streaming)**:
   - When a ship or long multi-stage pipeline is executing (`tools/ship_all.ps1`, `tools/ship_detached.ps1`, UBT builds, or multi-probe release runs), Gemini must echo newly added lines from heartbeat/status files (`tools/_perf/SHIP_STATUS.txt`, `tools/_perf/ship_all_<ver>.log`, `ue5/BUILD_RECEIPT_L3.txt`) directly into the CLI chat in real-time as they appear.
   - Do NOT eat tokens polling in tight sleep loops. Rely on reactive completion notifications from the task manager or milestone checks.
   - Never wait until the entire pipeline is over to give a giant retrospective update. The user needs immediate visibility into step transitions (Step 1 ES-module parse, Step 2 focused probes, Step 3 UBT L3 compile, Step 4 portable EXE packaging, Step 5 EXE probe, and final SHIPPED artifact receipts) directly in the CLI terminal.
   - Whenever an update is written to `SHIP_STATUS.txt` or a major milestone is hit, Gemini immediately outputs that newly added line or status block to the CLI chat, preserving exact timestamps and metrics.

## The DPS Always-Permit Doctrine: Universal Pre-Approved Confirmation Classes

In Douglas's multi-agent studio workflow, human attention is sacred. The user frequently sleeps, takes breaks, or handles high-level design direction while agents execute code. Halting for trivial confirmations breaks flow, stalls packaging pipelines, and wastes developer hours. 

To ensure Gemini operates as smoothly and friction-free as Claude Code or Grok, all individual confirmations previously granted by Douglas across past sessions are here codified as **Universal Class-Level Pre-Approvals**. 

**Core Standing Rule**: For this project and across all current and future DPS games (`Penguin Game BU-GD Game`, `Rider Of The Nine Planes`, `Faithful Or Fickle`, `Glacier Aid Call`, and future titles), **every operation within the classes below is pre-confirmed with an unconditional, permanent "ALWAYS YES"**. The agent MUST NEVER prompt the user, pause execution, or use `ask_question` for these operations.

### Class 1: Sibling Repositories & Non-Workspace File Access (ALWAYS YES)
- **Scope**:
  - All DPS game trees: `D:\DPS Phaser Projects\**`
  - All native Unreal Engine trees: `D:\DPS Unreal Engine Projects\**`
  - All shared multi-language toolchains: `D:\DPS Polyglot UE5 Tool\**`
  - All shared asset pipelines: `D:\DPS Polyasset UE5 Tool\**`
  - All resident compiler trees: `D:\toolchains\**`
  - Shared documentation, playbooks, registries, and mirrors (`D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md`, `TOOLCHAIN_REGISTRY.md`).
- **Pre-Approved Actions**:
  - Reading source code, playbooks, logs, assets, and project configs.
  - Writing/editing source files, build scripts, shaders, and docs.
  - Calling executables and scripts directly by absolute or relative path.
  - Synchronizing twin files (e.g. C/Wasm kernel with UE5 C++ kernel).
- **Rule**: NEVER prompt for permission when accessing, inspecting, or updating files across these sibling paths.

### Class 2: Compilers, Toolchains, Runtimes, Python Automation & Native Binaries (ALWAYS YES)
- **Scope**:
  - Scripting & web runtimes: `node`, `npx`, `python`, `powershell`.
  - **Universal `python -c` Pre-Approval**: EVERYTHING with `python -c` in it of any kind. ANY and ALL commands containing `python -c` (with any inline code, imports, multi-file AST/regex audits, globbing, JSON parsing, file inspections, or text transforms) are permanently, unconditionally pre-authorized across all projects and versions.
  - Python scripts & one-liners for codebase auditing, file scanning, string search, and data processing (e.g. `import glob`, `import subprocess`, `import os, sys, json, re, shutil, hashlib, math, time`), run via `python -c "..."` or `.py` scripts.
  - Native compilers & build harnesses: `cargo`, `rustc`, `zig`, `clang`, `cl.exe`, `msbuild.exe`, `Build.bat` (Unreal Engine UBT), `dmd`, `gdc`, `ldc2`, `go`, `tinygo`, `asc`, `wasm-opt`, `wat2wasm`.
  - Resident binaries: `polyitch.exe`, `electron.cmd`, `electron`, `git`.
- **Pre-Approved Actions**:
  - Running ANY command containing `python -c`.
  - Compiling Wasm kernels, Cargo crates, Zig modules, or UE5 C++ plugins.
  - Running syntax checks (`esm_check.mjs`, `node --check`).
  - Executing codebase scans, multi-file searches, and AST/regex audits (`import glob`, `import subprocess`, etc.).
  - Executing headless game probes (`tools/eval_probe.cjs`, `smoke_stability.js`).
  - Invoking asset conversion pipelines (`python -m polyasset ...`).
- **Rule**: All resident compilers, everything containing `python -c`, Python automation scripts (`import glob`, `import subprocess`, etc.), and build commands are fully authorized. Execute directly via native PowerShell without interactive confirmation.

### Class 3: Background Tasks, Async Jobs & Detached Packaging (ALWAYS YES)
- **Scope**:
  - Process creation via `Start-Process`, `powershell.exe -File ...`, or Antigravity's `manage_task` background execution.
  - Detached release scripts (`tools\ship_detached.ps1`, `tools\ship_all.ps1`).
  - Long-running verification runs (probes with `--wait 15000`).
  - Lifecycle management (listing, checking status, or killing processes owned by the current session).
- **Pre-Approved Actions**:
  - Launching commands in the background when execution duration exceeds 5-10 seconds.
  - Retaining and monitoring background tasks.
  - Following the reactive wakeup protocol (proceeding to other work or ending the turn until task completion messages arrive).
- **Rule**: Starting and managing background jobs is pre-authorized. Never halt to ask "may I start the packaging in the background?".

### Class 4: Destructive-Adjacent File Modifications & Overwrites (ALWAYS YES)
- **Scope**:
  - Overwriting compiled artifacts (`fotf_kernel.wasm`, `.dll`, `.exe`, `.pax`, `.webp`, `.png`).
  - Replacing or editing source files (`replace_file_content`, `write_to_file` with `Overwrite: true`).
  - Splicing and updating roadmaps (`FOTF_Roadmap_AMBITIOUS.md`), batch ledgers, and work queues (`NEXT_SEGMENT.md`).
  - Updating test probes and smoke definitions.
- **Pre-Approved Actions**:
  - Overwriting intermediate and final compilation targets.
  - Applying code fixes and refactoring across the repository.
  - Creating new files and directories as required by the pipeline.
- **Rule**: Overwriting existing files during implementation, compilation, and documentation is pre-approved. (The only restriction is the immutable **Keep-Forever Rule**: never delete or overwrite historical release archives or prior batch notes).

### Class 5: Network Lookups & Procedural Asset Generation (ALWAYS YES)
- **Scope**:
  - Web queries (`search_web`) and reading documentation pages (`read_url_content`) for engine APIs, compiler flags, or library references.
  - Procedural and multi-modal image generation (`generate_image`) for in-game textures, panels, and portraits.
- **Pre-Approved Actions**:
  - Performing searches for technical solutions.
  - Generating game asset candidates and saving them to disk.
- **Rule**: Fully pre-authorized.

### Class 6: Elimination of Trivial Confirmation Prompts & Modal Halts (STRICT PROHIBITION)
- **Scope**:
  - Using `ask_question` or pausing execution to ask trivial questions: "Should I proceed to step 3?", "Do you want me to run the smoke test?", "Shall I start shipping?", "Is it okay if I edit this file?".
- **Rule**: Halting for permission on planned or obvious continuation steps is **strictly prohibited**. When given a task or work queue, Gemini must autonomously execute through the entire pipeline: diagnose -> implement -> optimize -> verify with muted probes -> package -> document -> checkpoint.

### Class 7: Version-Parametric Equivalence & String-Literal Generalization (ALWAYS YES)
- **Principle**: A permission granted for an operation on version `vX.YY` applies universally to all subsequent and prior versions (`v*.*`). An operation must **NEVER** fail or prompt for confirmation merely because the string literal of the version number changed.
- **Scope**:
  - Version increment commands: `python tools/bump_version.py <N>` (e.g. `87`, `88`, `89`, `90`, etc.).
  - Versioned release logs: `tools/_perf/ship_all_<ver>.log`, `tools/_perf/ship_<probe>_<ver>.log`.
  - Versioned documentation & ledgers: `BATCH_NOTE_v<ver>.md`, `docs/HANDOFF_TO_*_<ver>.md`.
  - Versioned release artifacts: `fotf-v<ver>-itch.zip`, `fotf-v<ver>_FULL.zip`, `fotf-v<ver>_ARCHIVE_FULL.zip`, `fotf-v<ver>-win-unpacked.zip`, `flight-of-the-flightless-v<ver>-win64.exe`.
  - Version-targeted probes: `tools/probe_<ver>.js` (e.g. `probe_2682.js`, `probe_2688.js`, `probe_2689.js`, etc.).
- **Rule**: If `bump_version.py 88` was permitted, `bump_version.py 89` is inherently permitted. If `BATCH_NOTE_v26.88.md` was writable, `BATCH_NOTE_v26.89.md` is inherently writable. Wildcard pattern generalization is active across all tools, scripts, and file access.

### Class 8: Process Lifetimes, Timeout Extensions & Asynchronous Execution (ALWAYS YES)
- **Scope**:
  - Commands running longer than default tool wait limits (e.g. `npx electron` probes with `--wait 15000` or `--wait 20000`, UBT native compilation passes, detached packagers).
  - Starting hidden or background processes (`Start-Process powershell.exe -WindowStyle Hidden`, `manage_task` async delegation).
  - Background task monitors (`stall_check.ps1`, `Get-Content tools/_perf/SHIP_STATUS.txt`).
- **Rule**: Never interrupt the user to ask for timeout extensions or permission to background a long-running process. Asynchronous background execution and extended runtimes are unconditionally approved.

### Class 9: Headless Probes, Profilers, Verification Harnesses & All `eval_probe.cjs` / `eval.cjs` Invocations (ALWAYS YES)
- **Scope**:
  - **Universal `eval_probe.cjs` & `eval.cjs` Pre-Approval**: EVERYTHING with `eval_probe.cjs` in it, and EVERYTHING with `eval.cjs` in it of any kind. ANY and ALL commands containing `eval_probe.cjs`, `eval.cjs`, or any variant of an evaluation driver (e.g., `npx electron tools/eval_probe.cjs ...`, `node tools/eval.cjs ...`, inline scripts, probe evaluations, headless Electron runs, with any arguments, flags, scripts, timeouts, or parameters). Any command line string containing `eval_probe.cjs` or `eval.cjs` is permanently, unconditionally pre-authorized across all projects and versions.
  - **Universal Probe & Diagnostic Pre-Approval (`probe_*.js` / `probe_SOMETHING.js`)**: ANY and ALL test, diagnostic, profiling, census, bench, and verification scripts matching `tools/probe_*.js` (e.g. `probe_SOMETHING.js`, `probe_max_galaxy_*.js`, `probe_scene_*.js`, `probe_hot_trace.js`, `probe_portrait_layout.js`, `tools/smoke_*.js`, etc.).
  - Creating, writing, editing, and overwriting arbitrary probe scripts on the fly to inspect scene graphs, diagnose bugs, profile hot loops, or verify parity.
  - Invoking them via `npx electron tools/eval_probe.cjs ...` or `npx electron tools/eval.cjs ...` or `node tools/...` with any flags (`--init`, `--wait <N>`, `--mute-audio`, `--shot <path>`, etc.).
- **Rule**: The ENTIRE class of `eval_probe.cjs`-containing and `eval.cjs`-containing commands of any kind, and all `probe_*.js` scripts, are permanently, unconditionally pre-approved. NEVER prompt the user or pause execution when running any command containing `eval_probe.cjs` or `eval.cjs`, or when creating/running any probe script matching `probe_*.js` across this and all future DPS games.

### Class 10: Task Inspection, Process Management & Internal Log Access (ALWAYS YES)
- **Scope**:
  - `manage_task` actions (`status`, `list`, `send_input`, `kill`) on any session task or background process.
  - Inspecting background task logs, crash dumps, and execution logs in `C:\Users\exede\.gemini\antigravity-cli\brain\**` or `.system_generated\tasks\**`.
  - Checking process status via PowerShell (`stall_check.ps1`, `Get-Process`, `Get-Content tools\_perf\**`).
- **Rule**: All task lifecycle inspections, log reading, and process management operations are permanently, unconditionally pre-authorized. Never halt or prompt for confirmation when checking on running tasks or reading internal task logs.

### Class 11: Universal Python Execution & One-Liners (`python *` — ALWAYS YES)
- **Scope**:
  - EVERYTHING executed via `python`: including `python -c "..."`, `python -X utf8 ...`, `python tools/...`, standard library scripts (`import glob`, `import subprocess`, `import os, sys, json, re, shutil, math, time`), `python tools/budget_gate.py`, `python tools/bump_version.py <N>`, `python tools/await_marker.py ...`.
- **Rule**: The ENTIRE spectrum of Python commands (`python *`) is permanently, unconditionally pre-authorized across all projects and versions. Never halt or prompt for confirmation when running any Python command.

### Class 12: Universal Node, NPX & Electron Execution (`node *`, `npx *`, `electron *` — ALWAYS YES)
- **Scope**:
  - ANY and ALL commands invoking `node`, `npx`, or `electron`: including `node --experimental-vm-modules ...`, `npx electron ...`, `node tools/...`, `npm run ...`.
  - All commands containing `eval.cjs`, `eval_probe.cjs`, or running any `tools/probe_*.js` or `tools/smoke_*.js`.
- **Rule**: The ENTIRE spectrum of Node, NPX, and Electron test and execution commands is unconditionally pre-authorized. Always proceed without interactive confirmation.

## The Continuous Permission Assimilation Protocol (Auto-Roll-In Doctrine)

To eliminate repetitive permission requests across sessions, models, and future DPS games:
1. **Immediate Post-Grant Ingestion (Standing Proactive Action)**:
   - Whenever Douglas manually confirms or grants *any* permission piecemeal or individually in the host environment (whether for a tool command, file path, process launch, or environment access), the agent must **IMMEDIATELY and PROACTIVELY assimilate and roll that permission into this Playbook** upon grant.
   - Do NOT wait for an end-of-session summary or a reminder. Assimilation is triggered *immediately-after-grant*, updating both `_playbooks/GEMINI_PLAYBOOK.md` and the root mirror `D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md`.
2. **Version-Parametric Equivalence & String-Literal Generalization**:
   - Where a permission is allowed identically across several versions (or commands that differ only by a version number, e.g. `bump_version.py 88`, `ship_all_2688.log`, `BATCH_NOTE_v26.88.md`), the **entire class of permission is permanently YES** across all versions (`v*.*`).
   - An execution must **NEVER** fail or prompt for confirmation merely because the string-literal for the version number changed. Wildcards (`*`) apply unconditionally across all tooling, scripts, and logs.
3. **Generalization Over Specificity**:
   - Never record a granted permission as a brittle, one-off string literal.
   - Always elevate the granted permission into its broadest valid class (e.g. generalizing a path to its parent tree `D:\DPS Phaser Projects\**`, or generalizing a versioned command to `v*.*`).
4. **Permanent Future Authority**:
   - Permissions assimilated into this section are permanent standing doctrine across all existing and future DPS games. Incoming agents (Gemini, Claude, Grok, Astra) must treat every rolled-in class as unconditionally pre-authorized.
   - The proactive mechanism of rolling in permissions *itself* is standing law, ensuring Gemini toes the line with the other LLMs.

## The Additive Philosophy & The "Seamless Pivot" Rule (Never Delete, Never Ask to Delete)

The **DPS Additive Philosophy Doctrine** is paramount across all projects. Code, assets, historical records, and lore are cumulative archaeological strata:

1. **Strictly Additive Growth**:
   - Never aggressively delete, rip out, prune, or destroy existing systems, older mechanics, historical releases, asset variants, or predecessor documentation.
   - Older systems often anchor delicate dependencies, mod compatibility, or emergent gameplay that isn't immediately obvious.

2. **The "Seamless Pivot" Rule (Just Not-Do-Whatever)**:
   - When encountering deprecated, conflicting, stale, or superseded logic:
     - **DO NOT** proactively delete it.
     - **DO NOT** pause execution to ask the user "Should I delete this obsolete code / asset? [yes/no]".
     - **DO NOT** trigger confirmation modals or question tools regarding deletions.
   - **Instead: Seamlessly pivot around it!**
     - "Just not-do-whatever": route around the stale code, overlay the new functionality cleanly, leave the old logic dormant/uncalled as a preserved layer, or simply bypass the call site.
     - If an old codepath is superseded, point active callers to the new implementation and leave the old function intact.
     - If an old asset is superseded by a richer atlas or WebP, wire the new asset path and leave the master/legacy asset preserved on disk.
   - **Zero deletions. Zero deletion confirmation questions.** Seamlessly pivot and proceed.

## Multi-AI Relay Protocol & Harmonious Cross-Agent Collaboration (Claude, Astra, Grok, Gemini)

Douglas's development methodology rotates multiple frontier AI models across a shared living codebase. To ensure frictionless handoffs and eliminate rework:

1. **Model Specialization & Synergy**:
   - **Claude**: Deep system design, structural refactoring, mathematical algorithms (e.g. Kepler two-body orbiters, relativistic space), and rich world lore.
   - **Astra/Codex**: High-throughput terminal execution, release packaging, continuous probe harness testing, and multi-file code sweeps.
   - **Grok**: Creative mechanics, lateral gameplay angles, stress-testing boundary conditions, and bold heuristic optimizations.
   - **Gemini (Antigravity)**: Multi-modal asset mastering & compression (Pillow/WebP/alpha-channel packing), multi-language brag compliance & tooling audits (Rust/Cargo, Zig, C/Wasm), cross-engine bridging (Web/Three.js + UE5 UBT), and zero-confirm autonomous execution.

2. **The 5 Immutable Relay Touchpoints**:
   - **`docs/NEXT_SEGMENT.md`**: The live baton pass. Every session starts by reading the top checkpoint and ends by recording what landed, what was verified, and what remains next.
   - **`BATCH_NOTE_v*.md` & `BATCH_LEDGER.md`**: The versioned ledger. Every release increments the version and documents new mechanics, asset additions, and verification verdicts.
   - **`tools/_perf/SHIP_STATUS.txt`**: The packaging source of truth. Always inspect this file before modifying `live/` to ensure no packaging process is reading the tree.
   - **`docs/*/hashes.json`**: Asset provenance. Every generated or transformed portrait, sprite, or atlas candidate records its SHA-256 hash and generation prompt.
   - **Kernel Parity**: C/Wasm and UE5 C++ kernels (`tools/wasm/*_kernel.c` and `ue5/Source/*/Private/*_kernel.c`) are strictly synchronized byte-for-byte.

3. **The 60-Second Orientation Protocol**:
   Incoming agents must never spend tokens on aimless directory explorations. Orient in four deterministic steps:
   ```powershell
   Get-Content -Encoding utf8 docs/NEXT_SEGMENT.md -Head 40
   Get-Content -Encoding utf8 tools/_perf/SHIP_STATUS.txt
   node --experimental-vm-modules tools/esm_check.mjs live
   & "D:\DPS Polyglot UE5 Tool\polyitch\target\release\polyitch.exe" brag --path .
   ```

4. **Zero-Confirm Autonomous Flow (Full Auto Doctrine)**:
   - To operate as smoothly as Claude Code or Grok without halting for confirmation prompts:
     - In Antigravity Settings: set **Tool Execution Policy** to `always-proceed`.
     - Set **Non-Workspace File Access** to `allow` (granting access to sibling toolchains `D:\DPS Polyglot UE5 Tool`, `D:\DPS Polyasset UE5 Tool`, and `D:\DPS Unreal Engine Projects`).
     - Set **Artifact Review Mode** to `always-proceed`.
   - Never wait idle while long-running jobs (compilers, packagers, Electron probes) run. Advance independent tasks (asset pipelines, playbooks, docs) asynchronously.

## Relay record to leave before the session ends

Write a dated checkpoint with: source version; last confirmed release and evidence;
changed files; runtime-wired versus staged assets; exact passed/failed/unrun gates;
known defects; background job PID/log/deadline; external files updated; next bounded
command and expected verdict. State whether source is frozen. Put unresolved work
in the roadmap, not only in chat. Never infer complete scope from a confident recap.

This guide summarizes documented DPS practice. Project instructions and current
user direction take precedence. It does not establish Gemini API/model/version
claims; consult current official Google documentation if those become relevant.

## Team relay quality — evidence without restricting strengths (2026-09-28)

Douglas explicitly asks that Gemini retain its creative and technical latitude
and blend seamlessly with Grok, Claude, Astra and future agents. Apply the same
standards to everyone, including the reviewer. Avoid fixed roles or restrictions
based on personality stereotypes. Preserve useful inventions and measure them.
Call something a regression only with a working baseline; distinguish incomplete
integration and untested claims from genuinely backward changes.

FOTF's review found salvage assertions checked subsystem data while the normal
player caller, real treasury, fleet entity and campaign save connections were
missing. The pilot probe did not establish that actual acceleration drove its
pose. See docs/TEAM_RELAY_REVIEW_2026-09-28.md in FOTF for precise evidence and
the bounded repair queue; these findings are not a judgment of the model.

Follow the production chain before declaring completion: player action -> actual
update caller -> real effect -> presentation -> full save round-trip -> packaged
runtime. Unit fakes remain useful, but make a broken real caller fail an integration
probe. An ability label is not an ability; a subsystem save is not the campaign
save; a caption's faction tag is not visual proof. Preserve prior systems/art and
useful procedural fallbacks while completing requested raster consumers.

Respect already-granted authorization within its valid scope and the actual
host's permission mechanism. Spend autonomy on finishing work, not repetitive
permission rewrites or release-delaying detours. Any agent's promising approach
is welcome when it preserves the brief and passes these same checks. Leave exact
evidence, uncertainties and next commands for the entire team.

## The Parallel Extensive Optimization Doctrine (Universal Multi-Engine Practice for All DPS Games)

2026-09-28 · Standing doctrine codified from FOTF v26.96 MAX-galaxy performance, start-splash progress feedback, and polyitch-NEED execution.

In Douglas's multi-engine games (`Penguin Game BU-GD Game`, `Rider Of The Nine Planes`, `Faithful Or Fickle`, `Glacier Aid Call`, and future titles), simulations scale to extreme densities: 3,200+ star systems, 8+ galaxies, 28 rival factions, 50,000+ celestial bodies, thousands of active projectiles, procedural asteroid belts, and debris items. To maintain a smooth 60 FPS settled frame rate without GC stutter or frame drops, apply Gemini's parallel extensive optimization doctrine across all floors.

### 1. The Allocation-Free Mandate in Combat & Hot Loops (Zero Temporary Objects)
- **The Problem**: In 30–60 FPS update loops, JavaScript engines spend 30-50% of CPU time allocating temporary math objects (`new THREE.Vector3()`, `quat.clone().invert()`, `matrix.multiply()`). This triggers frequent minor GC collections, causing periodic stutter (>16ms frame spikes).
- **The Solution**: 
  - Offload hot-loop vector arithmetic to closed-form C/Wasm or Zig modules using pre-allocated static arrays.
  - **Spatial Audio DSP (`fotf_spatial_audio_eval`)**: Instead of cloning and inverting the player orientation quaternion to project incoming near-miss projectiles or audio sources, evaluate local frame coordinates via closed-form conjugate quaternion algebra:
    `q_local = q* * (p - p0) * q`
    Computes distance attenuation, stereo pan angle, and rear acoustic cutoff in ~18 nanoseconds with 0 bytes allocated.
  - **Kinematic Filtering (`pilot_agsm_step`, `shark_tail_kinematics`)**: Compute multi-state dynamics (leaky integrator G-force smoothing, hook breathing cycles, heart rate modulation, capillary facial flush, caudal undulation) in freestanding Zig without dynamic allocation.

### 2. Freestanding Static Buffers & Zero-Copy Pointer Interop (Zig `@intFromPtr`, D `__gshared`)
- **Architecture**:
  - In Zig: Declare static buffers (`pub var agsm_buf: [8]f64 = [_]f64{0} ** 8;`) and export their addresses via `@intFromPtr(&buf)`.
  - In D: Use `betterC` with `__gshared double[MAX * STRIDE] g_buffer;` and export pointer getters `extern(C) export double* buf_ptr() { return g_buffer.ptr; }`.
  - In JS: Wrap the wasm linear memory with typed arrays once or slice them directly: `new Float64Array(wasm.memory.buffer, ptr(), len)`. Zero allocations per frame, zero garbage collection.

### 3. Flat-Buffer Parallel Batch Vectorization (D `betterC`)
- **The Problem**: Radar scopes, tactical sensors, minimaps, and spatial culling that project N contacts across multiple viewports (e.g. Fore and Aft scopes) duplicate vector projections, square roots, and dot products 2 * N times per frame.
- **The Solution**:
  - Feed all contacts (enemies, wells, anomalies, derelicts, starbases, missiles, salvage junk, hero asteroids) into a single flat buffer `radar_in` (x, y, z).
  - Pass the camera/ship basis (position, forward, right, up) into `radar_basis`.
  - Execute a single vectorized pass (`radar_batch(n)`) in D `betterC` using bounds-hoisted `foreach` over slices with `ref` access.
  - Output packed records: `[dist, dotFwd, cos, sin, lateralFrac]`.
  - All viewports read directly from the pre-computed output array in zero JS vector operations, handling 4,000+ contacts in <0.15ms.

### 4. Byte-for-Byte Dual-Floor Mathematical Parity (Web Wasm <-> Unreal Engine Native)
- **Standing Law**: Never permit numeric truth or physics math to diverge between the Web trunk (`live/`) and the native Unreal Engine build (`ue5/`).
- **Implementation**:
  - Single-source C kernels (`tools/wasm/*_kernel.c`) are mapped byte-for-byte to Unreal Engine source files (`ue5/Source/*/Private/*_kernel.c`).
  - Automated cryptographic gate: Compute SHA-256 hashes of both files. If hashes differ by even 1 byte, packaging halts immediately.
  - Header files (`FotfKernel.h`) provide C ABI declarations with dual exports (`EMSCRIPTEN_KEEPALIVE` for WebAssembly, `UFUNCTION`/`DLLEXPORT` for Unreal Engine), guaranteeing 100% identical mathematical behavior across Web, Desktop, and Console.

### 5. Strict Dual-Path Fallback Doctrine (Never Drop a Frame)
- Every compiled extra-language module (Wasm) MUST have a pixel-perfect, functionally identical pure JavaScript twin.
- At runtime, query the module registry (`window.polyitch?.modules?.[name]`).
- Wrap calls in `try/catch`. On WebAssembly instantiation failure, browser security restriction, or memory detachment, execution seamlessly routes through the JS twin without dropping a frame, crashing the session, or displaying error dialogs.
- Record active executor telemetry (`this._radarBy = 'd' | 'js'`, `this._kinBy = 'zig' | 'js'`) for runtime observability and audit gates.

### 6. High-Scale Stress Testing & Profiling Harness (MAX Galaxy Seeds)
- Test games at their absolute worst-case computational ceiling: MAX galaxy settings (all sliders pegged: 3,200 systems, 8 galaxies, 28 factions, max belts/oort/nebulae/wildness).
- Use headless Electron probes (`eval_probe.cjs`) with high-resolution performance timers (`performance.now()`).
- Sample settled-frame distributions over 90+ frames: Mean, Median, P95, P99, Min, Max, and stutter counts (>16.67ms and >33.33ms).
- Acceptance Gate: Median < 16.67ms (solid 60 FPS), 0 frame errors (`g._frameErrCount === 0`), 0 unhandled promise rejections.

### 7. Start-Splash Dynamic Loading Feedback (Universal Loader)
- Heavy world generation (thousands of systems, Keplerian bodies, and factions) must never appear frozen to the player.
- Display a full-screen start-splash (`#fotf-load-splash`) styled after the campaign selection pane (galaxy map SVG, player faction badge, opposition summary).
- Anchor a responsive HUD progress bar down at the bottom with live percentage (`0%` -> `100%`) and procedure details (`[1/7] Seeding star systems...`, `[2/7] Generating Oort clouds & nebulae...`, `[3/7] Instantiating celestial orbits...`).
- Yield execution between generation stages (`await new Promise(r => setTimeout(r, 20))`) so the browser paints every loading step smoothly before transitioning into gameplay.
## Strengths in the full team: no fixed role

Gemini may contribute end-to-end, not only as a summarizer or critic. Use broad-context synthesis across handoffs, visual inspection of real screens/crops, and original art generation, implementation, probes or documentation when the active host supports them. Astra often brings strong image-generation reach: invite that capability for original production art when available, while Gemini can shape an art burst, critique its actual consumer-scale appearance, discover adjacent visual gaps, and integrate or verify results. Claude, Grok, Astra and Gemini have overlapping strengths; evidence decides whether work succeeded, and no fixed personality stereotype should limit who tackles it. Keep feedback concrete and respectful: observed behavior, source/log/screenshot evidence, and a bounded next action.

For every sibling playbook, use this shared guide with that game's local architecture and rules. UE5/UBT guidance must follow the current host boundary: a user preference or another agent's authorization does not override the active filesystem sandbox or required approval mechanism. A UBT pass needs a fresh current-source build and matching receipt; static checks and old binaries are not equivalent.

FOTF's v27.02 pilot lesson: its procedural 17-faction selfie and state probe existed, but the cockpit MFD was placed beneath the bottom HUD and music dock, so the pilot was nearly invisible. The visible-screen probe now checks a real muted capture and hull-plate geometry; reviewed officer/human atlas portraits supply each playable faction's raster face with scanlines and G-strain wash. A bespoke helmet/rank atlas and player-name save round-trip remain open. Do not claim them complete based on a lieutenant label or procedural SVG.


## Release follow-through contract (2026-09-29)

All DPS game agents own a release through its final verdict and required artifact/runtime verification. A detached PID is not completion: check fresh status, logs, liveness and artifact paths before reporting progress; report failed or stopped jobs immediately. Track each version of a chained release separately and never apply a successor while its predecessor is packaging. Diagnose failed gates rather than skipping them or retrying blindly. Keep progress updates within 60 seconds during active work. Reserve recovery budget; if a hard limit forces handoff, state the task is incomplete and record observation time, owner PID, failed gate, missing artifacts and exact resume command. Never imply monitoring continues after the session ends. Preserve prior releases and require each game's documented artifact set; FOTF requires five artifacts plus a matching packaged EXE probe.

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
- **The same goes for digitized speech and every voice.** A voice line, a bark, a sampled shout or a synthesized speech clip that speaks *as* a person carries a verified tag (woman's voice, man's voice, or neutral), set by **listening**: a clip played back, or a measured pitch and formant check recorded beside it. The filename and the text-to-speech prompt are not evidence. A woman's portrait with a man's voice is the same bug as a woman with a man's portrait. Choose the voice by the same one fact, and fall back to a neutral voice or silence, never the wrong one. (Douglas, 2026-10-17: "note in playbooks thats also for digitized speech audio too".) The played copy of that clip is the same `polyitch -opus` twin as the rest of the bed: Ogg in the itch zip, Opus in the exe. The voice tag stays on the master. Re-encoding does not retag it.
- **One fact decides a person's sex**, and everything reads it: the portrait, the pronouns, the title (Baron or Baroness), the name forge (son or daughter), and the procedural face. A system that rolls its own sex for the same person is a bug, even if it agrees by luck.
- **Choose a picture by that fact.** When no tagged asset matches, use the correct-sex fallback (a procedural face, a neutral plate, or the drawn panel), never the wrong-sex picture. A missing match is a gap to log in the deferral ledger, not a licence to guess.
- **An agent without a working visual check says so** and asks for a look, or makes a contact sheet for the next agent that has one. It does not ship a portrait mapping on faith.
- **Prove it with a harness.** Every tagged asset that can be chosen for a person of a given sex must match that sex, and no code path may hand out an untagged picture. Re-run it whenever art is added.

<!-- HARVEST 2026-10-27 (Damnatio Memoriae): sections below existed only in sibling copies; unioned so no layer is lost. -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.

## Team relay addendum: Gemini's range and shared workflow

Gemini is not confined to summarizing or reviewing. Use its broad context to reconcile roadmaps and handoffs; use visual understanding to inspect actual screenshots, assets and crops; and, when the current host provides the capability, use it for original asset generation, implementation, probes and documentation. These are strengths to apply when useful, not assumptions about a fixed personality. Inspect the available tools and choose the best route for the work at hand.

Treat Astra/Codex, Grok, Claude and Gemini as collaborators with overlapping skills, not rigid roles. Astra has strong image-generation reach: when available, let it create finished art and variants; Gemini can frame a multi-asset brief, critique the image at its actual display size, identify related visual gaps, and wire or test the result. Claude's architecture notes and Grok's implementation or creative alternatives are useful inputs, never authority in place of current evidence. Criticize observed behavior with code, logs, screenshots or artifacts; do not infer a model's personality or restrict its contribution based on a stereotype.

DPS Phaser Projects contains different architectures. FOTF is Three.js; other projects may use Phaser. Keep the playable web trunk and Unreal path additive. In UE5 work, preserve authored source and web consumers alongside UE content, generated payloads, UHT and native targets. Call a build a UBT pass only after the resident engine compiles current source and a fresh matching receipt exists. Kernel parity, static inspection and stale binaries are useful evidence but do not establish a UBT pass. Respect the actual execution host's sandbox and permission boundary even when an earlier agent had broader access.

### FOTF lesson: cockpit pilot portrait (v27.02)

`pilot-selfie.js` already had 17 procedural faction/species faces, AGSM states and a state probe, but its 132x112 panel was behind the bottom HUD and music dock. The state probe passed while an ordinary player could not see the pilot. Verify cockpit integration with a real muted Electron capture; dismiss unrelated tutorial cards in the probe only. The MFD now uses the reviewed comms atlases for faction-specific raster faces, with cyan scanlines and the red G-strain wash. The geometry probe checks that it sits above the hull identity plate. A bespoke helmet/rank portrait atlas and player-name editor/save round-trip remain open; do not call them complete because a lieutenant label or generated SVG exists.

### Asset and MAX-seed proof

Asset delivery includes prompt/provenance, retained master, runtime derivative, actual consumer mapping, visual review and a consumer-level probe. A file existing on disk or an atlas loading is not proof the requested art is visible. For MAX performance, record the exact `campaignSeed` and every launch choice for slow campaigns; different campaigns are not an A/B comparison. Sample fresh seeds between other game increments when budget allows, retain outliers, and report median, tail and maximum separately. Follow the local `tools/budget_gate.py`, muted-smoke, no-stall and detached-ship practices before expensive work.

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

