// Undersong: a stratum cut into chambers that follow the dealt track. (c) 2026 Douglas P. Stoothoff.
//
// C++'s job: the chamber planner. A stratum of w x h is laid out as a serpentine spine of up to three bands; each
// section of the dealt track becomes one chamber, its width proportional to the section's share of the track
// (at least 9 cells) and its height to the section's energy (per mille). Odd bands run back the other way.
// Freestanding wasm32 (clang++, no exceptions, no RTTI, no standard library): a small value type, constexpr
// helpers and a self-contained xoshiro128** (the stream Zig serves to the rest of the game). Every quantity the
// JS twin keeps as a double is a double here, operated on in the twin's order, so the plan is bit-equal.
// JS twin: live/src/polyglot.js planChambers. Boot gate: 1..12 sections, several sizes and seeds, every number.
//
//   ch_shares() / ch_energies() -> double[MAXN] the host writes   ch_out() -> int32[4 * MAXN]
//   plan_chambers(n, w, h, seed)

namespace undersong {

using u32 = unsigned int;
using i32 = int;

constexpr i32 MAXN = 64;

template <typename T> constexpr T maxOf(T a, T b) { return a > b ? a : b; }
template <typename T> constexpr T minOf(T a, T b) { return a < b ? a : b; }
inline double floorOf(double v) { return __builtin_floor(v); }
inline double ceilOf(double v) { return __builtin_ceil(v); }

class Xoshiro128ss {
 public:
  explicit Xoshiro128ss(u32 seed) {
    u32 a = seed;
    for (u32 &w : s_) {                     // splitmix32
      a += 0x9e3779b9u;
      u32 z = a;
      z = (z ^ (z >> 16)) * 0x85ebca6bu;
      z = (z ^ (z >> 13)) * 0xc2b2ae35u;
      w = z ^ (z >> 16);
    }
  }
  u32 next() {
    const u32 result = rotl(s_[1] * 5u, 7) * 9u;
    const u32 t = s_[1] << 9;
    s_[2] ^= s_[0]; s_[3] ^= s_[1]; s_[1] ^= s_[2]; s_[0] ^= s_[3];
    s_[2] ^= t; s_[3] = rotl(s_[3], 11);
    return result;
  }

 private:
  static constexpr u32 rotl(u32 x, int k) { return (x << k) | (x >> (32 - k)); }
  u32 s_[4];
};

struct Chamber {
  i32 x, y, w, h;
};

double shares[MAXN];
double energies[MAXN];
Chamber plan[MAXN];

constexpr i32 bandsFor(i32 n) { return n <= 3 ? 1 : (n <= 6 ? 2 : 3); }

void planAll(i32 n, i32 w, i32 h, i32 seed) {
  Xoshiro128ss rng(static_cast<u32>(seed ^ 0x5eed));
  const i32 rows = bandsFor(n);
  const i32 per = static_cast<i32>(ceilOf(static_cast<double>(n) / rows));
  const double bandH = floorOf(static_cast<double>(h - 2) / rows);
  const double avail = static_cast<double>(w) - 2;
  i32 k = 0;
  for (i32 r = 0; r < rows; r++) {
    const i32 count = minOf(per, n - k);
    if (count <= 0) break;
    double tot = 0;
    for (i32 j = 0; j < count; j++) tot = tot + maxOf(1.0, shares[k + j]);
    double x = 1;
    for (i32 j = 0; j < count; j++) {
      const i32 i = k + j;
      double cw = j == count - 1 ? (w - 1 - x) : maxOf(9.0, floorOf((avail * maxOf(1.0, shares[i])) / tot));
      cw = maxOf(9.0, minOf(cw, w - 1 - x));
      const double e = maxOf(0.0, minOf(1000.0, energies[i]));
      const double ch = maxOf(7.0, floorOf((bandH - 2) * (550 + (e * 450) / 1000) / 1000));
      const double span = maxOf(1.0, bandH - ch - 1);
      const double y = 1 + r * bandH + static_cast<double>(rng.next() % static_cast<u32>(span));
      const double col = r % 2 == 0 ? x : (w - 1 - x - cw);
      plan[i] = Chamber{static_cast<i32>(maxOf(1.0, col)), static_cast<i32>(y), static_cast<i32>(cw), static_cast<i32>(ch)};
      x += cw;
    }
    k += count;
  }
}

}  // namespace undersong

#define EXPORT(name) __attribute__((export_name(name)))
extern "C" {
EXPORT("ch_shares") double *ch_shares() { return undersong::shares; }
EXPORT("ch_energies") double *ch_energies() { return undersong::energies; }
EXPORT("ch_out") int *ch_out() { return &undersong::plan[0].x; }
EXPORT("ch_max") int ch_max() { return undersong::MAXN; }
EXPORT("plan_chambers") void plan_chambers(int n, int w, int h, int seed) {
  if (n < 0 || n > undersong::MAXN) return;
  undersong::planAll(n, w, h, seed);
}
}
