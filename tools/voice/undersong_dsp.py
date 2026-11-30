"""Undersong's digitizing passes: one per tongue, each its own kind of strange. Imported by tools/gen_voice.py.

Everything here is plain numpy/scipy DSP on mono float audio at SR (22050 Hz, eSpeak NG's own rate). A style takes
R, the list of eSpeak renders of one line (one render, or several at different pitches for the choirs), already
trimmed to the same length and peak-normalised, and returns one mono signal. `finish` then gives every line the
same loudness (BS.1770 K-weighted, gated, as polyasset's `master` measures it) under a look-ahead peak ceiling.
"""
from fractions import Fraction

import numpy as np
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, istft, lfilter, resample_poly, sosfilt, stft

SR = 22050


# ---------------------------------------------------------------- building blocks
def lp(x, fc, order=4):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def rms(x):
    return float(np.sqrt(np.mean(np.square(x)) + 1e-12))


def varispeed(x, ratio):
    """Tape-style speed change: ratio > 1 is higher and shorter."""
    if abs(ratio - 1) < 1e-6:
        return x
    if abs(ratio - 1) < 0.02:      # a detune: linear interpolation is clean enough and exact in ratio
        n = int(len(x) / ratio)
        return np.interp(np.arange(n) * ratio, np.arange(len(x)), x)
    fr = Fraction(1 / ratio).limit_denominator(256)
    return resample_poly(x, fr.numerator, fr.denominator)


def crush(x, rate, bits):
    """Sample-and-hold to `rate` and quantise to `bits` (the full scale is the clip's own peak)."""
    pk = float(np.max(np.abs(x))) or 1.0
    step = SR / rate
    idx = (np.floor(np.arange(len(x)) / step) * step).astype(int)
    q = 2 ** (bits - 1)
    return np.round(x[np.clip(idx, 0, len(x) - 1)] / pk * q) / q * pk


def fdelay(x, d):
    """x delayed by d samples (an array, one per sample: a moving read head)."""
    n = np.arange(len(x), dtype=np.float64)
    return np.interp(n - d, n, x, left=0.0, right=0.0)


def envelope(x, fc=25.0):
    return np.maximum(lp(np.abs(x), fc, 2), 0.0)


def comb(x, D, g):
    """y[n] = x[n] + g*y[n-D], a block at a time."""
    y = np.array(x, dtype=np.float64)
    for s in range(D, len(y), D):
        e = min(s + D, len(y))
        y[s:e] += g * y[s - D:e - D]
    return y


def allpass(x, D, g):
    xd = np.concatenate([np.zeros(D), x[:-D]])
    return comb(-g * x + xd, D, g)


def pad(x, n):
    return np.concatenate([x, np.zeros(max(0, n))])


def reverb(x, rt=1.0, mix=0.3, size=1.0, predelay=0.0, damp=4500.0):
    """Schroeder room: four combs, two allpasses, a damped wet. `mix` is the wet level relative to the dry RMS."""
    tail = int(SR * rt * 0.9)
    xin = pad(x, tail)
    wet = np.zeros(len(xin))
    for ms in (29.7, 37.1, 41.1, 43.7):
        D = max(1, int(SR * ms * size / 1000))
        wet += comb(xin, D, 10 ** (-3 * D / (rt * SR)))
    for ms in (5.0, 1.7):
        wet = allpass(wet, max(1, int(SR * ms / 1000)), 0.7)
    wet = lp(wet, damp, 2)
    if predelay:
        k = int(SR * predelay)
        wet = np.concatenate([np.zeros(k), wet[:-k]])
    wet *= rms(x) / (rms(wet[:len(x)]) or 1)
    return xin + mix * wet


def t_of(x):
    return np.arange(len(x)) / SR


