# Conforming to Valve — Steam shipping for DPS games

**v1.3 · 2026-09-09 · born on Hidden Warmth (2026 Summer Best).**

This playbook **is** the Valve-conformity rulebook. Live Steamworks
pages were fetched 2026-09-09; a dated URL dump sits in
`docs/VALVE_SEPTEMBER_2026.md` so a later sitting can re-check, not
re-invent. If this file and a blog disagree, **Valve's page wins**.
Industry notes are labelled. **Do not put this document on splash,
attract, or store copy.**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only.**

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\CONFORMING_TO_VALVE_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\CONFORMING_TO_VALVE_PLAYBOOK.md`
Game copies: `<game>/_playbooks/CONFORMING_TO_VALVE_PLAYBOOK.md`

Related: `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` (extant Phaser JS → Steam)
· `ELECTRON_DESKTOP_PLAYBOOK` · `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK`
· `SPLASH_AND_CREDITS_PLAYBOOK`
· `STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` (itch ceilings lift; extra budget = a little more **play**, two payloads, Valve-complete only)
· `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

---

## Canonical Valve pages (do not invent a second rulebook)

- Onboarding / what you may publish: https://partner.steamgames.com/doc/gettingstarted/onboarding
- Steam Direct fee: https://partner.steamgames.com/doc/gettingstarted/appfee
- Content survey: https://partner.steamgames.com/doc/gettingstarted/contentsurvey
- Germany age ratings (mandatory): https://partner.steamgames.com/doc/gettingstarted/contentsurvey/germany
- Indonesia age ratings: https://partner.steamgames.com/doc/gettingstarted/contentsurvey/indonesia
- Store graphical assets: https://partner.steamgames.com/doc/store/assets/standard
- Capsule rules: https://partner.steamgames.com/doc/store/assets/rules
- Library assets: https://partner.steamgames.com/doc/store/assets/libraryassets
- Artwork overrides: https://partner.steamgames.com/doc/store/assets/overrides
- Accolades (quotes/awards go here, not on capsules): https://partner.steamgames.com/doc/store/page/accolades
- Extra store assets (1170px, alt text): https://partner.steamgames.com/doc/store/page/assets
- Review process (what they open): https://partner.steamgames.com/doc/store/review_process
- Release process: https://partner.steamgames.com/doc/store/releasing
- Coming soon: https://partner.steamgames.com/doc/store/coming_soon
- Release dates: https://partner.steamgames.com/doc/store/release_dates
- Release options: https://partner.steamgames.com/doc/store/types
- Trailers: https://partner.steamgames.com/doc/store/trailer
- Steam Cloud: https://partner.steamgames.com/doc/features/cloud
- Cloud Play: https://partner.steamgames.com/doc/features/cloudgaming
- Steam Input: https://partner.steamgames.com/doc/features/steam_controller
- Overlay: https://partner.steamgames.com/doc/features/overlay
- DRM (optional, Valve wrapper only): https://partner.steamgames.com/doc/features/drm
- Game soundtracks (not old DLC): https://partner.steamgames.com/doc/store/application/soundtrackapp
- SteamPipe upload: https://partner.steamgames.com/doc/sdk/uploading
- Local content server (passworded local branches, Sept 2026): https://partner.steamgames.com/doc/sdk/uploading/local_content_server
- Builds: https://partner.steamgames.com/doc/store/application/builds
- Branches / betas: https://partner.steamgames.com/doc/store/application/branches
- Deck / Machine Verified: https://partner.steamgames.com/doc/steamhardware/compat
- Deck / Machine recommendations: https://partner.steamgames.com/doc/steamhardware/recommendations
- Steam branding: https://partner.steamgames.com/doc/marketing/branding
- Discounting: https://partner.steamgames.com/doc/marketing/discounts
- Visibility: https://partner.steamgames.com/doc/marketing/visibility
- Wishlists: https://partner.steamgames.com/doc/marketing/wishlist
- Steam Next Fest: https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest
- Creator sale pages (adhoc banned 2026-07-09): https://partner.steamgames.com/doc/store/promo/creatorpages

---

## The one sentence

> **Steam gets an unpacked 64-bit Windows folder of the same `live/`
> Electron wrap, file saves under `%APPDATA%` for Auto-Cloud, a default
> controller config that can reach every verb, capsules that are only
> title plus art, gameplay screenshots and a gameplay-first trailer,
> an honest AI and age survey, and no Steamworks SDK until there is a
> real AppID.**

The itch zip and the jam portable exe stay. Steam is not a fork of the
game. It is floor 3 configured so Valve's store, library, overlay,
Deck/Machine review, and Cloud can accept it.

---

## The release sequence (this is the law)

Valve's own order. Do not skip steps. Store checklist must be in review
**before** you can submit the build.

https://partner.steamgames.com/doc/store/releasing
https://partner.steamgames.com/doc/store/review_process
https://partner.steamgames.com/doc/gettingstarted/onboarding

```
1. Steamworks onboarding
   digital paperwork · tax/bank (name must match) · $100 Direct fee
2. AppID exists. Still no steam_appid.txt = 480.
3. First titles: 30-day clock starts at fee payment.
4. Fill store checklist (capsules, ≥5 gameplay shots, trailer,
   copy, tags, sysreq, survey/IARC including Germany, price).
5. Mark store presence ready for review.
   Typical 3–5 business days. Submit ≥ 7 business days before
   you want the page live.
6. Valve marks the page Ready for release.
7. Post as Coming Soon. Clock: ≥ 14 days live.
   Inside 14 days of the shown date the date is locked unless
   you write Valve.
8. Upload the near-final build to a passworded beta branch.
   Soak. Then set default in App Admin (cannot auto-set default
   from the uploader).
9. Mark build ready for review (only after store is in/after review).
   Typical 3–5 business days. Plan ≥ 7. They launch it.
10. Both checklists approved.
11. You press Release App → Publish Now → Release Now.
    Approved titles do not auto-ship.
12. After that you may patch freely. First review is the gate.
13. Compat review (Deck / Machine) is a separate queue. Request it
    only after a standard build review has passed. Results
    auto-publish in ~one week if you do nothing. Does not block
    Steam release.
```

Permissions required to post Coming Soon or Release App:
**Publish app changes to Steam** and **Manage pricing and discounts**.

---

## What Valve will reject (content)

From Steamworks onboarding. Do not ship:

1. Hate speech
2. Nude or sexually explicit images of real people
3. Adult content that isn't labelled and age-gated
4. Libel
5. Content you do not own or have adequate rights to
6. Content that violates the law where it will be available
7. Patently offensive / shock content
8. Exploitation of children
9. Malware / unexpected harm to the PC
10. Credential or financial theft
11. Video not related to a shipped Steam product
12. Non-interactive 360 VR video
13. Crypto / NFT / blockchain-issuance apps
14. Advertising-based business models
15. Content payment processors will refuse (certain adult-only)

Hidden Warmth is a general-audience science-fantasy action game with
cartoon combat and no user accounts. That is the survey. Adult-only
sexual content requires **both** store and build in the queue before
the page can be marked ready — we are not that.

---

## What Valve's reviewers bounce (store, then build)

These are the checks on `doc/store/review_process`. A sitting that
"has capsules" still fails if it fails these.

**Store presence**

- Page may only show features and content that **ship at launch**.
  Incomplete or "coming later" screenshots, trailers, and feature
  bullets come out, or the description must say they are not out yet.
