// save.js — eight named journey files (J on the title opens them) and the Hall of Echoes (high scores).
// Every read and write is wrapped: a blocked or full localStorage must never stop the game.

const KEY = 'undersong.v1.';
export const SLOTS = 8;

function get(k) { try { const s = localStorage.getItem(KEY + k); return s ? JSON.parse(s) : null; } catch { return null; } }
function set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch { return false; } }
function del(k) { try { localStorage.removeItem(KEY + k); } catch { /* */ } }

export function list() { const out = []; for (let i = 0; i < SLOTS; i++) out.push(get('file' + i)); return out; }
export function firstFreeSlot() { return list().findIndex((x) => !x); } // -1 when full: a title-started run then plays unslotted, never overwriting

function strip(obj) {
  // objects are saved as ids; the game resolves them back from content on load
  return JSON.parse(JSON.stringify(obj, (k, v) => (v && typeof v === 'object' && v.id && v.cat && k !== '' ? { id: v.id } : v)));
}
export function store(slot, data) { return set('file' + slot, strip({ v: 1, ...data })); }
export function load(slot) { const s = get('file' + slot); if (s && s.v != null && s.v > 1) return null; return s; }
export function erase(slot) { del('file' + slot); }

export function scores() { return get('scores') || []; }
export function clearScores() { del('scores'); }
export function qualifies(score) { const s = scores(); return score > 0 && (s.length < 10 || score > s[s.length - 1].score); }
export function addScore(entry) {
  const s = scores(); s.push(entry); s.sort((a, b) => b.score - a.score);
  set('scores', s.slice(0, 10)); return s.slice(0, 10);
}
export function prefs() { return get('prefs') || { music: 0.8, sfx: 0.8, muted: false }; }
export function savePrefs(p) { set('prefs', p); }
