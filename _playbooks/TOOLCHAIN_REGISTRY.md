# TOOLCHAIN REGISTRY — one resident copy of each build tool

**Single source of truth for where the shared build toolchains live on this
machine.** The playbooks (`MULTI_ENGINE_REMASTER_PLAYBOOK`,
`WEB_TO_UE5_MODERNIZATION_PLAYBOOK`, `MIGRATION_BATCHING_PLAYBOOK`) all point
here. **Binding rule: CHECK THIS FILE / THE PATH BEFORE INSTALLING ANYTHING.**
Each toolchain is installed ONCE, machine-wide, and every project references the
same resident copy. Never re-install per-project (LLVM alone is ~2.5 GB).

Last verified: 2026-08-13 (polyasset converters on `D:\toolchains`: ffmpeg, libwebp, oxipng, flac).
**C: was emptied on purpose.** That free space is not a budget for new SDKs.
**Keep C: above 150 GB free.** Measure before any install
(`Get-PSDrive C` / `polyasset doctor`). If a write would push C:
toward that floor, it goes on D: or it does not happen.
**Obviously do not install brand-new ~50 GB stuff on C:** (another UE, a
full VS/emsdk/wasm-tools dump). That undoes the balance we just achieved
and it upsets the user. Large install → `D:\toolchains` or a conversation.
New compilers, workloads, and tools go on **D:** (`D:\toolchains\<name>`,
or `D:\DPS Polyglot UE5 Tool` / `D:\DPS Polyasset UE5 Tool` for the
packagers). Do not `winget install` SDKs onto C:. Rustup and the resident
LLVM stay on C: only because they already live there and reject a copy.
polyitch glue must stay fail-soft (see `POLYGLOT_ITCH_PLAYBOOK` §Fail-soft glue).
Do not pass `\\?\` paths to `dotnet publish`. Do not invent a second emsdk on C:.
When polyitch stumbles, fix the tool *and* `POLYGLOT_ITCH_PLAYBOOK` in the same sitting.
Any install that sitting needs is still on D:.

## The registry

| Toolchain | Purpose | Resident location | Probe (bash) |
|---|---|---|---|
| **polyitch (Rust CLI)** | Extra-language Wasm → itch HTML zip (Rust/Zig/Go/AS/Python/clang kernels grafted into the JS client). UE5 still does not export HTML5. See `POLYGLOT_ITCH_PLAYBOOK.md`. | `D:\DPS Polyglot UE5 Tool\polyitch` · `tools\polyitch.ps1` | `polyitch doctor` |
| **polyasset (Python CLI)** | Extra file formats → itch HTML zip (DOI/DOA/TLD/GLD house formats, QOI, retro stills, ffmpeg twins). PNG/WAV fallback. See `POLYASSET_PLAYBOOK.md`. | `D:\DPS Polyasset UE5 Tool\polyasset` · `tools\polyasset.ps1` | `polyasset doctor` |
| **vork (headless 3D/VFX)** | Official, unmodified renderer (Nullframe, Inc.; vork Preview License: free incl. commercial and agent-driven; no modified redistribution, no hosted render service; what we render is ours). Called through `polyasset vork`, which checks GitHub for a newer vork on every call, upgrades it cleanly, forecasts each render and runs it under gentle. See `POLYASSET_PLAYBOOK.md` §vork. | `D:\toolchains\vork\vork.exe` (retired: `D:\toolchains\vork-prior\`; shader cache `%LOCALAPPDATA%\vork`) | `polyasset vork status` |
| **Rust (rustup)** | Builds polyitch itself; `wasm32-unknown-unknown` + wasm-bindgen. **Stays on C:** — rustup will not accept a copied toolchain. | `%USERPROFILE%\.cargo\bin` + `%USERPROFILE%\.rustup` | `cargo --version` |
| **Zig 0.16** | `wasm32-freestanding` jam modules | `D:\toolchains\zig` | `zig version` |
| **Go 1.26 + TinyGo 0.41** | TinyGo `-target wasm` (stock `go` cannot ship a browser module) | `D:\toolchains\go` · `D:\toolchains\tinygo` (`TINYGOROOT`) | `tinygo version` |
| **Emscripten 6.0.5** | C/C++ → Wasm (moved off `C:\Users\…\dev\emsdk`) | `D:\toolchains\emsdk` (`EMSDK`, `EM_CONFIG`) | `emcc --version` |
| **Binaryen + WABT** | `wasm-opt`, `wat2wasm`, `wasm-validate` | `D:\toolchains\binaryen\binaryen-version_131\bin` · `D:\toolchains\wabt\wabt-1.0.41\bin` | `wasm-opt --version` |
| **wasm-bindgen / wasm-pack** | Rust → JS glue | `%USERPROFILE%\.cargo\bin` (small CLIs) | `wasm-bindgen --version` |
| **AssemblyScript** | `asc` via npm (tiny; stays with Node on C:) | npm global | `asc --version` |
| **LLVM (clang + wasm-ld)** | Compile kernel `.c` → `.wasm` for the browser (freestanding, no libm) | `C:\Program Files\LLVM\bin` | `ls "/c/Program Files/LLVM/bin/clang.exe"` |
| **UE 5.8** | UnrealBuildTool L3 native compile of the dual-path kernel + subsystems | `C:\Program Files\Epic Games\UE_5.8` | `ls "/c/Program Files/Epic Games/UE_5.8/Engine/Binaries/DotNET/UnrealBuildTool"` |
| **MSVC (VS 18 Community)** | UBT's C++ compiler (cl.exe) | `C:\Program Files\Microsoft Visual Studio\18\Community\VC\Tools\MSVC\14.50.35717` | `ls "/c/Program Files/Microsoft Visual Studio/18/Community/VC/Tools/MSVC"` |
| **MinGW gcc (WinLibs UCRT)** | gcc-compiled parity harnesses (C kernel === JS twin) | `C:\Users\exede\AppData\Local\Microsoft\WinGet\Packages\BrechtSanders.WinLibs.POSIX.UCRT_Microsoft.Winget.Source_8wekyb3d8bbwe\mingw64\bin` | `which gcc` (on PATH) |
| **Node** | JS twins, parity tests, Playwright driver (`node --check`, `.mjs`) | on PATH (v22.x) | `node --version` |
| **Chrome** | Playwright `channel:'chrome'` for in-browser verification | `C:\Program Files\Google\Chrome\Application\chrome.exe` | `ls "/c/Program Files/Google/Chrome/Application/chrome.exe"` |
| **Playwright** | Browser driving; `playwright-core` installed per-scratchpad (small) | scratchpad `node_modules/playwright-core` | `node -e "require('playwright-core')"` |

## Rules
1. **Probe before install.** Before any `winget install` / download, run the
   probe above. If the path exists, USE IT — do not reinstall.
2. **clang not on PATH?** winget's LLVM does not always add `bin` to PATH.
   Reference `C:\Program Files\LLVM\bin\clang.exe` / `wasm-ld.exe` by full path
   (or prepend to PATH for the shell). `tools/build_wasm.ps1` should look there.
3. **One copy, machine-wide.** These are not vendored per project. Only the
   *outputs* (the compiled `.wasm`, the UE `Binaries\...dll`) ship in a project's
   zip — never the toolchain itself.
4. **Install commands (only if the probe fails):**
   - **Anything new: unpack under `D:\toolchains\<name>`, then add that `bin` to User PATH.** Never default-install to `C:\Program Files`. C: having free space is not permission — that space was reclaimed.
   - LLVM: `winget install --id LLVM.LLVM -e` (~570 MB download, ~2.5 GB installed) — already resident; do not reinstall.
   - Rust: leave rustup on C:. Do not copy `.rustup` to D: (rustup rejects the copy).
   - MinGW: `winget install --id BrechtSanders.WinLibs.POSIX.UCRT`
   - UE / MSVC: via Epic Games Launcher / Visual Studio Installer (large; manual).
   - Zig / TinyGo / Go: already at `D:\toolchains`. Do not `winget upgrade` them onto C:.
5. **Uninstall only reclaims space, not capability for already-built outputs.**
   A compiled `.wasm` / `.dll` keeps working after its toolchain is removed.

## ⚠ UBT / UBA memory livelock (bit me 2026-07-28) — this box has 32 GB RAM
Default UE 5.8 builds use **UBA (Unreal Build Accelerator)**, which parallel-spawns
many `cl.exe`. On this **32 GB** machine UBA's "low on memory" governor (it counts
the ~93 GB commit limit = RAM+pagefile, not physical) **kills and retries the same
compiles forever** — a livelock that never finishes and leaves the old dll/receipt in
place (looks like success; it isn't — check the dll mtime/size actually changed).
**Fix:** disable UBA + cap parallelism:
```
& "C:\Program Files\Epic Games\UE_5.8\Engine\Build\BatchFiles\Build.bat" `
   <Module>Editor Win64 Development "<...>\X.uproject" -WaitMutex -NoUBA -MaxParallelActions=2
```
`tools\ubt_build.ps1` (per game) auto-resolves engine/MSVC/target but does NOT forward
these flags — call `Build.bat` directly when memory-constrained. Verify success by the
dll growing/updating + `Result: Succeeded`, not just exit 0.

