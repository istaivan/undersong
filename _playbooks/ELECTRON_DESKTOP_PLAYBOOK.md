# Electron Desktop Playbook — itch HTML → Steam-shaped desktop build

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


**Audio.** `polyitch -opus` writes the bytes. The exe plays `.opus`
(96 kbps, unpacked from the asar). Every itch zip plays the Vorbis `.ogg`
of the same masters, music and SFX both. Do not invent an Opus path for
itch. Unpack `**/*.opus`. Serve `.opus` as `audio/ogg`, because libopus writes an Ogg page. Negate the masters and the ogg under the played beds only after every master has both twins: the file list cannot say "omit the master when its sibling exists," and a partial bed is silence. The asar text does not contain unpacked audio, so the verify looks on disk for the opus and for the absence of the master and the ogg. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.

**Any DPS web game becomes a signed desktop app without changing the game.**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**
The web build stays the guaranteed deliverable; the desktop build sits beside
it, exactly as the dual-path law requires.

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\ELECTRON_DESKTOP_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\ELECTRON_DESKTOP_PLAYBOOK.md`

Related: `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` (extant Phaser JS → Steam
Electron; **use that** when walking an old title onto a depot)
· `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` · `NATIVE_WASM_3D_PLAYBOOK`
· `MULTI_ENGINE_REMASTER_PLAYBOOK` · `SPLASH_AND_CREDITS_PLAYBOOK`
· `AGENTIC_SESSION_HYGIENE_PLAYBOOK` (do not stack electron-builder with dual
  zip packaging on a RAM-tight host — same freeze class)
· `POLYGLOT_ITCH_PLAYBOOK` (polyitch — extra languages in the itch HTML zip)
· `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)
· `STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` (Steam wrap may blossom; itch zip stays lean)
· `CONFORMING_TO_VALVE_PLAYBOOK` (depot is `win-unpacked/`, not the portable)

---

## The one sentence

> **Point Electron at the SAME `live/` folder itch already hosts, add a
> forty-line main process, and `electron-builder` produces the Windows, macOS
> and Linux artifacts Steam wants — with zero changes to the game.**

If the port needs the game modified, the port is wrong.

This is **floor 3** of the house architecture. Floor 1 is the itch HTML
zip. Floor 2 is the UE5 project Douglas already makes, fed from the
same authored source. Floor 3 is later, and it is not a third art
pipeline. Doctrine: `POLYASSET_PLAYBOOK` §The three floors ·
`WEB_TO_UE5_MODERNIZATION_PLAYBOOK`.

### Polyasset + Electron

`live/polyasset/` (house formats + PNG/WAV twins + JS glue) is already
inside the folder Electron loads. Do **not**:

- copy `live/polyasset/` into `desktop/`
- run a second convert "for Steam"
- strip house formats from the EXE "to save space" without asking
  (KEEP-FOREVER / additive)

Electron is Chromium, so `fetch()` of `.doi` / `.doa` / `.wasm` works
under `file://`. The PNG/WAV twin still ships. Fail-soft is not
revoked because the desktop build is luckier.

`polyasset bridge` writes `docs/POLYASSET_ELECTRON.md` (or
`desktop/POLYASSET_ELECTRON.md` if that folder already exists) as a
reminder. It does not create `desktop/` for you. Build the wrapper
when the user says Steam / EXE, from this playbook, not as a side
effect of a format convert.

---

## Installed toolchain

```powershell
mkdir C:\Users\<you>\dev\electron-dps
cd C:\Users\<you>\dev\electron-dps
npm init -y
npm install --save-dev electron electron-builder
```

Verified 2026-08-01: **electron 43.2.0**, **electron-builder 26.15.3**.

Keep one shared install and copy the two files below per game, or install
per-project — either works. The shared install is faster; a per-project
`devDependency` is what a Steam build server will want.

---

## The two files

### `desktop/main.js`

