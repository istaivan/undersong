# Electron Capstone from JS — extant DPS Phaser games going Electron for Steam

**v1.2 · 2026-09-09 · born on Hidden Warmth (2026 Summer Best), for the belt.
Itch Kind=HTML ceilings fall away on the Electron/Steam payload; Valve's
limits apply there. The itch zip stays lean. How We Are Now Free is a
**self-improving loop** — partly explored each sitting, the rest deferred
and named, never dropped.**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK.md`
Game copies: `<game>/_playbooks/ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK.md`

Related: `ELECTRON_DESKTOP_PLAYBOOK` (the wrap) ·
`CONFORMING_TO_VALVE_PLAYBOOK` (Valve's sequence) ·
`STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` (what to spend the extra room on once itch caps lift) ·
`TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` (jam exe + UBT same sitting, if a kernel.c exists) ·
`AGENTIC_SESSION_HYGIENE_PLAYBOOK` (package ALONE) ·
`SPLASH_AND_CREDITS_PLAYBOOK` · `MIGRATION_BATCHING_PLAYBOOK` ·
`WEB_TO_UE5_MODERNIZATION_PLAYBOOK` (floor 3) ·
`MUSIC_CONVERSION_PLAYBOOK` (`polyitch -opus`: the exe ships unpacked Opus, the itch zips ship Ogg, masters stay; §What the first pass taught)
· `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