## WASM build recipe (uses the resident LLVM)
```
powershell -ExecutionPolicy Bypass -File <game>/tools/build_wasm.ps1
# → <game>/live/<kernel>.wasm   (loader auto-prefers it; JS twin is the fallback)
```

## Python asset/edutainment libraries (resident, machine-wide)

**BREADCRUMB — read before generating any game art, diagrams, or science
visuals, and before `pip install`-ing something that's already here.** These are
installed once for the Store Python 3.12 and used across projects for the
*generative* pipeline (Token Jam et al. want art/audio/data made from code, not
hand-drawn). Probe: `python -c "import <mod>"`. Last verified 2026-07-28.

| Library | Core purpose | Extra use for edutainment (popularising obscure science) |
|---|---|---|
| **numpy** | Array math powering every generator | Fields, cellular automata, linear algebra demos, signal buffers |
| **Pillow (PIL)** | Raster sprite/texture/background generation (see `Token Jam .../tools/gen_assets.py`) | Rendering labelled diagrams, spritesheets, before/after science panels to PNG |
| **scipy** | Signal/ODE/spatial/stats/special functions | Simulate the actual phenomenon: orbits & ODEs (`integrate`), waves/FFT (`signal`), diffusion, distributions (`stats`), Bessel/Legendre (`special`) |
| **matplotlib** | Publication-quality plots/figures → PNG/SVG | The workhorse for explanatory charts: phase portraits, spectra, field plots, animated concept frames (`FuncAnimation`) |
| **sympy** | Symbolic math (pure-python) | Show the *derivation*: exact equations, step-by-step algebra/calculus, LaTeX render of the formula being taught |
| **networkx** | Graphs/networks (pure-python) | Molecules, circuits, food webs, state machines, graph-theory & causal-diagram edutainment |
| **opensimplex** | Simplex/Perlin coherent noise (tiny) | Procedural terrain/clouds/tissue textures, organic backgrounds, noise-vs-structure demos |
| **svgwrite** | Programmatic crisp vector SVG (tiny) | Scalable schematic diagrams, geometry/optics ray figures, infographic overlays |
| **imageio** | Read/write images + GIF/MP4 sequences | Export generated *animations* (a concept evolving over time) as shareable GIF/MP4 |

