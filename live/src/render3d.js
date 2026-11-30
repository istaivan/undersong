// render3d.js — the first-person view. Three.js (MIT) draws; everything it draws is ours.
//
// Walls are instanced boxes cut from the art strips (each strip holds four tileable variants; vork and
// polyasset texstrip made them). People are billboards cut from vork turntable strips, eight directions, the
// frame chosen from where the camera stands. If any art is missing, a procedural canvas stands in, so the
// game never waits on a file.

import * as THREE from 'three';
import { F } from './world.js';
import { STRATUM_COUNT } from './lore.js';
import { P } from './polyglot.js';

export const CS = 2;            // metres per cell
const MOVE_LOOK = {
  0: { fog: 0x241c36, amb: 0x5a4d78, wallH: 3.4, tint: 0xe8b45a, name: 'town' },
  1: { fog: 0x261a0f, amb: 0x4d3a26, wallH: 3.2, tint: 0xe8b45a, name: 'hearth' },
  2: { fog: 0x0c1f1a, amb: 0x245044, wallH: 4.2, tint: 0x4fb3a3, name: 'verdigris' },
  3: { fog: 0x140a1c, amb: 0x2e1a38, wallH: 5.0, tint: 0xe0408a, name: 'signal' },
};

function loadImage(src) {
  return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}

