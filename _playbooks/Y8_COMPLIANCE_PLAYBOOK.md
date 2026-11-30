# Y8 compliance playbook — every DPS Phaser game

**Canonical copy:** `D:\DPS Phaser Projects\Y8_COMPLIANCE_PLAYBOOK.md`
**This game's copy:** `_playbooks/Y8_COMPLIANCE_PLAYBOOK.md`
**Per version, per game:** `Y8 SDK STEPS - <Title> v<version>.txt` at the repo root.

An agent that has read this file does not re-derive Y8 from memory. The pages below are the
authority. When they disagree with this playbook, the page wins and this file is updated in the
same session.

Primary: <https://docs.y8.com/studio/game-requirements/>
SDK map: <https://docs.y8.com/>
Ads: <https://docs.y8.com/sdk/advertising/> and <https://docs.y8.com/sdk/ad-placement-guidelines/>
Init: <https://docs.y8.com/sdk/intro/>
Best practices: <https://docs.y8.com/best-practices/>
Portal: <https://docs.y8.com/studio/overview/>
Media: <https://docs.y8.com/studio/media/>

## Catchall — App ID and Game ID

Read this before a new DPS game, a refurb of an old one, or any zip.

The portal issues two strings. They live in **one source file** and that file is copied into **every** zip. A later agent does not re-paste them into HTML, does not keep a second copy, and does not blank the file because "itch does not use Y8".

| What | Where |
| --- | --- |
| File | `live/<slug>-y8-ids.js`, beside `live/<slug>-build.js` |
| Global | `window.<SLUG>_Y8_IDS` — same token as `<SLUG>_BUILD` |
| Fields | `appId`, `gameId`, then `leaderboards` and `achievements` |
| Who calls them | `<slug>-y8.js`, and only when `noPromo` is true |
| Itch / exe | The file is in the zip. The CDN script is not. Nothing calls the SDK. The ad module `<slug>-y8-ads.js` is **not** in the zip or the exe. |
| Y8 NP zip | Same file, unchanged. The packager flips the build flags, adds the CDN script, and adds `<slug>-y8-ads.js` with its tag (§Ads ride only in the NP zip). |

Until the portal has issued them, both strings may be `''` and the NP build still plays. The moment they exist, they stay. The packager reads the source file and opens it again inside the itch zip, the NP zip, the FULL zip, and the archive. Empty or missing strings abort the pack.

Do not store them in `index.html`, an env var, a zip-only override, or the steps file alone. The steps file names the file. The file holds the strings.

First use: It's Time To Get Catty! — `live/catty-y8-ids.js`, `window.CATTY_Y8_IDS`, App ID `6ae41e8d10ebf5837d800a2f`, Game ID `290301`.

### Refurbishing an existing DPS game

1. Add `live/<slug>-build.js` with `noPromo: false` and `noTestControls: false` if it is not there.
2. Add `live/<slug>-y8-ids.js` on the table above. Fill `appId` and `gameId` when the portal shows them, then leave them.
3. Add `live/<slug>-y8.js`. It no-ops unless `noPromo` is true and both strings are set. Pause only inside `beforeAd`.
3a. Put every ad break in `live/<slug>-y8-ads.js` (NP zip only, never in `index.html`); see §Ads ride only in the NP zip.
4. Load build, then ids, then the bridge from `index.html`. Do not put the CDN script in that source file.
5. Point the packager at that ids file. It must refuse every zip that does not still contain both strings.
6. Write `Y8 SDK STEPS - <Title> v<version>.txt` for that game and that version.

## Two builds, one tree

| Flavour | Who gets it | Music URL buttons | Test keys | Y8 SDK script |
| --- | --- | --- | --- | --- |
| Normal | itch.io, Game Jolt, the exe | On the glass | On, in the dev build's command list | Not in the HTML |
| NP (no promo) | Y8, and any portal that forbids in-game links | Hidden, not deleted | Off, and dropped from every command list | In `<head>` of the NP zip only |

Y8 **advertising** is narrower than NP's flags: the ad module and the CDN tag go into the Y8 NP zip only, never into itch, Game Jolt or the exe. See §Ads ride only in the NP zip.

`live/<game>-build.js` ships `{ noPromo: false, noTestControls: false }`. The packager flips both
to true inside the NP zip and refuses to run if the source file does not say `false`. The in-fiction
song title stays on both. Itch must still boot and play with no account, no CDN, and no Y8 call.


## Ads ride only in the NP zip

<!-- DPS:CATTY-V542:2026-11-01 -->
Douglas, 2026-11-01: "the NP's fix contains the advertisements, whereas ordinary itch shouldn't have
Y8's advertising at all, and the windows executable doesn't pertain to Y8 either so should also not
have the ads... roll the advertising contrast for Y8's NP builds into the general process playbooks."

Advertising is a **file**, not a flag. A flag that turns ad code off still ships that code to itch,
Game Jolt and the desktop exe. So the ad breaks live in their own module and only the NP zip gets it.