```js
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

// the game folder is the one itch already hosts, untouched
const LIVE = path.join(__dirname, '..', 'live');

function createWindow () {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    backgroundColor: '#05070d',
    autoHideMenuBar: true,
    webPreferences: {
      // the game is local and trusted; it needs no Node and must not have it
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      backgroundThrottling: false   // a racer must not be throttled unfocused
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(LIVE, 'index.html'));

  // F11 fullscreen, F12 devtools — what everyone expects
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12') win.webContents.toggleDevTools();
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
```

### `package.json` (build section)

```json
{
  "name": "glacier-aid-call",
  "version": "0.78.0",
  "main": "desktop/main.js",
  "scripts": {
    "start": "electron .",
    "dist": "electron-builder"
  },
  "build": {
    "appId": "com.stoothoff.glacieraidcall",
    "productName": "Glacier Aid Call",
    "files": ["desktop/**", "live/**"],
    "win": { "target": ["nsis", "zip"] },
    "mac": { "target": ["dmg", "zip"], "category": "public.app-category.games" },
    "linux": { "target": ["AppImage", "tar.gz"], "category": "Game" }
  }
}
```

`npm start` runs it. `npm run dist` produces the installers.

---

## Why this is nearly free for DPS games

Every rule the itch ship already follows is exactly what Electron needs:

| itch rule | Why Electron benefits |
|---|---|
| No CDN — vendor Three.js, fonts, everything | Electron has no network guarantee either. Already solved. |
| Relative, forward-slash, case-stable paths | `file://` is stricter than a web server. Already solved. |
| `index.html` boots with no server | Electron loads a file URL. Already solved. |
| WASM fetched relative | Works under `file://` in Electron because it is Chromium, not a bare browser. **This is a genuine upgrade over itch** — the JS twin fallback stops being needed. |
| localStorage high scores | Persists per-app automatically. |

**The one real gotcha:** a bare browser opening `file://index.html` cannot
`fetch()` the `.wasm`, which is why the DPS kernel pattern always ships a JS
twin. Electron *can*, so the desktop build runs the compiled kernel always.
Verify with the kernel's source readout on the boot screen — it should say
WASM, not TWIN.

---

## Steam

**Full rule:** `CONFORMING_TO_VALVE_PLAYBOOK` (Hidden Warmth v0.11).

1. **Depot = the unpacked build**, not the installer. `electron-builder`'s
   `--dir` / `npm run dist:steam` output (`win-unpacked/`) is what you upload.
   The portable exe is the jam/itch download only.
2. **Saves are files** under `%APPDATA%\<Product>\saves` so Steam Auto-Cloud
   can sync them. `localStorage` is the web fallback, not a Cloud path.
3. **Do not ship `steam_appid.txt` = 480** (SpaceWar). No Steamworks SDK
   until a real AppID exists. Overlay still usually works; achievements wait.
4. **Controller:** Standard Gamepad must reach every verb; glyphs follow
   last input. Upload `steam/input/actions.vdf` as the default config.
5. **Capsules:** title + art only. Library hero has no words.
   https://partner.steamgames.com/doc/store/assets/rules
6. **Size:** Electron is ~180 MB before your assets. **Itch Kind=HTML
   ceilings (1,000 files / 500 MB / 200 MB per file) do not apply to
   the Steam depot.** SteamPipe has no those caps; Valve's advice is
   pack-file size and not 100k tiny files. Keep `-itch.zip` lean;
   let the Electron payload grow. Full split:
   `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` §Itch ceilings fall away.
7. **Credits** stay the short dry splash. Do not write a second Steam essay
   on glass. (`SPLASH_AND_CREDITS_PLAYBOOK`)
8. **Crash-safe Windows** (Hidden Warmth v0.21): boot bar on first paint,
   taskbar progress, atomic fsync + `.bak` saves, flush on quit, SAVED
   heartbeat on the HUD. Web may keep a lighter overlay. Same `live/`
   tree; branch on `window.hwDesktop`. Full rule below.