- Capsules must include a **readable product title or logo**.
- Screenshots **only gameplay**. No concept art, pre-rendered
  cinematics, awards, marketing copy, or written descriptions.
  Splash crops are marketing copy. They bounce.
- Description is detailed and coherent. **No links to other websites**
  in that section.

**Product build**

- Must **start** on every OS listed on the store page.
- Every store-page feature is in **this** build.
- In-game purchases go through **Steam Wallet** only (we have none).
- A crash on first start is the usual indie failure.

You should submit a near-final build. You may keep updating during and
after review.

---

## The Steam artifact is not the portable exe

| Who | What they get |
|---|---|
| itch / jam | `hidden-warmth-vX_YY-win64.exe` (electron-builder **portable**) |
| Steam depot | `dist-desktop/win-unpacked/` (electron-builder **dir**) |

Steam installs. A self-extracting portable is a launcher. Launchers
fail Deck/Machine Verified unless they are fully pad-navigable. Valve
**recommends against launchers**. Do not upload the portable as the
depot.

```
npm run dist          # portable (jam)
npm run dist:steam    # --win dir  → win-unpacked
```

`ELECTRON_DESKTOP_PLAYBOOK` already said this; Hidden Warmth v0.11
makes the dir target a first-class script.

### The fourth zip: `<slug>-vX_YY-win-unpacked.zip` (every EXE build)

**Standing rule, every DPS game, current and future (Douglas, 2026-09-22):**
whenever a sitting builds the Windows EXE, it also zips
`dist-desktop/win-unpacked/` into the **game root**, beside the other three:

| # | Zip | Who it is for |
|---|---|---|
| 1 | `<slug>-vX_YY-itch.zip` | itch Kind=HTML (lean) |
| 2 | `<slug>-vX_YY_FULL.zip` | dual-path source of record |
| 3 | `<slug>-vX_YY_ARCHIVE_FULL.zip` | everything, uncapped |
| 4 | **`<slug>-vX_YY-win-unpacked.zip`** | **the Steam depot, ready to upload** |

Plus the portable `<slug>-vX_YY-win64.exe` for jams and direct download.

- The archive's single root folder is `win-unpacked/`, so extracting it
  reproduces exactly what `ContentRoot` in `depot_build.vdf` points at. That
  makes it a clean SteamPipe upload with no re-zipping by hand.
- Build it **after** `npm run dist` finishes, **alone** (session hygiene: zips,
  electron-builder and UBT never overlap).
- Verify it before calling it shipped: the exe is present, `resources/app.asar`
  is present, and the version inside the asar's `package.json` matches `VERSION`.
- KEEP-FOREVER like every other ship zip. First instance: Flight of the
  Flightless v25.00 (`FlightOfTheFlightless_v25_00_win-unpacked.zip`, pre-rule
  name). From v25.60 on the house name above.
- Reference tool: `Penguin Game BU-GD Game 2026-04-10/tools/package_steam_depot.py`
  (copy per game; it reads the version and slug, writes the zip, verifies it).

---

## Saves = files, not only localStorage

Steam Cloud (Auto-Cloud or ISteamRemoteStorage) syncs **files**.
`localStorage` inside Chromium is not a Cloud path.
https://partner.steamgames.com/doc/features/cloud

Desktop writes JSON under:

```
%APPDATA%\Hidden Warmth\saves\register.json
%APPDATA%\Hidden Warmth\saves\scores.json
%APPDATA%\Hidden Warmth\saves\run.json
%APPDATA%\Hidden Warmth\saves\options.json
```

Each write is **atomic**: `.tmp` + `fsync` + previous file rotated to
`.bak`. Load tries the main file, then `.bak`. Steam Auto-Cloud syncs
`*.json` (not `.tmp` / `.bak`).

Steamworks Auto-Cloud (once the AppID exists):

- Root: `WinAppDataRoaming`
- Path: `Hidden Warmth/saves`
- Pattern: `*.json`
- **Do not** cloud graphics/resolution settings. We do not store those
  in the save files.

Web/itch keeps the localStorage fallback. Same schema.

**Crash-safe Windows (v0.21, this playbook requires it):** a
Steam/Electron build must not look frozen or eat the last descent.
Boot overlay on first paint, Windows taskbar progress, flush the run
on quit, HUD heartbeat `SAVED` / `saved Ns ago`. Deck Verified will
treat a black window as a hang. Implementation:
`ELECTRON_DESKTOP_PLAYBOOK` §Crash-safe Windows.

Steam Client **2026-09-01**: shutdown **waits for cloud sync** of the
game that just exited. Atomic fsync + quit flush is the game-side half
of that client change.

**Cloud Play / GeForce NOW** (`doc/features/cloudgaming`): each session
may be a new VM. No Steam Cloud (or equivalent) → players lose saves.
Opt-in is a partner-site checkbox after the Cloud Gaming addendum.
Hidden Warmth's Auto-Cloud path is what makes that checkbox honest.

---

## Controller (Deck / Machine Verified)

https://partner.steamgames.com/doc/steamhardware/compat
https://partner.steamgames.com/doc/steamhardware/recommendations

Default config must reach **all** content with **no in-game toggle**.
Players must not flip a setting to enable the pad.

Hidden Warmth Standard Gamepad (Steam Input gamepad emulation works
on this without steamworks.js):

| Verb | Keyboard | Pad (Xbox / Deck / Steam Controller) |
|---|---|---|
| Ride | A/D, arrows | Left stick / D-pad |
| Jump / confirm | W, Space, Enter | A |
| Charge | Z, J | B |
| Wake hearth | X, K | X |
| Map | M | Y |
| Pause | P, Esc | Start |
| Next splash | X | RB |
| Heat-scan | Tab | LB |

On-screen glyphs follow **last input**. Keyboard last → keyboard
hints. Pad last → `(A) (B) (X) (Y)`. Keyboard glyphs must **not**
show when a pad is the active device. That is the Deck glyph rule
without the Steam Input glyph API. After AppID, prefer the Steam Input
API so glyphs match Deck vs Xbox vs Steam Controller automatically.

No character-naming, so no on-screen keyboard is required. If a later
game asks for a save name or lobby name, it **must** call
`ShowGamepadTextInput` / `ShowFloatingGamepadTextInput` or ship a
pad-only text entry, or Verified becomes Playable.

`steam/input/actions.vdf` is the In-Game Actions file to upload in
Steamworks when the AppID exists. Until then, Steam's default Xbox
template plus this table is the partner-site default config.

**Hardware badges, 2026.** Valve tests Steam Deck, Steam Machine, and
other SteamOS devices.

- Deck Verified **implies** Steam Machine Verified.
- Machine floor: **30 fps at 1080p**, same pad rules. No display/text
  test (TV size varies). Machine is ~6× Deck.
- Steam Frame is **standalone VR** (90 fps VR / 30 fps 2D at 1280×720).
  Hidden Warmth is not VR. **Do not claim Frame.**
- Compat review does not block Steam release. You may request it for
  an unreleased title **after** a standard build review. Results
  auto-publish in about a week if you take no action. You cannot hide
  the game from the Deck/Machine store.

Verified vs Playable vs Unsupported: missing default pad, wrong
glyphs, a launcher, or a "Linux/GPU unsupported" dialog drops you to
Playable. Proton/middleware holes drop you to Unsupported. We have no
anti-cheat and no extra launcher on the depot.

---

## Overlay, instance, privileges

