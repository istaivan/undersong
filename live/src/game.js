// game.js — the descent.
//
// You are a Lantern-Cantor. Hostile people are not hurt: they are MUTED, out of tune with their own tongue,
// and a sung note calms them by its consonance with their home note (a fifth carries, a tritone barely does),
// more if you sing in the key the Undersong is in at that moment. Calmed, they rise and go home as light.
// You lose when your own Resonance runs out: your verse ends. Angband's road to winning: the town and its
// shops, the descent, the lieutenants (as in BOSS, calming one carries you onward), the Hush at the bottom.

import { P } from './polyglot.js';
import { generateStratum, generateTown, F, SHOPS } from './world.js';
import { strata, CHRONICLE, LIEUTENANTS, STRATUM_COUNT } from './lore.js';
import { makeName, tongue } from './conlang.js';
import { CS } from './render3d.js';
import * as Save from './save.js';
import { installCadenceKeys, tryCadence, stepCadence, bindHumorousQuests, humorousOnTalk, humorousOnItem, humorousOnSing, humorousTrack } from './cadence.js';

const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const INTERVAL = ['unison', 'minor second', 'second', 'minor third', 'third', 'fourth', 'tritone', 'fifth', 'minor sixth', 'sixth', 'minor seventh', 'seventh'];
const XP = [0, 10, 25, 45, 70, 100, 140, 200, 280, 380, 500, 650, 850, 1100, 1400, 1800, 2300, 2900, 3600, 4400, 5400, 6800, 8400, 10000, 12500, 15000, 18000, 22000, 27000, 35000, 50000];

export class Game {
  constructor(env) {
    Object.assign(this, env);          // { view, music, hud, ui, C, map, voices }
    this.keys = new Set();
    this.interactAt = 0;   // last F keydown time: latches a quick tap so a low-fps frame cannot eat it
    this.graceT = 0; this.graceActed = false;   // spawn grace, armed by goTo()
    this.messages = [];
    this.state = 'splash';
    this.notes = [];
    this.floaters = [];
    this.lastVerdict = null;   // { text, cons, at }: latest interval verdict, for ui to pin near the crosshair
    this.mouse = { dx: 0, dy: 0 };
    this.level = null;
    this.player = null;
    this.flowAt = -1;
    this.dealt = null;
    this.paused = false;
    this.cadence = null;
    installCadenceKeys(this);
  }

