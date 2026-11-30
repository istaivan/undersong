// music_engine.js — the Undersong, played.
//
// 1. Jason Grace's theme is the intro. It plays once, whole, from its first sample to its last, at unity
//    gain: no fade, no seek, no edit (the jam's rule; the file is only transcoded).
// 2. Douglas's ThatJam2 is the bridge out of it.
// 3. Then the MEDLEY: Douglas's pieces, in random order, each handed to the next at a point the analyzer
//    found where the two belong together (an exit at a phrase end, an entry at a phrase start, matched on
//    chroma, key, loudness and tempo; crossfade two bars long). Meant to sound as if it was always a medley.
// 4. In a stratum, the dealt piece's SECTIONS are the stratum's CHAMBERS, and the music follows the player the
//    way iMUSE followed the dogfight in TIE Fighter: walking into chamber k re-sequences to section k at the next
//    downbeat; a twist chamber jumps straight to the novelty peak; danger jumps to the climax; calm walks back
//    down; picking up a piece's shard pivots the medley to that piece.

const DESKTOP = typeof window !== 'undefined' && !!window.undersongDesktop;
const EXT = DESKTOP ? '.opus' : '.ogg';

class Deck {
  constructor(ctx, out) {
    this.el = new Audio();
    this.el.preload = 'auto';
    this.el.crossOrigin = 'anonymous';
    this.src = ctx.createMediaElementSource(this.el);
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.src.connect(this.gain).connect(out);
    this.track = null;
  }
  load(track) {
    if (this.track !== track) { this.track = track; this.el.src = track.file + EXT; }
    return this;
  }
  async seekPlay(t) {
    const el = this.el;
    if (el.readyState < 1) await new Promise((res) => { const f = () => { el.removeEventListener('loadedmetadata', f); res(); }; el.addEventListener('loadedmetadata', f); setTimeout(res, 4000); });
    try { el.currentTime = Math.max(0, t); } catch { /* seek refused: play from where it is */ }
    try { await el.play(); } catch { /* autoplay refused until a gesture; the next gesture resumes */ }
  }
  stop() { try { this.el.pause(); } catch { /* */ } }
}

export class MusicEngine {
  constructor(map, hud) {
    this.map = map;
    this.hud = hud;
    this.byId = {};
    for (const t of map.tracks) this.byId[t.id] = t;
    this.ctx = null;
    this.mode = 'idle';
    this.region = null;        // the dealt track of the current stratum
    this.wantSection = -1;     // chamber the player stands in
    this.pending = null;       // a scheduled hand-off
    this.muted = false;
    this.musicVol = 0.8;
    this.sfxVol = 0.8;
    this.speechVol = 0.8;
    this.played = [];          // ids in the order heard (avoid quick repeats)
    this.onSection = null;
  }

