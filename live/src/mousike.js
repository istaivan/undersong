// mousike.js (v1.50): THE ANCIENT MUSIC (μουσική). Douglas: "genuine ancient sheet music's proper midi contents should
// play to genuine ancient instruments ... decent synthesis of the ancient pieces", and "build a better player than we
// had back then" (Clover Delve's MIDI SYNTH ENGINE v2). What that player taught, and what this one does instead:
//   - It opened a new AudioContext for every play and closed it on stop, and on every loop it built a second master
//     gain and reverb network without releasing the first.  HERE: no AudioContext at all. A piece is RENDERED once,
//     ahead of time, to a WAV, and the house <audio> element (MusicManager.js) plays it like any catalogue track.
//   - Its scheduler re-armed an 8-second window every 6 seconds with setTimeout, so every note in the 2-second overlap
//     was scheduled twice, each window was anchored to the moment the timer happened to fire (the music slid half a
//     second earlier per window), and background tabs throttled it.  HERE: there is no scheduler; time is sample index.
//   - Shuffle and next made a player at a fixed 0.06, deaf to the music slider and to mute.  HERE: it is the same
//     element as every other track, so the slider, mute, shuffle and the hover label all just work.
//   - Its SMF parser let meta and sysex bytes set running status.  HERE: only channel messages set it, meta and
//     sysex cancel it (SMF 1.0), and a stray data byte is skipped, never read as a status.
//   - Its "hall" was two 23/37 ms feedback delays (a metallic comb).  HERE: an 8-line feedback delay network with
//     per-line damping, a stone room's two seconds.
//   - Its instruments were raw sawtooth/triangle oscillators, no voice limit.  HERE: physical and spectral models
//     of the instruments these pieces were played on: a plucked string (Karplus-Strong with a fractional tuning
//     allpass, pluck position, damping) through a wooden body for the KITHARA and the LYRA; a reed pipe pair for the
//     AULOS (a wavetable of odd-leaning harmonics with a buzz formant, a pitch scoop at the tongue, a delayed
//     vibrato, breath) whose second pipe holds the DRONE; the SALPINX, the SYRINX, the HYDRAULIS (three ranks and the
//     water's tremor), the TYMPANON and the KROTALA.
// Pure: no three, no DOM. node renders with it (tools/mousike_check.mjs); the page renders in mousike_worker.js.
export const SR = 32000;

// ── the score ──
// parseSMF(bytes) -> { format, division, tracks: [[{ tick, st, a, b, meta, data }]] } (st = status byte; meta type for 0xFF)
export function parseSMF(u8) {
  const bytes = u8 instanceof Uint8Array ? u8 : new Uint8Array(u8);
  const str = (p) => String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);
  const u32 = (p) => ((bytes[p] << 24) | (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3]) >>> 0;
  if (bytes.length < 14 || str(0) !== 'MThd') return null;
  const hlen = u32(4), format = (bytes[8] << 8) | bytes[9], ntrks = (bytes[10] << 8) | bytes[11], division = (bytes[12] << 8) | bytes[13];
  let p = 8 + hlen;
  const tracks = [];
  for (let t = 0; t < ntrks && p + 8 <= bytes.length; t++) {
    if (str(p) !== 'MTrk') { p += 8 + u32(p + 4); t--; if (p >= bytes.length) break; continue; }   // an alien chunk: skip it
    const len = u32(p + 4), end = Math.min(bytes.length, p + 8 + len);
    let q = p + 8, tick = 0, run = 0;
    const ev = [];
    const vlq = () => { let v = 0, b, n = 0; do { b = bytes[q++]; v = (v << 7) | (b & 0x7f); } while ((b & 0x80) && q < end && ++n < 4); return v; };
    while (q < end) {
      tick += vlq();
      let st = bytes[q];
      if (st & 0x80) q++;
      else if (run) st = run;
      else { q++; continue; }   // a data byte with no running status: corrupt; step over it
      if (st === 0xff) {
        const type = bytes[q++], n = vlq();
        ev.push({ tick, st, meta: type, data: bytes.subarray(q, q + n) }); q += n; run = 0;
        if (type === 0x2f) break;
      } else if (st === 0xf0 || st === 0xf7) {
        const n = vlq(); q += n; run = 0;
      } else if (st >= 0xf8) {
        /* a real-time byte: no data, and running status survives it */
      } else {
        run = st;
        const hi = st & 0xf0, a = bytes[q++], b = (hi === 0xc0 || hi === 0xd0) ? 0 : bytes[q++];
        ev.push({ tick, st, a, b });
      }
    }
    tracks.push(ev);
    p = p + 8 + len;
  }
  return { format, division, tracks };
}