  // ---------------------------------------------------------------- runs
  newRun(fileIndex) {
    const seed = (Math.random() * 0xffffffff) >>> 0;
    const T = this.map.tracks;
    const r = P.makeRng(seed);
    const order = [...T.keys()];
    for (let i = order.length - 1; i > 0; i--) { const j = r() % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    const C = this.C;
    const startInstr = C.objects.find((o) => o.cat === 'instrument');
    const startVest = C.objects.find((o) => o.cat === 'vestment');
    const startLamp = C.objects.find((o) => o.cat === 'lantern');
    const food = C.objects.filter((o) => o.cat === 'food').slice(0, 2);
    const oil = C.objects.find((o) => o.cat === 'oil');
    this.run = {
      seed, dealt: order.slice(0, STRATUM_COUNT).map((i) => T[i].id), visits: {}, name: makeName('common', 'person', seed).text,
      file: fileIndex ?? Save.firstFreeSlot(), started: Date.now(), shards: [], calmed: 0, known: {}, seenKinds: {}, won: false, quests: {}, cadenceHeard: {},
    };
    this.cadence = null;
    this.player = {
      x: 0, y: 0, yaw: 0, pitch: 0, res: 30, resMax: 30, breath: 20, breathMax: 20, level: 1, renown: 0, coin: 120, food: 6000, fuel: 4000,
      inv: [{ obj: food[0], n: 3 }, { obj: food[1], n: 2 }, { obj: oil, n: 2 }, { obj: C.objects.find((o) => o.cat === 'scroll' && o.effect === 'return'), n: 1 }],
      equip: { instrument: startInstr, vestment: startVest, lantern: startLamp, ring1: null, ring2: null, amulet: null },
      verses: ['v0', 'v1'], slots: ['v0', 'v1', null, null, null, null], note: 7, depth: 0, maxDepth: 0, cool: {}, fx: {}, recall: 0,
    };
    this.run.known[this.player.inv[3].obj.id] = true;
    this.say(`${this.run.name}, a Lantern-Cantor, stands in the town square. The stair down waits by the fountain.`);
    this.goTo(0);
    this.state = 'play';
    bindHumorousQuests(this);
  }

  loadRun(slot) {
    const s = Save.load(slot);
    if (!s || !s.run || !s.player || !Number.isFinite(s.run.seed) || !Number.isFinite(s.player.depth)) return false;
    this.run = s.run; this.player = s.player;
    this.cadence = null;
    this.run.quests ??= {};   // old saves predate quests: plain flags, kept for free by Save.store
    this.run.cadenceHeard ??= {};
    const p = this.player;
    p.resMax = Math.max(1, p.resMax || 30); p.breathMax = Math.max(1, p.breathMax || 20);
    p.res = Math.min(p.resMax, Math.max(1, p.res || 1));
    p.breath = Math.min(p.breathMax, Math.max(0, p.breath || 0));
    const byId = this.C.byId;
    this.player.inv = (this.player.inv || []).filter((it) => it && it.obj && byId[it.obj.id]).map((it) => ({ obj: byId[it.obj.id], n: it.n, ...(it.charges != null ? { charges: it.charges } : {}) }));
    for (const k of Object.keys(this.player.equip || {})) this.player.equip[k] = this.player.equip[k] && byId[this.player.equip[k].id] ? byId[this.player.equip[k].id] : null;
    this.say(`The journey of ${this.run.name} resumes.`);
    this.goTo(this.player.depth, true);
    this.state = 'play';
    bindHumorousQuests(this);
    return true;
  }

  saveRun() {
    if (!this.run || this.run.file == null || this.run.file < 0) return;
    Save.store(this.run.file, { run: this.run, player: this.player, when: Date.now(), depth: this.player.depth, name: this.run.name, level: this.player.level });
  }

  trackFor(depth) { return this.map.tracks.find((t) => t.id === this.run.dealt[depth - 1]) || this.map.tracks[0]; }

  goTo(depth, fromLoad) {
    const p = this.player;
    const down = depth > p.depth;
    p.depth = depth; p.maxDepth = Math.max(p.maxDepth, depth);
    if (!fromLoad) this.run.visits[depth] = (this.run.visits[depth] || 0) + 1;
    else if (!this.run.visits[depth]) this.run.visits[depth] = 1;
    if (depth === 0) { this.level = generateTown(this.C, this.run.seed); this.music.leaveToTown(); }
    else {
      const tr = this.trackFor(depth);
      this.level = generateStratum(depth, tr, this.run.seed, this.run.visits[depth], this.C);
      this.music.enterStratum(tr, 0);
    }
    const L = this.level;
    L.people = L.people.map((q) => ({ ...q, discord: q.type.discord || 0, cool: 1 + Math.random() * 2, calmed: false, calmT: 0, engaged: false, face: 0 }));
    L.itemsLive = L.items.map((it) => ({ ...it, isItem: true }));
    L.explored = new Uint8Array(L.W * L.H);
    L.notesFired = 0;
    L.lieutenantCalmed = false;
    const sp = this.nearestOpen(down || depth === 0 ? L.spawn : (L.down ? { x: L.down.x + 0.5, y: L.down.y + 1.5 } : L.spawn));
    p.x = sp.x; p.y = sp.y;
    p.yaw = 0;
    this.graceT = 3; this.graceActed = false;   // nobody engages or stings until the grace runs out (updatePeople)
    const mood = depth > 0 ? this.C.environments.find((e) => e.cat === 'mood' && e.depth === depth) : null;
    this.view.build(L, mood);
    this.chamberK = 0;
    this.flowAt = -1;
    if (depth > 0) {
      const S = L.stratum;
      this.say(`Stratum ${depth}: ${S.name}. ${S.movementName}, ${tongue(S.tongue).era}. ${L.chambers.length} chambers.`, 'place');
      if (L.lieutenant) this.say(L.lieutenant.final ? 'Something here holds the last cadence. The air is flat as paper.' : 'A cadence door seals the stair. Its keeper is near.', 'warn');
      if (S.tongue === 'chord') { const singer = L.people.find((q) => q.friendly && q.type.tongue === 'chord') || L.people.find((q) => q.type.tongue === 'chord'); if (singer) this.speakAs(singer, 'chorus'); }
    } else this.say('The town. Eight shops ring the square; the stair down is by the fountain.', 'place');
    if (!fromLoad) this.saveRun();
  }

  nearestOpen(pt) {
    const L = this.level;
    const x0 = Math.floor(pt.x), y0 = Math.floor(pt.y);
    for (let r = 0; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = x0 + dx, y = y0 + dy;
      if (x > 0 && y > 0 && x < L.W - 1 && y < L.H - 1 && !this.blocked(x, y)) return { x: x + 0.5, y: y + 0.5 };
    }
    return pt;
  }

  // ---------------------------------------------------------------- derived stats
  get voice() { const p = this.player; return Math.round(6 + p.level * 1.5 + (p.equip.instrument?.voice || 0) + this.bonus('voice') * 2 + (p.fx.chorus > 0 ? 4 : 0)); }
  get ward() { const p = this.player; return (p.equip.vestment?.ward || 0) + this.bonus('ward') * 2 + (p.fx.ward > 0 ? 5 : 0); }
  get range() { return 9 + (this.player.equip.instrument?.range || 0) * 2; }
  get light() {
    const p = this.player;
    if (this.level && this.level.town) return 8;
    const base = p.fuel > 0 ? (p.equip.lantern?.light || 2) : 1.5;
    return Math.max(1.5, base + this.bonus('light') + (p.fx.flare > 0 ? 4 : 0) - (p.fx.gutter > 0 ? 2 : 0));
  }
  bonus(effect) {
    const e = this.player.equip; let b = 0;
    for (const k of ['ring1', 'ring2', 'amulet']) if (e[k] && (e[k].effect === effect || (effect === 'light' && e[k].effect === 'the lamp') || (effect === 'ward' && e[k].effect === 'the hearth'))) b += e[k].bonus || 1;
    return b;
  }

  say(text, kind = 'info') { this.messages.push({ text, kind, t: performance.now() }); if (this.messages.length > 40) this.messages.shift(); }

  // ---------------------------------------------------------------- quests Q1-Q6 (flags + say lines + existing hooks only)
  quests() { const r = this.run; if (!r) return {}; if (!r.quests || typeof r.quests !== 'object') r.quests = {}; return r.quests; }

  questDrop(o) { if (!o || !this.level || !this.player) return; this.run.known[o.id] = true; this.level.itemsLive.push({ obj: o, x: this.player.x, y: this.player.y, isItem: true }); }
  questDropFind(pred) { const o = this.C.objects.find(pred); this.questDrop(o); return o; }

  // First-sight inscriptions, ridden on cellEffects (no new chamber-entry system): each fires once per run.
  questTrackNotices() {
    const L = this.level, q = this.quests(), id = L && L.track && L.track.id;
    if (!id) return;
    if (id === 's086' && !q.holeDone && !q.holeNotice) { q.holeNotice = true; this.say("An inscription, in triplicate: TO FILE A MEMORY, FIRST HAVE ONE. PLEASE EIGHTY-SIX IN ORDER. — Office of Quiet, lost-property locker."); }
    if ((id === 's037' || id === 's063') && !q.dutiesDone && !q.dutiesRoster) { q.dutiesRoster = true; this.say("A duty roster is pinned here. Your name is on it. It has always been on it." + (id === 's063' ? " (Revised roster: the duties have been carefully adjusted and sound much the same.)" : '')); }
    if ((id === 's008' || id === 's027') && !q.fruitDone && !q.fruitArmed) { q.fruitArmed = true; this.say("Someone nearby is being serenaded at, very thoroughly, by everyone. Fruit has been suggested. Nobody has any." + (id === 's027' ? " The suggestion has been extended at both ends: appetiser and dessert are now expected." : '')); }
    if (id === 's047' && !q.grailDone && !q.grailNotice) { q.grailNotice = true; this.say("Inscription: THE FAMOUS CUP IS KEPT EMPTY ON PURPOSE. WHAT IT MUST NEVER HOLD IS A LATE SCORE SETTLED AT HOME. LAST CHAMBER. BRING CUP TO WELL."); }
    humorousTrack(this);
  }

  questDutiesMaybe() {
    const q = this.quests(), p = this.player;
    if (!q.dutiesDone && q.dutyWell && q.dutyEcho && q.dutyBell) {
      q.dutiesDone = true; p.fx.longbreath = 60; p.breath = p.breathMax;
      const foods = this.C.objects.filter((o) => o.cat === 'food');
      if (foods.length) this.questDrop(foods[Math.floor(Math.random() * foods.length)]);
      this.say("All duties discharged. A fourth duty has been assigned: accepting this reward. It is also not yours.", 'good');
      this.say("Packed lunch. Somebody else's name on it. Eat it as assigned.");
    }
  }

  questArmSociety() {
    const q = this.quests();
    if (q.societyDone || q.societyArmed) return;
    q.societyArmed = true;
    this.say("Polite Society, after the promised unpleasantness, requires three correct leavings before readmittance. Arrivals are not inspected.");
  }

  questFarewell() {
    const q = this.quests(), p = this.player;
    if (!q.societyArmed || q.societyDone) return;
    q.societyLeft = (q.societyLeft || 0) + 1;
    if (q.societyLeft < 3) { this.say(`Leaving noted. Very correct. (${q.societyLeft} of 3)`); return; }
    q.societyDone = true; p.renown += 24;
    this.questDropFind((o) => o.name === 'certificate of readmittance');
    this.say("READMITTED TO POLITE SOCIETY. The unpleasantness is considered settled. Please leave.", 'good');
    this.levelUp();
  }

  questTalk(best) {
    humorousOnTalk(this, best);
    const L = this.level, p = this.player, q = this.quests(), T = best.type, id = L && L.track && L.track.id;
    if (!best.friendly || !id) return;
    if (id === 's043') this.questArmSociety();
    if (id === 's042' && T.role === 'sage' && !q.answerDone && !q.answerClue) { q.answerClue = true; this.say(`${T.name}: “The Answer is filed twice: under forty-two, and under C, for ‘see the Listener first’. Sing the key where the song is loudest.”`, 'voice'); }
    if (id === 's086' && q.holeLost && !q.holeDone) {
      q.holeDone = true; p.renown += 40;
      this.questDropFind((o) => o.cat === 'scroll' && o.effect === 'remembering');
      this.say("Found it. It was in locker eighty-six, under M for Misplaced. Sign here to confirm you never had it.", 'good');
      this.levelUp();
    } else if (id === 's086' && q.holeEcho && !q.holeLost && !q.holeDone && !q.holeHint) {
      q.holeHint = true; this.say(`${T.name} studies your receipt. “Newly remembered, I see. The forgetting glyphs are the in-tray.”`, 'voice');
    }
    if ((id === 's008' || id === 's027') && !q.fruitDone) {
      if (!q.fruitArmed) { q.fruitArmed = true; this.say("Someone nearby is being serenaded at, very thoroughly, by everyone. Fruit has been suggested. Nobody has any."); }
      const FRUIT = ['frost pear', 'copper apple', 'salt plum'];
      const idx = p.inv.findIndex((it) => FRUIT.includes(it.obj.name));
      if (idx >= 0) {
        const it = p.inv[idx]; it.n--; if (it.n <= 0) p.inv.splice(idx, 1);
        q.fruitDone = true; p.fx.chorus = 60;
        this.questDropFind((o) => o.name === 'polished fruit stone');
        this.say(`${T.name}: “Thank you. You are the first person today to bring lunch instead of an aria.”`, 'voice');
        this.say("The stone is returned to you, polished. It was the thought that counted. The stone also counts, as coin.", 'good');
        this.speakAs(best, 'calm');
      } else this.say("No fruit, no ceremony. A pear, an apple, or a plum would do; another aria would not.");
    }
  }

  // ---------------------------------------------------------------- the world as a grid
  blocked(x, y) {
    const L = this.level; if (!L) return true;
    if (x < 0 || y < 0 || x >= L.W || y >= L.H) return true;
    const i = y * L.W + x;
    if (L.grid[i]) return true;
    const f = L.feat[i];
    if (f === F.FOUNTAIN || f === F.STALL) return true;
    if (f === F.CADENCE && !L.lieutenantCalmed) return true;
    return false;
  }

  moveBody(b, dx, dy, r = 0.26) {
    const tryAxis = (nx, ny) => {
      for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (this.blocked(Math.floor(nx + ox), Math.floor(ny + oy))) return false;
      return true;
    };
    if (tryAxis(b.x + dx, b.y)) b.x += dx;
    if (tryAxis(b.x, b.y + dy)) b.y += dy;
  }

  // ---------------------------------------------------------------- update
  update(dt) {
    dt = Math.min(dt, 0.05);
    if (this.cadence) {
      if (this.state === 'play') stepCadence(this, dt);
      return;
    }
    if (this.state !== 'play' || !this.level) return;
    const p = this.player, L = this.level;
    for (const k of Object.keys(p.fx)) if (p.fx[k] > 0) p.fx[k] -= dt;
    for (const k of Object.keys(p.cool)) if (p.cool[k] > 0) p.cool[k] -= dt;
    // look
    const sens = 0.0024;
    p.yaw += this.mouse.dx * sens; p.pitch = Math.max(-1.1, Math.min(1.1, p.pitch - this.mouse.dy * sens));
    this.mouse.dx = this.mouse.dy = 0;
    if (this.keys.has('ArrowLeft')) p.yaw -= 2.2 * dt;
    if (this.keys.has('ArrowRight')) p.yaw += 2.2 * dt;
    // move
    let mx = 0, my = 0;
    const fw = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    const st = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    const mirror = p.fx.mirror > 0 ? -1 : 1;
    const cx = Math.cos(p.yaw), cy = Math.sin(p.yaw);
    mx = (cx * fw - cy * st) * mirror; my = (cy * fw + cx * st) * mirror;
    const len = Math.hypot(mx, my);
    if (len > 0) {
      this.graceActed = true;   // first step starts the spawn-grace clock
      const cellF = L.feat[Math.floor(p.y) * L.W + Math.floor(p.x)];
      const slow = (cellF === F.POOL || cellF === F.RUBBLE) ? 0.6 : 1;
      const sp = (this.keys.has('ShiftLeft') ? 5.6 : 3.8) * slow * (p.fx.swift > 0 ? 1.4 : 1) * (p.fx.weary > 0 ? 0.6 : 1) / CS * 2;
      this.moveBody(p, (mx / len) * sp * dt, (my / len) * sp * dt);
      p.bob = Math.sin(performance.now() / 140) * 0.04;
    } else p.bob = 0;
    // clocks: food and lamp oil (Umoria's hunger and light)
    if (!L.town) { p.food -= dt * 3; p.fuel -= dt * 2.2; }
    if (p.food < 0) { p.food = 0; if (Math.random() < dt * 0.3) { p.res -= 1; this.say('You are faint with hunger.', 'warn'); } }
    if (p.fuel < 0) p.fuel = 0;
    p.breath = Math.min(p.breathMax, p.breath + dt * (0.5 + this.bonus('breath') * 0.4 + (p.fx.longbreath > 0 ? 1 : 0)));
    if (L.town) p.res = Math.min(p.resMax, p.res + dt * 2);
    // where am I
    const ci = Math.floor(p.y) * L.W + Math.floor(p.x);
    const k = L.chamberOf[ci];
    if (k >= 0 && k !== this.chamberK && !L.town) {
      this.chamberK = k;
      const ch = L.chambers[k];
      this.music.enterChamber(k, ch.twist);
      if (ch.twist && !ch.twisted) { ch.twisted = true; this.twist(ch); }
    }
    if (ci !== this.flowAt) { this.flowAt = ci; this.recompute(); }
    if (tryCadence(this)) { stepCadence(this, 0); return; }
    this.cellEffects();
    this.updatePeople(dt);
    this.updateNotes(dt);
    this.pickups();
    // the Undersong's level drives the music panel's staff line
    this.hud && this.hud.level(this.music.level());
    if (p.res <= 0) this.die();
  }

  recompute() {
    const L = this.level, p = this.player;
    const px = Math.floor(p.x), py = Math.floor(p.y);
    this.flow = P.flow(L.grid, L.W, L.H, px, py, 40);
    const vis = P.fov(L.grid, L.W, L.H, px, py, Math.ceil(this.light) + 2);
    this.vis = vis;
    for (let i = 0; i < vis.length; i++) if (vis[i]) L.explored[i] = 1;
    for (const g of L.glyphs) if (!g.seen && Math.hypot(g.x + 0.5 - p.x, g.y + 0.5 - p.y) < Math.max(1.5, this.light * 0.4)) { g.seen = true; this.say(`Your lamp finds a glyph of ${g.effect} on the floor.`, 'warn'); }
  }

  cellEffects() {
    const L = this.level, p = this.player;
    const x = Math.floor(p.x), y = Math.floor(p.y), i = y * L.W + x;
    const f = L.feat[i];
    // F held now, or tapped within the last 400 ms: keyup can beat a slow frame to keys.delete()
    const fTap = this.keys.has('KeyF') || (this.interactAt && performance.now() - this.interactAt < 400);
    const useF = () => { this.keys.delete('KeyF'); this.interactAt = 0; };
    if (f === F.STAIR_DOWN && fTap) { useF(); if (p.depth < STRATUM_COUNT) this.goTo(p.depth + 1); return; }
    if (f === F.STAIR_UP && fTap) { useF(); this.goTo(p.depth - 1); return; }
    if (f === F.CADENCE && L.lieutenantCalmed && fTap) { useF(); if (p.depth < STRATUM_COUNT) this.goTo(p.depth + 1); return; }
    if (f === F.SHOP && fTap) { useF(); const s = L.shops.find((s) => s.door.x === x && s.door.y === y); if (s) this.openShop(s); return; }
    this.questTrackNotices();
    if (f === F.WELL && p.res < p.resMax) { p.res = Math.min(p.resMax, p.res + 0.15); }
    if (f === F.WELL) {
      const q = this.quests(), tid = L.track && L.track.id;
      if ((tid === 's037' || tid === 's063') && !q.dutiesDone && !q.dutyWell) { q.dutyWell = true; this.say("Duty done: held the water up."); this.questDutiesMaybe(); }
      if (tid === 's047' && !q.grailDone) {
        if (q.grailFound) { q.grailDone = true; p.renown += 30; this.questDropFind((o) => o.cat === 'tincture' && o.effect === 'clarity'); this.say("The well declines, without spilling a drop. Some victories are only worth having somewhere they cannot be spent at home.", 'good'); this.say("Awarded for services to restraint. The tincture, pointedly, is full."); this.levelUp(); }
        else if (!q.grailWellHint) { q.grailWellHint = true; this.say("The well waits, pointedly. Cup first, or so the inscription insists."); }
      }
    }
    if (f === F.ECHO && !L.echoed) { L.echoed = true; L.explored.fill(1); this.say('The echo stone answers: the whole stratum rings back to you.', 'good'); this.music.chime([0, 7, 12]);
      const q = this.quests(), tid = L.track && L.track.id;
      if (tid === 's086' && !q.holeDone && !q.holeEcho) { q.holeEcho = true; this.say("Memory acquired. Receipt issued. Please do not eighty-six it out of sequence."); }
      if ((tid === 's037' || tid === 's063') && !q.dutiesDone && !q.dutyEcho) { q.dutyEcho = true; this.say("Duty done: answered for the echo. It says thanks. It says thanks. It says thanks."); this.questDutiesMaybe(); } }
    if (f === F.BELL && fTap) { useF(); this.ringBell(); const q = this.quests(); if (q.dutiesRoster && !q.dutiesDone && !q.dutyBell) { q.dutyBell = true; this.say("Duty done: reminded the bell."); this.questDutiesMaybe(); } }
    if (f === F.VENT && Math.random() < 0.02) { p.breath = Math.max(0, p.breath - 1); }
    for (const g of L.glyphs) if (!g.used && g.x === x && g.y === y) { g.used = true; g.seen = true; this.glyph(g); }
  }

  glyph(g) {
    const p = this.player;
    const E = {
      muting: () => { p.fx.muted = 5; this.say('A glyph of muting: your voice goes thin for a moment.', 'warn'); },
      forgetting: () => { this.level.explored.fill(0); this.say('A glyph of forgetting: the map in your head blurs.', 'warn'); },
      drift: () => { const q = this.nearestOpen({ x: p.x + (Math.random() * 30 - 15), y: p.y + (Math.random() * 16 - 8) }); p.x = q.x; p.y = q.y; this.say('A glyph of drift carries you elsewhere.', 'warn'); },
      weariness: () => { p.fx.weary = 8; this.say('A glyph of weariness: your feet are heavy.', 'warn'); },
      darkness: () => { p.fx.gutter = 10; this.say('A glyph of darkness: your lamp gutters.', 'warn'); },
      static: () => { p.breath = Math.max(0, p.breath - 6); this.say('A glyph of static fizzes out your breath.', 'warn'); },
      'false stair': () => { this.say('A glyph of a false stair: it was only painted.', 'warn'); },
      echo: () => { this.wake(12); this.say('A glyph of echo: your step rings through the halls.', 'warn'); },
      mire: () => { p.fx.weary = 5; this.say('A glyph of mire: the floor turns soft.', 'warn'); },
      cold: () => { p.food = Math.max(0, p.food - 800); this.say('A glyph of cold: you shiver and grow hungry.', 'warn'); },
      mirror: () => { p.fx.mirror = 6; this.say('A glyph of mirroring: left is right for a while.', 'warn'); },
      clamour: () => { this.wake(30); this.say('A glyph of clamour: every muted thing nearby turns toward you.', 'warn'); },
      slumber: () => { p.fx.weary = 4; p.fx.muted = 2; this.say('A glyph of slumber: you yawn mid-note.', 'warn'); },
      scatter: () => { const lost = Math.min(p.coin, 10 + Math.floor(p.coin * 0.1)); p.coin -= lost; this.say(`A glyph of scattering: ${lost} coin roll away into cracks.`, 'warn'); },
      unsinging: () => { for (const k of Object.keys(p.cool)) p.cool[k] = Math.max(p.cool[k], 6); this.say('A glyph of unsinging: your verses slip your mind for a moment.', 'warn'); },
      tangle: () => { p.fx.weary = 6; this.say('A glyph of tangling: roots catch your ankles.', 'warn'); },
      'hush-pulse': () => { p.fx.muted = 4; p.breath = Math.max(0, p.breath - 4); this.say('A hush-pulse: the Hush has been here.', 'warn'); },
      vertigo: () => { p.yaw += Math.PI; this.say('A glyph of vertigo spins you round.', 'warn'); },
    };
    (E[g.effect] || E.static)();
    if (g.effect === 'forgetting' && this.level && this.level.track && this.level.track.id === 's086') { const q = this.quests(); if (!q.holeDone) { if (q.holeEcho && !q.holeLost) { q.holeLost = true; this.say("Memory correctly lost, in order, to the locker below. Report the loss to someone friendly.", 'good'); } else if (!q.holeEcho) this.say("Eighty-sixed out of sequence. The office sighs through the floor: echo first, then forget on purpose."); } }
    this.music.sing(1, 3, 0.5, 'discord');
  }

  wake(r) { const p = this.player; for (const q of this.level.people) if (!q.friendly && !q.calmed && Math.hypot(q.x - p.x, q.y - p.y) < r) { const was = q.engaged; q.engaged = true; if (!was) this.creatureNoise(q, 'warn'); } }

  ringBell() {
    const p = this.player; let n = 0;
    for (const q of this.level.people) if (!q.friendly && !q.calmed && Math.hypot(q.x - p.x, q.y - p.y) < 8) { q.stun = 3; n++; }
    this.music.chime([this.player.note, this.player.note + 7, this.player.note + 12]);
    this.say(n ? `The calming bell rings; ${n} muted ${n === 1 ? 'person stops' : 'people stop'} to listen.` : 'The calming bell rings out over empty halls.', 'good');
  }

  twist(ch) {
    const p = this.player, L = this.level;
    const r = (ch.k * 31 + L.seed) % 4;
    this.music.event('danger');
    if (r === 0) { p.fx.gutter = 8; this.say('The lamps of this chamber gutter all at once.', 'warn'); }
    else if (r === 1) {
      const fr = this.C.friendly.filter((f) => f.depth === p.depth);
      if (fr.length) { const t = fr[L.seed % fr.length]; const q = this.nearestOpen({ x: p.x + 2, y: p.y }); L.people.push({ type: t, x: q.x, y: q.y, friendly: true, beh: 'drift', home: q, discord: 0, cool: 1, calmed: false, calmT: 0 }); this.say(`Someone was waiting for you here: ${t.name}, ${t.title}.`, 'good'); }
    } else if (r === 2) {
      const natives = this.C.hostile.filter((h) => h.depth <= p.depth && h.depth >= p.depth - 2 && h.folk === ch.folk);
      const pool = natives.length ? natives : this.C.hostile.filter((h) => h.depth === Math.max(1, p.depth));
      for (let i = 0; i < 3 && pool.length; i++) { const t = pool[(L.seed + i) % pool.length]; const q = this.nearestOpen({ x: p.x - 3 + i, y: p.y + 2 }); const person = { type: t, x: q.x, y: q.y, beh: 'charge', home: q, discord: t.discord, cool: 1.5, calmed: false, calmT: 0, engaged: true }; L.people.push(person); this.creatureNoise(person, 'warn'); }
      this.say('The music turns: muted voices close in from behind.', 'warn');
    } else { p.fx.muted = 2; this.say('A wash of the Hush\'s static: for a breath, no sound at all.', 'warn'); }
  }

  // ---------------------------------------------------------------- people
  updatePeople(dt) {
    const L = this.level, p = this.player, flow = this.flow;
    // spawn grace: the 3 s clock only runs once the player has moved or sung, so idling at a
    // resumed spawn is safe for as long as you stand there; after your first act it is 3 s flat
    if (this.graceT > 0 && this.graceActed) this.graceT -= dt;
    const grace = this.graceT > 0;
    let engagedLive = 0;
    for (const q of L.people) {
      if (q.calmed) { q.calmT += dt; continue; }
      if (q.hitT > 0) q.hitT -= dt;
      if (q.stun > 0) { q.stun -= dt; continue; }
      const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
      if (q.friendly) { if (q.talked && d > 4) { q.talked = false; this.speakAs(q, 'farewell'); this.questFarewell(); } this.wander(q, dt, 0.5); q.face = Math.atan2(dy, dx); continue; }
      const T = q.type;
      const sees = d < 11 && this.vis && this.vis[Math.floor(q.y) * L.W + Math.floor(q.x)];
      if (!q.engaged) {
        const wakeR = q.beh === 'ambush' ? 3.5 : q.beh === 'guard' ? 8 : q.beh === 'drift' ? 5 : 7;
        if (sees && d < wakeR && !grace) { q.engaged = true; this.creatureNoise(q, 'warn'); if (T.lieutenant || T.unique) { this.music.event('danger'); this.say(`${T.name}, ${T.title}, turns toward you.`, 'warn'); } this.speakAs(q, T.lieutenant ? 'decree' : 'warn'); }
        else { this.wander(q, dt, 0.4); continue; }
      }
      engagedLive++;
      let spd = (T.speed || 1.6) * (q.slow > 0 ? 0.5 : 1);
      if (q.slow > 0) q.slow -= dt;
      const toward = () => this.followFlow(q, spd * dt, flow);
      const away = () => { const n = d || 1; this.moveBody(q, (-dx / n) * spd * dt, (-dy / n) * spd * dt, 0.28); };
      const strafe = (s) => { const n = d || 1; this.moveBody(q, (-dy / n) * s * spd * dt, (dx / n) * s * spd * dt, 0.28); };
      const t = performance.now() / 1000;
      switch (q.beh) {
        case 'charge': if (d > 1.2) toward(); break;
        case 'lure': if (d > 6) toward(); else if (d < 4) away(); else strafe(1); break;
        case 'circle': if (d > 5) toward(); else strafe(1.2); break;
        case 'flee': if (d < 7) away(); else if (d > 10) toward(); break;
        case 'ambush': if (d > 1.2) toward(); spd *= 1.3; break;
        case 'guard': { const hd = Math.hypot(q.home.x - q.x, q.home.y - q.y); if (hd > 5) this.moveToward(q, q.home, spd * dt); else if (d > 2.5) toward(); break; }
        case 'dance': if (d > 3) toward(); strafe(Math.sin(t * 2 + q.x) * 1.4); break;
        case 'flit': if (!q.flitT || q.flitT < t) { q.flitT = t + 0.6 + Math.random(); q.fd = Math.random() * 6.28; } this.moveBody(q, Math.cos(q.fd) * spd * 1.6 * dt, Math.sin(q.fd) * spd * 1.6 * dt, 0.28); if (d > 8) toward(); break;
        case 'drift': if (d > 3.5) toward(); break;
        case 'herd': case 'swarm': if (d > 1.8) toward(); break;
        case 'march': { const dir = Math.sin(t * 0.8 + q.home.x) > 0 ? 1 : -1; this.moveBody(q, dir * spd * dt, 0, 0.28); if (d > 6) toward(); break; }
        default: if (d > 2) toward();
      }
      q.face = Math.atan2(dy, dx);
      // the muted sing back: a discordant note toward you
      q.cool -= dt;
      if (q.cool <= 0 && d < 10 && sees && !grace) {
        // early strata teach, deep strata bite: sting strength and pace ramp with depth, full from stratum 6
        const stingScale = p.depth <= 1 ? 0.25 : p.depth === 2 ? 0.5 : p.depth === 3 ? 0.7 : p.depth <= 5 ? 0.85 : 1;
        const coolScale = p.depth <= 1 ? 2.2 : p.depth === 2 ? 1.7 : p.depth === 3 ? 1.35 : p.depth <= 5 ? 1.15 : 1;
        q.cool = (1 / Math.max(0.2, T.rate || 0.8) + Math.random() * 0.8) * coolScale;
        const n = d || 1;
        this.notes.push({ x: q.x, y: q.y, h: 1.4, vx: (dx / n) * 7, vy: (dy / n) * 7, life: 2, hostile: true, sting: Math.max(1, Math.round((T.sting || 1) * stingScale)), from: q });
        this.creatureNoise(q, 'sting');
      }
    }
    // the calmed float home
    L.people = L.people.filter((q) => !(q.calmed && q.calmT > 3.2));
    if (this.hadEngaged && engagedLive === 0) this.music.event('calm');
    this.hadEngaged = engagedLive > 0;
  }

  wander(q, dt, sp) {
    if (!q.wt || q.wt < performance.now()) { q.wt = performance.now() + 1500 + Math.random() * 2500; q.wd = Math.random() * 6.28; }
    const hd = Math.hypot(q.home.x - q.x, q.home.y - q.y);
    if (hd > 4) this.moveToward(q, q.home, sp * dt); else this.moveBody(q, Math.cos(q.wd) * sp * dt, Math.sin(q.wd) * sp * dt, 0.28);
  }

  moveToward(q, t, step) { const dx = t.x - q.x, dy = t.y - q.y, n = Math.hypot(dx, dy) || 1; this.moveBody(q, (dx / n) * step, (dy / n) * step, 0.28); }

  followFlow(q, step, flow) {
    const L = this.level;
    if (!flow) return;
    const x = Math.floor(q.x), y = Math.floor(q.y);
    let best = flow[y * L.W + x], bx = x, by = y;
    if (best < 0) { this.moveToward(q, this.player, step); return; }
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const v = flow[(y + oy) * L.W + x + ox];
      if (v >= 0 && v < best) { best = v; bx = x + ox; by = y + oy; }
    }
    this.moveToward(q, { x: bx + 0.5, y: by + 0.5 }, step);
  }

