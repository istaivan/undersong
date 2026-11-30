// polyglot_wasm.js: the fail-soft loader for Undersong's compiled modules. bootPolyglot() reads
// polyitch/modules.json (written by tools/build_wasm.ps1: only what actually built), fetches and instantiates each
// listed module, wraps it as a function with its JS twin's exact signature, and offers it to polyglot.js install()
// with a gate that runs it on fixed inputs against JS_TWINS. A module that is absent, late, throws, or differs
// anywhere leaves its twin in charge and becomes a note. Nothing here throws, and nothing here can stop the game.
//
// Every wrapper has the twin's domain guard: inputs the compiled code was not built for (a non-integer size, a grid
// bigger than the module's buffer, a plain Array of motes...) are answered by the twin itself, so the game is
// identical for every call. tools/parity.mjs imports WRAPPERS and GATES from this file and runs them at scale.
import { install, JS_TWINS } from './polyglot.js';

const MAXC = 512 * 512;                 // C, Rust and AssemblyScript grid buffers
const T = JS_TWINS;
const isInt = Number.isInteger;
const num = (v) => typeof v === 'number';

// ------------------------------------------------------------------------------------------------ instantiation
function stubImports(mod, extra) {
  const imp = {};
  for (const d of WebAssembly.Module.imports(mod)) {
    imp[d.module] = imp[d.module] || {};
    const given = extra && extra[d.module] && extra[d.module][d.name];
    if (given) imp[d.module][d.name] = given;
    else if (d.kind === 'function') imp[d.module][d.name] = () => 0;
  }
  return imp;
}

/** Instantiate one module from its bytes. `kind` 'grain' gets Grain's host (a real fd_write; _start runs first). */
export async function instantiate(bytes, kind) {
  const mod = await WebAssembly.compile(bytes);
  if (kind === 'grain') {
    let ex = null;
    const fd_write = (fd, iovs, n, nwritten) => {
      const v = new DataView(ex.memory.buffer); let total = 0;
      for (let i = 0; i < n; i++) total += v.getUint32(iovs + i * 8 + 4, true);
      v.setUint32(nwritten, total, true); return 0;
    };
    const inst = await WebAssembly.instantiate(mod, stubImports(mod, { wasi_snapshot_preview1: { fd_write } }));
    ex = inst.exports;
    if (typeof ex._start === 'function') ex._start();
    return ex;
  }
  const inst = await WebAssembly.instantiate(mod, stubImports(mod));
  if (typeof inst.exports._initialize === 'function') inst.exports._initialize();
  return inst.exports;
}

// A typed view onto a module's memory that survives memory growth (a grown memory detaches the old buffer).
function viewer(ex, Ctor, ptr, len) {
  let buf = null, v = null;
  return () => { if (buf !== ex.memory.buffer) { buf = ex.memory.buffer; v = new Ctor(buf, ptr, len); } return v; };
}
const truthy01 = (dst, src, n) => { for (let i = 0; i < n; i++) dst[i] = src[i] ? 1 : 0; };