Reference wrap (copy, then rename): Hidden Warmth
`D:\DPS Phaser Projects\Repurpose Nine Planes To Warmth Summer Best 2026\desktop\`

---

## The one sentence

> **An extant DPS Phaser JS game already ships itch HTML. The Steam
> capstone is that same tree in Electron: unpacked 64-bit Windows
> depot, file saves under `%APPDATA%`, crash-safe boot, Standard
> Gamepad on every verb — not a second game, not a Unity rewrite,
> not the portable exe as a launcher. Itch's 1,000-file / 500 MB
> HTML ceilings do not bind that depot; Valve's SteamPipe limits do.
> The itch zip stays lean. The Electron build may blossom.**

If the sitting forks `live/`, invents a Steam-only client, or uploads
`electron-builder` portable as the depot, the sitting is wrong.

---

## Why this playbook exists (and what it is not)

`ELECTRON_DESKTOP_PLAYBOOK` is the original floor-3 note: point
Electron at `live/`, forty lines, zero game changes. That is still
the **minimum wrap**. Hidden Warmth v0.11–v0.30 proved it is not a
**Steam capstone**. Valve wants files, an unpacked folder, a pad, and
a window that is not black for ten seconds. The 40-line sample in the
desktop playbook is **720p, no preload, no saves, F12 in the packaged
exe**. Do not copy that sample onto an extant title and call it Steam.

| Playbook | Job |
|---|---|
| **This one** | Walk an **already-shipped Phaser JS** game onto Steam Electron |
| `ELECTRON_DESKTOP_PLAYBOOK` | How the wrap is shaped (IPC, sandbox, crash-safe) |
| `CONFORMING_TO_VALVE_PLAYBOOK` | Onboarding, review order, capsules, trailer, Cloud, Deck |
| `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` | Same sitting: jam portable **and** UBT of `kernel.c` |
| `MIGRATION_BATCHING_PLAYBOOK` | Directory belt. This capstone is one rung when the user says Steam |

UBT is **not** required to put a Phaser game on Steam. Offer tandem if
a `c/*.c` kernel exists. Do not block the depot on Unreal Editor.

Do **not** put this document on splash, attract, or store copy.

---

## Who this is for

Extant titles under `D:\DPS Phaser Projects` (and Unreal remaster
homes whose itch client is still JS): Riders, Clover, Faithful or
Fickle, Glacier, Penguin, Spiracle, SPEED, Anjin Bay, Occult, the
2026 jams, Hidden Warmth itself. The game already has:

- an `index.html` that boots with no server
- relative, forward-slash, case-stable paths
- vendored JS (no CDN)
- a VERSION on the title
- itch `*-itch.zip` / `*_FULL.zip` (KEEP-FOREVER)

If the game is UE5-only with no JS client, this playbook does not apply.
If the user asked for a **new** jam Windows download plus UBT, use
Tandem, then this for the Steam half.

---

## Reference implementation

Copy Hidden Warmth, do not reinvent:

| File | Why |
|---|---|
| `desktop/main.js` | Single-instance, atomic saves, quit flush, boot progress, `show: false`, F11, F12 unpackaged-only |
| `desktop/preload.js` | `contextBridge` → `window.dpsDesktop` (Hidden Warmth shipped `hwDesktop`; **do not rename that tree**) |
| `package.json` `build` | `files: ["desktop/**", "<webroot>/**"]`, `dist` portable, `dist:steam` dir, `asInvoker`, `dist-desktop/` |
| HTML `#boot-overlay` | First paint before the module |
| JS `savesystem` | `window.dpsDesktop` Promises on desktop; `localStorage` on web |

Hidden Warmth productName is `Hidden Warmth` so Auto-Cloud is
`%APPDATA%\Hidden Warmth\saves`. Match **productName** to the store
title. `appId` is `com.stoothoff.<slug>`.

---

## Tree shapes (do not invent a second root)

Electron loads **whatever itch already hosts**.

| Shape | `LIVE` in `desktop/main.js` | `package.json` `files` |
|---|---|---|
| Remaster / Riders / Hidden Warmth | `path.join(__dirname, '..', 'live')` | `"desktop/**", "live/**"` |
| Old jam, `index.html` at project root | `path.join(__dirname, '..')` | `"desktop/**", "index.html", "src/**", "assets/**", …` — **not** `node_modules` |
| Dual-path `ItchWeb/` | that folder | that folder + `desktop/**` |

Never copy the web tree into `desktop/`. Two copies drift.

`node_modules` stays out of the depot. `electron-builder` brings
Chromium. Game `devDependencies` are electron + electron-builder
**43.2.0 / 26.15.3** (verified 2026-08-01). Per-project install is
what a Steam build server wants.

---

## The sitting (this order, this host)

32 GB box. **One heavy command at a time.** Hygiene playbook owns RAM.

```text
1. Disk truth
   Highest dual zips ↔ VERSION in the title / data.js
   If they disagree, the zip wins; you are mid-ship. Finish that first.

2. Carry this playbook into <game>/_playbooks/
   Do not delete the itch HTML path.

3. Add desktop/ from Hidden Warmth
   Rename hwDesktop → dpsDesktop on NEW trees only.
   productName, appId, icon, backgroundColor, window size.

4. Graft the game (one live/ tree, branch on window.dpsDesktop)
   Boot overlay · file saves of whatever localStorage already held ·
   quit flush · taskbar progress · HUD last-saved on desktop.
   Web localStorage stays. Do not fork.

5. Input
   Standard Gamepad reaches every verb with no in-game toggle.
   Music HUD buttons tabindex="-1". Capture-phase Space on menus.
   Window 1280×720; 1280×800 if a 44px music HUD exists.

6. npm start
   Boots from the web root unmodified. Kernel readout WASM if a
   .wasm exists (file:// upgrade). F11 works. F12 only unpackaged.

7. Dual zip ALONE when VERSION moves
   python tools/package_zips.py
   KEEP-FOREVER. itch AND FULL. Desktop/ is in FULL.

8. Jam portable ALONE (if they still want an itch Windows download)
   npm run dist
   Copy the exe beside old ones. Never overwrite.

9. Steam depot ALONE
   npm run dist:steam   → dist-desktop/win-unpacked/
   That folder is the depot. Not the portable. Not NSIS.

10. Valve sequence
    CONFORMING_TO_VALVE_PLAYBOOK. Capsules, ≥5 gameplay shots,
    trailer, survey, Coming Soon. No steam_appid.txt = 480.
    steam/input/actions.vdf when AppID exists.
```

Do **not** run 7, 8, and 9 in one breath. Music catalogues make
electron-builder a RAM event (Hidden Warmth ~125 MB itch zip). After
a music drop, dual zips may ship while the wrap **lags** — **name the
lag in ROADMAP**. The sitting that uploads Steam **must** rebuild
`win-unpacked/` so the depot matches `live/`.

PowerShell is not bash. No `python -c` f-strings, no `&&`. Temp
script or `;`.

---

## Game-side grafts (minimal)

Same JS. Branch on the preload object.

```js
const desk = typeof window !== 'undefined' && window.dpsDesktop;

async function loadFile(name, fallback) {
  if (desk) {
    const raw = await desk.load(name);
    if (raw == null || raw === 'null') return fallback;
    try { return JSON.parse(raw); } catch { return fallback; }
  }
  try { return JSON.parse(localStorage.getItem(lsKey(name)) || 'null') ?? fallback; }
  catch { return fallback; }
}

async function saveFile(name, obj) {
  const json = JSON.stringify(obj);
  if (desk) return desk.save(name, json);
  try { localStorage.setItem(lsKey(name), json); } catch { /* quota */ }
  return { ok: true, at: Date.now() };
}
```

**Map every localStorage key the game already has** to a file name
(`register.json`, `scores.json`, `run.json`, `options.json`, plus
named slots). Do not invent a new schema on the way to Steam. Named
files (Riders journeys, Hidden Warmth v0.30) stay named files. The
main-process sanitiser is:

```
String(name).replace(/[^a-z0-9._-]/gi, '_')
```

Two display names that sanitise to the same file are a collision —
refuse the second. IPC is a **Promise**: flip UI `state` before
`await` or the next key is lost.

Quit: `desk.onFlush` → persist → `desk.flushed()`. Timeout 1.5 s in
main. Steam Client 2026-09-01 waits for Cloud sync of the game that
just exited; this is the game-side half.

Boot: `#boot-overlay` in HTML **before** the module. `desk.progress(n)`
drives `win.setProgressBar`. `progress(-1)` clears it.