  /** That person's cute little noise (pitched from their home note); warn blips are rate-limited per person. */
  creatureNoise(q, mood) {
    if (!q || !q.type || q.friendly || !this.music || !this.music.creature) return;
    if (mood === 'warn') {
      const now = performance.now();
      if (q._creatureWarnAt && now - q._creatureWarnAt < 6000) return;
      q._creatureWarnAt = now;
    }
    this.music.creature(q.type.note || 0, q.type.fig || 'robed', mood);
  }

  speakAs(q, kind) {
    if (!this.voices) return;
    const tg = q.type.tongue || 'common';
    this.music.speak(this.voices, tg, kind).then((line) => { if (line) this.say(`${q.type.name} (${tg === 'hush' ? 'Hush-cant' : tongue(tg)?.id || tg}): “${line.text}” — ${line.gloss}`, 'voice'); });
  }

  // ---------------------------------------------------------------- singing
  inKey(pc) {
    const k = this.music.currentKey(); if (!k) return false;
    return (SCALE[k.mode] || SCALE.major).includes(((pc - k.pc) % 12 + 12) % 12);
  }

  singNote(power, big) {
    if (this.cadence) return;
    const p = this.player;
    if (p.fx.muted > 0) { this.say('Your voice will not come.', 'warn'); return; }
    if (p.cool.sing > 0) return;
    this.graceActed = true;   // first song starts the spawn-grace clock
    p.cool.sing = big ? 0.6 : 0.32;
    const dx = Math.cos(p.yaw) * Math.cos(p.pitch), dy = Math.sin(p.yaw) * Math.cos(p.pitch);
    this.notes.push({ x: p.x + dx * 0.4, y: p.y + dy * 0.4, h: 1.45, vx: dx * 12, vy: dy * 12, life: this.range / 12, power: power || this.voice, pc: p.note, big });
    this.music.sing(p.note, 4, big ? 0.6 : 0.3);
    this.level.notesFired++;
    { const q = this.quests(), tr = this.level && this.level.track; if (!q.answerDone && tr && tr.id === 's042' && this.chamberK === tr.climax && p.note === tr.pc) { q.answerDone = true; p.renown += 30; this.questDropFind((o) => o.cat === 'tincture' && o.effect === 'insight'); this.say("The room answers in C, quite satisfied with itself: drawer forty-two, correctly opened. Aquatic thanks are noted in the margin.", 'good'); this.levelUp(); } }
    humorousOnSing(this);
  }

