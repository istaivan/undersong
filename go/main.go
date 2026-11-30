// Undersong: the syllable picks behind every invented name. (c) 2026 Douglas P. Stoothoff.
//
// Go's job (TinyGo, -target=wasm-unknown: a module with no imports at all): the names of the strata's people,
// chambers and songs are built from syllables, and this picks them. A 32-bit linear congruential generator
// (Numerical Recipes' constants, uint32 wraparound is Go's own) yields 24-bit draws; each syllable is four of them:
// pattern, consonant, vowel, closing consonant. The answer goes into a fixed exported buffer.
// JS twin: live/src/polyglot.js pickSyllables. Boot gate: several seeds and alphabets, every pick equal.
//
//   syl_out() -> *int32 (4 * MaxSyllables)
//   pick_syllables(seed, nC, nV, nPat, count)   count <= MaxSyllables (the host answers larger asks itself)
package main

const MaxSyllables = 4096

var out [4 * MaxSyllables]int32

//export syl_out
func sylOut() *int32 { return &out[0] }

// pick reduces one draw modulo n the way JavaScript's % does for a positive dividend (sign of the dividend);
// a zero alphabet is JavaScript's NaN, which an Int32Array stores as 0.
func pick(draw uint32, n int32) int32 {
	if n == 0 {
		return 0
	}
	return int32(draw) % n
}

//export pick_syllables
func pickSyllables(seed uint32, nC, nV, nPat, count int32) {
	s := seed
	step := func() uint32 {
		s = s*1664525 + 1013904223
		return s >> 8
	}
	if count > MaxSyllables {
		count = MaxSyllables
	}
	for i := int32(0); i < count; i++ {
		out[i*4] = pick(step(), nPat)
		out[i*4+1] = pick(step(), nC)
		out[i*4+2] = pick(step(), nV)
		out[i*4+3] = pick(step(), nC)
	}
}

func main() {}
