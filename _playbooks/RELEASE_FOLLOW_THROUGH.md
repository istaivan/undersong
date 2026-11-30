# Release ownership and follow-through

Standing instruction from Doug, 2026-09-29. Applies equally to Astra/Codex, Gemini, Claude, Grok and future agents. A detached process protects a build from session loss; it does not transfer responsibility for completing the release to the user.

1. **Own the release through verification.** While the session and budget permit, keep monitoring with bounded, failure-first waits until the final verdict. Do not finish a release task merely because a detached launcher returned a PID. Reserve recovery budget before adding features; honor actual hard limits rather than promising unattended recovery that has not been implemented.
2. **Read fresh evidence before every status report.** Inspect the current attempt's status, recent log, process ownership and expected artifact paths. An old START line is not evidence that a process remains active. A failed or gone job must be reported as stopped immediately; do not continue describing it as running.
3. **Treat every version separately.** For chained releases, name each version's state: staged, verifying, packaging, failed, or verified shipped. A successor stays staged until its predecessor passes. Preserve a separate final receipt and artifact inventory for each version. Never bump or edit packaged sources during an active ship.
4. **Failed gates require diagnosis.** Capture the exact failing assertion, relevant runtime/fixture state and previous passing evidence. Correct the cause and rerun appropriate checks. Never skip a gate, lower a threshold or automatically retry until green without explaining the failure. Native stderr alone is not a verdict; use the fail-closed evaluator.
5. **Report useful progress at least every 60 seconds during active work.** Say which version, current gate, latest failure or passing result, and what happens next. List active background jobs and stop obsolete watchers. A quiet build is not necessarily stalled; use the documented liveness/heartbeat check.
6. **Only artifacts plus receipts establish shipping.** For FOTF verify itch ZIP, FULL ZIP, ARCHIVE_FULL ZIP, portable EXE and win-unpacked ZIP, all nonempty and labeled with the expected version; require successful smoke/focused/UBT/package gates and the packaged EXE's matching runtime version with failed []. A release note, version bump, PID or queued successor is insufficient.
7. **If forced to stop, leave an honest recovery handoff.** State that the task remains incomplete; record the last observation time, version, owner PID, logs/status paths, failing gate, expected missing artifacts and exact resume command. Detached automation must stop on errors and persist them. Do not claim it will repair unknown future failures or that monitoring continues after the session ends.

## Why this rule exists

The v27.02/v27.03 sequence was reported as running and then left unattended. It stopped on the v27.02 mobile roll probe, leaving neither release packaged; Doug had to discover the missing artifacts. The process launch was real, but the follow-through was incomplete. No model-specific blame or limitation is implied.

The earlier fauna gate also exposed a fixture issue: starting beside one herd member did not guarantee escape away from the entire herd. Preserve actual propulsion, pursuit and damage when controlling a fixture's heading. Close-capital benchmarks must measure camera-to-hull distance at draw time after AI/collision movement. For touch roll failures, record roll-input flags, destroyed state, cinematic/control locks, map/view mode and actual frame progression before deciding whether the input path or the fixture failed.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.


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


## 2026-11-06 — LEARNED ON ALTARCATION'S JAM NIGHT: seals under a deadline and a hungry box
- **A guard's stop is not a test's failure.** gentle exits 3 (STOP) or 9 (REFUSED) when RAM runs short. On a step
  that only VERIFIES (the portable exe's smoke), record it as "not run, stopped by the guard" and still write the
  receipt; never as passed. On a step that PRODUCES, the seal stops. Ask the owner to free memory (multiple choice:
  free it / lower the floor once / keep the last seal) before anything else; never lower a floor by yourself.
- **The ship script reads the version from the one version file** (ALTARCATION v1.60: `ship_release.py` had v1.58
  written into it); logs per version under `tools/_perf/ship-v<NNN>/`, the desktop build under `dist-v<NNN>/`.
- **A stopped seal is set aside, never reused.** Rename `ship-v<NNN>` to `ship-v<NNN>-stopped-ram` (its stage folder
  refuses a second attempt) and run again. On Windows a rename that says "Device or resource busy" may be your OWN
  shell sitting inside the folder: leave it first.
- **When a seal must be run again anyway, fold in what is ready** and count it in the version arithmetic (v1.63 was
  stopped by RAM; the temple jokes joined and v1.64 sealed once), rather than sealing twice an hour before a deadline.
- **What may be edited while a seal runs:** before the line count, nothing; between the count and the zips, nothing
  the zips carry (docs change the counted lines, code changes what was gated); after the zips, docs and tools the
  remaining steps do not launch. A helper the pipeline RELAUNCHES every step (gentle) is never patched mid-seal:
  patch a scratch copy, test parse and `--help`, install after. A running Python script itself may be edited on disk
  (it is already loaded). Do not bump the version until the depot step has read it.
- **Under a jam deadline:** first the feature asked for, then the store pictures (made by the harness), then the seal;
  report each seal's five files and the folder to upload, and which earlier seal it supersedes.

- **THE COURTESY PRESS (2026-11-06):** after every seal (and after any long heavy session), press the button once more
  and repeat its before -> after in chat, so the owner's box is left clean if he is done for the day. ALTARCATION's
  `tools/ship_release.py` does it as its last act (the line also lands in SHIP_STATUS.txt).

- **EASYBUTTON SURFEIT UNTHROTTLE & STRICTLY-LAST EXE ORDER (2026-11-07, Undersong v0.55 -> v0.56):**
  1. **Use the RAM the easy button freed (turn `gentle` OFF on surfeit):** `gentle.py` unconditionally places child jobs into `BELOW_NORMAL_PRIORITY_CLASS` + `ProcessIoPriority = 0` (Very Low background I/O). On an exFAT USB drive (`D:`), `ProcessIoPriority = 0` starves zip/asar writes down to ~0.3 MB/s even when 17–21+ GB of RAM is sitting completely free! Therefore, `tools/ship_release.py` checks `GlobalMemoryStatusEx.ullAvailPhys` before every step: if free RAM `< 12.0 GB`, it presses `gentle.py release` once (relaying `GENTLE-RELEASE` verbatim); whenever free RAM `>= 12.0 GB` (unless `--force-gentle` is passed), it **turns `gentle` OFF** and runs the build directly at full CPU and Normal disk I/O so the freed RAM and bandwidth are vigorously used.
  2. **All 4 Zips FIRST, Portable EXE STRICTLY LAST:** Every ship builds `-itch.zip`, `_FULL.zip`, and `_ARCHIVE_FULL.zip` first (`package_zips.py --no-exe`), then `electron-builder --win dir` -> `--us-smoke` -> `-win-unpacked.zip` (`--unpacked-only`), and finally `electron-builder --win portable --prepackaged` -> `-win64.exe` (`--portable-only`) as the very last artifact.

- **CURSOR RELEASE CHECKLIST (2026-11-07, Undersong, Douglas):** Before every release, and again as each gate moves, keep a Cursor canvas open on the right of this chat: `canvases/undersong-release-checklist.canvas.tsx` under the workspace's `.cursor/projects/…/canvases/`. It is the diagram the owner watches. It lists the work lanes still open, then the ship march in order: line count, itch zip, FULL zip, ARCHIVE_FULL zip, win-unpacked zip, desktop smoke, Windows EXE last, receipt. Version on that board is `0.01` times the systems that actually change, counted when the tree freezes, not guessed at the start. Update the canvas in the same sitting as the status change. Do not ship while the board still shows a lane as in progress.
