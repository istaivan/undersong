# Undersong v0.50 — itch.io submission pack (thatgamejam #02)

Everything below is ready to paste into the itch.io project page. Sections are labelled
`[PASTE: …]` where the text goes verbatim into a page field, and `[DO: …]` where it is
an instruction for the uploader.

---

## 1. Tagline `[PASTE: Short description / tagline]`

> A first-person descent through the birth of every tongue — 27 strata built out of music, where you calm the muted by singing in key.

## 2. Game description `[PASTE: Description]`

### UNDERSONG

*Before there were names, everything was one chord. Then the chord broke, and every shard learned to speak.*

**Undersong** is a first-person descent into a world that was sung into being — and is slowly going silent. Deep below the town, something called the Hush is muting the strata one by one: people lose their note, forget their names, and turn hostile. You carry no weapon. You carry a voice.

Descend through **27 strata in three great movements**, from the lamp-lit galleries of the younger tongues down to the eldest languages at the root of speech. Every level is a place where a different invented language is spoken — twelve tongues in all, each with its own sound, its own people, its own digitized voices greeting you, warning you, trading with you, and (when you have calmed them) thanking you. English subtitles gloss everything; English is the default language.

**Singing is how you help.** Nothing in Undersong is hurt. A muted, hostile person wants their note back. Listen for it, tune your voice with **Q / E** (or the mouse wheel), and sing it back with **Space** or a click. Sing true and they calm: hands open, the frost goes, and they remember the song. Each stratum is held by one of the Hush's lieutenants; calm them, and the way deeper opens. At the bottom, on the 27th stratum, the Hush itself is waiting.

**The world is built out of music — literally.** The chambers of every stratum follow the shape of a song: its sections become rooms, its climax becomes the heart of the level. The soundtrack is a living medley drawn from the developer's own recorded instrumentals, handing one piece to the next at matching moments so the music never quite stops, and leaping ahead when something surprises you. The jam's theme track by **Jason Grace** opens the game, presented unmodified. A small music panel (lower left) shows what is playing and lets you stream the pieces.

Suitable for all ages. There is no violence — only listening, descending, and singing people back to themselves.

*Every stair down is an older word.*

## 3. Controls `[PASTE: Description, after the text above — or the How to play field]`

**Title screen**

| Key | Action |
|---|---|
| `Space` / `Enter` | Start a new run |
| `J` | Journeys — open the journey files (8 save slots) |
| `X` / `→` | Next title page (story, credits, making-of) |
| `Z` / `←` | Previous title page |

In the journey files: `↑`/`↓` or `1`–`8` choose a slot, `Enter`/`Space` load it (or start fresh in an empty slot), `Delete` arms file deletion, `Esc` goes back.

**In the descent**

| Key | Action |
|---|---|
| `W A S D` / Arrow keys | Move |
| Mouse | Look (click the game to capture the mouse) |
| `Shift` | Move faster |
| `Space` / Left click | Sing your current note — this is how you calm the muted |
| `Q` / `E` or Mouse wheel | Tune your note down / up a semitone |
| `1` – `6` | Cast a learned verse |
| `F` | Interact — stairs down and up, shops, bells, cadences |
| `I` / `Tab` | Pack (inventory) |
| `M` | Map |
| `K` | Codex |
| `Esc` | Pause |

In the pack: `↑`/`↓` choose, `A`–`Z` use the matching item, `I`/`Tab`/`Esc` close. On the pause screen, `Q` saves your journey and returns to the title.

**Windows build extras:** `F11` toggles fullscreen. Press `Esc` twice quickly on the title screen to quit.

A keyboard is required. Sound on, please — this is a game about listening.

## 4. AI-generated content disclosure `[PASTE: Description, own section — required by the jam]`

### Disclosure: AI-generated content

This game contains AI-generated content, disclosed here as the jam requires.

