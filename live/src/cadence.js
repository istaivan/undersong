// cadence.js — The Four Cadence Thresholds, played in the level you are already standing in.
//
// Argon's Vork scenes were never rendered. These beats use the meshes the game already builds
// (stair torus, cadence door, echo stone, mending well, calming bell, signal crystals, robed cantor)
// plus three short say() lines. Space or Esc ends one early. Nobody is harmed.

import { F } from './world.js';
import { CS } from './render3d.js';

const BEAT = 0.9;
const LOOK = 18;

/** Titles, in descent order. Stratum 26's door is the Tuner's own moment, so it is not a copy of the last. */
export const CADENCE_TITLES = [
  'The First Step Below',
  'The Hearth Unsealed',
  'The Bell and the Signal',
  'The Chord Restored',
];

const PITCH = { stair: -0.22, door: 0.04, echo: 0.08, well: -0.18, bell: 0.32, crystal: 0.1, robed: 0.04, lamp: 0.12 };
const BURST = { stair: 0xe8b45a, door: 0xe0408a, echo: 0xc8c0e8, well: 0x4fb3a3, bell: 0xc89a4a, crystal: 0xe0408a, robed: 0xe8b45a, lamp: 0xffc87a };
const FEAT = { stair: F.STAIR_DOWN, door: F.CADENCE, echo: F.ECHO, well: F.WELL, bell: F.BELL, crystal: F.CRYSTAL, lamp: F.LAMP };

const line = (text, kind) => ({ text, kind });

const BEATS = {
  town: {
    title: 'The First Step Below',
    look: ['stair', 'robed', 'lamp'],
    chimes: [[0, 4, 7], [0, 7], [0, 12]],
    lines: [
      line('The First Step Below. An amber ring by the fountain is a stair, and it is already humming down.', 'place'),
      line('A robed cantor keeps a lamp on the near side and does not hurry you.', 'info'),
      line('Step through when you like. Under the square, the hearth is only the first singing.', 'good'),
    ],
  },
  9: {
    title: 'The Hearth Unsealed',
    look: ['door', 'echo', 'well'],
    chimes: [[0, 3, 7], [4, 7, 11], [0, 7, 12]],
    lines: [
      line('The Hearth Unsealed. A plum door stands where the amber stair-ring should lie, its seam ticking magenta.', 'place'),
      line('Past it an echo stone turns over a mending well that still remembers the fountain.', 'info'),
      line('The Clerk keeps the unsaid. A quiet note is the whole of the key.', 'good'),
    ],
  },
  18: {
    title: 'The Bell and the Signal',
    look: ['bell', 'crystal', 'door'],
    chimes: [[0, 7, 12], [0, 4, 7], [7, 11, 14]],
    lines: [
      line('The Bell and the Signal. A calming bell hangs in the copper, patient as a closed eye.', 'place'),
      line('Signal crystals beyond the gate stand up like a chord left on its end.', 'info'),
      line('Twelve notes want agreeing. The bell already knows the one that opens the stair.', 'good'),
    ],
  },
  26: {
    title: 'The One-Note Law',
    look: ['door', 'crystal', 'bell'],
    chimes: [[0, 0, 12], [0, 0, 7], [0, 4, 7]],
    lines: [
      line('The One-Note Law. The Tuner has kept a single square and filed every other pitch.', 'place'),
      line('The crystals repeat it in magenta, politely, and refuse a harmony.', 'info'),
      line('The door will open for a kind second note. It does not need a loud one.', 'good'),
    ],
  },
  27: {
    title: 'The Chord Restored',
    look: ['door', 'crystal', 'robed'],
    chimes: [[0, 4, 7], [0, 7, 12], [0, 4, 7, 12]],
    lines: [
      line('The Chord Restored. The last door holds a cadence that has not been allowed to sit down.', 'place'),
      line('Signal light climbs the crystals and thinks, slowly, of amber.', 'info'),
      line('Let the chord finish. The rings above still know the dusk over the town.', 'good'),
    ],
  },
};

