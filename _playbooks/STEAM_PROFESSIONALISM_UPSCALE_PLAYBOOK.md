# Steam Professionalism Upscale — itch ceilings lift, the game grows a little

**v1.0 · 2026-09-16 · born on the first Steam sitting cluster
(Riders of the Nine Planes, Flight of the Flightless, Meaty Tesseract,
Clover Delve, Wyrm Blaster).**

When a title **goes on Steam**, itch Kind=HTML ceilings (1000 files /
500 MB / 200 MB) no longer bind the **Steam payload**. There is usually
a budget. That budget is **not** “more splash essays.” It is a **slight
simultaneous enhancement** of the game that is already going to Valve —
playable, complete, in-step with what Valve will review.

© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**
The itch zip stays the lean HTML game. The Steam wrap may blossom.
Do **not** put this document on splash, attract, or store copy.

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK.md`
Game copies: `<game>/_playbooks/STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK.md`

Related (each names a job; this playbook is the **budget + extra play**
sitting that happens *because* those jobs exist):

- `CONFORMING_TO_VALVE_PLAYBOOK` — Valve's sequence wins. Store copy
  only lists features this build ships. Capsules, Coming Soon, Cloud,
  Achievements, soundtrack **app** (not classic DLC). AppIDs stay 0
  until Steamworks issues them. Never 480.
- `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` — walking an extant Phaser/THREE
  `live/` onto a depot. Itch stays lean; Electron/Steam is the free
  side. How We Are Now Free: enhance a little, name the rest deferred.
- `ELECTRON_DESKTOP_PLAYBOOK` — floor 3 wrap of the **same** `live/`.
  Privileged custom scheme (`supportFetchAPI`) or wasm/house formats
  silently twin. Photograph of live/: no second art path.
- `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` — UBT + Electron same sitting
  when a kernel `.c` exists. Authored C++ is not a build. L3 receipt.
  Do not stack UBT with zip + electron-builder on a 32 GB host.
- `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` — floors 1 (itch HTML), 2 (UE5
  same kernel), 3 (Electron). Upscale lives on 2+3, not by forking
  floor 1 into a fat HTML zip.
- `POLYGLOT_ITCH_PLAYBOOK` — extra languages **by job** (speed on the
  largest maps / highest entity counts). JS twins always answer. Steam
  may carry optional wasm the itch zip omits. HOW THIS WAS MADE is
  last in the deck only.
- `POLYASSET_PLAYBOOK` — extra file formats. Steam may take more
  files than Kind=HTML; do not fatten the itch zip because Steam can.
- `MUSIC_CONVERSION_PLAYBOOK` — the soundtrack app copies masters and
  does not re-encode them for sale. The game's own bed and SFX are a
  different step: `polyitch -opus` writes Vorbis Ogg for every itch zip
  and 96 kbps Opus for the Electron exe, and leaves the masters in
  place. Do not re-encode the sale soundtrack as a stand-in for that
  played bed. Extra beds stay in `live/steam-extra/` (Steam + ARCHIVE, and
  the exe's Opus twin). `steam-extra` is already omitted from itch and
  FULL, so its ogg stays out the same way. Doctrine:
  `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.
  Soundtrack is a Valve **associated soundtrack app**.
- `SPLASH_AND_CREDITS_PLAYBOOK` — short dry credits on glass. No
  methodology, no influence shopping lists. Provenance in `docs/`.
- `REMASTERING_PLAYBOOK` / `MULTI_ENGINE_REMASTER_PLAYBOOK` /
  `MIGRATION_BATCHING_PLAYBOOK` — additive remaster; VERSION bump
  `0.01 × magnitude`; dual-path kernel; KEEP-FOREVER prior zips.
- `AGENTIC_SESSION_HYGIENE_PLAYBOOK` — zips ALONE, Electron dist
  ALONE, UBT ALONE. One heavy job at a time.

---

## The one sentence

> **Going on Steam lifts itch's file/size ceilings for the Steam
> payload only; spend that budget making the game a little better
> in ways Valve will actually play, not on a fatter itch zip or a
> store page that promises work this build does not ship.**

---

## When this playbook fires