// ------------------------------------------------------------------------------------------------ the wrappers
// Each takes a module's exports (and, for Malbolge, the program text) and returns the twin-shaped function.
export const WRAPPERS = {
  // Zig: the module keeps no generator; each JS generator holds its own four words and draws blocks of 64.
  makeRng(ex) {
    const st = viewer(ex, Uint32Array, ex.rng_state(), 4), out = viewer(ex, Uint32Array, ex.rng_out(), 256);
    return function makeRng(seed) {
      ex.rng_seed(seed >>> 0);
      const s = Uint32Array.from(st());
      const buf = new Uint32Array(64);
      let pos = 64;
      return function next() {
        if (pos === 64) { st().set(s); ex.rng_fill(64); s.set(st()); buf.set(out().subarray(0, 64)); pos = 0; }
        return buf[pos++];
      };
    };
  },
  // C: carve
  carve(ex) {
    return function carve(seed, w, h, fillPct, steps) {
      if (!(isInt(w) && isInt(h) && w > 0 && h > 0 && w * h <= MAXC && num(fillPct) && num(steps) && (steps <= 1e6 || steps !== steps))) {
        return T.carve(seed, w, h, fillPct, steps);
      }
      // k < f  <=>  k < ceil(f) for integer k; clamping keeps the int32 crossing exact (NaN crosses as 0, also exact)
      let f = Math.ceil(fillPct); if (f > 101) f = 101; else if (f < -1) f = -1;
      const st = steps > 0 ? Math.ceil(steps) : 0;
      const p = ex.carve(seed >>> 0, w, h, f, st);
      return new Uint8Array(ex.memory.buffer, p, w * h).slice();
    };
  },
  // WAT: exact for every number (it does JS's own f64 arithmetic and ToInt32 by hand)
  attune(ex) {
    return function attune(discord, cons, power, resist) {
      if (!(num(discord) && num(cons) && num(power) && num(resist))) return T.attune(discord, cons, power, resist);
      return ex.attune(discord, cons, power, resist);
    };
  },
  // Rust: fov (directions are this engine's Math.cos / Math.sin, written once)
  fov(ex) {
    const dirs = new Float64Array(ex.memory.buffer, ex.fov_dirs(), 720);
    for (let a = 0; a < 360; a++) { const ang = (a / 360) * Math.PI * 2; dirs[a * 2] = Math.cos(ang); dirs[a * 2 + 1] = Math.sin(ang); }
    const grid = viewer(ex, Uint8Array, ex.fov_grid(), MAXC), vis = viewer(ex, Uint8Array, ex.fov_vis(), MAXC);
    return function fov(g, w, h, ox, oy, r) {
      if (g == null || !(isInt(w) && isInt(h) && w > 0 && h > 0 && w * h <= MAXC && isInt(ox) && isInt(oy) && num(r))) return T.fov(g, w, h, ox, oy, r);
      const n = w * h;
      if (ox < 0 || oy < 0 || ox >= w || oy >= h) return new Uint8Array(n);
      truthy01(grid(), g, n);
      ex.fov(w, h, ox, oy, r);
      return vis().slice(0, n);
    };
  },
  // AssemblyScript: flow (Int16 distances; the guard keeps every distance below the i16 wrap, as the twin's are)
  flow(ex) {
    const gp = ex.flow_grid(), dp = ex.flow_dist();
    const grid = viewer(ex, Uint8Array, gp, MAXC), dist = viewer(ex, Int16Array, dp, MAXC);
    return function flow(g, w, h, tx, ty, maxd) {
      if (g == null || !(isInt(w) && isInt(h) && w > 0 && h > 0 && w * h <= MAXC && isInt(tx) && isInt(ty) && num(maxd) && (w * h <= 32768 || maxd <= 32767))) {
        return T.flow(g, w, h, tx, ty, maxd);
      }
      const n = w * h;
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) return new Int16Array(n).fill(-1);
      truthy01(grid(), g, n);
      ex.flow(w, h, tx, ty, maxd);
      return dist().slice(0, n);
    };
  },
  // TinyGo: pickSyllables
  pickSyllables(ex) {
    const I32 = (v) => isInt(v) && v >= -2147483648 && v <= 2147483647;
    return function pickSyllables(seed, nC, nV, nPat, count) {
      if (!(I32(nC) && I32(nV) && I32(nPat) && isInt(count) && count >= 0 && count <= 4096)) return T.pickSyllables(seed, nC, nV, nPat, count);
      ex.pick_syllables(seed >>> 0, nC, nV, nPat, count);
      return new Int32Array(ex.memory.buffer, ex.syl_out(), count * 4).slice();
    };
  },
  // D: consonance (the i32 crossing is JavaScript's own `| 0`)
  consonance(ex) {
    return function consonance(semitones) { return ex.consonance(semitones); };
  },
  // Grain: price (tagged numbers; the guard keeps every product exact in a double and the answer a simple number)
  price(ex) {
    const tag = (n) => (n << 1) | 1;
    const ok = (v, lim) => isInt(v) && v >= -lim && v <= lim;
    return function price(base, depth, charm, rarity) {
      if (!(ok(base, 100000) && ok(depth, 1000) && ok(charm, 1000) && ok(rarity, 1000))) return T.price(base, depth, charm, rarity);
      const r = ex.price(tag(base), tag(depth), tag(charm), tag(rarity));
      if ((r & 1) !== 1) return T.price(base, depth, charm, rarity);   // not a simple number: never expected
      return r >> 1;
    };
  },
  // Odin: stepMotes, in place (Float32Array fields; anything else is the twin's)
  stepMotes(ex) {
    const MAX = ex.motes_max(), base = ex.motes_base();
    const fields = [0, 1, 2, 3, 4, 5, 6].map((k) => viewer(ex, Float32Array, base + k * MAX * 4, MAX));
    return function stepMotes(px, py, pz, vx, vy, vz, life, n, dt, lift) {
      const arrs = [px, py, pz, vx, vy, vz, life];
      let fit = isInt(n) && n >= 0 && n <= MAX && num(dt) && num(lift);
      for (let k = 0; fit && k < 7; k++) fit = arrs[k] instanceof Float32Array && arrs[k].length >= n;
      if (!fit) return T.stepMotes(px, py, pz, vx, vy, vz, life, n, dt, lift);
      for (let k = 0; k < 7; k++) fields[k]().set(arrs[k].subarray(0, n));
      ex.motes_step(n, dt, lift);
      for (let k = 0; k < 7; k++) arrs[k].set(fields[k]().subarray(0, n));
    };
  },
  // C++: planChambers
  planChambers(ex) {
    const MAXN = ex.ch_max();
    const sh = viewer(ex, Float64Array, ex.ch_shares(), MAXN), en = viewer(ex, Float64Array, ex.ch_energies(), MAXN);
    const fin = (v) => num(v) && Number.isFinite(v);
    return function planChambers(shares, energies, w, h, seed) {
      const n = shares ? shares.length : -1;
      let fit = isInt(n) && n >= 0 && n <= MAXN && energies != null && energies.length >= n &&
        isInt(w) && isInt(h) && w >= 1 && h >= 1 && w <= 1048576 && h <= 1048576;
      for (let i = 0; fit && i < n; i++) fit = fin(shares[i]) && fin(energies[i]);
      if (!fit) return T.planChambers(shares, energies, w, h, seed);
      const s = sh(), e = en();
      for (let i = 0; i < n; i++) { s[i] = shares[i]; e[i] = energies[i]; }
      ex.plan_chambers(n, w, h, seed);
      return new Int32Array(ex.memory.buffer, ex.ch_out(), n * 4).slice();
    };
  },
  // Malbolge: our C VM runs the generated program; its printed output IS the word (computed once)
  malbolgeWord(ex, program) {
    if (!program || !program.length) throw new Error('no Malbolge program');
    new Uint8Array(ex.memory.buffer, ex.mb_src(), program.length).set(program);
    const bad = ex.mb_load(program.length);
    if (bad !== 0) throw new Error('Malbolge program does not load at address ' + (bad - 1));
    ex.mb_run(100000);
    const word = String.fromCharCode(...new Uint8Array(ex.memory.buffer, ex.mb_out(), ex.mb_out_len()));
    return function malbolgeWord() { return word; };
  },
};

