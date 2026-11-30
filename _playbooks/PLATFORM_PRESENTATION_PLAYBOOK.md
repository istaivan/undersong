# Platform Presentation Playbook — store art, screenshots and gameplay video for itch.io, Game Jolt and Y8

**v1.3 · 2026-10-30 (v1.2/v1.1 earlier the same day, v1.0 2026-10-29) · born on It's Time To Get Catty! v2.64 (`Rosebud Cat Blaster 2025-06-27`),
the sitting that made the Y8 video, the Y8 1280×720 screenshots and the first harness-shot promo set.**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only.** Every size a platform asks for is
cut from the real running game by the harness, never painted, never mocked up.

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\PLATFORM_PRESENTATION_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\PLATFORM_PRESENTATION_PLAYBOOK.md`
Game copies: `<game>/_playbooks/PLATFORM_PRESENTATION_PLAYBOOK.md`

Related:
- `SPLASH_AND_CREDITS_PLAYBOOK` — what may appear "on the glass". Title, splash and attract
  frames used as screenshots obey it; this playbook only chooses and frames them.
- `STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` / `CONFORMING_TO_VALVE_PLAYBOOK` — Steam capsules and
  trailers. This playbook is the itch / Game Jolt / Y8 side.
- `ELECTRON_DESKTOP_PLAYBOOK` — the Windows exe that rides beside the zips (every version from
  the first exe on).
- `MUSIC_CONVERSION_PLAYBOOK` — the soundtrack under the gameplay video comes from the game's own
  bundled masters.
- `AGENTIC_SESSION_HYGIENE_PLAYBOOK` §gentle.py — every harness capture, encode and render is
  heavy work and runs through `gentle.py`.
· `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

