# Polyglot Itch Playbook — extra languages in a browser zip

**v1.2 · 2026-08-12 · born from the rustitch / hybriditch / polyitch sidebar
thread (`D:\DPS Polyglot UE5 Tool\EMSCRIPTEN FOR RUST BUT NOT REALLY.txt`);
standing rules refined on Rider of the Nine Planes; peristaltic loop
enshrined the same day (JS because the frame is a web game; EXE-only
jams are the exception).**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only. The itch zip is
still a web browser game.**

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\POLYGLOT_ITCH_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\POLYGLOT_ITCH_PLAYBOOK.md`
`D:\DPS Polyglot UE5 Tool\POLYGLOT_ITCH_PLAYBOOK.md`
Game copies: `<game>/_playbooks/POLYGLOT_ITCH_PLAYBOOK.md`

Related: `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` · `REMASTERING_PLAYBOOK` ·
`MULTI_ENGINE_REMASTER_PLAYBOOK` · `NATIVE_WASM_3D_PLAYBOOK` ·
`TOOLCHAIN_REGISTRY.md` · `SPLASH_AND_CREDITS_PLAYBOOK` ·
`AGENTIC_SESSION_HYGIENE_PLAYBOOK`
· `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)
· `STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` (Steam may carry extra-language wasm the itch zip omits; job still required)
· `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` · `CONFORMING_TO_VALVE_PLAYBOOK`

Tool: `D:\DPS Polyglot UE5 Tool\polyitch` · launcher `tools\polyitch.ps1`

**Agents (Claude Code, Grok Build, Aura, Codex, Cursor, any other game LLM):**
read **§Standing rules**, **§The peristaltic loop**, and **§The "go polyglot"
toggle** before you write a line of extra-language code. Do not invent a
new architecture.

---




## 2026-10-06 — Wording Well 2.40 / polyitch 0.1.26