  updateNotes(dt) {
    const L = this.level, p = this.player;
    for (const n of this.notes) {
      n.life -= dt;
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (L.grid[Math.floor(n.y) * L.W + Math.floor(n.x)]) { n.life = 0; this.view.burst(n.x, n.y, n.h, 4); continue; }
      if (n.hostile) {
        if (Math.hypot(n.x - p.x, n.y - p.y) < 0.45) {
          n.life = 0;
          const dmg = Math.max(0, n.sting - Math.floor(this.ward / 3));
          p.res -= dmg; p.hurtT = 0.4;
          if (dmg > 0 && n.from && !n.from.calmed) this.creatureNoise(n.from, 'sting');
          if (dmg > 0 && p.res < p.resMax * 0.3) this.music.event('danger');
        }
        continue;
      }
      for (const q of L.people) {
        if (q.friendly || q.calmed) continue;
        if (Math.hypot(n.x - q.x, n.y - q.y) < (q.type.lieutenant ? 0.8 : 0.55)) {
          n.life = 0;
          this.attune(q, n);
          break;
        }
      }
    }
    this.notes = this.notes.filter((n) => n.life > 0);
  }

  attune(q, n) {
    const T = q.type;
    const iv = ((n.pc - (T.note || 0)) % 12 + 12) % 12;
    let cons = P.consonance(iv);
    const withSong = this.inKey(n.pc);
    if (withSong) cons = Math.min(1000, cons + 150);
    if (this.player.fx.truepitch > 0 || this.bonus('true pitch')) cons = Math.min(1000, cons + 80);
    const before = q.discord;
    q.discord = P.attune(q.discord, cons, n.power * (n.big ? 2 : 1), T.resist || 0);
    q.hitT = 0.15; const wasEngaged = q.engaged; q.engaged = true; if (!wasEngaged) this.creatureNoise(q, 'warn');
    this.view.burst(q.x, q.y, 1.4, 8 + Math.round(cons / 100), cons > 700 ? 0xffd890 : 0xc8a0e0);
    const word = cons >= 850 ? 'Consonant' : cons >= 650 ? 'Warm' : cons >= 450 ? 'Uneasy' : 'Clashing';
    const verdict = `${word} ${INTERVAL[iv]}${withSong ? ' · with the song' : ''}`;
    this.floaters.push({ x: q.x, y: q.y, text: verdict, t: 1.2 });
    this.lastVerdict = { text: verdict, cons, at: performance.now() };
    if (q.discord <= 0 && before > 0) this.calm(q);
  }

