// main.js — boot, input, the loop.
import * as THREE from 'three';
import { loadLanguages } from './conlang.js';
import { buildContent } from './content.js';
import { View, CS } from './render3d.js';
import { MusicEngine } from './music_engine.js';
import { Game } from './game.js';
import { UI, DECK } from './ui.js';
import * as Save from './save.js';
import { VERSION } from './version.js';

const $ = (id) => document.getElementById(id);

function stubHUD() {
  const h = { nowPlaying() {}, setSection() {}, level() {}, onMute() {}, onVolume() {}, onSkip() {}, setMuted() {}, setVolumes() {}, setCollapsed() {}, setSplash() {}, show() {}, hide() {} };
  return h;
}

async function boot() {
  const status = $('boot');
  const say = (t) => { if (status) status.textContent = t; };
  say('tuning the tongues…');
  await loadLanguages('data/languages.json');
  say('reading the Undersong…');
  let map;
  try { map = await (await fetch('data/music_map.json')).json(); }
  catch { say('The music map is missing (data/music_map.json).'); return; }
  let voices = null;
  try { const r = await fetch('assets/voice/voices.json'); if (r.ok) voices = await r.json(); } catch { /* voices optional */ }
  const C = buildContent(map);
  // attach invented verse names to tracks for the music panel
  map.tracks.forEach((t) => { const v = C.verses.find((x) => x.from === t.id); if (v) t.verse = v.name; });

  let hud = stubHUD();
  try {
    const M = await import('./musichud.js');
    hud = new M.MusicHUD({ root: document.body, fallbackUrls: map.fallback_urls || {} });
    hud.setSplash(true);
    hud.show();
  } catch (e) { console.warn('music panel unavailable', e); }

  const view = new View($('gl'));
  say('lighting the lamps…');
  await view.loadArt();
  const ui = new UI($('ui'));
  await ui.loadImages();
  const music = new MusicEngine(map, hud);
  const prefs = Save.prefs();
  music.setVolumes(prefs.music, prefs.sfx, prefs.speech ?? 0.8); music.setMuted(prefs.muted);
  hud.setVolumes(prefs.music, prefs.sfx, prefs.speech ?? 0.8); hud.setMuted(prefs.muted);
  hud.onMute((b) => { music.setMuted(b); Save.savePrefs({ ...Save.prefs(), muted: b }); });
  hud.onVolume((m, s, v) => { music.setVolumes(m, s, v); Save.savePrefs({ ...Save.prefs(), music: m, sfx: s, speech: v ?? 0.8 }); });
  hud.onSkip(() => { unlock(); if (hud.noteSkip) hud.noteSkip(music.skip()); else music.skip(); });

  const game = new Game({ view, music, hud, ui, C, map, voices });
  window.undersong = { game, VERSION };
  if (status) status.remove();

  // the extra languages load after the title is up; the JS twins play until each passes its gate
  setTimeout(async () => { try { const W = await import('./polyglot_wasm.js'); await W.bootPolyglot(); } catch (e) { console.info('polyglot modules not present; JS twins playing', e?.message || e); } }, 400);

  // ---------------------------------------------------------------- input
  const gl = $('gl');
  let leaveArm = 0;
  const unlock = () => { if (!music.ctx) { music.unlock(); music.playTheme(); } else music.unlock(); };
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.closest?.('.ushud'))) return;
    unlock();
    const st = game.state;
    if (st === 'splash') {
      if (game.scoreArm) { game.scoreArm = false; if (code === 'KeyY') Save.clearScores(); return; }
      if (code === 'KeyR' && DECK[ui.page] === 'scores') { game.scoreArm = true; return; }
      if (code === 'Space' || code === 'Enter') { e.preventDefault(); game.newRun(); hud.show(); return; }
      if (code === 'KeyJ') { e.preventDefault(); game.state = 'files'; game.fileSel = 0; return; }
      if (code === 'KeyX' || code === 'ArrowRight' || code === 'PageDown') { ui.next(); return; }
      if (code === 'KeyZ' || code === 'ArrowLeft') { ui.prev(); return; }
      if (code === 'ArrowDown') { ui.scroll += 40; ui.hold = true; return; }
      if (code === 'ArrowUp') { ui.scroll = Math.max(0, ui.scroll - 40); return; }
      if (code === 'Escape' && window.undersongDesktop) { if (leaveArm && performance.now() - leaveArm < 1500) window.close(); leaveArm = performance.now(); }
      return;
    }
    if (st === 'files') {
      const files = Save.list();
      game.fileMsg = '';
      if (game.fileArm) { game.fileArm = false; if (code === 'KeyY') Save.erase(game.fileSel); return; }
      if (code === 'ArrowDown') game.fileSel = (game.fileSel + 1) % Save.SLOTS;
      if (code === 'ArrowUp') game.fileSel = (game.fileSel + Save.SLOTS - 1) % Save.SLOTS;
      const d = /^Digit([1-8])$/.exec(code); if (d) game.fileSel = Number(d[1]) - 1;
      if (code === 'Delete' || code === 'Backspace') { if (files[game.fileSel]) game.fileArm = true; }
      if (code === 'Enter' || code === 'Space') { if (files[game.fileSel]) { if (game.loadRun(game.fileSel)) hud.show(); else game.fileMsg = 'this journey cannot be read'; } else { game.newRun(game.fileSel); hud.show(); } }
      if (code === 'Escape') { game.state = 'splash'; ui.page = 0; ui.pageT = 0; ui.scroll = 0; }
      e.preventDefault(); return;
    }
    if (st === 'shop') { e.preventDefault(); game.shopKey(code); return; }
    if (st === 'pack') {
      e.preventDefault();
      if (code === 'Tab' || code === 'Escape' || code === 'KeyI') { game.state = 'play'; return; }
      if (code === 'ArrowDown') game.packSel = Math.min(game.player.inv.length - 1, (game.packSel || 0) + 1);
      if (code === 'ArrowUp') game.packSel = Math.max(0, (game.packSel || 0) - 1);
      if (code === 'Enter') game.use(game.packSel || 0);
      const m = /^Key([A-Z])$/.exec(code); if (m && !['KeyI'].includes(code)) { const i = m[1].charCodeAt(0) - 65; if (i < game.player.inv.length) game.use(i); }
      return;
    }
    if (st === 'map' || st === 'codex') { if (code === 'KeyM' || code === 'KeyK' || code === 'Escape') game.state = 'play'; e.preventDefault(); return; }
    if (st === 'paused') {
      e.preventDefault();
      if (code === 'Escape' || code === 'KeyP' || code === 'Enter' || code === 'Space') game.state = 'play';
      if (code === 'KeyS') { game.saveRun(); game.say('Journey saved.', 'good'); game.state = 'play'; }
      if (code === 'KeyQ') { game.saveRun(); game.state = 'splash'; ui.page = 0; ui.pageT = 0; ui.scroll = 0; hud.hide(); }
      return;
    }
    if (st === 'dead' || st === 'win') {
      if ((code === 'Enter' || code === 'Space' || code === 'Escape') && performance.now() - game.endT > 1200) { if (Save.qualifies(game.final.score)) { game.state = 'initials'; game.initials = ''; } else { game.state = 'splash'; ui.page = DECK.indexOf('scores'); ui.pageT = 0; ui.scroll = 0; hud.hide(); } }
      return;
    }
    if (st === 'initials') {
      e.preventDefault();
      if (code === 'Escape') { game.state = 'splash'; ui.page = DECK.indexOf('scores'); ui.pageT = 0; ui.scroll = 0; hud.hide(); return; }
      const m = /^Key([A-Z])$/.exec(code) || /^Digit([0-9])$/.exec(code);
      if (m && game.initials.length < 3) game.initials += m[1];
      if (code === 'Backspace') game.initials = game.initials.slice(0, -1);
      if (code === 'Enter' && game.initials.length === 3) { Save.addScore({ initials: game.initials, ...game.final, when: Date.now() }); game.state = 'splash'; ui.page = DECK.indexOf('scores'); ui.pageT = 0; ui.scroll = 0; hud.hide(); }
      return;
    }
    // play
    if (code === 'Tab' || code === 'KeyI') { e.preventDefault(); game.state = 'pack'; game.packSel = 0; ui.releasePointer(); return; }
    if (code === 'KeyM') { game.state = 'map'; return; }
    if (code === 'KeyK') { game.state = 'codex'; return; }
    if (code === 'Escape' || code === 'KeyP') { game.state = 'paused'; ui.releasePointer(); return; }
    if (code === 'KeyQ') { game.player.note = (game.player.note + 11) % 12; return; }
    if (code === 'KeyE') { game.player.note = (game.player.note + 1) % 12; return; }
    if (code === 'Space') { e.preventDefault(); game.singNote(); return; }
    const d = /^Digit([1-6])$/.exec(code); if (d) { game.cast(Number(d[1]) - 1); return; }
    if (code === 'KeyF') { game.interactAt = performance.now(); game.interact(); game.keys.add(code); return; }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault();
    game.keys.add(code);
  });
  window.addEventListener('keyup', (e) => game.keys.delete(e.code));
  window.addEventListener('blur', () => game.keys.clear());
  gl.addEventListener('mousedown', (e) => {
    unlock();
    if (game.state === 'splash') return;
    if (game.state === 'paused') { game.state = 'play'; return; }
    if (game.state !== 'play') return;
    if (document.pointerLockElement !== gl) { try { gl.requestPointerLock(); } catch { /* */ } return; }
    if (e.button === 0) game.singNote();
    if (e.button === 2) game.cast(0);
  });
  gl.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('mousemove', (e) => { if (document.pointerLockElement === gl) { game.mouse.dx += e.movementX; game.mouse.dy += e.movementY; } });
  window.addEventListener('wheel', (e) => { if (game.state === 'splash') ui.wheelSplash(e); }, { passive: true, capture: true });
  gl.addEventListener('wheel', (e) => { if (game.state === 'play') game.player.note = (game.player.note + (e.deltaY > 0 ? 1 : 11)) % 12; }, { passive: true });
  window.addEventListener('pointerdown', unlock, { once: false });

  // ---------------------------------------------------------------- the loop
  const v3 = new THREE.Vector3();
  const project = (x, y, h) => {
    v3.set(x * CS, h, y * CS).project(view.camera);
    if (v3.z > 1) return null;
    return { x: (v3.x + 1) / 2 * ui.cv.width, y: (1 - v3.y) / 2 * ui.cv.height };
  };
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const st = game.state;
    hud.setSplash(st === 'splash' || st === 'files');
    if (st === 'splash') ui.drawSplash(game, dt);
    else if (st === 'files') ui.drawFiles(game);
    else {
      game.update(dt);
      const L = game.level;
      if (L) {
        const cam = { x: game.player.x * CS, z: game.player.y * CS };
        view.syncPeople([...L.people, ...L.itemsLive], cam);
        view.syncNotes(game.notes);
        view.render(game.player, dt, game.light);
      }
      ui.drawHUD(game, project);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

boot().catch((e) => { console.error(e); const b = document.getElementById('boot'); if (b) b.textContent = 'Undersong could not start: ' + (e && e.message ? e.message : e); });
