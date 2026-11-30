// musichud.js -- Undersong v0.50: the music display, a cantor's lectern tablet (lower-left corner).
// Each piece is shown as a "verse of the Undersong": title in Undersong Neume, catalogue number in Roman
// numerals (+ Greek suffix), the section rubric, a 4-line chant staff that pulses with the music, mute,
// music/SFX volume, "next verse", collapse, and six listening seals (real links).
// ES module, no dependencies, injects its own CSS. It plays no audio: the music engine drives it.
//
//   import { MusicHUD } from './musichud.js';
//   const hud = new MusicHUD({ root: document.body, fallbackUrls: {spotify, soundcloud, tidal, amazon, apple, bandcamp} });
//   hud.nowPlaying({ title, release, suffix, album, composer, urls, section, verse });
//   hud.setSection('B'); hud.level(0.42);
//   hud.onMute(cb(muted)); hud.onVolume(cb(music01, sfx01)); hud.onSkip(cb);
//   hud.setMuted(b); hud.setVolumes(m, s); hud.setCollapsed(b); hud.show(); hud.hide();
//
// Input contract: only the panel takes pointer events (no full-screen overlay); pointer and key events
// that start in the panel do not reach the game, except Escape, which blurs the panel and passes on.
// Setters never fire the on* callbacks (no feedback loops); the callbacks fire on user action only.

export const NEUME_FONT = 'Undersong Neume';

const FONT_DIR = 'assets/fonts/';          // relative to the page, lowercase, forward slashes (itch is case-sensitive)
const STYLE_ID = 'ushud-style';

const SERVICES = [
  { key: 'spotify', name: 'Spotify', glyph: 'S', fill: '#4fb3a3', ink: '#0b0a14' },
  { key: 'soundcloud', name: 'SoundCloud', glyph: 'Sc', fill: '#e8b45a', ink: '#0b0a14' },
  { key: 'tidal', name: 'TIDAL', glyph: 'T', fill: '#0b0a14', ink: '#e9e2cf', ring: '#e9e2cf' },
  { key: 'amazon', name: 'Amazon Music', glyph: 'a', fill: '#e9e2cf', ink: '#0b0a14' },
  { key: 'apple', name: 'Apple Music', glyph: null, fill: '#e0408a', ink: '#0b0a14' },   // drawn: a podatus
  { key: 'bandcamp', name: 'Bandcamp', glyph: 'b', fill: '#4fb3a3', ink: '#0b0a14', ring: '#e8b45a' },
];

const GREEK = { A: 'α', B: 'β', G: 'γ', D: 'δ', E: 'ε' };

export function toRoman(n) {
  n = Math.floor(Number(n));
  if (!(n > 0)) return '';
  if (n > 3999) return String(n);
  const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of t) while (n >= v) { s += r; n -= v; }
  return s;
}

export function greekSuffix(sfx) {
  if (!sfx) return '';
  const k = String(sfx).trim().toUpperCase();
  return GREEK[k] || k;
}

