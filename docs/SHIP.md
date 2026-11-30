# SHIP — how Undersong v0.50 leaves the building

thatgamejam #02 closes **Nov 7 2026, 23:59 PT**. Ship from the project root. Do not commit (this is not a git repo).

## The one command

```powershell
python tools/ship_release.py --version-check   # 1 s: live/src/version.js, package.json, the lock agree; which names are free
python tools/ship_release.py                   # the real ship, five artifacts in the project root
```

What it runs, in order, and stops at the first failure (fail-closed):

1. **Version check**: `live/src/version.js` (`export const VERSION = '0.50';`) = `package.json` `0.50.0` = `package-lock.json`.
   A version bump is three edits: `version.js`, `package.json` `"version"`, and the lock's two root `version` fields.
2. **Line count**: `python tools/linecount.py` rewrites the block between `<!-- LINECOUNT:START -->` and
   `<!-- LINECOUNT:END -->` in `ROADMAP.md` (the lead creates the markers). The packager refuses a stale block.
3. **electron-builder** (`--win portable dir`) **through gentle with the easy button**
   (`gentle.py run --preset encode --release`): `dist-desktop/win-unpacked/Undersong.exe` and
   `dist-desktop/undersong-v0.50.0-win64.exe`.
4. **Desktop smoke**: `dist-desktop/win-unpacked/Undersong.exe --us-smoke` (muted, throwaway profile, through gentle).
   It loads the page from `undersong://app/`, checks `window.undersongDesktop`, fetches one `.opus` (must be
   `audio/ogg`, Range must answer 206, it must decode) and proves no `.ogg` rode into the exe. Prints one `US-SMOKE {...}` line.
5. **Zips + exe copy**: `python tools/package_zips.py` through gentle (gates first, then the writes).
6. **Verify** every artifact on disk and print the table; a receipt goes to `dist-desktop/_ship_logs-v0_50/receipt.json`.

Every `GENTLE-RELEASE RAM before X GB available -> after Y GB available` line and every GENTLE verdict is echoed at the
end under "GENTLE lines": **repeat each one in chat**. A step refused because another agent's heavy job holds gentle's
lock (exit 9) retries every 30 s for up to `--lock-wait` minutes (default 30). Other agents' heavy jobs (music, voice,
art passes) take that lock often tonight: for the final ship, ask them to pause heavy work first, or start early.

Flags: `--no-exe` (the three HTML/source zips only), `--no-smoke`, `--out DIR` (a trial folder; the builder output then goes
to `DIR/dist-desktop`), `--version` and `--allow-no-index` (trial only, before the page exists), `--roadmap PATH`.

## The five artifacts

| artifact | what it holds | rules |
|---|---|---|
| `undersong-v0_50-itch.zip` | `live/` re-rooted: `index.html` at the zip root, the `.ogg` music twins, data, vendor, src | **Kind=HTML. Upload this one.** No `.opus`, no masters, no `_working/` dirs. ≤ 1000 files. Nothing loaded from a CDN. |
| `undersong-v0_50_FULL.zip` | the itch playable + authored source: `tools/*.py\|*.ps1\|*.mjs`, `docs/`, `desktop/`, the language dirs that exist (c, zig, kernels, rust/src, assembly, go, d, grain, odin, cpp, csharp, malbolge, minus build outputs and `.wasm`), `ROADMAP.md`, the seed text, `THATJAM2.MID`, `package.json` + lock | Kind=HTML (still playable), ≤ 1000 files, no `.opus`, no masters. |
| `undersong-v0_50_ARCHIVE_FULL.zip` | the full blossoming at project-relative paths: all of `live/` (both twins), the masters `JasonGraceTheme.wav` and `THATJAM2.WAV`, `_playbooks/`, tools data and logs | Uncapped, not Kind=HTML. Leaves out node_modules, dist-desktop, `dist-*`, prior zips/exes, caches (`_stage`, `target`, `zig-cache`, `__pycache__`), dot dirs. |
| `undersong-v0_50-win-unpacked.zip` | `dist-desktop/win-unpacked/` under the folder `win-unpacked/` | Has `Undersong.exe`, `resources/app.asar`, and every music `.opus` in `resources/app.asar.unpacked/live/`. No `.ogg`/`.wav`/`.mp3`. |
| `undersong-v0_50-win64.exe` | the portable exe | Copied only after its 7z payload is proven whole (header CRC, end inside the file, end CRC). A cut-off build is renamed `.partial-FAILED`, never shipped. |

**Audio split** (MUSIC_CONVERSION_PLAYBOOK §polyitch -opus): itch zips carry `.ogg`, never `.opus`; the exe carries `.opus`,
never `.ogg/.mp3/.wav/.flac` (`package.json` `build.files`). The page asks for `.opus` when `window.undersongDesktop` exists
(`live/src/music_engine.js`). So **every sound under `live/` needs both twins**: the packager's audio gate refuses a
missing one (run `polyitch -opus --path <game>` through gentle `--preset encode`).

**KEEP-FOREVER**: an artifact that already exists is never rewritten (the packager prints `KEEP-FOREVER ... exists` and
exits 2); older versions are never touched. A killed write leaves only `*.partial`. A re-ship of the same version needs
a new version number, not a delete.

## The desktop wrap

- `desktop/main.cjs`: one window 1280×800 (min 960×600), black, no menu bar, title Undersong. `live/` is served on the
  privileged `undersong://app/` scheme (standard, secure, fetch, CORS, stream), never `file://`, so ES modules, the
  importmap, JSON and `.wasm` fetches all work (ALTARCATION's proven route). `.opus` is served as `audio/ogg`, with
  `Content-Length` and byte ranges (seek/loop, real duration). Every external `http(s)` link (window.open, target=_blank,
  navigation) opens in the default browser via `shell.openExternal`; nothing else navigates away. F11 = fullscreen;
  F12 = devtools only when unpackaged; Q/Escape are the page's.
- `desktop/preload.cjs`: `window.undersongDesktop = { desktop: true, version, platform, openExternal(url), quit() }`.
- `desktop/icon.png`: 512×512 amber lantern on indigo `#0b0a14`.
- `npm start` runs it unpackaged (electron 43.8.4; electron-builder 26.18.0, ALTARCATION's working pair, from
  `package-lock.json`; the binary is extracted from `%LOCALAPPDATA%\electron\Cache` by `node node_modules/electron/install.js`).

## Trial (2026-11-07, before the page existed)

Trial ship into `_trial_ship/` (verified by re-reading every zip, 2026-11-07 18:52 PT):

| artifact | files | bytes | check |
|---|---:|---:|---|
| `undersong-v0_50-itch.zip` | 157 | 246,919,288 | `index.html` at root; 109 `.ogg`, 0 `.opus` |
| `undersong-v0_50_FULL.zip` | 200 | 247,335,150 | playable + authored source |
| `undersong-v0_50_ARCHIVE_FULL.zip` | 480 | 476,120,994 | both twins + both masters |
| `undersong-v0_50-win-unpacked.zip` | 194 | 336,221,645 | 0 `.ogg`; 109 `.opus` in `app.asar.unpacked` |
| `undersong-v0_50-win64.exe` | 1 | 287,257,218 | 7z payload whole; desktop smoke passed |

The trial receipt's `win-unpacked ok:false` was a stale pre-build count (97 `.opus` captured, 109 packed after
late twins landed); on re-read the counts agree (109 = 109). Freeze all writes to `live/` during a real ship.