Install (only if a probe fails): `python -m pip install scipy matplotlib opensimplex svgwrite networkx sympy imageio`
Candidates deferred as heavier / niche (add on demand): `scikit-image`, `shapely`,
`colour-science`, `manim` (animated math explainers — great for edutainment but a large install).

### ⚠ Store-Python gotcha (bit me 2026-07-28)
`python` on PATH is the **Microsoft Store execution-alias** shim
(`C:\Users\exede\AppData\Local\Microsoft\WindowsApps\python`). In the **git-bash
(Bash tool)** it intermittently returns **exit 127** ("command not found") with no
output, so `python foo.py >/dev/null` fails *silently*. Fixes, in order:
1. **Run Python through the PowerShell tool**, not the Bash tool — it invokes the
   Store interpreter reliably (`$env:PYTHONUTF8=1; python script.py`).
2. Or call the resolved real exe:
   `"/c/Program Files/WindowsApps/PythonSoftwareFoundation.Python.3.12_*/python3.12.exe"`.
3. Always set `PYTHONUTF8=1` (or `-X utf8`) — the console is cp1252 and dies on
   `→`/`α` etc. in `print()`.
PowerShell surfaces native crashes as exit codes: e.g. `-1073741676`
(`0xC0000094`, integer divide-by-zero) — a size-1 `ImageFilter` kernel triggered
exactly this. Bash's 127 hid it; PowerShell revealed it. Prefer PowerShell for Python.

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked. Before a trim, `polyitch -opus` is the encode that lightens the played bed: Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe, masters kept, music and SFX both. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.

## Gemini production relay

Use the shared D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md together with this project's local rules. Gemini can contribute synthesis, art generation, implementation, tests and review wherever the active host supports them; Astra, Claude, Grok and Gemini have overlapping strengths, so judge work by code, runtime evidence and receipts rather than fixed roles or personality claims. For UE5, call UBT complete only with a fresh current-source build and matching receipt; preserve the web consumer and asset provenance.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.