// notesOf(smf) -> { notes: [{ t, d, key (fractional MIDI, bend included), vel, ch, prog, track, pan, vol }], lyrics: [{ t, text }], dur }
export function notesOf(smf, opts = {}) {
  if (!smf) return { notes: [], lyrics: [], dur: 0 };
  const div = smf.division;
  // the tempo map, from every track (format 1 keeps it in track 0, but files in the wild do not always)
  const tempos = [];
  for (const tr of smf.tracks) for (const e of tr) if (e.st === 0xff && e.meta === 0x51 && e.data.length === 3) tempos.push({ tick: e.tick, us: (e.data[0] << 16) | (e.data[1] << 8) | e.data[2] });
  tempos.sort((a, b) => a.tick - b.tick);
  const smpte = div & 0x8000 ? (256 - (div >> 8)) * (div & 0xff) : 0;
  const segs = [{ tick: 0, sec: 0, us: 500000 }];
  for (const tm of tempos) { const s = segs[segs.length - 1]; const sec = s.sec + ((tm.tick - s.tick) / div) * (s.us / 1e6); if (tm.tick === s.tick) s.us = tm.us; else segs.push({ tick: tm.tick, sec, us: tm.us }); }
  const secAt = (tick) => {
    if (smpte) return tick / smpte;
    let lo = 0, hi = segs.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (segs[m].tick <= tick) lo = m; else hi = m - 1; }
    const s = segs[lo]; return s.sec + ((tick - s.tick) / div) * (s.us / 1e6);
  };
  const notes = [], lyrics = [];
  let trackEnd = 0;
  smf.tracks.forEach((tr, ti) => {
    const chs = Array.from({ length: 16 }, () => ({ prog: 0, bend: 0, range: 2, vol: 100, expr: 127, pan: 64, sus: false, rpn: [127, 127], held: [] }));
    const open = new Map();
    const close = (n, t) => { n.d = Math.max(0.02, t - n.t); };
    for (const e of tr) {
      const t = secAt(e.tick);
      trackEnd = Math.max(trackEnd, t);
      if (e.st === 0xff) { if ((e.meta === 0x05 || e.meta === 0x01) && e.data.length) { let s = ''; for (const c of e.data) s += String.fromCharCode(c); lyrics.push({ t, text: s, track: ti }); } continue; }
      const hi = e.st & 0xf0, c = chs[e.st & 15], ch = e.st & 15;
      if (hi === 0x90 && e.b > 0) {
        const n = { t, d: 0, key: e.a + c.bend * c.range, vel: e.b / 127, ch, prog: c.prog, track: ti, pan: (c.pan - 64) / 64, vol: (c.vol / 127) * (c.expr / 127) };
        const k = ch * 128 + e.a; if (!open.has(k)) open.set(k, []); open.get(k).push(n); notes.push(n);
      } else if (hi === 0x80 || (hi === 0x90 && e.b === 0)) {
        const q = open.get(ch * 128 + e.a); const n = q && q.shift();
        if (n) { if (c.sus) c.held.push(n); else close(n, t); }
      } else if (hi === 0xb0) {
        if (e.a === 7) c.vol = e.b; else if (e.a === 11) c.expr = e.b; else if (e.a === 10) c.pan = e.b;
        else if (e.a === 64) { const down = e.b >= 64; if (!down && c.sus) { for (const n of c.held) close(n, t); c.held = []; } c.sus = down; }
        else if (e.a === 101) c.rpn[0] = e.b; else if (e.a === 100) c.rpn[1] = e.b;
        else if (e.a === 6 && c.rpn[0] === 0 && c.rpn[1] === 0) c.range = e.b;   // RPN 0: the bend range, in semitones
      } else if (hi === 0xc0) c.prog = e.a;
      else if (hi === 0xe0) c.bend = (((e.b << 7) | e.a) - 8192) / 8192;
    }
    for (const q of open.values()) for (const n of q) if (!n.d) close(n, trackEnd);
    for (const c of chs) for (const n of c.held) close(n, trackEnd);
  });
  notes.sort((a, b) => a.t - b.t || a.key - b.key);
  // a long silent lead-in is trimmed to a quarter second (files exported with a bar of rest before the voice enters)
  const first = notes.length ? notes[0].t : 0, cut = first > 0.6 ? first - 0.25 : 0;
  if (cut) { for (const n of notes) n.t -= cut; for (const l of lyrics) l.t = Math.max(0, l.t - cut); }
  const scale = opts.tempo ? 1 / opts.tempo : 1;
  if (scale !== 1) { for (const n of notes) { n.t *= scale; n.d *= scale; } for (const l of lyrics) l.t *= scale; }
  const dur = notes.reduce((m, n) => Math.max(m, n.t + n.d), 0);
  return { notes, lyrics, dur };
}