| Piece | Normal (itch.io, Game Jolt, exe, `live/` itself) | NP (Y8) |
| --- | --- | --- |
| `live/<slug>-y8-ids.js` | in the zip (the ids rule above) | in the zip |
| `live/<slug>-y8.js` (sign-in, boards, saves, achievements, protection, locale) | in the zip, silent (`noPromo` false, no CDN) | in the zip, live |
| `live/<slug>-y8-ads.js` (every `showAd` call) | **absent**: packager `exclude`, electron-builder `"!live/<slug>-y8-ads.js"` | present, loaded **before** `<slug>-y8.js` |
| `cdn.y8.com/minimal-sdk/2-0/y8.min.js` tag | absent | in `<head>` |
| Ad UI (Play break, NEXT button, rewarded button) | never created | created by the ad module |

- `live/index.html` loads **neither** the ad module nor the CDN script. The packager's NP override adds
  both tags, and it refuses to pack if the source `index.html` already names either one.
- The game code keeps **neutral hooks** only: `if (window.<SLUG>_ADS?.on?.()) <SLUG>_ADS.sector(this, go); else go();`.
  The ad module drives game methods (`cattyBreakHooks`, `continueRun`); the game never calls `showAd`.
- `<slug>-y8.js` passes the SDK its ad config (`gameId`, `preloadAdBreaks`, `sound`) **only when the ad
  module is present**, so a build without it never even initialises Y8 ads.
- **Prove it on every ship.** Packager: `assert_no_ads(itch)` scans the itch zip's own code for
  `showAd(`, `adBreakDone`, `beforeReward` and the CDN URL (and the module name in HTML), and
  `assert_np_ads(np)` checks the NP zip has the module and both tags in order. Ship: `verify_zip`
  repeats those checks, `assert_exe_has_no_ads` scans `app.asar`, and the desktop probe reports
  `ads: false`. Smoke: `adPlacement` (module and tags present exactly when `noPromo` is true).
- FULL / ARCHIVE_FULL are source archives of the whole tree, so they keep the module's **source**.
  Their `live/index.html` never loads it.

First use: It's Time To Get Catty! v5.42 (`live/catty-y8-ads.js`, `window.CATTY_ADS`).

### The SDK's timing, as the code really behaves (y8.min.js 2.18.0, read 2026-11-01)

- `showAd()` **resolves when the break is requested**, before any ad shows. Never treat the resolved
  promise as "break over" and never chain the next scene onto it. (Catty v4.86–v5.30 did: Play
  started the run under the ad, and NEXT advanced the wave before the ad appeared.)
- The break is over when **`adBreakDone(info)`** fires. `afterAd` also fires if an ad really played.
  A frequency-capped or empty break fires `adBreakDone` alone (no `beforeAd`, no `afterAd`).
- If an ad blocker stops Google's script, **no callback ever comes**. Keep a watchdog (Catty: 5 s
  after `showAd()` resolves, 12 s while it is still pending) and let the game go on.
- `init(app, adConfig)` warms the ad system immediately, so the first break normally needs no wait.
- `beforeAd` can arrive after the watchdog has let the game go on. The pause hook must pick
  **whatever scene is in front at that moment**, not the scene that asked. A rewarded offer that
  arrives late is not started.
