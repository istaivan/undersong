# SEED AND EXPAND — "sneaky touch, then go away"

**Status:** proven once (speech, Spiracle v5.70). Everything below Tier 0 is
proposal, not practice. Written 2026-09-05 so the pattern is not re-derived
from scratch the next time someone reaches for a free online generator.

Doctrine home: `D:\DPS Polyasset UE5 Tool\ROADMAP.md` §2.
This file is the long form; the ROADMAP carries the short entry.

---

## 1. The pattern

> Reach outside **once**, lightly, for a small number of **primitives**.
> Then go away. Heighten the stack locally from that seed until the result is
> the quality the outside thing would have produced — and the shipped artefact
> carries **no external footprint at all**: no key, no call, no licence
> question, no network path that can fail inside an itch iframe.

Three beats, and all three are load-bearing:

1. **Touch.** One session, one download, one small harvest. Recorded.
2. **Leave.** Nothing in the shipped tree points outward. Ever.
3. **Expand.** A deterministic, offline, in-repo generator crosses the seed
   with the game's own data until the count is large and the quality holds.

The failure mode this exists to prevent is the opposite of piracy — it is
*dependency*. A game that calls a free API at runtime has borrowed a
liability: rate limits, key rotation, terms changes, a dead host in 2031, and
an offline player who sees nothing. Seed-and-expand takes the value and
declines the liability.

---

## 2. The load-bearing insight: find where identity lives

The speech pass worked because of one observation, and every future
application turns on repeating it:

> **The timbre was never in a file.**
> It was `window.speechSynthesis` + a per-faction pitch/rate profile + a Tone
> chain (pink-noise squelch, bandpass, bitcrusher, static bed).
> That *pipeline* is the voice.

Consequence: a cloud TTS would not have matched the game's voices, it would
have **replaced** them. The only thing that needed authoring was **text**. So
the external footprint was zero not by discipline but by *construction* —
there was nothing left to fetch.

Generalise it into the question you ask before every application:

