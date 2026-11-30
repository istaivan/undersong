// world.js — a stratum, built out of the piece dealt to it.
//
// The dealt piece's sections ARE the stratum's chambers, in order, joined by a serpentine passage: a long
// section is a wide chamber, a loud one is tall and open, a dense one is crowded with pillars and people. Each
// chamber's people stand and behave the way the folklore crosswalk reads that section (a siren-section puts
// lurers by the pools; a wild-hunt section packs chargers in the open). Twist points (the analyzer's biggest
// novelty peaks) mark the chambers where something surprising happens. Layout details are re-rolled on every
// visit, as Angband's levels are; the order of strata and their tongues never moves.

import { P } from './polyglot.js';
import { LEVEL_W, LEVEL_H, strata, LIEUTENANTS } from './lore.js';

export const F = { FLOOR: 0, POOL: 1, STAIR_DOWN: 2, STAIR_UP: 3, WELL: 4, ECHO: 5, BELL: 6, LAMP: 7, VENT: 8, CRYSTAL: 9,
  RUBBLE: 10, MOSS: 11, ROOTS: 12, SAND: 13, ASH: 14, FROST: 15, DOOR: 16, CADENCE: 17, SHOP: 18, FOUNTAIN: 19, STALL: 20, BRIDGE: 21 };
export const SHOPS = [
  { n: 1, name: 'General Store', sells: ['food', 'oil', 'lantern'] },
  { n: 2, name: 'Vestry', sells: ['vestment'] },
  { n: 3, name: 'Instrument-Maker', sells: ['instrument'] },
  { n: 4, name: 'Lampwright', sells: ['lantern', 'oil'] },
  { n: 5, name: 'Tincture-House', sells: ['tincture'] },
  { n: 6, name: 'Scriptorium', sells: ['scroll', 'versebook'] },
  { n: 7, name: 'Curio-Dealer', sells: ['ring', 'amulet', 'fork', 'bellstaff', 'pitchpipe'] },
  { n: 8, name: 'Home', sells: [] },
];

function pickWeighted(rng, arr, wfn) {
  const w = arr.map(wfn); const tot = w.reduce((a, b) => a + b, 0);
  if (tot <= 0) return arr[rng() % arr.length];
  let r = (rng() % 100000) / 100000 * tot;
  for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r <= 0) return arr[i]; }
  return arr[arr.length - 1];
}

// A ruined counter far down: the same solid shop the town uses, small enough to sit in a corner.
// Names vary with the stratum seed. Goods stay interesting; no shards, food, or oil.
const DEEP_SHOP_NAMES = ['The Last Lantern', 'Ash Market', 'Ember and String', 'Ruined Vestry', 'A Shop Still Open', 'The Quiet Counter', 'Cinder Vestry', 'Low Market'];
const DEEP_SHOP_SELLS = ['instrument', 'vestment', 'ring', 'amulet', 'fork', 'bellstaff', 'pitchpipe', 'versebook', 'lantern', 'tincture', 'scroll'];

function shopBlocked(f) {
  return f === F.STAIR_UP || f === F.STAIR_DOWN || f === F.CADENCE || f === F.WELL || f === F.ECHO || f === F.SHOP;
}

// Cardinal step off the rectangle, nearest the chamber centre. Ties break toward smaller x, then smaller y.
function outwardOf(rx, ry, rw, rh, door, cx, cy) {
  const nbrs = [
    { x: door.x + 1, y: door.y }, { x: door.x - 1, y: door.y },
    { x: door.x, y: door.y + 1 }, { x: door.x, y: door.y - 1 },
  ].filter((n) => n.x < rx || n.x >= rx + rw || n.y < ry || n.y >= ry + rh);
  nbrs.sort((a, b) => (Math.abs(a.x - cx) + Math.abs(a.y - cy)) - (Math.abs(b.x - cx) + Math.abs(b.y - cy)) || a.x - b.x || a.y - b.y);
  return nbrs[0] || null;
}