# ---------------------------------------------------------------- the vocoder (the Hush's monotone)
def vocode(x, f0, rng, nfft=1024, hop=256, smooth=15):
    """The speech's spectral envelope laid onto one fixed sawtooth: every pitch movement is flattened away."""
    n = len(x)
    t = t_of(x)
    saw = 2 * ((t * f0) % 1.0) - 1
    carrier = saw + 0.12 * rng.standard_normal(n)
    kw = dict(fs=SR, nperseg=nfft, noverlap=nfft - hop)
    _, _, S = stft(x, **kw)
    _, _, C = stft(carrier, **kw)
    env_s = uniform_filter1d(np.abs(S), smooth, axis=0)
    env_c = uniform_filter1d(np.abs(C), smooth, axis=0) + 1e-9
    _, y = istft(C / env_c * env_s, **kw)
    return pad(y, n)[:n]


# ---------------------------------------------------------------- the styles
def _stack(R, n):
    return [pad(r, n - len(r))[:n] for r in R]


def s_choir(R, kind, rng):
    """The First Choir: three (a chorus line: five) voices at different pitches, detuned by a few cents so they beat
    slowly against each other, each swelling on its own slow breath, in a tall room."""
    if len(R) == 1:
        R = R * (5 if kind == "chorus" else 3)
    detune = [1.0, 1.0042, 0.9961, 1.0023, 0.9978]
    delay = [0.0, 0.017, 0.029, 0.011, 0.023]
    gain = [1.0, 0.8, 0.8, 0.6, 0.6]
    vs = [varispeed(r, detune[i]) for i, r in enumerate(R)]
    n = max(len(v) for v in vs) + int(SR * 0.04)
    out = np.zeros(n)
    t = np.arange(n) / SR
    for i, v in enumerate(vs):
        d = int(delay[i] * SR)
        seg = np.zeros(n)
        seg[d:d + len(v)] = v[:n - d]
        swell = 1 - 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * (0.27 + 0.06 * i) * t + 1.7 * i))
        out += gain[i] * seg * swell
    out = hp(out, 90)
    chorus = kind == "chorus"
    return reverb(out, rt=2.4 if chorus else 1.6, mix=0.55 if chorus else 0.35, size=1.35, predelay=0.02, damp=5000)


def s_stone(R, kind, rng):
    """The Splinter of Stone: four semitones down (and slower), gritted, 8-bit at 11 kHz, low-passed, in a cave."""
    x = varispeed(R[0], 2 ** (-4 / 12))
    x = np.tanh(1.9 * x)
    x = lp(x, 2000)
    x = crush(x, 11025, 8)
    x = lp(x, 3000, 2)
    x = x + 0.5 * lp(x, 180, 2)
    return reverb(x, rt=0.55, mix=0.14, size=0.5, damp=2200)


def s_water(R, kind, rng):
    """The Splinter of Water: a slow flanger (2-5 ms) and two chorus heads (8-24 ms), fed back once."""
    x = pad(R[0], int(SR * 0.04))
    t = t_of(x)
    d1 = SR * (0.0029 + 0.0021 * np.sin(2 * np.pi * 0.23 * t))
    d2 = SR * (0.019 + 0.005 * np.sin(2 * np.pi * 0.61 * t + 1.1))
    d3 = SR * (0.011 + 0.003 * np.sin(2 * np.pi * 0.93 * t + 2.3))
    y = 0.55 * x + 0.5 * fdelay(x, d1) + 0.42 * fdelay(x, d2) + 0.32 * fdelay(x, d3)
    y = y + 0.5 * fdelay(y, d1)
    y = lp(y, 5200)
    return reverb(y, rt=0.8, mix=0.16, size=0.8, damp=3500)


def s_air(R, kind, rng):
    """The Splinter of Air: a semitone up, band-passed thin, and a breath of noise that follows every syllable."""
    x = varispeed(R[0], 2 ** (1 / 12))
    v = bp(x, 320, 3600)
    breath = bp(rng.standard_normal(len(x)), 1300, 7800) * envelope(x, 22)
    breath *= rms(v) / (rms(breath) or 1) * 0.95
    y = 0.6 * v + breath
    return reverb(y, rt=1.1, mix=0.22, size=0.9, damp=7000)


