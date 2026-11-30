# Undersong — Art (v0.50 splash plates)

## What shipped

Eight splash plates in `live/assets/art/`, all **1280×720 WebP q82** (cwebp `-q 82 -m 6`),
loaded by `ui.js` `loadImages` as `assets/art/plate_01.webp` … `plate_08.webp`:

| File | Subject | Bytes |
|---|---|---|
| plate_01.webp | First Choir — ring of tall robed silhouettes around a central light | 85,312 |
| plate_02.webp | Breaking — shattered crystal chord, bursting shards | 75,672 |
| plate_03.webp | Tongues — shards becoming lanterns over lit halls | 51,854 |
| plate_04.webp | Town at dusk — slate roofs, bell towers, crescent moon | 89,040 |
| plate_05.webp | Strata cutaway — amber / verdigris / black-magenta bands, stair | 117,818 |
| plate_06.webp | Hush — cold machine choir (constructs), magenta signal lines | 121,168 |
| plate_07.webp | Lantern-Cantor — lone figure with lantern on a stair | 53,210 |
| plate_08.webp | Last Cadence — lanterns spiralling up the beam into dawn | 114,024 |

Palette throughout: ink-indigo `#0b0a14`, amber `#e8b45a`, verdigris `#4fb3a3`,
bone `#e9e2cf`, magenta `#e0408a` (plus the signal cyan already in the shipped textures).
Manifest: `live/assets/art/art.json` (every file in the folder: file, w, h, kind;
figure strips also carry `worldH`/`cells` from `tools/vork/figures.py`).

## Method

1. **Vork previs first** (per `_playbooks/POLYASSET_PLAYBOOK.md` §vork: scene JSON →
   `std/previs` → look → `std/final`; always via `polyasset vork`, here through
   `tools/vork/render.py`). `tools/vork/scene_plate01.py` builds the First Choir from
   `vk.py` helpers and the `figures.robed()` primitive figure: nine cantors ringed
   around an amber orb and light column.
2. **Looked at the previs** (`tools/vork/out/plate01_previs.png`): vork itself was fast
   and clean, but the composition failed as a splash plate — foreground figures clipped
   at the frame edges, the central cantor blocked the light, the orb read as a white
   blob, and the ink palette washed out to beige-grey. Fixing that per-plate in 3D
   (×8 subjects, several of them intrinsically flat/diagrammatic: strata cutaway,
   rooftop skyline, shattered crystal) was the wrong tool fit within the timebox.
3. **Fallback (authorised in the brief): procedural Pillow compositing** from the
   already-shipped art — `tools/vork/make_plates.py`. Sources, read-only:
   `title_backdrop.webp` (dimmed well/cathedral backgrounds for 01, 03, 07; brightened
   for 08), `fig_robed.png` / `fig_construct.png` cells (silhouetted with amber/magenta
   rim copies; constructs used at face value in 06 so the bone masks read), and the
   `tex_hearth/verdigris/signal` strips (the three strata bands in 05, the signal wall
   in 06). Everything else (crystal, lanterns, rooftops, stairs, glows, grain,
   vignette) is drawn in-code in the house palette. PNG masters stay in
   `tools/vork/out/plates/`; re-run `python tools/vork/make_plates.py [n…]` then
   `cwebp -q 82 -m 6` to rebuild.
4. **Every output was opened and looked at** before shipping; plates 03 and 06 were
   reworked after the first look (03's domes → lit arch colonnade, lanterns lifted off
   their stems; 06's invisible silhouettes → the real masked constructs; 04's moon
   ring → crescent). The shipped WebPs of 01 and 06 were re-opened after encoding.

## Previs log (verbatim, from `tools/vork/out/render_log.txt`)

```
## 19:00:22 plate01 -> plate01_previs.png std/previs   samples=- rc=0
VORK-CHECK installed 0.2.0 · GitHub latest 0.2.0 (redirect) -> up to date
VORK-FORECAST vork render std/previs: about 1 s (range 1 s to 1 s), 0.922 frame-megapixels; measured on this machine (similar jobs); tier quick
  RAM fits: about 0.7 GB needed, 19.2 GB available, floor 4 GB (gentle)
GENTLE-START pid=138540 cap=8GB floor=4GB free=19.3GB :: D:\toolchains\vork\vork.exe render …\scenes\plate01.json --out …\out\plate01_previs.png --profile std/previs
exposure: 3.4% clipped, 27% near-black, mean 0.24
GENTLE-OK {"code": 0, "mode": "run", "preset": "gpu", "when": "2026-11-07 19:00:21", "seconds": 21.6, "peak_job_gb": 3.61, "min_free_gb": 17.5, "gpu_peak_c": 48, "rc": 0}
FORECAST-ACTUAL vork render std/previs: forecast 1 s (measured), actual 22 s (19.86x)
  wrote …\tools\vork\out\plate01_previs.png  (provenance plate01_previs.png.polyasset-vork.json)
```

No `GENTLE-RELEASE` / `VORK-RAM-RELEASE` line was printed (RAM was comfortable:
19.2 GB available against a 4 GB floor; no easy-button press occurred), and no
`FORECAST-CAUTION` / refusal occurred. The forecast under-ran reality (1 s vs 22 s,
19.86×) — noted in polyasset's own forecast ledger via `FORECAST-ACTUAL`.

## Licence

- The plates are original work for Undersong, composited from Undersong's own shipped
  art (itself vork-rendered in-house). © 2026 Douglas P. Stoothoff.
