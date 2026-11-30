# Undersong v0.54 — itch.io store visuals manifest

Prepared 2026-11-07 for one-step upload. Sizes and filenames follow
`_playbooks/PLATFORM_PRESENTATION_PLAYBOOK.md`: itch cover = house "ItchSize" **630×500**;
misc screenshots at the house default **1280×720**; every filename carries the service and
`W x H`; misc shots are numbered in deck (upload) order; JPEG quality 95, 4:4:4 (text on screen).

**To upload:** set the cover to the recommended file in §1 (or an alternate), then upload the
six `Misc` screenshots in filename order. Per the playbook, also upload the cover itself as a
screenshot if it should show on the game page (uploading any screenshot hides the cover there).

## 1. Cover — itch "Cover image" slot (630×500)

| File | Pixels | Bytes | Source | Use |
|---|---|---|---|---|
| `Undersong_Title - ItchSize 630 x 500.jpg` | 630×500 | 131,550 | `live/assets/art/title_backdrop.webp` (1920×1080, centre cover-crop) + title treatment replicated in Pillow from `live/src/ui.js` `drawTitle`: UNDERSONG in `live/assets/fonts/undersong-neume.ttf` (bone `#e9e2cf`, amber glow), Georgia subtitle, jam line, `v0.54`, © line over a 5-line staff; backdrop dimmed 0.35 with ink `#0b0a14` exactly as in game; rendered at 3× and downscaled | **Recommended cover** |
| `Undersong_CoverB_TitleTagline - ItchSize 630 x 500.jpg` | 630×500 | 124,137 | Same backdrop and fonts; larger title, dim 0.45, plus one added factual line ("27 strata · twelve tongues · one voice, no weapon") not present in game | Alternate — pick instead of the recommended file if preferred |
| `Undersong_CoverC_LiveTitle - ItchSize 630 x 500.jpg` | 630×500 | 139,107 | Centre crop (907×720) of the live title screenshot `Undersong_Misc01_Title…jpg`, resized; no compositing | Alternate — pure in-game frame; includes the "press any key" prompts, so weaker as a cover |

Only one file goes in the cover slot. The other two are spares; they need no rename to be
uploaded as ordinary screenshots, but the playbook cover name is the recommended file's name.

## 2. Screenshots — itch "Screenshots" slot, in upload order (1280×720)

All six are unretouched frames of the running game at `http://127.0.0.1:8765/index.html`
(v0.54), captured headlessly (see §3). Harness framing only: the camera was placed/turned,
and ordinary game actions were used (singing, the Lantern Flare verse, stepping on an echo
stone). No pixels were painted, brightened, or composited.

| # | File | Pixels | Bytes | What it shows / source moment |
|---|---|---|---|---|
| 1 | `Undersong_Misc01_Title - Itch 1280 x 720.jpg` | 1280×720 | 306,043 | Title screen over `title_backdrop.webp`: title, tagline, `v0.54`, the sung © line (cantillation) at the foot |
| 2 | `Undersong_Misc02_StoryTongues - Itch 1280 x 720.jpg` | 1280×720 | 213,017 | Story plate page "The Tongues" (attract-deck page 5/18, backdrop `plate_03.webp`): four chronicle beats — first sounds, grammar of wanting, quarrel of meanings, night roads |
| 3 | `Undersong_Misc03_Town - Itch 1280 x 720.jpg` | 1280×720 | 152,116 | The town square at night: fountain glow centre, lamps, two shopkeepers, shop silhouettes, minimap, **music panel expanded lower-left** ("Theme — thatgamejam #02 theme · Jason Grace") |
| 4 | `Undersong_Misc04_DescentSinging - Itch 1280 x 720.jpg` | 1280×720 | 234,934 | Stratum 1 gameplay: a group of the muted in the organ loft just after a sung note (note orb in flight, Lantern Flare lit), subtitled invented speech ("…You are not in our chord."), note wheel and verse slots, **music panel visible** |
| 5 | `Undersong_Misc05_Pack - Itch 1280 x 720.jpg` | 1280×720 | 166,163 | The pack (inventory) over the town: starting food/oil/scroll, worn instrument/vestment/lantern, verses known; **music panel visible** |
| 6 | `Undersong_Misc06_Map - Itch 1280 x 720.jpg` | 1280×720 | 203,455 | Full stratum map after an echo stone revealed the level ("the whole stratum rings back to you"): chambers, pool, stair dot, on-screen legend; music panel present collapsed |

Required-subject coverage: title = Misc01 · story plate page = Misc02 · town gameplay = Misc03 ·
descent gameplay = Misc04 · pack = Misc05 · map = Misc06 · music panel visible = Misc03/04/05.

## 3. How the screenshots were taken

- Headless Chrome (`--headless=new`) with its own throwaway profile, CDP on port 9555,
  1280×720 viewport at scale 1, muted, WebGL via SwiftShader. Driver: a stdlib-only Python
  CDP client (hand-rolled WebSocket; no Playwright/Selenium). Keys were sent as real keyboard
  events (X through the attract deck, Space to start, I for the pack, M for the map, `2` to
  cast Lantern Flare, Space to sing).
- Staging via the game's own shipped global `window.undersong.game` (the same family as the
  playbook's "drive by game calls"): `goTo(1)` to descend, player position/yaw set to frame
  each subject, message log cleared before the map shot, music panel expanded/collapsed via
  `hud.setCollapsed(...)`. The map's fully explored state is the game's own echo-stone effect,
  triggered by standing on the stone. The servers on 8765/8766 were not touched.
- Every frame was inspected by eye before keeping it; dark/empty first takes (spawn-facing
  town, an empty corridor, an unexplored map) were reshot until the subject filled the frame.
- PNG captures were converted to JPEG q95, 4:4:4. All files are far under itch's 3 MB cover cap.

## 4. Notes and caveats

- **The music panel reads "Theme".** That is truthful early-game behaviour: the Jason Grace
  theme plays whole and is never cut (`live/src/music_engine.js`), so the panel cannot show a
  stratum track in the first minutes. No frame was faked to show a later track.
- **The town is dark because the town is dark.** Night fog and lamp glow are the game's own
  look; the frame was composed around the fountain and lamps rather than lifted in post
  (playbook: additive only, never painted).
- **The game was edited by another session during capture** (`live/src/ui.js`, ~20:00:
  attract-deck order and help-page text changed). Title and pack were reshot after that edit;
  all six shots are from the build served between 19:47–20:06 on 2026-11-07, still `v0.54`.
  If the title/help screens change again before upload, reshoot Misc01/Misc02/Misc05.
- **Scope vs. the playbook's full set.** The playbook asks for ≥10 misc screenshots; this pack
  delivers the 6 requested for v0.54. Easy additions later, same method: How to Play and
  Attunement pages, the Codex (K), a shop interior, a deeper verdigris/signal stratum.
- **Y8 is not covered by these frames.** They keep the music panel's service badges, which
  the playbook forbids in Y8 promos; a Y8 set needs its own NP-build captures at the Y8 sizes.
- Raw PNG captures and the harness scripts are kept outside the project
  (`%TEMP%\undersong-store\`) so `docs/store/` contains only upload-ready files.