- Single instance (`requestSingleInstanceLock`). Second launch focuses
  the first window.
- `requestedExecutionLevel: asInvoker`. Never require Administrator.
- `nodeIntegration: false`, `sandbox: true`, `contextIsolation: true`.
- Fullscreen is Chromium `setFullScreen`, not exclusive DirectX. Overlay
  can inject.
- F12 / DevTools only when unpackaged.
- No crash of the Steam overlay by disabling GPU or using a foreign
  DRM wrapper. We do **not** wrap the exe in Steam DRM until Valve's
  wrapper is applied from Steamworks on a real AppID
  (https://partner.steamgames.com/doc/features/drm). Optional; Auto-Cloud
  games often skip it.

**Do not ship `steam_appid.txt` containing `480` (SpaceWar).** That
makes Steam treat the build as someone else's game. Leave AppID blank
until Steamworks issues one; then write it beside the exe *and* in
the SteamPipe VDF.

Steamworks SDK / `steamworks.js` is **not** wired until that AppID
exists. Overlay still works for many Electron titles without it;
achievements, Rich Presence, and official Steam Input runtime init
wait for the ID. SDK **1.65** (July 2026) adds Machine / Frame /
Steam Controller detect APIs — still AppID-gated.

---

## Resolution, text, Proton

- Internal render 1280×720, **letterboxed** in the window (Deck 1280×800
  preferred, 1280×720 accepted). Do not stretch.
- HUD type is ≥ 13px at 1280×720 (Deck **minimum 9px** at 1280×800;
  Valve **recommends 12px**).
- Default config is 60fps-capable 2D canvas. Deck Verified floor is
  **30 fps @ 800p**; Machine Verified is **30 fps @ 1080p**.
- No "Linux/GPU unsupported" dialogs. Proton runs the Windows build.
- No extra launcher on the depot.

---

## Store presence (capsules, shots, trailer)

https://partner.steamgames.com/doc/store/assets/rules
https://partner.steamgames.com/doc/store/assets/standard
https://partner.steamgames.com/doc/store/trailer

Capsule rules (in force since 2022-09-01, confirmed strict in 2026 store review).
Base capsules must contain **game artwork and the game title ONLY**.

- **No secondary text, taglines, or genre blurbs** (e.g. "A mounted-cavalier roguelike across the multiverse"). Valve review strictly rejects descriptive/marketing sub-lines as non-title text; only the game title itself is permitted.
- No review scores (Steam or press)
- No award names, symbols, or logos
- No discount marketing ("On Sale", "90% off")
- No other products, sequels, or franchise ads
- No miscellaneous text, jam badges, "wishlist now"
- Library Capsule: title logo + art ONLY. No taglines or genre text.
- Library Hero: **no words at all** (artwork only, no logo, no title).
- Library Logo: wordmark (+ optional mark) on transparency only.
- All capsules: PG-13 art, readable name, correct pixel size, seamless composition with zero blocky gaps.

Quotes, scores, and awards go in **Store Page Accolades**, not on
capsules. https://partner.steamgames.com/doc/store/page/accolades

Time-limited extra text (update / event) is **Artwork Override** only:
≤ one month, **localized** into every language the game supports, and
only to describe new content. Do not bake that into the base set.

Do **not** put Valve, Steam, or Steam Deck logos on our capsules
except where branding guidelines allow an "Available on Steam" badge
in *our* marketing **off-store**. Store capsules are not that place.
https://partner.steamgames.com/doc/marketing/branding

Required uploads (August 2024 sizes; old 1× sizes refused):

| Asset | Size | Words |
|---|---|---|
| Header capsule | 920×430 | title + art (Daily Deal uses this) |
| Small capsule | 462×174 | logo nearly fills; must read at 120×45 |
| Main capsule | 1232×706 | title + art |
| Vertical capsule | 748×896 | title + art |
| Screenshots | ≥ 1920×1080, 16:9, **≥ 5** | **gameplay**, HUD on; mark **≥ 4** all-ages |
| Page background | 1438×810 | optional, ambient |
| Library capsule | 600×900 | title + art |
| Library hero | 3840×1240 PNG | **no words** |
| Library logo | 1280×720 PNG | wordmark, transparent |
| Library header | 920×430 | title + art |
| Client icon | 32×32 | no words |

Generate capsules from `tools/steam_capsules.py`. They live in
`steam/assets/`.

**Screenshots.** Valve: exclusively gameplay. HUD on is helpful.
Menus only if they are a unique component. Mark ≥ 4 "suitable for all
ages" (no gore, violence, suggestive themes) or hover/front-page
slots skip you. **Hidden Warmth's current four files are splash
crops. They will bounce. Replace with ≥ 5 in-game 1920×1080 shots
before Mark as ready for review.**

**Trailer is required to release.** First trailer is **Gameplay**
(player view, HUD on). Spec: ≤ 1920×1080, 30/29.97 or 60/59.94 fps,
5000+ kbps, H.264 + AAC preferred, `.mp4` / `.mov` / `.wmv`. Stereo
audio. 16:9 preferred. Cannot hit Release App while a trailer is
encoding. Steam auto-cuts a 6-second **microtrailer** from the first
visible video (six 1-second slices) — put real play in the first
seconds. Custom poster must be a **frame from the video**, 1920×1080,
avoid text. First two trailers sit above screenshots.

Industry (not Valve law, matches Valve's "gameplay trailers first"):
no logo intro; gameplay in the first ~10 seconds.

A page-screenshot JPEG is full range. `-pix_fmt yuv420p` alone still
writes `yuvj420p`. Scale `in_range=full:out_range=limited` and tag
`-color_range tv` with bt709 so the stream reports
`yuv420p(tv, bt709)`. ffmpeg may warn that the pixel format is
deprecated after that scale. An author rule `display: flex` beats the
HTML `hidden` attribute, so a capture card stays on screen until
`[hidden]` is `display: none !important`.

Riders' finished capsules and trailer are in the Riders section.
That title's store art comes from `tools/capsules_from_raw.py`.
Leave `tools/steam_capsules.py` for the other titles.

**About-this-game extra images** (`doc/store/page/assets`): 1170px
wide recommended, PNG/JPG/GIF/WEBP/MP4/WEBM, animations ≤ 12 s, alt
text required. Not a substitute for the five gameplay screenshots.

---

## Store copy (what the page may say)

Partner-site fields, drafted in `steam/STORE_COPY.md`:

- Short description ≤ 300 characters
- Full description: detailed, coherent, **no off-site links**
- Feature bullets: only verbs the **current build** has
- Tags: first tag is the genre. "Metroidvania" is a tag. Naming
  another product on a capsule is not.
- System requirements: every listed OS must actually launch
- Coming-soon blurb: same as short description

Credits on the Steam page stay the short dry template
(`SPLASH_AND_CREDITS_PLAYBOOK`). Provenance and influence lists stay
in `docs/`. Do not write a second Steam essay on glass.

---

## Content survey, AI, age ratings

https://partner.steamgames.com/doc/gettingstarted/contentsurvey
https://partner.steamgames.com/doc/gettingstarted/contentsurvey/germany

Draft answers live in `steam/CONTENT_SURVEY.md`. Not legal advice.
Complete IARC inside Steamworks; do **not** print a guessed PEGI/ESRB
string on a capsule.

**Germany** has a mandatory age-rating path. **Indonesia** has its
own. Fill both when the AppID exists.

**Generative AI (Valve rewrite 2026-01-17, still current).** Two
buckets:

1. **Pre-generated** — content that ships and players consume (art,
   audio, narrative, localisation, store/marketing art).
2. **Live-generated** — content produced during play. Needs guardrails.

Disclose player-facing generated content. Do **not** disclose
efficiency tools (Copilot-class code assist, meeting transcripts).
Valve: "Efficiency gains through the use of these tools is not the
focus of this section."

Hidden Warmth: **pre-generated visuals** (sprites, tiles, splash, key
art generated then edited). Music is original (Douglas P. Stoothoff).
No generated voice. No runtime generator. Paste the survey paragraph
from `CONTENT_SURVEY.md` into Steamworks. It will appear on the store
page as "AI Generated Content Disclosure." **Never put that paragraph
on splash.**

Lying on the survey is how games get taken down for rights issues.
A 2025–2026 market note that disclosed titles get fewer reviews is
not a reason to lie.

---

## First-title calendar, money, events

- **$100 USD** Steam Direct fee per app; returned after **$1,000**
  adjusted gross. https://partner.steamgames.com/doc/gettingstarted/appfee
- Tax/bank identity must match the legal name. Verification 2–7 days;
  watch email for extra documents.
- First titles: **30 days after the fee** **and** **14 days Coming Soon**.
- You pick the date. Valve does not ship you. **Release App** is the
  button.
- Inside 14 days of the shown date, you cannot change it without
  contacting Valve (upcoming-releases lists have started).
- Launch discount optional. Valve suggests **10–15%**, min 7 / max 14
  days, cap **40%**. https://partner.steamgames.com/doc/marketing/discounts
- You **cannot raise price** within 30 days of release.
- **Ad-hoc** Developer / Publisher / Franchise sale pages ("Studio's
  July Sale") are **not** allowed as of **2026-07-09 10:00 PT**. Use
  the Developer & Publisher homepage. One calendar-year sale page
  remains. https://partner.steamgames.com/doc/store/promo/creatorpages
- Steam Next Fest: a title may appear **once** and needs a **public
  demo**. October 2026 edition is on the calendar.
  https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest

---

## SteamPipe (when the AppID exists)

1. Fill `steam/app_build.vdf` and `steam/depot_build.vdf` with the real
   AppID / DepotID.
2. ContentRoot = `dist-desktop/win-unpacked`
3. `steamcmd +login … +run_app_build steam/app_build.vdf`
4. Set the build live on a **passworded** beta branch first. Soak, then
   default. You **cannot** auto-set default live from the uploader;
   do it in App Admin. Post-release default updates need mobile/SMS
   auth. https://partner.steamgames.com/doc/store/application/builds
5. Newly created **local** SteamPipe branches (Local Content Server)
   must be password-protected as of September 2026.
   https://partner.steamgames.com/doc/sdk/uploading/local_content_server
6. Enable Auto-Cloud on `WinAppDataRoaming / Hidden Warmth/saves / *.json`.
7. Upload `steam/input/actions.vdf` as the default Steam Input config.
8. Upload `steam/assets/` capsules. Hero has no words.
9. Place `steam_appid.txt` (one line, the real AppID) next to
   `Hidden Warmth.exe` **only** for local testing outside the Steam
   client. Never `480`.

---

## How a sitting conforms (agent / human)

1. Read this playbook. Do not invent a second Steam.
2. Run `python tools/valve_check.py`. FAIL is a real debt.
3. Depot is `win-unpacked`. Portable stays jam.
4. Saves are files, atomic, Auto-Cloud path, no gfx in those files.
5. Boot is a bar, not a black window.
6. Pad reaches every verb on the default config. Glyphs follow last input.
7. Capsules: title + art. Hero: no words.
8. Screenshots: ≥ 5 **gameplay** 1920×1080, ≥ 4 all-ages. Splash crops
   do not count.
9. Trailer: required, Gameplay category, HUD on, first seconds are play.
10. Store copy: no off-site links, no unshipped features, no other
    products on capsules. Credits stay short and dry.
11. Content survey: IARC + Germany + Indonesia + AI buckets. AI text
    in Steamworks, not on splash.
12. No `steam_appid.txt` = 480. No SDK until a real AppID.
13. Sequence: store review → Coming Soon ≥ 14 days → build review →
    you press Release App. First titles also wait 30 days after the fee.
14. After build review: request Deck/Machine compat. Do not claim Frame.

KEEP-FOREVER: never overwrite a prior zip or exe to "tidy Steam."

---

## Hidden Warmth remaining Valve debt

Already aligned: unpacked depot, Auto-Cloud path, atomic saves, boot
progress, Standard Gamepad + last-input glyphs, no admin, no SpaceWar
480, capsule **sizes**, hero has no words, short dry credits, AI
survey **draft**.

Still Valve-blocking or Valve-risky:

1. Screenshots are splash crops, and there are four. Need ≥ 5 in-game
   1920×1080, HUD on, ≥ 4 marked all-ages.
2. No trailer. Required to release.
3. No real AppID → no SteamPipe, no Auto-Cloud checkbox, no default
   controller upload, no compat-review request, no Coming Soon.
4. Germany / Indonesia age-rating fields are unfilled (no AppID).
5. Store copy must not promise features the current build lacks.

---

## Soundtrack app (not classic DLC)

https://partner.steamgames.com/doc/store/application/soundtrackapp

If the user asks for a "soundtrack DLC" on Steam, Valve's product is a
**soundtrack app** associated with the game — created from the parent
landing page under **Associated Packages, DLC, Demos, And Tools**.
Do **not** create Downloadable Content for an album.

Why: anyone can buy it (DLC requires the game); it downloads without
the game; files land in Steam Music, not the game install; the store
can surface it as a soundtrack; revenue still counts toward the parent
for revenue-share.

Minimum: album cover, one MP3 depot (zip upload is enough), metadata
(artist, track titles). Best: a second **optional high-quality**
depot (FLAC/WAV in a `FLAC` subdirectory) — only when lossless
masters exist. Do not transcode mp3 → fake FLAC.

Steam Music **play order is the filename** (`01 - Title.mp3`, leading
zero if ≥ 10 tracks). ID3 still supplies track / title / artist /
album. Unique track numbers across discs.

Release: associated soundtrack + **released** parent → ship as soon as
the soundtrack's store and content are approved. Stand-alone
soundtrack (no parent on Steam) still needs 14 days Coming Soon.

Hidden Warmth kit: `steam/soundtrack/`. Human steps after the game
AppID: game `ROADMAP.md` §Soundtrack DLC after you are on Steam.
Do not invent AppIDs. Do not put the OST in the game depot.

---

## Checklist (Hidden Warmth v0.11+)

- [x] Unpacked 64-bit Windows dir target
- [x] Portable exe still produced (jam), not used as the depot
- [x] Saves as files under `%APPDATA%\Hidden Warmth\saves`
- [x] Auto-Cloud path documented; no gfx settings in those files
- [x] Atomic fsync + `.bak`; boot progress + taskbar; quit flush; SAVED HUD (v0.21)
- [x] Standard Gamepad reaches every verb; glyphs follow last input
- [x] IGA file ready to upload
- [x] Letterboxed 1280×720; no stretch on 16:10 Deck
- [x] Single instance; asInvoker; no admin
- [x] No steam_appid 480
- [x] Capsules generated; hero has no words
- [x] Store copy + content survey answers in `steam/`
- [x] Privacy: no telemetry, no ads, no accounts
- [x] AI survey draft (pre-generated visuals, no live gen) in CONTENT_SURVEY
- [ ] Real AppID (Steamworks onboarding — human). First titles: 30-day fee wait.
- [ ] steamworks.js + achievements (after AppID)
- [ ] Trailer (required; gameplay first, HUD on)
- [ ] ≥ 5 **gameplay** 1920×1080 screenshots; ≥ 4 marked all-ages (splash crops do not count)
- [ ] Coming-soon page live 14 days
- [ ] Store presence review, then build review, then Release App
- [ ] Deck / Machine compat request (after build review). Do not claim Frame.
- [ ] Soundtrack app (after game AppID): associated soundtrack, not DLC.
      Zip `hidden-warmth-v0_34-soundtrack-mp3.zip`. See ROADMAP.

`tools/valve_check.py` reprints the tree half of this. Partner-site
half is human.

---

## Field notes

- **2026-09-09 (Hidden Warmth v0.11):** First sitting that treated
  Steam as a conforming target, not a later marketing idea. Electron
  43 + builder 26. Portable stays the jam download. Depot is
  `win-unpacked`. Gamepad is HTML5 Standard mapping so Steam Input
  emulation works before an AppID. File saves exist so Auto-Cloud is
  a partner-site checkbox, not a rewrite.
- **2026-09-09 (Hidden Warmth v0.21):** Windows/Steam depot gets crash-safe
  emphasis. Boot bar + taskbar progress so the exe never looks hung.
  Atomic disk saves with `.bak` so a crash cannot eat `run.json`. Quit
  flushes. HUD shows last-saved. Web overlay stays lighter. CONFORMING
  TO VALVE includes this; a black window fails Deck hang-detection in
  spirit even if the survey is clean.
- **2026-09-09 (scrape → v1.2):** Live Steamworks docs folded **into
  this playbook** as the release sequence, reviewer bounce list,
  trailer/screenshot law, AI/Germany survey, first-title calendar,
  Machine Verified, cloud-sync-on-quit, and "how a sitting conforms."
  Dated URL dump remains `docs/VALVE_SEPTEMBER_2026.md`. Valve's page
  wins if a blog disagrees.
- **2026-09-09 (Hidden Warmth v0.30):** Named (J)ourney files are
  Auto-Cloud files too: `journeys.json` + `journey-*.json` beside
  `run.json` under `%APPDATA%\<Product>\saves`. Quit flush must write
  them. Depot is still `dist-desktop/win-unpacked/`, **not** the
  portable. After the v0.26 music drop that unpacked folder **lags**
  `live/` until a named `npm run dist:steam` sitting. Do not upload an
  old unpacked tree and call it 0.30. Agent accents for that sitting:
  `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.1.
- **2026-09-09 (itch vs SteamPipe):** Kind=HTML remains 1,000 files /
  500 MB / 200 MB per file. SteamPipe does not. Cloud `FileWrite` is
  100 MB per call; you set the per-user quota in App Admin. Do not
  starve the depot of catalogue music because itch HTML would choke.
  `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` v1.1.
- **2026-09-09 (Hidden Warmth v0.34 · soundtrack app):** Album is a
  Valve **soundtrack app**, not classic DLC. Kit in
  `steam/soundtrack/`. Copy never re-encode. Filenames `01`–`14`.
  Zip-upload path first; steamcmd VDFs stay AppID 0. FLAC deferred
  until lossless masters exist. Human post-AppID steps live in the
  game ROADMAP. v1.3.

- **2026-10-22 (played bed vs soundtrack app).** "Copy never re-encode"
  still governs `steam/soundtrack/`. The game's played music and SFX
  are the other step: `polyitch -opus` writes Vorbis Ogg into every
  itch zip and 96 kbps Opus into the Electron exe, and leaves the
  masters. Opus is not an itch file. Doctrine:
  `MUSIC_CONVERSION_PLAYBOOK` §polyitch -opus and §What the first pass taught.

*Append a dated field note. Do not rewrite history.*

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
Verify the actual packaged EXE, its version and runtime asset/backend loading; retain every required artifact tier.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.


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

## Riders of the Nine Planes — Steam, 2026-10-30

This section is Riders only. Every other DPS game still waits for its own AppID: no `steamworks.js`, no `steam_appid.txt`, and the VDFs stay at AppID 0 until that id exists. Do not copy 5538240 onto another title. AppID 480 is refused in code.

The repo is `D:\DPS Phaser Projects\Rider Of The Nine Planes`. The folder name is singular Rider. The Repurpose Nine Planes tree is a different project. Catty is a different game.

Product version is **11.83.0**. That build is the one with the in-saddle exit and the controller work (one standard-pad scheme, plus Steam Input when Steam launched the process). The win-unpacked tree from 2026-10-24 is v11.82.0 and has neither. Steam build **26341018** is that October tree. Do not upload it again and call the controller boxes true. The launch executable stays `Riders of the Nine Planes.exe`.

The controller table earlier in this playbook is Hidden Warmth's verb list. Riders uses the map in this section.

### Store item

- AppID **5538240**. That is the number in the partner URL `apps/associated/5538240` and on the depots page. It lives in `steam/APPID`, one line. `RNP_APPID` overrides it. `0` and `480` do not.
- **1416552 is not this app.** That number was a sample. It was written into `App Data.txt` on the "Created store item" line and then copied into the build script. steamcmd will scan the files and then the server answers `Failed to initialize build on server (Invalid Parameter)` when app 1416552 is paired with depot 5538241. Depot 5538241 belongs to app 5538240.
- Packages, recorded in `Steamworks Stuff 2026-10-30\App Data.txt` under the Riders package names: **1910087** Developer Comp, **1910088** Beta Testing, **1910089** retail. Do not overwrite that file. The price note is in it too.
- `steam/app_build.vdf` app id is **5538240**. `steam/depot_build.vdf` depot id is **5538241**. Never 480. The soundtrack VDFs stay at 0 until a soundtrack app exists.
- The next `dist:steam` copies `steam/APPID` to `steam_appid.txt` beside the exe (`extraFiles`). That file is how a local exe finds the AppID when Steam did not launch it. It is not a substitute for a Steam launch. It does not sit in the repo root.

### Uploading the Windows build

The partner site has no file picker for the game. `steamcmd` sends the folder. The finished build shows up at `https://partner.steamgames.com/apps/builds/5538240`. Set it live there. The script cannot set the default branch. The launch exe is set on `https://partner.steamgames.com/apps/config/5538240` to `Riders of the Nine Planes.exe`.

Install `steamcmd` once. Download `https://steamcdn-a.akamaihd.net/client/installer/steamcmd.zip` and unzip it so `C:\steamcmd\steamcmd.exe` exists. Windows 11 does not know the name until `C:\steamcmd` is on the user Path. A command window that was already open still says `steamcmd` is not recognized. Open a new window. The first run spends a minute updating itself.

Log in as the build account `exedexesBuild`. That account should have only Edit App Metadata and Publish App Changes To Steam. Leave the password off the command so `steamcmd` asks for it. The first login on a machine asks for the Steam Guard code from that account's email.

The command, from any folder:

`steamcmd +login exedexesBuild +run_app_build "D:\DPS Phaser Projects\Rider Of The Nine Planes\steam\app_build.vdf" +quit`

`steamcmd` looks for a relative script beside itself, in `C:\steamcmd`. Typing `steam\app_build.vdf` from the Riders folder produces `App build file does not exist`. Pass the absolute path.

Send `dist-desktop\win-unpacked\`, the folder with `Riders of the Nine Planes.exe` at the top. After `tools/ship.sh 11.83` that folder is v11.83.0. The sealed zip `rider-of-the-nine-planes-v11_82-win-unpacked.zip` is the October exe and stays sealed. Do not upload a zip. Do not upload the outer unzip folder. That outer folder only contains another `win-unpacked`.

`contentroot` and `buildoutput` are absolute paths, with no trailing backslash. A backslash against the closing quote is an escaped quote in a KeyValues file. A relative `..\dist-desktop\win-unpacked` was measured from the command window, not from the script. A window already sitting inside `win-unpacked` made Steam look for `dist-desktop\dist-desktop\win-unpacked` and answer `Invalid content root`.

Both `steam/app_build.vdf` and `steam/depot_build.vdf` set that `contentroot` to `D:\DPS Phaser Projects\Rider Of The Nine Planes\dist-desktop\win-unpacked`. Depot 5538241 maps `LocalPath` `*` onto `DepotPath` `.` with Recursive 1. The typed line names the script. The two scripts name the folder.

A window opened before `C:\steamcmd` was on the Path still does not know the name `steamcmd`. Call the exe:

`C:\steamcmd\steamcmd.exe +login exedexesBuild +run_app_build "D:\DPS Phaser Projects\Rider Of The Nine Planes\steam\app_build.vdf" +quit`

That upload prints `WARNING! File steam_appid.txt shouldn't be included in Steam depots.` and continues. The file beside the 11.83 exe is one line, `5538240`. Steam already knows the app when the client launches the game. The warning is about a development hint used by a double-click outside the client. This file says 5538240, the real app. The playbook already refuses a file that says 480. Let the upload finish. `readAppId()` in `desktop/steam_input.js` passes the number from `steam/APPID` into `steamworks.init`. In steamworks.js 0.4.0, `init(appId)` searches for `steam_appid.txt` only when the id is undefined. A later depot may exclude the file if the warning should go away. No BuildID for the 11.83 upload is recorded here. Build **26341018** is still the October 11.82 tree.

Add Playtest App on `apps/associated/5538240` creates a child app. It does not receive this upload. A playtest build never becomes the release build.

### Price

US **$14.99**. Let Steam derive the other currencies. An optional first-week 15% discount displays $12.74. The listed price stays $14.99. One edition. A raise toward $19.99 waits on reviews and a clearer ride screen. Caves of Qud at $29.99 is the ceiling, and it is not the launch price.

### System requirements

These fields describe the v11.82.0 Electron win-unpacked, not the Unreal editor tree. x64 only. Electron 43.7.1, Chromium 150. The window opens at 1280×800 and shrinks to 960×540, which already meets the laptop bar. Single-player. Network not required. Storage 1 GB. The unpacked tree measured for that build was 181 files and 629,598,602 bytes. The depot zip is about 367 MB. The build ships `d3dcompiler_47.dll` and a Vulkan fallback. The RAM figures are practical, not a measured crash floor.

| Field | Minimum | Recommended |
| --- | --- | --- |
| OS | Windows 10 64-bit or later | Windows 10 64-bit or later, including Windows 11 |
| Processor | 64-bit x64 with SSE3 | 64-bit x64 with SSE3 |
| Memory | 4 GB RAM | 8 GB RAM |
| Graphics | DirectX 11 compatible | DirectX 11 compatible |
| DirectX | Version 11 | Version 11 |
| Network | Not required | Not required |
| Storage | 1 GB | 1 GB |
| Sound | Speakers or headphones | Speakers or headphones |
| Additional Notes | Keyboard and mouse. Window 1280×800, shrinks to 960×540. Single-player. 64-bit only. | Same |

Add "a standard controller is supported (Xbox, DualShock, DualSense)" to Additional Notes only after a build that contains this code has been played with a pad. Leave the store sentence as keyboard and mouse until that yes is true.

### Screenshots

`Steamworks Stuff 2026-10-30`. Eleven frames. Seed 8840, Ember Nightmare. Do not reshoot. Do not overwrite `App Data.txt` or `shot-v1182.js`.

`01-title`, `02-menagerie`, `03-heraldry`, `04-the-steppe`, `05-ember-column`, `06-the-rime`, `07-the-ninth-seal`, `08-the-march`, `09-a-town`, `10-the-aleph`, `11-the-coronation`.

Run the harness from this repo. A Catty working directory cannot see `tools/register_hooks.mjs`.

`node --import ./tools/register_hooks.mjs tools/v1182_harness.mjs`

That prints `V1182 OK`. Photographs launch with `npx electron .` plus `RNP_SHOTS` and optional `RNP_SHOTS_SCRIPT`. The October exe does not run that photographer. `_populatePlane()` does not resurvey an existing world, so a depth change also calls `_surveyPlane()` or every ride stays on the Material Steppe. Plane indices used that day: 0 material, 1 fire, 2 frost, 5 caverns, 8 seal. `alephStands()` needs a finished wonder with effect `aleph` and holder `you`. The field camera is `g.cut3d.cam`.

### Capsules

`tools/capsules_from_raw.py` generates the store capsules and library assets directly from clean in-game source assets and `CapsuleRaw.original.png`. All outputs strictly comply with Valve's store review restriction requiring that the game's title is the ONLY permitted text in capsule images. Do not upload `CapsuleRaw.png` or `CapsuleRaw.original.png`. Do not run `tools/steam_capsules.py` for this title: it pulls other art and draws an Impact wordmark. Do not overwrite `App Data.txt` or the eleven screenshots.

Capsule Images (`Steamworks Stuff 2026-10-30\Capsule Images`):
- `Header Capsule 920x430.jpg`: Title wordmark centered over the seal, no subtitle.
- `Small Capsule 462x174.jpg`: High-legibility two-line title wordmark, ghost seal backdrop.
- `Main Capsule 1232x706.jpg`: Art backdrop, horse seal, glowing portal, and title wordmark ONLY. No subtitle/tagline.
- `Vertical Capsule 748x896.jpg`: Art backdrop, horse seal, glowing portal, and two-line title wordmark ONLY. Vertically re-centered to fill the lower area naturally without blocky gaps.
- `CapsuleRaw.png`: Seamlessly patched with feathered starfield gradient below the title wordmark so no secondary text or motion paragraph remains.

Library Assets (`Steamworks Stuff 2026-10-30\Library Assets`):
- `Library Capsule 600x900.jpg`: Art backdrop, horse seal, glowing portal, and two-line title wordmark ONLY. Balanced vertical layout with zero secondary text.
- `Library Header 920x430.jpg`: Single-line gold title wordmark over seal.
- `Library Hero 3840x1240.png`: Artwork only (sky and seal). Strictly NO WORDS at all, complying with Valve library hero rules.
- `Library Logo 1280x720.png`: Title wordmark alone on transparent RGBA background. Keep transparency, do not flatten.

**Valve Review Learning (Store Review Text Strictness):**
Valve reviewers strictly reject any smaller secondary text, taglines, or genre descriptions (such as "A mounted-cavalier roguelike across the multiverse") on store and library capsules. Valve defines compliant base capsules as containing ONLY the game title and game artwork. Subtitles that read as genre descriptors or marketing blurbs are treated as unauthorized extraneous text. Omission of secondary text must never be done via crude extraction or blanking that leaves blocky gaps; capsules must be built/composed cleanly from source artwork with typography positioned and balanced naturally for each aspect ratio.

### Trailer

Built on 2026-10-31 from the web game. Do not re-render unless asked. Nothing was uploaded. Drop the two files into Steamworks. Do not press Release App while a trailer is encoding.

`Steamworks Stuff 2026-10-30\Trailer\Riders of the Nine Planes - Gameplay Trailer.mp4`

`Steamworks Stuff 2026-10-30\Trailer\Riders of the Nine Planes - Trailer Poster.jpg`

The file that was checked: 1920×1080, 16:9, progressive, 30 fps, H.264 High profile level 4.2, `yuv420p(tv, bt709, progressive)`, video about 5252 kb/s, AAC LC stereo about 249 kb/s, 62 seconds, 1860 frames, faststart. The poster is frame 120 of that video (4.0 seconds), 1920×1080, gameplay with the HUD and no marketing type. `encode()` in `tools/steam_trailer.mjs` sets the range on the scale filter and sets bt709 with `setparams`. `-pix_fmt yuv420p` alone leaves `yuvj420p`. Without `setparams` the primaries and the transfer stay unknown.

The first six seconds are the ride, HUD on, with no marketing card. Steam cuts the microtrailer from the first visible video as six one-second slices. The poster is a frame from the video.

Run it from this repo:

`Set-Location -LiteralPath 'D:\DPS Phaser Projects\Rider Of The Nine Planes'`

`node tools\steam_trailer.mjs`

`--sample` writes `_out/trailer-sample/`. The full run writes the mp4 and the poster. It serves `live/` on `127.0.0.1:8773` and opens system Chrome through puppeteer-core at `C:\Users\exede\AppData\Local\Temp\rnp-trailer-node`. The Electron exe stays closed. `npm install` for that tool belongs in the temp folder, which has its own `package.json`. An install started in a folder with no `package.json` walks up to `C:\Users\exede`. A `cd /d` with escaped quotes failed to start the script. Use `Set-Location -LiteralPath`.

The capture replaces `requestAnimationFrame` before the page scripts so `window.__pump()` advances one 33 ms frame of the game and of three.js. `Game.HUD_SAFE` is set to 0 and `resize()` runs so the picture is full-bleed. The boot overlay and the music HUD stay hidden. The capture is muted. The bed is muxed from `live/assets/music/bgm01.mp3`, faded in over 0.5 s and out from 60.4 s over 1.6 s. In the game that track is The First Charge. Leave the file's tag title off the glass and off this note.

Beats at 30 fps, 1860 frames: ride 0–179, charge 180–299 ("Speed is potential energy. Spend it in one spell."), cavalier on the fire plane 300–479, beware 480–524, unhorsed 525–719, the press 720–1019, the great field 1020–1259, the march 1260–1379, a town 1380–1439, coronation 1440–1679, end slate 1680–1859. The chyron sits at `bottom: 230px` so it clears the spell bar. The end slate uses the Library Logo, the official subtitle, and `CAVALIER · NOBLE · EMPEROR`. Nightmare seed 8840.

Beware stages eight adjacent foes around the cavalier, zoom 5.4, momentum 0, and the game's own line "You hold still... perilous." Unhorsed fills `_turnHitsOnPlayer` from that ring, clears `party` and `muster`, sets `player.hp` to 0, and calls `die()` with no culprit. The log is then "You are unhorsed and slain. The multiverse rides on." Eight bearings make the death cinematic "Encircled Crossfire", and the log also carries "Laughably one-sided demise". `deathCinematic.maxT` is held at 9 so the cut happens before `finishRun()`. An heir in `party` or `muster` would take the saddle and the run would continue, which is why those lists are cleared first. Do not call `endPlayerTurn()` after the ring is placed, or the foes walk off. March and field beats set momentum to at least 4 so the stationary warning stays on the beware beat.

The ride aims at a distant floor tile and keeps that heading. The charge spell fires only when the next steps stay on it. A new aim waits until the goal is within 4, or the rider has been stuck for 2 steps. That is one committed ride. It does not reverse the dash, and it does not sit in an alcove.

The press is one high plane. The rider is hemmed in and does not walk. Ansel, Brid, Cwen, and Dunn loose. At three seconds Hale of the Kept Road comes through. At six seconds and at eight seconds a duskbreach pours a host in. The chyrons are THE PRESS, AN UNEXPECTED FRIEND, and THE DUSKBREACH.

The field keeps its orbit. Naphtha and the siphon are planted on `bf.flights`. `paintFieldProjectiles` draws that list and returns when it is empty. `bf.volleys` is the small glyph layer. A burst disc aimed at the camera fills the glass with white blocks. Cinder Burst and Umbral Cleave are planted as lines. The Ninefold Answer is `all: true`, a pillar on each company, and it does not draw that disc.

The march moves the token on the map. It does not call `marchMove`. That call can take a gate, replace the march, and leave the plane backdrop where the map was. Stay at least 4 tiles inside, off gates and off towns.

`_out/trailer-preview/` is a lifted copy of the first sample, which was the end-slate wordmark on every frame. Do not upload it. `_out/trailer-frames/` is the jpeg sequence the encode read. `_out/trailer-sample/` is the later proof set. The later sample and the mp4 both put the chyron at 230px.

### The pad

One scheme. Keyboard, mouse, touch, and both pad paths write the keys `onKey` already understands. The scheme is `live/src/mobile.js`. `game.js` `pollThumbs` asks Steam Input first. When that snapshot says `active`, the frame does not also read `navigator.getGamepads()`. When Steam reports no controller, the Gamepad API is the pad. An itch launch and a Steam-less launch stay on that path.

This sitting printed `STEAMINPUT OK` from `desktop/steam_input.js` `selfCheck`, `MOBILE OK` from `mobile.js`, and `ACH OK 56` from `steamach.js`. Run the live modules with `node --import ./tools/register_hooks.mjs` from this repo. `node -e "require('./desktop/steam_input').selfCheck()"` covers the main-process half, and it does not call Steam. Do not add `"type": "module"` to `package.json`. The main process is CommonJS. The typeless-module warning on `live/src` is harmless.

The phone touch pad is unchanged. The verb ribbon draws when the last input was a pad, the glass is not asking for the phone pad, the state is play, march, or town, and no reference plate or kit is open.

Glyphs are Courier words. `hint()` follows the last input kind, so a pad that is only plugged in does not replace keyboard hints until a button. `notePad()` records the family as soon as the pad is seen. `selfCheck` restores the family to xbox at the end.

| Family | Devices | Confirm | Back | West | North | Shoulders | Select | Start |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| xbox | Xbox 360, One, Series, Steam Deck, generic, unknown, XInput | A | B | X | Y | LB RB LT RT | View | Menu |
| dualshock | DualShock 4, PS3, PS4 | Cross | Circle | Square | Triangle | L1 R1 L2 R2 | Share | Options |
| dualsense | DualSense, DualSense Edge | Cross | Circle | Square | Triangle | L1 R1 L2 R2 | Create | Options |

Steam Deck face buttons are ABXY, so that family is xbox.

Chromium puts these product ids in `gamepad.id`. The DualSense test runs before the generic Sony test. The HID name "Wireless Controller" is Sony's DualShock 4 name, and it counts only together with vendor `054c`.

- DualShock 4 v1 USB `054c:05c4`
- DualShock 4 v2, USB and Bluetooth, `054c:09cc`
- DualShock 4 USB dongle `054c:0ba0`
- DualSense USB `054c:0ce6`
- DualSense Edge `054c:0df2`

Transport is not in `gamepad.id`. Chromium 150 maps Sony HID to the W3C standard map for USB and for Bluetooth. One code path covers DualShock USB and DualShock USB + Bluetooth. DualSense Bluetooth uses the same map as DualSense USB. The store box asked for DualSense is the USB box.

Standard indices, shared by `readStandardPad`:

- D-pad 12–15 and the left stick (axes 0 and 1, deadzone 0.45) are the arrows.
- Button 0, Confirm, is Enter. On a free ride it becomes the highlighted verb. A free ride is play, march, or town, with no modal, no prompt chips, no works plate, no succession, no house chain, no city page, and no drop list.
- Button 1, Back, is Escape.
- Button 2, West, is `j` on the title, the splash, and pause (the files, or keep the journey). Elsewhere it is space (wait). On the title, space also starts the game, so the west button must stay `j` there.
- Button 3, North, is `x` on the files (erase), `h` on coronation, dead, and interregnum defeat, and `l` (look) elsewhere. A shop haggle is `H`, the right-stick click, not the north button.
- Buttons 4 and 5, LB and RB. On the title and the splash, LB is Tab and RB is `x`. On the market, LB is Tab. On play, march, and town they page the verb ribbon and they do not emit comma or period. Elsewhere LB is comma and RB is period. Keyboard comma and period still page spells.
- Button 6, LT, is `g` (pick up). Button 7, RT, is `f` (loose).
- Button 8, Select, is `?` (the command plates). Button 9, Start, is `P` (pause).
- Button 10, left-stick click, is `I` (kit). Button 11, right-stick click, is `H` (honour).
- Button 16, Guide / PS / Home, is never captured. The overlay owns it.
- Button 17, the touchpad click, is `L` (look around) on DualShock and DualSense only.
- The right stick (axes 2 and 3, deadzone 0.5) picks one of eight verbs. Slot 0 is up, then clockwise. It is not a key.

Prompt chips: left or up, and right or down, move the focus. Confirm presses the focused chip. Direction keys do not also walk while chips are up. In an audience, pad arrows move the row and pad confirm answers that row. Keyboard Enter still withdraws. The title still waits until the saddle has been held (480 ms) before A begins. That is two presses. Leave it.

The ribbon names the pad from the glyph words. Create means DualSense, Share means DualShock, A means Xbox. The pad plate in `screens.js` says the same thing, in the game's own words. The glass does not explain an API.

### Steam Input

`steamworks.js` **0.4.0** is a dependency. Pin that version: its `init(appId)` returns the API object. The package is N-API. This sitting loaded `steamworksjs.win32-x64-msvc.node` under Electron 43 with no electron-rebuild. `steam_api64.dll` (300,392 bytes, under `node_modules/steamworks.js/dist/win64/`) is an extraFile beside the exe, because Windows loads that DLL from the exe's folder. The `.node` is unpacked from the asar. `steam/input` is an extraFile beside the exe, because Steam cannot fopen a VDF that lives inside the asar.

`init(appId)` throws when Steam cannot attach. The wrapper pumps `runCallbacks` on its own timer. Use `client.input.init`, `getControllers`, `getActionSet`, `getDigitalAction`, `getAnalogAction`, and on a controller `activateActionSet`, `isDigitalActionPressed`, `getAnalogActionVector`, and `getType`. `getType()` is a string such as `XBox360Controller`, `XBoxOneController`, `PS4Controller`, `PS5Controller`, or `SteamDeckController`. PS4 and PS3 map to dualshock. PS5 maps to dualsense. Deck, both Xbox types, generic, and unknown map to xbox. While Steam Input is active, glyphs come from `getType()`. The Gamepad API id under Steam often reads as an Xbox 360 for every pad.

0.4.0 does not export `SetInputActionManifestFilePath`. The adapter calls it only when the function exists, and only before `input.init()`. Until a binding grows that call, Steam finds the manifest from the partner-site path. A Confirm handle of 0 means the manifest was not accepted: `poll` returns `active: false` and the Gamepad API keeps the pad. Stick magnitudes above 1.5 are divided by 32767.

Action sets: `MenuControls` for title, splash, files, naming, initials, paused, dead, coronation, interregnum_defeat, shuffle, and booting. `GameControls` for every other state, including play, march, town, and market. The action names are stable in both sets: Confirm, Back, Wait, Look, Prev, Next, Pickup, Loose, Help, Pause, Kit, Honour, Up, Down, Left, Right, Touch, Map, plus analogs Move and Verb. `steam/input/actions.vdf` is the manifest. `steam/input/gamepad.vdf` is a best-effort official config aimed at xboxone, xbox360, ps4, ps5, steamdeck, and generic. If Steam's parser rejects that file, re-export it from the overlay and keep these action names.

The renderer is sandboxed. The main process owns the native module. `rnp-steam-input` is `sendSync` and returns `{ active, family, pressed, move, verb }`. `rnp-steam-achieve` calls `achievement.activate` and `stats.store` for the same 56 ids in `live/src/steamach.js`. Preload adds `dpsDesktop.steamInput.poll` and `dpsDesktop.steamAchieve` and keeps every older key. Boot runs at the end of `app.whenReady`. It does not run when `RNP_PROBE`, `RNP_SHOTS`, or `RNP_SHOTS_SCRIPT` is set, so a photograph cannot init Steam.

Do not call `restartAppIfNecessary`. An itch launch has to keep playing. Do not call `electronEnableSteamOverlay`. It changes GPU compositing, and Steam Input does not need it. Leave `nodeIntegration` off and `contextIsolation` on. The register keeps `NAME_GRID`. Do not open Steam's gamepad keyboard over that grid.

An Electron probe (`npx electron`, not `node`) loaded the native module and printed `STEAMBOOT {"appId":5538240,"reason":"ConnectToGlobalUser failed.","active":false}`. That string means the process was not attached as app 5538240. The pad then stays on the Gamepad API. It does not mean the DLL is missing. `active` becomes true when Steam launches the game as 5538240 and Confirm's handle is non-zero. No physical pad was in the proof this sitting, so the store boxes stay unchecked until one is.

### Partner site, still a person's job

1. App 5538240 → Steam Input → Custom Configuration (Bundled with game). Path `steam/input/actions.vdf`, relative to the install.
2. Opt Xbox, PlayStation 4, PlayStation 5, and Steam Deck into Steam Input. PlayStation 4 covers DualShock USB and Bluetooth. Steam does not report the transport.
3. Full controller support, full Xbox support, DualShock USB, DualShock USB + Bluetooth, and DualSense USB become honest after a build that contains this source is played with that pad. They are not honest for the 2026-10-24 exe.
4. Do not request Steam Deck Verified from this sitting. Do not claim Steam Frame. This game is not VR.
5. Create 56 achievements whose API names are the `STEAM_ACHS` ids, each with a 256×256 icon. `fire()` already sends those ids when the host is up. The local toast still happens when Steam is absent. The list stays off the splash. The Hall already shows the honour.
6. Enter the price and the requirements above. The gameplay trailer and its poster are in the Trailer subsection. Coming soon and review stay on the calendar elsewhere in this playbook.

`requestedExecutionLevel` stays `asInvoker`. There is no second launcher.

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

