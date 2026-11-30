# Undersong v0.54 — itch.io upload runbook (thatgamejam #02)

Click-by-click upload steps for the shipped build. Work top to bottom, in order.
Do not skip §0. This runbook uploads nothing by itself — Douglas executes it.

- **Build:** Undersong **v0.54**, shipped **2026-11-07 20:16 PT** (five artifacts
  verified at the project root; `live/src/version.js` = `0.54`, `package.json` =
  `0.54.0`).
- **Project root:** `D:\DPS Phaser Projects\Thatgamejam02 piece of music thatgamecompany November 2026`
- **Deadline:** submissions close **2026-11-07 23:59 PT**. Files **lock** at the
  deadline and cannot be updated until winners are announced (Dec 22, 2026).
  Updates are allowed as often as needed **before** 23:59 PT.
- **Sources:** paste text and page settings come from `docs/ITCH_PAGE.md`;
  cover/screenshots from `docs/store/MANIFEST.md`; artifact definitions from
  `docs/SHIP.md`; jam rules from `ThatGameJam02 MusicPiece Premise.txt`.
- **Version note:** `docs/ITCH_PAGE.md` and `docs/SHIP.md` still say "v0.50" in
  their headings and tables (they were written for the trial ship). The shipped
  build is **v0.54**. Every `v0_50` filename in those docs maps to the `v0_54`
  file in the table below. Do not look for `v0_50` files at the project root.

## Verified artifacts at the project root (2026-11-07)

| File | Bytes | ~Size | Role on itch |
|---|---:|---:|---|
| `undersong-v0_54-itch.zip` | 252,574,531 | 252.6 MB | **Browser build (HTML)** — upload first |
| `undersong-v0_54-win64.exe` | 287,988,653 | 288.0 MB | **Windows portable** — satisfies the jam's Windows-or-Mac rule |
| `undersong-v0_54-win-unpacked.zip` | 341,122,927 | 341.1 MB | Windows alternate download |
| `undersong-v0_54_FULL.zip` | 254,723,582 | 254.7 MB | Optional: playable game + authored source |
| `undersong-v0_54_ARCHIVE_FULL.zip` | 507,973,224 | 508.0 MB | **Do NOT upload publicly** (see §2, step 5) |

Do not rename, re-zip, or delete any of these (KEEP-FOREVER rule in
`docs/SHIP.md`: an existing artifact is never rewritten; a re-ship needs a new
version number). Do not edit anything under `live/` from here on.

---

## 0. FIRST: the ~253 MB upload-ceiling check (do this before anything else)

The browser zip is **252,574,531 bytes (~252.6 MB)**. Every other v0.54 artifact
is larger still. If your itch.io account's per-file upload cap is below these
sizes, the uploads in §2 will fail — possibly after a long transfer. Find out
**now**, while the full post-ship window is still available.

**This runbook does not know your account's current cap, and nothing in the
project files states it.** `docs/ITCH_PAGE.md` §6 only warns that itch's default
ceiling is lower than this zip for many accounts. Verify it directly:

1. Log in to itch.io with the **single** account you will submit from (the jam
   premise capture shows `exedexes1` — confirm you are logged in as that
   account, or whichever one account will own the submission).
2. Create the draft project ( §1, steps 1–3 — title only is enough) and try
   uploading `undersong-v0_54-itch.zip` as the first file (§2, step 1).
3. Read the result:
   - **Upload accepted / processing:** your cap fits the browser build. Continue
     with §2. The Windows files are larger (288.0 MB and 341.1 MB) — if either
     is rejected, use the fallbacks below for that file.
   - **Rejected for size (the error states a limit, e.g. 200 MB):** stop. Do not
     keep retrying the same file. Go to the fallbacks below immediately.

### If the cap is 200 MB: honest options

No existing v0.54 artifact fits under 200 MB. The browser zip exceeds it by
~52.6 MB (~21% too big); `FULL` (254.7 MB), the exe (288.0 MB), and
win-unpacked (341.1 MB) exceed it by more. Renaming a file, uploading `FULL`
instead, splitting the zip, or re-zipping by hand does **not** fix this — the
contents are already-compressed music and will not shrink by ~53 MB.

- **Option A — ask itch.io to raise the account limit (start immediately, do not
  count on it).** Contact itch.io support from the site's Help/Contact route and
  request a per-file limit of at least ~350 MB (to cover win-unpacked) for this
  jam entry, naming the jam deadline (Nov 7, 23:59 PT). There is no guarantee of
  a reply before tonight's deadline, so treat this as a parallel request, never
  as the plan. Keep working on Option B while waiting.