function procTexture(kind, mv, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const rng = P.makeRng(seed);
  const base = mv === 2 ? [40, 92, 80] : mv === 3 ? [22, 18, 30] : mv === 0 ? [70, 62, 72] : [120, 96, 70];
  g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const v = (rng() % 40) - 20;
    g.fillStyle = `rgba(${base[0] + v},${base[1] + v},${base[2] + v},0.5)`;
    g.fillRect(rng() % 128, rng() % 128, 2 + (rng() % 4), 2 + (rng() % 4));
  }
  if (kind === 'wall') {
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
      for (let x = (y / 32) % 2 ? 0 : 32; x < 128; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
    if (mv === 3) { g.strokeStyle = 'rgba(224,64,138,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 70); g.lineTo(50, 70); g.lineTo(60, 80); g.lineTo(128, 80); g.stroke(); }
    if (mv === 1) { g.fillStyle = 'rgba(232,180,90,0.25)'; g.fillRect(56, 40, 4, 18); g.fillRect(52, 50, 12, 3); }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  return t;
}

function sliceStrip(im, cells) {
  const out = [];
  const cw = Math.floor(im.width / cells);
  for (let i = 0; i < cells; i++) {
    const c = document.createElement('canvas'); c.width = cw; c.height = im.height;
    c.getContext('2d').drawImage(im, i * cw, 0, cw, im.height, 0, 0, cw, im.height);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    out.push(t);
  }
  return out;
}

function figureFallback(arch) {
  const c = document.createElement('canvas'); c.width = 192 * 8; c.height = 256;
  const g = c.getContext('2d');
  for (let f = 0; f < 8; f++) {
    const ox = f * 192, cx = ox + 96;
    g.fillStyle = '#dcd6ca';
    if (arch === 'beast') { g.beginPath(); g.ellipse(cx, 170, 70, 34, 0, 0, 7); g.fill(); g.beginPath(); g.arc(cx + (f < 4 ? 58 : -58), 135, 24, 0, 7); g.fill(); for (const lx of [-45, -15, 15, 45]) g.fillRect(cx + lx - 6, 190, 12, 56); }
    else if (arch === 'winged') { g.beginPath(); g.moveTo(cx, 80); g.lineTo(cx - 90, 120 + (f % 2) * 20); g.lineTo(cx, 160); g.lineTo(cx + 90, 120 + (f % 2) * 20); g.fill(); g.beginPath(); g.arc(cx, 70, 22, 0, 7); g.fill(); g.fillRect(cx - 14, 150, 28, 80); }
    else if (arch === 'construct') { g.fillRect(cx - 34, 40, 68, 200); g.fillStyle = '#ffffff'; g.fillRect(cx - 22, 58, 44, 30); g.fillStyle = '#dcd6ca'; g.fillRect(cx - 52, 96, 18, 110); g.fillRect(cx + 34, 96, 18, 110); }
    else { g.beginPath(); g.moveTo(cx, 60); g.lineTo(cx - 52, 250); g.lineTo(cx + 52, 250); g.fill(); g.beginPath(); g.arc(cx, 58, 26, 0, 7); g.fill(); }
  }
  return c;
}

function iconTexture(cat) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const col = { instrument: '#e8b45a', vestment: '#c9b8e8', lantern: '#ffd27a', oil: '#a07a3a', food: '#c8a070', tincture: '#4fb3a3', scroll: '#e9e2cf',
    ring: '#ffe08a', amulet: '#ff9ac8', fork: '#bfe8ff', bellstaff: '#ffd0a0', pitchpipe: '#a0ffd0', versebook: '#ffb060', treasure: '#ffe060', shard: '#e0408a' }[cat] || '#ffffff';
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function glowTexture(rgb) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, `rgba(${rgb},0.9)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); return t;
}

function labelTexture(text, planeW, planeH) {
  const c = document.createElement('canvas');
  const aspect = planeW / Math.max(planeH, 0.001);
  c.width = 512;
  c.height = Math.max(72, Math.round(c.width / aspect));
  const g = c.getContext('2d');
  const padX = 28;
  const family = '"Undersong Neume", Georgia, serif';
  let size = Math.max(18, Math.floor(c.height * 0.62));
  g.font = `${size}px ${family}`;
  while (size > 16 && g.measureText(text).width > c.width - padX * 2) {
    size -= 2;
    g.font = `${size}px ${family}`;
  }
  g.fillStyle = 'rgba(11,10,20,0.88)';
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(233,226,207,0.55)';
  g.lineWidth = 4;
  g.strokeRect(5, 5, c.width - 10, c.height - 10);
  g.fillStyle = '#e9e2cf';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, c.height / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Street side of a shop door. The door cell is the open cell on the rect's edge;
// outward points away from the interior. PlaneGeometry faces +Z, and yaw turns
// that normal onto the street: south 0, north PI, east +PI/2, west -PI/2.
function shopOutward(shop) {
  const door = shop.door, rect = shop.rect;
  if (door.y <= rect.y) return { x: 0, y: -1, yaw: Math.PI };
  if (door.y >= rect.y + rect.h - 1) return { x: 0, y: 1, yaw: 0 };
  if (door.x <= rect.x) return { x: -1, y: 0, yaw: -Math.PI / 2 };
  return { x: 1, y: 0, yaw: Math.PI / 2 };
}

// ===========================================================================
// HALL PEOPLE — gel, gleam, warden, voicer, mender
// Silhouettes follow tools/vork/figures_v056.py (turntables were not rendered).
// House colours only: ink, amber, verdigris, bone, magenta. No bright white, no red.
// They join the people list this view already draws. A sung note calms them on the
// same attune path as every other person. Stun holds them still, so they never
// sing a hostile note back, and nothing in this section wounds them.
// ===========================================================================

const HALL_INK = 0x0b0a14;
const HALL_AMBER = 0xe8b45a;
const HALL_VERDIGRIS = 0x4fb3a3;
const HALL_BONE = 0xe9e2cf;
const HALL_MAGENTA = 0xe0408a;
const HALL_KINDS = ['gel', 'gleam', 'warden', 'voicer', 'mender'];

function hallCloth(color, glow) {
  return new THREE.MeshLambertMaterial({ color, emissive: glow ? color : HALL_INK, emissiveIntensity: glow || 0 });
}

function hallPart(group, geometry, material, x, y, z, rotation) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  if (rotation) mesh.rotation.set(rotation[0] || 0, rotation[1] || 0, rotation[2] || 0);
  group.add(mesh);
  return mesh;
}

function buildGel() {
  // Rest Gel: droplet dome, bone note-core, tilted amber orbit. Ortho height 1.90.
  const group = new THREE.Group();
  const dome = hallCloth(HALL_VERDIGRIS, 0.16);
  dome.transparent = true; dome.opacity = 0.58; dome.depthWrite = false;
  const bone = hallCloth(HALL_BONE, 0.28);
  const amber = hallCloth(HALL_AMBER, 0.4);
  const verd = hallCloth(HALL_VERDIGRIS, 0.32);
  const ink = hallCloth(HALL_INK, 0);
  hallPart(group, new THREE.TorusGeometry(0.48, 0.05, 8, 22), verd, 0, 0.06, 0, [-Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.CylinderGeometry(0.46, 0.5, 0.06, 18), verd, 0, 0.04, 0);
  const body = hallPart(group, new THREE.SphereGeometry(0.58, 18, 14), dome, 0, 0.78, 0);
  body.scale.set(1.02, 1.28, 0.96);
  hallPart(group, new THREE.SphereGeometry(0.07, 10, 8), bone, 0, 1.52, 0.02);
  hallPart(group, new THREE.SphereGeometry(0.1, 10, 8), amber, 0, 0.7, 0.48);
  hallPart(group, new THREE.OctahedronGeometry(0.16), bone, 0, 0.72, 0.02);
  hallPart(group, new THREE.BoxGeometry(0.08, 0.36, 0.04), ink, 0, 0.72, -0.1);
  const orbit = new THREE.Group();
  orbit.position.set(0, 0.74, 0);
  orbit.rotation.set(0.48, 0.2, -0.34);
  hallPart(orbit, new THREE.TorusGeometry(0.74, 0.022, 6, 28), amber, 0, 0, 0);
  hallPart(orbit, new THREE.SphereGeometry(0.055, 8, 8), amber, 0, 0, 0.74);
  hallPart(orbit, new THREE.SphereGeometry(0.045, 8, 8), bone, -0.64, 0, -0.37);
  hallPart(orbit, new THREE.SphereGeometry(0.045, 8, 8), verd, 0.64, 0, -0.37);
  group.add(orbit);
  group.userData.orbit = orbit;
  return group;
}

function buildGleam() {
  // Bell Gleam: bronze calming bell under an echo-stone octahedron and gimbal rings. Ortho height 2.35.
  const group = new THREE.Group();
  const amber = hallCloth(HALL_AMBER, 0.22);
  const ink = hallCloth(HALL_INK, 0);
  const bone = hallCloth(HALL_BONE, 0.45);
  const verd = hallCloth(HALL_VERDIGRIS, 0.3);
  const mag = hallCloth(HALL_MAGENTA, 0.55);
  const bellMat = hallCloth(HALL_AMBER, 0.18);
  bellMat.side = THREE.DoubleSide;
  hallPart(group, new THREE.TorusGeometry(0.36, 0.028, 6, 20), ink, 0, 0.05, 0, [-Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), ink, 0, 0.28, 0);
  hallPart(group, new THREE.SphereGeometry(0.09, 12, 10), amber, 0, 0.16, 0.02);
  hallPart(group, new THREE.ConeGeometry(0.54, 0.92, 16, 1, true), bellMat, 0, 0.78, 0);
  hallPart(group, new THREE.TorusGeometry(0.5, 0.02, 6, 22), verd, 0, 0.4, 0, [-Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.CylinderGeometry(0.12, 0.14, 0.1, 12), ink, 0, 1.28, 0);
  hallPart(group, new THREE.BoxGeometry(0.16, 0.05, 0.03), mag, 0, 0.72, 0.4);
  hallPart(group, new THREE.SphereGeometry(0.04, 8, 8), amber, 0, 0.62, 0.42);
  hallPart(group, new THREE.OctahedronGeometry(0.28), bone, 0, 1.72, 0);
  const gimbal = new THREE.Group();
  gimbal.position.set(0, 1.72, 0);
  gimbal.rotation.set(0.5, 0.3, 0.4);
  hallPart(gimbal, new THREE.TorusGeometry(0.46, 0.02, 6, 24), amber, 0, 0, 0);
  hallPart(gimbal, new THREE.TorusGeometry(0.58, 0.02, 6, 28), verd, 0, 0, 0, [Math.PI / 2, 0, 0]);
  hallPart(gimbal, new THREE.SphereGeometry(0.045, 8, 8), bone, 0, 0, 0.58);
  hallPart(gimbal, new THREE.SphereGeometry(0.04, 8, 8), mag, 0, 0, -0.58);
  group.add(gimbal);
  group.userData.orbit = gimbal;
  return group;
}

function buildWarden() {
  // Cadence Warden: ink robe, bone mask, magenta eye-slits, three-spire crown. Ortho height 3.15, stood a little shorter so the crown clears a hearth ceiling.
  const group = new THREE.Group();
  const ink = hallCloth(HALL_INK, 0.04);
  const bone = hallCloth(HALL_BONE, 0.12);
  const amber = hallCloth(HALL_AMBER, 0.28);
  const verd = hallCloth(HALL_VERDIGRIS, 0.35);
  const mag = hallCloth(HALL_MAGENTA, 0.6);
  hallPart(group, new THREE.CylinderGeometry(0.28, 0.62, 1.85, 14), ink, 0, 0.94, 0);
  hallPart(group, new THREE.BoxGeometry(1.05, 0.12, 0.36), ink, 0, 1.92, -0.02);
  hallPart(group, new THREE.BoxGeometry(0.1, 0.85, 0.04), amber, 0, 1.15, 0.34);
  hallPart(group, new THREE.TorusGeometry(0.22, 0.02, 6, 18), amber, 0, 1.15, 0.42, [0.4, 0, 0]);
  hallPart(group, new THREE.SphereGeometry(0.055, 8, 8), mag, 0, 1.15, 0.42);
  for (const side of [-1, 1]) {
    hallPart(group, new THREE.CylinderGeometry(0.07, 0.08, 0.55, 8), ink, side * 0.46, 1.55, 0.12, [0.7, 0, side * 0.35]);
    hallPart(group, new THREE.BoxGeometry(0.05, 0.7, 0.14), ink, side * 0.16, 1.5, -0.28);
    hallPart(group, new THREE.BoxGeometry(0.02, 0.62, 0.02), verd, side * 0.16, 1.5, -0.36);
  }
  hallPart(group, new THREE.SphereGeometry(0.2, 14, 12), bone, 0, 2.18, 0.06);
  hallPart(group, new THREE.BoxGeometry(0.07, 0.025, 0.03), mag, -0.07, 2.22, 0.2);
  hallPart(group, new THREE.BoxGeometry(0.07, 0.025, 0.03), mag, 0.07, 2.22, 0.2);
  hallPart(group, new THREE.BoxGeometry(0.08, 0.02, 0.03), amber, 0, 2.08, 0.2);
  hallPart(group, new THREE.TorusGeometry(0.18, 0.022, 6, 16), amber, 0, 2.4, 0, [-Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), amber, 0, 2.62, 0.04);
  for (const side of [-1, 1]) {
    hallPart(group, new THREE.CylinderGeometry(0.018, 0.018, 0.22, 6), amber, side * 0.1, 2.56, 0);
  }
  return group;
}

function buildVoicer() {
  // Brass Voicer: bone tunic, amber apron, ink boots, horn across the chest, hip lantern. Ortho height 2.30.
  const group = new THREE.Group();
  const bone = hallCloth(HALL_BONE, 0.06);
  const amber = hallCloth(HALL_AMBER, 0.24);
  const ink = hallCloth(HALL_INK, 0);
  const verd = hallCloth(HALL_VERDIGRIS, 0.16);
  for (const side of [-1, 1]) {
    hallPart(group, new THREE.CylinderGeometry(0.08, 0.09, 0.48, 8), ink, side * 0.14, 0.28, 0);
    hallPart(group, new THREE.BoxGeometry(0.16, 0.1, 0.26), ink, side * 0.14, 0.06, 0.03);
  }
  hallPart(group, new THREE.CylinderGeometry(0.22, 0.32, 1.05, 12), bone, 0, 0.95, 0);
  hallPart(group, new THREE.CylinderGeometry(0.26, 0.3, 0.16, 12), verd, 0, 1.4, 0);
  hallPart(group, new THREE.BoxGeometry(0.42, 0.7, 0.05), amber, 0, 0.7, 0.3);
  hallPart(group, new THREE.TorusGeometry(0.28, 0.03, 6, 16), ink, 0, 0.85, 0, [-Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.SphereGeometry(0.15, 12, 10), bone, 0, 1.68, 0.02);
  hallPart(group, new THREE.SphereGeometry(0.12, 10, 8), bone, 0, 1.58, 0.1);
  hallPart(group, new THREE.SphereGeometry(0.16, 10, 8), ink, 0.02, 1.86, -0.02);
  for (const side of [-1, 1]) hallPart(group, new THREE.TorusGeometry(0.04, 0.008, 6, 12), amber, side * 0.055, 1.7, 0.16, [Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8), amber, -0.02, 1.2, 0.36, [0.4, 0, -1.1]);
  hallPart(group, new THREE.ConeGeometry(0.16, 0.22, 12, 1, true), amber, 0.16, 1.42, 0.42, [1.2, 0, -0.8]);
  hallPart(group, new THREE.CylinderGeometry(0.07, 0.07, 0.16, 8), amber, -0.34, 0.78, 0.12);
  return group;
}

function buildMender() {
  // Listener Mender: bone robe, verdigris mantle, amber halo, tuning-fork staff, glowing well vessel. Ortho height 2.42.
  const group = new THREE.Group();
  const bone = hallCloth(HALL_BONE, 0.08);
  const amber = hallCloth(HALL_AMBER, 0.3);
  const verd = hallCloth(HALL_VERDIGRIS, 0.2);
  const well = hallCloth(HALL_VERDIGRIS, 0.55);
  hallPart(group, new THREE.CylinderGeometry(0.2, 0.46, 1.55, 14), bone, 0, 0.78, 0);
  hallPart(group, new THREE.TorusGeometry(0.44, 0.022, 6, 20), amber, 0, 0.06, 0, [-Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.TorusGeometry(0.26, 0.026, 6, 16), amber, 0, 1.05, 0, [-Math.PI / 2, 0, 0]);
  hallPart(group, new THREE.CylinderGeometry(0.28, 0.34, 0.28, 12), verd, 0, 1.4, 0);
  hallPart(group, new THREE.BoxGeometry(0.12, 0.7, 0.03), verd, 0, 0.85, 0.32);
  for (const side of [-1, 1]) hallPart(group, new THREE.BoxGeometry(0.06, 0.8, 0.025), verd, side * 0.08, 0.8, -0.3);
  hallPart(group, new THREE.SphereGeometry(0.14, 12, 10), bone, 0, 1.72, 0.03);
  hallPart(group, new THREE.TorusGeometry(0.22, 0.018, 6, 20), amber, 0, 1.78, -0.08, [1.25, 0, 0]);
  hallPart(group, new THREE.CylinderGeometry(0.025, 0.025, 1.55, 8), amber, 0.36, 0.9, 0.18);
  hallPart(group, new THREE.BoxGeometry(0.2, 0.04, 0.04), amber, 0.36, 1.7, 0.18);
  for (const side of [-1, 1]) hallPart(group, new THREE.BoxGeometry(0.03, 0.32, 0.03), amber, 0.36 + side * 0.08, 1.88, 0.18);
  hallPart(group, new THREE.CylinderGeometry(0.12, 0.1, 0.22, 10), well, -0.28, 0.95, 0.32);
  hallPart(group, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 10), well, -0.28, 1.08, 0.32);
  hallPart(group, new THREE.SphereGeometry(0.04, 8, 8), hallCloth(HALL_BONE, 0.4), -0.28, 1.18, 0.32);
  return group;
}

const HALL_BUILDERS = {
  gel: buildGel,
  gleam: buildGleam,
  warden: buildWarden,
  voicer: buildVoicer,
  mender: buildMender,
};

/** Lookup the other spawn file can read without this view editing it. */
export const HALL_PEOPLE = {
  gel: { name: 'Rest Gel', title: 'Rest Gel', note: 7, builder: 'buildGel' },
  gleam: { name: 'Bell Gleam', title: 'Bell Gleam', note: 4, builder: 'buildGleam' },
  warden: { name: 'Cadence Warden', title: 'Cadence Warden', note: 0, builder: 'buildWarden' },
  voicer: { name: 'Brass Voicer', title: 'Brass Voicer', note: 2, builder: 'buildVoicer' },
  mender: { name: 'Listener Mender', title: 'Listener Mender', note: 9, builder: 'buildMender' },
};

/**
 * Spawn lookup for one stratum. World generation can call this and should not be edited from here.
 * Depths in the first 20% of the descent (depth / STRATUM_COUNT <= 0.2, strata 1–5) return two kinds.
 * Deeper strata return one, cycling gel, gleam, warden, voicer, mender.
 */
export function hallPeopleForDepth(depth) {
  const depthNumber = depth | 0;
  if (depthNumber < 1 || depthNumber > STRATUM_COUNT) return [];
  const start = (depthNumber - 1) % HALL_KINDS.length;
  if (depthNumber / STRATUM_COUNT <= 0.2) return [HALL_KINDS[start], HALL_KINDS[(start + 1) % HALL_KINDS.length]];
  return [HALL_KINDS[start]];
}

function hallSpots(level, count) {
  const origin = level.spawn || { x: 2.5, y: 2.5 };
  const room = level.chambers && level.chambers[0];
  const found = [];
  const xMin = room ? room.x + 1 : 1;
  const yMin = room ? room.y + 1 : 1;
  const xMax = room ? room.x + room.w - 2 : level.W - 2;
  const yMax = room ? room.y + room.h - 2 : level.H - 2;
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      if (level.grid[y * level.W + x]) continue;
      const feature = level.feat[y * level.W + x];
      if (feature === F.STAIR_UP || feature === F.STAIR_DOWN || feature === F.CADENCE || feature === F.WELL) continue;
      const cellX = x + 0.5, cellY = y + 0.5;
      const distance = Math.hypot(cellX - origin.x, cellY - origin.y);
      if (distance < 2.1 || distance > 8) continue;
      found.push({ x: cellX, y: cellY, ahead: (cellX - origin.x) - Math.abs(cellY - origin.y) * 0.2 });
    }
  }
  found.sort((a, b) => b.ahead - a.ahead);
  const chosen = [];
  for (const cell of found) {
    if (chosen.every((kept) => Math.hypot(kept.x - cell.x, kept.y - cell.y) >= 1.7)) chosen.push(cell);
    if (chosen.length === count) return chosen;
  }
  let sweep = 3;
  while (chosen.length < count && sweep < 18) {
    const x = Math.floor(origin.x + sweep);
    const y = Math.floor(origin.y + ((chosen.length % 2) ? 2 : -2));
    if (x > 1 && y > 1 && x < level.W - 2 && y < level.H - 2 && !level.grid[y * level.W + x]) {
      const spot = { x: x + 0.5, y: y + 0.5 };
      if (chosen.every((kept) => Math.hypot(kept.x - spot.x, kept.y - spot.y) >= 1.7)) chosen.push(spot);
    }
    sweep += 1;
  }
  return chosen;
}

function hallPersonRecord(kind, spot) {
  const spec = HALL_PEOPLE[kind];
  const type = {
    id: 'hall' + kind.charAt(0).toUpperCase() + kind.slice(1),
    kind: 'hall',
    name: spec.name,
    title: spec.title,
    fig: kind,
    note: spec.note,
    discord: 6,
    resist: 0,
    sting: 0,
    rate: 0,
    speed: 0,
    renown: 4,
    tongue: 'common',
    harmless: true,
    sings: true,
  };
  return {
    type, x: spot.x, y: spot.y, beh: 'drift', home: { x: spot.x, y: spot.y },
    friendly: false, discord: 6, cool: 99, calmed: false, calmT: 0, engaged: false, face: 0,
    stun: 1e9, hallPerson: true,
  };
}

/** Puts this stratum's hall people onto the people list the view already walks. */
export function placeHallPeople(level) {
  if (!level || level.town || !level.people || !level.grid) return [];
  const wanted = hallPeopleForDepth(level.depth);
  if (!wanted.length) return [];
  const present = new Set(level.people.filter((person) => person && person.hallPerson && person.type).map((person) => person.type.fig));
  const missing = wanted.filter((kind) => !present.has(kind));
  if (!missing.length) return [];
  const spots = hallSpots(level, missing.length);
  const placed = [];
  missing.forEach((kind, index) => {
    const spot = spots[index];
    if (!spot) return;
    const person = hallPersonRecord(kind, spot);
    if (level.stratum && level.stratum.tongue) person.type.tongue = level.stratum.tongue;
    level.people.push(person);
    placed.push(person);
  });
  return placed;
}

function buildHallPerson(kind) {
  const build = HALL_BUILDERS[kind] || buildGel;
  const group = build();
  group.userData.hallPerson = true;
  group.userData.kind = kind;
  return group;
}

function disposeHallMesh(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (!child.material) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
}

function fadeHallMaterial(material, fade) {
  if (!material) return;
  if (Array.isArray(material)) {
    for (let index = 0; index < material.length; index++) fadeHallMaterial(material[index], fade);
    return;
  }
  if (material.userData.hallOpacity == null) material.userData.hallOpacity = material.opacity;
  material.transparent = true;
  material.opacity = material.userData.hallOpacity * fade;
}

export class View {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.05, 160);
    this.lantern = new THREE.PointLight(0xffc87a, 2.2, 22, 1.4);
    this.scene.add(this.camera); this.camera.add(this.lantern); this.lantern.position.set(0.3, -0.2, -0.2);
    this.ambient = new THREE.AmbientLight(0x302418, 1.0); this.scene.add(this.ambient);
    this.level = null; this.group = null;
    this.tex = {}; this.figs = {}; this.icons = {};
    this.glow = { amber: glowTexture('232,180,90'), verd: glowTexture('79,179,163'), mag: glowTexture('224,64,138'), white: glowTexture('233,226,207') };
    this.sprites = new Map();
    this.noteSprites = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this._initMotes();
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  async loadArt() {
    const strips = {};
    for (const m of ['hearth', 'verdigris', 'signal']) for (const s of ['wall', 'floor', 'ceil']) {
      const im = await loadImage(`assets/art/tex_${m}_${s}.webp`);
      if (im) strips[`${m}_${s}`] = sliceStrip(im, 4);
    }
    this.strips = strips;
    for (const a of ['robed', 'beast', 'winged', 'construct']) {
      const im = await loadImage(`assets/art/fig_${a}.png`);
      this.figs[a] = im || figureFallback(a);
    }
  }

  _wallTextures(mv) {
    const key = MOVE_LOOK[mv].name;
    if (mv === 0) return { wall: [procTexture('wall', 0, 11), procTexture('wall', 0, 12)], floor: procTexture('floor', 0, 13), ceil: procTexture('floor', 3, 14) };
    const s = this.strips || {};
    return {
      wall: s[`${key}_wall`] || [procTexture('wall', mv, 1), procTexture('wall', mv, 2), procTexture('wall', mv, 3), procTexture('wall', mv, 4)],
      floor: (s[`${key}_floor`] || [procTexture('floor', mv, 5)])[0],
      ceil: (s[`${key}_ceil`] || [procTexture('floor', mv, 6)])[0],
    };
  }

  build(level, mood) {
    if (this.group) { this.scene.remove(this.group); this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    this.sprites.forEach((s) => { this.scene.remove(s); if (s.userData && s.userData.hallPerson) disposeHallMesh(s); }); this.sprites.clear();
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.level = level;
    placeHallPeople(level);
    this.cadenceDoor = null;   // reset per stratum; the F.CADENCE feature below re-arms it
    const mv = level.town ? 0 : level.stratum.movement;
    const look = MOVE_LOOK[mv];
    this.look = look;
    const fogCol = new THREE.Color(look.fog);
    if (mood && mood.fogHue != null) fogCol.offsetHSL(((mood.fogHue % 360) / 360) * 0.02, 0, 0);
    this.scene.fog = new THREE.FogExp2(fogCol, mood ? mood.fog : 0.03);
    this.renderer.setClearColor(fogCol);
    this.ambient.color.set(look.amb);
    const { W, H, grid, feat } = level;
    const tx = this._wallTextures(mv);
    const wallH = look.wallH;
    // walls: only rock cells that touch open cells
    const cells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!grid[y * W + x]) continue;
      let touch = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !grid[ny * W + nx]) { touch = true; break; } }
      if (touch) cells.push([x, y]);
    }
    const geo = new THREE.BoxGeometry(CS, wallH, CS);
    const variants = tx.wall.length;
    const buckets = Array.from({ length: variants }, () => []);
    cells.forEach(([x, y], i) => buckets[(x * 7 + y * 13) % variants].push([x, y]));
    const m4 = new THREE.Matrix4();
    buckets.forEach((b, vi) => {
      if (!b.length) return;
      const mat = new THREE.MeshLambertMaterial({ map: tx.wall[vi] });
      const im = new THREE.InstancedMesh(geo, mat, b.length);
      b.forEach(([x, y], i) => { m4.makeTranslation(x * CS + CS / 2, wallH / 2, y * CS + CS / 2); im.setMatrixAt(i, m4); });
      this.group.add(im);
    });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W * CS, H * CS), new THREE.MeshLambertMaterial({ map: tx.floor }));
    tx.floor.repeat.set(W, H); fl.rotation.x = -Math.PI / 2; fl.position.set(W * CS / 2, 0, H * CS / 2); this.group.add(fl);
    if (!level.town) {
      const ce = new THREE.Mesh(new THREE.PlaneGeometry(W * CS, H * CS), new THREE.MeshLambertMaterial({ map: tx.ceil }));
      tx.ceil.repeat.set(W / 2, H / 2); ce.rotation.x = Math.PI / 2; ce.position.set(W * CS / 2, wallH, H * CS / 2); this.group.add(ce);
    } else {
      this._townSky();
    }
    // features
    const add = (mesh, x, y, h = 0) => { mesh.position.set(x * CS + CS / 2, h, y * CS + CS / 2); this.group.add(mesh); return mesh; };
    const glowSprite = (tex, s, color) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: color || 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(s, s, 1); return sp; };
    this.flickers = [];
    const poolMat = new THREE.MeshLambertMaterial({ color: mv === 3 ? 0x2a1040 : 0x1f5a66, transparent: true, opacity: 0.75, emissive: 0x0a2228 });
    const poolGeo = new THREE.PlaneGeometry(CS, CS);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = feat[y * W + x]; if (!f) continue;
      if (f === F.POOL) { const m = new THREE.Mesh(poolGeo, poolMat); m.rotation.x = -Math.PI / 2; add(m, x, y, 0.03); }
      else if (f === F.STAIR_DOWN || f === F.STAIR_UP) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.12, 8, 24), new THREE.MeshBasicMaterial({ color: f === F.STAIR_DOWN ? 0xe8b45a : 0x4fb3a3 }));
        ring.rotation.x = -Math.PI / 2; add(ring, x, y, 0.1); const g = glowSprite(f === F.STAIR_DOWN ? this.glow.amber : this.glow.verd, 2.4); add(g, x, y, 1.2); this.flickers.push(g);
      } else if (f === F.CADENCE) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(CS * 0.9, wallH * 0.8, 0.3), new THREE.MeshBasicMaterial({ color: 0x3a0d22 }));
        add(door, x, y, wallH * 0.4); const g = glowSprite(this.glow.mag, 3.2); add(g, x, y, 1.6); this.flickers.push(g); door.userData.cadence = true; this.cadenceDoor = door;
      } else if (f === F.WELL) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.6, 16), new THREE.MeshLambertMaterial({ color: 0x8a7a66 })); add(m, x, y, 0.3); const g = glowSprite(this.glow.verd, 1.8); add(g, x, y, 0.9); this.flickers.push(g); }
      else if (f === F.ECHO) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshLambertMaterial({ color: 0xc8c0e8, emissive: 0x302850 })); add(m, x, y, 1.0); m.userData.spin = true; this.flickers.push(m); }
      else if (f === F.BELL) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0xc89a4a, side: THREE.DoubleSide })); add(m, x, y, 2.0); }
      else if (f === F.LAMP) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), new THREE.MeshLambertMaterial({ color: 0x3a3028 })); add(p, x, y, 1.1); const g = glowSprite(this.glow.amber, 1.3); add(g, x, y, 2.25); this.flickers.push(g); }
      else if (f === F.VENT) { const g = glowSprite(this.glow.mag, 1.2); add(g, x, y, 0.2); this.flickers.push(g); }
      else if (f === F.CRYSTAL) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), new THREE.MeshLambertMaterial({ color: 0xe0408a, emissive: 0x40102a })); m.scale.set(0.7, 1.8, 0.7); add(m, x, y, 0.6); }
      else if (f === F.RUBBLE) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35), new THREE.MeshLambertMaterial({ color: 0x5a5048 })); add(m, x, y, 0.2); }
      else if (f === F.FOUNTAIN) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.7, 20), new THREE.MeshLambertMaterial({ color: 0x8a8090 })); add(m, x, y, 0.35); const g = glowSprite(this.glow.verd, 2.4); add(g, x, y, 1.2); this.flickers.push(g); }
      else if (f === F.STALL) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.0), new THREE.MeshLambertMaterial({ color: 0x7a4a2a })); add(m, x, y, 0.5); }
      else if (f >= F.MOSS && f <= F.FROST) {
        const col = { [F.MOSS]: 0x3f6a3a, [F.ROOTS]: 0x5a4028, [F.SAND]: 0xb8a070, [F.ASH]: 0x3a3438, [F.FROST]: 0xb8d8e8 }[f];
        const m = new THREE.Mesh(poolGeo, new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: 0.6 })); m.rotation.x = -Math.PI / 2; add(m, x, y, 0.02);
      }
    }
    if (level.shops) {
      const lintelW = 0.92 * CS, lintelH = 0.22 * wallH;
      for (const s of level.shops) {
        const out = shopOutward(s);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(lintelW, lintelH), new THREE.MeshBasicMaterial({
          map: labelTexture(s.name, lintelW, lintelH), transparent: true, side: THREE.FrontSide,
          depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
        }));
        sign.rotation.y = out.yaw;
        add(sign, s.door.x + out.x * 0.38, s.door.y + out.y * 0.38, 0.58 * wallH);
      }
    }
  }

  _townSky() {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0b0a14'); gr.addColorStop(0.6, '#3a2840'); gr.addColorStop(1, '#e8b45a');
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.scene.background = t;
  }

  _initMotes() {
    const N = 400;
    this.mN = N;
    this.mx = new Float32Array(N); this.my = new Float32Array(N); this.mz = new Float32Array(N);
    this.mvx = new Float32Array(N); this.mvy = new Float32Array(N); this.mvz = new Float32Array(N); this.mlife = new Float32Array(N);
    this.mGeo = new THREE.BufferGeometry();
    this.mPos = new Float32Array(N * 3);
    this.mGeo.setAttribute('position', new THREE.BufferAttribute(this.mPos, 3));
    this.motes = new THREE.Points(this.mGeo, new THREE.PointsMaterial({ map: this.glow.amber, size: 0.18, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.motes.frustumCulled = false;
    this.scene.add(this.motes);
    this.mNext = 0;
  }

  burst(x, y, h, n, color) {
    for (let i = 0; i < n; i++) {
      const k = this.mNext = (this.mNext + 1) % this.mN;
      this.mx[k] = x * CS; this.mz[k] = y * CS; this.my[k] = h;
      const a = Math.random() * 6.283, s = 0.5 + Math.random() * 1.6;
      this.mvx[k] = Math.cos(a) * s; this.mvz[k] = Math.sin(a) * s; this.mvy[k] = 0.4 + Math.random() * 1.2; this.mlife[k] = 1 + Math.random() * 1.5;
    }
    if (color) this.motes.material.color.set(color);
  }

  _stepMotes(dt) {
    P.stepMotes(this.mx, this.my, this.mz, this.mvx, this.mvy, this.mvz, this.mlife, this.mN, dt, 0.6);
    for (let i = 0; i < this.mN; i++) {
      const alive = this.mlife[i] > 0;
      this.mPos[i * 3] = alive ? this.mx[i] : 0; this.mPos[i * 3 + 1] = alive ? this.my[i] : -50; this.mPos[i * 3 + 2] = alive ? this.mz[i] : 0;
    }
    this.mGeo.attributes.position.needsUpdate = true;
  }

  _figureSprite(arch) {
    const src = this.figs[arch] || figureFallback(arch);
    const t = new THREE.Texture(src); t.needsUpdate = true; t.colorSpace = THREE.SRGBColorSpace;
    t.repeat.set(1 / 8, 1); t.magFilter = THREE.LinearFilter;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.25 }));
    sp.scale.set(1.5, 2.0, 1);
    return sp;
  }

  syncPeople(people, cam) {
    const seen = new Set();
    for (const p of people) {
      let sp = this.sprites.get(p);
      if (!sp) {
        if (p.isItem) {
          sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.icons[p.obj.cat] || (this.icons[p.obj.cat] = iconTexture(p.obj.cat)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
          sp.scale.set(0.7, 0.7, 1);
        } else if (p.type && HALL_PEOPLE[p.type.fig]) {
          sp = buildHallPerson(p.type.fig);
        } else {
          sp = this._figureSprite(p.type.fig || 'robed');
        }
        this.sprites.set(p, sp); this.scene.add(sp);
      }
      seen.add(p);
      if (p.isItem) { sp.position.set(p.x * CS, 0.5 + Math.sin(performance.now() / 400 + p.x) * 0.1, p.y * CS); continue; }
      if (sp.userData && sp.userData.hallPerson) { this._placeHallPerson(sp, p, cam); continue; }
      const h = p.type.lieutenant ? 1.5 : 1.0;
      sp.scale.set(1.5 * h, 2.0 * h, 1);
      sp.position.set(p.x * CS, 1.0 * h + (p.calmed ? Math.min(1.5, p.calmT * 0.6) : 0) + (p.bob || 0), p.y * CS);
      const ang = Math.atan2(cam.z - p.y * CS, cam.x - p.x * CS) - (p.face || 0);
      const frame = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
      sp.material.map.offset.x = frame / 8;
      const c = new THREE.Color();
      if (p.calmed) c.setHSL(0.11, 0.7, 0.75); else if (p.friendly) c.setHSL(((p.type.hue || 40) / 360), 0.35, 0.72); else c.setHSL(((p.type.hue || 0) / 360), (p.type.sat || 50) / 100, p.hitT > 0 ? 0.9 : 0.55);
      sp.material.color = c;
      sp.material.opacity = p.calmed ? Math.max(0, 1 - p.calmT * 0.35) : 1;
    }
    for (const [p, sp] of this.sprites) if (!seen.has(p)) {
      this.scene.remove(sp);
      if (sp.userData && sp.userData.hallPerson) disposeHallMesh(sp);
      else if (sp.material) { sp.material.map && sp.material.map !== this.icons[p.obj?.cat] && sp.material.map.dispose(); sp.material.dispose(); }
      this.sprites.delete(p);
    }
  }

  _placeHallPerson(group, person, cam) {
    if (!person.calmed && person.type && HALL_PEOPLE[person.type.fig]) person.stun = 1e9;
    const lift = person.calmed ? Math.min(1.5, (person.calmT || 0) * 0.6) : 0;
    const breathe = person.calmed ? 0 : Math.sin(performance.now() / 700 + person.x * 2) * 0.035;
    group.position.set(person.x * CS, lift + breathe + (person.bob || 0), person.y * CS);
    group.rotation.y = Math.atan2(cam.x - group.position.x, cam.z - group.position.z);
    if (group.userData.orbit) group.userData.orbit.rotation.y = performance.now() / 1000 * 0.6;
    if (!person.calmed) return;
    const fade = Math.max(0, 1 - (person.calmT || 0) * 0.35);
    group.traverse((child) => { fadeHallMaterial(child.material, fade); });
  }

  syncNotes(notes) {
    while (this.noteSprites.length < notes.length) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow.white, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.scale.set(0.45, 0.45, 1); this.scene.add(sp); this.noteSprites.push(sp);
    }
    this.noteSprites.forEach((sp, i) => {
      const n = notes[i];
      sp.visible = !!n;
      if (n) { sp.position.set(n.x * CS, n.h, n.y * CS); sp.material.color.set(n.hostile ? 0xe0408a : 0xffd890); }
    });
  }

  render(player, dt, lightRadius) {
    const cam = this.camera;
    cam.position.set(player.x * CS, 1.6 + (player.bob || 0), player.y * CS);
    cam.rotation.order = 'YXZ'; cam.rotation.y = -player.yaw - Math.PI / 2; cam.rotation.x = player.pitch;
    const t = performance.now() / 1000;
    this.lantern.distance = lightRadius * CS * 1.8;
    this.lantern.intensity = 2.0 + Math.sin(t * 11) * 0.08 + Math.sin(t * 3.7) * 0.12;
    if (this.flickers) for (const f of this.flickers) { if (f.userData.spin) f.rotation.y = t; else f.material.opacity = 0.75 + Math.sin(t * 5 + f.position.x) * 0.2; }
    if (this.cadenceDoor) this.cadenceDoor.visible = !(this.level && this.level.lieutenantCalmed);
    this._stepMotes(dt);
    this.renderer.render(this.scene, cam);
    return { x: cam.position.x, z: cam.position.z };
  }
}