Music `getState()`: `PAUSED` must cover pause **and** any overlay
opened from pause (naming a save). Otherwise the catalogue restarts.

### Music System — spawn cleanly in the exe (not like web JS)

Web JS fights itself: Chromium autoplay, a click-to-unlock AudioContext,
a synth drone under the catalogue, and `window.open` to Spotify inside
the same origin. An **installed Electron exe is not an iframe**. It can
own **one** HTMLAudioElement as the house Music System.

Do this on every capstone wrap (Hidden Warmth v0.31 is the reference):

1. **Before `app.ready`:**
   `app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')`
   Catalogue plays on boot. No click. No second player waiting.
2. **`asarUnpack`: `**/*.opus` (and ogg/wav/flac/mp3).** HTMLAudio cannot
   reliably play from inside `app.asar`. The exe plays the Opus twins
   from `polyitch -opus`, unpacked onto a real path. Itch zips play the
   Vorbis Ogg of the same masters and do not carry the Opus. Masters
   stay on disk. `steam-extra/` audio is in that same pass. Serve
   `.opus` as `audio/ogg` (libopus writes an Ogg page). Negate the
   masters only after every master has both twins: the file list cannot
   omit a master only when its sibling exists, and a partial bed is
   silence. The verify looks on disk for the unpacked opus and for the
   absence of the master and the ogg. The asar text does not contain
   those bytes. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first
   pass taught.
3. **One graph.** The catalogue MusicManager is music. Do **not** also
   start the geothermal oscillator bed (`audio.startBed`) while
   `window.WarmthMusic` exists. SFX keep their own gain on the same
   AudioContext. Dispatch `hw-catalogue-owns-music` when the manager
   boots so a bed that already started is stopped.
4. **Do not spawn a second Chromium.** `setWindowOpenHandler` →
   `shell.openExternal` for Spotify/SoundCloud/etc. In-exe BrowserWindow
   would play streaming audio **on top of** the catalogue.
5. **Single-instance lock** (already required). Two exes = two
   catalogues. Second launch focuses the first.
6. **Media Session** on the catalogue element so OS media keys talk to
   *this* player, not Groove Music.
7. **Quit:** `hw-music-stop` then halt (`pause` + drop `src`) **before**
   flush, so the process does not die with a dangling decoder.

Web itch HTML **keeps** the gesture unlock. Do not require a click on
desktop.

**Extra beds landed at Hidden Warmth v0.80**, and the same single `Audio()`
does play them — but two details only showed up once they existed:

- **The shuffle pool is usually a copy taken at construction.** Beds adopted
  after boot are unreachable until the pool happens to drain. Refill it
  explicitly (minus whatever is currently playing) when the manifest arrives.
- **Decide host by the same test `host.js` uses, and treat absence as normal.**
  The adoption path fetches `steam-extra/manifest.json`, returns 0 on a 404,
  and does nothing else. On the lean zip that is the whole story, and it must
  be the tested story — not just the untested happy path.

The vibe: we keep self-improving How We Are Now Free — Electron is
allowed to spawn the Music System as a first-class owner, not as a
browser tab that hopes autoplay works.