def s_lamp(R, kind, rng):
    """The Age of Lamps: warm (low-passed, saturated, a lifted bottom), 6-bit at 11 kHz, with a flame's flicker."""
    x = lp(R[0], 3400)
    x = np.tanh(1.6 * x)
    x = crush(x, 11025, 6)
    x = lp(x, 4800, 2)
    x = x + 0.35 * lp(x, 250, 2)
    t = t_of(x)
    flicker = 1 - 0.10 * (0.5 + 0.5 * np.sin(2 * np.pi * 7.3 * t)) - 0.06 * (0.5 + 0.5 * np.sin(2 * np.pi * 11.9 * t + 0.7))
    return x * flicker


def s_bell(R, kind, rng):
    """The Age of Bells: ring-modulated against a 587 Hz carrier (the voice turns to struck metal), a short
    resonating comb, a bell-tower room."""
    x = R[0]
    t = t_of(x)
    carrier = np.sin(2 * np.pi * 587.0 * t + 0.8 * np.sin(2 * np.pi * 5.1 * t))
    y = 0.62 * x * carrier + 0.38 * x
    y = 0.55 * y + 0.45 * comb(y, int(SR / 880), 0.55) * 0.5
    y = hp(y, 150)
    return reverb(y, rt=1.3, mix=0.24, size=1.1, damp=6000)


def s_caravan(R, kind, rng):
    """The Age of Caravans: a worn tape: slow wow (0.55 Hz) and flutter (6.3 Hz) on the read head, a band-limited,
    lightly saturated channel, and hiss."""
    x = pad(R[0], int(SR * 0.02))
    t = t_of(x)
    d = SR * (0.006 + 0.0035 * np.sin(2 * np.pi * 0.55 * t) + 0.0004 * np.sin(2 * np.pi * 6.3 * t))
    y = fdelay(x, d)
    y = hp(lp(y, 5500), 140)
    y = np.tanh(1.3 * y)
    hiss = lp(hp(rng.standard_normal(len(y)), 2000), 9000)
    return y + hiss * (rms(y) * 0.06 / (rms(hiss) or 1))


def s_chapel(R, kind, rng):
    """The Age of Chapels: a small stone room (Schroeder, RT ~0.95 s, 12 ms pre-delay)."""
    return reverb(hp(R[0], 100), rt=0.95, mix=0.42, size=0.7, predelay=0.012, damp=4200)


def s_ledger(R, kind, rng):
    """The Age of Ledgers: a clerk's speech chip in the manner of Gauntlet's narrator: 3.4 kHz, held at 8 kHz,
    5 bits, tinny."""
    x = lp(R[0], 3400, 6)
    x = np.tanh(1.5 * x)
    x = crush(x, 8000, 5)
    return hp(x, 180)


def s_market(R, kind, rng):
    """The Age of Markets: bright and quick: 7 % faster (and higher), the top lifted, squeezed, a busy double."""
    x = varispeed(R[0], 1.07)
    x = x + 0.7 * hp(x, 2800)
    x = np.tanh(1.4 * x)
    k = int(SR * 0.009)
    return x + 0.25 * np.concatenate([np.zeros(k), x[:-k]])


def s_clear(R, kind, rng):
    """The town today: a light touch: a high-pass and a little room."""
    return reverb(hp(R[0], 80), rt=0.35, mix=0.08, size=0.5, damp=6000)


def s_hush(R, kind, rng):
    """The Hush: no pitch at all (the speech vocoded onto one 92 Hz sawtooth), heavy ring modulation, 4-bit at 11 kHz,
    and bursts of static."""
    x = vocode(R[0], 92.0, rng)
    t = t_of(x)
    y = 0.22 * x + 0.78 * x * np.sin(2 * np.pi * 311.0 * t)
    y = crush(y, 11025, 4)
    pk = float(np.max(np.abs(y))) or 1.0
    for _ in range(int(rng.integers(3, 7))):
        L = int(SR * rng.uniform(0.015, 0.07))
        if len(y) <= L + 2:
            break
        at = int(rng.integers(0, len(y) - L))
        burst = crush(bp(rng.standard_normal(L), 700, 6500), 11025, 4)
        burst *= pk * rng.uniform(0.35, 0.7) / (float(np.max(np.abs(burst))) or 1) * np.hanning(L) ** 0.3
        y[at:at + L] += burst
    return y