  calm(q) {
    const T = q.type, p = this.player, L = this.level;
    q.calmed = true; q.calmT = 0;
    this.run.calmed++;
    this.run.seenKinds[T.id] = true;
    p.renown += T.renown || 5;
    this.speakAs(q, T.final ? 'fade' : 'calm');
    this.creatureNoise(q, 'calm');
    this.view.burst(q.x, q.y, 1.4, 30, 0xffd890);
    this.say(`${T.unique ? T.name + ', ' + T.title : 'A ' + T.title.toLowerCase()} is calmed and goes home as light.`, 'good');
    this.levelUp();
    if (Math.random() < (T.unique ? 1 : 0.18)) {
      const pool = this.C.objects.filter((o) => (o.depth ?? 0) <= p.depth + 3 && o.cat !== 'shard');
      L.itemsLive.push({ obj: pool[Math.floor(Math.random() * pool.length)], x: q.x, y: q.y, isItem: true });
    }
    if (T.lieutenant) {
      L.lieutenantCalmed = true;
      this.music.event('victory');
      if (T.final) { this.win(); return; }
      this.say(`${T.name} is calmed. The cadence door opens, and the stair carries you on.`, 'good');
      setTimeout(() => { if (this.state === 'play' && this.player.depth === L.depth) this.goTo(L.depth + 1); }, 3500);
    }
  }