### Listen links — do not antagonize the services, do not look like a bot

The HUD may **send a player to Spotify / SoundCloud / Tidal / Amazon /
Apple**. It must not **be** those services.

Resolution (Hidden Warmth v0.33):

1. In-game audio is **only** the local catalogue copy. Never their CDN,
   never an embedded widget, never a hidden `fetch` of their API.
2. Buttons fire **only on a click**. Dim and no-op if the URL is not on
   file. Do not invent a Spotify URI from a serial.
3. Electron: OS confirm dialog ("Open in browser / Stay here") then
   `shell.openExternal`. That is the player's real browser (cookies,
   login, normal User-Agent) — not Electron's Chromium hitting their
   site as an app.
4. If the URL is `open.spotify.com/track|album|artist|playlist/ID`,
   try `spotify:type:id` first so the **installed Spotify app** takes
   it. Fall back to https. Same idea later for other native schemes if
   verified.
5. Allowlist hosts. Deny `will-navigate` off `file:`. Throttle 1.2s.
6. SoundCloud may fall back to a **verified artist profile**. Other
   services stay dark until a real page is on file.

Web itch: `target=_blank` `rel=noopener noreferrer` — still the player's
browser. Do not auto-open on track change. Do not scrape oEmbed in a loop.

This is liner notes: "also on SoundCloud." Not a pirate stream, not a
headless client.

---

## `package.json` (Steam-shaped)

```json
{
  "name": "<slug>",
  "version": "<VERSION>.0",
  "main": "desktop/main.js",
  "scripts": {
    "start": "electron .",
    "dist": "electron-builder --win portable",
    "dist:steam": "electron-builder --win dir"
  },
  "build": {
    "appId": "com.stoothoff.<slug>",
    "productName": "<Store Title>",
    "files": ["desktop/**", "live/**"],
    "directories": { "output": "dist-desktop" },
    "win": {
      "target": ["portable", "dir"],
      "icon": "live/assets/icon.png",
      "requestedExecutionLevel": "asInvoker"
    },
    "portable": {
      "artifactName": "<Slug>-v${version}-win64.exe"
    },
    "asarUnpack": ["**/*.opus", "**/*.ogg", "**/*.wav", "**/*.flac", "**/*.mp3"]
  },
  "devDependencies": {
    "electron": "^43.2.0",
    "electron-builder": "^26.15.3"
  }
}
```

`asInvoker` — do not request admin. Steam and Deck hate elevation.

---

## Itch ceilings fall away — research what Steam now lets you ship

The Kind=HTML itch zip is a **browser iframe**. Electron on Steam is an
**installed Windows app** delivered by SteamPipe. Those are different
limits. **Do not keep starving the Steam payload** of music, rooms, wasm
modules, or plates because the itch HTML zip would choke. **Do not fatten
the itch zip** just because Steam can take it. Two payloads. Additive.

Fetched 2026-09-09:

- itch HTML5 ZIP: https://itch.io/docs/creators/html5#zip-file-requirements
- SteamPipe: https://partner.steamgames.com/doc/sdk/uploading
- Steam Cloud: https://partner.steamgames.com/doc/features/cloud
- Valve 2025 Dev Talk (depots/packs): pack files ~1 MB–4 GB; ~100 000
  tiny files hurt install time

If a later Valve page disagrees, **Valve wins**. Re-fetch; do not invent.

### What itch Kind=HTML still forbids (the `-itch.zip` only)

From itch's own ZIP requirements (browser playable, Kind=HTML):

| Ceiling | itch HTML |
|---|---|
| Files after extract | **1,000** |
| Path length | **240** characters |
| Extracted total | **500 MB** |
| Any one file | **200 MB** |
| Names | UTF-8, **case-sensitive** CDN |
| Commerce | HTML5 embed is **donations**; selling needs Kind=Downloadable |
| Runtime | iframe, no Node, `file://` wasm often blocked, HTTPS for any off-site fetch |

House warn-early: **800 files / 400 MB**. That is why `polyasset convert
--pack`, atlases, and `_ARCHIVE_FULL.zip`. Those tools remain the law
for the **itch HTML** zip. They are not a reason to pack the Steam
depot into one 25 GB blob.

itch themselves: if you miss those ceilings, **distribute as
downloadable**. Electron/Steam **is** that downloadable, with Valve
hosting the bits.