9. **Valve-conformity** (store review, trailer, ≥5 gameplay shots, AI
   survey, Coming Soon, Machine Verified) is not this playbook. It is
   `CONFORMING_TO_VALVE_PLAYBOOK` v1.2. Electron wraps `live/`; Valve
   accepts the wrap only if that playbook's sequence is followed.

---

## Crash-safe Windows / Steam / Electron

A web tab can sit on `localStorage` and a spinner. A Windows exe that
paints black for ten seconds looks like a hung process — Steam/Deck
reviewers and paying players treat that as a crash. **Emphasis is on
the desktop path.** The game stays one `live/` folder.

1. **Boot progress on first paint.** `#boot-overlay` in `index.html` is
   in the HTML before the module loads. `window.hwBoot.set(pct, msg)`
   drives the bar. Electron `show: false` until `ready-to-show`. Desktop
   also drives the Windows taskbar: `win.setProgressBar` via
   `hwDesktop.progress`.
2. **Atomic disk saves.** Write `.tmp`, `fsync`, rotate the previous
   file to `.bak`, rename. Load tries main then `.bak`. Path remains
   `%APPDATA%\<Product>\saves` so Steam Auto-Cloud still works.
3. **Flush on quit.** `before-quit` sends `hw-flush`; the renderer
   persists the run and acks `hw-flushed`. Timeout 1.5s so a hung
   renderer cannot trap the process.
4. **Heartbeat on glass.** HUD shows `SAVED` / `saved Ns ago` on
   desktop so a later crash does not look like the last descent vanished.
   Persist on drop, room enter, wake, pause, every 6s, and when the
   window hides.
5. **Web stays light.** Same overlay, no taskbar, `localStorage` is
   the fallback. Do not fork the game.

---

## Anti-patterns

1. **Copying `live/` into `desktop/`.** Point at the one folder. Two copies
   drift, and the drift is always discovered at ship time. Same rule for
   `live/polyasset/` — do not fork the twins.
2. **`nodeIntegration: true`.** The game does not need Node, and enabling it
   turns any injected string into arbitrary code. Keep the sandbox.
3. **Letting Chromium throttle the background.** `backgroundThrottling: false`
   or an unfocused racer runs at 1 fps and the physics clamps eat it.
4. **Shipping the installer as the Steam depot.** Steam installs; your NSIS
   should not.
5. **Forking the game for desktop.** If a feature needs to differ, branch on a
   runtime flag inside the one codebase.
6. **Silent boot on Windows.** A black window for seconds *is* a crash as
   far as the player is concerned. First paint must be a progress bar.

---

## Checklist

- [ ] `npm start` boots the game from `live/` unmodified
- [ ] Kernel readout says **WASM** (not TWIN) — the `file://` upgrade works
- [ ] F11 fullscreen, window is 16:9 and resizable
- [ ] `npm run dist` produces win/mac/linux artifacts
- [ ] The itch HTML zip still ships and still verifies — **additive**
- [ ] Credits page identical across both paths
- [ ] Boot overlay visible on first paint; Windows taskbar progress on desktop
- [ ] Saves are atomic (`.tmp` + fsync + `.bak`); HUD shows last-saved
- [ ] Quit flushes the run before the process dies

---

## Field notes

- **2026-08-01 (Glacier Aid Call):** Installed electron 43.2.0 and
  electron-builder 26.15.3. The port genuinely required nothing from the game —
  every constraint the itch ship already met (vendored deps, relative paths, no
  server) is precisely what Electron wants. The one meaningful difference is
  that `fetch()` on a local `.wasm` works, so the desktop build runs compiled C
  where the bare-browser build may fall back to the twin.
- **2026-09-09 (Hidden Warmth v0.21):** Windows/Steam/Electron gets crash-safe
  emphasis the web path does not need as badly. Boot bar on first paint,
  taskbar `setProgressBar`, atomic fsync + `.bak`, quit flush, SAVED
  heartbeat. Same `live/` tree; `window.hwDesktop` is the branch. A black
  window is a crash as far as a Windows player is concerned.