`tandem` hard-coded `desktop/main.js`, so a game whose package.json says `"type": "module"` and `"main": "desktop/main.cjs"` read as having no Electron wrap; it also required the literal `index.html`, calling a wrap that serves `live/` on a privileged scheme a fork, and it looked for the kernel include in `<root>/Source` while DPS games keep the UE project in `ue5/`. Its JSON also carried `\\?\` verbatim paths. The entry now comes from package.json `main` (then `desktop/main.{js,cjs,mjs}`), a loader over the `live/` directory counts, Source/ is read beside the .uproject, and reported paths are clean. On Wording Well, tandem now reports UBT kernel true and Electron true with no notes, after the game's first UBT build of `ue5/WordingWell` (which includes `c/ww_kernel.c` in place). Three regressions; all 67 unit, three compiler and one pipeline tests pass. The game adds Rust `thorn_back`/`keen_drain` (18 exports, 1,090 bytes), Grain `tier` and Odin `stone_fall`, each adopted only after full JS parity.

## THE THOUSAND-FILE CAP — pack, do not cut

**itch.io caps an HTML5 upload at 1000 FILES.** Not megabytes: files. A project
that keeps multiplying its asset corpus — and these projects do, because the
brief keeps asking for more — will hit it, and it will hit it at PACKAGING time,
which is the worst moment to discover a structural problem.

Anjin Bay v1.90 hit it at **1,566**: 980 rasters, 220 heightfields, and the house
formats. The instinct is to generate fewer assets. **That is the wrong answer.**
Stop paying a file per asset instead:

* **Strips, not atlases, for anything that TILES.** Every weathering state of a
  material, and every hour of a sky, ships as one horizontal strip and is sliced
  apart at load into its own canvas. It must be a strip and not an atlas because
  a repeat wrap on an atlased region wraps the *whole atlas* — a sliced cell
  copied into its own canvas stays a genuinely independent tileable image. One
  file and one request instead of eight. 980 authored surfaces became 344 files.
* **Atlases are still right for anything that does NOT tile** — icons, portraits,
  mon, plates, UI. Use `polyasset consolidate --pack --atlas`.
* **Pair files where a format allows it.** A per-site `.json` beside a per-site
  `.bin` doubles a heightfield set for no reason.
* **Count before you ship, not at the end.** `find dist -type f | wc -l` is a
  one-line tripwire and it belongs in the verify chain, not in the packaging
  step where it is already too late to be cheap.

### The bug that hides under the cap

Investigating the count turned up the worse problem: **almost none of the new
rasters were being fetched by anything.** Authored-but-not-delivered, in the
asset corpus itself — the same defect that eats systems, eating assets.

So when a generated corpus grows, ask the second question immediately: *what
fetches this?* If the answer is nothing, the file count is not the problem, it
is the symptom. Wire it, and add a lane that fails the release when a generated
asset family has no consumer.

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

## 🔭 WATCH FOR BREAKTHROUGHS IN OBNOXIOUSLY HARD LANGUAGES

**Standing instruction, 2026-08-13.** Malbolge is the flagship, but the rule is
about the whole CLASS: **languages that are obnoxiously hard on purpose.**

Every time polyitch touches one — and periodically even when it does not — **go
and look for what has happened since**, rather than relying on what the
assisting model happens to remember. **Not just now: in future, as a habit.**

**Why this rule exists, stated plainly:** an LLM's knowledge has a cutoff, and
Malbolge is a field where a single person's project can move the whole state of
the art overnight. The gap between "what the model recalls" and "what is true
this month" is exactly where a breakthrough hides. **Assume the internet knows
something you do not.**

### What to actually look for

- **A new assembler or compiler.** The single highest-value development. Anyone
  publishing a better "higher-level language → valid Malbolge" path moves us
  several rungs up the ladder at once.
- **A new general technique** for gaining control of the machine — successors
  to the published cryptanalysis.
- **Anything running non-trivially in Malbolge.** A LISP interpreter was the
  bar as of this writing; if that bar has moved, our ladder should move with it.
- **Malbolge variants** (Unshackled and its descendants) where a technique
  transfers back to base Malbolge.
- **AI-assisted results specifically.** As of 2026-08-13 there is no evidence
  language models write Malbolge usefully — it is adversarial to exactly what
  they are good at. **If that has changed, it changes this whole section**, and
  it is the first thing to check.

### How to use what you find

1. **Attribute it.** Name the person and the artefact in the header of whatever
   we build, and in the game's splash page. This project uses other people's
   solved problems and says so.
2. **Verify the licence per artefact**, never by assuming the culture is
   permissive. Where it cannot be established, **implement from the published
   DESCRIPTION rather than copying the code**, and record that choice.
3. **Re-date the roadmap's confidence table.** Every attribution there carries
   a confidence mark; a check that confirms or corrects one is real work and
   should be recorded as such.
4. **Move the ladder.** If a rung became easy, take it. If a new rung appeared
   above the top of the ladder, add it.

### WHEN YOU FIND ONE: BRING IT AS A SURPRISE

**This is the point of the whole rule.** A breakthrough found is not a chore to
log — it is **a present to hand the user**:

> *"Someone cracked X since we last looked. We can add it to polyitch now."*

Say it that way, unprompted, the moment it is true. The watch exists so that a
capability arrives as **good news with a plan attached**, not as a research
task the user has to commission. Lead with what it unlocks, name who did the
work, and say what it would take — a weekend, a rung, a whole ladder.

**And if the answer is that nothing has changed, say that too, briefly.** A
watch that only ever reports good news is a watch nobody can trust the silence
of.

### THE WATCHLIST — the class, not just the flagship

These are the languages where somebody else's breakthrough is worth the most to
us, because in each the difficulty IS the point. Ranked by what a breakthrough
would buy this project:

| Language | Why it is obnoxious | What a breakthrough would unlock |
|---|---|---|
| **Malbolge** | self-encrypting, address-dependent semantics, designed to be unprogrammable | everything on the ladder above |
| **Malbolge Unshackled** | the unbounded variant — properly Turing-complete and therefore properly worse | real computation, not just output |
| **Piet** | programs ARE bitmap images; control flow is colour transitions | **perfect fit for the VISUAL RULE — a Piet program is already a picture.** Arguably the single best candidate in this table for this project |
| **Hexagony** | hexagonal grid, six memory edges, wrapping execution | genuinely novel visualisation |
| **Unlambda** | pure combinators, no variables, call/cc | a functional brag beside Grain's |
| **Fractran** | a program is a list of fractions; execution is multiplication | tiny programs, enormous behaviour — a beautiful splash |
| **INTERCAL** | `COME FROM`, and a compiler that rejects code for being insufficiently polite | comedy, and it is genuinely period-appropriate for a game about a Guild |
| **Whitespace** | only spaces, tabs, newlines are significant | a source listing that appears blank is its own joke |
| **Befunge / Brainfuck** | *not* on this list — both are well-solved and easy to target | — |

**Piet deserves special notice**, because it satisfies the visual rule *by
construction*: a Piet program is a PNG, so shipping one means shipping an image
that is simultaneously art and executable. If any language in this table is
picked up before Malbolge is finished, it should probably be that one.

**The same instinct applies to every ordinary language in the tool** —
toolchains move, targets change, and a flag that was required last year may be
gone. But the hard languages are where it matters most, because their
difficulty is the entire product, and therefore where somebody else's solved
problem is worth the most to us.

## 👁 THE VISUAL RULE — A GRAFT MUST BE SEEN TO COUNT

**Doctrine, 2026-08-13, prompted by Malbolge.**

> **A grafted language that does its work somewhere invisible has not earned
> its place.** If a player cannot SEE the thing the language did, the graft is
> indistinguishable from no graft — and, worse, indistinguishable from a claim
> that was never true.

This began as a rule about Malbolge specifically: it must not end up as an
obscure corner of a database or a checksum nobody looks at. But it generalises,
and it should:

- **Malbolge** — must drive something ON SCREEN. The best candidate is the
  self-modifying memory visualiser, because Malbolge encrypts each instruction
  after executing it and therefore **visibly eats itself as it runs** — an
  artefact no other language in this tool can produce.
- **Every other graft** — should be traceable to something the player can point
  at. Rust's Assay Office prints certificates; Odin's Chancery has a column in
  the standings; D's Roll of Arms draws the banners; Grain's Code decides
  whether a deed broke a stricture and says so in the log.

**The test to apply before adding a language:** *what will a player SEE that
they would not have seen otherwise?* If the honest answer is "nothing, but the
numbers are computed more elegantly", the graft is not wrong — but it is not
finished either, and the roadmap should carry the visible half as an open item
rather than quietly calling it done.

**This is the same instinct as the citation gate**, applied one layer out. The
gate asks *can you name the trick?* The visual rule asks *can you point at the
result?* A language that passes the first and fails the second is a language
whose contribution nobody will ever believe.

## ⚖ THE TWO GATEKEEPERS — ask both questions at once, always

**Doctrine, 2026-08-13.** Nim was blocked by Windows Defender. The right
response was not "work around Defender" and it was also not "shelve Nim" — it
was to notice that **Defender is only the first of two gatekeepers**, and that
we had been about to discover the second one later, painfully, after the work
was already done.

> **THE STANDING QUESTION.** Whenever a candidate language is questionable to
> Defender, immediately ask: **does itch.io dislike it for the same reasons?**
> Assess both gates BEFORE adopting the language — never piecemeal, never one
> and then the other.

They are not unrelated hurdles that happen to both apply. They are **the same
underlying property of the artifact**, read by two different scanners:

| The property | Defender reads it as | itch.io / the browser reads it as |
|---|---|---|
| unsigned bundled compiler binaries | PUA in the toolchain archive | a flagged file inside the uploaded zip |
| a runtime shape malware adopted | generic heuristic detection | the same engines run on upload scanning |
| a self-extracting or packed payload | packer heuristic | refused or quarantined on download |
| an executable that writes executables | dropper behaviour | SmartScreen warning on the player's machine |

**The asymmetry that usually saves us, and must be confirmed rather than
assumed:** we ship **`.wasm`**, not a Windows PE. A `.wasm` is data executed by
the browser's sandbox — it is not scanned as a program, and the heuristics that
flag Nim- or Go-compiled *native* binaries do not apply to it. So a language
whose TOOLCHAIN Defender dislikes can still be perfectly safe to SHIP.

That distinction is the whole reason this checklist exists: **a toolchain
problem is not a shipping problem, and they must be judged separately.**
Rejecting a language because its installer tripped an AV is as wrong as
adopting one without checking what lands in the player's download.

### THE CHECKLIST — run all five before adopting any language

1. **Toolchain gate.** Does the compiler install without tripping Defender?
   If not: is there a *source bootstrap* (the honest fix), or does it need a
   scoped exclusion (**the user's decision, never the agent's**)?
2. **Artifact gate.** What actually lands in `-itch.zip`? If it is only
   `.wasm` + `.js`, the AV question is very likely moot — **confirm it, do not
   assume it.**
3. **The FULL and ARCHIVE_FULL zips.** These carry *source and compiler dumps*.
   If the language's build litters `.exe`, `.dll`, `.pdb` or packed
   intermediates into the tree, **those ride along into an upload** and are
   exactly what an upload scanner objects to. Check what the build leaves
   behind, and exclude it from the zip if it is not needed.
4. **The player's download path.** A browser download that trips SmartScreen is
   a player who never plays. This applies to `_FULL.zip` and
   `_ARCHIVE_FULL.zip` as much as to the playable build.
5. **The honest fallback.** If a gate genuinely cannot be cleared without
   weakening a security control, **the language does not get adopted this
   round** — it gets a roadmap entry saying precisely which gate stopped it and
   what would clear it. That is a result, not a failure.

**Never:** disable real-time protection, add a blanket exclusion, or source a
toolchain from an unofficial mirror because the official one was flagged. A
mirror that a scanner likes better is a worse supply chain, not a better one.

**Applied to the current candidates:** Odin cleared both gates on 2026-08-13
(clean install, and it emits nothing but `.wasm`). Nim is stopped at gate 1
only — its wasm output would almost certainly clear gates 2–4, which is why it
stays a live candidate rather than a rejected one. **D (LDC) and Grain are the
recommended next pair precisely because they are expected to clear gate 1
without anyone having to make a security decision.**

## Launcher field note — Windows sandbox invocation

The documented `tools\polyitch.ps1` launcher is authoritative: it prepares the Rust/toolchain PATH and runs the compiled release/debug executable. Do not infer that a missing Bash working-directory launcher is a permission denial. `ENOENT` means the configured host executable was not found. Probe the existing `polyitch\target\release` or `target\debug` binary, or invoke Cargo from the repository root only when a build is explicitly authorized; never rebuild or modify the sibling tool merely to test access.

Polyasset’s analogous Python workaround is package-based (`PYTHONPATH` plus `python -X utf8 -m polyasset`), not direct execution of `__main__.py`. Keep this distinction in field notes so a sandbox path issue does not become a false tool failure.

## Vite web trunk (shared DPS default)

For new or greenfield browser games, use Vite as the local development and production-build layer around the existing JavaScript client. Vite is a build tool, not a replacement for Three.js, Phaser, the static itch shell, or polyitch: keep `index.html` as the browser entry, use relative asset paths, and emit a self-contained `dist/` tree before grafting extra-language modules. `npm run build` is the production proof; `npm run dev` is for local iteration only. Keep the JS client and JS twins authoritative and fail-soft if a polyitch module is absent.

Minimal project contract:

```text
package.json: vite + the existing web runtime
index.html: root entry
src/: authored web client
public/: copied static assets when needed
vite.config.*: only when a project needs explicit base/worker settings
dist/: generated ship tree; never hand-edit
```

Use `base: './'` when the built page must work from an itch HTML zip or a filesystem-relative staging directory. Do not assume a Vite dev-server URL exists on itch. Run polyitch against the authored project, then package the built `dist/` output with `index.html` at archive root and forward-slash entries. Keep `node_modules/`, caches, and compiler outputs out of lean playable zips.

**Vite and polyitch boundary:** Vite bundles the web trunk; polyitch grafts optional Wasm/language modules beside that trunk. Do not let Vite statically import every optional backend, because one missing module can parse-fail the page. Use dynamic imports and `new URL(relativePath, import.meta.url)` for generated Wasm assets.

---

## The one sentence

> **UE5 does not ship a browser build. The itch zip is JavaScript. Extra
> languages (Rust, Zig, Go, AssemblyScript, Python, clang kernels, C via
> emcc) compile to Wasm and ride *inside that same zip* so jam runners see
> more than C / C++ / C# — without ever pretending Unreal exported HTML5.**
>
> **Audio in that zip is Vorbis Ogg, from `polyitch -opus`.** Music and
> SFX both. The Electron exe of the same game plays the Opus twin. Opus
> is not an itch file. Itch already plays Ogg.
>
> **The bin has to be the one you just built.** `-opus` is intercepted
> in `main` before clap. `cargo test --lib` does not rebuild
> `polyitch.exe`, and the stale bin reports `-opus` as an unexpected
> `-o`. Build the bin from `D:\polyitch` (the tree with `src/opusbed.rs`).
> The checkout at `D:\DPS Polyglot UE5 Tool\polyitch` has no such module.
> Do not `cargo test` in the game directory (`target\` lands there). The
> measured pass and the packager rules are `MUSIC_CONVERSION_PLAYBOOK`
> §What the first pass taught.
>
> **We talk and write features in JS because the frame is a web game.**
> That is the default for this house. The exception is a jam that says
> **no web game — it has to be an EXE.** Then the front-foot is the
> native trunk, not JS. See §The peristaltic loop.

The EXE exception is *jam-time* (must ship a native binary). The
*long-term* Electron / Steam wrapper is different: it is floor 3, it
points at the same `live/` folder, and it is not a reason to abandon
the web ship. UE5 stays the parallel native path Douglas already
makes.

**Tandem Windows (0.1.14, Hidden Warmth).** When the jam wants a
downloadable Windows build *and* we still keep the UE5 kernel twin,
do both in the same sitting. `polyitch tandem` names the drift.
Playbook: `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK`. Installed Engine:
`bOverrideBuildEnvironment = true`, never `Unique`. Asset bytes for all three floors are `POLYASSET_PLAYBOOK`
§The three floors. Language bytes stay this playbook.

---

## Standing rules for every "go polyglot" (all future DPS games)

Douglas P. Stoothoff. These are **common to every** "go polyglot" /
"fully showcase the languages" / "polyitch this game" ask. They outrank
convenience. They do not outrank an explicit user deletion order.

### MUST

1. **Additive only.** Add modules, pages, jobs, files. Do not delete the JS
   client, a shipped zip, a kernel ABI, or a working path to make room.
2. **The playable page stays the game.** `live/` or `ItchWeb/` still boots
   offline. Superficial loop, controls, and harness behaviour stay the same.
   New work is *on top*.
3. **Each language does a real job.** Not a decorative `add(1, 1)`. Map the
   language to what it is good at *and* to the game's remaining vision
   (ROADMAP / playbooks / AGENTS). A 20-line Zig `add` is only the fallback
   when doctor finds **no** extra-language sources.
4. **JS twin for every export.** `live/src/polyglot.js` (or this game's
   equivalent) answers if Wasm is late, missing, or throws. The game must
   play identically either way. Same doctrine as the kernel twin in
   `NATIVE_WASM_3D` / `REMASTERING`.
5. **Do not break an existing kernel ABI.** New integers go in a **new**
   `tools/wasm/*_poly_kernel.c` (or similar). Leave `*_kernel.c` and its
   harness alone unless the user asked to change the rules.
6. **If polyitch stumbles, fix the tool *and* this playbook.** Every
   present or future problem using polyitch is a recursive improvement
   of *both*: the CLI/glue/backends *and* this document (and a one-line
   pointer in the sister playbooks). Do not patch only the game and
   walk away. Do not "simplify" by deleting a language or replacing
   `live/`. See §The playbook and the tool grow together.
7. **`doctor` first, then `build --graft`.** Show the summary box. Do not
   open Mixcraft, Unity, or the UE editor for this. **Console over GUI,
   always** — see §Console over GUI.
8. **KEEP-FOREVER.** New zip beside the last one. Never `rm` a prior
   `*-itch.zip` / `*_FULL.zip` / `*_ARCHIVE_FULL.zip`.
9. **The HTML zips just work as Kind=HTML.** `index.html` at the archive
   root, forward slashes. A player clicks Play in a browser. Every extra
   language is fail-soft; the JS client is the game even if a `.wasm` 404s.
   Glue-relative fetches (below) are what make the languages *actually*
   load on itch, not only locally.
   Three designations, third only when it must exist:
   `-itch.zip` = lean playable, source-denuded.
   `_FULL.zip` = same playable + authored source, **≤ ~1000 files**, Kind=HTML.
   `_ARCHIVE_FULL.zip` = the **full blossoming** of the tree (playable +
   source + dumps). **Not bound by the ~1000-file cap.** Not Kind=HTML.
   Emit it only when that complete tree has more files than FULL *and*
   would exceed the cap. If FULL already *is* the blossoming, do not
   bother with the third designation.
10. **Version the way this house always does.** Increment =
    `0.01 × magnitude` of the change set. Put the new number in the
    **same title-screen spot** the pre-polyglot build used (usually
    `VERSION` in `screens.js` / the attract title, drawn as `v{VERSION}`).
    Do not invent a second version on a polyglot badge. Then ship the
    itch zip and the `_FULL` zip from that same `VERSION`, plus
    `_ARCHIVE_FULL` only when FULL cannot hold the complete tree.
    **A first go-polyglot is an abrupt, modestly impressive jump** — not
    a +0.01 "we added a .wasm" bump. Count every extra language and the
    graft as real magnitude (cross-cutting / foundational: typically
    **+0.08 to +0.15**). Single-language or UE5-only work stays on the
    small end of the same scale. Later polyglot polish can be ordinary
    0.01 × items. **Do it and say so:** write the arithmetic in the
    ROADMAP interaction log (`+0.10 = 0.01 × 10`, and that it is a
    go-polyglot increment). Do not only change `VERSION`. See
    §Versioning a go-polyglot.
11. **New installs live on D:.** C: was emptied on purpose. When tweaking
    polyitch — or installing *any* other tool this work needs — unpack
    under `D:\toolchains\<name>` (or `D:\DPS Polyglot UE5 Tool` for the
    packager itself). Probe `TOOLCHAIN_REGISTRY.md` first. Do not
    `winget install` a SDK onto C:. Rustup/LLVM already on C: stay
    there (they reject a copy); everything *new* is D:.
    **Keep C: above 150 GB free.** Measure first. A small default
    install on `C:\Program Files` still counts.
    **Obviously do not put a brand-new ~50 GB anything on C:** (a second
    UE, a full emsdk, a VS workload, a wasm-tools dump). That undoes the
    space we just got back and it upsets the user. If it is large, it
    is D: or it is a conversation. Never a silent C: install.
12. **Line-count block on every DPS game.** Not just this one. The main
    living MD (`ROADMAP.md`, or the game's equivalent) carries a
    per-language table **at the top**, in the same spot, between
    `<!-- LINECOUNT:START -->` and `<!-- LINECOUNT:END -->`. Every
    language that is actually in the tree is a row — including every
    extra language a go-polyglot added (Rust, Zig, Go, AS, C, C++, C#,
    Python, …). Hand-written total, then generated / docs / data, then
    **GRAND TOTAL**. Regenerate every version (`tools/linecount.py` or
    the game's copy). Do not hand-edit the block. Do not move it. See
    §Line count (every DPS game).
13. **Peristaltic after the graft.** The frame is a **web game**, so we
    talk and write new features in **JS first** — casual chat, agent
    writing in tandem (Grok in the PowerShell app, Claude, Aura, whoever
    is in the seat). That JS is the front-foot. Then a **fresh sweep**
    looks for targets of opportunity, and those distillates are written
    in the flashy languages on the new version. JS twins stay. Do not
    halt a feature conversation to rewrite it in Zig first.
    **Exception:** the jam says **no web game, it has to be an EXE.**
    Then the front-foot is the native trunk (UE5 C++/C#, desktop
    build), not JS. See §The peristaltic loop.

### NEVER

- Replace `live/` or `ItchWeb/` with Bevy / Pixel Streaming / a new HTML shell
- Compile UE `Source/*.cpp` with emcc (that is UBT's job)
- Static-`import` every language's JS in one glue file (one missing file
  parse-fails the page — that is subtractive)
- Let one backend failure abort the other backends (except when it is the
  only backend)
- Put "compiled from Rust+Zig+Go" on the **title, story, Library, or HUD**
- Invent `C:\Users\…\dev\emsdk` — compilers are in `TOOLCHAIN_REGISTRY.md`
- Touch the original highest-version harness to "make polyglot work"
- Install a new compiler, workload, or SDK onto **C:** because it is
  "easier" or because C: now has free space. That space was reclaimed.
  Burden stays on **D:**.
- Drop a brand-new ~50 GB tree on C: (UE, emsdk, VS, wasm-tools, or
  "I'll just winget it"). That upsets the balance we just achieved
  and it upsets the user. Large = D: or ask.
- Invent a JS web client because "the playbook says talk in JS" when
  the jam **forbade web games** and required an EXE. The frame is
  what chooses the front-foot. See §The peristaltic loop.

### Fail-soft glue (tool vision — do not regress)

`polyitch_glue.js` MUST:

- load each module in its own `try/catch`
- use **dynamic** `import()` for rust / cpp / csharp / python JS
- load TinyGo `wasm_exec.js` as a **classic script**, not an ES import
- always set `window.polyitch` (empty `{ modules: {} }` on total failure)
- keep `console.log('[polyitch] loading modules:', [ ... ])` valid JS
  (an array, not a broken string)
- resolve raw `.wasm` fetches with `new URL(url, import.meta.url)` so an
  itch zip (`index.html` at the archive root) finds `polyitch/pkg-*/`.
  A page-relative `fetch('pkg-clang/…')` 404s on itch.

Python loader paths are relative to the loader file (`import.meta.url`),
not the page. C# `dotnet publish` gets **stripped** `\\?\` paths. C++
emcc passes `EXPORT_ALL=1`. Go builds from `go/` when `go/main.go` exists.
Rust also looks in `rust/target/`.

### Itch HTML zip just works (every future DPS game)

A "go polyglot" that cannot be uploaded as the usual itch HTML zip is not
done. This is independent of which languages you added.

| Check | Pass looks like |
|---|---|
| Kind | HTML. Player clicks Play. No download, no Pixel Streaming. |
| Layout | `index.html` at zip root. Paths lowercase, forward slashes. |
| Glue fetches | `new URL(url, import.meta.url)` so `polyitch/pkg-*/` resolves when the page is `/index.html`, not `/polyitch/`. |
| Fail-soft | One 404 / one failed `dotnet` / a missing Pyodide CDN cannot blank the canvas. |
| Version | Same title-screen coordinate as before the graft. `0.01 × magnitude`. First go-polyglot is a **large** bump (+0.08–0.15), not a timid +0.01. |
| Zips | `*-itch.zip` **and** `*_FULL.zip`, keep-forever. `*_ARCHIVE_FULL.zip` only when the complete tree exceeds ~1000 files. The project's `package_zips.py` (or equivalent) is the ship step, not `Compress-Archive`. |
| Itch upload | **`-itch.zip` and `_FULL.zip` are Kind=HTML.** Lean playable vs source-included presentation (≤ ~1000 files). **`_ARCHIVE_FULL.zip` is the full blossoming** — not Kind=HTML, **not bound by the 1000-file cap**. If FULL already *is* that blossoming (complete tree ≤ 1000), ship only the two HTML zips. |

`polyitch serve` is for checking Wasm MIME locally. Itch is the real host.

### Versioning a go-polyglot

Same formula as every other DPS bump: **`0.01 × magnitude`**. The
difference is what you count as magnitude.

| Kind of change | Typical increment | Sounds like |
|---|---|---|
| UE5-only or one-language tweak | +0.01 – +0.03 | a note |
| Isolated feature, still one trunk language | +0.02 – +0.05 | a step |
| **First go-polyglot** (several extra languages grafted, JS twins, itch zip still Plays) | **+0.08 – +0.15** | a real version — modestly impressive |
| Full showcase + remaining vision in the same sitting | toward the top of that band (Rider: 1.40 → **1.50**) | the zip changed character |
| Later polyglot polish (glue path, one more language, playbook note) | +0.01 – +0.03 | ordinary |
| **Peristaltic sweep** (JS feature already plays; distillates into extra langs) | +0.01 – +0.03 | ordinary, unless the distillates are large |

Do **not** under-count the first graft because "the JS client is still the
game." That is the point of additive work, not a reason to hide it in
+0.01. The title `v` should move enough that a jam runner notices. It
should not jump an era (+0.20+) unless the design really did.

**Say so, do not only do it.** The bump is incomplete until the living MD
states, in the same interaction:

- the new `VERSION`
- the arithmetic (`+0.10 = 0.01 × 10`)
- that this increment *is* the go-polyglot (first graft / full showcase)
- the line-count block refreshed in the same spot

A silent `VERSION = '1.50'` with no ROADMAP sentence is a missed step.

### Line count (every DPS game)

This is house convention, not a Rider-only flourish. **Every** future
DPS game — polyglot or not — keeps the same block, in the same spot, at
the start of its main living MD (`ROADMAP.md` after the title /
philosophy blurb, before the design canon). After a go-polyglot, every
extra language is a row. A zip without a fresh block is not shipped.

**Directly beneath it: the polyasset brag-board.** If the game has had a
go-polyasset, a second generated block sits immediately under
`<!-- LINECOUNT:END -->`, between `<!-- POLYASSET:START -->` and
`<!-- POLYASSET:END -->`. It lists the **unusual formats** in the zip by
extension (`.doa`, `.tld`, `.ndc`, …) with counts and a sentence on why
each was worth making, plus what polyasset **derived** rather than
converted, plus what was **dropped as brag**. Regenerated the same way
this block is — `polyasset inventory --path <game> --write`, never
hand-edited, never moved.

**Code first, then the formats.** The ordering is deliberate and the
ordering is the joke: the line count brags about what we wrote, and the
board underneath brags about what shape we wrote it into. Do not put the
board above the line count, and do not merge them. A game with no
polyasset pass simply has no second block — an empty one brags about
nothing. Full doctrine: `POLYASSET_PLAYBOOK` §The brag-board.

```
<!-- LINECOUNT:START -->
## Line count — vX.YY
| Language | Lines | Files | What it is |
| HAND-WRITTEN CODE | **N** | **F** | every language above |
| Generated / Documentation / Data | … | |
**GRAND TOTAL: …**
<!-- LINECOUNT:END -->
```

`tools/linecount.py` (copy from Rider, or the game's own) rewrites that
span. `package_zips.py` runs it last and refuses a stale block. Count
authored code; exclude `vendor/`, `_playbooks/`, generated `polyitch/`
outputs; do not double-count a kernel copied into `ue5/`. When you add
Zig/Go/Rust/AS/C#, add the extension to `LANGS` so the row appears.

This is the same rule `REMASTERING_PLAYBOOK` already states as a
delivery note. Going polyglot does not invent a new ledger — it fills
more rows.

### Two tools, one file budget

polyitch is not the only thing grafting into the runnable build.
**polyasset** grafts extra *file formats* into the same zip, and it is the
expensive one: a naive convert writes four files per still and three per
sound. A 200-still game is +800 files by itself.

The itch Kind=HTML ceilings polyitch already checks:

| Ceiling | Warn | Cap |
|---|---|---|
| File count | 800 | **~1000** |
| Total size | 400 MB | **500 MB** |
| Single file | — | 150 MB |

`_ARCHIVE_FULL.zip` is **not** Kind=HTML and may blossom past all of them.

**The shared ledger.** Both tools write a row into `.polybudget.json`
beside `index.html` — `{ "tools": { "polyitch": {...}, "polyasset": {...} } }`.
Writing your row never drops the other's. A missing or corrupt ledger is
ignored, never fatal: it is advisory, and neither tool owns the build.
`polyitch` writes its row and prints the combined headroom after every
package (`src/budget.rs`); `polyasset budget --path <game>` prints the
same view (`polyasset/budget.py`). Both sides have tests asserting they
can read what the other writes.

**Run polyitch first** when both are going to run. Languages are cheap
and the count is stable, so polyasset can then size its mode against real
headroom:

- **> 400 files spare** → polyasset can convert loose.
- **100–400 spare** → `polyasset convert --pack` or `--best`.
- **< 100 spare** → `--pack --best --why better`, and expect overflow to
  `polyasset_archive\` (project root, outside the web root) → ARCHIVE_FULL.

**Nag early on both ceilings**, not at the wall — 800 files and 400 MB
are the lines, and the message should say how much is left.

**The archive cannot hurt the other two zips** — `_ARCHIVE_FULL.zip` is
built from a different file set, so growing it adds nothing to
`-itch.zip` or `_FULL.zip`. Say so *only after checking* that the
overflow really is outside the shipped web root; if it is not, it is
counting against both caps and that is the thing to report instead.
polyitch verifies this before printing either message.

Full doctrine: `POLYASSET_PLAYBOOK` §Two tools, one file budget.

### Prior versions (and how to date a tool you find)

**The counterweight to recursive improvement.** §The playbook and the
tool grow together says polyitch changes on *every* game it touches. That
is the point — and it is exactly how you get *"these tools used to work
great, now there's a runaway worsening."* Eager self-improvement,
compounded over a dozen games, with nothing to diff against.

So the tools keep `prior versions\` the same way the games do.

```powershell
python "D:\DPS Polyglot UE5 Tool\tools\snapshot.py"  "why-i-froze-it"
python "D:\DPS Polyasset UE5 Tool\tools\snapshot.py" "why-i-froze-it"
```

- **Snapshot AFTER `cargo test` passes**, never before you start. The
  shelf is for *verified-good* states.
- **Never overwrite, never delete one to tidy up.** KEEP-FOREVER applies
  to the tool's own history, not only to a game's zips.
- Source only — `target\` is build output and is gigabytes.

**Paleontology.** `polyitch/CHANGELOG.md` is the stratigraphic column,
newest layer on top. Every entry must say what changed **and what was
wrong before it**; that second half is what lets an agent date a polyitch
it did not build. Diagnostics:

| If you observe… | You are at or after |
|---|---|
| A missing JS file parse-fails the whole loader | **before 0.1.1** |
| `window.polyitch` unset when Wasm dies | **before 0.1.1** |
| Limits checked with no idea polyasset also grafted | **before 0.1.2** |
| `src/budget.rs` present · `.polybudget.json` written | **0.1.2+** |
| `polyitch --version` | authoritative — trust it over the rows above |

**When you suspect a runaway:** find the nearest `prior versions\` zip,
unzip it *beside* the live tree (not over it), run `cargo test` against
both, diff the module the CHANGELOG blames for that layer, and write down
what regressed and how you spotted it. Do not "simplify" by deleting a
language, a backend, or a fail-soft path.

**Comparison, not just the shelf (2026-10-01).** `prior versions\` already
kept every sealed tree. Nothing read them. `python "D:\dps phaser projects\tools\drift_guard.py"`
parses `Commands` in `polyitch/src/cli.rs` from the newest snapshot and from
the live tree, and fails if a subcommand disappeared. The same pass covers
polyasset. On that date the shelf ran 7 → 8 → 9 → 10 commands and the live
tree still had all 10 (Build through the later verbs). Polyasset ran 13 → 39
with the same result. The optimal blend is the live source: every historical
command is still there, and the later commands are the ones the old zips
lack. Do not merge an old snapshot back over the live tree to "be safe."
Diff first. A missing command is the only reason to open an old zip for code.

Polyasset keeps the identical discipline — `POLYASSET_PLAYBOOK`
§Prior versions, with its column in `ROADMAP.md` §1.

### Console over GUI

Douglas P. Stoothoff, for **both** polyitch and polyasset. The rule that
reads "do not open Mixcraft, Unity, or the UE editor" is not about those
three programs. It is the general rule:

> **If a job has a command-line version, run that.** Heavy desktop UIs
> eat RAM to open, are clunky and slow to drive, and push a lot of
> pixels through the agent for very little information. The CLI is
> sleek, quiet, low-bandwidth, scriptable, and it leaves a log.

This is a **host-health** rule as much as a taste one. See
`AGENTIC_SESSION_HYGIENE_PLAYBOOK` — free RAM in single digits is an
early-warning sign, and a GUI opened "just to check something" is the
cheapest thing to not do. Never wait on a Unity robocopy or a Mixcraft
hydrate to run a graft; polyitch does not need them.

| Instead of opening… | Run |
|---|---|
| Mixcraft / any DAW | `ffmpeg`, `sox` on `D:\toolchains` |
| Unity / Godot editor | the engine's own CLI / batch mode, or `MULTI_ENGINE_REMASTER_PLAYBOOK` |
| The Unreal Editor | UBT / commandlets, or `polyasset bridge` for asset staging |
| Photoshop / GIMP | `polyasset encode` / `decode`, Pillow, `cwebp`, `oxipng` |
| Visual Studio (to build one thing) | `clang` / `wasm-ld` / `cargo` from `D:\toolchains` |
| A zip GUI | the project's packager script — never a bare `Compress-Archive` for itch |
| A browser devtools session | a headless check that leaves a log |

**When a GUI is genuinely the only way** — a visual judgement call, a
one-off manual art pass, licensing with no CLI — say so plainly, do the
smallest possible thing, and close it. Do not leave it open across a
package or a build.

Identical doctrine: `POLYASSET_PLAYBOOK` §Console over GUI.

### The playbook and the tool grow together

**This is the point of the tool, not a footnote to it.**

This playbook is not finished. Neither is `D:\DPS Polyglot UE5 Tool`.
Douglas's standing order: **each time we stumble using polyitch — now
or on a future DPS game — improve both, in the same sitting.**

And not only on a stumble. **Every game polyitch is used on is one of
these recursive-improvement cycles — the first time and every subsequent
time.** A game is not merely a consumer of polyitch; each real game is
the occasion on which polyitch gets better, because a live rules kernel
and a real `index.html` are the only things that find the gaps a
synthetic fixture never will. **Expect to ship a tool improvement on
every go-polyglot.** A sitting that grafted a game and changed nothing in
`D:\DPS Polyglot UE5 Tool` is the suspicious one.

Its sibling `POLYASSET_PLAYBOOK` §The playbook and the tool grow together
carries the identical doctrine for asset formats. **The vision is the
same for both tools.**

| We hit… | Also do… |
|---|---|
| Glue 404 / parse-fail / one language killing the page | Fix `polyitch/src/glue.rs` (or the backend). Append a dated field note **here**. |
| A language compiled, packaged, and never asked (the twin answers) | Fix glue/backends **and** `doctor` honesty debt. Rider v5.55 / polyitch 0.1.12: WASI + `odin_env` in generated glue; adopt sibling Grain `.wasm` and committed `c/*.wasm`; a `.wasm` in `pkg-*` the glue never fetches is a named debt. Do not treat a green compile as a live graft. |
| A compiler flag, path, or `\\?\` gotcha | Fix the backend. Add one line to §Fail-soft glue or `TOOLCHAIN_REGISTRY`. |
| An itch zip that does not Play | Fix the packager/glue. Update §Itch HTML zip just works. |
| A language with no honest job | Do not ship `add(1,1)`. Update §Default language → job map if you found a better default. |
| A sister playbook that still says the opposite | One pointer there. Do not fork a second polyglot doctrine. |
| "We need a new compiler / workload / SDK" | Probe `TOOLCHAIN_REGISTRY.md`. If missing, unpack on **`D:\toolchains`**, never C:. If it is tens of GB, it is *certainly* D: — or you stop and ask. Then note the path in the registry *and* here. |

**How (so any LLM does it the same way):**

1. Fix the tool until *its* vision works (graft, fail-soft, Kind=HTML).
2. Append a dated field note to **this** playbook. Do not weaken MUST/NEVER.
3. Sync the three landing pads (`D:\DPS Polyglot UE5 Tool`,
   `D:\DPS Phaser Projects`, `D:\DPS Unreal Engine Projects`) and the
   game's `_playbooks/` copy. `tools\update_playbook_refs.py` is the belt.
4. One field-note bullet on the sister playbooks that already point here.
   Do not rewrite their jobs.
5. **Any install that sitting needs goes on D:** (`D:\toolchains\<name>`).
   This applies to polyitch *and* to any other tool the stumble required.
   C: is not the overflow disk. A brand-new ~50 GB install on C: is a
   failure of this step, not a judgement call.

A game-only workaround that leaves polyitch and this file stale is a
missed step, not a ship.

### Default language → job map

Use this unless the game's ROADMAP names a better fit. The job must be
something the **player can notice** (or a number the game already needed).

| Language | Detects | Default job |
|---|---|---|
| **clang** (existing `*_kernel.c`) | `tools/wasm/*_kernel.c` | Leave it. Rebuild only. Do not change ABI. |
| **clang** (new `*_poly_kernel.c`) | same glob | New integers: feeling, chances, ranks, contract values |
| **zig** | `zig/main.zig` | Hash, slots, feeling, "does this seed have an X" |
| **rust** | `Cargo.toml` (not polyitch's) | Deterministic geometry / name parts / affixes |
| **go** (TinyGo) | `go/main.go` | Sentences: death lines, inscriptions, dispatches |
| **as** | `assembly/index.ts` | HUD rows, formation, small typed math |
| **cpp** (emcc) | `cpp/` — **not** `Source/` | The same *kind* of math the UE5 C++ module does |
| **csharp** | browser-wasm `.csproj`, never `*.Build.cs` | Catalog / schema / Register numbers |
| **python** | `webpy/` only (never `tools/*.py`) | Reader / Library glosses. CDN optional. Never block boot. |

C# browser Wasm is **large** (megabytes). Still ship it if asked to
showcase C#; the JS twin is what the game actually needs. Do not vendor
full Pyodide unless the user asked for an offline Python interpreter.

### Two intensities of the ask

| User said… | You do… |
|---|---|
| **"go polyglot on this game"** (toggle) | `doctor` → `build --graft --zip`. Compile what is already there. If doctor finds nothing: smallest impressive add (existing clang kernel, else a *real* 20-line Zig job, not `add`). |
| **"fully showcase" / "all the languages" / "remaining vision" / "each used for what it does best"** | Read ROADMAP + AGENTS + playbooks. Add a module per backend. Wire through a JS twin. Expand toward remaining vision **additively**. Fix the tool if the graft breaks the page. Run the **original** harness. Bump `VERSION` (`0.01 × magnitude`, same title-screen spot). Ship itch **and** FULL zips. |
| **"impress the jam" / "more languages"** in the **same** session | You may go proactive (still additive). Same as the toggle unless they also said "all" / "showcase" / "remaining vision". |
| **"polyglot sweep" / "targets of opportunity" / "distill this" / "flashy languages"** | The game is already polyglot (or just became so). Do **§The peristaltic loop**: JS already plays; walk it for honest jobs; write those distillates in the extra languages; JS twin; bump; ship. |

If they already typed a toggle phrase, do not ask a second time.

### The peristaltic loop (JS front-foot, then a sweep)

Douglas P. Stoothoff. This is how an *already-polyglot* DPS game keeps
growing. It is not the first graft. It is the beat after the graft.

**Why JS.** Agents talk to the user in JS because **the frame is a web
game.** The itch zip is a browser page. The shipping client is
`live/` / `ItchWeb/`. Casual chat (Grok in the PowerShell app, Claude,
Aura, Codex, Cursor, whoever is in the seat) writes the next feature
in that client, in tandem. That is not a language preference. It is
the trunk.

**The exception.** If the jam says **no, do not make a web game, it
has to be an EXE** — desktop-only, no Kind=HTML, no browser Play
button — then the front-foot is the **native trunk** (UE5 C++/C#,
sokol, a shipped `.exe`). Do not invent a JS client just to keep
this loop. Extra languages still do real jobs (native modules, not
Wasm-in-a-zip, unless a web sidecar is also allowed). Sweep still
happens; the distillates land beside the EXE, not instead of it.

**Yes — this is the system** (web frame, the default). The user writes
new game features in **JS** as the front-foot. The agent writes them
**in tandem**, in casual chat. That JS ships and plays. Then the agent
— Grok or any other — does a **fresh polyglot sweep** looking for
**targets of opportunity**. Those **distillates** are written in the
flashy languages (Rust, Zig, Go, AssemblyScript, C, C++, C#, Python)
on the **new version**. The JS twin remains. The JS feature is not
deleted.

```
  chat (JS feature)  →  the trunk plays  →  sweep  →  distill into
  the extra languages  →  new VERSION  →  repeat
```

That squeeze — front-foot, then a wave of distillates — is the
**peristaltic** loop. Agents do not invent a different order. They
also do not talk C++ as the chat language of a web jam.

| Phase | Who | What |
|---|---|---|
| **Front-foot** | User + agent in chat | Web frame: new behaviour in `live/src/*.js`. EXE-only jam: the native trunk. Plays now. |
| **Beat** | Same sitting or the next | The feature is in. `VERSION` may already have moved for the JS work. |
| **Sweep** | Any agent | Walk the new JS for jobs that match §Default language → job map. Honest targets only. |
| **Distill** | Same or next version | Write those jobs in the extra languages. JS twin. Fail-soft. Do not replace `live/`. |
| **Ship** | packager | `0.01 × magnitude`. A sweep-only pass is later polyglot polish (+0.01 – +0.03) unless the distillates are large. Itch + FULL. Keep-forever. |

**When the sweep fires**

- The user said **"polyglot sweep" / "targets of opportunity" / "distill this" / "flashy languages"** — do it now.
- A feature wave just landed on an already-polyglot game (Rider after kit / fodder / look; any title after a JS arc) and they did not say "JS only" — offer the sweep, or do it in the same sitting if they already blessed this loop.
- A first **"go polyglot" / "fully showcase"** is still the first graft (§Two intensities). This loop is what happens *after*.

**When it does not fire**

- Mid-sentence in a front-foot feature. Finish it. The page (or the EXE) must play.
- The only "target" is `add(1, 1)`. Skip it.
- You would *replace* the front-foot feature instead of twinning it. Stop.
- The game has no extra-language modules yet — that is the toggle, not a sweep.
- You would force a JS web client onto a jam that **forbade web games**.
  That is the EXE exception. Use the native trunk.

**What a target looks like**

A new JS table, rank, hash, sentence mill, catalog, gloss, or HUD row
that the job map already names. Example shape (Rider): appetite grades
and the Eight Points of the Saddle landed in JS first; a later sweep
may give ranks to Zig, catalog lines to C#, glosses to Python,
name-parts to Rust. The JS remains the answer if Wasm is late.

**Do it and say so.** The ROADMAP log names the sweep ("peristaltic
distillate: …") the same way a first go-polyglot names itself. A silent
extra-language file with no ledger line is a missed step.

This loop is **methodology**. It lives in this playbook and in `docs/`.
It does **not** go on title, story, Library, or HUD. HOW THIS WAS MADE
(last in the deck) may name the extra languages **by job** after a
sweep, still not the loop itself.

### Making-of glass (the one exception)

`SPLASH_AND_CREDITS_PLAYBOOK` still owns title, story, Library, HUD, win/lose.

**Exception, standing:** if the game already has **HOW THIS WAS MADE** /
dev-notes pages (last in the attract deck, for jam runners), those pages
MAY name the extra languages **by job** and MAY say what polyitch is
(packager, not a UE5 HTML5 export; graft; JS twin; Kind=HTML).

- Dry. A number beats a paragraph. No methodology lecture.
- Title, story, Library, HUD stay in-fiction.
- The language **table** lives in `docs/POLYGLOT.md` (or this game's docs),
  not on those pages.
- If the game has no making-of pages, **do not invent a lecture on the
  title screen.** Offer to add HOW THIS WAS MADE at the **end** of the deck,
  or put the prose in `docs/`. Do not sneak it onto story pages.

---

## Why this exists

Jam pages reward unusual stacks. The honest DPS architecture is already
dual-path: a static web client that always boots, and a UE5 module that
compiles the same kernel natively. That web client is JavaScript. Pixel
Streaming is a video feed, not a zip.

What *is* impressive, and still legal on itch:

| Instead of… | Do this |
|---|---|
| "UE5 in the browser" | Keep the JS / Phaser / Three client. Add a Rust / Zig / Go Wasm module next to it. |
| Replacing `live/` with a Bevy page | `--graft` — inject `polyitch_glue.js`, leave the game alone |
| Compiling `Source/*.cpp` with emcc | Leave those to UBT. Compile `tools/wasm/*_kernel.c` with clang wasm32 |
| A Pixel Streaming itch upload | Forbidden for a jam. Scaffold only, desktop showcase only |
| C# gameplay in the zip | .NET browser Wasm if you have a *real* Wasm `.csproj`. UE5 `*.Build.cs` is not that |

The zip Kind is still **HTML**. `index.html` still sits at the archive root.
Paths are still forward slashes. The player still clicks Play in a browser.

---

## When to reach for polyitch

- A jam asks for a language that is not C / C++ / C#, or rewards "unusual tech"
- You already have `tools/wasm/<game>_kernel.c` and want one command to
  rebuild it the same way `tools/build_wasm.ps1` does
- You want a Rust (Bevy / macroquad / custom), Zig, TinyGo, AssemblyScript,
  or Pyodide module *beside* the Phaser / UE5-web client
- UBT is unavailable and you need the GCC/MinGW fallback for C pieces
- You need a local server that sends `Content-Type: application/wasm`

Do **not** use it to delete the JS client, to "replace Phaser with Bevy" on
a dual-path title, or to zip `Content/*.uasset`.

---

## Commands

```powershell
cd "D:\DPS Polyglot UE5 Tool"
.\tools\polyitch.ps1 doctor -p "D:\DPS Phaser Projects\<game>"
.\tools\polyitch.ps1 build --path "D:\DPS Phaser Projects\<game>" --graft --zip
.\tools\polyitch.ps1 serve --dir "D:\DPS Phaser Projects\<game>\live" --open
```

| Command | Job |
|---|---|
| `build` | Detect backends, compile Wasm, generate glue, optional graft + zip |
| `build --graft` | Inject into existing `live/index.html` or `ItchWeb/index.html` |
| `build --zip` | Deterministic forward-slash zip; **will not overwrite** an existing zip |
| `build --languages rust,clang,zig` | Force backends |
| `build --cpp-gcc` | Force MinGW even if emcc exists (the UBT-down path) |
| `serve --coi` | Correct Wasm MIME + optional SharedArrayBuffer headers |
| `check` / `doctor` | Tools + layout + detected backends, no compile |
| `init --graft` | Write a starter `polyitch.toml` |
| `clean` | Remove `dist/` and `*/polyitch/` grafts. Never deletes `ItchWeb/` or `live/` |
| `backends` | List registered languages |

---

## How it sits on a DPS project

```
<game>/
├── live/  or  ItchWeb/           # THE itch client. Do not replace.
│   ├── index.html                # polyitch grafts one <script type=module>
│   ├── *.js                      # Phaser / Three / rosebud — still the game
│   ├── src/polyglot.js           # JS twins. The game calls this, not Wasm.
│   └── polyitch/                 # generated modules (safe to regenerate)
│       ├── polyitch_glue.js
│       └── pkg-clang/*.wasm      # or pkg-rust / pkg-zig / …
├── tools/wasm/<game>_kernel.c    # clang backend (same file UE compiles)
├── tools/wasm/<game>_poly_kernel.c  # optional NEW integers (do not break ABI)
├── Cargo.toml                    # optional Rust extra
├── rust/src/lib.rs               # keep [lib] path here if you want a clean root
├── zig/main.zig                  # optional
├── go/main.go                    # optional (TinyGo)
├── assembly/index.ts             # optional (AssemblyScript)
├── cpp/main.cpp                  # optional emcc — NOT ue5/Source/
├── csharp/*.csproj               # optional browser-wasm — NOT *.Build.cs
├── webpy/main.py                 # optional (Pyodide; NOT tools/*.py)
├── docs/POLYGLOT.md              # language table (not on title/story)
└── polyitch.toml                 # optional config
```

`window.polyitch.modules.<name>` and `window.polyitch.call(name, fn, ...)`
are the interop. The existing JS twin remains the fallback, exactly as
`NATIVE_WASM_3D_PLAYBOOK` and `REMASTERING_PLAYBOOK` already require.

---

## Language backends (v0.1)

| Name | Detects | Produces |
|---|---|---|
| **clang** | `tools/wasm/*_kernel.c` | Freestanding `.wasm` via resident LLVM |
| **rust** | `Cargo.toml` (not the tool itself) | wasm-bindgen `pkg-rust/` |
| **cpp** | `CMakeLists.txt`, `cpp/`, `native/`, `build-wasm.*` — **not** `Source/` | emcc ES module, or GCC `.o` + README |
| **zig** | `build.zig` / `main.zig` | `wasm32-freestanding` |
| **go** | `go.mod` / `go/main.go` | TinyGo `-target wasm` |
| **as** | `asconfig.json` / `assembly/index.ts` | `npx asc` |
| **python** | `webpy/` or `[python]` in config | sources + Pyodide loader (vendor Pyodide for offline) |
| **csharp** | a *browser Wasm* `.csproj` | `dotnet publish` — ignores `*.Build.cs` |

Adding a language is one file under `src/backend/` plus a line in
`all_backends()`. That is the flashy part.

---

## Itch upload rules (unchanged)

1. Kind = HTML
2. `index.html` at the zip root
3. Forward-slash entry names (`polyitch` uses the zip crate, not `Compress-Archive`)
4. Never overwrite a previously shipped `*_itch_html.zip` (keep-forever)
5. File-count / 500 MB warnings print before you upload.
   Itch HTML playables choke past **~1000 files**. `-itch.zip` and
   `_FULL.zip` are Kind=HTML (`index.html` at root). FULL is the
   playable **plus authored source**, capped. Compiler dumps go in
   `_ARCHIVE_FULL.zip` (the full blossoming, **no 1000-file cap**) only
   when they would blow that cap. If the complete tree still fits, FULL
   *is* the blossoming — no third zip. A FULL that cannot Play on itch
   is not a FULL. ARCHIVE_FULL is not an itch HTML upload.
6. Splash / credits stay short and dry — `SPLASH_AND_CREDITS_PLAYBOOK`.
   Title / story / Library / HUD do **not** explain the toolchain.
   HOW THIS WAS MADE pages (last in the deck) may name languages **by job**
   — see §Standing rules · Making-of glass. The table lives in `docs/`.

---

## Where the compilers live (2026-08-12)

C: is tight. Extra-language compilers are on **D:**. Do not clone them back onto C:.

| Tool | Path |
|---|---|
| polyitch | `D:\DPS Polyglot UE5 Tool\polyitch` · `tools\polyitch.ps1` |
| Zig 0.16 | `D:\toolchains\zig` |
| Go 1.26 + TinyGo 0.41 | `D:\toolchains\go` · `D:\toolchains\tinygo` (`TINYGOROOT`) |
| Emscripten 6.0.5 | `D:\toolchains\emsdk` |
| Binaryen / WABT | `D:\toolchains\binaryen\…` · `D:\toolchains\wabt\…` |
| Rust / rustup | stays on C: (`%USERPROFILE%\.cargo`) — rustup rejects a copied toolchain |
| LLVM clang wasm32 | stays on C: (`C:\Program Files\LLVM`) — every `build_wasm.ps1` hardcodes it |

Full table: `TOOLCHAIN_REGISTRY.md`.

---

## The "go polyglot" toggle

This is a **fire-and-forget offer**, not a rewrite of the game — unless they
also said **fully showcase / all languages / remaining vision** (§Standing
rules · Two intensities).

**What the user is saying yes to (toggle):**

```powershell
cd "D:\DPS Polyglot UE5 Tool"
.\tools\polyitch.ps1 build --path "<game>" --graft --zip
```

That compiles whatever extra-language modules the project already has (or a tiny clang kernel if `tools/wasm/*_kernel.c` exists), injects `polyitch_glue.js` into the existing `index.html`, and writes a new zip **beside** the last one. The JS / Phaser / Three client stays the game.

**What they are not saying yes to:** replacing `live/`, opening Mixcraft, Pixel Streaming, compiling UE `Source/*.cpp` with emcc, or deleting a shipped zip.

**How to offer it (one sentence, then wait):**

> This jam would read better with an extra-language Wasm module beside the JS client. Say **"go polyglot on this game"** and I’ll graft it without touching the playable page.

If they already typed that phrase, treat it as the toggle: run the command above. Do not ask a second time.

---

## Agent hooks — Aura, Grok Build, Claude, Codex, Cursor, others

Same doctrine. None of you invent a new architecture. You **offer**, **graft**,
or — when they asked for a full showcase — **add real jobs and fix the tool**.

### Aura (editor-resident, file-amnesiac)

You open the repo cold. The Session Log **Next:** line is the work order.

- **Offer** by writing one line into `AURA_READ_ME_FIRST.md` / the Session Log:
  `Offer: go polyglot on this game (polyitch --graft). Playbook: POLYGLOT_ITCH_PLAYBOOK.`
- **Do it** only when that Next: line (or the user) says so, or when §proactive below fires.
- After a graft, breadcrumb `[AURA-BRIDGE vX.YY-POLYITCH]` and bump VERSION.
- Do **not** spend a session rediscovering Emscripten on C: — it lives at `D:\toolchains\emsdk`.
- If they asked for a full showcase, read §Standing rules and the game's ROADMAP.
  Do not spend the session rewriting Bevy.
- After a JS wave: breadcrumb a peristaltic sweep (targets of opportunity)
  rather than a second graft of the same modules.

### Grok Build (this machine, hands on the toolchain)

You can actually compile.

- **Offer** in chat, one sentence, with the toggle phrase.
- If they accept: `polyitch.ps1 doctor` first, then `build --graft --zip`. Show the summary box. Do not open Mixcraft, Unity, or the UE editor for this.
- If doctor says “no extra-language modules”: say so, and offer the smallest impressive add (clang kernel if `tools/wasm/*_kernel.c` exists; otherwise a 20-line Zig **job**, not `add`). Do not invent a Bevy rewrite.
- If they said **fully showcase / all languages / remaining vision**: that is the
  long path. Doctor → add modules per §job map → graft → **fix polyitch if
  the page breaks** → **append a field note here** → run the original harness → VERSION (`0.01 × magnitude`, same title-screen spot) + **refresh the ROADMAP line-count block (every language, grand total, same spot)** +
  keep-forever itch **and** FULL zips.
- After a JS feature wave on an already-polyglot game: **§The peristaltic
  loop**. Do not rewrite the feature in Zig first. Sweep, then distill.
- Never wait on the Unity robocopy / Mixcraft hydrate to do this. polyitch does not need those.

### Claude (doctrine-keeper, long arc)

You hold the remaster ladder.

- **Offer** at kernel-promotion (rung 1) and at ship: “the zip can carry Rust/Zig/Go/AS beside the JS trunk.”
- State caveats. Do not fake a compile you did not run.
- If another agent already grafted, verify `polyitch_glue.js` is a `<script type="module">` and `index.html` still boots the old client. Additive only.
- If this session stumbled on polyitch, you own the field note. Tool *and*
  playbook, same sitting. §The playbook and the tool grow together.
- Redirect: kernel **rules** stay in `NATIVE_WASM_3D` / `REMASTERING`. Dual-path
  skeleton stays in `WEB_TO_UE5`. Title/story copy stays in `SPLASH_AND_CREDITS`.
  HOW THIS WAS MADE (last in the deck) may name languages by job — that is the
  exception, not a loophole for the title screen.

### Codex / Cursor / any other game LLM

You are not a special case. Same playbook, same MUST/NEVER, same two
intensities. If you cannot compile, say so and leave a graft-shaped
work order (`doctor` then `build --graft`) rather than a fake `.wasm`.

---

## When to offer vs when to go polyglot yourselves

**Always offer first** (the toggle) when:

- A rosebud / Phaser / Three jam just landed and has no `.wasm` yet
- The jam page rewards “unusual tech” / more languages than C/C++/C#
- UBT is down and they still want a compiled story in the **web** zip
- `tools/wasm/*_kernel.c` exists but `live/*.wasm` is missing or stale

**You may do it without a second ask** (proactive, still additive) when:

1. The **bug is numeric** (NaN, desync, JS twin drift) and a kernel `.c` already exists — rebuild the clang wasm. That is a fix, not a flex.
2. `polyitch doctor` already reports a backend (clang/rust/zig/…) and the web client has no `polyitch/` graft — grafting is the missing ship step.
3. The user said “impress the jam” / “more languages” earlier in the **same** session.
4. The user already typed a toggle / showcase phrase in this session.
5. The game is **already polyglot** and a JS feature wave just landed —
   that is a peristaltic sweep (§The peristaltic loop), not a first graft.
   Still additive. Still twins. Offer if they have not blessed the loop
   yet; do it if they have.

**Never proactive** when:

- You would replace `live/` or `ItchWeb/static`
- The only “fix” is Pixel Streaming
- You would compile `Source/*.cpp` with emcc
- You would put a toolchain lecture on the **title** (HOW THIS WAS MADE at
  the end of the deck is the allowed surface — and only if it already exists
  or they asked)
- C: is under 20 GB free and the work needs a new SDK on C: — use `D:\toolchains` or stop

---

## Redirects (do not re-derive these here)

| If the problem is… | Stop and open |
|---|---|
| Dual-path skeleton, ItchWeb, UE modules | `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` |
| Kernel promotion, exporter, Phaser bounce | `REMASTERING_PLAYBOOK` |
| Godot / Unity / Bevy / other engine grafts | `MULTI_ENGINE_REMASTER_PLAYBOOK` |
| sokol + emcc 3D, honest “UE in the browser” | `NATIVE_WASM_3D_PLAYBOOK` |
| Where clang / emcc / zig / tinygo live | `TOOLCHAIN_REGISTRY.md` |
| Freeze the 32 GB host | `AGENTIC_SESSION_HYGIENE_PLAYBOOK` |
| Credits on splash; title/story in-fiction | `SPLASH_AND_CREDITS_PLAYBOOK` |
| HOW THIS WAS MADE naming languages by job | **this playbook** §Making-of glass |
| This toggle / extra languages in the zip | **this playbook** |
| JS feature first, then extra-language distillates | **this playbook** §The peristaltic loop |

---

## Relationship to the other playbooks

| Playbook | What it still owns | What polyitch adds |
|---|---|---|
| `WEB_TO_UE5_MODERNIZATION` | Dual-path skeleton, ItchWeb, UE modules | Graft extra Wasm into that ItchWeb / `live/`. Dual-path is not replaced. |
| `REMASTERING` | Kernel promotion, exporter, Phaser bounce | One command to emit the kernel `.wasm`. New integers go in a *second* kernel file. |
| `MULTI_ENGINE_REMASTER` | Grafts to Godot / Unity / Bevy / … | Ship *those languages' Wasm* on the **web trunk**. Do not replace the trunk. |
| `NATIVE_WASM_3D` | sokol + emcc 3D, honest UE-on-web answer | Packager + GCC fallback + more languages. Kernel ABI stays here. |
| `TOOLCHAIN_REGISTRY` | One machine-wide LLVM / gcc / UE / Node + `D:\toolchains` | rustup + this CLI; extra langs on D: |
| `MIGRATION_BATCHING` | Marching a folder of jams into UE5 | Optional polyglot pass per jam (toggle, unless they asked for a showcase) |
| `SPLASH_AND_CREDITS` | Title/story/Library/HUD in-fiction; dry credits | HOW THIS WAS MADE (last in the deck) may name languages by job |
| `AGENTIC_SESSION_HYGIENE` | Don't freeze the 32 GB host | `polyitch` builds are small except C# Wasm (~MB). Still don't zip the universe |

---

## Field notes

- **2026-08-12 — first cut.** The sidebar asked for "Emscripten but for
  Rust." The honest deliverable is a packager, not a compiler. The second
  ask was UE5 + JS + more languages than C/C++/C# on itch. Graft mode is
  that answer: the zip is still the web client.

- **2026-08-12 — go-polyglot toggle + agent hooks.** Aura / Grok Build /
  Claude must *offer* “go polyglot on this game” as a one-sentence toggle.
  Proactive graft is allowed only for numeric kernel fixes, a doctor-detected
  missing graft, or an already-stated “impress the jam” ask in the same
  session. Compilers live on `D:\toolchains`. Zig 0.16 flags and TinyGo
  `TINYGOROOT` are wired in polyitch — do not invent `C:\Users\…\dev\emsdk`.

- **2026-08-12 — standing rules (Rider of the Nine Planes).** Douglas: a
  full showcase is still additive. Each language does a real job (hash,
  geometry, sentences, HUD math, board math, catalog, glosses). JS twin
  for every export. Do not break kernel ABI 78 — new integers in a second
  `.c`. If the tool's glue takes the page down, fix the tool (dynamic
  import, per-module try/catch, classic `wasm_exec.js`, valid
  `console.log`). HOW THIS WAS MADE pages, last in the deck, name the
  languages by job; title and story stay in-fiction. These rules apply to
  **every future DPS game**, not just Rider.

- **2026-08-12 — itch HTML zip just works (every go-polyglot).** A page-
  relative `fetch('pkg-clang/…')` 404s on itch because `index.html` sits
  at the zip root. Glue must resolve Wasm from `import.meta.url`. Version
  increment is `0.01 × magnitude`, drawn in the **same title-screen spot**
  as the pre-polyglot build. Ship itch **and** FULL. The canvas must boot
  even if every extra language 404s.

- **2026-08-15 — doctor names peristaltic debt (Rider v2.39 / v2.43).**
  A JS sitting twinned `may_bear` instead of calling `rust/src/retinue.rs`,
  then landed `ascent.js` with no distillate. `polyitch doctor` was silent
  both times. 0.1.9 prints those debts: uncalled retinue, ascent jobs
  (odin cadastre, rust wages, csharp Roll), gated splash pages. The
  tool's job after a JS front-foot is to *name* the sweep, not wait to
  be asked. Doctrine: §The peristaltic loop.

- **2026-08-21 — honesty debt, Rider v5.55 / polyitch 0.1.12.** A sitting
  that wired `town_plan` and the roster in the game and left this tool
  untouched would have been the suspicious one. Generated glue now ships
  the Grain WASI shim (`fd_write` stores `nwrittenPtr`) and `odin_env.write`;
  Grain adopts sibling `.wasm`; clang adopts committed `c/*.wasm`; `doctor`
  names a `.wasm` in `pkg-*` the glue never fetches, and a `generateTown`
  that never asks `town_plan`. Same class in polyasset 1.18.0 (ILBM in the
  tool glue so `graft` cannot undo colour cycling; vault race; last-file-wins
  atlases). Compile-vs-instantiate: a failed instantiate is not a missing
  export (Go needs `wasm_exec`).

- **2026-08-13 — every game is a recursion, not just every stumble.**
  Douglas, stated for both tools at once: the point of polyitch (and of
  polyasset) is that it gets **agentically, recursively improved on every
  game it is used with** — the first time and all subsequent times — not
  only when something breaks. Each real game finds what a fixture cannot.
  Expect a tool change per go-polyglot; a graft that left
  `D:\DPS Polyglot UE5 Tool` untouched is the suspicious one. Same
  sentence now lives in `POLYASSET_PLAYBOOK` §The playbook and the tool
  grow together. **The vision is the same for both.**

- **2026-08-12 — playbook and tool grow together (every stumble).**
  Douglas: polyitch and *this playbook* are improved recursively, together,
  each time we hit a problem using the tool — this game or a future one.
  Fix the CLI/glue/backend; append a dated field note here; sync landing
  pads; one pointer on sister playbooks. A game-only workaround that
  leaves the tool and this file stale is not a ship.

- **2026-08-12 — installs stay on D: (C: was reclaimed).** Douglas: C:
  space was restored on purpose. When improving polyitch *or any other
  needed tool*, new compilers / workloads / SDKs unpack under
  `D:\toolchains`. Probe the registry first. Do not spend the reclaimed
  C: on a default `winget` / Visual Studio / emsdk install.
  **Obviously do not install brand-new ~50 GB stuff on C:** — that
  upsets the balance we just achieved, and it upsets the user.

- **2026-08-12 — line-count block, every DPS game.** Douglas: the
  per-language table + grand total at the top of the main MD is not
  Rider-only. Same markers, same spot, every version. A go-polyglot
  adds rows for every extra language. `tools/linecount.py` owns the
  block. Do not ship a zip with a stale or missing table.

- **2026-08-12 — first go-polyglot version jump is large.** Douglas:
  `0.01 × magnitude` still applies, but a first polyglot is counted as
  cross-cutting / foundational (**+0.08 to +0.15**), not as a
  single-language or UE5-only tweak. It should sound modestly
  impressive. Later polyglot polish can be small. Rider: 1.40 → 1.50.
  **Do it and say so:** the ROADMAP interaction log writes the arithmetic
  and names the increment a go-polyglot. A silent VERSION change is not
  enough. The playbooks state this; agents do not invent a quiet bump.

- **2026-08-12 — FULL zip IS a Kind=HTML upload, under the 1000-file
  cap.** Douglas: FULL must run on itch as HTML **and** carry authored
  source. Do not solve the cap by making FULL unplayable.

- **2026-08-12 — three designations, third only when needed.**
  `-itch.zip` = lean playable. `_FULL.zip` = source-included HTML
  presentation, ≤ ~1000 files. `_ARCHIVE_FULL.zip` = the full blossoming
  of the tree, **not bound by the 1000-file cap**, not Kind=HTML. Emit
  it only when the complete tree exceeds the cap; if FULL already *is*
  that blossoming, ship two zips and do not invent a third.

- **2026-08-12 — peristaltic loop (JS front-foot, then a sweep).**
  Douglas: after a game is polyglot, new features still land in JS
  first — casual chat, agent writing in tandem (Grok in the PowerShell
  app, or any other). That is the front-foot. Then a fresh polyglot
  sweep looks for targets of opportunity, and those distillates are
  written in the flashy languages on the new version. JS twins stay.
  Do not halt a feature to rewrite it in Zig first. Do not put the
  loop on glass. Doctrine: §The peristaltic loop.

- **2026-08-12 — we talk in JS because the frame is a web game.**
  Douglas: the front-foot is JS *because* the shipping frame is a
  browser zip, not because JS is the house religion. **Exception:**
  the jam says no web game, it has to be an EXE. Then the front-foot
  is the native trunk. Do not invent a JS client to keep the loop.
  Doctrine: §The peristaltic loop.


- **2026-08-13 — polyasset (extra file formats, still a browser zip).**
  Sibling of polyitch. Niche / retro / house formats (DOI, DOA, TLD, GLD)
  ride inside the Kind=HTML zip with a PNG/WAV twin. Tool:
  `D:\DPS Polyasset UE5 Tool` (`tools\polyasset.ps1`). Doctrine:
  `POLYASSET_PLAYBOOK.md`. Agents: run `suggest` and *ask* before a
  convert. Do not replace the Music System. Installs on D:\toolchains.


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

*End of playbook. When we stumble, append a dated field note and fix the
tool in the same sitting — do not weaken the doctrine.*


---

## FIELD NOTE — THE VERIFIER THAT ONLY PARSES IS BLIND (Rider v3.26 → v3.30, 2026-08-18)

Recorded under the standing rule that polyitch and this playbook are improved
from every stumble. This one cost a shipped jam build its main exit.

### What happened

Rider of the Nine Planes shipped v3.26 with this in `game.js`:

```js
let r = companionRank(who);      // never imported
```

Every module parsed. `node --check` was clean as a module. The project's own
`this.x()`-resolves check passed, because this is not a method call. The name
was simply not in scope, so the call threw

```
ReferenceError: companionRank is not defined
```

and it threw from inside `enterMarch()` — which sits on the **only** path off a
plane by the sanctioned stairs. The moongate and the ley-rift call
`buildPlane()` directly and never touch it, so they kept working. The bug
report that came back was *"the > stairs are broken but the portals are fine"*,
which sounds like a design problem and is not one. The boot path happened to
wrap its call in try/catch, so the level still built and nothing looked wrong
until the player tried to leave.

### The generalisable rule

**A parse check answers "is this syntactically plausible", never "will this
run".** Between those two questions sits a whole class of defect that costs one
word: a name used and not imported. It is invisible to every check most
projects have, and it is *especially* dangerous in a polyglot tree, where a
graft's glue layer is written once and then rarely re-read.

So: **every language backend polyitch grafts should carry a scope check as well
as a syntax check**, and each language already has the tool for it —

| language | the check that answers the right question |
|---|---|
| JavaScript | no built-in; a scanner, or `eslint no-undef` |
| Python | `pyflakes` (undefined name) |
| Rust / Zig / Go / D / Odin / C / C++ / C# | the compiler already answers it; the failure mode is a graft that is *never compiled* in CI |
| Grain / AssemblyScript | the compiler answers it, same caveat |

The compiled languages are safe **only if the graft is actually built**. The
interpreted and script-loaded ones — JS, Python, and any glue file — are where
this bites.

### The second half: A SKIP IS A FINDING

The same project's self-check runner classified `game.js` as
`skip — browser-only (Audio)` and moved on. `game.js` was 38% of the
hand-written client. **The single module most worth loading was the one the
runner never loaded, and that is exactly where the bug lived.**

A skip is not a pass. Make the runner:

1. **print skips as loudly as failures**, with a count in the summary line;
2. **carry a stub** for whatever the skip was avoiding — a browser DOM stub is
   about 150 lines and removes the excuse permanently;
3. treat "cannot load headless" as a finding to be fixed, not a category to be
   filed under.

Rider now ships `tools/domstub.mjs` (window, document, a no-op 2D context, a
never-resolving Image, a Map-backed localStorage, a silent Audio) and the skip
list is empty. Copy that pattern into any web-target polyitch project.

### The third half: DRIVE THE THING, DO NOT INSPECT IT

The stairs bug and a second one found the same day — five y/n prompts that were
raised on a plane but only answerable on the overworld, so `y` did nothing —
were both found by **driving a real game object through real turns in node**
and asserting on state, not by reading code. Two small harnesses did it:

- `tools/exit_harness.mjs` — walk onto every exit, press every prompt's own
  printed key, assert the state actually changed;
- `tools/screens_harness.mjs` — open every full-page overlay, call its real
  draw method, press ESC, assert it closed.

Both are cheap because the DOM stub already exists. **Add this pair to the
polyitch project template.** The rule they encode: *a prompt that prints
"y to accept" must be answerable by `y` in the state it was printed in*, and
*a page with no way out is a bug even when it renders perfectly*.

### What to change in polyitch itself

- `check.rs` — add a per-backend **scope/undefined-name** step alongside the
  syntax step, and fail the run when a backend has no such step configured
  rather than silently checking less for that language.
- The run summary must print `N skipped` next to `N checked`, and `--brag`
  should refuse to exit 0 while any backend is skipped for an environment
  reason that a stub could remove.
- Ship the DOM-stub and the two harness templates under `templates/` for
  web-target projects.


---

## FIELD NOTE — A SAVE FILE IS A LOSSY CHANNEL, AND IT NEVER SAYS SO (Rider v3.34, 2026-08-18)

Second note in this series, same standing rule. The first was about a check
that only parses; this one is about a check nobody thought to write at all.

### The defect

Rider's save payload was written early, when the seed, some scalars and the
party genuinely *were* the whole journey. Eleven versions of new state went in
around it and none of it went into the payload. Shop stock, well draws, the
ledger of who is dead, the scouted overworld, and eventually **the entire
simulated world history** were all silently discarded on reload.

It survived eleven versions because **a save/load bug looks fine**. The game
reloads. The rider is where they were. The mount is right. Nothing throws,
nothing logs, nothing 404s. You only notice if you go and look at the one thing
that was quietly reset — and the exploit it created (buy a shop out, reload,
shelves full) *rewards* the player for not looking.

### The generalisable rule

> **Persisted state is a lossy channel with no error reporting.** Everything
> about it must be asserted, because none of it will complain.

Two silent losses are worth naming because every project hits them:

| what you wrote | what comes back | warning |
|---|---|---|
| `new Set([...])` | `{}` | none |
| `new Map(...)` | `{}` | none |
| a method or closure on a stored object | the key is simply absent | none |
| `undefined` field | key absent | none |
| `NaN` / `Infinity` | `null` | none |

The third is the nastiest. Rider's overworld towns grow a `larder` whose ordeal
stages carry `test: (ctx, st) => ...`. A naive round-trip yields an ordeal that
*looks* complete and can never be passed — a soft-lock that arrives hours later
and cannot be traced back.

### What to add to a polyitch project template

1. **A round-trip harness, not an inspection.** Mutate the world, call the real
   serializer, `JSON.parse(JSON.stringify(...))` — which is what the storage
   layer actually does — restore into a *fresh* instance, and compare. Rider's
   is `tools/save_harness.mjs`.
2. **A purity fixture.** Walk the payload and fail on any `function`, `Set` or
   `Map` found anywhere in it. This is a dozen lines and it is the only thing
   standing between you and the larder trap:
   ```js
   const walk = (v, path) => {
     if (typeof v === 'function') bad.push(path);
     else if (v instanceof Set || v instanceof Map) bad.push(path);
     else if (v && typeof v === 'object') for (const k in v) walk(v[k], path + '.' + k);
   };
   ```
3. **Whitelist, never clone.** Serialize with an explicit list of fields per
   structure. A blind `Object.assign({}, thing)` is how live objects with
   methods get into a file in the first place. Store references **by id** and
   re-link on the far side — Rider stores factions by id because a faction
   carries a `ruler.fullName()`.
4. **Restore is not gameplay.** Rebuilding the world during a load re-ran the
   arrival: the revisit ledger ticked, the strategy layer took a turn, and the
   narrative pressure was applied a second time. A `_restoring` guard around
   the rebuild, honoured at each increment site, is the fix. **Any project with
   a load path that reconstructs state needs this flag**, and almost none have
   it until somebody notices the world aged while they were at lunch.
5. **Regenerate what the seed owns; store only what happened.** Rider rebuilds
   the board from the seed (so names, coats and home planes cannot drift) and
   lays the saved history over it. The save file stays small and the
   deterministic parts stay honest.

`polyitch` should carry the round-trip harness and the purity fixture as
templates for any project that declares persisted state, and `--brag` should
not exit 0 on a project that has a save path and no round-trip fixture.

---

## FIELD NOTE — THE GRAFT THAT WAS MOSTLY NOT IN THE BUILD (Rider v4.10, 2026-08-19)

**This is the largest single finding polyitch has produced, and it was invisible
from every angle the tool and the project were looking from.**

### What it looked like from outside

Rider of the Nine Planes at v4.00: twelve backends detected, twelve `pkg-`
directories, a generated glue file that named nine modules, a HOW THIS WAS MADE
page listing the languages by job, and a line-count table claiming 103,640 lines
of hand-written code across sixteen languages. `polyitch doctor` was green.
`polyitch build --graft` printed `Warnings: none`. The zip built. The page ran.

### What was actually in the page

| Backend | Declared in source | Reaching the browser |
|---|---|---|
| AssemblyScript | 3,263 lines, 224 exports across 6 modules | **9 exports** (one file) |
| Zig | 7 modules, every one with tests | **13 exports** (one file) |
| C++ | 6 translation units | **14 exports** (one file) |
| D | 298 exports, committed `.wasm`, working | **nothing** |
| Odin | 139 exports, committed `.wasm`, working | **nothing** |
| Grain | 66 exports, committed `.wasm`, working | **nothing** |
| Malbolge | 31 exports, committed `.wasm`, working | **nothing** |

Roughly **nine per cent** of the polyglot surface was in the shipped artefact.
Nothing failed. Nothing was red. The languages were decorative.

### Three separate causes, one shape

1. **ENTRY-POINT COMPILATION.** polyitch builds a backend's entry file
   (`zig/main.zig`, `assembly/index.ts`) and follows its imports, which is
   correct. What is NOT correct is that a project can have a `root.zig` that
   references every module and have **nothing reference `root.zig`** — so six
   tested Zig modules compiled for nobody. Same for five AssemblyScript modules
   that `index.ts` never imported.

2. **`.next()` ON A COLLECTED LIST.** The C++ backend called
   `util::collect_c_sources(...)`, took the first element, and called it "the"
   source. Right for a project whose entry `#include`s its siblings; wrong for
   every project that uses the language normally — and **silent**.

3. **A FAILED BUILD MEANT NO ARTEFACT.** Four languages had committed, working
   `.wasm` files in their own directories. Their compilers were absent from the
   machine (or unhappy), so the backend failed, so nothing shipped — even though
   a perfectly good module was sitting three feet away. That is the wrong
   disposition for a tool whose brief is *"a missing language never blocks the
   page."*

### The rule, generalised

> **ASK THE ARTEFACT WHAT IT EXPORTS. NEVER ASK THE SOURCE WHAT IT DECLARES.**

Every check that existed asked the source: line counts, file counts, the doctor's
backend detection, the brag parser. Not one of them opened the `.wasm` and read
its export section. The check that found all of this is four lines:

```js
const mod = await WebAssembly.compile(await readFile(file));
WebAssembly.Module.exports(mod).map(e => e.name);
```

It is now `tools/graft_audit.mjs` in Rider and it runs with the rest of the
suite. **Every polyglot project should have one.** It compares declared exports
against shipped ones per backend and fails when a whole source file is absent —
a stray name is usually an inlined helper, a whole FILE is the disease.

This is the same lesson as the v3.26 verifier note ("a check that has never
failed may be a check that is not looking") and the v3.90 game-side finding
(a guard on `g.world.walkable`, a method that never existed, silently froze
every NPC in the game for its entire history). **A thing that silently does
nothing is indistinguishable from a thing with nothing to do.** It keeps
arriving in new clothes because the failure mode has no symptom.

### What changed in polyitch (v0.9)

- **C++ backend compiles the whole module.** The entry file plus every `.c` /
  `.cpp` sibling in the same directory — not a recursive sweep, which would drag
  in vendored trees. What it compiled is PRINTED, because the remedy for a silent
  build is a loud one. (This immediately surfaced a second finding: `stable.cpp`
  used a `constexpr` destructor and **had never once been compiled**, so the
  error had been waiting since the day it was written. `-std=c++20` is now passed
  when any source is C++, because a multi-file backend is much likelier to use
  modern C++ than a hand-written `main.cpp` was.)
- **wasm-opt gets the modern feature set.** The moment C++ compiled more than one
  unit, emcc emitted `memory.fill` and wasm-opt rejected the module outright:
  *"bulk memory operations require --enable-bulk-memory."* The compiler's output
  was fine; the OPTIMISER was running a 2019 feature set. Bulk memory, sign
  extension, mutable globals, non-trapping float conversion, multivalue and
  reference types are now enabled — and if wasm-opt still refuses, **the
  unoptimised module is kept rather than the build failing**. A slightly larger
  module that works beats a missing language.
- **A prebuilt module beats a missing language.** A failed or unavailable backend
  now looks in its own source directory for a committed `.wasm`, copies it into
  the package, and says loudly that it is shipping something it did not build.
  Prefers `<lang>_module.wasm`, else the largest — largest because a module with
  more in it is the one somebody meant to ship. This is how a jam entry ships a
  language whose toolchain the judge does not have.
  - **And it must be COPIED.** The first version of this pointed the glue at the
    source path, which produced an absolute machine path inside a browser
    `fetch`. It worked on the machine that built it and nowhere else — the worst
    possible outcome, a bug that only exists for other people. The audit now
    asserts that every path the glue loads is inside the package.

### What every polyglot project should do about it

1. Add `tools/graft_audit.mjs` (or the equivalent). Run it in the suite.
2. Make each backend's entry file reference its siblings — one `comptime` block
   in Zig, one `export * from` block in AssemblyScript.
3. Commit a built `.wasm` beside the source for any language whose toolchain is
   not on every machine. It is not cheating; it is the difference between the
   language shipping and not.
4. **Count exports in the brag, not files.** `--brag` reporting "12 languages"
   from twelve directories is exactly the claim that was false here.

### The number afterwards

Zig 13 → 139 exports. AssemblyScript 9 → 342. C++ 14 → 23 (six units, all
compiling for the first time). D, Odin, Grain and Malbolge from nothing to 298,
139, 66 and 31. **The graft went from about 9% shipped to complete in one
afternoon, and not one line of game code had to change to do it.**

---

## THE PACKAGE IS NOT THE BUILD — condensing what a backend ships

*Added v4.75 of Riders of the Nine Planes, when the release crossed itch's
file ceiling and the search for the fat found it in the last place anyone had
been looking: the toolchains' own output.*

### The finding

`polyitch` copies each backend's publish output into `pkg-<name>/` verbatim,
which is the right default — the toolchain knows what it needs and polyitch
does not. But "what the toolchain emits" and "what the browser fetches" are
different sets, and for one backend the gap is enormous:

```
pkg-csharp        14 real files, 4.3 MB
                  18 sidecars,   3.0 MB    <- .gz and .br twins
                   2 host files             <- web.config, *.endpoints.json
```

`dotnet publish` writes every asset **three times**: the file, `file.gz`, and
`file.br`. That is correct for a host configured to serve pre-compressed bodies
by content negotiation. itch.io serves the bytes it is given. Grep the shipped
runtime and **not one line of `dotnet.js`, `dotnet.runtime.js`, `main.js` or
`blazor.boot.json` names a `.br` or a `.gz`** — the only file in the whole tree
that lists them is `RiderCatalog.staticwebassets.endpoints.json`, the ASP.NET
routing table that exists to tell such a host about them, and which a browser
in a static deployment never fetches.

**Eighteen files and three megabytes in every zip since the C# backend landed,
for a server that is not there.** Nobody had measured, because the backend
worked and a working backend does not invite inspection.

### The rule, and why it is a sweep and not a list

Hardcoding `*.br` and `*.gz` into a skip list would work today and rot the
first time a toolchain ships a loader that really does prefer the brotli copy.
So it is **proved per build**:

> A sidecar is dropped only when it is a `.gz`/`.br` twin of a file that also
> ships, **and its name appears in no shipping text file** — `.js`, `.json`,
> `.html`, `.mjs`, `.css` — outside the host metadata.

The ordering is load-bearing and deliberate. The endpoints table is the one
file that lists all eighteen sidecars, so it is classified as host metadata
**first** and then excluded from the reference sweep. Plant a genuine
`fetch('_framework/dotnet.native.wasm.br')` in the loader and the sweep finds
the string and **every sidecar stays** — verified by doing exactly that and
watching the count fall from 20 to 19.

### Nothing is deleted

All of it remains on disk and in `_ARCHIVE_FULL.zip`, which is the full
blossoming and is not bound by the file cap. This is a **packaging** decision,
not a pruning one. The distinction matters: a future toolchain change, a
different host, or a curious reader all still have the complete output.

### What this means for polyitch itself

- **`polyitch doctor` should report, per backend, `files shipped` vs `files
  fetched`.** Detection and reachability are different facts — the same lesson
  the graft audit learned about exports — and now so are *emitted* and
  *served*. A backend can be perfectly healthy and still be carrying two thirds
  of its file count as ballast.
- **`polyitch pack` should apply the reference sweep by default** and print
  what it dropped with the byte figure. Silent omission reads as "there was
  nothing there".
- **Never assume a `pkg-` directory is irreducible because a toolchain wrote
  it.** `pkg-csharp` was 32 files and 7.3 MB; 20 files and 3.0 MB of that were
  addressed to a server that does not exist in this deployment. The other
  backends here were checked in the same sweep and are clean — which is itself
  worth recording, so the next reader does not re-run the search.

### The companion measurement, for the asset side

The same release consolidated 446 generated assets into a single ATL1 container
at **101.1% of the loose bytes** — see the *Enhance and Condense* chapter in
`POLYASSET_PLAYBOOK.md` for the format, the two failed attempts that preceded
it, and the rule that a container may only replace a loose file it has been
*proved* to hold. The two halves are the same discipline pointed at art and at
toolchains: **measure the bytes before you believe the file count**, and **omit
nothing you have not proved is served from somewhere else.**

---

## THE ARBITRATION LANGUAGE — why a project eventually wants hand-written WAT

*Added v4.95, when Riders of the Nine Planes added its seventeenth language and
it turned out to be WebAssembly itself.*

### The problem no compiler can solve for you

This project requires one function to behave identically in six languages,
because the world is generated from a seed and a border that hashed
differently on two machines would cut a gate on a different tile. Here is the
same machine instruction, asked for six ways:

```
JavaScript   Math.imul(a, b)          a library call, because * on two large
                                      ints gives you a double
Rust         a.wrapping_mul(b)        opt-in; a plain * PANICS in debug
Zig          a *% b                   a separate operator
C            (int)((unsigned)a * b)   signed overflow is UB; the cast is the
                                      only thing making it legal
Go           int32(a * b)             defined, but only after a cast
```

Five languages, five workarounds, four of them fighting their own type system
to reach one instruction. And every one of those compilers is entitled to
reassociate the arithmetic, which is the other way a hash quietly changes.

**In WAT there is nothing to work around: `i32.mul` IS wrapping multiplication;
there is no other kind.** `i32.shr_u` and `i32.shr_s` are different
INSTRUCTIONS rather than a flag on one, so the logical-shift mistake cannot be
made quietly. `i32.rotl` exists, so the universal hand-rolled
`(x << n) | (x >>> (32 - n))` — which JavaScript gets right at `n = 0` only by
accident and C calls undefined behaviour outright — never has to be written.

So the `.wat` is the **REFERENCE**, and the other five are checked against it.
458 bytes, assembled by `wat2wasm`, no compiler involved at any point.

### What this means for polyitch

- **`polyitch` now has a `wat` backend**, and it is the only one that runs an
  ASSEMBLER rather than a compiler. `wat2wasm` does not decide anything; the
  mapping to bytes is one-to-one, which is the entire point.
- **It passes no optimiser flag and must not.** Every other backend takes
  `-Oz` or `ReleaseSmall`; here an optimiser would be actively wrong, because
  the reason the file is WAT is that nothing may reassociate its arithmetic.
- **Detection is a `wat/` DIRECTORY, not a `*.wat` glob.** Most `.wat` files in
  the wild are `wasm2wat` output kept for reading, and recompiling those would
  launder an artefact back into a source. A hand-written module is a
  deliberate act, and deliberate acts get their own folder.
- **`doctor` should describe it as an ARBITRATION decision, not a performance
  one.** A WAT module is almost never faster than the C twin and is not trying
  to be. Reporting it beside the optimising backends without that sentence
  reads as though the user forgot to pick a real language.

### And the boundary polyitch should state rather than paper over

The same release added **GLSL**, and GLSL does **not** belong here. polyitch's
contract is *detect extra-language sources, compile each to Wasm, write one
glue file* — and a shader cannot become Wasm. Its compiler ships with the
user's graphics card and runs at page load.

The honest handling is to say so: GLSL is carried as an **asset** by polyasset,
not as a module by polyitch. Forcing a `ShaderBackend` into the
`LanguageBackend → WasmArtifact` shape would have produced a backend that
detects a language, emits nothing, and reports success — which is precisely the
*declares-but-does-not-ship* defect the graft audit exists to catch, committed
on purpose by the tool that catches it.

**A packager should refuse to host a language it cannot host, out loud.**


## FIELD NOTE — FIVE BACKENDS, FIVE DIFFERENT LIES (Nightside Breathing v0.50, 2026-09-06)

A greenfield jam game grafted nine languages in one sitting. Eight of the nine
failed on the first attempt, and **not one of them failed for the reason the
error message suggested**. Recording all five, because every one of them will
happen again and four of them cost more time to diagnose than to fix.

**1. PowerShell eats native flags before the compiler sees them.**
`& $clang --target=wasm32 -Wl,--no-entry ...` does not fail at the compiler — it
fails at the PARSER, with `Missing argument in parameter list`, because
PowerShell reads `-Wl,--no-entry` as a cmdlet parameter with a malformed
argument. The build script never ran. **Quote every native argument**:
`& $clang '--target=wasm32' '-Wl,--no-entry' ...`. This bites any `tools\*.ps1`
that drives a compiler, which is all of them.

**2. `--export=memory` is not a thing (Zig / wasm-ld).**
`error: wasm-ld: symbol exported via --export not found: memory`. Memory is not
a symbol in the symbol table; it is a section. The flag is **`--export-memory`**,
with no `=name`. Easy to fix, easy to misread as "Zig cannot export memory".

**3. `--exportRuntime false` makes asc build the wrong thing (AssemblyScript).**
`--exportRuntime` is a BOOLEAN SWITCH. Passing `false` as the next token makes
`asc` treat it as a second input file. It does not error usefully — it just does
not produce your module. With `--runtime stub` the runtime is not exported
anyway, so drop the flag entirely.

**4. TinyGo needs a `go.mod` even for one file with no imports.**
`go: go.mod file not found in current directory or any parent directory`. A
three-line `go.mod` fixes it. Worth knowing because the source genuinely has no
dependencies and the requirement looks like it should not apply.

**5. GRAIN HAS A FOREIGN ABI, AND THIS IS THE ONE THAT MATTERS.**
Every other backend in this tree — C, Rust, Zig, D, Odin, TinyGo,
AssemblyScript — shares C's calling convention, so a JS `Number` passed to an
`i32` parameter Just Works and a graft can be wired up by guessing. **Grain does
not.** Simple numbers are **tagged `(n << 1) | 1`** so the runtime can tell an
immediate from a heap pointer by the low bit, and booleans come back as two
sentinels separated by the sign bit: **true `0xFFFFFFFE`, false `0x7FFFFFFE`**.
`_start` must be called first to initialise the heap.

Handing Grain a bare `3` does not return a wrong answer. It **traps on
`unreachable`**, because 3 is an even-tagged value the runtime dereferences as a
pointer into a heap with nothing there. Also: Grain 0.6 renamed `export` to
**`provide`**, and requires a `module Name` header.

Its exports are cleanly named (`waveAllowed`, `lose`, `win`) — no mangling — so
everything about it *looks* ordinary from `wasm-objdump`. Only calling it reveals
the convention.

### The rule this reinforces: THE PROBE IS NOT A FORMALITY

`POLYGLOT_ITCH_PLAYBOOK` already says a `.wasm` that loads but computes the
wrong number is worse than one that 404s. Grain is the concrete proof. The
loader here refuses to install any backend until it reproduces the JS twin's
answers on a handful of known cases, and that gate is the only reason a
tagged-integer ABI was found in minutes instead of shipping as an intermittent
"the game sometimes decides you lost" bug.

**Corollary for the twin rule:** because the probe asserts wasm/twin agreement,
the graft can be loaded **without `await`** — start the game on the twins, swap
each backend in as it lands. Nobody waits on the download, and a slow or absent
module is indistinguishable from a fast one. This build does that, which is what
makes Grain's **204 KB for three predicates** affordable at all.

### Budget note worth carrying forward

| Language | Module | Bytes per job |
|---|---:|---|
| AssemblyScript | 0.1 KB | 2 functions — the best in the tree |
| WAT | 0.1 KB | 1 function |
| Zig | 0.5 KB | 2 functions + 5 buffer accessors |
| Rust | 0.6 KB | 3 functions |
| D (ldc2) | 1.0 KB | 3 functions + a CTFE table |
| C (clang) | 2.1 KB | the whole dissolution kernel |
| Odin | 2.3 KB | 2 functions |
| Go (TinyGo) | 19.6 KB | 1 function — TinyGo still ships a runtime |
| **Grain** | **32.5 KB** (209 KB raw) | **3 predicates — still the worst in the tree** |

Grain bundles its runtime and garbage collector and there is no `--no-gc` for a
module that never allocates. If a build is anywhere near the 500 MB / 1000-file
ceilings, or is trying to be a small download, Grain is the first thing to cut
and the honest note is that its job is three integer comparisons.

### CORRECTION, same sitting: wasm-opt DOES shrink Grain, by 6.4×

The first draft of this note said Grain could not be optimised, because `-Oz`
refuses its output with `[wasm-validator error] ... return_call* requires tail
calls`. That read as "wasm-opt rejects this module". It is not what the message
says. It says the FEATURE IS NOT ENABLED — Grain emits tail calls, and
`--enable-tail-call` is all it wanted:

```
wasm-opt -Oz law.wasm -o law.wasm.opt --enable-bulk-memory --enable-tail-call
209,172 bytes  ->  32,513 bytes      (6.4x, and it still passes every probe)
```

The optimised module was then loaded in Chrome and re-probed: same three
predicates, same answers, tagged ABI intact. So the earlier "leave it" was
advice to ship 176 KB of avoidable bytes on a hunch about browser support that
was never tested.

**Two rules fall out of this, and the second is the general one.**

1. **Always pass the features the producer used.** `--enable-bulk-memory
   --enable-tail-call` should be the default flag set for `wasm-opt` in any DPS
   build script. A toolchain that emits a post-MVP feature is not exotic in
   2026; it is normal.
2. **Never conclude "the tool rejects this" from a validator message about a
   FEATURE FLAG.** Read which of the two it is. A rejection is a fact about the
   module; a disabled feature is a fact about your invocation, and one of those
   is your fault.

**Operational note:** on a module this size `wasm-opt -Oz` takes minutes, not
seconds. Run the wasm pass in the background, and **write to a temp file and
move it into place on success** — an interrupted in-place `-Oz` leaves a
half-written `.wasm` that the packager then trips over with `PermissionError`
while the optimiser still holds the handle. `tools/build_wasm.ps1` does the
temp-and-move; a naive `-o` onto the input does not.

## FIELD NOTE — THE GLUE OWNS THE RUNTIME (Hidden Warmth v0.42, 2026-09-09)

Four things a game's own `polyglot.js` got wrong while wiring five backends
for real, all of which look like success from the outside.

**1. Do not hand-instantiate a TinyGo module.** TinyGo imports a runtime that
only `wasm_exec.js` provides, and it must be loaded as a **classic script**,
not an ES import. A hand-rolled `WebAssembly.instantiate(buf, {})` on a TinyGo
`.wasm` either throws or instantiates and then traps — and the trap is caught
by the fail-soft wrapper, so the page plays perfectly with the JS twin
answering and nobody notices Go is dark. Same failure class as the Grain/Odin
WASI shim recorded in the glue's own header comment.

> **The generated `polyitch_glue.js` is the loader. A game's own module layer
> should ADOPT `window.polyitch.modules.<name>` and only fetch for itself as a
> fallback for a slot the glue did not fill.** That is what the documented
> interop surface is for.

Hidden Warmth's `bootPolyglot()` now waits briefly for the glue, maps
`warmth_names` / `zig_module` / `go_module` / `as_module` / `python` onto its
own slots, and direct-fetches only the leftovers — and deliberately does **not**
direct-fetch Go, because a module that traps is worse than a twin that answers.

**2. A backend that has never appeared in `live/polyitch/pkg-*` has never
built** — whatever the ROADMAP's line count says. Hidden Warmth's ROADMAP had
carried a `Zig 6` row since v0.10. The Zig source used Rust-shaped
`fn … -> T` and an `i32` literal that does not fit in an `i32`; Zig 0.16
rejects both, so the backend had failed on every run and the twin had answered
every time. Six lines were counted, zero were compiled.

Zig 0.16 form: `fn f(a: i32) u32 { }`, `@as(u32, @bitCast(x))`, `@intCast(x)`,
wrapping ops `*%` / `+%`. **Read the build output for `backend X failed`, and
list `live/polyitch/pkg-*` afterwards.** A green summary box counts the
backends it *tried*.

**3. `application/wasm` or the whole graft is a lie.** Served without that
MIME, `instantiateStreaming` refuses the module, every backend falls back to
its twin, and the page is *perfect*. `polyitch serve` sets it; a game's own
testbed must too (`TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.2 §The paired web
testbed). Then confirm on glass: HOW THIS WAS MADE should name which backends
actually answered **this boot**, not which ones exist.

**4. A `--graft` changes the Electron exe.** The graft rewrites
`live/index.html`, and the wrap loads that file. Run the graft **before**
`npm run dist`, never after, or the exe ships the pre-graft page while the web
build ships the post-graft one. Order for a sitting that touches both:
**polyitch → polyasset → zips → dist**, each alone.

## THE VISUAL RULE, RESTATED AS AN ARGUMENT

§The visual rule says a graft must be *seen* to count. The sharper reason,
learned the day a paired browser build caught a nine-version navigation bug:

> **A second implementation of the same rule is what makes the rule
> checkable. The twin is its own oracle.**

That is why a go-polyglot sitting with **no performance-facing change** still
produces real work rather than decoration — it manufactures something for the
next answer to be checked against. Full argument, and what it means for
working with an assisting model:
`TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` v1.2 §Why the twin is worth its weight.

So when a sitting adds a language and the player sees no new frame, **say what
it bought** in the ROADMAP entry — a readable reference for a rule, a headless
gate, a parity test — instead of apologising for the absence of a benchmark.

## FIELD NOTE — THE SWEEP THAT ASKS FOR ARTEFACTS (Hidden Warmth v0.64, 2026-09-10)

A peristaltic sweep is the easiest thing in this house to *claim*. The line
count grows, the ROADMAP says nine languages, and none of that is evidence.
This tree has now twice shipped a backend that had never compiled once
(Zig, v0.10–v0.42) and a module nothing fetched. So the sweep ends with a gate
that asks for artefacts:

```
node tools/verify_sweep.mjs
```

1. **Every backend has a module on disk**, and it is bigger than 64 bytes. A
   backend with no `live/polyitch/pkg-*/` folder has never built, whatever the
   line count says.
2. **Every module is reachable by the loader** — named in the grafted glue, or
   in the game's own candidate list. polyitch's own doctor already warns about
   this ("in the package and the glue never fetches it"); make it fatal.
3. **Every claim has three implementations that agree** — for a sound bank:
   the baked file, the house encoding, and the live twin.
4. **Nothing a compiler dropped is in the web root** (below).

Copy this gate into any game that goes polyglot. It is fifty lines and it is
the difference between a graft and a press release.

### THREE INSTALLED BACKENDS THAT WERE NEVER REACHABLE

`tools\polyitch.ps1` prepends cargo, zig, tinygo, go, emsdk, binaryen, wabt
and LLVM to PATH — and **not** Odin, LDC or Grain, all three of which were
sitting installed under `D:\toolchains`. `doctor` therefore never detected
them and no game had ever used them. Adding the three paths to the launcher
is the whole fix.

> **A backend the launcher cannot see does not exist.** When a toolchain is
> installed and a project still shows no such backend, suspect the PATH the
> launcher builds before you suspect the detect rule.

Hidden Warmth went from six backends to nine in one sitting on the strength of
that one line: **Odin** on the mote field, **D** on the sound-bank envelopes,
and hand-written **WAT** on the light.

### THE ARBITRATION LANGUAGE, IN PRACTICE

§The arbitration language argues that a project eventually wants a module
nobody's compiler wrote. Hidden Warmth now has one — `wat/light.wat`, the
smoothstep falloff and radius of every light in the crust — and the argument
holds up better in practice than on paper:

- It is the **only** module in the tree with no optimiser, no codegen and no
  toolchain version between the source and the bytecode. When Rust and Zig
  disagree about a number, this is the neutral party.
- It satisfies the visual rule by construction: what it returns is the glow
  around every hearth. You can point at it.
- It is genuinely readable. `(i32.div_s (i32.mul (local.get $t) ...))` in
  fixed point is *more* legible than the same smoothstep hidden in a shader,
  because nothing is implicit.

Pick something small, arithmetic, and visible. A falloff curve, a damage
table, a layout constant. Not a hot loop — WAT is the arbitration language,
not a fast one.

### COMPILER LEAVINGS IN THE WEB ROOT — gate 3, and it bit

§The two gatekeepers, gate 3 says to check what a build leaves behind because
those files ride into an upload. It bit here: **LDC drops its intermediate
`d_module.o` beside the module**, and `pkg-d/` is *inside `live/`* — so the
object file rode into a Kind=HTML zip and into the Electron asar, unnoticed,
where an upload scanner has every right to object to it.

Fixed in the tool (`src/backend/dlang.rs`): the backend now sweeps `.o`,
`.obj`, `.pdb`, `.ilk`, `.exp` and `.lib` out of its own package directory
after a successful build, by extension rather than by filename, because `-of=`
decides the stem. The game's packager skips them too, as belt and braces.

> **A backend that writes into the web root owns cleaning it.** Check every
> backend you add: run it once, then `ls` the package directory and ask which
> of those files a browser will ever ask for.

## AUTHORED BUT NOT DELIVERED — the audit, generalised (Hidden Warmth v0.72, 2026-09-10)

§The thousand-file cap names this defect for assets: a corpus grows and almost
none of it is fetched by anything. **It is not an asset problem.** It is what
happens to every list a game keeps, and it is invisible because nothing about
it looks like a bug.

Hidden Warmth ran the audit for the first time at v0.72 and it found
**fourteen** in a tree that had passed ten other gates that morning:

| Class | What it looked like |
|---|---|
| dead import | nine names imported into `game.js` and referenced nowhere |
| orphan export | twenty-three exports nothing outside the file ever named |
| **promise** | six features documented, described on glass, and never wired |

The third class is the one worth the gate. The splash page that said *"what
you are carrying is on the log"* and printed prose about it. The Library that
said the field notes quote Fourier and Carnot, with the quotes sitting in a
module and on no screen. A visor whose entire job is q = −k∇T, with **k not on
the scan card**. And an accessor — the one the whole paired-build design in
that game's `docs/WEB_PAIR.md` rests on — that was written, documented,
exported, and **never once called**, which quietly made the tier a claim
rather than a mechanism.

> **A feature that is described and not wired is worse than a missing one.**
> A missing feature is a known gap. A described one is a lie in the
> documentation, on the store page, and on the jam entry form.

### The gate

`tools/verify_orphans.mjs` — copy it into any DPS game. It asks:

1. every enemy/unit is in a spawn pool, and any behaviour it declares exists
2. every menu or splash page id renders something
3. every asset on disk is fetched by some module, the page, or a manifest
4. every trait/flag is both granted by something and read by something
5. every generated room kind has its field note
6. every module is imported; every **named import is used**; every export is
   named outside its own file
7. counts, printed, so the row is auditable rather than asserted

**Fix by delivering or privatising. Never by adding to an allowlist** — the
allowlist is how an audit dies, one justified exception at a time. Of the
twenty-three orphan exports here, thirteen were generator internals that
simply stopped being exported (nothing deleted: they keep doing their job,
they stop advertising a contract nobody signed) and six were delivered.

### For a jam specifically

"Playable / near-complete" is a claim on an entry form. A bestiary where six
of sixteen creatures never spawn is not near-complete, it is a table — and
a jam runner clicking Play has no way to tell the difference except by not
finding them. Run the audit before you write that row.

### The sibling failure: content that outgrows its own guarantees

Same sitting, and it is the mirror image. Nine new chamber shapes were added
to seven existing ones, and a third of the new chambers had **no continuous
smooth floor anywhere** — so the game's core verb, which needs a clean run to
build momentum, had nowhere to happen in them. Every navigation gate stayed
green: the rider could cross those chambers perfectly well.

> **When you multiply the content that satisfies a constraint, check the
> constraint again.** The spine guaranteed a rider could CROSS a chamber. It
> never guaranteed the thing crossing is *for*, because with seven hand-drawn
> shapes it never had to.

The fix belongs in the generator, not the threshold: the walk band now gets
footing by construction. 69% → 99%. Resist the pull to relax the assertion —
the assertion was the only thing that noticed.

## FIELD NOTE — THE GLUE REGENERATED FOR ONE BACKEND, AND DEMOLISHED EIGHT (Hidden Warmth v0.80, 2026-09-10)

To vendor Pyodide, the Python backend had to be rebuilt so its generated
loader would stop pointing at a CDN. The obvious command:

```
polyitch build --path <game> --graft --languages python
```

It worked. It also rewrote `live/polyitch/polyitch_glue.js` **for python
only**, leaving `pkg-rust`, `pkg-clang`, `pkg-d`, `pkg-odin`, `pkg-wat`,
`pkg-zig`, `pkg-go` and `pkg-as` on disk, compiled, and referenced by nothing.

**Nothing failed.** The page loaded, the game played, every rule was correct —
because the JS twins answered. That is the twin doctrine doing its job, and it
is exactly why this failure is silent. `PG.who()` would have shown it, but
only if someone looked.

### The rules

1. **`--languages X` is not a scoped build. It is a scoped build plus a full
   rewrite of a shared artefact.** Treat any flag that narrows a build as a
   flag that may widen a deletion.
2. **Restore from the last FULL zip.** That is what KEEP-FOREVER is for, and
   it is the first time in this project's life the archive was actually
   needed. It took thirty seconds because the zip existed.
3. **Gate it.** Every `pkg-*` directory on disk must be named by either the
   generated glue or the game's own loader. Anything else is a compiled
   backend answering nobody.
4. **Check `PG.who()` on a real boot after any tool run.** Not the file list —
   the boot. Ours reports ten of ten; before the restore it would have
   reported one.

The sibling tool did the identical thing the same afternoon:
`polyasset convert --graft` regenerated `polyasset_glue.js` and removed a
`field()` the game depended on. **A generated file cannot hold a local fix.**
Put the fix in the tool's template and re-graft.

---

## FIELD NOTE — OFFLINE-COMPLETE IS A PROPERTY OF THE ZIP, NOT OF YOUR MACHINE (v0.80)

polyitch's Python backend emits **one of two loaders** depending on whether it
found `vendor/pyodide/` at build time — and it is right to decide that at
build time rather than probe at runtime. This tree had the CDN one for
seventy versions, and every test passed, because every test ran on a machine
with a network.

A jam judge opens your zip on whatever they have. An itch HTML page behind a
corporate proxy, a laptop on a plane, a browser with a blocklist: the Python
module is simply absent, and you will never hear about it.

**Vendoring is five files and 11.9 MB** for Pyodide 0.26.4:

```
pyodide.mjs  pyodide.asm.js  pyodide.asm.wasm  python_stdlib.zip  pyodide-lock.json
```

into `<project>/vendor/pyodide/`, then a normal `polyitch build` copies them
into `pkg-python/pyodide/` and regenerates the loader to match. Gate it: the
loader must not contain a CDN hostname.

> The same argument applies to anything the page fetches from a host you do
> not control. The rule is not "avoid CDNs"; it is **the zip must play with
> the network unplugged**, because that is the only version of the zip you can
> make promises about.

---

## GRAIN — THE TENTH LANGUAGE, AND THE FIRST FUNCTIONAL ONE (Hidden Warmth v0.80)

Nine systems languages in a graft all agree with each other about what a
program is. Adding a tenth of the same family buys line count. Grain buys a
different **argument**, and the argument is worth stating before the mechanics:

> There are six transport regimes in this game and there is no seventh.
> Grain's compiler will not build a match over `(material, band, riding)` that
> leaves a combination unanswered. **The lookup table cannot develop a hole.**

Every other backend would express that as an integer and a chain of `if`s,
and the day someone adds a seventh material the chain falls through to
whatever the last `else` happened to be. That is the visual rule satisfied by
a *guarantee* rather than by a picture: what the player sees is a REGIME line
on the visor, and what the language contributes is that the line is always
answerable.

### Four gates, each hiding the next

1. **It imports WASI.** Every Grain module imports
   `wasi_snapshot_preview1.fd_write`, even one that never prints. No WASI
   namespace → instantiation fails outright.
2. **`fd_write` must report what it wrote.** A stub that returns 0
   instantiates *successfully* and then traps with `unreachable` when the
   runtime starts, because the runtime reads back the byte count it was
   promised. Walk the iovecs; store the total at `nwrittenPtr`.
3. **`_start()` first.** The runtime initialises the heap there. **polyitch's
   generated glue does not call it**, which is the practical reason a Grain
   module in a graft needs its own loader in the game rather than riding the
   shared one. Worth knowing before you spend an hour on the glue.
4. **Numbers are tagged immediates.** `(n << 1) | 1` in, `v >> 1` out. A raw
   `10` gives `UnknownNumberTag` — and that message only appears once gate 2
   is already correct.

### The hazard that survives all four

**Grain's `/` is exact rational division, and a non-integer Number is
heap-boxed.** `26 / 4` is `6.5`, which crosses the ABI as a *pointer*, and
decoding a pointer with `>> 1` yields plausible-looking garbage rather than an
error. Define one `idiv` using `Number.trunc` and use it for anything that
crosses the boundary.

### Probe before you claim

The loader calls one export whose answer the JS twin also knows, and refuses
the module if the answer is wrong:

```js
const probe = fromGrain(exports.regime_code(toGrain(200), toGrain(0), toGrain(0)));
if (probe !== 3) continue;      // next candidate, then the twin
```

**A module that instantiates and lies is worse than one that is absent**,
because the twin would have been right. This is the cheapest possible version
of §FIVE BACKENDS, FIVE DIFFERENT LIES and every graft should have it.

- **2026-09-12 — polyitch 0.1.15: detection follows the house layout (Write This Down v0.72).**
  `doctor` reported 4 of 9 live backends on a tree whose `build_wasm.ps1` compiled all nine, because detection
  was a list of fixed filenames (`zig/main.zig`, root `Cargo.toml`, `go/main.go`, `assembly/index.ts`, a `wat/`
  folder) and the house keeps one source per job (`zig/glitch.zig`, `rust/scribe/Cargo.toml`, `go/house.go`,
  `assembly/countdown.ts`, `kernels/wtd_seal.wat`). `backend::dir_has_ext` now treats a folder of sources as a
  backend; rust looks one level under `rust/`; wat accepts `kernels/`. 51+3 tests green. The tool and this note
  moved in the same sitting (§The playbook and the tool grow together). Also: a wrap that hosts `live/` over
  `file://` runs every fetch-based graft on its twin — `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK` §What the Rosebud export taught.


