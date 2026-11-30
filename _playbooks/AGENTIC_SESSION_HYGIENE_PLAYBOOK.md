# Agentic Session Hygiene Playbook



## THE THOUSAND-FILE CAP — pack, do not cut

**itch.io caps an HTML5 upload at 1000 FILES.** Not megabytes: files. A project
that keeps multiplying its asset corpus — and these projects do, because the
brief keeps asking for more — will hit it, and it will hit it at PACKAGING time,
which is the worst moment to discover a structural problem.

Anjin Bay v1.90 hit it at **1,566**: 980 rasters, 220 heightfields, and the house
formats. The instinct is to generate fewer assets. **That is the wrong answer.**
Stop paying a file per asset instead:

* **Strips, not atlases, for anything that TILES.** Every weathering state of a
  material, and every hour of a sky, ships as one horizontal strip and is sliced
  apart at load into its own canvas. It must be a strip and not an atlas because
  a repeat wrap on an atlased region wraps the *whole atlas* — a sliced cell
  copied into its own canvas stays a genuinely independent tileable image. One
  file and one request instead of eight. 980 authored surfaces became 344 files.
* **Atlases are still right for anything that does NOT tile** — icons, portraits,
  mon, plates, UI. Use `polyasset consolidate --pack --atlas`.
* **Pair files where a format allows it.** A per-site `.json` beside a per-site
  `.bin` doubles a heightfield set for no reason.
* **Count before you ship, not at the end.** `find dist -type f | wc -l` is a
  one-line tripwire and it belongs in the verify chain, not in the packaging
  step where it is already too late to be cheap.

### The bug that hides under the cap

Investigating the count turned up the worse problem: **almost none of the new
rasters were being fetched by anything.** Authored-but-not-delivered, in the
asset corpus itself — the same defect that eats systems, eating assets.

So when a generated corpus grows, ask the second question immediately: *what
fetches this?* If the answer is nothing, the file count is not the problem, it
is the symptom. Wire it, and add a lane that fails the release when a generated
asset family has no consumer.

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

## Windows sandbox launcher field note

When a sibling DPS tool reports `ENOENT` for `C:\Program Files\Git\bin\bash.exe`, treat it as a missing execution-host path, not a user permission failure. Preserve the project working directory and use the tool's supported package/module or compiled-binary entry point. For Polyasset, set `PYTHONUTF8=1`, set `PYTHONPATH` to `D:\DPS Polyasset UE5 Tool`, and invoke `python -X utf8 -m polyasset`; do not execute `polyasset\__main__.py` directly because its relative imports require package context. For Polyitch, inspect the existing Rust release/debug target and use its documented PowerShell launcher. Record whether a command reached the tool before classifying the result as a tool defect.
 — head off freezes *before* they happen

---

## ⛔ THE QUIET-HARNESS RULE — a browser harness never reaches the speakers

**Field incident, Anjin Bay, 2026-08-26 to 2026-08-29.** Three days of
`npm run smoke` runs left **386 orphaned Chrome processes** alive on the
developer's machine. Every one of them held a live `AudioContext` from the
game's opening, and they went on playing the game's sound effects — Nakamura's
instrument tone, the VN cursor blips, the shrine bell — out of the speakers, for
days, with no window on screen to show where the noise was coming from. The
owner asked three separate times, across two agents, for it to stop.

**The rule has two halves, and both are mandatory.**

### 1. Audio is verified, never heard

A harness is welcome to prove that audio *decodes* — that is a real assertion
and this project has caught real bugs with it (`polyasset.sound()` returns an
envelope, not an `AudioBuffer`; a fail-soft `catch` hid the misuse until a
browser test asserted the decode). Prove it in the process. **Never on the
user's output device.** Launch every headless browser with both:

```
--mute-audio            # silences the device
--disable-audio-output  # stops Chrome opening the output device at all
```

Neither flag touches `decodeAudioData`, `AudioContext`, or
`OfflineAudioContext`, so every decode assertion still holds. There is no
trade-off here to think about — take both flags, every time.

### 2. Kill the TREE, on every exit path

This is the half that actually caused the incident, and it is a Windows trap
that reads as correct code:

```js
chrome = spawn(chromePath, [...]);      // ...
try { chrome.kill(); } catch {}         // ← WRONG. Kills the launcher only.
```

Chrome's renderers, GPU process, utility processes and crashpad handler are
**separate processes in their own tree**. `child.kill()` signals the one process
Node spawned. The renderers — the ones holding the AudioContext — survive it,
detached and invisible. Every run adds another eight.

```js
function killTree(child) {
  if (!child?.pid) return;
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/F', '/T', '/PID', String(child.pid)], { stdio: 'ignore' });
    else process.kill(-child.pid, 'SIGKILL');   // needs detached:true at spawn
  } catch {}
  try { child.kill('SIGKILL'); } catch {}
}
```

Call it from `finally`, **and** from `SIGINT` / `SIGTERM` / `SIGHUP`, **and**
from `uncaughtException`. An interrupted run is the most likely run to orphan,
because it is the one that skipped the cleanup.

**The PID tree is not enough on Windows, and this is the part that bites.**
`chrome.exe` is a *launcher*: it re-execs the real browser process and then
exits. By teardown time the PID Node spawned frequently has no children left to
walk down from, so even a correct `taskkill /F /T /PID` finds nothing while the
actual browser — renderers, GPU process, crashpad handler — runs on as an orphan
with no parent. Measured on this project: killing the tree alone still left one
nine-process browser behind after every run. **Kill by SIGNATURE as well**, using
the unique `--user-data-dir` stamp the harness set, and call that sweep from
teardown as well as from startup. Verified result afterwards: zero processes and
zero temp profile directories between runs.

### 3. Sweep at startup, not only at shutdown