| Quick jumps | |
|---|---|
| What Douglas asked for, in his words | [The owner's brief](#the-owners-brief-verbatim) |
| Every size, every platform | [The size table](#the-size-table) |
| How files are named | [Filespecs](#filespecs) |
| The ten-plus misc screenshots | [Misc screenshots](#misc-screenshots-itch-and-game-jolt) |
| Y8's nine promo slots | [Promo nine](#y8s-nine-promo-slots) |
| The gameplay video | [Video specification](#gameplay-video-specification-y8) |
| Y8 will reject a game for… | [Y8 compliance](#y8-compliance-the-game-not-the-art) |
| The no-promo build for portals | [The NP build](#the-np-no-promo-build) |
| How the harness shoots | [Capture pipeline](#capture-pipeline) |
| Checklist | [Ship checklist](#ship-checklist) |

---

## The owner's brief (verbatim)

Douglas's words from the founding sitting, kept exactly as said. When a later layer disagrees
with them, the later layer must say so and why.

**On Y8's video (2026-10-29):**

> Y8.com wants "TimeToGetCatty480.mp4" to completely comply with their video uploading
> requirements. we need it at 1280x720 and yet to be less than 50MB and i couldnt figure out how
> to get handbrake to do that.

**On the widescreen screenshots:**

> of my 760 x 570 screenshot files can you make me the wide screenshots of the same filename but
> 1280 x 720 px and with those dimensions as their different filename variant, in this directory
> please

**On the promo set:**

> can you harness run the game and snatch some promotional images that look impressive to a
> reviewer yet significantly different that are 1920x1080 px and then 1080x1920 px and then game
> card promo for the 3rd jpeg is 760 x 570 px and they need to be three different ones of each
> size and lets wow them with nine different ones that really show robustly different parts of
> the game and different interactions like the thing with the fortresses getting healed with
> lightning. go for things that are only true for a short moment

> and in the foregoing the filenames similar style in this directory please

**On itch.io, Game Jolt and the misc screenshots** (Douglas asked for this block, in its
entirety, to live in this file):

> we see that itch.io likes to have a thumbnail that is 630x500 we call that ItchSize in its
> filespec. usually of the title screen but sometimes of a compelling play scene. we see Game Jolt
> has that 1280x720 image that it likes, and the 2000x500 banner. we see that both Itch and Game
> Jolt kind of dont care the dimensions of the miscellaneous Other Screenshots but we would like
> to prepare at least 10 and these should range title, many splash screens, command reference
> page, so heres a chance in the presentation to streamline that you will be smart and pick
> each-splash-screen to put game concepts in the misc screen shots

**On filenames:**

> we'd probably generally like the MxN dimensions to be in the filespecs and the name of the
> services, on the JPEGs

**On the gameplay video:**

> Y8's play video (and i'd like you to autogenerate the comeplling play video from the harness
> tests as well: "Required size: 16:9, at least 1280×720px · At least 15 seconds · MP4 or MOV ·
> Max 50MB"
> so if you can get me a run time comparable to what we had which is 2min 45 seconds (ours is
> 2min 42sec) on the specifications as our anchor model, of the one we made earlier this session
> agentically which came out to the less than 50mb file size, write that specification for the
> video generation into the pressentation playbook please

**On the Windows download:**

> i guess we'll also make the windows EXE starting with this version too

**On where this file lives:**

> make sure the presentation playbook is lodged at the same place with the master-copies of the
> playbook system where it resides, correctly

> and then make sure all the important stuff i said about the presentation playbook, after the
> EXE ships, is all current and we dont lose any of that good stuff from the convo

---

## The size table

Every row says where the number came from. **Primary** = the platform's own documentation,
read 2026-10-29. **House** = Douglas's established practice. **Secondary** = third-party or
forum; trust the platform's upload form over it when they differ.

### Y8 (primary: docs.y8.com Media Guidelines — "the portal turns away any other size")

| Slot | Size | Ratio | Max file | Max count | Min to submit |
|---|---|---|---|---|---|
| Standard screenshot | **760×570** | 4:3 | 2 MB | 6 | 1 |
| Widescreen screenshot | **1280×720** | 16:9 | 5 MB | 6 | 1 |
| Landscape promo | **1920×1080** | 16:9 | 5 MB | 3 | 1 |
| Portrait promo | **1080×1920** | 9:16 | 5 MB | 3 | 1 |
| Game card promo | **760×570** | 4:3 | 2 MB | 3 | 1 |
| Gameplay video (required) | 16:9, **at least 1280×720** | — | **50 MB** | — | required |
| Optional 4:3 clip | **exactly 960×720** | 4:3 | 50 MB | — | optional |

Images: JPG or PNG. Video: MP4 or MOV, **at least 15 seconds**; Y8 previews use **only the
first 20 seconds**, so gameplay starts at frame one. Y8 may resize, crop, compress or re-encode.

### Game Jolt

| Asset | Size | Source |
|---|---|---|
| Thumbnail | **1280×720** (16:9) | House. Platform: 16:9, minimum 588×331, 2 MB max (secondary — archived forum) |
| Header banner | **2000×500** (ratio 4) | Primary (Game Jolt help docs): width 900–5120 px, ratio 2.7–6.3, **recommended 4** (height = 25 % of width), PNG or JPG, keep the key content central for mobile |
| Misc screenshots | any | House: Game Jolt does not care; prepare at least 10 |

### itch.io

| Asset | Size | Source |
|---|---|---|
| Cover ("ItchSize") | **630×500** | House + secondary (min 315×250; 3 MB) — check the upload form. Mismatched ratio must be fixed by hand |
| Misc screenshots | any | House: itch does not care; prepare at least 10. *Uploading any screenshot hides the cover on the game page — upload the cover to screenshots too if it should show there* (secondary) |
| Banner | up to 960 px display width | Secondary; PNG with transparency or animated GIF allowed (primary: itch design docs) |
| Embed image (behind Run game) | 640×360 | Secondary |
| HTML5 zip | ≤ 1000 files, ≤ 500 MB, ≤ 200 MB per file | House doctrine (`ELECTRON_DESKTOP_PLAYBOOK` §Steam) |

HTML5 pages default to single-column mode, which hides the screenshot column (primary).

---

## Filespecs

`<Game>_<Subject> - <Service(s)> <W> x <H>.jpg`, in the game's root, beside the zips.

- **Service names and pixel size are always in the name.** `Catty_FortressLightning - Y8 1920 x 1080.jpg`
- **The itch cover keeps its house token:** `Catty_Title - ItchSize 630 x 500.jpg`
- **One image serving two services names both:** `Catty_Misc03_LightningRepair - Itch GameJolt 1280 x 720.jpg`
- **Misc screenshots are numbered in deck order** (`Misc01` … `Misc10+`) so the upload order is the filename order.
- Spaces around ` x ` and ` - `, matching the 2025 files (`Catty_GamePlay1 - Y8 760 x 570.jpg`).
- Older names without a service (`Catty_TitleShot - 1280-720 for GameJolt.jpg`,
  `Catty_TitleShot - ItchSize.jpg`) stay as they are: KEEP-FOREVER, never renamed.
- JPEG quality ≥ 92, 4:4:4 where text is on screen; stay under the slot's file cap (Y8: 2 MB for
  760×570, 5 MB otherwise).

---

## Misc screenshots (itch and Game Jolt)

At least **ten**, any size (1280×720 is the house default because Game Jolt's thumbnail is that
size and one capture then serves both). They **range** across the game:

1. The title screen.
2. **Many splash / attract screens — each chosen to carry one game concept.** Do not shoot the
   same scrolling attract three times; pick the frame where a concept is on the glass (the
   champions table = "chase the daily cat-champions", the cat portraits = "you are the cat", a
   biome banner = "eight sectors", a mastery line = "earn CATTY MASTERY ★★★").
3. The command reference page.
4. Gameplay moments that name a mechanic (lightning repair, mini-boss, the Dog Ship, Extend!,
   snake squadrons, homing salvo).

Splash rules still hold (`SPLASH_AND_CREDITS_PLAYBOOK` §Forbidden on the glass): no process,
no tool names, no provenance on any frame chosen. These title/splash/menu frames are **itch and
Game Jolt only — Y8 screenshots must be gameplay** (next section).

---

## Y8's nine promo slots

Douglas's three-by-three set maps one-to-one onto Y8's promo slots (3 landscape 1920×1080,
3 portrait 1080×1920, 3 game-card 760×570). Rules for choosing:

- **Nine different moments**, robustly different parts of the game and different interactions.
- **Things only true for a short moment**: an effect caught mid-flight (lightning arc, boss
  explosion with the giant score, a warning flash at full alpha, Extend! mid-spin, a biome banner
  at full opacity, a squadron mid-loop, the victory screen with CATTY MASTERY).
- Each promo **shows the game** — a title or logo alone is not enough (Y8 rule).
- Keep characters and key elements **away from the edges**; no large text blocks, store badges,
  prices, sale messages, URLs or social handles (Y8 rule).
- Portrait crops hide HUD that would be cut mid-word (side score/wave/lives, bottom song title and
  Copy-URL buttons); landscape crops keep the top HUD whole; the 4:3 game card is the full frame.

Y8 **standard and widescreen screenshots** additionally must be actual gameplay — **no main
menus, title screens or loading/splash screens**, no large borders or empty space. (So a
"Title Y8 760 x 570" file is not a valid Y8 screenshot; it can be itch/Game Jolt misc.)

Converting old 4:3 screenshots to 1280×720: never stretch, never crop away HUD. Centre the
undistorted frame at full height and fill the sides with a blurred (σ≈28), slightly darkened copy
of itself. First trim each image's capture border (columns/rows darker than
`min(12, 0.6 × median)` luminance), measured per image — fixed trims cut into dark game art.

---

## Gameplay video specification (Y8)

### The anchor model (made agentically 2026-10-29, accepted)

`TimeToGetCatty720.mp4`, from an 852×480 source:

| | Anchor |
|---|---|
| Duration | **2:42** (162.5 s) — Douglas's target "comparable to 2:45" |
| Video | H.264 **High**, level 4.0, yuv420p, **1280×720**, 30 fps, lanczos scale, **2-pass, 2100 kbps** |
| Audio | AAC-LC **128 kbps**, 48 kHz stereo |
| Container | MP4, `-movflags +faststart` |
| Size | **45,040,780 bytes = 45.0 MB** (under 50 MB both decimal and binary) |

```bash
ffmpeg -y -i SRC -vf "scale=1280:720:flags=lanczos,setsar=1" -c:v libx264 -preset slow \
  -profile:v high -level 4.0 -pix_fmt yuv420p -b:v 2100k -pass 1 -passlogfile LOG -an -f null -
ffmpeg -y -i SRC -vf "scale=1280:720:flags=lanczos,setsar=1" -c:v libx264 -preset slow \
  -profile:v high -level 4.0 -pix_fmt yuv420p -b:v 2100k -pass 2 -passlogfile LOG \
  -c:a aac -b:a 128k -ar 48000 -movflags +faststart OUT.mp4
```

**Budget rule:** total kbps = 0.92 × 50,000,000 × 8 / duration_s / 1000; video = total − 128.
At 162 s that is ≈ 2270 kbps total → **2100 k video** leaves ~10 % headroom. HandBrake's default
constant-quality mode does not target a size; that is why it would not land under 50 MB.

### Footage follows its purpose

<!-- DPS:CATTY-V284:2026-10-30 -->
Douglas, 2026-10-30: reviewers "would question why you were never fighting normal enemies but only bosses
with the proper organic gameplay footage, which is what they are looking for, they would be suspicious of
excerpts" — and "we will have different needs like later the user in a different context wants a youtube
video that is OKAY to jump around to only the bosses (on some future game)".

| Purpose | Footage | Never |
|---|---|---|
| **Portal review** (Y8 and the like) | **Organic and continuous**: the game's own rules drive everything — quotas count down, bosses arrive when a quota clears and die from hits. Starting mid-run is normal (roll when a quota is nearly cleared, so the 20-second preview opens on a boss arrival). | Hand-spawned bosses, shortcut kills, skipped stages, a HUD that gives it away ("Targets Remaining: 0" all the way), cuts |
| **A boss-only mode's own video** | Organic play **of that mode**, labelled as that mode | Passing it off as the main mode |
| **YouTube / trailer** (another context, on request) | May jump between bosses and highlights; edited cuts are fine | Being uploaded to a portal that asked for gameplay |

### Recording an organic take (how the v2.84 video was made)

1. **Deterministic, not screen-scraped.** Stop Phaser's loop and step it by hand — `game.step(t, 1000/30)` per
   frame; draw the WebGL canvas into a 2D canvas in the same task, JPEG q≈0.93, pipe to ffmpeg. Render the game at
   960×720 (camera zoom 1.2, every Text at resolution 2). **The step rate must be the rate the game's logic was
   tuned on:** a game that counts frames (Rosebud-era Phaser does: `y += 1` scrolls, per-frame spawn rolls) played
   at half speed when stepped at 30 fps — give the game a fixed 60 Hz logic tick (it is a real-device fix too), or
   step at 60 and keep every other frame.
2. **An honest pilot, not a director.** It starts with the opening loadout, sweeps power-up drops between bosses
   (at full power they are 1000+ points), holds under the boss during a fight (grabbing only drops in its path),
   lines up under an enemy otherwise, leading it by its *measured* step-to-step motion (path-driven craft carry no
   body velocity) and finishing damaged craft first. It fires constantly and **releases fire to launch homing** in
   short windows when fortresses are on screen (the shared fire cooldown means held fire never launches missiles).
   A naive pilot made 3–7 kills in 90 s, the leading one 14: a fair human pace, and the difference between a take
   that reaches a boss and one that never leaves wave 1. It is invulnerable without a visible tell (collider
   callbacks swapped), and the focus pause is off for the take.
3. **Warm up un-recorded, in chunks.** Play until the roll condition (a wave-2+ quota down to its last ~5
   targets), stepping ~90 frames per browser task. *One long task never presents its WebGL work: memory climbs
   until the context is lost and every frame is black* (first attempt: a 162-s video of 222 KB).
4. **Measure the game before blaming the pilot.** If a boss will not fall, log hits, repairs, shields and hull
   per second, and count where the shots go (fired, hit, killed, live objects). Here it was the game, three times:
   revived repairs out-healed the player (v2.80), every hit shoved its target away and missiles chased shoved
   buildings off-screen forever (v2.84).
5. **Soundtrack from the game itself.** The music backend logs every track it starts (file, total rate, game
   time). Rebuild the bed from the bundled masters at those times (`asetrate=SR*rate,aresample=48000` keeps the
   key change), with the game's 2 s fades at boss spawn and kill. Wrap the sound manager's `play` (and any sound
   made with `sound.add`) to log **every sound effect** by key and frame, and lay each one in from the bundled WAV
   master: organic footage carries the game's real shots, blasts and sirens, not a music-only bed. The headless
   browser stays muted throughout.
   **Mix it, don't just sum it.** At the game's volume 1, 7 shots/s plus blasts sum to 9× full scale and drown the
   music. Sum in float (never write an intermediate 16-bit file: it hard-clips before any limiter), then:
   - set the dense effects 6 dB (RMS) under the music while it plays,
   - let them rise 14 dB where the game holds the music (the ~5 s after each boss siren is carried by gunfire
     alone), using a ducker keyed on the music's own 100 ms envelope,
   - bring one-off cues (the siren, game over) in at the music's level,
   - finish with `loudnorm=I=-16:TP=-1.5:LRA=11`.

   The Catty masters sit near -23 dBFS RMS, so without loudness normalisation the video plays quiet.
6. **4:3 game, 16:9 video, no black borders:** the 960×720 frame centred over a live blurred, darkened copy of
   itself; the same frames give Y8's optional exact-960×720 clip.
7. **Encode exactly like the anchor** (2-pass, budget rule above), then verify: ≤ 50,000,000 bytes, ≥ 1280×720,
   16:9, MP4 (H.264 High + AAC), ≥ 15 s, `moov` before `mdat` (faststart), a clean full decode, about -16 LUFS.
   **Name:** `<Game>_Gameplay - Y8 1280 x 720.mp4` (and `… - Y8 960 x 720.mp4`). Record from the **NP** build.
8. **Look before you ship.** Pull six frames into a contact sheet and read the audio levels section by section.
   Catty's first good-looking take showed the screen buried in uncollected power-up tokens (fixed in the game,
   v2.84), and its first mix had near-silent gaps — neither shows up in a size or codec check.

### Offer a boss-only score attack (standing suggestion)

Douglas, 2026-10-30: "add that to the playbook that the AI's will suggest to the user on any scrolling shooter
vertical or horizontal that is truly kind of 80s or 90s vintage to have a boss only score attack mode in the start
options". **Whenever a DPS game is a vertical or horizontal scrolling shooter in the 80s/90s arcade idiom, suggest
a boss-only score attack mode** (the genre's caravan/boss-rush tradition) with a **selector on the attract screen**.
First built: Catty v2.77 — `BOSS ATTACK 3:00` (bosses back-to-back, no stage quota, a clock in place of the target
counter, TIME UP, its own champions table). Design it as the game's own mode, not a copy of any one game's.

---

## Y8 compliance (the game, not the art)

From Y8's Game Requirements (primary). Check every one before submitting; the art can be perfect
and the game still bounce.

- [ ] **Remove debug menus, test controls and development content.** House games often ship a
      Command Reference of cheat keys (free power-ups, next wave, +5 waves, spawn/kill boss, force
      repair, invulnerability, win game, reset scores). The NP portal build turns them off with
      `noTestControls` — keys never registered, and every command list built from one function that
      drops them (Catty v2.68).
- [ ] **Pause gameplay and mute audio when the player leaves or the game loses focus;** restore
      on return. Do it in **every** build, not only NP: window blur / hidden tab pauses the play scene
      with a PAUSED notice and mutes SFX; the music backend holds itself (Catty v2.68).
- [ ] **Every menu the game advertises must actually work and fit the screen** — Y8: "interfaces must
      display correctly … without overlapping or cut-off elements". Open each one in the harness, in
      both flavours (Catty v2.72: the in-game Command Reference had never opened since 2025, and once
      it could, it was dimmed and ran off the screen).
- [ ] Suitable keyboard, mouse **or touch** controls for the devices chosen; no cut-off UI; no
      unwanted browser scrolling (Catty v2.55 touch layer).
- [ ] **No external links or redirects inside the game.** Upload the **NP build** (below), which
      hides the streaming-service buttons; the normal build keeps them for itch, Game Jolt and the exe.
- [ ] Guest play without external registration; save progress where the game has progression.
- [ ] Only Y8 SDK ads; playable with ad blockers; no external downloads or payments.
- [ ] Complete, functional, no major bugs.

---

## The NP (no-promo) build

**v1.1, 2026-10-30.** Douglas: "can you make an 'NP' version for us … which hides the URL buttons"
and "roll the no-promo build option into the playbooks i think we might need it a bunch".

DPS games carry promotion on the glass — the music HUD's Copy-URL / streaming-service buttons
(Spotify, SoundCloud, Apple, Tidal), and in some games store or link buttons. Portals that refuse
external links and promotion inside games (Y8 first) get the **NP flavour**: the same build with the
promotion hidden. One codebase, one `live/`, a flag — never a fork.

- **The flag is a tiny file loaded before the game:** `live/<game>-build.js` →
  `window.<GAME>_BUILD = { noPromo: false, noTestControls: false };` Every normal build ships both
  `false`; the NP zip flips both. `noTestControls` (from Catty v2.68) turns off cheat/test keys and drops
  them from every command list — Y8's "remove test controls". NP is therefore **the portal build**.
- **The packager writes the NP zip by overriding that one file** inside an otherwise identical itch
  zip (`<slug>-v<VERSION>-NP-itch.zip`), and refuses to run if the source file does not say
  `noPromo: false` — so the normal zips can never ship NP by accident.
- **Hide, don't delete.** In NP the promo objects are still created (other code positions and re-binds
  them) but are made invisible and non-interactive. The **in-fiction song title and its ornaments stay**
  — the music HUD's catalogue title is allowed on the glass (`SPLASH_AND_CREDITS_PLAYBOOK`).
- **Promo art follows the same rule.** Store promos are shot with the promo buttons hidden, whichever
  flavour the platform gets (Y8 forbids store badges and promotional banners in its images).
- **Verify both flavours** in the harness: normal = buttons shown with input; NP = hidden, no input
  (override the flag file with a route, e.g. Playwright `page.route('**/<game>-build.js', …)`).
- **Y8 advertising is NP-only, and it is a file, not a flag** (v5.42, <!-- DPS:CATTY-V542:2026-11-01 -->). The ad module
  (`live/<game>-y8-ads.js`) and the Y8 CDN tag are added by the packager to the NP zip and nowhere else:
  itch.io, Game Jolt and the exe get no ad code at all, and every ship proves it. If NP ever goes to a
  non-Y8 portal that forbids links, that portal gets the flags, not Y8's ads. Doctrine:
  `Y8_COMPLIANCE_PLAYBOOK` §Ads ride only in the NP zip.
- **Which flavour where:** itch.io, Game Jolt, the exe → normal. Y8 (and any portal whose rules forbid
  in-game links or promotion) → NP. If a later portal needs other changes (Y8's "remove test controls"),
  extend the same flag file with a named field rather than starting a second mechanism.

First used: It's Time To Get Catty! v2.66 (`live/catty-build.js`, `catblaster-v2_66-NP-itch.zip`).

---

## Capture pipeline

The harness that shot the first set (Catty v2.64). Lessons, each paid for once:

- **Driver:** Playwright (`playwright-core`) against the system Chrome, headless, muted, the
  game served from a local static server. Every run through `gentle.py`.
- **Freeze, don't race.** Pause the scene to stop tweens/timers/physics while rendering
  continues. Phaser applies `pause`/`resume` on the *next* step — wait until `isPaused()` is
  true before grabbing and until `isActive()` before going on, or the title scene stays paused.
- **Catch fleeting effects by trapping the game's own call.** Wrap the method that starts the
  effect (`createLightningEffect`, `createBossExplosion`, `spawnBoss`, `showExtendText`,
  `spawnCattyMiniBoss`, `winGame`, `drawInitialTerrain`) and pause *N ms of game time* later with
  `scene.time.delayedCall`. Shoot several N per moment; choose by eye.
- **Native resolution, not upscaled screenshots.** `game.scale.resize(w, h)`, camera zoom and
  `centerOn`, every Text `setResolution(ceil(zoom))`, then `renderer.snapshot`. 1920×1080 at zoom
  2.4 (world band y 0–450 keeps the top HUD whole); 1080×1920 at zoom 3.2 (a 337-px world band);
  4:3 at 1520×1140 (zoom 1.9) downscaled to 760×570.
- **Keys:** Phaser 3.55 drops a key that goes down and up inside one frame — hold every tap
  ≥ 60 ms.
- **Invulnerable without the rainbow overlay:** colliders keep the original `loseLife` function,
  so overriding the method does nothing. Swap `collideCallback` on the colliders instead.
- **Touch:** emulate a phone with real touch events through CDP (`Input.dispatchTouchEvent`).

---

## Ship checklist

- [ ] Y8: 1 – 6 × 760×570 gameplay screenshots, 1 – 6 × 1280×720, 3 × 1920×1080, 3 × 1080×1920,
      3 × 760×570 game cards, the gameplay video (≤ 50 MB), optional 960×720 clip
- [ ] Game Jolt: 1280×720 thumbnail, 2000×500 header, ≥ 10 misc screenshots
- [ ] itch: 630×500 ItchSize cover, ≥ 10 misc screenshots (cover also uploaded as a screenshot if
      it should show on the page)
- [ ] itch and Game Jolt downloads: the HTML zip to play in the browser **and** the Windows portable
      exe (`<Game>-v<VERSION>-win64.exe`, built last and probed — `ELECTRON_DESKTOP_PLAYBOOK`)
- [ ] Every filename carries service(s) and `W x H`
- [ ] No title/splash/menu frame in any Y8 screenshot slot
- [ ] No URLs, badges, prices or text walls in any promo
- [ ] Y8 compliance list above ticked for the build being submitted
- [ ] Y8 gets the **NP** zip; itch, Game Jolt and the exe get the normal build
- [ ] Everything new copied to both landing pads and the game's `_playbooks/`

---

## Field notes

### 2026-10-29 — the founding sitting (It's Time To Get Catty! v2.55 → v2.64)

- The Y8 video and the 1280×720 Y8 screenshots were made first; the promo set followed, shot
  from the rebuilt game (v2.55 hybrid of 2.05 and 2.30) after its art was fixed: opaque sprites
  keyed to real transparency, the Dog Ship turned to face down and given its transparent art.
  **Promo art must come from a build whose art is right** — shooting first would have
  immortalised white boxes and a sideways boss.
- Y8's official Media Guidelines turned out to define exactly the nine-slot set Douglas had
  asked for; the platform docs were the tie-breaker for every size here.
- What was wrong before: no playbook held these sizes; they lived in filenames
  (`ItchSize`, `1280-720 for GameJolt`, `Y8 760 x 570`) and in memory.
- **Shipped the same evening:** v2.64 — itch zip (72 MB), FULL, the first ARCHIVE_FULL (358 MB) and the
  first Windows exe (`ItsTimeToGetCatty-v2.64.0-win64.exe`, 146 MB, probed offline). The promo set was
  shot on the v2.55 build; nothing visible changed after it (2.58 and 2.64 changed storage, audio
  plumbing, packaging and the boot bar), so the shots stand.
- **2026-10-30, v2.66:** the NP flavour shipped (above), and a font audit found Google Fonts had
  silently dropped two of the game's four families since 2025 (UnifrakturCook is bold-only; the music
  font is "Noto Music"). The first portrait Extend! promo had been shot in the fallback serif — **check
  every banner font on the frame before choosing a promo**; reshot after the fix.
- **2026-10-30 — the nine Y8 promos exist** (game root, all well under the caps):
  `Catty_FortressLightning`, `Catty_BossDestroyed`, `Catty_StrongOneWarning` (`- Y8 1920 x 1080`);
  `Catty_DogShip`, `Catty_Extend`, `Catty_SquadronDogfight` (`- Y8 1080 x 1920`);
  `Catty_NeonRuinsArrival`, `Catty_HomingSalvo`, `Catty_GoodJobMastery` (`- Y8 760 x 570`).
  Four harness passes: the first shot all twenty moments; the 4:3 cards were reshot because the full
  frame showed the Copy-URL buttons and two moments were too small or cut at an edge; Extend! and the
  Neon Ruins card were reshot once the fonts loaded. Staging that worked: hold fortress repairs and kill
  the boss in one game step (`bossShields = 0` then a kill in the same evaluate — the fortresses re-zap a
  shield between two calls), and wait for the boss to sit right of centre so its score clears the
  centred sector banner.
- **2026-10-30 — the screenshot set exists (v2.72 build):** 13 itch / Game Jolt misc shots
  (`Catty_Misc01_Title` … `Misc13_GoodJobMastery`, `- Itch GameJolt 1280 x 720`; the Command
  Reference page at `1280 x 960`), `Catty_Title - ItchSize 630 x 500`, `Catty_Title - GameJolt
  1280 x 720`, `Catty_Header - GameJolt 2000 x 500`, and Y8's gameplay slots from the **NP** build —
  six moments (`Catty_Play01_DustPrairie` … `Play06_DogShipRepair`) each as `- Y8 760 x 570` and
  `- Y8 1280 x 720`. How: attract screens framed by freezing the splash scene and placing its scroll
  container (title + cats; the champions table seeded with the owner's real 2025 record; BEST CATTY
  MASTERY into the Command Reference); NP waves driven by game calls, since NP has no test keys.
  Lessons: the **Game Jolt header** keeps the title central by setting the real frame at 75 % over a
  blurred, darkened copy of itself (the 4:1 world band runs the title edge to edge, and mobile crops
  the sides); **ItchSize** from a 4:3 frame is a 5.5 % horizontal squeeze, kinder than clipping the
  title's first and last letters; **additive-blend effects saturate to white in a still** (the wave-50
  Dog Ship's own oversized bullets) — take a second timing; a fortress repair arcing into the Dog Ship
  made the better frame anyway.
- **2026-10-30 — the Y8 gameplay video exists:** `Catty_Gameplay - Y8 1280 x 720.mp4` and `- Y8 960 x 720.mp4`,
  an organic Arcade take from the v2.84 NP build (see §Recording an organic take).
  - The take: 2:42, both 45.3 MB, -16.6 LUFS.
  - It rolls on a wave-2 boss arrival and runs to wave 5 (Salt Flats): four bosses by the game's own rules, three
    falling in 18–25 s, with fortresses repairing boss shields; 2,854 logged sound effects.
  - A first, directed take (hand-spawned bosses, shortcut kills) was thrown away for exactly the reason in
    §Footage follows its purpose.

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



## 2026-11-06 — ALTARCATION v1.60: square splash frames and a calm cover, from the harness
- **2160 x 2160 = a 1080 x 1080 page at deviceScaleFactor 2**, not a 2160 viewport: keycaps and pictograms keep
  the size a player sees. Let the 3D renderer follow (`?shots=1` lifted its 1.5 pixel-ratio cap).
- **A spoken moment cannot be photographed live at 2x under software GL**: the readback takes about a second.
  Check the moment live (the probe's verdict), then hold the voice (a clip that never ends) BEFORE the page starts
  speaking, and pose the state for the still.
- **An animated copyright line on a cover**: stop the next pluck and let the string damp a few seconds of game
  time before the shot (ALTARCATION's Lyre-String Pluck), or the letters are caught scattered.
- The folder Douglas uploads from: `itch-page-v<X_YY>/` at the root, `1 - cover 630x500 (ItchSize)`,
  `2 - splash explanations 2160x2160`, `3 - gameplay 1920x1080`, README.txt with the upload order
  (`tools/itch_page.py`). Gameplay frames are picked by looking at a contact sheet of the harness walk; drop any
  frame with a band that reads like lettering.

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