- **vork** (Nullframe, Inc.) was used unmodified, only via `polyasset vork`, under the
  vork Preview License (text sha256 `8c7b7618…404e`, reviewed 2026-11-07 for 0.1.0/0.2.0;
  installed 0.2.0). Per that licence, what we render is ours; nothing of vork ships in
  the game. No vork bundled example assets were used in the plate01 scene (all geometry
  is from `tools/vork/vk.py` / `figures.py` primitives), so no CC BY / CC BY-SA / Pexels
  credits attach. The previs itself does not ship; the plates that ship are Pillow
  composites (Pillow: HPND-style licence) encoded with libwebp `cwebp` (BSD).
- `tools/vork/scene_plate01.py` and `tools/vork/make_plates.py` are build-time tools;
  they do not ship in the browser zip.

## vork short passes (19:1x PT)

Six short previs passes (`std/previs`, 640×360, always `polyasset vork render` via
`tools/vork/render.py`, never `--go`, every job under gentle) to give vork a proper
second look at the plates before tonight's 23:59 PT ship. New scenes live in
`tools/vork/scene_previs2.py` → `tools/vork/scenes/{plate05,plate06,plate08,title_alt,fig_close}.json`;
plate 01 re-used the existing `scenes/plate01.json`. Every PNG was opened and looked
at side-by-side with the shipped WebP. **No previs was clearly better than the
shipped plate, so no `std/final` was rendered and no `live/assets/art/plate_*.webp`
was replaced.** The looked-at previses still count as involvement; the reasons are
logged per pass. No `FORECAST-CAUTION` / exit 6 occurred (all tier quick), and no
`GENTLE-RELEASE` / `VORK-RAM-RELEASE` line was printed (RAM comfortable: 17.4–18.4 GB
available against the 4 GB floor; no easy-button press). Total vork render time was
about 2 minutes wall (19:15:46–19:17:47), far under the 60-minute hard stop.

| Pass | Scene file | Forecast vs actual (verbatim) | Verdict |
|---|---|---|---|
| plate 01 Choir | `scenes/plate01.json` → `out/plate01_previs2.png` | `VORK-FORECAST … about 1 s … tier quick` / `FORECAST-ACTUAL … forecast 1 s (measured), actual 1 s (1.43x)`; `GENTLE-OK … "seconds": 1.2, "peak_job_gb": 0.71` | **Keep shipped.** Same flaws as the 19:00 previs: central cantor blocks the orb, orb blows to a white blob, palette washes to beige-grey, heavy grain. Shipped composite (silhouettes, gold rings, cathedral depth) wins. |
| plate 05 Strata | `scenes/plate05.json` → `out/plate05_previs.png` | `VORK-FORECAST … about 1 s … tier quick` / `FORECAST-ACTUAL … forecast 1 s (measured), actual 1 s (1.03x)`; `GENTLE-OK … "seconds": 0.8, "peak_job_gb": 0.97` | **Keep shipped.** Flat untextured slabs; stair reads as mushroom tables on sticks; top overexposed; seams clip white. Shipped plate's brick / verdigris-panel / circuit detail and town skyline are far richer. Flat cutaway is the wrong tool fit for 3D. |
| plate 06 Hush | `scenes/plate06.json` → `out/plate06_previs.png` | `VORK-FORECAST … about 1 s … tier quick` / `FORECAST-ACTUAL … forecast 1 s (measured), actual 1 s (0.98x)`; `GENTLE-OK … "seconds": 0.8, "peak_job_gb": 0.97` | **Keep shipped (closest call).** Constructs and bone masks read cleanly with real depth, but the wash is lavender/pink and the signal grid blows to white; it loses the shipped plate's dark circuit wall, magenta eye-slits and cyan floor grid — i.e. its menace. Not clearly better. |
| plate 08 Last Cadence | `scenes/plate08.json` → `out/plate08_previs.png` | `VORK-FORECAST … about 1 s … tier quick` / `FORECAST-ACTUAL … forecast 1 s (measured), actual 1 s (0.95x)`; `GENTLE-OK … "seconds": 0.8, "peak_job_gb": 0.71` | **Keep shipped.** Spiral lanterns clip to white discs, beam is a noisy grain column, watchers crop to stubs at the frame bottom, no cathedral or dawn. Shipped plate wins decisively. |
| title alt angle | `scenes/title_alt.json` (shipped `scene_title.build`, camera low at the deep floor looking up) → `out/title_alt_previs.png` | `VORK-FORECAST … about 1 s … tier quick` / `FORECAST-ACTUAL … forecast 1 s (measured), actual 1 s (1.05x)`; `GENTLE-OK … "seconds": 0.8, "peak_job_gb": 0.97` | **Sanity check only; shipped title stands.** Looking straight up confirms the well / oculus / beam geometry is sound, but the framing loses the stair, gallery and signal floor that make the shipped backdrop work. No change (title_backdrop untouched per brief). |
| figure close-up | `scenes/fig_close.json` (robed + construct, perspective) → `out/fig_close_previs.png` | `VORK-FORECAST … about 1 s … tier quick` / `FORECAST-ACTUAL … forecast 1 s (measured), actual 1 s (0.95x)`; `GENTLE-OK … "seconds": 0.7, "peak_job_gb": 0.97` | **Sanity check only; shipped strips stand.** Construct mask and eye-slits read cleanly at close range, confirming the `figures.py` primitives behind the shipped strips. Robed figure crops at this framing and undimmed emission blows white (the strip scenes correctly dim it via `EMIT_SCALE`). No change (figs untouched per brief). |

Full verbatim lines for all six passes are in `tools/vork/out/render_log.txt`
(19:15:46–19:17:47 entries); provenance JSON sits beside each PNG as
`<out>.polyasset-vork.json`. Guard re-checked after the passes:

```
polyasset vork guard  D:\DPS Phaser Projects\Thatgamejam02 piece of music thatgamecompany November 2026
  clean: no vork runtime in this game. (vork is a build-time tool; renders are ours, the engine is not shipped.)
```
