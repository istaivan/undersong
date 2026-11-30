# COPILOT HANDBOOK — working a DPS game from the GitHub Copilot CLI

Douglas P. Stoothoff · started during Getting Even Cattier! v2.84 · first Copilot CLI sitting

The house playbooks describe **what** a DPS release must be. This handbook covers
**how** to get there from the Copilot CLI, whichever model is active (this
edition was written by Claude Opus 5.5 running inside Copilot). It sits beside
the other playbooks and does not override them. Where they disagree, the
playbooks win and this file gets a field note.

---

## 0. The one sentence

> Read the playbooks first. Ship in short, regular beats. Every beat is four zips
> plus a portable Windows EXE, proved by receipts. Nothing shipped is ever overwritten.

---

## 0.5 Standing directive: catch Copilot-only roadblocks HERE

> Standing order from Douglas P. Stoothoff (Cattier v3.56 sitting): **if
> something stumbles only under the Copilot CLI, after working seamlessly
> elsewhere, fix it and write it into this handbook in the same sitting.**

The Copilot CLI gives the model a narrower view than an IDE session or a
human at the keyboard: a fresh PowerShell 5 process per call, captured
`2>&1` streams, a truncated context window, summarised history, and
backgrounded long commands. Failures caused by that narrower view
look like tool bugs, but they aren't. Without a written record, the next
sitting has to rediscover them. So:

1. **Notice the pattern.** "This worked last time / in Rider / by hand, but
   fails here" is the trigger. Check whether the CLI harness is the
   difference: the shell, stream capture, cwd, the encoding of piped
   scripts, a timeout, or a lost summary detail.
2. **Fix the root cause** in the tool or launcher, not just a workaround in
   this session. If it's a house tool (polyitch, polyasset, release.py),
   also patch that tool's playbook.
3. **Log it here** as a field note: symptom → cause → fix → rule. Mention
   that it was seen first from Copilot CLI.
4. **Keep this directive.** Future editions must carry §0.5 forward
   unchanged in spirit. It is the mechanism that keeps the narrower
   Copilot focus from losing hard-won context between sittings.

---

## 0.6 Do not degrade a playbook or a house tool

The narrower CLI window (summarised history, a captured tail, a fresh
shell per call) is exactly the setup that rewrites a long file from
memory and drops the part that scrolled away. That failure mode is real.
It is **not** unique to Copilot. The 2026-10-01 measure:

| What | When | Who the dates implicate |
|---|---|---|
| `POLYGLOT_ITCH_PLAYBOOK.md` 128,052 → 107,813 bytes | 2026-09-12 → Riders v8.51 archive 2026-09-21 | Before any Copilot field note. Riders belt. |
| Migration lost `Rung 7b` | Same stretch | Same. Restored. |
| Two polyasset field notes (v8.18 tiles, v8.30 faces) missing from the game belt | Between the v8.51 archive and 2026-09-29 | The first Copilot sittings are in this window. Restored from the archive. |
| Polyitch commands 7 → 10, polyasset commands 13 → 39 | Every snapshot through the live tree | No command was dropped, by anyone. |

Grok and Opus do not get a free pass. They are in the stretch where the
big polyglot shrink and the lost rung actually happened. Copilot does not
get the blame for a halving the bytes do not show. What Copilot does get
is the stricter rule, because this CLI cannot be assumed to still be
holding the whole file:

1. **Do not rewrite a playbook from memory.** If the whole file is not in
   the turn, the only legal edit is an append: a field note, or a new
   section that does not replace an old one.
2. **Do not tidy, shorten, or merge by keeping the shorter copy.** A file
   under 85% of its high-water mark is drift, not a harvest winner.
3. **Run the guard before and after any playbook or tool edit.**
   `python "D:\dps phaser projects\tools\drift_guard.py"`. A lost heading
   or a lost subcommand fails the sitting. Put the heading back.
4. **Do not delete** a `prior versions` zip, a `_playbook_shelf` snapshot,
   or a Riders `ARCHIVE_FULL` to make the guard quiet.
5. **Do not merge an old tool snapshot over the live tree** unless the
   guard shows a missing command. On 2026-10-01 the live trees were the
   supersets. The blend is live code plus the restored notes.

---

## 1. Session start (first ten minutes)