  levelUp() {
    const p = this.player;
    while (p.level < XP.length - 1 && p.renown >= XP[p.level]) {
      p.level++; const g = 5 + Math.floor(Math.random() * 4);
      p.resMax += g; p.res += g; p.breathMax += 3; p.breath += 3;
      this.say(`Your voice deepens: you are now a cantor of the ${p.level}${['th', 'st', 'nd', 'rd'][(p.level % 10 < 4 && Math.floor(p.level / 10) !== 1) ? p.level % 10 : 0]} rank.`, 'good');
    }
  }

  // ---------------------------------------------------------------- verses
  cast(slot) {
    if (this.cadence) return;
    const p = this.player, id = p.slots[slot];
    if (!id) return;
    const V = this.C.byId[id];
    if (p.cool[id] > 0) return;
    if (p.breath < V.cost) { this.say(`Not enough breath for ${V.name}.`, 'warn'); return; }
    if (p.fx.muted > 0) { this.say('Your voice will not come.', 'warn'); return; }
    p.breath -= V.cost; p.cool[id] = V.cool;
    this.graceActed = true;   // a sung verse counts as singing for the spawn grace
    const L = this.level;
    const near = (r) => L.people.filter((q) => !q.friendly && !q.calmed && Math.hypot(q.x - p.x, q.y - p.y) < r);
    switch (V.kind) {
      case 'wave': for (const q of near(V.radius * 1.5)) this.attune(q, { pc: p.note, power: V.power, big: false }); this.view.burst(p.x, p.y, 1.2, 40); break;
      case 'bolt': this.singNote(V.power * 2, true); p.cool.sing = 0; break;
      case 'flare': p.fx.flare = V.dur * 2; for (const q of near(V.radius * 2)) if (['erlking', 'banshee', 'selkie'].includes(q.type.folk)) q.stun = 1.5; this.recompute(); break;
      case 'still': for (const q of near(V.radius * 2)) q.slow = V.dur; break;
      case 'ward': p.fx.ward = V.dur * 2; break;
      case 'mend': p.res = Math.min(p.resMax, p.res + V.power); break;
      case 'step': { let x = p.x, y = p.y; for (let i = 0; i < 12; i++) { const nx = x + Math.cos(p.yaw) * 0.5, ny = y + Math.sin(p.yaw) * 0.5; if (this.blocked(Math.floor(nx), Math.floor(ny))) break; x = nx; y = ny; } p.x = x; p.y = y; break; }
      case 'lure': { const tx = p.x + Math.cos(p.yaw) * 3, ty = p.y + Math.sin(p.yaw) * 3; for (const q of near(V.radius * 3)) { const was = q.engaged; q.engaged = true; if (!was) this.creatureNoise(q, 'warn'); this.moveToward(q, { x: tx, y: ty }, 1.5); } break; }
    }
    this.music.chime([p.note, p.note + 7]);
    this.say(`You sing ${V.name} (${V.title}).`, 'magic');
  }

  // ---------------------------------------------------------------- objects
  label(o) {
    if (!o) return '';
    const flav = ['tincture', 'scroll', 'ring', 'amulet', 'fork', 'bellstaff', 'pitchpipe'].includes(o.cat);
    return flav && !this.run.known[o.id] ? (o.flavour || o.name) : o.name;
  }

  pickups() {
    const p = this.player, L = this.level;
    for (const it of L.itemsLive) {
      if (it.taken || Math.hypot(it.x - p.x, it.y - p.y) > 0.7) continue;
      const o = it.obj;
      if (o.cat === 'treasure') { it.taken = true; const v = Math.max(1, Math.round(o.value * (1 + p.depth / 10))); p.coin += v; this.say(`You pick up ${o.name} worth ${v} coin.`); this.music.sing(p.note + 12, 5, 0.15); continue; }
      if (o.cat === 'shard') {
        it.taken = true; this.run.shards.push(o.track); p.renown += 40;
        const tr = this.map.tracks.find((t) => t.id === o.track);
        this.say(`You take up the ${o.name}. It sings: “${tr ? tr.title : ''}”.`, 'good');
        { const q = this.quests(); if (o.track === 's047' && !q.grailDone && !q.grailFound) { q.grailFound = true; this.say("Beneath the shard: a famous cup, empty. Its label reads: CONTENTS NONE. NOT FOR OLD GRUDGES. VALUE ENORMOUS."); } if (o.track === 's043') this.questArmSociety(); }
        this.music.event('shard', o.track); this.levelUp(); continue;
      }
      if (this.invCount() >= 22) { if (!it.warned) { it.warned = true; this.say('Your pack is full.'); } continue; }
      it.taken = true;
      this.addInv(o, 1);
      this.say(`You pick up ${this.label(o)}.`);
      humorousOnItem(this, o);
    }
    L.itemsLive = L.itemsLive.filter((i) => !i.taken);
  }

