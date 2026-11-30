// senses.js — hearing and lamp-memory for the little map.
//
// Floor memory (which halls are walked) is the caller's job. This module only
// keeps the ladder: the first stair, well, bell, echo stone and friendly talk,
// then the third distinct shop, the third calmed kind, the third shard, and the
// fourth distinct glyph. Each crossing speaks once, in the world's own words.
// When stair, well and bell are all known, that same line adds that a
// margin-keeper can lock those marks against forgetting. The lock is chartWard,
// and only note(run, 'margin') sets it.

const LINE = {
  stair: 'Stairs keep an amber mark on unwalked ground.',
  well: 'Wells stay on walked halls.',
  bell: 'A rung bell keeps its mark.',
  echo: 'Echo stones can be known before the floor is.',
  friend: 'Friends stay green on walked ground.',
  shop: 'Three shops and their doors show on unwalked streets.',
  calmed: 'Three kinds calmed, and their kin hum in the dark ahead.',
  shard: 'Three shards, and the rest prick unwalked floor.',
  glyph: 'Four glyphs, and their like prick the floor before the lamp.',
  margin: 'A margin-keeper can lock those marks against forgetting.',
};

export function freshSenses() {
  return {
    stairs: false,
    wells: false,
    bells: false,
    echo: false,
    friends: false,
    shopIds: {},
    shopMark: false,
    calmed: {},
    kindMark: false,
    shards: 0,
    shardMark: false,
    glyphs: {},
    glyphMark: false,
    chartWard: false,
  };
}

function isMap(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/** Fill run.senses to the ladder shape if it is missing, and return it. */
export function ensureSenses(run) {
  if (!run || typeof run !== 'object') throw new TypeError('ensureSenses wants a run');
  if (!isMap(run.senses)) {
    run.senses = freshSenses();
    return run.senses;
  }
  const s = run.senses;
  const blank = freshSenses();
  for (const key of Object.keys(blank)) {
    if (s[key] == null) s[key] = blank[key];
  }
  if (!isMap(s.shopIds)) s.shopIds = {};
  if (!isMap(s.calmed)) s.calmed = {};
  if (!isMap(s.glyphs)) s.glyphs = {};
  s.stairs = !!s.stairs;
  s.wells = !!s.wells;
  s.bells = !!s.bells;
  s.echo = !!s.echo;
  s.friends = !!s.friends;
  s.shopMark = !!s.shopMark;
  s.kindMark = !!s.kindMark;
  s.shardMark = !!s.shardMark;
  s.glyphMark = !!s.glyphMark;
  s.chartWard = !!s.chartWard;
  s.shards = Number.isFinite(s.shards) ? Math.max(0, Math.floor(s.shards)) : 0;
  return s;
}

function noteKind(kind) {
  const k = String(kind || '').toLowerCase();
  if (k === 'stair' || k === 'stairs') return 'stair';
  if (k === 'well' || k === 'wells') return 'well';
  if (k === 'bell' || k === 'bells') return 'bell';
  if (k === 'echo') return 'echo';
  if (k === 'friend' || k === 'friends') return 'friend';
  if (k === 'shop' || k === 'shops') return 'shop';
  if (k === 'calmed' || k === 'kind' || k === 'kinds' || k === 'muted') return 'calmed';
  if (k === 'shard' || k === 'shards') return 'shard';
  if (k === 'glyph' || k === 'glyphs') return 'glyph';
  if (k === 'margin') return 'margin';
  return '';
}

function pinKind(kind) {
  const k = String(kind || '').toLowerCase();
  if (k === 'stair' || k === 'stairs' || k === 'door' || k === 'doors') return 'stair';
  if (k === 'well' || k === 'wells') return 'well';
  if (k === 'bell' || k === 'bells') return 'bell';
  if (k === 'shop' || k === 'shops') return 'shop';
  if (k === 'echo') return 'echo';
  if (k === 'shard' || k === 'shards') return 'shard';
  if (k === 'glyph' || k === 'glyphs') return 'glyph';
  if (k === 'friend' || k === 'friends') return 'friend';
  if (k === 'muted' || k === 'kind' || k === 'kinds' || k === 'calmed') return 'muted';
  return '';
}

function rise(s, field, line) {
  if (s[field]) return null;
  s[field] = true;
  return line;
}

/** Record a new id. Returns the new count, or -1 if id is empty or already kept. */
function addDistinct(map, id) {
  if (id == null || id === '') return -1;
  const key = String(id);
  if (Object.prototype.hasOwnProperty.call(map, key)) return -1;
  map[key] = true;
  return Object.keys(map).length;
}

function riseCount(s, map, id, need, mark, line) {
  const n = addDistinct(map, id);
  if (n < 0) return null;
  if (!s[mark] && n >= need) {
    s[mark] = true;
    return line;
  }
  return null;
}

/**
 * Advance the ladder. Returns the one-line sentence the first time a threshold
 * is crossed, otherwise null. chartWard is set only for kind 'margin', and only
 * once stair, well and bell are already known; that call itself says nothing.
 * Each shard call counts as one shard (id is unused). Shop, calmed kind and
 * glyph ids are distinct: a repeat does not move the count.
 */
export function note(run, kind, id) {
  const s = ensureSenses(run);
  const key = noteKind(kind);
  const trio = !!(s.stairs && s.wells && s.bells);

  if (key === 'margin') {
    if (trio && !s.chartWard) s.chartWard = true;
    return null;
  }

  let line = null;
  if (key === 'stair') line = rise(s, 'stairs', LINE.stair);
  else if (key === 'well') line = rise(s, 'wells', LINE.well);
  else if (key === 'bell') line = rise(s, 'bells', LINE.bell);
  else if (key === 'echo') line = rise(s, 'echo', LINE.echo);
  else if (key === 'friend') line = rise(s, 'friends', LINE.friend);
  else if (key === 'shop') line = riseCount(s, s.shopIds, id, 3, 'shopMark', LINE.shop);
  else if (key === 'calmed') line = riseCount(s, s.calmed, id, 3, 'kindMark', LINE.calmed);
  else if (key === 'shard') {
    s.shards += 1;
    if (!s.shardMark && s.shards >= 3) {
      s.shardMark = true;
      line = LINE.shard;
    }
  } else if (key === 'glyph') line = riseCount(s, s.glyphs, id, 4, 'glyphMark', LINE.glyph);
  else return null;

  if (!trio && s.stairs && s.wells && s.bells) {
    return line ? `${line} ${LINE.margin}` : LINE.margin;
  }
  return line;
}

/**
 * Whether a pin shows. explored is the caller's floor memory for that cell.
 * Glyphs: true when the cell is explored, or when glyphMark is set. Matching
 * "their like" to senses.glyphs is the caller's job — this function has no
 * effect id to test.
 */
export function pinVisible(senses, kind, explored) {
  const s = isMap(senses) ? senses : {};
  const ex = !!explored;
  switch (pinKind(kind)) {
    case 'stair': return ex || !!s.stairs;
    case 'well': return ex || !!s.wells;
    case 'bell': return ex || !!s.bells;
    case 'shop': return ex || !!s.shopMark;
    case 'echo': return ex || !!s.echo;
    case 'shard': return ex || !!s.shardMark;
    case 'glyph': return ex || !!s.glyphMark;
    case 'friend': return ex || !!s.friends;
    case 'muted': return ex || !!s.kindMark;
    default: return ex;
  }
}
