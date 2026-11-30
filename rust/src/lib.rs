//! Undersong: what the Lantern-Cantor can see from a cell. (c) 2026 Douglas P. Stoothoff.
//!
//! Rust's job: the field of view. A fan of 360 rays leaves the centre of the cantor's cell in half-cell steps; a ray
//! lights every cell it enters inside radius r and stops at the first rock (which it also lights) or the grid's
//! edge. All arithmetic is f64 in the same order as the JS twin, and the 360 directions are the host's own
//! Math.cos / Math.sin values written into `fov_dirs()` once at boot, so both sides march identical doubles.
//! JS twin: live/src/polyglot.js fov. Boot gate: carved grids, several origins and radii, every cell equal.
//!
//!   fov_dirs()  -> [f64; 720]  (dx, dy) per ray, written by the host
//!   fov_grid()  -> [u8; MAXC]  the grid (nonzero = rock), written by the host
//!   fov_vis()   -> [u8; MAXC]  the answer
//!   fov(w, h, ox, oy, r)       origin must be inside the grid (the host answers the outside case itself)

use core::ptr::{addr_of, addr_of_mut};

const MAXC: usize = 512 * 512;
const RAYS: usize = 360;

static mut DIRS: [f64; RAYS * 2] = [0.0; RAYS * 2];
static mut GRID: [u8; MAXC] = [0; MAXC];
static mut VIS: [u8; MAXC] = [0; MAXC];

#[no_mangle]
pub extern "C" fn fov_dirs() -> *mut f64 {
    addr_of_mut!(DIRS) as *mut f64
}

#[no_mangle]
pub extern "C" fn fov_grid() -> *mut u8 {
    addr_of_mut!(GRID) as *mut u8
}

#[no_mangle]
pub extern "C" fn fov_vis() -> *mut u8 {
    addr_of_mut!(VIS) as *mut u8
}

/// One ray's walk. Returns nothing; marks `vis`.
fn march(grid: &[u8], vis: &mut [u8], w: i32, h: i32, ox: i32, oy: i32, r: f64, dx: f64, dy: f64) {
    let (fx, fy) = (ox as f64, oy as f64);
    let mut x = fx + 0.5;
    let mut y = fy + 0.5;
    let reach = r * 2.0;
    let r2 = r * r;
    let mut s = 0.0f64;
    while s < reach {
        x += dx * 0.5;
        y += dy * 0.5;
        let cx = x.floor();
        let cy = y.floor();
        if cx < 0.0 || cy < 0.0 || cx >= w as f64 || cy >= h as f64 {
            break;
        }
        if (cx - fx) * (cx - fx) + (cy - fy) * (cy - fy) > r2 {
            break;
        }
        let i = cy as usize * w as usize + cx as usize;
        vis[i] = 1;
        if grid[i] != 0 {
            break;
        }
        s += 1.0;
    }
}

#[no_mangle]
pub extern "C" fn fov(w: i32, h: i32, ox: i32, oy: i32, r: f64) {
    if w <= 0 || h <= 0 || (w as usize) * (h as usize) > MAXC {
        return;
    }
    let n = (w as usize) * (h as usize);
    // SAFETY: single-threaded wasm; the host never calls in while a call is running; n <= MAXC was checked above
    let (grid, vis, dirs) = unsafe {
        (
            core::slice::from_raw_parts(addr_of!(GRID) as *const u8, n),
            core::slice::from_raw_parts_mut(addr_of_mut!(VIS) as *mut u8, n),
            core::slice::from_raw_parts(addr_of!(DIRS) as *const f64, RAYS * 2),
        )
    };
    vis.fill(0);
    if ox < 0 || oy < 0 || ox >= w || oy >= h {
        return;
    }
    vis[oy as usize * w as usize + ox as usize] = 1;
    for a in 0..RAYS {
        march(grid, vis, w, h, ox, oy, r, dirs[a * 2], dirs[a * 2 + 1]);
    }
}