const CSS = `
@font-face{font-family:'Undersong Neume';src:url('${FONT_DIR}undersong-neume.woff2') format('woff2'),url('${FONT_DIR}undersong-neume.ttf') format('truetype');font-display:swap;}
.ushud{--ink:#0b0a14;--amber:#e8b45a;--verd:#4fb3a3;--bone:#e9e2cf;--hush:#e0408a;
  position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:30;
  pointer-events:none;color:var(--bone);font:12px/1.35 Georgia,'Times New Roman',serif;-webkit-font-smoothing:antialiased;}
.ushud[hidden]{display:none!important}
.ushud *,.ushud *::before,.ushud *::after{box-sizing:border-box}
.ushud-panel{pointer-events:auto;position:relative;width:min(340px,calc(100vw - 24px));padding:11px 13px 12px;border-radius:2px;
  background:radial-gradient(140% 90% at 0% 0%,rgba(232,180,90,.12),transparent 58%),
             radial-gradient(90% 70% at 100% 100%,rgba(79,179,163,.07),transparent 60%),
             linear-gradient(180deg,rgba(23,19,40,.94),rgba(11,10,20,.95));
  border:1px solid rgba(232,180,90,.55);
  box-shadow:inset 0 0 0 3px rgba(11,10,20,.9),inset 0 0 0 4px rgba(232,180,90,.18),0 10px 30px rgba(0,0,0,.55);}
.ushud-panel::before,.ushud-panel::after{content:'';position:absolute;width:7px;height:7px;background:var(--amber);transform:rotate(45deg);pointer-events:none}
.ushud-panel::before{top:-4px;left:-4px}
.ushud-panel::after{bottom:-4px;right:-4px}
.ushud-head{display:flex;align-items:center;gap:9px;min-width:0}
.ushud-rubric{flex:none;width:30px;height:30px;display:grid;place-items:center;font:22px/1 'Undersong Neume',Georgia,serif;color:var(--amber);
  border:1px solid rgba(232,180,90,.65);background:linear-gradient(180deg,rgba(232,180,90,.16),rgba(232,180,90,.04));padding-top:2px}
.ushud-rubric.is-flash{animation:ushud-flash .7s ease-out}
@keyframes ushud-flash{0%{background:rgba(232,180,90,.55);color:var(--ink)}100%{}}
.ushud-headtext{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.ushud-cat{font:13px/1.15 'Undersong Neume',Georgia,serif;letter-spacing:.07em;color:var(--amber);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ushud-cat .ushud-neume{color:var(--verd);letter-spacing:0;margin-right:5px}
.ushud-sect{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(233,226,207,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ushud-title{font:18px/1.22 'Undersong Neume',Georgia,serif;color:var(--bone);margin:8px 0 0;letter-spacing:.01em;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.ushud-title.is-ink{animation:ushud-ink .9s ease-out}
@keyframes ushud-ink{0%{opacity:0;filter:blur(3px);transform:translateY(2px)}100%{opacity:1;filter:none;transform:none}}
.ushud-verse{font:14px/1.25 'Undersong Neume',Georgia,serif;color:var(--verd);margin-top:1px}
.ushud-verse:empty{display:none}
.ushud-meta{font-style:italic;color:rgba(233,226,207,.72);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ushud-meta:empty{display:none}
.ushud-staff{display:block;width:100%;height:42px;margin:8px 0 7px}
.ushud-ctrl{display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:9px;align-items:end}
.ushud-btn{appearance:none;-webkit-appearance:none;width:30px;height:30px;padding:0;margin:0;display:grid;place-items:center;cursor:pointer;
  border:1px solid rgba(232,180,90,.5);border-radius:2px;background:rgba(11,10,20,.55);color:var(--bone)}
.ushud-btn:hover{border-color:var(--amber);color:var(--amber)}
.ushud-btn svg{width:18px;height:18px;display:block}
.ushud-btn[aria-pressed="true"]{color:var(--hush);border-color:rgba(224,64,138,.7)}
.ushud-small{width:24px;height:24px;flex:none}
.ushud-small svg{width:12px;height:12px}
.ushud-range{display:flex;flex-direction:column;gap:3px;min-width:0;font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:rgba(233,226,207,.62)}
.ushud-range input{-webkit-appearance:none;appearance:none;width:100%;height:16px;margin:0;background:transparent;cursor:pointer}
.ushud-range input::-webkit-slider-runnable-track{height:2px;background:linear-gradient(90deg,var(--verd) var(--p,70%),rgba(233,226,207,.22) var(--p,70%))}
.ushud-range input::-moz-range-track{height:2px;background:rgba(233,226,207,.22)}
.ushud-range input::-moz-range-progress{height:2px;background:var(--verd)}
.ushud-range input::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;margin-top:-4.5px;background:var(--amber);transform:rotate(45deg);border:0;border-radius:0}
.ushud-range input::-moz-range-thumb{width:10px;height:10px;background:var(--amber);transform:rotate(45deg);border:0;border-radius:0}
.ushud-seals{display:flex;justify-content:space-between;gap:4px;margin-top:11px;padding-top:9px;border-top:1px solid rgba(232,180,90,.2)}
.ushud-seal{display:block;width:36px;height:36px;border-radius:50%;text-decoration:none;transition:transform .15s ease,filter .15s ease;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}
.ushud-seal svg{width:36px;height:36px;display:block}
.ushud-seal:hover{transform:translateY(-1px) rotate(-6deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.7)) brightness(1.08)}
.ushud-seal[aria-disabled="true"]{opacity:.28;pointer-events:none}
.ushud-seal.is-fallback svg{opacity:.82}
.ushud :focus{outline:none}
.ushud :focus-visible{outline:2px solid var(--amber);outline-offset:2px}
.ushud-seal:focus-visible{outline-offset:1px;border-radius:50%}
.ushud-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.ushud.is-collapsed .ushud-body{display:none}
.ushud.is-collapsed .ushud-panel{width:auto;max-width:min(340px,calc(100vw - 24px));padding:7px 9px}
.ushud.is-collapsed .ushud-title{margin:0;font-size:15px;-webkit-line-clamp:1;max-width:180px}
.ushud.is-collapsed .ushud-sect{display:none}
.ushud-titlewrap{min-width:0}
.ushud.is-collapsed .ushud-head{gap:7px}
.ushud.is-collapsed .ushud-titlewrap{order:2;flex:1}
.ushud.is-collapsed .ushud-headtext{flex:none}
.ushud.is-collapsed .ushud-toggle{order:3}
/* Splash/title: one 28px band flush with the bottom edge. On a 720-tall view it occupies y 692–720; the deck nav baseline is y 658. */
.ushud.is-splash{left:50%;right:auto;transform:translateX(-50%);bottom:0}
.ushud.is-splash .ushud-panel::before,.ushud.is-splash .ushud-panel::after{width:5px;height:5px}
.ushud.is-splash .ushud-panel::before{top:2px;left:3px}
.ushud.is-splash .ushud-panel::after{bottom:2px;right:3px}
.ushud.is-splash:not(.is-collapsed) .ushud-panel{
  width:min(620px,92vw);height:28px;padding:2px 8px;overflow:hidden;
  display:grid;grid-template-columns:16px minmax(0,.7fr) minmax(0,1fr) 56px 28px 16px minmax(108px,1.35fr) auto;
  grid-template-rows:22px;column-gap:5px;align-items:center;
  box-shadow:inset 0 0 0 1px rgba(11,10,20,.9),inset 0 0 0 2px rgba(232,180,90,.22)}
.ushud.is-splash:not(.is-collapsed) .ushud-head,
.ushud.is-splash:not(.is-collapsed) .ushud-body{display:contents}
.ushud.is-splash:not(.is-collapsed) .ushud-rubric{grid-area:1/1;width:16px;height:16px;font-size:12px;padding-top:0}
.ushud.is-splash:not(.is-collapsed) .ushud-headtext{grid-area:1/2;min-width:0}
.ushud.is-splash:not(.is-collapsed) .ushud-cat{font-size:11px;line-height:16px}
.ushud.is-splash:not(.is-collapsed) .ushud-sect{display:none}
.ushud.is-splash:not(.is-collapsed) .ushud-titlewrap{grid-area:1/3;min-width:0}
.ushud.is-splash:not(.is-collapsed) .ushud-title{margin:0;font-size:12px;line-height:16px;-webkit-line-clamp:1}
.ushud.is-splash:not(.is-collapsed) .ushud-verse,
.ushud.is-splash:not(.is-collapsed) .ushud-meta{display:none}
.ushud.is-splash:not(.is-collapsed) .ushud-staff{grid-area:1/4;width:100%;height:16px;min-width:0;min-height:0;margin:0}
.ushud.is-splash:not(.is-collapsed) .ushud-next{grid-area:1/5;width:22px;height:22px}
.ushud-next.is-asked{color:var(--ink);background:var(--amber)}
.ushud-next.is-queued{color:var(--ink);background:var(--verd)}
.ushud.is-splash:not(.is-collapsed) .ushud-toggle{grid-area:1/6}
.ushud.is-splash:not(.is-collapsed) .ushud-ctrl{grid-area:1/7;display:flex;flex-direction:row;align-items:center;gap:4px;min-width:0}
.ushud.is-splash:not(.is-collapsed) .ushud-btn,
.ushud.is-splash:not(.is-collapsed) .ushud-small{width:16px;height:16px}
.ushud.is-splash:not(.is-collapsed) .ushud-next{width:22px;height:22px}
.ushud.is-splash:not(.is-collapsed) .ushud-btn svg,
.ushud.is-splash:not(.is-collapsed) .ushud-small svg{width:11px;height:11px}
.ushud.is-splash:not(.is-collapsed) .ushud-range{flex:1 1 0;flex-direction:row;align-items:center;gap:2px;min-width:0;font-size:8px;letter-spacing:.04em;white-space:nowrap}
.ushud.is-splash:not(.is-collapsed) .ushud-range input{width:100%;max-width:44px;height:12px;min-width:0}
.ushud.is-splash:not(.is-collapsed) .ushud-range input::-webkit-slider-thumb{width:8px;height:8px;margin-top:-3px}
.ushud.is-splash:not(.is-collapsed) .ushud-range input::-moz-range-thumb{width:8px;height:8px}
.ushud.is-splash:not(.is-collapsed) .ushud-seals{grid-area:1/8;margin:0;padding:0;border:0;gap:2px;justify-content:flex-end;min-width:0}
.ushud.is-splash:not(.is-collapsed) .ushud-seal,
.ushud.is-splash:not(.is-collapsed) .ushud-seal svg{width:14px;height:14px}
@media (prefers-reduced-motion: reduce){
  .ushud-title.is-ink,.ushud-rubric.is-flash{animation:none}
  .ushud-seal,.ushud-seal:hover{transition:none;transform:none}
}
`;