- **2026-09-09:** Valve-conformity (review sequence, trailer, gameplay
  shots, AI survey, Machine Verified) lives in
  `CONFORMING_TO_VALVE_PLAYBOOK` v1.2. This playbook wraps `live/`;
  that one is what Valve accepts.
- **2026-09-09 (Hidden Warmth v0.26–v0.30 — facts the 40-line template
  does not contain).** Copying `desktop/main.js` from this playbook's
  original sample will ship a **wrong** Windows build for any cabinet
  with a music HUD or named files. The live Hidden Warmth wrap is the
  reference, not the sample:
  - Window **1280×800** (`minHeight` 540), not 720 — `#music-hud` is 44px.
  - `preload.js` + `contextIsolation` + `sandbox` + `hwDesktop` IPC.
    Save/load/flush/progress are **Promises**. Flip UI `state` before
    `await` or the next key is lost.
  - Filename sanitiser `[^a-z0-9._-]` → `_`. Named journeys:
    `journeys.json` + `journey-<safe>.json` beside `run.json`. Collision
    and a fourth slot are refused. `run.json` is crash insurance, not
    title-J continue.
  - Single-instance lock. `show: false` until `ready-to-show`. F12 only
    when `!app.isPackaged`. F11 fullscreen stays.
  - HUD buttons `tabindex="-1"`. Capture-phase Space on menus. Music
    `getState()` returns `PAUSED` during pause-elevate naming or the
    bed restarts.
  - **Music-weight:** ~125 MB itch zip. `npm run dist` is a RAM event.
    After v0.26 the portable / `win-unpacked/` **lag** `live/` on
    purpose. Dual zips are the ship. Rebuild the wrap in a **named**
    sitting, alone, and KEEP-FOREVER copy the exe beside old ones.
  - PowerShell: no `python -c` f-strings, no `&&`. Temp script or `;`.
  - Agent accents (Freebuff writes the plan and misses the file;
    Claude Code ships itch-only and stacks dist+zip): 
    `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.1 §Agent accents.
- **2026-09-09 (Music System vs the exe):** The catalogue player must
  spawn as the **only** music graph in Electron. Web JS needs a click
  and often runs a synth bed under HTMLAudio. The exe: autoplay-policy
  before ready; unpack mp3 from asar; skip `startBed` when
  `WarmthMusic` exists; `openExternal` for service links (no second
  Chromium audio); Media Session; halt on quit. Capstone
  `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` §Music System. Hidden Warmth
  v0.31.

---

*Append a dated field note when you improve the process. Do not rewrite
history.*

---

## Reference photographs → 3D geometry

If you are handed a folder of reference JPEGs, read
**`JPEG_TO_3D_PLAYBOOK.md`** before modelling anything from them.

Three things in it save the most time:

1. **Claude can read images directly.** Do not build a relay or a
   describe-it-to-me workaround; hand over the JPEG.
2. **Look at the picture before modelling, not after.** A verbal description
   produced a "backward 4" utility pole that was wrong in three ways at once;
   one glance at the photograph found all three.
3. **Capture observations as PARAMETERS of an existing builder**, never as a
   baked mesh. One photograph upgraded ten pole designs that way.

And write the harness assertion in the same sitting as the fix — on this
project that immediately caught four further defects in code written minutes
earlier.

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

## FIELD NOTE — THE WRAP IS A PHOTOGRAPH (Hidden Warmth v0.38–v0.42, 2026-09-09)

**Build it last, and prove it.** `electron-builder` exiting 0 means a wrap was
produced, not that it contains the change you just made. A stale wrap has the
same name, the same icon and nearly the same byte count as a current one.

After every `npm run dist`, grep the packaged asar before copying anything:

```
python tools/verify_exe.py 0.38 beasts.js edgeOpen ROSTER "Career bank"
```

It reads `dist-desktop/win-unpacked/resources/app.asar` for
`export const VERSION = '<v>'` plus a marker or two from the sitting's actual
work, and asserts the portable and the KEEP-FOREVER copy both exist. Run it
**before** the copy — an exe that is wrong is easier to not-copy than to
un-copy.

**The wrap is downstream of the other tools.** Anything that edits
`live/index.html` — notably `polyitch build --graft` — changes what the exe
contains. Sequence a mixed sitting as **polyitch → polyasset → zips → dist**,
each alone, so the photograph is taken after the subject has stopped moving.

**And the wrap is upstream of them, too.** Once `dist-desktop/` exists, any
tool that walks the game tree will see it. polyasset's `detect` counted the
wrap's 58 Chromium `*.pak` locale files as id-era Quake PAKs until the tool
was taught to skip packaging output and sniff the extension. If you add a
tool to this pipeline, give it that skip list on day one.
`POLYASSET_PLAYBOOK` §A build product is never authored art.

**A browser pair is not optional overhead.** The exe cannot be imported,
diffed, or stepped through headlessly. The paired `live/` can: Hidden Warmth's
navigation bug — the rider could not physically cross a chamber mouth, through
nine shipped versions — was found by importing `live/src/game.js` into Node
against a stub canvas, and confirmed as pre-existing by unzipping the last
shipped itch build and running the same trace. Neither move exists in an
Electron-only project. `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.2 §The paired
web testbed · §Why the twin is worth its weight.