### What Valve / SteamPipe actually constrain (the depot)

SteamPipe has **no** 1,000-file cap, **no** 500 MB extracted cap, **no**
200 MB single-file cap. It splits each file into ~1 MB chunks, compresses
and encrypts them, and patches by chunk. A 50 GB install is normal on
Steam. A 50 MB HTML zip is a crisis on itch.

Valve's real limits are **player-install and patch** quality, plus
Cloud (saves, not the depot):

| Topic | Valve (fetched 2026-09-09) |
|---|---|
| Depot size | No HTML-style ceiling. SteamPipe is built for multi-GB titles. |
| File count | No 1,000 cap. **~100,000 tiny files** is a known install-time footgun (2025 Dev Talk). Prefer folders of real assets or packs **1 MB–4 GB**, not 80 GB packs and not a hundred thousand 2 KB PNGs. |
| Pack files | Localize changes; do not shuffle TOC; **1–2 GB** is plenty per pack. A 25 GB pack that grows 10 bytes still rebuilds 25 GB on the client. |
| Compression | Steam already compresses chunks. Extra zip-inside-zip across asset boundaries **hurts** patches. |
| Steam Cloud (saves) | **You set** byte quota and file count per user in App Admin. `FileWrite` **100 MB** per call; **256 MB** may pick a worse storage endpoint. Many small JSON files beat one giant blob. |
| Deck / Machine | Boot must not look hung. Pad, 30 fps @ 1080p Machine floor. Not a file-count cap. |

Electron itself is Chromium plus ~180 MB before your assets. `fetch()` of
`.wasm` / house formats **works under `file://`**. That is the upgrade
itch HTML never had.

### What we are now free to put on the Electron / Steam payload

Research conclusion for DPS Phaser games. **Do these on the depot /
portable, not by blowing the Kind=HTML zip.**

1. **The rest of the music — DONE on Hidden Warmth at v0.80.** Twelve more
   beds, 82 MB, under `live/steam-extra/beds/` with a manifest naming each
   one's catalogue serial, size and SHA-256. Copied, never transcoded
   (`MUSIC_CONVERSION_PLAYBOOK`). Three things that mattered:
   **(a)** disjointness is proved by hash, not by filename — two files both
   called `bgm02.mp3` are evidence of nothing;
   **(b)** the picks come from a *sibling game's already-curated set*, not the
   raw catalogue directory, which holds commercial artists as well as the
   author's own work and whose filenames say nothing about vocals;
   **(c)** a track whose catalogue serial could not be resolved was **replaced,
   not given a guessed serial**.
   And warn the sibling tool: polyasset's catalogue refusal matched
   `music`/`soundtrack`/`ost`/`bgm` and not `beds`, so its first convert run
   after the beds landed transcoded all twelve into WAV twins inside
   `bundle.pax`. The tier exists because that weight is not supposed to
   travel.
2. **More than 1,000 files.** Loose sprites, per-chamber notes, extra
   wasm (`pkg-rust`, `pkg-zig`, `pkg-go`, `pkg-as`, clang kernel),
   polyasset house formats **unpacked** if that patches better than
   one `bundle.pax`. Still do not dump 100k two-kilobyte tiles — atlas
   or strip for **load time**, not for itch's counter.
3. **Files bigger than 200 MB.** Cutscenes, lossless banks, a cooked
   UE5 optional depot later. Prefer several 1–2 GB packs over one
   giant.
4. **Extracted tree bigger than 500 MB.** High-res plates, more
   worlds, voice if you ever add it, FULL-style docs for the
   developer branch — the **player depot** can be fat; keep
   `-itch.zip` lean.
5. **Path names itch would reject.** Still respect Windows `MAX_PATH`
   unless long-paths are on. Do not get cute.
6. **Selling.** Steam is commerce. itch HTML5 embed is donations
   unless Kind=Downloadable. The Electron wrap is how a Phaser title
   is a paid Windows product without a Unity rewrite.
7. **Offline, overlay, Auto-Cloud, Steam Input.** None of that exists
   inside itch's iframe. File saves + quit flush are the Cloud half
   (`CONFORMING_TO_VALVE_PLAYBOOK`).
8. **Wasm always.** Desktop `file://` runs the compiled kernel. Verify
   a symbol, not "the .wasm is in the folder."

### Standing split (do not collapse)

