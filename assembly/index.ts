// Undersong: the flow field the people of the strata walk by. (c) 2026 Douglas P. Stoothoff.
//
// AssemblyScript's job: a breadth-first distance field from a target cell over open ground (4-neighbour, in the
// twin's order: west, east, north, south), stopping at distance maxd. Distances are stored as i16 exactly like the
// twin's Int16Array (-1 = unreached). Buffers come from the stub runtime's bump heap on first use, so the module ships
// no zero pages. JS twin: live/src/polyglot.js flow. Boot gate: carved grids, several targets and limits, every cell.
//
//   flow_grid() -> u8[MAXC] the grid (nonzero = rock), written by the host
//   flow_dist() -> i16[MAXC] the answer
//   flow(w, h, tx, ty, maxd)   target inside the grid (the host answers the outside case itself)

const MAXC: i32 = 512 * 512;
let GRID: usize = 0;
let DIST: usize = 0;
let QUEUE: usize = 0;

function ensure(): void {
  if (GRID == 0) {
    GRID = heap.alloc(<usize>MAXC);
    DIST = heap.alloc(<usize>MAXC << 1);
    QUEUE = heap.alloc(<usize>MAXC << 2);
  }
}

export function flow_grid(): usize { ensure(); return GRID; }
export function flow_dist(): usize { ensure(); return DIST; }

@inline function dist(i: i32): i32 { return <i32>load<i16>(DIST + (<usize>i << 1)); }
@inline function setDist(i: i32, v: i32): void { store<i16>(DIST + (<usize>i << 1), <i16>v); }
@inline function open(i: i32): bool { return load<u8>(GRID + <usize>i) == 0; }

export function flow(w: i32, h: i32, tx: i32, ty: i32, maxd: f64): void {
  ensure();
  if (w <= 0 || h <= 0 || w * h > MAXC) return;
  const n = w * h;
  for (let i = 0; i < n; i++) setDist(i, -1);
  if (tx < 0 || ty < 0 || tx >= w || ty >= h) return;
  const t = ty * w + tx;
  if (!open(t)) return;
  let qh: i32 = 0;
  let qt: i32 = 0;
  setDist(t, 0);
  store<i32>(QUEUE + (<usize>qt << 2), t); qt++;
  while (qh < qt) {
    const i = load<i32>(QUEUE + (<usize>qh << 2)); qh++;
    const v = dist(i);
    if (<f64>v >= maxd) continue;
    const x = i % w;
    const y = i / w;
    if (x > 0 && open(i - 1) && dist(i - 1) < 0) { setDist(i - 1, v + 1); store<i32>(QUEUE + (<usize>qt << 2), i - 1); qt++; }
    if (x < w - 1 && open(i + 1) && dist(i + 1) < 0) { setDist(i + 1, v + 1); store<i32>(QUEUE + (<usize>qt << 2), i + 1); qt++; }
    if (y > 0 && open(i - w) && dist(i - w) < 0) { setDist(i - w, v + 1); store<i32>(QUEUE + (<usize>qt << 2), i - w); qt++; }
    if (y < h - 1 && open(i + w) && dist(i + w) < 0) { setDist(i + w, v + 1); store<i32>(QUEUE + (<usize>qt << 2), i + w); qt++; }
  }
}