## 2026-09-19 — Riders v7.80: Malbolge can carry citations (the brag gate, generated code)

- `polyitch brag` reported **Malbolge UNEARNED / 0** — 90 files, 3,567
  generated lines, and no `TECHNIQUE` the parser could read, so the whole
  run exited 2. Generated programs cannot cite in their own body, but the
  seal `.mb` files were ALREADY documents with `#` headers (the loader takes
  the fragments from `seal-ciphers.js`, never from the `.mb`). The generator
  (`tools/gen_seals.py`) now writes a `TECHNIQUE CITATIONS` banner into every
  header; 81 files × 3 = 243 citations; EARNED.
- **The banner's entry form matters.** The first attempt wrote prose lines
  (`the j seam - ...`) and still read as 0: `banner_entry` accepts an
  ALL-CAPS leading word or a **backticked subject** followed by a separator.
  Write `` `j-seam` - why `` and it counts. Read `src/brag.rs::banner_entry`
  before inventing a house style.
- **Verify the regeneration is a no-op where it must be.** `sha256sum
  live/src/seal-ciphers.js` before and after `gen_seals.py`: identical
  (`3f3ba179…`). A generator that touches its data output when you only
  meant to touch headers would be a silent content change.
- **Twelve of twelve EARNED is the bar for a "full polyitch brag run".** Do
  not report a brag run as done with a language UNEARNED; the exit code is
  the report.