```
itch Kind=HTML  →  still 1,000 files / 500 MB / 200 MB  (lean playable)
Electron/Steam  →  Valve/SteamPipe limits                 (may blossom)
FULL zip        →  archive for the next agent             (may blossom)
```

Same `live/` **source**. Optional: a depot include-list that adds
`live/music-full/` or unpacked polyasset the itch zip omitted. Prefer
one tree with itch packaging **skipping** the fat folders
(`package_zips.py` already skips `node_modules`). Name the split in
ROADMAP. Do not fork a Steam-only `live-steam/`.

If the user has not asked for Steam, **do not** grow the tree past
itch ceilings "because Electron someday." The capstone sitting is when
the extra weight is allowed to land.

### How We Are Now Free to do More with Valve (the loop)

This is not a one-page boast. It is a **peristaltic self-improve**,
same vibe as polyitch / polyasset growing on every game they touch:
each Electron / Steam sitting **measures**, **uses one freedom or
says why not**, **appends a dated row**, and **leaves named deferrals**.
The next sitting starts from that ledger, not from chat.

Game ledger: `docs/HOW_WE_ARE_NOW_FREE.md` (off glass). Playbook
field notes stay here. Do not put this chapter on splash or store.

**Every sitting (when the user said Steam / Electron):**

```text
[ ] Count live/ files and MB. Music MB separate.
[ ] Compare to itch 1,000 / 500 MB / 200 MB and house warn 800 / 400.
[ ] Name the bind (usually music MB, sometimes file count).
[ ] Use ONE Valve-side freedom, or write why this sitting deferred it.
[ ] Fat extras go in live/steam-extra/ (itch zip skips; depot + FULL keep).
[ ] Append a row to docs/HOW_WE_ARE_NOW_FREE.md
[ ] Append a field note here if the *rule* changed, not only the tree.
```

**Explored now (Hidden Warmth 2026-09-09, v0.30 tree — first pass):**

| | Measured | Itch | SteamPipe | Verdict |
|---|---|---|---|---|
| Files | 76 | 1,000 | no cap | **not the bind** |
| Size | 120.6 MB | 500 MB | no cap | soft; **music is 117 MB of it** |
| Music | 14 mp3 | 200 MB/file none over | chunk ~1 MB | **the weight** |
| >200 MB files | 0 | forbid | allowed | unused |

So this title is not blocked by the 1,000-file HTML cap. It is blocked
by **catalogue megabytes** if more beds land in `live/assets/music/`.
Valve-side freedom that is real **today**: more disjoint Stoothoff
tracks in `live/steam-extra/` without touching Kind=HTML. Pipe wired
(`package_zips.py` skips that folder on itch; `npm run dist:steam`
still packs `live/**`). **Content copy deferred** — do not re-encode;
copy when the user asks for the extra disc.

Wasm-under-`file://`, named journey files as Cloud JSON, crash-safe
boot, Standard Gamepad — already on this tree. Those were the first
freedoms *used*, before this chapter had a name.

**Deferred, named (do not "forget until someone complains"):**

- Extra catalogue into `steam-extra/` (copy, never transcode).
  Hidden Warmth v0.34 ships the **same 14 beds** as a Valve
  soundtrack app (`steam/soundtrack/`) — that is a second Steam
  product, not extra itch weight.
- Rebuild portable / `win-unpacked/` so the depot matches current `live/`.
- Extra wasm / unpacked polyasset **only** on the depot.
- Optional UE5 content depot (1–2 GB packs, not one 25 GB pak).
- Lossless, voice, cutscenes (files > 200 MB).
- Steam Direct commerce, Steam Input API, Cloud byte/file quotas — AppID.
- Growing `live/` itself past house warn 400 MB.

The vibe going forward: **we will continue to self-improve How We Are
Now Free to do More with Valve.** A sitting that ships Steam and leaves
this ledger untouched is the suspicious one.

---

## What Steam gets vs what itch keeps

| Who | Artifact |
|---|---|
| itch HTML | `*-itch.zip` of the **same** web root |
| itch / jam Windows | portable `*-win64.exe` |
| Steam depot | `dist-desktop/win-unpacked/` |
| Next agent | `*_FULL.zip` including `desktop/` |

Steam installs. A portable is a launcher. Launchers fail Deck/Machine
unless they are fully pad-navigable. Valve recommends against
launchers. **Do not upload the portable as the depot.**

