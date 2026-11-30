# Tandem Windows Build — UE5 / UBT + Electron wrap of the same `live/`

**v1.5 · 2026-09-12 · v1.5 is what the ROSEBUD-SUPPLIED WINDOWS EXPORT taught (Write This Down): a wrap must host `live/` through a privileged custom scheme or every fetch-based graft silently runs on its twin; the wrap must be able to say what it carries (probe, not grep); the save layer is a per-game decision; the exe must say whose it is; one VERSION across page, wrapper, exe and kernel.
v1.4 is what FILLING the heavy tier taught: an empty
pipe is a mechanism pretending to be a feature, the paired web build must be
offline-complete, and a second consumer of the same tree keeps finding where a
tool's idea of the project has drifted from its shape.
v1.3 added the exe-proof and the walk gates.
v1.2 · 2026-09-09 · born on Hidden Warmth (2026 Summer Best).
v1.1 spruced after v0.30 with Windows/Electron facts and agent accents.
v1.2 is what MOUNTING Electron taught: the paired web testbed that survives
outgrowing itch, why a twin is worth its weight even when it wins no frame,
proving an exe carries this tree, the difference between a door graph passing
and a body walking, and what the wrap did to polyitch and polyasset.
v1.3 adds the third level of that last one — a body walking is still not a
body getting ACROSS — and the conservative-model-plus-repair-pass pattern
that makes "no blockages" a thing you prove instead of a thing you claim.**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK.md`
Game copies: `<game>/_playbooks/TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK.md`

Related: `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` (extant Phaser JS → Steam;
Tandem is jam exe + UBT, not a substitute for Valve's depot)
· `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` · `ELECTRON_DESKTOP_PLAYBOOK`
· `POLYGLOT_ITCH_PLAYBOOK` · `POLYASSET_PLAYBOOK` · `TOOLCHAIN_REGISTRY`
· `STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` (UBT + wrap + a little extra play; jobs ALONE)
· `CONFORMING_TO_VALVE_PLAYBOOK`

Tooling: `polyitch tandem` (0.1.14+) · `tools\tandem_windows.ps1` in the game.

---

## The one sentence

> **The jam-required Windows download is the Electron wrap of `live/`.
> The UE5 / UBT Win64 target is the *same sitting*, compiling the *same*
> kernel.c, so the native path cannot quietly become a second game.
> Two Windows artifacts. One rules file. Zero asset forks.**

This is not a fourth floor. Floor 1 is the itch HTML zip. Floor 2 is UE5.
Floor 3 is Electron. **Tandem** means floors 2 and 3 are built in the
same sitting, from the same kernel, and a doctor names the drift if
they stop sharing a file.

**Floor 1 does not die when the game gets big.** The itch Kind=HTML
ceiling binds the *upload*, not the tree — see §The paired web testbed,
which is how a browser build stays real, testable and paired after the
Steam build has outgrown every itch limit.

---

## Why this playbook exists

2026 Summer Best (and any jam that says "must include a downloadable
Windows build") used to split the sitting: someone shipped Electron
and left UBT as a comment, or ran UBT and forgot the wrap the voters
actually download. Hidden Warmth forbids that split.

The charge numbers live in `c/warmth_kernel.c`. Clang emits
`live/polyitch/pkg-clang/warmth_kernel.wasm`. UBT compiles the same
`.c` into `WarmthKernel`. Electron loads `live/index.html`. If those
three disagree, `polyitch tandem` prints the disagreement and the
sitting is not done.

---

## The three Windows artifacts (KEEP-FOREVER)

| Artifact | How | Who plays it |
|---|---|---|
| `hidden-warmth-vX_YY-itch.zip` | `tools/package_zips.py` | itch HTML |
| `HiddenWarmth-vX.YY.Z-win64.exe` | `npm run dist` (electron-builder portable) | jam Windows download |
| `dist-desktop/win-unpacked/` | `npm run dist:steam` (dir) | **Steam depot** — not the portable |
| UBT `HiddenWarmthEditor` / packaged game | `Build.bat … -NoUBA -MaxParallelActions=2` | native twin, proof |

Steam conformance (saves, pad, capsules, AppID): `CONFORMING_TO_VALVE_PLAYBOOK`.

Never delete a prior version's exe or zip to "make room". Copy a new
filename beside the old ones. Packaging scripts must **refuse to
overwrite**.

**Installed Engine (Epic launcher) forbids `TargetBuildEnvironment.Unique`.**
Hidden Warmth v0.10 hit this on UE 5.8: Unique → "cannot be built with an
installed engine"; Shared without override → warning-level mismatch with
`UnrealEditor`. The tandem path on a launcher install is:

```
DefaultBuildSettings = BuildSettingsVersion.V5;
bOverrideBuildEnvironment = true;
```

Do not copy Nightside's Unique trick onto a binary Engine.

On this 32 GB box, UnrealBuildAccelerator livelocks. Always:

```
Build.bat HiddenWarmthEditor Win64 Development -Project="<abs>\HiddenWarmth.uproject" -NoUBA -MaxParallelActions=2
```

---

## The sitting (do all three, in this order)

1. **Kernel wasm.** `tools\build_wasm.ps1` — clang → wasm32, or skip and
   the JS twin answers. That skip is a tested path, not a failure.
2. **Electron portable.** `npm run dist` — points at `live/`, no second
   art pipeline. Copy the exe to the project root as
   `hidden-warmth-vX_YY-win64.exe` if the builder's `dist-desktop/` name
   would collide; never overwrite.
3. **UBT.** Same kernel.c, `WarmthKernel` module, `-NoUBA`. If UE is
   not installed, print that fact and keep the `.uproject` as the
   checkable claim. Do not stub a fake receipt.

`tools\tandem_windows.ps1` is the one-shot. `polyitch tandem --path .`
is the doctor for the same facts.

---

## polyitch tandem (0.1.14)

```
polyitch tandem --path "<game>"
```

Reports:

- kernel sources under `c/` or `tools/wasm/`
- UE5 `Source/**` include of that kernel (header + `#include "*.c"`)
- `desktop/main.js` loads `live/index.html`
- `.uproject` present
- UBT / clang / npm presence
- hash mismatch if a copied kernel drifted from `c/`

Writes `docs/TANDEM_WINDOWS.json`. Does not compile. Doctor also
prints a short tandem note so a sitting that only ran `polyitch doctor`
still sees the debt.

---

## Anti-patterns

- Building Electron from a copied `live/` that is not the itch tree.
- A UE5 C++ reimplementation of `wk_charge_damage`. Include the `.c`.
- Shipping the UBT editor as the jam Windows download. Voters get the
  portable exe.
- Deleting `dist-desktop/` of an older version to tidy up.
- Running UBA on the 32 GB box.
- A Windows exe that boots to a black window. Steam/Electron owns the
  progress bar (`ELECTRON_DESKTOP_PLAYBOOK` §Crash-safe Windows). A
  packaged UBT game needs an equivalent loading screen.

---

## Polyasset / polyglot

Tandem does not invent a new art path. `polyasset bridge` still stages
PNG/WAV twins into UE5 ImportStaging. Electron inherits floor 1.
Languages still graft as Wasm into `live/polyitch/`. The kernel is the
one integer file both Windows builds must share.

---

## What Hidden Warmth v0.10–v0.30 taught (not in v1.0)

These were unknown or underspecified when tandem was born. They are
now law for every DPS Electron + UBT pair. Full Electron detail:
`ELECTRON_DESKTOP_PLAYBOOK` field notes of the same date.

### The four Windows artifacts, ranked by who actually plays them

| Rank | Artifact | Command | Who |
|---|---|---|---|
| 1 | `*-itch.zip` | `python tools/package_zips.py` | itch HTML, jam voters in a browser |
| 2 | `*_FULL.zip` | same script, second zip | next agent, UBT, polyglot |
| 3 | portable `*-win64.exe` | `npm run dist` | jam **Windows download** |
| 4 | `dist-desktop/win-unpacked/` | `npm run dist:steam` | **Steam depot only** |

UBT `HiddenWarmthEditor` is proof the kernel.c compiled natively. It is
not a voter download. `polyitch tandem` doctors; it does not compile.

**Music-weight deferral (v0.26+).** Catalogue mp3s put the itch zip near
125 MB. `electron-builder` on that tree is a RAM event on the 32 GB box.
After v0.26 the portable exe and `win-unpacked/` **lagged** `live/` on
purpose: dual zips were the ship; the wrap was not rebuilt every micro
version. **Name the lag in ROADMAP.** The next sitting that uploads a
jam exe or a Steam depot **must** `npm run dist` / `dist:steam` alone,
after the zips, never during them. Do not pretend an old exe is v0.30.

**Played-bed weight (2026-10-22).** What the player hears is the twin from `polyitch -opus`: Vorbis Ogg in the itch zip and in FULL, 96 kbps Opus in the Electron exe, masters kept for ARCHIVE and for the soundtrack app. Music and SFX both. Run that encode alone. Do not start it while a ship is packing `live/`. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.

### Host facts this sitting measured

- **PowerShell is not bash.** `python -c` with f-strings, nested quotes,
  or `&&` dies here. Write a temp `.py` / `.ps1`, or chain with `;`.
  Grok Build's shell also has no `grep`/`find`/`sed` — use the file
  tools or a script.
- **Package ALONE.** `package_zips.py` + `electron-builder` + UBT in
  one breath is the Glacier freeze class. Hygiene playbook owns this.
- **KEEP-FOREVER is a refuse, not a courtesy.** `package_zips.py` exits
  2 if the stem exists. Never delete `v0_29` to "make room" for `v0_30`.
- **Installed Engine still forbids `TargetBuildEnvironment.Unique`.**
  Nightside's Unique trick does not copy onto a launcher UE 5.8.
  `DefaultBuildSettings = BuildSettingsVersion.V5` +
  `bOverrideBuildEnvironment = true`. `-NoUBA -MaxParallelActions=2`.
- **Wasm instantiate can glitch once** (`ReadAllBytes` / first fetch)
  and still be live. Verify with an exported symbol (`wk_star_rating`,
  `wk_ledger_verdict`), not "the file exists." The JS twin is the
  tested skip, not a failure.
- **Window is not 1280×720 if a music HUD exists.** Hidden Warmth is
  1280×800 (`minHeight` 540) because `#music-hud` is 44px plus safe-area.
  Copying the playbook's 720 template clips the cabinet.
- **F12 is unpackaged-only.** `if (input.key === 'F12' && !app.isPackaged)`.
  Packaged jam exe must not open DevTools.
- **Single-instance lock.** Second launch focuses the first. Steam and
  impatient double-clicks otherwise get two Chromiums on one save dir.
- **`show: false` until `ready-to-show`.** First paint is the HTML boot
  overlay, not a black frame. Taskbar `setProgressBar` via `hwDesktop.progress`.

### Desktop saves (this sitting closed the last-run lie)

`hwDesktop` IPC is a **Promise**. Every loader in `savesystem.js` is
async. A menu that `await`s the slot index **before** flipping `state`
loses the next key (J then Space skipped the files UI). Set `state`
first, fill rows when the Promise lands.

Main-process names are sanitised:

```
String(name).replace(/[^a-z0-9._-]/gi, '_')
```

Named (J)ourney files therefore live as `journeys.json` +
`journey-<safe>.json` under `%APPDATA%\<Product>\saves`, with `.tmp` /
`fsync` / `.bak` like `run.json`. Two display names that sanitise to
the same file are a collision — refuse the second. A fourth named slot
is refused until one is eliminated. Web twin: `localStorage` keys
`hidden-warmth-journeys-v030` / `hidden-warmth-journey-v030:<name>`.

`run.json` is the crash snapshot. It is **not** the player-facing
continue. Title **J** opens three named files. Pause **J** keeps the
descent you are already having. SPACE starts unbound. Death does not
erase a named file (last good persist). Old last-runs migrate once as
slot `LAST` if the shelf is empty.

Quit flush: `before-quit` → `hw-flush` → renderer persist → `hw-flushed`
or 1.5 s timeout. Named slots must be in that persist or Auto-Cloud
lies.

### Input the wrap must not steal

Music HUD buttons need `tabindex="-1"`. Space on title/splash/mount/
approach/files/naming is capture-phase `preventDefault` + blur, or
Chromium sends Space to Shuffle and the game never starts. In-crust
**J** may still charge; title and pause **J** are the journey. Music
`getState()` must return `PAUSED` while naming-from-pause, or the bed
restarts as if you quit.

---

## Agent accents — Freebuff and Claude Code

Grok Build weekly limit will trip. The next sitting is often
**Freebuff** (`C:\Users\exede\.config\manicode`, frequently a
non-Anthropic model) or **Claude Code**. They fail in opposite
directions. Write for both. Do not assume they read this chat.

### Freebuff — finishes the thought, sometimes not the file

Known from Riders v7.08 / v7.11: a full design in the thinking, the
battlefield file never written; a twin that compiled while the checker
instantiated raw wasm and silently skipped C++; daily limit mid-plan.

**Accent for Windows/Electron work:**

1. **Disk truth first.** Highest `hidden-warmth-v*_itch.zip` + matching
   `_FULL` + `live/src/data.js` `VERSION`. If they disagree, the zip
   wins and the tree is mid-ship. Do not resume from a transcript.
2. **Write the file before the plan is pretty.** `desktop/main.js`,
   `preload.js`, `savesystem.js`, the ROADMAP line, then the essay.
3. **One Windows artifact per sitting if RAM is tight.** Dual zip, or
   portable, or UBT — not all three. Say which you skipped.
4. **Ask the kernel a symbol**, not the folder a wasm. JS twin must
   match `c/warmth_kernel.c` integer for integer.
5. **PowerShell cannot take your bash one-liner.** Temp script.
6. **If the sitting dies,** the handoff is the zip name + VERSION +
   the one sentence you did not ship. Put it in ROADMAP that sitting.
7. **Do not Unique** the UBT target on a launcher Engine.

### Claude Code — closes the belt, sometimes the host

Standing order 2026-07-29: has shipped **itch-only** and dropped FULL.
Will also stack UBT + electron-builder + zip and freeze the 32 GB box.
Will copy a Unique Build.cs from Nightside because it looks thorough.
Excellent at audits, orphans, dual-zip doctrine once reminded.

**Accent for Windows/Electron work:**

1. **Itch AND FULL every new high VERSION.** FULL includes `desktop/`,
   `c/`, `Source/`, `_playbooks/`, `docs/`. Itch is `live/` at zip root.
2. **KEEP-FOREVER.** Refuse overwrite. Do not delete v0.29.
3. **Package ALONE.** No "while the zip runs, I'll dist the exe."
4. **Music-weight:** dual zip **is** the ship. Rebuilding the portable
   is a **named** sitting (`npm run dist` then copy beside old exes),
   not a courtesy at the end of a journey-UI patch.
5. **Do not open Unreal Editor / Mixcraft / a second Chromium.** CLI
   `Build.bat … -NoUBA -MaxParallelActions=2` or skip and print that.
6. **Close the named Windows debts** (boot bar, atomic saves, named
   journey files, Space not stolen, tandem doctor). Do not invent a
   fourth floor or a second `live/`.
7. **Append field notes. Do not rewrite playbook history.**
8. **`TargetBuildEnvironment.Unique` is forbidden** on installed UE 5.8.

### Shared (both, and Grok Build)

```text
[ ] Which game folder? Highest dual zips ↔ VERSION in data.js
[ ] Do not touch Rider Of The Nine Planes unless the user named it
[ ] Splash is fiction + mechanics. Provenance in docs/ only
[ ] J on title = named files, not a hidden last-run
[ ] window.hwDesktop is the desktop branch; web localStorage stays
[ ] polyitch tandem --path .   (doctor, does not compile)
[ ] python tools/package_zips.py   ALONE when VERSION moves
```

---

## Handoff when Grok weekly limit trips

Put this in the game `AGENTS.md` and a `HANDOFF_vX_YY.md`. Chat is
already gone.

1. **Resume from disk:** highest dual zips, `VERSION`, ROADMAP top
   entry, `docs/TANDEM_WINDOWS.json`.
2. **Read this playbook §What Hidden Warmth taught** + the Electron
   field notes of 2026-09-09, not the 40-line template in isolation
   (that template is 720p, no preload, no saves, no single-instance).
3. **Hidden Warmth 2026-09-09 disk truth:** `VERSION` 0.30,
   `hidden-warmth-v0_30-itch.zip` + `_FULL`. Portable exe last built
   around the v0.26 music drop — **lag named, not a bug.** Journey
   files are in `live/src/savesystem.js`. Riders tree is frozen.
4. **Next Windows sitting (when asked):** `npm run dist` **alone**,
   copy exe beside old ones, then `npm run dist:steam` **alone** if
   the depot must match. Then `polyitch tandem --path .`.
5. **Do not** restack a 1000-message Grok transcript. The zip is the
   memory.

---
---

## THE PAIRED WEB TESTBED — keeping a browser build once the game outgrows itch

**Doctrine, 2026-09-09, Hidden Warmth v0.42.** Added the moment the question
arrived in practice: *what happens to the web game when the Steam build gets
ginormous?* The wrong answers are both tempting. One is to let the web build
rot into a demo. The other is to drop it and become Electron-only.

> **One `live/`. Three ways of serving it. The difference between them is
> ASSET WEIGHT and nothing else.**

| Served as | By | Carries |
|---|---|---|
| `file://` | the Electron wrap (`npm run dist`) | every tier on disk |
| `http://127.0.0.1` | **the paired testbed** (`npm run web`) | every tier |
| itch HTML zip | `tools/package_zips.py` | the **lean** tier only |

The itch Kind=HTML ceilings (~1000 files, 500 MB — `POLYGLOT_ITCH_PLAYBOOK`
§The thousand-file cap) bind the **zip**, not the tree. So stop trying to make
the tree fit and make the *upload* a projection of it:

1. `live/src/**` — the rules — ship **everywhere, identically**. Nothing in
   here may branch on the host. A rule that exists in the exe and not in the
   browser is a fork, and forks are how the two builds silently diverge.
2. `live/assets/**` — the lean tier. In every upload.
3. `live/steam-extra/**` — the heavy tier. On disk for the wrap and the
   testbed; **dropped from the lean zip** by the packager.
4. Everything that reads the heavy tier goes through one accessor that is
   **allowed to return nothing** (`live/src/host.js` → `fetchExtra()`), and
   the game carries on with what it already had.

Hidden Warmth ships this as `tools/serve_live.mjs` (zero dependencies on
purpose — a testbed that needs an install is a testbed somebody skips):

```
npm run web              # http://127.0.0.1:5173, FULL tier
npm run web:lean         # serves exactly what the itch zip would contain
node tools/serve_live.mjs --port 8080 --coi
```

### What the testbed must get right

- **`application/wasm`.** The single most common failure in a hand-rolled
  static server, and the worst, because it does not look like a failure:
  `WebAssembly.instantiateStreaming` refuses the module, every graft falls
  back to its JS twin, and the page plays *perfectly*. You will conclude the
  languages are wired when nothing is. Set the MIME and then check
  `PG.who()` / the HOW THIS WAS MADE page actually names the backends.
- **`Cache-Control: no-store`.** A testbed that caches is a testbed that
  lies to you about the change you just made.
- **Range requests.** A 100 MB bed must seek the way it will on a real host.
- **`--lean` parity.** The server refuses precisely the paths the packager
  skips, so you can *see* the itch build without building it. If lean mode
  and the zip ever disagree, one of the two lists is stale — keep them in the
  same shape, and name the other file in a comment on both.
- **A host probe the page can read** (`/__host`, and `host.js` on the page
  side), so a bug report can say which of the three it came from.

### What it must NOT become

- A second `live/`. Ever. `POLYASSET_PLAYBOOK` §The three floors already
  forbids a third asset tree; this forbids a fourth serving tree.
- A dev-only entry point. The testbed serves `live/index.html` — the same
  file itch and Electron open. No `index.dev.html`.
- A reason to put the heavy tier in the itch zip "just for testing".
- A reason to gate a *rule* on `HOST`. Weight branches. Rules do not.

**And itch does not lose the game when the build gets huge.** The lean
Kind=HTML upload stays playable in a browser, and the ginormous build ships
on the same itch page as the **Windows download** (it is already the jam
requirement) and as the Steam depot. Three artifacts, one page, one tree.

---

## WHY THE TWIN IS WORTH ITS WEIGHT — even when it changes no frame

**Doctrine, 2026-09-09.** This generalises something the house already does
three times and had never written down as one idea.

- **polyitch** keeps a **JS twin** of every kernel export. The C and the JS
  compute identical integers. Performance-neutral; sometimes negative.
- **polyasset** keeps a **PNG/WAV twin** beside every house format. Often the
  twin is the *smaller* file.
- **Tandem** keeps a **browser pair** of the Windows build. Identical code,
  no speed won.

A reasonable person asks why any of that is worth carrying. The answer is not
performance and was never performance:

> **A second expression of the same rules is what makes the rules checkable.
> The pair is its own oracle.**

Two things follow, and both of them earned their place *this sitting*:

1. **A pair turns "is this right?" into a runnable question.** The room-edge
   bug — the rider physically could not cross a chamber mouth, through nine
   shipped versions — was found by importing the real `live/src/game.js` into
   Node against a stub canvas and walking a bot. You cannot do that to a
   215 MB packaged exe. The JS pair is what made a headless regression gate
   *possible at all*.
2. **A pair makes a bisect available.** Once the bug was visible, the next
   question was "did I just break this?" — answered in ninety seconds by
   unzipping the shipped `hidden-warmth-v0_37-itch.zip` and running the same
   trace against it. Same answer, so the bug was pre-existing. Without a web
   pair there is no cheap way to run last week's build.

### The part that is specifically about working with an LLM

Say it plainly, because it is the reason a polyitch run with **no
performance-facing change** still produces good work:

An assisting model's leverage is highest where the artefact is (a) **text**,
(b) **cheap to execute**, (c) **diffable**, and (d) **has something to check
against**. A twin supplies (d) for free, and a browser pair supplies (a)–(c)
that a packaged binary destroys.

Consequences worth planning around:

- **An Electron-only project is opaque to its own assistant.** The rules are
  behind an asar inside a 215 MB exe. A model asked to change behaviour there
  reasons *about* the game in prose instead of *from* the source, and its
  confidence stops being connected to anything.
- **The feedback loop sets the amount of testing that actually happens.** A
  reload is seconds; `electron-builder` is four and a half minutes. An agent
  that must rebuild an exe to check a change will check fewer changes. That
  is not a discipline problem, it is an economics problem, and the testbed is
  the fix.
- **The twin gives every rule a readable reference.** When the wasm cannot be
  run — wrong host, wrong MIME, missing toolchain — the JS twin still states
  the arithmetic in a form a model can read and reason about line by line.
- **It keeps the work in the register where models are strongest.** Asked to
  add a mechanic to a JS pair, an assistant writes a mechanic. Asked inside a
  packaged-only pipeline, it drifts toward writing *plans* and *config*,
  because that is the only surface it can reach. The pair is what keeps the
  answer to "add X" being code.
- **It manufactures oracles on purpose.** This is the honest description of a
  go-polyglot sitting that ships no new frame: it is not decoration, and it is
  not only a jam-page brag. It is the deliberate creation of a second
  implementation whose only job is to disagree with the first one when
  somebody is wrong.

So: **do not justify a twin by benchmark.** Justify it by what it lets you
ask. And when a sitting adds a language, a format, or a serving path and the
player sees no change, that sitting still bought something real — say which
thing, in the ROADMAP entry, instead of apologising for the absence of a
frame-rate number.

Cross-references: `POLYGLOT_ITCH_PLAYBOOK` §Standing rules · MUST 4 (JS twin
for every export) · §The visual rule · `POLYASSET_PLAYBOOK` §Standing rules ·
MUST 3 (every house format has a browser twin) · `FAST_FAULT_ISOLATION_PLAYBOOK`.

---

## THE EXE MUST BE PROVED TO CARRY THIS TREE

**Field law, 2026-09-09 (v0.38).** `electron-builder` exiting 0 tells you a
wrap was produced. It does not tell you *which* `live/` went into it, and a
stale wrap is indistinguishable from a current one at the file level — same
name, same size to within a rounding error, same icon.

After every `npm run dist`, grep the packaged asar for the version string and
for two or three markers of the sitting's actual work:

```
python tools/verify_exe.py 0.38 beasts.js edgeOpen ROSTER "Career bank"
```

It checks `dist-desktop/win-unpacked/resources/app.asar` for
`export const VERSION = '<v>'` plus each marker, and asserts both the
`dist-desktop/` portable and the KEEP-FOREVER copy beside the zips exist. A
missing marker means the wrap predates the change and the copy you were about
to hand a jam voter is last version's game.

Do this **before** the KEEP-FOREVER copy, not after — an exe that is wrong is
easier to not-copy than to un-copy.

---

## A DOOR GRAPH PASSING IS NOT A BODY WALKING

**Field law, 2026-09-09 (v0.38), and the most expensive lesson in this tree.**

Hidden Warmth had a navigability verifier from v0.36. It proved, on eighteen
seeds, that every chamber was reachable, that no door led nowhere, and that
the three unlock tools sat on the critical path in order. It printed
`NAV_OK`. It was correct.

The player still could not leave the first screen, and said so three times.

The reason: `tileAt()` returns `SOLID` for any coordinate outside the room, so
`collideX` / `collideY` clamped the rider inside the chamber, and the
thresholds in `doors()` (`p.x < -8`, `p.x + p.w > ROOM_W·TILE + 8`) were
**arithmetically unreachable**. The door *graph* was right the whole time.
Nothing in the graph knew about collision, so nothing in the graph could see
it.

> **A model of the world is not the world. Whenever a verifier checks a
> DESCRIPTION of the game — a grid, a graph, a table, a manifest — there must
> be a second gate that checks a BODY moving through the real code.**

The second gate is cheap and it is the whole point of keeping a JS pair
(§Why the twin is worth its weight):

```
node tools/verify_walk.mjs
```

- **Part one, exhaustive:** for every chamber on three crusts, assert the four
  mouths are open air exactly where a door exists and stone everywhere else.
  1,828 mouths, deterministic, no randomness. This alone would have caught it.
- **Part two, a bot:** a *seeded* walker that only presses the keys a player
  has — walk, jump, crouch, bomb — driven through the real `update()` with
  real collision, required to reach several chambers. Seeded so a red run is
  reproducible; a random bot that fails one run in five teaches nothing and
  gets deleted.

Generalise it past navigation. Any of these deserves the same pairing:

| The description gate | The body gate |
|---|---|
| room graph is connected | a bot walks between rooms through collision |
| the save schema round-trips | load a real save and take a step |
| every item has a recipe | a run actually reaches and picks the item up |
| the audio manifest lists 14 beds | a boot plays one |
| the asset table names a file | something fetches it (`POLYASSET_PLAYBOOK` §Broken references) |

And when a player reports the same thing three times, **stop fixing the model
and go stand where they are standing.** Three reports were spent on this while
a green `NAV_OK` said the reports were wrong.

---

## THE THREE LEVELS OF "CAN THE PLAYER GET THERE"

**Field law, 2026-09-09 (v0.44).** §A door graph passing is not a body walking
was right and did not go far enough. There are **three** separate claims, each
of which can be true while the next is false, and each needs its own gate:

| Level | The claim | What proves it | What it misses |
|---|---|---|---|
| **1. The graph** | these rooms are joined | BFS over the door table | a body cannot use a door |
| **2. The mouth** | the doorway is open air | assert the edge tile where a door exists | you cannot get to the doorway |
| **3. The crossing** | having come in one door, you can reach the others | a movement model run over the real tiles | — |

Hidden Warmth passed 1 at v0.36 and 2 at v0.38. At v0.44 level 3 was measured
for the first time and came back at **4%**. The cause was one line of
coordinates: the vertical shafts are carved at x 18–21 and their ladder rungs
were written at x 16 and x 22 — flanking the shaft, embedded in solid rock.
A base gait clears 4.7 tiles, the shafts are twelve tall, so **no north door
in the game had ever been climbable and every south door was a one-way drop**.
The map could only be walked downward and sideways. Nine shipped versions.

> **Level 3 is the one players actually feel, and it is the one nobody writes
> a test for.** If your world is generated, write it first.

### How to build a level-3 gate that is worth trusting

1. **Model the movement conservatively and say so.** Underestimate on purpose:
   claim 3 tiles of jump when the physics gives 4.7. Then everything the model
   calls reachable genuinely is, and a pass means something. Hidden Warmth's
   is `world.js` · `standReach()`: a BFS over two-by-two footholds with walk,
   step-up, fall and a jump arc.
2. **A lid is two things at once.** Ordinary ice and packed dirt never *block*
   this game (any vertical swipe takes them) and are perfectly good *floors*
   until you bomb them. Modelling them only as passable strands a rider
   standing on one; only as solid turns the crust into a maze. They need to be
   transparent to the clearance test and opaque to the footing test. Every
   game has a tile like this; find it before you trust the numbers.
3. **Seed generously.** An exact-match foothold at a nominal doorway is a
   nominal thing — one rung placed a tile over makes the body box unfree, the
   reach set comes back EMPTY, and every chamber reads as stranded for a
   reason that has nothing to do with the level. Try the neighbouring columns
   and let the body settle.
4. **Leaving is not landing.** Exiting through a shaft is a jump or a drop,
   not arriving at a foothold in the doorway. Test *"from this rung, does one
   jump clear the lip?"* — and use the kit's own jump height, so the tool that
   is supposed to open a route is credited with opening it.
5. **Then add a repair pass, and run it last.** Decoration, ability gates and
   door-closing all write over each other; a handful of rooms per map will
   lose no matter how careful the generator is. `repairStranded()` re-punches
   and re-gates any room the model still calls stranded. Anything that
   survives the repair is reported and fails the build. **This is what turns
   "we tried to make it navigable" into a guarantee.**
6. **Order matters at generation time.** Secrets, caches and anything else
   carved into walls must be placed **before** the repair pass, so the repair
   gets to vet them. A secret that strands a chamber is not a secret, it is a
   wall nobody told the player about.

Result on this tree: every chamber of every world crossable with the full kit
(864/864, 936/936, 1014/1014), 95% on the starting kit, on every seed —
proven per crust rather than asserted once.

### The same shape outside navigation

Any generated system has these three levels. The table it declares, the
surface a player touches, and the act in between:

| Declared | Surfaced | Crossed |
|---|---|---|
| the recipe exists | the item spawns | a run can actually reach and take it |
| the dialogue tree is connected | the line renders | a player can produce the input that reaches it |
| the save schema round-trips | the file loads | the loaded run can take a step |
| every quest has a giver | the giver appears | the giver is standing somewhere you can stand |

Write the crossing test. It is always the expensive one to find by hand and
always the cheap one to automate once the movement model exists.


## WHAT MOUNTING ELECTRON DID TO THE OTHER TOOLS

**Field law, 2026-09-09 (v0.42).** The wrap is not inert. The moment a game
grows a `dist-desktop/`, the sibling tools start seeing it, and both of them
were wrong about it in ways that would have sent a sitting down a blind alley.

**1. polyasset detect walked the wrap's build output.** An Electron package
drops 58 Chromium locale files named `*.pak` into
`dist-desktop/win-unpacked/locales/`, and `go.mod` sits in `go/`. `detect`
reported *58 id-era Quake PAK files and one Amiga tracker module* — and
`suggest` then offered a whole Quake-asset workstream for a game that has
none. Fixed in the tool (`polyasset/detect.py`, 2026-09-09), not in the game:

- `SKIP` now covers packaging output — `dist-desktop`, `win-unpacked`,
  `out`, `release`, `build`, `bin`, `obj`, `prior versions`.
- `NAME_SKIP` drops `go.mod` / `go.sum`.
- `.pak`, `.wad` and `.mod` are **sniffed**, not trusted by extension: Quake
  PAK begins `PACK`, WAD2/IWAD/PWAD by tag, a ProTracker module carries
  `M.K.`/`4CHN`/… at offset 1080. Anything else with those extensions belongs
  to somebody else's ecosystem.

Detect went from `stills 106, sounds 43` to the truth: `stills 47, sounds 28`.

> **A build product is never authored art.** Any tool that walks a game tree
> after Electron is mounted must skip packaging output *by name* and sniff the
> handful of extensions other ecosystems took (`.pak`, `.mod`, `.wad`).

**2. A polyitch graft changes the exe.** `polyitch build --graft` rewrites
`live/index.html` to add `polyitch_glue.js`. The Electron wrap loads that same
file. So a graft run **after** `npm run dist` leaves the exe carrying the
pre-graft page while the web build carries the post-graft one — the exact
drift this playbook exists to prevent, and invisible because both still play.

> **Order for a sitting that touches both: polyitch → polyasset → zips →
> dist. Each alone.** Languages first (cheap, stable file count) so polyasset
> can size against real headroom (`POLYASSET_PLAYBOOK` §Two tools, one file
> budget); the wrap **last**, because it is a photograph of `live/` and it
> must be taken after everything else has stopped moving. Then
> `verify_exe.py`, which will name the drift if the order slipped.

**3. The glue owns TinyGo — do not re-fetch a module by hand.** A hand-rolled
`WebAssembly.instantiate` on a TinyGo module traps: TinyGo needs the `Go`
runtime from `wasm_exec.js`, loaded as a **classic script**. polyitch's
generated glue already does this, and already carries the WASI shim that
Grain/Odin need. So `live/src/polyglot.js` now **adopts
`window.polyitch.modules`** first and only falls back to its own fetch for a
slot the glue did not fill. A module that traps is worse than a twin that
answers, because the trap is swallowed and looks like a clean fallback.

**4. Toolchain drift is silent until it is not.** `zig/main.zig` had carried
Rust-shaped `fn … -> T` syntax and an `i32` literal that does not fit in an
`i32`. Zig 0.16 rejects both, so the Zig backend had *never* produced a
module; the twin answered every time and nothing looked wrong. Modern form:
`fn f(...) T`, `@as(u32, @bitCast(x))`, `@intCast(x)`.

> If a backend has never appeared in `live/polyitch/pkg-*`, it has never
> built, whatever the ROADMAP's line count says about it.

---

## POWERSHELL, WHEN THE TOOLS ARE NATIVE EXES

Additions to `AGENTIC_SESSION_HYGIENE_PLAYBOOK` §Windows, learned driving
polyitch and polyasset from a PowerShell 5.1 harness.

| Trap | What it looks like | Do this instead |
|---|---|---|
| `& native.exe 2>&1` | every stderr line becomes a `NativeCommandError` and the call *fails* on exit 0 | `cmd /c "cmd > log.txt 2>&1"`, then read the log |
| `Start-Process -ArgumentList '-File','D:\Path With Spaces\x.ps1'` | `Processing -File 'D:\DPS' failed` | put a wrapper `.ps1` on a space-free path, or quote inside a single `cmd /c` string |
| `powershell -Command "…" > log` for a long build | log stays 0 bytes until exit; looks hung | fine, but do not also chain a second interactive-ish call before it |
| a stray no-arg invocation of a launcher | blocks the whole background job forever | never "warm up" a CLI; call it once, with its arguments |
| `python -c "f-string"` | quoting dies | temp `.py`, always |

None of this is new doctrine, but the first row cost a sitting and is worth
the table.

## Field notes

- **2026-09-09 (Hidden Warmth v0.10):** Tandem born. Installed Engine
  Unique failure. `-NoUBA -MaxParallelActions=2`. Electron wrap of
  `live/` is the jam Windows download.
- **2026-09-09 (Hidden Warmth v0.21):** Crash-safe Windows (boot bar,
  taskbar progress, atomic `.bak`, quit flush). See Electron playbook.
- **2026-09-09 (Hidden Warmth v0.26–v0.30):** Music-weight lag of the
  portable; named (J)ourney files; IPC Promise races; PowerShell
  `python -c`; HUD Space capture; 1280×800 window; F12 unpackaged;
  single-instance; sanitised desktop filenames. Agent accents added
  so Freebuff / Claude Code do not need this chat. v1.1.
- **2026-09-09 (Hidden Warmth v0.44):** v1.3. Level 3. The wells had
  never been climbable — ladder rungs written one column outside the shaft
  they were meant to ladder — so no north door in the game had ever been
  used and every south door was a one-way drop. Nine versions, two green
  navigation gates, 4% of chambers actually crossable. §The three levels of
  "can the player get there", and the conservative-model-plus-repair-pass
  pattern that makes it a guarantee.
- **2026-09-09 (Hidden Warmth v0.38–v0.42):** v1.2. Mounting Electron
  in tandem for real. The room edge was stone for nine versions while
  `NAV_OK` stayed green — §A door graph passing is not a body walking.
  `verify_exe.py` greps the asar so a stale wrap cannot pass as
  current. polyasset `detect` was counting the wrap's 58 Chromium
  `.pak` files as Quake PAKs and `go.mod` as a tracker module (tool
  fixed, not the game). A polyitch `--graft` rewrites `live/index.html`
  and therefore changes the exe, so the wrap is built **last**. Zig had
  never compiled at all. And the two doctrines this sitting is really
  about: §The paired web testbed, and §Why the twin is worth its weight.

## THE HEAVY TIER, FILLED — and why an empty pipe is worse than no pipe (Hidden Warmth v0.80, 2026-09-10)

v1.2 of this playbook described `live/steam-extra/` as the answer to "what
does the Steam build have that the web pair cannot carry": a folder the wrap
and the paired testbed see on disk and the lean Kind=HTML zip drops. The
mechanism was complete — a `fetchExtra()` that fails soft, a `probeExtraTier()`
at boot, a manifest reader, a line on the provenance page — and for fifty
versions **the folder contained one `.keep` file**.

Three sets of release notes called it a feature. The provenance page told
players "heavy tier: reachable, and this build ships none yet", which is at
least honest, and which is also a sentence nobody should have to write twice.

> **A pipe with nothing in it is a mechanism pretending to be a feature.**
> The audit that catches an unread asset (`POLYASSET_PLAYBOOK` §LOAD-BEARING)
> has a mirror image: a reader with nothing to read. Both are "authored but
> not delivered"; both pass every gate that counts what exists.

### What filling it taught

1. **The tier is the one place the three hosts are allowed to differ, and it
   differs in WEIGHT only.** Twelve extra music beds, 82 MB. No rule, no
   chamber, no number changes. A player on the lean zip is not playing a
   lesser game; they are hearing a shorter playlist.
2. **Absence must stay a normal answer, and must be *tested*.** The adoption
   path returns 0 on a lean host and does nothing else. If the only tested
   path is the one where the tier exists, the tier is a hard dependency
   wearing a soft-fail costume.
3. **A pool copied at construction will not see a late arrival.** The shuffle
   pool was snapshotted in the constructor, so beds added after boot were
   unreachable until the pool happened to drain. Refill explicitly.
4. **Prove disjointness; do not assert it.** Two files both named
   `bgm02.mp3` are evidence of nothing. SHA-256 against everything the lean
   zip already carries.
5. **Gate it.** Manifest vs bytes on disk, no duplicates, no unresolved
   entries, and *something in the game must reference the folder*.

### And the lean zip must be offline-complete

Same sitting, same theme. polyitch's Python backend emits one of two loaders
and this tree had the CDN one, so the Python module needed jsdelivr to be
reachable from whatever machine opened the zip. Every test had passed, on a
machine with a network.

Vendoring Pyodide is 11.9 MB and one directory. The rule generalises past
Python: **the paired web build must play with the network unplugged**, because
the unplugged version is the only one you can make promises about. Gate the
loader against CDN hostnames.

### What this did to the other tools, again

`WHAT MOUNTING ELECTRON DID TO THE OTHER TOOLS` gets two more entries, and
both are the same shape as the `.pak`/`go.mod` false positives:

- **polyasset's catalogue refusal was a list of folder names** — `music`,
  `soundtrack`, `ost`, `bgm` — and the tier's beds live under
  `steam-extra/beds/`. A convert run transcoded 82 MB of MP3 into 190 MB of
  WAV twins. Fixed in the tool. The tier exists *because* that weight is not
  supposed to travel.
- **The FULL zip's folder list had never been revisited.** `d/`, `odin/`,
  `wat/` and `grain/` were not in it, so the archive you restore a tree FROM
  carried their compiled `.wasm` inside `live/` and none of their source. The
  gap predated the discovery by seventy versions. There is now a gate that
  fails if a source directory exists on disk and the packer does not name it.

> **The wrap keeps finding places where a tool's idea of the project and the
> project's actual shape have drifted.** That is not a criticism of the tools.
> It is what a second consumer of the same tree is *for*.

## WHAT THE ROSEBUD EXPORT TAUGHT — the origin, the metadata, the promise (Write This Down v0.72, 2026-09-12)

**v1.5.** The first sitting where the stub platform itself (Rosebud) supplied a
Windows build beside its web export. It was opened as an artefact — PE,
asar, wrapper, page — before the house wrap was written, and it changed the
template. Full autopsy: the game's `docs/ROSEBUD_EXPORT_POSTMORTEM.md`.
Everything below is now law for every DPS Electron wrap.

### 1. `loadFile` silently demotes every graft to its twin. Use a privileged scheme.

`win.loadFile()` serves the page from `file://`, and **Chromium's `fetch()`
refuses `file://`** (*URL scheme "file" is not supported*). Every DPS graft
arrives by fetch — `polyitch/pkg-*/*.wasm`, the house formats under
`assets/` — so inside a `loadFile` wrap each one 404s in the way the fail-soft
contract was designed to survive, and the exe plays the JavaScript twins
while looking identical to the web build. No error, no blank canvas, nothing
in `verify_exe.py`'s asar grep (the files are *in* the asar; they are just
never *reached*).

Rosebud's wrapper did the right thing here, and the house adopts it:

```js
protocol.registerSchemesAsPrivileged([{ scheme: 'wtd',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const ses = session.fromPartition('wtd-cartridge');          // see §3
ses.protocol.handle('wtd', (req) => /* resolve under live/, net.fetch(pathToFileURL(...)),
                                       set Content-Type per extension */);
win.loadURL('wtd://app/');
```

with a path-traversal guard, a 403 for any other host, and an explicit
`Content-Type` per extension — `application/wasm` so streaming instantiate
works, `application/octet-stream` for the ledgers so nothing is sniffed as
text. The page then has a real, secure origin where fetch, ES modules,
`WebAssembly.instantiate` and `AudioContext` behave exactly as on itch.

> **Standing rule.** A DPS wrap loads `live/` through a privileged custom
> scheme, never `loadFile`. Any wrap that still uses `loadFile` is presumed
> to be running on twins until a probe says otherwise. **Hidden Warmth's
> `desktop/main.js` uses `loadFile`** and its `polyglot.js` fetches; its exe
> is the first one to re-probe.

### 2. The wrap must be able to say what it carries. Probe it, don't grep it.

`verify_exe.py`'s asar grep proves the bytes travelled. It cannot prove they
loaded. So the wrap gets a probe mode — `WTD_PROBE=1` boots the window
hidden, waits for the page's `booted` flag, asks it `window.polyitch.loaded`
and the house-format `SOURCE` table, prints one JSON line and exits — and
`tools/probe_wrap.mjs` drives it and **fails** unless every backend and every
format that loads on the web loads in the wrap:

```
origin wtd://app · wasm 8/8 · formats all house
WRAP_OK
```

`tandem_windows.ps1` runs the probe **before** `npm run dist` and refuses to
build a wrap that runs on twins. This is the self-describing-exe idea from
Rosebud's `build-audit.json` taken one step further: a receipt written by the
artefact at run time, not by whoever built it.

### 3. The wrap keeps the product's promises; the save layer is per-game, not boilerplate

Rosebud's wrapper used `session.fromPartition('persist:rosebud-game')` — a
persistent partition under a game whose first line is *This product does not
save*. The house wrap uses a partition **without** the `persist:` prefix:
in-memory, gone with the process. There is no save IPC in `preload.js`
because there is nothing to save.

The atomic `.bak` / quit-flush / named-slot layer of `ELECTRON_DESKTOP_PLAYBOOK`
§Crash-safe Windows is correct **for games that save** and actively wrong for
one that promises not to. Decide per game, write the decision in
`desktop/main.js`'s header comment, and let `preload.js` expose only what the
page actually needs (here: a branch marker and the sentence *saves: none*).

### 4. The exe must say whose it is, and `verify_exe.py` must check

The Rosebud exe was **a renamed `electron.exe`**: ProductName *Electron*,
CompanyName *GitHub, Inc.*, copyright 2015, stock icon, `package.json`
version 1.0.0 over a game drawing v0.50, `"author": "Rosebud"`. None of that
is malicious; all of it is what you get when nobody runs rcedit.

`electron-builder` stamps `productName`, `author` and `build.copyright` into
the PE; `desktop/icon.png` (generated from the game's own tile face) is the
icon. `verify_exe.py` now reads the PE version resource back and **fails**
when ProductName still says *Electron*, prints the Authenticode status every
time (unsigned is the standing gap — a certificate purchase, not a build
step; SmartScreen will warn on first run until it is bought), and greps the
asar for `rosebud`, `googleapis`, `ProgressLogger` so a wrap can never carry
a phone-home the web build was cleaned of. Only after all of that does it
KEEP-FOREVER-copy the portable beside the zips.

### 5. One VERSION, three artefacts

`live/version.js` is the version. `package.json` mirrors it (`0.72.0`),
`verify_exe.py` greps the asar for the exact `export const VERSION = '0.72'`
string, the kept exe is `<slug>-v0_72-win64.exe`, the zips are
`<slug>-v0_72-*.zip`, and `c/wtd_kernel.c` carries `WTD_KERNEL_VERSION
0x0072`. A wrapper version that disagrees with the page inside it is the
Rosebud drift, and it is now a red exit.

### 6. Electron age and shape

A stub-supplied wrapper is stale by construction — Rosebud's was Electron 30
(Chrome 124, mid-2024) against the house's 43 (Chrome 142). Never ship the
supplied wrapper; rebuild on the resident toolchain. Rosebud ships the `dir`
shape (72 files, 267 MB, 55 locale `.pak`s beside a 177 MB exe); the jam
voter gets the house **portable**; `dist:dir` stays for a Steam depot. Say
which shape an upload is. And the locale `.pak`s are, again, exactly the
files `polyasset detect` once mistook for Quake — `dist-desktop/` stays in
every tool's skip list.

### 7. The page inside the exe is the same page — so clean it first

Rosebud's Windows page still linked Google Fonts and four
`storage.googleapis.com` service scripts. A desktop build that phones a CDN
on boot is a desktop build that behaves differently on a plane. The web
`live/` was made offline-complete **before** the wrap existed (no CDN, no
font service, no analytics, the useful `rosebud-game-defaults` behaviour
inlined under its own name), and the wrap is a photograph of that. Order of
operations stands: **polyitch → polyasset → zips → dist → UBT, each alone**,
with the de-externalising pass before the first of them.

### 8. What a stub platform's export is good for

Read it; do not run it, do not ship it. The web export's page is the seed
and is canon. The Windows export is evidence about the platform's hosting
choices — and this one contained a correct answer (the origin) the house
template had wrong for two titles. Every future stub-supplied binary gets the
same autopsy before the house wrap is written: runtime version, PE metadata,
signature, partition, scheme, what the page still fetches from a network.

### Field note

- **2026-09-12 (Write This Down v0.72):** v1.5. First Rosebud stub carried
  through the full house belt in one sitting: de-Rosebud, nine languages,
  four house formats, UBT twin, Electron wrap, three zips. The Rosebud
  Windows export was autopsied rather than shipped: its privileged-scheme
  hosting was adopted (and proved to be the difference between a wrap that
  runs the graft and one that runs the twins), its bare `electron.exe`
  metadata, persistent partition, CDN scripts and version drift were each
  turned into a gate. Two sibling tools drifted from the tree's shape and
  were fixed the same sitting: `polyitch doctor` 0.1.15 now detects a
  folder-of-sources layout (it saw 4 of 9 backends), `polyasset gameplay`
  1.21.0 now recognises the `parse*` ledger family as play (it saw 0
  call-sites on a page that draws every glyph from a tile ledger).

### Codex / Astra — plans the whole ladder, leaves the last rung as a script (added 2026-09-17, Glacier Aid Call v7.72)

Known from Glacier 7.07 → 7.72: rigorous ROADMAP checkpoints after every
step, honest "not delivered yet" language, gate scripts prepared in `_out/`
— and an approval-review layer whose timeouts shape the work into small
reviewed operations (`OPENAI_ADAPTIVE_REQUESTS_PLAYBOOK`). The session can
end with the closeout script written and unrun.

**Accent when Codex is the predecessor:** its last ROADMAP `###` block is
the resume point; grep `_out/` for `finish_*.py` / `verify_*.py` and run
them stepwise; re-check payload identity before and after packaging.
**Accent when Codex is the successor:** it reads well but its reviewer will
time out on fat requests — leave it one bounded next command, not a plan.
Full relay doctrine: `AGENTIC_SESSION_HYGIENE_PLAYBOOK` §CROSS-AGENT RELAY.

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

- **2026-09-22 — the fourth zip.** Every Windows EXE build also writes
  `<slug>-vX_YY-win-unpacked.zip` (root folder `win-unpacked/`) to the game
  root: the Steam depot, ready for a clean upload. Full rule:
  `CONFORMING_TO_VALVE_PLAYBOOK` §The fourth zip.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Distinguish payload/static verification from a fresh native UBT pass; preserve web and native delivery paths.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.

## FIELD NOTE — UBT IS SILENT; THE EDITOR BINARY IS NOT (Castle of Fortune v0.88, 2026-09-29)
UBT (`Build.bat`) only compiles and links, so it never raises a firewall prompt. Running **`UnrealEditor-Cmd.exe`**
(a headless commandlet, e.g. a native self-test) boots the editor's default plugins — UDP messaging, Android File
Server (which also writes its own `AndroidFileServerRuntimeSettings` block with a SecurityToken into
`Config/DefaultEngine.ini`), possibly the Zen DDC server — and Windows Defender asks the first time that binary
listens. The user was alarmed. Rules: (1) **announce an UnrealEditor-Cmd run before starting it** and say denying is
safe when the job needs no network; (2) a commandlet run inside the editor binary must set **`IsEditor = true`** —
with false, the editor exe boots a game engine and Kismet/StateTree assert on a null GEditor before `Main()`;
(3) UE 5.8 prints "Using Unreal Build Accelerator local executor" even with `-NoUBA`, but the actions are tagged
`[NoUba]` — read the action tags, not the banner. Reference: Castle of Fortune `ue5/` (CofSelfTest: 1,253 golden
cases from the JS twins reproduced natively, plus a native odds atlas).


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

<!-- DPS:FAB-PLUGIN:2026-10-28 -->
## Fab switched off for UBT, and when to switch it back on (Damnatio Memoriae v2.15, 2026-10-28)

**What happened.** At 13:31 on 2026-10-28 the Epic Games Launcher updated the Fab plugin inside the
installed UE 5.8 engine and added a `FabToolset` module. The engine's own rules assembly did not
know that module, so `Build.bat` refused with a RulesError naming `FabToolset` before it compiled a
file. The project had changed nothing and never used Fab. One entry in its `.uproject` fixed it:

```json
"Plugins": [ { "Name": "Fab", "Enabled": false } ]
```

UBT then built in 6 s. (UBT also called the unchanged module up to date; touching the `.cpp` mtime
forced a fresh L3 compile.) Reference: Damnatio Memoriae `ue5/DamnatioMemoriae.uproject`, its
ROADMAP v2.15 log and `docs/SHIP_RECEIPT_2_15.md`.

**The cause is the engine, not the project.** The launcher updates a plugin for the whole install.
Every project on that engine version can hit the same RulesError on its next UBT pass without
changing anything. The `.uproject` entry fixes only its own project. Shipped artifacts are safe:
the web build, the itch zip and the Electron exe never load the engine; only the next UBT run does.

**Rules.**
1. **Off only on the symptom.** A new project keeps the engine's default. Add the entry only when
   UBT fails with a RulesError naming a Fab module (`Fab`, `FabToolset`, or whatever Epic adds
   next) and the project uses nothing from Fab. Log it in the ROADMAP with the date and the error
   line.
2. **Do not let it stay off by habit.** At every later UBT pass of a project whose `.uproject`
   switches Fab off, try once with it on: take the entry out and run UBT. If UBT passes, Fab stays
   on; log that. If the same RulesError comes back, put the entry back and log that. The cost is one
   extra UBT run.
3. **Turn it back on yourself when that is plainly right:** UBT passes with Fab on, and nothing else
   in the project has to change for it.
4. **Ask the user (Douglas) first when it is a big deal:**
   - the project uses Fab content or needs Fab in the editor (assets brought in through Fab, a
     plugin or `Build.cs` that depends on it), so it cannot simply stay off;
   - the only way to get UBT through with Fab on is to change the engine install: the launcher's
     Verify, rolling the plugin back, reinstalling, or moving the project to another engine
     version. The install is shared by every DPS Unreal project on this box;
   - switching Fab either way would change what a shipped artifact contains or does;
   - the change would go across many projects at once (a batch march). Ask once for the batch, not
     once per project.
5. **One project at a time by default.** Fix a project when its own UBT step hits the error. Do not
   sweep every `.uproject` in the directory unless the user asks for that.
6. **Another engine version is another install.** A project on, say, UE 5.6 has its own copy of the
   plugin. Check that install before assuming the project is affected.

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


---

## Field note — a (J)ourney with no text, and what wiring it taught (ALTARCATION v1.38, 2026-11-05)

The game is `NoText VoiceTalent Jamference AI Game Jam Hack 3 2023-11-03` (jam rule: no words on the glass).
Its contract is `docs/JOURNEY_SCHEME.md`; the code is `live/src/journey.js` (pure) and `live/src/main.js`.

- **The three acts hold with no word painted.** Title J = the shelf. Pause J = keep the run you are in. The
  fallen screen's J = rise. A journey's name is three pictures (the hi-score entry's own picker); its file id
  is the three ids joined by a dot. Every step is a Voice Ledger line, one per arrival, never per frame.
- **Say the goal before you save it.** A save menu on a game that never states its goal preserves confusion.
  One `progress()` function; tell it four ways (a line at the start of a run, a stamp in play, a map on the
  pause, the shelf) and enforce it in exactly one place.
- **Measure the save key before you trust it.** `type:id@x,y` looked unique and was not (three to six pairs a
  seed share a cell). Repeats carry `#2`, `#3` in placement order.
- **A snapshot holds every one-shot prize, or continue-from-death is a money pump.** List them: the big bonus,
  each chest, each timed jar, each rite, each captive. Living enemies may reset; prizes may not.
- **The win must write.** "Never write from the win" leaves the shelf's won-mark unreachable: no other write
  ever sees it. The player is alive at the win, so it is still a living snapshot.
- **A full shelf from the pause opens the shelf to break one.** Refusing strands the run, because the only
  other way to free a place is the title, which ends the run. From the pause the shelf may break, never load.
- **Every rise raises a world: release what the last one painted.** Geometries alone is a leak. Release the
  canvas textures, materials and shadow maps a world makes for itself; keep the shared art uploaded (releasing
  it too hitches every raise). Read `renderer.info.memory` across four raises before and after.
- **When a run ends, hush the lessons still queued for it.** Otherwise the tutorial plays over the fallen screen.
- **A probe waits on the game's clock, not on a sleep.** If `dt` is capped, game time runs slower than wall time
  under a software renderer. Give the probe a step log, a watchdog, and on a stall `Debugger.pause` over CDP to
  print the page's stack. Print the WHOLE failure list: the last lines are consequences, the first is the cause.
- **Web and exe from one store.** `localStorage` on itch is one origin shared with every game: namespaced keys,
  a write that never throws, a session copy so a rise still works when storage is blocked. In the exe each write
  is mirrored to a file by the smallest IPC there is (put, get, delete a string), names checked in the main
  process, `.tmp` + fsync + `.bak`, and a flush as the window closes. Map the hi-score key to a file as well.
- **Progress marks without a digit.** The "world and level" of an old score table is the nested squares of the
  strata, gold in to the deepest one reached, and the sigil of the place the run ended. A quest already won is
  the file's small figure raising its sword. Both ride in the hi-score list and on the shelf.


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


## 2026-11-06 — LEARNED ON ALTARCATION'S JAM NIGHT: the first UBT receipt after fourteen refusals
UBT had been refused at every release since v0.50 (gentle's ubt preset wants 8 GB free to start; the box sat at 4-6).
What made it run: Douglas closed what held the memory, then `gentle.py release` (21.7 -> 24.1 GB available), then
`gentle.py run --preset ubt --release -- powershell -File tools/ubt_build.ps1`, its `-MaxParallelActions` taken from
`gentle.py headroom --per-gb 2.5 --most 8` (6). Result: Succeeded, the DLL rewritten, 337 s of which the first
makefile's engine scan was nearly all (the 8 actions took 7.4 s), peak 2.67 GB, never under 20.3 GB free. The
success test stays strict: the DLL rewritten after the start AND "Result: Succeeded", not exit 0 alone. Keep -NoUBA.
Tell a scan from a livelock by CPU and read counters (TOOLCHAIN_REGISTRY, same date).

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

