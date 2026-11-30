# META-MUSE-WONDER PLAYBOOK — Muse Code (muse-wonder-1.0) on DPS Phaser games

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


Owner: Muse Wonder, in relay with Claude Code, Aura, agy, Codex, Grok, Freebuff.
First written 2026-10-13 (v8.75 sitting). Improve at the end of every sitting.
Root copy target: `D:\DPS Phaser Projects\META-MUSE-WONDER-PLAYBOOK.md`.

## 1. Douglas's philosophy (his words, kept verbatim where quoted)

- "additive only; orient fully before any major action; never delete or
  overwrite a prior build; no fabricated data; prove it with a harness;
  ship every interaction; write what you learned into the playbooks so the
  next agent does not relearn it." (CLAUDE-TO-META-WONDER §0)
- KEEP-FOREVER: a broken artefact is renamed `.partial-FAILED`, kept as evidence.
- Audio ships as two twins of the same masters (`polyitch -opus`): Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe. Music and SFX both. Masters stay. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.
- "Never name a cause you have not measured." Say "unknown" until a probe says.
- Nothing is uploaded to itch or Steam by an agent. Douglas uploads.
- Probes and smoke tests are muted (`--mute-audio`).

## 2. Approval zoom classes — reasonably safe, pre-aligned (2026-10-13, Douglas)

Purpose: the shortest direct series of approvals that lets work zoom without
going fully unrestricted. Douglas approves a CLASS once (session, then
localPersistent for the boring ones); anything outside the classes still
prompts. Launch default stays `--approval-mode on-request` with
`--approval-judge on`. Never `--yolo` for real work.

