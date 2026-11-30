// test_splash.mjs — focused checks: line-count splash data + high-score reset. Run: node tools/test_splash.mjs
import assert from 'node:assert';
globalThis.localStorage = { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = v; }, removeItem(k) { delete this._m[k]; } };
const Save = await import('../live/src/save.js');
const { LINECOUNT } = await import('../live/src/linecount.js');
assert.ok(LINECOUNT.rows.length >= 10 && LINECOUNT.code > 0 && LINECOUNT.total > LINECOUNT.code, 'linecount rows/totals sane');
assert.strictEqual(LINECOUNT.rows.reduce((a, r) => a + r[1], 0), LINECOUNT.code, 'rows sum to hand-written code');
Save.addScore({ initials: 'AAA', score: 10, name: 't', depth: 1, when: 1 });
assert.strictEqual(Save.scores().length, 1, 'score stored');
Save.clearScores();
assert.deepStrictEqual(Save.scores(), [], 'scores cleared by reset');
assert.strictEqual(Save.qualifies(0), false, 'zero never qualifies');
console.log('test_splash OK');