A sitting that says any of: first Steam title, Electron wrap, Steam
achievements, OST as DLC/soundtrack app, “do the same for \<game\>",
“itch limits are gone,” “slightly enhancing simultaneously.”

It does **not** fire for a jam HTML hotfix. That stays itch-shaped.

---

## Two payloads (never one fat zip)

| Payload | Ceiling | What it is |
|---|---|---|
| itch Kind=HTML | 1000 files / 500 MB / 200 MB | The game as it already was, plus bugfixes that belong everywhere |
| Steam / Electron | SteamPipe — no those caps | The wrap of `live/` **plus** `live/steam-extra/` (if any), crash-safe saves, career honours, local vendors (three/tone/phaser) so the wrap is offline-complete |

`package_*.py` **omits** `live/steam-extra/` from `-itch.zip` and
`_FULL.zip`. ARCHIVE / `win-unpacked` include it. A 404 on the web
build is the intended answer.

Do not fold steam-extra into FULL “because we are under 1000 files.”

---

## What the extra budget is for (in-step with Valve)

Spend on **play the reviewer can open**, in this order:

1. **Execution** on the worst case this game already has (largest
   galaxy, highest entity count, map labels, influence grids) —
   kernel LOD, spatial hash, polyitch wasm with JS twins.
2. **Offline completeness** of the wrap — vendor CDN three/tone/phaser;
   privileged scheme so fetch works; local music paths not rosebud URLs.
3. **Saves Valve can Cloud** — named JSON under
   `%APPDATA%\<Product>\saves`, crash-safe, same keys as localStorage.
4. **Career honours** that fire on play the game already tracks
   (curated ~24, 256×256 + gray). Do not enable on the store until
   AppID + steamworks.js. Local unlocks ship now.
5. **Soundtrack app** — associated soundtrack, not Downloadable
   Content. Copy, never re-encode. Display titles match the HUD.
6. **A little more game** that is already in the mechanics:
   extra named slots, extra high-score rows, extra owned beds
   (sibling curated set, SHA-256 disjoint, copy never transcode),
   touch overlay if missing, extra save slots on desktop only.
7. **UE5 tandem** — same `.c` hash-agrees, `bOverrideBuildEnvironment`
   when the toolchain needs it, fresh L3 receipt.

Valve's review rejects screenshots, trailers, and feature bullets for
content that is incomplete or “coming later” unless the description
says so. If it is not in this build, it is not on the store page.

---

## What the extra budget is not

- A second art pipeline or a second `index.html`
- Lore mixed from another title (Hidden Warmth is **template only**)
- Methodology / influence lists on splash (`SPLASH_AND_CREDITS`)
- Invented catalogue serials or invented AppIDs
- Classic DLC for the OST (use the soundtrack app)
- Fattening the itch zip “because Steam can take it”
- Stubs, empty `steam-extra/`, or a brag board of languages that
  do no job (`POLYGLOT_ITCH` standing rules)
- Stacking zip + electron-builder + UBT on a 32 GB host

---

## Magnitude

A Steam sitting is a **structural** bump, not a hotfix:
`0.01 × magnitude` (about **+0.40 to +0.50** from the last itch
ship, or a round major like 24.00 / 3.20 / 4.20 / 4.50).

KEEP-FOREVER prior zips and prior portable exes.

---

## How We Are Now Free (named deferred)

Each sitting enhances **a little**. What you do not ship this sitting
is **named** in `docs/` or `BATCH_NOTE` — not dropped, not promised
on the store. Next Steam sitting picks up the named list.

---

## Checklist (Steam sitting)

- [ ] Identity lock: this game's title, scheme, saves path, store copy
- [ ] Electron wrap of `live/` + privileged scheme + probe
- [ ] Persist facade / Auto-Cloud JSON (not graphics/resolution)
- [ ] Career honours, local fire, and Steam bulk-import files.
      Icons are 256×256 RGB PNG named `<API_NAME>_ACHIEVED.png`
      (color) and `<API_NAME>_UNACHIEVED.png` (gray lock).
      `<API_NAME>.png` and `<API_NAME>_gray.png` do not attach.
      See §Achievement icon filenames.
- [ ] Soundtrack app kit; copy never re-encode; MIDI traditionals
      stay in-game if they are not the author's beds