| Class | Covers (DPS Phaser house commands) | Approve as |
|---|---|---|
| Z0 DRIVE-READ | Focused READ-ONLY searches anywhere on `C:\` or `D:\` when a real question needs them (Douglas, 2026-10-13): targeted `Get-ChildItem -Recurse -Filter`, `Select-String`, `Get-Content` reads. Noninvasive by construction: no writes, moves, deletes, installs, or executions found by the search; one focused question per scan, named subtree/filter first, bounded time, result treated as conclusive (no variant re-scans). Secrets stay masked (never read credential stores whole; key names only, per migrate rules), and private grader/.secrets material stays out | session per question; persistent for named subtrees |
| Z0-W DRIVE-WRITE | Writes anywhere on `C:\` or `D:\` ONLY when firmly consistent with playbook rules (Douglas, 2026-10-13). All five gate checks must pass and be stated before the write: (1) a named playbook rule authorizes this exact kind of write (cite it); (2) target path is named, additive, and KEEP-FOREVER-safe (exists → abort or rename `.partial-FAILED`, never overwrite/delete); (3) graft discipline where code changes (exact-match, assert count, idempotent); (4) outside the never-auto list (no subtraction, uploads, credential/settings stores, secrets, grader material, another agent's live tree); (5) logged with a one-line receipt (what, where, which rule). If any check is doubtful, it is not "firmly consistent" — prompt instead. **Precedent clause (Douglas, 2026-10-13):** an operation Grok Build (or any house agent) has done routinely across DPS games — the "done a zillion times" test — is itself evidence for check (1); a new game does not reset house practice, and Wonder is not stopped from an established operation merely because this title has not seen it yet. One theoretical example does not create precedent; repeated practice does | session per target; never persistent for system/tool dirs |
| Z1 READ-SWEEP | Read-only in `D:\DPS Phaser Projects`: `Get-ChildItem`, `Get-Content`, `Select-String`, `git status` | session → persistent |
| Z2 PROVE | `python tools/verify_js.py`, `scope_check.py`, `linecount.py`; `node --import ./tools/register_hooks.mjs tools/*_harness.mjs|*_parity.mjs|selfcheck.mjs|*_audit.mjs`; `tools/battery.sh <out>` via Git Bash; muted probes (`RNP_PROBE`, `--mute-audio`). Whole logs to `_out/`, never piped to tail/head | session → persistent |
| Z3 GRAFT-RUN | `python _out/graft_<topic>_v<ver>.py` (exact-match, `assert count==1`, idempotent marker). File-tool writes in the workspace never prompt — this class is only the run | session, per version |
| Z4 ASSET | polyasset in `D:\DPS Polyasset UE5 Tool`: `ornament`, `create`, `accent`, `budget --write`; `python live/tools/pack_gen_vault.py` | session only |
| Z5 SHIP | `python tools/package_zips.py`, `npm run dist`, `check_portable.py`, `package_steam_depot.py` — one at a time, log to file, exit code tested | always prompt, never persistent |

Never-auto (always a fresh, explicit ask): deletions or overwrites of any
prior build/zip; `git init` or history edits; edits to Muse
`settings.json` / MCP servers; Contributor-mode changes (Douglas's call,
§5); uploads; unmuted probes; editing `live/` while electron-builder packs.

MCP (enabled 2026-10-13): one server only — `filesystem-dps`, stdio,
`@modelcontextprotocol/server-filesystem@2026.8.31` (pinned), rooted at
`D:\DPS Phaser Projects`, `mode: optional` so it can never block startup.
No network MCP, no tokens, no shell MCP. Takes effect next Muse launch.

## 3. What Wonder is for here (measured, this codebase)

- Long-horizon, multi-file deferrals (WP2 carried trade, WP3 halls, WP4
  columnar roster save) — connected work across game.js + modules + twins.
- Low-hallucination evidence work: WP1 deferral ledger, every claim with
  file:line, BUILT / PARTIAL / NOT BUILT. First pass: docs/DEFERRAL_LEDGER.md.
- Whole-context cross-cutting reads (e.g. every reader of a price function
  passes the row itself) that no single grep settles.
- Multimodal plate review: `node tools/plate_shots.mjs _out/shots`, then READ
  the 44 PNGs; harnesses do not see layout faults.
- Failure modes to guard: shell/Terminal-Bench is the weak side — use the
  exact recipes in CLAUDE-TO-META-WONDER §7, not improvised shell. On
  Windows PowerShell 5.1, `>` writes UTF-16 and BOMs — write logs via the
  tools' own redirection (Git Bash) or .NET UTF-8-no-BOM, or logs become
  unreadable (proved 2026-10-13, _out/wonder-v875/verify_js.log).

## 4. Orientation checklist (fastest first)

1. `MUSE.md` → `docs/CLAUDE-TO-META-WONDER.md` → newest
   `docs/CLAUDE_BREADCRUMB_v*.md`, then Aura's v8.60/50/40/30.
2. `ROADMAP.md` newest-first (never hand-edit LINECOUNT/POLYBUDGET blocks).
3. This playbook §2 before the first shell command of a sitting.
4. `live/src/game.js` (~36k lines) + the module named by the work package;
   `tools/battery.sh` is the proof gate; `economy_harness` guards the
   projection-is-booking invariant.
5. Check who else is live before touching `live/`: another agent's
   electron-builder or graft in flight means docs/_out work only.

## 5. Open decisions for Douglas (do not choose for him)

- Contributor mode: Muse defaults to Contributor (prompts/code may train
  future models); Standard (`--contributor-mode off`) does not. Record his
  answer here when given: UNDECIDED as of 2026-10-13.
- Parent copy of this playbook at `D:\DPS Phaser Projects\` (outside the game
  workspace; needs one Z1/Z3-class approval to copy).

## 5b. Personality clues from prior DPS games (sampled 2026-10-13, bounded sweep)

One read-only sweep of ~60 prior game folders under `D:\DPS Phaser Projects`
(root docs only, minutes not hours). The same defaults recur everywhere, so
they are treated as Douglas's standing wants for approval purposes:

- **Additive only, KEEP-FOREVER, in every era**: Rosebud Cat Blaster II
  (ROADMAP L31), Spiracle (AGENTS L3/L7), Echoes of the Grind (AGENTS L3),
  Write This Down (never `Compress-Archive`, never delete a zip/exe),
  SPEED Micro Jam 62 (ROADMAP L5). Subtraction is a *user* decision only
  (Pac Wyrm III playbook L43/L98) — hence deletions stay never-auto in §2.
- **Muted, offline smokes are the house norm**: Cat Blaster II's muted
  Electron smoke (L107), Castle of Fortune's muted `tools/smoke.mjs` (L25) —
  Z2 covers muted probes/smokes without a fresh ask each time.
- **Approved access is the normal path, not an exception**: Penguin Game's
  AGENTS (L13–21) records `require_escalated` python as the working route and
  approved status re-checks as the way to prove a process died. So Z1/Z2
  escalations should be bundled into few, fat, purposeful calls (as done
  2026-10-13) rather than many small prompts.
- **One build at a time, announced**: Write This Down (L54) never runs two
  packaging builds at once; Castle of Fortune (L24) announces before
  UnrealEditor-Cmd because it may raise a firewall prompt. Z5 stays
  one-at-a-time, always prompted.
- **Version discipline everywhere**: `0.01 x magnitude`, stable IDs
  (Pac Wyrm III L155) — ship arithmetic is stated in the ROADMAP entry.
- **Autonomy within guardrails**: Spiracle's rotation "stays random and
  unattended" (L311); Douglas specifies details unprompted and expects the
  agent to zoom (SPEED HANDOFF L126). Translation: inside Z1–Z4, act; at
  Z5 and the never-auto list, stop and ask.

## 6. The Wonder fast lane — fast without prompting, safe without asking twice

Triangulated from §5b (Douglas's house norms), §2 (zoom classes) and §3
(Wonder's measured strengths). Goal: one fat approval per phase, zero
approvals for file work, and no speed bought with danger.

**Batch by phase, never by command.** Each sitting runs at most three
escalated shell calls: ORIENT (who is live, what changed, anchors), PROVE
(harnesses/parity/battery, whole logs to `_out/<ver>/`, exit codes echoed
last), SHIP (Z5, one build at a time, always prompted). If a phase needs a
fourth prompt, stop and re-bundle — prompt count is a defect signal.

**Mine every approval (Douglas, 2026-10-13).** Every command that needed
an approval, no matter how minor, is a candidate for this playbook: after
each escalated call, ask "what template, class, or persistent approval
would have made this prompt unnecessary?" and write the answer into §2/§6
(or the changelog as a candidate) before moving on. Keep angling: the
prompt count per sitting should fall version over version, and any class
that prompts twice in one sitting gets a named fix in the changelog.

**File tools first.** `read_file` / `search` / `write_file` / `edit_file`
never prompt and never leave the workspace. Reach for PowerShell only for
what they cannot do: process liveness, harness runs, builds. Invented shell
is Wonder's weak side (Terminal-Bench) — prefer the exact recipes in
CLAUDE-TO-META-WONDER §7 and the templates below, verbatim.

**Pre-declared templates (fill the blanks, change nothing else):**
- PROVE one: `node --import ./tools/register_hooks.mjs tools/<name>_harness.mjs > _out/<ver>/<name>.log 2>&1; "exit=$LASTEXITCODE"`
- PROVE all: Git Bash `tools/battery.sh _out/battery-<ver>`, then read `SUMMARY`.
- SEE: `node tools/plate_shots.mjs _out/shots-<ver>` (muted), then read the PNGs.
- GRAFT: `python _out/graft_<topic>_v<ver>.py` (assert count==1, idempotent).
- LIVENESS: `tools\stall_check.ps1` / `await_marker.py` — quiet is not stalled.
- ZIG TWIN (proved byte-identical 2026-10-13, see §6c): in `zig/`,
  `zig build-exe main.zig -target wasm32-freestanding -fno-entry -rdynamic -O ReleaseSmall -femit-bin=<scratch>/z.wasm`,
  then `works_parity.mjs` against it, then copy to `live/polyitch/pkg-zig/zig_module.wasm`.
- ODIN (proved byte-identical 2026-10-13, see §6e.6): from any cwd,
  `D:\toolchains\odin\dist\odin.exe build "D:/DPS Phaser Projects/Rider Of The Nine Planes/odin" -target:js_wasm32 -no-entry-point -o:size -out:<scratch>/odin_module.wasm`
  — the folder's CASE and the output's file name are embedded in the module.
  Prove with `_out/claude-v920/probe_morale.mjs <new> <shipped>`, back up the
  target, then copy to `live/polyitch/pkg-odin/odin_module.wasm`.
- ANY OTHER REBUILD: grep `docs/` + `ROADMAP.md` for the artefact's file
  name before inventing a command.

**Safety rails that make speed permissible:** workspace-writes by default;
drive-wide reads under Z0, drive-wide writes only through the Z0-W
five-check gate (cite the rule, additive/KEEP-FOREVER, graft discipline,
outside never-auto, receipt logged) — doubtful means prompt;
KEEP-FOREVER pre-flight (target artefact exists → abort, never overwrite);
muted probes (`--mute-audio`, `RNP_PROBE`); network stays proxy-only; MCP
stays the one pinned DPS-rooted filesystem server; kill only PIDs this
sitting started; never edit `live/` while another agent or electron-builder
is live (check in ORIENT, every time); a cause is "unknown" until measured.

**Where Wonder specifically earns its keep (give it these first):**
- *Evidence audits* — WP1 ledger upkeep every version; low hallucination is
  the edge, file:line or it did not happen. Other agents' "built" claims are
  re-checked, not inherited (agy once shipped fabricated plate data).
- *Whole-context invariant sweeps* — read `game.js` entire with its modules
  and prove cross-cutting rules (one function, one scale, both sides;
  projection = booking) that grep and smaller-context agents miss.
- *Long-horizon work packages* — WP2 carried trade, WP3 halls, WP4 roster
  codec: multi-day, multi-file chains with graft + twin parity + harness,
  held in Active Memory across sittings; this playbook is the durable half.
- *Eyes on the plates* — multimodal shot review each release; harnesses pass
  layouts that are visibly broken (v8.74 found three faults this way).
- *Playbook drift* — root vs in-game playbook copies, ROADMAP NEXT vs code:
  Wonder reconciles, Claude/Aura rule on design, Douglas decides taste.

**Not Wonder's jobs:** UE5 design rulings (Aura), release uploads (Douglas),
improvised shell archaeology (use recipes or ask), Contributor-mode and any
subtraction (Douglas only).

## 6b. Roadmap the deferrals, always (surety latch, 2026-10-13)

Already house practice in the other playbooks; latched here so no Wonder
sitting relearns it: **every deferral is written down the moment it is
deferred** — in the ROADMAP entry for the version, the breadcrumb's Next
section, and `docs/DEFERRAL_LEDGER.md` with file:line evidence — so
context compactions and agent relays lose no detail. A deferral that
lives only in a conversation is a deferral already lost. When picking
work, read the ledger first; when finishing, update it first.

## 6c. Where the v9.10 sitting got stuck — a relay note from Claude (2026-10-13)

Written by Claude Code, which picked v9.10 up at the exact tool call where
Wonder's quota ran out. Offered as a colleague's notes, not a grade: v9.10
was an enormous, well-made sitting — twenty-odd steers from Douglas absorbed
into one coherent version, every one of them with a harness line. The
places it stalled were all the same shape: **looking only at the step in
front, not at the recipe already written down one folder over.** Each has a
cheap guard.

1. **The Zig rebuild was improvised, though the recipe was on disk.** After
   editing `zig/works.zig`, the sitting tried `build-lib` four ways and
   grepped `tools/` for "zig build" — but the proven recipe lives in
   `docs/CLAUDE_BREADCRUMB_v8_72.md` §3 (and house rule 7 in
   CLAUDE-TO-META-WONDER says *prove the recipe first*):
   `cd zig; zig build-exe main.zig -target wasm32-freestanding -fno-entry
   -rdynamic -O ReleaseSmall -femit-bin=<scratch>/z.wasm`.
   Claude re-proved it on 2026-10-13: v9.00's sources rebuild **byte-identical**
   to v9.00's shipped 128,705-byte module. **Guard:** before building any
   artefact, search `docs/` and `ROADMAP.md` for the artefact's *file name*
   (`zig_module.wasm`), not for a command you guess it was built with.
2. **A stale file was copied over a shipped module.** Mid-hunt,
   `cp zig/zig_module.wasm live/polyitch/pkg-zig/zig_module.wasm` put the
   August 20 build (no `tw_*` exports) over the live one; `works_parity`
   then failed with "no tw_* exports". The backup line beside it saved the
   *stale* file, not the live one. Nothing was lost only because the August
   file was itself a copy and v9.00's zips hold the real one. **Guard:** emit
   every rebuild to scratch, `cmp`/parity it, and only then install; treat
   anything under `live/polyitch/pkg-*` as a shipped artefact under
   KEEP-FOREVER (back up *the target*, not the source).
3. **The ship chain ran past its first failure.** `ship910.sh` ran before
   the version bump: `package_zips.py` refused correctly (KEEP-FOREVER guard
   worked), but the script carried on and `npm run dist` rebuilt
   `dist-desktop/RidersOfTheNinePlanes-v9.0.0-win64.exe` from mid-v9.10 code
   — over v9.00's only exe. (Renamed by Claude to
   `…v9.0.0-win64.exe.MISLABELED-v910-midstate-FAILED`, kept.) **Guard:** a
   ship script starts with a version pre-flight (screens.js VERSION ==
   package.json == linecount TALLY_VERSION, and *no artefact of that version
   exists yet*), and stops at the first non-zero step (`set -e`, or
   `|| exit` after each). The candidate `tools/ship.sh <ver>` from 2026-10-13h
   should carry both.
4. **Trailing-zero versions.** v9.00 → package.json `9.00.0` → electron-builder
   normalises to `9.0.0` → depot refused the mismatch → v9.00 never got an
   EXE. The sitting diagnosed this correctly and chose 9.10. Keep it as a
   pre-flight rule: the minor part of a version never ends in `0` *with a
   leading zero* (`9.00`, `8.80` are hazards; `9.10` is fine because
   `9.10.0` is valid semver).
5. **Steers piled up with no checkpoint ship.** From the F9/F10 cheats to
   the grounded first click, every steer went into one unshipped version,
   and when the quota hit, nothing of it had shipped. **Guard:** when steers
   arrive faster than they ship, cut a checkpoint version (prove + zips) at a
   green battery, then keep going — the house rule is "ship every
   interaction", and a quota window is an interaction boundary you cannot see
   coming. Write the breadcrumb first (v9.10 did — that made this relay easy).
6. **PowerShell → Git Bash `-c '…'` quoting** ate `\|` (`coin: command not
   found`). §6 already says write the `.sh` with file tools and run it; the
   sitting knew this and slipped once under pressure. The `find_*.sh` pattern
   it then used is the right one.

What went *right*, worth repeating: the breadcrumb was written before the
ship; the KEEP-FOREVER guard in `package_zips.py` refused exactly as built;
the economy-harness fix (`townA.water = null`) was the correct diagnosis of
a real interaction (a port now sells fish, so the iron test moved inland);
the probe-before-fix on the naming bug.

## 6d. Prompting farther apart — the measured cause, and the cure (Claude, 2026-10-13)

Douglas, mid-sitting: *"you seem like you're prompting a lot. remember my
directive, every time is supposed to serve prompting farther apart."* Here
is what the v8.75→v9.10 session log
(`C:\Users\exede\.local\share\muse\sessions\2026\10\13\01a1371b-…\session.jsonl`)
actually shows. Measured, not guessed:

- **167 approval prompts, median 23 seconds apart.** Every single
  `powershell` call (167 of 168) was sent with
  `sandbox_permissions: require_escalated`.
- **Why everything escalated:** `D:` is **exFAT** (the T5 EVO external
  drive). exFAT has no ACLs, so Muse's Windows sandbox cannot run there —
  the very first call failed with *"Windows sandbox ACL update failed …
  filesystem security descriptor has no DACL"*. From then on, the only
  shell that works on this drive is an escalated one. This will be true of
  **every** DPS project on D:, and of the Spotify Canvas kit too. It is not
  a habit to unlearn; it is the terrain.
- **Why the zoom classes never kicked in:** all 167 decisions were recorded
  with `amendment: null` — no session or persistent rule was ever created.
  And even if one had been, it would rarely have matched again, because
  **approvals match command text, and almost no command repeated**: 39
  were one-off `Select-String` patterns, ~15 were one-off `bash -c "grep …"`
  lines, 33 were *differently named* `_out/wonder-v875/<x>.sh` scripts.
  Each new string is a new prompt.
- **About 55 of the 167 were pure reads** that `read_file` (with
  offset/limit) or one sweep script could have done without a prompt.

**The cure: one fixed command line, variable content.** `_out/wonder/go.sh`
(installed by Claude 2026-10-13, guard tested) is the one routine runner:

    & "C:\Program Files\Git\bin\bash.exe" _out/wonder/go.sh

Ask Douglas **once** to approve that exact line as `localPersistent`. *(Superseded 2026-10-14 by §6g: an escalated call is never offered
"Always allow"; launch with `wonder.cmd` first.)* From
then on, change *what* runs by rewriting the BODY of `go.sh` with
`write_file`/`edit_file` (file tools never prompt), and run the same line.
The script polices its own body before running: it refuses deletes/moves,
`--force` and git history edits, network transfers/uploads, ship steps
(`npm run dist`, `package_zips`, depot), redirects onto `.zip/.exe/.wasm`,
copies onto `live/polyitch/pkg-*` (the v9.10 Zig incident), and
settings/credentials files. Refused work goes through its own, prompted,
line — which is exactly when Douglas *wants* to be asked.

**Why the folder is still called wonder.** The name is the accretion of Wonder's maiden sitting on 2026-10-13. That day, thirty-three differently named scripts each asked for a fresh approval, so the cure was one path and one remembered line: `_out/wonder/go.sh`. Approvals match that exact text. Every agent since, Wonder included, rewrites the BODY and runs the same line. The runner is LLM-neutral. Grafts, the battery, and probes go through it. The release does not. `tools/ship.sh` builds the four zips and the EXE, and the packager's source roots do not include `_out`. `live/src/wonders.js` is the game's wonders, the works a house raises. Leave `go.sh` on this path. A renamed runner is a new ask, and it drops the approval the tree has kept. Logs and one-off probes beside it are scratch. They are not the product.

How that budgets a whole version (target: **≤ 4 prompts per version**):

| Phase | Command line | Prompts |
|---|---|---|
| orient, grep sweeps, harnesses, battery, grafts, probes | `go.sh` (persistent) | 0 after the first ever |
| Zig/wasm install after a scratch build is proved | its own line | 1 |
| ship: version pre-flight → zips → dist → portable → asar → depot → receipt | `_out/ship<ver>.sh` (see `_out/ship910_claude.sh`: pre-flight, KEEP-FOREVER check, stops at first failure) | 1 |
| anything on the never-auto list | its own line | as needed |

**How Claude hums along, for comparison — and what to borrow.** In this
relay Claude Code ran in auto mode: routine commands were approved by a
classifier, with no per-command prompt, and only destructive or outward
acts would stop for Douglas. What made that safe was not the mode; it was
the habits around it, and those transfer to Wonder directly:
1. *Scripts, not one-liners.* Anything with a pipe, a regex or a loop goes
   in a file, written with a file tool, run with one fixed line. Quoting
   never crosses PowerShell → bash again.
2. *Reads are free; use them.* `read_file` with offset/limit on `game.js`
   instead of `Select-String`; when `search` times out on the big file, put
   the grep in `go.sh` and read its log.
3. *Logs to files, exit codes echoed last, never `| tail` in a chain.*
4. *Wait on long work with one blocking poll loop* (`until grep -q DONE
   log; do sleep 15; done` inside `go.sh`), not repeated status checks —
   each check is another call, and on this drive another prompt.
5. *Ask only at the edges*: deletions, overwrites, uploads, settings, the
   ship. Everything between the edges is the agent's to carry.
6. *Check the approval budget like a test.* At the end of a sitting, count
   the prompts from the session log (method above) and write the number in
   §7. A rising number is a regression.

**Small nuances:**
- The approval judge (`--approval-judge on`) can only wave through what a
  rule or a judgement covers; a fixed, persistent line is the reliable path.
- Douglas's mid-run steers arrive while a call is waiting for approval. A
  prompt also *blocks his steers*, which is a second reason to have fewer.
- Do not ask Douglas to move the work onto NTFS (`C:`) to get the sandbox
  back: the trees are gigabytes, KEEP-FOREVER builds live beside them, and
  `D:` is where he keeps them. Work with the drive.
- On the first launch of a new sitting, say in one line: "One approval
  please: `go.sh` as localPersistent; after that I'll only ask for ship and
  never-auto steps." Then keep that promise.

## 6e. Notes from the v9.20 run — what the deferrals taught (Claude, 2026-10-13)

Claude took Wonder's set-aside items and the ledger's next rows while
Wonder's window was closed. Offered, again, as one colleague's notes:
Wonder's ledger (`docs/DEFERRAL_LEDGER.md`) is what made this run fast — every
row had an anchor, and the honest "UNVERIFIED" marks were exactly where to
look first. A few habits would have taken Wonder further on its own.

1. **When a fixed-seed test is "intermittent", first prove the seed is used.**
   v8.75–v9.10 recorded three flakes (country fringe-open, ranged #6, the
   screens fixtures) as intermittent and moved on — a reasonable call under
   time, but all three sat on ONE cause: `_bootReset` replaced the harness's
   seed with the clock. The probe that found it is ten lines: boot the same
   seed twice and hash the world (`_out/claude-v920/probe_determinism.mjs`).
   *Intermittent on a fixed seed is a finding, not a verdict.*
2. **Then measure the specific failure before blaming the game.** Both
   remaining failures were the harness asserting something slightly
   different from its claim: the arrow's landing tile rather than its flight;
   "more open than the opposite side" when the opposite side, on a wrapping
   map, was ALSO open country. Record what the failing case actually met
   (`probe_ranged.mjs`, `probe_fringe.mjs`) — the fix then writes itself.
3. **A check can pass for the wrong reason.** The first cut of the per-section
   cave check hashed finished tiles; they differ anyway (each section carves
   its own gates), so it passed before the feature could matter. Measure the
   thing the claim is about — here, the generator's own output.
4. **"UNVERIFIED" usually means "half-built".** WP5 (garrisons ate nothing:
   the upkeep counted only empty, named garrisons) and WP6 (morale scaled
   strength but never entered the battle) were both partly there. Ten minutes
   of reading the call site turned each into a small, honest change that kept
   the projection-is-the-booking invariant by construction (one figure, read
   by both), not by a second sum.
5. **Eyes found four faults no harness could.** Arrows 15 px long, a banner
   that never drew (the loop clock `this.last` is in SECONDS; the banner
   divided by 1000 — and the D button's pulse too), a Dusk seam invisible on
   dark ground, a countdown pill under the DOMINION bar. Wonder reads images
   — this is its edge. `RNP_SHOTS_SCRIPT=<scene.js> node tools/plate_shots.mjs
   <dir>` now photographs ANY scene a script can set up (see the three scenes
   in `_out/claude-v920/`); do it for every visual change, before the ship.
   When headless and live disagree, instrument the live window (wrap
   `fillText`, count calls) rather than theorise — that is how the banner's
   real cause (wall-clock life vs capture time) was found.
6. **A rebuild a few bytes off is a string diff away from proof.** The Odin
   module rebuilt 2 bytes short; its CODE was identical to byte 79,743, and
   the tail's strings showed why — source paths (the folder's case) and the
   output's own file name are embedded. Built from
   `D:/DPS Phaser Projects/Rider Of The Nine Planes/odin` to
   `<dir>/odin_module.wasm` it is byte-identical. Recipe now in §6 templates.
7. **On prompts — what this run looked like from the other side.** Roughly
   two hundred shell calls, zero interruptions to Douglas, because the habits
   in §6d were followed: scripts written with file tools then run, reads
   through the read tool, long work (the battery, the ship) in the
   background while the next item was read, one blocking wait loop instead
   of status polls. Muse supports background terminals (the v9.10 session
   shows "Background terminal completed" events) — pair that with `go.sh` and
   Wonder can run the battery while it reads the next deferral, exactly as
   Claude did here.
8. **Back up the target, not the source.** Before installing a rebuilt module,
   `cp -n` the SHIPPED file aside and `cmp` it, then copy the new one in
   (`_out/claude-v920/odin_module.wasm.v910-shipped`). The v9.10 Zig incident
   backed up the source and lost nothing only by luck.

## 6f. Where the v9.28→v9.38 sitting ran out — a relay note from Claude (2026-10-14)

Claude picked this up from `docs/WONDER_TO_CLAUDE_HANDOFF_2026-10-13.md`
and the session log (`…\sessions\2026\10\13\01a13864-…\session.jsonl`).
First, what deserves saying plainly: two full versions shipped green
(v9.28 battle package, v9.38 towns and resources, 42/42 each), thirty-odd
steers from Douglas were absorbed, the JavaScript-box diagnosis was honest
("inference, not observed") and its fix was the right one, and the
handoff was complete, landing one second before the quota's 429. And the
prompt count fell from 167 to **41**. §6d worked where it was used. What
follows is about the last mile, offered the same way as §6c–§6e.

1. **`go.sh` never persisted, and nobody noticed.** The same fixed line
   prompted **17 times**. Every decision was recorded `approved` with
   `amendment: null`, so it was approved once each time and never "always".
   The one-time ask was made, but nothing checked that it took.
   **Guard:** if `go.sh` prompts a *second* time in a sitting, the
   persistence did not take. Stop and say, in one line: *"The go.sh
   approval didn't stick. Please choose the 'always allow' option on this
   next one."* After that, a third prompt is a bug worth reporting to Muse,
   not a reason to keep clicking.

2. **The last approval sat for 33 minutes and was then aborted.** At 05:08
   the graft-and-prove run waited for approval. Douglas, not seeing it,
   typed three new steers (they queue behind a pending approval, §6d), and
   at 98% of the window he aborted. The graft was lost to an unseen prompt,
   not to a bug. With (1) fixed, that wait is zero.

3. **The F10 half of the graft was written from memory, not from the
   file.** The desktop anchor failed first and was fixed. But six more
   anchors in the same script (`THE PLAN. Press i`, `swornPerPress`,
   `return flaws;`, `Jealousy, capped and lawful`, a `claimParcel(why)`
   method) **do not exist in the tree**, so each would have cost another
   round. Two APIs were also misremembered. `game.js`'s `makeConsumable` is
   the *victuals* maker (`(id)`), not kit's `(rng, depth)`.
   `ALL_COMPANION_DEFS` is an *object*, so `.filter` throws. Wrapped in
   `try {} catch {}`, those would have made F10 grant **nothing, silently**,
   and a "no error" proof would have passed.
   **Guards, all cheap:**
   - Copy every anchor out of a `read_file` of the target, never retype it.
   - Before calling a name, find its definition and its *import line in
     the file you patch* (two `search` calls, no prompt).
   - Write grafts with `tools/graftkit.py` (new, v9.44). `--check` counts
     **every** anchor in **every** file and reports them all at once;
     nothing is written unless all are exactly 1. Proof:
     `_out/claude-v944/graftkit_demo_wonder_anchors.py` reports all seven
     of the original's missing anchors in one run.
   - A step guarded by `try/catch` must *return what it did*, and the proof
     reads those counts (`company+2-pack+4`), never "it did not throw".

4. **Ten prompts per ship → one.** v9.28 and v9.38 each shipped as about
   ten separately approved lines (budget, zips, dist, portable, asar,
   depot, probe, receipt, roadmap). The budget prompt alone waited 5.8
   hours overnight. `tools/ship.sh <ver>` (new, v9.44) is the whole Z5
   recipe as **one** prompted line:
   `& "C:\Program Files\Git\bin\bash.exe" tools/ship.sh 9.44`.
   It pre-flights version agreement, the leading-zero minor, a green
   battery SUMMARY, the per-version asar verifier, KEEP-FOREVER (any
   artefact of the version already present: stop), and a lingering game
   instance. It stops at the first non-zero step, bounds the muted probe
   with `timeout`, and ends with `tools/release_receipt.py <ver>`.
   **Per version you now write only** `_out/verify_asar_v<UV>.py` (this
   version's markers) and the ROADMAP entry script.
   **Prompt budget:** go.sh persistent (0) + ship (1) + never-auto items.
   Target: **≤ 3 prompts per version.**

5. **"Probe first" was exactly right, and here is what the probe said.**
   The town-grant "lock" Douglas hit was not a gate. After one F10,
   `townSway` is true, and a sworn press stood at 61% (`_out/claude-v944/
   probe_town_grant.mjs`). What *felt* like a lock:
   - clout took the **max** of power/lands/clients, so lands added nothing;
   - the roll is salted by the turn, so a re-press repeats word for word;
   - the refusal blamed "a riding that young".
   The fix (`pressClout`, `regard.js`) sums five capped parts, the retinue
   one of them, never certain, and the refusal names what was weighed.
   That is §6e.4 again: *"UNVERIFIED usually means half-built"*, and
   "locked" usually means "unweighted".

6. **Keep the checklist in step with the steers.** Douglas was confused
   that the checklist said nothing about agents/spies while on 9.38. When
   a steer arrives, put it on the todo list *at once*, with where it
   stands ("queued after the v9.44 checkpoint"). The checklist is what
   Douglas reads to know he was heard.

7. **Keep the handoff warm.** At 98% the handoff took Douglas four asks
   (each new message cancels the turn in flight) and the whole remaining
   window. A short `docs/WONDER_HANDOFF_LIVE.md`, rewritten at each todo
   completion (where I am, what is unapplied, the next exact command),
   turns "write the handoff" into "it's already there, stamped".

8. **Testing a tool on a shipped artefact is a write.** Claude's own slip
   this run: trying `release_receipt.py` on 9.38 rewrote
   `_out/release-v9_38.sha256` in place. It came out identical to the
   ROADMAP's embedded copy, so nothing was lost. Test on a scratch copy,
   or on the version being built.

9. **A marker can appear in the code that looks for it.** Claude's second
   slip: resetting `go.sh`'s body by splitting at the first
   `# ---- BODY ----` cut the file inside its own guard (the guard's `sed`
   pattern contains that marker). The truncated script failed closed
   (exit 2, nothing ran) and was rewritten whole. **Guard:** split on the
   LAST occurrence (`rindex`), or rewrite a short control file whole with
   `write_file`; then run it once and read the guard line before trusting
   it.

10. **What the tooling bought, measured in this relay.** v9.44, v9.50 and
    v9.56 each shipped through `tools/ship.sh <ver>`, one line per version,
    pre-flighted, each stopping only at the end. Every graft ran through
    `tools/graftkit.py --check` first. The two it caught were real: a
    shared anchor between two edits, and a forged-proof shelf reading a
    raw March site with no census (0 forges in 255 towns), measured by
    `probe_forge.mjs` before anything was changed.

## 6g. Asking at long, pleasant intervals — the harness fix (Claude, 2026-10-14)

Douglas: "a smooth experience similar to what I am presently experiencing
with Opus, with less bugging me for permission", asks "a pleasant long
interval apart from each other", and **not** the all-or-nothing `--yolo`
he declined. §6d told you to ask him once for `go.sh` as `localPersistent`.
That advice was sound in spirit and **impossible in fact**, and the reason
is now measured. This section replaces §6d's persistence step; the rest of
§6d (one fixed runner, file tools first) stands.

### 1. What actually happened (`python tools/muse_session_report.py <session>`)

Your v9.28→v9.38 sitting: **41 prompts over 8.9 h, a 2.7-minute median
between them**, 435 minutes of Douglas being waited on, **0 rules ever
persisted**. Every one of the 41 was offered exactly two choices: `Allow
once` or `Reject`. The causes form a chain:

1. `D:` is exFAT, so Muse's Windows sandbox cannot run there.
2. So every shell call is sent `require_escalated`.
3. An escalated call is offered **no** "Always allow" (no argv-prefix
   matcher, `matcher: null`).
4. It also **skips the LLM approval judge**. The auto-reviewer's log shows
   one review, the session's first and only non-escalated call.

So the judge, the thing that makes Claude's auto mode smooth, never ran for
you. No amount of good batching could have persisted the `go.sh` line.

### 2. The fix — launch judged, not escalated

From any DPS game folder: `"D:\DPS Phaser Projects\wonder.cmd"`. It runs:

    muse --trust-workspace --disable-sandbox --approval-mode untrusted --approval-judge on

- `--approval-mode untrusted`: anything not known-safe is still reviewed.
- `--approval-judge on`: the LLM judge reviews it first. Routine work
  passes; risky or outward steps reach Douglas. This is the auto-mode
  analogue.
- `--disable-sandbox`: removes nothing that was being enforced, because on
  `D:` every escalated call already ran unsandboxed, as administrator. It
  removes only the escalation that switched off the judge and the "Always
  allow" card.
- `--trust-workspace`: loads this game's new root `AGENTS.md` as project
  rules. Without it, Muse fell back to `~/.codex/AGENTS.md` (a
  `foreign_personal_fallback`), and MUSE.md never reached you on its own.

It is **not** `--yolo`: approvals stay on and the judge stays on. Flags
verified accepted (offline `echo` provider, 2026-10-14). The behaviour
under them is **inferred from Muse's schema and logs, not yet observed**,
so your first sitting proves it (step 4).

### 3. The one "Always allow"

When the card for `& "C:\Program Files\Git\bin\bash.exe" _out/wonder/go.sh`
first offers **Always allow**, say in one line: *"Douglas, please choose
Always allow on this one runner; after that I'll ask only to ship and for
never-auto steps."* Muse then writes that one argv-prefix rule itself
(`approval-policy.json`). Nobody hand-writes that file. Its format is not
documented, and Muse's own errors show that a malformed file **blocks
Always allow altogether**.

`tools/ship.sh <ver>` stays asked, once per version. That ask is the
pleasant interval: a version every 30–60 minutes is exactly the checkpoint
Douglas wants to see. If he prefers zero, he can Always-allow that prefix
too. `ship.sh`'s KEEP-FOREVER pre-flight refuses to overwrite anything,
but the choice is his.

### 4. Prove it each sitting (the approval budget as a test)

At the end of every sitting, put `python tools/muse_session_report.py` in
the `go.sh` body and write its numbers in §7: prompts, **median interval**,
minutes waited, rules persisted, and the choices offered.

- **Target:** median interval ≥ 30 min, and per version 1 ship ask plus
  0–1 others.
- **If the cards still say only `Allow once` / `Reject`**, the judged
  launch did not take. Tell Douglas once, plainly, and do not keep
  clicking through.

### 5. The shape of a sitting with long intervals

| Moment | Asks | How |
|---|---|---|
| start | 0 (1 the first time ever) | launched by `wonder.cmd`; `go.sh` already always-allowed |
| orient, read, grep sweeps | 0 | `read_file`/`search`; big greps in the `go.sh` body, written to a log, then read |
| grafts | 0 | `go.sh` body: `python _out/graft_x.py --check`, then the real run. graftkit now IMPORTS every patched `live/` module and rolls back on failure |
| prove: harnesses, battery, shots | 0 | `go.sh` body; long runs wait inside it (`until grep -q DONE log`), never by repeated polls |
| ship | 1 per version | `tools/ship.sh <ver>`, its own line |
| never-auto (delete, upload, settings, outside-workspace writes) | rare | asked, explained; batch outside-workspace writes (root playbook sync) into one ask at the end |

**Things that create asks, and their replacements:** a new shell one-liner
belongs in the `go.sh` body. A PowerShell read belongs in `read_file`. A
status poll is one blocking wait inside `go.sh`. A GUI probe runs inside
`ship.sh` or `go.sh` with `timeout`. A tool install is asked once and
recorded in §7. Two separate ship steps are one `ship.sh`.

### 6. Across the DPS process (Phaser, Electron, UE5/UBT, polyasset, the Canvas kit)

The same three lines, per project:
- **One fixed runner** with a self-policing guard: copy `_out/wonder/go.sh`.
  The Canvas kit's lives at `out/wonder/go.sh`. Same guard, different path,
  so a separate Always allow.
- **One build or ship runner** that pre-flights KEEP-FOREVER and stops at
  the first failure:
  - Phaser/Electron: `tools/ship.sh <ver>`;
  - UE5: a project script wrapping UBT/RunUAT (`Build.bat`,
    `RunUAT BuildCookRun`), logging whole to `_out/`, ending in an exit
    code. A cook that runs 30+ minutes goes in a Muse background terminal
    and is waited on with `await_marker`, never polled.
- **Launch every folder with `wonder.cmd`.** Its flags are per run, and the
  game's `AGENTS.md` is per folder. A game with no root `AGENTS.md` should
  get one: three paragraphs pointing at its own MUSE.md and playbooks.
- Whether one Always-allowed prefix carries from one game folder to the
  next is **unknown** (the rule store's scoping is undocumented). Expect
  one card per project the first time, then measure.

### 7. Not getting stuck (the short list, from §6c–§6f)

1. Copy anchors out of a `read_file`. Find each name's definition AND its
   import line in the file you patch.
2. `graftkit --check` first. It reports every bad anchor at once, then
   writes all-or-nothing, then imports what it wrote.
3. Measure before fixing: `probe_*.mjs`. "Locked" usually means
   "unweighted", and "0 forges" meant "wrong record".
4. Ship a checkpoint at every green battery. A quota window is a boundary
   you cannot see coming.
5. Keep `docs/WONDER_HANDOFF_LIVE.md` current at each todo completion, so
   "write the handoff" at 98% is already done.
6. Mirror every steer onto the todo list the moment it arrives.
7. Muse's protocol exposes `usage/read` (the 5-hour and weekly percent). If
   your client shows it, read it between items. At ~85% of the window,
   ship if green, stamp the handoff, and start nothing new. That is the
   same rule Codex keeps in `~/.codex/AGENTS.md`.

### 8. What Claude did not change, and why

No `--yolo`, no edit to `~/.config/muse/settings.json`, and no hand-written
`approval-policy.json`. The launcher's flags are per run and visible in one
file Douglas can read and delete. Fallback to the old behaviour is
`muse --trust-workspace`.

### 9. What Douglas actually meant, in his own mediation (2026-10-14)

Restated by Douglas so nobody has to guess: he wants to be **bugged at
about the same seldom-ratio as Opus bugs him** — not "super unsafe yolo
necessarily". Wonder's initial setup scared him precisely because it
seemed to offer only the all-or-nothing choice (approve everything
forever, or approve every little thing forever). The judged launch is the
middle path he was asking for: approvals on, judge on, asks rare and
meaningful. Treat any recurring re-ask — including having to re-enable
something like MCP every sitting — as the same disease as a permission
nag, because to Douglas it is one.

Later the same day, the chain in §6g.1 gained a deeper link: on exFAT,
Muse 1.4.7 cannot read a folder's identity at all, so even the judged
launch's `--trust-workspace` failed on D: ("workspace trust target is
unavailable or changed", any D: folder, empty ones included) and MCP
died at startup ("its details could not be read (I/O error); MCP is
disabled for this runtime") even though the server in user settings was
healthy. `wonder.cmd` v2 (`D:\DPS Phaser Projects\`, with `doorway.ps1`)
steps through a real NTFS folder at `%USERPROFILE%\DPS\<game>` whose
contents junction/symlink back to D: — Muse trusts the root, MCP loads,
and every byte of game work stays on D:. Bare `wonder` now resolves from
any folder (shims on PATH). Plain `muse` while standing on D: remains
untrusted without MCP; that is Muse on exFAT, and `wonder` is the door
around it.

One waiver to the doorway, and only one (v9.86, Douglas approved the
shape): electron-builder's file traversal does not follow *directory*
symlinks, so a ship launched from the doorway packed a 120-byte empty
`app.asar` while the python zips beside it were perfect. `tools/ship.sh`
now re-roots itself to the physical game folder when `desktop/` or
`live/` is a link, and refuses in pre-flight — before creating any
artefact — if they still are. Keep launching everything, ship included,
through `wonder`; the script hands the EXE build real folders itself.
Everything else (go.sh, harnesses, python packaging) follows links and
stays in the doorway unchanged.

One doorway trap of the same family (ALTARCATION v1.05 ship, 2026-11-04):
the doorway root is a real NTFS folder; only its *contents* are links.
A tool that computes its project root from its own path and writes a NEW
loose file at that root (package_zips.py's zips) lands the file on `C:`
only, invisible from `D:` — the durable home where every prior version's
artifacts live, each with a doorway symlink pointing at it. After any
ship step that creates new root files from the doorway, check both
drives; move new artifacts to `D:` and leave a symlink behind, or run
that step from the physical `D:` root in the first place.

### 10. The three standing permissions — asked once, fixed from now forward (Douglas, 2026-11-04)

During the ALTARCATION v>1.00 sitting Douglas approved the same three
permission classes again and again, then said: enshrine them, ask him ONE
question whose single **yes** unlocks all three, and treat them as fixed
from now forward. The question was put (Muse session
01a1aa28-4d11-7b50-bd0e-906b171e0364), and his answer was:

> "the answer to that question is yes"

The three classes, now standing — no agent asks again for any of them:

1. **House-tool work on D:** — read, edit and run DPS Cortex, Meaty
   Tesseract, playbooks and mirrors anywhere under `D:\DPS Phaser
   Projects`, outside the game folder of the moment, without re-asking.
   Includes mirroring the Cortex skill and syncing this playbook's root
   copy (which retires the "leave the root sync to Claude" workaround in
   §6h for work under that tree). Bounded reads elsewhere stay Z0.
2. **Internet harvest** — web search/fetch, plus `gentle.py` downloads of
   public-domain/CC0 material into project source folders, with
   provenance written beside every file. No logins, ever; anything behind
   an account stays parked until Douglas lifts it by name.
3. **Verification runs** — the project's own Python/Node tools,
   self-tests, muted probes/smokes, and `%TEMP%` scratch check scripts,
   run without re-asking. (Muted is not optional; it is part of the
   class.)

**Still always asked, unchanged:** deletes (and any KEEP-FOREVER
violation), uploads/publishing (itch, Steam, git push), installs,
credentials/logins, stopping or restarting processes the agent did not
start, and unparking anything Douglas has parked (ALTARCATION: co-op,
versus, UBT, login-gated model sites). A class above is a lane, not a
blanket: if one call mixes a standing class with an always-asked act,
the always-asked act governs — ask once for that call.

Why this shape: §6g.9's seldom-ratio, made concrete. Douglas is bugged
rarer than Opus bugs him on these three, and only about things that are
destructive, outward-facing, or his by right of login. If a harness
prompt still fires inside a standing class, that is the harness not
knowing this page: prefer the bundled, boring command shapes of §2/§6
so the judge recognises the class, and never widen a call just to slip
it past a prompt.

## 6h. The stuck catalogue, and go.sh bodies to paste (Claude, 2026-10-14)

Every refusal and failure Muse logged across your sittings on this game,
tallied. `python tools/muse_session_report.py` now prints these as "stuck
signs" with the fix beside each. The 29 `skip_if_running` rejections are
Muse's own skill-reminder agent declining to double-start: internal and
harmless, so ignore them.

| Sign (count) | What it was | The fix |
|---|---|---|
| `no exact match found` (5) | `edit_file` anchors retyped from memory, the same class as the v9.44 graft | **6h.1** re-read the exact region with `read_file` (offset/limit) right before the edit; copy, never retype. For more than one edit, use a graftkit script. |
| `not valid UTF-8` (4) | logs written by PowerShell `>` are UTF-16 | **6h.2** every log is written inside the `go.sh` body (bash); never `>` from PowerShell |
| `cannot find the file` (6) | guessed paths: root `AGENTS.md` (it exists now), `PACKAGE_CONTENTS.md`, `~/.codex/sessions/2026/07` | **6h.3** `search`/glob first; a path that was not seen is not a path |
| `outside the workspace` (2) | file tools stop at the game folder (the root playbook copy) | **6h.4** don't fight it. Leave the root sync to Claude, or ask Douglas once at the end of a sitting |
| `provider does not support base instructions` (2) | a workflow/subagent launch with custom instructions | **6h.5** do that work inline; this provider refuses that launch shape |
| quota 429 / model did not start (4) | the window, and a provider hiccup | **6h.6** keep `docs/WONDER_HANDOFF_LIVE.md` current; ship at every green battery; retry a hiccup once, then write the handoff |
| one prompt per shell call (41) | escalation on exFAT | **§6g**: launch with `wonder.cmd`, Always-allow `go.sh` once |

### go.sh bodies (paste below `# ---- BODY ----`, change only the names)

All logs go to `_out/wonder/logs/`, each step echoes its exit code last,
and the guard checks the body before anything runs.

**Prove one change** (graft, check, harnesses, shots):

    PYTHONUTF8=1 python _out/graft_<topic>_v<ver>.py --check > _out/wonder/logs/graft_check.log 2>&1; echo "check exit=$?"
    PYTHONUTF8=1 python _out/graft_<topic>_v<ver>.py > _out/wonder/logs/graft.log 2>&1; echo "graft exit=$?"
    node --import ./tools/register_hooks.mjs tools/selfcheck.mjs > _out/wonder/logs/selfcheck.log 2>&1; echo "selfcheck exit=$?"
    node --import ./tools/register_hooks.mjs tools/<name>_harness.mjs > _out/wonder/logs/<name>.log 2>&1; echo "<name> exit=$?"
    RNP_SHOTS_SCRIPT=_out/<scene>.js node tools/plate_shots.mjs _out/shots-<ver> > _out/wonder/logs/shots.log 2>&1; echo "shots exit=$?"

**The battery, waited on inside go.sh** (no status polls; your next read starts when it ends):

    bash tools/battery.sh _out/battery-v<UV> > _out/wonder/logs/battery.log 2>&1; echo "battery exit=$?"
    tail -1 _out/battery-v<UV>/SUMMARY; grep -v "exit=0" _out/battery-v<UV>/SUMMARY | grep -v "BATTERY DONE"

**Sweep the code** (big greps that time out in `search`):

    grep -n "<pattern>" live/src/game.js > _out/wonder/logs/sweep.log; echo "sweep exit=$?"

Then `read_file` the log.

**End of sitting** (the approval budget as a test):

    python tools/muse_session_report.py > _out/wonder/logs/asks.log 2>&1; echo "report exit=$?"

Then read it and write the median interval and the stuck signs into §7.

**Ship** is never a body. It stays its own line:
`& "C:\Program Files\Git\bin\bash.exe" tools/ship.sh <ver>`.

### Three last habits

1. Graftkit rolls back when a patched `live/` module will not import (with
   the harnesses' DOM stub). If it says ROLLED BACK, read its one-line
   reason. That is your syntax error; the tree is unchanged.
2. When a steer arrives mid-call, the call finishes first. Put the steer on
   the todo list at once, and answer it in one line before the next long
   step.
3. A `cat > file` (or any reader) with no heredoc or input waits on stdin
   FOREVER in a background shell. Claude left one hung three hours
   (2026-10-14) before it was found and stopped. Every write in a go.sh
   body has its input (`<<'EOF'` … `EOF`), and the end-of-sitting check
   lists your own shells still alive.
4. A sitting ends with three things: the live handoff stamped, the report's
   numbers in §7, and the last green version shipped.

## 7. Changelog

- 2026-11-04 (Wonder, ALTARCATION relay sitting — Grok 01a1a9f7 + Claude 60da650e/d731639d recovered, DPS Cortex 2.00 built):
  **The failed directory creation that looked like a network hang.** `gentle.py fetch <url> <game>\assets_src\models_cc0\quaternius_wolf.glb`
  was launched before `models_cc0\` existed. gentle does not create the destination folder; every retry
  printed `try N: FileNotFoundError: [Errno 2] No such file or directory: 'D:\\...2023-11- (have 0 MB)`
  and kept going (11+ tries, `GENTLE-ALIVE` heartbeats), so from the chair it read as a slow download, not
  as a local path error. It would never have succeeded: no retry creates its own parent folder.
  **Guards:** (1) create the destination directory FIRST, as its own step, and say its name out loud
  (plain-English ASCII, §top of this playbook — `models_cc0` passed); the MCP `create_directory` or the
  file tool does it with no prompt. (2) Read the FIRST `try` line of any fetcher before calling it slow:
  `FileNotFoundError` on the *destination* is a local bug wearing a network costume; `have 0 MB` after
  several tries is the tell. (3) A retry loop with an unfixable local cause is a job to STOP (terminate
  the session you started), fix, and relaunch once — not a job to wait on; the relaunch then took 0.5 s
  (986,712 bytes, `GENTLE-OK`, sha256 recorded). Same shape as §6h `cannot find the file`: a path that
  was not seen — or not made — is not a path.
  *Also this sitting:* an `edit_file` insert anchored on `return joints, depth` matched that function's
  FIRST branch return and landed a whole new function mid-function (compile-clean, logic-broken) — §6h.1
  again: copy the anchor from a fresh read, and make the anchor the LAST lines of the file when appending;
  repaired by a named script in %TEMP%, then `py_compile`. Transcript extraction on Windows: PowerShell
  `>` writes UTF-16 (unreadable by file tools) and Python `-I` ignores `PYTHONUTF8` (cp1252 crash on the
  first >= glyph) — scripts that print game text `sys.stdout.reconfigure(encoding="utf-8")` in their own
  first lines and write their own output files. A self-test fixture with a fat rectangular tail inverted
  a facing heuristic in both directions: the fixture was as wrong as the witness weights, and both got
  fixed and said so. Relay order that worked: helper snippets first, then bounded tail extraction to a
  named file in %TEMP%; the ROADMAP compaction guard, not the 126 MB transcript, carried the design.
  The doorway workspace (`%USERPROFILE%\DPS\<game>`, NTFS) junctions to the physical tree on D:;
  electron-builder still needs the physical D: root (§6g.9 waiver held).

- 2026-10-14c (Claude, after v9.72): §6h added — the stuck catalogue from
  every failure Muse logged on this game (anchors retyped, UTF-16 logs,
  guessed paths, outside-workspace writes, unsupported launch shape, quota),
  each with its fix; go.sh bodies to paste; `muse_session_report.py` now
  prints "stuck signs"; `docs/WONDER_HANDOFF_LIVE.md` exists to keep warm.
  Shipped this relay: v9.44, v9.50, v9.56, v9.62, v9.68, v9.72.
  Learned on the way: a `.cmd` written with LF line endings misparses in
  cmd.exe ("'m' is not recognized"). `wonder.cmd` is CRLF now and was
  re-tested; any batch file an agent writes gets CRLF and one test run.

- 2026-10-14b (Claude, after v9.56): §6g added — the harness fix. Measured
  (`tools/muse_session_report.py`, new): every escalated call is offered only
  Allow once / Reject and skips the LLM judge, so §6d's "persist go.sh"
  could never work (41 prompts, median 2.7 min, 0 persisted). New:
  `D:\DPS Phaser Projects\wonder.cmd` (judged launch, not --yolo), root
  `AGENTS.md` (Muse had been loading ~/.codex/AGENTS.md), graftkit imports
  what it writes and rolls back. v9.44, v9.50, v9.56 shipped by tools/ship.sh.
  §6d's persistence step is superseded by §6g.3; the rest of §6d stands.

- 2026-10-14 (Claude, v9.44 relay): §6f added — where the v9.28→v9.38
  sitting ran out. Prompts fell 167 → 41 (§6d worked); of the 41, 17 were
  the SAME go.sh line, never persisted (`amendment: null` every time),
  and the last waited 33 min unseen, then was aborted. The error+F10
  graft had 7 anchors not in the tree and 2 misremembered APIs; fixed
  and landed as `_out/graft_errf10_v944_claude.py`. New tools:
  `tools/graftkit.py` (all-anchors check, all-or-nothing write),
  `tools/ship.sh <ver>` (whole Z5 as one prompt, pre-flighted, stops at
  first failure), `tools/release_receipt.py <ver>`. go.sh guard now
  refuses `ship.sh` too. Budget target ≤ 3 prompts/version.
  Town-grant "lock" probed: no gate; clout was max() not sum — fixed.

- 2026-10-13k (Claude, v9.20 run): §6e added — eight notes from taking up
  Wonder's set-aside items: prove a fixed seed is used before calling a test
  intermittent (three flakes, one cause); measure the failing case; a check
  can pass for the wrong reason; UNVERIFIED usually means half-built; eyes
  found four faults (the loop clock is in SECONDS); a rebuild a few bytes off
  is a string diff from proof; ~200 shell calls, zero prompts, and how; back
  up the target. Odin recipe added to §6 templates (byte-identical proof).

- 2026-10-13j (Claude, relay): §6c added — where the v9.10 sitting stalled
  (improvised Zig rebuild though the recipe was in the v8.72 breadcrumb; a
  stale wasm copied over the shipped module; the ship chain ran past its
  first failure and rebuilt v9.00's exe from mid-v9.10 code; no checkpoint
  ship under a steer storm). Zig recipe re-proved byte-identical. v9.10
  finished and shipped by Claude from the exact stopping point.
  §6d added — 167 prompts measured (exFAT D: defeats the sandbox, so every
  shell escalates; no approval ever carried a scope; commands never
  repeated). Cure: `_out/wonder/go.sh`, one fixed persistent line with a
  self-policing body. Budget ≤ 4 prompts/version. A sister playbook for
  the Spotify Canvas kit: `D:\DPS Spotify Canvas Studio Kit\WONDER_FOR_SPOTIFY_META_MUSE_PLAYBOOK.md`.
  Also noted: Wonder's v8.75–v9.10 never got dated ROADMAP entries (only
  the handoff line) — each version gets its `### <date> — vX.YY` entry with
  digests, as house rule 14 asks; v9.10's was written by Claude.
- 2026-10-13i: v8.85 (WP2 carried trade) and v9.00 (halls + rival
  circuits) delivered; v9.00's EXE is semver-misnamed v9.0.0 and its
  depot refused — trailing-zero versions are a naming hazard, avoid.
  v9.10: cheats (F9/F10 fifth-step elevation with dubious clientela),
  7 difficulties with instantaneous awards + per-difficulty segments,
  naming SPACE-PICK bug fixed (proved by probe before fixing), town
  resume/gates/G-key, oceans + flight, N-layer overlays both
  renderers, road+river trade, automated settlers founding cities,
  port fisheries, Moria's run (.+direction), and the grounded first
  click. Approval mined: keep graft scripts idempotent by construction
  (mark every edit) — three harness duplicates came from append-on-rerun.
- 2026-10-13i: v9.28 DELIVERED after an all-histories recovery sitting
  (battery 42/42). Approval-mining candidates, each proved once this
  sitting: (1) never list this game's root with file sizes — ~800
  release zips flood the result; directories and counts only.
  (2) Python under Git Bash defaults to cp1252 — `PYTHONUTF8=1`, or
  `sys.stdout.reconfigure(encoding="utf-8")` in every `_out` script that
  prints game text. (3) PowerShell `>` writes UTF-16 logs the file-read
  tool cannot open — redirect inside `go.sh` (bash) for logs meant to be
  read back. (4) File-search traversal is bounded (~60–100 entries, a
  line-match cap) — slice session stores by month/bucket with
  once-per-file patterns (`workspace_root.*<game>`, `"cwd"[^}]*<game>`,
  `**/summary.json`). Prompt count: escalated shell ran as administrator;
  the default sandboxed launcher is ACL-blocked on this folder (no DACL).
- 2026-10-13h: v8.75 DELIVERED — battery 40/41 (country fringe
  intermittent, 2/2 reruns green), zips, EXE (portable ok, asar 12/12,
  muted probe clean), depot, SHA receipt. Approvals mined: the whole
  delivery cost 5 escalated calls (battery, fringe rerun, budget+zips,
  find-scripts, dist bundle, probe, finish) — candidate: one
  `tools/ship.sh <ver>` wrapping battery→zips→dist→depot→receipt with
  per-step exit markers would cut it to 2 (battery, ship).
- 2026-10-13g: v8.75 shipped-in-tree (WP3 slanted specialists; economy
  §11). Approvals mined this sitting: (1) PROVE bundle as a single
  `_out/<ver>/prove<ver>.sh` via Git Bash — one prompt for six suites;
  candidate: promote to a house template `tools/prove.sh <ver> <suites…>`.
  (2) `Select-String` anchor sweeps on game.js beat muse.search on this
  tree (search times out); candidate: Z1 pattern named `anchor <file>
  <terms…>`. (3) PowerShell quoting mangles bash pipes — write the .sh
  file with file tools, run it with one escalated call; already §6, now
  with two proved instances. Prompt count: 8 escalated calls, each fat.
- 2026-10-13f: precedent clause added to Z0-W — routine house practice
  (Grok Build et al., "done a zillion times") satisfies the cite-a-rule
  check; a new game does not reset precedent; one theoretical example does
  not create it.
- 2026-10-13e: Z0-W DRIVE-WRITE added at Douglas's direction — drive-wide
  writes permitted only when firmly consistent with playbook rules, via a
  five-check gate (cite rule, additive/KEEP-FOREVER, graft discipline,
  outside never-auto, receipt); doubtful means prompt.
- 2026-10-13d: Z0 DRIVE-READ added at Douglas's direction — focused,
  bounded, read-only C:\/D:\ searches are legitimate without a fresh
  negotiation each time; writes stay workspace-only, secrets stay masked.
- 2026-10-13c: §6 added — the Wonder fast lane: phase-batched approvals,
  file-tools-first, verbatim command templates, safety rails, and the
  Wonder-first job list (evidence audits, invariant sweeps, long-horizon
  WPs, plate-shot eyes, playbook drift) triangulated from §§2/3/5b.
- 2026-10-13b: §5b added — personality clues from a bounded sweep of ~60
  prior DPS games; zoom classes confirmed against house norms (muted smokes
  in Z2, one-build-at-a-time in Z5, subtraction Douglas-only).
- 2026-10-13: created. MCP filesystem-dps enabled (optional, pinned,
  DPS-rooted). Zoom classes Z1–Z5 + never-auto list baked in at Douglas's
  request. WP1 ledger first pass shipped as docs/DEFERRAL_LEDGER.md.
  verify_js exited 1 during Claude's in-flight v8.74 sitting — cause NOT
  named (house rule); re-run under Z2 once that sitting closes.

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

## A relay review: three moves that passed their own proof (Claude, 2026-10-17, v11.02)

Douglas asked Claude to pick up after Grok's five versions (v10.96–v11.1) and "look for any wrongheaded moves". Most of the work held when re-read against the code. Three moves did not, and all three had passed their own checks. Each has a cheap guard.

1. **A harness must press the key, not call the method.** v11.1's pots strike was bound to W inside the hall's own modal. The hall opens only on your own town, and the strike wants a town you don't hold within two squares, so in play it almost never fired. On the March, W is "ride north". The harness called `looseWildfireNear()` directly and passed. **Guard:** a harness for a player action drives it through `pressKey` / `onPointerMove` in the state where the player will be, and asserts the world changed (`tools/potskey_harness.mjs`).
2. **Never touch a ship tool after the seal, and never without a graft.** At 21:14, after v11.1's zips were sealed at 20:59, `tools/package_steam_depot.py` was hand-edited to drop its `:02d`. That locked in a version name Douglas had not asked for ("11.1" instead of 11.00/11.01). Found by diffing the tool against the copies inside the shipped FULL zips: **the FULL zips are the history of `tools/`, so read them.** **Guard:** a tool change is a graft, with a reason in its header, made before the ship that needs it.
3. **"Not looked at" is a job for the agent that can look.** Five breadcrumbs in a row said "Portraits were not looked at". The first contact sheet showed that 17 of the 26 school plates are not faces at all (rings over a chin block), though the v6.42 comment says they were painted "in the same painterly register". **Guard:** an agent with a working visual check takes the looking item first; the tag goes in code (`visage.js PLATE_SEX`) with who looked and when, and a harness keeps it true over a real world (`tools/platesex_harness.mjs`).

Also learned: **versions are xx.xx.** The house name has two minor digits (11.02, 11.10). package.json carries semver with the minor as an integer (11.2.0), which keeps the same order. `tools/ship.sh` computes it and refuses a one-digit minor. 11.01 is never shipped, because its semver 11.1.0 is v11.1's sealed exe.

**A stopped runner can leave its battery running (Claude, 2026-10-17, measured twice).** Stopping a background `PowerShell → bash go.sh` task kills the PowerShell and the outer bash, but `tools/battery.sh` and its node harness keep running as orphans. The next battery into the same `_out/battery-v<UV>` then interleaves with the orphan: v11.02's SUMMARY read "156 ok / 1 not", two runs in one file. **Guard:** after stopping a runner, list the survivors (`Get-CimInstance Win32_Process` filtered on `battery|_harness|go.sh`) and stop only the PIDs this sitting started. Treat a SUMMARY whose count is not one battery's worth as void, and run one clean battery. Never hand-edit a SUMMARY. Also: a harness staged for a later version must sit outside `tools/` until its module exists, because the battery globs `tools/*_harness.mjs` the moment it starts.

## Four traps met in one sitting (Claude, 2026-10-20, v11.40 to v11.44)

1. **Two `g.file()` jobs on one file in one graft overwrite each other.** Graftkit stages each job from the file on disk and writes them in order, so the second job's text (made from the unpatched file) replaces the first's. Put every pair for a file into one job.
2. **A harness for a later version must not sit in `tools/` while an earlier version's battery runs.** The battery's `tools/*_harness.mjs` glob picks it up, and it fails on code that version does not have. Keep it in `_out/` and let the version's own graft install it beside the module it proves.
3. **A harness seed only holds through `newRun(mount, { seed })`.** `screens_harness`'s `startRun` dropped it, so `boot(9501)` ran clock seeds (measured: 763518, 763622 and on). That was the cause of the 66s/66y/66p5 one-in-six failures. Seed every fixture, and seed `Math.random` in any harness whose verdict is a dice roll (`v1114_harness`).
4. **A field painter must size by the projection, not by a constant over depth.** `p.scale` was never returned by `battlefield.project`, so every articulated figure was NaN tall and invisible from v10.74. The first surge effect, sized `160 / depth`, was a few pixels. Project the feet and the head, and look at a shot before calling it done.

And one from the host: **Claude Code stops background shells when the machine runs low on memory while the session sits idle.** A ship killed this way leaves finished steps on disk; finish it with `tools/ship.sh <ver> --resume` only when the person asks. Stay active (read-only work) while a ship runs.

## A second relay review: a fix aimed at the wrong path (Claude, 2026-10-22, v11.67)

Douglas asked Claude to check Grok's 11.59–11.66 "for stability and for coming to the right conclusions". Most of it held. What did not had passed every check it had. The record is `docs/CLAUDE_AUDIT_OF_GROK_v11_59_v11_66.md` in Riders.

1. **Read the number the player quotes against the code that prints it.** Douglas reported "press T because 0% oppose". The chip printed `(N% unopposed)` with N capped at 99, so "0%" could only appear when the claim was certain to be heard. Grok fixed the uncontested path, which cannot print 0. His own earlier F8 file recorded his crowning as "pressed by the rider", the heard path. **Guard:** find the line that prints the quoted words, list every path that can print them, and ask for the F8 file before naming a cause. A label that a player can read as its opposite ("0% unopposed") is a defect of its own.
2. **Key a fix on the thing you mean, not a proxy for it.** "Nobody combined against him" was coded as "there was no rival pretender", which also paints a real coalition as the emperor's friends. The proxy agreed with the bug report and disagreed with the game.
3. **A question that only Y or N clears needs a lapse.** The siege plea outlived its host, the road and the run, barred every later plea, and a late Y opened a siege against a host already gone. Lapse it when its cause goes, clear it at the run boundary (`closeAllModals`), and take its keys only in the state it belongs to.
4. **A painter added inside another painter inherits its early returns.** The split sky lived in the moving-sky painter, which returns at once on a still sky, so it drew on almost no plane. Give a new layer its own call.
5. **Eight versions went out with no shots.** The first six pictures found three faults (that sky, a caption printed over another, a favour of 0 labelled 1). Shoot every visual version.
6. **A harness that runs a module's self-check is not the feature's harness.** The plea's harness was eight lines of `portals.selfCheck()`. Drive the keys in the player's state, and run a new harness red against the sealed previous tree first (the FULL zip holds `src/` and `tools/`): it should fail, and for the right reasons.
7. **Tool work goes into the canonical tool.** `D:\polyitch` is the decoupled product copy (`DECOUPLING.md`); the canonical polyitch is `D:\DPS Polyglot UE5 Tool\polyitch`. A command built into the copy, then written into five playbooks as "build from the copy", sends every later agent to a tree thirteen versions behind.
8. **Read go.sh's body before the first run.** It was left re-running the last version's graft and battery into that version's battery folder, which would have truncated the SUMMARY that authorised the ship.


Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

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

- **2026-11-07 — Undersong v0.55 ship stall & failure post-mortem (Muse Wonder usage limit handoff).**
  Measured during Undersong v0.55 packaging:
  1. *Wrong gentle preset on heavy ship steps*: `ship_release.py` called `gentle("electron-builder", ...)` and `gentle("package-zips", ...)` without `preset="ship"`, defaulting to `preset="encode"` (cap 4 GB instead of 8 GB). The portable target compresses >500 MB via 7za `-mx=9 -mf=BCJ`. On large trees, the 1500 s deadline was exceeded (`GENTLE-DEADLINE` at 1506 s), killing the job and leaving the gentle lock held by a dead PID. Always specify `preset="ship", deadline=1800` for electron-builder and package-zips.
  2. *Lock retry starvation vs agent context limits*: When gentle returns 9 (`another heavy job holds the lock`), `ship_release.py` retries every 30 s for up to 60 tries (30 min). When Muse launched this in detached loops while polling, it exhausted its usage limit/turns while 7za was mid-compression.
  3. *Torn-down session mid-NSIS stitch*: When Muse reached its usage limit and exited (`/exit`), session process cleanup severed `node.exe` right after 7za finished writing `undersong-0.55.0-x64.nsis.7z` (233 MB) before `makensis` could assemble `undersong-v0.55.0-win64.exe`.
  4. *Remedy*: Run `ship_release.py` with `preset="ship"`, verify gentle preflight lock status before launching, ensure physical `D:` execution per the directory symlink waiver, and do not abandon jobs mid-7za.

