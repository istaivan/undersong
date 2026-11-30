// ui.js — everything drawn flat: the attract deck, the title, the HUD, the menus.
//
// THE COPYRIGHT LINE, "Neumatic Cantillation" (new to this game): the 27 glyphs of "© 2026 Douglas P. Stoothoff"
// are 27 notes on a five-line staff, one per stratum. A lantern-cursor walks them at ThatJam2's tempo and each
// glyph, as it is reached, is sung: it rises to the pitch the bridge's own MIDI melody gives it, rings, and for a
// moment is drawn as the neume it descends from before it settles back into its letter. Glyphs 1-9 ring amber,
// 10-18 verdigris, 19-27 signal magenta, the three Movements. The whole line is transposed by the word the
// Malbolge program prints.

import { VERSION, TITLE, JAM_LINE } from './version.js';
import { strata, MOVEMENTS, CHRONICLE, STORY_PAGES, townName } from './lore.js';
import { tongues, tongue, etymology, protoOf } from './conlang.js';
import { COUNTS } from './content.js';
import { F, SHOPS } from './world.js';
import { NOTE_NAMES, INTERVAL } from './game.js';
import { P, polyglotStatus } from './polyglot.js';
import * as Save from './save.js';
import { LINECOUNT } from './linecount.js';

const VW = 1280, VH = 720;
const NEUME = '"Undersong Neume", Georgia, "Times New Roman", serif';
const BODY = 'Georgia, "Times New Roman", serif';
const COL = { ink: '#0b0a14', amber: '#e8b45a', verd: '#4fb3a3', bone: '#e9e2cf', mag: '#e0408a', dim: '#9d93a8' };
const MOVE_COL = [COL.amber, COL.verd, COL.mag];

// ThatJam2's MIDI top line (onset in beats, MIDI note), the bass filtered out at runtime
const BRIDGE_LINE = [[0.9, 37], [0.92, 65], [0.93, 25], [1.35, 56], [1.73, 61], [1.83, 68], [2.1, 65], [2.52, 67], [2.55, 67], [2.98, 68], [3.36, 65], [3.4, 70], [3.77, 72], [4.04, 73], [4.19, 72], [4.2, 63], [4.67, 70], [5.05, 61], [5.06, 68], [5.54, 67], [5.93, 60], [5.94, 72], [6.08, 70], [6.3, 68], [6.48, 67], [6.7, 58], [6.74, 65], [7.2, 63], [7.67, 61], [8.11, 61], [8.12, 60], [8.49, 68], [8.53, 61], [8.94, 63], [9.37, 67], [9.37, 65], [9.81, 63], [10.17, 39], [10.17, 65], [10.19, 27]];

export const DECK = ['title', 'howto', 'attune', 'story0', 'story1', 'story2', 'story3', 'descent', 'tongues', 'people', 'things', 'verses', 'music', 'scores', 'credits', 'making1', 'making2', 'making3'];

export class UI {
  constructor(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d');
    this.page = 0; this.pageT = 0; this.scroll = 0;
    this.images = {};
    this.copy = '© 2026 Douglas P. Stoothoff';
    const mel = []; let last = -1;
    for (const [b, n] of BRIDGE_LINE) { if (n < 55) continue; if (mel.length && Math.abs(b - last) < 0.1) { mel[mel.length - 1][1] = Math.max(mel[mel.length - 1][1], n); continue; } mel.push([b, n]); last = b; }
    this.melody = mel;
    this.transpose = (parseInt(P.malbolgeWord(), 10) || 27) % 12 - 6;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.floor(window.innerWidth * dpr); this.cv.height = Math.floor(window.innerHeight * dpr);
    this.dpr = dpr;
    this.s = Math.min(this.cv.width / VW, this.cv.height / VH);
    this.ox = (this.cv.width - VW * this.s) / 2; this.oy = (this.cv.height - VH * this.s) / 2;
  }

  async loadImages() {
    const L = (k, src) => new Promise((res) => { const im = new Image(); im.onload = () => { this.images[k] = im; res(); }; im.onerror = res; im.src = src; });
    const jobs = [L('title', 'assets/art/title_backdrop.webp')];
    for (let i = 1; i <= 8; i++) jobs.push(L('plate_0' + i, `assets/art/plate_0${i}.webp`));
    for (const k of ['vork_codex', 'vork_shop', 'vork_win']) jobs.push(L(k, `assets/art/${k}.webp`));
    await Promise.all(jobs);
  }

  releasePointer() { try { document.exitPointerLock(); } catch { /* */ } }