Shutdown cleanup cannot fix a run that was killed with `-9`. So every harness
sweeps its own leavings **before** it starts, keyed on a signature only it uses
(this project stamps `--user-data-dir=…/anjin-smoke-*`, which is unique enough
to kill on without ever touching the user's real browser):

```js
function sweepOrphans() { /* kill by command-line signature; rm the temp profiles */ }
```

### 4. The general form of the rule

**A test harness may use the machine. It may not be perceptible on the machine.**
No sound, no windows that steal focus, no processes outliving the run, no temp
directories left in `%TEMP%`. If a developer can tell a harness ran by any
sense other than reading its output, the harness is misbuilt. Check for orphans
after adding any harness that spawns a browser, a player, or an engine:

```powershell
Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" |
  Where-Object { $_.CommandLine -like '*<your-harness-signature>*' } | Measure-Object
```

The answer between runs must be zero.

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
New tool / compiler / SDK installs go on **D:** (`D:\toolchains`). C: was
reclaimed on purpose — do not spend that space because a default installer
points at `C:\Program Files`. **Keep C: above 150 GB free.** Probe
(`Get-PSDrive C` or `polyasset doctor`) before any install. **Obviously
do not drop a brand-new ~50 GB tree on C:**. That upsets the balance we
just achieved, and it upsets the user.

This is the packaging half of the project-wide **additive philosophy**: the same
reason agents do not delete modules, data tables, mechanics or assets applies to
the builds those things shipped in.

### Sister tools — suggest them; do not run them unasked

Two packagers live on D:. They do not replace each other.

| Tool | When to **offer** it | Do not |
|---|---|---|
| **polyitch** `D:\DPS Polyglot UE5 Tool` | User said "go polyglot" / extra languages; or a JS feature wave just landed on an already-polyglot game. | Replace `live/`. Touch ABI. Invent compilers on C:. |
| **polyasset** `D:\DPS Polyasset UE5 Tool` | User said "unusual formats" / "tokenize" / **"from nothing" / "invent"**; or `suggest` printed triggers (repeating tiles, unused `.mod`/`.chr`, empty asset tree, generator about to dump PNG-only). Convert *turns* a file. `create`/`invent` *authors* one. | Convert Cola-Coffee's 30k PNGs. Replace the Music System. Delete the PNG/WAV twin. Require a prior PNG "so we can encode." |

```powershell
.\tools\polyasset.ps1 suggest --path "<game>"
```

If it prints triggers, **tell the user** in one paragraph (what would change,
what stays identical, VERSION arithmetic) and wait. Doctrine:
`POLYASSET_PLAYBOOK` §When to suggest · `POLYGLOT_ITCH_PLAYBOOK` §The peristaltic loop.

---


**Portfolio law for every DPS game: past jams being beefed, remasters on the
belt, brand-new titles, dual-path ports, music conversions, UE grafts — all of
them.**

How every AI style (Grok Build, Claude Code, Cursor, Codex, chat agents) stays
alive on Douglas's Windows box while shipping dual-path game work.

© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**

**Forging incident (case study only):** Glacier Aid Call (Micro Jam 062),
2026-08-05 — one afternoon of Grok Build froze PowerShell / the agent shell
**at least seven times** in ~four hours. The game kept advancing; the *process*
kept dying. This playbook is the process fix.

**Scope is not Glacier.** Anything learned here applies to:

| Work | Examples |
|---|---|
| **Beefing past DPS games** | Post-jam polish on old Phaser/Three titles, restoring FULL, bumping versions |
| **Remasters / migration belt** | `MIGRATION_BATCHING` loop, kernel promotion, UBT L3 |
| **Future new games** | Micro jams, full titles, anything that packages itch+FULL on this machine |
| **Conversions** | Music System install, Electron desktop wrap, multi-engine grafts |
| **Any agentic day** on this host that shells out to Python / PowerShell / zip / UBT |

If the work uses a **local shell** and ships a **zip**, this playbook applies —
whether the game is from 2024 or next year.

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\AGENTIC_SESSION_HYGIENE_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\AGENTIC_SESSION_HYGIENE_PLAYBOOK.md`
Game copies: `<game>/_playbooks/AGENTIC_SESSION_HYGIENE_PLAYBOOK.md`

Related: `MIGRATION_BATCHING_PLAYBOOK` · `WEB_TO_UE5_MODERNIZATION_PLAYBOOK`
· `REMASTERING_PLAYBOOK` · `MULTI_ENGINE_REMASTER_PLAYBOOK`
· `NATIVE_WASM_3D_PLAYBOOK` · `MUSIC_CONVERSION_PLAYBOOK`
· `ELECTRON_DESKTOP_PLAYBOOK`
· `STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` (zips ALONE, dist ALONE, UBT ALONE)
· `CONFORMING_TO_VALVE_PLAYBOOK` · `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK`
· `POLYGLOT_ITCH_PLAYBOOK` (polyitch — extra languages in the itch HTML zip)
· `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

**Audience:** **all AI styles.** Chat-only and agentic. Freezes hit the
**local shell / host process**, not one brand of model.

---

## Vite and web-build hygiene

When a JavaScript web game uses Vite, run the production build from the console and inspect its output instead of opening a heavy editor or browser session unnecessarily. Keep `node_modules/`, Vite caches, and generated build artifacts out of lean packages; preserve the source and package lock for reproducibility, and keep any new large tooling on D: according to the toolchain registry.

---

## The one sentence

> **Head off freezes by pacing the host like a scarce resource: small ship
> batches, package alone, short sessions — PowerShell "crashes" on this box are
> almost always RAM + zip + log bloat, not a mystery game bug.**

If you are about to run `package_zips.py` / `ship_*.ps1` *and* three greps
*and* a geo/UBT rebuild *and* keep a 2 000-message session open: **stop.**
That is how the day dies — on Glacier *or* on any other DPS folder.

---

## Head freezes off *before* incident (primary section)

Do not wait for "PowerShell crashed again." Run this as **default operating
mode** on every past-game beef and every future title.

### Session start (every game, every AI)

```text
[ ] Which game folder? Highest dual zips on disk (itch + FULL same version)
[ ] live (or web root) VERSION / stamp agrees with those zips — or note gap
[ ] Rough free RAM: if under ~8 GB free on a 32 GB box → HIGH RISK day
[ ] Plan: at most 1–2 feature units before the next package
[ ] Session budget: if last session was a freeze recovery with 1000+ msgs,
    open a FRESH session — do not stack recovery on recovery
[ ] Read this playbook if you have not today (or after any freeze)
```

### Before any heavy shell (gate)

| About to run… | Gate |
|---|---|
| Dual zip package (`package_zips.py`, `ship_*.ps1`, electron-builder, large Compress) | **Alone.** No parallel rebuilds, multi-file greps of huge trees, second package, UBT, or geo. Packager **auto-refreshes** ROADMAP `## Code-lines inventory` (grand total + language breakdown) for the ship VERSION — do not skip without cause (`--skip-loc` emergency only). |
| UBT / Unreal editor compile | Alone or after package finishes — not concurrent with dual zip. |
| Full music folder copy + package | Music first; package alone after; expect large RAM peak. |
| Geo / 3DEP / OSM rebuild | Alone; package in a later step or session. |
| **Extend an already-built track** (add Blvd, spur, last-mile, etc.) | **Stub + suture only.** Never re-run full `build_track` / 3DEP on the long finished segment. See `tools/geo/extend_track_suture.py` and GEODATA § track extensions. |
| "While we wait" extra tools during background package | **Forbidden.** Waiting is the job. |

### Cadence that prevents freezes

1. **Implement → verify lightly → package once → handoff line in ROADMAP.**
2. Prefer **one ship every meaningful cluster of work**, not every micro-fix.
3. Prefer **new session** after a successful ship if the conversation is long,
   rather than "keep going until the host dies."
4. Prefer **disk truth** (zips + VERSION files) over replaying transcripts.
5. Prefer **path-scoped tools** (grep/read with limits) over dumping whole
   trees into the agent log.

### Early-warning signs (stop and replan — do not push)

| Sign | Meaning | Action |
|---|---|---|
| Free RAM in single-digit GB | Host already stressed | Defer package or clear other apps; no parallel heavy work |
| Session message count in the thousands | Mega-session forming | Finish current unit, ship or handoff, **new session** |
| Session `updates.jsonl` / rewind multi‑MB | Log bloat = RAM pressure | New session before next package |
| Package backgrounded by timeout | Zip is still eating RAM | **Only** wait on that task |
| Second freeze the same afternoon | Recovery loop is the disease | One-page postmortem, lean resume rules, stop transcript archaeology |
| VERSION bumped but no dual zips yet | Mid-ship cliff | Finish ship alone before new features |

### What "beefing a past game" must still do

Same rules as a new game:

- Ship **itch + FULL** at the new version (`MIGRATION_BATCHING` standing order).
- Do **not** "quick Compress-Archive" to save time — backslash 404s **and** RAM.
- Do **not** open five old version zips into context to "compare everything."
- Do **not** run the full harness battery *and then* package if package already
  runs harnesses (double peak).
- If restoring FULL for a high itch-only version: **one restore package alone**,
  then ledger — not restore + three other games in one breath.

### What future new games inherit automatically

When scaffolding a new DPS project, **carry this playbook into `_playbooks/`**
(Rung 0 of migration batching). The first day of a jam is when agents are most
tempted to package every hour — that is exactly when freezes cascade.

---

## Why this is a conversion / remaster / *portfolio* playbook

Anything on the dual-path belt hits the same heavy local machinery:

| Heavy work | Typical cost on this machine |
|---|---|
| `python tools/package_zips.py` / `ship_*.ps1` | Harness battery + **two** large DEFLATE zips; full-file reads into memory common |
| `tools/build_wasm.ps1` / kernel rebuild | Lighter, but often stacked on package |
| UBT / UE editor compile | High RAM; never concurrent with dual zip |
| Geo rebuilds, asset gen, music folder copies | CPU + caches + I/O |
| Session logs under `~/.grok/sessions/...` (or equivalent) | Multi‑MB per long session |

Agents that "just keep going" without pacing this machinery freeze the shell
mid-ship — leaving **live/** at a new VERSION with **no zips**, or wasm/kernel
**stale**. That is worse than going slower. **True for every folder under
`D:\DPS Phaser Projects` and dual-path Unreal remasters.**

---

## Field census — Glacier Aid Call, 2026-08-05 (forging case study)

*This is how we know. It is not a limit on where the rules apply.*

Sessions under that project path, in order. **Msgs** = tool/chat load;
**Updates / Rewind** = on-disk session bloat (MB).

| Session | ~Time | Msgs | Updates MB | Rewind MB | Died while… |
|---|---|---|---|---|---|
| `019fd306` | 10:45–11:32 | 1566 | 9.1 | 7.1 | Long roadmap / early recovery chain |
| `019fd328` | 11:21–11:58 | 1217 | 5.5 | 7.1 | **Freeze recovery #1** |
| `019fd33f` | 11:47–13:07 | 1941 | 18.1 | — | Mission / dispatcher work after freeze |
| `019fd37b` | 12:51–14:26 | 2788 | 11.6 | **23.7** | **Freeze recovery #3** — worst rewind bloat |
| `019fd3c5` | 14:12–14:29 | 840 | 3.7 | — | Packaging **v5.41** wait (backgrounded) |
| `019fd3d5` | 14:30–15:19 | 1571 | 7.9 | — | Skyline / I‑5 / package churn (**close crash #1**) |
| `019fd3fe` | 15:15–15:20 | 245 | 1.6 | — | Finishing **5.53** after 5.52 ship (**close crash #2**) |
| `019fd404` | 15:21+ | — | — | — | Postmortem + lean resume |

**User-facing language:** "PowerShell froze / crashed again."  
**Measured host state at resume:** ~**5.6–5.7 GB free RAM of ~32 GB**; that
project had **300+** historical zips totaling **~100+ GB** (disk free was fine
on D:; **RAM and process pressure** were not).

### Pattern, not coincidence (generalises to every game)

1. Freeze recovery sessions themselves grew **huge** (thousands of messages).
2. Freezes clustered around **packaging** (harness + dual zip) while other tools
   still fired.
3. After a freeze, the next agent re-scanned the whole day — more logs, more
   RAM, **higher chance of the next freeze**.
4. Close pair: package N, immediately bump N+1, crash mid-finish → live claimed
   N+1, **zips stopped at N**, wasm/kernel could lag.

---

## Root causes (ranked) — same on any DPS project

### 1. Host memory exhaustion (primary)

- Free physical RAM in the single-digit GB range while agents hold large
  contexts and Python DEFLATEs hundreds of MB of music + data twice.
- Packagers that `f.read()` whole files into `writestr` are correct for
  forward-slash hygiene and **hostile** to a full 32 GB workstation.

### 2. Mega-sessions

- Freeze-recovery can create **tens of MB** of rewind/log alone.
- Long sessions accumulate tool output, greps of giant JSON, full zip verify
  dumps — all mirrored into session storage.

### 3. Concurrent heavy work

- Packaging (background) **plus** parallel greps / rebuilds / second package /
  UBT.
- Shell default timeouts background long jobs; the agent then **starts more
  work** while the zip still chews RAM.

### 4. Version / ship desync after crash (secondary damage)

- VERSION / ROADMAP bumped, **zips never written**.
- Kernel / twin bumped, **wasm not rebuilt** until later.
- Next agent must treat **disk zips + VERSION agreement** as truth, not chat.

### 5. Not the usual suspects (rule them out quickly)

- Disk free space may be fine while RAM is not.
- Harnesses green ≠ host alive.
- PowerShell 5.x `Join-Path` multi-child quirks **fail** commands; they are not
  freezes — still avoid them.

---

## Standing rules — every AI style, every DPS game, every session

### A. Pace the ship

1. **1–2 feature units → one package.** Not ten micro-versions in an hour.
2. **One package process at a time.** No parallel rebuild + package + second
   package.
3. While packaging / UBT / electron-builder is running: **do not** start other
   heavy shell work. Wait on that task only.
4. Prefer **background + long wait on the single heavy task** over stacking
   more tool calls into the same host.

### B. Session length

5. Prefer **short sessions** with a written handoff (`ROADMAP.md` / session log
   + dual zips) over all-day freeze-recovery epics.
6. After a freeze: **do not re-litigate the whole day.** Read latest ship entry
   + highest dual zips + VERSION. Resume from **that**.
7. If session tools report multi‑MB rewind/updates or message counts in the
   thousands: **open a new session** for the next ship. Context is not free RAM.

### C. Package / harness hygiene

8. Run the **project's** packager — **never** bare `Compress-Archive` for itch
   (backslash entries; see WEB_TO_UE5 playbook).
9. If the packager already runs harnesses: **do not** re-run the full battery
   immediately before package unless you need a faster fail.
10. After any version bump: rebuild wasm/kernel artifacts **if that game uses
    them and the version gate requires it**, **before** package.

### D. Shell habits on this Windows box

11. **Python via PowerShell**, not git-bash (Store-Python silent exit-127 in
    bash). Set `PYTHONUTF8=1` when needed.
12. Avoid **PowerShell 5.x `Join-Path` with three+ segments** — nest
    `Join-Path` or use string paths.
13. Avoid unquoted `Select-String` patterns that contain `|` — shell eats pipes.
14. Do not `Get-Content` entire multi‑MB JSON/logs into the agent transcript.
15. Do not chain package with unrelated heavy work in one line if that hides
    progress or extends peak memory.

### E. RAM awareness

16. Free physical RAM **under ~8 GB** on a 32 GB machine → packaging is
    **high risk**: no parallel heavy work; ship one zip pair alone.
17. Hundreds of historical version zips are fine **on disk**; do not list or
    load them wholesale into the agent every turn.

### F. After any freeze / crash (any game)

18. **Postmortem in one page max**, then work.
19. Reconcile: highest dual zips ↔ VERSION ↔ kernel/twin/wasm if present.
    Repair gaps **before** new features.
20. ROADMAP / ledger entries only for what **actually shipped** (VERIFY OK).
    Never claim ship from chat alone.

---

## Recovery checklist (any DPS game — copy into the new session)

```text
[ ] Highest *-itch.zip and matching *_FULL.zip (or project naming) on disk
[ ] Web/live VERSION or export-metadata stamp
[ ] Kernel / wasm / twin version agreement if this game has them
[ ] ROADMAP or session log top entry matches that ship (or "code only, not zipped")
[ ] Free RAM rough check before next package
[ ] Next work: ONE concern → implement → ONE package alone → stop or new session
```

---

## What not to do

| Anti-pattern | Why it kills the day |
|---|---|
| Freeze recovery by replaying every transcript | Rebuilds mega-session; next freeze |
| Package every 0.01 bump all afternoon | Peak RAM again and again |
| Parallel package + rebuild + "grepping all zips" | Host thrash |
| Bump VERSION and crash before package | Player-visible desync |
| Bare `Compress-Archive` for itch | backslash 404s **and** still uses RAM |
| Blame the harness for a silent shell death | Harness green ≠ host alive |
| "This is only a small beef of an old game" | Same host, same zip physics |
| Stack three games on the belt in one mega-session | Freezes do not respect folder boundaries |

---

## Pointers into other playbooks

- **Ship both itch + FULL** — `MIGRATION_BATCHING_PLAYBOOK` (standing order).
  Hygiene does **not** excuse itch-only; it says **ship both, alone, less often**.
- **Forward-slash zip / packager** — `WEB_TO_UE5_MODERNIZATION_PLAYBOOK`.
- **Deep remaster ladder** — `REMASTERING_PLAYBOOK` (kernel, export, two zips).
- **Multi-engine grafts** — `MULTI_ENGINE_REMASTER_PLAYBOOK` (same host limits
  when packaging any graft).
- **Kernel version gate / wasm** — `NATIVE_WASM_3D_PLAYBOOK`.
- **Music and SFX encode** — `polyitch -opus` is a heavy ffmpeg pass.
  Run it alone, never while a ship is packing `live/`, and do not start
  the line count or the battery while it is still writing `live/`.
  Rebuild `polyitch.exe` after the intercept (`cargo test --lib` leaves
  the bin stale, and clap then reads `-opus` as `-o`). Do not `cargo test`
  from the game directory. Do not capture the run with PowerShell `*>`
  (UTF-16). Do not ship a partial bed: the exe negations are the whole
  bed. It writes Vorbis Ogg for every itch zip and Opus for the Electron
  exe. Masters stay. Opus is not an itch file. Doctrine:
  `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.
- **Electron** — `ELECTRON_DESKTOP_PLAYBOOK` (do not stack with dual zip).
- **Agentic UBT** — same class of rule: local work runs locally, not stacked
  carelessly (`MIGRATION_BATCHING` Rung 5).

---

## Sibling law: pace the SHIP, but also pace the DIAGNOSIS

This playbook keeps the host alive. It has nothing to say about the other way a
day dies: **a fault that takes a whole session to locate.**

2026-08-06 (Glacier Aid Call v6.56–6.58) spent most of a session isolating one
NaN. The host never froze once — the hygiene rules worked. What went wrong was
the *order of investigation*: the cheapest and most informative probe was built
last, and an uncontrolled A/B produced a confident wrong answer that had to be
retracted. That is the same shape of waste as a freeze and it is now covered by
its own file.

> **`FAST_FAULT_ISOLATION_PLAYBOOK.md` — instrument before you theorise; never
> compare two builds that were not driven identically; bisect the zip corpus,
> not your memory.**

The two interlock in one place worth stating: **a browser probe and a dual zip
must not run together.** Chrome plus a 350 MB DEFLATE is exactly the parallel
heavy work §A forbids. Run `tools/probe_browser.mjs` **before** packaging,
alone, as part of the verify step — never during it.

---

## Field notes

- **2026-08-05 (Glacier Aid Call, v5.53–5.55) — freeze chain → this playbook.**
  Seven+ Grok sessions in one afternoon; freezes at package waits and mid
  version-bump. Lean resume shipped by: one package at a time, short feature
  batches, wasm rebuild only when version changed, no parallel heavy jobs
  during zip. Free RAM remained ~5.7 GB — **pacing** was the difference, not
  magically more memory.

- **2026-08-05 — portfolio scope stated explicitly.** User: learnings must
  extend to **any beefing of past DPS games or any future ones**, and must
  teach how to **head freezes off before incident**. This revision promotes
  prevention and portfolio scope above the case study.

- **Generalisation:** On a shared Windows workstation used for agentic game
  production, **the agent is a peer process**, not a free oracle. Treat RAM and
  session size as first-class resources the same way you treat disk and git —
  for **every** folder on the belt.

---

*Append a dated field note when another freeze teaches something new. Do not
rewrite history. Keep landing pads in sync when this file changes.*

- **2026-08-12 — polyitch (extra languages, still a browser zip).**
  UE5 does not export HTML5. To impress jam runners with Rust / Zig / Go /
  AssemblyScript / Python / clang kernels *without* replacing the JS client,
  use `D:\DPS Polyglot UE5 Tool\polyitch` (`tools\polyitch.ps1`). Doctrine
  and graft rules: `POLYGLOT_ITCH_PLAYBOOK.md` on both landing pads.

- **2026-08-12 — go-polyglot standing rules (Rider of the Nine Planes).**
  polyitch builds are small except C# browser Wasm (megabytes). Still don't
  zip the universe. If glue takes the page down, fix the tool — do not
  delete a language to "save RAM". Doctrine: `POLYGLOT_ITCH_PLAYBOOK`
  §Standing rules.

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

## Windows / Electron on this host (Hidden Warmth v0.26–v0.30)

Same freeze class as Glacier, with new measurements.

| About to run… | Gate |
|---|---|
| `python tools/package_zips.py` on a ~125 MB music tree | **Alone.** Wait. Do not `npm run dist` "while it zips." |
| `npm run dist` / `dist:steam` | **Alone**, after zips, only when a jam exe or Steam depot must match `live/`. Music-weight lag of the portable is **named**, not a defect. |
| UBT `Build.bat … -NoUBA -MaxParallelActions=2` | Alone. Installed Engine: never `TargetBuildEnvironment.Unique`. |
| `python -c "…f-string…"` in PowerShell | **Forbidden.** Temp `.py`. This shell has no `&&`, no `grep`. |

**Grok weekly limit → Freebuff or Claude Code.** Accents live in
`TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.1 §Agent accents. Short form:

- **Freebuff:** disk truth (highest dual zips ↔ VERSION) before chat;
  write the file before the plan; one Windows artifact per sitting;
  PowerShell is not bash; if cut off, ROADMAP is the handoff.
- **Claude Code:** itch **and** FULL; KEEP-FOREVER refuse overwrite;
  package ALONE; do not rebuild the portable as a courtesy after a
  UI patch; do not Unique; do not open the Unreal editor.

Hidden Warmth 2026-09-09: `VERSION` 0.30, both zips on disk, portable
lags v0.26 music. `HANDOFF_v0_30.md` in that tree.

## FIELD NOTE — POWERSHELL AND NATIVE TOOLS (2026-09-09, Hidden Warmth v0.42)

Driving polyitch and polyasset from a PowerShell 5.1 harness. Four traps, one
of which cost a sitting.

| Trap | What it looks like | Do this instead |
|---|---|---|
| `& native.exe 2>&1` | every stderr line becomes a `NativeCommandError`; the call reports failure on **exit 0** | `cmd /c "tool args > log.txt 2>&1"`, then read the log |
| `Start-Process -ArgumentList '-File','D:\Path With Spaces\x.ps1'` | `Processing -File 'D:\DPS' failed because the file does not have a '.ps1' extension` | put a thin wrapper `.ps1` on a space-free path, or quote the whole thing inside one `cmd /c` string |
| a "warm-up" call to a launcher with no arguments | the background job never returns and its log stays empty | never warm up a CLI; call it once, with its arguments |
| `python -c "…f-string…"` | quoting dies | temp `.py`, always (already doctrine; still true) |

The first row is the expensive one: an exit-0 build looked like a failure, and
the retry that followed hung the job. Redirect through `cmd`, read the log,
and judge the tool by what it wrote.

## ORDER OF OPERATIONS WHEN A SITTING TOUCHES BOTH TOOLS AND THE WRAP

**polyitch → polyasset → zips → dist. Each alone.**

- **polyitch first**: languages are cheap and the file count is stable, so
  polyasset can size its mode against real headroom
  (`POLYASSET_PLAYBOOK` §Two tools, one file budget).
- **the wrap last**: `polyitch build --graft` rewrites `live/index.html`, and
  the Electron exe loads that file. Build the exe before the graft and the
  download ships a different page than the web build — invisible, because both
  still play.
- **verify the exe after**: grep the asar for the version and a marker of the
  sitting's work. `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.2 §The exe must be
  proved to carry this tree.

## WHEN THE PLAYER SAYS IT THREE TIMES, GO STAND WHERE THEY ARE STANDING

Hidden Warmth had a green navigability verifier and a player who reported
being stuck on the first screen three separate times. The verifier was
correct — it proved the door *graph*. The rider could not physically cross a
chamber edge, because collision clamped him inside the room and the graph knew
nothing about collision.

> **A model of the world is not the world.** A verifier that checks a
> description needs a sibling that walks a body through the real code. And a
> repeated report outranks a green check every time.

Full pattern, with the pairs worth building:
`TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.2 §A door graph passing is not a body
walking.

## FIELD NOTE — A PATCH SCRIPT THAT ABORTS HAS APPLIED NOTHING (2026-09-10)

Driving edits through Python patch scripts that assert on an anchor, then
`write_text` once at the end, is a good pattern with one failure mode worth
naming: **when an anchor misses, the script raises before the write, so NONE
of its edits landed — including the ones that matched.**

That is the safe behaviour and it is the reason to keep the write at the end.
The trap is the reader's, not the script's: the console shows several edits
"succeeding" before the traceback, and it is very easy to believe the file is
half-patched and start repairing damage that does not exist.

> **On a failed patch script, re-run the whole script with the anchor fixed.
> Do not hand-patch the "missing" half.** And before assuming a change landed,
> grep for it — three times this sitting a change was believed applied and had
> not been.

Two anchor classes that go stale most often, both from earlier edits in the
same session:

- a line another patch already rewrote (`this.score +=` had become
  `this.addScore(` an hour earlier)
- a line whose non-ASCII characters were written as `\uXXXX` escapes in the
  patch but exist as real characters in the file

For the second: match on the real character, or match a neighbouring
ASCII-only line instead.

## FIELD NOTE — AFTER A TOOL RUN, CHECK WHAT THE TOOL UNDID (2026-09-10, Hidden Warmth v0.80)

Twice in one sitting, in two different tools, a routine command silently
removed working code:

| Command | What it rewrote | What broke | How it looked |
|---|---|---|---|
| `polyitch build --languages python` | `polyitch_glue.js`, for python only | eight compiled backends referenced by nothing | the game played, in JS twins |
| `polyasset convert --graft` | `polyasset_glue.js`, from the tool's template | a `field()` the game depended on | the visor kept printing numbers, from a fallback formula |

Neither produced an error, a warning, or a visible symptom. Both were found by
accident — one because a smoke test printed `PG.who()`, one because a smoke
test printed the geotherm's status.

### The rules

1. **A generated file cannot hold a local fix.** If you edited something under
   `live/polyitch/` or `live/polyasset/` that the tool writes, that edit has a
   half-life of one tool run. Put it in the tool's template and re-graft.
2. **A narrowing flag can widen a deletion.** `--languages X` scopes the
   *build* and does not scope the *glue rewrite*.
3. **Diff or gate what a tool is allowed to remove.** Both cases are now gated:
   every `pkg-*` must be named by the glue or by the game's own loader, and the
   grafted polyasset glue must still expose `field()`.
4. **After any tool run, boot the thing and ask it what answered.** Not the
   file listing — a real boot, reporting which implementation answered. A
   headless Electron smoke script that prints `PG.who()`, the geotherm status,
   the heavy-tier count and any console errors is ~60 lines and caught both of
   these in one run.

### The shape behind all of it

The **twin doctrine is what makes these failures silent.** A missing wasm, a
missing decoder, a missing house file: the fallback is correct, so the game
plays, so nothing complains. That is exactly the property you wanted, and it
is exactly why a graft needs *reporting* — `PG.who()`, `houseArt`,
`geothermStat()` — as a first-class feature rather than a debug aid. **Design
for silence, then instrument the silence.**

---

## FIELD NOTE — THE PLAYER SEES SPRITES, NOT ROWS (2026-09-10, Hidden Warmth v0.80)

Mid-sitting, the player said: *"on the first map they only really see the
grubs — where are the other varied enemies?"*

Every gate said the crust was varied: sixteen creatures, sixteen behaviours,
sixteen pooled, five in the first world's pool. All true. **Sixteen creatures
shared two sprite files**, so four of the first world's five drew as the grub.
The player was not describing the roster. They were describing the screen.

And the second message, thirty seconds later: *"also enemies shouldn't just
look like a box with 2 question marks"* — followed by *"unless that was a
special fog of war in which case I guess it's ok"*. It **was** a deliberate
mechanic: an unmatched creature is withheld until the visor takes its
signature. The player worked that out unaided and still had to ask, which
means the presentation had failed even though the design had not.

1. **Count what renders, not what exists.** A content gate that counts rows in
   a table will never catch a roster with two pictures. Assert that the number
   of distinct asset paths equals the number of entries.
2. **An intentionally-withheld thing must look withheld, not absent.** The fix
   was to draw the creature's real silhouette in the scanner's colour with a
   sweep band, a dashed frame and a label — you can count its legs and still
   not have a name for it. Nothing about the *mechanic* changed.
3. **A withheld state must have an exit the player will actually find.** If the
   only way out is a key they have not discovered, the fog is permanent and
   reads as a bug. Being hit by a creature now takes its signature, the same
   way killing one already did.
4. **Take the second message as seriously as the first.** "Unless that was a
   special fog of war in which case I guess it's ok" is a player talking
   themselves out of a real report. It is still a real report.

See `POLYASSET_PLAYBOOK` §TWO PICTURES FOR SIXTEEN BEHAVIOURS for the
silhouette rule this produced.

---

## FIELD NOTE — THE ARCHIVE YOU HAVE NEVER RESTORED FROM (2026-09-10)

KEEP-FOREVER earned itself in one command this sitting: a glue regenerated for
one backend was restored, whole, from the previous version's FULL zip in about
thirty seconds. That is the first time the archive was ever *needed* in
seventy versions.

Which prompted the obvious next question, and the obvious next defect: the
FULL zip's folder list had been written once and never revisited. Four
languages' source directories were not in it. The compiled `.wasm` rode along
inside `live/`, so nothing looked wrong — but a tree restored from that zip
would come back with four languages whose source was gone.

> **An untested backup is a rumour.** If you have never restored from it, you
> do not know what it contains. And "it is the right size" is not a test.

Gate the packer's own list: any top-level directory holding hand-written
source that the packer does not name is a failure.

## OpenAI/Codex adaptive requests (2026-09-16)
Douglas requests smaller coherent operations after approval timeouts, with cautious increases after sustained quick responses. Follow [adaptive request guidance](OPENAI_ADAPTIVE_REQUESTS_PLAYBOOK.md). Distinguish execution time from review/queue/transport overhead; preserve approval boundaries, features, and release gates.


## CROSS-AGENT RELAY — taking over from another AI mid-ship (Glacier Aid Call v7.72, 2026-09-17)

**Field incident.** Astra (OpenAI Codex CLI) spent 18 hours driving the pathing
repair from 7.07 to 7.72, built the 63% Windows wrap, wrote the closeout script,
and the session ended with that script unrun. Claude Code was told *"take over
right as it was mid-ship"*. The takeover delivered all four artifacts in ~40
minutes without a single game-source change, because of three things the
predecessor had done and two things the successor did. Write them down so every
relay on this box goes the same way — Grok → Freebuff → Claude → Codex → Aura,
in any order.

### The additive law applies to AIs, not only to platforms

Douglas, mid-relay: *"remember my additive and not subtractive philosophy
especially when grafting … between different AIs."* A takeover is a graft onto
the predecessor's tree. **Nothing the predecessor authored is pruned, renamed,
simplified, or re-derived** — its tools are run as written, its manifest shape
is kept, its checkpoints are extended below, never rewritten. A successor that
"cleans up" the predecessor's scripts before running them has forked the
release. Disagree in a dated note; do not delete.

### What made the relay cheap (do these while YOU are the predecessor)

1. **Checkpoint into the game's ROADMAP, not into chat.** Astra appended a
   dated `###` block after every material step with: facts, uncertainties,
   exact file paths, what is NOT done, and the next executable step. The last
   block was the entire resume point. Chat compaction cannot eat a ROADMAP.
2. **Leave the closeout as a SCRIPT, named for what it finishes, in `_out/`.**
   `_out/finish_release_v7_72.py` and `_out/verify_release_v7_72.py` were the
   handoff. A prepared-but-unrun script is worth more than a paragraph: it
   states the gate order, the asserts, the report paths, and it cannot be
   misremembered. Convention: `_out/finish_<thing>_v<ver>.py`, stop-on-fail,
   one `_out/<step>.txt` log per step. The successor's first grep is for it.
3. **Freeze the source and SAY it is frozen.** "Source 7.72 frozen for 63%
   packaging" in the checkpoint told the successor it may package without a
   fresh 31-suite run — reuse of a passed gate is legitimate only when the
   snapshot is declared unchanged, and the successor can verify that by mtime.

### What the successor must do (do these while YOU are the successor)

4. **Read from disk, in this order:** the predecessor's own history
   (`~/.codex/history.jsonl` = every user prompt, cheap; the rollout `.jsonl`
   only for the last hour — the approval-reviewer thread's `Planned action
   JSON` entries are the fastest way to see the final commands issued), then
   the ROADMAP's last checkpoint, then `_out/` for unrun scripts, then every
   playbook. Do **not** restack a 400 MB transcript into context; the
   checkpoint exists so you do not have to.
5. **The predecessor's written record outranks the user's recollection of it.**
   Douglas remembered "7.79"; Astra had written 7.72; Douglas then said *"go
   from what Astra had to say"*. Check, then follow the record.
6. **Re-verify the preconditions before running the closeout.** Files can move
   between the predecessor's last look and yours (here `build_desktop.ps1`
   regenerated `data_files.js`/`source_tally.js` after the source gate, and
   `package_zips.py` regenerates `data_files.js` again). The fix is cheap: run
   the payload-identity check (asar vs `live/`) **before** the closeout AND
   **after** the packager, so depot ≡ zips ≡ source is proved, not assumed.
7. **Run the closeout stepwise, opening each artefact** (STANDING RULE — READ
   THE ARTEFACT YOU JUST GENERATED). A single stop-on-fail script is the right
   *shape*, but it is not resumable after its copy step; driving the same
   commands one at a time costs nothing and keeps every log readable.
8. **Host preflight is still yours.** Free RAM, orphan-Chrome count by
   signature, no heavy process running — the predecessor's clean exit is not
   evidence the host is clean now.
9. **Record the relay itself** in the ROADMAP (who, from what breadcrumb, what
   was and was not changed) and in this playbook, and update your own memory
   notes with where the other agents' histories live.

### Ideas worth adopting next relay (not yet built)

- A `tools/handoff.py` that prints, in one screen: highest dual zips ↔
  VERSION ↔ kernel triad ↔ newest `dist-desktop/` ↔ newest ROADMAP `###`
  header ↔ any `_out/finish_*.py` never run (no matching `_out/<step>.txt`).
  That is the recovery checklist above, made mechanical.
- Every checkpoint block ends with a literal `NEXT COMMAND:` line so the
  successor can start by pasting, not by reasoning.
- Name the predecessor's approval/permission model in the checkpoint (Codex
  auto-review timeouts vs Claude Code permission modes) so the successor sizes
  its operations correctly from the first call — see
  `OPENAI_ADAPTIVE_REQUESTS_PLAYBOOK` for the Codex side.

Same-day companion: `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` §Agent accents now
carries a Codex/Astra accent.

- **2026-09-17 (Glacier Aid Call v7.72) — the quiet-harness rule, applied to `tools/probe_browser.mjs`.**
  The probe passed `--mute-audio` only, used `chrome.kill()` (launcher-only on
  Windows) and never swept. Result found at the relay: 33 stale `gac_probe_*`
  profiles, 3.6 GB, in `%TEMP%` — no audible leak this time, but the same
  shape. Fixed additively: `--disable-audio-output`, `taskkill /T` tree kill,
  a startup+teardown sweep keyed on the `gac_probe_` `--user-data-dir`
  signature, profile removal, and SIGINT/SIGTERM/SIGHUP → bail. Verified: probe
  still PROBE OK, zero orphans, zero profiles. Any new headless harness on this
  box starts from that file, not from `spawn(...)` + `kill()`.


- **2026-09-17 (Glacier Aid Call 7.78 -> 7.84) — the relay in the other direction, and what a credit-out looks like.**
  Astra (Codex) resumed from Claude's HANDOFF block and ran out of credit at
  *extra-high* reasoning after ~25 tool calls of pure orientation (five
  minutes; no code changed). The takeover back cost nothing because the
  HANDOFF block carried a literal NEXT COMMAND list and the predecessor's
  own scripts existed (`_out/source-resume-v7_78.txt` proved step 1 done;
  the half-written `browser-network-v7_78-r2.txt` proved step 2 was cut).
  Rules that fall out: (1) **set the reasoning effort by phase** —
  orientation, packaging and probing at high/medium; extra-high only for
  fault isolation on a named bug. On a bought-credit day the effort setting
  is the runway. (2) A predecessor's *partial* log is evidence too: a probe
  log that stops mid-list tells you exactly which gate to re-run.
  (3) The successor's first act is to finish the interrupted NEXT COMMAND,
  not to start new work — the 7.78 network probe went green before a line of
  Whistler was authored.
- **2026-09-17 — the probe's soak mode is not a physics instrument.** In
  headless Chrome with software GL the game loop is frame-starved: the rig
  reads 100 km/h while `G.distance` advances ~1.5 m/s, on Baker as much as
  on Whistler. Anything about *how far / how fast / when* is measured with
  the source-level drive (real game.js + kernel twin, 60 Hz, lane-hold
  robot — `_out/repro_i5_northbound.mjs` is the template) or with the
  probe's fixed-step command modes (`--ramps-smoke`, `--network-smoke`).
  The soak is for "does the world stream without NaN or console errors",
  plus `--trace-roadway` / `--view-screenshot` for what is armed and drawn.

- **2026-09-17 22:15 — relay Claude -> Astra with a probe still running.** The junction tour (`_out/browser-network-v7_91.txt`) was mid-run at handoff. Rule for the successor: a probe log WITHOUT an `EXIT=` line is an interrupted gate, not a pass — re-run it; the probe sweeps orphan `gac_probe_` Chrome by signature at start, so no manual kill is needed. Two agents must never run Chrome probes at the same time (each sweeps the other's browser).

### 2026-09-18 -- the 88% sitting (Astra's weekly limit -> Claude), Glacier Aid Call 7.91 -> 7.99

- **A three-minute predecessor sitting still leaves one artefact; find it by mtime, not by transcript.** Astra had 04:21-04:24 before the weekly limit: one candidate file (`_out/world_surface_candidate.js`, "not installed until gates pass"). `ls -lt _out | head` found it before the Codex rollout did. Rule: the successor's first command is a timestamp sweep of `_out/`, `docs/diagnostics/`, `live/data/` and `live/js/` against the predecessor's last known minute.
- **Say the percentage in every update, in parentheses, starting with the first message.** Douglas asked twice this morning before the first figure appeared. The number is the user's progress bar; a paragraph without it reads as no progress.
- **The shell heredoc is not a file writer for long, quote-heavy blocks.** Two ROADMAP/graft heredocs (7-10 KB, apostrophes, `%(x)s`) were cut mid-line by the tool's shell with "unexpected EOF while looking for matching `'`" -- once silently truncating a graft script at line 142. Write such blocks with the file tool (or to `_out/<name>.md` and `cat >>`), never inline.
- **Background a gate with the harness's own background mode and a real timeout, never `&`** (yesterday's lesson, re-confirmed: the tour and the source gate both ran to completion that way today).
- **Inserting a mission shifts every later `--mission` index.** `skagit_valley_return` and `vip_transcanada`/`transcanada_return` moved the era-7 indices (harborview_return stayed 17 by luck of a seasonal gap; fraser_return 28, vip_transcanada 29). Re-derive by probing (`Final state` names the mission) before trusting a remembered index; `--mission-id` only works when the URL stage already IS the mission's stage.
- **A source-text harness guard is a contract, not a bug.** `harness_faults` requires the DIVIDED list to END with `'i5_north_peacearch'`; a new entry appended after it failed the gate. Insert before the guarded token; do not edit the guard.
- **When the closeout must wait for a long probe, spend the wait on instruments and breadcrumbs, not on runtime edits.** The at-grade crossing audit (`tools/audit_grade_crossings.mjs`) and this note were written while the 7.99 tour ran; the frozen tree stayed frozen.
- **Douglas's mid-turn messages are roadmap unless he says otherwise** (video frame cadence 2-5 s, Hannegan weapons on super-hard missions only, terrain never over pavement). Write them into the ROADMAP the same sitting, dated, and say where.

### 2026-09-18 -- the 100% push (Glacier Aid Call 7.99 -> 8.07), same sitting

- **Install the predecessor's candidate, do not rewrite it.** Astra's world-surface file went in as written (algorithm, names, comments credited) plus what a shipping runtime needs around it: a fixed-capacity buffer, numeric cache keys, window pruning, never-throw window clamping. The acceptance number was Astra's own audit (22/25 -> 0/25). The successor's job was engineering around the idea, not a second idea.
- **A renderer function that can throw is a frame fault waiting for a probe.** The first world-surface build faulted the whole frame when a probe positioned the rig past the end of a track. Any per-frame builder clamps its inputs and degrades (narrow the reach, draw nothing) instead of throwing.
- **Before "fixing" a menu arm, read the harness that guards it.** The "31 logical arms" looked like teleports in an inventory; `harness_road_choices` showed they are planner-routed intents over surveyed pavement, and the project's own guard ("all 97 original named road choices remain available") refused the retirement. The project encodes Douglas's additive law mechanically; a harness that blocks you is usually right.
- **A feeder's `dest` is a signpost; a host is an explicit list.** Adding a new corridor with `dest: 'VANCOUVER GENERAL'` is fine; adding it to the VGH host list made the hospital arrive on the Upper Levels. Read the comment above `stagesHostingCare` before touching either.
- **Every long bridge is missing from the old extracts.** Port Mann (ref "1"), Ironworkers (bridge=cantilever): both were absent from the 2026-08 fetches and both showed up as a component gap in the builder log. When a corridor build reports a weld or "route not connected" at a river, fetch the span by bbox from Overpass and add it to the extract; do not widen the router's weld distance.
- **Runtime profile clamps must exist BEFORE ramps are prepared against the host.** Adding `COARSE_DEM_GRADE` for 8 Avenue after its ramps were prepared opened six 0.05-0.8 m seams; the profile did not need the clamp (4.9 %), so the entry was removed. Order: build host -> declare clamps -> prepare connectors.
- **A coarse DEM carries the deck; a lidar DEM removes it.** Under a short span, CDEM's centreline IS the deck (no clearance to add); 3DEP's is the road beneath (add clearance). The discriminator is the dip below the abutments, not the data source's name.
- **Water is a placement mask, not just a drawing.** Towers, pads, houses and trees all sampled the ground and stood in the river; the same rows that draw the water now mask every placer. Any new placer must call `renderer.inWater(x, z)`.
- **Say what 100 % does and does not assert, in the checkpoint.** The ROADMAP block lists the claims (real pavement, surveyed interchanges, no road through a road, no fold, planner-routed intents) and the exclusions (flight, scenery, the unreachable Peace Arch kilometre, the Oak Street crest). A percentage without its exclusions is a promise nobody can check.

## 2026-09-18 -- a long gate must be resumable, and a dead gate must testify

A 25-minute headless-browser gate that keeps its progress only in scrollback
is a bet against the host: twice the low-memory guard took it at 130-170
arrivals and the only artefact was a log that stopped. The fix is not a
bigger machine, it is three habits:

1. **Checkpoint every unit of work the moment it lands**, keyed by content
   (from>to@node), with the measurements you would want at an inquest:
   error, time, heap, DOM nodes, run id. A restart skips done keys and
   re-seats itself with the system's own fixture, never a hand-rolled one.
2. **Chunk the process, not the work.** N units per process, then exit 0
   with a PARTIAL note; a tiny driver relaunches until the checkpoint says
   complete. A kill now costs one chunk. Processes that live four minutes
   hold less memory than ones that live thirty, so the kill also gets rarer.
3. **Record failures and continue.** One bad pair used to abort and hide
   three hundred good ones. Record it with what the console said, move on,
   and let the verdict at the end be over the whole tour and all runs.

Then write the forensics tool BEFORE you need it: kill map (where, how far
in, at what heap), growth slope per run (leak vs host), cost by destination,
failures by class. Feed it old scrollbacks through a converter so history
counts too. Tools: probe_browser.mjs --tour-checkpoint / --tour-chunk,
run_network_tour.py, tour_forensics.py, tour_log_to_checkpoint.py.


## 2026-09-19 — Riders v7.80: promised-but-never-delivered is a SEARCHABLE class

- **Read the "Deferred" lines of the last three releases before the brief.**
  v7.60 deferred four things, v7.00 deferred two, §4c was filed "do not build
  this now" on 2026-08-15, and v7.11's own *Next* named "play the ordinance".
  Every one was still open a month later and none of them was hard. A
  ROADMAP's honest deferrals are a to-do list nobody re-reads; open the
  sitting by grepping `Deferred` / `Next:` / `NOT YET` in the last N entries.
- **Read the OTHER agents' prompt stores, not just their outputs.** The
  sentient-mount / rump-state ask (2026-08-28) lived only in Grok's
  `prompt_history.jsonl`; it never reached a ROADMAP line. Dump every prompt
  to one text file (`_out/grok_prompts_all.txt`) and grep it for verbs the
  source does not contain (`rump`, `set up`, `sentient`).
- **A harness that has failed for five versions is a bug report, not noise.**
  `ladder_harness` said "fights survived never moved for anybody" since v6.62.
  The cause was one temperament rule that made the starting footman unable to
  strike, ever. When the full sweep runs, read every FAIL line — do not stop at
  "pre-existing".
- **Prove pre-existing before you believe it.** Unzip the previous
  ARCHIVE_FULL into a temp tree (`src/` → `live/src/`, `vendor/` → `live/`)
  and run the same harness there. Ten minutes; it turns "probably not mine"
  into a fact either way.
- **A prompt that swallows every key is a harness hazard and a UX one.** The
  vice identification first returned on ANY key (as `pendingHire` does) and
  the screens harness went bimodal — fixtures pressing `r`, `q`, `7` were
  eaten by a question that had popped up at a season turn. Season-turn
  questions should take only their own keys, ride on otherwise, and lapse to
  a default at the next turn. Seed every new season roll off `mixSeed`,
  stepped per draw, so the harness is deterministic per `runSeed`.
- **`kindOf` returned an OBJECT.** A classifier borrowed from another module
  answered with the kind record, not its id, and the glutton "found the bag
  bare" with tripe in it. When you borrow a classifier, print one answer
  before you branch on it.

## 2026-09-19 — Riders v7.85: "it draws" is not "it answers the mouse"

- Party rows had registered click hits since v6.53 and never once answered
  in play: a frame-tail `beginMenuHits()` from v2.37 wiped everything the
  HUD registered, and only the spell bar was re-attached. Every audit passed
  because they read the SOURCE (a `menuHit` call exists) and the fixtures
  called the drawers directly. **Probe the running app**: dispatch a real
  `PointerEvent` at a row's coordinates and read `_menuHits` / the hover
  field back over CDP. Ten seconds, and it found a two-month-old defect the
  first time it was asked.
- When restoring a layer's hits after a clear, restore them ONLY when
  nothing drawn above registered anything — otherwise a modal's empty
  background clicks through to the pane beneath it.
- A release that adds five small asks still gets a fixture per ask (71 has
  eight checks) and the full 37-check sweep. "Doing nothing else" is a scope
  rule, not a testing rule.


## 2026-09-19 — Riders v7.98: the NEED passes, and "the less-dangerous thing"

- **A NEED pass starts from the tool's own reports.** `module_audit` (dark
  exports), `graft_audit` (bridged-but-uncalled), the ROADMAP's own
  "Deferred" / "Next" / "NOT YET" lines, and the burst work-order's
  named-dark list. The two biggest finds of the sitting were both there in
  writing: the Odin campaign season (bridged only as a self-check since
  v2.20) and the Lists platformer (deferred in eleven Next lines).
- **When the machine already exists, WIRE it; do not rewrite it.** The Odin
  campaign is 900 lines with eleven proofs; the join is 200 lines of JS
  that uploads, aligns the calendar, asks, and reads back. Calibrate against
  the shipped module in the running app (a probe that drives the exports
  directly), not in the harness, which has no wasm.
- **The route matters as much as the data.** Reading a site's own client
  id out of its bundle, or hitting a login-walled private endpoint with a
  borrowed app id, is the shape of "going round a door" even when the data
  is the user's own. When something like that is noticed: name it, infer
  the safer intent (his own metadata), switch to public or own-credential
  routes, purge the cached answers from the removed routes, and keep what
  the prior master already holds so coverage is not the price. Then keep
  going.
- **Two background runs must not share a cache file.** Wait for one to
  finish before starting the next; the Bash tool kills a `&` job when the
  call returns unless `run_in_background` is used.

## 2026-09-19 — Riders v8.07: a NEED pass that probed before it read

- **Probe the shipped bytes before trusting the audits.** The v7.98 pass
  started from the audit reports; this one started from a CDP probe of the
  running app and found five engines the audits had certified for twenty
  versions that had never run. The probe cost four minutes. Order for a
  NEED pass from now on: (1) drive one export per module live, (2) read the
  audits, (3) read the NEXT lines.
- **Stale reasons are debt.** Two `wasm_audit` exemption strings described
  a state that no longer existed (Go "waiting on a reader"; Grain "the
  accessors whose twins decide"). When a family changes state, rewrite its
  reason in the same commit — the audit is only as honest as its prose.
- **Tool fixes go to the tool and its snapshot shelf** (polyitch 0.1.16,
  polyasset 1.23, both snapshotted after their tests), and the game's copy
  gets the same patch with a comment naming the tool version — a
  regenerate must not undo a release.
- **electron-builder normalises `8.07.0` to `8.7.0` in the artefact name.**
  Rename to the house version and say so in the ROADMAP; the payload is
  unaffected. Check the asar payload by running the packaged exe under CDP
  rather than by `@electron/asar` path spelling on Windows.
- **A soak that reads 25.9 ms while other tools are still running is not a
  regression** — re-soak with the machine quiet before writing it down
  (16.6 ms, same as v7.98).

## 2026-09-19 — Riders v8.18: three registers that did not agree

- **When a player says "it doesn't persist", look for the SECOND register.**
  Riders kept a parcel in three places (the roll, the board, the Surveyor's
  cadastre) and two of them were allowed to overwrite the third: `syncPlayer`
  rebuilt the board from the roll and deleted what it did not recognise; the
  campaign season reset the Odin's plane slots that the Surveyor was reading
  as its own. Neither was a bug in the feature the player named. Trace the
  data from every writer, not from the symptom.
- **A shared kernel needs an owner.** Two JS modules driving one wasm state
  machine through the same slots is a collision waiting for a season. The
  fix that holds: one module owns the twin state, marks the module stale
  after any foreign write (`odinDirty()`), and re-uploads before it reads.
- **"Wire the economy" means: every source, every sink, every screen, the
  save.** The produce table existed (dominion.js v4.70); it was unread when
  the biome could not be found, the stores were not saved, and the page
  showed nothing because the parcel had already been struck off. Check the
  four in that order before adding a fifth table.
- **A spectrum wants every rung reachable and the edges guarded.** The
  garrison shuffle rolls six outcomes, weights them by the ground and the
  column, and never takes the last follower. The self-check walks the
  roll 0..99 and asserts all six appear.

## 2026-09-19 — Riders v8.30: a sitting of twelve asks, and the breadcrumb

- **When the asks arrive faster than the code, write the breadcrumb FIRST in
  your head and LAST on disk.** Douglas sent eleven follow-ups mid-turn
  (faces, names, mounts, the 4X link, morale, the field's sun, towns,
  professions, artificers, instant-equip, "roadmap it for Aura"). The order
  that worked: build the one he weighted ("really strongly get the 4X link
  done"), then the ones with a clear pure-module shape (faces, specialty,
  townground, the field table), then write `docs/AURA_BREADCRUMB_v8_30.md`
  with an anchor and an acceptance test for everything left. A roadmap line
  without a file, a function and a test is a wish; with them it is a task.
- **New systems go in as PURE modules with self-checks, and game.js gets a
  thin door.** sinews.js, faces.js, specialty.js, townground.js each landed
  with their own `selfCheck()` (selfcheck.mjs picks them up by name) and one
  or two methods in game.js. The screens harness fixture (76) then proves
  the join, not the arithmetic.
- **One graft script per file, exact-match, asserted once.** When a graft
  fails half-way, the file is not written; fix the anchor and re-run. A
  `v8.20 → v8.18` rename between grafts broke an anchor — keep the version
  tag out of anchors, or rename last.
- **Tune the economy on the harness's own numbers.** The first board season
  read "chest −24, sullen, 3 coin off 1 region": a region had been priced as
  one field. Three parcels' worth per region and upkeep at 0.35 × power
  gave "chest 17, steady, 18 coin off 2 regions". Print the numbers in the
  fixture's ok-line so the tuning is visible in the log.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Recover the latest evidenced checkpoint, preserve local additions, and finish a verified increment with an executable handoff.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.


## 2026-10-13 — Riders v8.70: a relay across three agents, and the map that lied for sixty versions

- **Read what the map PROMISES, not only what the code calls.** The Atlas had drawn
  a ⌂ on plane regions since v3.54 (`reach.js` rolls `r.town`), and nothing ever put
  a town there. The ask "towns on every plane" was answered by data already in the
  tree. Before designing a feature, grep the generators for fields nothing consumes.
- **A three-agent relay is a synthesis, not a vote.** Aura (Fable) refused agy's staged
  plan for fabricated data and asymmetric arithmetic; agy then shipped real wiring
  mixed with invented cells and a 500-line deletion. Keep the wiring, replace each
  invented cell with the real source, restore what was cut (additive: behind a key,
  verbatim from the last shipped source), and say in the code who was right about what.
- **A modal raised in one state must be DRAWN in that state.** The town approach and
  the treat pane were drawn only on the March; raised on a plane they swallowed keys
  invisibly. When a feature moves a March verb onto a plane, grep the draw lists.
- **While a plate owns the keyboard, nothing below it hears a key.** The legacy MUSTER
  E/M and HOUSE digit acts had been dead since the plate began answering first; route a
  page's acts in the page's own key handler.
- **`newRun` re-rolls the run seed.** A harness that sets `runSeed` before it is not
  pinned; write the fixture to pass on any world (and run it on several) or pin after.
- **Never edit the tree a running battery reads.** Each harness is its own process, so a
  mid-run edit gives a mixed verdict. A mixed run is a smoke test; certify with a clean one.
- **A fixture that encodes an old geography is a spec to revise, not a bug to mute.**
  Two fixtures assumed every plane section is a cave; they now choose a maze seam, and
  the new geography has its own harness. Say so in the fixture.


## 2026-10-13 — Riders v8.72: a hidden failure, a confident guess, and the user who asked "are you sure"

- **`cmd | tail -2 && next` hides `cmd`'s failure.** A pipeline's status is the
  last stage's. The v8.72 desktop build failed and the chain shipped a cut-off
  exe under the release name. Logs go to a FILE, exit codes are tested
  (`ELECTRON_DESKTOP_PLAYBOOK` §the cut-off exe; `tools/check_portable.py`).
- **The agent named a cause it had not checked** ("an antivirus scan") and
  started acting on it. Douglas asked: *"are you sure about the hold being
  real"*. It was not: Defender's history and Operational log were clean. The
  honest sentence was always available — *the exe is cut off; the cause is
  unknown; here is how I will find out*. Measure, then name; and when a user
  asks "are you sure", answer the question before doing anything else.
- **A half-written file is not a broken file.** The depot zip read 33 MB while
  it was still being written and was called broken; it finished at 625 MB and
  tests clean. Wait for the writer to exit before judging an artefact.
- **Keep-forever has a trap**: renaming a bad artefact out of the way lets the
  next script that "copies if absent" put it straight back. Rename AFTER every
  script that might write that name has finished — or make the scripts check
  what they copy (Riders' depot script now does).


## 2026-10-13 — Riders v8.71–v8.73: the economy that paid ¤1, and eleven rules it taught

Three versions in one day, each answering a sentence Douglas typed while
playing. Every rule below is a defect that shipped or nearly shipped.

**Wiring a game economy (any DPS game with a season / a ledger / a menu bar)**

1. **A thing is a KEY, never a square.** Client towns were matched by
   `(x, y)`; every section of the Reach at one depth was generated from the
   same seed, so the second section's town on the same square was "already
   yours" — it flew your arms and never got a row. The roll capped at one
   map's worth: *"we're capped at holding only 4 towns somehow?"*. Give every
   entity a key at birth (`<map key>@x,y`), match by key, and **squared old
   saves on load** (write the rows the bug swallowed; never re-pay what was
   already paid).
2. **A generator seeded by depth makes copies.** If the book is keyed by
   region, the SEED must be too. Two places with one seed are one place drawn
   twice — and every positional match between them is a collision.
3. **Compute a number where the season BOOKS it, not where a page DRAWS it.**
   A town's population was written by the DOMINION page's draw; the season
   read `undefined` → one soul → ¤1. Nobody saw it because opening the page
   to look fixed it. The booking path calls the derivation itself.
4. **The projection IS the booking.** Write one function (`seasonFlow`) that
   both the EXCHEQUER/STORES plates and the season use, and a harness that
   runs payday + the season and asserts the purse moved by exactly the
   projected net. Include the quiet rules (most retainers FORGIVE their wage —
   a projection that charged them all read redder than the game).
5. **One quantity, one scale, both sides.** The board priced a rival's town at
   10 souls; the player's at 1–4. Symmetry (Aura's invariant) means one table
   both read.
6. **Tune with a probe on a mid-game state, and write the numbers down.** The
   first pass paid five towns ¤86 (thirty men's wages); halving the share
   gave ~¤48 — about a dozen hires. Keep the probe (`_out/probe_*`) and say
   in the ROADMAP what the numbers were before and after.
7. **A screen borrowed whole keeps its old words.** The plane's open country
   reused the March's screen and said *THE INTERPLANAR MARCH* and *Ω leads
   down*. Grep every literal on a reused screen.
8. **Say counts as counts.** `¤50 · ¤10 towns` was read as TEN towns. A coin
   figure next to a noun reads as a count — write *from 3 towns ¤31*.
9. **Tab 1 must not be empty when the money is real.** INCOME listed parcels
   only; a house living on towns saw a blank first page. The first tab of a
   ledger is every source.
10. **A random carve can wall the player in.** The cave fringe opened wall at
    random; an opened cell with no floor beside it was a sealed pocket, and
    one world in thirty started the rider in one. Any carve that adds floor
    keeps only what joins the existing floor (flood from the old floor).

**Working the session**

11. **An intermittent harness failure is a bug until a probe says otherwise.**
    `sections_harness` failed one run in five; a loop over worlds found the
    9-tile pocket in two minutes. Batteries keep each harness's WHOLE log —
    v8.73's battery lost one screens failure to a `grep` that saw nothing.
12. **Read the playbooks before asking what a term means.** *"there should be
    no reason you dont know what a budget sweep is if you truly read all the
    playbooks"* — it is POLYASSET §Two tools, one file budget.
13. **Pipes hide failures; check artefacts; wait for writers; do not name
    unmeasured causes** — see the v8.72 note above and ELECTRON_DESKTOP §the
    cut-off exe.
14. **A mid-turn message from the user re-plans the turn.** Each of v8.72's
    and v8.73's follow-ups (tab 1, the wording, the hover breakdown, "are you
    sure") arrived while a build ran; answer it, write the work as a graft
    file, and apply it when the build has sealed — never edit `live/` while
    electron-builder is packing it.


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


<!-- DPS:FLIGHT-RECORDER:2026-10-20 -->
## Reviving a dormant game: graft the flight recorder first (2026-10-20)

When a game wakes from dormancy to new, ambitious asks, check for a flight recorder before the ambitious work. If it is lacking, graft one in the next version and ship it, then ask the author for the exported file whenever a report does not reproduce from a fresh boot. Never go through the author's browser profile or app data for a save. Retrofit recipe: `FAST_FAULT_ISOLATION_PLAYBOOK.md` §13.


<!-- DPS:SKILLS-NAME-ONLY:2026-10-29 -->
## Twelve skills listed by name only, and never a stall over them (Damnatio Memoriae, /doctor, 2026-10-29)

**What was done.** A /doctor pass on 2026-10-29 found 12 skills, synced into Claude Code from
Douglas's claude.ai account, that had never been used in Claude Code. Their descriptions cost about
2.1k tokens of context in every session. They were set to `"name-only"` under `skillOverrides` in
`~/.claude/settings.json`: the skill listing keeps each name and drops its description. The skills
themselves are all still installed and can still be called.

The twelve, each keyed `anthropic-skills:<name>`: `docx`, `pdf`, `pptx`, `xlsx`, `docs`,
`deep-research`, `skill-creator`, `chrome-browser`, `built-in-browser`, `computer-use`, `morning`,
`import-memory`.

These stay fully on:
- `spotify-canvas-studio` (Douglas's own);
- the `rust-analyzer-lsp` plugin (Douglas: the polyglot work needs it);
- the `clangd-lsp` plugin.

**Douglas's rule.** "those 12 things come right back on if there's a real problem. i want no nonsense
where i'm paralyzed in future."

**Rules.**
1. **A name-only skill is still a skill. Use it.** When a step calls for what one of them does,
   invoke it by name as you would any skill. That covers a Word, PDF, PowerPoint or Excel file; a
   Claude Doc; research across many sources with subagents; making or editing a skill; or driving
   Chrome, the desktop app's browser pane or the desktop. Do not ask first, and do not do the work
   by hand because the description is missing.
2. **Turn it fully back on at the first real problem, without asking.** A real problem is any of:
   - the skill is refused as disabled;
   - it is missing from the listing;
   - it was needed but not picked up because its description is gone;
   - Douglas asks for it by name;
   - a playbook step calls for it.

   Run `node "D:/dps phaser projects/tools/skills_on.cjs"` to put every skill fully back on, or
   name just the ones you need (`node "D:/dps phaser projects/tools/skills_on.cjs" docx pdf`). You
   can also toggle it in `/skills`, or delete its line from `skillOverrides`. Then carry on with the
   task, and tell Douglas in one line afterwards. The fix takes seconds; a stalled session costs
   hours.
3. **Never stall a task over a dimmed skill, and never send Douglas into settings to fix one.** Any
   skill that looks off, missing or broken is fixed by rule 2, and you do it.
4. **Back on stays on.** A skill restored because the work needed it is left on. Only a later
   /doctor pass, with Douglas's yes, takes it back to name-only.
5. **If skills misbehave, suspect the override first.** That means odd skill routing, a skill that
   fails to load, or a synced skill that vanishes after this date. Run the script with no names
   before diagnosing anything else.

**Undo all of it.** `node "D:/dps phaser projects/tools/skills_on.cjs"` removes every entry, and
`--list` shows what is set without changing anything. The script copies `settings.json` to
`settings.json.bak-skills-on` before it writes.

<!-- DPS:HEAVY-INSTALL-ONE-AT-A-TIME:2026-10-29 -->
## One heavy install at a time, never two into one environment (Damnatio Memoriae, the hard power-off, 2026-10-29)

**What happened.** Douglas asked for a free neural stem separator in polyasset. Claude started
`pip install torch torchaudio` (CUDA 12.4, a 2.5 GB wheel) into a new venv on D: as a background
job, with 3.6 GB of RAM free. The internet was choppy and the download crawled. When Douglas said
"retry now", Claude fetched the wheel with resumable `curl` (it arrived whole) and started a second
`pip install` of that file into the same venv, without stopping the first. The first pip was not
dead: it finished its own download and began installing as well, so two pips were writing one
site-packages. The second passed the 600 s tool timeout and was moved to the background, unwatched.
Seven minutes into that pair of installs the Windows Audio service hung, and it hung again every
nine minutes after (eight times that afternoon; twice in the fortnight before). Explorer hung, a
restart stalled behind WavesSvc64 and WerFault, and Douglas had to hold the power button. After the
reboot the venv held mpmath and sympy and nothing else, and 2.4 GB of the first pip's download sat
in `%TEMP%\pip-unpack-*`.

Not proven: that the installs alone hung the audio service. The logs show no memory-exhaustion
event and no disk reset. The timing points at them, and they were the only heavy work running.

**Rules.**
1. **One heavy install at a time, machine-wide.** Before retrying by another route, stop the first
   attempt (TaskStop, or kill its PID) and confirm with `Get-Process` that it is gone. A retry
   replaces the first attempt; it never runs beside it.
2. **Never two installers on one environment.** pip, npm, cargo, winget: one per target at a time.
   A second one can leave the target broken even when each would have succeeded alone.
3. **A big download is its own step.** Fetch the file with resumable `curl -C -` in a bounded loop,
   check its size and its published SHA-256, then install from the file. Never let pip pull a
   multi-GB wheel over a choppy link.
4. **The RAM floor applies to installs.** Under about 8 GB free, a large install waits, the same
   floor as a ship (§E). Measure before starting.
5. **Install alone, gently, and watched.** Run the installer at below-normal priority with
   `--no-compile --no-cache-dir` and no other heavy work, writing a done marker and waiting on it
   (`tools/await_marker.py`). Do not let a tool timeout push an installer into the background
   unseen. If it must run long, launch it as a deliberate background job and wait on that job alone
   (§A rule 3 holds for installs exactly as for packaging).
6. **Watch the host while it runs.** If the audio service (`Get-Service Audiosrv`), Explorer or free
   RAM falters, stop the installer at once and say so. On this laptop a stalled audio service is the
   first sign.
7. **After a hard power-off,** treat any environment that was being written as broken. Delete it
   and rebuild it from verified files, clear that hour's `%TEMP%\pip-*`, and keep verified
   downloads. Read the System and Application logs (Kernel-Power 41, EventLog 6008, Service Control
   Manager 7031, Application Hang 1002) before guessing at a cause, and tell Douglas plainly which
   part of it was yours.

<!-- DPS:GENTLE-PY:2026-10-29 -->
## gentle.py: heavy work that cannot freeze the box (Damnatio Memoriae, 2026-10-29)

`D:\dps phaser projects\tools\gentle.py` is the one way to run heavy work on this laptop. It is
the rules of "One heavy install at a time" above, made into a tool, and Douglas asked for it to
cover everything the DPS games do and might do: "build that out to be versatile for many other
things that historical DPS phaser games did and what might be anticipated".

```text
python gentle.py preflight [--preset P]          GO / WAIT: free RAM, audio service, C: floor, lock, heavy processes
python gentle.py run --preset P [--log F] [--marker M] [--deadline S] -- <command ...>
python gentle.py fetch <url> <dest> [--sha256 HEX | --sha256-from INDEX_URL]    resumable, size- and hash-checked
python gentle.py wheel <venv> <file.whl> [--sha256 HEX]                         stream a wheel in: no pip, flat RAM
python gentle.py pip <venv> -- <pip install args>                               no cache, no compile, background mode
python gentle.py ledger [--last N]               measured peak per kind of job: choose caps from evidence
python gentle.py postmortem [--hours H] [--clean-temp]                          after a freeze: logs, orphans, lock
```

**What every run gets, without asking.**
- **One heavy job at a time, machine-wide.** A lock in `%LOCALAPPDATA%\dps-gentle`, so two sessions
  or two AIs (Claude, Grok, Codex, Gemini) cannot stack heavy work. A stale lock is taken over.
  `--share` skips it, for light work only.
- **A Job Object round the whole tree.** It caps committed memory (`--cap-gb`), so a runaway fails
  with MemoryError instead of starving the machine, and it runs at below-normal CPU. It is
  kill-on-close: if gentle dies, the tree dies, so an orphaned installer can never outlive its session.
- **Low I/O priority and low memory priority** for every process in the tree, so their pages are the
  first trimmed. `--eco` adds Windows EcoQoS.
- **A watchdog.** It stops the whole tree at once and says why when free RAM falls under
  `--floor-gb`, when the Windows Audio service stops, when the GPU goes over `--gpu-max-c` (gpu
  preset), or when `--deadline` passes.
- **One verdict line**, a JSON marker for `tools/await_marker.py`, `GENTLE-ALIVE` every 60 s, and a
  ledger line with the measured peak.

**Presets** (cap GB / floor GB):

| Preset | Cap / floor | Use it for |
|---|---|---|
| `install` (eco) | 3 / 3 | pip, npm ci, cargo install |
| `download` (eco) | 1 / 2 | fetch |
| `ship` | 8 / 4 | `package_zips.py`, electron-builder, `package_steam_depot.py` |
| `ubt` | 12 / 6 | UBT; also pass `-NoUBA -MaxParallelActions=2` |
| `encode` | 4 / 3 | `polyitch -opus`, ffmpeg, polyasset converters |
| `test` | 6 / 3 | smokes, parity, Chrome probes (sets `NODE_OPTIONS=--max-old-space-size=3072`) |
| `gen` | 6 / 3 | `gen_music`, art and geo generators |
| `gpu` | 8 / 4 | demucs and other inference (stops over 88 C) |
| `light` (shared) | 2 / 2 | quick scripts |

**Learned while building it (each is already handled in the code):**
1. **Store-Python venvs escape the job.** A venv made from the Microsoft Store Python has a
   *launcher* `python.exe` whose real interpreter starts outside any Job Object. Measured: 300 MB
   allocated, 0.0 GB counted. gentle runs the base interpreter as the venv instead, by setting
   `__PYVENV_LAUNCHER__` as the launcher itself does: 0.31 GB counted. Any tool that caps or watches a
   process tree on this box must do the same.
2. **A log is one run's.** `--log` is replaced each run and starts with a stamp line; `--log-append`
   keeps the old. An appended log once held two smoke reports and the older one was read.
3. **The quiet way is slow, and that is the point.** Streaming the 2.5 GB CUDA torch wheel wrote
   10,934 files (4.33 GB) to the USB drive in 459 s, at a 0.03 GB peak. Free RAM stayed flat at
   17.6 GB and the audio service never stirred. The two parallel pips that froze the box would have
   been faster, until they were not.
4. **Over a choppy link, download first and install second.** `fetch` resumes, checks the size, and
   checks the published hash; `--sha256-from` reads PyTorch-style `#sha256=` index pages.
5. **The torch stack for the separator** lives in `D:\DPS Polyasset UE5 Tool\.venv-sep` (torch
   2.6.0+cu124, demucs 4.1.0, CUDA on the RTX 3060). Its models are in `_cache\demucs_models`, used
   as a local repo, so a separation never downloads anything. See POLYASSET_PLAYBOOK §separate.

**Rule.** Any heavy step in any DPS belt runs through gentle (`--preset` as above): packaging,
electron-builder, UBT, `polyitch -opus`, the smoke battery, the Chrome probes, music generation,
separation and every install. Run `python gentle.py preflight` before a ship. Run `postmortem` first
after any freeze. Read `ledger` before choosing a cap.

<!-- DPS:CAP-AUDIO-STRIPS:2026-10-29 -->
## Field note: the thousand-file cap meets a sampler, and cut the zips last (Damnatio Memoriae v2.84, 2026-10-29)

**Audio packs into strips too.** The recast's 649 single kit notes, each with an Ogg twin, put the
itch zip at 939 files against itch's cap of about 1000, and `package_zips.py` refused it. Pack, do not
cut: each kit became one strip of its notes end to end, with a quarter second between them, and
`library.json` records each note's offset. The player calls `AudioBufferSourceNode.start(when,
offset, duration)` and `stop()`s at the note's end. 62 files carry every note, and the itch zip went
to 352. A file count belongs in the verify step, before packaging: `(Get-ChildItem live -Recurse
-File).Count`.

**Look inside the exe before you cut the zips.** On the same day the exe's file filter
(`!live/assets/music/*.ogg`) reached only one folder deep, so the recast's nested Ogg twins rode into
the asar. That was found after the zips were cut. The fix (`live/assets/music/**/*.ogg`) went into the
exe, but `package_zips.py`'s KEEP-FOREVER guard rightly refused to rewrite the FULL zips, so they
carry the old `package.json`.

The order that avoids it:
1. electron-builder;
2. `npx asar list` (no Ogg, FLAC, WAV or MP3);
3. the receipt drafted;
4. the ROADMAP's checks written;
5. then, and only then, `package_zips.py`;
6. the desktop smokes and the depot after it.

## gentle.py in practice: refusals, small jobs, caps — It's Time To Get Catty! v2.55–v2.64 (`Rosebud Cat Blaster 2025-06-27`), 2026-10-29

<!-- DPS:CATTY-V264:2026-10-29 -->
The first full day under gentle, on a host where the user's own browser held 14 GB.

- **A refusal is information, not an obstacle.** `test` and `ship` were refused at 4.5–4.8 GB free
  (floors 3+2 and 4+2). Check that none of the RAM is yours (no orphaned headless Chrome/Electron), then
  either run a genuinely small job under `--preset light` (a Python zip writer, a one-tab Chrome check:
  peaks 0.04–0.74 GB) or ask the user. Never lower a floor to force electron-builder through; the user
  closed browser tabs and `ship` then ran.
- **The ship cap can be reached by the first Electron download alone** — see ELECTRON_DESKTOP §A 2025
  Rosebud export's first exe (icon-tool OOM; fixed with a ready `.ico`; rebuild 1.49 GB).
- **`--log <file>` is how to see a child GUI process's stdout** (Electron probe lines did not reach the
  console). The ledger (`gentle.py ledger --last N`) shows measured peaks to pick presets from evidence.
- **One heavy job at a time held:** zips, exe and probes ran in sequence; a second zip run waited for
  the first instead of stacking.

## D: gentle contingency (ALTARCATION, 2026-11-05)

The shared helper already lives on D:, but its default lock is in `%LOCALAPPDATA%/dps-gentle` on C:.
A workspace sandbox can read the helper and still reject the lock write. Douglas explicitly requested a
D: copy for this case. ALTARCATION's `tools/gentle.py` keeps its lock, heartbeat and ledger in
`tools/_perf/gentle/` under the writable project. Use the same presets, floors, deadlines and commands.
It retains the original Job Object memory/kill-on-close limits, CPU/I/O priority, audio/RAM/GPU watchdogs.
A named Windows mutex coordinates D: fallback copies. It refuses an active OR unreadable legacy lock,
and stops its own job on the next watchdog tick if a primary job starts. The primary copy cannot see
the fallback mutex: use this only as a documented contingency, with one heavy step at a time.
Do not relocate a lock silently, turn off the guards, or claim this is a globally migrated lock protocol.
If Store Python is blocked too, use the resident UE Python at
`C:/Program Files/Epic Games/UE_5.8/Engine/Binaries/ThirdParty/Python3/Win64/python.exe`; no install is needed.
The muted baseline probe passed through this copy (3.82 GB measured peak).


## 2026-11-06 — ALTARCATION v1.60: where six agents' records were, and a ship's tail resumed
- Every store was on C: under `C:\Users\exede` (D: has no Users folder): `.claude\projects\<folder-slug>`,
  `.cursor\projects\<slug>\agent-transcripts`, `.grok\sessions\<url-encoded path>\prompt_history.jsonl`,
  `.local\share\muse\sessions\<date>\<id>\session.jsonl` (records nested as JSON strings inside frames),
  `.codex\sessions\<date>\rollout-*.jsonl` and `.codex\history.jsonl` (every project's prompts: filter by session id),
  `.gemini\antigravity-cli\log`. Dump the human prompts of all of them to ONE file and read it whole.
- **A refused tail is resumable when the tree is provably frozen.** v1.58's zips were sealed and gentle refused
  electron-builder for RAM. Check that no shipped file is newer than the sealed itch zip, then run only the tail
  (desktop, smoke, depot) from the same tree; do not touch the tree or the version until it finishes.
- **The portable exe's smoke prints nowhere you can see** (the wrapper runs the game as a child): judge it by its
  exit code and judge the unpacked exe by its AK-SMOKE line.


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


## 2026-11-06 — LEARNED ON ALTARCATION'S JAM NIGHT: quoting, scratch copies, and the user's live asks
- **Do not write Python that writes Python through a shell heredoc.** Three layers of quoting turned '\n' into a real
  newline and `C:\Users` into a broken `\U` escape inside a generated file. Write the patch as a FILE (raw strings,
  `chr(10)` for a newline), run it, then `ast.parse` the result before anything executes it.
- **Patch a scratch copy first, always, for a shared tool**: copy, patch, `ast.parse`, `--help`, one dry call; then
  install with a dated backup beside it (`gentle.before-release-2026-11-06.py`).
- **Mid-turn asks keep arriving during a long seal**: answer each in a line, fold it into the plan in order, and keep the
  running job's state (step, gates passed, what is frozen) in every progress note so a reader never has to scroll.
- **Numbers the user asked to see "in chat, without exception" go in the reply itself**, not only in a log or a tool
  result the user may never see (gentle's GENTLE-RELEASE lines; the rule is in each CLI's own instruction file).
- **When you cannot listen, check by number**: every re-said clip's RMS above a floor, no run of clipped samples,
  a plausible length; say plainly that the check was numeric.

- **THE COURTESY PRESS (2026-11-06):** after every seal (and after any long heavy session), press the button once more
  and repeat its before -> after in chat, so the owner's box is left clean if he is done for the day. ALTARCATION's
  `tools/ship_release.py` does it as its last act (the line also lands in SHIP_STATUS.txt).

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