## 2026-09-19 -- two Electron lessons from Faithful or Fickle 12.20

* **Never let a disk wait land on the main thread.** `ipcMain.handle` callers
  that do `openSync/writeSync/fsyncSync/renameSync` are fine at one write
  per event and catastrophic in a burst; the main process is also the
  window's compositor host on Windows, so a blocked main thread is a frozen
  frame in the renderer. Use `fs.promises` with a per-file chain
  (open -> writeFile -> sync -> close -> rm .bak -> rename -> rename) and
  coalesce on the renderer side (trailing debounce per key, skip unchanged,
  flush on `pagehide` and on the host's flush request, then acknowledge so
  quit is immediate).
* **`protocol.handle` + `net.fetch(file:)` reads asar-packed files through
  JavaScript.** Loose files are zero-copy in the network service; packed
  ones are pumped by the main process. Anything re-fetched during play must
  be either cached in the page or `asarUnpack`ed -- and a per-frame
  `createPattern`/canvas allocation is the kind of thing that hides a
  re-fetch pattern behind a raster cost.


## 2026-09-19 — Riders v7.80: soak from SOURCE before you build the exe

- `perf_soak.mjs --exe <any electron.exe> --app <project dir>` runs the
  unpackaged tree under another project's Electron binary (Glacier's
  `node_modules/electron/dist/electron.exe`). Forty seconds: mean frame,
  long-frame count, heap sawtooth, persistence writes, a screenshot, and a
  `Runtime.evaluate` of `window.__steamExtra` to prove the heavy tier
  manifest really loaded (planes 27 / mounts 74 / beasts 12 / beds 26) and
  that `planeBackdropImg().src` is the plate. Do this BEFORE `electron-builder`,
  which is a RAM event and takes minutes; a bad manifest is a ten-second fix
  from source.
- **Absence is a normal answer, so test presence explicitly.** A heavy tier
  that fails to load looks exactly like the lean build. The probe must ask
  for the count, not for "no errors".

- **2026-09-22 — the fourth zip.** Every Windows EXE build also writes
  `<slug>-vX_YY-win-unpacked.zip` (root folder `win-unpacked/`) to the game
  root: the Steam depot, ready for a clean upload. Full rule:
  `CONFORMING_TO_VALVE_PLAYBOOK` §The fourth zip.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Verify the actual packaged EXE, its version and runtime asset/backend loading; retain every required artifact tier.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.


## 2026-10-13 — Riders v8.72: the cut-off exe, and how to know a portable build is whole

**What happened.** The first v8.72 `npm run dist` died inside electron-builder's
portable step: a child process exited with an error (the stack's tail survived;
its message did not). The portable exe it left was **448 MB** where every other
release is **530 MB**. The command was
`npm run dist 2>&1 | tail -2 && verify_asar && copy && package_steam_depot` —
and **a pipeline's exit status is the LAST command's**, so `tail` returned 0,
the `&&` chain ran on, the asar check passed (it reads `win-unpacked`, which
was fine), and the depot script copied the cut-off exe to the root under the
release name. Nobody would have known until a player's download failed to run.

