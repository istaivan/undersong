/* Undersong: a Malbolge virtual machine, freestanding C for wasm32. (c) 2026 Douglas P. Stoothoff.
 *
 * It runs malbolge/word.mal (written by tools/gen_malbolge.py, never by hand) and keeps what the program prints.
 * The page's boot gate asks for that output and installs it as malbolgeWord() only if it equals the JS twin's '27';
 * the word then seeds the title's copyright animation.
 *
 * The machine is Olmstead's 1998 one: 59049 ten-trit words, registers a, c, d; a character at address c means
 * instruction (char + c) % 94; after it runs, [c] is encrypted through XLAT2 and c and d both step. The crazy
 * operation is crz(x, y) = TRIT[trit of y][trit of x] (fixed by the classic Hello World, which prints "Hello, world."
 * only this way round). Two cases the reference leaves undefined halt here instead: a non-printable [c] before or
 * after an instruction. Input reads EOF (the game gives none).
 *
 *   mb_src()        -> where the host writes the program's bytes
 *   mb_load(len)    -> 0 when every character decodes, else 1 + the bad address
 *   mb_run(budget)  -> instructions executed (stops at 'v', a halt case, or the budget)
 *   mb_out(), mb_out_len() -> what the program printed
 */
typedef unsigned short u16;
typedef unsigned int u32;

#define MEMSZ 59049u
#define SRC_MAX 4096u
#define OUT_MAX 1024u
#define EXPORT(name) __attribute__((export_name(name)))

static u16 mem[MEMSZ];
static unsigned char src[SRC_MAX];
static unsigned char out[OUT_MAX];
static u32 out_len, steps, loaded;

static const char XLAT2[95] =
  "5z]&gqtyfr$(we4{WP)H-Zn,[%\\3dL+Q;>U!pJS72FhOA1CB6v^=I_0/8|jsb9m<.TVac`uY*MK'X~xDl}REokN:#?G\"i@";
static const unsigned char TRIT[3][3] = { {1, 0, 0}, {1, 0, 2}, {2, 2, 1} };

static u32 crz(u32 x, u32 y) {
  u32 r = 0, p = 1;
  for (int k = 0; k < 10; k++) {
    r += TRIT[y % 3][x % 3] * p;
    x /= 3; y /= 3; p *= 3;
  }
  return r;
}

static int is_instr(u32 code) {
  return code == 4 || code == 5 || code == 23 || code == 39 || code == 40 || code == 62 || code == 68 || code == 81;
}

EXPORT("mb_src") unsigned char *mb_src(void) { return src; }
EXPORT("mb_out") unsigned char *mb_out(void) { return out; }
EXPORT("mb_out_len") u32 mb_out_len(void) { return out_len; }
EXPORT("mb_steps") u32 mb_steps(void) { return steps; }

EXPORT("mb_load") u32 mb_load(u32 len) {
  u32 i = 0;
  loaded = 0; out_len = 0; steps = 0;
  if (len > SRC_MAX) len = SRC_MAX;
  for (u32 k = 0; k < len; k++) {
    u32 x = src[k];
    if (x == ' ' || x == '\t' || x == '\r' || x == '\n') continue;
    if (x < 33 || x > 126 || !is_instr((x + i) % 94) || i >= MEMSZ) return 1 + i;
    mem[i++] = (u16)x;
  }
  if (i < 2) return 1 + i;
  for (; i < MEMSZ; i++) mem[i] = (u16)crz(mem[i - 1], mem[i - 2]);
  loaded = 1;
  return 0;
}

EXPORT("mb_run") u32 mb_run(u32 budget) {
  u32 a = 0, c = 0, d = 0;
  if (!loaded) return 0;
  while (steps < budget) {
    u32 v = mem[c];
    if (v < 33 || v > 126) break;
    steps++;
    switch ((v + c) % 94) {
      case 40: d = mem[d]; break;                                   /* j: d = [d] */
      case 4:  c = mem[d]; break;                                   /* i: c = [d] */
      case 39: a = mem[d] = (u16)(mem[d] / 3 + mem[d] % 3 * 19683); break;   /* *: rotate right */
      case 62: a = mem[d] = (u16)crz(a, mem[d]); break;             /* p: crazy */
      case 5:  if (out_len < OUT_MAX) out[out_len++] = (unsigned char)(a % 256); break;   /* <: print */
      case 23: a = MEMSZ - 1; break;                                /* /: read (EOF) */
      case 81: return steps;                                        /* v: halt */
      default: break;                                               /* o: nop */
    }
    v = mem[c];
    if (v < 33 || v > 126) break;
    mem[c] = (u16)XLAT2[v - 33];
    c = (c + 1) % MEMSZ;
    d = (d + 1) % MEMSZ;
  }
  return steps;
}