- A scene paused for the break keeps its clock frozen. Its `time.now` jumps forward on the next step,
  so anything timed right after resume (a continue's grace) counts from the live loop time
  (`game.loop.now`).
- **Arm** every ad button: ignore input for ~650 ms after it appears, and accept only a press that
  *began* on it. Touch players steer by dragging, so a finger is already down when the button appears.
- Test with a fake SDK that **keeps this contract** (promise first, callbacks later). A fake that
  calls `beforeAd`/`afterAd` inside `showAd()` hides exactly the bugs above.

## Game-requirements checklist

- [ ] Finished game, real opposition, more than one place to fight. A tint swap on one enemy is not a sector.
- [ ] Loads, holds a steady frame, no debug draw.
- [ ] Keyboard and touch both work. Menus fit an 800-wide layout scaled with `Phaser.Scale.FIT`. Y8 has turned a game away for a fixed 1280-wide stage (Ken Cobra, Y8 forum, 2025-02-21: max about 960 unless it is responsive).
- [ ] Progress that matters is saved on this machine (high scores, furthest sector). A failed write does not freeze the screen.
- [ ] NP build has no debug menu and no test keys.
- [ ] `document.visibilitychange` (`document.hidden`) and `window` `blur` pause play and mute audio. Return restores play and restores the mute the player already had.
- [ ] Arrow, space, page up, and page down do not scroll the browser. `overflow: hidden` and `touch-action: none` stay.
- [ ] Guest play. No login wall. No external account.
- [ ] No outbound link, redirect, store badge, or third-party ad in the NP build.
- [ ] Playable with the SDK blocked and with an ad blocker. A skipped or capped break must not leave the game paused.
- [ ] No download and no payment to keep playing.
- [ ] Attract or intro can be skipped with one key or one tap.
- [ ] English is the language. If the site locale is something else, stay in English until that language really exists.
- [ ] Attract copy is the game (sectors, jobs, controls). No methodology on the glass. See `SPLASH_AND_CREDITS_PLAYBOOK`.

## What the SDK pages actually ask for

Do these. Skip the rest until a page requires them.

1. **JavaScript SDK, once, NP zip only.** `https://cdn.y8.com/minimal-sdk/2-0/y8.min.js` async in `<head>`. Wait for `y8sdk.ready`, then `y8.sdk()`, and still call `y8.emitReadyEvent()` because the script is async. Init once. App ID always. Game ID when the game shows ads.
2. **`autoLogin: true`.** Returning Y8 players are recognized. Guests still play. Manual sign-in is `y8Sdk.login()`, and it is the first call in the click handler. Anything awaited before it gets the popup blocked.
3. **Interstitials, single-player.** (Timing as the SDK really behaves: §Ads ride only in the NP zip → The SDK's timing. The break ends on `adBreakDone`, not on `showAd()` resolving.) Placement guidelines: a single-player interstitial is requested only when the player clicks Play, Next, Retry, or Continue. Death, a cleared level, and a timeout must not call `showAd` by themselves. Pause inside `beforeAd`. Resume inside `afterAd`. Also resume in the `catch`, or a skipped break leaves the game frozen. Never request `preroll`. The method is `showAd`, not `adBreak`.
4. **Placements used here.** `start` on Play. `next` on the between-sector button. No `pause` ad unless the game grows a player pause button. No banners: they need a reserved on-screen slot and Y8's prior approval, and they are aimed at io and multiplayer. This shooter is full-bleed.
5. **Rewarded ads are optional.** The button states the reward. Grant only in `adViewed`. `beforeReward` must call the function it is given, and that is not where the reward is given. Declining changes nothing. The game stays finishable with zero rewarded ads.
6. **Send data when the player finished the run.** If they are signed in: one leaderboard score, one cloud save under 30 KB, and any achievement whose portal key is filled in. Not per shot, not per second. If it fails, say so on the next screen. `505` on an achievement means they already have it.
7. **Protection, once.** `isBlacklisted()` at startup. If true, a line of text and no link. External links are forbidden even on that notice.
8. **Locale, once.** `getPlatformLocale()`. Do not treat a missing locale as English-the-player. This game has English strings only, so English stays.
9. **Do not add** a backend, custom analytics spam, embedded leaderboard panels, or banner slots unless that game's steps file says the portal records exist.

## Quality bar, from Y8 and from people who got through

Y8's own upload answers (y8.com/upload): review checks loading, performance, browsers, screens, gameplay quality, controls, instructions, SDK integration, ad integration, content, and policy. Rejection reasons they name: technical problems, low quality, harmful content, copyright, broken gameplay, security, policy.

Y8 newsroom (2026-06-12): stable, functional, safe, original gameplay.

Y8 forum, staff, on Ken Cobra: too wide at 1280 unless it is responsive. Usual cap about 960.

Y8 forum, staff: casino and gambling games are not accepted.

Media guidelines: screenshots and the video are gameplay. No menus, no URLs, no other games' art. Video at least 1280×720, at least 15 seconds, MP4 or MOV, under 50 MB. The preview uses the first 20 seconds, so gameplay is frame one. Name the file with the version (`PLATFORM_PRESENTATION_PLAYBOOK`).

A reviewer who only sees bosses, or one enemy on one tinted field, is looking at a thin game. Sectors differ by who shows up and what the ground does, and the attract lists those from the same tables.

## Per-game steps file

Every ship writes, at that game's repo root:

`Y8 SDK STEPS - <Title> v<version>.txt`

It is the click-path for that title and that version: studio, game name, which zip, which ids file, which leaderboard table names, which achievement titles, which buttons request which placement, and which media files. The playbook stays generic. The text file is the one a person follows in the portal.

Version math stays `0.01 × magnitude`, same title-screen spot.

## Before you call it compliant

- [ ] `selfCheck()` on the roster, the kernel twin, and the Y8 bridge returns no errors.
- [ ] Itch zip has no `cdn.y8.com` script. NP zip has it, and `noPromo` / `noTestControls` are true only in that zip.
- [ ] Play, Next, and the rewarded button are the only `showAd` call sites.
- [ ] `live/<slug>-y8-ids.js` is the only copy of the App ID and Game ID, and the packager finds both strings in every zip. NP still plays if the SDK is blocked.
- [ ] Attract names every sector and every ground job the code can spawn.
- [ ] The ad module is only in the NP zip: packager `assert_no_ads` / `assert_np_ads`, ship `verify_zip`, exe `app.asar` scan, desktop probe `ads: false`, smoke `adPlacement`.
- [ ] A fake-SDK smoke with the real timing (promise first, callbacks later) shows: the run does not start under the Play ad, NEXT ignores an unarmed press, capped / shown / blocked breaks all resume, and a rewarded continue revives only after `adViewed`.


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

