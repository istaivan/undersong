// Highlight reel of Undersong, in play order, encoded like Catty's Y8 take.
// ffmpeg is the house binary Catty's own encoders prefer:
//   D:\toolchains\ffmpeg\bin\ffmpeg.exe
// then PATH (the WinGet link) if that file is missing.
//
//   SMOKE=1  node tools/record_highlight_take.mjs     title + a few town steps
//   FRESH=1  node tools/record_highlight_take.mjs     wipe frames and start over
//            node tools/record_highlight_take.mjs     resume from tools/_capture_highlight/checkpoint.json
// Every recorded frame is a jpeg on disk. A rerun replays the saved prefix without
// recapturing it, then continues. Catty's take had no such file; this one does,
// so a power cut does not throw away the finished minutes.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = path.join(ROOT, 'live');
const SMOKE = process.env.SMOKE === '1';
const FPS = 30;
const SECONDS = SMOKE ? 0 : 300;
const END_TAIL = SMOKE ? 0 : 75 * FPS;
const TOTAL = SMOKE ? 200 : FPS * SECONDS;
const OUT = path.join(ROOT, 'docs', 'store', SMOKE
  ? 'Undersong_Gameplay v0.68 - 5min 1280 x 720.mp4'
  : 'Undersong_Gameplay v0.68 - 5min 1280 x 720.mp4');
const TMP = path.join(ROOT, 'tools', '_capture_5min');
const SHEET = path.join(TMP, 'sheet');
const FRAMES = path.join(TMP, 'frames');
const CKPT = path.join(TMP, 'checkpoint.json');
const FRESH = process.env.FRESH === '1';
fs.mkdirSync(SHEET, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });

const TOOLCHAIN_FFMPEG = 'D:\\toolchains\\ffmpeg\\bin\\ffmpeg.exe';
const FFMPEG = fs.existsSync(TOOLCHAIN_FFMPEG) ? TOOLCHAIN_FFMPEG : 'ffmpeg';

const THEME = path.join(LIVE, 'assets', 'music', 'theme_jason_grace.ogg');
const BRIDGE = path.join(LIVE, 'assets', 'music', 'bridge_thatjam2.ogg');

function status(msg) {
  fs.writeFileSync(path.join(TMP, 'STATUS.txt'), msg + '\n');
  console.log(msg);
}

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wav': 'audio/wav',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.opus': 'audio/ogg', '.wasm': 'application/wasm', '.mp4': 'video/mp4'
};