// ── small DSP ──
const hz = (key) => 440 * Math.pow(2, (key - 69) / 12);
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 * 2 - 1; }; }
// RBJ biquad, applied in place
export function biquad(x, type, f, q, gainDb = 0) {
  const w = 2 * Math.PI * f / SR, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * q), A = Math.pow(10, gainDb / 40);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; }
  else if (type === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
  else if (type === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
  else { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }   // band-pass
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y; }
  return x;
}
// one period of a harmonic spectrum, 2048 samples, for a wavetable voice
function table(amps) {
  const T = new Float32Array(2049);
  for (let k = 1; k < amps.length; k++) { const a = amps[k]; if (!a) continue; for (let i = 0; i < 2048; i++) T[i] += a * Math.sin(2 * Math.PI * k * i / 2048); }
  let m = 0; for (let i = 0; i < 2048; i++) m = Math.max(m, Math.abs(T[i])); for (let i = 0; i < 2048; i++) T[i] /= m || 1; T[2048] = T[0];
  return T;
}

// ── the instruments. Each writes one note into a mono bus: (bus, n, o) with n = { t, d, f, vel } ──
// THE PLUCKED STRING (kithara, lyra, barbitos, phorminx): Karplus-Strong with a first-order allpass for the fraction
// of a sample (so it is in tune), an excitation shaped by where the plectrum strikes, a loss set from the ring time,
// and the player's hand damping the string a little after its written length.
function pluck(bus, n, o, rnd) {
  const f = n.f, P = SR / f, L = Math.max(2, Math.floor(P - 0.5)), frac = Math.max(0.001, P - 0.5 - L), C = (1 - frac) / (1 + frac);
  const ring = o.ring * Math.pow(220 / f, 0.45), g = Math.pow(0.001, 1 / (f * ring));
  const line = new Float32Array(L + 1), pos = Math.max(1, Math.floor(L * o.at));
  const ex = new Float32Array(L + 1);
  for (let i = 0; i <= L; i++) ex[i] = rnd();
  let lp = 0; const bright = 0.25 + 0.6 * n.vel * o.bright;
  for (let i = 0; i <= L; i++) { const v = ex[i] - (i >= pos ? ex[i - pos] : 0); lp += bright * (v - lp); line[i] = lp * n.vel; }
  const start = Math.floor(n.t * SR), damp = Math.floor((n.t + n.d + o.letRing) * SR), stop = Math.min(bus.length, start + Math.floor(Math.min(ring * 1.4, n.d + o.letRing + 0.35) * SR));
  let idx = 0, prev = 0, apx = 0, apy = 0, gg = g;
  for (let s = start; s < stop; s++) {
    if (s === damp) gg = g * 0.996;
    const y0 = line[idx], nxt = idx + 1 > L ? 0 : idx + 1, y1 = line[nxt];
    const avg = 0.5 * (y0 + y1) * gg;
    const ap = C * avg + apx - C * apy; apx = avg; apy = ap;   // the allpass tuning
    line[idx] = ap; idx = nxt;
    bus[s] += y0 * o.gain;
    prev = y0;
  }
  return prev;
}
// THE REED PIPE (aulos, and the salpinx and syrinx built the same way): a wavetable read at a wandering phase
const TABLES = {};
function pipeTable(kind, f) {
  const band = f < 220 ? 0 : f < 440 ? 1 : f < 880 ? 2 : 3, key = kind + band;
  if (TABLES[key]) return TABLES[key];
  const top = [180, 360, 720, 1440][band] * 1.4, H = Math.max(3, Math.floor((SR * 0.45) / top)), a = new Float32Array(H + 1);
  for (let k = 1; k <= H; k++) {
    const fk = top * k / 1.4;
    if (kind === 'aulos') a[k] = ((k % 2) ? 1 : 0.5) / Math.pow(k, 0.85) * (1 + 1.5 * Math.exp(-Math.pow((fk - 1250) / 520, 2)) + 0.7 * Math.exp(-Math.pow((fk - 2900) / 900, 2)));
    else if (kind === 'salpinx') a[k] = 1 / Math.pow(k, 0.75) * (1 + 1.2 * Math.exp(-Math.pow((fk - 1100) / 700, 2)));
    else if (kind === 'syrinx') a[k] = k === 1 ? 1 : k === 2 ? 0.12 : k === 3 ? 0.06 : 0;
    else if (kind === 'organ') a[k] = k === 1 ? 1 : k === 2 ? 0.45 : k === 3 ? 0.18 : k === 4 ? 0.12 : 0.04 / k;
  }
  return (TABLES[key] = table(a));
}
function blow(bus, n, o, rnd, kind) {
  const T = pipeTable(kind, n.f), start = Math.floor(n.t * SR), len = Math.floor((n.d + o.release) * SR), end = Math.min(bus.length, start + len);
  const att = o.attack * SR, rel = o.release * SR, sus = n.d * SR;
  let ph = 0, nz = 0, bp1 = 0, bp2 = 0;
  const bw = 2 * Math.PI * Math.min(0.45, (o.noiseHz || 2500) / SR);
  for (let s = start, i = 0; s < end; s++, i++) {
    const tt = i / SR;
    const scoop = o.scoop ? o.scoop * Math.exp(-tt / 0.05) : 0;   // the tongue: a quarter-tone low, rising
    const vib = o.vib ? o.vib * Math.sin(2 * Math.PI * 5.1 * tt) * Math.min(1, Math.max(0, (tt - 0.25) / 0.3)) : 0;
    const f = n.f * Math.pow(2, (scoop + vib) / 1200);
    ph += f * 2048 / SR; if (ph >= 2048) ph -= 2048;
    const j = ph | 0, fr = ph - j, w = T[j] + (T[j + 1] - T[j]) * fr;
    const env = i < att ? i / att : i < sus ? 1 : Math.max(0, 1 - (i - sus) / rel);
    const trem = o.trem ? 1 + o.trem * Math.sin(2 * Math.PI * 4.4 * tt) : 1;
    // breath: noise through a resonant band, louder at the tongue
    nz = rnd(); bp1 += bw * (nz - bp1 - bp2 * 0.6); bp2 += bw * bp1;
    const breath = bp2 * (o.breath + (i < att * 2 ? o.chiff : 0));
    bus[s] += (w * (o.bright != null ? o.bright : 1) + breath) * env * trem * n.vel * o.gain;
  }
}
// THE DRUMS: the tympanon (a frame drum: a few inharmonic membrane modes and a slap) and the krotala (wooden clappers)
function drum(bus, n, o, rnd, kind) {
  const start = Math.floor(n.t * SR), modes = kind === 'tympanon' ? [[1, 1], [1.59, 0.5], [2.14, 0.35], [2.3, 0.3], [2.65, 0.2]] : [];
  const len = Math.floor((kind === 'tympanon' ? 0.5 : 0.08) * SR), end = Math.min(bus.length, start + len), base = kind === 'tympanon' ? 92 + 30 * (n.alt || 0) : 0;
  let b1 = 0, b2 = 0; const bw = 2 * Math.PI * (kind === 'krotala' ? 2900 : 900) / SR;
  for (let s = start, i = 0; s < end; s++, i++) {
    const tt = i / SR; let v = 0;
    for (const [r, a] of modes) v += a * Math.sin(2 * Math.PI * base * r * tt) * Math.exp(-tt * (6 + 4 * r));
    const nz = rnd(); b1 += bw * (nz - b1 - b2 * 0.5); b2 += bw * b1;
    v += b2 * (kind === 'krotala' ? 1.4 : 0.6) * Math.exp(-tt * (kind === 'krotala' ? 90 : 60));
    if (kind === 'krotala' && i === Math.floor(0.028 * SR)) b1 += 0.8;   // the second leaf
    bus[s] += v * n.vel * o.gain;
  }
}
export const INSTR = {
  kithara: { kind: 'pluck', ring: 2.6, at: 0.14, bright: 0.85, letRing: 0.35, gain: 0.55, body: [[230, 2.2, 6], [520, 1.6, 3], [2400, 1.2, 2]] },
  lyra: { kind: 'pluck', ring: 1.5, at: 0.18, bright: 1.0, letRing: 0.6, gain: 0.5, body: [[330, 2.4, 5], [1600, 1.4, 3]] },
  barbitos: { kind: 'pluck', ring: 2.0, at: 0.12, bright: 0.6, letRing: 0.5, gain: 0.55, body: [[180, 2, 6], [700, 1.4, 2]] },
  aulos: { kind: 'aulos', attack: 0.035, release: 0.07, scoop: -45, vib: 9, breath: 0.05, chiff: 0.14, noiseHz: 2600, gain: 0.32 },
  salpinx: { kind: 'salpinx', attack: 0.07, release: 0.12, scoop: -90, vib: 5, breath: 0.03, chiff: 0.1, noiseHz: 1500, gain: 0.34 },
  syrinx: { kind: 'syrinx', attack: 0.05, release: 0.1, scoop: -20, vib: 6, breath: 0.12, chiff: 0.3, noiseHz: 3200, gain: 0.4 },
  hydraulis: { kind: 'organ', attack: 0.03, release: 0.09, scoop: 0, vib: 0, breath: 0.02, chiff: 0.12, noiseHz: 4000, trem: 0.06, gain: 0.22, ranks: [[0, 1], [12, 0.45], [19, 0.25]] },
  tympanon: { kind: 'tympanon', gain: 0.55 },
  krotala: { kind: 'krotala', gain: 0.35 },
};
function playNote(bus, instr, n, rnd) {
  const o = INSTR[instr];
  if (o.kind === 'pluck') return pluck(bus, n, o, rnd);
  if (o.kind === 'tympanon' || o.kind === 'krotala') return drum(bus, n, o, rnd, o.kind);
  if (o.ranks) { for (const [semi, a] of o.ranks) blow(bus, { ...n, f: n.f * Math.pow(2, semi / 12), vel: n.vel * a }, o, rnd, o.kind); return 0; }
  return blow(bus, n, o, rnd, o.kind);
}