## 2026-09-19 — Riders v7.98: the Odin season, asked (a polyitch NEED)

- **The join pattern for a stateful kernel:** reset → upload the plane's
  parcels (held ground first so a nine-region plane fits the Odin's eight
  without dropping a holding) → borders → garrisons → align the kernel's
  own calendar to the game's (advance its turn counter) → read every
  house's DESIGN before anybody moves (the reason, visible) → let the
  non-player houses act → read the register back and move the JS board
  from the diff, narrating the aim. The JS board stays the truth between
  seasons; the kernel is re-uploaded every time.
- **A seatless house is cut off everywhere** (the kernel's own proof), and
  a house flagged seatless spends every season "relieving" itself. The
  first holding a house has on a plane is its seat there.
- **Calibrate the purse on the shipped bytes:** at the Odin's own 125 a
  lone house never takes free ground; at 250 it always does. A single
  scale for every house (the kernel's own `scale` doctrine) plus the
  house's board power keeps it visible and fair.
- **Bridge void exports with an existence check**, not `prefer(...)`: a
  void answer is `null` to `callOn`, which reads as "no module".

## 2026-09-19 — Riders v8.07: the engines that were never started (polyitch 0.1.16)

- **"Instantiates" is not "runs".** Five Grain modules passed `graft_audit`,
  `unship_audit` and `wasm_audit` for twenty versions and had never answered
  a call: Grain initialises its heap in `_start`, the generated glue never
  called it, and every export trapped. The audits count exports and names;
  none of them CALLS anything. Before believing a module is alive, drive one
  export in the running app (`_out/probe_grain.mjs` is the shape: attach
  CDP, `checkCount()`, read the raw value, call `_start()`, call again).
- **The tell:** a Grain `checkCount()` that returns an odd number
  (21 = `(10 << 1) | 1`) and a `checkAll()` that traps with *memory access
  out of bounds*. `UnknownNumberTag` on stdout means the numbers were
  passed raw.
- **The fix belongs in the generator, not the game.** polyitch 0.1.16
  `glue.rs`: a module whose imports name `wasi_snapshot_preview1` and whose
  exports include `_start` is started once, after instantiation, in its own
  try/catch. The game's copy of the glue was patched the same way (a
  regenerate from 0.1.15 would have undone it — snapshot first, always).
- **Names are half the bridge.** `PROOF_FAMILIES` asked for `grain_lists`;
  the loader registers `lists`. Try both spellings, or read the loader's
  `modules = {…}` block before writing a family row.
- **A tagged ABI wants one idiom** (`grainCall`: tag every argument,
  untag every numeric answer, `null` on absence or throw) and every caller
  keeps a JS twin ported from the `.gr` tables row by row, with a harness
  fixture (74) that holds the twin to the table.
- **What woke up decided things the same day:** lists.gr judges the tilt,
  herald.gr is the crowd (cheer / jeer / riot, booked into the settlement),
  reckoning.gr prices a chronicle entry. A polyglot NEED pass is not done
  when the module answers; it is done when the module's answer is the one
  the player feels.
- **Go's sentence mills want a reader, not a bridge.** `marshal_pass` and
  `marshal_crossing` were bridged in spirit since v4.10; the reader is a
  ten-line helper at the call site (`marshalCall`, `heraldCrossing`) that
  logs the sentence after the JS record line. Put the herald where the
  fact lives: `ways` and `days` are known in `crossSection`, not in
  `arriveAt`.

## 2026-09-19 — Riders v8.18: the twin is the state (surveyor.js)

- **Reads through a module that another caller also writes are not reads.**
  The Surveyor asked the Odin `cd_holder` after `campaign.js` had `cd_reset`
  the same plane slot. Rule adopted: the JS twin is the ONLY state; every
  twin write sets `odinStale`; `odin()` re-uploads all planes when stale and
  only then answers; a foreign user calls `odinDirty()`. The module still
  DECIDES the turn and the settlement (`cd_turn` / `cd_settle`) and the
  answer is read straight back, so the shipped bytes stay proved live and
  the parity harness (twin vs raw Odin) is untouched.
- **Read-back needs the rule when the module exports no reader.** The Odin
  has no `cd_garrison` / `cd_is_seat`; the twin applies the same hand-over
  rule it would have (revolt: garrison 0, seat false; a taken field: the
  victor's ground × 5) when `cd_holder` changes.
- **Hand the kernel what it asked for.** `cd_add`'s `ground` is a KIND (open
  / wood / marsh / crag); the game had been passing the strength number for
  three versions. Now `holding.groundCode()` from the census.

## 2026-09-19 — Riders v8.30: the kernels read the same ground

- **One produce table for every house.** The Odin campaign's budgets, the
  board's arrears, the player's strongbox and the Total War wings all read
  `holding.produce()` on a census — the plane's tiles when you stand on
  them, `syntheticCensus(arcana, section)` when not. When a rule needs "what
  does this ground pay", call that; do not add a second table.
- **Scale at the wing, not in the kernel.** `odin/battle.odin` takes strength
  only; supply × morale is applied by `armyOf` (`opts.scale`) before
  `bt_add_*`, so the kernel's proofs stay untouched and the parity harness
  still holds. If the Odin ever grows a morale input, thread it through
  `battle.fight(opts)` — the seam is marked.
- **The company as wings.** `house.company` on the player's board house is
  the shape (`{ horse, foot, levy, garrison }`); `sinews.companyWings`
  turns it into WING/FORM rows. Anything that wants a follower's worth in a
  line calls `companions.followerForce(c)`.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Drive every advertised graft and compare its results with the JS twin; fallback success does not prove the graft loaded.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.

## FIELD NOTE — WAT WAS INVISIBLE TO --brag (polyitch 0.1.18, Castle of Fortune, 2026-09-29)
`.wat` had no entry in `language_of`, and `;;` comment lines were not stripped before looking for `TECHNIQUE:`.
Both fixed (FINDING 4). Also: the engine hint now reports `Three` for importmap / vendored three.js clients.
A split worth copying: keep pure data + deterministic pickers in a THREE-free module (`siege.js`) and the models in
another (`siege3d.js`), so Node (golden-case export) and UE5 (C++ port) can read the same logic.

## FIELD NOTE — Cattier v3.56: first graft into a Phaser game, four polyitch fixes (Copilot CLI)
Getting Even Cattier! v3.56 grafted C (sector kernel), Zig (route chart) and Rust (callsigns via wasm-bindgen)
into `live/polyitch/`. Every export keeps a JS twin, and the game adopts a module only after boot-time probes agree.
`tools/graft_audit.mjs` compiles each shipped `.wasm` in Node and compares it with the twin, as a release gate.
Upstream fixes made while shipping it:
1. **False-success summary.** A failed backend was still listed in `Langs` with `Warnings: none`.
   The summary now prints `Failed : … NOT shipped`.
2. **Glue src lost `polyitch/`** when the caller's cwd case differed from the canonical path (Windows; Copilot CLI
   reports a lowercase cwd). `relative_script` now canonicalises both sides and falls back to a case-insensitive
   match. `inject_script` repairs a stale glue src in place. Symptom: a 404 on `./polyitch_glue.js` while the game
   played on JS twins.