1. **Read every playbook in `_playbooks\`. Do not skim.** They total about 1.2 MB,
   which is more than one context window. Split them across parallel `explore`
   sub-agents (roughly 150–250 KB each). Ask each agent for a checklist of
   *binding rules only*, with section names, and read these directly yourself:
   `RELEASE_FOLLOW_THROUGH`, `SEED_AND_EXPAND_DOCTRINE`, `ADDITIVE_IDENTITY`.
2. Recover state before you change anything. Check the highest zip version on
   disk, the `VERSION` carriers (`main.js` `CATTIER_VERSION`, splash title,
   `index.html` `<title>`, `export-metadata.json`, the kernel `VERSION` and the
   C header comment), the newest `BATCH_NOTE_v*.md`, and `ROADMAP.md`.
3. Find the **reference project** for the release method. At the time of writing
   this is `D:\dps phaser projects\Rider Of The Nine Planes`
   (`tools\package_zips.py`, `desktop\main.js`, `desktop\preload.js`,
   `package.json` `build` block, `_out\release_v850.py`). Copy its shape;
   do not invent a new one.
4. Put the plan into the session SQL `todos` table with real dependencies.
   Update statuses as you go.

## 2. Release cadence — beats, not drops

- Ship in **regular beats that aren't far apart**. Do not bank weeks of features
  into one release. A beat is the smallest coherent increment that can pass every
  gate.
- Each beat bumps the version by `0.01 × magnitude` and writes the arithmetic into
  `ROADMAP.md` (for example `2.50 + 0.34 = 2.84`).
- **A beat is shipped only when artifacts and receipts exist**
  (`RELEASE_FOLLOW_THROUGH` §6):
  1. `<slug>-vX_YY-itch.zip`: lean Kind=HTML, `index.html` at the root, forward slashes.
  2. `<slug>-vX_YY_FULL.zip`: the playable at the root plus authored source
     (`tools/`, `docs/`, `_playbooks/`, `desktop/`, `ROADMAP.md`, …).
  3. `<slug>-vX_YY_ARCHIVE_FULL.zip`: the complete tree, not Kind=HTML.
  4. `<slug>-vX_YY-win-unpacked.zip`: exactly `dist-desktop/win-unpacked/`, with
     `win-unpacked/` as its root folder.
  5. `<slug>-vX_YY-win64.exe`: the portable build from `electron-builder --win portable dir`,
     copied beside the zips.
  6. A `release-vX_YY.sha256` receipt covering all five artifacts.
- Order: linecount → zips → electron-builder → win-unpacked zip → hashes.
  Run one heavy job at a time. Never run packaging and electron-builder together.
- The packager **refuses to overwrite** unless given `--force`, and even then only
  for this exact version. Prior zips and EXEs are keep-forever.

## 3. Offline or it isn't a release

Rosebud exports hotlink everything: Phaser through the `esm.sh` importmap, art and
audio from `rosebud.ai` / `play.rosebud.ai`, and helper scripts from
`storage.googleapis.com`. The EXE and the zips must run with the network
unplugged:

- Take Phaser from the npm registry once (`npm pack phaser@<exact version>`),
  ship `dist/phaser.esm.js` under `live/vendor/`, and point the importmap at it.
- Download each hotlinked runtime asset **byte-identically** into `live/assets/`,
  write a provenance manifest (URL → local path, sha256), and rewrite the
  references with a deterministic in-repo tool.
- **Music bytes are copied, never re-encoded.** The Music System is never altered.
- Streaming-service links (Spotify, SoundCloud, Tidal, Apple, Amazon) are
  user-clicked links, not runtime dependencies. Leave them as they are.

## 4. Additive engineering on a Rosebud monolith

- New systems go in **separate classic-script modules** (`window.CATTIER_*`) loaded
  before `main.js`. Call them from `main.js` with one-line, optional-chained hooks
  (`ENCORE()?.onKill(this, e, s)`). If a module is missing, the old game runs
  unchanged.
- Apply hooks with a Python script that **asserts each anchor matches exactly
  once** before writing, so a missed anchor fails loudly instead of quietly
  doing nothing.
- Generate art procedurally (canvas textures, seeded `mulberry32`) and sound
  procedurally (WebAudio routed into the game's master mute/volume node). This
  adds no runtime dependencies.
- Kernel changes go into **both** twins (`live/*-kernel.js` and
  `tools/wasm/*_kernel.c`) in the same edit. Prove them with a parity harness:
  compile C natively with `clang`, run the same sweep in Node, and diff to
  `PARITY OK`.

## 5. Smoke — muted, Electron, receipts

- Electron comes from the project's own devDependencies (needed for the EXE anyway).
  Before the desktop wrap exists, borrow it from a sibling through
  `createRequire(<sibling>/package.json)`.
- Use `app.commandLine.appendSwitch('mute-audio')` and `app.commandLine.appendSwitch('disable-audio-output')` before the window opens, so no drone, chime, or system or phone beep reaches the speakers. Use an **offscreen** window at 60 fps
  (see field notes), a privileged custom
  scheme (`standard, secure, supportFetchAPI`), a network tripwire, and screenshots into
  `docs/shots/`. The harness prints a single `SMOKE {json}` line and
  `tools/smoke.mjs` turns it into a verdict.
- **When a step fails, instrument before guessing.** Add a `dbg`/`diag` block that
  returns scene status, `time.paused`, active scenes and caught exception
  stacks. Call the system directly with `try/catch` so the stack comes back.
  Check that key events arrive with a capture-phase `keydown` counter.
- Look at the screenshots with the image viewer. A green check doesn't prove the
  frame looks right.

## 6. Windows / PowerShell traps seen in the CLI

- PowerShell 5 has no `&&`, `||` or `?.`. Chain with `;` and gate with `if ($?) { … }`.
- `[IO.File]` resolves paths against the **process** cwd, not `Set-Location`.
  Use `(Resolve-Path x).Path`.
- String `.Replace()` on files with CRLF endings quietly misses anchors that contain
  `` `n ``. Check that an edit landed (grep it), or use the `edit` tool.
- Pipe Python scripts in with a here-string (`@' … '@ | python -`). There is no heredoc.
- Every tool call starts a fresh shell, so `cd` into the project each time.
- PowerShell variable names are case-insensitive: `$s` and `$S` are the same variable.
- Never use `Compress-Archive`; it writes backslash entries and breaks itch.
  Use Python `zipfile` with explicit `/`.
- Stop processes by PID only.

## 7. Working with the user in the CLI

- Keep replies to the user short. Put detail in files (ROADMAP, BATCH_NOTE, this handbook). A short reply is not a short ROADMAP: §9.
- Mid-task instructions arrive as new turns. Fold them into the plan straight away
  and say how in one line.
- A long command may be moved to the background by the user. Wait for the
  completion notice; don't poll it and don't narrate it.
- Record durable workflow preferences with `store_memory` (user scope when they
  apply across all DPS games, for example release cadence).
- Report honestly. Say what's verified, what's staged, and what didn't run.

## 8. Field notes

- **Cattier v2.84 (first Copilot sitting).** Encore modules were added with
  optional-chained hooks. The JS/C kernel parity harness passed 122/122 lines on
  the first run. The smoke found that the hidden-window key path and a
  `texture.key` probe both needed diagnosis before any fix: keys *were*
  arriving (a capture counter proved it), so the fault was downstream of input.
  The lesson is to prove each layer before blaming the one beneath it.
- **Hidden Electron windows run at ~3 fps** (Chromium throttles invisible
  windows even with `backgroundThrottling: false`). Phaser timers and tweens starved,
  so "the pause menu never opened" and "the bonus run never ended" were
  really a frame-rate problem. Fix: `webPreferences.offscreen: true` +
  `webContents.setFrameRate(60)`, and replace fixed `sleep`s with a polling
  `waitFor(expr)`. The smoke now reports `fps` so this can't hide again.
- **Never let a diagnostic change state.** A diag line that called
  `openPause()` left the game paused and made the next step fail. Diagnostics are
  read-only.
- **npm's `phaser.esm.js` has no default export.** Rosebud code does
  `import Phaser from 'phaser'` (esm.sh supplies a default). Ship a three-line shim
  (`live/vendor/phaser.js`: `import * as P …; globalThis.Phaser = P; export default P`),
  and point the importmap at the shim. The shim also sets the global that the
  classic-script modules need.
- **Rosebud URLs can contain spaces** (`cat_sheet JPG.jpg`), and a URL regex that
  stops at whitespace silently misses them. `tools/vendor_offline.py --check`
  is the gate. Rosebud mirrors differ: try `play.rosebud.ai` ↔ `rosebud.ai` and
  query-less URLs before giving up.
- **Offline tripwire:** both the smoke and the EXE probe cancel every
  `http(s)` request through `session.webRequest.onBeforeRequest` and fail if any
  were attempted. "It loaded" on a networked machine proves nothing.
- **One command per beat:** `python tools/release.py`. It refuses if any artifact
  of the version exists, runs linecount → offline gate → parity → smoke → zips →
  electron-builder → EXE copy → win-unpacked zip → packaged-EXE probe → sha256,
  and logs to `_out/release-vX_YY.log`. v2.84 took about 5 minutes end to end.
  (`tools/package_catblaster2_zips.py` is the v2.40–2.50 packager, kept for the
  record and superseded by `tools/package_zips.py`.)
- **Cattier v3.18: colliders shove targets.** The intermediate-boss group used
  `physics.add.collider` against bullets, so every hit pushed the miniboss
  upward, and it drifted off-screen (y ? -827) while still "alive". Only the
  1920x1080 Steam captures exposed it; the smoke never looked. Fix:
  `setImmovable(true)` on spawn, then tween into view. Rule: anything that is shot
  but should not move is an overlap or immovable.
- **Polyasset as an asset assist, not a polyglot.** `create` stills (voronoi,
  plasma, automata?) make good tiling terrain bases once tinted and overlaid at
  runtime. They are algorithmic, not model output, so say so in the content survey.
- **Steam kit from code, not from screenshots of the splash.** `tools/steam_shots.cjs`
  drives the real Electron build at 1920x1080 with an invulnerable autopilot,
  jumps sectors, and exports live textures. `tools/steam_capsules.py` composes
  every capsule from those textures. Check that the wordless hero really has no words:
  a sprite with painted letters ("DOG" on a bowl) counts.
- **Cattier v3.56: Copilot-only polyitch stumbles (see §0.5).**
  1. *PS5 + `2>&1` + `$ErrorActionPreference='Stop'`.* `polyitch.ps1` died on
     cargo's harmless stderr `info:` line. This happens only when the caller
     captures stderr, which Copilot CLI always does. Fix: the launcher now relaxes the
     preference to `Continue` around the native call and reports via
     `$LASTEXITCODE`. Rule: native tools under PS5 must never run with `Stop`
     while stderr is redirected.
  2. *False-success summary.* A failed `rust` backend (wasm-bindgen schema
     mismatch: CLI 0.2.127, while the crate resolved 0.2.129) still printed
     `Langs: rust, clang, zig / Warnings: none`. The eprintln scrolled away
     in the captured tail. Fix: polyitch now lists `Failed :` backends and
     drops them from Langs. Rule: read the whole output, or re-check
     the artifact on disk, before believing a summary.
  3. *wasm-bindgen pin.* Pin `wasm-bindgen = "=<installed CLI version>"` in
     Cargo.toml and `cargo update -p wasm-bindgen --precise <ver>`.
  4. *Piped Python mangles non-ASCII.* `@'…'@ | python -` turned an em dash
     into `?`, so anchors stopped matching. Write a temp `.py` with
     `Set-Content -Encoding UTF8`, or keep anchors ASCII.
  5. *Lowercase cwd vs true-case path broke the graft src.* Copilot's cwd was
     `d:\dps phaser projects\...`, but polyitch canonicalises to
     `\\?\D:\DPS Phaser Projects\...`. `strip_prefix` failed, so the graft injected
     `./polyitch_glue.js` instead of `./polyitch/polyitch_glue.js`. The page loaded fine on the
     JS twins, so nothing looked wrong. Fix: `relative_script` canonicalises both sides
     with a case-insensitive fallback, and re-grafting repairs a stale glue `src` in place.
     Rule: after any graft, assert the adoption state reads `wasm` (smoke + `graft_audit`).
     A fallback success does not prove the graft loaded.
  6. *Glob drift in generated cleanup.* `steam_capsules.py` cleaned with a
     glob that missed the real screenshot names. Make cleanup globs exactly
     match what the generator writes, and count the outputs afterwards.
- **valve_check must not trip on doctrine.** "Never 480" notes and `minHeight: 480`
  are not AppIDs. Match 480 only in appid contexts, and check foreign titles only in
  text that players or Valve will see.
- **Cattier v3.94: Copilot-only roadblocks while adding Go.**
  1. *`polyitch doctor` honesty false positive.* It reported wasm-bindgen's `_bg.wasm` as "never fetched".
     Fixed upstream in `check.rs`, with a unit test (see the POLYGLOT_ITCH_PLAYBOOK field note). Rule: when a
     doctor note contradicts a passing `graft_audit` and a `wasm` adoption state, fix the tool and add a test.
     Never silence the note.
  2. *TinyGo `wasm_exec.js` in Node.* `vm` contexts cannot run it. `createRequire(...)(path)` can.
  3. *`grep` across the game root times out* because of `node_modules/`. Always pass a `glob` or narrow `paths`.
  4. *Kernel boss cycles are not "last sector = final boss".* `miniboss_variant` cycles by 5, so Fenrir
     appears at 83 and 88, not 92. Steam shot plans must pick a sector that really spawns the boss on the
     label. Check the `IB` log line before trusting a filename.
- **Cattier v4.32: Copilot-only roadblocks while adding hand-written WAT (Encore V).**
  1. *Smoke watchdog outgrown.* The 106-sector tour plus the Encore V block ran 274 s against a 240 s
     watchdog and reported `SMOKE TIMEOUT`, not a failure. Raised `tools/smoke.mjs` to 360 s. Rule: when a smoke
     grows a block, time it once and keep about 30% headroom. Run it with `initial_wait` of 450 or more.
  2. *A PowerShell version bump planted a UTF-8 BOM in `package.json`.* Node tolerated it and Python's
     `json.loads` refused it (`valve_check` died). Write JSON from Python with `io.open(newline='')`, and after
     any PowerShell write, strip `EF BB BF` from `package.json`, `live/*.js(on)` and `tools/*`.
  3. *A patch whose anchor misses must stop the chain.* `python _p.py; ...; if($?)` gated on the *next*
     command, so a failed anchor still launched a 7-minute Electron run on the old file. Capture `$ok=$?`
     right after the patch and gate on it.
  4. *Polyasset need runs on a Phaser game find nothing by default, for two quiet reasons.* `convert` skips any
     path with a `polyasset` segment (its own output, which includes `live/assets/polyasset` bases), and
     inventory skips `build/`. To judge the bases honestly, copy `live` to `%TEMP%`, rename the folder, and run
     there. Never run it in `live`.
  5. *The final boss needs a JS override.* `miniboss_variant(106)` lands on QUASAR BARKER, not the Singularity
     (same cycle-by-5 lesson as v3.94). `intBossKeyFor` forces boss 5 at sector 106 or later, and the Steam shot
     `IB` log proves it (`cg5_boss5`).

## 9. The roadmap keeps the thought

Standing guard, added 2026-10-02 from Wording Well, after a sitting found the practice had thinned.

The house rule is already in `AGENTIC_SESSION_HYGIENE_PLAYBOOK` §CROSS-AGENT RELAY: checkpoint every material step into the game's own `ROADMAP.md`, because chat compaction cannot eat a file, and Douglas's mid-turn messages are roadmap unless he says otherwise. That rule is for every model, not for one CLI. It was not being kept. This game's log had collapsed to a one-line version bullet per release. The design reasoning for those releases existed only in the chat, which is the failure the relay section names.

§7's "keep replies short, put detail in files" is how the thinning hides. A one-line log satisfies the letter of "put it in the ROADMAP" and drops the thought. Copilot's summarised history makes that attractive. Grok did it here without a Copilot session in between. The guard is the same either way.

1. **Every major thought process goes into that game's `ROADMAP.md` in the same sitting**, by whichever model is driving. Date it. Write the reasoning, the alternatives that were rejected, the files that hold the behavior, what is not done, and the next step.
2. **A version bullet is not the thought.** `0.58 — 0.57 + 0.01` plus one sentence does not satisfy this section.
3. **Do not leave the reasoning in chat** to be recovered after a compaction. If a later sitting finds a decision that never reached the roadmap, write the recovery into the roadmap and say it is a recovery.
4. **Do not satisfy this by shortening some other playbook.** Append the note. The hygiene relay section stays as it is.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.