Saves: `%APPDATA%\<productName>\saves\*.json`. Auto-Cloud root
`WinAppDataRoaming`, path `<productName>/saves`, pattern `*.json`,
not `.tmp` / `.bak`. Do not cloud resolution.

Controller: Standard Gamepad, no toggle, glyphs follow last input.
`CONFORMING_TO_VALVE_PLAYBOOK` §Controller. If the extant game has
no pad, **that is the capstone graft**, not a later sitting.

Splash stays fiction + mechanics. No "now on Steam" methodology on
glass. Store copy is partner-site fields in `steam/STORE_COPY.md`.

---

## Anti-patterns

1. Copying `live/` into `desktop/`.
2. Uploading portable / NSIS as the Steam depot.
3. `nodeIntegration: true`.
4. Background throttling left on.
5. `steam_appid.txt` = 480.
6. localStorage-only on desktop ("Steam Cloud will see it").
7. Silent black window on first paint.
8. F12 in the packaged exe.
9. 720p window that clips a music HUD.
10. Music HUD buttons stealing Space / Enter.
11. `await loadSlots()` before `state = 'files'`.
12. `npm run dist` while `package_zips.py` is running.
13. Deleting old exes/zips to make room.
14. Unique UBT target on a launcher Engine (if you also tandem).
15. A Steam-only fork of the attract deck.
16. Putting Valve, Electron, or influence lists on splash.
17. Fattening the **itch HTML** zip because Steam can take it.
18. Starving the **Steam depot** of music/files because itch HTML cannot.
19. A Steam sitting that leaves `docs/HOW_WE_ARE_NOW_FREE.md` untouched.

---

## Checklist (per game)

- [ ] Highest dual zips agree with VERSION
- [ ] `desktop/main.js` + `preload.js` point at the itch web root
- [ ] `npm start` plays the **same** game
- [ ] Boot overlay on first paint; taskbar progress on desktop
- [ ] Every former localStorage blob has a file twin; atomic `.bak`
- [ ] Quit flushes; HUD can show last-saved on desktop
- [ ] Pad reaches every verb; glyphs follow last input
- [ ] Space starts/confirms; HUD `tabindex="-1"`
- [ ] F11 fullscreen; F12 unpackaged-only; single-instance
- [ ] `npm run dist:steam` → `win-unpacked/` launches
- [ ] itch HTML zip still plays in a browser
- [ ] FULL zip contains `desktop/`
- [ ] ROADMAP names wrap lag if dist was skipped
- [ ] `steam/` draft: store copy, survey, actions.vdf
- [ ] Splash unchanged except in-fiction / controls
- [ ] No Unique, no 480, no second `live/`
- [ ] Itch Kind=HTML zip still under 1,000 files / 500 MB / 200 MB per file
- [ ] Steam depot allowed to exceed those; extra music/files named in ROADMAP
- [ ] Depot is not 100k tiny files and not one 25 GB pack
- [ ] This sitting appended `docs/HOW_WE_ARE_NOW_FREE.md` (or named why not)
- [ ] Catalogue Music System plays on Electron boot without a click; no second Chromium; mp3s unpacked from asar
- [ ] Service buttons: click + OS confirm + openExternal / native app; allowlist; no scrape

---

## Agent accents (Freebuff / Claude Code)