export function installCadenceKeys(game) {
  if (typeof window === 'undefined' || game._cadenceKeys) return;
  game._cadenceKeys = true;
  const held = new Set();
  window.addEventListener('keyup', (e) => { held.delete(e.code); }, true);
  window.addEventListener('keydown', (e) => {
    const skipKey = e.code === 'Space' || e.code === 'Escape';
    if (!skipKey || game.state !== 'play') return;
    // a key already down (singing, or the skip itself) must not also sing or pause
    if (e.repeat || held.has(e.code)) {
      if (game.cadence || held.has(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (!game.cadence) return;
    held.add(e.code);
    e.preventDefault();
    e.stopImmediatePropagation();
    endCadence(game);
  }, true);
}

export function tryCadence(game) {
  if (game.cadence || !game.run || !game.level || !game.player || game.player.res <= 0) return false;
  const heard = game.run.cadenceHeard || (game.run.cadenceHeard = {});
  const L = game.level, p = game.player;
  if (L.town) {
    if (heard.town) return false;
    const at = nearFeat(L, p, F.STAIR_DOWN);
    if (!at) return false;
    heard.town = true;
    begin(game, BEATS.town, at);
    return true;
  }
  const beat = BEATS[p.depth];
  if (!beat || heard[p.depth]) return false;
  const at = nearFeat(L, p, F.CADENCE);
  if (!at) return false;
  heard[p.depth] = true;
  begin(game, beat, at);
  return true;
}

function begin(game, beat, anchor) {
  anchor.pitch = PITCH[beat.look[0]] || 0;
  game.cadence = { beat, anchor, focus: anchor, i: -1, t: 0, touched: [], pulse: null };
}

export function stepCadence(game, dt) {
  const c = game.cadence;
  if (!c) return;
  c.t += Math.max(0, dt);
  const i = Math.min(2, Math.floor(c.t / BEAT));
  if (i !== c.i) { c.i = i; showBeat(game, i); }
  game.mouse.dx = 0;
  game.mouse.dy = 0;
  easeLook(game, dt);
  pulse(c);
  if (c.t >= BEAT * 3) endCadence(game);
}

function showBeat(game, i) {
  const c = game.cadence;
  const spec = c.beat.look[i];
  const focus = findLook(game, spec) || c.anchor;
  focus.pitch = PITCH[spec] ?? focus.pitch ?? 0;
  c.focus = focus;
  remember(c, meshAt(game, focus));
  const row = c.beat.lines[i];
  game.say(row.text, row.kind);
  if (game.view && game.view.burst) game.view.burst(focus.x, focus.y, 1.15, 12, BURST[spec] || 0xe8b45a);
  if (game.music && game.music.chime) game.music.chime(c.beat.chimes[i]);
}

export function endCadence(game) {
  const c = game.cadence;
  if (!c) return;
  for (const rec of c.touched) {
    if (rec.mesh && rec.mesh.scale) rec.mesh.scale.set(rec.x, rec.y, rec.z);
  }
  game.cadence = null;
}

function easeLook(game, dt) {
  const f = game.cadence && game.cadence.focus;
  const p = game.player;
  if (!f || !p) return;
  const want = Math.atan2(f.y - p.y, f.x - p.x);
  let d = want - p.yaw;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const k = dt <= 0 ? 1 : 1 - Math.exp(-8 * dt);
  p.yaw += d * k;
  p.pitch = Math.max(-1.1, Math.min(1.1, p.pitch + ((f.pitch || 0) - p.pitch) * k));
}

function pulse(c) {
  const s = 1 + Math.sin(performance.now() / 160) * 0.06;
  for (const rec of c.touched) {
    if (!rec.mesh || !rec.mesh.scale) continue;
    const k = rec.mesh === c.pulse ? s : 1;
    rec.mesh.scale.set(rec.x * k, rec.y * k, rec.z * k);
  }
}

function remember(c, mesh) {
  if (!mesh || !mesh.scale) { c.pulse = null; return; }
  if (!c.touched.some((r) => r.mesh === mesh)) c.touched.push({ mesh, x: mesh.scale.x, y: mesh.scale.y, z: mesh.scale.z });
  c.pulse = mesh;
}

function nearFeat(L, p, feat) {
  const px = Math.floor(p.x), py = Math.floor(p.y);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = px + dx, y = py + dy;
    if (x < 0 || y < 0 || x >= L.W || y >= L.H) continue;
    if (L.feat[y * L.W + x] === feat) return { x: x + 0.5, y: y + 0.5, feat };
  }
  return null;
}

function nearestFeat(L, p, feat, max) {
  let best = null, bd = max;
  for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
    if (L.feat[y * L.W + x] !== feat) continue;
    const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y);
    if (d < bd) { bd = d; best = { x: x + 0.5, y: y + 0.5, feat, d }; }
  }
  return best;
}

