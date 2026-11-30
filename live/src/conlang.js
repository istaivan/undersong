// conlang.js — every name in Undersong comes from here.
//
// One proto-language, the Chord-tongue, has a root for each meaning. Every other tongue is made from its
// parent by ordered sound changes (languages.json), so a word in the youngest tongue still carries the
// shape of the eldest: the history of how the languages came into existence is the game's central plot,
// and the names on screen are its evidence. `etymology()` shows the chain for the Codex.

import { P } from './polyglot.js';

let L = null;               // languages.json
const byId = {};
const proto = {};           // meaning -> proto root
const cache = new Map();    // `${tongue}|${proto}` -> derived

export async function loadLanguages(url = 'data/languages.json') {
  L = await (await fetch(url)).json();
  for (const t of L.tongues) byId[t.id] = t;
  byId.hush = L.hush;
  const rng = P.makeRng(0xC40D);
  L.meanings.forEach((m, i) => { proto[m] = protoWord(0x1000 + i * 7919, 2 + (rng() % 2)); });
  return L;
}

export function tongues() { return L.tongues; }
export function tongue(id) { return byId[id]; }
export function meanings() { return L.meanings; }

/** A proto word of n syllables from the Chord-tongue's phonology (TinyGo's syllable picks behind P). */
export function protoWord(seed, n) {
  const ph = L.proto;
  const picks = P.pickSyllables(seed >>> 0, ph.C.length, ph.V.length, ph.patterns.length, n);
  let w = '';
  for (let i = 0; i < n; i++) {
    const pat = ph.patterns[picks[i * 4]], c = ph.C[picks[i * 4 + 1]], v = ph.V[picks[i * 4 + 2]];
    const c2 = ph.C[picks[i * 4 + 3]];
    for (const ch of pat) w += ch === 'C' ? c : ch === 'V' ? v : ch;
    if (pat === 'CVV') w = w.slice(0, -1) + ph.V[(picks[i * 4 + 2] + 3) % ph.V.length];
    if (i === n - 1 && pat === 'CV' && (seed & 3) === 0) w += c2.length === 1 ? c2 : '';
  }
  return w.replace(/(.)\1\1+/g, '$1$1');
}

function chain(id) {
  const out = [];
  let t = byId[id];
  while (t) { out.unshift(t); t = t.parent ? byId[t.parent] : null; }
  return out;
}

function applyChanges(word, t) {
  let w = word;
  for (const [from, to] of t.changes || []) {
    try { w = w.replace(new RegExp(from, 'g'), to); } catch { /* a bad rule is skipped, never fatal */ }
  }
  return w;
}

/** The form a proto word has reached in tongue `id`. */
export function derive(protoForm, id) {
  if (id === 'hush') return hushify(protoForm);
  const k = id + '|' + protoForm;
  if (cache.has(k)) return cache.get(k);
  let w = protoForm;
  for (const t of chain(id)) w = applyChanges(w, t);
  w = w.replace(/^-+|-+$/g, '') || protoForm;
  cache.set(k, w);
  return w;
}

/** Every stage of a proto word on its way to `id`, eldest first: the Codex's etymology line. */
export function etymology(protoForm, id) {
  const steps = [];
  let w = protoForm;
  for (const t of chain(id)) { w = applyChanges(w, t); steps.push({ tongue: t.id, form: w }); }
  return steps;
}

function hushify(w) {
  // the Hush flattens a word: every vowel to e, every consonant to a click
  const C = L.hush.C;
  let i = 0;
  return w.replace(/[āēīōū]/g, 'e').replace(/[aeiou]/g, 'e').replace(/[^e]/g, () => C[(i++) % C.length]).slice(0, 7);
}

const KIND_MEANINGS = {
  person: ['keeper', 'maker', 'wanderer', 'listener', 'elder', 'child', 'name', 'hand', 'eye', 'breath'],
  place: ['stair', 'door', 'well', 'tower', 'hearth', 'harbour', 'bridge', 'market', 'road', 'stone', 'water'],
  thing: ['lamp', 'bell', 'thread', 'mirror', 'glass', 'copper', 'salt', 'ember', 'ledger', 'root'],
  spell: ['song', 'chord', 'light', 'breath', 'silence', 'moon', 'frost', 'rain', 'ash', 'air'],
  beast: ['moon', 'frost', 'ash', 'rain', 'root', 'water', 'air', 'ember', 'eye', 'silence'],
};

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

/** A name of `kind` in tongue `id`, determined by `seed`. Returns { text, parts:[{meaning, proto}], tongue }. */
export function makeName(id, kind, seed) {
  const t = byId[id] || byId.common;
  const rng = P.makeRng((seed >>> 0) ^ 0x9e37);
  const pool = KIND_MEANINGS[kind] || KIND_MEANINGS.thing;
  const m1 = pool[rng() % pool.length];
  const m2 = L.meanings[rng() % L.meanings.length];
  const two = (rng() % 3) !== 0;
  let w = derive(proto[m1], id);
  if (two) w += derive(proto[m2], id).slice(0, 3 + (rng() % 2));
  if (id !== 'hush') {
    const sfx = (t.suffix && t.suffix[kind]) || [];
    if (sfx.length && (rng() % 2)) w = w.replace(/[aeiouāēīōūáéíóúöü]+$/i, '') + sfx[rng() % sfx.length];
  }
  w = w.replace(/(.)\1\1+/g, '$1$1').slice(0, 14);
  return { text: cap(w), tongue: t.id, parts: two ? [{ meaning: m1, proto: proto[m1] }, { meaning: m2, proto: proto[m2] }] : [{ meaning: m1, proto: proto[m1] }] };
}

/** An unidentified item's flavour title (scrolls, tinctures) in a tongue: two words, lowercase. */
export function flavourTitle(id, seed) {
  const a = makeName(id, 'thing', seed).text.toLowerCase();
  const b = makeName(id, 'spell', seed ^ 0x51).text.toLowerCase();
  return a + ' ' + b;
}

export function protoOf(meaning) { return proto[meaning]; }