**Made with AI (Claude, continued in Muse Code, under Douglas P. Stoothoff's briefs and direction):**

- The game's code, written by AI from the developer's designs and reference titles.
- The procedural names and generated text, produced by that code from authored invented-language rules (the languages' sounds, word-building and sound-change rules are authored data; the individual names and spoken lines are generated from them by program).
- The direction of the renders and analysis pipelines: AI directed the tools that measured the music and rendered the 3D halls and figures.

**Not generative AI:**

- **The music.** The soundtrack is Douglas P. Stoothoff's own recorded instrumentals, plus the provided theme track by Jason Grace, used unmodified (format-encoding only) within this jam entry only. No commercial-property-derived music is included.
- **The voices.** All speech is eSpeak NG, a rule-based formant synthesizer with hand-written pronunciation rules. It is not generative AI and was trained on nothing. It was called at build time only and is not shipped with the game; only its rendered, further-processed audio is.
- **Three.js**, the 3D engine, is an open-source library under the MIT licence, vendored with the game.

All rights to the original assets belong to the developer. No legal protection or support from thatgamecompany is expected in respect of AI-generated content; responsibility for it rests with the entrant.

## 5. Credits `[PASTE: Description, own section]`

### Credits

- **Undersong** — a solo entry by **Douglas P. Stoothoff**: design brief, music (all instrumentals), and direction. Code, generated text, and pipeline direction by AI (Claude / Muse Code) under his briefs — see the disclosure above.
- **Theme music composed by Jason Grace** — the thatgamejam #02 theme track, used unmodified (encode only) within this jam entry only. It remains the composer's intellectual property.
- **THATJAM2** (2013) by Douglas P. Stoothoff — the bridge piece.
- **Three.js** — 3D rendering. MIT licence. Vendored with the game.
- **eSpeak NG** — rule-based speech synthesis for all voices. GPL-3.0-or-later. Called at build time only and **not shipped**; only its rendered audio, further processed, is in the game.
- Made for **thatgamejam #02**, hosted by thatgamecompany. thatgamecompany may showcase the entry per the jam terms.

## 6. Upload checklist `[DO: follow in order — deadline Nov 7, 2026, 23:59 PT]`

> ⚠️ **Size warning, check first:** the browser zip is **~247 MB** (246,919,288 bytes in the trial ship — re-confirm the shipped file's size before uploading). itch.io's default per-file upload ceiling is lower than this for many accounts. **Confirm your account's upload limit before you start uploading** (itch.io account settings / support can raise it), or the upload will fail at the last minute. Upload early; you may update the submission as often as you like before the deadline, but files lock at 23:59 PT. Start the big upload well before the final hour.

### 6.1 Files

| # | Artifact | itch "Kind of project" / file kind | Platform flag | Notes |
|---|---|---|---|---|
| 1 | `undersong-v0_50-itch.zip` | **HTML** — tick **"This file will be played in the browser"** | *(set by HTML kind)* | The one and only browser build. `index.html` sits at the zip root; ≤1000 files; nothing loads from a CDN, plays offline once loaded. **Upload this one for browser play.** |
| 2 | `undersong-v0_50-win64.exe` | **Executable** (download) | **Windows** | The portable Windows build — this satisfies the jam's Windows-or-Mac requirement. No installer; double-click to run. |
| 3 | `undersong-v0_50-win-unpacked.zip` | **Executable / Archive** (download) | **Windows** | The unpacked Windows folder (`Undersong.exe` inside `win-unpacked/`). Offer as the alternate Windows download for anyone whose machine dislikes portable exes. |
| 4 *(optional)* | `undersong-v0_50_FULL.zip` | Other / downloadable | — | The playable game **plus authored source** (tools, docs, language sources). Only upload if you want the source public on the page; **do not** mark it playable-in-browser — the `-itch.zip` is the browser build. |
| 5 *(optional)* | `undersong-v0_50_ARCHIVE_FULL.zip` | Other / downloadable | — | The complete archive incl. audio masters (`JasonGraceTheme.wav`, `THATJAM2.WAV`) and playbooks (~476 MB). ⚠️ It contains the **unmodified theme master**, which is licensed for the jam entry only — recommended: **do not upload this one publicly.** Keep it as your local keep-forever archive. |

Only **one** file may be the browser-played HTML build: `undersong-v0_50-itch.zip`. If itch shows two HTML-kind files, un-tick "played in the browser" on everything except that one.

### 6.2 Page settings

- [ ] **Title:** Undersong
- [ ] **Project URL:** `undersong` (or nearest available)
- [ ] **Short description:** paste §1.
- [ ] **Classification:** Games (§7). **Kind of project:** HTML (the page kind follows the browser file; the Windows files ride along as downloads).
- [ ] **Release status:** Released
- [ ] **Pricing:** $0 or donate → **No payments** (free; jam entry).
- [ ] **Genre:** Adventure (primary); Role Playing as secondary if offered.
- [ ] **Description:** paste §2, then §3, §4, §5 in that order. The AI disclosure (§4) **must** be in the description — undisclosed AI content is a disqualification risk under the jam rules.
- [ ] **Embed options** for the HTML build: enable fullscreen button; **"Mobile friendly" OFF** (keyboard + mouse required); frame at least 960×600, widescreen 16:10 ideal (the Windows build runs 1280×800); "Enable scrollbars" not needed. SharedArrayBuffer support: not required. Note in-page that the first load streams ~247 MB of music — ask players to be patient, or point them at the Windows download.
- [ ] **Screenshots / cover:** upload a cover image and 3–5 screenshots (title card, a stratum, singing to calm someone, the music panel, the pack/map). *(Not generated by this pack — grab them from the running build.)*
- [ ] **Team listing (jam rule, final at submission):** solo entry — **Douglas P. Stoothoff**. If the account name differs, add the name under Edit → More → Admins / authors so the roster shows correctly. Only one account uploads.
- [ ] **Language:** English (default language of the game; subtitles gloss all invented-tongue speech).
- [ ] **Comments:** enabled (Community's Voice voting runs Nov 8 – Dec 11 PT on itch.io; voters are fellow submitters and listed teammates).
- [ ] **Visibility:** Public, and **submit the project to thatgamejam #02 from the jam page** before 23:59 PT — uploading to itch alone does not enter the jam.
- [ ] **After submitting:** load the published page in a private window, press a key, confirm the theme plays and Space starts a run. Then stop touching it.

## 7. Suggested tags and classification `[DO: set on the project page]`

- **Classification:** Games
- **Genre:** Adventure · Role Playing (first-person, roguelike-shaped descent)
- **Tags (itch allows up to 10):** `first-person`, `3d`, `music`, `exploration`, `atmospheric`, `roguelike`, `nonviolent`, `languages`, `singing`, `thatgamejam`
  - Alternates if slots free up: `fantasy`, `dungeon-crawler`, `story-rich`, `singleplayer`.
  - Avoid `rhythm` — Undersong is not a rhythm game, and the tag would mis-set expectations.
- **Platforms:** HTML5 (browser) · Windows
- **Inputs:** Keyboard, Mouse
- **Average session:** About a half-hour (a full descent runs longer; journeys save across sessions)
- **Languages:** English
- **Accessibility notes for the page:** all speech is subtitled in English; colour is never the only signal for your note (the note is shown as a name/position as well as heard). Sound is strongly recommended — calming is done by ear *and* eye, but the music is the game.
- **Content / age:** all ages. No violence (hostile people are calmed by singing), no political, pornographic, or real-world religious content.

---

## NOTES — for Douglas, not for the page `[DO: read, do not paste]`

Checked against `ROADMAP.md`, `docs/SHIP.md`, `docs/VOICE_LEDGER.md`, `live/index.html`, `live/src/main.js` + `game.js`, and the jam premise file. Findings:

1. **No material disagreement found between ROADMAP.md's AI disclosure and the code.** §4 above follows ROADMAP.md's disclosure section closely (AI: code, procedural names/text from authored rules, render/analysis direction. Not AI: Douglas's music + Jason Grace's unmodified theme, eSpeak NG voices, Three.js MIT). VOICE_LEDGER.md agrees: eSpeak NG is GPL-3.0-or-later, build-time only, not shipped. No new claims were invented.
2. **Minor wording mismatch (harmless):** ROADMAP's blind-load preface says the title shows *"press any key to wake the Undersong"*; in `live/src/main.js` the title actually responds to specific keys (Space/Enter start, J journeys, X/Z pages). The description above says "press a key / Space starts a run" in effect via the controls table, so the public page is accurate either way. Flagging only so the preface and the page don't drift further apart.
3. **Controls were verified in code, not just the brief:** WASD + arrows and Shift-to-hurry are in `game.js`; mouse-look is pointer-lock with left-click to sing and wheel to tune; digits `1`–`6` cast verses in play but `1`–`8` pick save slots in the journey files (both noted in §3). `F11` fullscreen comes from the desktop wrap (`docs/SHIP.md`), not the page.
4. **Sizes are from the trial ship table in `docs/SHIP.md`** (itch zip 246,919,288 bytes ≈ 247 MB, 157 files). Re-confirm final sizes from the ship receipt before uploading; the ~247 MB figure in §6 is the one to check against the account ceiling.
5. **Jam-rule mapping:** English default ✔ (subtitles; `live/index.html` is `lang="en"`); Windows-or-Mac build ✔ (portable exe + win-unpacked); AI assets disclosed with which parts ✔ (§4); theme track unmodified, jam-entry-only ✔ (stated in §4/§5; hence the recommendation **not** to publicly upload `ARCHIVE_FULL`, which contains the theme master); team listing ✔ (§6.2, solo: Douglas P. Stoothoff — the roster is final at submission, so check it before the deadline); universal-values content ✔ (no violence; stated in §2/§7).
6. **Not covered by this pack:** cover art and screenshots (left as an uploader task in §6.2), and the TapTap route (for developers in China who cannot access itch.io — the premise says submit on one platform only; this pack assumes itch.io).