- [ ] Played music and SFX: `polyitch -opus` (Vorbis Ogg in every itch
      zip, 96 kbps Opus in the exe, masters kept). The sale copy stays
      the master. Opus is not an itch file. Doctrine:
      `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.
- [ ] UE5 tandem if a kernel `.c` exists (UBT ALONE)
- [ ] One real extra: performance, slots, vendor, extra owned beds
- [ ] itch zip still lean; steam-extra omitted from itch/FULL
- [ ] Store copy does not claim Achievements / Cloud / soundtrack
      until those partner boxes are ticked
- [ ] Splash: short dry credits; HOW THIS WAS MADE last if polyglot
- [ ] zips ALONE, then `npm run dist` ALONE, then soundtrack zip
- [ ] AppIDs 0; never `steam_appid.txt` = 480

Canonical Valve sequence remains `CONFORMING_TO_VALVE_PLAYBOOK`.
This file is only **what to do with the extra room** once that
sequence is in motion.


## 2026-09-19 — Riders v7.80: the soundtrack app grows as disc 2

- When the in-game tier grows extra beds, the soundtrack app should carry
  them as **disc 2** (`TPOS 2/2`, tracks numbered after disc 1), leaving
  disc 1 byte-identical to the last ship so a buyer's library does not
  re-download or re-tag what it has. Read the heavy-tier manifest for
  title/serial/album; a serial of 0 prints `—`, never an invented number.
- Version the zip name from the ship (`v7_80`), keep the prior zip (KEEP-
  FOREVER), and let the builder refuse to overwrite.

## Achievement icon filenames

Steam's bulk importer attaches an icon by filename. The CSVs have no
icon column. Learned 2026-11-06 on Riders of the Nine Planes (app
5538240): a full set of color plates and gray locks still showed
"Achievements Missing an Icon" because the files were `<API_NAME>.png`
and `<API_NAME>_gray.png`.

- Achieved, the color plate: `<API_NAME>_ACHIEVED.png`
- Unachieved, the gray lock: `<API_NAME>_UNACHIEVED.png`
- 256×256, square, RGB PNG, no text on the plate.
- `<API_NAME>.png` and `<API_NAME>_gray.png` do not attach. Do not
  write those names.
- Definitions CSV (`<appid>-achievements-definitions.csv`): `api_name`,
  `setid` (blank is the base set), `permission` (`Client`,
  `GameServer`, or `OfficialGameServer`), `spoiler`, `archived`,
  `progress_stat_name`, `progress_stat_min`, `progress_stat_max`.
- Localization CSV (`<appid>-achievements-localization.csv`):
  `api_name`, `field` (`name` or `description`), then one column per
  configured language. `english` is required. Two rows per achievement.
  API names are case-sensitive.
- Upload the PNGs under those suffixes. If a definitions CSV is in the
  same drop, icons attach only to API names that CSV contains. To
  attach icons alone, upload the PNGs without a definitions CSV.
  Nothing reaches the checklist until **Save imported data**.
- The gray file is the same drawing, desaturated. It is the unachieved
  icon for that API name, not a second achievement.
- The generator writes the Steam names. In Riders that is
  `tools/steam_capsules.py`. `package_zips.py` leaves
  `*_UNACHIEVED.png` out of FULL; the color plate stays. A locked twin
  is a blend of the plate, so it rides ARCHIVE_FULL.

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

<!-- HARVEST 2026-10-27 (Damnatio Memoriae): sections below existed only in sibling copies; unioned so no layer is lost. -->

## Standing rule: smoke tests are muted

Every automated smoke, probe, perf harness, screenshot run, and headless browser (Edge or Electron) launches muted **before the process starts**, with both `--mute-audio` and `--disable-audio-output` (Electron: `app.commandLine.appendSwitch` for each), unless the user explicitly asks for sound. That mute includes the game drone, the clear chime, and any system or phone beep: clicking Play in a harness must stay silent. The user may be asleep, in a meeting, or away from the machine. When a run needs audio verified, check it silently (audio graph and state assertions) and only unmute when asked. Tree-kill and the rest of the quiet-harness rule: `AGENTIC_SESSION_HYGIENE_PLAYBOOK` §THE QUIET-HARNESS RULE. (Wording Well v0.56.)


## Itch lean, Archive and EXE extravagant (every DPS game) — 2026-09-24

Only the **`-itch.zip`** is bound by itch.io's Kind=HTML ceilings (~1000 files, ~500 MB). Everything else we ship is **not**, and may carry the extravagant set:

| Artifact | Bound by itch limits? | Carries |
|---|---|---|
| `*-itch.zip` (web root) | **yes** | the lean set: what the game needs to play well in a browser |
| `*_FULL.zip` | no (not uploaded as HTML) | live + tools + sources |
| `*_ARCHIVE_FULL.zip` | no | everything, including in-excess dumps and raw masters |
| Steam / Electron EXE, `win-unpacked` depot zip | no | the full extravagant set (e.g. every music track at full size, big asset packs) |

**Rules**
- When a feature bloats assets (a music catalogue growing from 32 to 122 tracks, HD texture sets, video), **trim or transcode only on the itch packaging path**. The game must still run correctly on the lighter set: read the catalogue from what is present, and never hard-require a file only the EXE has.
- Ship the full set in `_ARCHIVE_FULL` and the EXE/depot. Don't make the desktop build poorer to satisfy a web limit.
- **Check the itch zip's size and file count on every ship**, next to the existing "confirm `PORTABLE ->` and the root EXE size" check. If it nears a ceiling, work down the compression menu (pack, best format, drop pure brag, twins, nine-slice, cycle/mood), then the lean-set split above.
- Write the split down in the game's ship notes (what the itch build omits or transcodes) so a player on itch isn't surprised and the next session doesn't "fix" it.

**Why:** said by the user when FOTF's music went to 122 tracks: "we can still keep extravagant junk in archive_full zips and in the Steam EXE (the electron) since its not subject to the Itch restricts".

## Release follow-through contract (2026-09-29)

Follow [Release ownership and follow-through](RELEASE_FOLLOW_THROUGH.md): monitor through a final verdict, verify every required artifact and runtime receipt, report failures promptly, and track each chained version separately. A detached launcher returning a PID does not complete the task. If a hard limit forces handoff, state that completion remains unverified and record the exact recovery state.

<!-- BROWSER-KEYS -->

- **2026-08-13 — polyasset (extra file formats, still a browser zip).**
  Sibling of polyitch. Niche / retro / house formats (DOI, DOA, TLD, GLD)
  ride inside the Kind=HTML zip with a PNG/WAV twin. Tool:
  `D:\DPS Polyasset UE5 Tool` (`tools\polyasset.ps1`). Doctrine:
  `POLYASSET_PLAYBOOK.md`. Agents: run `suggest` and *ask* before a
  convert. Do not replace the Music System. Installs on D:\toolchains.



## 2026-11-06 — LEARNED ON ALTARCATION'S JAM NIGHT: clarity without text, and the memory duty
- **THE NUDGE (a puzzle game that is cryptic by design):** a pure "next step" function read from the game's own
  progress (never stored), and a timer: after ~150 s of play with nothing new achieved (then every 180 s), ONE voiced
  line names the next step and a big outlined arrowhead pins to the minimap's rim for 20 s. "Follow the gold arrow"
  needs an arrow big enough to follow: the first one was the size of the ordinary rim pins and got lost.
- **The first lesson says what a stranger cannot guess**: how the game's central puzzle reads (here, a door that shows
  pictures in an order), that friendly characters point the way, and what each minimap mark means. Voice, never text.
- **Jokes in a character's own language land only with a gloss:** the character says it in their tongue, then the
  narrator says it once in English. Fire it on a LATER talk so it never displaces the character's practical hint;
  cite every joke and mark "attested" (the author's words) or "composed" (ours, on the cited passage).
- **Do not ship a memory hog, and do not ship a RAM booster.** A game must never trim other programs' memory (no
  consent, it creates no memory, it looks like malware to store review); it trims only itself (on pause or minimize)
  and keeps its own footprint down: soak first (Faithful or Fickle's perf_soak), stream by nearness (Flight of the
  Flightless), a smoothed quality governor (Faithful or Fickle), then the self-trim.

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