// ── the room: an 8-line feedback delay network (Hadamard mixing, damping in each line) ──
export function room(L, R, opts = {}) {
  const rt = opts.rt60 || 2.0, wet = opts.wet != null ? opts.wet : 0.22, pre = Math.floor((opts.pre || 0.018) * SR);
  const D = [1013, 1171, 1327, 1453, 1621, 1789, 1951, 2111].map((d) => Math.floor(d * SR / 32000));
  const lines = D.map((d) => new Float32Array(d)), at = new Int32Array(8), lp = new Float32Array(8);
  const g = D.map((d) => Math.pow(10, (-3 * d / SR) / rt)), damp = opts.damp || 0.35;
  const n = L.length, outL = new Float32Array(n), outR = new Float32Array(n), x = new Float32Array(8), y = new Float32Array(8);
  for (let i = 0; i < n; i++) {
    const inp = i >= pre ? (L[i - pre] + R[i - pre]) * 0.5 : 0;
    for (let k = 0; k < 8; k++) { const v = lines[k][at[k]]; lp[k] += (1 - damp) * (v - lp[k]); x[k] = lp[k] * g[k]; }
    // Hadamard 8 (fast, normalised)
    for (let k = 0; k < 8; k++) y[k] = x[k];
    for (let h = 1; h < 8; h <<= 1) for (let k = 0; k < 8; k += h << 1) for (let j = k; j < k + h; j++) { const a = y[j], b = y[j + h]; y[j] = a + b; y[j + h] = a - b; }
    for (let k = 0; k < 8; k++) { lines[k][at[k]] = y[k] * 0.35355339 + inp * 0.5; at[k] = (at[k] + 1) % D[k]; }
    outL[i] = L[i] * (1 - wet * 0.5) + (x[0] + x[2] + x[4] + x[6]) * wet;
    outR[i] = R[i] * (1 - wet * 0.5) + (x[1] + x[3] + x[5] + x[7]) * wet;
  }
  return [outL, outR];
}