// ------------------------------------------------------------------------------------------------ the gates
// gate(twin, fn) -> true only if fn equals twin on every fixed input. They never throw (install() would not
// restore the twin after a throw, so a throw is caught here and is a failure).
const same = (a, b) => {
  if (a === b || Object.is(a, b)) return true;
  if (a == null || b == null || a.length !== b.length || a.constructor !== b.constructor) return false;
  for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
  return true;
};
function lcg(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296; }
const safely = (body) => (twin, fn) => { try { return body(twin, fn) === true; } catch (e) { return false; } };
const fixedGrid = (seed, w, h) => T.carve(seed, w, h, 44, 4);

export const GATES = {
  makeRng: safely((twin, fn) => {
    for (const seed of [0, 1, 7, 0x5eed, 123456789, 0xffffffff, -1, 2.5]) {
      const a = twin(seed), b = fn(seed);
      for (let i = 0; i < 300; i++) if (a() !== b()) return false;
    }
    const a1 = twin(11), a2 = twin(12), b1 = fn(11), b2 = fn(12);      // interleaved generators stay independent
    for (let i = 0; i < 500; i++) { if (a1() !== b1()) return false; if (i % 3 === 0 && a2() !== b2()) return false; }
    return true;
  }),
  carve: safely((twin, fn) => {
    for (const [seed, w, h, f, s] of [[1, 48, 32, 45, 4], [2, 64, 40, 50, 5], [3, 20, 20, 30, 0], [99, 3, 3, 50, 2],
      [12345, 96, 64, 47.5, 3], [7, 1, 9, 60, 1], [0xdeadbeef, 33, 17, 101, 2], [5, 10, 10, -5, 2.5]]) {
      if (!same(twin(seed, w, h, f, s), fn(seed, w, h, f, s))) return false;
    }
    return true;
  }),
  attune: safely((twin, fn) => {
    const r = lcg(3);
    const vals = [0, 1, -1, 0.5, -0.5, 7, 999, 1000, 1001, 2e9, -2e9, 3e10, NaN, Infinity, -Infinity, 1e300];
    for (const a of vals) for (const b of vals) if (!same(twin(a, b, 120, 40), fn(a, b, 120, 40)) || !same(twin(50, a, b, 30), fn(50, a, b, 30))) return false;
    for (let i = 0; i < 2000; i++) {
      const d = Math.floor(r() * 300), c = Math.floor(r() * 1001), p = Math.floor(r() * 200), s = Math.floor(r() * 200);
      if (!same(twin(d, c, p, s), fn(d, c, p, s))) return false;
      const fd = r() * 300, fc = r() * 1000, fp = r() * 200, fs = r() * 200;
      if (!same(twin(fd, fc, fp, fs), fn(fd, fc, fp, fs))) return false;
    }
    return true;
  }),
  fov: safely((twin, fn) => {
    for (const [seed, w, h] of [[1, 48, 32], [8, 64, 40], [21, 30, 30]]) {
      const g = fixedGrid(seed, w, h);
      for (const [ox, oy, r] of [[w >> 1, h >> 1, 8], [3, 3, 12], [w - 2, h - 2, 6.5], [1, h >> 1, 30], [0, 0, 5], [-1, 4, 5], [w, 1, 5], [5, 5, 0]]) {
        if (!same(twin(g, w, h, ox, oy, r), fn(g, w, h, ox, oy, r))) return false;
      }
    }
    return true;
  }),
  flow: safely((twin, fn) => {
    for (const [seed, w, h] of [[1, 48, 32], [8, 64, 40], [21, 30, 30]]) {
      const g = fixedGrid(seed, w, h);
      for (const [tx, ty, m] of [[w >> 1, h >> 1, 999], [3, 3, 10], [w - 2, h - 2, 25.5], [0, 0, 50], [-1, 2, 9], [w >> 2, h >> 2, 0]]) {
        if (!same(twin(g, w, h, tx, ty, m), fn(g, w, h, tx, ty, m))) return false;
      }
    }
    return true;
  }),
  pickSyllables: safely((twin, fn) => {
    for (const [seed, c, v, p, n] of [[1, 18, 7, 5, 12], [0, 1, 1, 1, 3], [0xffffffff, 23, 9, 6, 40], [42, 0, 5, 3, 4], [7, -5, 6, 4, 9], [9, 20, 5, 4, 0]]) {
      if (!same(twin(seed, c, v, p, n), fn(seed, c, v, p, n))) return false;
    }
    return true;
  }),
  consonance: safely((twin, fn) => {
    for (let s = -40; s <= 40; s++) if (twin(s) !== fn(s)) return false;
    for (const s of [2147483647, -2147483648, 2147483648, 1e10, 3.7, -12.9, NaN, Infinity]) if (twin(s) !== fn(s)) return false;
    return true;
  }),
  price: safely((twin, fn) => {
    for (const base of [0, 1, 3, 7, 12, 40, 99, 250, 1000, -5]) for (let depth = 0; depth <= 27; depth += 3)
      for (let charm = 0; charm <= 20; charm += 4) for (let rarity = 0; rarity <= 4; rarity++) {
        if (twin(base, depth, charm, rarity) !== fn(base, depth, charm, rarity)) return false;
      }
    return true;
  }),
  stepMotes: safely((twin, fn) => {
    const r = lcg(5);
    for (const n of [0, 1, 37, 300]) {
      const A = [0, 1, 2, 3, 4, 5, 6].map(() => new Float32Array(n + 3)), B = A.map((a) => a);
      for (let k = 0; k < 7; k++) for (let i = 0; i < n + 3; i++) A[k][i] = (r() - 0.5) * (k === 6 ? 3 : 20);
      const C = A.map((a) => a.slice());
      for (let step = 0; step < 20; step++) { twin(...A, n, 1 / 60, 0.8); fn(...C, n, 1 / 60, 0.8); }
      for (let k = 0; k < 7; k++) for (let i = 0; i < n + 3; i++) if (!(Math.abs(A[k][i] - C[k][i]) <= 1e-4)) return false;
      void B;
    }
    return true;
  }),
  planChambers: safely((twin, fn) => {
    const r = lcg(9);
    for (let n = 0; n <= 12; n++) for (const [w, h, seed] of [[120, 72, 1], [200, 100, 77], [40, 30, -3]]) {
      const sh = Array.from({ length: n }, () => Math.floor(r() * 60) + (r() < 0.2 ? 0.5 : 0));
      const en = Array.from({ length: n }, () => Math.floor(r() * 1200) - 100);
      if (!same(twin(sh, en, w, h, seed), fn(sh, en, w, h, seed))) return false;
    }
    return true;
  }),
  malbolgeWord: safely((twin, fn) => fn() === twin()),
};

