// plaqueplace.js — hang wall jokes on floor cells that sit against a north wall.
//
// level.map is rows of cells: map[y][x], 0 is floor, anything else is solid.
// world.js features start at FLOOR 0 and never name a wall code; rock in the
// stratum grid is simply non-floor, so a neighbour counts as solid when it is
// not 0. Cell size is render3d's CS (metres per cell). This file does not
// import render3d. Ink on a plaque sits on local +Z, so rotation.y of 0 faces
// world +Z (south).

import { attachWallJokes } from './wallnotes.js';

const CS = 2;
const SITES = 4;
const MIN_APART = 6;
const CARD_Y = 1.15;

function cellAt(map, x, y) {
  const row = map[y];
  if (!row || x < 0 || x >= row.length) return undefined;
  return row[x];
}

function farEnough(sites, x, y) {
  const need = MIN_APART * MIN_APART;
  for (let i = 0; i < sites.length; i++) {
    const dx = x - sites[i].x;
    const dy = y - sites[i].y;
    if (dx * dx + dy * dy < need) return false;
  }
  return true;
}

function findSites(map) {
  const sites = [];
  if (!map || typeof map.length !== 'number') return sites;
  for (let y = 1; y < map.length && sites.length < SITES; y++) {
    const row = map[y];
    if (!row || typeof row.length !== 'number') continue;
    for (let x = 0; x < row.length && sites.length < SITES; x++) {
      if (row[x] !== 0) continue;
      const north = cellAt(map, x, y - 1);
      if (north === undefined || north === 0) continue;
      if (!farEnough(sites, x, y)) continue;
      sites.push({ x, y });
    }
  }
  return sites;
}

function seat(plaque, x, y) {
  const px = (x + 0.5) * CS;
  const pz = (y + 0.5) * CS;
  if (typeof plaque.position.set === 'function') plaque.position.set(px, CARD_Y, pz);
  else {
    plaque.position.x = px;
    plaque.position.y = CARD_Y;
    plaque.position.z = pz;
  }
  plaque.rotation.y = 0;
}

/**
 * Parent up to four wall jokes on floor cells that have solid rock to the north.
 * Sites are at least six cells apart. Returns how many plaques were positioned.
 * Does not throw.
 * @param {object} group parent passed through to attachWallJokes
 * @param {object} THREE three.js namespace
 * @param {object} level stratum whose map is a 2D grid
 */
export function placePlaques(group, THREE, level) {
  try {
    const map = level && level.map;
    const sites = findSites(map);
    let placed = 0;
    for (let i = 0; i < sites.length; i++) {
      try {
        const plaque = attachWallJokes(group, THREE, i);
        if (!plaque || plaque === group || !plaque.position || !plaque.rotation) continue;
        seat(plaque, sites[i].x, sites[i].y);
        placed += 1;
      } catch {
        /* one plaque failing leaves the others */
      }
    }
    return placed;
  } catch {
    return 0;
  }
}