<!-- DPS:FAB-PLUGIN:2026-10-28 -->
## Fab plugin and UBT (pointer) — 2026-10-28
The engine is one resident install shared by every project, so a launcher update to one of its plugins reaches them all at once. If UBT fails with a RulesError naming a Fab module (first seen as `FabToolset`, after a launcher update to UE 5.8 on 2026-10-28), switch Fab off in that project's `.uproject` (`"Plugins": [{ "Name": "Fab", "Enabled": false }]`) and log it. At every later UBT pass, try it back on, and keep it on if UBT passes. Ask the user (Douglas) first when the project uses Fab content, when the fix would touch the engine install every project shares, when it would change a shipped artifact, or when it would go across a batch of projects. Full rule: TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK §Fab switched off for UBT, and when to switch it back on.


<!-- DPS:SKILLS-NAME-ONLY:2026-10-29 -->
## Name-only skills, back on at once (pointer) — 2026-10-29
Twelve skills synced from claude.ai are set to `"name-only"` in `skillOverrides` in `~/.claude/settings.json`, which saves about 2.1k tokens a session: docx, pdf, pptx, xlsx, docs, deep-research, skill-creator, chrome-browser, built-in-browser, computer-use, morning and import-memory. They can still be called by name; call them whenever a step needs them. At the first real problem, restore one without asking Douglas: it is refused as disabled, it is missing, it was needed but not picked up, he asks for it, or a playbook step calls for it. Run `node "D:/dps phaser projects/tools/skills_on.cjs"` (all of them) or add names to restore just those, carry on, and tell him afterwards. Never stall a task over one. The `rust-analyzer-lsp` and `clangd-lsp` plugins stay on (polyglot needs them). The full rule is in AGENTIC_SESSION_HYGIENE_PLAYBOOK.md.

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

<!-- DPS:FAB-BACK-ON:2026-10-29 -->
## Fab back on: UBT passes again (field note, Damnatio Memoriae v2.84, 2026-10-29)

The `FabToolset` RulesError from 2026-10-28 is gone on the shared UE 5.8 install. Following the
rule ("at every later UBT pass, try it back on, and keep it on if UBT passes"), Damnatio switched
Fab back on in its `.uproject` and rebuilt. UBT passed (23 s, the receipt rewritten), so Fab stays
on there. Any other project that switched Fab off on 2026-10-28 should try it back on at its next
UBT pass, and keep it on if UBT passes.


