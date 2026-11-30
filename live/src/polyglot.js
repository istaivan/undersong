// polyglot.js — the JS twins. Every job the extra languages do has its JavaScript answer here first, and the
// game always calls through `P`, never a module directly. A compiled module replaces its twin only after its
// boot gate passes (exact parity on fixed inputs); if a .wasm is late, missing or throws, the twin keeps
// playing and the game is identical. (POLYGLOT_ITCH_PLAYBOOK MUST 4: JS twin for every export.)
//
// Jobs, and the language each is written in beside its twin:
//   carve        C            cellular-automaton carving of a chamber's rock
//   makeRng      Zig          xoshiro128** seed stream for every procedural choice
//   attune       WAT          how far a sung note calms a hostile person (hand-written Wasm text)
//   fov          Rust         what the Lantern-Cantor can see from a cell (ray fan over the grid)
//   flow         AssemblyScript  breadth-first distance field the people of the strata walk by
//   pickSyllables TinyGo      the syllable picks behind every invented name
//   consonance   D            interval consonance, a table baked at compile time
//   price        Grain        what a shopkeeper asks
//   stepMotes    Odin         the drifting motes of sung notes (struct-of-arrays particles)
//   planChambers C++          a stratum cut into chambers whose sizes follow the dealt track's sections
//   malbolgeWord Malbolge     a generated program whose printed word seeds the title's copyright animation

const impl = {};
const live = {};          // name -> language that answered its boot gate
const notes = [];

// ---------------------------------------------------------------- Zig twin: xoshiro128**
function rotl(x, k) { return ((x << k) | (x >>> (32 - k))) >>> 0; }
function splitmix32(a) {
  return function () {
    a = (a + 0x9e3779b9) >>> 0;
    let z = a;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
}
impl.makeRng = function makeRng(seed) {
  const sm = splitmix32(seed >>> 0);
  const s = [sm(), sm(), sm(), sm()];
  return function next() {
    const result = Math.imul(rotl(Math.imul(s[1], 5) >>> 0, 7), 9) >>> 0;
    const t = (s[1] << 9) >>> 0;
    s[2] ^= s[0]; s[3] ^= s[1]; s[1] ^= s[2]; s[0] ^= s[3];
    s[2] ^= t; s[3] = rotl(s[3], 11);
    s[0] >>>= 0; s[1] >>>= 0; s[2] >>>= 0; s[3] >>>= 0;
    return result;
  };
};

// ---------------------------------------------------------------- C twin: cave carving
// grid: 1 rock, 0 open. fillPct of rock at start, `steps` smoothing passes (4-5 rule), border always rock.
impl.carve = function carve(seed, w, h, fillPct, steps) {
  const rng = impl.makeRng(seed);
  let g = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
    g[y * w + x] = edge ? 1 : ((rng() % 100) < fillPct ? 1 : 0);
  }
  for (let s = 0; s < steps; s++) {
    const n = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { n[y * w + x] = 1; continue; }
      let c = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) c += g[(y + dy) * w + x + dx];
      n[y * w + x] = c >= 5 ? 1 : (c <= 3 ? 0 : g[y * w + x]);
    }
    g = n;
  }
  return g;
};

// ---------------------------------------------------------------- D twin: consonance (Tenney height of the just ratio)
const JUST = [[1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [45, 32], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8]];
const CONS = (() => {
  const t = new Uint16Array(25);
  for (let i = 0; i <= 24; i++) {
    const [a, b] = JUST[i % 12];
    const oct = Math.floor(i / 12);
    const hgt = Math.log2(a * b) + oct * 0.5;              // Tenney height, octaves slightly costlier
    t[i] = Math.max(0, Math.round(1000 * (1 - hgt / 10.5)));
  }
  return t;
})();
impl.consonance = function consonance(semitones) {
  const i = Math.min(24, Math.abs(semitones | 0));
  return CONS[i];                                             // 0..1000 (per mille)
};

// ---------------------------------------------------------------- WAT twin: attunement
// discord: the person's remaining discord (0 = calm). cons: consonance per mille of the sung note against the
// person's own note. power: the cantor's voice. resist: the person's stubbornness. Returns the new discord.
impl.attune = function attune(discord, cons, power, resist) {
  const gain = ((power * (200 + cons)) / 1000) | 0;          // a consonant note carries further
  const calm = Math.max(1, gain - ((resist * (1000 - cons)) / 2000 | 0));
  return Math.max(0, discord - calm);
};

// ---------------------------------------------------------------- Rust twin: field of view (ray fan)
impl.fov = function fov(grid, w, h, ox, oy, r) {
  const vis = new Uint8Array(w * h);
  if (ox < 0 || oy < 0 || ox >= w || oy >= h) return vis;
  vis[oy * w + ox] = 1;
  const rays = 360;
  for (let a = 0; a < rays; a++) {
    const ang = (a / rays) * Math.PI * 2;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let x = ox + 0.5, y = oy + 0.5;
    for (let s = 0; s < r * 2; s++) {
      x += dx * 0.5; y += dy * 0.5;
      const cx = Math.floor(x), cy = Math.floor(y);
      if (cx < 0 || cy < 0 || cx >= w || cy >= h) break;
      if ((cx - ox) * (cx - ox) + (cy - oy) * (cy - oy) > r * r) break;
      vis[cy * w + cx] = 1;
      if (grid[cy * w + cx]) break;
    }
  }
  return vis;
};

