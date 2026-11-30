# Multi-Engine Remaster Playbook — Phaser Testbed → Everywhere Else

---

Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

Related extra: · `POLYGLOT_ITCH_PLAYBOOK` (polyitch — extra languages in the itch HTML zip)

**Polyglot:** a Godot / Unity / Bevy / Zig graft is still a *graft*. The
web trunk stays the itch zip. Ship those languages' Wasm **on** the trunk
with polyitch; do not replace the trunk. Doctrine:
`POLYGLOT_ITCH_PLAYBOOK` §Standing rules.

## ⛔ THE KEEP-FOREVER RULE — never delete a shipped build

**Every version ever packaged stays on disk, side by side, forever.**

Do not delete, overwrite, prune, "tidy up", "clean up", or otherwise remove a
prior version's artifacts. This covers:

- `*-itch.zip` and `*_FULL.zip` for every version ever built
- frozen reference trees (`Reference/WebSource/`, the original export folder)
- per-version `BATCH_NOTE_v*.md`
- `_playbooks/` copies carried inside a project

**Packaging is ADDITIVE.** A new version writes a NEW filename beside the old
ones. A packaging script should *refuse to overwrite* an existing zip without an
explicit `--force`, and should print the builds already on disk every run so the
history stays visible.

**Never do this:**

```bash
rm -f mygame-v*.zip && python tools/package_zips.py    # ← NO
```

`rm` from git-bash on Windows **hard-deletes and bypasses the Recycle Bin**.
There is no undo.

**Why this rule exists (2026-08-11, Riders of the Nine Planes):** an agent ran
`rm -f rider-of-the-nine-planes-v0_*.zip` before each repackage as routine
hygiene. It destroyed the shipped v0.75, v0.80 and v0.84 builds. They were
unrecoverable — not in the Recycle Bin, and not rebuildable because the source
tree had already advanced three versions past them. Douglas: *"never ever do
that again."*

If disk space is genuinely a problem, **that is a conversation, not a cleanup.**

This is the packaging half of the project-wide **additive philosophy**: the same
reason agents do not delete modules, data tables, mechanics or assets applies to
the builds those things shipped in.

---


**Sneaky legacy for future you, volume three.**
Volume one (`WEB_TO_UE5_MODERNIZATION_PLAYBOOK`) births the dual path.
Volume two (`REMASTERING_PLAYBOOK`) deepens it — kernel, exporter, the
Phaser bounce, the mobile retrench. THIS volume answers the question that
comes next, usually at 2 a.m. when a jam page says something alarming like
"must run on a fantasy console": **once the Phaser testbed exists, how does
the remaster go to Godot, Unity, GameMaker, and the six other strange
harbors an itch jam can name?**

**Second edition (2026-07-21, v13.33):** eight chapters became
twenty-eight. The original eight are the engines jam pages actually name;
the twenty added in *The wider field* are the rival-class engines they name
when the organiser is showing off, when a client has a house engine, or when
you want a perk none of the common three will sell you. **v13.34** adds
*The tool belt* — the asset seam: what a runner should offer, what it can do
unattended inside Aseprite, Tiled, LDtk and Blender, what Steam's genre kits
are actually good for, and the protocol that keeps a human's masters safe
from a helpful machine. **v13.37** proves the skeleton is *derivable* (a generator reproduces an editor-made project 7/7) and **v13.36** adds *the sandbox handoff* (send identity, not installation) and **v13.35** adds *Unorthodox methods* — your own
binary formats, polyglot files, and fifty jam stunts built so that the
technique and the idea it teaches are the same object.

Forged on the **Vampire Hunter Galactica** arc (Canvas → kernel → Phaser →
UE 5.4 → mobile retrench, v13.10–v13.30), field-tested twice more on
**March of the 72 Demons II** (kernel → missile silk → horde silk, v3.30–
v3.41), generalized here before the next jam demands it. © 2026 Douglas P. Stoothoff · **Philosophy: one trunk, many
grafts; the web static build is the root that never stops shipping.**