const SVGNS = 'http://www.w3.org/2000/svg';

const ICONS = {
  // a punctum sounding (speaker-like: square head + open sound arcs)
  sound: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="7" width="5" height="6" fill="currentColor"/><path d="M7.5 7 L12 3.5 V16.5 L7.5 13Z" fill="currentColor"/><path d="M14.2 7.2c1 .8 1.5 1.7 1.5 2.8s-.5 2-1.5 2.8M16.2 5.2c1.6 1.3 2.4 2.9 2.4 4.8s-.8 3.5-2.4 4.8" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  // the Hush: a flat monotone line through the speaker
  hushed: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="7" width="5" height="6" fill="currentColor"/><path d="M7.5 7 L12 3.5 V16.5 L7.5 13Z" fill="currentColor"/><path d="M13.5 10 H19" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>',
  // custos: the chant sign at a line's end that shows the next note -> "next verse"
  next: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="10" width="6" height="6" fill="currentColor"/><path d="M9 13 L13.5 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/><path d="M14 9 L18 12.5 L14 16Z" fill="currentColor"/></svg>',
  collapse: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6 H10" stroke="currentColor" stroke-width="1.8"/></svg>',
  expand: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6 H10 M6 2 V10" stroke="currentColor" stroke-width="1.8"/></svg>',
};