- **Option B — re-ship a smaller build under a new version number (the only
  route that keeps browser play under a 200 MB cap).** This means re-encoding
  the music at a lower bitrate to cut **more than 52.6 MB**, bumping the version
  (v0.55 — `live/src/version.js`, `package.json`, and both lockfile version
  fields, per `docs/SHIP.md`), running the full ship + desktop smoke again, and
  re-verifying all artifacts. The v0.54 files stay untouched on disk. Only start
  this if the remaining time covers re-encode + ship + upload + the §6 smoke
  test with buffer to spare (see §7); a half-finished re-ship at 23:59 PT is
  worse than a finished v0.54 page waiting on Option A.
- **Option C — submit without a fitting build (last resort, non-compliant).**
  A page with no browser build and no Windows/Mac download does **not** satisfy
  the jam's "build that runs on either Windows or Mac" requirement. This
  runbook does not recommend it and cannot present it as a valid entry. If the
  deadline arrives with neither A nor B complete, whether to enter an
  incomplete page is Douglas's decision — made knowing it risks ineligibility.
- **Not verified, do not rely on tonight:** hosting files elsewhere and linking
  them from the page. This runbook has not confirmed that itch or the jam
  accept externally hosted builds for judging/voting. Do not build tonight's
  submission on it without checking the jam/itch terms first. Switching to
  TapTap is also not a fallback: the premise reserves TapTap for developers in
  China who cannot access itch.io, and each game goes on one platform only.

Whichever option applies, the deadline math in §7 does not move: files lock at
23:59 PT tonight.

---

## 1. Create the project (draft first)

1. itch.io → **Dashboard → Create new project**.
2. **Title:** `Undersong` · **Project URL:** `undersong` (or nearest available).
3. Set **Visibility** to **Draft** and save. A draft is **not** submitted to
   anything yet — going Public and submitting to the jam happen later in §5,
   after the files are up. Do not leave it in Draft past tonight's buffer
   times in §7.
4. Fill the classification fields now (from `docs/ITCH_PAGE.md` §6.2/§7):
   - **Classification:** Games · **Kind of project:** HTML (the page kind
     follows the browser file; the Windows files ride along as downloads).
   - **Release status:** Released · **Pricing:** $0 or donate → **No payments**
     (free jam entry).
   - **Genre:** Adventure (primary); Role Playing as secondary if offered.
   - **Tags (up to 10):** `first-person`, `3d`, `music`, `exploration`,
     `atmospheric`, `roguelike`, `nonviolent`, `languages`, `singing`,
     `thatgamejam`. Do **not** use `rhythm` — Undersong is not a rhythm game.
   - **Platforms:** HTML5 (browser) · Windows · **Inputs:** Keyboard, Mouse ·
     **Languages:** English · **Average session:** About a half-hour.
   - **Comments:** enabled (Community's Voice voting runs Nov 8 – Dec 11 PT;
     voters are fellow submitters and listed teammates).
5. Save, then go straight to §2 — start the big uploads before polishing text.

## 2. Upload files, in this order

Upload from the project root. Start with the browser zip (it is also the §0
ceiling test). After each upload, wait for itch to finish processing before
starting the next one, and set that file's flags before moving on.

1. **`undersong-v0_54-itch.zip` (252.6 MB) — the browser build.**
   Upload file → tick **"This file will be played in the browser"**.
   `index.html` is at the zip root; nothing loads from a CDN. This is the
   **only** file that may be browser-played — if itch ever shows a second one,
   un-tick "played in the browser" on everything except this zip.
   Suggested display name: `Undersong v0.54 — play in browser (HTML)`.
   Embed options: fullscreen button **on**; **"Mobile friendly" OFF**
   (keyboard + mouse required); frame at least 960×600 (16:10 ideal; the
   Windows build runs 1280×800); SharedArrayBuffer not required.
2. **`undersong-v0_54-win64.exe` (288.0 MB) — the Windows build.**
   Upload file → **do not** tick browser play → platform flag **Windows**.
   This portable exe (no installer; double-click to run) satisfies the jam's
   Windows-or-Mac requirement. Suggested display name:
   `Undersong v0.54 — Windows portable (.exe, no install)`.
3. **`undersong-v0_54-win-unpacked.zip` (341.1 MB) — Windows alternate.**
   Upload file → **do not** tick browser play → platform flag **Windows**.
   Contains `Undersong.exe` inside `win-unpacked/`, for machines that dislike
   portable exes. Suggested display name:
   `Undersong v0.54 — Windows unpacked folder (.zip)`.
4. **Optional — `undersong-v0_54_FULL.zip` (254.7 MB), source download.**
   Only if you want the authored source public on the page. Upload as a plain
   download (Other / no platform needed) and **never** tick browser play on
   it. Skip it entirely if time or the §0 ceiling is tight — the entry does
   not need it. Suggested display name: `Undersong v0.54 — game + source`.