**What it was NOT.** The agent's first guess was the antivirus (commands were
hanging, files were huge). Douglas asked whether that was real. Checked,
read-only: `Get-MpThreatDetection` / `Get-MpThreat` — nothing; the
`Microsoft-Windows-Windows Defender/Operational` log since the build — only the
routine 1150/1151 status events, no 1116/1117 detection, no 1123/1124
controlled-folder block. **It was not Defender.** The rebuild, with the log
written whole to a file, came out at 530.4 MB and exit 0. The first death's
cause is unknown. Say *unknown*; do not promote a guess to a cause.

**How to know a portable exe is whole** (`tools/check_portable.py`, Riders):
an electron-builder portable exe is an NSIS stub carrying the app as ONE 7z
archive; the 7z start header is CRC-signed and records where the archive's end
header lies. Whole = that header found, its CRC good, the end INSIDE the file,
the end header's own CRC good. Measured: v8.70/71/72 whole; the cut-off file's
archive ends **82 MB past** the end of the file. **Do not** check against
`dist-desktop/*.nsis.7z`: electron-builder deletes that payload after a
SUCCESSFUL build — it is only lying around when the build failed.

**The rules, from now on.**
1. **Never pipe a build into `tail`/`head`/`grep` in a `&&` chain.** Write the
   whole log to a file (`npm run dist > _out/dist-<ver>.log 2>&1`) and test the
   exit code (`echo EXIT $?`), or `set -o pipefail`. A build's failure message
   is the one line you will want and the one `tail -2` throws away.
2. **Check the exe itself before it gets a release name**:
   `python tools/check_portable.py dist-desktop/<exe>`. Riders'
   `package_steam_depot.py` now refuses to copy an exe that fails it.
3. **The probe of the PORTABLE exe prints nothing — that is normal.** The NSIS
   wrapper does not forward the app's stdout (v8.71's known-good portable is
   silent too). Probe `dist-desktop/win-unpacked/<app>.exe` for the version;
   check the portable with rule 2.
4. **Build alone.** Don't run heavy reads, harness batteries or other builds
   against the same disk while electron-builder wraps 500 MB; it is the one
   step that has died, and contention is the cheapest suspect to remove.
5. **A failed build is renamed, never deleted, never shipped**:
   `<exe>.partial-FAILED` (KEEP-FOREVER still holds — the bytes are evidence).
   The rebuild then takes the release name.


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


<!-- DPS:AGENT-USERDATA:2026-10-20 -->
## Agent runs get a throwaway userData (2026-10-20, Riders of the Nine Planes v11.33)

A screenshot run, a smoke probe or any agent-driven launch of the desktop app is
**not a player**. In Riders, `tools/plate_shots.mjs` launched Electron against
the real `app.getPath('userData')`, so a scripted fall wrote test rows into the
author's real Hall of Fame and rewrote two other saves. Rewriting the author's
save files back is the author's call, not an agent's, so the damage outlived the
session. Rule: in `desktop/main.js`, before anything derives a path from
`userData` (the saves dir, the `persist:` partition), do:

```js
if (PROBE || SHOTS || SHOTS_SCRIPT) {
  app.setPath('userData', path.join(require('os').tmpdir(), `<game>-agent-userdata-${process.pid}`));
}
```

Prove it the way Riders did: note the mtime of a real save, run a full shot
session, and confirm nothing in the real saves folder changed. For a game
without this guard, add it before the first agent screenshot session.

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

## A 2025 Rosebud export's first exe — It's Time To Get Catty! v2.55–v2.64 (`Rosebud Cat Blaster 2025-06-27`), 2026-10-29

<!-- DPS:CATTY-V264:2026-10-29 -->
What was wrong before: the game had never had an exe, and it loaded Phaser 3.55 from Google's CDN,
fonts from Google Fonts, and every sprite and sound from play.rosebud.ai — an offline wrap would paint
black.

