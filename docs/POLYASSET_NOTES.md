# POLYASSET_NOTES — field notes from Undersong v0.54 (cue M33, second half)

Staged 2026-11-07 for the lead to merge into `_playbooks/POLYASSET_PLAYBOOK.md` /
`_playbooks/POLYGLOT_ITCH_PLAYBOOK.md`. Not merged yet; the playbooks were not touched.
The belt itself came from the step-zero harvest (`docs/HARVEST.md`: 35 playbooks,
newest-by-mtime from 27 donors; `POLYASSET_PLAYBOOK.md` 232,566 B from Damnatio Memoriae).
Each note: what happened, the reusable rule, pointers. Anything not checked this
sitting is marked **UNVERIFIED**.

- **2026-11-07 — `polyasset aesthetic` 1.36.0: a composite, or it is one man's chroma.**
  Built for this game at Douglas's brief: found tools *and* a bespoke analyzer, used
  compositely, neither silently replacing the other. Bespoke (numpy): peak-picked,
  tuning-compensated chroma, onset-autocorrelation tempo, key by Albrecht–Shanahan
  with Krumhansl–Kessler kept as second opinion (both written, with `agree`), one-second
  feature blocks → cosine self-similarity → Foote novelty → sections with repeated
  letters, climax, twist points, downbeat-snapped medley exit/entry hand-offs. Found:
  aubio 0.4.6 exes (`aubiotrack`/`aubioonset`/`aubiopitch -p yinfft`; GPL-3, called,
  never vendored). Plus the corpus pyramid (`polyasset.melody`) on a track's own MIDI
  top line, and the catalogue's human genre/tags weighed 30% against the measured
  genre picker (rules; valence/arousal). Tempo reconciliation is stated, not implicit:
  aubio's period wins within 6% (or an octave), else stable-aubio, else bespoke — both
  values always on disk. **The key bug, r1→r2:** r1 summed every FFT bin into its
  nearest pitch class; below ~180 Hz a 2048 bin is wider than a semitone and the Hann
  lobe smears partials down, so the bass chose the key and 113 of 145 tracks came out
  "D" (corroborated in `tools/_aesthetic.log`). Bin-count normalisation did not fix it
  (3/16 exact vs MIDI). r2 keeps only spectral peaks, parabolically placed, tuning
  removed, cos²-weighted, frame-normalised; its docstring reports 41/81 exact vs the
  tracks' own MIDI keys, 63 within a fifth, MIREX-weighted 0.607. Recount of the
  shipped JSON this sitting: 153 tracks (151 originals through Octa + theme + bridge),
  no tonic above 17, D at 15. r1 also called `aubiopitch -m` (mix) for `-p` (method)
  and so had *no* pitch evidence at all. The shipped `tools/aesthetic_analysis.json`
  stamps the **r2** analyzer string; `aesthetic.py` on disk now stamps **r3** —
  **UNVERIFIED** whether an r3 re-run changes any shipped value (not re-run tonight).
  One correction for the lead: `ROADMAP.md`'s making-of says "Krumhansl-Schmuckler
  key"; the shipped primary is Albrecht–Shanahan. **What it drove:** sections are the
  stratum's chambers in order (`live/src/world.js`, sized by section shares/energies
  through `planChambers`); hand-offs become the medley graph, phrase-matched
  (`tools/build_music_map.py`); the iMUSE-style cueing walks sections with the player,
  jumps to twist peaks and the climax on danger, settles when calm
  (`live/src/music_engine.js`); the folklore crosswalk (siren, Neck, Pan, Wild Hunt,
  sidhe, banshee, Erlking, dragon, nightingale, selkie, piper, golem → lure, ambush,
  swarm, circle, charge, flee, dance…) sets where each chamber's people stand and how
  they behave (`live/src/world.js`, `live/src/content.js`). **Still outstanding — a
  NEED, not an install:** Sonic Annotator + QM Vamp segmenter; `code.soundsoftware.ac.uk`
  refused connections on 2026-11-07, so bespoke+aubio carry the composite alone.
  **UNVERIFIED** whether that host answers now (not fetched tonight). **Rule:** a
  suspicious distribution in your own analyzer's output (113 in one key) is a
  measurement bug until ground truth the analyzer did not make — here the MIDIs'
  own keys — says otherwise; and keep both witnesses on disk, reconciled in the open.
  Pointers: `D:\DPS Polyasset UE5 Tool\polyasset\aesthetic.py` (header carries the
  whole story), `tools/build_music_map.py`, `tools/aesthetic_list.json`,
  `tools/aesthetic_analysis.json`, `ROADMAP.md` §Making of.

