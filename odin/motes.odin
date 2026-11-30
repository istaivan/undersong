// Undersong — the drifting motes of sung notes, struct-of-arrays. (c) 2026 Douglas P. Stoothoff.
//
// Odin's job: #soa as a LANGUAGE TYPE. Every sung note sheds motes; four thousand of them are one #soa array, so
// each field (px, py, pz, vx, vy, vz, life) is its own contiguous [MAX]f32 and one pass streams through memory.
// The host copies the live motes into the field arrays (motes_base() + field * MAX * 4), calls motes_step, and copies
// them back. The step is done in f64 and stored as f32, which is exactly what the JS twin does with Float32Arrays,
// so the answer is bit-equal (the gate still allows the agreed 1e-4).
// JS twin: live/src/polyglot.js stepMotes. Boot gate: random clouds, many steps, every field compared.
package motes

MAX :: 4096

Mote :: struct {
	px, py, pz, vx, vy, vz, life: f32,
}

motes: #soa[MAX]Mote

@(export)
motes_base :: proc "c" () -> rawptr {
	return &motes
}

@(export)
motes_max :: proc "c" () -> i32 {
	return MAX
}

@(export)
motes_step :: proc "c" (n: i32, dt: f64, lift: f64) {
	DRAG :: 0.985
	for i in 0 ..< int(min(n, MAX)) {
		m := &motes[i]
		if m.life <= 0 {continue}
		m.vy = f32(f64(m.vy) + lift * dt)
		m.vx = f32(f64(m.vx) * DRAG)
		m.vy = f32(f64(m.vy) * DRAG)
		m.vz = f32(f64(m.vz) * DRAG)
		m.px = f32(f64(m.px) + f64(m.vx) * dt)
		m.py = f32(f64(m.py) + f64(m.vy) * dt)
		m.pz = f32(f64(m.pz) + f64(m.vz) * dt)
		m.life = f32(f64(m.life) - dt)
	}
}
