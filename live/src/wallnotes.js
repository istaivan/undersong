// wallnotes.js — jokes on the chamber walls, in square notation.
//
// Four-line staff, square noteheads, stems. The neumes are the medieval ones:
// punctum (a square), virga (a square with a stem), podatus (two squares, low then high),
// climacus (a virga, then two diamonds stepping down).
// Local space: +X along the wall, +Y up, the ink sits on +Z in front of a bone card.
// A renderer can parent `group` or the plaque this adds. This file does not import three.

const INK = 0x0b0a14;
const AMBER = 0xe8b45a;
const VERD = 0x4fb3a3;
const BONE = 0xe9e2cf;
const MAG = 0xe0408a;

const SWATCH = { ink: INK, amber: AMBER, verd: VERD, bone: BONE, mag: MAG };

// One joke per chamber, cycling. Each one uses all four neumes.
const JOKES = [
  {
    id: 'false-bow',
    caption: 'The bow keeps sitting down too early.',
    staves: 1,
    marks: [
      ['punctum', 0.50, 4, 'ink'],
      ['virga', 0.72, 5, 'verd'],
      ['podatus', 0.96, 3, 'amber'],
      ['rest', 1.22, 4, 'amber'],
      ['climacus', 1.36, 6, 'ink'],
      ['bar', 1.74, 3, 'ink'],
      ['punctum', 1.88, 4, 'mag'],
    ],
  },
  {
    id: 'one-syllable',
    caption: 'Two lines, one syllable, then they agree.',
    staves: 2,
    marks: [
      ['podatus', 0.50, 3, 'amber', 1],
      ['virga', 0.82, 6, 'verd', 1],
      ['punctum', 1.06, 5, 'ink', 1],
      ['punctum', 1.62, 4, 'mag', 1],
      ['climacus', 0.50, 5, 'verd', 0],
      ['punctum', 0.96, 3, 'ink', 0],
      ['podatus', 1.16, 2, 'amber', 0],
      ['punctum', 1.62, 4, 'mag', 0],
    ],
  },
  {
    id: 'one-thump',
    caption: 'A soft theme, one rude chord, then manners.',
    staves: 1,
    marks: [
      ['soft', 0.48, 3, 'ink'],
      ['soft', 0.64, 3, 'ink'],
      ['soft', 0.80, 3, 'ink'],
      ['soft', 0.96, 3, 'ink'],
      ['thump', 1.20, 3, 'mag'],
      ['podatus', 1.52, 3, 'verd'],
      ['climacus', 1.78, 5, 'ink'],
    ],
  },
  {
    id: 'four-keys',
    caption: 'Four endings, and none of them share a key.',
    staves: 1,
    marks: [
      ['virga', 0.48, 1, 'amber'],
      ['virga', 0.70, 8, 'verd'],
      ['virga', 0.92, 0, 'ink'],
      ['virga', 1.14, 6, 'mag'],
      ['podatus', 1.38, 2, 'ink'],
      ['climacus', 1.64, 7, 'verd'],
      ['punctum', 2.02, 4, 'amber'],
    ],
  },
];

function resolveThree(THREE) {
  const globalT = typeof globalThis !== 'undefined' ? globalThis.THREE : undefined;
  const T = (THREE && typeof THREE.Mesh === 'function') ? THREE : globalT;
  if (!T || typeof T.Group !== 'function' || typeof T.Mesh !== 'function' || typeof T.BoxGeometry !== 'function') return null;
  return T;
}

function paint(T, hex) {
  const params = { color: hex };
  if (T.DoubleSide != null) params.side = T.DoubleSide;
  const Ctor = typeof T.MeshLambertMaterial === 'function' ? T.MeshLambertMaterial
    : typeof T.MeshBasicMaterial === 'function' ? T.MeshBasicMaterial : null;
  if (!Ctor) return null;
  const m = new Ctor(params);
  try {
    if (m && m.emissive && typeof m.emissive.setHex === 'function') m.emissive.setHex(hex);
    if (m && 'emissiveIntensity' in m) m.emissiveIntensity = 0.32;
  } catch { /* the flat colour still reads */ }
  return m;
}

function mesh(T, parent, geo, material, x, y, z, rz) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z || 0.02);
  if (rz) m.rotation.z = rz;
  parent.add(m);
  return m;
}

function makeGeos(T) {
  return {
    card1: new T.BoxGeometry(2.24, 1.22, 0.012),
    card2: new T.BoxGeometry(2.24, 1.86, 0.012),
    line: new T.BoxGeometry(1.9, 0.012, 0.01),
    ledger: new T.BoxGeometry(0.2, 0.01, 0.01),
    sq: new T.BoxGeometry(0.09, 0.09, 0.016),
    stem: new T.BoxGeometry(0.012, 0.26, 0.012),
    rest: new T.BoxGeometry(0.014, 0.16, 0.012),
    bar: new T.BoxGeometry(0.014, 0.44, 0.012),
    bigSq: new T.BoxGeometry(0.2, 0.2, 0.022),
    bigStem: new T.BoxGeometry(0.02, 0.58, 0.016),
    dia: new T.BoxGeometry(0.068, 0.068, 0.014),
    join: new T.BoxGeometry(0.012, 0.15, 0.01),
    flag: new T.BoxGeometry(0.07, 0.012, 0.01),
    rule: new T.BoxGeometry(2.08, 0.014, 0.01),
  };
}

/** Pitch 0 sits on the bottom line of a four-line staff. */
function py(y0, pitch) { return y0 + pitch * 0.06; }