function nearestRobed(L, p, max) {
  let best = null, bd = max, friendly = false;
  for (const q of L.people || []) {
    if (!q.type || q.type.fig !== 'robed' || q.calmed) continue;
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d > max) continue;
    const fr = !!q.friendly;
    if (!best || (fr && !friendly) || (fr === friendly && d < bd)) { best = { x: q.x, y: q.y, feat: 'robed', d }; bd = d; friendly = fr; }
  }
  return best;
}

function findLook(game, spec) {
  const L = game.level, p = game.player;
  if (!L || !p) return null;
  if (spec === 'robed') return nearestRobed(L, p, LOOK);
  const feat = FEAT[spec];
  if (feat == null) return null;
  return nearestFeat(L, p, feat, LOOK);
}

function meshAt(game, focus) {
  const view = game.view;
  if (!view || !focus) return null;
  if (focus.feat === F.CADENCE && view.cadenceDoor) return view.cadenceDoor;
  if (focus.feat === 'robed' && view.sprites) {
    for (const [person, sp] of view.sprites) {
      if (Math.hypot(person.x - focus.x, person.y - focus.y) < 0.45) return sp;
    }
  }
  if (!view.group) return null;
  const wx = focus.x * CS, wz = focus.y * CS;
  let best = null, bd = CS * 0.8;
  view.group.traverse((o) => {
    if (!o.isMesh || !o.position) return;
    const d = Math.hypot(o.position.x - wx, o.position.z - wz);
    if (d < bd) { bd = d; best = o; }
  });
  return best;
}

// ---------------------------------------------------------------- humorous score quests (flags on this.quests(), same shape as the others)

function resolveId(game, id) {
  if (!id || !game.C) return null;
  if (game.C.byId && game.C.byId[id]) return game.C.byId[id];
  for (const pool of [game.C.objects, game.C.friendly, game.C.hostile]) {
    if (!pool) continue;
    const hit = pool.find((o) => o && (o.id === id || o.name === id));
    if (hit) return hit;
  }
  return null;
}

function questsFrom(data) {
  if (!data || typeof data !== 'object') return [];
  if (Array.isArray(data)) return data;
  for (const key of ['quests', 'hooks', 'jobs']) {
    const v = data[key];
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') return Object.entries(v).map(([id, row]) => (row && typeof row === 'object' ? { id, ...row } : { id, text: String(row) }));
  }
  return [];
}

function flagKey(quest) {
  const raw = String(quest.id || quest.npc || quest.npcId || quest.item || quest.itemId || 'score');
  return 'hq' + raw.replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
}

function pairQuest(npc, item) {
  const who = npc.name || 'the hearth-mouth';
  const what = item.name || 'the chord-blunderbuss';
  return {
    id: 'hearth-mouth', npc: npc.id, item: item.id, renown: 12,
    notice: `${who} is one voice short. ${what} would finish the chord, and it only sings.`,
    ask: `${who} glances at your hands. ${what} would do; another speech would not.`,
    done: `${who} lifts ${what}, sounds a small triad, and is satisfied.`,
  };
}

