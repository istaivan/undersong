# Initial Unspool Playbook — step zero, from one text file to a governed project

**Standing rule for every DPS greenfield start — forever.**
© 2026 Douglas P. Stoothoff · Written 2026-09-06 during the genesis of
*We Kept the Nightside Breathing* (Micro Jam 064 · theme MOUNTAINS), because
the ritual had been performed a dozen times and written down zero times.

| Quick jumps | |
|-------------|--|
| The one sentence | [Doctrine](#doctrine) |
| What the seed file is made of | [The two provenances](#the-two-provenances) |
| How to gather the playbooks | [The harvest](#the-harvest-newest-wins-not-nearest-wins) |
| How binding the seed is | [The seed is canon, not a suggestion](#the-seed-is-canon-not-a-suggestion) |
| Which scope to build | [Scope arbitration](#scope-arbitration-the-ladder-is-not-the-target) |
| What to inherit from a prior title | [The named reference title](#the-named-reference-title) |
| Telling the author what they will see | [The blind-load preface](#the-blind-load-preface) |
| What step zero must produce | [The genesis manifest](#the-genesis-manifest) |
| Checklist | [Ship checklist](#ship-checklist) |

**Parent landing pads (keep in sync when this file changes):**
`D:\dps phaser projects\INITIAL_UNSPOOL_PLAYBOOK.md`
Copy into each new game's `_playbooks/` as part of the harvest it describes.

Related: `AGENTIC_SESSION_HYGIENE_PLAYBOOK` · `SPLASH_AND_CREDITS_PLAYBOOK`
· `POLYGLOT_ITCH_PLAYBOOK` · `POLYASSET_PLAYBOOK` · `SEED_AND_EXPAND_DOCTRINE`
· `TOOLCHAIN_REGISTRY`

---

## Doctrine

> **A DPS project begins as one directory containing one slapped-together text
> file. Step zero is the rite that turns that into a governed project: harvest
> the newest playbooks, read the seed whole, separate its two provenances, name
> the reference title, fix the initial version, and write the genesis manifest —
> before a line of game code.**
>
> **The seed file is canon and is never edited, tidied, or deleted.**
> **The playbooks govern process. The seed governs design. Neither overrules
> the other in the other's house.**

Every other playbook in this folder assumes a project that already exists — one
with a `live/`, a `ROADMAP.md`, a version, a shape. None of them describe how
that state is reached, so it gets re-improvised on every new title, and an agent
parachuted into an empty folder with a wall of text either (a) starts typing
game code immediately and inherits none of the house doctrine, or (b) spends the
sitting reading playbooks and ships nothing. This file is the missing rung.

---

## The two provenances

**This is the most useful thing in this playbook.** The seed file looks like one
document. It is not. It is reliably a **weld of two sources with different
authority**, and reading it as one is how an agent ends up either paraphrasing a
jam rule (bad) or treating a sidebar brainstorm as a contract (worse).

| | **A — the jam page** | **B — the sidebar talk** |
|---|---|---|
| Where it came from | Pasted off itch.io: jam name, number, theme, dates, rules, limitation | An LLM sidebar conversation — Grok on X, a GPT thread, a Claude chat |
| Authority | **External and binding.** Someone else's rules; you cannot negotiate them | **Internal and negotiable.** The author thinking out loud, at speed |
| Volume | Small. Often two lines at the very top | Nearly all of the file |
| How to quote it | **Verbatim.** "Micro Jam 064", theme "MOUNTAINS" — exactly as the page words it, once, per `SPLASH_AND_CREDITS_PLAYBOOK` | Never quoted on the glass. It is working material |
| How to treat it | A **constraint**. Check the build against it | A **brief**. Build it, exercise judgment inside it |
| Failure if confused | Theme or jam name subtly reworded, and jam compliance quietly fails | An offhand "maybe 3 towers" hardens into a requirement |

### Reading the weld

Part A is at the top and it is short. Everything after the first paragraph
break that starts sounding like a person reasoning is part B. Part B carries
these tells, and they are diagnostic:

| Tell | What it means | How to treat it |
|---|---|---|
| Conversational seams (*"now write an equal amount on…"*, *"Thought for 3s"*, *"1 post"*, *"1 web page"*) | Transcript furniture from the sidebar UI | Read past them. Never reproduce them anywhere |
| Citation stubs (`arstechnica.com`, `iopscience.iop.org`, `@exedexes1`) | The sidebar had web access and the science is real | Keep the science honest. Citations live in `docs/`, never on the glass |
| Second-person address to the author | The model talking back mid-thread | Not instructions to you. Context |
| A pitch section AND a "jam-sized scope" section | Ambition plus a panic ladder | See [Scope arbitration](#scope-arbitration-the-ladder-is-not-the-target) |
| Code snippets | Contracts, not implementations | Honour the **signatures and the roles**; write the real bodies |
| An `ACCEPTANCE` block | The author's own definition of done | The closest thing to a spec in the file. Binding |
| Named house tools (polyitch / polyasset) | The pipeline is already decided | Do not invent a different toolchain |

**Why the split matters in practice.** Part A is the half a jam runner will
check and the half that cannot be improved by being clever. Part B is the half
that is *full* of good ideas stated tentatively — and tentative phrasing in a
sidebar is not the same as a soft requirement. The author was talking, not
drafting. Weigh part B on its merits; weigh part A not at all, and comply.

---

## The harvest (newest-wins, not nearest-wins)

The ask is nearly always shaped like *"copy the playbooks from **&lt;one
project&gt;**, plus any others that are lacking."* That sentence has two halves
and the second half is the load-bearing one.

**The named project is a starting point, not the source of truth.** Playbooks
propagate by copy, so any single game's `_playbooks/` is a snapshot frozen at
whatever date that game last rolled the belt. The freshest copy of a given
playbook may live in a title nobody mentioned.

### The rite

1. **Enumerate every `_playbooks/` in the projects root**, not just the named one.
   ```bash
   find "D:/dps phaser projects" -maxdepth 3 -type d -name "_playbooks"
   ```
2. **For each distinct playbook name, take the newest by mtime.** Not the
   largest, not the one from the named project. Print the winner and where it
   came from, so the choice is auditable.
3. **Union, do not intersect.** The named project's set is the floor. Playbooks
   present anywhere else and absent there are *lacking* and get copied too —
   that is precisely what "any other playbooks that are lacking" asks for.
4. **Normalise versioned filenames.** `MULTI_ENGINE_REMASTER_PLAYBOOK 1.4.md`
   and `MULTI_ENGINE_REMASTER_PLAYBOOK.md` are the same playbook at different
   ages. Land the newest under the **unsuffixed** name. A folder holding three
   spellings of one playbook is a folder nobody will keep current.
5. **Report the manifest**: name, bytes, and donor project, one row each.

### Why mtime and not the named folder

Because the alternative silently regresses doctrine. On 2026-09-06 the named
donor (Anjin Bay) held `POLYASSET_PLAYBOOK.md` at 119,972 bytes / Sep 4 15:04;
Spiracle held it at 122,180 / Sep 4 21:57 — six hours newer, and the newer copy
carried the whole seed-and-expand field note. Nearest-wins would have started a
brand-new project on doctrine that was already superseded, and nobody would have
noticed for weeks.

### High-water, or newest-wins will spread a cut

Mtime is right only when the newer file is a **superset**. A later agent
with a short context will save a shorter playbook, and the next harvest
will call that the winner because the clock moved.

Measured 2026-10-01, Wording Well step zero:

- The largest shrink of `POLYGLOT_ITCH_PLAYBOOK.md` (128,052 bytes in
  Write This Down, 2026-09-12 → 107,813 in the Riders v8.51
  `ARCHIVE_FULL`, 2026-09-21) **predates** the Copilot field notes.
  Grok and Opus sittings are in that stretch. The impression that only
  Copilot cuts playbooks is not what the files show.
- The Copilot window (Cattier notes, 2026-09-29 on) grew the belt. Cat
  Blaster's copies are the largest. Copilot's real footprint is dropped
  *notes*, not halved files: two Riders polyasset field notes (v8.18
  tiles, v8.30 faces) were in the v8.51 archive and missing from the
  Sept 29 belt. Restored.
- `Rung 7b` (Electron capstone, only when Steam is named) was lost in
  the same pre-Copilot stretch. Restored.
- Polyitch commands grew 7 → 10 across `prior versions\`. Polyasset
  commands grew 13 → 39. The live trees are the supersets. The shelves
  were keep-forever already. They were not being compared.

The linchpin for playbooks is the newest
`Rider Of The Nine Planes\rider-of-the-nine-planes-v*_ARCHIVE_FULL.zip`
(`_playbooks/` inside it), plus `_playbook_shelf\` under the phaser
projects root, plus Spiracle, Mountains, Warmth, and Write This Down
(the four games before Cat Blaster II). The linchpin for the tools is
each tool's `prior versions\`.

```powershell
python "D:\dps phaser projects\tools\drift_guard.py" --history
python "D:\dps phaser projects\tools\drift_guard.py"
python "D:\dps phaser projects\tools\drift_guard.py" --snapshot
```

A lost `##` / `###` heading, a file under 85% of its high-water size, or
a lost polyitch / polyasset subcommand fails the harvest. Restore the
heading. `PLAYBOOK_DRIFT.md` may accept a rename only when the rule still
exists under the new heading. Versioned filenames (`PLAYBOOK 1.4.md`)
are history, not the belt. Never delete a shelf snapshot or an
`ARCHIVE_FULL` to quiet the guard.

### Do not harvest

- `node_modules`, `dist`, `target`, `prior versions`
- The donor game's `ROADMAP.md`, `AGENTS.md`, `docs/` — those are **that
  game's** canon and mean nothing here. Read them for convention; never copy
  them in. A new title inheriting another title's ROADMAP is the single most
  common way a fresh project starts lying about itself.

---

## The seed is canon, not a suggestion

Four hard rules.

1. **Read it whole before writing anything.** All of it, including the part
   that looks like a second conversation stapled to the first — that tail is
   usually the asset doctrine, and it is usually the half that gets skipped.
2. **Never edit it. Never tidy it. Never delete it.** It ships in `_FULL.zip`
   and it stays at the project root under its original, ugly, screaming
   filename. It is the stratigraphic bottom layer of the title
   (`POLYASSET_PLAYBOOK` §Paleontology). A future agent dating this project from
   the outside needs the unimproved original — including the transcript seams,
   which are what identify the sidebar it came from.
3. **Do not "productise" it into a spec.** Writing `DESIGN.md` that restates the
   seed in tidy prose creates a second authority that will drift from the first.
   `ROADMAP.md` carries what is **decided and done**; the seed carries what was
   **wanted**. Two files, two jobs.
4. **The seed's code snippets are contracts.** If it declares
   `climate_from_relief(relief_milli, need_milli) -> i32`, that is the
   signature, that language owns that job, and the JS twin answers to the same
   contract. Change a snippet's *body* freely — it is a sketch. Changing its
   *role* is a design decision, and design decisions belong to the seed's
   author, not to the agent.

### Where seed and playbook disagree

| Conflict | Winner | Why |
|---|---|---|
| Seed says `index.html` at repo root; house uses `live/` | **Playbook** | Ship layout is process. `package_zips.py` re-roots `live/` at the zip root anyway, so the seed's requirement is met |
| Seed says 3 tower types; playbook says nothing | **Seed** | Design is the seed's house |
| Seed names a language for a job; toolchain absent | **Playbook** | `POLYGLOT_ITCH_PLAYBOOK` MUST-3: a language with no installed toolchain gets a JS twin and no module. Do not install a compiler to satisfy a sketch |
| Seed's flavour text vs `SPLASH_AND_CREDITS` | **Playbook** | The seed's itch blurb is fine. Its research citations are not glass |
| Part A (jam page) vs anything at all | **Part A** | It is not yours to reconcile. Comply |

State every such call out loud in the genesis manifest. An unstated
reconciliation reads as a mistake later.

---

## Scope arbitration (the ladder is not the target)

Nearly every seed contains **both** an ambitious design **and** a section headed
something like *"jam-sized scope (6 hours + 6 late)"* that cuts it to three
towers and four waves.

> **Build the ambitious design. The jam-scope section is the fallback ladder,
> read from the bottom up only if time actually dies.**

That section exists because the author was budgeting a human weekend in a
sidebar chat. It is a *triage order* — which things to shed, in what order — and
it is extremely valuable as exactly that. It is not the deliverable. An agent
that reads "3 tower types" as the requirement and ships three, having had the
room for five, has followed the panic plan on a day with no panic.

The tell is grammatical: **"pick 2 for a jam"**, **"use 3"**, **"if time dies"**,
**"optional 4th"** are all triage. **"do not generic-TD it"**, **"keep this
exact"**, and the `ACCEPTANCE` block are requirements.

Corollary: when the ask says *"vigorously build"*, the ladder is off the table
entirely until something is actually blocked.

---

## The named reference title

The ask usually names a prior game — *"same conventions as Rider of the Nine
Planes"*, *"in the spirit of its splash structure"*. That is an instruction to
**go read that tree**, not to recall it.

Read, specifically, and in this order:

1. **`tools/package_zips.py`** — the ship step. Zip names, the three
   designations, the forward-slash rule, the file cap. Copy it and adapt the
   game name; do not write a new one, and never `Compress-Archive`.
2. **`tools/linecount.py`** and the `<!-- LINECOUNT:START -->` block at the top
   of its `ROADMAP.md` — house convention, same markers, same spot.
3. **The splash/attract state machine** — which key starts, which key advances,
   where the version string is drawn, where `HOW THIS WAS MADE` sits in the deck
   (last, always).
4. **`docs/POLYGLOT.md`** — the language-to-job table format.
5. **`index.html`** — the self-contained-build comment, relative lowercase
   forward-slashed paths, the inline favicon, the importmap.

Inherit **structure and conventions**. Do not inherit **content, fiction, or
scale**. A micro-jam entry that boots a 1.5 MB `game.js` because the reference
title had one has copied the wrong noun.

---

## Version zero

A greenfield DPS game does **not** start at 0.01 and creep. The first ship of
something that is genuinely a game starts at a **stated initial version** —
house default **0.50** — and moves by `0.01 × magnitude` from there
(`POLYGLOT_ITCH_PLAYBOOK` §Versioning a go-polyglot).

The reasoning is the same as the first-go-polyglot jump: the number should
describe what a stranger is looking at. 0.50 says *"a complete, stable, playable
thing that is not yet everything it will be."* 0.01 says *"a prototype"*, and
shipping a finished jam entry under 0.01 misinforms the only people the number
exists for.

If the ask states an initial version, that number is the number. If it does not,
use 0.50 and say so in the manifest.

---

## The blind-load preface

**Near the top of `ROADMAP.md`, in prose, say what a person sees when they load
this build blind.** Not what it does — what it *looks like*, in the first five
seconds and the first thirty, before they have read anything.

### When this is required

**When the author did not strongly imprint their own visual direction** — and
that is nearly always the case for a seed welded out of a jam paste and a
sidebar chat, because that kind of file is thinking about *mechanics and
science*, not about what is on the glass.

Judge it honestly; the test is not subtle:

| Visual direction was **imprinted** | Visual direction was **left open** |
|---|---|
| Multiple sensory passages, returned to more than once | One line of colour notes, buried in a scope or acceptance list |
| Named palettes, named references, a look the author clearly *sees* | Colour mentioned only as a consequence of the fiction |
| Emotive language about the look — how it should *feel* to look at | Mechanics, systems, formats, provenance; no adjectives about the screen |
| The author corrects you when you drift | The author has not mentioned the look at all |

If the right-hand column describes the seed: **you are authoring the art
direction, not implementing it.** That is legitimate and unavoidable — someone
has to decide — but it must be **declared, not discovered.** The author should
learn what you chose by reading a paragraph, not by launching the build and
being surprised.

If the left-hand column describes the seed, a preface is still welcome but it is
a restatement, not a disclosure. Label it as such and keep it short.

### What it must contain

Roughly 150–250 words. A screenshot in prose. Six beats:

1. **The first frame.** What is literally on screen at t=0, before input.
2. **The palette, in words.** Three or four colours, named as a person would
   name them, plus what is deliberately absent.
3. **The read.** What each thing on screen resolves to — *"the white vertical
   marks are your towers; the black threads moving through them are the
   enemies"*. This is the beat that catches a mismatch fastest.
4. **The motion.** What moves on its own, what only moves on input, what the
   idle screen does.
5. **The sound.** One sentence. What the first noise they hear is.
6. **What it is NOT.** The most useful beat. *Not pixel art. Not 3D. No
   scrolling. No character.* An author's wrong assumption is cheaper to
   destroy in a sentence than to discover in a build.

Then one attribution line, plainly:

```text
AUTHORED BY: agent, inferred from <the one or two places the seed says anything
visual>. Nothing else in the seed constrains the look. If this paragraph does
not match what you see, the build is wrong — not this paragraph.
```

That last clause is the whole point. The preface is a **falsifiable claim**, so
it doubles as the fastest smoke test the project has: read the paragraph, launch
the build, and any disagreement is a bug with a known location.

### Where it goes

Immediately after the title / philosophy blurb and **above** the
`<!-- LINECOUNT:START -->` block. The generated blocks keep their anchor
("after the title / philosophy blurb, before the design canon") and their
order — line count, then the polyasset brag-board. The preface is part of the
preamble those blocks are anchored to, not an insertion between them. Do not
move the generated blocks to make room, and do not let the preface grow into an
art bible; if it needs more than a screenful, the surplus is `docs/`.

### Keeping it true

It describes the version at the top of the file. When a later version changes
what a stranger sees — a new palette, a new first frame, a title screen that
now animates — **update the preface in the same sitting as the version bump**.
A preface describing v0.50 sitting above a v0.80 line-count block is worse than
no preface, because it is confidently wrong.

---

## The genesis manifest

Step zero is complete when `ROADMAP.md` exists and its first interaction entry
records **all** of the following. This is the deliverable of the rite; nothing
else in this playbook counts if this is missing.

- [ ] **Harvest table** — every playbook copied, its byte count, its donor project
- [ ] **Seed file** named, its path, and the statement that it is canon and unedited
- [ ] **The two provenances** separated — what came off the jam page, what came
      from the sidebar
- [ ] **Title** and, if the seed offers several, which subtitle was chosen and why
- [ ] **Jam + theme**, stated once, exactly as the jam page words it
- [ ] **Initial VERSION**, and whether it was given or defaulted
- [ ] **Reference title** and the specific conventions taken from it
- [ ] **Toolchain probe result** — which compilers are resident, from
      `TOOLCHAIN_REGISTRY.md`, and therefore which languages get real modules
      and which get JS twins only
- [ ] **Reconciliations** — every place seed and playbook disagreed, and who won
- [ ] **Scope call** — ambitious design vs ladder, stated explicitly
- [ ] **Blind-load preface** near the top — what a stranger sees loading this
      version cold — whenever the seed left the visual direction open
- [ ] **Line-count block** in its house spot, generated, not hand-written

---

## Failure modes this exists to prevent

| Failure | What it looks like six hours later |
|---|---|
| **Reading the weld as one document** | A jam rule paraphrased, or a sidebar aside hardened into a contract |
| **Nearest-wins harvest** | The project is governed by doctrine that was superseded before it started |
| **Skimming the seed** | The second half — usually the asset doctrine — never happens, and `polyasset gameplay` reports the formats only reached the splash |
| **Building the ladder** | Three towers, four waves, and a jam entry that reads as a prototype on a day with twelve hours in it |
| **Tidying the seed** | The only record of what was actually wanted is gone, replaced by an agent's summary of it |
| **Recalling the reference title instead of reading it** | `Compress-Archive`, backslash zip entries, every asset 404s on itch |
| **Starting at 0.01** | The version number tells jam runners the opposite of the truth |
| **Reading playbooks all sitting** | Doctrine perfectly absorbed, nothing shipped |
| **Copying the donor's ROADMAP** | A new title that describes another title's state from line one |
| **Silent art direction** | The author launches v0.50 and finds a look nobody told them about, with a whole build already standing on it |

---

## Ship checklist

- [ ] Every `_playbooks/` in the projects root enumerated, not just the named donor
- [ ] Newest-by-mtime copy of each playbook landed, under normalised names
- [ ] Union taken — playbooks absent from the donor but present elsewhere copied too
- [ ] Harvest manifest printed with donor attribution per file
- [ ] Seed file read **whole**, including the stapled second half
- [ ] Part A (jam page) and part B (sidebar) separated and labelled
- [ ] Jam name and theme carried verbatim, not paraphrased
- [ ] Seed file unedited, unmoved, original filename, at project root
- [ ] `TOOLCHAIN_REGISTRY.md` probed before any install is even considered
- [ ] Reference title's `package_zips.py` / `linecount.py` / splash keys actually read
- [ ] Initial VERSION fixed and stated
- [ ] Ambitious scope chosen; ladder recorded as fallback only
- [ ] Visual direction judged imprinted or open, and the call stated
- [ ] Blind-load preface written near the top of `ROADMAP.md`, with its
      `AUTHORED BY:` line, whenever the direction was open
- [ ] `ROADMAP.md` created with the genesis manifest as its first entry
- [ ] Line-count block present, generated, in the house spot
- [ ] No `DESIGN.md` created to restate the seed
- [ ] This playbook copied into the new project's `_playbooks/`

---

## Field notes

### 2026-09-06 — *We Kept the Nightside Breathing* (Micro Jam 064, theme MOUNTAINS)

The sitting that produced this file. Starting state: one directory, one 39.8 KB
text file, nothing else.

- **The weld was the lesson.** Douglas, mid-sitting: *"when i say slapped
  together text file you will note this text file i gave us is like the jam
  summary off itch plus a brief talk on the twitter grok sidebar."* That is the
  shape, and naming it is what makes the file readable. The jam summary is two
  lines and binding; the Grok sidebar is 39 KB and advisory. Before this note
  the playbook treated the seed as one uniform artefact, which gets the weight
  exactly wrong in both directions at once.
- **Newest-wins paid immediately.** The named donor (Anjin Bay) held ten
  playbooks. The union across all sibling projects held eighteen, and for six of
  the ten the donor's copy was not the newest. `SEED_AND_EXPAND_DOCTRINE.md` — a
  doctrine file, not a minor revision — existed *only* in Spiracle and would
  have been missed entirely by a literal reading of the ask.
- **The seed was two sidebar documents stapled together**, on top of the jam
  paste. A PolyItch prompt file and, after a seam reading *"now write an equal
  amount on polyasset ideas"*, a second full-length PolyAsset prompt file. The
  asset half carried the `.dxf`/`.sld`/`.gld`/`.ndc` call-site table that makes
  the formats load-bearing rather than decorative. An agent that stopped at the
  first `END PROMPT` would have shipped the game and none of its asset doctrine.
- **The `ACCEPTANCE` blocks were the real spec.** Both sidebar halves ended in
  one, and between them they pinned every genuinely non-negotiable requirement.
  Read those first, then the prose.
- **The ladder was declined.** The seed's jam-scope section cut to 3 towers and
  4 waves; the ask said *vigorously build*. Built the full set and kept the
  ladder as the documented fallback order.
- **The visual direction was open, and that is the normal case.** In 39.8 KB the
  seed said exactly two things about the look — *"white evaporite needles,
  ink-black brine rivers, a huge dim red sun pinned to one horizon"* and
  *"capstones are darker than stems"* — both in passing, inside sections about
  scope and asset formats. Everything else was mechanics, geology and pipeline.
  Douglas, naming the condition precisely: *"in those cases where the user just
  slapped most of it from the X chat bar and the jam guidelines and didn't
  really emotively strongly imprint their own visual directives (where this is
  obvious)."* That is the trigger, and a welded seed nearly always meets it. So
  the agent authored the look, and the obligation is to **say so at the top of
  the ROADMAP** rather than let it be found by launching the thing. The preface
  is written as a falsifiable claim on purpose: it is also the cheapest smoke
  test the project owns.
- **What was wrong before this file:** nothing recorded the harvest rite at all,
  so each new title re-derived it from the wording of one sentence in the ask —
  and that wording ("copy from &lt;project&gt;") points at nearest-wins, which is
  the wrong answer. The failure was silent by construction: a project started on
  stale doctrine looks identical, on day one, to one started on current doctrine.


- **2026-08-13 — polyasset (extra file formats, still a browser zip).**
  Sibling of polyitch. Niche / retro / house formats (DOI, DOA, TLD, GLD)
  ride inside the Kind=HTML zip with a PNG/WAV twin. Tool:
  `D:\DPS Polyasset UE5 Tool` (`tools\polyasset.ps1`). Doctrine:
  `POLYASSET_PLAYBOOK.md`. Agents: run `suggest` and *ask* before a
  convert. Do not replace the Music System. Installs on D:\toolchains.
  Audio bytes are not that convert. When a new game grows a played bed,
  `polyitch -opus` writes a Vorbis `.ogg` for every itch zip and a
  96 kbps `.opus` for the Electron exe, music and SFX both. Masters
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

*End of playbook. When the rite is refined, append a dated field note — do not
weaken the doctrine.*

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.


<!-- DPS:GEMINI-RELAY:2026-09-27 -->
## Gemini production relay — 2026-09-27

Gemini: read [GEMINI_PLAYBOOK.md](GEMINI_PLAYBOOK.md) before continuing this workflow.
Recover the latest evidenced checkpoint, preserve local additions, and finish a verified increment with an executable handoff.
Discover this host's actual tools and permissions; a chat payload is not a local execution receipt.
Follow this playbook's specific gates and current project instructions; the relay adds no waiver.


<!-- DPS:FLIGHT-RECORDER:2026-10-20 -->
## Flight recorder from day one (2026-10-20)

Every new DPS Phaser game ships a flight recorder in its first playable version: a small ring of real run states recorded at battles, ceremonies and thresholds, tagged with the code path that fired, exported by one documented key, local only. The pattern, harness and replay loop are in `FAST_FAULT_ISOLATION_PLAYBOOK.md` §13 (reference: Riders of the Nine Planes v11.32, `live/src/flightrec.js`, `tools/v1132_harness.mjs`).

<!-- HARVEST 2026-10-27 (Damnatio Memoriae): sections below existed only in sibling copies; unioned so no layer is lost. -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.

## Pointer: every 2D cut-out walks — PAPER_DOLL_RIG_PLAYBOOK.md (2026-11-04)

<!-- DPS:PAPER-DOLL-RIG:2026-11-04 -->
A creature or person drawn as a 2D picture (cut-out, card, billboard, sprite) never glides: it walks, trots,
gallops, flaps, slithers or skitters for its body plan, its torso breathes, bobs, rocks, flinches and lunges, and
friendly people beckon, point and talk with their hands. Legs come from the picture's own alpha when they are
plausible, otherwise from hinged paper limbs cut from its texture (split-pin paper doll). Kit:
`D:\dps phaser projects\tools\paper_doll\` (rig_cutouts.py build half · rig_pose.js pure pose · rig_three.js ·
phaser_rig.js). Reference: ALTARCATION v0.85. Read `PAPER_DOLL_RIG_PLAYBOOK.md` before animating any creature.