// One shop in a middle chamber, or null when no corner stays off the centre cross.
// People already placed are left where they stand; the footprint simply will not cover them.
function placeDeepShop(depth, seed, chambers, grid, feat, chamberOf, W, H, people, items, glyphs, C) {
  const fr = (C && C.friendly) || [];
  const keepers = fr.filter((f) => f.role === 'shopkeeper' && f.kind !== 'hostile');
  const traders = fr.filter((f) => f.role === 'trader' && f.kind !== 'hostile');
  const pool = keepers.length ? keepers : traders.length ? traders : fr.filter((f) => f.kind !== 'hostile');
  if (!pool.length) return null;
  const mids = chambers.slice(1, -1);
  if (!mids.length) return null;

  const busy = new Uint8Array(W * H);
  const mark = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) busy[y * W + x] = 1; };
  for (const p of people) mark(Math.floor(p.x), Math.floor(p.y));
  for (const it of items) mark(Math.floor(it.x), Math.floor(it.y));
  for (const g of glyphs) mark(g.x, g.y);

  const rot = (depth + (seed >>> 0)) % mids.length;
  const order = [];
  for (let i = 0; i < mids.length; i++) order.push(mids[(rot + i) % mids.length]);
  const corner0 = (depth + (seed >>> 0)) % 4;
  const sizes = [{ w: 5, h: 4 }, { w: 4, h: 5 }];

  const footOk = (c, rx, ry, rw, rh) => {
    if (rx <= c.cx && rx + rw - 1 >= c.cx) return false;
    if (ry <= c.cy && ry + rh - 1 >= c.cy) return false;
    for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) {
      if (x <= 0 || y <= 0 || x >= W - 1 || y >= H - 1) return false;
      const i = y * W + x;
      if (grid[i] !== 0 || chamberOf[i] !== c.k || busy[i] || shopBlocked(feat[i])) return false;
    }
    return true;
  };

  const pickDoor = (c, rx, ry, rw, rh) => {
    const bcx = rx + (rw - 1) / 2, bcy = ry + (rh - 1) / 2;
    const dx = c.cx - bcx, dy = c.cy - bcy;
    const horiz = dx >= 0 ? 'e' : 'w', vert = dy >= 0 ? 's' : 'n';
    const edges = Math.abs(dx) >= Math.abs(dy) ? [horiz, vert] : [vert, horiz];
    let loose = null;
    for (const edge of edges) {
      const cells = [];
      if (edge === 'e' || edge === 'w') {
        const x = edge === 'e' ? rx + rw - 1 : rx;
        const mid = ry + ((rh - 1) >> 1);
        for (let y = ry; y < ry + rh; y++) cells.push({ x, y, rank: Math.abs(y - mid) });
      } else {
        const y = edge === 's' ? ry + rh - 1 : ry;
        const mid = rx + ((rw - 1) >> 1);
        for (let x = rx; x < rx + rw; x++) cells.push({ x, y, rank: Math.abs(x - mid) });
      }
      cells.sort((a, b) => a.rank - b.rank || a.x - b.x || a.y - b.y);
      for (const door of cells) {
        const out = outwardOf(rx, ry, rw, rh, door, c.cx, c.cy);
        if (!out || out.x <= 0 || out.y <= 0 || out.x >= W - 1 || out.y >= H - 1) continue;
        const oi = out.y * W + out.x;
        if (grid[oi] !== 0 || shopBlocked(feat[oi])) continue;
        if (Math.abs(out.x - c.cx) + Math.abs(out.y - c.cy) >= Math.abs(door.x - c.cx) + Math.abs(door.y - c.cy)) continue;
        const clean = !busy[oi] && feat[oi] === 0;
        if (clean) return { door, out };
        if (!loose) loose = { door, out };
      }
    }
    return loose;
  };

  for (const sz of sizes) {
    for (const c of order) {
      for (let ci = 0; ci < 4; ci++) {
        const corner = (corner0 + ci) % 4;
        const rw = sz.w, rh = sz.h;
        const west = corner === 0 || corner === 2;
        const north = corner === 0 || corner === 1;
        const x0 = west ? c.x : c.x + c.w - rw;
        const x1 = west ? c.cx - rw : c.cx + 1;
        const y0 = north ? c.y : c.y + c.h - rh;
        const y1 = north ? c.cy - rh : c.cy + 1;
        const xStep = west ? 1 : -1, yStep = north ? 1 : -1;
        if (xStep > 0 ? x0 > x1 : x0 < x1) continue;
        if (yStep > 0 ? y0 > y1 : y0 < y1) continue;
        for (let y = y0; yStep > 0 ? y <= y1 : y >= y1; y += yStep) {
          for (let x = x0; xStep > 0 ? x <= x1 : x >= x1; x += xStep) {
            if (!footOk(c, x, y, rw, rh)) continue;
            const picked = pickDoor(c, x, y, rw, rh);
            if (!picked) continue;
            const { door, out } = picked;
            for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) {
              const i = yy * W + xx;
              if (xx === door.x && yy === door.y) { grid[i] = 0; feat[i] = F.SHOP; }
              else { grid[i] = 1; feat[i] = 0; }
            }
            const name = DEEP_SHOP_NAMES[(depth + (seed >>> 0)) % DEEP_SHOP_NAMES.length];
            const src = pool[(depth + (seed >>> 0)) % pool.length];
            const shop = {
              n: 100 + depth, name, sells: DEEP_SHOP_SELLS.slice(),
              door: { x: door.x, y: door.y }, rect: { x, y, w: rw, h: rh }, deep: true, depth,
            };
            people.push({
              type: { ...src, title: `${name} keeper`, shop: shop.n },
              x: out.x + 0.5, y: out.y + 0.5, chamber: c.k, beh: 'guard',
              home: { x: out.x + 0.5, y: out.y + 0.5 }, friendly: true,
            });
            return shop;
          }
        }
      }
    }
  }
  return null;
}

