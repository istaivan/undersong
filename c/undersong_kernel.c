/* Undersong: carving a chamber's rock. Freestanding C for wasm32. (c) 2026 Douglas P. Stoothoff.
 *
 * C's job: the cellular automaton that hollows each chamber out of the stratum. Rock is seeded at fillPct from the
 * game's xoshiro128** stream (the same stream Zig serves, re-stated here so the kernel stands alone), then `steps`
 * smoothing passes of the 4-5 rule run over two ping-pong grids; the border is always rock.
 * JS twin: live/src/polyglot.js carve. Boot gate: several seeds and sizes, every cell equal.
 *
 *   carve(seed, w, h, fill, steps) -> pointer to the w*h result (1 rock, 0 open)
 * The host passes fill as ceil(fillPct) (exact for an integer comparison) and steps as ceil(steps).
 */
typedef unsigned char u8;
typedef unsigned int u32;

#define MAXC (512u * 512u)
#define EXPORT(name) __attribute__((export_name(name)))

static u8 grid_a[MAXC];
static u8 grid_b[MAXC];
static u32 s0, s1, s2, s3;

static u32 rotl(u32 x, int k) { return (x << k) | (x >> (32 - k)); }

static void seed_rng(u32 a) {
  u32 st[4];
  for (int i = 0; i < 4; i++) {          /* splitmix32 */
    a += 0x9e3779b9u;
    u32 z = a;
    z = (z ^ (z >> 16)) * 0x85ebca6bu;
    z = (z ^ (z >> 13)) * 0xc2b2ae35u;
    st[i] = z ^ (z >> 16);
  }
  s0 = st[0]; s1 = st[1]; s2 = st[2]; s3 = st[3];
}

static u32 next_rng(void) {              /* xoshiro128** */
  u32 result = rotl(s1 * 5u, 7) * 9u;
  u32 t = s1 << 9;
  s2 ^= s0; s3 ^= s1; s1 ^= s2; s0 ^= s3;
  s2 ^= t; s3 = rotl(s3, 11);
  return result;
}

EXPORT("carve") u8 *carve(u32 seed, int w, int h, int fill, int steps) {
  u8 *g = grid_a, *n = grid_b;
  if (w <= 0 || h <= 0 || (u32)w * (u32)h > MAXC) return g;
  seed_rng(seed);
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      int edge = x == 0 || y == 0 || x == w - 1 || y == h - 1;
      g[y * w + x] = edge ? 1 : ((int)(next_rng() % 100u) < fill ? 1 : 0);
    }
  for (int s = 0; s < steps; s++) {
    for (int y = 0; y < h; y++)
      for (int x = 0; x < w; x++) {
        int i = y * w + x;
        if (x == 0 || y == 0 || x == w - 1 || y == h - 1) { n[i] = 1; continue; }
        int c = g[i - w - 1] + g[i - w] + g[i - w + 1] + g[i - 1] + g[i + 1] + g[i + w - 1] + g[i + w] + g[i + w + 1];
        n[i] = c >= 5 ? 1 : (c <= 3 ? 0 : g[i]);
      }
    u8 *t = g; g = n; n = t;
  }
  return g;
}
