# Paper-Doll Rig Playbook: crude limb articulation for 2D cut-outs, in 3D or in Phaser

© 2026 Douglas P. Stoothoff · Written 2026-11-04 during *ALTARCATION — Return to Temple Gyro-Nam* v0.85
(`NoText VoiceTalent Jamference AI Game Jam Hack 3 2023-11-03`), at Douglas's ask:

> "getting the enemies to have at least crude limb articulations based on best-guess ... a general addition to the
> DPS phaser games process functionality, a method for doing 3D limb articulation of 'pop up' or 'cut out'
> originally 2D models translated into 3D so that for example the lions aren't just gliding toward the player
> without walking/striding/running locomotion, in the case of quadrupeds galloping or variants too"
> "for every enemy type, and also for allied or friendly NPCs just gesturing at things"
> "that means other little shifting or wiggling or whatever that the enemy's torso does"

**Standing rule from now on:** a creature or person drawn as a 2D picture (cut-out, card, billboard, sprite) never
glides. It walks, trots, gallops, flaps, slithers or skitters for its body plan, its torso breathes and shifts and
flinches, and friendly people gesture. Use this kit; do not hand-animate per creature.

## 1. The kit (`D:\dps phaser projects\tools\paper_doll\`)

| File | Half | What it does |
|---|---|---|
| `rig_cutouts.py` | build | Reads each cut-out's ALPHA, finds hip line, legs, knees, head, hem, facing; writes `sprites[id].rig` into the art manifest; draws `docs/contact/rigs.jpg` to LOOK at. |
| `rig_pose.js` | pose | Pure numbers, no imports, no engine: body plans, gaits, torso motion, gestures. `step(state, plan, input, dt) -> pose`. |
| `rig_three.js` | draw (3D) | three.js assembly: groups pivoting at hips, knees, shoulders, neck; paper limbs; strips; voxel limbs; mirroring; far-detail switch. (ALTARCATION's `live/src/rig.js`.) |
| `phaser_rig.js` | draw (2D) | Phaser 3 assembly with Containers and Images framed from the creature's own texture. Same pose. |
| `test_standin.mjs` | test | Builds and poses every plan against a Phaser stand-in (wiring, NaNs, mirroring). |

The reference game is ALTARCATION v0.85: `tools/rig_cutouts.py`, `live/src/rig_pose.js`, `live/src/rig.js`, the
wiring in `live/src/game.js` (`rigBody`, `animateRig`, `pointTarget`), and the probe's parade in `tools/probe.mjs`.

## 2. The method (best guess, never learned)

**Two kinds of picture, two kinds of limb.**
1. **A clean silhouette** (a cut-out with alpha around a whole body): the legs are IN the picture. `rig_cutouts.py`
   finds them:
   - quadruped hip = the lowest row whose longest opaque run spans >= 45% of the figure (the belly line);
   - biped hip = the crotch (lowest single-run row above two-run rows);
   - legs = runs of columns under the hip whose coverage is >= 30% of the band (gaps <= 1% merged, slivers
     dropped, more than four merged nearest-first);
   - knee = the narrowest row between 35% and 70% of each leg;
   - facing = which way the top quarter's mass leans;
   - fore/hind (or L/R) by side, and near/far alternating.

   Each leg is cut out of the picture as a thigh and a shank, pinned at hip and knee. The torso texture loses
   those rectangles, except an overlap strip kept on both: the tab of a split-pin paper doll.
2. **Anything else** (a fragment, a relief chip, a cameo medallion, a card): the picture stays whole and becomes the
   torso, hung on **hinged paper limbs** cut from a strip of its own middle. Legs are pinned just inside the card's
   lowest opaque edge (sampled per column) and reach the ground; arms are pinned at the shoulders, wings at the
   back. This is how a pop-up book or a split-pin paper doll is made, so it reads as a style, not a bug.

**The plausibility gate (learned the first time it ran).** ALTARCATION's v0.50 "cut-outs" were fragments: a lion's
head and mane, metope pieces still on their plinths, a shield. The first guess animated a plinth as a leg. A leg must
now look like a leg (at least two, each 3–22% of the figure wide, and at least 14% of its height long), or the figure
is a CARD and gets paper limbs. A fragment's top is not a head either, so cards get no head part. **LOOK at
`rigs.jpg`** after every art build. A wrong guess is fixed by name in `OVERRIDE`, never by loosening the gate.

**Body plans** (`PLAN_OF` in `rig_pose.js`; a creature's plan comes from its bestiary id, else friendly = robed,
human = biped, other = quad):

| Plan | Limbs | Gaits by speed / max speed | Torso |
|---|---|---|---|
| quad | 4 legs (hind/fore × near/far) | walk (lateral sequence) ≤ 0.45 · trot (diagonal pairs) ≤ 0.8 · gallop (rotary) | bob ×2 a cycle; the gallop rocks (pitch 0.1 rad) and stretches |
| biped | 2 legs + 2 arms (arms only on cards) | walk ≤ 0.6 · run | lean forward, arms opposite the legs |
| robed | 2 arms (+ hem and head when cut from a statue) | walk | hem swish, slow sway |
| bird | 2 wings | fly (always) | hover bob; wingbeat 3–5 Hz by speed |
| serpent / swim | the picture cut into 6–7 vertical strips | slither / swim | a travelling wave along the strips (swim also pitches) |
| arthropod | 6 legs | skitter (tripod: alternate threes) | small fast bob |

**Feet stay planted:** the gait phase advances by distance travelled ÷ (stride × leg length), all in one unit, so a
bigger animal takes slower strides at the same speed. A fixed-frequency cycle makes feet skate; never do that.

**The torso is never still:**
- **Breathing:** scale y ±1.3%, period 2.4 s + 0.6 s per body size.
- **Weight shift:** slow sway and drift while standing.
- **Bob:** on every footfall.
- **Rocking and stretch:** at the gallop.
- **Flinch:** on a hit (rear back, squash).
- **Lunge:** on a bite (nose down, forward).
- **Draw:** on a bow shot (near arm forward, far arm back).
- **Skid:** a wobble on oil.

Every motion blends in and out (rates, not snaps).

**People gesture** (friendly NPCs; enemies use the attack poses):
- `wave`: beckon when the player first comes near.
- `point`: the near arm swings to the side the target is on, at a little elevation for distance. In ALTARCATION
  the target is the next medallion of the person's ring, or its lock once solved. That is a no-text hint: the
  people point the way.
- `talk`: hand and head keep time while the voice line plays.
- `bow`: a bow.

**Mirroring:** the card faces the camera, so "which way it looks" is decided by the heading. Project the velocity
onto the card's right axis; flip only when the sideways part is over 30% of the speed (hysteresis, no flicker).
The rig works in the picture's own frame (`face`), and the mirror flips the whole doll.

**Far away it is just a card:** past ~30 cells the paper limbs fold away (`setDetail(false)`). A head or hem cut from
the picture stays, or the torso would show its erased hole. Draw calls stay flat at ×6 populations.

## 3. Adopting it

**three.js game** (how ALTARCATION does it):
1. Copy `rig_pose.js` and `rig_three.js` (rename it `rig.js`) into `live/src/`. Copy `rig_cutouts.py` into
   `tools/`, fill its `PLAN` table for your cut-outs, and call `rig_all(manifest)` from the art build before the
   manifest is written.
2. Keep `rig` from the manifest on each loaded sprite.
3. Where a creature's card mesh is built, call `buildRig({ card, sp, w, h, plan, uvf, pad, voxel, rig, key })` and
   add `rig.root` where the card used to go. `uvf` maps image (u right, v down) to the texture's UV; a padded
   paper-edge texture needs its pad.
4. Each frame, after the billboard rotation: compute speed from the position delta, the mirror from the heading,
   attack and pain timers and the gesture, then call `applyPose(R, step(...), h, mirror)`. Tint and grey-out
   through `R.mats`.

**Phaser game:** copy `rig_pose.js` and `phaser_rig.js`, then
`const R = buildPhaserRig(scene, key, { plan, rig })` and `R.root.setPosition(x, groundY)`. Each frame:
`applyPhaserPose(R, step(R.st, R.plan, { speed, speedMax, legLen: R.legLen, face: R.face, ... }, dt), Math.sign(vx))`.
Angles are negated for Phaser's y-down, clockwise convention inside the adapter. **Status (2026-11-04, sitting 4):**
RUN FOR REAL in Phaser 3.88.2 (`tools/paper_doll/demo/`, driven by `test_phaser_real.mjs` in real Chrome, muted:
PHASER RIG REAL OK) and LOOKED at: five of ALTARCATION's cut-outs cross the stage at walk, trot and gallop, mirror
round at the edges, the griffin flaps, a priestess beckons, points and talks. Prepare it with
`node test_phaser_real.mjs --prepare <a game root>`. The first Phaser GAME to adopt it still looks at its own frames.

**Prove it with a parade** (ALTARCATION `tools/probe.mjs`): an open court, one creature of each plan at a time, close,
on a treadmill (a probe-only `puppet = [vx, vy, 1]`: the rig reads pace and heading, the creature stays in frame),
two frames each, in every look; then a friendly person beckoning, pointing, talking. Look at the frames.

## 3b. Getting a clean silhouette (sitting 4: the rig is only as good as the cut-out)
The rig walks a creature on ITS OWN legs only when the cut-out is a clean silhouette. What worked, by kind of picture
(ALTARCATION `tools/cutouts.py`, `docs/contact/cuts-review-*.jpg` shows every method side by side for every crop):
- **glaze or lapis ground** (Ishtar Gate, Standard of Ur): chroma, the blue and dark grout out, GrabCut seeded by it;
- **red-figure on black slip**: chroma on the black;
- **a statue on a plain museum wall**: GrabCut;
- **stone on stone** (Assyrian, Persian reliefs): nothing automatic separates them. TRACE the outline by hand on a
  20 x 20 grid of the crop (`poly`), the trace read off a gridded picture (`tools/pick_grid.py`); the Nineveh lion
  in full stride took one look. Where the trace is loose against a plain ground, `polycut`: the trace is the hard
  limit and GrabCut tightens the inside (the Knossos snake goddess);
- **nothing works** (a fresco, a weathered panel): the panel itself, a `slab`, which walks on paper legs.
Leg finding, learned on that set: a near and a far leg seen side-on make ONE column (23-28% of the figure wide):
split a column wider than 18% while legs are still wanted, otherwise keep its densest 14% (a mane or hem hangs
beside the leg). Facing is decided by which outer fifth carries more mass in the upper body (a head outweighs a
tail; a raised tail fooled the top-quarter centre of mass). Fix the rest BY NAME in `OVERRIDE` after looking at
`rigs.jpg`: `face`, `hip`, `legs`, `card` (a support pillar is not a leg; a robe's folds are not legs), `head: False`.
A picture's own plan wins over the creature's (a kylix "sea-horse" is a land horse: it gallops).

## 4. Fossils (what it cost to learn)
- **A leg that is a plinth.** Fragments must fail the plausibility gate. See above.
- **A crop offset from a signed shift.** `hash >> 10` on a hash over 2³¹ is negative. ALTARCATION's chips cropped
  from above their image and showed a sliver for half the bestiary since v0.80, and nobody saw it until the strips
  made it obvious. Use `>>>` for any unsigned hash.
- **A one-line edit that commented out its own line.** Appending `// note` with sed to a line that held three
  statements removed the wings. Comments go on their own line.
- **A staged creature that will not leave.** The game stops updating creatures beyond 60 cells but keeps them visible
  to 90. In a probe, send off-stage creatures beyond the visibility radius, not just the update radius.
- **Voxel figures share one material** across clones. Never tint it. Paper limbs on a voxel figure get their own.
- **A cycle in seconds makes feet skate.** Advance the phase by distance.

## 5. Where it is referenced
`NATIVE_WASM_3D_PLAYBOOK.md`, `POLYASSET_PLAYBOOK.md`, `INITIAL_UNSPOOL_PLAYBOOK.md`, `MULTI_ENGINE_REMASTER_PLAYBOOK.md`
(root), the per-game `_playbooks/JPEG_TO_3D_PLAYBOOK.md` copies as they are refreshed, and ALTARCATION's `AGENTS.md`
and `ROADMAP.md`.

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