5. **STOP — do NOT upload `undersong-v0_54_ARCHIVE_FULL.zip` (508.0 MB).**
   It contains the unmodified theme master (`JasonGraceTheme.wav`), which is
   licensed for use **within the jam entry only** and remains the composer's
   property. Keep it as the local keep-forever archive only.

Required total for steps 1–3 is ~882 MB of upload. Pure transfer time at
10 Mbps up is ~12 minutes, at 5 Mbps ~24 minutes — plus itch processing time
per file. Start step 1 first and let it run while you do §3–§4.

## 3. Cover and screenshots (`docs/store/`)

Files are upload-ready in `docs\store\` (details in `docs/store/MANIFEST.md`).

1. **Cover image slot (630×500):** upload
   `Undersong_Title - ItchSize 630 x 500.jpg` (131,550 bytes) — the manifest's
   recommended cover. The `CoverB`/`CoverC` files in the same folder are
   spares: upload one **instead** only if you prefer it. Exactly one file
   goes in the cover slot.
2. **Screenshots slot (1280×720 each):** upload in filename order —
   `Undersong_Misc01_Title`, `Undersong_Misc02_StoryTongues`,
   `Undersong_Misc03_Town`, `Undersong_Misc04_DescentSinging`,
   `Undersong_Misc05_Pack`, `Undersong_Misc06_Map`
   (all suffixed `- Itch 1280 x 720.jpg`). They show, in order: title screen,
   story plate, town square with music panel, descent singing, pack, map.
3. **Optional:** per the manifest/playbook, uploading any screenshot hides the
   cover on the game page. If the cover should also appear on the page itself,
   upload the chosen cover file once more as the **first** screenshot, then
   Misc01–Misc06 after it. Pick one arrangement; do not upload the spares.

## 4. Description and disclosure — paste order

All paste text is in `docs/ITCH_PAGE.md`. Paste verbatim, in this order:

1. **Short description / tagline field:** paste `ITCH_PAGE.md` **§1**.
2. **Description field, top:** paste **§2** (game description, starting
   "UNDERSONG"). It credits the theme in prose: "The jam's theme track by
   **Jason Grace** opens the game, presented unmodified."
3. **Description, next:** paste **§3** (controls) directly after §2 — or into
   the "How to play" field if the form offers one. Keep the Windows extras
   line (`F11` fullscreen; `Esc` twice on the title to quit).
4. **Description, next — REQUIRED:** paste **§4** ("Disclosure: AI-generated
   content") as its own section. The jam requires AI use to be stated in the
   game description, including which parts; undisclosed AI content risks
   disqualification. Do not shorten it, move it to a devlog, or omit the
   "Not generative AI" half (developer's own music + Jason Grace theme
   unmodified; eSpeak NG rule-based voices; Three.js MIT).
5. **Description, last:** paste **§5** (credits). It carries the formal theme
   credit line — "Theme music composed by Jason Grace … used unmodified
   (encode only) within this jam entry only" — and the solo credit for
   Douglas P. Stoothoff. (The game itself also shows "Made for thatgamejam
   #02 · Theme music composed by Jason Grace" on its title screen.)
6. Do **not** paste `ITCH_PAGE.md` §6, §7, or the "NOTES — for Douglas"
   section. §6/§7 are uploader instructions (already folded into §1–§2
   above); the NOTES are internal.
7. Add one patience line near the top of the description or under the embed:
   the first browser load streams ~253 MB of music — ask players to wait for
   it, or use the Windows download. Sound on; keyboard required.
8. Save. Re-read the saved description once on the page preview: tagline,
   description, controls, disclosure, credits — all present, in that order.

## 5. Go public and submit to thatgamejam #02

Uploading to itch alone does **not** enter the jam. Both steps below must
finish before 23:59 PT tonight (buffers in §7).

1. Project **Edit → Visibility: Public**. Save. Open the public page URL and
   confirm the cover, screenshots, description with disclosure, browser-play
   button, and both Windows downloads are visible.
2. **Roster (final at submission — cannot be corrected after):** this is a
   solo entry. Roster line: **Douglas P. Stoothoff** (sole team member;
   design brief, music, direction; code/generated text by AI under his
   briefs per the §4 disclosure). Submissions go through **one** itch.io
   account only. If the submitting account's display name is not "Douglas P.
   Stoothoff", add the name via **Edit → More → Admins** so the game page
   credits him as author. Team size limit is five; solo is welcome.
3. Go to the **thatgamejam #02** jam page (hosted by thatgamecompany) →
   **Submit your project / Submit** → select **Undersong**.
4. Complete every jam submission field the form presents (per the premise:
   team info, game details, game files). Use: team = solo, Douglas P.
   Stoothoff; game = Undersong v0.54; default language **English** (all
   invented-tongue speech is subtitled in English); platforms **HTML5 +
   Windows**; theme response = built around the provided music piece, theme
   track by Jason Grace included unmodified in-game. If a field asks about
   AI use, answer yes and point to the description disclosure (§4 above) —
   never answer no.
5. Confirm the entry: reload the jam's submissions/entries list and find
   Undersong in it. Screenshot or note the confirmation and the time (PT).
   Only one platform per game: this entry is on itch.io only (not TapTap).
6. Leave **Comments enabled** for Community's Voice voting (Nov 8 – Dec 11
   PT; submitters and listed teammates rate). No vote solicitation gimmicks —
   vote manipulation is a disqualification risk under the jam rules.

## 6. Post-upload smoke checklist (published page, not the editor)

Run this on the **live public URL** in a private/incognito window (logged
out), with sound on. Every box must pass before 23:59 PT. If any box fails,
fix and re-upload before the deadline — updates are free until files lock.

**Browser build:**

- [ ] **Boot:** page loads → **Run game** → the game boots to the Undersong
      title screen showing **v0.54** (allow the ~253 MB first load to finish;
      a long first wait is expected, a black/failed frame after loading is
      not). The Jason Grace theme is audible; the music panel (lower left)
      reads "Theme — thatgamejam #02 theme · Jason Grace".
- [ ] **Space run:** press **Space** on the title → a new run starts. Move
      with **WASD**, look with the mouse (click to capture), tune with
      **Q/E** or the wheel. English subtitles appear for invented speech.
- [ ] **One calm:** find one muted/hostile person, tune to their note, sing
      with **Space** (or click) until they calm (hands open, hostility ends).
      One successful calm proves the core loop. Then check **I** (pack) and
      **M** (map) open and close.
- [ ] **J files:** return to the title (**Esc** → pause → **Q** saves and
      returns to title; or reload the page), press **J** → the Journeys file
      screen opens with 8 slots. Choose a slot with arrows/`1`–`8`, confirm
      **Enter** loads/starts, **Esc** goes back. Do not delete a file you
      care about during the test.
- [ ] **Page facts:** exactly **one** browser-played file (the `-itch.zip`);
      both Windows downloads show the **Windows** flag; the AI disclosure
      and Jason Grace credit are readable in the description; cover +
      screenshots show in Misc01→Misc06 order; comments are enabled.

**Windows download:**

- [ ] **EXE launches:** download `undersong-v0_54-win64.exe` **from the
      published page** (not the local copy) → double-click → a 1280×800
      Undersong window opens to the same v0.54 title with music. **Space**
      starts a run; **F11** toggles fullscreen; back on the title, **Esc**
      twice quickly quits. (If the portable exe is blocked on this machine,
      note it and verify the win-unpacked download instead: unzip → run
      `win-unpacked\Undersong.exe`.)

When every box passes: stop touching the page. Note the public URL, the jam
submission confirmation, and the finish time (PT).

## 7. Deadline math (all times PT, Nov 7, 2026)

- **20:16** — v0.54 shipped. **23:59** — submissions close. Total post-ship
  window: **3 hours 43 minutes**. At 23:59 the game files **lock**: no
  updates or replacements until winners are announced (Dec 22, 2026), and a
  late edit is impossible, not just discouraged.
- Budget the window backwards. These are runbook buffers, not jam rules:
  - **Now:** §0 ceiling check + browser-zip upload started. Every minute
    spent on page text before the big upload starts is borrowed from the
    transfer.
  - **By ~23:00:** all required files (§2 steps 1–3) uploaded and processed.
  - **By ~23:15:** cover, screenshots, and description saved (§3–§4).
  - **By ~23:30:** page Public **and** jam submission confirmed in the
    entries list (§5). A public page that was never submitted via the jam
    page is not entered.
  - **By ~23:45:** §6 smoke checklist passed on the live URL, leaving the
    last minutes for one emergency re-upload if the smoke caught something.
- Upload + smoke both move ~253 MB (up, then back down in the browser test),
  and the two Windows files add ~629 MB up. Slow uplinks eat this window
  first — if transfers run long, drop the optional `FULL` zip (§2 step 4)
  before anything else. Never drop the browser zip or the Windows exe.
- After 23:59: hands off the files until winners are announced. Community's
  Voice voting runs **Nov 8 – Dec 11 PT** on itch.io. Copyright stays with
  the creator; thatgamecompany may showcase the entry per the jam terms.