// ── the arrangement: which instrument plays which part (an arrangement belongs to its piece: music-ancient.js) ──
// arr = { passes?: [pass, ...], gap, tempo, room, tail, seed } or a single pass inline, where
// pass = { parts: [{ instr, tracks?: [i], chs?: [c], gain, pan, oct, delay }], drone?: { instr, key, gain }, beat?: { instr, every (s), accent, gain } }
// A short song is played more than once, a new texture each time, as a singer and players would (Seikilos is 24 s).
function dryPass(sc, pass, n0, rnd) {
  const n = n0, L = new Float32Array(n), R = new Float32Array(n);
  const parts = pass.parts && pass.parts.length ? pass.parts : [{ instr: 'kithara', gain: 1, pan: -0.2 }, { instr: 'aulos', gain: 0.7, pan: 0.25 }];
  for (const p of parts) {
    const bus = new Float32Array(n);
    for (const nt of sc.notes) {
      if (p.tracks && !p.tracks.includes(nt.track)) continue;
      if (p.chs && !p.chs.includes(nt.ch)) continue;
      playNote(bus, p.instr, { t: nt.t + (p.delay || 0), d: nt.d, f: hz(nt.key + 12 * (p.oct || 0)), vel: Math.min(1, nt.vel * nt.vol * 1.25) }, rnd);
    }
    const o = INSTR[p.instr];
    if (o.body) for (const [f, q, db] of o.body) biquad(bus, 'peak', f, q, db);
    if (o.kind === 'aulos') biquad(bus, 'hp', 160, 0.7);
    const g = p.gain != null ? p.gain : 1, gl = g * Math.sqrt(0.5 * (1 - (p.pan || 0))), gr = g * Math.sqrt(0.5 * (1 + (p.pan || 0)));
    for (let i = 0; i < n; i++) { L[i] += bus[i] * gl; R[i] += bus[i] * gr; }
  }
  // the drone: the second pipe of the aulos holds the piece's home note under the whole of it, breathing at the phrases
  if (pass.drone && sc.notes.length) {
    const key = pass.drone.key != null ? pass.drone.key : homeKey(sc.notes) - 12, bus = new Float32Array(n);
    for (const [t0, t1] of phrases(sc.notes)) playNote(bus, pass.drone.instr || 'aulos', { t: t0, d: Math.max(0.3, t1 - t0), f: hz(key), vel: 1 }, rnd);
    biquad(bus, 'lp', 2200, 0.7);
    const g = pass.drone.gain != null ? pass.drone.gain : 0.25;
    for (let i = 0; i < n; i++) { L[i] += bus[i] * g * 0.8; R[i] += bus[i] * g; }
  }
  // a beat (a frame drum, or clappers), for a dance or a procession
  if (pass.beat && sc.dur) {
    const bus = new Float32Array(n), ev = pass.beat.every || 0.8;
    for (let t = 0, k = 0; t < sc.dur; t += ev, k++) playNote(bus, pass.beat.instr || 'tympanon', { t, d: 0.1, f: 100, vel: (k % (pass.beat.accent || 4)) ? 0.45 : 0.85, alt: k % 2 }, rnd);
    const g = pass.beat.gain != null ? pass.beat.gain : 0.6;
    for (let i = 0; i < n; i++) { L[i] += bus[i] * g * 0.9; R[i] += bus[i] * g * 0.7; }
  }
  return [L, R];
}
export function render(midiBytes, arr = {}) {
  const smf = parseSMF(midiBytes), sc = notesOf(smf, { tempo: arr.tempo });
  const passes = arr.passes && arr.passes.length ? arr.passes : [arr];
  const ring = 1.2, gap = arr.gap != null ? arr.gap : 1.0, tail = arr.tail != null ? arr.tail : 2.5;
  const step = Math.ceil((sc.dur + gap) * SR), one = Math.ceil((sc.dur + ring) * SR);
  const n = step * (passes.length - 1) + one + Math.ceil(tail * SR);
  const L = new Float32Array(n), R = new Float32Array(n), rnd = rng(arr.seed || 404);
  passes.forEach((pass, k) => {
    const [pl, pr] = dryPass(sc, pass, one, rnd), off = k * step;
    for (let i = 0; i < one; i++) { L[off + i] += pl[i]; R[off + i] += pr[i]; }
  });
  const [oL, oR] = room(L, R, arr.room || {});
  // level: peak at -1 dBFS through a soft knee (the catalogue's own loudness, roughly)
  let pk = 1e-9; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(oL[i]), Math.abs(oR[i]));
  const k = 0.89 / pk, kn = Math.tanh(1.1);
  for (let i = 0; i < n; i++) { oL[i] = Math.tanh(oL[i] * k * 1.1) / kn; oR[i] = Math.tanh(oR[i] * k * 1.1) / kn; }
  return { L: oL, R: oR, dur: n / SR, notes: sc.notes.length, lyrics: sc.lyrics, score: sc, passDur: sc.dur, passStep: step / SR };
}
// the home note: the most-sounded pitch class's lowest common octave (the mese the melody keeps returning to)
export function homeKey(notes) {
  const w = new Float64Array(12); let lo = 127;
  for (const n of notes) { w[Math.round(n.key) % 12] += n.d; lo = Math.min(lo, Math.round(n.key)); }
  let best = 0; for (let i = 1; i < 12; i++) if (w[i] > w[best]) best = i;
  let k = lo; while (k % 12 !== best) k++; return k;
}
// phrases: runs of notes with no rest longer than 0.6 s
export function phrases(notes) {
  const out = []; let a = null, b = 0;
  for (const n of notes) { if (a === null) { a = n.t; b = n.t + n.d; continue; } if (n.t - b > 0.6) { out.push([a, b]); a = n.t; } b = Math.max(b, n.t + n.d); }
  if (a !== null) out.push([a, b]); return out;
}
// 16-bit PCM WAV of a stereo render
export function wav(L, R) {
  const n = L.length, buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf);
  const w4 = (o, s) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w4(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w4(8, 'WAVE'); w4(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w4(36, 'data'); v.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++, o += 4) { v.setInt16(o, Math.max(-32767, Math.min(32767, L[i] * 32767)), true); v.setInt16(o + 2, Math.max(-32767, Math.min(32767, R[i] * 32767)), true); }
  return buf;
}