function sealPath() {          // a wax seal: 14 soft lobes around a circle, as one SVG path (computed once)
  const n = 14, cx = 18, cy = 18, r0 = 15.2, amp = 1.3, pts = [];
  for (let i = 0; i <= n * 8; i++) {
    const a = (i / (n * 8)) * Math.PI * 2;
    const r = r0 + amp * Math.cos(a * n);
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return 'M' + pts.join(' L') + 'Z';
}
const SEAL_D = sealPath();

function sealSVG(s) {
  const g = s.glyph == null
    // Apple Music: a podatus (two stacked puncta joined by a stem) -- a neume, not a logo
    ? `<rect x="11.5" y="18.5" width="6" height="6" fill="${s.ink}"/><rect x="17.5" y="10.5" width="6" height="6" fill="${s.ink}"/><rect x="21.6" y="12" width="1.9" height="12.5" fill="${s.ink}"/>`
    : `<text x="18" y="${s.glyph.length > 1 ? 22.6 : 23.6}" text-anchor="middle" font-family="'Undersong Neume',Georgia,serif" font-size="${s.glyph.length > 1 ? 13 : 17}" fill="${s.ink}">${s.glyph}</text>`;
  return `<svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">
<path d="${SEAL_D}" fill="${s.fill}"/>
<circle cx="18" cy="18" r="11.6" fill="none" stroke="${s.ring || 'rgba(11,10,20,.35)'}" stroke-width="${s.ring ? 0.9 : 1.1}" ${s.ring ? 'opacity=".55"' : ''}/>
<path d="M8.5 11.5 A11.8 11.8 0 0 1 16 6.6" stroke="rgba(233,226,207,.4)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
${g}</svg>`;
}

function el(tag, cls, attrs) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}

const clamp01 = (v) => (v > 1 ? 1 : v > 0 ? v : 0);