3. **PS5 launcher** died on native stderr under `$ErrorActionPreference='Stop'`. It now uses `Continue` around the call.
4. **`POLYITCH-BRAG: remix`** header marker. Shipped source kept under `tools/` (e.g. `tools/wasm/*.c`) is counted
   as code instead of tooling.
Also: pin `wasm-bindgen = "=<CLI version>"` in Cargo.toml. Exclude `target/` from every zip.

## FIELD NOTE — Cattier v3.94: Go (TinyGo) joins a Phaser graft; doctor false positive fixed (Copilot CLI)
Getting Even Cattier! v3.94 added a fourth language. `go/main.go` (TinyGo, `-target wasm`) computes the Wolf Moon
pack-formation slots. polyitch detected `go/main.go`, shipped `pkg-go/go_module.wasm` + TinyGo's `wasm_exec.js`,
and the glue started it with `new Go()` + `go.run`. The JS twin (`packTwin`) mirrors it with `Math.trunc` and `>>>0`.
`graft_audit` compares 8,640 formations slot by slot.
1. **Doctor false positive.** The `honesty_notes` check reported `pkg-rust/<crate>_bg.wasm` as "in the package and
   the glue never fetches it". wasm-bindgen's pkg `.js` fetches the `_bg.wasm`, and the glue imports that `.js`.
   `check.rs` now treats a wasm as fetched when a glue-referenced `.js` in the same pkg dir names it. Test:
   `bindgen_bg_wasm_fetched_via_pkg_js_is_not_flagged`. A truly stray `.wasm` is still flagged.