// ------------------------------------------------------------------------------------------------ the boot
// job -> [language, module path in polyitch/, loader kind]
export const JOBS = {
  makeRng: ['Zig', 'pkg-zig/seed.wasm'],
  carve: ['C', 'pkg-c/undersong_kernel.wasm'],
  attune: ['WAT', 'pkg-wat/attune.wasm'],
  fov: ['Rust', 'pkg-rust/fov.wasm'],
  flow: ['AssemblyScript', 'pkg-as/flow.wasm'],
  pickSyllables: ['Go (TinyGo)', 'pkg-go/syllables.wasm'],
  consonance: ['D', 'pkg-d/consonance.wasm'],
  price: ['Grain', 'pkg-grain/price.wasm', 'grain'],
  stepMotes: ['Odin', 'pkg-odin/motes.wasm'],
  planChambers: ['C++', 'pkg-cpp/chambers.wasm'],
  malbolgeWord: ['Malbolge', 'pkg-malbolge/vm.wasm'],
};
const MALBOLGE_PROGRAM = 'pkg-malbolge/word.mal';

const report = { live: {}, notes: [], ms: 0, done: false };
let booting = null;

function bases() {
  const out = [];
  try { out.push(new URL('../polyitch/', import.meta.url).href); } catch (e) { /* no module URL */ }
  try { out.push(new URL('polyitch/', document.baseURI).href); } catch (e) { /* no document */ }
  return [...new Set(out)];
}
// fetch, falling back to XHR (file:// in Electron, where fetch refuses the scheme)
function getBytes(url, ms) {
  const viaXhr = () => new Promise((res, rej) => {
    try {
      const x = new XMLHttpRequest();
      x.open('GET', url); x.responseType = 'arraybuffer'; x.timeout = ms;
      x.onload = () => ((x.status === 200 || x.status === 0) && x.response ? res(x.response) : rej(new Error('HTTP ' + x.status)));
      x.onerror = () => rej(new Error('XHR failed')); x.ontimeout = () => rej(new Error('timed out'));
      x.send();
    } catch (e) { rej(e); }
  });
  const viaFetch = () => new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('timed out')), ms);
    fetch(url).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((b) => { clearTimeout(t); res(b); }, (e) => { clearTimeout(t); rej(e); });
  });
  if (typeof fetch !== 'function') return viaXhr();
  return viaFetch().catch((e) => (typeof XMLHttpRequest === 'function' ? viaXhr() : Promise.reject(e)));
}
const note = (s) => { report.notes.push(s); };
// Record a module that never reached its gate in polyglot.js's own notes, without disturbing the twin.
function noteTwin(name, lang, why) {
  note(`${lang} ${name}: ${why}; JS twin plays`);
  try { install(name, lang, T[name], () => { throw new Error(why + ' (JS twin plays)'); }); } catch (e) { /* never */ }
}