STYLES = {"choir": s_choir, "stone": s_stone, "water": s_water, "air": s_air, "lamp": s_lamp, "bell": s_bell,
          "caravan": s_caravan, "chapel": s_chapel, "ledger": s_ledger, "market": s_market, "clear": s_clear,
          "hush": s_hush}


# ---------------------------------------------------------------- loudness, ceiling, fades
def _rbj(kind, f0, q, gain_db=0.0):
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / SR
    c, s = np.cos(w0), np.sin(w0)
    al = s / (2 * q)
    if kind == "hp":
        b, a = [(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    else:  # high shelf
        sq = 2 * np.sqrt(A) * al
        b = [A * ((A + 1) + (A - 1) * c + sq), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - sq)]
        a = [(A + 1) - (A - 1) * c + sq, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - sq]
    return np.array(b) / a[0], np.array(a) / a[0]


def lufs(x):
    """ITU-R BS.1770 integrated loudness: K-weighting, 400 ms blocks at 75 % overlap, absolute and relative gates."""
    b, a = _rbj("hs", 1681.97, 0.7072, 4.0)
    y = lfilter(b, a, x)
    b, a = _rbj("hp", 38.13, 0.5003)
    y = lfilter(b, a, y)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    if len(y) < blk:
        y = pad(y, blk - len(y))
    ms = np.array([np.mean(y[i:i + blk] ** 2) for i in range(0, len(y) - blk + 1, hop)])
    L = -0.691 + 10 * np.log10(np.maximum(ms, 1e-12))
    g = ms[L > -70]
    if not len(g):
        return -70.0
    rel = -0.691 + 10 * np.log10(g.mean()) - 10
    g2 = ms[(L > -70) & (L > rel)]
    return float(-0.691 + 10 * np.log10(max((g2 if len(g2) else g).mean(), 1e-12)))


def limit(x, ceiling):
    """Look-ahead peak ceiling: the gain each sample needs, held over 25 ms and smoothed over 12 ms (never above it)."""
    need = np.minimum(1.0, ceiling / np.maximum(np.abs(x), 1e-9))
    H = int(0.012 * SR)
    g = minimum_filter1d(need, 2 * H + 1)
    g = uniform_filter1d(g, H)
    return np.clip(x * g, -ceiling, ceiling)


def trim(x, floor_db=-45.0, pre=0.015, post=0.03):
    """(start, end) of the sound in x: where its 5 ms envelope first and last passes floor_db under its peak."""
    e = uniform_filter1d(np.abs(x), int(0.005 * SR))
    pk = float(np.max(e)) or 1.0
    on = np.nonzero(e > pk * 10 ** (floor_db / 20))[0]
    if not len(on):
        return 0, len(x)
    return max(0, on[0] - int(pre * SR)), min(len(x), on[-1] + int(post * SR))


def fades(x, fin=0.006, fout=0.03):
    x = np.array(x, dtype=np.float64)
    a, b = min(len(x) // 2, int(fin * SR)), min(len(x) // 2, int(fout * SR))
    if a:
        x[:a] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    if b:
        x[-b:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b))
    return x


def finish(x, target=-18.0, ceiling_db=-1.5):
    """Trim the tail, fade both ends, then bring the line to `target` LUFS under the peak ceiling (three passes,
    since the ceiling can take back a little loudness). -> (signal, measured LUFS)"""
    s, e = trim(x, floor_db=-55.0, pre=0.01, post=0.04)
    # band-limit first: a crushed step or a static edge rings past the ceiling once the codec low-passes it (Gibbs),
    # so the limiter must see the waveform the listener will hear
    x = fades(lp(x[s:e], 9500, 6))
    ceil = 10 ** (ceiling_db / 20)
    for _ in range(3):
        x = limit(x * 10 ** ((target - lufs(x)) / 20), ceil)
    x = fades(x)
    return x, lufs(x)