- **2026-11-07 — vork short passes: a forecast is a hypothesis, a previs is a verdict.**
  v0.50 art per `docs/ART.md`. Discipline first: vork only through `polyasset vork`
  via `tools/vork/render.py`, never bare vork, never `--go`; `std/previs`, look, then
  `std/final` only on a clear win; every `VORK-FORECAST`/`FORECAST-ACTUAL`/`GENTLE-*`
  line kept verbatim in `tools/vork/out/render_log.txt`; a `GENTLE-REFUSED` (exit 9,
  the machine lock) is waited out and retried, a `FORECAST-CAUTION` (exit 6) is never
  retried — shrink the job. First plate-01 previs, 19:00: forecast "about 1 s",
  actual 22 s (**19.86×**; `GENTLE-OK` 21.6 s, peak 3.61 GB) — and the picture lost
  anyway: figures clipped, the central cantor blocking the light, the orb a white
  blob, ink washed to beige-grey. So the eight 1280×720 plates shipped as the
  authorised Pillow composite from already-shipped art (`tools/vork/make_plates.py`,
  over `title_backdrop`/figure cells/`tex_*` strips), each opened and looked at,
  03/06/04 reworked after the first look. The six short passes (19:15:46–19:17:47,
  ~2 min against a 60-minute stop, 640×360 previs, scenes in
  `tools/vork/scene_previs2.py` + reused `scenes/plate01.json`): forecast ~1 s each,
  `FORECAST-ACTUAL` 0.95–1.43×, `GENTLE-OK` 0.7–1.2 s at 0.71–0.97 GB. Verdicts,
  eye against the shipped WebP: plate 01 keep shipped (same four faults); plate 05
  keep (flat slabs, mushroom stair — a cutaway is the wrong tool fit for 3D);
  plate 06 keep, closest call (real depth, but lavender wash loses the menace);
  plate 08 keep decisively; title-alt and figure close-up sanity checks only, no
  change. No `std/final`, no plate replaced, no `FORECAST-CAUTION`, and **no
  `GENTLE-RELEASE` line was printed** (17.4–19.3 GB available against the 4 GB floor;
  the easy button was never pressed — the floor never moved). Guard after the passes:
  `polyasset vork guard` → clean, no vork runtime in the game; the renders are ours,
  the engine is not shipped (Preview License sha256 `8c7b7618…404e`, installed 0.2.0;
  no bundled example assets used, so no CC BY/SA or Pexels credits attach). **Rule:**
  quote `FORECAST-ACTUAL`, never the forecast — a cold first forecast can be 20× off
  and the same evening's measured-similar forecasts land near 1×; and a losing
  previs that was looked at and logged still counts as the renderer's involvement.
  Going through the motions without opening the PNG counts as nothing. **UNVERIFIED**
  this sitting: the six verdicts are `ART.md`'s own looked-at log; the previs PNGs
  were not re-opened tonight. Pointers: `docs/ART.md`, `tools/vork/vk.py`,
  `figures.py`, `render.py`, `ship.py`, `scene_plate01.py`, `scene_previs2.py`,
  `scene_title.py`, `out/render_log.txt`.