- **Vendor first, with the sequel's tool.** Cat Blaster II's `tools/vendor_offline.py` fitted with three
  edits (sources = `index.html` + `main.js`; Phaser 3.55's classic `phaser.min.js`, no ESM shim; the
  music backend's hosted-mp3 fallback deliberately not a source). 64 assets, byte-identical, SHA-256
  manifest, `--check` → OFFLINE OK. A URL built in a template string (`${hosted}`) is invisible to the
  tool — spell runtime URLs as literals.
- **Wrap = Cat Blaster II's, pared down:** privileged `catty://` scheme (Phaser's loader uses XHR, which
  Chromium refuses between `file://` URLs), `.opus` served as `audio/ogg` and unpacked from the asar,
  single instance, F11, probe mode (muted, offscreen, network refused, throwaway ASCII userData). The
  page learns it is on desktop from `window.dpsDesktop` and asks for `.opus`.
- **First paint is a progress bar** (`#boot-overlay` driven by Phaser's loader `progress`), shared with
  the web build.
- **The first build OOM'd in electron-builder's icon tool** ("JavaScript heap out of memory" in
  `icon-tool.js`, PNG→ICO) because the job tree had already reached gentle's 8 GB ship cap while
  downloading and extracting the Electron runtime. Fix: ship a ready multi-size `desktop/icon.ico`
  (16–256 px, Pillow) and point `win.icon` at it; the rebuild peaked at 1.49 GB.
- **electron-builder's dependency step runs `npm install`** against the game's `package.json`, so the
  first build leaves a per-project `node_modules` (969 MB here). Allowed (shared or per-project both
  work); every zip excludes it.
- **Probe output and gentle:** an Electron main process's `stdout` did not reach gentle's console; run
  the probe with `--log <file>` and grep `PROBE` there. Probe the packaged `win-unpacked` exe, not just
  the dev wrap — `packaged: true` and the version string prove the asar is current.

## Vendoring fonts: Google drops what it does not have — It's Time To Get Catty! v2.66 (`Rosebud Cat Blaster 2025-06-27`), 2026-10-30

<!-- DPS:CATTY-V266:2026-10-30 -->
What was wrong before: the offline vendoring of a 2025 game requested four families and got two.
Google Fonts' CSS API **silently omits** a family it cannot serve: `UnifrakturCook` exists only at
weight **700** (ask for `UnifrakturCook:wght@700`), and the "Noto Sans Music" the code named is published
as `Noto Music`. The exe and itch build both rendered Extend! in a fallback serif, and the WebFont loader
sat out its timeout (~3 s) before the HUD. `vendor_offline.py` now asks for the real names and weights,
aliases to the names the code uses, and **fails if any family comes back without a face**. The exe stays
the normal flavour (Copy-URL buttons shown); the NP zip is for portals.

<!-- DPS:CATTY-V542:2026-11-01 -->
From Catty v5.42 the exe is also **ad-free by construction**. It is not a Y8 build, so `package.json`
`build.files` excludes the NP-only ad module (`"!live/<game>-y8-ads.js"`), the ship scans
`win-unpacked/resources/app.asar` for the module and the ad API (`showAd(`, `adBreakDone`,
`beforeReward`, the Y8 CDN URL), and the probe receipt carries `ads: false`. Doctrine:
`Y8_COMPLIANCE_PLAYBOOK` §Ads ride only in the NP zip.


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


## 2026-11-06 — LEARNED ON ALTARCATION'S JAM NIGHT: the portable exe and memory
- The PORTABLE exe unpacks ~0.4 GB to temp and runs the game as a child whose stdout nobody captures: judge its smoke
  by exit code (and press gentle's button first: it peaks ~4.3 GB); judge the unpacked exe by its AK-SMOKE line.
- A desktop game trims only ITSELF (e.g. on minimize or a long pause); it never touches other processes. See
  STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK (same date) for the memory diet.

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