export function generateStratum(depth, track, runSeed, visit, C) {
  const W = LEVEL_W, H = LEVEL_H;
  const seed = ((runSeed ^ (depth * 0x9E3779B1) ^ (visit * 0x85EBCA6B)) >>> 0);
  const rng = P.makeRng(seed);
  const S = strata()[depth - 1];
  const secs = track.sections.length ? track.sections : [{ t0: 0, t1: track.dur || 120, e: 0.5, br: 0.5, dens: 0.5, folk: 'banshee', beh: 'drift', label: 'A' }];
  const shares = Int32Array.from(secs.map((s) => Math.max(1, Math.round((s.t1 - s.t0) * 10))));
  const energies = Int32Array.from(secs.map((s) => Math.round((s.e ?? 0.5) * 1000)));
  const rects = P.planChambers(shares, energies, W, H, seed);
  const grid = new Uint8Array(W * H).fill(1);
  const feat = new Uint8Array(W * H);
  const chamberOf = new Int16Array(W * H).fill(-1);
  const chambers = [];
  const open = (x, y, k = -1) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) { grid[y * W + x] = 0; if (k >= 0) chamberOf[y * W + x] = k; } };

  const ROOMS = C.ROOMS;
  secs.forEach((s, k) => {
    const x = rects[k * 4], y = rects[k * 4 + 1], cw = rects[k * 4 + 2], ch = rects[k * 4 + 3];
    const fill = 30 + Math.round((s.dens ?? 0.5) * 18);
    const cave = P.carve((seed + k * 7919) >>> 0, cw, ch, fill, 4);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const edge = Math.min(i, j, cw - 1 - i, ch - 1 - j);
      const rock = cave[j * cw + i];
      if (edge >= 3 || !rock) open(x + i, y + j, k);
    }
    // pillars inside dense sections; keep a cross through the centre open
    const cx = x + (cw >> 1), cy = y + (ch >> 1);
    const nP = Math.round((s.dens ?? 0.3) * 10);
    for (let p = 0; p < nP; p++) {
      const px = x + 3 + (rng() % Math.max(1, cw - 6)), py = y + 3 + (rng() % Math.max(1, ch - 6));
      if (Math.abs(px - cx) > 1 && Math.abs(py - cy) > 1) grid[py * W + px] = 1;
    }
    for (let i = x + 1; i < x + cw - 1; i++) open(i, cy, k);
    for (let j = y + 1; j < y + ch - 1; j++) open(cx, j, k);
    const twist = (track.twists || []).some((t) => Math.abs(t - s.t0) < 2.5) && k > 0;
    const room = ROOMS[(Math.round((s.e ?? 0.5) * 7) + k + (s.label || 'A').charCodeAt(0)) % ROOMS.length];
    chambers.push({ k, x, y, w: cw, h: ch, cx, cy, sec: s, label: s.label, room, twist, folk: s.folk, beh: s.beh });
  });
  // the serpentine passage, two cells wide, plus a few loops
  const dig = (ax, ay, bx, by) => {
    const hx = rng() & 1;
    const path = hx ? [[ax, ay, bx, ay], [bx, ay, bx, by]] : [[ax, ay, ax, by], [ax, by, bx, by]];
    for (const [x0, y0, x1, y1] of path) {
      const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
      let x = x0, y = y0;
      for (let n = 0; n < 600; n++) {
        open(x, y); open(x + (sy !== 0 ? 1 : 0), y + (sx !== 0 ? 1 : 0));
        if (x === x1 && y === y1) break;
        if (x !== x1) x += sx; else if (y !== y1) y += sy;
      }
    }
  };
  for (let k = 0; k + 1 < chambers.length; k++) dig(chambers[k].cx, chambers[k].cy, chambers[k + 1].cx, chambers[k + 1].cy);
  for (let k = 0; k + 2 < chambers.length; k += 2) if (rng() % 3 === 0) dig(chambers[k].cx, chambers[k].cy, chambers[k + 2].cx, chambers[k + 2].cy);

  const freeIn = (c, tries = 80) => {
    for (let t = 0; t < tries; t++) {
      const x = c.x + 2 + (rng() % Math.max(1, c.w - 4)), y = c.y + 2 + (rng() % Math.max(1, c.h - 4));
      if (!grid[y * W + x] && !feat[y * W + x]) return { x, y };
    }
    return { x: c.cx, y: c.cy };
  };
  const first = chambers[0], last = chambers[chambers.length - 1];
  const up = { x: first.cx, y: first.cy };
  feat[up.y * W + up.x] = F.STAIR_UP;
  const down = freeIn(last);
  feat[down.y * W + down.x] = F.STAIR_DOWN;
  const lt = LIEUTENANTS[depth];
  if (lt && !lt.final) {
    // the stair is behind a cadence door until the lieutenant is calmed (BOSS: a lieutenant sends you on)
    feat[down.y * W + down.x] = F.CADENCE;
  }
  if (lt && lt.final) feat[down.y * W + down.x] = F.CADENCE;

  // dressing by movement and section
  const mv = S.movement;
  const deco = mv === 1 ? [F.MOSS, F.ROOTS, F.SAND] : mv === 2 ? [F.POOL, F.MOSS, F.FROST] : [F.ASH, F.CRYSTAL, F.VENT];
  chambers.forEach((c) => {
    const n = 4 + Math.round(c.sec.dens * 10);
    for (let i = 0; i < n; i++) { const p = freeIn(c, 20); if (!feat[p.y * W + p.x]) feat[p.y * W + p.x] = deco[rng() % deco.length]; }
    if (c.folk === 'siren' || c.folk === 'selkie' || c.room === 'cistern' || c.room === 'well-room') {
      const p = freeIn(c); for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) { const i = (p.y + dy) * W + p.x + dx; if (!grid[i] && !feat[i]) feat[i] = F.POOL; }
    }
    if (rng() % 3 === 0) { const p = freeIn(c); feat[p.y * W + p.x] = F.BELL; }
    if (rng() % 2 === 0) { const p = freeIn(c); feat[p.y * W + p.x] = F.LAMP; }
    if (rng() % 2 === 0) { const p = freeIn(c); feat[p.y * W + p.x] = F.RUBBLE; }
  });
  { const p = freeIn(chambers[rng() % chambers.length]); feat[p.y * W + p.x] = F.WELL; }
  { const p = freeIn(chambers[rng() % chambers.length]); feat[p.y * W + p.x] = F.ECHO; }

  // glyphs (Angband's 18 traps, made gentle): hidden until the lantern finds them
  const glyphs = [];
  chambers.forEach((c) => {
    const n = 1 + (rng() % (2 + Math.floor(depth / 6)));
    for (let i = 0; i < n; i++) { const p = freeIn(c); if (!feat[p.y * W + p.x]) glyphs.push({ x: p.x, y: p.y, effect: C.TRAPS[rng() % C.TRAPS.length], seen: false }); }
  });

  // people: hostile kinds native to this depth or shallower, placed and behaving by their chamber's section
  const people = [];
  const natives = C.hostile.filter((h) => h.depth <= depth && h.depth >= Math.max(1, depth - 3) && !h.unique);
  const uniques = C.hostile.filter((h) => h.unique && h.depth <= depth && h.depth >= depth - 4);
  chambers.forEach((c, k) => {
    if (k === 0) return;   // the first chamber is a breath
    const n = 2 + Math.round(c.sec.dens * 4 + c.sec.e * 3 + depth / 9);
    const beh = c.beh || 'drift';
    for (let i = 0; i < n; i++) {
      const type = pickWeighted(rng, natives, (h) => (h.folk === c.folk ? 3 : 1));
      if (!type) break;
      let p;
      if (beh === 'ambush') p = { x: c.x + 2 + (rng() % 3), y: c.y + 2 + (rng() % Math.max(1, c.h - 4)) };
      else if (beh === 'flee' || beh === 'lure') p = freeIn(c);
      else if (beh === 'swarm' || beh === 'herd') { const base = people.length && people[people.length - 1].chamber === k ? people[people.length - 1] : freeIn(c); p = { x: base.x + (rng() % 3) - 1, y: base.y + (rng() % 3) - 1 }; }
      else p = freeIn(c);
      if (grid[p.y * W + p.x]) p = freeIn(c);
      people.push({ type, x: p.x + 0.5, y: p.y + 0.5, chamber: k, beh: (rng() & 1) ? beh : type.beh, home: { x: p.x + 0.5, y: p.y + 0.5 } });
    }
  });
  // the climax chamber's keeper, or the lieutenant
  const climax = chambers[Math.min(track.climax || 0, chambers.length - 1)];
  const keeperChamber = lt ? last : climax;
  if (lt) {
    const p = freeIn(keeperChamber);
    const base = C.hostile.filter((h) => h.depth >= depth - 2).sort((a, b) => b.discord - a.discord)[0] || C.hostile[C.hostile.length - 1];
    const L = strata()[depth - 1].lieutenant;
    const type = { ...base, id: 'lt' + depth, name: L.name, title: L.title, unique: true, lieutenant: true, final: !!lt.final,
      discord: Math.round(base.discord * (lt.final ? 6 : 4)), resist: base.resist + 10, fig: 'construct', tongue: 'hush', hue: 320, sat: 90, beh: 'guard', renown: base.renown * 8 };
    people.push({ type, x: p.x + 0.5, y: p.y + 0.5, chamber: keeperChamber.k, beh: 'guard', home: { x: p.x + 0.5, y: p.y + 0.5 } });
  } else if (uniques.length && rng() % 2 === 0) {
    const p = freeIn(keeperChamber); const type = uniques[rng() % uniques.length];
    people.push({ type, x: p.x + 0.5, y: p.y + 0.5, chamber: keeperChamber.k, beh: 'guard', home: { x: p.x + 0.5, y: p.y + 0.5 } });
  }
  // friendly people of this depth
  const fr = C.friendly.filter((f) => f.depth === depth && f.role !== 'shopkeeper');
  const nF = 1 + (rng() % 3);
  for (let i = 0; i < nF && fr.length; i++) {
    const type = fr[rng() % fr.length]; const c = chambers[rng() % chambers.length]; const p = freeIn(c);
    people.push({ type, x: p.x + 0.5, y: p.y + 0.5, chamber: c.k, beh: 'drift', home: { x: p.x + 0.5, y: p.y + 0.5 }, friendly: true });
  }

  // objects
  const items = [];
  const pool = C.objects.filter((o) => (o.depth ?? 0) <= depth + 2 && o.cat !== 'shard');
  chambers.forEach((c) => {
    const n = 1 + (rng() % 3);
    for (let i = 0; i < n; i++) { const o = pickWeighted(rng, pool, (x) => 1 + Math.max(0, 6 - Math.abs((x.depth ?? 0) - depth))); const p = freeIn(c); items.push({ obj: o, x: p.x + 0.5, y: p.y + 0.5 }); }
  });
  const shard = C.objects.find((o) => o.cat === 'shard' && o.track === track.id);
  if (shard) { const p = freeIn(last); items.push({ obj: shard, x: p.x + 0.5, y: p.y + 0.5 }); }

  // Far down, and not often: one ruined shop in a middle chamber, or none. The centre cross stays walkable.
  const shops = [];
  if (depth >= 14 && rng() % 4 === 0) {
    const shop = placeDeepShop(depth, seed, chambers, grid, feat, chamberOf, W, H, people, items, glyphs, C);
    if (shop) shops.push(shop);
  }

  return { depth, W, H, grid, feat, chamberOf, chambers, glyphs, people, items, spawn: { x: up.x + 0.5, y: up.y + 1.5 }, down, up, track, seed, stratum: S, lieutenant: lt || null, shops };
}

