// lore.js — the fixed macro shape of the world, and the story.
//
// The world's macro sections never move: the Town, then 27 strata in three Movements, each stratum held by
// one tongue in the order the tongues were born (deepest = eldest). The splash pages show this order. What
// varies every run is everything inside a stratum: which of Douglas's pieces is dealt to it (and so how many
// chambers it has and how they are proportioned), the carving, the people, the objects.
//
// The story is rationalised from the catalogue's own titles, read in release order as a chronicle: each
// title names what happened in an age of the tongues.

import { makeName, tongues, tongue } from './conlang.js';

export const MOVEMENTS = [
  { n: 1, name: 'Hearthstone', range: [1, 9], blurb: 'warm limestone halls, lantern amber, the youngest tongues' },
  { n: 2, name: 'Verdigris', range: [10, 18], blurb: 'drowned copper galleries and organ-pipe columns' },
  { n: 3, name: 'Signal', range: [19, 27], blurb: 'black basalt threaded with the Hush\'s signal light, the eldest tongues' },
];

export const STRATUM_COUNT = 27;
export const LEVEL_W = 198;   // Angband 2.4's own level size, 198 x 66; 27 of them = 352,836 cells,
export const LEVEL_H = 66;    // eight times Life of Rixlor's measured total (about 44,000)

export const LIEUTENANTS = {
  9: { title: 'the Clerk of Unsaid Things', seed: 0x9001 },
  18: { title: 'the Archivist of Erasure', seed: 0x9018 },
  26: { title: 'the Tuner of One Note', seed: 0x9026 },
  27: { title: 'the Hush', seed: 0x9027, final: true },
};

let STRATA = null;

/** Built once the languages are loaded: one record per stratum, fixed for every run. */
export function strata() {
  if (STRATA) return STRATA;
  STRATA = [];
  for (let d = 1; d <= STRATUM_COUNT; d++) {
    const t = tongues().find((x) => x.strata && d >= x.strata[0] && d <= x.strata[1]) || tongue('chord');
    const mv = MOVEMENTS.find((m) => d >= m.range[0] && d <= m.range[1]);
    const nm = makeName(t.id, 'place', 0x5700 + d * 131);
    STRATA.push({ depth: d, tongue: t.id, era: t.era, movement: mv.n, movementName: mv.name, name: nm.text,
      lieutenant: LIEUTENANTS[d] ? { ...LIEUTENANTS[d], name: makeName(d === 27 ? 'hush' : 'hush', 'person', LIEUTENANTS[d].seed).text } : null });
  }
  return STRATA;
}

export function townName() { return makeName('common', 'place', 0x70E).text; }

// ---------------------------------------------------------------- the chronicle, from the catalogue's titles
// Each beat cites the titles (release order) it is rationalised from. Shown on the story pages and in the Codex.
export const CHRONICLE = [
  { age: 'Before words', titles: ['Theme (Jason Grace)'],
    text: 'Before there was a single word, the world was sung into being by the First Choir: one chord, held. That chord is the Undersong, and everything that lives still hums a part of it.' },
  { age: 'The Breaking', titles: ['ThatJam2'],
    text: 'The chord broke. No one agrees why. Its shards fell into the deep rock, and each shard, still ringing, became a people\'s tongue. That is why every syllable is a fossil interval, and why the oldest letters are notes.' },
  { age: 'The first sounds', titles: ['Whimsy #1', 'Odd Little Ways, Parte the First'],
    text: 'The first speech was play. The shards answered one another in odd little ways, and nothing meant anything yet.' },
  { age: 'The grammar of wanting', titles: ['Dissatisfaction Expands To The Available Space', 'Upside To Manlet Existence', 'Maybe I\'ll Bribe Her With Some Fruit'],
    text: 'Then came wanting, and with it grammar. Every tongue grew until it filled the hall it was spoken in, and people learned to bargain, to court, to offer fruit for a kind word.' },
  { age: 'The quarrel of meanings', titles: ['Weapons-Grade Irrationality', 'Mistaking Ability For Inclination', 'Why Are You Malfunctioning (Whimsy #2)'],
    text: 'The tongues quarrelled. Whoever could say a thing believed they ought to. The first listening machines were built to settle the arguments, and they did not always work.' },
  { age: 'The night roads', titles: ['Nite Prowl', 'You\'re A Real Piece O\'Luck', 'Excuse Me, Do You Know The Lay Of The Land', 'Licence To Crenellate'],
    text: 'Lamps went out on the night roads. Travellers asked strangers the lay of the land, and towns asked leave to build walls between their words.' },
  { age: 'The founding of the office', titles: ['Other Duties As Assigned', 'Walk Away As Fast As One', 'All Hail The Made-Up Thing'],
    text: 'To keep the tongues tidy, the clerks of the Age of Ledgers founded a small office of quiet. It was given other duties as assigned. In time people forgot it was made up, and obeyed it: the Hush.' },
  { age: 'Exile and voyages', titles: ['Readmittance To Polite Society', 'Empty Grail', 'The High Seas (We Have NEVER Condoned Piracy!)'],
    text: 'Speakers the Hush could not file were sent away. Some sailed; some begged readmittance; some searched for a cup that turned out to be empty.' },
  { age: 'The forgetting', titles: ['Memory Hole', 'Luck Will Turn', 'Ephemerality', 'Haze Sheathes The Yellow Face'],
    text: 'The Hush learned to erase. Words went into the memory hole and did not come back. A haze sheathed the lamps. Everyone said their luck would turn.' },
  { age: 'The first silence', titles: ['Congratulations, My Kind Is Extinct', 'Twist The Knife In Me, Because It\'s Your Turn', 'Hanlon\'s Razor'],
    text: 'Then a tongue fell silent for good, and its last speaker was congratulated for being so quiet. Nobody meant harm, the Hush said. It was only tidying.' },
  { age: 'The present', titles: ['Incompetence Epidemic Or Just Their Safety Net'],
    text: 'Now the Hush sits on the Breaking itself, at the bottom of the world, holding the last cadence of the Undersong so it can never resolve. It calls this safety. If the chord never resolves, nothing will ever change again.' },
  { age: 'You', titles: [],
    text: 'You are a Lantern-Cantor. You carry a lamp and a voice. Below the town, the strata run back through every age of the tongues, eldest at the bottom. Sing the muted back into their own keys, learn the verses the Undersong left in the rock, and carry the last cadence home.' },
];

export const STORY_PAGES = [
  { title: 'The Undersong', plate: 'plate_01', beats: [0, 1] },
  { title: 'The Tongues', plate: 'plate_03', beats: [2, 3, 4, 5] },
  { title: 'The Hush', plate: 'plate_06', beats: [6, 7, 8, 9] },
  { title: 'The Lantern-Cantor', plate: 'plate_07', beats: [10, 11] },
];