2. **Node audits of TinyGo modules.** `wasm_exec.js` is CommonJS and calls `require("node:crypto")` and
   `require.main === module`. `vm.runInContext` and `vm.runInThisContext` both fail. Load it with
   `createRequire(import.meta.url)(pathToWasmExec)`, then `new globalThis.Go()`.
3. TinyGo output is ~100 KB after `wasm-opt -Oz` (vs ~1 KB for Zig and C). That is fine for the itch budget,
   but say so in the batch note.

## Standing rule: smoke tests are muted

Every automated smoke, probe, perf harness or screenshot run launches with audio **muted** (Electron `--mute-audio` / `app.commandLine.appendSwitch('mute-audio')`, or the engine's equivalent) **unless the user explicitly asks for sound**. The user may be asleep, in a meeting, or away from the machine; a smoke run must never blast music or SFX. When a run needs audio verified, check it silently where possible (e.g. audio graph and state assertions), and only unmute when asked.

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

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked. Before that trim, `polyitch -opus` writes the played twin: Vorbis Ogg in every itch zip, 96 kbps Opus in the Electron exe, masters kept. Opus is not an itch file. Doctrine: `MUSIC_CONVERSION_PLAYBOOK` §What the first pass taught.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->

## Release follow-through contract (2026-09-29)

Follow [Release ownership and follow-through](RELEASE_FOLLOW_THROUGH.md): monitor through a final verdict, verify every required artifact and runtime receipt, report failures promptly, and track each chained version separately. A detached launcher returning a PID does not complete the task. If a hard limit forces handoff, state that completion remains unverified and record the exact recovery state.

## FIELD NOTE — Cattier v4.32: hand-written WAT joins a Phaser graft; build/detect mismatch fixed (Copilot CLI)
- **Job:** Pound Singularity gravity. `wat/singularity.wat` exports `infall`, `spiral_x`/`spiral_y` and
  `well_pull_x100`. polyitch assembles it with `wat2wasm --enable-all` and **no optimiser** into
  `live/polyitch/pkg-wat/singularity.wasm` (656 bytes). The glue instantiates it raw.
- **Three-way arbitration:** `well_pull_x100` must agree across WAT, the JS twin and the C kernel for
  sectors 0-160 before adoption. Then come 240 `infall` cases and 390 spiral slots. One disagreement keeps
  the job on its twin.
- **Upstream fix (`polyitch/src/backend/wat.rs`):** `detect()` accepted `wat/` or `kernels/`, but `build()` read
  `wat/` only. A project detected through `kernels/` was claimed and then failed with a missing-directory
  error. `build()` now uses the same `wat_dir()` as `detect()`.
- **Audit:** `graft_audit` probes C 3,609 + Zig 300 + Rust 2,000 + Go 8,640 + **WAT 107,501**, all agreeing.
- **Brag:** every language is "minimal". WAT enters at 105 lines with 4 TECHNIQUE citations.
- **Lesson:** WAT is the honest choice when a job's arithmetic must never be reassociated. Write the twin first,
  keep both in i32, and let the probes, not a reading, prove it.

## FIELD NOTE — Wording Well 1.36: the Zig build follows the layout detect already knew; deepen, then probe every export (polyitch 0.1.19, Claude Code)
- **The fix:** `zig.rs` detected any `zig/*.zig` (0.1.15) but built only `main`/`game` entries and bailed otherwise.
  Every top-level `zig/*.zig` with an `export fn` now builds as its own module, `pkg-zig/<stem>.wasm`; files with no
  export are helpers. Proved on a scratch copy (never on the game tree: a narrowed `--languages` build rewrites the
  shared glue). Test `named_entries_are_the_files_that_export`. Deferred since Wording Well 1.04.
- **Breadth, then depth.** 1.23 matched Riders' language count with one small job each. 1.36 distilled that sitting's
  new JS rules into the same nine modules: 19 exports, each adopted only after it answers its whole probe set like
  its twin (8,204 cases). A module that agrees on some exports and not others reports `partial n/m` and keeps the
  twin for the rest; it is not all-or-nothing.
- **Status keys collide.** A game that already reports `WAT` and `Zig` for older modules must label new modules
  distinctly (`WAT ladder`, `Zig carve`), or `Object.assign` of statuses silently overwrites one verdict.
- **Grain, measured again:** `wasm-opt -Oz --enable-tail-call --enable-bulk-memory` took 208,439 bytes to 20,774
  with every probe still passing. Write to a temp file and move it into place.


## 2026-10-13 — Riders v8.72: a Zig twin added to a shipped module, safely

- **Prove the rebuild recipe before you change the source.** Rebuild the
  CURRENT source and diff its exports against the shipped `.wasm`
  (`WebAssembly.Module.exports`) — Riders' `zig_module.wasm`: 139 = 139 with
  `zig build-exe main.zig -target wasm32-freestanding -fno-entry -rdynamic
  -O ReleaseSmall`. Only then add the new unit (`works.zig`, +10 `tw_*`
  exports → 149). Keep the old artefact in the scratchpad.
- **The upload protocol lives in the JS twin's module**
  (`townworks.surveyViaZig / worksViaZig`), so the game and the parity tool
  drive Zig through the SAME code. A window small enough to be exact (7×7 —
  any town that could own a tile in reach stands within 6) and the towns
  uploaded IN THE MAP'S ORDER (ties break the same way).
- **A parity tool over random ground**, every setting and soul count, plus
  the typical ground (`tools/works_parity.mjs`: 4,000 surveys, 12,072 works).
  Re-run every other parity suite against the rebuilt module.
- **The game calls it** (`surveyClientGround` prefers the twin, JS answers
  when it is absent) — `wasm_audit` counts the exports as live; a twin
  nothing calls is a dark family.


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


<!-- DPS:FLIGHT-RECORDER:2026-10-20 -->
## The flight recorder on itch (2026-10-20)

The author's playtests are often the **itch** build, so a bug seen there leaves state only in the browser, under itch's game origin. The game hands it over itself: one documented key downloads the recorder ring as a JSON file (`FAST_FAULT_ISOLATION_PLAYBOOK.md` §13). Two itch rules: (1) every asset path stays lowercase as before, and the recorder adds none; (2) itch runs the game in a sandboxed iframe, so **check the download on the first upload that carries it**. If the iframe blocks it, the game must say so in its own log (Riders does), and a fallback (copy to clipboard, or a selectable text panel) is owed in the next version. Do not assume it works there.

<!-- HARVEST 2026-10-27 (Damnatio Memoriae): sections below existed only in sibling copies; unioned so no layer is lost. -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.


## 2026-10-06 — Wording Well 2.20 / polyitch 0.1.25

Unstarred lines inside genuine block-comment headers were invisible to scope metadata, while code strings trailing a closing comment could incorrectly opt into remix scope. The parser now tracks block context and limits metadata to the comment segment. Regressions cover a genuine multiline opt-in, strings after closed comments and a same-line trailing string. All 64 unit, three compiler and one pipeline tests pass. The game adds five float/widening-aware Rust jobs for existing alternate bonuses, hidden-count thresholds, drought gaps, reveal lifetime and ding semitones; sixteen exports occupy 1083 bytes after 1719 exact parity cases. Four paired 120-drop production records remain identical. Sources and the original JS paths remain; no new language count is claimed.


## 2026-10-06 — Wording Well 2.00 / polyitch 0.1.24

Scope markers in ordinary code strings could falsely opt tools into remix code or remove game code from the verdict. Only actual header comments/docstrings now declare scope; genuine explicit remix markers still override a tools path. The regression covers both false directions plus a genuine comment and Python docstring. All 63 unit, three language-build and one pipeline tests pass. The game's eleven Rust exports include visible animation-frame selection and are adopted only after full JS parity. Canonical brag censuses keep retained source copies without counting them as new authorship.


## 2026-10-06 — Wording Well 1.90 / polyitch 0.1.23

An ordinary code string containing `TECHNIQUE CITATIONS` could open a citation banner and credit following comment lines as techniques. The parser now requires comment/docstring context before opening it. The real header regression remains accepted; the help-string regression is refused. All 62 unit, three language-build and one pipeline tests pass. Generic Rust compilation adopts eight actual combat exports only after 840 parity cases. Retained sweep copies are not new authored code: Wording Well's canonical census reports them separately from the whole-tree baseline. No line padding or new language-count claim.


**v1.2 · 2026-08-12 · born from the rustitch / hybriditch / polyitch sidebar
thread (`D:\DPS Polyglot UE5 Tool\EMSCRIPTEN FOR RUST BUT NOT REALLY.txt`);
standing rules refined on Rider of the Nine Planes; peristaltic loop
enshrined the same day (JS because the frame is a web game; EXE-only
jams are the exception).**

© 2026 Douglas P. Stoothoff · **Philosophy: additive only. The itch zip is
still a web browser game.**

**Landing pads — keep in sync:**
`D:\DPS Phaser Projects\POLYGLOT_ITCH_PLAYBOOK.md`
`D:\DPS Unreal Engine Projects\POLYGLOT_ITCH_PLAYBOOK.md`
`D:\DPS Polyglot UE5 Tool\POLYGLOT_ITCH_PLAYBOOK.md`
Game copies: `<game>/_playbooks/POLYGLOT_ITCH_PLAYBOOK.md`

Related: `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` · `REMASTERING_PLAYBOOK` ·
`MULTI_ENGINE_REMASTER_PLAYBOOK` · `NATIVE_WASM_3D_PLAYBOOK` ·
`TOOLCHAIN_REGISTRY.md` · `SPLASH_AND_CREDITS_PLAYBOOK` ·
`AGENTIC_SESSION_HYGIENE_PLAYBOOK`
· `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)
· `STEAM_PROFESSIONALISM_UPSCALE_PLAYBOOK` (Steam may carry extra-language wasm the itch zip omits; job still required)
· `ELECTRON_CAPSTONE_FROM_JS_PLAYBOOK` · `CONFORMING_TO_VALVE_PLAYBOOK`

Tool: `D:\DPS Polyglot UE5 Tool\polyitch` · launcher `tools\polyitch.ps1`

**Agents (Claude Code, Grok Build, Aura, Codex, Cursor, any other game LLM):**
read **§Standing rules**, **§The peristaltic loop**, and **§The "go polyglot"
toggle** before you write a line of extra-language code. Do not invent a
new architecture.

---



## FIELD NOTE ? Wording Well 1.60: freestanding Rust and Grain size (polyitch 0.1.20)

Flat exported no_std Rust jobs in rust/*.rs now build through rustc, without a Cargo/bindgen detour. Keep helpers out; detect and build use the same entry census. Optimization must actually enable run_wasm_opt, whose third argument is an enable flag. Grain already discovered reward.gr; the stale deferral was closed by a fresh isolated build and full export parity. Its generic 208,439-byte output needed the producer-specific --enable-tail-call optimizer feature: 20,774 bytes after optimization, same as the hand build. Backend feature flags stay scoped to that backend. Verify the production consumer and JS fallback after adopting outputs; a compiler receipt alone is not runtime adoption. 60 unit tests, three compiler tests and the pipeline test pass.

## Wording Well 1.68 ? census paths belong to their root (polyitch 0.1.21)
Classify skip and tooling paths relative to the surveyed project. An ancestor named tools or target is not a project-local exclusion; a game beneath it must still count its authored sources. Keep local tools separate and retain the citation gate. A regression surveys a game below a tools ancestor and proves one authored Rust file plus one local tooling file. All 61 unit tests, three language builds and the pipeline test pass. Rust bind_gain and ward_blow drive charged equipment with JS twins and full input parity.

## Wording Well 1.75 ? prune before descending (polyitch 0.1.22)
Census traversal now uses WalkDir filter_entry to prune excluded project-local trees before descending; the earlier post-file skip walked caches and dependencies for no useful count. Resolve exclusions relative to the survey root, preserve authored/tooling classification and the citation gate, and retain the ancestor-tools regression. All 61 unit, three compiler and one pipeline tests pass. Patient's stair-step predicate and Lampmail's recipe gain are freshly compiled and checked against JS before adoption.

## Wording Well 1.04 ? named Zig jobs
The generic Zig backend detects arbitrary zig/*.zig but builds only canonical main/game entries; a fallback prebuilt is not a fresh compile. This game uses tools/build_wasm.ps1 to compile letterbag and threat explicitly, checks native exit codes, and checks all exports against JS. Generic entry discovery remains a shared-tool deferral.


## FIELD NOTE — Damnatio Memoriae v0.82: the hand-written twin caught the JS twin (2026-10-27)

First go-polyglot of a Rosebud v0.50 seed: C (the Mansion's physics, also the UBT module),
Zig (seed derivation) and hand-written WAT (a 3-way letter hash). On its first parity run the
WAT disagreed with `text.js` on half of all inputs. The WAT was right: in JS, `h ^= h >>> 15`
turns an unsigned `h` back into a signed int32, so `h % 3` goes negative for half the inputs;
`i32.rem_u` never does. Fix: `h = (h ^ (h >>> 15)) >>> 0`.

What was wrong before: the twin was written first and trusted because it "obviously" matched
its own comment. The rule this adds: **a twin is a claim, not an oracle**. When compiled and JS
disagree, read the spec line (the comment) before deciding which one to fix; for integer hashes,
every `^`, `|`, `&` and `<<` in JS returns signed int32 and needs `>>> 0` before `%` or `/`.
Also: a blanket rename of macros (`W` to `DM_W`) rewrote a char literal (`'W'` to `'DM_W'`), which
clang only warned about and which truncated back to the right byte by luck. Build kernels with
`-Werror`; a warning in a kernel is a bug report.