  invCount() { return this.player.inv.length; }
  addInv(o, n) { const ex = this.player.inv.find((i) => i.obj.id === o.id); if (ex && !o.slot) ex.n += n; else this.player.inv.push({ obj: o, n }); }

  use(index) {
    const p = this.player, it = p.inv[index];
    if (!it) return;
    const o = it.obj;
    const consume = () => { it.n--; if (it.n <= 0) p.inv.splice(index, 1); };
    const learn = () => { if (!this.run.known[o.id]) { this.run.known[o.id] = true; this.say(`It was ${o.name}.`); } };
    if (o.slot) {
      const slot = o.slot === 'ring' ? (p.equip.ring1 ? 'ring2' : 'ring1') : o.slot;
      const old = p.equip[slot]; p.equip[slot] = o; p.inv.splice(index, 1);
      if (old) p.inv.push({ obj: old, n: 1 });
      learn(); this.say(`You take up the ${o.name}.`);
      return;
    }
    switch (o.cat) {
      case 'food': p.food = Math.min(15000, p.food + o.food); consume(); this.say(`You eat the ${o.name}.`); break;
      case 'oil': p.fuel = Math.min(15000, p.fuel + o.fuel); consume(); this.say(`You fill your lantern with ${o.name}.`); break;
      case 'tincture': this.tincture(o); learn(); consume(); break;
      case 'scroll': this.scroll(o); learn(); consume(); break;
      case 'versebook': { let n = 0; for (const vi of o.teaches) { const id = 'v' + vi; if (!p.verses.includes(id)) { p.verses.push(id); n++; const free = p.slots.indexOf(null); if (free >= 0) p.slots[free] = id; } } this.say(n ? `You learn ${n} new verse${n > 1 ? 's' : ''} from the ${o.name}.` : 'You know every verse in this book already.', 'magic'); consume(); break; }
      case 'fork': case 'bellstaff': case 'pitchpipe': {
        if (o.cat === 'pitchpipe' && p.cool[o.id] > 0) { this.say('The pitch-pipe is still settling.'); return; }
        if (o.cat !== 'pitchpipe') { it.charges = (it.charges ?? o.charges) - 1; if (it.charges < 0) { this.say('It has no charges left.'); it.charges = 0; return; } }
        else p.cool[o.id] = 30;
        this.device(o.effect); learn(); break;
      }
      default: this.say(`You turn the ${this.label(o)} over in your hands.`);
    }
  }

  device(effect) {
    const p = this.player;
    const fake = { kind: { bolt: 'bolt', still: 'still', lure: 'lure', flare: 'flare', step: 'step', wave: 'wave', mend: 'mend', ward: 'ward' }[effect], power: 10 + p.depth * 2, radius: 4, dur: 6, cost: 0, cool: 0, name: 'the device', title: '' };
    if (effect === 'chart') { this.level.explored.fill(1); this.say('A chart of the stratum hums into your mind.', 'good'); return; }
    if (effect === 'return') { this.scroll({ effect: 'return' }); return; }
    if (effect === 'finding') { this.wake(0); this.level.people.forEach((q) => { q.seen = true; }); this.say('You hear every voice in the stratum at once.', 'good'); return; }
    if (effect === 'key') { this.say(`The Undersong is in ${NOTE_NAMES[this.music.currentKey()?.pc ?? 0]} ${this.music.currentKey()?.mode || ''} here.`, 'good'); return; }
    if (effect === 'breath') { p.breath = p.breathMax; return; }
    if (effect === 'quiet') { this.level.people.forEach((q) => { if (!q.friendly) q.engaged = false; }); this.say('A hush of your own: the muted lose track of you.', 'good'); return; }
    if (!fake.kind) return;
    const id = '_dev'; this.C.byId[id] = fake; p.slots.push(id); this.cast(p.slots.length - 1); p.slots.pop();
  }

  tincture(o) {
    const p = this.player, t = 1 + (o.tier || 0);
    const E = { mending: () => { p.res = Math.min(p.resMax, p.res + 15 * t); }, 'deep mending': () => { p.res = p.resMax; }, breath: () => { p.breath = p.breathMax; }, clarity: () => { p.fx.muted = 0; p.fx.mirror = 0; p.fx.weary = 0; },
      swiftness: () => { p.fx.swift = 20 * t; }, warmth: () => { p.food = Math.min(15000, p.food + 2500); }, steadiness: () => { p.fx.ward = 20 * t; }, insight: () => { for (const it of p.inv) this.run.known[it.obj.id] = true; },
      brightness: () => { p.fx.flare = 30 * t; }, 'quiet feet': () => { this.level.people.forEach((q) => { if (!q.friendly) q.engaged = false; }); }, 'long breath': () => { p.fx.longbreath = 60 * t; }, 'true pitch': () => { p.fx.truepitch = 40 * t; } };
    (E[o.effect] || E.mending)();
    this.say(`You drink the tincture of ${o.effect}.`, 'good');
  }

  scroll(o) {
    const p = this.player;
    const E = {
      return: () => { if (p.depth > 0) { this.say('The verse of return folds the stair beneath you…', 'magic'); setTimeout(() => { if (this.state === 'play' || this.state === 'pack') { this.state = 'play'; this.goTo(0); } }, 1500); } else if (p.maxDepth > 0) { this.say('The verse of return reaches for the deepest stratum you know…', 'magic'); setTimeout(() => { if (this.state === 'play' || this.state === 'pack') { this.state = 'play'; this.goTo(p.maxDepth); } }, 1500); } },
      'lantern-light': () => { p.fx.flare = 40; this.recompute(); }, 'staff-chart': () => { this.level.explored.fill(1); }, calming: () => this.device('wave'), ward: () => { p.fx.ward = 40; },
      'short step': () => { const q = this.nearestOpen({ x: p.x + Math.random() * 16 - 8, y: p.y + Math.random() * 10 - 5 }); p.x = q.x; p.y = q.y; }, reading: () => { for (const it of p.inv) this.run.known[it.obj.id] = true; },
      'deep stair': () => { const to = Math.min(STRATUM_COUNT, p.depth + 2); const blockAt = [9, 18, 26].find((d) => d >= p.depth && d < to); setTimeout(() => { if (this.state === 'play' || this.state === 'pack') { this.state = 'play'; this.goTo(blockAt || to); } }, 1500); this.say('The deep stair opens beneath you…', 'magic'); },
      finding: () => this.device('finding'), quiet: () => this.device('quiet'), 'blessing of breath': () => { p.breath = p.breathMax; p.fx.longbreath = 60; }, remembering: () => { this.level.explored.fill(1); },
    };
    (E[o.effect] || E.ward)();
  }