function arm(game, quest) {
  if (!quest || typeof quest !== 'object') return;
  const npcId = quest.npc || quest.npcId;
  const itemId = quest.item || quest.itemId;
  if (npcId && !resolveId(game, npcId)) return;
  if (itemId && !resolveId(game, itemId)) return;
  if (!npcId && !itemId && !quest.track && !quest.task && !quest.title) return;
  game._humorQuests.push(quest);
}

function sayQuest(game, quest, kind) {
  if (quest.title) game.say(quest.title + '.', kind || 'place');
  const task = quest.task || quest.notice || quest.text;
  const body = Array.isArray(task) ? task[0] : task;
  if (body && body !== quest.title) game.say(body);
}

function finishHumor(game, k, text) {
  const q = game.quests();
  if (q[k + 'Done'] || !game.player) return;
  q[k + 'Done'] = true;
  game.player.renown += 16;
  game.say(text, 'good');
  game.levelUp();
}

function chamberRoom(game) {
  const L = game.level;
  if (!L || L.town || !L.chambers) return '';
  const ch = L.chambers[game.chamberK];
  return (ch && ch.room) || '';
}

function onWell(game) {
  const L = game.level, p = game.player;
  if (!L || !p) return false;
  const x = Math.floor(p.x), y = Math.floor(p.y);
  return L.feat[y * L.W + x] === F.WELL;
}

export function bindHumorousQuests(game) {
  const run = game.run;
  if (!run || game._humorRun === run) return;
  game._humorRun = run;
  game._humorQuests = [];
  const apply = (data) => {
    if (game.run !== run) return;
    game._humorQuests = [];
    if (data) { for (const quest of questsFrom(data)) arm(game, quest); return; }
    const npc = resolveId(game, 'hearth-mouth');
    const item = resolveId(game, 'chord-blunderbuss');
    if (npc && item) arm(game, pairQuest(npc, item));
  };
  if (typeof fetch !== 'function') { apply(null); return; }
  fetch('data/humorous_scores.json').then((r) => (r && r.ok ? r.json() : null)).then(apply).catch(() => apply(null));
}

export function humorousTrack(game) {
  if (!game._humorQuests) return;
  const id = game.level && game.level.track && game.level.track.id;
  const q = game.quests();
  const room = chamberRoom(game);
  const well = onWell(game);
  for (const quest of game._humorQuests) {
    const k = flagKey(quest);
    if (q[k + 'Done']) continue;
    if (id && quest.track === id && !q[k + 'Notice']) {
      q[k + 'Notice'] = true;
      sayQuest(game, quest);
      continue;
    }
    if (q[k + 'Notice']) continue;
    const here = (quest.id === 'false-bow' && room === 'gallery') || (quest.id === 'one-thump' && (room === 'well-room' || well));
    if (!here) continue;
    q[k + 'Notice'] = true;
    if (quest.id === 'false-bow') q[k + 'Ready'] = performance.now() + 1600;
    sayQuest(game, quest);
  }
}