async function bootOnce() {
  const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
  let base = null, listed = null;
  for (const b of bases()) {
    try { listed = JSON.parse(new TextDecoder().decode(await getBytes(b + 'modules.json', 4000))); base = b; break; } catch (e) { /* next base */ }
  }
  if (!Array.isArray(listed)) {
    note('modules.json not found: every job plays its JS twin');
    for (const [name, [lang]] of Object.entries(JOBS)) noteTwin(name, lang, 'no module manifest');
  } else {
    // makeRng first: the carve and planChambers twins draw from impl.makeRng, so the stream is settled before they gate
    const order = ['makeRng', ...Object.keys(JOBS).filter((k) => k !== 'makeRng')];
    const loads = {};
    for (const name of order) {
      const [lang, path, kind] = JOBS[name];
      if (!listed.includes(path)) { loads[name] = Promise.resolve({ skip: 'not built' }); continue; }
      loads[name] = (async () => {
        const ex = await instantiate(await getBytes(base + path, 8000), kind);
        let program = null;
        if (name === 'malbolgeWord') {
          if (!listed.includes(MALBOLGE_PROGRAM)) throw new Error('word.mal not built');
          program = new Uint8Array(await getBytes(base + MALBOLGE_PROGRAM, 4000));
        }
        return { fn: WRAPPERS[name](ex, program) };
      })().catch((e) => ({ skip: String((e && e.message) || e) }));
    }
    for (const name of order) {                       // instantiate in parallel, gate and install in order
      const [lang] = JOBS[name];
      const got = await loads[name];
      if (got.skip) { noteTwin(name, lang, got.skip); continue; }
      let ok = false;
      try { ok = install(name, lang, got.fn, GATES[name]); } catch (e) { ok = false; }
      if (ok) report.live[name] = lang; else note(`${lang} ${name}: gate failed, JS twin kept`);
    }
  }
  report.ms = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0);
  report.done = true;
  return report;
}

/** Load every built module and install the ones whose gates pass. Never throws; safe to call more than once. */
export async function bootPolyglot() {
  if (!booting) booting = bootOnce().catch((e) => { note('boot: ' + ((e && e.message) || e)); report.done = true; return report; });
  return booting;
}
/** What the boot did (live jobs by language, notes, milliseconds). */
export function polyglotWasmReport() { return { live: { ...report.live }, notes: report.notes.slice(), ms: report.ms, done: report.done }; }