  // ---------------------------------------------------------------- talking and shops
  interact() {
    if (this.cadence) return false;
    const p = this.player, L = this.level;
    let best = null, bd = 2.2;
    for (const q of L.people) { if (!q.friendly && !q.calmed) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } }
    if (!best) return false;
    const T = best.type;
    this.questTalk(best);
    this.run.seenKinds[T.id] = true;
    this.speakAs(best, T.role === 'trader' || T.shop ? 'trade' : T.role === 'sage' ? 'lore' : 'greet');
    best.talked = true;
    if (T.shop) { const s = L.shops.find((x) => x.n === T.shop); if (s) { this._shopKeeper = best; this.openShop(s); } return true; }
    const S = L.stratum;
    switch (T.role) {
      case 'mender': p.res = p.resMax; this.say(`${T.name} hums your resonance whole again.`, 'good'); break;
      case 'lamplighter': p.fuel = Math.min(15000, p.fuel + 4000); this.say(`${T.name} tops up your lantern.`, 'good'); break;
      case 'cartographer': L.explored.fill(1); this.say(`${T.name} sketches the whole of ${S ? S.name : 'the town'} for you.`, 'good'); break;
      case 'listener': {
        const tr = L.track;
        if (tr) { const loud = tr.sections.reduce((b, s, i) => (s.e > tr.sections[b].e ? i : b), 0); this.say(`${T.name}: “This stratum is sung in ${tr.sections.length} parts. The loudest is the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][loud] || 'last'}. Its key is ${tr.key}.”`, 'voice'); }
        else this.say(`${T.name} listens to the fountain and smiles.`);
        break;
      }
      case 'sage': { const beat = CHRONICLE[(p.depth + (T.id.length)) % CHRONICLE.length]; this.say(`${T.name}: “${beat.text}”`, 'voice'); break; }
      case 'echo': { const un = this.C.verses.filter((v) => !p.verses.includes(v.id)); if (un.length) { const v = un[Math.floor(Math.random() * un.length)]; p.verses.push(v.id); const free = p.slots.indexOf(null); if (free >= 0) p.slots[free] = v.id; this.say(`${T.name} sings you a verse: ${v.name} (${v.title}).`, 'magic'); } break; }
      case 'chorister': p.fx.chorus = 60; this.say(`${T.name} sings alongside you for a while.`, 'good'); break;
      case 'ferrier': this.say(`${T.name}: “The stair down is in the last chamber. Mind the glyphs.”`, 'voice'); break;
      case 'trader': this._shopKeeper = best; this.openShop({ name: `${T.name}'s pack`, sells: ['food', 'oil', 'tincture', 'scroll'], n: 99 }); break;
      default: this.say(`${T.name} nods to you.`);
    }
    return true;
  }

  openShop(s) {
    const p = this.player;
    if (s.n === 8) { p.res = p.resMax; p.breath = p.breathMax; this.saveRun(); this.say('You rest at home. Your journey is saved.', 'good'); return; }
    if (s.deep) {
      const shopDepth = s.depth || p.depth;
      const allow = ['instrument', 'vestment', 'ring', 'amulet', 'fork', 'bellstaff', 'pitchpipe', 'versebook', 'lantern', 'tincture', 'scroll'];
      const pool = this.C.objects.filter((o) => allow.includes(o.cat));
      const bandOf = (extra) => pool.filter((o) => {
        const d = o.depth ?? 0;
        return d >= shopDepth - 8 - extra && d <= shopDepth + 3 + extra;
      });
      let band = bandOf(0);
      if (band.length < 6) band = bandOf(6);
      const r = P.makeRng((this.run.seed ^ s.n * 977 ^ shopDepth * 4099) >>> 0);
      const left = band.slice();
      const pick = [];
      const seen = {};
      while (pick.length < 8 && left.length) {
        let total = 0;
        const w = [];
        for (const o of left) {
          const have = seen[o.cat] || 0;
          let wt = Math.max(1, o.value || 1);
          if (have && left.some((x) => (seen[x.cat] || 0) < have)) wt = Math.max(1, Math.floor(wt / (4 * have)));
          w.push(wt);
          total += wt;
        }
        let roll = r() % total;
        let i = 0;
        while (roll >= w[i] && i < left.length - 1) { roll -= w[i]; i++; }
        const o = left.splice(i, 1)[0];
        pick.push(o);
        seen[o.cat] = (seen[o.cat] || 0) + 1;
      }
      this.shop = { s, stock: pick, sel: 0, mode: 'buy' };
      this.shop.keeper = this._shopKeeper || (this.level.people || []).find((q) => q.type.shop === s.n) || null;
      this._shopKeeper = null;
      this.state = 'shop';
      this.ui.releasePointer();
      this.say(`A counter at ${s.name} is still open in the ruin. The street outside is not safe.`, 'place');
      return;
    }
    const stock = this.C.objects.filter((o) => s.sells.includes(o.cat) && (o.depth ?? 0) <= Math.max(5, p.maxDepth + 3)).slice(0, 40);
    const pick = []; const r = P.makeRng((this.run.seed ^ s.n * 977 ^ (this.run.visits[0] || 1)) >>> 0);
    for (let i = 0; i < Math.min(12, stock.length); i++) pick.push(stock[r() % stock.length]);
    this.shop = { s, stock: [...new Set(pick)], sel: 0, mode: 'buy' };
    this.shop.keeper = this._shopKeeper || (this.level.people || []).find((q) => q.type.shop === s.n) || null;
    this._shopKeeper = null;
    this.state = 'shop';
    this.ui.releasePointer();
  }

  priceOf(o, sell) {
    let rarity = Math.min(4, Math.floor((o.depth ?? 0) / 6));
    if (this.shop && this.shop.s && this.shop.s.deep && !sell) rarity = Math.min(4, rarity + 1);
    const v = P.price(o.value || 5, this.player.maxDepth, Math.min(20, this.player.level), rarity);
    return sell ? Math.max(1, Math.floor(v / 3)) : v;
  }

  shopKey(code) {
    const sh = this.shop, p = this.player;
    const list = sh.mode === 'buy' ? sh.stock : p.inv.map((i) => i.obj);
    if (code === 'Escape' || code === 'KeyF') { this.state = 'play'; if (sh.keeper) { sh.keeper.talked = false; this.speakAs(sh.keeper, 'farewell'); } this.shop = null; return; }
    if (code === 'Tab' || code === 'KeyS') { sh.mode = sh.mode === 'buy' ? 'sell' : 'buy'; sh.sel = 0; return; }
    if (code === 'ArrowUp') sh.sel = Math.max(0, sh.sel - 1);
    if (code === 'ArrowDown') sh.sel = Math.min(list.length - 1, sh.sel + 1);
    const digit = /^Digit(\d)$/.exec(code); if (digit) sh.sel = Math.min(list.length - 1, (Number(digit[1]) + 9) % 10);
    if (code === 'Enter' || code === 'Space' || digit) {
      const o = list[sh.sel]; if (!o) return;
      if (sh.mode === 'buy') {
        const c = this.priceOf(o); if (p.coin < c) { this.say('You cannot afford that.'); return; }
        if (this.invCount() >= 22) { this.say('Your pack is full.'); return; }
        p.coin -= c; this.addInv(o, 1); this.run.known[o.id] = true; this.say(`You buy ${o.name} for ${c} coin.`);
      } else {
        const idx = p.inv.findIndex((i) => i.obj === o); if (idx < 0) return;
        const c = this.priceOf(o, true); p.coin += c; p.inv[idx].n--; if (p.inv[idx].n <= 0) p.inv.splice(idx, 1); this.say(`You sell ${this.label(o)} for ${c} coin.`);
        sh.sel = Math.min(sh.sel, p.inv.length - 1);
      }
    }
  }

  // ---------------------------------------------------------------- the end of a verse
  score() {
    const p = this.player, r = this.run;
    const cadence = r.won ? 25000 : 0;
    this._tally = {
      voice: Math.round(p.renown),
      depth: p.maxDepth * 250,
      coin: Math.round(p.coin / 10),
      shards: r.shards.length * 100,
      calmed: r.calmed * 3,
      cadence,
    };
    return Object.values(this._tally).reduce((a, b) => a + b, 0);
  }

  die() {
    this.state = 'dead';
    this.endT = performance.now();
    this.final = { score: this.score(), parts: { ...this._tally }, depth: this.player.maxDepth, name: this.run.name, won: false, level: this.player.level };
    Save.erase(this.run.file);
    this.say('Your resonance is spent. Your verse ends here.', 'warn');
    this.ui.releasePointer();
  }

  win() {
    this.run.won = true;
    this.state = 'win';
    this.endT = performance.now();
    this.final = { score: this.score(), parts: { ...this._tally }, depth: 27, name: this.run.name, won: true, level: this.player.level };
    Save.erase(this.run.file);
    this.ui.releasePointer();
  }
}

export { NOTE_NAMES, INTERVAL, SCALE, XP };