## 2026-11-06 — GENTLE'S EASY BUTTON: the RAM release (Douglas: "like a button you could push in the MSI laptop")
**What it is.** MSI Center (MSI's answer to Alienware Command Center) has a one-press memory release that "frees a
third of all RAM". Under the hood such buttons TRIM EVERY PROCESS'S WORKING SET (`EmptyWorkingSet`, what Windows
itself does under pressure) and, from an elevated service, FLUSH THE MODIFIED-PAGE LIST. gentle now has the same
button. Nothing is lost: a trimmed page waits in the standby list (still RAM, still "available") or goes to the
pagefile if it was dirty; a program faults back what it touches, so apps are briefly sluggish and nothing else.
Emptying the STANDBY list (RAMMap's "Empty Standby List") would NOT help: gentle measures `ullAvailPhys`, which
already counts standby. Never trimmed: System, Registry, smss, csrss, wininit, services, lsass, winlogon, Memory
Compression, dwm (the desktop would stutter), audiodg (gentle's canary), fontdrvhost, and gentle itself.

**How to press it.**
```
python "D:/dps phaser projects/tools/gentle.py" release                 # the button, by hand
python "D:/dps phaser projects/tools/gentle.py" run --preset ship --release -- <command>   # on a job
```
`--release` presses it ONCE before a refusal (then re-checks; the floor does NOT move) and ONCE when a running job
comes within 0.5 GB of its floor (the job's own processes are spared). Elevated, it also flushes the modified list.
Every press prints `GENTLE-RELEASE RAM before X GB available -> after Y GB available (+Z GB); trimmed N processes,
modified list flushed|not flushed; <why>` and the job's verdict line carries `"ram_release": [...]`; both go to
`_gentle/release.jsonl`. **RULE (every CLI: Claude Code, Codex/Astra, Cursor, Grok, Gemini, Muse): repeat every press's
before -> after in your chat reply at the time it happens, without exception.** The rule is also in each CLI's own
instruction file (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, `~/.grok/AGENTS.md`, `~/.gemini/GEMINI.md`).

**The freestanding command (Douglas, 2026-11-06).** Type `easybutton` in PowerShell or in a command prompt.
It lives in `D:\DPS Easybutton` (`easybutton.cmd` and `easybutton.py`) and is on the user PATH. It is the
same press as `gentle.py release`. Every run echoes `GENTLE-RELEASE RAM before X GB available -> after Y GB
available` to that window. Its ledger is `D:\DPS Easybutton\release.jsonl`. An elevated window also flushes
the modified list; a normal window still trims and still prints the before and after.

**Recursion, the same rule as polyasset and polyitch.** Any refinement of this button, including one found
while shipping or improving a game, is written into `D:\DPS Easybutton\easybutton.py` in that same sitting,
and any refinement made in the freestanding app is written back into `gentle.py` `release_ram` in that same
sitting. The two copies stay the same press. Do not finish the sitting with them apart. The floors never move.

**On every ship it is considered with the rest of gentle**, and pressed above all for the steps that need the most:
- the EXE: `electron-builder --win portable dir`, the unpacked `--ak-smoke`, the depot zip, the PORTABLE smoke (the
  portable unpacks ~0.4 GB and then runs Electron at ~4.3 GB: ALTARCATION v1.60's was stopped twice at the floor);
- the UBT build (`--preset ubt`, wants 8 GB free to start: press the button first);
- Chrome probes (each ~4.5 GB under software GL; v1.63's and v1.64's first seals were stopped at the floor).
The itch zips rarely need it, but it costs nothing to pass `--release` there too. ALTARCATION's `tools/ship_release.py`
passes `--release` on every step and echoes each press into its own output and its receipt (`ram_releases`).
If one press is not enough, the owner's own programs are holding the memory: ASK (close the browser, the tray apps),
never lower a floor.


## 2026-11-06 — LEARNED ON ALTARCATION'S JAM NIGHT: headroom, surge, UBT's first run, Windows traps
- **Size workers from what is free, not from a constant.** `gentle.py headroom --per-gb N [--preset P] [--most M]` =
  how many workers of N GB fit above the preset's floor plus a 2 GB margin, at most the cores, at least one.
  Measured sizes: cl.exe on a UE module ~2.5 GB, a Chrome probe on software GL ~4.5 GB, a node gate ~1 GB, an
  ffmpeg/polyitch encode ~0.5 GB, the Electron exe's smoke ~3.4-4.3 GB, electron-builder ~2.5 GB.
- **Surge inside ONE gentle job** (`tools/surge.py`, ALTARCATION): commands side by side, available RAM measured again
  before EVERY launch (the next starts only if it still fits above floor + 2), never killing for RAM (gentle's watch
  does that, after one press of the button), one log per command, exit code = how many failed. Raise the job's
  `--cap-gb` to per_gb x workers + 1; never lower a floor. Keep a TIMING probe (load budget) alone: contention would
  skew what it measures.
- **UBT's first run is a disk scan, not a hang.** "Creating makefile ... (no existing makefile)" then minutes of
  near-zero CPU: sample the UBT process twice (CPU seconds) and its read counters (`Win32_Process ReadTransferCount`);
  ALTARCATION's read 66 MB / 13,600 ops every 6 s while scanning the installed engine. Only after the makefile do the
  actions run, and THAT is where `-MaxParallelActions` (from headroom) pays: 8 actions in 7.4 s at 6 wide. The
  makefile is kept, so the second build skips the scan. A livelock looks different: no CPU AND no reads.
- **ctypes on Windows: declare what you call.** A module that already set `GetCurrentProcess.restype = HANDLE` hands
  back a 64-bit pseudo-handle; passing it to an undeclared function raised "int too long to convert". Give every new
  call `argtypes`/`restype` (OpenProcessToken, AdjustTokenPrivileges, EmptyWorkingSet, NtSetSystemInformation).
- **`python -I` hides the user site-packages** where numpy and Pillow live on this box: the project's own tools run
  without it (keep -I for untrusted downloads). The UE-bundled Python has no Pillow: a step that needs it finds a
  Python that does (ALTARCATION ship_release.py `pil_python()`).
- **Two copies of one helper drift** (gentle's shared copy and a project's D: contingency): patch by anchoring on lines
  BOTH share, apply to scratch copies of both, diff the results, then install.

- **THE COURTESY PRESS (2026-11-06):** after every seal (and after any long heavy session), press the button once more
  and repeat its before -> after in chat, so the owner's box is left clean if he is done for the day. ALTARCATION's
  `tools/ship_release.py` does it as its last act (the line also lands in SHIP_STATUS.txt).