- **2026-11-07 — two new polyasset capabilities: `texstrip` and `fontsmith` (1.36.0).**
  Both exist because the hole was structural, not a quality gap. **`texstrip`:** vork
  stills do not tile, so every generator is periodic on the torus *by construction* —
  FFT-shaped noise, toroidal Voronoi, masonry that divides the cell, glyphs stamped
  in wrapped coordinates, `np.roll` gradients and wrap-padded glow. Nine materials,
  named by **look** not by game (`limestone_masonry`, `copper_patina_panels`,
  `basalt_circuit_wall`, …). `--check` fails a cell whose wrap step beats its largest
  interior step by 5% (learned on the first run: against the *median* step, honest
  joints read as seams); `--normal` writes an OpenGL normal strip; `--tile-preview`
  puts the seams mid-picture where eyes look; provenance sidecar beside the output.
  Undersong mapped its three strata × wall/floor/ceiling onto nine 4×256 strips
  (seed 7, `--check`) shipped as `live/assets/art/tex_*.webp` — normals available,
  **not used**: `tools/vork/build_textures.py` never passes `--normal` and no `*_n`
  shipped. **`fontsmith`:** glyphs as pen strokes, not outlines. It computes the exact
  Minkowski sweep of a broad nib along lines/quadratics (splits where the tangent
  parallels a nib edge; translated quadratics stay quadratics; the nib is stamped at
  every junction and cap), winds contours clockwise, removes overlaps for real when
  skia-pathops is present, else sets `OVERLAP_SIMPLE`. Same spec → byte-identical
  TTF/WOFF2: `build` compiles twice and reports `deterministic`. `coverage` fails the
  build (exit 2) on a missing char; `compose` builds accents from base+mark; `P` and
  `D` stamp punctum/rhombus. Undersong's spec (`tools/fonts/undersong-neume.spec.json`:
  Undersong Neume, Latin grown from square notation — virga stems, punctum heads,
  climacus diamonds, a quilisma wave in `s`/`z`; nib 96 at 35°, hair 16, upm 1000)
  ships as `live/assets/fonts/undersong-neume.ttf` (26,444 B) + `.woff2` (8,756 B),
  wired by `@font-face` plus a `#fontwarm` span in `live/index.html`; proof at
  `docs/font_proof.png`. **Rule:** when the renderer cannot *in principle* make the
  artifact (periodicity, a font), grow the tool, name it by what it makes, and prove
  the property by measurement (seam ratio, double-build determinism, coverage gate) —
  not by eyeball alone. **UNVERIFIED** this sitting: neither was rebuilt tonight, so
  the determinism/seam claims rest on the tool docstrings plus the shipped files;
  which fontsmith overlap path (pathops vs `OVERLAP_SIMPLE`) this font took is also
  **UNVERIFIED**. Pointers: `D:\DPS Polyasset UE5 Tool\polyasset\texstrip.py`,
  `…\fontsmith.py`, `tools/vork/build_textures.py`, `tools/fonts/`.

- **2026-11-07 — polyitch 11/11, and the identical 204-byte stub that taught the census.**
  The trial tree is the cautionary tale, measured this sitting:
  `_trial_ship/dist-desktop/win-unpacked/…/live/polyitch/` holds `pkg-c/undersong_kernel.wasm`,
  `pkg-cpp/chambers.wasm` and `pkg-malbolge/vm.wasm` all at **204 bytes with the same
  SHA-256** (`567008548B95…`) — one placeholder claiming to be three languages — and
  no Rust module at all. A `.wasm` file existing proves nothing; *identical bytes
  across languages* is the tell. Live now, by the same measure: 11 distinct modules
  (429 B Zig `makeRng` … 43,132 B Grain `price`; Rust `fov` 18,687 B present), and
  `live/polyitch/modules.json` lists exactly those 11 plus Malbolge's `word.mal`.
  The discipline that got it there: every job keeps its JS twin in
  `live/src/polyglot.js`; each wrapper in `live/src/polyglot_wasm.js` has the twin's
  exact signature and a **domain guard** — anything the compiled code was not built
  for (non-integer size, grid over the module's buffer, a plain Array) is answered by
  the twin itself, so the game is identical call for call; `GATES` run fixed inputs
  twin-vs-module and never throw (a throw is a failure, caught); boot is fail-soft and
  can never stop the game, `makeRng` installs first because other twins draw from it;
  `tools/build_wasm.ps1` **deletes each output first**, so a failed build is absent
  from `modules.json` and its twin plays — a stale or stub module cannot ride along
  (Rust goes through gentle with `--release`, lock-refusals retried). Crucially,
  `tools/parity.mjs` does not re-implement the check: it imports `WRAPPERS`/`GATES`/
  `JOBS`/`instantiate` from the game's own loader, runs every gate **twice** (a
  stateful module that matches once must not ship), exits 0 only if all listed jobs
  pass, and `--prune` drops failures from `modules.json` (`word.mal` rides with its
  VM). Run this sitting, read-only: **11 passed, 0 failed, 0 not listed** — Zig
  `makeRng`, C `carve`, WAT `attune`, Rust `fov`, AssemblyScript `flow`, TinyGo
  `pickSyllables`, D `consonance`, Grain `price`, Odin `stepMotes`, C++ `planChambers`,
  Malbolge `malbolgeWord`. **Rule:** census the modules by size and hash before
  claiming N languages, and let parity *be* the boot gate, not a second opinion about
  it. **UNVERIFIED:** who wrote the 204-byte placeholder and when, and whether any
  browser zip of the trial carried it (only the desktop unpacked tree was measured).
  For the lead: `ROADMAP.md`'s genesis still says Rust is source-only; the shipped
  `pkg-rust/fov.wasm` passes its gate. Pointers: `live/src/polyglot_wasm.js`,
  `live/src/polyglot.js`, `tools/parity.mjs`, `tools/build_wasm.ps1`.

