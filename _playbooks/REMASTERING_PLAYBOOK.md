# Remastering Playbook — Deep-Remaster a Shipped Web Jam

---

Related extra: · `POLYASSET_PLAYBOOK` (polyasset — extra file formats in the itch HTML zip)

Related extra: · `POLYGLOT_ITCH_PLAYBOOK` (polyitch — extra languages in the itch HTML zip)

**Polyglot:** `polyitch build --graft` is the one command that emits the
kernel `.wasm` *and* any extra-language modules. New integers go in a
second kernel file. Do not change a shipping ABI to make the zip look
busier. Doctrine: `POLYGLOT_ITCH_PLAYBOOK` §Standing rules.

## ⛔ THE KEEP-FOREVER RULE — never delete a shipped build

**Every version ever packaged stays on disk, side by side, forever.**

Do not delete, overwrite, prune, "tidy up", "clean up", or otherwise remove a
prior version's artifacts. This covers:

- `*-itch.zip`, `*_FULL.zip`, and `*_ARCHIVE_FULL.zip` for every version ever built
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

**Host survival (all AI styles, past games and future ones):**  
`AGENTIC_SESSION_HYGIENE_PLAYBOOK.md` — head off PowerShell / agent freezes
*before* they happen (package alone, short sessions, RAM gates). Dual-path
still ships itch+FULL; hygiene only paces the host.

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



**Sneaky legacy for future you, volume two.**
The `WEB_TO_UE5_MODERNIZATION_PLAYBOOK` births the dual path — bare playable
on itch, bare shell in UE, soul never deleted. THIS playbook is what you run
**after** that: taking a shipped, working web jam and remastering it in
depth — shared logic kernel, DataTable exports, an engine bounce, a real UE5
C++ module, and a **mobile retrench** — without the itch build ever missing
a night of being playable.

Forged on **Vampire Hunter Galactica : Reconquest** (Rosebud Canvas →
kernel v13.10 → Phaser intermediate → UE 5.4 module v13.20 → mobile
retrench + this document v13.30), with doctrine inherited from **Occult
Penthouse** and reconciled against **Dicebloom Lanes v2.43**.
© 2026 Douglas P. Stoothoff · **Philosophy: additive by default; subtraction
is a user decision; every numeric truth has exactly one home.**