  /** Create the audio graph; call from a user gesture. */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.musicVol;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.master.connect(this.analyser).connect(this.ctx.destination);
    this.sfx = this.ctx.createGain();
    this.sfx.gain.value = this.sfxVol;
    this.sfx.connect(this.ctx.destination);
    this.speech = this.ctx.createGain();
    this.speech.gain.value = this.speechVol;
    this.speech.connect(this.ctx.destination);
    this.decks = [new Deck(this.ctx, this.master), new Deck(this.ctx, this.master)];
    this.cur = 0;
    this.buf = new Float32Array(this.analyser.fftSize);
    this._tick = this._tick.bind(this);
    setInterval(this._tick, 50);
  }

  get deck() { return this.decks[this.cur]; }
  get other() { return this.decks[1 - this.cur]; }
  now() { return this.deck.el.currentTime || 0; }

  setVolumes(m, s, v) {
    this.musicVol = m; this.sfxVol = s; if (v != null) this.speechVol = v;
    if (this.master) this.master.gain.value = this.muted ? 0 : m;
    if (this.sfx) this.sfx.gain.value = this.muted ? 0 : s;
    if (this.speech) this.speech.gain.value = this.muted ? 0 : this.speechVol;
  }
  setMuted(b) { this.muted = b; this.setVolumes(this.musicVol, this.sfxVol, this.speechVol); }

  level() {
    if (!this.analyser) return 0;
    this.analyser.getFloatTimeDomainData(this.buf);
    let s = 0; for (const v of this.buf) s += v * v;
    return Math.min(1, Math.sqrt(s / this.buf.length) * 4);
  }

  // ---------------------------------------------------------------- the intro: the theme, whole
  playTheme(after) {
    if (!this.ctx) return;
    const th = { ...this.map.theme, sections: [] };
    const d = this.deck.load(th);
    d.gain.gain.cancelScheduledValues(0);
    d.gain.gain.value = 1;
    this.mode = 'theme';
    this.hud && this.hud.nowPlaying({ title: 'Theme', composer: 'Jason Grace', album: 'thatgamejam #02 theme', release: 0, urls: {}, section: '', theme: true });
    const advance = () => {
      d.el.onended = null; d.el.onerror = null;
      if (this.mode !== 'theme') return;
      if (this.skipAfterTheme) {
        this.skipAfterTheme = false;
        this.mode = 'medley';
        this.startMedley();
        after && after();
        return;
      }
      this.mode = 'bridge';
      this.playBridge(after);
    };
    d.el.onended = advance;
    d.el.onerror = advance; // a theme that cannot decode must not trap the game in silence (it is still never cut short by choice)
    d.seekPlay(0);
  }

  playBridge(after) {
    const br = this.map.bridge;
    const d = this.deck.load(br);
    d.gain.gain.value = 1;
    this.mode = 'bridge';
    this._announce(br);
    const advance = () => { d.el.onended = null; d.el.onerror = null; if (this.mode === 'bridge') { this.mode = 'medley'; this.startMedley(); after && after(); } };
    d.el.onended = advance;
    d.el.onerror = advance;
    d.seekPlay(0);
  }

  /** Skip the intro only when the player asks for music to move on AND the theme has finished (it is never cut). */
  themePlaying() { return this.mode === 'theme'; }

  startMedley(first) {
    // if the player already descended during the intro, go home to that stratum's dealt piece
    if (!first && this.region) {
      this._cut(this.region, this._sectionEntry(this.region, Math.max(0, this.wantSection)), 2.5);
      this.mode = 'region';
      return;
    }
    const T = this.map.tracks;
    const tr = first || T[Math.floor(Math.random() * T.length)];
    const e = this._entryFor(tr, 0);
    this._cut(tr, e, 2.5);
    this.mode = this.region ? 'region' : 'medley';
  }

  // ---------------------------------------------------------------- strata
  enterStratum(track, chamber) {
    this.region = track;
    this.wantSection = chamber || 0;
    if (this.mode === 'theme' || this.mode === 'bridge') return;   // the intro is never cut; region starts after
    this._handoffTo(track, this._sectionEntry(track, this.wantSection), 'stratum');
    this.mode = 'region';
  }

  leaveToTown() { this.region = null; this.wantSection = -1; if (this.mode === 'region') this.mode = 'medley'; }

  enterChamber(k, twist) {
    if (!this.region || k === this.wantSection) return;
    this.wantSection = k;
    if (this.mode !== 'region' && this.mode !== 'medley') return;
    const tr = this.region;
    if (twist && tr.twists && tr.twists.length) {
      const t = tr.twists.find((x) => x >= tr.sections[k].t0 - 1 && x <= tr.sections[k].t1) ?? tr.sections[k].t0;
      this._cut(tr, t, 1.2);
    } else {
      this._handoffTo(tr, this._sectionEntry(tr, k), 'chamber');
    }
  }

  event(kind, arg) {
    if (!this.ctx || this.mode === 'theme' || this.mode === 'bridge') return;
    const d = this.deck, tr = d.track;
    if (!tr || !tr.sections) return;
    const si = this._sectionAt(tr, this.now());
    if (kind === 'danger') {
      const c = Math.min(tr.climax || 0, tr.sections.length - 1);
      if (si !== c) this._handoffTo(tr, this._sectionEntry(tr, c), 'danger', 1.5);
    } else if (kind === 'calm') {
      let best = -1, be = 9;
      tr.sections.forEach((s, i) => { if (i !== si && s.e < be) { be = s.e; best = i; } });
      if (best >= 0 && tr.sections[si].e > 0.6) this._handoffTo(tr, this._sectionEntry(tr, best), 'calm');
    } else if (kind === 'shard' && arg && this.byId[arg]) {
      const to = this.byId[arg];
      this._handoffTo(to, this._entryFor(to, 0), 'shard', 2.5);
    } else if (kind === 'victory') {
      const c = Math.min(tr.climax || 0, tr.sections.length - 1);
      this._handoffTo(tr, this._sectionEntry(tr, c), 'victory', 2);
    }
  }

  // ---------------------------------------------------------------- the medley's arithmetic
  _sectionAt(tr, t) {
    const s = tr.sections || [];
    for (let i = 0; i < s.length; i++) if (t >= s[i].t0 && t < s[i].t1) return i;
    return Math.max(0, s.length - 1);
  }

  _sectionEntry(tr, k) {
    const s = tr.sections[Math.min(k, tr.sections.length - 1)];
    const ents = (tr.entries || []).filter((e) => e.sec === k);
    return ents.length ? ents[0].t : s.t0;
  }

  _entryFor(tr, minFrac) {
    const ents = (tr.entries || []).filter((e) => e.t >= tr.dur * (minFrac || 0) && e.t < tr.dur - 20);
    return ents.length ? ents[Math.floor(Math.random() * Math.min(3, ents.length))].t : 0;
  }

  /** The next exit in the current track at or after `t` (phrase end on a downbeat). */
  _nextExit(tr, t, within) {
    const ex = (tr.exits || []).filter((e) => e.t > t + 0.6 && e.t < t + within);
    return ex.length ? ex[0].t : null;
  }

  _handoffTo(to, entryT, why, xf) {
    const d = this.deck;
    const from = d.track;
    const t = this.now();
    if (!from || !from.sections || d.el.paused) { this._cut(to, entryT, xf || 2); return; }
    const exitT = this._nextExit(from, t, why === 'danger' ? 6 : 14);
    const fade = xf || this._xfadeOf(from);
    if (exitT == null) {
      // no phrase end close enough: the next downbeat-ish point (beat grid from tempo)
      const beat = 60 / (from.bpm || 100);
      const nextBar = t + beat * (4 - ((t / beat) % 4));
      this.pending = { at: nextBar, to, entry: entryT, fade, why };
    } else {
      this.pending = { at: exitT, to, entry: entryT, fade, why };
    }
  }

  _xfadeOf(tr) {
    const bar = (60 / (tr.bpm || 100)) * 4;
    return Math.max(2.5, Math.min(6, bar * 2));
  }

  _cut(to, entryT, fade) {
    if (!this.ctx) return;
    const a = this.deck, b = this.other;
    b.load(to);
    const t0 = this.ctx.currentTime;
    const f = Math.max(0.3, fade || 2.5);
    b.gain.gain.cancelScheduledValues(t0);
    b.gain.gain.setValueAtTime(0.0001, t0);
    b.gain.gain.linearRampToValueAtTime(1, t0 + f);
    a.gain.gain.cancelScheduledValues(t0);
    a.gain.gain.setValueAtTime(a.gain.gain.value, t0);
    a.gain.gain.linearRampToValueAtTime(0.0001, t0 + f);
    // the entry point lands at the middle of the crossfade
    b.seekPlay(Math.max(0, entryT - f / 2));
    const old = a;
    setTimeout(() => { if (this.decks[this.cur] !== old) old.stop(); }, f * 1000 + 200);
    this.cur = 1 - this.cur;
    this.pending = null;
    this._announce(to);
    if (to.id) { this.played.push(to.id); if (this.played.length > 40) this.played.shift(); }
  }

  _announce(tr) {
    if (!this.hud) return;
    this.hud.nowPlaying({ title: tr.title, release: tr.release || 0, suffix: tr.suffix || '', album: tr.album || '',
      composer: tr.composer || 'Douglas P. Stoothoff', urls: tr.urls || {}, section: tr.sections && tr.sections[0] ? tr.sections[0].label : '', verse: tr.verse || '' });
  }

  _pickNext(from) {
    const opts = (this.map.medley && this.map.medley[from.id]) || [];
    const fresh = opts.filter((o) => !this.played.slice(-12).includes(o.to));
    const pool = fresh.length ? fresh : opts;
    if (!pool.length) {
      const T = this.map.tracks; const to = T[Math.floor(Math.random() * T.length)];
      return { to, exit: from.dur - 8, entry: this._entryFor(to, 0), xfade: 3 };
    }
    // random order, weighted toward the cheaper hand-offs
    const w = pool.map((o) => 1 / (0.15 + o.cost));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    let k = 0; while (k < pool.length - 1 && (r -= w[k]) > 0) k++;
    const o = pool[k];
    return { to: this.byId[o.to], exit: o.exit, entry: o.entry, xfade: o.xfade || 3 };
  }

  _tick() {
    if (!this.ctx || this.mode === 'theme' || this.mode === 'bridge' || this.mode === 'idle') return;
    const d = this.deck, tr = d.track;
    if (!tr) return;
    if (d.el.error) { this.pending = null; this.startMedley(); return; } // an undecodable/missing file must never stall the medley
    const t = this.now();
    if (this.pending && t >= this.pending.at - this.pending.fade / 2) {
      const p = this.pending; this._cut(p.to, p.entry, p.fade); return;
    }
    if (tr.sections && this.hud) {
      const si = this._sectionAt(tr, t);
      if (si !== this._lastSi) { this._lastSi = si; this.hud.setSection(tr.sections[si].label); this.onSection && this.onSection(tr, si); }
    }
    // keep the medley moving: plan the next piece before this one runs out
    if (!this.pending && tr.dur && t > 0 && (d.el.ended || t > tr.dur - 30)) {
      if (this.mode === 'region' && this.region && tr.id !== this.region.id && this.wantSection >= 0) {
        this._handoffTo(this.region, this._sectionEntry(this.region, this.wantSection), 'home');
      } else {
        const n = this._pickNext(tr);
        if (n.to) this.pending = { at: Math.max(t + 1, Math.min(n.exit, tr.dur - 4)), to: n.to, entry: n.entry, fade: n.xfade, why: 'medley' };
      }
    }
    if (d.el.ended && !this.pending) this.startMedley();
  }

  /**
   * The panel's shuffle. The jam theme is never cut: a press during it is kept, and the
   * next verse begins the moment that theme ends. The bridge and the medley move at once.
   * Returns 'queued', true, or false.
   */
  skip() {
    if (!this.ctx || this.mode === 'idle') return false;
    if (this.mode === 'theme') { this.skipAfterTheme = true; return 'queued'; }
    if (this.mode === 'bridge') {
      const d = this.deck;
      if (d && d.el) { d.el.onended = null; d.el.onerror = null; }
      this.mode = 'medley';
      this.startMedley();
      return true;
    }
    const tr = this.deck.track; if (!tr || !tr.sections) return false;
    const n = this._pickNext(tr);
    if (n.to) this._cut(n.to, n.entry, 2.0);
    return true;
  }

  /** Key (pitch class, mode) of what is sounding now: singing in it is "singing with the Undersong". */
  currentKey() {
    const tr = this.deck && this.deck.track;
    if (!tr || !tr.sections || !tr.sections.length) return null;
    const s = tr.sections[this._sectionAt(tr, this.now())];
    const k = (s.key || tr.key || 'C major').split(' ');
    const PC = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
    return { pc: PC[k[0]] ?? 0, mode: k[1] || 'major' };
  }

  // ---------------------------------------------------------------- synthesized sounds (notes and chimes)
  sing(pc, octave = 4, dur = 0.35, kind = 'voice') {
    if (!this.ctx || this.muted) return;
    const c = this.ctx, t = c.currentTime;
    const f = 440 * Math.pow(2, (pc + 12 * (octave + 1) - 69) / 12);
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter();
    o.type = kind === 'discord' ? 'sawtooth' : 'triangle';
    o2.type = 'sine';
    o.frequency.value = f; o2.frequency.value = f * (kind === 'discord' ? 1.06 : 2.0);
    bp.type = 'bandpass'; bp.frequency.value = kind === 'discord' ? 900 : 1400; bp.Q.value = 1.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(kind === 'discord' ? 0.10 : 0.16, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(bp); o2.connect(bp); bp.connect(g).connect(this.sfx);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  chime(pcs) {
    if (!this.ctx || this.muted) return;
    pcs.forEach((pc, i) => setTimeout(() => this.sing(pc, 5, 0.9, 'voice'), i * 90));
  }

  /**
   * A person's own little noise, pitched from their home note (pcBase) so it teaches attunement:
   * 'warn' sounds the home note then its tritone (grumpy, but the home note is right there to copy),
   * 'sting' is a short soft squeak off that clash, 'calm' answers with the home triad (0, +4, +7, +12).
   * Timbre is by figure: robed hum-chirp, beast bubbly bloop, winged flutter-trill, construct bell-bonk.
   * Always quiet, sine/triangle only, through the sfx gain; at most 3 creatures sound at once.
   */
  creature(pcBase, archetype, mood = 'warn') {
    if (!this.ctx || this.muted || !this.sfx) return;
    this._creatureLive = this._creatureLive || 0;
    if (this._creatureLive >= 3) return;
    const VOICES = {
      robed:     { oct: 4, type: 'triangle', peak: 1.0,  dur: 0.18, gap: 0.13, from: 1.0,  to: 1.025, filter: ['bandpass', 1200, 0.9], partials: [[1, 1], [2, 0.22]] },
      beast:     { oct: 3, type: 'sine',     peak: 1.25, dur: 0.13, gap: 0.10, from: 1.18, to: 0.9,   filter: ['lowpass', 750, 0.7],   partials: [[1, 1], [2, 0.1]] },
      winged:    { oct: 5, type: 'sine',     peak: 0.8,  dur: 0.07, gap: 0.055, from: 1.0, to: 1.015, filter: ['bandpass', 2600, 0.8], partials: [[1, 1], [2, 0.15]], flutter: true },
      construct: { oct: 4, type: 'sine',     peak: 0.9,  dur: 0.1,  gap: 0.09, from: 1.0,  to: 1.0,   filter: ['lowpass', 4200, 0.7],  partials: [[1, 1], [2.76, 0.32], [5.4, 0.1]] },
    };
    const V = VOICES[archetype] || VOICES.robed;
    const PATTERNS = { warn: [0, 6], sting: [6, 1], calm: [0, 4, 7, 12] };
    const pattern = PATTERNS[mood] || PATTERNS.warn;
    const pc = ((Math.round(Number(pcBase) || 0) % 12) + 12) % 12;
    const base = pc + 12 * (V.oct + 1);
    let notes = pattern.map((iv) => base + iv);
    if (V.flutter) notes = notes.flatMap((m) => [m, m + 2, m]);
    const peak = (mood === 'calm' ? 0.075 : mood === 'sting' ? 0.045 : 0.055) * V.peak;
    const dur = V.dur * (mood === 'sting' ? 0.65 : 1);
    const gap = V.gap * (mood === 'sting' ? 0.7 : mood === 'calm' ? 1.25 : 1);
    const c = this.ctx, t0 = c.currentTime;
    const tone = (midi, at) => {
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const fl = c.createBiquadFilter(), g = c.createGain();
      fl.type = V.filter[0]; fl.frequency.value = V.filter[1]; fl.Q.value = V.filter[2];
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      fl.connect(g).connect(this.sfx);
      for (const [mult, amp] of V.partials) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = mult === 1 ? V.type : 'sine';
        o.frequency.setValueAtTime(f * mult * V.from, at);
        if (V.from !== V.to) o.frequency.exponentialRampToValueAtTime(f * mult * V.to, at + dur);
        og.gain.value = amp;
        o.connect(og).connect(fl);
        o.start(at); o.stop(at + dur + 0.03);
      }
    };
    notes.forEach((m, i) => tone(m, t0 + i * gap));
    this._creatureLive++;
    setTimeout(() => { this._creatureLive = Math.max(0, (this._creatureLive || 1) - 1); }, (notes.length * gap + dur) * 1000 + 80);
  }

  // ---------------------------------------------------------------- spoken lines (audio sprites per tongue)
  async speak(voices, tongueId, kind) {
    if (!this.ctx || !voices || !voices.tongues || !voices.tongues[tongueId]) return null;
    const v = voices.tongues[tongueId];
    const lines = v.lines.filter((l) => l.kind === kind);
    if (!lines.length) return null;
    const line = lines[Math.floor(Math.random() * lines.length)];
    try {
      if (!v._buf) {
        const r = await fetch(v.file + EXT);
        v._buf = await this.ctx.decodeAudioData(await r.arrayBuffer());
      }
      const s = this.ctx.createBufferSource();
      s.buffer = v._buf;
      const g = this.ctx.createGain(); g.gain.value = 1.0;
      s.connect(g).connect(this.speech || this.sfx);
      s.start(this.ctx.currentTime, line.start, line.dur);
    } catch { /* voice missing: the subtitle still shows */ }
    return line;
  }
}