export function generateTown(C, runSeed) {
  const W = 64, H = 44;
  const rng = P.makeRng(runSeed ^ 0x70E);
  const grid = new Uint8Array(W * H).fill(0);
  const feat = new Uint8Array(W * H);
  const chamberOf = new Int16Array(W * H).fill(0);
  for (let x = 0; x < W; x++) { grid[x] = 1; grid[(H - 1) * W + x] = 1; }
  for (let y = 0; y < H; y++) { grid[y * W] = 1; grid[y * W + W - 1] = 1; }
  const shops = [];
  SHOPS.forEach((s, i) => {
    const col = i % 4, row = i < 4 ? 0 : 1;
    const bx = 5 + col * 15, by = row === 0 ? 5 : 28, bw = 9, bh = 8;
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) grid[y * W + x] = 1;
    const dx = bx + (bw >> 1), dy = row === 0 ? by + bh - 1 : by;
    grid[dy * W + dx] = 0; feat[dy * W + dx] = F.SHOP;
    shops.push({ ...s, door: { x: dx, y: dy }, rect: { x: bx, y: by, w: bw, h: bh } });
  });
  const cx = W >> 1, cy = H >> 1;
  feat[cy * W + cx] = F.FOUNTAIN;
  feat[(cy + 2) * W + cx + 8] = F.STAIR_DOWN;
  for (let i = 0; i < 6; i++) feat[(cy + (rng() % 5) - 2) * W + 8 + (rng() % 48)] = F.STALL;
  for (let i = 0; i < 10; i++) { const x = 3 + (rng() % (W - 6)), y = 15 + (rng() % 10); if (!grid[y * W + x] && !feat[y * W + x]) feat[y * W + x] = F.LAMP; }
  const people = [];
  const keepers = C.friendly.filter((f) => f.role === 'shopkeeper');
  shops.forEach((s, i) => {
    const k = keepers[i % keepers.length];
    const y = s.door.y + (s.door.y < cy ? 1 : -1);
    people.push({ type: { ...k, title: `${s.name} keeper`, shop: s.n }, x: s.door.x + 0.5, y: y + 0.5, beh: 'guard', home: { x: s.door.x + 0.5, y: y + 0.5 }, friendly: true });
  });
  const townsfolk = C.friendly.filter((f) => f.depth === 0 && f.role !== 'shopkeeper');
  for (let i = 0; i < 6 && townsfolk.length; i++) {
    const t = townsfolk[(rng() % townsfolk.length)];
    people.push({ type: t, x: 10 + (rng() % 44) + 0.5, y: 17 + (rng() % 9) + 0.5, beh: 'drift', home: { x: cx, y: cy }, friendly: true });
  }
  const chambers = [{ k: 0, x: 1, y: 1, w: W - 2, h: H - 2, cx, cy, sec: { e: 0.4, br: 0.6, dens: 0.3 }, label: 'A', room: 'market vault' }];
  return { depth: 0, W, H, grid, feat, chamberOf, chambers, glyphs: [], people, items: [], spawn: { x: cx + 0.5, y: cy + 4.5 }, down: { x: cx + 8, y: cy + 2 }, up: null, shops, town: true };
}