// ── the checks (node and the boot gate) ──
// a hand-made SMF: running status after a meta event must not be read as meta; a note held by the pedal ends at pedal-up
export function selfCheck() {
  const f = [];
  const smf = new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, 0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, 30,
    0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20,   // tempo 500000
    0x00, 0x90, 60, 100,                          // C on
    0x00, 0xff, 0x05, 0x02, 0x48, 0x6f,           // lyric "Ho" (a meta event: it must cancel running status)
    0x60, 0x80, 60, 0,                            // C off one beat later (status given again, as it must be)
    0x00, 0x90, 62, 90, 0x60, 62, 0,              // D on, then off by running status (vel 0)
    0x00, 0xff, 0x2f, 0x00]);
  const sc = notesOf(parseSMF(smf));
  if (sc.notes.length !== 2) f.push('mousike: two notes expected, got ' + sc.notes.length);
  else {
    if (Math.abs(sc.notes[0].d - 0.5) > 1e-6) f.push('mousike: the first note should last half a second, ' + sc.notes[0].d);
    if (Math.abs(sc.notes[1].key - 62) > 1e-9 || Math.abs(sc.notes[1].t - 0.5) > 1e-6) f.push('mousike: running status note');
  }
  if (!sc.lyrics.length || sc.lyrics[0].text !== 'Ho') f.push('mousike: the lyric event');
  if (Math.abs(hz(69) - 440) > 1e-9) f.push('mousike: A is 440');
  const r = render(smf, { parts: [{ instr: 'kithara' }], tail: 0.5 });
  let nan = false, pk = 0; for (let i = 0; i < r.L.length; i++) { if (!Number.isFinite(r.L[i])) nan = true; pk = Math.max(pk, Math.abs(r.L[i])); }
  if (nan || pk < 0.2 || pk > 1) f.push('mousike: the kithara render level ' + pk);
  return f;
}