// ---------------------------------------------------------------- AssemblyScript twin: BFS flow field
impl.flow = function flow(grid, w, h, tx, ty, maxd) {
  const d = new Int16Array(w * h).fill(-1);
  if (tx < 0 || ty < 0 || tx >= w || ty >= h || grid[ty * w + tx]) return d;
  const q = new Int32Array(w * h);
  let qh = 0, qt = 0;
  d[ty * w + tx] = 0; q[qt++] = ty * w + tx;
  while (qh < qt) {
    const i = q[qh++]; const v = d[i];
    if (v >= maxd) continue;
    const x = i % w, y = (i / w) | 0;
    if (x > 0 && !grid[i - 1] && d[i - 1] < 0) { d[i - 1] = v + 1; q[qt++] = i - 1; }
    if (x < w - 1 && !grid[i + 1] && d[i + 1] < 0) { d[i + 1] = v + 1; q[qt++] = i + 1; }
    if (y > 0 && !grid[i - w] && d[i - w] < 0) { d[i - w] = v + 1; q[qt++] = i - w; }
    if (y < h - 1 && !grid[i + w] && d[i + w] < 0) { d[i + w] = v + 1; q[qt++] = i + w; }
  }
  return d;
};

// ---------------------------------------------------------------- TinyGo twin: syllable picks
// Returns Int32Array [pattern, consonant, vowel, consonant2] per syllable, from a 32-bit LCG (Numerical Recipes).
impl.pickSyllables = function pickSyllables(seed, nC, nV, nPat, count) {
  const out = new Int32Array(count * 4);
  let s = seed >>> 0;
  const step = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s >>> 8; };
  for (let i = 0; i < count; i++) {
    out[i * 4] = step() % nPat; out[i * 4 + 1] = step() % nC; out[i * 4 + 2] = step() % nV; out[i * 4 + 3] = step() % nC;
  }
  return out;
};

// ---------------------------------------------------------------- Grain twin: price
// base in coin, depth 0..27, charm 0..20, rarity 0..4. Integer coin.
impl.price = function price(base, depth, charm, rarity) {
  const scarcity = 100 + depth * 6 + rarity * 35;
  const haggle = Math.max(60, 100 - charm * 2);
  return Math.max(1, Math.floor((base * scarcity * haggle) / 10000));
};

// ---------------------------------------------------------------- Odin twin: mote particles (SoA, in place)
impl.stepMotes = function stepMotes(px, py, pz, vx, vy, vz, life, n, dt, lift) {
  for (let i = 0; i < n; i++) {
    if (life[i] <= 0) continue;
    vy[i] += lift * dt;
    vx[i] *= 0.985; vy[i] *= 0.985; vz[i] *= 0.985;
    px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt;
    life[i] -= dt;
  }
};

// ---------------------------------------------------------------- C++ twin: chamber planner
// A stratum of w x h is cut into n chambers laid along a serpentine spine, each chamber's width proportional to
// its section's share of the track (min 9 cells), its height to the section's energy (energies per mille).
// Returns Int32Array [x, y, cw, ch] * n, all inside a 1-cell border.
impl.planChambers = function planChambers(shares, energies, w, h, seed) {
  const n = shares.length;
  const out = new Int32Array(n * 4);
  const rng = impl.makeRng(seed ^ 0x5eed);
  const rows = n <= 3 ? 1 : (n <= 6 ? 2 : 3);
  const per = Math.ceil(n / rows);
  const bandH = Math.floor((h - 2) / rows);
  let k = 0;
  for (let r = 0; r < rows; r++) {
    const idx = [];
    for (let j = 0; j < per && k + j < n; j++) idx.push(k + j);
    const tot = idx.reduce((a, i) => a + Math.max(1, shares[i]), 0);
    let x = 1;
    const avail = w - 2;
    idx.forEach((i, j) => {
      let cw = j === idx.length - 1 ? (w - 1 - x) : Math.max(9, Math.floor((avail * Math.max(1, shares[i])) / tot));
      cw = Math.max(9, Math.min(cw, w - 1 - x));
      const e = Math.max(0, Math.min(1000, energies[i]));
      const ch = Math.max(7, Math.floor((bandH - 2) * (550 + (e * 450) / 1000) / 1000));
      const y = 1 + r * bandH + (rng() % Math.max(1, bandH - ch - 1));
      const col = r % 2 === 0 ? x : (w - 1 - x - cw);   // serpentine: odd rows run back the other way
      out[i * 4] = Math.max(1, col); out[i * 4 + 1] = y; out[i * 4 + 2] = cw; out[i * 4 + 3] = ch;
      x += cw;
    });
    k += idx.length;
  }
  return out;
};

// ---------------------------------------------------------------- Malbolge twin
impl.malbolgeWord = function malbolgeWord() { return '27'; };

// ---------------------------------------------------------------- the registry
export const P = {};
for (const name of Object.keys(impl)) P[name] = (...a) => impl[name](...a);

/** A compiled module offers `fn` for job `name`; it is installed only if `gate()` returns true. */
export function install(name, lang, fn, gate) {
  try {
    if (!(name in impl)) throw new Error('no such job ' + name);
    const twin = impl[name];
    impl[name] = fn;
    if (gate && !gate(twin, fn)) { impl[name] = twin; notes.push(`${lang} ${name}: gate failed, JS twin kept`); return false; }
    live[name] = lang;
    return true;
  } catch (e) {
    notes.push(`${lang} ${name}: ${e.message}`);
    return false;
  }
}

/** Which jobs a compiled language answers right now (for the making-of page). */
export function polyglotStatus() {
  return { live: { ...live }, notes: notes.slice(), jobs: Object.keys(impl) };
}
export const JS_TWINS = Object.freeze({ ...impl });
