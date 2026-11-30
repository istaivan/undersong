#!/usr/bin/env node
// Undersong parity gate: instantiate every module listed in live/polyitch/modules.json and run its
// boot gate (live/src/polyglot_wasm.js GATES) against its JS twin (live/src/polyglot.js JS_TWINS).
// A module that is missing, throws, or differs anywhere is a failure. With --prune, failures are
// removed from modules.json (Malbolge's word.mal rides with its vm.wasm) so the page never asks
// for them and their JS twins play. Exit 0 only if every listed job passes.
//   node tools/parity.mjs [--prune] [--base <polyitch-dir>]
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WRAPPERS, GATES, JOBS, instantiate } from '../live/src/polyglot_wasm.js';
import { JS_TWINS } from '../live/src/polyglot.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const prune = args.includes('--prune');
const baseArg = args[args.indexOf('--base') + 1];
const base = args.includes('--base') && baseArg ? path.resolve(baseArg) : path.join(root, 'live', 'polyitch');
const MALBOLGE_PROGRAM = 'pkg-malbolge/word.mal';

const listedPath = path.join(base, 'modules.json');
let listed = [];
try { listed = JSON.parse(await readFile(listedPath, 'utf8')); } catch (e) {
  console.error(`PARITY FAIL  cannot read ${listedPath}: ${e.message}`); process.exit(1);
}
if (!Array.isArray(listed)) { console.error('PARITY FAIL  modules.json is not an array'); process.exit(1); }

const order = ['makeRng', ...Object.keys(JOBS).filter((k) => k !== 'makeRng')];
const failedPaths = new Set();
let passed = 0, failed = 0, skipped = 0;
console.log('POLYITCH PARITY -- UNDERSONG');
console.log('='.repeat(72));

for (const name of order) {
  const [lang, rel, kind] = JOBS[name];
  if (!listed.includes(rel)) { skipped++; console.log(`  skip  ${lang.padEnd(15)} ${name}  (not in modules.json)`); continue; }
  const file = path.join(base, ...rel.split('/'));
  const t0 = Date.now();
  try {
    if (!existsSync(file)) throw new Error('file missing');
    const bytes = await readFile(file);
    if (!bytes.length) throw new Error('file empty');
    const ex = await instantiate(bytes, kind);
    let program = null;
    if (name === 'malbolgeWord') {
      if (!listed.includes(MALBOLGE_PROGRAM)) throw new Error('word.mal not in modules.json');
      program = new Uint8Array(await readFile(path.join(base, ...MALBOLGE_PROGRAM.split('/'))));
    }
    const fn = WRAPPERS[name](ex, program);
    // Run the gate twice: a stateful module that only matches once must not ship.
    const ok = GATES[name](JS_TWINS[name], fn) && GATES[name](JS_TWINS[name], fn);
    if (!ok) throw new Error('gate failed (differs from JS twin)');
    passed++; console.log(`  PASS  ${lang.padEnd(15)} ${name.padEnd(14)} ${rel}  (${bytes.length} B, ${Date.now() - t0} ms)`);
  } catch (e) {
    failed++; failedPaths.add(rel);
    if (name === 'malbolgeWord') failedPaths.add(MALBOLGE_PROGRAM);
    console.log(`  FAIL  ${lang.padEnd(15)} ${name.padEnd(14)} ${rel}: ${e.message}`);
  }
}

console.log('='.repeat(72));
console.log(`  parity: ${passed} passed, ${failed} failed, ${skipped} not listed`);

if (failed && prune) {
  const kept = listed.filter((p) => !failedPaths.has(p)).sort();
  await writeFile(listedPath, JSON.stringify(kept), 'utf8');
  console.log(`  pruned ${[...failedPaths].join(', ')} from modules.json (${kept.length} files remain)`);
}
process.exit(failed ? 1 : 0);