| Quick jumps | |
|-------------|--|
| The order of operations | [The remaster ladder](#the-remaster-ladder) |
| One source for all math | [Kernel promotion](#kernel-promotion-one-c-file-three-targets) |
| Web data → UE assets | [Export discipline](#export-discipline-datatables-that-import-clean) |
| Why bounce engines at all | [The engine bounce](#the-engine-bounce-phaser-as-rosetta-stone) |
| Phones and tablets | [Mobile retrench](#mobile-retrench-the-new-chapter) |
| Ship it | [Packaging: two zips, one law](#packaging-two-zips-one-law) |
| What bit us | [Anti-patterns, session-earned](#anti-patterns-session-earned) |

---

## Vite web trunk (before remastering)

When the shipped web client is JavaScript, Vite is the preferred local development and production-build layer for the web trunk. It produces a static `dist/` tree; it does not replace the original playable client, the shared C/Wasm kernel, the itch shell, or the UE5 remaster. Preserve the existing web path, then adopt Vite additively with an offline production check.

Required proof before a remaster ship: `npm run build`, root `dist/index.html`, relative asset URLs, and a package made from the production tree with forward-slash entries. Configure `base: './'` for archive-relative hosting when necessary. Run polyitch/polyasset against the built web project only after the Vite trunk is healthy; optional modules and format decoders retain JS/twin fallbacks and never gate boot.

---

## The one sentence

> **Audit before touching; promote every shared number into one C kernel with
> a parity battery; export data as generated artifacts (never mirrors); bounce
> the web client to a real engine as a Rosetta stone; build the UE module
> against the same kernel and tables; retrench mobile by finishing the
> contracts the jam build already left in the code; ship the lean itch zip
> and the full dev zip every single version.**

---

## Why remasters fail (and how this ladder avoids it)

| Failure mode | Fix used here |
|--------------|----------------|
| "Remaster" quietly becomes "rewrite" and ships less game | The shipping build stays byte-stable until a change earns its diff; every diff is ledgered |
| Web and UE compute different damage/economy/spawns | **One C kernel**, compiled to WASM (or JS twin) and natively in the UE module, with a parity battery that must print green before any ship |
| Hand-mirrored data tables rot in a week | Exporter **reads the live modules** or regex-mines the source; regeneration is a command, not a chore |
| The port trusts the docs instead of the code | Audit greps the *actual* listeners, registries, and globals — VHG's sound registry and its README disagreed, and only the code was right |
| Mobile support bolted on fights the game's own input model | **Archaeology first**: find the latent contracts (VHG had polled `window.mobileControls` for 30 versions with no implementation) and finish them |
| itch zip fine on Windows, 404s on itch CDN | Forward-slash zip entries; `index.html` at archive root; verify with `unzip -l` |
| CDN-hotlinked assets = black screen offline | Vendoring script downloads + rewrites in one idempotent run (`tools/vendor_assets.mjs` pattern); CDN refs survive as fallback for anything that fails |

---

## The remaster ladder

Run the rungs in order. Each rung leaves the game shippable.

### Rung 0 — Audit (read-only, half a day max)
Grep, don't skim. Capture into a scratch doc:
- **Input surface**: every `addEventListener`, which object holds key state,
  `e.key` vs `e.code`, mouse coord math (`clientX − rect.left` scaled or raw
  `offsetX` — the latter breaks synthetic events and CSS scaling).
- **Registries as shipped**: sound keys, music keys, texture keys — from the
  loader calls, not the design docs.
- **Module scoping**: `type="module"` means top-level `const game` is NOT on
  `window`; note every deliberate `window.*` escape hatch — those are your
  only doors from additive scripts.
- **Latent contracts**: search for reads of things nothing writes
  (`window.mobileControls`, empty DOM with CSS, dead flags). These are the
  jam's own confessions of what it wanted.
- **Version carrier**: where the canonical version lives
  (`export-metadata.json`, a `VERSION` const, both).

### Rung 1 — Kernel promotion
See [Kernel promotion](#kernel-promotion-one-c-file-three-targets).

### Rung 2 — Export discipline
See [Export discipline](#export-discipline-datatables-that-import-clean).

### Rung 3 — The engine bounce (optional but clarifying)
See [The engine bounce](#the-engine-bounce-phaser-as-rosetta-stone).

### Rung 4 — UE5 module buildout
The `WEB_TO_UE5` playbook's skeleton, deepened: row structs column-matched
to the CSVs; GameState methods that call the kernel; a pooled projectile
subsystem; enemies whose movement patterns come from the variant table; a
Build.cs with `CStandard = C99` so the kernel compiles in-module unchanged.
The C# lives honestly in the UBT Build/Target scripts. HLSL lives in a
`/YourShaders` virtual directory mapped in `StartupModule`. Editor Python
builds the DataTables from the CSVs so nobody clicks Import nine times.
State the compile caveat plainly in the delivery note: authored against the
engine's APIs ≠ compiled by UBT, until it has been.

### Rung 5 — Mobile retrench
See [Mobile retrench](#mobile-retrench-the-new-chapter).

### Rung 6 — Ship both zips
See [Packaging](#packaging-two-zips-one-law).

---

## Kernel promotion (one C file, three targets)

The `WEB_TO_UE5` playbook calls the shared kernel "optional but golden."
In a remaster it is **mandatory**, because a remaster's whole promise is
that the pretty version plays the same game.

**What gets promoted** — any number two clients must agree on:
generator/boss HP scaling, rank tables, spawn pressure, contact damage,
economy rolls, procedural placement (Fibonacci spheres), music tier
ladders, bullet-hell volley counts/angles/speeds/intervals.

**The shape:**
```
tools/wasm/your_kernel.c        # C99 + libm, caller-held PRNG state pointers
tools/wasm/your_kernel_ref.mjs  # line-for-line JS twin (web fallback + dev)
tools/wasm/test_kernel.mjs      # gcc-compiles the C, diffs C vs twin
tools/wasm/build_wasm.sh        # emcc STANDALONE_WASM (run where emsdk lives)
ue5/YourKernel.h                # extern "C" decls + axis-swap helpers
```
The exporter **syncs** the `.c` and header into `Source/<Mod>/` with a
do-not-edit banner. One source; the copies are generated artifacts.

**Parity ritual (non-negotiable):** the battery prints N compared lines and
one `PARITY OK` line. Floats print at fixed decimals; spherical math gets a
tolerance branch (1e-7 earned honestly — hand-rolled Taylor trig failed at
large angles; use libm). Any kernel edit ⇒ extend the battery in the same
commit ⇒ green before ship.

**Caller-held state:** PRNG state lives in the CALLER (`uint32*` in C, a
`{s}` box in JS, a GameState UPROPERTY in UE). This is what makes the
economy replication-shaped for co-op without a rewrite.

---

## Export discipline (DataTables that import clean)

- **Read live modules directly** when they're pure data (difficulty,
  variants, upgrades, music, name parts). **Regex-mine the monolith** for
  tables trapped inside game code (rank tables, palette tables) — and make
  the exporter THROW when the mine fails, so the monolith stays the source
  of truth and drift screams instead of whispering.
- **UE's CSV import eats the first column as the row name.** Unique-key
  tables ride as-is; everything else gets a generated leading `RowKey`
  (`L{layout}_T{idx}`, `NP_007`). The C++ row structs then omit that column.
- Pre-format GameplayTags in the CSV (`VHG.Upgrade.ShadowStep`) **and**
  generate `Config/DefaultGameplayTags.ini` from the same rows.
- The exporter also stamps the bridge version into the manifest and performs
  every sync (kernel, header, ini). One command regenerates the world:
  `node tools/ue5/export_vhg.mjs`.

---

## The engine bounce (Phaser as Rosetta stone)

Bouncing Canvas → Phaser before UE is not a detour; it is a translation
exercise that forces every implicit system to become explicit:

- The bounce **imports the original modules untouched** as its data layer,
  plus the kernel twin — identical numbers by construction.
- Each Canvas sin gets named and paid for once: per-entity temp canvases →
  `setTint`; O(n·m) sqrt loops → pooled physics groups; frame-rate-bound
  sim → delta scaling; five blur filters per frame → compose once.
- Whatever the bounce still fakes goes into a **fidelity matrix** with an
  explicit UE5-bound column. The matrix is the honest contract of scope.
- Verify against the shipped registries: the bounce's first draft called
  four sound keys that didn't exist. The registry grep is the reviewer.

---

## Mobile retrench (the new chapter)

**Retrench** means dig back into positions already held: most jam builds
contain more mobile support than anyone remembers shipping. VHG's 13.00
already had the joystick DOM, the activation CSS (`max-width: 768px`,
`hover: none`), canvas touch-to-aim-and-fire setting `mouse.down`, splash
`.mobile-only` control text — and a per-frame poll of
`window.mobileControls.getInput()` that **no file ever answered**. The
remaster's mobile work was therefore 80% archaeology, 20% authorship.

### The doctrine, in order

1. **Excavate before you build.** Grep `touch|joystick|mobile|pointer`
   across the codebase and the DOM. List what exists, what reads, what
   writes. Only build the missing writers.
2. **Honor the latent contract exactly.** game.js wanted
   `{x, y, left, right}` — so the driver returns precisely that shape,
   deadzone left to the game's own threshold, vestigial fields populated
   anyway. Never "improve" a contract mid-retrench.
3. **Pure-addition module, Faithful-or-Fickle lineage.** One IIFE
   (`js/mobile_module.js`), classic script, strict no-op on desktop beyond
   installing the inert contract object. The game's `type="module"` scoping
   means internal state is unreachable — which is fine, because the two
   legitimate doors are (a) the contract the game itself polls and
   (b) **synthetic KeyboardEvents** dispatched at `window`, walking the same
   listeners a physical spacebar does (`key: ' '`, `code: 'Space'`,
   `bubbles: true`). Dash button = synthetic Space down/up.
4. **Track fingers by identifier, never by index.** The two-thumb bug:
   handlers reading `e.touches[0]` let the joystick finger steal the aim.
   The stick claims one `identifier`; aim handlers skip touches inside the
   control rects. (This was the single surgical edit inside game.js, tagged
   `[VHG-MOBILE v13.30]` — additive philosophy permits a bug fix that
   finishes the game's own intent.)
5. **Coordinate math must be scaling-proof.** Dicebloom's form is canon:
   `(clientX − rect.left) × DESIGN_WIDTH / rect.width`. Full-window
   canvases (VHG) reduce to the identity case; either way, never `offsetX`
   — synthetic events carry client coords only.
6. **Harden the viewport in the module, not by rewriting the page.**
   Upgrade the existing viewport meta (`maximum-scale=1, user-scalable=no,
   viewport-fit=cover`); inject one `<style>` for `touch-action: none` on
   canvas + controls, `overscroll-behavior: none`, safe-area padding via
   `env(safe-area-inset-*)`; `preventDefault` with `{passive: false}`;
   swallow `gesturestart` and canvas `dblclick` (iOS zoom).
7. **Orientation is a nudge, not a wall.** A 1200-wide battlefield deserves
   landscape; show a fading hint, never a blocking overlay.
8. **Audio unlocks ride the game's own gesture flow.** Browser taps emit
   `click`; the game's existing unmute-on-interaction path fires. Don't
   build a second unlock.
9. **Splash text tells the truth per device.** The `.mobile-only` /
   desktop-only split already existed; the retrench only added the DASH
   line it forgot.

### Mobile test checklist

- [ ] Desktop unchanged: no controls visible, `getInput()` returns zeros
- [ ] Left thumb: 8-way drift, stick nub clamps inside base, releases to center
- [ ] Right thumb simultaneously aims and holds fire (two-thumb, no steal)
- [ ] DASH button dashes, `.active` styling flashes, i-frames behave
- [ ] Overworld: tapping territories starts battles; locked boss taps refuse
- [ ] No page scroll, no pinch zoom, no double-tap zoom during play
- [ ] Portrait shows the rotate hint once, fades, never blocks
- [ ] Notched phones: controls sit above the home indicator (safe-area)
- [ ] First tap unmutes audio via the existing flow

---

## Packaging (two zips, one law)

Every version ships **both**, Rixlor-style:

1. **The itch zip** — `<Title>_vX_YY_itch_html.zip` (Dicebloom naming).
   Lean playable only: `index.html` at archive ROOT, `game.js`, `js/`,
   `export-metadata.json`, `assets/vendored/` once the vendor script has
   run. Forward slashes verified (`unzip -l | grep '\\\\'` must be empty).
   itch project Kind: HTML; Ctrl+F5 after upload.
   **This is the only zip you upload as the HTML playable.**
2. **The full dev zip** — everything: `tools/`, `ue5/`, `phaser/`, `docs/`,
   sequestered records. This is the archive-of-record and the UE seed.
   **Do not upload FULL as Kind=HTML.** itch.io's HTML games reject / choke
   past ~1000 files; a FULL zip after a go-polyglot routinely exceeds that
   (Rider v1.53 FULL = 1735 files). Showcase the playable with the itch zip.
   Host FULL as a *download* if people want the source, or keep it local.

**The vendoring law:** a CDN-hotlinked jam still *works* on itch, but it is
not *standalone*. `tools/vendor_assets.mjs` (scan → download →
rewrite-in-place → manifest, idempotent, failures keep their CDN URL as
fallback) is the one-run conversion. Run it on a normal machine; the
sandboxed dev container's allowlist can't reach the asset CDN — author the
tool there, execute it where the network is.

---

## Versioning and the ledger

- `0.01 × magnitude` (Tidal Genesis scale): tweak 0.01; isolated feature
  0.02–0.03; cross-cutting 0.05–0.07; foundational 0.07–0.15; era 0.20+.
  **A first go-polyglot is the large end of that scale** (typically
  +0.08–0.15) — abrupt and modestly impressive next to a UE5-only or
  one-language bump. Do not hide it in +0.01. Later polyglot polish is
  ordinary. **Do it and say so:** the ROADMAP log writes `+0.10 = 0.01 × 10`
  and names the increment a go-polyglot. A silent VERSION edit is not a
  ship. Doctrine: `POLYGLOT_ITCH_PLAYBOOK` §Versioning a go-polyglot.
- **Line-count block on every DPS game**, not one title. The main living
  MD (`ROADMAP.md` or equivalent) carries a per-language table **at the
  top**, same spot, between `<!-- LINECOUNT:START -->` and
  `<!-- LINECOUNT:END -->`. Hand-written total, generated / docs / data,
  **GRAND TOTAL**. After a go-polyglot, every extra language is a row.
  `tools/linecount.py` rewrites the block; the packager refuses a stale
  one. Do not hand-edit it. Do not move it. Doctrine:
  `POLYGLOT_ITCH_PLAYBOOK` §Line count.
- The canonical version lives in `export-metadata.json`
  (name + revisionLabel + exportDate); zip filenames repeat it.
- Every web↔UE bridging change lands a `[GAME-BRIDGE vX.YY-NAME]` ledger
  line **and**, if it changes what-goes-where, a table row — in the same
  interaction it ships. The breadcrumbs file is the front door; a stranger
  (or you, in autumn) regenerates the whole pipeline from its commands.

---


## The no-balk rule

A remaster runner will regularly be asked for work whose final step it
cannot perform: it cannot run UnrealBuildTool, cannot open a browser,
cannot press Play. The failure mode is answering with the limitation.

> **Never lead with what you cannot do.** Lead with the work, run the
> substitutes you have, and put the limitation in the delivery note as one
> honest sentence at the end.

Concretely, for any "I can't run the thing" situation:

1. **Do the derivable part completely.** Most of the task usually is.
2. **Substitute what you can.** A native compile for the kernel, a static
   lint for the reflection layer, a headless harness for the game loop, a
   parity battery for the numbers. On this arc those substitutes have
   caught: a boss-intro race, an unmounted splash page, a wrong Enhanced
   Input class name, a missing header, a C printf evaluation-order
   mismatch, and an escape chain — twice.
3. **Predict the residue.** "Expect ordinary first-compile fixes" is a
   forecast, not an apology, and it lets the next agent plan.
4. **Say it once.** A caveat repeated three times reads as a hedge; stated
   once at the end, it reads as engineering.

The test: could the next agent — human or machine, on a real machine — pick
this up and go straight to compiling? If yes, the balk was unnecessary. If
no, the missing piece was never the toolchain.

---

## Anti-patterns (session-earned)

1. **Trusting docs over loader calls.** The README's sound names were
   fiction; `soundManager.load(...)` was law. Four dud keys shipped to
   review before the grep caught them.
2. **Hand-rolled trig in the kernel.** Taylor series diverged at large
   angles and failed sphere parity; libm exists, link it (`-lm`).
3. **Escape sequences through heredoc → Python → JS-template → C.** Each
   layer eats a backslash. When embedded-language printf strings break,
   dump the *generated* artifact and read it — don't theorize four layers up.
4. **Non-unique first CSV columns into UE.** The importer eats column one
   as the row name; layouts/connections/name-parts need generated RowKeys.
5. **Building parallel mobile controls beside latent ones.** The game
   already had the DOM, the CSS, and the poll. Finish contracts; don't
   fork them.
6. **`e.touches[0]` anywhere.** Index-based touch reads are the two-thumb
   bug factory. Identifiers or nothing.
7. **Declaring the C++ "done" because it reads well.** Until UBT/UHT runs,
   it is compile-shaped, and the delivery note says so in those words.
8. **Letting the itch zip inherit the dev tree.** 2 MB of `ue5/` and
   `tools/` in a jam download helps nobody; lean zip + full zip, always.

---

## Checklist: "is this remaster healthy?"

- [ ] Parity battery green, line count stated, in this session's log
- [ ] Exporter runs clean; regeneration is one command
- [ ] Shipping web build still boots exactly as the players know it
- [ ] Mobile: full checklist above passes on one iOS + one Android
- [ ] Ledger + table rows landed with the change, not after
- [ ] Both zips built; itch zip has index at root, forward slashes
- [ ] Delivery note: version statement, per-language line counts with
      filenames and grand totals, honest caveats
- [ ] Version bumped in metadata; zip names match

---

## Field notes

- **2026-07-20 (VHG v13.10→v13.30):** The full ladder in one arc. Kernel →
  exporter → Phaser bounce → UE 5.4 module (C++/C#/HLSL/Python) → mobile
  retrench. The retrench's lesson earned this playbook its chapter: *the
  jam build already knew what it wanted on phones; it left the contract in
  the code and waited thirty versions for someone to answer it.*
- **2026-07-20 (Dicebloom v2.43 reconciliation):** Adopted the dual-path
  shell shape (`config.json` one-file retarget, static iframe, stream
  probe with mandatory static fallback), the vendored-assets standard, and
  the design-space pointer math. Dicebloom ships no touch handling — the
  mobile chapter above is the new ground it gets back.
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

- **2026-08-12 — FULL zip is not the itch HTML upload.**
  Douglas: itch HTML playables choke past ~1000 files. After a
  go-polyglot the FULL zip often exceeds that. Upload only `-itch.zip`
  as Kind=HTML. FULL is the archive. Doctrine:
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
  Audio bytes are not that convert. A remaster keeps the old bank and
  adds the twin beside it: `polyitch -opus` writes a Vorbis `.ogg` for
  every itch zip and a 96 kbps `.opus` for the Electron exe, music and
  SFX both. Masters stay. Opus is not an itch file. Doctrine:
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



<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Recover the latest evidenced checkpoint, preserve local additions, and finish a verified increment with an executable handoff.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.

<!-- HARVEST 2026-10-27 (Damnatio Memoriae): sections below existed only in sibling copies; unioned so no layer is lost. -->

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

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Release follow-through contract (2026-09-29)

Follow [Release ownership and follow-through](RELEASE_FOLLOW_THROUGH.md): monitor through a final verdict, verify every required artifact and runtime receipt, report failures promptly, and track each chained version separately. A detached launcher returning a PID does not complete the task. If a hard limit forces handoff, state that completion remains unverified and record the exact recovery state.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.
## Gemini production relay

Use the shared D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md together with this project's local rules. Gemini can contribute synthesis, art generation, implementation, tests and review wherever the active host supports them; Astra, Claude, Grok and Gemini have overlapping strengths, so judge work by code, runtime evidence and receipts rather than fixed roles or personality claims. For UE5, call UBT complete only with a fresh current-source build and matching receipt; preserve the web consumer and asset provenance.
## Did the migration actually occur? (the inert-C++ test)

The nightmare this whole ladder exists to prevent, said plainly by Douglas:

> *beautiful C++ etc. code being made that sits there inert alongside a JS
> implementation that yes, runs in itch and runs in GameJolt yet truly does
> not use any of UE5 at all.*

A payload can pass UHT lint, read like a shipped engine module, zip
cleanly — and still be **decoration**, because "the C++ exists" and "the
migration happened" are different claims. So we grade the claim on a ladder,
and a machine can certify most of it without the engine ever booting.

### The migration-reality ladder

| Level | Claim | Who certifies | How |
|---|---|---|---|
| **L0** | JS-only build | anyone | no `.uproject` present; itch/GameJolt only |
| **L1** | UE5 C++ authored | the linter | `.uproject` + module source exist; `uht_lint` clean |
| **L2** | **Wired + parity** | **a machine, no engine** | kernel is **one source** (byte-identical web↔UE); the UE `.cpp` **actually calls** the kernel; native C compiles; **C-kernel == JS-twin** parity green at 1e-9 |
| **L3** | Compiles under UBT | real machine (MSVC) | `UnrealBuildTool` builds the editor target |
| **L4** | Plays in PIE | a human | press Play; the game runs *using the kernel* |

**L2 is the line that matters**, because it is the highest level reachable
without a hundred gigabytes of engine **and** it is exactly the evidence that
separates a real port from inert code. The decisive gate is the third one:

> **If the `.cpp` never names a single kernel function, the migration did not
> happen — no matter how beautiful the C++ is.**

Authored-but-inert lands at **L1 and stops there**. A real migration reaches
**L2** and leaves only the two gates that genuinely need Douglas's machine
(UBT build, then Play).

### Certify it with one command

`tools/verify_migration.ps1 -Payload <extracted> -Module <Name>` runs every
L0–L2 gate and prints the level:

- UHT lint clean
- kernel single-source (hash-equal `tools/wasm/*.c` vs `Source/*/Private/*.c`)
- **inert-check:** greps the kernel's exported function names and confirms the
  UE `Private/*.cpp` reference them — reports *"N of M fns referenced"*
- native `gcc` compile + `test_kernel.mjs` parity green
- skeleton identity (`new_ue_project.py --verify-against`)

On Pac Wyrm III v7.70 it prints **"UE C++ calls the kernel (28 of 28 fns
referenced) → NOT inert"** and **"L2 REACHED."** That single line is the
difference between a migration and a museum piece, and it is now a command,
not a vibe.

### The painless loop Douglas actually wants

The standing request — *"go back and make sure the UE5 migration actually
occurred"* — reduces to a two-input ritual any runner (Claude or Grok Build)
can execute cold:

1. Inputs: **this playbook** + **the last known JS-only zip**.
2. `env_probe.ps1` → know the machine (see vol. 1, *Probe before you balk*).
3. Author/refresh the payload per the ladder (kernel promotion → module).
4. `verify_migration.ps1` → **must print L2** before anyone says "migrated."
5. On Douglas's box: generate project files → build `…Editor` target →
   GameMode override → Play → L4.

If step 4 does not say L2, the honest status is *"C++ authored, migration not
yet proven"* — never *"migrated."*

---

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