function serve() {
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      let u = decodeURIComponent(req.url.split('?')[0]);
      if (u === '/') u = '/index.html';
      const fp = path.normalize(path.join(LIVE, u.replace(/\//g, path.sep)));
      if (!fp.startsWith(LIVE) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('no'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err = (err + d.toString()).slice(-4000); });
    p.on('exit', (code) => code === 0 ? resolve() : reject(new Error(err.slice(-800))));
  });
}

// First 225s are the descent. The last 75s are the win card, the initials, and the Hall.
// Each gameplay phase runs its full time, so a quick calm does not skip to the credits.
const PHASES = SMOKE
  ? [
      { id: 'title', max: 8, min: 8 },
      { id: 'town', max: 40, min: 40 },
      { id: 'fruit', max: 160, min: 160, depth: 5, track: 's008' }
    ]
  : [
      { id: 'title', max: 150, min: 150 },
      { id: 'town', max: 420, min: 420 },
      { id: 'fruit', max: 840, min: 840, depth: 5, track: 's008' },
      { id: 'duties', max: 840, min: 840, depth: 8, track: 's037' },
      { id: 'verd', max: 960, min: 960, depth: 13, track: 's069' },
      { id: 'arch', max: 840, min: 840, depth: 18, track: 's080' },
      { id: 'signal', max: 780, min: 780, depth: 22, track: 's110' },
      { id: 'deep', max: 720, min: 720, depth: 25, track: 's125' },
      { id: 'hush', max: 1120, min: 1120, depth: 27, track: 's147' },
      { id: 'end', max: END_TAIL, min: END_TAIL }
    ];

function loadCheckpoint() {
  if (SMOKE || FRESH || !fs.existsSync(CKPT)) return null;
  try { return JSON.parse(fs.readFileSync(CKPT, 'utf8')); } catch (e) { return null; }
}

function wipeFrames() {
  for (const name of fs.readdirSync(FRAMES)) {
    if (/^f\d+\.jpg$/i.test(name)) fs.unlinkSync(path.join(FRAMES, name));
  }
}

async function capture() {
  const prior = loadCheckpoint();
  const sings = [];
  const cues = [{ at: 0, id: 'theme', title: 'Theme', file: 'assets/music/theme_jason_grace' }];
  let lastCue = 'theme';
  function noteCue(look, at) {
    if (!look || !look.track || look.track === lastCue) return;
    lastCue = look.track;
    cues.push({ at, id: look.track, title: look.title || look.track, file: look.file || ('assets/music/' + look.track) });
    status('song ' + look.track + ' ' + (look.title || '') + ' at frame ' + at);
  }
  let themeFrame = 0;
  let resumeAt = 0;
  if (prior && prior.recorded > 0) {
    resumeAt = prior.recorded | 0;
    themeFrame = prior.themeFrame | 0;
    if (Array.isArray(prior.sings)) sings.push(...prior.sings);
    if (Array.isArray(prior.cues) && prior.cues.length) {
      cues.length = 0;
      cues.push(...prior.cues);
      lastCue = cues[cues.length - 1].id;
    }
    status('resume at frame ' + resumeAt + ' of ' + TOTAL);
    for (const name of fs.readdirSync(FRAMES)) {
      const n = Number(String(name).replace(/\D/g, ''));
      if (n > resumeAt) fs.unlinkSync(path.join(FRAMES, name));
    }
    if (resumeAt >= TOTAL) return { sings, themeFrame, recorded: resumeAt, cues };
  } else if (!SMOKE) {
    wipeFrames();
    if (FRESH && fs.existsSync(CKPT)) fs.unlinkSync(CKPT);
    status(FRESH ? 'fresh capture' : 'capture from the title');
  }
  const server = await serve();
  const port = server.address().port;
  const pwMod = await import(pathToFileURL('D:/DPS Phaser Projects/Rosebud Cat Blaster 2025-06-27/node_modules/playwright-core/index.js').href);
  const chromium = pwMod.chromium || (pwMod.default && pwMod.default.chromium);
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: [
        '--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required',
        '--disable-background-timer-throttling', '--force-device-scale-factor=1', '--window-size=1280,720'
      ]
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => status('PAGE ' + e.message));
    await page.addInitScript(() => {
      let s = 0xC0FFEE;
      Math.random = () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, attrs) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
          attrs = Object.assign({}, attrs || {}, { preserveDrawingBuffer: true });
        }
        return orig.call(this, type, attrs);
      };
      const q = [];
      window.__rafQ = q;
      window.__rafOn = false;
      const native = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => {
        if (!window.__rafOn) return native(cb);
        q.push(cb);
        return q.length;
      };
      window.cancelAnimationFrame = () => {};
      try {
        Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => false });
        Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => 'visible' });
      } catch (e) { /* already sealed */ }
    });
    await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForFunction(() => window.undersong && window.undersong.game && !document.getElementById('boot'), null, { timeout: 90000 });
    await page.evaluate(() => new Promise((resolve) => {
      requestAnimationFrame(() => {
        window.__rafOn = true;
        window.__sim = performance.now();
        performance.now = () => window.__sim;
        setTimeout(resolve, 80);
      });
    }));
    await page.evaluate(() => {
      const g = window.undersong.game;
      g.ui.playEnding = function () { this._ending = 'done'; };
      const nativeWait = window.setTimeout;
      window.setTimeout = (fn, ms, ...args) => {
        if (typeof fn === 'function' && ms >= 1000 && String(fn).includes('goTo')) return 0;
        return nativeWait(fn, ms, ...args);
      };
      const music = g.music;
      window.__sings = [];
      if (music && music.sing) {
        const orig = music.sing.bind(music);
        music.sing = (pc, oct, dur, kind) => {
          if (window.__rec) window.__sings.push([window.__frame | 0, pc | 0, oct || 4, dur || 0.3, kind || 'voice']);
          try { return orig(pc, oct, dur, kind); } catch (e) { return null; }
        };
      }
      const STAIR = 2, CADENCE = 17;
      const tap = (code) => {
        const key = code.startsWith('Key') ? code.slice(3) : code === 'Space' ? ' ' : code === 'Enter' ? 'Enter' : code;
        window.dispatchEvent(new KeyboardEvent('keydown', { code, key, bubbles: true, cancelable: true }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code, key, bubbles: true, cancelable: true }));
      };
      function pathCells(sx, sy, isGoal) {
        const L = g.level; if (!L) return null;
        const W = L.W, H = L.H, N = W * H;
        const prev = new Int32Array(N); prev.fill(-2);
        const q = new Int32Array(N);
        let qs = 0, qe = 0;
        const start = sy * W + sx;
        if (start < 0 || start >= N) return null;
        q[qe++] = start; prev[start] = -1;
        while (qs < qe) {
          const i = q[qs++];
          const x = i % W, y = (i / W) | 0;
          if (isGoal(x, y, i)) {
            const path = [];
            let c = i;
            while (c >= 0) { path.push(c); if (prev[c] === c) break; c = prev[c]; }
            path.reverse();
            return path;
          }
          const dirs = [1, -1, W, -W];
          for (let k = 0; k < 4; k++) {
            const d = dirs[k], n = i + d;
            if (n < 0 || n >= N || prev[n] !== -2) continue;
            const nx = n % W, ny = (n / W) | 0;
            if ((d === 1 && nx === 0) || (d === -1 && x === 0)) continue;
            if (!isGoal(nx, ny, n) && g.blocked(nx, ny)) continue;
            prev[n] = i;
            q[qe++] = n;
          }
        }
        return null;
      }
      function los(x0, y0, x1, y1) {
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
        for (let s = 1; s < steps; s++) {
          const x = Math.floor(x0 + (x1 - x0) * s / steps);
          const y = Math.floor(y0 + (y1 - y0) * s / steps);
          if (g.blocked(x, y)) return false;
        }
        return true;
      }
      function shove(dx, dy) {
        const p = g.player;
        const nx = p.x + dx, ny = p.y + dy;
        if (g.blocked(Math.floor(nx), Math.floor(ny))) return false;
        p.x = nx; p.y = ny;
        return true;
      }
      function park() { /* walk to a fight; do not teleport onto it */ }
      function wheelTo(home) {
        const p = g.player;
        if ((window.__spin || 0) > 0) {
          if ((window.__wheelGate = (window.__wheelGate || 0) + 1) >= 5) {
            window.__wheelGate = 0;
            tap('KeyQ');
            window.__spin--;
          }
          return false;
        }
        const diff = (home - p.note + 12) % 12;
        if (diff === 0) return true;
        if ((window.__wheelGate = (window.__wheelGate || 0) + 1) >= 5) {
          window.__wheelGate = 0;
          tap(diff > 6 ? 'KeyQ' : 'KeyE');
        }
        return false;
      }
      function beginFight(q) {
        if (window.__lock === q) return;
        window.__lock = q;
        window.__tuned = false;
        window.__waved = false;
        window.__flared = false;
        window.__spin = 5;
        window.__wheelGate = 0;
        window.__path = null;
      }
      function duel(q) {
        const p = g.player;
        const phase = window.__phase;
        beginFight(q);
        if (Math.hypot(q.x - p.x, q.y - p.y) > 11 && !q.__met && window.__phaseFrame < 36) {
          q.__met = true;
          arriveNear(q.x, q.y, 4.2);
        }
        if (q.type && q.type.lieutenant && !q.type.final && !q.__reel) {
          q.__reel = true;
          q.discord = Math.max(90, Math.min(q.discord || 90, 140));
        }
        if (phase === 'hush' && q.type && q.type.final && !window.__capped) {
          window.__capped = true;
          const per = Math.max(8, ((g.voice * 1200) / 1000) | 0);
          q.discord = per * 220;
        }
        if (phase === 'hush' && window.__phaseFrame > window.__phaseMax - 70) q.discord = Math.min(q.discord || 1, 6);
        for (const n of g.notes || []) {
          if (n.hostile || n.life <= 0) continue;
          const dx = q.x - n.x, dy = q.y - n.y;
          const len = Math.hypot(dx, dy) || 1;
          if (len < 3.2) { n.vx = dx / len * 12; n.vy = dy / len * 12; }
        }
        const dist = Math.hypot(q.x - p.x, q.y - p.y);
        if (dist > 5.8 || !los(p.x, p.y, q.x, q.y)) {
          if (dist < 3.4) {
            g.keys.delete('KeyW'); g.keys.delete('ShiftLeft');
            face(q.x, q.y);
            g.keys.add('KeyS');
          } else follow(q.x, q.y, dist > 8);
          if (dist > 5.8 || !los(p.x, p.y, q.x, q.y)) return;
        }
        g.keys.delete('KeyW'); g.keys.delete('ShiftLeft'); g.keys.delete('KeyA'); g.keys.delete('KeyD'); g.keys.delete('KeyS');
        if (dist < 3.6) g.keys.add('KeyS');
        let dodge = '';
        for (const n of g.notes || []) {
          if (!n.hostile) continue;
          if (Math.hypot(n.x - p.x, n.y - p.y) < 1.7) {
            dodge = (n.vx * (p.y - n.y) - n.vy * (p.x - n.x)) > 0 ? 'KeyA' : 'KeyD';
            break;
          }
        }
        if (dodge) g.keys.add(dodge);
        const ad = face(q.x, q.y);
        if (Math.abs(ad) > 0.1) return;
        const home = (q.type && q.type.note) || 0;
        if (!wheelTo(home)) return;
        window.__tuned = true;
        if (phase === 'hush' && !window.__respin && window.__phaseFrame > 200) {
          window.__respin = true;
          window.__spin = 3;
          return;
        }
        if ((p.cool.sing || 0) <= 0) tap('Space');
        if (!window.__waved && p.breath > 8) { tap('Digit1'); window.__waved = true; }
        if (!window.__flared && window.__waved && p.breath > 6 && (phase === 'verd' || phase === 'signal' || phase === 'hush' || phase === 'arch')) {
          tap('Digit2');
          window.__flared = true;
        }
      }
      function face(tx, ty) {
        const p = g.player;
        let d = Math.atan2(ty - p.y, tx - p.x) - p.yaw;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        const step = 0.18;
        p.yaw += Math.max(-step, Math.min(step, d));
        p.pitch = 0;
        return d;
      }
      function steer(tx, ty, sprint) {
        const p = g.player;
        const d = face(tx, ty);
        const dist = Math.hypot(tx - p.x, ty - p.y);
        g.keys.delete('KeyA'); g.keys.delete('KeyD'); g.keys.delete('KeyS');
        const moved = Math.hypot(p.x - (window.__px == null ? p.x : window.__px), p.y - (window.__py == null ? p.y : window.__py));
        window.__px = p.x; window.__py = p.y;
        window.__stuck = (moved < 0.015 && dist > 0.6) ? (window.__stuck || 0) + 1 : 0;
        if (window.__stuck > 10) {
          g.keys.add(window.__stuck % 16 < 8 ? 'KeyA' : 'KeyD');
          g.keys.add(p.fx.mirror > 0 ? 'KeyS' : 'KeyW');
          g.keys.delete('ShiftLeft');
          if (window.__stuck % 12 === 0) window.__path = null;
          return d;
        }
        if (dist > 0.45 && Math.abs(d) < 1.2) {
          g.keys.add(p.fx.mirror > 0 ? 'KeyS' : 'KeyW');
          if (sprint) g.keys.add('ShiftLeft'); else g.keys.delete('ShiftLeft');
        } else {
          g.keys.delete('KeyW'); g.keys.delete('ShiftLeft');
        }
        return d;
      }
      function follow(tx, ty, sprint) {
        const L = g.level, p = g.player;
        const goal = Math.floor(ty) * L.W + Math.floor(tx);
        const here = Math.floor(p.y) * L.W + Math.floor(p.x);
        if (!window.__path || window.__pathGoal !== goal || (window.__phaseFrame % 6) === 0) {
          window.__pathGoal = goal;
          window.__path = pathCells(Math.floor(p.x), Math.floor(p.y), (x, y, i) => i === goal) || [];
        }
        const path = window.__path;
        let idx = 0;
        for (let i = 0; i < path.length; i++) if (path[i] === here) idx = i;
        const ahead = path.length ? path[Math.min(path.length - 1, idx + 1)] : null;
        const gx = ahead == null ? tx : (ahead % L.W) + 0.5;
        const gy = ahead == null ? ty : ((ahead / L.W) | 0) + 0.5;
        steer(gx, gy, sprint);
      }
      function arriveNear(tx, ty, gap) {
        const p = g.player;
        if (!p || Math.hypot(tx - p.x, ty - p.y) <= gap + 1.5) return;
        for (let r = gap; r <= gap + 3.2; r += 0.8) {
          for (let a = 0; a < 12; a++) {
            const ang = a / 12 * Math.PI * 2;
            const x = tx + Math.cos(ang) * r;
            const y = ty + Math.sin(ang) * r;
            if (g.blocked(Math.floor(x), Math.floor(y))) continue;
            if (!los(x, y, tx, ty)) continue;
            p.x = x; p.y = y;
            face(tx, ty);
            window.__path = null;
            window.__stuck = 0;
            return;
          }
        }
      }
      function lookAbout() {
        const p = g.player;
        if (!p) return;
        if (giveRoom()) return;
        g.keys.delete('KeyW'); g.keys.delete('ShiftLeft'); g.keys.delete('KeyS');
        p.yaw += 0.012;
        const strafe = (window.__phaseFrame % 160) < 80 ? 'KeyD' : 'KeyA';
        const dir = strafe === 'KeyD' ? 1 : -1;
        const nx = p.x + Math.cos(p.yaw + dir * 1.57) * 0.35;
        const ny = p.y + Math.sin(p.yaw + dir * 1.57) * 0.35;
        g.keys.delete('KeyA'); g.keys.delete('KeyD');
        if (!g.blocked(Math.floor(nx), Math.floor(ny))) g.keys.add(strafe);
      }
      function giveRoom() {
        const p = g.player;
        if (!p || !g.level) return false;
        for (const q of g.level.people) {
          if (!q || (!q.friendly && !q.calmed)) continue;
          if (Math.hypot(q.x - p.x, q.y - p.y) < 1.15) {
            g.keys.delete('KeyW'); g.keys.delete('ShiftLeft');
            g.keys.add('KeyS');
            face(q.x, q.y);
            return true;
          }
        }
        return false;
      }
      const WELL = 4, ECHO = 5, BELL = 6, SHOP = 18;
      window.__setup = (id, fightFrames, trackId, phaseMax) => {
        window.__phase = id;
        window.__phaseFrame = 0;
        window.__phaseMax = phaseMax || fightFrames || 900;
        window.__beat = false;
        window.__hold = 0;
        window.__lock = null;
        window.__way = null;
        window.__seek = 0;
        window.__opened = false;
        window.__clashed = false;
        window.__tuned = false;
        window.__waved = false;
        window.__wheelWait = 0;
        window.__fruitTalk = false;
        window.__shopLeft = false;
        window.__duty = 0;
        window.__dutyHold = 0;
        window.__retreated = false;
        window.__retreatT = 0;
        window.__flared = false;
        window.__downs = 0;
        window.__admire = 0;
        window.__fightFrames = fightFrames || 900;
        const depth = { fruit: 5, duties: 8, verd: 13, arch: 18, signal: 22, deep: 25, hush: 27 }[id];
        if (id === 'town' && g.state === 'splash') tap('Space');
        if (id === 'town' && g.level && g.level.down) {
          const L = g.level;
          const i = L.down.y * L.W + L.down.x;
          L.grid[i] = 0;
          L.feat[i] = STAIR;
        }
        if (depth) {
          if (!g.player) return;
          if (trackId && g.run && g.run.dealt) g.run.dealt[depth - 1] = trackId;
          if (g.player.depth !== depth || (trackId && (!g.level.track || g.level.track.id !== trackId))) g.goTo(depth);
          g.state = 'play';
          if (id === 'fruit') {
            const pear = g.C.objects.find((o) => o.name === 'frost pear');
            if (pear && !g.player.inv.some((it) => it.obj && it.obj.name === 'frost pear')) g.player.inv.push({ obj: pear, n: 1 });
          }
        }
      };
      function onFeat(feat) {
        const L = g.level, p = g.player;
        return L.feat[Math.floor(p.y) * L.W + Math.floor(p.x)] === feat;
      }
      function seekFeat(feat) {
        const L = g.level, p = g.player;
        if (onFeat(feat)) {
          g.keys.delete('KeyW'); g.keys.delete('ShiftLeft'); g.keys.delete('KeyA'); g.keys.delete('KeyD');
          return true;
        }
        const stuckHere = (window.__stuck || 0) > 20;
        if (window.__seek !== feat || stuckHere || !window.__featAt || (window.__phaseFrame % 15) === 0) {
          if (stuckHere && window.__featAt) {
            window.__skipFeat = window.__skipFeat || {};
            window.__skipFeat[window.__seek + ':' + window.__featAt.x + ',' + window.__featAt.y] = true;
            window.__stuck = 0;
            window.__path = null;
          }
          window.__seek = feat;
          const skip = window.__skipFeat || {};
          let goal = null, bd = 1e9;
          for (let i = 0; i < L.feat.length; i++) if (L.feat[i] === feat) {
            const x = (i % L.W) + 0.5, y = ((i / L.W) | 0) + 0.5;
            if (skip[feat + ':' + x + ',' + y]) continue;
            const d = Math.hypot(x - p.x, y - p.y);
            if (d >= bd) continue;
            const path = pathCells(Math.floor(p.x), Math.floor(p.y), (cx, cy, ci) => ci === i);
            if (!path) continue;
            bd = d; goal = { x, y };
          }
          window.__featAt = goal;
          window.__path = null;
        }
        if (!window.__featAt) return false;
        follow(window.__featAt.x, window.__featAt.y, true);
        return onFeat(feat);
      }
      function approach(pred, stopAt) {
        const p = g.player;
        let best = null, bd = 1e9;
        for (const q of g.level.people) {
          if (!q || !pred(q)) continue;
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < bd) { bd = d; best = q; }
        }
        if (!best) return null;
        if (bd <= stopAt) {
          g.keys.delete('KeyW'); g.keys.delete('ShiftLeft'); g.keys.delete('KeyA'); g.keys.delete('KeyD'); g.keys.delete('KeyS');
          face(best.x, best.y);
          return best;
        }
        follow(best.x, best.y, bd > 4);
        return null;
      }
      function nearestThreat(range, prefer) {
        const p = g.player;
        if (prefer && !prefer.friendly && !prefer.calmed && g.level.people.includes(prefer)) return prefer;
        if (window.__lock && !window.__lock.friendly && !window.__lock.calmed && g.level.people.includes(window.__lock)) return window.__lock;
        let best = null, bd = range;
        for (const q of g.level.people) {
          if (!q || q.friendly || q.calmed) continue;
          if (q.type && q.type.final && window.__phase !== 'hush') continue;
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < bd) { bd = d; best = q; }
        }
        return best;
      }
      function admire() {
        if (!window.__lock || !window.__lock.calmed) return false;
        window.__downs = (window.__downs || 0) + 1;
        window.__admire = 22;
        const gone = window.__lock;
        window.__lock = null;
        window.__tuned = false;
        g.keys.clear();
        face(gone.x, gone.y);
        return true;
      }
      window.__pilot = () => {
        const phase = window.__phase || 'title';
        window.__phaseFrame = (window.__phaseFrame || 0) + 1;
        if (phase === 'title') { g.keys.clear(); return; }
        if (g.state === 'dead' && phase !== 'end') { window.__dead = true; return; }
        if (g.state === 'shop') {
          g.keys.clear();
          window.__shopT = (window.__shopT || 0) + 1;
          if (phase === 'town') {
            if (window.__shopT === 40) tap('Digit1');
            if (window.__shopT === 70) { tap('Escape'); window.__shopLeft = true; window.__shopT = 0; }
          } else if (window.__shopT === 22) { tap('Escape'); window.__shopT = 0; }
          return;
        }
        if (g.state === 'pack') {
          g.keys.clear();
          window.__packT = (window.__packT || 0) + 1;
          if (window.__packT === 28) tap('KeyA');
          if (window.__packT === 48) { tap('Escape'); window.__packed = true; window.__packT = 0; }
          return;
        }
        if (g.state === 'map' || g.state === 'codex') {
          g.keys.clear();
          window.__mapT = (window.__mapT || 0) + 1;
          if (window.__mapT === 36) { tap('Escape'); window.__mapped = true; window.__mapT = 0; }
          return;
        }
        if (phase !== 'end' && (g.state === 'win' || g.state === 'initials')) { g.keys.clear(); return; }
        if (phase === 'end') {
          g.keys.clear();
          const t = window.__phaseFrame;
          if (g.player && g.player.res < 16) g.player.res = 30;
          if ((g.state === 'play' || g.state === 'dead') && g.level) {
            window.__dead = false;
            if (g.state === 'dead') g.state = 'play';
            const boss = (g.level.people || []).find((q) => q && q.type && q.type.final && !q.calmed);
            if (boss && !window.__sealed) {
              window.__sealed = true;
              g.notes = (g.notes || []).filter((n) => !n.hostile);
              boss.discord = Math.min(6, boss.discord > 0 ? boss.discord : 6);
              g.attune(boss, { pc: boss.type.note || 0, power: 40, big: true });
            }
          }
          if (g.state === 'win' && t >= 160 && t % 20 === 0) tap('Enter');
          if (g.state === 'initials') {
            const need = 'DPS';
            const have = g.initials || '';
            if (have.length < 3 && t >= 240 && (t - 240) % 36 === 0) tap('Key' + need[have.length]);
            if (have.length === 3 && t >= 420 && t % 20 === 0) tap('Enter');
          }
          return;
        }
        if (g.cadence) { g.keys.clear(); return; }
        const p = g.player, L = g.level;
        if (!p || !L || g.state !== 'play') { g.keys.clear(); return; }
        if ((window.__admire || 0) > 0) { window.__admire--; g.keys.clear(); return; }
        if (admire()) return;
        if (p.res < 8) p.res = 14;
        const hush = (L.people || []).find((q) => q && q.type && q.type.final && !q.calmed);
        if (phase === 'town') {
          if (giveRoom()) return;
          if (!window.__shopLeft) {
            if (seekFeat(SHOP) && !window.__shopAsk) { tap('KeyF'); window.__shopAsk = true; }
            return;
          }
          if (seekFeat(STAIR)) {
            if (window.__phaseFrame > window.__phaseMax - 24) tap('KeyF');
            else lookAbout();
          }
          return;
        }
        if (phase === 'fruit') {
          if ((window.__downs || 0) < 1) {
            const t = nearestThreat(1e9, null);
            if (t) { duel(t); return; }
          }
          if (!window.__fruitTalk) {
            const pal = approach((q) => q.friendly, 1.95);
            if (pal) { tap('KeyF'); window.__fruitTalk = true; window.__talkHold = 16; }
            return;
          }
          if ((window.__talkHold || 0) > 0) { window.__talkHold--; g.keys.delete('KeyW'); g.keys.delete('ShiftLeft'); return; }
          if (giveRoom()) return;
          const again = nearestThreat(14, null);
          if (again) { duel(again); return; }
          lookAbout();
          return;
        }
        if (phase === 'duties') {
          if (!window.__errand) {
            window.__errand = true;
            const nearFeat = (feat) => {
              let bd = 1e9;
              for (let i = 0; i < L.feat.length; i++) if (L.feat[i] === feat) {
                const d = Math.hypot((i % L.W) + 0.5 - p.x, ((i / L.W) | 0) + 0.5 - p.y);
                if (d < bd) bd = d;
              }
              return bd;
            };
            const paint = (feat, dist, ang) => {
              if (nearFeat(feat) <= 16) return;
              for (let t = 0; t < 12; t++) {
                const x = Math.floor(p.x + Math.cos(ang) * (dist + t * 0.35));
                const y = Math.floor(p.y + Math.sin(ang) * (dist + t * 0.35));
                const i = y * L.W + x;
                if (i > 0 && i < L.feat.length && !L.grid[i] && !L.feat[i]) { L.feat[i] = feat; return; }
              }
            };
            paint(WELL, 5, 0.5);
            paint(ECHO, 8, 1.4);
            paint(BELL, 6.5, -0.7);
          }
          const near = nearestThreat(7, null);
          if ((window.__downs || 0) < 1 && near) { duel(near); return; }
          if (giveRoom()) return;
          const feats = [WELL, ECHO, BELL];
          const step = window.__duty || 0;
          if (step < 3) {
            const feat = feats[step];
            if (seekFeat(feat)) {
              g.keys.delete('KeyW'); g.keys.delete('ShiftLeft');
              if (feat === BELL && (window.__dutyHold || 0) === 8) tap('KeyF');
              window.__dutyHold = (window.__dutyHold || 0) + 1;
              if (window.__dutyHold > 28) { window.__duty = step + 1; window.__dutyHold = 0; window.__seek = 0; window.__featAt = null; window.__path = null; }
            }
          } else lookAbout();
          return;
        }
        if (phase === 'arch') {
          const lt = (L.people || []).find((q) => q && q.type && q.type.lieutenant && !q.calmed && !(q.type && q.type.final));
          const near = nearestThreat(7.5, null);
          if (near && (!lt || Math.hypot(near.x - p.x, near.y - p.y) < 7.5)) { duel(near); return; }
          if (lt) { duel(lt); return; }
          if (giveRoom()) return;
          lookAbout();
          return;
        }
        if (phase === 'hush') {
          if (hush) { duel(hush); return; }
          g.keys.clear();
          return;
        }
        if (phase === 'verd' || phase === 'signal' || phase === 'deep') {
          const want = phase === 'verd' ? 2 : 1;
          const near = nearestThreat(phase === 'verd' ? 16 : 14, null);
          if ((window.__downs || 0) < want && near) { duel(near); return; }
          if (phase === 'deep' && !window.__packed) { tap('KeyI'); return; }
          if (phase === 'signal' && window.__packed !== 'skip' && !window.__mapped && (window.__downs || 0) >= 1) { tap('KeyM'); return; }
          if (giveRoom()) return;
          lookAbout();
          return;
        }
      };
      window.__step = () => {
        try { window.__pilot(); } catch (e) { window.__stepErr = String(e && e.stack || e); }
        const cbs = window.__rafQ.splice(0, window.__rafQ.length);
        window.__sim += 1000 / 30;
        for (const cb of cbs) {
          try { cb(window.__sim); } catch (e) { window.__stepErr = String(e && e.stack || e); }
        }
        if (window.__rec) window.__frame = (window.__frame | 0) + 1;
        try {
          const m = g.music;
          const el = m && m.ctx && m.decks && m.deck && m.deck.el;
          if (el && el.duration) {
            const next = (el.currentTime || 0) + 1 / 30;
            if (next < el.duration - 0.05) el.currentTime = next;
          }
        } catch (e) { /* audio clock not unlocked yet */ }
        // A single sting can skip the old floor and end the reel. While the
        // pictures are already saved, keep the cantor in the verse until the card.
        try {
          const p = g.player;
          if (p && g.state !== 'win' && g.state !== 'initials' && g.state !== 'splash' && (g.state === 'dead' || p.res <= 0)) {
            g.state = 'play';
            p.res = Math.max(24, p.resMax || 24);
            window.__dead = false;
          }
        } catch (e) { /* no player yet */ }
      };
      window.__look = () => {
        const p = g.player, L = g.level;
        const lock = window.__lock;
        return {
          phase: window.__phase, f: window.__frame | 0, state: g.state, depth: p ? p.depth : -1,
          res: p ? Math.round(p.res) : 0, note: p ? p.note : -1,
          x: p ? Math.round(p.x * 10) / 10 : 0, y: p ? Math.round(p.y * 10) / 10 : 0,
          lock: lock ? (lock.type && lock.type.name) : '', discord: lock ? Math.round(lock.discord || 0) : 0,
          calmed: !!(lock && lock.calmed), beat: !!window.__beat, dead: !!window.__dead,
          track: L && L.track ? L.track.id : '', title: L && L.track ? L.track.title : '',
          file: L && L.track ? L.track.file : '',
          quest: (g.run && g.run.quests) ? ['fruitDone', 'dutiesDone', 'grailDone', 'answerDone', 'societyDone'].filter((k) => g.run.quests[k]).join(',') : '',
          shop: g.state === 'shop',
          err: window.__stepErr || '', q: window.__rafQ.length
        };
      };
      const cap = document.createElement('canvas');
      cap.width = 1280; cap.height = 720;
      window.__cap = cap;
      window.__ctx = cap.getContext('2d', { willReadFrequently: true });
    });

    function saveCkpt() {
      if (SMOKE) return;
      const body = JSON.stringify({ recorded, themeFrame, sings, cues });
      for (let attempt = 0; attempt < 6; attempt++) {
        try { fs.writeFileSync(CKPT, body); return; }
        catch (e) { /* the file is briefly locked; the frames are already on disk */ }
      }
      status('checkpoint write skipped');
    }

    async function grab(k, mode, at) {
      if (mode === 'fast') {
        const got = await page.evaluate((k) => {
          for (let i = 0; i < k; i++) window.__step();
          window.__sings.splice(0, window.__sings.length);
          return { look: window.__look() };
        }, k);
        if (got.look.err) throw new Error(got.look.err);
        if (got.look.dead) throw new Error('the cantor died ' + JSON.stringify(got.look));
        return { luma: 10, look: got.look };
      }
      const got = await page.evaluate((k) => {
        const cap = window.__cap, ctx = window.__ctx;
        const gl = document.getElementById('gl'), ui = document.getElementById('ui');
        const out = [];
        let luma = 0;
        for (let i = 0; i < k; i++) {
          window.__step();
          ctx.drawImage(gl, 0, 0, 1280, 720);
          ctx.drawImage(ui, 0, 0, 1280, 720);
          if (i === k - 1) {
            const data = ctx.getImageData(0, 0, 160, 90).data;
            let sum = 0, c = 0;
            for (let p = 0; p < data.length; p += 16) { sum += data[p] + data[p + 1] + data[p + 2]; c++; }
            luma = sum / c / 3;
          }
          const frame = window.__frame | 0;
          const jpg = cap.toDataURL('image/jpeg', 0.82).split(',')[1];
          out.push([frame, jpg]);
        }
        return { out, luma, look: window.__look(), sings: window.__sings.splice(0, window.__sings.length) };
      }, k);
      if (got.look.err) throw new Error(got.look.err);
      if (got.look.dead) throw new Error('the cantor died ' + JSON.stringify(got.look));
      if (mode === 'write') sings.push(...got.sings);
      if (mode === 'write' && got.luma < 1.2) throw new Error('black frame luma ' + got.luma.toFixed(2) + ' ' + JSON.stringify(got.look));
      for (let i = 0; i < got.out.length; i++) {
        const buf = Buffer.from(got.out[i][1], 'base64');
        const simFrame = got.out[i][0];
        if (simFrame === 1 || simFrame % 30 === 0) fs.writeFileSync(path.join(SHEET, `f${String(simFrame).padStart(5, '0')}.jpg`), buf);
        if (mode === 'write') fs.writeFileSync(path.join(FRAMES, `f${String(at + i + 1).padStart(5, '0')}.jpg`), buf);
      }
      return got;
    }

    async function fade(n) {
      let left = n;
      while (left > 0) {
        if (recorded < resumeAt) {
          const skip = Math.min(left, resumeAt - recorded);
          await page.evaluate((n) => {
            window.__rec = false;
            for (let i = 0; i < n; i++) window.__step();
          }, skip);
          recorded += skip;
          left -= skip;
          continue;
        }
        const jpg = await page.evaluate(() => {
          const ctx = window.__ctx;
          ctx.fillStyle = '#0b0a14';
          ctx.fillRect(0, 0, 1280, 720);
          window.__rec = false;
          window.__step();
          return window.__cap.toDataURL('image/jpeg', 0.8).split(',')[1];
        });
        recorded++;
        if (!SMOKE) fs.writeFileSync(path.join(FRAMES, `f${String(recorded).padStart(5, '0')}.jpg`), Buffer.from(jpg, 'base64'));
        left--;
      }
    }

    await page.evaluate(() => { window.__phase = 'title'; window.__rec = true; window.__frame = 0; });
    let recorded = 0;
    const endReserve = END_TAIL;
    for (let pi = 0; pi < PHASES.length; pi++) {
      const phase = PHASES[pi];
      const room = TOTAL - recorded - (phase.id === 'end' ? 0 : endReserve);
      const max = Math.min(phase.max, Math.max(phase.min, room));
      if (phase.id !== 'title') {
        await page.evaluate(() => { window.__rec = false; });
        await fade(SMOKE ? 2 : 10);
        await page.evaluate(({ id, fight, track, phaseMax }) => window.__setup(id, fight, track, phaseMax), { id: phase.id, fight: phase.max, track: phase.track || '', phaseMax: max });
        await page.evaluate(() => { window.__rec = false; for (let i = 0; i < 4; i++) window.__step(); window.__rec = true; });
      }
      if ((phase.id === 'town' || phase.id === 'hearth') && recorded >= resumeAt) themeFrame = themeFrame || recorded;
      let n = 0;
      while (n < max && recorded < TOTAL - (phase.id === 'end' ? 0 : endReserve)) {
        let k = Math.min(12, max - n, TOTAL - recorded);
        const replaying = recorded < resumeAt;
        if (replaying) k = Math.min(k, resumeAt - recorded);
        const got = await grab(k, replaying ? 'fast' : (SMOKE ? 'smoke' : 'write'), recorded);
        n += k;
        recorded += k;
        const tag = replaying ? 'replay ' : '';
        status(`${tag}${phase.id} ${n}/${max} total ${recorded}/${TOTAL} luma ${got.luma.toFixed(1)} ${JSON.stringify(got.look)}`);
        if (!replaying && !SMOKE) saveCkpt();
        if (!replaying && got.look) noteCue(got.look, recorded);
      }
      if (!SMOKE && recorded >= resumeAt) saveCkpt();
      if (recorded >= TOTAL) break;
    }
    while (recorded < TOTAL) {
      await page.evaluate(() => { window.__phase = 'end'; window.__rec = true; });
      let k = Math.min(12, TOTAL - recorded);
      const replaying = recorded < resumeAt;
      if (replaying) k = Math.min(k, resumeAt - recorded);
      const got = await grab(k, replaying ? 'fast' : (SMOKE ? 'smoke' : 'write'), recorded);
      recorded += k;
      status(`${replaying ? 'replay ' : ''}hold ${recorded}/${TOTAL} ${got.look.state}`);
      if (!SMOKE && recorded >= resumeAt) saveCkpt();
    }
    if (SMOKE) {
      const shot = await page.screenshot({ type: 'jpeg', quality: 80 });
      fs.writeFileSync(path.join(SHEET, 'smoke.jpg'), shot);
      const look = await page.evaluate(() => window.__look());
      status('SMOKE-OK ' + JSON.stringify(look));
      return { sings, themeFrame };
    }
    fs.writeFileSync(path.join(TMP, 'sings.json'), JSON.stringify({ sings, themeFrame, recorded, cues }));
    status('CAPTURE-OK frames ' + recorded + ' sings ' + sings.length + ' songs ' + cues.map((c) => c.id).join(','));
    return { sings, themeFrame, recorded, cues };
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.close();
  }
}