  // ---------------------------------------------------------------- helpers
  virt() { const g = this.g; g.setTransform(this.s, 0, 0, this.s, this.ox, this.oy); }
  screen() { this.g.setTransform(1, 0, 0, 1, 0, 0); }
  text(t, x, y, size, color, align = 'left', font = BODY, alpha = 1) {
    const g = this.g; g.globalAlpha = alpha; g.font = `${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); g.globalAlpha = 1;
  }
  wrap(t, x, y, w, size, color, lh = 1.45, font = BODY) {
    const g = this.g; g.font = `${size}px ${font}`; g.fillStyle = color; g.textAlign = 'left';
    const words = String(t).split(/\s+/); let line = '', yy = y;
    for (const wd of words) { const test = line ? line + ' ' + wd : wd; if (g.measureText(test).width > w && line) { g.fillText(line, x, yy); line = wd; yy += size * lh; } else line = test; }
    if (line) { g.fillText(line, x, yy); yy += size * lh; }
    return yy;
  }
  panel(x, y, w, h, a = 0.82) {
    const g = this.g; g.fillStyle = `rgba(11,10,20,${a})`; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(232,180,90,0.55)'; g.lineWidth = 1.5; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  panelArt(key, x, y, w, h) {
    const im = this.images[key];
    if (!im || !im.width) return;
    const g = this.g, m = 2;
    g.save();
    g.beginPath(); g.rect(x + m, y + m, w - m * 2, h - m * 2); g.clip();
    const s = Math.max((w - m * 2) / im.width, (h - m * 2) / im.height);
    const dw = im.width * s, dh = im.height * s;
    g.drawImage(im, x + m + (w - m * 2 - dw) / 2, y + m + (h - m * 2 - dh) / 2, dw, dh);
    g.fillStyle = 'rgba(11,10,20,0.55)'; g.fillRect(x + m, y + m, w - m * 2, h - m * 2);
    g.restore();
  }
  backdrop(key, dim = 0.55) {
    const g = this.g, im = this.images[key];
    if (im) { const s = Math.max(VW / im.width, VH / im.height); g.drawImage(im, (VW - im.width * s) / 2, (VH - im.height * s) / 2, im.width * s, im.height * s); }
    else {
      const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#0b0a14'); gr.addColorStop(0.55, '#1d1428'); gr.addColorStop(1, '#3a2418'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
      const t = performance.now() / 1000;
      for (let i = 0; i < 60; i++) { const x = (i * 211) % VW, y = VH - ((t * 12 + i * 37) % VH); g.fillStyle = `rgba(232,180,90,${0.15 + (i % 5) * 0.05})`; g.fillRect(x, y, 2, 2); }
    }
    g.fillStyle = `rgba(11,10,20,${dim})`; g.fillRect(0, 0, VW, VH);
  }

  // ---------------------------------------------------------------- the copyright line
  cantillation(cx, y, t) {
    const g = this.g, txt = this.copy, mel = this.melody;
    const size = 15, gap = 1;
    g.font = `${size}px ${NEUME}`;
    const widths = [...txt].map((c) => g.measureText(c).width + gap);
    const total = widths.reduce((a, b) => a + b, 0);
    // a short staff, kept inside the footer band above the music strip
    const staffTop = y - 14, pitch = 4.5;
    g.strokeStyle = 'rgba(233,226,207,0.28)'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const ly = staffTop + i * pitch; g.beginPath(); g.moveTo(cx - total / 2 - 12, ly); g.lineTo(cx + total / 2 + 12, ly); g.stroke(); }
    const bpm = 93.5, beat = 60 / bpm;
    const cycle = mel.length ? (mel[Math.min(mel.length - 1, 26)][0] - mel[0][0] + 4) * beat : 12;
    const phase = (t % cycle);
    let x = cx - total / 2;
    [...txt].forEach((ch, i) => {
      const note = mel[i % mel.length] || [i, 64];
      const onset = (note[0] - mel[0][0]) * beat;
      const since = phase - onset;
      const sung = since >= 0 && since < 1.4;
      const k = sung ? Math.max(0, 1 - since / 1.4) : 0;
      const pitch = note[1] + this.transpose;
      const step = (pitch - 64) * 0.9;                // E4 sits on the bottom line
      const lift = Math.max(-6, Math.min(4, -step * 1.1 * k));
      const mv = Math.floor(i / 9);
      const col = MOVE_COL[Math.min(2, mv)];
      const w = widths[i];
      const gx = x + w / 2, gy = y + lift;
      if (sung && ch !== ' ') {
        g.strokeStyle = col; g.globalAlpha = k * 0.8; g.lineWidth = 1.5;
        g.beginPath(); g.arc(gx, gy - size * 0.28, 2.5 + (1 - k) * 5, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
      }
      if (ch !== ' ') {
        if (sung && since < 0.22) {
          // the neume it came from: a square punctum with a virga stem
          g.fillStyle = col; g.fillRect(gx - 3.5, gy - size * 0.48, 7, 5); g.fillRect(gx + 2, gy - size * 0.48 - 6, 1.5, 8);
        } else {
          g.shadowColor = col; g.shadowBlur = 6 * k;
          this.text(ch, gx, gy, size, k > 0.02 ? mixHex(COL.bone, col, k) : 'rgba(233,226,207,0.82)', 'center', NEUME);
          g.shadowBlur = 0;
        }
      }
      x += w;
    });
    // the lantern-cursor
    const prog = Math.min(1, phase / Math.max(1, cycle - 3 * beat));
    const lx = cx - total / 2 + prog * total;
    const ly = staffTop + pitch * 2;
    const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 8); gr.addColorStop(0, 'rgba(232,180,90,0.92)'); gr.addColorStop(1, 'rgba(232,180,90,0)');
    g.fillStyle = gr; g.fillRect(lx - 8, ly - 8, 16, 16);
  }

  // The amber frame on every splash page but the title. Text scrolls inside it, both ways.
  splashWell() {
    const deckH = VH - 136;
    return { x: 78, y: 58, w: VW - 156, h: deckH - 16 };
  }

  wheelSplash(e) {
    if (DECK[this.page] === 'title') return false;
    const well = this.splashWell();
    const rect = this.cv.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    const px = (e.clientX - rect.left) * (this.cv.width / rect.width);
    const py = (e.clientY - rect.top) * (this.cv.height / rect.height);
    const vx = (px - this.ox) / this.s;
    const vy = (py - this.oy) / this.s;
    if (vx < well.x || vy < well.y || vx > well.x + well.w || vy > well.y + well.h) return false;
    const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? well.h : 1;
    const dy = (e.deltaY || 0) * scale;
    if (!dy) return false;
    this.scroll = Math.max(0, Math.min(900, (this.scroll || 0) + dy));
    this.hold = true;
    return true;
  }

  // ---------------------------------------------------------------- the attract deck
  drawSplash(game, dt) {
    const g = this.g; this.screen(); g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.fillStyle = COL.ink; g.fillRect(0, 0, this.cv.width, this.cv.height);
    this.virt();
    this.pageT += dt;
    this.scroll = Math.max(0, Math.min(900, this.scroll || 0));
    const pg = DECK[this.page];
    const t = performance.now() / 1000;
    if (pg === 'title') return this.drawTitle(game, t);
    this.backdrop(pg.startsWith('story') ? STORY_PAGES[+pg.slice(5)].plate : pg === 'descent' ? 'plate_05' : pg === 'tongues' ? 'plate_03' : pg === 'music' ? 'plate_08' : pg.startsWith('making') ? 'plate_02' : 'title', 0.72);
    const deckH = VH - 136;
    this.panel(70, 50, VW - 140, deckH, 0.8);
    const well = this.splashWell();
    const fn = this['page_' + pg.replace(/\d+$/, '')];
    g.save(); g.beginPath(); g.rect(well.x, well.y, well.w, well.h); g.clip();
    if (fn) fn.call(this, game, pg, t);
    g.restore();
    g.strokeStyle = 'rgba(232,180,90,0.55)'; g.lineWidth = 1.5; g.strokeRect(70.5, 50.5, VW - 141, deckH - 1);
    this.text(`${this.page + 1} / ${DECK.length}  ·  X next page  ·  Z previous  ·  wheel or ↑ ↓ scroll  ·  SPACE begin a descent  ·  J continue a saved journey`, VW / 2, VH - 62, 13, COL.bone, 'center');
  }

  next() { this.page = (this.page + 1) % DECK.length; this.pageT = 0; this.scroll = 0; this.hold = false; }
  prev() { this.page = (this.page + DECK.length - 1) % DECK.length; this.pageT = 0; this.scroll = 0; this.hold = false; }

  drawTitle(game, t) {
    const g = this.g;
    this.backdrop('title', 0.35);
    g.shadowColor = COL.amber; g.shadowBlur = 28;
    this.text(TITLE.toUpperCase(), VW / 2, 250, 112, COL.bone, 'center', NEUME);
    g.shadowBlur = 0;
    this.text('a descent through the birth of every tongue', VW / 2, 300, 24, COL.amber, 'center', BODY);
    const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
    if (!game.music.ctx) {
      this.text('press any key to wake the Undersong', VW / 2, 420, 22, COL.bone, 'center', BODY, blink);
      this.text('SPACE begin a descent · J continue a saved journey · X read on', VW / 2, 452, 18, COL.amber, 'center', BODY);
    } else {
      this.text('SPACE  begin a new descent', VW / 2, 410, 24, COL.bone, 'center', BODY, blink);
      this.text('J  continue a saved journey        X  turn the page', VW / 2, 446, 18, COL.dim, 'center');
    }
    this.text(JAM_LINE, VW / 2, VH - 140, 15, COL.dim, 'center');
    this.text('v' + VERSION, VW / 2, VH - 104, 18, COL.amber, 'center', NEUME);
    this.cantillation(VW / 2, VH - 70, t);
  }

  page_story(game, pg) {
    const sp = STORY_PAGES[+pg.slice(5)];
    this.text(sp.title, 110, 112, 40, COL.amber, 'left', NEUME);
    let y = 160 - this.scroll;
    for (const bi of sp.beats) {
      const b = CHRONICLE[bi];
      this.text(b.age, 110, y, 20, COL.verd, 'left', NEUME); y += 30;
      y = this.wrap(b.text, 110, y, VW - 260, 21, COL.bone) + 14;
    }
  }

  page_descent() {
    this.text('The Descent', 110, 112, 40, COL.amber, 'left', NEUME);
    this.text('The order never changes. What lies inside each stratum is new every time.', 110, 146, 17, COL.dim);
    const S = strata();
    this.text(`The Town: ${townName()} · eight shops · the stair down`, 110, 182, 18, COL.bone);
    const colW = 360;
    S.forEach((s, i) => {
      const col = Math.floor(i / 9), row = i % 9;
      const x = 110 + col * colW, y = 220 + row * 42 - this.scroll;
      const c = MOVE_COL[s.movement - 1];
      if (row === 0) this.text(`Movement ${['I', 'II', 'III'][col]} · ${MOVEMENTS[col].name}`, x, y - 4 - 18, 15, c, 'left', NEUME);
      this.text(`${String(s.depth).padStart(2, ' ')}  ${s.name}`, x, y + 14, 19, COL.bone, 'left', NEUME);
      this.text(s.lieutenant ? `${tongue(s.tongue).id} · ${s.lieutenant.title}` : `${tongue(s.tongue).id} · ${tongue(s.tongue).era}`, x + 30, y + 32, 13, s.lieutenant ? COL.mag : COL.dim);
    });
  }

  page_tongues() {
    this.text('The Tongues', 110, 112, 40, COL.amber, 'left', NEUME);
    let y = 150 - this.scroll;
    y = this.wrap('Every tongue below was made from its parent by changes in its sounds, in order. Deeper strata keep older forms. Here is one word, light, on its way up from the First Choir:', 110, y, VW - 260, 19, COL.bone);
    for (const id of ['lenno', 'osve', 'pakai']) {
      const steps = etymology(protoOf('light'), id).map((s) => `${s.form} (${s.tongue})`).join('  →  ');
      y = this.wrap(steps, 130, y + 6, VW - 280, 18, COL.verd, 1.4, NEUME) + 4;
    }
    y += 14;
    for (const t of tongues()) {
      this.text(`${t.id}`, 110, y, 18, COL.amber, 'left', NEUME);
      this.text(`${t.era}${t.parent ? ', from ' + t.parent : ''} · ${t.character}`, 220, y, 15, COL.bone); y += 26;
    }
    this.text('the Hush · not a tongue but its flattening: every vowel the same', 110, y + 6, 15, COL.mag);
  }

  page_howto() {
    this.text('How to Play', 110, 112, 40, COL.amber, 'left', NEUME);
    let y = 152 - this.scroll;
    const head = (t) => { this.text(t, 110, y, 21, COL.verd, 'left', NEUME); y += 10; };
    const step = (n, t) => { this.text(n, 110, y, 17, COL.amber, 'left', NEUME); y = this.wrap(t, 140, y, VW - 290, 17, COL.bone, 1.36) + 4; };
    const para = (t, c = COL.bone) => { y = this.wrap(t, 110, y, VW - 260, 17, c, 1.36) + 6; };
    para('You are a Lantern-Cantor, come down through 27 strata of old tongues to calm the muted and loosen the Hush at the bottom. Nobody is hurt along the way — you sing people back into tune. This page is your first minute; the next (X) teaches singing itself. ↑ and ↓ scroll these pages.');
    head('Your first minute');
    step('1', 'Wake it, then begin. On the title, press any key once so the sound can start. SPACE (or Enter) begins a new descent. J opens saved journeys instead — leave it for your second visit.');
    step('2', 'You begin safe, in the town square. Click the view once to take the mouse and look with it. W A S D walk (W forward, A and D sideways, S back; left Shift hurries). The arrow keys work too: up and down walk, left and right turn. Esc or P pauses and gives the mouse back; click the view to look again.');
    step('3', 'Learn the edges of the screen. Top left: your place, then Resonance and Breath, food, lamp, rank and coin. Top right: a little map — the amber dot is you, and amber marks are stairs and cadence doors. Bottom centre: the note wheel and six verse boxes. Messages gather at lower left, and a prompt at the centre tells you whenever F will do something where you stand.');
    step('4', 'Be sociable, and pick things up by walking over them. Stand close to a friendly person and press F: menders mend you, lamplighters fill your lamp, listeners name the key, and everyone has something to say. You already carry food, lamp oil and a scroll of return, so your 120 coin can wait.');
    step('5', 'Meet your first muted person calmly. Face them, press SPACE to sing, and read the words that float up — they tell you how close your note was. Q steps your note down a semitone, E steps it up. That is enough to begin; the next page turns it into counting.');
    step('6', 'Go down. The stair down stands by the fountain (follow the amber mark on the little map). Stand on it and press F. Your journey saves itself at every stair. A stair up is F the same way, and coming home to town mends you as you walk.');
    head('The way down, in one breath');
    para('Each stratum is a chain of chambers, and the music changes as you cross from one to the next. Calm who you can, mind your lamp and your dinner, and find the stair down in the last chamber. On strata 9, 18 and 26 a cadence door seals the way until its keeper, a lieutenant of the Hush, is calmed — then the door opens and the stair carries you on (F at the door works too). On stratum 27 the Hush itself holds the last cadence: calm it, and the descent is done.');
    head('Errands written on the rock');
    para('Some strata tell you a task in plain words the moment you arrive, or when you talk and then leave. A duty roster with your name already on it. A serenade that is short of fruit. A famous cup that must stay empty. A society that counts three correct leavings. A locker that will only file a memory in order. Do what the words ask. When it is finished they name the reward: lunch, breath, a tincture, a scroll, renown.');
    head('The music band');
    para('On these pages the band lies along the bottom. In the descent it sits at the lower left, and its mark folds it small. It names the verse now playing. Shuffle steps to another verse. Three sliders set Music, SFX and Speech. Six seals open that same verse on a listening service. X and Z still turn these pages.');
    head('Every key, at a glance');
    const rows = [
      ['W A S D', 'walk; left Shift hurries'], ['Arrow keys', 'up/down walk, left/right turn'], ['Mouse', 'look, after a click on the view'], ['Q · E · wheel', 'your note, a semitone at a time'], ['Space · click', 'sing one note, the way you face'], ['1 – 6', 'sing the verse in that box'],
      ['F', 'talk · doors · stairs · bells'], ['Tab or I', 'your pack'], ['M', 'map of this stratum'], ['K', 'Codex of tongues'], ['Esc or P', 'pause; saves are made there'], ['X · Z · ↑ ↓', 'turn these pages; scroll them'],
    ];
    rows.forEach(([k, v], i) => { const x = 110 + (i < 6 ? 0 : 540), yy = y + (i % 6) * 27; this.text(k, x, yy, 16, COL.amber, 'left', NEUME); this.text(v, x + 150, yy, 16, COL.bone); });
    y += 6 * 27 + 8;
    para('Turn to the next page (X) before your first descent if you can: Attunement teaches singing by numbers, and how to stay alive down there.', COL.verd);
  }

  page_attune() {
    this.text('Attunement', 110, 112, 40, COL.amber, 'left', NEUME);
    let y = 152 - this.scroll;
    const head = (t) => { this.text(t, 110, y, 21, COL.verd, 'left', NEUME); y += 9; };
    const step = (n, t) => { this.text(n, 110, y, 16, COL.amber, 'left', NEUME); y = this.wrap(t, 140, y, VW - 290, 16, COL.bone, 1.34) + 3; };
    const para = (t, c = COL.bone) => { y = this.wrap(t, 110, y, VW - 260, 16, c, 1.34) + 5; };
    const row = (k, t) => { this.text(k, 110, y, 16, COL.amber, 'left', NEUME); y = this.wrap(t, 252, y, VW - 402, 16, COL.bone, 1.34) + 3; };
    para('Nobody here is hurt. The hostile people of the strata are muted — out of tune with their own tongue — and each kind has a home note. Your notes lower their discord, little or much by the interval; at none they are calm, and go home as light.');
    head('Singing, by numbers');
    step('1', 'Face them, with a clear line. Your note flies where the centre circle points, and walls stop notes — yours and theirs. Keep some distance: their notes spend your Resonance. Sidestep, and keep rock between you.');
    step('2', 'Choose your note. The wheel at bottom centre is the twelve notes: the big amber dot is yours (you start on G), its name sits in the middle, and teal dots are in the key the Undersong is in right now — named just underneath. Q steps down a semitone, E steps up, and the mouse wheel steps too.');
    step('3', 'Sing. SPACE sings one note the way you face; a left click does the same once the mouse is taken. Plain notes cost no Breath, only a short pause, so trying notes is free. Sing at a friendly person and nothing happens — only the muted can be calmed.');
    step('4', 'Read what floats up. After a hit, words rise from them: Consonant carried furthest, then Warm, then Uneasy, then Clashing. The interval name after it is the distance from their home note up to the note you sang. “With the song” means your note was in the current key, so it carried further still.');
    step('5', 'Count your way home. The intervals are numbered in semitones: unison 0 · minor second 1 · second 2 · minor third 3 · third 4 · fourth 5 · tritone 6 · fifth 7 · minor sixth 8 · sixth 9 · minor seventh 10 · seventh 11. So if the words say “fifth”, you sang 7 semitones above their home note: tap Q seven times (or E five times — fewer taps) and your next note is a unison, the strongest there is. Everyone of the same kind shares a home note, so a note learned once is learned for the kind.');
    step('6', 'Keep singing until they settle. Every hit lowers discord; a consonant interval lowers it a great deal, a tritone almost not at all (the chart below). At none they are calmed: renown for you, sometimes something left behind where they stood, and one more voice back in tune. If you need time to count, a calming bell rung with F stops everyone near to listen for a while.');
    step('7', 'Verses are stronger songs, on keys 1 to 6, in the six boxes at bottom centre. You begin with two; verse-books and echo friends teach more, each filling the first empty box. A verse costs Breath (listed in your pack) and rests while its box is shaded. Each does something different — try new ones somewhere safe. Right-click sings verse 1.');
    head('How far each interval carries (longest first)');
    const order = [0, 7, 5, 9, 4, 3, 8, 10, 2, 11, 1, 6];
    const y0 = y;
    order.forEach((iv, i) => {
      const c = P.consonance(iv) / 1000;
      const x = 130 + (i % 6) * 170, yy = y0 + Math.floor(i / 6) * 56;
      this.g.fillStyle = mixHex('#40203a', COL.amber, c); this.g.fillRect(x, yy, 150 * c, 10);
      this.text(INTERVAL[iv], x, yy + 30, 15, COL.bone);
    });
    y = y0 + 102;
    para('A listener (F) names the key of the stratum; a pitch-pipe of the key, used from your pack, finds the key of the moment.', COL.verd);
    head('Staying alive');
    row('Resonance', 'The first bar, top left — this is you. Discordant notes and hunger spend it; vestments blunt the notes. Mend it in town, at wells, with F at menders or Home, and with tinctures and verses. At none, your verse ends.');
    row('Breath', 'The green bar. It is spent only by verses (keys 1–6), never by plain SPACE notes, and it comes back on its own. Short of breath? Sing plain notes and wait.');
    row('Lamp', '“Lamp bright · low · out” under the bars. Oil burns only below town; out means seeing only at your feet — mind floor glyphs, which mostly do no kindness. Use oil from your pack, or ask a lamplighter with F.');
    row('Food', '“Food fed · hungry · faint” beside the lamp. It drains only below town; empty slowly spends Resonance. Eat from your pack before faint, and buy food in town.');
    row('Pack · Tab', 'Tab (or I) opens it. Arrow keys and Enter, or the letter beside a thing, will eat it, fill the lamp, drink it, read it, wear it or learn from it; some things are only named truly once used. Your starting scroll of return is an emergency stair: it takes you home to town (and, used in town, back to your deepest stratum).');
    row('Map · Codex', 'M opens the big map: amber stairs and doors, pale explored floor. On the little map, magenta is muted, green friendly. K opens the Codex of kinds met and shards carried. M, K or Esc closes either.');
    row('Shops', 'Eight ring the square. Stand on a door, press F. Arrows choose; Enter, Space or the number buys; Tab swaps to selling (a third); F or Esc leaves. General Store: food and oil. Lampwright: oil and lanterns. Tincture-House: tinctures. Scriptorium: scrolls and verse-books. No. 8, Home, rests you full and saves.');
    row('Pause & saves', 'Esc or P pauses. There, S saves and returns you; Q saves and rests at the title; Esc, P or Enter just returns. Stairs and Home save by themselves. Later: J on the title, arrows or 1–8, Enter.');
    row('One journey', 'Kindly meant: saves are for stepping away, not undoing. If Resonance runs out, that journey is erased — no loading it back. Lamp out, belly empty, bar low? Go up. Home is nearer than the bottom.');
    para('When in doubt: face them, sing, read the words, count Q or E back to their home note — and keep lamp and belly fed between stairs.', COL.verd);
  }

  page_people() {
    this.text('The People', 110, 112, 40, COL.amber, 'left', NEUME);
    let y = this.wrap(`${COUNTS.hostile} kinds of muted people and ${COUNTS.friendly} kinds of friendly people live in the strata, each named in its own tongue. Where they stand and how they move comes from the music of their chamber, read the way old stories already read music:`, 110, 160, VW - 260, 19, COL.bone);
    const rows = [['siren', 'a sweet song across water', 'lures you to the pools'], ['the Neck', 'a fiddle by the millrace', 'dances in and out'], ['Pan', 'reed pipes, then panic', 'circles'],
      ['the Wild Hunt', 'horns in the storm', 'charges'], ['the sidhe', 'the endless reel', 'swarms'], ['the banshee', 'the keen before a loss', 'keeps its distance'],
      ['the Erlking', 'a whispered night song', 'waits in ambush'], ['the dragon', 'the drum under the mountain', 'guards its hall'], ['the nightingale', 'the song that outlasts clockwork', 'flits'],
      ['the selkie', 'a lament from the shore', 'drifts'], ['the Piper', 'the tune all must follow', 'herds'], ['the golem', 'the hammer of a made thing', 'marches']];
    rows.forEach(([a, b, c], i) => { const yy = y + 16 + i * 30 - this.scroll; this.text(a, 130, yy, 17, COL.amber, 'left', NEUME); this.text(b, 330, yy, 16, COL.bone); this.text(c, 760, yy, 16, COL.verd); });
  }

  page_things() {
    this.text('Things and Places', 110, 112, 40, COL.amber, 'left', NEUME);
    let y = this.wrap(`${COUNTS.objects} kinds of objects: instruments that carry your voice, vestments that ward it, lanterns and oil, food, tinctures and verse-scrolls whose names you learn by using them, rings, amulets, tuning forks, bell-staffs, pitch-pipes, verse-books, and a shard for every piece of the Undersong. A fork, a bell-staff or a pitch-pipe throws a verse from your hand — a bolt of tone, a hush, a chart, a mend — and never a wound. What you wear changes the song: an instrument adds voice, a vestment blunts the notes that come back. ${COUNTS.environments} kinds of place: wells that mend you, echo stones that show the stratum, calming bells, pools, roots and frost, signal vents, and 18 glyphs on the floor that your lamp has to find.`, 110, 160, VW - 260, 19, COL.bone);
    y += 10;
    this.text('The town\'s eight shops', 110, y + 10, 22, COL.verd, 'left', NEUME);
    SHOPS.forEach((s, i) => this.text(`${s.n}. ${s.name}`, 130 + (i % 4) * 260, y + 50 + Math.floor(i / 4) * 32, 18, COL.bone));
  }

  page_verses(game) {
    this.text('Verses', 110, 112, 40, COL.amber, 'left', NEUME);
    let y = this.wrap(`Every one of the ${COUNTS.verses} pieces in the Undersong left a verse in the rock. A verse's power comes from its piece's loudest section, its breath cost from its tempo, its reach from how bright it sounds.`, 110, 160, VW - 260, 19, COL.bone);
    const V = game.C.verses;
    for (let i = 0; i < 24; i++) { const v = V[i]; const yy = y + 20 + Math.floor(i / 3) * 32 - this.scroll; this.text(`${v.name}`, 130 + (i % 3) * 340, yy, 17, COL.amber, 'left', NEUME); this.text(v.title, 130 + (i % 3) * 340 + 150, yy, 14, COL.dim); }
  }

  page_music(game) {
    this.text('The Undersong', 110, 112, 40, COL.amber, 'left', NEUME);
    const n = game.map.tracks.length;
    let y = this.wrap(`The intro is the theme by Jason Grace, heard whole. The bridge is Douglas P. Stoothoff's ThatJam2. After that, ${n} of Douglas's own instrumentals, from the first releases through the end of the album Octa, play in a different order every time, each handing off to the next at a moment where the two belong together.`, 110, 160, VW - 260, 19, COL.bone);
    y = this.wrap('Each stratum is dealt one piece. Its sections are the stratum\'s chambers, in order; walk into a chamber and the music moves to that chamber\'s part. Some chambers hold the piece\'s sharpest turn, and something happens there. The music band names the verse, and Shuffle steps to another. Its sliders are Music, SFX and Speech. Six seals open that verse on a listening service. On these pages the band lies along the bottom; in the descent it sits at the lower left and folds small.', 110, y + 12, VW - 260, 19, COL.verd);
  }

  page_scores(game) {
    this.text('The Hall of Echoes', 110, 112, 40, COL.amber, 'left', NEUME);
    this.text(game && game.scoreArm ? 'press Y to clear every echo, any other key to keep them' : 'R  clear the Hall (asks once more)', 110, 140, 14, game && game.scoreArm ? COL.mag : COL.dim);
    const s = Save.scores();
    if (!s.length) this.text('No echoes yet. Yours could be the first.', 130, 180, 20, COL.dim);
    s.forEach((e, i) => { const y = 180 + i * 40; this.text(`${i + 1}.`, 130, y, 20, COL.amber); this.text(e.initials || '???', 180, y, 22, COL.bone, 'left', NEUME); this.text(String(e.score), 300, y, 20, COL.bone); this.text(`${e.name || ''} · stratum ${e.depth}${e.won ? ' · carried the last cadence' : ''}`, 420, y, 16, COL.dim); });
  }

  page_making(game, pg) {
    const k = +pg.slice(6);
    this.text(k === 1 ? 'How This Was Made' : k === 2 ? 'How This Was Made: languages and tools' : 'How This Was Made: AI use and the jam rules', 110, 112, k === 1 ? 40 : 30, COL.amber, 'left', NEUME);
    const st = polyglotStatus();
    const L = {
      1: [
        'Design, direction and every piece of music except the theme: Douglas P. Stoothoff. Theme: Jason Grace (the jam\'s theme track, played whole and unmodified; only transcoded to Ogg Vorbis for the browser and Opus for the Windows build).',
        `The soundtrack is ${game.map.tracks.length} of Douglas's instrumentals from his first releases through the end of Octa, leaving out the few based on other people's properties. Each piece was measured by polyasset's new aesthetic analyzer, written for this game: tempo, key, sections, climax, sharp turns, hand-off points, a genre and mood reading, and a folklore reading, cross-checked against the aubio analysis tools and against a corpus model of composed melodies.`,
        'Those measurements build the game: a stratum\'s chambers are its piece\'s sections; the people of each chamber stand and behave by that section\'s folklore reading; verses, objects, people and places each read the music in their own shuffled order. The story was read out of the catalogue\'s own titles, in release order.',
        'The world: 27 strata of 198 by 66 cells, the size of Angband\'s levels, eight times the area of Life of Rixlor. 549 kinds of hostile and 549 kinds of friendly people, as many as the monsters in the first public Angband; more kinds of objects (515) and places than it had. Its road to winning, and BOSS\'s lieutenants, gave the shape of the descent.',
      ],
      2: [
        'The game is JavaScript in the browser with Three.js (MIT) drawing the 3D view. Eleven other languages each do one job beside a JavaScript twin that gives the same answer:',
        'C carves the rock of each chamber. Zig makes every random choice. Hand-written WebAssembly text decides how far a note calms someone. Rust works out what your lamp can see. AssemblyScript lays the paths the people walk. TinyGo picks the syllables of every invented name. D bakes the table of intervals at compile time. Grain sets the shopkeepers\' prices. Odin moves the motes of sung light. C++ cuts each stratum into chambers from its piece\'s sections. A generated Malbolge program prints the word that transposes the copyright line.',
        `Live in this build: ${Object.entries(st.live).map(([j, l]) => l + ' (' + j + ')').join(', ') || 'the JavaScript twins (the compiled modules load after the title)'}.`,
        'Pictures: vork, a headless 3D renderer, rendered the title, the plates and the turntable figures from scenes we wrote; polyasset generated the tileable wall textures and the Undersong Neume typeface from stroke drawings. Voices: eSpeak NG, a rule-based speech synthesizer, speaks the invented words, then each tongue gets its own digital treatment.',
      ],
      3: [
        'AI USE. This game contains AI-generated content. The program code (the game, its tools and the eleven-language modules), the in-game writing (story, descriptions, the English glosses of invented speech), the invented languages\' rules, the scene descriptions that vork rendered, the typeface\'s stroke drawings and the music measurements were produced by Claude, Anthropic\'s AI model, working in Claude Code at Douglas P. Stoothoff\'s direction during the jam.',
        'Not AI: all music is human-composed and human-performed (Jason Grace\'s theme; Douglas P. Stoothoff\'s pieces). No AI image generator, AI voice model or AI music model was used. Images are 3D renders and procedural textures; voices are a rule-based synthesizer; music analysis is measurement, not generation.',
        'THE JAM\'S RULES. Made new for thatgamejam #02 during the jam. English is the default language. A Windows build ships beside the web build. The theme track is used whole and unmodified, only inside this entry, credited to Jason Grace. No violence: no one is wounded or killed; hostile people are calmed by song and go home. No political content, no personal attacks, nothing about real-world religions. Third-party software: Three.js (MIT) in the game; aubio (GPL-3), eSpeak NG (GPL-3), vork (its preview licence), ffmpeg and Electron used to build it; none of their code is copied into the game.',
      ],
    }[k];
    let y = 160 - this.scroll;
    for (const para of L) y = this.wrap(para, 110, y, VW - 260, 17, COL.bone, 1.42) + 12;
    if (k === 3) {
      y += 8;
      this.text(`Line count: Undersong v${LINECOUNT.version}`, 110, y, 20, COL.amber, 'left', NEUME); y += 30;
      for (const [lang, lines, files] of LINECOUNT.rows) { this.text(lang, 130, y, 15, COL.bone); this.text(String(lines), 430, y, 15, COL.bone, 'right'); this.text(files + (files === 1 ? ' file' : ' files'), 470, y, 14, COL.dim); y += 22; }
      this.text(`HAND-WRITTEN CODE ${LINECOUNT.code} lines · JSON data ${LINECOUNT.json} · Markdown docs ${LINECOUNT.docs} · GRAND TOTAL ${LINECOUNT.total} lines in ${LINECOUNT.totalFiles} files`, 110, y + 6, 15, COL.verd);
    }
  }

  page_credits() {
    this.text('Credits', 110, 112, 40, COL.amber, 'left', NEUME);
    const rows = [['Design, direction, music', 'Douglas P. Stoothoff'], ['Theme music', 'Jason Grace (thatgamejam #02 theme)'], ['Jam', 'thatgamejam #02, hosted by thatgamecompany'],
      ['Code, writing, tools', 'Claude (Anthropic), directed by Douglas P. Stoothoff'], ['3D', 'Three.js (MIT)'], ['Version', 'v' + VERSION]];
    rows.forEach(([a, b], i) => { this.text(a, 130, 180 + i * 46, 19, COL.amber); this.text(b, 480, 180 + i * 46, 19, COL.bone); });
    this.text('© 2026 Douglas P. Stoothoff. Original work for this jam.', 130, 520, 18, COL.dim);
  }

  // ---------------------------------------------------------------- in play
  drawHUD(game, project) {
    const g = this.g; this.screen(); g.clearRect(0, 0, this.cv.width, this.cv.height);
    if (game.state === 'splash') return;
    const p = game.player, L = game.level; if (!p || !L) return;
    this.virt();
    if (p.hurtT > 0) { p.hurtT -= 1 / 60; g.fillStyle = `rgba(224,64,138,${p.hurtT * 0.5})`; g.fillRect(0, 0, VW, VH); }
    // header
    const S = L.stratum;
    const head = L.town ? `The Town · ${townName()}` : `Stratum ${p.depth} · ${S.name} · ${S.movementName}`;
    this.text(head, 24, 34, 22, COL.bone, 'left', NEUME);
    if (!L.town) this.text(`${tongue(S.tongue).era} · chamber ${game.chamberK + 1} of ${L.chambers.length}${L.chambers[game.chamberK]?.room ? ' · ' + L.chambers[game.chamberK].room : ''}`, 24, 56, 14, COL.dim);
    // bars
    const bar = (x, y, w, v, max, col, label) => { g.fillStyle = 'rgba(11,10,20,0.7)'; g.fillRect(x, y, w, 12); g.fillStyle = col; g.fillRect(x, y, Math.max(0, w * v / max), 12); g.strokeStyle = 'rgba(233,226,207,0.3)'; g.strokeRect(x, y, w, 12); this.text(`${label} ${Math.ceil(v)}/${max}`, x + w + 8, y + 11, 13, COL.bone); };
    bar(24, 70, 200, p.res, p.resMax, '#d8805a', 'Resonance');
    bar(24, 88, 200, p.breath, p.breathMax, COL.verd, 'Breath');
    this.text(`Food ${p.food > 2000 ? 'fed' : p.food > 500 ? 'hungry' : 'faint'} · Lamp ${p.fuel > 1000 ? 'bright' : p.fuel > 0 ? 'low' : 'out'} · Rank ${p.level} · Renown ${p.renown} · Coin ${p.coin} · Shards ${game.run.shards.length}`, 24, 120, 13, COL.dim);
    const fx = Object.entries(p.fx).filter(([, v]) => v > 0).map(([k]) => k).join(' · ');
    if (fx) this.text(fx, 24, 138, 13, COL.amber);
    // note wheel
    const k = game.music.currentKey();
    const cx = VW / 2, cy = VH - 70;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2, r = 34, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const inK = game.inKey(i);
      g.fillStyle = i === p.note ? COL.amber : inK ? 'rgba(79,179,163,0.8)' : 'rgba(233,226,207,0.25)';
      g.beginPath(); g.arc(x, y, i === p.note ? 6 : 3.5, 0, 7); g.fill();
    }
    this.text(NOTE_NAMES[p.note], cx, cy + 7, 20, game.inKey(p.note) ? COL.verd : COL.bone, 'center', NEUME);
    this.text(k ? `the song: ${NOTE_NAMES[k.pc]} ${k.mode}` : '', cx, cy + 56, 12, COL.dim, 'center');
    // verse slots
    for (let i = 0; i < 6; i++) {
      const id = p.slots[i], x = cx + 70 + i * 74, y = VH - 98;
      g.fillStyle = 'rgba(11,10,20,0.72)'; g.fillRect(x, y, 68, 54); g.strokeStyle = 'rgba(232,180,90,0.4)'; g.strokeRect(x, y, 68, 54);
      this.text(String(i + 1), x + 6, y + 14, 12, COL.dim);
      if (id) { const V = game.C.byId[id]; const cd = p.cool[id] > 0 ? p.cool[id] / V.cool : 0; this.text(V.name.slice(0, 9), x + 34, y + 30, 13, cd ? COL.dim : COL.bone, 'center', NEUME); this.text(V.title.split(' ').pop(), x + 34, y + 46, 10, COL.dim, 'center'); if (cd) { g.fillStyle = 'rgba(11,10,20,0.6)'; g.fillRect(x, y + 54 * (1 - cd), 68, 54 * cd); } }
    }
    // crosshair
    g.strokeStyle = 'rgba(233,226,207,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.arc(VW / 2, VH / 2, 6, 0, 7); g.stroke();
    // messages
    const now = performance.now();
    const ms = game.messages.slice(-6);
    ms.forEach((m, i) => {
      const age = (now - m.t) / 1000; const a = Math.max(0, Math.min(1, 9 - age));
      const col = { warn: '#f0a080', good: '#f0d890', voice: '#bfe8df', magic: '#d8c0ff', place: COL.amber }[m.kind] || COL.bone;
      this.text(m.text, 24, VH - 170 + i * 22, 15, col, 'left', BODY, a);
    });
    // floaters
    for (const f of game.floaters) { f.t -= 1 / 60; const s = project(f.x, f.y, 2.2 + (1.2 - f.t) * 0.5); if (s) this.text(f.text, (s.x - this.ox) / this.s, (s.y - this.oy) / this.s, 15, COL.amber, 'center', BODY, Math.max(0, f.t)); }
    game.floaters = game.floaters.filter((f) => f.t > 0);
    // minimap
    this.minimap(game, VW - 230, 18, 210, L.town ? 150 : 72);
    // prompts
    const f = L.feat[Math.floor(p.y) * L.W + Math.floor(p.x)];
    const prompt = f === F.STAIR_DOWN ? 'F  take the stair down' : f === F.STAIR_UP ? 'F  climb back up' : f === F.SHOP ? 'F  enter the shop' : f === F.BELL ? 'F  ring the calming bell' : f === F.CADENCE ? (L.lieutenantCalmed ? 'F  pass the cadence door' : 'the cadence door is sealed') : '';
    if (prompt) { g.fillStyle = 'rgba(11,10,20,0.75)'; const pw = g.measureText(prompt).width; g.font = `18px ${NEUME}`; const w2 = g.measureText(prompt).width + 24; g.fillRect(VW / 2 - w2 / 2, VH / 2 + 42, w2, 28); this.text(prompt, VW / 2, VH / 2 + 62, 18, COL.amber, 'center', NEUME); }
    if (game.state === 'shop') this.drawShop(game);
    if (game.state === 'pack') this.drawPack(game);
    if (game.state === 'map') this.drawMap(game);
    if (game.state === 'codex') this.drawCodex(game);
    if (game.state === 'paused') this.drawPause(game);
    if (game.state === 'dead' || game.state === 'win') this.drawEnd(game);
    if (game.state === 'initials') this.drawInitials(game);
  }

  minimap(game, x, y, w, h) {
    const g = this.g, L = game.level, p = game.player;
    g.fillStyle = 'rgba(11,10,20,0.7)'; g.fillRect(x, y, w, h);
    const sx = w / L.W, sy = h / L.H;
    for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) {
      const idx = j * L.W + i; if (!L.explored[idx] || L.grid[idx]) continue;
      const f = L.feat[idx];
      g.fillStyle = f === F.STAIR_DOWN || f === F.CADENCE ? COL.amber : f === F.POOL ? '#2c6a74' : 'rgba(233,226,207,0.35)';
      g.fillRect(x + i * sx, y + j * sy, Math.ceil(sx), Math.ceil(sy));
    }
    for (const q of L.people) { if (q.calmed) continue; const vis = game.vis && game.vis[Math.floor(q.y) * L.W + Math.floor(q.x)]; if (!vis && !q.seen) continue; g.fillStyle = q.friendly ? COL.verd : COL.mag; g.fillRect(x + q.x * sx - 1.5, y + q.y * sy - 1.5, 3, 3); }
    g.fillStyle = COL.amber; g.beginPath(); g.arc(x + p.x * sx, y + p.y * sy, 3, 0, 7); g.fill();
    g.strokeStyle = 'rgba(232,180,90,0.5)'; g.strokeRect(x, y, w, h);
  }

  drawShop(game) {
    const sh = game.shop, p = game.player;
    this.panel(260, 90, 760, 540, 0.93);
    this.panelArt('vork_shop', 260, 90, 760, 540);
    this.text(sh.s.name, 290, 132, 30, COL.amber, 'left', NEUME);
    this.text(`${sh.mode === 'buy' ? 'Buying' : 'Selling'} · you have ${p.coin} coin · Tab to ${sh.mode === 'buy' ? 'sell' : 'buy'} · Enter or a number to trade · F or Esc to leave`, 290, 158, 14, COL.dim);
    const list = sh.mode === 'buy' ? sh.stock : p.inv.map((i) => i.obj);
    list.forEach((o, i) => {
      const y = 196 + i * 30; if (y > 610) return;
      if (i === sh.sel) { this.g.fillStyle = 'rgba(232,180,90,0.15)'; this.g.fillRect(280, y - 20, 720, 28); }
      this.text(`${(i + 1) % 10}`, 290, y, 15, COL.dim);
      this.text(sh.mode === 'buy' ? o.name : game.label(o), 320, y, 17, COL.bone);
      this.text(`${game.priceOf(o, sh.mode === 'sell')} coin`, 980, y, 16, COL.amber, 'right');
    });
  }

  drawPack(game) {
    const p = game.player;
    this.panel(200, 70, 880, 580, 0.93);
    this.text('Your pack', 230, 112, 30, COL.amber, 'left', NEUME);
    this.text('a letter or ↑↓ Enter to use, wear or read · Tab to close', 230, 136, 14, COL.dim);
    p.inv.forEach((it, i) => { const y = 170 + i * 22; if (i === game.packSel) { this.g.fillStyle = 'rgba(232,180,90,0.15)'; this.g.fillRect(220, y - 16, 520, 21); } this.text(`${String.fromCharCode(97 + i)})  ${game.label(it.obj)}${it.n > 1 ? ' ×' + it.n : ''}${it.charges != null ? ' (' + it.charges + ')' : ''}`, 230, y, 15, COL.bone); });
    const e = p.equip; let y = 170;
    this.text('Worn and carried', 770, y - 4, 18, COL.verd, 'left', NEUME); y += 24;
    for (const [k, v] of Object.entries(e)) { this.text(`${k}: ${v ? v.name : '—'}`, 770, y, 14, COL.bone); y += 20; }
    y += 10; this.text(`voice ${game.voice} · ward ${game.ward} · reach ${game.range} · lamp ${game.light.toFixed(1)}`, 770, y, 14, COL.amber); y += 30;
    this.text('Verses known', 770, y, 18, COL.verd, 'left', NEUME); y += 22;
    p.verses.slice(0, 14).forEach((id) => { const V = game.C.byId[id]; this.text(`${V.name} · ${V.title} · ${V.cost} breath`, 770, y, 13, COL.bone); y += 18; });
  }

  drawMap(game) {
    this.panel(40, 40, VW - 80, VH - 80, 0.95);
    const maxW = VW - 120, maxH = VH - 170;
    const s = Math.min(maxW / game.level.W, maxH / game.level.H);
    this.minimap(game, 60 + (maxW - game.level.W * s) / 2, 80, game.level.W * s, game.level.H * s);
    this.text('bright dot: you · amber: stair or cadence door · pale: explored floor · M to close', VW / 2, VH - 56, 15, COL.dim, 'center');
  }

  drawCodex(game) {
    this.panel(120, 60, VW - 240, VH - 120, 0.95);
    this.panelArt('vork_codex', 120, 60, VW - 240, VH - 120);
    this.text('The Codex of Tongues', 150, 104, 30, COL.amber, 'left', NEUME);
    let y = 140;
    const r = game.run;
    y = this.wrap(`People met or calmed: ${Object.keys(r.seenKinds).length} of ${COUNTS.hostile + COUNTS.friendly} kinds. Shards carried: ${r.shards.length} of ${game.map.tracks.length}. Objects known by name: ${Object.keys(r.known).length}.`, 150, y, VW - 320, 16, COL.bone) + 8;
    for (const m of ['song', 'stair', 'lamp', 'silence']) {
      const steps = etymology(protoOf(m), game.level.town ? 'common' : game.level.stratum.tongue).map((s) => s.form).join(' → ');
      y = this.wrap(`${m}: ${steps}`, 150, y, VW - 320, 16, COL.verd, 1.4, NEUME) + 2;
    }
    this.text('K to close', VW / 2, VH - 76, 15, COL.dim, 'center');
  }

  drawPause(game) {
    this.panel(420, 220, 440, 260, 0.95);
    this.text('Paused', VW / 2, 270, 34, COL.amber, 'center', NEUME);
    this.text('Esc / P / Enter  return to the descent', VW / 2, 320, 18, COL.bone, 'center');
    this.text('S  save this journey', VW / 2, 352, 18, COL.bone, 'center');
    this.text('Q  save and rest at the title (continue later with J)', VW / 2, 384, 18, COL.bone, 'center');
    this.text(game.run.file >= 0 ? `journey: ${game.run.name} · file ${game.run.file + 1}` : `journey: ${game.run.name} · no free file (unsaved)`, VW / 2, 440, 14, COL.dim, 'center');
  }

  endFilm() {
    if (this.$film) return this.$film;
    const v = document.createElement('video');
    v.playsInline = true;
    v.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:4;background:#0b0a14;display:none';
    this.cv.parentElement.appendChild(v);
    this.$film = v;
    return v;
  }

  playEnding() {
    if (this._ending) return;
    this._ending = 'film';
    const v = this.endFilm();
    const cuts = ['assets/art/win_cut.mp4', 'assets/art/credits_roll.mp4'];
    let i = 0;
    const next = () => {
      if (i >= cuts.length) { v.pause(); v.style.display = 'none'; v.removeAttribute('src'); this._ending = 'done'; return; }
      v.src = cuts[i++];
      v.style.display = 'block';
      const go = v.play();
      if (go && go.catch) go.catch(() => next());
    };
    v.onended = next;
    v.onerror = next;
    next();
  }

  drawEnd(game) {
    const f = game.final; const win = game.state === 'win';
    if (win && this._ending !== 'done') this.playEnding();
    if (win && this._ending === 'film') {
      this.screen(); this.g.clearRect(0, 0, this.cv.width, this.cv.height);
      return;
    }
    this.backdrop(win ? 'plate_08' : 'plate_07', 0.6);
    this.panel(240, 90, 800, 540, 0.88);
    this.panelArt('vork_win', 240, 90, 800, 540);
    this.text(win ? 'The Last Cadence' : 'Your verse ends', VW / 2, 150, 44, COL.amber, 'center', NEUME);
    let y = this.wrap(win ? 'The Hush lets go of the chord, and the Undersong resolves. Somewhere far above, every tongue takes a breath it has been holding since the Breaking.' : 'Your resonance is spent. The lamp goes on without you; someone else will carry it down.', 300, 200, 680, 18, COL.bone);
    const parts = f.parts || {};
    const rows = [['voice', parts.voice], ['depth', parts.depth], ['coin', parts.coin], ['shards', parts.shards], ['calmed', parts.calmed]];
    if (win) rows.push(['last cadence', parts.cadence]);
    rows.forEach(([name, n]) => { y += 26; this.text(name, 420, y, 16, COL.dim); this.text(String(n || 0), 860, y, 16, COL.bone, 'right'); });
    y += 34;
    this.text(`${f.name}  ·  rank ${f.level}  ·  stratum ${f.depth}  ·  ${f.score}`, VW / 2, y, 22, COL.verd, 'center');
    this.text(Save.qualifies(f.score) ? 'Enter: carve your initials in the Hall of Echoes' : 'Enter: return to the title', VW / 2, y + 40, 18, COL.amber, 'center');
  }

  drawInitials(game) {
    this.panel(360, 240, 560, 240, 0.95);
    this.text('The Hall of Echoes', VW / 2, 290, 30, COL.amber, 'center', NEUME);
    const s = (game.initials || '').padEnd(3, '_');
    this.text(s.split('').join(' '), VW / 2, 370, 56, COL.bone, 'center', NEUME);
    this.text('type three letters or digits, then Enter · Esc to skip', VW / 2, 430, 16, COL.dim, 'center');
  }

  drawFiles(game) {
    const g = this.g; this.screen(); g.clearRect(0, 0, this.cv.width, this.cv.height); g.fillStyle = COL.ink; g.fillRect(0, 0, this.cv.width, this.cv.height);
    this.virt(); this.backdrop('plate_07', 0.7);
    this.panel(220, 80, 840, 560, 0.92);
    this.text('Saved Journeys', VW / 2, 132, 34, COL.amber, 'center', NEUME);
    const files = Save.list();
    files.forEach((f, i) => {
      const y = 190 + i * 52;
      if (i === game.fileSel) { g.fillStyle = 'rgba(232,180,90,0.15)'; g.fillRect(240, y - 30, 800, 44); }
      this.text(`${i + 1}`, 270, y, 22, COL.amber, 'left', NEUME);
      this.text(f ? `${f.name} · rank ${f.level} · stratum ${f.depth}` : '— empty —', 320, y, 20, f ? COL.bone : COL.dim);
      if (f) this.text(new Date(f.when).toLocaleString(), 1020, y, 13, COL.dim, 'right');
    });
    this.text(game.fileArm ? 'press Y to erase this journey, any other key to keep it' : game.fileMsg || '↑↓ choose · Enter continue · Delete erase · Esc back', VW / 2, 612, 15, game.fileArm || game.fileMsg ? COL.mag : COL.dim, 'center');
  }
}

function mixHex(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = ((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k, gg = ((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k, bl = (pa & 255) * (1 - k) + (pb & 255) * k;
  return `rgb(${r | 0},${gg | 0},${bl | 0})`;
}