function drawStaff(T, parent, geos, mats, y0) {
  for (let i = 0; i < 4; i++) {
    const line = mesh(T, parent, geos.line, mats.ink, 1.12, py(y0, i * 2), 0.012);
    line.userData.neume = 'staff';
  }
  // A square-notation C clef: stemmed note on the middle line, two short flags to the left.
  const clef = mesh(T, parent, geos.sq, mats.ink, 0.3, py(y0, 4), 0.03);
  clef.userData.neume = 'clef';
  const stem = mesh(T, parent, geos.stem, mats.ink, 0.346, py(y0, 4) + 0.1, 0.03);
  stem.userData.neume = 'clef';
  mesh(T, parent, geos.flag, mats.ink, 0.22, py(y0, 4) + 0.06, 0.03).userData.neume = 'clef';
  mesh(T, parent, geos.flag, mats.ink, 0.22, py(y0, 4) - 0.04, 0.03).userData.neume = 'clef';
}

function ledgerIfNeeded(T, parent, geos, mats, x, y0, pitch) {
  if (pitch < 8 && pitch > -2) return;
  const onLine = pitch % 2 === 0 ? pitch : pitch + 1;
  const led = mesh(T, parent, geos.ledger, mats.ink, x, py(y0, onLine), 0.016);
  led.userData.neume = 'ledger';
}

function drawMark(T, parent, geos, mats, y0, kind, x, pitch, swatch) {
  const mat = mats[swatch] || mats.ink;
  const y = py(y0, pitch);
  const tag = (m, name) => { m.userData.neume = name; return m; };
  if (kind === 'punctum' || kind === 'soft') {
    const m = tag(mesh(T, parent, geos.sq, mat, x, y, 0.03), 'punctum');
    if (kind === 'soft') m.scale.set(0.62, 0.62, 1);
    return;
  }
  if (kind === 'virga') {
    ledgerIfNeeded(T, parent, geos, mats, x, y0, pitch);
    tag(mesh(T, parent, geos.sq, mat, x, y, 0.03), 'virga');
    tag(mesh(T, parent, geos.stem, mat, x + 0.046, y + 0.11, 0.03), 'virga');
    return;
  }
  if (kind === 'thump') {
    tag(mesh(T, parent, geos.bigSq, mat, x, y, 0.036), 'virga');
    tag(mesh(T, parent, geos.bigStem, mat, x + 0.1, y + 0.24, 0.036), 'virga');
    return;
  }
  if (kind === 'podatus') {
    const y2 = py(y0, pitch + 2);
    tag(mesh(T, parent, geos.sq, mat, x, y, 0.03), 'podatus');
    tag(mesh(T, parent, geos.sq, mat, x + 0.06, y2, 0.03), 'podatus');
    tag(mesh(T, parent, geos.join, mat, x + 0.1, (y + y2) / 2, 0.028), 'podatus');
    return;
  }
  if (kind === 'climacus') {
    tag(mesh(T, parent, geos.sq, mat, x, y, 0.03), 'climacus');
    tag(mesh(T, parent, geos.stem, mat, x + 0.046, y + 0.11, 0.03), 'climacus');
    tag(mesh(T, parent, geos.dia, mat, x + 0.15, py(y0, pitch - 1), 0.03, Math.PI / 4), 'climacus');
    tag(mesh(T, parent, geos.dia, mat, x + 0.27, py(y0, pitch - 2), 0.03, Math.PI / 4), 'climacus');
    return;
  }
  if (kind === 'rest') {
    tag(mesh(T, parent, geos.rest, mat, x, y, 0.03), 'rest');
    return;
  }
  if (kind === 'bar') {
    tag(mesh(T, parent, geos.bar, mat, x, y, 0.028), 'bar');
  }
}

/**
 * Add one wall joke, in square notation, onto `group`.
 * `THREE` may be the module namespace render3d already uses, or omitted when that
 * same namespace is the global. Returns the plaque, or the group if nothing could be built.
 * Does not throw.
 * @param {object} group parent a renderer can keep or move onto a wall
 * @param {object} THREE three.js namespace
 * @param {number} chamberIndex picks the joke
 */
export function attachWallJokes(group, THREE, chamberIndex) {
  try {
    const T = resolveThree(THREE);
    if (!group || typeof group.add !== 'function' || !T) return group || null;
    const idx = Number.isFinite(chamberIndex) ? (chamberIndex | 0) : 0;
    const joke = JOKES[((idx % 4) + 4) % 4];
    const mats = {
      ink: paint(T, INK), amber: paint(T, AMBER), verd: paint(T, VERD), bone: paint(T, BONE), mag: paint(T, MAG),
    };
    if (!mats.ink || !mats.bone) return group;
    const geos = makeGeos(T);
    const plaque = new T.Group();
    plaque.name = 'wall-joke';
    plaque.userData = {
      wallJoke: true,
      chamberIndex: idx,
      joke: joke.id,
      notation: 'punctum virga podatus climacus',
      caption: joke.caption,
      palette: ['ink', 'amber', 'verdigris', 'bone', 'magenta'],
    };
    const two = joke.staves === 2;
    const card = mesh(T, plaque, two ? geos.card2 : geos.card1, mats.bone, 1.12, two ? 0.84 : 0.42, 0);
    card.userData.neume = 'card';
    const ruleY = two ? 0.02 : 0.02;
    const rule = mesh(T, plaque, geos.rule, mats.amber, 1.12, ruleY, 0.014);
    rule.userData.neume = 'rule';
    const y0 = two ? 0.22 : 0.16;
    drawStaff(T, plaque, geos, mats, y0);
    if (two) drawStaff(T, plaque, geos, mats, y0 + 0.74);
    for (const mark of joke.marks) {
      const staff = mark[4] ? y0 + 0.74 : y0;
      drawMark(T, plaque, geos, mats, staff, mark[0], mark[1], mark[2], mark[3]);
    }
    group.add(plaque);
    return plaque;
  } catch {
    return group || null;
  }
}
