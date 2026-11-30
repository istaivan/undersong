// resists.js — what a Lantern-Cantor keeps of a glyph, from rank or from what they wear.
//
// One resist is offered at every third rank, starting at rank 3, in RESIST_ORDER.
// Index i belongs to rank (i + 1) * 3. learnInnate grants the earliest of those
// still missing, one sentence per call, and only while that rank has been reached.
// At rank 30 that is the first ten. Scatter, vertigo, and discord wait on a higher
// rank, or on gear.
//
// Worn resists are the resists arrays on instrument, vestment, lantern, ring1,
// ring2, and amulet. teachFromGear counts survivals on player.innateStruck[name]
// and, on the fourth while that resist is worn, writes it into player.innate.
//
// The floor glyph of darkness is the lamp's gutter, so the resist name is gutter.
// A discordant note that spends Resonance uses the resist name discord.
// This file is not imported by the play loop.

const SLOTS = ['instrument', 'vestment', 'lantern', 'ring1', 'ring2', 'amulet'];

/** Innate order a cantor learns by rank, one every three ranks from rank 3. */
export const RESIST_ORDER = [
  'muting',
  'forgetting',
  'drift',
  'weariness',
  'gutter',
  'static',
  'cold',
  'mirror',
  'clamour',
  'unsinging',
  'scatter',
  'vertigo',
  'discord',
];

// Returned as 0. Everything else, while resisted, is halved and rounded.
const FULL = {
  muting: true,
  mirror: true,
  drift: true,
  vertigo: true,
  forgetting: true,
};

const KNOWN = {};
for (let i = 0; i < RESIST_ORDER.length; i++) KNOWN[RESIST_ORDER[i]] = true;

const RANK_LINE = {
  muting: 'The third rank keeps your voice. A glyph of muting finds nothing thin to take.',
  forgetting: 'The sixth rank holds the drawn halls. A glyph of forgetting blurs an empty margin.',
  drift: 'The ninth rank has chosen this floor. A glyph of drift tugs, and you are still here.',
  weariness: 'The twelfth rank knows the weight. Weariness sits down, and it sits lighter.',
  gutter: 'The fifteenth rank cups the wick. The lamp gutters, and only for a shorter breath.',
  static: 'The eighteenth rank keeps breath in reserve. Static fizzes over the spare half.',
  cold: 'The twenty-first rank has already eaten. The cold still asks, and it asks for less.',
  mirror: 'The twenty-fourth rank will not trade hands. A mirror glyph turns the air, not you.',
  clamour: 'The twenty-seventh rank is used to noise. Clamour turns fewer of the quiet toward you.',
  unsinging: 'The thirtieth rank has the verses written in. They slip, and only partway.',
  scatter: 'Past the thirtieth rank the cracks know you. Coin still rolls, and less of it.',
  vertigo: 'Past the thirtieth rank the horizon is yours. The room may turn; you do not.',
  discord: 'Past the thirtieth rank a discordant note spends less of your Resonance, and the rest stays sung.',
};

const TAUGHT = {
  muting: 'Four mutings found your voice already steady. The steadiness is yours now, gear or none.',
  forgetting: 'Four forgettings found the halls still drawn. The drawing stays in your head.',
  drift: 'Four drifts tugged and left you where you stood. Your feet keep that floor.',
  weariness: 'Four wearinesses sat down lighter than they meant. Your step keeps the difference.',
  gutter: 'Four gutters met a wick you had already cupped. The lamp remembers the cupping.',
  static: 'Four statics fizzed across a breath you were already holding. That spare breath is yours.',
  cold: 'Four colds asked for supper and took a smaller share. The smaller hunger stays with you.',
  mirror: 'Four mirrors offered the wrong hand, and you declined. Your left stays your left.',
  clamour: 'Four clamours turned the halls and found you already quiet. Fewer of them turn for you now.',
  unsinging: 'Four unsingings reached for your verses and found them seated. They remain seated.',
  scatter: 'Four scatters sent coin toward the cracks, and less of it went. The cracks stay shy of you.',
  vertigo: 'Four spins turned the room around a face that would not move. Your face stays where you set it.',
  discord: 'Four discordant notes spent at your Resonance and came away short. What remains stays sung.',
};

function resistArray(item) {
  const rs = item && item.resists;
  return Array.isArray(rs) ? rs : null;
}

function wearing(equip, name) {
  if (!equip || !name) return false;
  for (let i = 0; i < SLOTS.length; i++) {
    const rs = resistArray(equip[SLOTS[i]]);
    if (!rs) continue;
    for (let j = 0; j < rs.length; j++) if (rs[j] === name) return true;
  }
  return false;
}

function mapOf(player, key) {
  const cur = player[key];
  if (!cur || typeof cur !== 'object' || Array.isArray(cur)) player[key] = {};
  return player[key];
}

/** Union of resists on the six worn slots, first occurrence wins. */
export function gearResists(equip) {
  const out = [];
  if (!equip) return out;
  for (let i = 0; i < SLOTS.length; i++) {
    const rs = resistArray(equip[SLOTS[i]]);
    if (!rs) continue;
    for (let j = 0; j < rs.length; j++) {
      const n = rs[j];
      if (out.indexOf(n) < 0) out.push(n);
    }
  }
  return out;
}

/** Copy of player.innate as resist name to true, in rank order. */
export function innateResists(player) {
  const src = player && player.innate;
  const out = {};
  if (!src || typeof src !== 'object') return out;
  for (let i = 0; i < RESIST_ORDER.length; i++) {
    const n = RESIST_ORDER[i];
    if (src[n]) out[n] = true;
  }
  return out;
}

/** True when the resist is innate or present on a worn item. */
export function hasResist(player, name) {
  if (!player || !name) return false;
  const inn = player.innate;
  if (inn && inn[name]) return true;
  return wearing(player.equip, name);
}

export function soften(player, name, amount) {
  // Hot path. Allocate nothing in this function.
  if (!hasResist(player, name)) return amount;
  if (FULL[name]) return 0;
  return Math.round(amount / 2);
}

/**
 * If this rank has reached a new multiple of 3, set the next missing resist
 * in RESIST_ORDER that this rank has earned. One sentence, or null.
 */
export function learnInnate(player) {
  if (!player) return null;
  const earned = Math.floor(player.level / 3);
  if (!(earned >= 1)) return null;
  const inn = mapOf(player, 'innate');
  const last = earned < RESIST_ORDER.length ? earned : RESIST_ORDER.length;
  for (let i = 0; i < last; i++) {
    const name = RESIST_ORDER[i];
    if (inn[name]) continue;
    inn[name] = true;
    return RANK_LINE[name];
  }
  return null;
}

/**
 * Count one survival of this glyph while its resist is worn.
 * On the fourth, the resist becomes innate and a sentence is returned.
 */
export function teachFromGear(player, name) {
  if (!player || !KNOWN[name]) return null;
  if (player.innate && player.innate[name]) return null;
  if (!wearing(player.equip, name)) return null;
  const struck = mapOf(player, 'innateStruck');
  const n = (struck[name] | 0) + 1;
  struck[name] = n;
  if (n < 4) return null;
  mapOf(player, 'innate')[name] = true;
  return TAUGHT[name];
}