- **2026-11-07 — voices: one rule-based mouth, twelve digitized tongues, no generative AI.**
  `docs/VOICE_LEDGER.md` (generated by `tools/gen_voice.py`, never hand-edited) holds
  every line. The mouth is **eSpeak NG** — hand-written pronunciation rules over a
  parametric source–filter voice, **trained on nothing**, GPL-3.0-or-later, called as
  a separate program at build time and **not shipped**; only its rendered, processed
  audio is. That sentence is the jam-disclosure load-bearer (`ROADMAP.md` §AI
  disclosure). Upstream of it: a Chord-tongue proto-lexicon seeded `undersong-20261107`
  (40 meaning-roots + 60 small words), every descendant derived by its tongue's ordered
  sound changes along three family lines (Common also borrows ten words from below);
  a phrase book draws 5 lines per kind per tongue (greet/farewell/calm/warn/lore/trade,
  chorus for Chord only, decree/fade for the Hush, which flattens everything else);
  `espeak.map` folds display spelling into each voice's own orthography so no letter is
  ever spelled aloud; kind prosody nudges pitch/speed, each variant shifts ±3 so five
  lines sound like five people, a *warn* is doubled 17 steps up at 40% for discord.
  Then one **per-tongue DSP pass** (`tools/voice/undersong_dsp.py`) does the casting:
  chord=choir (3–5 detuned voices, tall room), tharsk=stone (−4 st, 8-bit/11 kHz,
  cave), olun=water (flanger+chorus), miri=air (band-pass + syllable-following breath
  noise), cwyll=lamp (warm 6-bit, flame flicker), ezhan=bell (587 Hz ring-mod, comb),
  tavar=caravan (tape wow/flutter), lenno=chapel (small stone reverb), osve=ledger
  (5-bit speech chip), pakai=market (bright, squeezed, busy double), common=clear,
  hush=hush (envelope vocoded onto one 92 Hz saw, 4-bit, static bursts). Every line
  lands at −18 LUFS (BS.1770, the measure polyasset's `master` uses) under a look-ahead
  ceiling — −1.5 dBFS, air −3.0 and hush −2.0 where codec overshoot lives — after a
  9.5 kHz low-pass so the codec has no edge to ring on. Shipping shape respects the
  itch budget: one sprite per tongue (250 ms of silence before each line) — 24 audio
  files (`.ogg` + `.opus`) + `voices.json`, verified on disk. Talent still wins by
  contract: drop `voice_talent/<id>.wav`, re-run, it is digitized in its tongue's
  style unless `VOICE_TALENT_RAW=1`. The listen-check decodes the *encoded* sprites
  again and measures them: 0 silent lines anywhere; one honest blemish in the ledger —
  hush `.ogg` shows peak +0.2 dBFS with 2 clipped samples (its `.opus` is clean).
  **Rule:** differentiate a cast in the DSP — room, bit depth, modulation — not in
  pitch-and-speed alone, and measure what the codec actually shipped, not what you
  fed it. Pointers: `docs/VOICE_LEDGER.md` §Method/§Digitize styles,
  `tools/gen_voice.py`, `tools/voice/undersong_tongues.py`, `undersong_dsp.py`,
  `live/assets/voice/voices.json`.

*End of staged notes. Merge, then delete or keep as the ship record — lead's call.*
