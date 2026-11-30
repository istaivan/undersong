// Undersong: the seed stream. (c) 2026 Douglas P. Stoothoff.
//
// Zig's job: xoshiro128**, seeded by splitmix32, the stream behind every procedural choice in the strata (chamber
// rock, chamber plans, names, shop stock). Wrapping arithmetic is spelled out (+%, *%) so the overflow the JS twin
// gets from Math.imul and >>> 0 is the language's, not an accident. The module holds no RNG of its own: the host
// keeps each generator's four words, hands them over, and asks for a block of outputs, so any number of generators
// can run interleaved. JS twin: live/src/polyglot.js makeRng. Boot gate: several seeds, interleaved, every value equal.
//
//   rng_state() -> [4]u32 the host reads and writes   rng_out() -> [256]u32 outputs
//   rng_seed(seed) -> splitmix32 fills rng_state       rng_fill(n) -> n outputs into rng_out, state advanced

var state: [4]u32 = .{ 0, 0, 0, 0 };
var out: [256]u32 = undefined;

fn rotl7(x: u32) u32 {
    return (x << 7) | (x >> 25);
}

fn rotl11(x: u32) u32 {
    return (x << 11) | (x >> 21);
}

export fn rng_state() [*]u32 {
    return &state;
}

export fn rng_out() [*]u32 {
    return &out;
}

export fn rng_seed(seed: u32) void {
    var a: u32 = seed;
    for (&state) |*w| {
        a +%= 0x9e3779b9;
        var z: u32 = a;
        z = (z ^ (z >> 16)) *% 0x85ebca6b;
        z = (z ^ (z >> 13)) *% 0xc2b2ae35;
        w.* = z ^ (z >> 16);
    }
}

export fn rng_fill(n: u32) void {
    var s0 = state[0];
    var s1 = state[1];
    var s2 = state[2];
    var s3 = state[3];
    const count = if (n > out.len) out.len else n;
    var i: usize = 0;
    while (i < count) : (i += 1) {
        out[i] = rotl7(s1 *% 5) *% 9;
        const t = s1 << 9;
        s2 ^= s0;
        s3 ^= s1;
        s1 ^= s2;
        s0 ^= s3;
        s2 ^= t;
        s3 = rotl11(s3);
    }
    state = .{ s0, s1, s2, s3 };
}