Grok weekly limit trips. Full accents:
`TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.1 §Agent accents.

**Freebuff:** disk truth first; write `desktop/` before the Steam essay;
one artifact per sitting (zip **or** dist **or** depot); PowerShell is
not bash; if cut off, ROADMAP is the handoff.

**Claude Code:** itch **and** FULL; KEEP-FOREVER; package ALONE; do not
rebuild the portable as a courtesy after a UI patch; do not Unique; do
not open Unreal Editor to "finish" a Phaser Steam wrap.

---

## Field notes

- **2026-09-09 (Hidden Warmth):** Capstone proven. Portable = jam
  Windows download. `win-unpacked/` = Steam depot. Crash-safe boot,
  atomic files, quit flush, Standard Gamepad, music HUD Space capture,
  named (J)ourney files as Cloud files. Music-weight lag of the wrap
  after v0.26 is **named**, not a bug. 40-line Electron sample is not
  this cabinet. v1.0 of this playbook.
- **2026-09-09 (itch vs Valve limits):** Kind=HTML still 1,000 files /
  500 MB extracted / 200 MB per file / 240-char paths
  (https://itch.io/docs/creators/html5). SteamPipe has none of those
  caps; it chunks ~1 MB and patches. Valve's real advice is pack-file
  size (1–2 GB), not 100k tiny files, Cloud `FileWrite` 100 MB.
  Electron/Steam may blossom (rest of the catalogue, extra wasm,
  plates). Itch zip stays lean. v1.1.
- **2026-09-09 (How We Are Now Free — loop):** First Hidden Warmth
  measure: 76 files, 120.6 MB, 14 mp3 = 117 MB. File count is fine;
  music MB is the itch bind. `live/steam-extra/` omit-from-itch wired.
  Extra beds, dist rebuild, AppID features **deferred and named**.
  Standing vibe: keep self-improving this chapter every Steam sitting.
  Ledger: game `docs/HOW_WE_ARE_NOW_FREE.md`. v1.2.
- **2026-09-09 (Music System in the exe):** Unlike web JS, Electron
  spawns the catalogue as the sole music graph: autoplay-policy,
  asarUnpack mp3, no oscillator bed under WarmthMusic, `openExternal`
  for service URLs, Media Session, halt on quit. Web still uses a
  gesture. Hidden Warmth v0.31. Extra `steam-extra/` beds still deferred.
- **2026-09-09 (listen without looking like a bot):** Click → OS
  confirm → real browser or `spotify:` app. Allowlisted hosts. No
  in-exe player, no invented URLs, no API scrape. Hidden Warmth v0.33.
- **2026-09-09 (soundtrack app, not DLC):** Hidden Warmth v0.34. The
  Steam album is a **soundtrack app** associated with the game
  (`CONFORMING_TO_VALVE_PLAYBOOK` §Soundtrack app). Numbered MP3 zip
  is a SteamPipe upload, **not** part of `win-unpacked/` and **not**
  the itch zip. In-game beds stay `live/assets/music/`. How We Are Now
  Free: this sitting used the Valve-side freedom to sell the catalogue
  without growing Kind=HTML.

*Append a dated field note when another extant title takes this path.
Do not rewrite history.*

## WHEN THE STEAM BUILD OUTGROWS ITCH — keep the pair, move the weight

**Doctrine, 2026-09-09 (Hidden Warmth v0.42).** This playbook already says the
itch HTML zip stays lean while the Steam depot may blossom (§How We Are Now
Free, `live/steam-extra/`). The question that follows is the one a growing
project actually hits: *once the depot is ginormous, what is left of the web
game?*

The answer is not "a demo", and it is not "nothing".

> **One `live/`. Three ways of serving it. Only the ASSET WEIGHT differs.**
>
> | Served as | By | Carries |
> |---|---|---|
> | `file://` | the Electron wrap | every tier |
> | `http://127.0.0.1` | the paired testbed (`npm run web`) | every tier |
> | itch Kind=HTML zip | the packager | the **lean** tier only |

The rules (`live/src/**`) ship identically to all three. Heavy content lives in
one tier that a single accessor may fail to find, and the game carries on with
what it had. That accessor is the whole mechanism — Hidden Warmth's is
`live/src/host.js` (`fetchExtra()`, returning `null` as a normal answer).

What this buys, in order of how much it matters:

1. **The full-weight build stays testable in a browser** — the thing an
   Electron-only project loses first and misses most.
2. **The itch page keeps a playable HTML upload** *and* carries the ginormous
   build as its Windows download. Three artifacts, one page, one tree.
3. **Nobody is tempted to fork `live/`** to make the upload fit.

Full spec, including the MIME trap that makes a hand-rolled static server
silently disable every Wasm graft:
`TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.2 §The paired web testbed.

And the reason to carry the pair at all, past hosting:
§Why the twin is worth its weight — a second expression of the same rules is
what makes them checkable, which is worth its bytes even when it wins no frame.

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

- **2026-09-22 — the fourth zip.** Every Windows EXE build also writes
  `<slug>-vX_YY-win-unpacked.zip` (root folder `win-unpacked/`) to the game
  root: the Steam depot, ready for a clean upload. Full rule:
  `CONFORMING_TO_VALVE_PLAYBOOK` §The fourth zip.

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked. Before that trim, `polyitch -opus` writes the played twin: Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe, masters kept. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Verify the actual packaged EXE, its version and runtime asset/backend loading; retain every required artifact tier.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.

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