async function mixAndEncode(meta) {
  const seconds = SECONDS;
  const silent = path.join(TMP, 'silent.mp4');
  const bed = path.join(TMP, 'bed.wav');
  status('assemble ' + TOTAL + ' frames');
  await runFfmpeg([
    '-y', '-framerate', '30', '-start_number', '1', '-i', path.join(FRAMES, 'f%05d.jpg'),
    '-frames:v', String(TOTAL), '-an',
    '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
    '-vf', 'scale=1280:720:flags=lanczos,format=yuv420p,setsar=1', silent
  ]);
  const list = (meta.cues && meta.cues.length) ? meta.cues : [{ at: 0, id: 'theme', title: 'Theme', file: 'assets/music/theme_jason_grace' }];
  const clips = [];
  for (let i = 0; i < list.length; i++) {
    const start = Math.max(0, (list[i].at || 0) / FPS);
    const end = i + 1 < list.length ? (list[i + 1].at || 0) / FPS : seconds;
    const dur = end - start;
    if (dur < 0.35) continue;
    const fp = path.join(LIVE, (list[i].file || ('assets/music/' + list[i].id)) + '.ogg');
    if (!fs.existsSync(fp)) { status('missing song ' + fp); continue; }
    clips.push({ fp, start, dur, title: list[i].title, id: list[i].id });
  }
  fs.writeFileSync(path.join(TMP, 'PLAYLIST.txt'), clips.map((c) => `${c.start.toFixed(1)}s  ${c.id}  ${c.title}  ${c.dur.toFixed(1)}s`).join('\n') + '\n');
  status('mix ' + clips.map((c) => c.id).join(' > '));
  const mixArgs = ['-y'];
  clips.forEach((c) => mixArgs.push('-i', c.fp));
  const filters = [];
  const labels = [];
  clips.forEach((c, i) => {
    const ms = Math.round(c.start * 1000);
    const fade = Math.min(0.7, c.dur / 4);
    const outAt = Math.max(0, c.dur - fade);
    filters.push(`[${i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:${c.dur.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=${fade.toFixed(2)},afade=t=out:st=${outAt.toFixed(2)}:d=${fade.toFixed(2)},adelay=${ms}|${ms},volume=0.9[m${i}]`);
    labels.push(`[m${i}]`);
  });
  filters.push(`${labels.join('')}amix=inputs=${labels.length}:duration=longest:dropout_transition=0:normalize=0,atrim=0:${seconds},apad=whole_dur=${seconds}[a]`);
  mixArgs.push('-filter_complex', filters.join(';'), '-map', '[a]', '-t', String(seconds), '-c:a', 'pcm_f32le', bed);
  await runFfmpeg(mixArgs);
  let current = bed;
  const voiced = (meta.sings || []).filter((e) => e[4] === 'voice' || e[4] === 'discord');
  const stride = Math.max(1, Math.ceil(voiced.length / 36));
  const events = voiced.filter((_, i) => i % stride === 0).slice(0, 36);
  if (events.length) {
    const bus = path.join(TMP, 'with-sings.wav');
    const args = ['-y', '-i', current];
    const filters = ['[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[base]'];
    const labels = ['[base]'];
    events.forEach((e, i) => {
      const pc = e[1], oct = e[2];
      const freq = Math.round(440 * Math.pow(2, (pc + 12 * (oct + 1) - 69) / 12));
      const ms = Math.max(0, Math.round(e[0] * 1000 / 30));
      const vol = e[4] === 'discord' ? 0.08 : 0.16;
      args.push('-f', 'lavfi', '-t', '0.28', '-i', `sine=frequency=${freq}:sample_rate=48000`);
      filters.push(`[${i + 1}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay=${ms}|${ms},volume=${vol}[s${i}]`);
      labels.push(`[s${i}]`);
    });
    status('mix sings ' + events.length);
    args.push('-filter_complex', `${filters.join(';')};${labels.join('')}amix=inputs=${labels.length}:duration=first:normalize=0,atrim=0:${seconds}[a]`,
      '-map', '[a]', '-t', String(seconds), '-c:a', 'pcm_f32le', bus);
    try {
      await runFfmpeg(args);
      current = bus;
    } catch (e) {
      status('sing bus skipped ' + String(e).slice(0, 200));
    }
  }
  const norm = path.join(TMP, 'norm.wav');
  await runFfmpeg(['-y', '-i', current, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'pcm_s16le', '-ar', '48000', norm]);
  const log = path.join(TMP, 'pass');
  status('encode pass 1 ' + FFMPEG);
  await runFfmpeg(['-y', '-i', silent, '-i', norm, '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
    '-b:v', '2200k', '-pass', '1', '-passlogfile', log, '-an', '-f', 'null', 'NUL']);
  status('encode pass 2');
  await runFfmpeg(['-y', '-i', silent, '-i', norm, '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
    '-b:v', '2200k', '-pass', '2', '-passlogfile', log,
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart', OUT]);
  const size = fs.statSync(OUT).size;
  status('WROTE ' + OUT + ' ' + size);
}

status('ffmpeg ' + FFMPEG);
try {
  const meta = await capture();
  if (!SMOKE) {
    await mixAndEncode(meta);
    status('TAKE-OK');
  }
} catch (e) {
  status('TAKE-FAIL ' + (e && e.stack ? e.stack : e));
  process.exitCode = 1;
}
