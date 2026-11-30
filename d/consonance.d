// Undersong: how consonant an interval is, baked by the compiler. (c) 2026 Douglas P. Stoothoff.
//
// D's job (ldc2 -betterC): CTFE. Each interval of 0..24 semitones is read as its just ratio a:b; its Tenney height
// log2(a*b) (plus half an octave's cost per octave above the first) becomes consonance per mille,
// round(1000 * (1 - height / 10.5)), floored at 0. `static immutable TABLE = build()` runs build() inside the
// COMPILER, so the module ships 25 finished numbers and no maths at all. betterC has no Phobos, so log2 is written
// here as a series (range-reduced by powers of two, then 2 * atanh). The nearest any entry comes to a rounding edge
// is 0.03, far above the series' error. JS twin: live/src/polyglot.js consonance. Boot gate: every input that
// matters (-40..40, and the int32 extremes), equal.
module consonance;

@safe pure nothrow @nogc:

immutable int[2][12] JUST = [
    [1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [45, 32], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8]
];

double ln(double x)
{
    // x = m * 2^k with m in [1, 2); ln m = 2 atanh((m - 1) / (m + 1))
    int k = 0;
    while (x >= 2.0) { x /= 2.0; k++; }
    while (x < 1.0) { x *= 2.0; k--; }
    const double u = (x - 1.0) / (x + 1.0), u2 = u * u;
    double term = u, sum = 0.0;
    foreach (n; 0 .. 60) { sum += term / (2 * n + 1); term *= u2; }
    enum double LN2 = 0.693147180559945309417232121458;
    return 2.0 * sum + k * LN2;
}

double log2(double x)
{
    enum double LN2 = 0.693147180559945309417232121458;
    return ln(x) / LN2;
}

long roundHalfUp(double v)
{
    const double f = v + 0.5;
    long i = cast(long) f;
    if (cast(double) i > f) i--;   // floor for negatives
    return i;
}

ushort[25] build()
{
    ushort[25] t;
    foreach (i; 0 .. 25)
    {
        const int a = JUST[i % 12][0], b = JUST[i % 12][1];
        const double height = log2(cast(double)(a * b)) + (i / 12) * 0.5;
        const long v = roundHalfUp(1000.0 * (1.0 - height / 10.5));
        t[i] = cast(ushort)(v < 0 ? 0 : v);
    }
    return t;
}

static immutable ushort[25] TABLE = build();   // evaluated by the compiler, not at run time

extern (C) int consonance(int semitones)
{
    int i = semitones < 0 ? -semitones : semitones;
    if (i < 0 || i > 24) i = 24;               // int.min stays negative after negation: it is far, so 24
    return TABLE[i];
}

extern (C) const(ushort)* cons_table() @trusted
{
    return &TABLE[0];
}