export class MusicHUD {
  constructor(opts = {}) {
    this.root = opts.root || document.body;
    this.fallbackUrls = Object.assign({}, opts.fallbackUrls || {});
    this._cbMute = []; this._cbVol = []; this._cbSkip = [];
    this._muted = false; this._music = 0.8; this._sfx = 0.8; this._speech = 0.8;
    this._level = 0; this._smooth = 0; this._collapsed = !!opts.collapsed; this._visible = true;
    this._urls = {}; this._notes = []; this._spawnT = 0; this._walk = 2; this._seed = 1;
    this._raf = 0; this._last = 0; this._staticT = 0;
    this._rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    this._injectCSS(opts.fontBase);
    this._build();
    this._wireInput();
    this.setVolumes(this._music, this._sfx);
    this.setCollapsed(this._collapsed);
    this._onVis = () => this._syncLoop();
    document.addEventListener('visibilitychange', this._onVis);
    if (this._rm) {
      this._onRM = () => this._syncLoop();
      if (this._rm.addEventListener) this._rm.addEventListener('change', this._onRM);
      else if (this._rm.addListener) this._rm.addListener(this._onRM);
    }
    this._resize();
    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);
    if (document.fonts && document.fonts.load) document.fonts.load(`18px "${NEUME_FONT}"`).catch(() => {});
    this._syncLoop();
  }

  // ------------------------------------------------------------------ public API
  nowPlaying(t = {}) {
    const title = t.title || 'Untitled verse';
    const num = toRoman(t.release);
    const sfx = greekSuffix(t.suffix);
    this.$cat.innerHTML = '';
    const neu = el('span', 'ushud-neume', { 'aria-hidden': 'true' });
    neu.textContent = '';               // the do-clef neume from Undersong Neume's private use area
    this.$cat.append(neu, document.createTextNode(['Verse', num, sfx].filter(Boolean).join(' ')));
    this.$cat.title = num ? `Catalogue ${t.release}${t.suffix ? String(t.suffix).toUpperCase() : ''}` : '';
    this.$title.textContent = title;
    this.$title.title = title;
    this.$verse.textContent = t.verse ? `“${t.verse}”` : '';
    const meta = [t.album, t.composer].filter(Boolean).join(' · ');
    this.$meta.textContent = meta;
    this.$meta.title = meta;
    this._urls = Object.assign({}, t.urls || {});
    this._theme = !!t.theme;
    this._updateSeals(title);
    if (t.section != null) this.setSection(t.section, true);
    this.$live.textContent = `Now playing: ${title}${num ? ', verse ' + num : ''}${t.composer ? ', by ' + t.composer : ''}.`;
    if (!this._reduced()) {
      this.$title.classList.remove('is-ink'); void this.$title.offsetWidth; this.$title.classList.add('is-ink');
    }
    if (this.$next) { this.$next.classList.remove('is-asked', 'is-queued'); this.$next.title = 'Shuffle: next verse'; }
    this._notes.length = 0;
    this._drawStatic();
  }

  setSection(letter, quiet) {
    const s = letter == null ? '' : String(letter).trim().slice(0, 2).toUpperCase();
    if (s === this._section) return;
    this._section = s;
    this.$rubric.textContent = s || '·';
    this.$sect.textContent = s ? `Section ${s}` : '';
    this.$rubric.setAttribute('aria-label', s ? `Section ${s}` : 'No section');
    if (!quiet && !this._reduced()) {
      this.$rubric.classList.remove('is-flash'); void this.$rubric.offsetWidth; this.$rubric.classList.add('is-flash');
    }
  }

  level(v) {
    this._level = clamp01(+v || 0);
    if (this._reduced() && this._visible && !this._collapsed) {
      const now = performance.now();
      if (now - this._staticT > 250) { this._staticT = now; this._drawStatic(); }
    }
  }

  onMute(cb) { return this._sub(this._cbMute, cb); }
  onVolume(cb) { return this._sub(this._cbVol, cb); }
  onSkip(cb) { return this._sub(this._cbSkip, cb); }

  /** A shuffle press always shows. 'queued' means the opening verse plays through, then the next one. */
  noteSkip(result) {
    if (!this.$next) return;
    this.$next.classList.remove('is-asked', 'is-queued');
    void this.$next.offsetWidth;
    if (result === 'queued') {
      this.$next.classList.add('is-queued');
      this.$next.title = 'Heard. This verse plays through, then the next.';
    } else if (result) {
      this.$next.classList.add('is-asked');
      this.$next.title = 'Shuffle: next verse';
    } else {
      this.$next.title = 'Shuffle: next verse';
    }
  }

  setMuted(b) {
    this._muted = !!b;
    this.$mute.setAttribute('aria-pressed', String(this._muted));
    this.$mute.setAttribute('aria-label', this._muted ? 'Unmute music' : 'Mute music');
    this.$mute.title = this._muted ? 'Unmute (the Hush has the hall)' : 'Mute';
    this.$mute.innerHTML = this._muted ? ICONS.hushed : ICONS.sound;
    this._drawStatic();
  }

  setVolumes(m, s, v) {
    if (m != null) { this._music = clamp01(+m); this._setRange(this.$music, this._music); }
    if (s != null) { this._sfx = clamp01(+s); this._setRange(this.$sfxr, this._sfx); }
    if (v != null && this.$speechr) { this._speech = clamp01(+v); this._setRange(this.$speechr, this._speech); }
  }

  setSplash(b) {
    const on = !!b;
    if (this._splash === on) return;
    this._splash = on;
    this.$root.classList.toggle('is-splash', on);
    if (on && this._collapsed) this.setCollapsed(false);
    if (!on && !this._collapsed) this.setCollapsed(true);
    this._resize();
  }

  setCollapsed(b) {
    this._collapsed = !!b;
    this.$root.classList.toggle('is-collapsed', this._collapsed);
    this.$toggle.setAttribute('aria-expanded', String(!this._collapsed));
    this.$toggle.setAttribute('aria-label', this._collapsed ? 'Expand music panel' : 'Collapse music panel');
    this.$toggle.title = this._collapsed ? 'Expand' : 'Collapse';
    this.$toggle.innerHTML = this._collapsed ? ICONS.expand : ICONS.collapse;
    if (!this._collapsed) this._resize();
    this._syncLoop();
  }

  show() { this._visible = true; this.$root.hidden = false; this._resize(); this._syncLoop(); }
  hide() {
    this._visible = false;
    if (this.$root.contains(document.activeElement)) document.activeElement.blur();
    this.$root.hidden = true; this._syncLoop();
  }

  destroy() {
    cancelAnimationFrame(this._raf); this._raf = 0;
    document.removeEventListener('visibilitychange', this._onVis);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._keyGuard, true);
    window.removeEventListener('keyup', this._keyGuard, true);
    window.removeEventListener('keypress', this._keyGuard, true);
    if (this._rm && this._onRM) {
      if (this._rm.removeEventListener) this._rm.removeEventListener('change', this._onRM);
      else if (this._rm.removeListener) this._rm.removeListener(this._onRM);
    }
    this.$root.remove();
  }

  // ------------------------------------------------------------------ build
  _injectCSS(fontBase) {
    if (document.getElementById(STYLE_ID)) return;
    const st = el('style', null, { id: STYLE_ID });
    st.textContent = fontBase ? CSS.split(FONT_DIR).join(String(fontBase).replace(/\/?$/, '/')) : CSS;
    document.head.appendChild(st);
  }

  _build() {
    const root = this.$root = el('div', 'ushud');
    const panel = this.$panel = el('section', 'ushud-panel', { 'aria-label': 'Music: now playing', role: 'region' });

    const head = el('div', 'ushud-head');
    this.$rubric = el('div', 'ushud-rubric', { role: 'img', 'aria-label': 'No section' });
    this.$rubric.textContent = '·';
    const ht = el('div', 'ushud-headtext');
    this.$cat = el('div', 'ushud-cat');
    this.$sect = el('div', 'ushud-sect');
    ht.append(this.$cat, this.$sect);
    const tw = el('div', 'ushud-titlewrap');
    this.$title = el('div', 'ushud-title');
    tw.append(this.$title);
    this.$toggle = el('button', 'ushud-btn ushud-small ushud-toggle', { type: 'button' });
    this.$next = el('button', 'ushud-btn ushud-small ushud-next', { type: 'button', 'aria-label': 'Shuffle: next verse', title: 'Shuffle: next verse' });
    this.$next.innerHTML = ICONS.next;
    head.append(this.$rubric, ht, this.$next, this.$toggle);

    const body = el('div', 'ushud-body');
    this.$verse = el('div', 'ushud-verse');
    this.$meta = el('div', 'ushud-meta');
    this.$canvas = el('canvas', 'ushud-staff', { 'aria-hidden': 'true' });
    this._ctx = this.$canvas.getContext('2d');

    const ctrl = el('div', 'ushud-ctrl');
    this.$mute = el('button', 'ushud-btn', { type: 'button', 'aria-pressed': 'false' });
    const mk = (label, id) => {
      const lab = el('label', 'ushud-range');
      const sp = el('span'); sp.textContent = label;
      const inp = el('input', null, { type: 'range', min: '0', max: '100', step: '1', 'aria-label': `${label} volume` });
      inp.dataset.k = id;
      lab.append(sp, inp);
      return [lab, inp];
    };
    const [lm, im] = mk('Music', 'music');
    const [ls, is] = mk('SFX', 'sfx');
    const [lv, iv] = mk('Speech', 'speech');
    this.$music = im; this.$sfxr = is; this.$speechr = iv;
    ctrl.append(this.$mute, lm, ls, lv);

    const seals = el('nav', 'ushud-seals', { 'aria-label': 'Listen elsewhere' });
    this.$seals = {};
    for (const s of SERVICES) {
      const a = el('a', 'ushud-seal', { target: '_blank', rel: 'noopener noreferrer' });
      a.innerHTML = sealSVG(s);
      a.dataset.k = s.key;
      seals.append(a);
      this.$seals[s.key] = a;
    }

    this.$live = el('div', 'ushud-sr', { 'aria-live': 'polite', 'aria-atomic': 'true' });

    // title sits in the head row when collapsed, under it when open: keep one node, move it.
    body.append(tw, this.$verse, this.$meta, this.$canvas, ctrl, seals);
    panel.append(head, body, this.$live);
    root.append(panel);
    this._titleWrap = tw; this._head = head; this._body = body;
    this.root.appendChild(root);
    this.setMuted(false);
    this._updateSeals('');
  }

  _placeTitle() {
    if (this._collapsed) { if (this._titleWrap.parentNode !== this._head) this._head.insertBefore(this._titleWrap, this.$toggle); }
    else if (this._titleWrap.parentNode !== this._body) this._body.insertBefore(this._titleWrap, this._body.firstChild);
  }

  _updateSeals(title) {
    for (const s of SERVICES) {
      const a = this.$seals[s.key];
      const own = (this._urls[s.key] || '').trim();
      const fb = this._theme ? '' : (this.fallbackUrls[s.key] || '').trim(); // never point the theme at another composer's pages
      const url = own || fb;
      a.classList.toggle('is-fallback', !own && !!fb);
      if (url) {
        a.href = url;
        a.removeAttribute('aria-disabled');
        a.removeAttribute('tabindex');
        const what = own ? `Listen to ${title || 'this verse'} on ${s.name}` : `${s.name}: the composer's page`;
        a.setAttribute('aria-label', `${what} (opens in a new tab)`);
        a.title = own ? `${s.name}` : `${s.name} (artist page)`;
      } else {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.setAttribute('tabindex', '-1');
        a.setAttribute('aria-label', `${s.name}: not available`);
        a.title = `${s.name}: not available`;
      }
    }
  }

  _setRange(inp, v) {
    inp.value = String(Math.round(v * 100));
    inp.style.setProperty('--p', `${Math.round(v * 100)}%`);
  }

  _sub(list, cb) {
    if (typeof cb !== 'function') return () => {};
    list.push(cb);
    return () => { const i = list.indexOf(cb); if (i >= 0) list.splice(i, 1); };
  }

  _emit(list, ...args) {
    for (const cb of list.slice()) { try { cb(...args); } catch (e) { console.error('[musichud]', e); } }
  }

  // ------------------------------------------------------------------ input isolation
  _wireInput() {
    const panel = this.$panel;
    this.$mute.addEventListener('click', () => {
      this.setMuted(!this._muted);
      this._emit(this._cbMute, this._muted);
    });
    let skipArm = false;
    this.$next.addEventListener('pointerdown', (e) => { if (e.button === 0) { skipArm = true; e.preventDefault(); } });
    this.$next.addEventListener('pointerup', (e) => {
      if (!skipArm || e.button !== 0) return;
      skipArm = false;
      this._emit(this._cbSkip);
    });
    this.$next.addEventListener('pointercancel', () => { skipArm = false; });
    this.$toggle.addEventListener('click', () => this.setCollapsed(!this._collapsed));
    const onRange = (e) => {
      const inp = e.target;
      const v = clamp01((+inp.value || 0) / 100);
      inp.style.setProperty('--p', `${Math.round(v * 100)}%`);
      if (inp.dataset.k === 'music') this._music = v; else if (inp.dataset.k === 'speech') this._speech = v; else this._sfx = v;
      this._emit(this._cbVol, this._music, this._sfx, this._speech);
    };
    this.$music.addEventListener('input', onRange);
    this.$sfxr.addEventListener('input', onRange);
    this.$speechr.addEventListener('input', onRange);

    // Desktop build: hand links to the OS browser instead of navigating the game window.
    for (const k in this.$seals) {
      const a = this.$seals[k];
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href) { e.preventDefault(); return; }
        const d = window.undersongDesktop;
        if (d && typeof d.openExternal === 'function') {
          e.preventDefault();
          try { d.openExternal(href); } catch (err) { console.error('[musichud] openExternal', err); }
        }
      });
    }

    // Pointer: the panel swallows its own pointer traffic so the game never sees it (no pointer-lock grab,
    // no shot, no camera drag). Default actions (link open, button click, slider drag) still happen.
    for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu', 'touchstart', 'touchend']) {
      panel.addEventListener(t, (e) => e.stopPropagation(), { passive: t === 'wheel' || t.startsWith('touch') });
    }
    // A mouse click should not leave keyboard focus parked in the HUD (WASD would stop reaching the game).
    panel.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        const ae = document.activeElement;
        if (ae && panel.contains(ae) && ae.tagName !== 'INPUT') setTimeout(() => { if (document.activeElement === ae) ae.blur(); }, 0);
      }
    });
    this.$music.addEventListener('change', () => this._blurIfPointer(this.$music));
    this.$sfxr.addEventListener('change', () => this._blurIfPointer(this.$sfxr));
    panel.addEventListener('pointerdown', () => { this._ptr = true; });

    // Keys: while focus is inside the panel, nothing reaches the game except Escape (which blurs and passes on).
    // Window capture runs before any document/window bubbling listener the game has; default actions
    // (Enter/Space on buttons, arrows on sliders, Tab) are not listeners, so they still work.
    this._keyGuard = (e) => {
      if (!panel.contains(e.target)) return;
      this._ptr = false;                       // keyboard in use: keep focus where the player put it
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (e.type === 'keydown' && document.activeElement && panel.contains(document.activeElement)) document.activeElement.blur();
        return;                                // Escape passes on to the game
      }
      e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', this._keyGuard, true);
    window.addEventListener('keyup', this._keyGuard, true);
    window.addEventListener('keypress', this._keyGuard, true);
  }

  _blurIfPointer(inp) {
    if (this._ptr) setTimeout(() => { if (document.activeElement === inp) inp.blur(); }, 0);
  }

  // ------------------------------------------------------------------ the staff
  _reduced() { return !!(this._rm && this._rm.matches); }

  _resize() {
    const c = this.$canvas;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round((r.width || 300) * dpr)), h = Math.max(1, Math.round((r.height || 42) * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    this._dpr = dpr;
    this._placeTitle();
    this._drawStatic();
  }

  _syncLoop() {
    this._placeTitle();
    const want = this._visible && !this._collapsed && !document.hidden && !this._reduced();
    if (want && !this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame((t) => this._tick(t)); }
    else if (!want && this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; this._drawStatic(); }
  }

  _rand() {   // tiny deterministic LCG: the melody walk is the same every run
    this._seed = (this._seed * 1664525 + 1013904223) >>> 0;
    return this._seed / 4294967296;
  }

  _tick(now) {
    this._raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - this._last) / 1000));
    this._last = now;
    const lv = this._muted ? 0 : this._level;
    this._smooth += (lv - this._smooth) * Math.min(1, dt * 10);
    // spawn neumes: denser and higher when the music is louder
    this._spawnT -= dt;
    if (!this._muted && this._spawnT <= 0) {
      const step = this._rand() < 0.5 ? -1 : 1;
      const pull = Math.round(this._smooth * 6) - this._walk;            // loudness lifts the line
      this._walk = Math.max(0, Math.min(7, this._walk + step + Math.sign(pull) * (this._rand() < 0.4 ? 1 : 0)));
      const kind = this._smooth > 0.62 && this._rand() < 0.35 ? 'pes' : (step < 0 && this._rand() < 0.3 ? 'rhombus' : 'punctum');
      this._notes.push({ x: 1.02, pos: this._walk, kind, born: now, amp: this._smooth });
      this._spawnT = 0.42 - this._smooth * 0.26 + this._rand() * 0.08;
    }
    const speed = 0.09 + this._smooth * 0.05;                            // staff widths per second
    for (const n of this._notes) n.x -= speed * dt;
    while (this._notes.length && this._notes[0].x < 0.08) this._notes.shift();
    this._draw(now);
    this._raf = requestAnimationFrame((t) => this._tick(t));
  }

  _drawStatic() {
    if (!this._ctx) return;
    if (this._reduced() && !this._muted && this._notes.length === 0) {
      // a still phrase for reduced motion; only the clef's glow follows the level
      const pos = [2, 3, 5, 4, 4, 6, 5, 3, 2, 3];
      pos.forEach((p, i) => this._notes.push({ x: 0.2 + i * 0.075, pos: p, kind: i === 5 ? 'pes' : 'punctum', born: 0, amp: 0.5 }));
    }
    if (this._muted) this._notes.length = 0;
    this._smooth = this._muted ? 0 : this._level;
    this._draw(performance.now());
  }

  _draw(now) {
    const ctx = this._ctx, c = this.$canvas, dpr = this._dpr || 1;
    const W = c.width, H = c.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.scale(dpr, dpr);
    const w = W / dpr, h = H / dpr;
    const inset = h < 24 ? Math.max(1, h * 0.12) : 6;                   // 42px lectern keeps the old 6px inset
    const gap = (h - inset * 2) / 3;                                    // chant staff: four lines
    const top = inset;
    const yOf = (pos) => top + 3 * gap - pos * (gap / 2);              // pos 0 = bottom line, 6 = top line
    const lv = this._smooth;

    if (this._muted) {
      // the Hush: every line collapses into one monotone, signal magenta, with a little noise
      ctx.strokeStyle = 'rgba(224,64,138,.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const y = top + 1.5 * gap;
      for (let x = 0; x <= w; x += 6) ctx.lineTo(x, y + (((x * 7919) % 13) / 13 - 0.5) * 1.2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(224,64,138,.9)';
      if (h >= 24 && w >= 80) {
        ctx.font = `10px Georgia, serif`;
        ctx.textBaseline = 'bottom';
        ctx.fillText('hushed', w - 44, y - 4);
      }
      return;
    }

    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const y = Math.round(top + i * gap) + 0.5;
      ctx.strokeStyle = `rgba(79,179,163,${0.32 + lv * 0.28})`;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // do-clef on the third line
    const cx = 6, cy = yOf(4);
    ctx.fillStyle = `rgba(232,180,90,${0.65 + lv * 0.35})`;
    ctx.fillRect(cx, cy - gap * 0.9, 1.6, gap * 1.8);
    ctx.fillRect(cx + 2.4, cy - gap * 0.9, gap * 0.5, gap * 0.5);
    ctx.fillRect(cx + 2.4, cy + gap * 0.4, gap * 0.5, gap * 0.5);
    if (lv > 0.02) {
      ctx.fillStyle = `rgba(232,180,90,${lv * 0.25})`;
      const rad = h < 24 ? (1.5 + lv * gap) : (6 + lv * 8);
      ctx.beginPath(); ctx.arc(cx + 4, cy, rad, 0, Math.PI * 2); ctx.fill();
    }

    const s = h < 24 ? Math.max(1.6, gap * 0.55) : Math.max(4, gap * 0.62);
    const newest = this._notes.length ? this._notes[this._notes.length - 1] : null;
    for (const n of this._notes) {
      const x = n.x * w, y = yOf(n.pos);
      const fadeIn = Math.min(1, (x / w < 0.2) ? (x / w - 0.08) / 0.12 : 1);
      const age = (now - n.born) / 1000;
      const glow = n === newest ? lv : Math.max(0, n.amp - age * 0.5);
      const a = Math.max(0, fadeIn) * (0.55 + 0.45 * Math.min(1, glow + 0.3));
      const warm = Math.min(1, glow * 1.2);
      const r = Math.round(233 + (232 - 233) * warm), g = Math.round(226 + (180 - 226) * warm), b = Math.round(207 + (90 - 207) * warm);
      ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
      const sz = s * (n === newest ? 1 + lv * 0.35 : 1);
      if (n.kind === 'rhombus') {
        ctx.beginPath(); ctx.moveTo(x, y - sz * 0.62); ctx.lineTo(x + sz * 0.62, y); ctx.lineTo(x, y + sz * 0.62); ctx.lineTo(x - sz * 0.62, y); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
        if (n.kind === 'pes') {
          const y2 = yOf(Math.min(7, n.pos + 2));
          ctx.fillRect(x - sz / 2, y2 - sz / 2, sz, sz);
          ctx.fillRect(x + sz / 2 - 1.3, y2, 1.3, y - y2);
        }
      }
    }
  }
}

export default MusicHUD;