| Where does the identity live? | Then seed… | And never seed… |
|---|---|---|
| In the **runtime pipeline** (DSP chain, shader, material, physics) | the **content** that flows through it | the rendered output |
| In a **mark vocabulary** (a style's strokes, joins, motifs) | the **alphabet** | finished plates |
| In **combination rules** (how parts legally assemble) | the **grammar** | instances |
| In a **transformation set** (how a theme is varied) | the **operations** | the variations |

Every row moves further from the artefact and closer to the rule. That axis
*is* the leverage: seeds get smaller, output gets larger, and the licence
surface shrinks toward nothing, because a rule you re-implemented is yours in
a way a plate you downloaded never is.

---

## 3. Candidacy test

A domain is a candidate when **all four** hold. Three out of four is a trap.

1. **High instance count, small underlying vocabulary.** Radio chatter: 492
   lines, 686 words. If the vocabulary is nearly as large as the output, there
   is nothing to expand *from* — you are just writing it, slowly.
2. **A data spine already exists to cross against.** Spiracle has 72 theatres,
   8 belts, 64 layout archetypes, 32 stages, 589 taxa, 48 eggs. The spine is
   what turns 90 stubs into 492 topical lines. Without one, expansion produces
   volume, not relevance — and volume without relevance is the exact thing the
   playbooks call brag.
3. **A house format that tokenises a shared dictionary.** TLD (tiles), GLD
   (grains), SLD (sprite cells), VLD (phrases), NDC (cube). The dictionary is
   where combinatorial output stops being a size problem: 492 lines cost *less*
   than their own plain text.
4. **The result is auditable.** You can point at the seed, point at the
   grammar, and re-run the generator to get the same bytes. If you cannot, you
   have laundered someone's work rather than learned from it.

---

## 4. The ladder

Five tiers, ordered by what is being seeded. Higher tiers are harder to set up
and pay more. **Do not skip tiers within a domain** — seed content before you
seed grammar for the same system, because the content pass teaches you what
the grammar actually needs to say.

---

### Tier 0 — Seed the CONTENT
*Identity is in the pipeline; only the material flowing through it is missing.*

**0.1 — Speech · SHIPPED v5.70**
Seed ~90 faction-voiced phrase stubs with slots. Expand by crossing with
theatres/belts/layouts/stages. `.vld`, 492 lines, 63% of raw text, 28 event
points, zero mute. Runtime slots (`$O2`, `$BELT`) stay templates.
*The trap avoided:* cloud TTS would have replaced the voice, not matched it.

**0.2 — Lore corpus**
Seed a handful of **document archetypes** — field report, autopsy, requisition
denial, intercept transcript, disciplinary notice, quarantine order, a widow's
letter. Each is a *register*, not a text. Expand across 589 taxa × 72 theatres
× 32 stages. Store in VLD (same tokenising, different event vocabulary) or a
sibling `.lld`.
*Player points at:* a codex that has an entry for the specific thing that just
killed them, in the voice of the bureaucracy that failed to warn them.
*The trap:* generating 5,000 entries nobody opens. Gate lore behind discovery —
tie it to the 48 eggs and the radio intel gate so an entry is *earned*.

**0.3 — Nomenclature**
Partly exists (`EntomologyNamer`). Seed a **morpheme inventory** — Latin/Greek
roots with meanings, honorifics, historical entomologist surnames — and a
binomial grammar. Expand per taxon family × theatre so a frost-belt wasp and a
hive-belt wasp get *systematically* different epithets.
*The trap:* names that are random rather than *systematic*. If a player cannot
learn to read a name and infer the belt, the grammar failed.

---

### Tier 1 — Seed the ALPHABET
*Identity is in a vocabulary of marks. Take the alphabet; draw everything.*

**1.1 — Line primitives / ornament** *(already in the ROADMAP)*
Seed from bespoke-style sites (art deco, Bauhaus, constructivist, Memphis,
blackletter, ukiyo-e, herbarium plate) — **line primitives only**: a stroke
vocabulary, a motif alphabet, corner/edge/join sets, a palette ramp. Never a
finished border. Expand into borders, frames, cartouches, HUD chrome, map
decoration. Store as DXF/HP-GL (vector-native — a stroke stays a stroke) or
TLD/SLD (tiles/cells share the dictionary).
*Why it fits this tool exactly:* an art-deco border as 12 primitives plus a
combination grammar is smaller **and** rescales to any HUD without re-encoding.
The PNG of one border does neither.

**1.2 — Iconography as a semantic system**
Seed ~6 **semantic primitives** — containment, flow, breach, denial, cycle,
threshold — as minimal marks, plus ~4 modifiers (negation, intensity, plurality,
tense). Expand combinatorially: 6 × 4 = 24 icons that *look like one system*
because they are one system. Spiracle already needs exactly this: O2, chitin,
scan, cordon, egg, radio, vent, molt, warp, illegal-formation.
*Player points at:* an unfamiliar icon whose meaning they can **guess**,
because they have already learned the alphabet.
*The trap:* drawing 24 icons and calling it a system. The grammar must be real
enough that a 25th is derivable without an artist.

**1.3 — Typography skeletons**
Seed **stroke skeletons and metrics** for a display face — proportions, stress
axis, terminal treatment — never glyph outlines. Expand into titles, cartouches,
map labels via the same stroke renderer as 1.1.
*The trap — and it is a licence trap, so read it twice:* copying outlines is
copying a font. Deriving a skeleton from published *metrics* and drawing your
own strokes is not. If you cannot articulate which side of that line you are
on, you are on the wrong side. Record the source per artefact.

**1.4 — Palette anchors**
Seed 3–5 **anchor colours** plus a harmonic rule (a published colour-theory
relation, not a scraped palette). Expand into per-belt weather ramps, accent
overlays, HUD state colours, damage/heat gradients. Already half-built: accents
are a Civ-style z-layer and cost almost nothing.
*Player points at:* the frost belt and the hive belt reading as different
places before a single label is drawn.

---

### Tier 2 — Seed the GRAMMAR
*Identity is in how parts legally assemble. This tier changes play, not skin.*

**2.1 — Behaviour / tactical doctrine** ← **highest gameplay payoff**
Seed ~8 **tactic primitives**: flank, bait, screen, envelop, feint-withdraw,
suppress, bait-into-vent, sacrifice-to-mass. Expand across taxon family ×
layout class × wave pressure. The spine is *already built* — D classes all 64
layouts into four CONPLAN verbs, and the taxa have families.
8 tactics × 4 layout classes × ~6 families is a very large, entirely legible
behaviour space out of eight authored ideas.
*Player points at:* the same wasp fighting differently in a corridor than in a
ring, and a squad that says why.
*The trap:* tactics the player cannot perceive. Each primitive needs a tell —
a formation shift, a radio line (Tier 0 already gives you the line bank), a
visible commitment before the payoff.

**2.2 — Terrain interiors**
`heightBias()` is currently a hand-written expression per layout. Seed a set of
**shape primitives** — spine, chamber, annulus, cleft, terrace, funnel — plus
adjacency rules. Expand into the *interiors* of all 64 archetypes so they have
structure rather than noise.
*The trap:* generated terrain that is varied but unreadable. The layout class
must still telegraph its CONPLAN verb at a glance, or 2.1 breaks.

**2.3 — Narrative arcs**
Seed ~6 **dramatic functions**: escalation, betrayal, revelation, molt, false
victory, attrition. Expand across the 32 plot stages so each has a shape
instead of "cordon and incinerate the X". Crosses naturally with the belt law —
a stage that *changes a belt's oxygen law* when the boss molts is already a
named §7a deferral waiting for this.
*The trap:* arcs that exist only in text. A dramatic function must alter a
rule, or it is a slide.

**2.4 — Animation motion primitives**
Seed ~5 motion ideas — anticipation, settle, skitter, molt-shudder, death-curl —
as parameterised curves. Expand per taxon by size class and leg count.
*The trap:* this is the tier where "good enough" is most visible. Budget it or
skip it.

---

### Tier 3 — Seed the TRANSFORM
*Identity is in how a theme is varied. Seed the operations, not the variations.*

**3.1 — Motif transformation (ORNAMENTS ONLY — HARD RULE)**
> **The Music System is byte-identical and is never rewritten.** `live/music/*.mp3`
> and `MusicManager.js` do not move, are not re-encoded, are not regenerated.
> This entry is about **ornaments that quote**, and nothing else.

Seed 3–4 **motif cells** (short intervallic figures) plus a transformation set
(inversion, retrograde, augmentation, transposition into belt-specific modes,
rhythmic displacement). Expand into stingers for CONPLAN verbs — warp,
incinerate, intercept-complete, molt — each audibly derived from the score it
quotes. GLD already tokenises grains; `pulse` measured *better* at 88%.
*The trap:* re-encoding the soundtrack. Do not. The ornament quotes; the track
is untouched.

**3.2 — Sound grain library**
Seed a small library of **material grains** — impact, chitin crack, hiss, servo,
vent — and expand by layering/pitching/filtering per taxon size and material.
GLD, and it is the format's home ground.

**3.3 — Economy curves**
Seed 2–3 **curve shapes**; expand into per-belt pricing, harvest yield, warp
cost. Least glamorous, genuinely useful, and the belt law already gives it a
spine to hang on.

---

### Tier 4 — Seed the ADVERSARY
*Seed what goes wrong, and expand it into pressure on your own work.*

**4.1 — Failure archetypes → test corpora**
Seed ~10 **failure shapes** observed in this tree — a decoder handed the wrong
type (`blitSLD` → `drawImage`, 1,377 exceptions), a voice cap silently
exceeded, an asset requested after being archived, a property set on a material
that ignores it, an export that nothing calls. Expand into property-based cases
and lane assertions.
*This tier is where v5.70 actually paid.* The smoke lane found four defects on
its first run, one of them three versions old. Seeding *failures* has the
highest ratio of any tier here, and nobody thinks to do it because failures
feel like they should be found, not generated.

**4.2 — Encounter composition**
Seed ~6 **pressure profiles** — attrition, spike, split-attention, resource
denial, false lull. Expand across belt × wave × layout class into the NDC cube
so the cube *chooses the swarm* rather than tinting the map (still an open
§7c item).

---

## 5. Honesty rules

Non-negotiable. These are what separate the pattern from laundering.

1. **Primitives only.** Never a finished artefact presented as generated
   in-house. If the seed could ship as-is, it is too big a seed.
2. **Licence recorded per artefact**, at harvest time, in the generator's
   docstring. "I think it was fine" is not a record.
3. **The expander is deterministic, offline, and in the repo.** Same seed,
   same bytes. It must run with the network unplugged.
4. **The twin rule still binds.** Every house format keeps its PNG/WAV/JSON
   twin. A page whose decoder never loads still plays.
5. **`--why better`, not only `--brag`.** If the expansion is not smaller,
   faster, or more playable than the naive form, say so and label it brag.
6. **The identity test.** Would this sentence still be true if you swapped in
   another DPS game? If yes, throw it out — you generated genre, not this game.
7. **Auditable or it did not happen.** Point at the seed. Point at the grammar.
   Re-run and diff.

---

## 6. When NOT to use it

- **When one bespoke artefact is the point.** The title logo. The splash
  painting. A grammar for things you need exactly one of is machinery with no
  output.
- **Below threshold.** Under roughly 150 instances the header, the name tables
  and the generator cost more than authoring. Ship the plain form and say so.
- **When the game's own data already implies the answer.** Do not seed what
  `ExodusCatalog` already knows. Cross against it instead.
- **When you cannot state the grammar in a paragraph.** If the rule is too
  complicated to explain, the output will be varied and meaningless — which is
  the exact failure the playbooks call *tourism*.
- **When it would touch the Music System.** See 3.1.

---

## 7. Status

| # | Domain | Tier | Status |
|---|---|---|---|
| 0.1 | Speech | Content | **Shipped v5.70** — `.vld`, 492 lines, 28 event points |
| 0.2 | Lore corpus | Content | Proposed |
| 0.3 | Nomenclature | Content | Partial (`EntomologyNamer`); no morpheme grammar |
| 1.1 | Line primitives | Alphabet | Roadmapped, deferred deliberately |
| 1.2 | Iconography | Alphabet | Proposed — best first visual pass |
| 1.3 | Typography | Alphabet | Proposed — licence care required |
| 1.4 | Palette anchors | Alphabet | Partial (accents exist as a z-layer) |
| 2.1 | Behaviour doctrine | Grammar | Proposed — **highest gameplay payoff** |
| 2.2 | Terrain interiors | Grammar | Proposed |
| 2.3 | Narrative arcs | Grammar | Proposed; meets the open §7a molt deferral |
| 2.4 | Animation | Grammar | Proposed |
| 3.1 | Motif transformation | Transform | Proposed — **ornaments only**, hard rule |
| 3.2 | Sound grains | Transform | Partial (GLD ornaments exist) |
| 3.3 | Economy curves | Transform | Proposed |
| 4.1 | Failure archetypes | Adversary | **Partial — paid immediately at v5.70** |
| 4.2 | Encounter composition | Adversary | Proposed; meets the open §7c NDC item |

**Suggested order if taken up:** 4.1 (cheapest, already paying) → 1.2
(iconography, most visible per unit effort) → 2.1 (behaviour, biggest change to
play) → 0.2 (lore, largest volume) → the rest by appetite.

Each deserves its own sitting. Speech proved the pattern; nothing here should
ride along on someone else's version bump.

## Budget-aware shipping and boot labels (pointer) — 2026-09-26
See MIGRATION_BATCHING_PLAYBOOK §Budget-aware shipping (Codex/Astra reads its own usage meter via `tools/budget_gate.py`; ships through `tools/ship_detached.ps1`) and §Boot labels, the dump, and failing fast (`fotf-trace.js` § lines, `tools/_perf/boot_dump.txt`, `esm_check.mjs`; `node --check` misses ES-module errors).

## Closer to real (pointer) — 2026-09-26
See POLYASSET_PLAYBOOK §Closer to real: stills AND sounds (polyasset v1.24): `photo`/`record` for license-clean real photographs and recordings with provenance, `pbr` maps, a path-traced bake + `finish`, `master`/`radio`, `ir`/`raytrace` impulse responses (ray-traced through your own geometry), and `calls` for real animal-call voices. Offer them unprompted when the triggers there fit.

## Itch tree-shaking before media trimming (pointer) — 2026-09-26
When an itch zip nears its ceiling, run `polyasset shake` first (POLYASSET_PLAYBOOK §Asset tree-shaking): it ships only the assets the game's code can load, sets the rest aside for FULL, ARCHIVE_FULL and the EXE (nothing is deleted; the itch zip carries `itch-shake.json`), and is proven by booting the extracted itch build. FOTF v26.51: 489.8 MB to 398.6 MB with every music track kept. Never drop music unasked.

## Hull livery and running lights (pointer) — 2026-09-26
Any space game with ships: lights ON the body, all hull lettering (name, prefix, registry) ON the hull and conforming (flat / arc / band, mixed by class in the spirit of classic starship livery; never bridging gaps; omit rather than float). See MIGRATION_BATCHING_PLAYBOOK §Hull livery and running lights; FOTF reference `live/hull-conform.js`, gate `tools/probe_hull_conform.js`.

## Gemini production relay

Use the shared D:\DPS Phaser Projects\GEMINI_PLAYBOOK.md together with this project's local rules. Gemini can contribute synthesis, art generation, implementation, tests and review wherever the active host supports them; Astra, Claude, Grok and Gemini have overlapping strengths, so judge work by code, runtime evidence and receipts rather than fixed roles or personality claims. For UE5, call UBT complete only with a fresh current-source build and matching receipt; preserve the web consumer and asset provenance.

<!-- BROWSER-KEYS -->

## The glass keeps the keys while the match is on

While the match is on screen, pause included, swallow the browser actions that leave the game or steal the keys the match is using. Attract and title may keep the keys they use on purpose.

Space must not scroll the page and must not activate a focused button. Arrow keys, Page Up, Page Down, Home, and End must not scroll. Tab must not move focus out of the playfield. Backspace and Alt+Left must not walk history. Alt must not open the browser menu. A right-click must not open a context menu. A middle-click must not start autoscroll. The wheel over the playfield must not scroll the page.

Call preventDefault for those, and focus the playfield when play begins, so a leftover button cannot eat the first Space. The click that only exists to take focus must not also start a choice. Once the playfield holds focus and the player can see that, a click may choose.

Do not blanket-block operating-system shortcuts. Ctrl+R, F12, and Alt-Tab stay with the machine. This is a standing section. It is not a new migration rule.