export function humorousOnSing(game) {
  if (!game._humorQuests || !game.player) return;
  const q = game.quests();
  const p = game.player;
  const room = chamberRoom(game);
  const near = (game.level && game.level.people || []).filter((pe) => pe.friendly && !pe.calmed && Math.hypot(pe.x - p.x, pe.y - p.y) < 4);
  for (const quest of game._humorQuests) {
    const k = flagKey(quest);
    if (!q[k + 'Notice'] || q[k + 'Done']) continue;
    if (quest.id === 'false-bow' && room === 'gallery') {
      if (performance.now() < (q[k + 'Ready'] || 0)) {
        if (!q[k + 'Early']) { q[k + 'Early'] = true; game.say('A rest. Not the end. The gallery is still going.'); }
      } else {
        q[k + 'Sings'] = (q[k + 'Sings'] || 0) + 1;
        if (q[k + 'Sings'] >= 2) finishHumor(game, k, 'You bow after the last two notes. The gallery had several false endings, and accepts this one.');
      }
    } else if (quest.id === 'one-thump' && (room === 'well-room' || onWell(game))) {
      q[k + 'Sings'] = (q[k + 'Sings'] || 0) + 1;
      if (q[k + 'Sings'] >= 2) finishHumor(game, k, 'One bright chord, then no louder than the lamp. The well does not mention it.');
    } else if (quest.id === 'one-syllable' && near.length) {
      if (q[k + 'Pc'] === p.note) finishHumor(game, k, 'The quarrel ends on one repeated call. Both of you land on the same note.');
      else q[k + 'Pc'] = p.note;
    } else if (quest.id === 'four-keys') {
      const pcs = Array.isArray(q[k + 'Pcs']) ? q[k + 'Pcs'] : [];
      if (!pcs.includes(p.note)) pcs.push(p.note);
      q[k + 'Pcs'] = pcs;
      const singers = Array.isArray(q[k + 'Tags']) ? q[k + 'Tags'].length : 0;
      if (pcs.length >= 4 && singers >= 4) finishHumor(game, k, 'Four different closes, one breath. You call it perfect. Everyone is too polite to audit it.');
    }
  }
}

export function humorousOnItem(game, obj) {
  if (!obj || !game._humorQuests) return;
  const q = game.quests();
  for (const quest of game._humorQuests) {
    const item = resolveId(game, quest.item || quest.itemId);
    if (!item || item.id !== obj.id) continue;
    const k = flagKey(quest);
    if (q[k + 'Done'] || q[k + 'Found']) continue;
    q[k + 'Found'] = true;
    if (quest.ask) game.say(quest.ask);
  }
}

export function humorousOnTalk(game, person) {
  if (!person || !person.type || !game._humorQuests) return;
  const q = game.quests();
  const p = game.player;
  if (person.friendly) {
    for (const quest of game._humorQuests) {
      if (quest.id !== 'four-keys' && quest.id !== 'one-syllable') continue;
      const k = flagKey(quest);
      if (q[k + 'Done']) continue;
      if (!q[k + 'Notice']) { q[k + 'Notice'] = true; sayQuest(game, quest, 'voice'); }
      if (quest.id === 'four-keys') {
        const tag = person.type.id + ':' + (person.type.name || '');
        const tags = Array.isArray(q[k + 'Tags']) ? q[k + 'Tags'] : [];
        if (!tags.includes(tag)) tags.push(tag);
        q[k + 'Tags'] = tags;
        const pcs = Array.isArray(q[k + 'Pcs']) ? q[k + 'Pcs'] : [];
        if (tags.length >= 4 && pcs.length >= 4) finishHumor(game, k, 'Four different closes, one breath. You call it perfect. Everyone is too polite to audit it.');
      }
    }
  }
  for (const quest of game._humorQuests) {
    const npc = resolveId(game, quest.npc || quest.npcId);
    if (!npc || person.type.id !== npc.id) continue;
    const k = flagKey(quest);
    if (q[k + 'Done']) continue;
    const item = resolveId(game, quest.item || quest.itemId);
    if ((quest.item || quest.itemId) && !item) continue;
    const idx = item && p ? p.inv.findIndex((it) => it && it.obj && it.obj.id === item.id && it.n > 0) : -1;
    if (idx >= 0) {
      if (!quest.keep) { const it = p.inv[idx]; it.n--; if (it.n <= 0) p.inv.splice(idx, 1); }
      q[k + 'Done'] = true;
      p.renown += Math.max(0, Math.min(40, Number(quest.renown) || 12));
      game.say(quest.done || `${npc.name || 'They'} consider the matter settled.`, 'good');
      game.levelUp();
    } else if (!q[k + 'Asked']) {
      q[k + 'Asked'] = true;
      const lineText = quest.notice || quest.ask || quest.text;
      const spoken = Array.isArray(lineText) ? lineText[0] : lineText;
      if (spoken) game.say(spoken, 'voice');
    }
  }
}
