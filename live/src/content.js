// content.js — every kind of thing in Undersong, made from Douglas's music.
//
// Counts are set against the first public Angband (2.4.frog-knows, constant.h): MAX_CREATURES 549, so 549
// hostile people AND 549 friendly people; 513 object entries, so at least 513 object kinds; 18 trap kinds and
// a handful of terrain kinds, so at least as many environments. Each family reads the soundtrack in its OWN
// scrambled order and through a different interpretation of it (Douglas: "let the music pieces inform the
// magic system and all the other entities in the game in kind of a scrambled order from each type of
// interpretation"): hostile people from section folklore and energy, friendly people from valence and genre,
// objects from tempo and loudness, verses from the climax section, environments from key and brightness.

import { P } from './polyglot.js';
import { makeName, flavourTitle } from './conlang.js';
import { strata } from './lore.js';

export const COUNTS = { hostile: 549, friendly: 549, objects: 0, environments: 0, verses: 0 };

function perm(n, seed) {
  const r = P.makeRng(seed); const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = r() % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const FOLK = {
  siren: { role: 'Shore-Singer', fig: 'winged', hue: 190 }, neck: { role: 'Millrace Fiddler', fig: 'robed', hue: 160 },
  pan: { role: 'Reed-Piper', fig: 'beast', hue: 95 }, wild_hunt: { role: 'Storm-Rider', fig: 'beast', hue: 20 },
  sidhe: { role: 'Reel-Dancer', fig: 'robed', hue: 300 }, banshee: { role: 'Keener', fig: 'robed', hue: 230 },
  erlking: { role: 'Night-Whisperer', fig: 'robed', hue: 260 }, dragon: { role: 'Drum-Wyrm', fig: 'beast', hue: 10 },
  nightingale: { role: 'Night-Warbler', fig: 'winged', hue: 45 }, selkie: { role: 'Shore-Mourner', fig: 'beast', hue: 200 },
  piper: { role: 'Tune-Leader', fig: 'robed', hue: 35 }, golem: { role: 'Hammer-Made', fig: 'construct', hue: 320 },
};
const MOOD = { whimsy: 'Odd', irony: 'Wry', work: 'Dutiful', courtship: 'Lovelorn', night: 'Moonless', fate: 'Fated',
  mind: 'Brooding', legend: 'Storied', voyage: 'Wandering', melancholy: 'Rueful', 'untitled-mood': 'Murmuring' };

export const BEHAVIOURS = ['lure', 'dance', 'circle', 'charge', 'swarm', 'flee', 'ambush', 'guard', 'flit', 'drift', 'herd', 'march'];

let built = null;

export function buildContent(map) {
  if (built) return built;
  const T = map.tracks;
  const N = T.length;
  const S = strata();
  const tongueAt = (d) => (d <= 0 ? 'common' : S[Math.min(26, d - 1)].tongue);

  // ---------------------------------------------------------------- hostile people (549)
  const hostile = [];
  const pH = perm(N, 0xA11);
  for (let i = 0; i < COUNTS.hostile; i++) {
    const depth = 1 + Math.floor((i * 27) / COUNTS.hostile);
    const tr = T[pH[i % N]];
    const sec = tr.sections[(i * 7) % tr.sections.length];
    const folk = FOLK[sec.folk] ? sec.folk : (FOLK[tr.folk] ? tr.folk : 'banshee');
    const F = FOLK[folk];
    const hushy = depth >= 19 && i % 4 === 0;
    const tg = hushy ? 'hush' : tongueAt(depth);
    const nm = makeName(tg, F.fig === 'beast' ? 'beast' : 'person', 0xB000 + i * 977);
    const mood = MOOD[(tr.meaning && tr.meaning[0]) || 'untitled-mood'] || 'Murmuring';
    const unique = i % 23 === 11;
    hostile.push({
      id: 'h' + i, kind: 'hostile', depth, tongue: tg, folk, beh: sec.beh || tr.beh || 'drift', fig: hushy ? 'construct' : F.fig,
      name: nm.text, title: unique ? `${nm.text}, the ${mood} ${F.role}` : `${mood} ${F.role}`,
      unique, hue: (F.hue + tr.pc * 9) % 360, sat: hushy ? 85 : 35 + Math.round(sec.br * 40),
      discord: Math.round((8 + depth * 5) * (0.6 + Math.min(1.2, tr.dur / 300)) * (unique ? 2.5 : 1)),
      resist: depth + Math.round(sec.dens * 5) + (unique ? 6 : 0),
      speed: +(1.1 + tr.aro * 2.2).toFixed(2),
      note: (tr.pc + ((i * 7) % tr.sections.length) * 7) % 12,
      sting: 1 + Math.floor(depth / 3) + Math.round(sec.e * 3),
      rate: +(0.45 + tr.dens * 1.4).toFixed(2),
      renown: Math.round((4 + depth * depth * 0.6) * (unique ? 4 : 1)),
      from: tr.id,
    });
  }

  // ---------------------------------------------------------------- friendly people (549)
  const ROLES = ['sage', 'mender', 'lamplighter', 'cartographer', 'listener', 'trader', 'echo', 'chorister', 'ferrier'];
  const ROLE_TXT = { sage: 'Sage', mender: 'Mender', lamplighter: 'Lamplighter', cartographer: 'Cartographer', listener: 'Listener',
    trader: 'Pedlar', echo: 'Echo-Keeper', chorister: 'Chorister', ferrier: 'Stair-Warden' };
  const GENRE_ROLE = { ambient: 'listener', downtempo: 'mender', 'chiptune / VGM': 'cartographer', 'jazz fusion': 'trader', 'prog rock': 'sage',
    'baroque-classical': 'echo', march: 'ferrier', 'folk reel': 'chorister', electronica: 'cartographer', nocturne: 'lamplighter', 'waltz-lilt': 'chorister', 'avant-garde': 'sage' };
  const friendly = [];
  const pF = perm(N, 0xF22);
  for (let i = 0; i < COUNTS.friendly; i++) {
    const depth = Math.floor((i * 28) / COUNTS.friendly);
    const tr = T[pF[i % N]];
    const role = i < 24 ? 'shopkeeper' : (GENRE_ROLE[tr.genre] || ROLES[i % ROLES.length]);
    const tg = tongueAt(depth);
    const nm = makeName(tg, 'person', 0xC000 + i * 613);
    friendly.push({
      id: 'f' + i, kind: 'friendly', depth, tongue: tg, role, name: nm.text,
      title: role === 'shopkeeper' ? 'Shopkeeper' : `${ROLE_TXT[role]} of ${S[Math.max(0, depth - 1)]?.name || 'the Town'}`,
      warmth: tr.val, chatter: tr.aro, fig: 'robed', hue: (40 + tr.pc * 30) % 360, sat: 25 + Math.round(tr.val * 40), from: tr.id,
    });
  }
  // Named town bearer, appended so the generated f<n> ids and depths stay put.
  // depth 0 and not a shopkeeper: the town square draws from that table.
  // Never pushed into `hostile`, so no hostile spawn pool can pick them.
  const mouth = makeName('common', 'person', 0xB311);
  friendly.push({
    id: 'hearth-mouth', kind: 'friendly', depth: 0, tongue: 'common', role: 'chord-thrower',
    name: mouth.text, title: 'Bearer of the bell-mouthed chord-thrower',
    warmth: 0.82, chatter: 0.6, fig: 'robed', hue: 36, sat: 42,
    carries: 'chord-blunderbuss', unique: true,
  });

  // ---------------------------------------------------------------- verses (one per piece, from its climax section)
  const VKIND = ['wave', 'bolt', 'flare', 'still', 'ward', 'mend', 'step', 'lure'];
  const GENRE_V = { ambient: 'still', downtempo: 'mend', nocturne: 'flare', 'prog rock': 'bolt', electronica: 'step', 'folk reel': 'wave',
    'jazz fusion': 'lure', march: 'ward', 'baroque-classical': 'wave', 'chiptune / VGM': 'bolt', 'waltz-lilt': 'mend', 'avant-garde': 'lure' };
  const VT = { wave: 'Calming Wave', bolt: 'Chord Bolt', flare: 'Lantern Flare', still: 'Stillness', ward: 'Harmony Ward', mend: 'Mending', step: 'Echo Step', lure: 'Gathering Call' };
  const verses = [];
  const pV = perm(N, 0x5E5);
  const tempoRank = [...T].sort((a, b) => a.bpm - b.bpm).map((t) => t.id);
  for (let i = 0; i < N; i++) {
    const tr = T[pV[i]];
    const cl = tr.sections[Math.min(tr.climax || 0, tr.sections.length - 1)];
    const kind = i === 0 ? 'wave' : i === 1 ? 'flare' : (GENRE_V[tr.genre] || VKIND[i % VKIND.length]);
    const nm = makeName(tongueAt(1 + (i % 27)), 'spell', 0xD000 + i * 389);
    verses.push({
      id: 'v' + i, kind, name: nm.text, title: `${VT[kind]}`, from: tr.id,
      power: Math.round(6 + cl.e * 10 + (tr.aro * 6)),
      cost: 2 + Math.round((tempoRank.indexOf(tr.id) / N) * 6),
      cool: +(0.8 + tr.sections.length * 0.35).toFixed(2),
      radius: +(2 + cl.br * 4).toFixed(1),
      dur: +(2 + Math.min(8, tr.dur / 60)).toFixed(1),
      key: tr.pc,
    });
  }

  // ---------------------------------------------------------------- objects (>= 513 kinds)
  const objects = [];
  const pI = perm(N, 0x0B7);
  let oi = 0;
  const trI = () => T[pI[(oi++) % N]];
  const MATERIALS = ['willow', 'bone', 'copper', 'bronze', 'silver', 'glass', 'star-iron'];
  const add = (o) => { o.id = 'o' + objects.length; objects.push(o); return o; };
  const INSTR = ['flute', 'reed pipe', 'lyre', 'psaltery', 'hurdy-gurdy', 'bowed lyre', 'shawm', 'horn', 'bell-staff', 'tuning-rod', 'drum', 'zither'];
  INSTR.forEach((b, bi) => MATERIALS.forEach((m, mi) => {
    const tr = trI();
    add({ cat: 'instrument', slot: 'instrument', name: `${m} ${b}`, depth: mi * 4 + (bi % 4), value: 20 + mi * 60 + Math.round(tr.bpm / 2), voice: 1 + mi * 2 + (bi % 3), range: 1 + (bi % 4), from: tr.id });
  }));
  const VEST = ['robe', 'cloak', 'cowl', 'gloves', 'boots', 'stole', 'mantle', 'girdle', 'tabard', 'hood'];
  VEST.forEach((b, bi) => MATERIALS.forEach((m, mi) => {
    const tr = trI();
    add({ cat: 'vestment', slot: 'vestment', name: `${m}-thread ${b}`, depth: mi * 4 + (bi % 3), value: 15 + mi * 50 + Math.round(tr.dur / 6), ward: 1 + mi + (bi % 2), from: tr.id });
  }));
  ['wick-lamp', 'horn lantern', 'tin lantern', 'copper lantern', 'glass lantern', 'choir lamp', 'star lantern', 'signal lamp'].forEach((n, i) => add({ cat: 'lantern', slot: 'lantern', name: n, depth: i * 3, value: 10 + i * 70, light: 3 + i, from: trI().id }));
  ['flask of lamp oil', 'jar of resin', 'phial of star-oil'].forEach((n, i) => add({ cat: 'oil', name: n, depth: i * 6, value: 3 + i * 10, fuel: 1500 + i * 1500 }));
  ['travel bread', 'salt plum', 'honey cake', 'smoked eel', 'root soup', 'mushroom pie', 'sweet chestnuts', 'copper apple', 'frost pear', 'ember tea', 'seed loaf', 'berry tart', 'barley cake', 'river cress'].forEach((n, i) => add({ cat: 'food', name: n, depth: Math.floor(i / 2), value: 2 + i, food: 1500 + i * 120 }));
  const TINC = ['mending', 'deep mending', 'breath', 'clarity', 'swiftness', 'warmth', 'steadiness', 'insight', 'brightness', 'quiet feet', 'long breath', 'true pitch'];
  const COLOURS = ['amber', 'verdigris', 'indigo', 'bone-white', 'rose', 'smoke', 'gold', 'sea-green', 'violet', 'copper', 'pearl', 'ink'];
  for (let i = 0; i < 36; i++) { const tr = trI(); add({ cat: 'tincture', name: `tincture of ${TINC[i % 12]}`, flavour: `${COLOURS[(i * 5) % 12]} tincture`, effect: TINC[i % 12], tier: Math.floor(i / 12), depth: Math.floor(i / 12) * 8 + (i % 6), value: 15 + i * 12 + Math.round(tr.e || 0), from: tr.id }); }
  const SCR = ['return', 'lantern-light', 'staff-chart', 'calming', 'ward', 'short step', 'reading', 'deep stair', 'finding', 'quiet', 'blessing of breath', 'remembering'];
  for (let i = 0; i < 36; i++) { const tr = trI(); add({ cat: 'scroll', name: `verse-scroll of ${SCR[i % 12]}`, flavour: `scroll titled "${flavourTitle(['lenno', 'osve', 'pakai', 'tavar', 'ezhan', 'cwyll'][i % 6], 0xE000 + i)}"`, effect: SCR[i % 12], tier: Math.floor(i / 12), depth: Math.floor(i / 12) * 8 + (i % 5), value: 20 + i * 15, from: tr.id }); }
  const RINGS = ['voice', 'ward', 'breath', 'light', 'swiftness', 'warding the Hush', 'true pitch', 'calm', 'insight', 'long road'];
  const STONES = ['jet', 'opal', 'garnet', 'moonstone', 'agate', 'beryl', 'jasper', 'onyx', 'topaz', 'lapis'];
  for (let i = 0; i < 30; i++) add({ cat: 'ring', slot: 'ring', name: `ring of ${RINGS[i % 10]}`, flavour: `${STONES[(i * 3) % 10]} ring`, effect: RINGS[i % 10], bonus: 1 + Math.floor(i / 10), depth: 3 + i, value: 100 + i * 45 });
  const AMU = ['the hearth', 'the tide', 'the lamp', 'the bell', 'the road', 'the root', 'the mirror', 'the chord'];
  for (let i = 0; i < 24; i++) add({ cat: 'amulet', slot: 'amulet', name: `amulet of ${AMU[i % 8]}`, flavour: `${COLOURS[(i * 7) % 12]} amulet`, effect: AMU[i % 8], bonus: 1 + Math.floor(i / 8), depth: 4 + i, value: 120 + i * 60 });
  for (let i = 0; i < 24; i++) add({ cat: 'fork', name: `tuning fork of ${['calm', 'stillness', 'gathering', 'light', 'echo', 'chord'][i % 6]}`, flavour: `${MATERIALS[i % 7]} tuning fork`, effect: ['bolt', 'still', 'lure', 'flare', 'step', 'bolt'][i % 6], charges: 6 + (i % 5), tier: Math.floor(i / 6), depth: 2 + i, value: 80 + i * 30 });
  for (let i = 0; i < 24; i++) add({ cat: 'bellstaff', name: `bell-staff of ${['the wide calm', 'mapping', 'mending', 'warding', 'the lantern', 'quiet'][i % 6]}`, flavour: `${MATERIALS[(i + 2) % 7]} bell-staff`, effect: ['wave', 'chart', 'mend', 'ward', 'flare', 'quiet'][i % 6], charges: 4 + (i % 4), tier: Math.floor(i / 6), depth: 4 + i, value: 120 + i * 35 });
  for (let i = 0; i < 24; i++) add({ cat: 'pitchpipe', name: `pitch-pipe of ${['return', 'finding', 'the key', 'breath', 'light', 'the stair'][i % 6]}`, flavour: `${COLOURS[(i * 11) % 12]} pitch-pipe`, effect: ['return', 'finding', 'key', 'breath', 'flare', 'chart'][i % 6], tier: Math.floor(i / 6), depth: 6 + i, value: 200 + i * 40 });
  for (let i = 0; i < 24; i++) add({ cat: 'versebook', name: `verse-book ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV'][i]}`, teaches: [i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3], depth: Math.floor(i * 1.1), value: 60 + i * 50 });
  const COIN = ['copper bits', 'tin bits', 'bronze rings', 'silver bits', 'gold bits', 'river pearls', 'amber beads', 'jet beads', 'garnets', 'opals', 'beryls', 'moonstones', 'lapis', 'star-iron nails', 'singing glass', 'bell-metal', 'chord-crystals', 'old coins'];
  COIN.forEach((n, i) => add({ cat: 'treasure', name: n, depth: i, value: 5 + i * i * 4 }));
  T.forEach((tr, i) => add({ cat: 'shard', name: `shard of the ${makeName(tongueAt(1 + (i % 27)), 'thing', 0xF00 + i).text} verse`, depth: 1 + (i % 27), value: 50 + Math.round(tr.dur), track: tr.id, from: tr.id }));
  // Quest rewards (Q4/Q6), appended after shards so old o<n> ids never shift. depth 99 keeps them
  // out of every depth-gated spawn/drop/shop pool: they are only ever handed out by game.js quest hooks.
  add({ cat: 'treasure', name: 'polished fruit stone', depth: 99, value: 60, from: 's008' });
  add({ cat: 'scroll', name: 'certificate of readmittance', effect: 'reading', depth: 99, value: 80, from: 's043' });
  // Song-thrower for hearth-mouth. Own id, so the o<n> sequence does not shift.
  // depth 99 keeps it out of every depth-gated spawn, drop, and shop pool.
  // Timbre and interval only: no sting, and it is not a hostile kind.
  objects.push({
    id: 'chord-blunderbuss', cat: 'instrument', slot: 'instrument',
    name: 'bell-mouthed chord-thrower',
    depth: 99, value: 180, voice: 5, range: 4,
    timbre: 'bell', interval: 'chord', bearer: 'hearth-mouth',
  });
  COUNTS.objects = objects.length;

  // ---------------------------------------------------------------- environments (>= Angband's terrain + 18 traps)
  const pE = perm(N, 0xE77);
  const FEATURES = ['floor', 'rock', 'rubble', 'pool', 'deep water', 'bridge', 'door', 'stair down', 'stair up', 'resonance well', 'echo stone',
    'calming bell', 'lamp-post', 'lectern', 'signal vent', 'crystal resonator', 'pillar', 'moss bed', 'root tangle', 'sand drift', 'ash floor',
    'frost floor', 'organ-pipe column', 'gallery rail', 'cadence door', 'market stall', 'fountain', 'shop door'];
  const TRAPS = ['muting', 'forgetting', 'drift', 'weariness', 'darkness', 'static', 'false stair', 'echo', 'mire', 'cold', 'mirror', 'clamour',
    'slumber', 'scatter', 'unsinging', 'tangle', 'hush-pulse', 'vertigo'];
  const ROOMS = ['hall', 'gallery', 'long hall', 'cistern', 'organ loft', 'scriptorium', 'market vault', 'root cave', 'crystal grotto', 'archive', 'bell chamber', 'well-room'];
  const environments = [];
  FEATURES.forEach((n, i) => environments.push({ id: 'e' + environments.length, cat: 'feature', name: n }));
  TRAPS.forEach((n, i) => environments.push({ id: 'e' + environments.length, cat: 'glyph', name: `glyph of ${n}`, effect: n }));
  ROOMS.forEach((n) => environments.push({ id: 'e' + environments.length, cat: 'room', name: n }));
  S.forEach((s, i) => {
    const tr = T[pE[i % N]];
    environments.push({ id: 'e' + environments.length, cat: 'mood', name: `${s.name} (${s.movementName})`, depth: s.depth,
      fogHue: (s.movement === 1 ? 32 : s.movement === 2 ? 165 : 300) + (tr.pc - 6) * 3, fog: 0.018 + tr.bright * 0.02, from: tr.id });
  });
  COUNTS.environments = environments.length;
  COUNTS.verses = verses.length;

  built = { hostile, friendly, verses, objects, environments, TRAPS, ROOMS, FEATURES, byId: {} };
  for (const a of [hostile, friendly, verses, objects, environments]) for (const x of a) built.byId[x.id] = x;
  return built;
}

export function content() { return built; }