| Quick jumps | |
|-------------|--|
| The whole idea | [Trunk and graft](#trunk-and-graft-the-phaser-testbed-thesis) |
| Which engine when | [Choosing the graft](#choosing-the-graft) |
| Stated once, used everywhere | [Universal invariants](#universal-invariants-the-trunk) |
| Godot | [Graft: Godot 4](#graft-godot-4) |
| Unity | [Graft: Unity](#graft-unity) |
| GameMaker | [Graft: GameMaker](#graft-gamemaker) |
| Fantasy consoles | [Graft: PICO-8 (the demake)](#graft-pico-8-the-demake) |
| LÖVE | [Graft: LÖVE-Love2D](#graft-löve-love2d) |
| Defold | [Graft: Defold](#graft-defold) |
| Playdate | [Graft: Playdate](#graft-playdate) |
| MonoGame | [Graft: MonoGame-FNA](#graft-monogame-fna) |
| **The other twenty** | [The wider field](#the-wider-field-twenty-rivals-less-travelled) |
| How the C arrives, per engine | [The kernel-landing matrix](#the-kernel-landing-matrix) |
| .NET rivals | [Flax](#graft-flax-engine) · [Stride](#graft-stride) · [NeoAxis](#graft-neoaxis-engine) · [Evergine](#graft-evergine) |
| C++ heavyweights | [O3DE](#graft-o3de-open-3d-engine) · [CryEngine](#graft-cryengine) · [Unigine](#graft-unigine) · [Esenthel](#graft-esenthel-engine) · [rbfx](#graft-rbfx-rebel-fork-framework) · [Wicked](#graft-wicked-engine) |
| Rust natives | [Bevy](#graft-bevy) · [Fyrox](#graft-fyrox) |
| Managed veterans | [Panda3D](#graft-panda3d) · [jMonkeyEngine](#graft-jmonkeyengine) · [Torque3D](#graft-torque3d) |
| Web-native rivals | [PlayCanvas](#graft-playcanvas) · [Babylon.js](#graft-babylonjs) · [Cocos Creator](#graft-cocos-creator) |
| Haxe branch | [Heaps.io](#graft-heapsio) · [Armory3D](#graft-armory3d) |
| Anything not in here | [How to read a strange engine in an hour](#how-to-read-a-strange-engine-in-an-hour) |
| Everything else | [The bench](#the-bench) |
| Touch, per engine | [Mobile retrench across engines](#mobile-retrench-across-engines) |
| Handing off between AIs | [The relay: multi-AI handoff breadcrumbs](#the-relay-multi-ai-handoff-breadcrumbs) |
| Your Godot stumbling + my graft | [Two-track synthesis](#two-track-synthesis-when-the-user-is-also-porting) |
| Aseprite, Tiled, Blender, DAWs | [The tool belt](#the-tool-belt-human-hands-machine-hands-and-the-handoff) |
| What the runner should offer you | [Lead-ins the AI should offer](#lead-ins-the-ai-should-offer-trigger--offer) |
| What the runner can do unattended | [Lead-ins the AI can implement](#lead-ins-the-ai-can-implement-the-machine-surface) |
| Steam's genre kits | [The Steam kits](#the-steam-kits) |
| Who owns which file | [The handoff protocol](#the-handoff-protocol) |
| Binary formats, polyglots, 50 stunts | [Unorthodox methods](#unorthodox-methods-formats-conversions-and-fifty-stunts-worth-the-jam) |
| The stunt list itself | [The fifty](#the-fifty) |
| Five of the 72, reconsidered | [The worked example](#the-worked-example-seventy-two-slots-already-open) |

---

## The one sentence

> **Everything target-independent — audit, kernel, exporter, parity, the
> Phaser bounce — is built exactly once as the trunk; every engine is a
> graft that receives the kernel by its own native mechanism, the data by
> its own native format from the SAME exporter, and the scene logic by
> translating the bounce; the web static build remains the root, and no
> graft is ever allowed to fork the trunk.**

---

## Trunk and graft (the Phaser testbed thesis)

VHG proved something bigger than a UE5 port. The Canvas→Phaser bounce was
supposed to be a stepping stone; it turned out to be the **reference
implementation** — the version of the game where every implicit system has
been forced to say its name.

Why the bounce is the universal testbed:

1. **Phaser's vocabulary is every engine's vocabulary.** Scenes, pooled
   groups, tints, tweens, delta time, an input map, an audio registry —
   these concepts exist in Godot, Unity, GameMaker, Defold, LÖVE,
   MonoGame, and (squinting) even PICO-8. Raw Canvas hid them inside one
   6,000-line file; the bounce made each one a named, separable thing.
   Translating a named thing is a dictionary lookup. Translating an
   implicit thing is archaeology, and you only want to do archaeology once.
2. **The bounce is where the lies die.** The sound registry that
   contradicted its README, the O(bullets×enemies) loop, the
   frame-rate-coupled sim, the per-enemy temp canvas — every target would
   have hit these. The bounce paid for them once; every graft inherits the
   payment.
3. **The fidelity matrix is the port contract.** Whatever the bounce
   ships, every graft must ship; whatever the bounce defers is honestly
   deferred everywhere, in writing.
4. **The kernel keeps the grafts honest.** Engines disagree about
   everything except arithmetic. When damage, spawns, economy, and volley
   angles come from one C file with a parity battery, "does the Godot
   build play the same game" stops being a feeling and becomes a printout.

**The law of the testbed:** *if it isn't explicit in the Phaser bounce, it
isn't portable yet.* Discover a hidden mechanic mid-graft? Stop. Make it
explicit in the bounce (and the kernel, if numeric). Then resume. The
trunk grows; forks are forbidden.

---

## Choosing the graft

What the jam page says → where you go:

| Jam constraint / vibe | Graft | Why |
|---|---|---|
| "Made in Godot" theme jams, open-source spirit | Godot 4 | Closest dictionary to Phaser; Y-down 2D; painless HTML5 |
| "WebGL build required", big-team tooling, asset-store gravity | Unity | Industrial option; C kernel compiles into the WebGL build itself |
| GML nostalgia jams, drag-and-drop heritage | GameMaker | The jam royalty; twin rides the HTML5 export |
| "Fits in a cart", demake jams, 128×128 | PICO-8 | Constraint as art; kernel *distills*, never ports |
| Lua purists, "no editor" pride, weekend scope | LÖVE | FFI loads the actual compiled kernel — no port at all |
| Lua + real native extensions + first-class web | Defold | The quiet overachiever; kernel goes native on every platform incl. HTML5 |
| "Runs on the yellow thing with the crank" | Playdate | SDK **is** C; the kernel's most natural home in this document |
| C# gameplay, the honest kind | MonoGame/FNA | The C# chapter three versions of asking finally earns |

Sequencing when a jam season demands several: **Godot first** (cheapest
graft, validates the trunk), then whichever the jam names, saving PICO-8
and Playdate for last — demakes want a finished game to distill.

---

## Universal invariants (the trunk)

Stated once so the chapters stay lean. Every graft, no exceptions:

1. **Kernel:** `tools/wasm/<game>_kernel.c` remains the single source. Each
   chapter names its **landing mechanism** (native compile, FFI, plugin,
   bridge-to-twin, or generated distillation) and its **fallback**. The
   JS twin ships wherever a browser is involved.
2. **Exporter:** one script, per-target emitters
   (`node tools/ue5/export_<game>.mjs --target godot`). Each emitter writes
   the engine's *native* data format. Forking the exporter is the
   multi-engine cardinal sin — emitters share the same reads and mines.
3. **Parity:** the C-vs-twin battery is target-independent and must print
   green before any graft ships. Each graft adds a **spot-check harness**:
   ten known seeds → HP, gold, volley angles → compare against the
   battery's printout. Ten numbers matching beats a thousand feelings.
4. **Stable IDs**, additive philosophy, `0.01 × magnitude` versioning, the
   ledger line in the same interaction — all inherited from volumes one
   and two, unchanged.
5. **Dual path forever:** the itch web static build (Canvas or the Phaser
   bounce) never stops being the guaranteed deliverable. Grafts whose web
   story is weak (MonoGame, LÖVE) ship desktop builds *beside* the web
   root, never instead of it.
6. **Coordinates declared per graft, once,** in that graft's mapping doc.
   The table lives in each chapter below; the axis-swap helper lives next
   to the kernel wrapper, exactly like `VhgPlanetRegion` did.

---

## Why multi-engine ports fail

| Failure mode | Fix used here |
|---|---|
| Each port re-derives the game from the original monolith | Grafts translate the **bounce**, never the Canvas archaeology |
| Five engines, five drifting copies of the damage formula | Kernel or generated-from-kernel; nothing hand-mirrored, ever |
| The exporter forks per engine and the forks rot | One exporter, additive emitters, shared reads |
| Godot web black-screens on itch | Cross-origin isolation: tick itch's SharedArrayBuffer support, or use Godot 4.3+ single-threaded web export |
| Unity WebGL 404s or decompression errors on itch | Match compression to hosting (Brotli + itch works; enable decompression fallback when unsure) |
| GameMaker web export blocked at ship time | Check the **current** license tier before promising HTML5; GX.games is the free web lane |
| PICO-8 "port" fights the token ceiling all week | It is a **demake**: distill scope, preserve the numbers that survive |
| Lua off-by-ones everywhere | 1-based indexing rule stated at the top of every Lua graft file; exporter emits 1-based tables for Lua targets |
| Defold graft renders upside-down logic | Defold 2D is **Y-up** — the one 2D engine here that is; declare it loudly |
| Touch bolted on per engine, eight different ways | The retrench doctrine (vol. 2) maps once; per-engine API table below |

---

## Graft: Godot 4

**Character at a jam:** the friendly one. Open source, tiny download,
scene-tree model that maps almost 1:1 onto Phaser, and 2D that is Y-down
pixels — the only graft requiring *no* coordinate surgery.

**How the kernel lands:** desktop/mobile — **GDExtension**: compile
`<game>_kernel.c` into the extension library (the GDExtension C API hosts
plain C without ceremony); wrap each function as a static method on a
`KernelServer` singleton. Web — GDExtension-on-web remains the fussy path;
the doctrinal route is **JavaScriptBridge**: the exported web build calls
the JS twin (`JavaScriptBridge.eval` / callback bindings), same numbers,
zero native fuss. Fallback everywhere: a generated GDScript port emitted
by the exporter (`--target godot` writes `kernel.gd` from the twin's
tables) with the spot-check harness as its license to exist.

**How the data lands:** the exporter emits `.tres` Resources (or plain
JSON into `res://data/` loaded by one `DataServer` autoload — JSON is the
low-ceremony jam choice). Row keys become Dictionary keys; the
GameplayTag column becomes a `StringName` array.

**Bounce → Godot dictionary:**

| Phaser | Godot 4 |
|---|---|
| Scene | Scene (PackedScene) + `change_scene_to_packed` |
| Pooled physics group | Node pool + `Area2D` (small counts) or `PhysicsServer2D` direct (bullet-hell counts) |
| `setTint` | `modulate` |
| Delta-scaled update | `_physics_process(delta)` — native |
| Tween | `create_tween()` |
| Sound registry | one `AudioServer` autoload wrapping `AudioStreamPlayer`s, keys preserved |
| Input map object | Project Settings → Input Map, same action names as the bounce's keys |

**Coordinates:** Y-down pixels. Set project window to the design
resolution; `canvas_items` stretch mode is the full-window-canvas analogue.

**Ship to itch:** Export → Web. **The landmine:** Godot 4 threaded web
builds need cross-origin isolation — on the itch upload page tick
**SharedArrayBuffer support**, or export single-threaded (4.3+) and skip
the requirement. Zip with `index.html` at root, as always. Test in a
private itch draft before jam close, not after.

**Mobile:** the retrench is *smaller* here — `InputEventScreenTouch` /
`InputEventScreenDrag` are first-class, and
`emulate_touch_from_mouse` lets the desktop build exercise the touch path.
Port the joystick as a `Control` node; the synthetic-key trick becomes
`Input.action_press("dash")` — cleaner than the DOM ever allowed.

**When to choose:** default graft. If the jam doesn't name an engine and
you want the remaster running somewhere real by dinner, it's Godot.

---

## Graft: Unity

**Character at a jam:** the industrial option — heaviest editor here, but
the WebGL story and the C-plugin story are both genuinely excellent.

**How the kernel lands (the beautiful fact):** drop `<game>_kernel.c` into
`Assets/Plugins/` **as source**. Desktop: it compiles as a native plugin,
called via `[DllImport]`. **WebGL: Unity compiles the C into the wasm
build itself** — `[DllImport("__Internal")]` and the exact same file runs
in the browser. One kernel, no twin needed inside Unity at all (the twin
still guards the Phaser root). Fallback: a C# port is unnecessary; don't
write one, it will only drift.

**How the data lands:** exporter (`--target unity`) emits JSON into
`Assets/StreamingAssets/data/` plus a tiny editor script
(`Assets/Editor/ImportGameData.cs`) that materializes ScriptableObjects
from it — the `build_assets.py` pattern wearing C# clothes. Designers get
inspectable assets; the exporter stays the source.

**Bounce → Unity dictionary:**

| Phaser | Unity |
|---|---|
| Scene | Scene + `SceneManager.LoadScene` |
| Pooled group | `ObjectPool<T>` (built-in) around prefab instances |
| `setTint` | `SpriteRenderer.color` / MaterialPropertyBlock at scale |
| Delta scaling | `Time.deltaTime` — native |
| Tween | coroutines or the tween library the jam allows |
| Sound registry | one `AudioDirector` MonoBehaviour, `AudioClip` dictionary, keys preserved |

**Coordinates:** Y-**up** world units. Divide pixels by 100 (pick the PPU
and never revisit it), flip Y in the emitter — the emitter, not the
gameplay code, owns the conversion, same as `VhgPlanetRegion` owned the
UE swap.

**Ship to itch:** WebGL build. Landmines, in order of blood drawn:
compression (Brotli works on itch; when in doubt enable *Decompression
Fallback* and eat the size), memory (jam machines choke — keep the initial
heap modest), and template (the minimal template; itch supplies the
chrome). Zip the build folder with `index.html` at root.

**Mobile:** Input System package, `EnhancedTouch` API; the joystick is an
on-screen `Control` bound to the same action map as WASD — the
latent-contract lesson applies verbatim: define the action map first, then
both keyboards and thumbs write into it.

**When to choose:** the jam requires WebGL-with-features, a team member
already lives in Unity, or the remaster's next stop after the jam is a
storefront.

---

## Graft: GameMaker

**Character at a jam:** royalty. Half of itch's beloved weirdness was born
in GameMaker; a "made in GM" jam is a genre unto itself. GML is its own
small country — visit politely.

**How the kernel lands:** desktop — a compiled extension (DLL/dylib/so)
exposing the kernel functions; GM extensions call C exports directly.
HTML5 — extensions accept **JavaScript files**: the twin rides in as-is,
functions registered 1:1. Fallback — a GML port emitted by the exporter
(`--target gm` can generate `scr_kernel.gml` from the twin's structure);
spot-check harness mandatory, because GML's `real` is a double and the
integer ops need `| 0` discipline mirrored with `floor`/bitwise GML.

**How the data lands:** JSON as **Included Files**, parsed once at boot
into global structs (`json_parse`). Row keys become struct fields. Do not
transcribe tables into the room editor; the exporter is the room editor's
better.

**Bounce → GM dictionary:**

| Phaser | GameMaker |
|---|---|
| Scene | Room + room_goto |
| Pooled group | instance deactivation pool, or a ds_list of struct "lite objects" drawn manually for bullet-hell counts |
| `setTint` | `image_blend` |
| Delta scaling | `delta_time` (microseconds — divide, then never think about it again) |
| Sound registry | audio assets named exactly as the bounce's keys |

**Coordinates:** Y-down pixels. Home.

**Ship to itch:** two honest lanes. **GX.games** export is the free web
lane (itch page links out, or embed); direct **HTML5 export** depends on
your **current license tier — verify before promising it in a jam
thread**, a lesson the community relearns annually. Desktop exports zip
normally.

**Mobile:** built-in — `device_mouse_x/y` and touch events; GM's virtual
keys (`virtual_key_add`) are the synthetic-Space trick as a first-class
API. The retrench here is mostly *layout*, not plumbing.

**When to choose:** the jam says so, or the game's soul is secretly a
GM game (it happens; you'll know).

---

## Graft: PICO-8 (the demake)

**Character at a jam:** the haiku. 128×128, 16 colors, 8192 tokens, and a
community that treats the ceiling as the art form. Demake jams are itch's
purest ritual.

**Doctrine shift — this is not a port.** The other grafts preserve the
game; PICO-8 *distills* it. The question is never "how do I fit the
kernel" but "**which numbers survive the distillation, and do the
survivors still match?**"

**How the kernel lands:** it doesn't — **its output does.** The exporter
grows a `--target p8` emitter that runs the kernel logic in Node and
**emits Lua data tables**: rank thresholds, HP ladders (sampled at the
difficulty×map points the demake keeps), volley counts/angles
pre-computed into a table of `{count, step, speed}` triples. The cart
carries results, not formulas; the kernel remains the only author of the
results. The PRNG alone gets hand-distilled (xorshift32 fits in ~6 tokens
of Lua bit ops) with a ten-seed spot check against the battery printout.

**Distillation rules:**
1. Cut *systems*, never *truths* — three difficulty rows may become one,
   but the surviving row's numbers match the CSV to the digit.
2. The fidelity matrix gains a third column: `DEMAKE: kept / sampled / cut`.
   It ships in the cart's label text or the itch page — the honesty is
   part of the aesthetic.
3. Token budget is a design constraint from hour one, not a porting bug at
   hour forty. Draft the cart layout (code/gfx/sfx split) before writing.
4. 1-based Lua indexing: the `--target p8` emitter emits 1-based tables.
   The trunk stays 0-based; the emitter owns the shift.

**Ship to itch:** `export game.html` from the cart → zip the html+js →
itch HTML project. Also upload the `.p8.png` cartridge — the itch crowd
collects them like stamps. (TIC-80 runs the same doctrine with a kinder
token ceiling and a wide-screen 240×136; everything above transfers.)

**Mobile:** the exported web player has pointer support; a touch D-pad
overlay in the export shell is the whole retrench.

**When to choose:** demake jams, or when the remaster needs a soul-proof —
if the game is still fun at 128×128, the trunk's truths are the right ones.

---

## Graft: LÖVE (Love2D)

**Character at a jam:** the folk guitar. No editor, one `main.lua`, Lua all
the way down, and a community allergic to ceremony.

**How the kernel lands (the elegant fact):** **LuaJIT FFI.** LÖVE ships
LuaJIT; `ffi.cdef` the kernel's prototypes, `ffi.load` the compiled
library, call the actual C functions from Lua with zero glue. No port, no
twin, no drift — the same `.so`/`.dll` the parity battery tested. Caveat
honestly: you're shipping a native lib per platform beside `game.love`;
the packaging script handles the triplet.

**How the data lands:** `--target love` emits `data/*.lua` returning
tables (1-based, per the Lua rule). `require` them; done.

**Bounce → LÖVE dictionary:**

| Phaser | LÖVE |
|---|---|
| Scene | a scene table with load/update/draw + one switcher (or a micro-lib the jam permits) |
| Pooled group | plain table pool + `love.physics` only if the game truly needs Box2D — bullet-hell usually wants hand math + the kernel |
| `setTint` | `love.graphics.setColor` before draw |
| Delta scaling | `love.update(dt)` — native |
| Sound registry | `love.audio` sources in a keyed table |

**Coordinates:** Y-down pixels. Home.

**Ship to itch:** desktop `.love` + per-platform bundles zip cleanly.
**Web is the weak lung:** love.js exists and FFI dies inside it — per the
dual-path law, the web root stays the Phaser bounce; LÖVE ships as the
desktop jam build beside it. Say so on the itch page; jammers respect a
labeled path.

**Mobile:** `love.touch` API; LÖVE for Android is real. The joystick
translates directly; the synthetic-key trick becomes writing into the same
input table the keyboard writes into — define that table first (the
latent-contract lesson, again).

**When to choose:** Lua-flavored jams, weekend scope, or when you want the
kernel running *unported* somewhere within the hour.

---

## Graft: Defold

**Character at a jam:** the quiet overachiever. Lua scripting, tiny fast
runtime, message-passing architecture — and the best native-extension and
HTML5 story of any 2D engine here.

**How the kernel lands (the best-in-class fact):** **Native Extensions.**
Drop `<game>_kernel.c` into `ext_kernel/src/`, write the ~40-line
`ext.cpp` Lua binding, and Defold's cloud/local builder compiles it **for
every platform including HTML5** (emscripten). One kernel, native
everywhere, browser included — the promise the whole trunk was built on,
delivered without a twin.

**How the data lands:** `--target defold` emits Lua modules into
`data/` (1-based); scripts `require` them. Alternatively JSON via
`sys.load_resource` — Lua modules are less ceremony.

**Bounce → Defold dictionary:**

| Phaser | Defold |
|---|---|
| Scene | Collection + collection proxy (load/unload messages) |
| Pooled group | factory component + explicit pool table (factories are fast; pool anyway at bullet-hell counts) |
| `setTint` | `go.set(url, "tint", vmath.vector4(...))` on the sprite |
| Delta scaling | `update(self, dt)` — native |
| Sound registry | sound components, keyed by the bounce's names |
| Events | `msg.post` — Defold *wants* the systems decoupled; the bounce's explicit systems map happily |

**Coordinates:** **Y-UP.** The only Y-up 2D engine in this document.
Declare it in the mapping doc's first line; the emitter flips Y for
placement data; gameplay math routes through one `to_defold(y)` helper.
Every Defold graft bug in week one is this. Every one.

**Ship to itch:** Project → Bundle → HTML5; zip with `index.html` at root.
It simply works, which after the Godot headers and Unity compression feels
like a trick. It isn't.

**Mobile:** touch triggers in the input bindings; multi-touch via
`action.touch` — identifiers included, so the two-thumb doctrine ports
verbatim. Defold's mobile bundles are first-class if the remaster ever
wants a store.

**When to choose:** you want the kernel native on web without UE5's
weight, or the jam rewards small fast downloads (Defold's are the
smallest here by a mile).

---

## Graft: Playdate

**Character at a jam:** the yellow one with the crank. 400×240, 1-bit,
and an SDK whose first language is **C** — making this the kernel's most
natural home in the entire document.

**How the kernel lands:** `#include` it. The Playdate C SDK compiles
`<game>_kernel.c` into the `.pdx` like any other source file; the game
code calls `vhg_generator_hp` as a neighbor, not a foreigner. (Lua-side
projects bind it through the C API in a dozen lines.) After eight chapters
of mechanisms, the purity here is almost emotional.

**How the data lands:** `--target playdate` emits C headers of `static
const` tables (the CSVs as arrays) — no runtime parsing on a 168 MHz
device; the compiler is the loader.

**Doctrine shift — the input inversion.** No touch. A crank, a d-pad, two
buttons. The mobile retrench runs **backwards**: instead of synthesizing
keyboard from thumbs, you map the twin-stick soul onto radically different
hardware. VHG's mapping: d-pad moves, **crank aims** (the crank angle IS
the mouse vector — it is uncannily right for it), A fires, B dashes. The
fidelity matrix gains an `INPUT: remapped` annotation rather than
pretending equivalence.

**Display doctrine:** 1-bit means the variant *tints* become variant
*dither patterns* — the exporter's palette table maps each territory's
hex tint to a Bayer pattern index. Truth preserved, medium translated.

**Ship to itch:** itch hosts `.pdx` sideloads happily (Kind: downloadable);
the Playdate jam crowd knows the sideload dance. The web root still ships
beside it, dual-path law intact.

**When to choose:** Playdate jams (they exist and they are lovely), or as
the demake capstone that proves the trunk's truths survive even a crank.

---

## Graft: MonoGame (FNA)

**Character at a jam:** the honest C# chapter, at last. After three
versions of "the C# in UE5 is build scripts," here is the place where
gameplay C# is simply true — the XNA lineage, code-first, no editor.

**How the kernel lands:** `[DllImport]` P/Invoke to the compiled kernel —
the same library the parity battery blessed. The kernel's arithmetic is
uint32/int with explicit doubles, so C#'s numerics agree exactly;
spot-check harness confirms in ten seeds. Fallback: none needed; do not
hand-port to C#, for the same reason as Unity — it will drift, and drift
is the enemy this whole trunk exists to kill.

**How the data lands:** `--target monogame` emits JSON into `Content/data/`
loaded by one `DataServer` class, or — for the Content-Pipeline faithful —
a small importer; JSON is the jam choice.

**Bounce → MonoGame dictionary:**

| Phaser | MonoGame |
|---|---|
| Scene | a `GameScreen` stack (roll the 60-line manager; it's tradition) |
| Pooled group | `Queue<Projectile>` pools; you own the loop, so you own the pool |
| `setTint` | `SpriteBatch.Draw(..., Color tint, ...)` — tinting is literally a Draw argument |
| Delta scaling | `GameTime.ElapsedGameTime` — native |
| Sound registry | `SoundEffect` dictionary, keys preserved |

**Coordinates:** Y-down pixels via SpriteBatch. Home.

**Ship to itch:** desktop builds (win/linux/mac) zip cleanly and the itch
launcher runs them well. **Web is not this graft's lane** (browser efforts
exist; none are jam-trustworthy) — the Phaser root covers web, MonoGame
covers "runs like a native thing," and the itch page says which is which.

**Mobile:** `TouchPanel` API with touch IDs — the two-thumb doctrine ports
directly if the remaster goes to stores later.

**When to choose:** you want gameplay C# with total loop ownership, or the
remaster's endgame is consoles (FNA/MonoGame's quiet superpower).

---

## The wider field: twenty rivals, less travelled

The eight chapters above cover what jam pages *say*. This section covers
what they say when the organiser is showing off, when a client names their
house engine, or when you want a perk none of the common three will give
you. Every engine below is **rival-class** — its own editor or pipeline, a
real renderer, shipped commercial titles — and every one of them takes the
same trunk without argument.

Two standing warnings before the chapters, both earned:

- **Liveness rots faster than architecture.** Licences change, forks
  overtake upstreams, maintainers go quiet for a year and come back.
  Everything below describes *shape*, which lasts; before you commit a jam
  weekend to any of them, spend ten minutes on the repo's commit graph and
  the licence page. This document was written 2026-07; assume nothing about
  version numbers.
- **Small community means the landmine is yours.** With Godot or Unity,
  your build error has fourteen Stack Overflow answers. Here it may have
  none, and the fix will come from reading engine source. Budget for that,
  or graft something common when the deadline is real.

### The kernel-landing matrix

Stated once so twenty chapters stay lean. How `<game>_kernel.c` arrives:

| Landing | Mechanism | Grafts using it |
|---|---|---|
| **Native (in-tree)** | The `.c` joins the engine's own build — one line in CMake, one entry in a module file | O3DE, CryEngine, Unigine, Esenthel, rbfx, Wicked, Flax, Torque3D |
| **P/Invoke** | Build to `.dll`/`.so`/`.dylib`, `[DllImport]` per function, one static `Kernel` class | Stride, NeoAxis, Evergine |
| **FFI (zero-glue)** | Runtime loads the shared library with a declaration, no bindings step | Panda3D (`ctypes`), jMonkeyEngine (Panama FFM), Bevy/Fyrox (`cc` + `extern "C"`) |
| **WASM** | Emscripten build, loaded as a module beside the game | Cocos Creator, Babylon.js, PlayCanvas, Armory3D |
| **Twin** | The generated JS twin ships as-is, no native step at all | PlayCanvas, Babylon.js, Cocos Creator (web target), Heaps (JS target) |
| **Regenerate** | Exporter emits the kernel *in the target language* from the same source | Heaps (Haxe), any engine whose sandbox forbids native code |

**The rule that survives all six:** whichever mechanism a graft uses, its
spot-check harness prints the same ten seeds as the C battery, and those
numbers match, or the graft does not ship. Mechanism is taste; parity is law.

### Choosing the graft — the wider field

| What you're actually after | Graft |
|---|---|
| Unity's shape, someone else's terms | Flax, Stride, NeoAxis |
| .NET plus a browser build that still works | Evergine |
| Apache-2.0 AAA with a module system shaped like our doctrine | O3DE |
| "The same game, but it looks expensive" | CryEngine, Wicked |
| A real planet at real scale (double-precision worlds) | Unigine |
| Engine source you can actually read in a weekend | rbfx, Wicked, Fyrox |
| The horde's SoA design surviving the port intact | Bevy, Wicked |
| Rust, but with a scene tree and an editor | Fyrox |
| Proving the kernel works somewhere foreign *before lunch* | Panda3D |
| Java shops, university labs, JVM constraints | jMonkeyEngine |
| Staying a web game while gaining a real engine | PlayCanvas, Babylon.js |
| Reaching mini-game platforms nobody else reaches | Cocos Creator |
| Haxe pedigree; a third parity target for free | Heaps.io |
| Modelling and building in one window | Armory3D |
| An old-school FPS/racing pipeline already in the box | Torque3D |

---

### Family: the .NET rivals

Four engines that want to be your C# home. The MonoGame chapter's P/Invoke
harness is reusable across all of them **verbatim** — build the kernel to a
shared library, declare it once, done. Their shared dictionary:

| Phaser | .NET rivals (Flax / Stride / NeoAxis / Evergine) |
|---|---|
| Scene | Scene or Level asset; loading is an engine call, not a router |
| Pooled physics group | A plain array or `List<T>` of structs + your own broad-phase; do **not** spawn an entity per bullet |
| `setTint` | Material instance parameter or per-instance colour |
| Delta-scaled update | `OnUpdate(float dt)` / `Update(GameTime)` — native |
| Tween | No universal tween; a 40-line `Lerper` service, or the engine's animation graph |
| Sound registry | One `AudioService` singleton, keys preserved from the bounce |
| Input map object | Engine input mapping asset; action names copied from the bounce |

## Graft: Flax Engine

**Character at a jam:** the Unity refugee's landing pad. C++ core, C#
scripting, an editor whose muscle memory is Unity's, and a renderer that
punches above the engine's obscurity. Visual scripting exists if you want it.

**How the kernel lands:** native, in-tree — Flax builds your C++ game module
with its own build tool, so `<game>_kernel.c` is simply another source file,
and a thin `KernelServer` C++ class exposes the functions to C# scripts. No
P/Invoke needed unless you want the C# side standalone.

**Data:** exporter emits JSON into `Content/Data`; a `DataService` script
loads it once at boot. Flax's own asset types are nicer long-term and not
worth the ceremony inside a jam.

**Coordinates:** Y-up, left-handed. Confirm the unit scale in project
settings *before* you fix `PIXEL_TO_UNIT` — that one constant, wrong, is a
day of confusing artwork.

**Ship to itch:** no web export. Desktop build zipped and uploaded *beside*
the web root, which never stops being the guaranteed deliverable.

**Mobile:** Android and iOS are supported; touch through the input system.
The retrench's shared contract survives unchanged — the thumbstick becomes a
UI widget writing the same `{ax, ay, fireHeld}` struct.

**When to choose:** you want Unity's ergonomics without Unity's terms, and
you're comfortable being early to something.

## Graft: Stride

**Character at a jam:** MIT, .NET all the way down, and nobody's licence to
renegotiate. Game Studio is a real editor; the entity-component model is
clean; the community is small but unusually competent.

**How the kernel lands:** P/Invoke. Build the kernel to a native library per
platform, declare one `static class Kernel` with `[DllImport]` per function,
and *that file is the MonoGame chapter's file* — copy it across.

**Data:** exporter emits JSON; a registered service holds the tables.

**Coordinates:** Y-up, right-handed, metres.

**Ship to itch:** desktop builds. No web target — the dual path carries the
browser build as always.

**Mobile:** Android/iOS have existed and have wobbled; verify current status
before promising a phone build.

**When to choose:** the C# chapter when the licence matters more than the
asset store.

## Graft: NeoAxis Engine

**Character at a jam:** one lightweight editor covering both 2D and 3D, a
shallow learning curve, and a build that doesn't take an afternoon. The
least-known engine here with a genuinely friendly on-ramp.

**How the kernel lands:** P/Invoke, exactly as Stride.

**Data:** JSON via a component; NeoAxis's own component-driven data model
works too if the port outlives the jam.

**Coordinates:** verify handedness and up-axis in the docs before mapping —
NeoAxis has its own conventions and they are not the .NET default.

**Ship to itch:** desktop. **Licence tiers exist** — check which tier your
build and revenue fall under before uploading anything.

**When to choose:** a small 3D remaster where install size and iteration
speed matter more than ecosystem depth.

## Graft: Evergine

**Character at a jam:** the industrial one. Built for visualisation, XR, and
enterprise work, which means it takes AR/VR and browser targets seriously in
a way most of this list does not.

**How the kernel lands:** P/Invoke natively; for the web target, either
compile the kernel to WASM beside the .NET runtime or fall back to the
twin — this is the one .NET graft where the twin is genuinely in play.

**Data:** JSON, loaded through a service.

**Coordinates:** Y-up, right-handed, metres.

**Ship to itch:** browser builds are possible here (verify the current
toolchain), which makes Evergine the only .NET rival that can plausibly
*replace* the web root rather than sit beside it. Test in a private draft
before you believe it.

**When to choose:** the jam says "must run in a browser AND on a headset,"
and you refuse to write it twice.

---

### Family: the C++ heavyweights

Six engines where the kernel needs no bridge at all — it's C, they're C++,
the compiler simply agrees. Their shared dictionary:

| Phaser | C++ heavyweights |
|---|---|
| Scene | Level / world asset, loaded by the engine's own manager |
| Pooled physics group | Your own SoA arrays + a uniform hash grid — the UE horde subsystem ports across this whole family nearly line-for-line |
| `setTint` | Per-instance material parameter |
| Delta-scaled update | Component/system tick with `dt`; add a fixed-substep accumulator for anything the kernel governs |
| Tween | Hand-rolled `Lerper`, or the engine's sequencer |
| Sound registry | Engine audio system wrapped in one `AudioService`, keys preserved |
| Input map object | Engine input binding asset, action names from the bounce |

**Family note on the missile/horde work:** everything built for UE5 —
structure-of-arrays pools, the fixed 240 Hz accumulator, prev/curr
interpolation, the hash-grid broad-phase — is *engine-agnostic C++*. Moving
it into any engine in this family is a matter of swapping the render push
(Niagara arrays → that engine's instanced renderer) and nothing else. That
portability was the whole point of building it as a subsystem rather than as
actors.

## Graft: O3DE (Open 3D Engine)

**Character at a jam:** Apache-2.0, Linux-Foundation-governed, descended
from Lumberyard, and modular to its bones. Its **Gem** system is uncannily
the shape of our own doctrine: a self-contained module with a declared
interface, versioned, droppable into any project.

**How the kernel lands:** native, as a **`Kernel` Gem** — the `.c` compiles
into the Gem, the Behavior Context exposes the functions, and Lua and
ScriptCanvas both call the same numbers as C++. This is the tidiest kernel
landing in the entire document; O3DE arrived at our architecture
independently, which is either flattering or humbling.

**Data:** the exporter emits JSON assets into the Gem; O3DE's asset
processor picks them up.

**Coordinates:** **Z-up**, right-handed, metres — the largest axis surgery
here (web Y-down pixels → Z-up metres). Write the swap helper once, beside
the kernel wrapper, and never do the arithmetic inline again.

**Ship to itch:** desktop. No web target.

**Costs, stated plainly:** tens of gigabytes installed, long first builds,
and documentation that assumes a studio. This is not a weekend graft; it's a
"the client uses O3DE" graft.

**When to choose:** open-source AAA infrastructure, or a project that will
outlive the jam by years.

## Graft: CryEngine

**Character at a jam:** the renderer, still. If the remaster's pitch is
"same game, but it looks expensive," this is the shortest sentence to that
result.

**How the kernel lands:** native — the kernel joins the game DLL; C# scripting
can reach it through a thin wrapper if you use that layer.

**Data:** JSON or XML into the assets folder, read at boot.

**Coordinates:** Z-up, right-handed, metres.

**Ship to itch:** desktop only, and **read the royalty terms** before you
publish anything with a price on it.

**Costs:** thinner docs than its reputation suggests, a smaller community
than in its Crysis heyday, and an editor with strong opinions.

**When to choose:** visual ambition is the entire point of the remaster.

## Graft: Unigine

**Character at a jam:** the simulator. Aerospace and training-sim lineage,
and the one engine on this list with **double-precision world coordinates**
as a first-class feature — real planets at real scale, no floating-origin
tricks.

**How the kernel lands:** native, as a C++ component or plugin.

**Data:** JSON/XML into the data folder.

**Coordinates:** Z-up, right-handed, metres — **in doubles**. If a game's
fiction ever wanted a genuine planetary map rather than a stylised one, this
is where that ambition stops being a hack.

**Ship to itch:** desktop. Community edition is free with limits; the
simulation tiers are priced for institutions, not jams — check which tier
your build falls under before uploading.

**When to choose:** scale is the design, not the decoration.

## Graft: Esenthel Engine

**Character at a jam:** the curiosity — a largely one-developer engine with
an integrated editor, unusually small builds, and real shipped titles behind
it. Charming, idiosyncratic, and worth an evening.

**How the kernel lands:** native; it's a C++ engine and the kernel is just
another file.

**Data:** JSON read at boot, or the engine's own asset containers.

**Coordinates:** verify up-axis and handedness in the docs — do not assume.

**Liveness:** activity has come in waves. **Check the commit graph before
committing a deadline**, and treat this graft as an experiment unless the
repo looks lively the week you start.

**When to choose:** curiosity, small-build obsession, or an affection for
engines with a single author's fingerprints on every file.

## Graft: rbfx (Rebel Fork Framework)

**Character at a jam:** the living continuation of Urho3D — MIT, compact,
and small enough that you can read the source and *understand the whole
engine*, which is a rare and underrated luxury. C# bindings sit beside the
C++ core; there's an editor.

**How the kernel lands:** native — one line in the CMake list. The least
ceremony of any C++ graft here.

**Data:** JSON; rbfx's own resource system if the port persists.

**Coordinates:** Y-up; confirm handedness against current docs before you
map, as the Urho lineage differs from the OpenGL default some expect.

**Ship to itch:** desktop; web has been explored via Emscripten — verify
before promising it.

**Upstream note:** Urho3D itself went dormant; rbfx is where the work
continued. Cite the fork, not the ancestor, when you write the mapping doc.

**When to choose:** you want a small comprehensible engine you could fix
yourself, and MIT terms.

## Graft: Wicked Engine

**Character at a jam:** modern GPU-driven rendering (DX12/Vulkan), enormous
particle counts, MIT, and a codebase written to be read. Philosophically the
closest engine on this list to what we actually built inside UE5 — data
laid out flat, work done in bulk, no per-entity actor tax.

**How the kernel lands:** native, trivially.

**Data:** JSON at boot.

**Coordinates:** Y-up; confirm handedness in the docs.

**Ship to itch:** desktop.

**Why it's special for us:** the horde and missile subsystems keep their
exact shape here — SoA pools, fixed substeps, interpolated render push —
and the render push becomes an instanced draw instead of a Niagara array
set. Of the twenty, this is the graft where our UE5 work transfers with the
least translation.

**When to choose:** the simulation *is* the game, and you want to see it
drawn beautifully without a licence conversation.

---

### Family: the Rust natives

Two engines where the kernel lands with genuinely zero glue: the `cc` crate
compiles the `.c` in `build.rs`, an `extern "C"` block declares it, and Rust
calls it directly. Their dictionary:

| Phaser | Bevy / Fyrox |
|---|---|
| Scene | `State` (Bevy) / Scene asset (Fyrox) |
| Pooled physics group | Component storage — the ECS *is* the pool; SoA for free |
| `setTint` | Material/sprite colour component |
| Delta-scaled update | Systems taking `Res<Time>`; add a fixed-timestep schedule for kernel-governed motion |
| Tween | A small tween crate, or a system reading elapsed time — the kernel's time-true curves need no tweening at all |
| Sound registry | Audio plugin wrapped in one resource, keys preserved |
| Input map object | Input resource; action names from the bounce |

## Graft: Bevy

**Character at a jam:** ECS as the entire engine, data-oriented by
conviction, and a plugin culture that makes small games pleasant. Code-first
by design — verify the current editor situation before you assume one.

**How the kernel lands:** FFI with no bindings step — `cc` compiles the
kernel in `build.rs`, `extern "C"` declares it, `unsafe { dm_home_player(…) }`
calls it. Web: the wasm target is real; compile the kernel with a wasm
clang target alongside, or fall back to the twin through `wasm-bindgen`.

**Data:** exporter emits RON or JSON; a startup system loads it into a
resource.

**Coordinates:** Y-**up**, right-handed; 2D's origin sits at the window
centre, not the top-left. That is a real difference from the Phaser bounce —
declare the mapping once and let the helper carry it.

**Ship to itch:** the wasm build is a genuine web deliverable — one of only
a handful in this section that can stand *as* the itch page rather than
beside it. Test load times; Rust wasm bundles start large before you tune.

**Why it's special for us:** the horde subsystem's design — flat arrays,
systems over entities, fixed substeps — is what Bevy already believes.
Porting it isn't a translation so much as a homecoming.

**When to choose:** a Rust-flavoured jam, or a genuine appetite for
data-oriented design. (Promoted here from the bench, where it sat as a
one-liner for exactly one version.)

## Graft: Fyrox

**Character at a jam:** Rust *with* a real editor. FyroxEd gives you a scene
tree, an inspector, and a prefab workflow — the things Bevy asks you to
write yourself.

**How the kernel lands:** identical to Bevy; the `build.rs` and `extern "C"`
block copy across unchanged.

**Data:** JSON/RON loaded by a script.

**Coordinates:** Y-up; 2D and 3D scenes have their own conventions —
confirm before mapping.

**Ship to itch:** desktop; verify the current web story before promising it.

**When to choose:** you want Rust's guarantees and a scene tree in the same
afternoon.

---

### Family: the managed veterans

Three engines older than most of this document's readers' careers, all still
maintained, all with the shortest possible path from "kernel exists" to
"kernel is being called by a foreign engine."

| Phaser | Panda3D / jMonkeyEngine / Torque3D |
|---|---|
| Scene | Scene graph node subtree; swap by re-parenting |
| Pooled physics group | Plain arrays of your own structs; keep hot loops in the kernel, not in Python or TorqueScript |
| `setTint` | Node colour scale / material parameter |
| Delta-scaled update | Task or `simpleUpdate(tpf)` / engine tick |
| Tween | Panda3D has intervals (genuinely good); the others get the 40-line `Lerper` |
| Sound registry | Engine audio manager behind one service, keys preserved |
| Input map object | Engine input mapping; action names from the bounce |

## Graft: Panda3D

**Character at a jam:** Disney VR Studio and Carnegie Mellon lineage, BSD
licence, Python front end over a C++ core, and a scene graph that has been
quietly correct for two decades.

**How the kernel lands:** `ctypes.CDLL('./game_kernel.so')` — **one line.**
No bindings, no build step, no glue code. This is the fastest kernel graft
in the entire document, and therefore the ideal smoke test: when you want to
prove the trunk really is engine-independent, prove it here before lunch.

**Data:** JSON; Python reads it in three lines.

**Coordinates:** **Z-up**, right-handed, with Y as forward — Panda's
convention is its own. Write the helper; never inline the swap.

**Ship to itch:** desktop builds via the packaging tools. No browser target.

**Performance note:** keep every hot loop inside the kernel and let Python
orchestrate. That is the doctrine anyway; Panda3D simply punishes you
immediately for forgetting it, which is a kind of gift.

**When to choose:** proving a point fast, a Python-shop client, or nostalgia
with real engineering underneath.

## Graft: jMonkeyEngine

**Character at a jam:** Java, BSD, a mature scene graph, an SDK, and a
community that has kept it alive through three eras of the JVM.

**How the kernel lands:** historically JNI (boilerplate, a build step, and
regret); on a modern JDK use the **Panama FFM API** (`java.lang.foreign`) —
a handful of declarative lines to load the library and bind each symbol, no
C glue at all. Confirm your JDK baseline supports it before you plan around
it.

**Data:** JSON via any Java parser, held in one `AppState`.

**Coordinates:** Y-up, right-handed, metres.

**Ship to itch:** desktop builds with a bundled runtime. No browser target
worth promising.

**When to choose:** a Java shop, a university lab, or a jam whose organiser
has strong feelings about the JVM.

## Graft: Torque3D

**Character at a jam:** GarageGames lineage — the Tribes 2 engine's
descendant — MIT since 2012, community-maintained, and it still ships with a
complete FPS/racing pipeline in the box.

**How the kernel lands:** native; expose functions to TorqueScript with the
engine's `ConsoleFunction`-style macros, declared once, callable from script
everywhere after.

**Data:** the engine's own datablock/script format, or JSON parsed at boot.

**Coordinates:** Z-up, right-handed, metres.

**Ship to itch:** desktop.

**Character warning:** the codebase is a museum with a working boiler.
Things are where 2009 left them. Budget an hour for orientation and enjoy
it; there is real craft in the old rooms.

**When to choose:** you need a shooter or racer scaffold already built, or
the jam has a retro-tech theme and you want to *live* it.

---

### Family: the web-native rivals

Three engines that are already where our game lives. For all three the
kernel question nearly evaporates: the **twin ships as-is**, and WASM is an
optimisation, not a requirement. These are the shortest ports in the
document — and the only ones that can replace the itch web root outright.

| Phaser | PlayCanvas / Babylon.js / Cocos Creator |
|---|---|
| Scene | Scene asset / `Scene` object; loading is an engine call |
| Pooled physics group | Instanced meshes or sprite batches + your own array pool |
| `setTint` | Material colour / sprite colour |
| Delta-scaled update | Per-frame update callback with `dt` — native |
| Tween | Engine tween (all three have one) |
| Sound registry | Engine audio system behind one service, keys preserved |
| Input map object | DOM events under the hood; the mobile retrench chapter applies **unchanged** |

## Graft: PlayCanvas

**Character at a jam:** a WebGL engine with a **browser-based collaborative
editor** — the project lives at a URL, builds are tiny, load times are the
best in this section, and the output is still a web game.

**How the kernel lands:** the twin, dropped in as a script asset. WASM via
Emscripten if you want the C itself; rarely worth it at jam scope.

**Data:** JSON assets, fetched at boot.

**Coordinates:** Y-up, right-handed. 2D is done with screen-space UI or
sprites, so the bounce's Y-down pixel space needs one declared flip.

**Ship to itch:** publish → download the zip → `index.html` at root. The
happiest itch story in this entire section.

**Mobile:** the retrench chapter applies *verbatim* — same DOM, same
`touch-action`, same viewport meta. Nothing new to learn.

**Licence note:** the engine is MIT; the editor is a hosted service. If
"my project must live on my disk" is a principle, use the engine standalone
and skip the editor.

**When to choose:** you want to stay a web game but gain a real 3D engine.

## Graft: Babylon.js

**Character at a jam:** Apache-2.0, WebGPU-capable, an inspector that
genuinely teaches you the scene, a playground culture that answers questions
faster than forums, and a built-in GUI system that saves you rebuilding the
HUD by hand.

**How the kernel lands:** the twin as a script; or Emscripten WASM if the
numbers get heavy.

**Data:** JSON fetched at boot into one service object.

**Coordinates:** Y-up and **left-handed by default** — `useRightHandedSystem`
flips it. Declare which you chose in the mapping doc on day one, because
every mirrored model afterwards traces back to this line.

**Ship to itch:** static bundle, `index.html` at root. Perfect.

**Mobile:** retrench applies unchanged; the GUI system's controls are
touch-aware out of the box, which trims the on-screen-button work.

**When to choose:** a web remaster that wants 3D ambition, WebGPU headroom,
and no build-tool argument.

## Graft: Cocos Creator

**Character at a jam:** a TypeScript editor with serious mobile performance
and, uniquely here, exports to **mini-game platforms** (WeChat, Douyin and
their kin) — a distribution surface no other engine in this document
reaches. Dominant in Asia and under-discussed everywhere else.

**How the kernel lands:** the twin for web; WASM is supported in the runtime
if you want the C proper on native targets.

**Data:** JSON assets loaded through the resource system.

**Coordinates:** Y-up, and the 2D anchor conventions differ from Phaser's
top-left. One declared mapping, one helper, no inline arithmetic.

**Ship to itch:** web build, `index.html` at root — and the same project
also produces the mini-game bundles, which is the entire reason to be here.

**Mobile:** its home turf; the retrench largely dissolves into the engine's
own input handling.

**When to choose:** the remaster wants an audience the itch page can't reach.

---

### Family: the Haxe branch

Two engines built on a language that compiles to almost everything — which
gives the trunk a perk available nowhere else in this document: the kernel
can be **regenerated as Haxe** from the same source of truth, giving a third
independent parity target for free. Three implementations agreeing at 1e-9
is a considerably stronger claim than two.

| Phaser | Heaps.io / Armory3D |
|---|---|
| Scene | `h2d.Scene` / Blender scene |
| Pooled physics group | Your own arrays; Heaps' batch renderers reward flat data |
| `setTint` | Colour transform / material parameter |
| Delta-scaled update | `update(dt)` — native |
| Tween | Small tween library, or the kernel's time-true curves directly |
| Sound registry | `hxd.res.Sound` behind one service, keys preserved |
| Input map object | `hxd.Key` / Armory's input nodes; action names from the bounce |

## Graft: Heaps.io

**Character at a jam:** the pedigree graft — Motion Twin and Shiro Games
lineage (*Dead Cells*, *Northgard*, *Evoland*). Code-first, no editor,
fast, and unbothered by fashion.

**How the kernel lands:** three routes, pick by target. **HashLink** (the
native VM) binds C directly — the real kernel, native speed. **JS target:**
the twin, unchanged. **Regenerate:** emit `Kernel.hx` from the exporter and
gain the third parity target described above.

**Data:** JSON through `haxe.Json`, or Heaps' resource system.

**Coordinates:** 2D is Y-down from the top-left — the same frame as the
Phaser bounce, which makes this one of the very few grafts needing **no
coordinate surgery at all**. Verify against current docs, then enjoy it.

**Ship to itch:** the JS target produces a static web build; HashLink
produces desktop. Both, ideally.

**When to choose:** you want speed and control without an editor between
you and the frame, and the *Dead Cells* provenance doesn't hurt the pitch.

## Graft: Armory3D

**Character at a jam:** the editor **is Blender**. Model, texture, animate,
lay out the level, and build the game without leaving the window. Logic
nodes for the visual-scripting-inclined; Haxe underneath for everyone else.

**How the kernel lands:** WASM for the web target; native via the Kha
backend on desktop; or regenerate as Haxe, per the family note.

**Data:** JSON in the project directory.

**Coordinates:** Blender's world — **Z-up**, right-handed, metres.

**Ship to itch:** WebGL export, `index.html` at root.

**Liveness caveat, stated firmly:** maintenance has been intermittent
across its history. Check the commit graph the week you start, and never
commit a jam deadline to it on the strength of an old tutorial.

**When to choose:** you already live in Blender and the thought of a second
window offends you.

---

### The long tail (one line each)

Not chapters — dispositions, so a strange jam page finds its answer here
rather than costing you an evening:

| Engine / framework | Disposition |
|---|---|
| **raylib** (C) | The purest graft in existence: the kernel *is* already C, so it compiles straight in with zero marshalling. Framework, not engine — you supply the architecture — but for kernel-centric games that's what we do anyway |
| **Ebitengine** (Go) | `cgo` hosts the kernel directly; excellent 2D, superb cross-compilation, real wasm target |
| **libGDX** (Java) | `gdx-jnigen` exists precisely to compile C beside Java; mature 2D, strong Android story |
| **Solar2D** (Lua) | Kernel through the Lua C API as a plugin; mobile-first heritage from Corona |
| **Orx** (C) | Data-driven config engine in pure C; kernel lands natively, and its config-file design pairs well with our exporter |
| **Nu Game Engine** (F#) | Functional and declarative; kernel via .NET P/Invoke. A genuinely different way to think about state |
| **GDevelop** | No-code with real JS extensions — the twin loads inside an extension; the honest no-code graft |
| **Clickteam Fusion 2.5** | Event-based, with *Five Nights at Freddy's* and *Baba Is You* behind it. No native calls: the exporter emits **precomputed tables** and the kernel becomes data |
| **Roblox Studio** (Luau) | Enormous reach, sandboxed — no native code, so the kernel must be regenerated as Luau and held to the battery like any other target |
| **Cocos2d-x** (C++) | The pre-Creator lineage; native kernel, but start with Creator unless a client's codebase says otherwise |
| **OGRE-Next / Irrlicht** | Renderers, not engines — you'd be writing the engine around them. Worth knowing; rarely worth choosing |


### The sandbox handoff (any engine, not just Unreal)

Volume one now carries a full chapter on getting a UE project's *identity*
into a container in ten files and under 100 KB. The principle generalises
to every graft in this document, and it is worth stating once here:

> **Send identity, not installation.** A runner that cannot host an engine
> can still write correct code for it if it receives the manifests: version
> pin, module/package name, dependency list, build settings, and the
> generated stub the tool produced. Everything else — content, binaries,
> caches, intermediates — is weight without information.

Per family, the ten-file equivalent is:

| Family | What to attach |
|---|---|
| Unreal | `.uproject`, `Config/*.ini`, `*.Target.cs`, `*.Build.cs`, module `.h/.cpp` |
| .NET rivals (Stride, Flax, NeoAxis, Evergine) | `.csproj`/solution, engine version pin, `Program.cs`/entry stub |
| Rust natives (Bevy, Fyrox) | `Cargo.toml`, `build.rs`, `src/main.rs` |
| C++ heavyweights (O3DE, CryEngine, rbfx, Wicked) | `CMakeLists.txt` / Gem manifest, engine version, module registration file |
| Godot | `project.godot`, `export_presets.cfg`, one representative `.gd` |
| Web-native (PlayCanvas, Babylon, Cocos) | `package.json`, build config, the HTML entry |
| Haxe (Heaps, Armory) | `.hxml`, `haxelib.json` |


**And the skeleton is derivable too.** Volume one proves the Unreal case by
measurement — a generator reproduces an editor-created blank project 7/7 —
which means the runner never has to ask a human to open an editor first.
The same holds across the families, because every one of them writes its
manifests as templated text:

| Family | Generate with | The one fact that bites if wrong |
|---|---|---|
| Unreal | `new_ue_project.py --name X --engine 5.8` | module name → `<MODULE>_API` spelling |
| .NET rivals | `dotnet new` + a hand-written `.csproj` | target framework vs engine's expected runtime |
| Rust natives | `cargo init` + `Cargo.toml` deps | engine crate version pinning (`bevy = "0.x"` moves fast) |
| C++ heavyweights | `CMakeLists.txt` / Gem manifest | engine version and the module registration macro |
| Godot | `project.godot` (INI; trivially writable) | `config/features` version line |
| Web-native | `package.json` + entry HTML | engine major version in the import specifier |
| Haxe | `.hxml` + `haxelib.json` | target backend (`-hl` vs `-js`) |

So the rule sharpens: **originate the skeleton, verify against theirs if it
exists, and never make "I can't host the engine" the answer to "can you
write for this engine".**

And the same two rules apply everywhere: the payload sent back is a
**merge**, not a replacement; and it must **stand alone** — running with no
authored asset, because a runner that hands back homework has handed back
the problem.

### How to read a strange engine in an hour

The twenty above will not be the last. When a jam names something not in
this document, triage it in this order and you'll know by the end of the
hour whether the graft is a weekend or a month:

1. **Can it load a shared library, or run WASM, or nothing?** This single
   answer picks your row in the landing matrix. "Nothing" means regenerate,
   and regeneration means the exporter grows an emitter.
2. **What is up, and which hand?** Write the coordinate mapping into the
   graft's doc before writing a line of gameplay code.
3. **Is there a fixed-timestep hook?** If yes, kernel-governed motion goes
   there. If no, you write the accumulator yourself — thirty lines, already
   drafted twice in this arc.
4. **How does it draw ten thousand of something?** Instancing, batching, or
   one-object-per-thing. The last answer caps your horde and you should know
   that on day one, not at wave 41.
5. **What does its web export actually produce?** Verify by uploading a
   hello-world to a private itch draft. Not by reading the marketing page.
6. **Is anyone home?** Commit graph, issue responsiveness, licence page.

Answer those six, write them into the mapping doc, and the chapter for that
engine has effectively written itself — which is how every chapter above
came to exist.

---

## The bench

Named so the next strange jam page finds its one-line disposition here.
(Bevy graduated from this table to a full chapter in the second edition;
the rest of the wider field's runners-up live in
[the long tail](#the-long-tail-one-line-each).)

| Platform | Disposition |
|---|---|
| **TIC-80** | Run the PICO-8 chapter with a kinder ceiling; wide 240×136 suits VHG-shaped games better than 128² |
| **Construct 3** | Event sheets + real JS support: the twin loads as a script; data as JSON. Viable graft if the jam demands it; the bounce maps to behaviors reasonably |
| **RPG Maker MZ** | It's JavaScript underneath — plugins can carry the twin whole. A deeply weird graft (VHG as an RPG Maker game is a bit) but the trunk survives it |
| **Ren'Py / Twine** | Genre inversions, not ports: the codex/lore layer becomes the game. The exporter's music and lore tables are the bridge; everything else is cut by design |
| **Scratch / TurboWarp** | The demake-of-the-demake. Educational bit only; the kernel becomes a poster on the wall |

---

## Mobile retrench across engines

Volume two's doctrine, one row per graft:

| Graft | Touch API | The synthetic-key trick becomes | Two-thumb (IDs) |
|---|---|---|---|
| Godot | `InputEventScreenTouch/Drag` | `Input.action_press("dash")` | event `index` |
| Unity | Input System `EnhancedTouch` | on-screen Control → shared action map | `finger.index` |
| GameMaker | device touch + `virtual_key_add` | virtual keys, first-class | device index |
| PICO-8 web | shell overlay → gamepad pokes | export-shell D-pad | single-touch reality |
| LÖVE | `love.touch` | write the shared input table | touch id native |
| Defold | input-binding touch triggers | `msg.post` the same action | `action.touch[i].id` |
| Playdate | none — crank & buttons | **the inversion**: crank aims | n/a |
| MonoGame | `TouchPanel` | write the shared input state | `TouchLocation.Id` |

The invariant underneath all eight: **define the shared input contract
first** (the action map, the input table, the polled object), then let
keyboard, mouse, thumbs, and crank all write into it. VHG waited thirty
versions to learn this; no graft gets to relearn it.

---

---

## The relay: multi-AI handoff breadcrumbs

Transformations at this scale are multi-AI work whether planned or not —
one model drafts the kernel, another expands content at 2 a.m., a third
lives inside the editor and owns the first compile. The repo's job is to
make every baton pass lossless. Two truths up front:

- **The protocol outlives the profiles.** Models drift with every release;
  the temperaments below are field notes from this project family plus
  public behavior as of mid-2026. Re-verify a runner's temperament after
  any major model update; re-verify the *protocol* never — it's just files.
- **Disagreements between AIs are settled by the trunk.** The parity
  battery's printout beats any model's memory. The ledger beats any
  model's summary of the ledger. The human is the merge authority.

### The universal briefing (every runner, every time)

1. `AGENTS.md` — philosophy block, then the **newest Session Log entry's
   "Next:" line**, which is the work order.
2. The relevant playbook chapter (this volume for grafts; vol. 2 for
   remaster rungs; vol. 1 for dual-path birth).
3. `ue5/VHG_BREADCRUMBS.md` — the what-goes-where table + ledger tail.
4. The four artifacts that make any AI safe to let loose: the **parity
   battery** (truth), the **exporter** (regeneration), the **fidelity
   matrix** (scope contract), the **ledger** (history). An AI briefed on
   these four can be wrong loudly instead of quietly.

### The cast, as observed

| Runner | Temperament (observed) | Best rungs | Watch-fors | Brief with |
|---|---|---|---|---|
| **Claude** (Anthropic) | Doctrine-keeper; long-arc structure, kernel/parity discipline, states caveats and refuses to fake execution results (a feature that reads as stubbornness) | Kernel promotion, exporters, module buildout, playbooks, synthesis reports | Over-structuring; verbosity; each session arrives amnesiac — needs the breadcrumbs it wrote | Ledger tail + explicit version target + "what changed since vX.YY" |
| **Grok Build** (xAI) | High-throughput expansion passes; happily takes big swings; current-web awareness | Content waves, showcase pillars, "make it bigger" phases | The cleanup instinct vs. additive philosophy; version-ritual skipping mid-flow | AGENTS philosophy block quoted verbatim + an explicit do-not-delete list + the ledger-entry template; run safeguard greps after |
| **Aura** (the editor-resident agent; profiled from this repo family's own conventions) | Thinks in files and session logs, not conversation memory; opens the repo cold every time; the only runner with **hands on the actual toolchain** | First compiles (UBT!), in-editor Python, Godot/Unity editor operations, packaging scripts — everything cloud runners can only author | Will re-derive anything not written down; hence START-HERE pointers and regeneration commands exist | The Session Log "Next:" line **is** its work order; keep it one concrete step |
| **GPT-5 / Codex** (OpenAI) | Fast agentic edit loops; strong mechanical refactors and test scaffolding | Spot-check harnesses, batch renames, per-chapter dictionary application | Confident guesses on niche engine internals — verify against engine docs; drift on long doctrine documents | Tight per-task specs with the spot-check harness as the acceptance test |
| **Gemini** (Google) | The context giant; reads the entire monolith + transcripts in one sitting; multimodal — reads **editor screenshots** | Rung-0 audits, cross-file consistency sweeps, ingesting the user's #2 track (below) | Over-summarization; formatting drift on emitted code | "Read everything; report deltas against the fidelity matrix" — audit orders, not build orders |
| **Copilot** (GitHub) | Keystroke-level, in-editor, small-scope | GDScript/GML/Lua fluency once a chapter's dictionary is fixed | Never let it invent table values — the kernel owns numbers; it completes what exists | Nothing — it rides along; the dictionary tables above are its leash |
| **Rosebud AI** (origin platform) | Owns the original's soul, assets, and provenance | Asset regeneration, origin-catalog questions | Not an architecture runner | Asset-level asks only |

### Relay rules

1. **One runner per rung at a time.** Parallel runners on the same rung is
   how two "truths" get written.
2. **Every baton pass = three lines:** a Session Log entry (what/ship/next),
   a ledger line if the bridge changed, and the parity battery's current
   status pasted verbatim. No green line, no pass.
3. **Rung routing (default):** audit → Gemini; kernel/doctrine/synthesis →
   Claude; expansion waves → Grok Build; anything requiring the actual
   editor or compiler → Aura; mechanical refactor + tests → Codex;
   keystrokes → Copilot. Route around the default freely; log that you did.
4. **The amnesia assumption.** Brief every runner as if it has never seen
   the project, because next session, it hasn't. The repo is the memory;
   the runners are hands.

---

## Two-track synthesis (when the user is also porting)

There is a recurring shape this playbook must bless rather than merely
tolerate: **the transformation runs on two tracks at once.** Track #1 is
the trunk graft — everything above, executed by the relay. Track #2 is
**the human, live in the target engine's editor**, humoring the
jam-runners, learning Godot's UI by touch, building something *almost*
right. Then comes the request, verbatim from the field:

> *"Synthesize this. I was having fun in Godot's UI just to humor the
> jam-runners and honestly carry the ball myself but I'm slightly having
> the wrong idea. Fill the gaps."*

This is not a cleanup job. It is the **most important merge in the whole
methodology**, because Track #2 is how the human stays the author.

### Doctrine

1. **Track #2 is never waste.** It carries intent, taste, jam-social
   proof, and engine idioms learned by hand. "Incompetent stumbling" is
   the user's joke to make; the synthesis report's tone leads with what
   the stumble got *right*.
2. **Ingest ritual.** Take the whole #2 project (zip preferred; editor
   **screenshots** when zips can't travel — a Gemini/Claude-vision job).
   Inventory: scene tree and names, scripts, hand-transcribed data,
   project settings (window size, physics tick, input map — settings
   diffs bite hardest), placed assets, and anything they built that the
   trunk never planned.
3. **Who wins what — the three-way rule:**
   - **Numbers, IDs, contracts: the trunk wins, always.** Hand-typed HP
     tables are replaced by the emitter's output; a renamed ID is restored
     with a compat note. This is not a judgment; it is what the parity
     battery is *for*.
   - **Surface, names, arrangement, taste: the human wins, always.** Their
     scene names, node layout, folder shape, the placeholder art they got
     attached to, the weird particle they liked — preserved and built
     upon. **Their fingerprints are features.**
   - **Idioms: the engine wins.** If the stumbling found the idiomatic way
     (signals where the trunk assumed polling; an AnimationPlayer where
     the trunk hand-lerped), adopt it — and promote it into the graft
     chapter as a field note. The user just improved the playbook.
4. **"Slightly the wrong idea" is an idea-level diagnosis, not a file
   diff.** Before filling anything: name back what they were reaching for
   — *"you wired the joystick into `_process` polling; you're reaching for
   the shared input contract from volume two — here it is in Godot's
   action map"* — then implement **their corrected idea**, not the AI's
   preferred one. The report leads with this paragraph.
5. **The Synthesis Report** ships as `docs/synth/SYNTH_<engine>_vX.YY.md`,
   four parts, in this order:
   - **The idea you were circling** — one honest paragraph.
   - **KEPT** — theirs, verbatim, with the occasional *"and this is better
     than what the trunk planned"* where true.
   - **CORRECTED** — theirs, fixed, one-line why per item (kernel number,
     restored ID, Y-up flip…).
   - **FILLED** — trunk-supplied gaps, each mapped to the chapter section
     that supplied it.
   Plus a closing line listing field-note candidates their track taught
   the chapter.
6. **Ledger + matrix.** `[GAME-BRIDGE vX.YY-SYNTH-<ENGINE>]` lands in the
   same interaction; the fidelity matrix adopts the human's surface
   decisions as the new canonical surface. From that moment the synthesis
   *is* the graft — there is no "their version" and "the real version."
7. **The relay in miniature:** #2 ingestion → the big-context/vision
   runner; synthesis authorship → the doctrine runner; application inside
   the editor → Aura. Same batons, shorter track.

### Synthesis checklist

- [ ] Whole #2 project ingested (zip or screenshot set), inventory written
- [ ] "The idea you were circling" paragraph drafted **before** any file is touched
- [ ] Three-way rule applied; every CORRECTED item has its one-line why
- [ ] Their names/layout/taste survive into the merged project unchanged
- [ ] Any idiom they found is promoted to the graft chapter's field notes
- [ ] Kernel spot-check passes **in the merged project**
- [ ] Synthesis Report shipped; ledger line landed; matrix updated
- [ ] The human read the KEPT list first and smiled

---

## The tool belt: human hands, machine hands, and the handoff

The relay chapter covers AI↔AI. Two-track synthesis covers human↔AI when
you're both *porting*. This chapter covers the third seam and the one that
decides whether a remaster looks like anything: human↔AI when you're both
**making assets and levels** — you in Aseprite and Blender and a DAW, the
runner in file formats and batch scripts.

**The fourth clause of the rule.** Volume three's three-way rule said:
trunk wins numbers, human wins surface, engine wins idioms. Add:

> **The tool wins format.** An AI that asks the human to describe a sprite
> in words has failed; an AI that meets the human's tool at its own file
> format — `.ase`, `.tmx`, `.ldtk`, `.gpl`, `.blend` — has doubled the
> human's hands without touching their taste.

Everything below is that clause, made operational: what the runner should
**offer**, what the runner can **implement**, and what only the human can
supply.

### Lead-ins the AI should offer (trigger → offer)

Offer at the moment of evidence, never as a menu, never more than one at a
time, and never as a condition of continuing. The runner keeps working
either way; the offer is a door left open.

| When the runner notices… | The offer, roughly worded |
|---|---|
| Loose PNGs with no atlas (our 58) | "These are 58 separate loads. I can emit an Aseprite-ready sheet spec and a TexturePacker/Aseprite CLI line, so one export gives you an atlas the loader reads as one file — you keep painting frames exactly as you do now." |
| Sprites sharing an obvious palette | "Your air sprites use three palettes across fifteen types. I can write an Aseprite Lua batch that recolours a whole world in one pass, and emit the palettes as `.gpl` so hand-painting starts from the same swatches." |
| Hard-coded level or wave layout in code | "The wave shapes are literals in `GameScene.js`. Want them in **Tiled** or **LDtk** instead? I'll write the importer and the exporter emitter; you'd lay out formations by dragging, and the kernel keeps owning the numbers." |
| Placeholder or programmer-art tiles | "The terrain is generated rectangles. If you paint one 16×16 tile page, I'll wire an autotile importer and the nine world palettes become nine tile pages instead of nine hex constants." |
| Sound effects synthesised in code | "The Web Audio blips are fine, but if you want them *designed*, jsfxr/Bfxr parameter sets are plain numbers — commit them to the repo and I'll regenerate the exact sounds on demand, no binary drift." |
| Music present, metadata thin | "You've got ten tracks and five service URLs each. I can generate the codex table, the attribution block, and a `MUSIC.md` from the live registry so credits never drift from what actually plays." |
| Repetitive 3D scene work in a UE/Godot graft | "That's forty props placed by hand. Blender runs Python headless — I can write the placement script from the same manifest the game reads, so the level and the data can't disagree." |
| Bitmap font hand-kerned in code | "The HUD is positioned per-character. One BMFont/Hiero export and I'll swap it for real bitmap text; you'd get kerning and I'd get thirty lines shorter." |
| A jam names a kit ("made with X") | "That kit is a *graft*, not a detour — here's the chapter. And even if we don't build in it, its defaults are worth stealing; see the oracle note below." |
| The human says "I'll do the art tonight" | "Then here's `ASSETS.md`: exactly what I need, at what size, named how, and where to drop it — everything else I'll generate around it." |

**Anti-offer:** never propose that the AI *generate the art itself* as a
substitute for the human's hand. Generated placeholder to unblock a system,
clearly labelled and dated — fine, and often kind. Generated art shipped as
the game's surface — that's the human's signature forged, and this document
has no interest in it. The field's own practice is the standard: he voices
his own lines and composes his own tracks; the runner's job is the loader,
the registry, the atlas, and the manifest around them.

### Lead-ins the AI can implement (the machine surface)

Where the runner can act *unattended*, because the tool's format is text or
its CLI is scriptable:

| Tool | Machine surface | What the runner can do alone |
|---|---|---|
| **Aseprite** | `.ase`/`.aseprite`; **batch CLI**; **Lua scripting API** | Export sheets + JSON atlases (`aseprite -b in.ase --sheet out.png --data out.json --format json-array`); write Lua batches for palette swaps, layer splits, tag renames, bulk rescale; parse the JSON's `frameTags` into animation definitions |
| **Phaser (loader side)** | Native Aseprite atlas support | `load.aseprite()` + `createFromAseprite()` — Aseprite's animation **tags become animations with zero glue**; the single strongest reason to standardise on `.ase` |
| **TexturePacker** | CLI with engine-specific exporters | One command produces atlas + data in the target engine's exact format; scriptable in the build |
| **Tiled** | `.tmx` (XML) / `.tmj` (JSON), `.tsx` tilesets, CLI export | Read and write maps directly; generate tilesets from existing sheets; carry custom properties into the exporter as data rows |
| **LDtk** | `.ldtk` JSON + "super simple export" (PNG + CSV per layer) | The friendliest level format in this document — the simple export is *literally* a CSV grid the runner can read in four lines. Deepnight's tool, so it thinks in Heaps' idioms |
| **Ogmo Editor 3** | JSON project + level files | Same shape as LDtk, smaller; fine when the level needs nothing fancy |
| **Lospec / GIMP palettes** | `.gpl`, `.hex` — plain text | Generate palettes from the game's own constants (our nine world colours → one `.gpl` the human paints from), or extract a palette from existing sprites |
| **BMFont / Hiero** | `.fnt` (text) + page PNGs | Parse and generate font descriptors; wire bitmap text in the engine |
| **Blender** | **Python API**, headless (`blender -b -P script.py`) | Generate placement scripts from the manifest, batch-export glTF, bake atlases, rename data-blocks to the ID convention — all without opening the GUI |
| **MagicaVoxel** | `.vox` (documented binary) | Parse voxel models into engine meshes or data; generate `.vox` from procedural sources |
| **jsfxr / Bfxr** | Parameter arrays / JSON presets | Commit parameter sets to the repo; regenerate identical sounds on any machine; diff sound changes in version control like code |
| **FamiStudio** | Text-format export/import | Generate and edit chiptune structure programmatically; excellent for demake targets |
| **LMMS** | `.mmp` (XML) | Machine-readable project surgery when needed; rarely worth it, but possible |
| **FMOD / Wwise** | Project XML + build tools | Generate event tables and the engine-side registry; audio middleware wants a manifest and we already have one |
| **RPG Maker MV/MZ** | `data/*.json` + `js/plugins/*.js` | The twin ships **as a plugin**, unmodified; the data folder is JSON the exporter can emit directly |
| **Git LFS** | `.gitattributes` | Set up binary asset tracking before the first `.ase` lands, not after the repo doubles in size |

**The rule that governs all of them:** the runner writes *around* the
human's files, never *over* them. Source files are read-only to the AI
unless the human says otherwise in that message. Generated files live in
generated directories and say so in a banner.

### Departments

**Pixels and sprites.** Aseprite is the spine of this department — cheap,
scriptable twice over (CLI and Lua), and its atlas format is understood
natively by Phaser, which makes it the least-friction path from a hand-drawn
frame to a running animation. Alternatives worth knowing: **Pyxel Edit**
(tile-focused), **Pixelorama** (free, Godot-based, and on Steam),
**GraphicsGale** (free, veteran), **Krita** (free, for higher-resolution
work). For skeletal animation: **Spine** (industry standard, licensed
runtimes), **Spriter**, **DragonBones** (free). For normal maps from
sprites: **Laigter**, **SpriteIlluminator**.

**Tilemaps and levels.** **Tiled** is the lingua franca — every engine in
this document either imports it or has a community importer within one
search. **LDtk** is the modern one, with an export mode so simple that
writing an importer is an afternoon and reading one is four lines. Doctrine:
the level editor owns *layout*; the kernel still owns *numbers*. A Tiled
object with `hp: 150` in its properties is a bug waiting: the object should
carry an **ID**, and the ID should look its HP up in the kernel.

**Audio and music.** Two different jobs. *Sound effects* are parameters —
jsfxr and Bfxr presets are numbers, so commit the numbers, not just the
`.wav`, and any machine can regenerate the exact sound forever. *Music* is
authorship, and the runner's role stops at the registry: the autoloader, the
title table, the service-link codex, the crossfade, the shuffle mode. When
the human composes and voices their own material — as in this arc — the
correct AI contribution is a folder convention where new files appear and
*work with zero code changes*. That pattern has now paid off twice; it
should be the default ask.

**3D and voxel.** **Blender** is the whole department, and its Python API
is the reason: anything repetitive in a 3D graft is a headless script away.
**MagicaVoxel** and **Blockbench** for voxel and low-poly; **Asset Forge**
for kitbashing; **Kenney's CC0 libraries** for honest placeholders that can
legally ship if the deadline wins.

**Type, palettes, and UI.** **Lospec** for palettes (and for the discipline
of *having* one); **BMFont**/**Hiero** for bitmap fonts; the game's own
constants exported *as* a palette file so code and canvas start from
identical swatches — a two-minute generator that prevents a whole category
of "why does the HUD blue look wrong" evenings.

**Shaders and materials.** **Material Maker** (free, Godot-based) and
**ArmorPaint** (Haxe lineage, pairs with the Armory3D chapter) for
node-based authoring; **Shadertoy** as a reference library, never as a
copy-paste source without checking the licence on the specific shader.

### The Steam kits

A *kit* is an engine wearing a genre as a costume: the shooting, the
platforming, or the RPG is already built, and you fill in the rest. They
are real tools with real shipped games, and they matter to this document in
three distinct ways.

**1. The kit as graft.** If a jam says "made with X," run its chapter — and
several kits inherit a chapter you already have:

| Kit | What it actually is | Trunk disposition |
|---|---|---|
| **ACTION GAME MAKER** (Gotcha Gotcha / KADOKAWA, Steam, June 2025, ~$100) | Successor to Pixel Game Maker MV, **built on Godot** (4.3 at launch, 4.4.1 by v1.1), FSM-style visual scripting, **GDScript available** | The **Godot chapter applies almost wholesale** — GDScript means the generated `kernel.gd` route lands, and the tile/animation pipeline is Godot's. Reception has been mixed since launch; try the demo before buying the workflow |
| **Pixel Game Maker MV** (2018) | The predecessor; node-based logic, **JavaScript plugin system** | Twin-as-plugin is plausible; verify the plugin API's reach before promising it |
| **RPG Maker MV / MZ** | JavaScript engine, `data/*.json`, `js/plugins/` | The cleanest kit graft in existence: **the twin ships as a plugin unmodified** and the exporter emits the data folder directly |
| **RPG Maker XP/VX/VXAce** | Ruby (RGSS) | Regenerate the kernel as Ruby, or precompute tables. Charming, constrained |
| **Shoot 'Em Up Kit** (Tall Studios, Steam app 369190) | Drag-and-drop 2D/3D shmup builder, PhysX, royalty-free exes, by ex-AAA staff | No scripting seam worth trusting — treat as **oracle, not graft**. Also: it entered Early Access in 2015 estimating "about four weeks," which is the single most useful thing this document can teach about roadmap language |
| **GameGuru MAX** (The Game Creators) | FPS-shaped world builder, Lua scripting | Regenerate the kernel as Lua; the graft is real but the genre is fixed |
| **Clickteam Fusion 2.5** | Event-based, binary `.mfa`; extension SDK exists (C++ / JS by runtime) | Pedigree is enormous (*Five Nights at Freddy's*, *Baba Is You*). Default disposition: exporter emits **precomputed tables** and the kernel becomes data |
| **Construct 3** | Event sheets with genuine JS support | Twin loads as a script; already noted on the bench, and one of the friendlier no-code grafts |
| **Stencyl** | Blocks over **Haxe/OpenFL** | Inherits the **Haxe branch**: regenerate the kernel as Haxe and the parity story is free |
| **GDevelop** | Open-source, no-code, JS extensions | Twin inside an extension; the honest open no-code option |
| **001 Game Creator**, **Visual Novel Maker**, **Fighter Maker** | Genre kits with their own scripting layers | Case by case; run the six-question triage before committing |

*Prices, licences, engine bases and reception all move.* Every claim above
was true when written (2026-07) and should be checked on the store page
before money or a weekend changes hands.

**2. The kit as oracle — the genuinely useful trick.** You do not have to
*build* in a kit to profit from one. A shmup kit encodes decades of tuned
convention in its defaults: bullet speeds, fire cadences, spawn intervals,
difficulty ramps, screen-clear rules, the exact instant a wave feels
"fair." Open the kit, read its defaults, and bring the numbers home as
**comparison values against the kernel's own** — not to copy, but to know
which of your numbers are eccentric on purpose and which are eccentric by
accident. A runner can drive this: given a kit's exported project or docs,
extract the tunables into a table beside the kernel's constants and flag
every row that differs by more than a factor of two. That table has never
once failed to teach something.

**3. The kit as distribution surface.** Several kits carry Steam Workshop
or their own asset ecosystems, and Steam itself is a convenient auto-updating
home for the *tools* in this chapter — Aseprite, Tiled, Blender, Krita,
Pixelorama and others all live there. Convenience, not doctrine; note it and
move on.

### The handoff protocol

Four rules, and a repo shape that makes them enforceable:

```
assets/source/     # human-authored masters: .ase .tmx .ldtk .blend .flp
assets/            # exported, engine-consumable: .png .json .ogg .mp3
tools/assets/      # generated scripts: .lua batches, blender .py, CLI lines
ASSETS.md          # the contract: what's needed, sized how, named how
```

1. **Masters are sacred.** `assets/source/` is read-only to any AI. Exports
   are regenerable; the `.ase` file is not.
2. **Every export is reproducible.** The exact CLI line or script that
   produced an export lives in `tools/assets/` and runs headless. If a
   sprite sheet can't be regenerated from its master in one command, that's
   a bug in the pipeline, not a fact of life.
3. **Stable IDs across the seam.** The name in Aseprite, the key in the
   atlas, the row name in the exporter's CSV, and the ID in the kernel are
   the *same string*. Renaming is a deliberate, ledgered act.
4. **`ASSETS.md` is the ask.** Whenever the runner needs human hands, it
   writes the request down in one place, in this shape:

   > **Needed:** one 16×16 tile page per world (9 total), 4 tiles wide,
   > order: ground, edge, detail, accent. **Palette:** `assets/source/
   > world_palettes.gpl` (generated from the kernel's own constants).
   > **Drop at:** `assets/source/tiles/world_NN.ase`. **On arrival:** I
   > run the export batch, wire the autotile importer, and the nine hex
   > constants become nine tile pages. **Blocking?** No — generated
   > placeholders are in place and labelled.

   That last line matters most. The ask never stops the work; it upgrades it
   when the human has an evening.

### Anti-patterns (tooling)

- **Asking for words instead of files.** "Describe the boss sprite" is a
  failure; "drop `boss_07.ase` here and I'll wire it" is the job.
- **Regenerating what a hand tuned.** The moment a human touches an export,
  it stops being an export. Move it to source, or leave it alone forever.
- **Letting the tool own numbers.** A Tiled property carrying HP, a
  Blender object carrying speed, an animation carrying gameplay duration —
  all the same bug: the kernel owns numbers, the tool owns layout and look.
- **Atlas without stable IDs.** Repack, and every key changes; ship, and
  every save file breaks. Name-based atlases only.
- **Binary assets in plain git.** Set up LFS before the first master lands.
- **Kit fever.** Buying the kit is not progress. Reading its defaults in an
  evening is; building the whole remaster in it, because the demo felt
  magical, usually isn't.
- **Generated art passing as the human's.** Covered above, and worth
  repeating: the surface is the human's signature. Placeholders are labelled
  and temporary or they are a lie with a timestamp.

---

## Unorthodox methods: formats, conversions, and fifty stunts worth the jam

Every jam produces forty competent entries and remembers three. The three
are rarely the most polished; they're the ones that did something a judge
had to *tell somebody about*. This chapter is about engineering that
sentence deliberately — and, because the field's own instinct runs toward
edutainment, engineering it so the thing a judge tells somebody about is
also a real idea from science or philosophy.

**The two-doors rule.** A stunt of this kind is an in-joke in public, which
means it must have two doors into the same room:

> **Door one:** the player who has never heard of Landauer's principle
> still enjoys the demon who sorts fast enemies from slow ones and somehow
> keeps losing. **Door two:** the player who *has* heard of it laughs out
> loud when the entropy meter ticks up on his memory wipe.
>
> A stunt with only door two is a lecture. A stunt with only door one is
> decoration. Both doors, same room, or cut it.

### Seed one: your own binary format

Inventing a file format is the most underrated show-off in game
development, because it looks like arrogance and is actually literacy.
IFF did it in 1985, RIFF and PNG inherited it, and the shape has not needed
improving since:

```
offset  size  field
0x00     4    magic      "72D2"      — four bytes that say what you are
0x04     2    version    u16 major<<8 | minor   — mirrors the game's own
0x06     2    flags      bit 0: compressed, bit 1: contains replay
0x08     4    chunkCount
0x0C     …    chunks     [4-byte tag][4-byte length][payload] …
tail     4    crc32      over every byte above
```

**What it teaches:** self-describing data, forward compatibility (an old
reader skips unknown chunks instead of dying), endianness as a *choice*
you must declare, and integrity as something you compute rather than hope
for. That's an information-theory seminar in forty lines of C.

**What the runner does unattended:** writer, reader, a `hexdump`-style
debug view, a round-trip fuzz test (random states → write → read → assert
identical), and — the doctrinal part — **a JSON twin**. During development
the JSON is the truth and the binary is the flex; a parity battery holds
them identical exactly the way the C kernel and the JS twin are held
identical. Every discipline in this document is fractal; the format gets
the same treatment as the maths.

**Honest engineering caveats.** Version from byte five, not from version
two. Never invent a format where JSON would do *unless the format itself
is the exhibit* — that's the whole justification here, and it's a real one.
Keep the reader tolerant and the writer strict. And write the spec down in
the repo: a format with no spec is a hostage situation with your future
self.

### Seed two: conversions, transcodes, and polyglots

The adjacent stunt is moving data *between* representations until the
crossing itself becomes the point.

- **Transcoding as pipeline.** `ffmpeg` and ImageMagick are scriptable, so
  the runner can own conversion entirely (tool-belt rules apply: masters
  are sacred, every export reproducible by one headless command).
- **Representation swaps.** A PNG whose pixels *are* tile IDs is a level
  you can edit in any paint program and view as a thumbnail of itself.
  A save file that is a valid Conway's Life `.rle`. A replay that is a
  MIDI file. Each one is an isomorphism argument you can double-click.
- **Polyglots.** One file that is simultaneously a valid ZIP and a valid
  PNG, because both formats are parsed from opposite ends and neither
  minds junk in the middle. This is the purest available demonstration
  that file formats are *conventions of expectation*, not essences.
- **Steganography.** State hidden in the low bits of a screenshot: share
  the picture, share the run.

**Caveats that have ended jams.** Polyglots can trip itch's uploader,
browser MIME sniffing, and — most often — antivirus heuristics on a
judge's machine. Therefore: **the stunt ships beside the plain build,
never instead of it**, and the plain build stays the guaranteed
deliverable exactly as the web root does in every other chapter here.

### The three tests

Before a stunt earns a line of code:

1. **The silent test.** With no devlog, no README, no hint — is it still
   fun or striking? If it needs the explanation to work, it isn't done.
2. **The reward test.** Does reading the explanation send them *back* into
   the game to look again? That return trip is the whole prize.
3. **The load-bearing test.** Could you swap the concept for an unrelated
   one without changing any code? If yes, it's a costume. Real stunts
   break when the idea is removed, because the idea *is* the mechanic.

And the standing fourth, inherited from the additive law: **the cut test** —
it must be removable an hour before deadline without breaking the build.
Everything below is written as a bolt-on for that reason.

### The fifty

Grouped by department. Each is: the stunt, the concept it smuggles, and
why the joke is load-bearing rather than worn.

#### I. Data as substance (1–7)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 1 | Chunked binary save with magic, version, CRC (seed one) | Self-describing data, forward compatibility | The file explains itself before it explains your game |
| 2 | Level *is* a PNG — pixel colour = tile ID, and it's viewable as a map | Isomorphism of representations | The map is the territory, and level design happens in a paint program |
| 3 | Polyglot deliverable: one file, two valid formats | Formats are conventions of expectation | Nominalism you can double-click |
| 4 | Save state hidden in a screenshot's low bits | Channel capacity, LSB coding | Showing someone a picture of your run *gives* them your run |
| 5 | Boss portrait encoded in a track's spectrogram | Fourier duality, time↔frequency | The demon is invisible in time and visible in frequency — you must change domains to see him |
| 6 | RLE level format with a live bytes-saved counter | Entropy and compression | The emptier the world, the cheaper it is to describe; the game bills you for chaos |
| 7 | Gödel-numbered save: whole state as one integer, prime-factorised | Arithmetization | Your campaign is a number, and numbers can talk about numbers |

#### II. Computation and its limits (8–13)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 8 | Rule 110 or Life running as terrain, rule displayed | Turing completeness from trivial rules | The wallpaper is a universal computer |
| 9 | A level that is a SAT instance; clearing it yields a checkable certificate | P vs NP, verification asymmetry | The game checks your answer instantly and could never have found it |
| 10 | An NPC who bets he can predict your next input, then hangs | Undecidability, the halting problem | He's right about everyone except the one who asks him |
| 11 | Debug overlay showing O(n·m) vs O(n+m) collision counts live | Asymptotic complexity, empirically | The optimisation becomes the exhibit; wave 41 turns into a lecture |
| 12 | A Bloom-filter oracle that is never wrong when it says *no* | Probabilistic data structures, one-sided error | An oracle that can only lie in one direction is more useful than one that lies in both |
| 13 | Hash of the boss's identity shown at run start, revealed at the end | Cryptographic commitment | The game proves it wasn't cheating, which rather raises the question |

#### III. Chaos, integration, determinism (14–19)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 14 | Double-pendulum boss; replay two runs differing by one pixel, split-screen | Chaos, Lyapunov exponents | Determinism without predictability, shown rather than claimed |
| 15 | Integrator toggle — Euler / Verlet / RK4 — with an energy-drift meter | Numerical methods, conservation | The frameskip grief made rigorous: the game explains why its own missiles once chopped |
| 16 | Run seed printed as a shareable "birth certificate" | Determinism vs pseudo-randomness | Free will is a seed you didn't choose |
| 17 | Orbital level under a symplectic integrator | Conservation, long-term stability | The level holds together only because the maths is honest |
| 18 | Fourier epicycles drawing a demon sprite in the intro | Fourier series | Every monster is a sum of circles |
| 19 | Lorenz attractor as an enemy flight path, butterfly visible | Sensitive dependence | The butterfly effect, drawn by an actual attacking butterfly |

#### IV. The demons: thermodynamic, quantum, Cartesian (20–26)

The family that pays for the whole chapter when your game already has
seventy-two slots to fill.

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 20 | **Maxwell's demon** sorts fast enemies from slow through a gate; entropy meter; wiping his memory costs energy | Second law, Landauer's principle | The one demon who loses by bookkeeping — and the erasure is what beats him |
| 21 | **Laplace's demon** holds your entire input history and plays your future | Determinism, predictability | Beatable only by being unpredictable, which he would have predicted |
| 22 | **Descartes' evil demon**: HUD lies, collisions lie, until you doubt them | Radical doubt, epistemology | The game itself becomes the deceiver; your own input is the only thing you can't doubt |
| 23 | **Darwin's demon**: waves evolved by a genetic algorithm against your play | Selection, fitness landscapes | The difficulty curve is evolved *by you*, and the fossil record is your replay log |
| 24 | **Socrates' daimonion**: an advisor who only ever says *don't* | Negative knowledge | The tutorial that exclusively warns and never instructs |
| 25 | **Entangled siamese twins**: measure one, the other's state fixes; the stats screen violates the Bell bound | EPR, Bell inequalities | Your existing siamese enemies were entangled the whole time |
| 26 | Superposed enemy that resolves only when the targeting reticle touches it | The measurement problem | The reticle is the observer; aiming is ontology |

#### V. Inference and belief (27–31)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 27 | Monty Hall power-up doors, with a lifetime switch/stay win rate | Conditional probability | The game quietly keeps score of how wrong you are |
| 28 | Benford's law satisfied by the score digits, with an achievement for noticing | Statistical forensics | Your scores audit themselves |
| 29 | Stats screen where per-world and aggregate rankings disagree | Simpson's paradox | The leaderboard contradicts itself and both halves are correct |
| 30 | Enemy that maintains a visible posterior over your dodge direction | Bayesian updating | You can watch it learn you, which changes what it learns |
| 31 | Something uncanny at exactly 23 simultaneous demons | Birthday paradox | Coincidence is far cheaper than it feels |

#### VI. Identity, mind, paradox (32–38)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 32 | Upgrade path that replaces every part of the ship, then asks at the end | Personal identity over time | The save file's ID never changed — which is either the answer or the dodge |
| 33 | Health bar removed one pixel at a time; death screen asks when it happened | Sorites, vagueness | Death by vagueness, adjudicated by a boolean |
| 34 | An NPC who "understands" via an inspectable lookup table | Searle's Chinese Room | He passes, you can read exactly how, and he still insists |
| 35 | Enemies flagged "no inner state", behaviourally identical to those without the flag | Philosophical zombies | The flag is the only difference and no test can reach it |
| 36 | A level file that is its own generator's source | Self-reference, quines | The level builds itself and admits it in the same breath |
| 37 | An achievement titled "this cannot be unlocked", unlockable only from outside the system | Incompleteness | Consistency or completeness — pick one, then patch the game |
| 38 | Tutorial that deletes itself the moment you demonstrate you understood it | Wittgenstein's ladder | The help menu that considers itself nonsense once climbed |

#### VII. Life, evolution, morphogenesis (39–43)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 39 | Gray–Scott reaction–diffusion shader painting the terrain | Turing patterns, morphogenesis | Turing appears twice in one game: once as undecidability, once as wallpaper |
| 40 | Boids formations with a "no leader" readout | Emergence from local rules | The formation nobody commands |
| 41 | Predator–prey coupling: over-farm one enemy type and the ecosystem crashes | Lotka–Volterra dynamics | Killing too efficiently starves you |
| 42 | Slime-mould pathfinding generating the level's corridors | Distributed optimisation | The dungeon was designed by something with no brain and better instincts |
| 43 | Enemy waves whose spacing follows the golden angle | Phyllotaxis, packing | The horde arranges itself like a sunflower and is no less frightening |

#### VIII. Perception and illusion (44–47)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 44 | Shepard tone bound to the wave counter | Auditory illusion | The endless climb is honest in the counter and a lie in the ear |
| 45 | Toggle between just intonation and equal temperament in the score | Tuning, acoustics | The demons are only in tune in one system, and it isn't the modern one |
| 46 | A room that reads flat until you move through it | Ames room, perceptual inference | The level lies with geometry, honestly |
| 47 | Attract mode that changes one detail every loop | Change blindness | The demo has been different every time and nobody has ever noticed |

#### IX. Craft flexes (48–50)

| # | Stunt | It teaches | Why it's the joke |
|---|---|---|---|
| 48 | A 4 KB companion build, everything procedural | Information density, generative art | The entire march fits in less space than one of its sprites |
| 49 | ASCII / PETSCII render mode toggle | Abstraction, representation | The game is playable as text, which reveals the sprites were always commentary |
| 50 | The kernel running in an absurd host — a spreadsheet — printing identical numbers | Universality, portability | The doctrine's punchline: same maths, in Excel, at 1e-9 |

### The worked example: seventy-two slots, already open

The chain that makes this concrete for the game currently on the bench:
*March of the Seventy-Two Demons* has, by construction, seventy-two named
adversaries with fixed identities. Philosophy and physics have been
quietly nominating candidates for a century and a half — Maxwell's (1867),
Laplace's (1814), Descartes' (1641), Socrates' daimonion (fifth century
BC), and Darwin's by adoption. Five of the seventy-two can be *those*
demons without displacing a single name from the Ars Goetia: the roster
keeps its names, and five of them acquire a second reading.

That's the highest-sophistication form of this whole chapter — the joke
requires no new content, only a second meaning laid over content that
already exists. Bael stays Bael. He simply also sorts molecules.

**Sequencing advice:** one demon per version, not five in a weekend. Each
is a bolt-on satisfying the cut test; each earns its own devlog paragraph;
and five devlog paragraphs across five versions is a better jam narrative
than one enormous reveal nobody has time to read.

### Implementation lead-ins (what the runner does, what only you can do)

| Stunt class | The runner can do unattended | Needs the human |
|---|---|---|
| Formats, codecs, polyglots | Writer, reader, hexdump view, round-trip fuzz, JSON twin + parity battery, the spec document | The decision that the format is the exhibit |
| Chaos, integration, orbits | **Kernel functions** — deterministic, parity-tested, portable to every graft in this document | Which phenomenon, and what the player sees at the moment of insight |
| Quantum, statistical, Bayesian | Kernel again: seeded, reproducible, testable; plus the live readouts | The framing copy — one sentence at the right moment beats a paragraph |
| Philosophy state machines | The mechanic, the flags, the reveal trigger, the achievement plumbing | **The writing.** This is the surface, and the surface is yours |
| Shaders (reaction-diffusion, illusions) | GLSL plus a graceful fallback path for weak GPUs | Art direction, palette, taste |
| Statistics and trackers | Collection, storage, the plot, the achievement | Which number is worth a player's attention |

**The doctrinal note that ties this to everything above:** anything with
*state* — chaos, quantum, evolution, statistics — belongs in the **kernel**,
not in the engine layer. Determinism makes it testable, testability makes it
parity-checked, and parity makes it portable to all twenty-eight grafts for
free. A chaos demon written into `GameScene.js` is a stunt; the same demon
written into `kernel.c` is a stunt that survives the port to Bevy.

### Anti-patterns (stunts)

- **The lecture with a game attached.** Door two only. If the mechanic
  doesn't work for someone who has never heard the term, it isn't a
  mechanic yet.
- **The costume.** Swap the concept for a different one and nothing in the
  code changes: that's a name, not a stunt.
- **The unplayable proof.** Correct, complete, rigorous, and nobody
  finished it. A jam is judged in four minutes.
- **The deadline eater.** Any stunt not built as a bolt-on will, at hour
  sixty, be either the reason you shipped late or the thing you tore out
  in a panic and broke the build removing.
- **The invisible flex.** One hint in-game, one line in the devlog. Two
  breadcrumbs — no more, or you're explaining the joke; no fewer, or
  you've hidden it perfectly.
- **The pop-science error.** The audience that would most enjoy the joke is
  precisely the audience that will catch the mistake. Get the physics
  right, or say plainly that it's a caricature. "Simulated, not simulated
  accurately" is a fine sentence and an honest one.
- **The overclaim.** Never imply real quantum hardware, real evolution, or
  real proof where there is simulation. The honesty *is* part of the
  edutainment; the reveal that it's a caricature done right is more
  charming than the pretence ever was.

---

## Master checklist: "is this graft healthy?"

- [ ] Trunk untouched: parity battery green, exporter one-command, bounce unforked
- [ ] Kernel landing mechanism named in the graft's mapping doc, fallback named
- [ ] Ten-seed spot-check harness passes in the graft's own runtime
- [ ] Data arrived via the exporter's emitter, native format, no hand transcription
- [ ] Coordinate convention declared in line one of the mapping doc (Defold: Y-UP, say it twice)
- [ ] itch lane tested in a private draft (headers/compression/licensing per chapter)
- [ ] Web root still ships beside the graft; itch page labels the paths
- [ ] Fidelity matrix columns updated (plus `DEMAKE:` / `INPUT:` annotations where earned)
- [ ] Ledger line `[GAME-BRIDGE vX.YY-GRAFT-<ENGINE>]` landed this interaction
- [ ] If a user #2 track exists: Synthesis Report shipped, KEPT list non-empty
- [ ] Delivery note: version statement, per-language counts, honest caveats

---

## Anti-patterns (multi-engine)

1. **Porting the Canvas, not the bounce.** Every graft that starts from
   the monolith re-runs the archaeology and re-finds the lies, slower.
2. **The helpful hand-port.** "I'll just quickly rewrite the kernel in
   GDScript/C#/GML" — the drift always arrives, always in the economy,
   always discovered by a player.
3. **Forking the exporter** "just for this engine." Emitters are additive;
   forks are how five games slowly stop being the same game.
4. **Promising an engine's web export before testing its itch landmine.**
   Godot's headers, Unity's compression, GameMaker's license tier — each
   has ended a jam entry the night before deadline.
5. **Treating PICO-8/Playdate constraints as porting bugs.** They are the
   design brief. Distill; annotate; keep the surviving numbers exact.
6. **Ignoring Defold's Y-up because "it's 2D."** Twice per project
   minimum, historically.
7. **Letting a graft's input scheme grow outside the shared contract.**
   Eight engines, one input contract each, or the retrench lesson dies.
8. **Shipping the graft instead of beside the root.** The web static build
   is the root. Roots do not get replaced by branches.

---

## Field notes

- **2026-07-21 (unorthodox methods, v13.35):** The show-off chapter, kept
  honest by the **two-doors rule** — a stunt must work for the player who's
  never heard of Landauer *and* for the one who has, or it's a lecture with
  a game attached. Fifty stunts across nine departments, every one chosen
  by the load-bearing test: remove the idea and the mechanic breaks, or it
  was only ever a costume. The chapter's best find wasn't invented, it was
  noticed — a game with seventy-two named demons already has open slots for
  Maxwell's, Laplace's, Descartes', Socrates' and Darwin's, and taking them
  costs no new content, only a second reading of content that exists. The
  doctrinal tie-back: anything with state — chaos, quantum, evolution,
  statistics — goes in the **kernel**, where determinism makes it testable,
  testability makes it parity-checked, and parity ports it free to all
  twenty-eight grafts.
- **2026-07-21 (tool belt added, v13.34):** The missing seam. Volumes one
  through three all assumed assets simply existed; this chapter says where
  they come from and who is allowed to touch them. Its centre is the fourth
  clause — **the tool wins format** — and its most practical page is the
  trigger→offer table, which turns "the AI could help with art tooling"
  into fourteen specific sentences a runner can say at the exact moment the
  evidence appears. Two findings from the field worth the ink: ACTION GAME
  MAKER is **Godot underneath**, so an entire genre kit inherits chapter
  one; and the Shoot 'Em Up Kit has been in Early Access since 2015 on a
  four-week estimate, which is now this document's standard unit of
  roadmap optimism. The kit-as-oracle trick (steal defaults, not builds)
  is the part most likely to earn its keep on the next shmup.
- **2026-07-21 (second edition — twenty rivals added):** Written after the
  72 Demons arc proved the trunk twice more (missile silk, then horde
  silk), and on the observation that the UE5 subsystems we built are plain
  portable C++ — SoA pools, fixed accumulators, hash grids — which makes
  the entire C++ heavyweight family a near-free graft. Two doctrinal
  additions outrank the chapter count: the **kernel-landing matrix**
  (six mechanisms, one law — parity or it doesn't ship) and **how to read
  a strange engine in an hour**, which is the generator function for every
  chapter above. Bevy promoted from the bench. Liveness warnings are
  deliberate: this document ages, architecture doesn't.
- **2026-07-20 (relay + synthesis added):** The multi-AI relay and the
  two-track synthesis doctrine written in — the latter straight from the
  field's own phrasing ("I was having fun in Godot's UI… fill the gaps").
  The three-way rule (trunk wins numbers, human wins surface, engine wins
  idioms) is the volume's real center of gravity; everything else is
  logistics around it.
- **2026-07-20 (volume authored):** Written ahead of need, generalizing
  the VHG arc while the scars are fresh. The Phaser bounce earned its
  promotion from technique to thesis the moment the UE5 module went up in
  a day — every graft chapter above is a bet that the same trunk pays the
  same way eight more times. Next jam that names an engine: run its
  chapter, then append the field note that proves or amends it.
---

## Generative asset & edutainment toolchain (pointer)

Art, diagrams, and science visuals are made **from code** (the generative pipeline
these games are judged on). Before generating assets or `pip install`-ing, read the
**Python asset/edutainment libraries** section of `TOOLCHAIN_REGISTRY.md` — the
single source of truth. Resident set: `numpy`, `pillow`, `scipy`, `matplotlib`,
`sympy`, `networkx`, `opensimplex`, `svgwrite`, `imageio` (each with its core +
edutainment "extra use"). Reference generator: `Token Jam 5-31-2026/tools/gen_assets.py`
(Pillow+numpy → `live/assets/gen/*.png`).

**⚠ Run Python via the PowerShell tool, not git-bash** — the Store-Python alias
returns silent exit-127 in bash. Always set `PYTHONUTF8=1`. Full gotcha in the registry.

- **2026-08-12 — polyitch (extra languages, still a browser zip).**
  UE5 does not export HTML5. To impress jam runners with Rust / Zig / Go /
  AssemblyScript / Python / clang kernels *without* replacing the JS client,
  use `D:\DPS Polyglot UE5 Tool\polyitch` (`tools\polyitch.ps1`). Doctrine
  and graft rules: `POLYGLOT_ITCH_PLAYBOOK.md` on both landing pads.

- **2026-08-12 — go-polyglot standing rules (Rider of the Nine Planes).**
  Douglas: every "go polyglot" / "fully showcase the languages" ask is
  additive. Each language does a real job (not a decorative add). JS twin
  for every export. Do not break an existing kernel ABI. If polyitch
  breaks the page, fix the tool. HOW THIS WAS MADE (last in the deck) may
  name languages by job; title/story stay in-fiction. Full doctrine:
  `POLYGLOT_ITCH_PLAYBOOK.md` §Standing rules.

- **2026-08-12 — itch HTML zip just works (every go-polyglot).**
  Douglas: after a polyglot graft the usual itch HTML zip must still
  Play in a browser. Glue fetches Wasm via `import.meta.url` (page-
  relative `pkg-clang/…` 404s on itch). Version = `0.01 × magnitude`,
  same title-screen spot as before the graft. Ship itch **and** FULL,
  keep-forever. Doctrine: `POLYGLOT_ITCH_PLAYBOOK` §Itch HTML zip just works.

- **2026-08-12 — playbook and tool grow together (every polyitch stumble).**
  Douglas: each time polyitch hits a problem, fix the *tool* and append
  a dated field note to `POLYGLOT_ITCH_PLAYBOOK` in the same sitting.
  Sync landing pads. Do not leave a game-only workaround. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §The playbook and the tool grow together.

- **2026-08-12 — installs stay on D: (C: was reclaimed).**
  Douglas: C: space was restored on purpose. When tweaking polyitch *or
  any other needed tool*, new compilers / workloads / SDKs unpack under
  `D:\toolchains`. Probe `TOOLCHAIN_REGISTRY.md` first. Do not spend
  reclaimed C: on a default winget / emsdk / VS install.

- **2026-08-12 — obviously no brand-new ~50 GB on C:.**
  Douglas: C: was reclaimed on purpose. Do not install a new UE / emsdk /
  VS / wasm-tools / any ~50 GB tree onto C:. That upsets the balance we
  just achieved and it upsets the user. Large = `D:\toolchains` or ask.

- **2026-08-12 — line-count block, every DPS game.**
  Douglas: the per-language table + grand total at the top of the main
  MD (`ROADMAP.md`) is house convention, not one title. Same markers,
  same spot. A go-polyglot adds a row for every extra language.
  `tools/linecount.py` owns the block. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §Line count.

- **2026-08-12 — first go-polyglot version jump is large.**
  Douglas: still `0.01 × magnitude`, but a first polyglot is
  +0.08–0.15 (cross-cutting / foundational), not a UE5-only or
  one-language +0.01. Modestly impressive. Later polyglot polish
  can be small. Doctrine: `POLYGLOT_ITCH_PLAYBOOK` §Versioning a go-polyglot.

- **2026-08-12 — first go-polyglot jump: do it and say so.**
  Douglas: first polyglot is +0.08–0.15, modestly impressive. Also
  *write* the arithmetic in the ROADMAP log and name the increment.
  A silent VERSION change is not a ship. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §Versioning a go-polyglot.

- **2026-08-12 — three zip designations, third only when needed.**
  `-itch.zip` = lean HTML playable. `_FULL.zip` = source-included HTML
  (≤ ~1000). `_ARCHIVE_FULL.zip` = in-excess dumps, not Kind=HTML.
  If FULL already holds the complete tree, ship two zips. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §Itch HTML zip just works.

- **2026-08-12 — peristaltic loop (JS front-foot, then a sweep).**
  Douglas: after a game is polyglot, new features still land in JS first
  — casual chat, agent writing in tandem. Then a fresh sweep looks for
  targets of opportunity; those distillates go in the flashy languages
  on the new version. JS twins stay. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §The peristaltic loop.

- **2026-08-12 — we talk in JS because the frame is a web game.**
  Douglas: JS is the chat / front-foot language *because* the shipping
  frame is a browser zip. Exception: the jam says no web game, it has
  to be an EXE — then the front-foot is the native trunk. Do not invent
  a JS client to keep the loop. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §The peristaltic loop.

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

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked. Before that trim, `polyitch -opus` writes the played twin: Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe, masters kept. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.

## Hull livery and running lights: every ship, station and platform (any DPS space game) — 2026-09-26

**The rule, in one line.** A running light sits ON the body, never in space.
All hull lettering (the formal name, the prefix, the registry) is laid ON the
hull surface and conforms to it, never as a flat card floating beside it.
This applies to every model of every faction, including models not yet written.

**Why this exists.** On FOTF (v26.51) an exhaustive audit of **793 capital
types** found hundreds of lights and plates adrift. Lights had been placed at
bounding-box corners or fixed coordinates, and registry plates as cards on
the box faces plus an outward offset. On any hull that is not a box, both
float.

**Livery styles (take the SPIRIT of classic starship livery; never copy a
franchise's marks).** A fleet paints its names in more than one way, and
the style is part of each class's character:
- **flat:** straight lettering pressed onto the hull. It still reads as a
  straight line across a curved saucer. Examples: a name across the saucer
  top near the bridge, or a registry across a flank.
- **arc:** lettering that follows a circle, each letter turning with the
  curve, laid onto a saucer's dome. Example: a registry or name curving
  around the rim.
- **band:** lettering wrapped around a cylinder's circumference, on hubs,
  drums and engineering hulls.
- **Mix them by class.** FOTF's Humans: most classes carry the registry flat
  forward of the bridge and the name arcing along the aft rim, while the
  "refit" classes arc the registry around the forward rim with the name flat
  aft. Cruisers also carry the registry on each outboard nacelle flank.
- **Orientation:** lettering reads correctly bow-up from above. On forward
  arcs the letter tops point to the rim; on aft arcs, to the centre.

**How to build it (FOTF reference: `live/hull-conform.js`)**
1. **Conform by snapping.** A lettering strip is a fine grid in the style's
   shape. Every vertex is dropped onto the hull along the surface normal
   (raycast), so the letters follow the dome, flank or drum exactly.
2. **Never bridge.** Draw only quads whose four corners landed on hull at
   continuous depths. Where a strip would cross a gap between hull parts,
   search nearby placements and smaller sizes for a continuous patch. If none
   exists, **omit that plate: no lettering beats floating lettering.** Thin
   rails and gappy trusses get no lettering; put the name on a solid drum
   instead.
3. **Seat every light.** Raycast toward the model's centre, then from outside
   along the dominant axis. If both miss (a light on the axis of a split
   hull), use the nearest hull vertex, offset along its surface normal.
4. **Cache** snapped layouts per model + placement, so each ship's own name
   is only a new texture (no raycasting per spawn).
5. **Mark them:** `userData.runLight` (meshes) or `userData.__runLights`
   (Points); `userData.hullText` for lettering. Builders call the shared
   utility on finish, and never hand-place a light or a plate at coordinates.
6. **Prototypes: conform synchronously, before cloning.** If a model is built once and cloned per ship, deferred work lands on the prototype after the clones were copied, and every clone keeps the old floating positions (FOTF v26.51: 14 capital types failed this way). Seat a prototype's lights before it is cloned (cheap, once per type); defer only per-instance work (a ship's own name and registry), 4 ms per frame, with lights hidden until seated. FOTF cold capital build: 3.5 ms median, 13 ms worst.

**The gate (new models conform automatically, or the ship fails)**
- `hullAudit(root)` measures every light and every drawn lettering vertex's
  distance to the hull, as a fraction of model size. The limit is 1%.
- **Smoke:** a per-faction sample of capitals and stations, on every ship.
- **Exhaustive probe** (FOTF `tools/probe_hull_conform.js`): every capital type
  of every faction, built, named, registered and dressed exactly as the game
  does. Run it whenever model builders change. FOTF: 793 types, about 5 minutes.

## Shared Gemini production relay

Use the production-wide D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md with this project's own engine, assets and shipping rules. Gemini is free to contribute synthesis, original art, coding, probes and documentation wherever the current host supports them; overlapping strengths across Gemini, Astra, Claude and Grok are welcome. Check runtime consumers and build receipts, and honor the active host's real filesystem and approval boundary.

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

## THE REALITY CHECK (see POLYASSET_PLAYBOOK §The reality check)

Any project with more than one setting — several eras, several planes, a hub and
theatres — must declare where and when each prop, backdrop and character belongs,
**with a sentence saying why**, and must enforce it in two lanes: one over the
rule table, one over the live built artefact.

This is specifically an LLM-assisted failure mode: a model adding a new prop is
working on the thing in front of it and has no way to notice that a file three
directories away now contradicts it. Anjin Bay shipped eighty versions with its
1946 opening standing in 1600 Japan. Keep the broken scene as a fixture forever.

`polyasset realitycheck --path <game>` scaffolds it.

### The exception: authored jumble

A jam brief sometimes says, in so many words, **be weird**. Anachronism is then
the deliverable, not the defect — and a checker that cannot tell an authored
anachronism from an accidental one is worse than no checker at all, because it
either blocks the good one or gets switched off. A switched-off checker is
exactly how the original conflation survived eighty versions.

So the rule is not *no anachronism*. The rule is **no UNSIGNED anachronism**.
Two ways to sign one:

* **MODE.** If the whole game is meant to be a jumble, set the rule table's
  `MODE` to `'jumble'`. The check still runs and still names every collision,
  but the lanes print them as a *manifest of intentional weirdness* rather than
  failing the release. You still get to see the torii on the Tagus — you just
  chose it, and you can see the list of what you chose.
* **DELIBERATE.** If the game is otherwise coherent and ONE thing is meant to be
  wrong — a vision, a bleed, a haunting, one glorious brief-mandated gag —
  declare that exact combination in the `DELIBERATE` list with a reason.
  Anything not on the list is still a bug.

The reason field is not decoration. An exemption without one is
indistinguishable from the bug it exempts, six months later.

---


**Sneaky legacy for future you, volume three.**
Volume one (`WEB_TO_UE5_MODERNIZATION_PLAYBOOK`) births the dual path.
Volume two (`REMASTERING_PLAYBOOK`) deepens it — kernel, exporter, the
Phaser bounce, the mobile retrench. THIS volume answers the question that
comes next, usually at 2 a.m. when a jam page says something alarming like
"must run on a fantasy console": **once the Phaser testbed exists, how does
the remaster go to Godot, Unity, GameMaker, and the six other strange
harbors an itch jam can name?**

**Second edition (2026-07-21, v13.33):** eight chapters became
twenty-eight. The original eight are the engines jam pages actually name;
the twenty added in *The wider field* are the rival-class engines they name
when the organiser is showing off, when a client has a house engine, or when
you want a perk none of the common three will sell you. **v13.34** adds
*The tool belt* — the asset seam: what a runner should offer, what it can do
unattended inside Aseprite, Tiled, LDtk and Blender, what Steam's genre kits
are actually good for, and the protocol that keeps a human's masters safe
from a helpful machine. **v13.37** proves the skeleton is *derivable* (a generator reproduces an editor-made project 7/7) and **v13.36** adds *the sandbox handoff* (send identity, not installation) and **v13.35** adds *Unorthodox methods* — your own
binary formats, polyglot files, and fifty jam stunts built so that the
technique and the idea it teaches are the same object.

Forged on the **Vampire Hunter Galactica** arc (Canvas → kernel → Phaser →
UE 5.4 → mobile retrench, v13.10–v13.30), field-tested twice more on
**March of the 72 Demons II** (kernel → missile silk → horde silk, v3.30–
v3.41), generalized here before the next jam demands it. © 2026 Douglas P. Stoothoff · **Philosophy: one trunk, many
grafts; the web static build is the root that never stops shipping.**

| Quick jumps | |
|-------------|--|
| The whole idea | [Trunk and graft](#trunk-and-graft-the-phaser-testbed-thesis) |
| Which engine when | [Choosing the graft](#choosing-the-graft) |
| Stated once, used everywhere | [Universal invariants](#universal-invariants-the-trunk) |
| Godot | [Graft: Godot 4](#graft-godot-4) |
| Unity | [Graft: Unity](#graft-unity) |
| GameMaker | [Graft: GameMaker](#graft-gamemaker) |
| Fantasy consoles | [Graft: PICO-8 (the demake)](#graft-pico-8-the-demake) |
| LÖVE | [Graft: LÖVE-Love2D](#graft-löve-love2d) |
| Defold | [Graft: Defold](#graft-defold) |
| Playdate | [Graft: Playdate](#graft-playdate) |
| MonoGame | [Graft: MonoGame-FNA](#graft-monogame-fna) |
| **The other twenty** | [The wider field](#the-wider-field-twenty-rivals-less-travelled) |
| How the C arrives, per engine | [The kernel-landing matrix](#the-kernel-landing-matrix) |
| .NET rivals | [Flax](#graft-flax-engine) · [Stride](#graft-stride) · [NeoAxis](#graft-neoaxis-engine) · [Evergine](#graft-evergine) |
| C++ heavyweights | [O3DE](#graft-o3de-open-3d-engine) · [CryEngine](#graft-cryengine) · [Unigine](#graft-unigine) · [Esenthel](#graft-esenthel-engine) · [rbfx](#graft-rbfx-rebel-fork-framework) · [Wicked](#graft-wicked-engine) |
| Rust natives | [Bevy](#graft-bevy) · [Fyrox](#graft-fyrox) |
| Managed veterans | [Panda3D](#graft-panda3d) · [jMonkeyEngine](#graft-jmonkeyengine) · [Torque3D](#graft-torque3d) |
| Web-native rivals | [PlayCanvas](#graft-playcanvas) · [Babylon.js](#graft-babylonjs) · [Cocos Creator](#graft-cocos-creator) |
| Haxe branch | [Heaps.io](#graft-heapsio) · [Armory3D](#graft-armory3d) |
| Anything not in here | [How to read a strange engine in an hour](#how-to-read-a-strange-engine-in-an-hour) |
| Everything else | [The bench](#the-bench) |
| Touch, per engine | [Mobile retrench across engines](#mobile-retrench-across-engines) |
| Handing off between AIs | [The relay: multi-AI handoff breadcrumbs](#the-relay-multi-ai-handoff-breadcrumbs) |
| Your Godot stumbling + my graft | [Two-track synthesis](#two-track-synthesis-when-the-user-is-also-porting) |
| Aseprite, Tiled, Blender, DAWs | [The tool belt](#the-tool-belt-human-hands-machine-hands-and-the-handoff) |
| What the runner should offer you | [Lead-ins the AI should offer](#lead-ins-the-ai-should-offer-trigger--offer) |
| What the runner can do unattended | [Lead-ins the AI can implement](#lead-ins-the-ai-can-implement-the-machine-surface) |
| Steam's genre kits | [The Steam kits](#the-steam-kits) |
| Who owns which file | [The handoff protocol](#the-handoff-protocol) |
| Binary formats, polyglots, 50 stunts | [Unorthodox methods](#unorthodox-methods-formats-conversions-and-fifty-stunts-worth-the-jam) |
| The stunt list itself | [The fifty](#the-fifty) |
| Five of the 72, reconsidered | [The worked example](#the-worked-example-seventy-two-slots-already-open) |

---

## Vite web trunk (shared before every native graft)

If the source game has a JavaScript browser client, keep that client as the web trunk and use Vite for local development and production emission. Build to a static `dist/` tree before any Godot, Unity, UE5, desktop, polyitch, or polyasset graft. Vite's output is a packaging layer, not a second engine and not a replacement for the playable web root.

The trunk contract is `index.html` at the build root, relative archive-safe asset URLs (use `base: './'` where appropriate), an offline production check, and a forward-slash ZIP. Native grafts consume the same authored data and stable IDs; they do not depend on the Vite dev server. Optional Wasm and house-format assets remain additive with JS/twin fallbacks.

---

## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Recover the latest evidenced checkpoint, preserve local additions, and finish a verified increment with an executable handoff.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.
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

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.

<!-- DPS:FAB-PLUGIN:2026-10-28 -->
## Fab plugin and UBT (pointer) — 2026-10-28
For the Unreal graft. If UBT fails with a RulesError naming a Fab module (first seen as `FabToolset`, after a launcher update to UE 5.8 on 2026-10-28), switch Fab off in that project's `.uproject` (`"Plugins": [{ "Name": "Fab", "Enabled": false }]`) and log it. At every later UBT pass, try it back on, and keep it on if UBT passes. Ask the user (Douglas) first when the project uses Fab content, when the fix would touch the engine install every project shares, when it would change a shipped artifact, or when it would go across a batch of projects. Full rule: TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK §Fab switched off for UBT, and when to switch it back on.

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

