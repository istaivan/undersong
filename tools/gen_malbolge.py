#!/usr/bin/env python3
"""Undersong: generate the Malbolge program that prints the word behind the title's copyright animation.

    python tools/gen_malbolge.py            -> malbolge/word.mal (+ live/polyitch/pkg-malbolge/word.mal), verified
    python tools/gen_malbolge.py --selftest -> also proves the VM on the classic "Hello, world." program

The twin is live/src/polyglot.js malbolgeWord() -> '27'. This tool WRITES the program; nothing is copied.

How the program is built (portable Malbolge, not a VM quirk):
  * Address 0 holds 'j' (d = [d]). Its own character is '(' (40), so from address 1 on, d runs 40 cells ahead of c.
    The rotate '*' and crazy 'p' therefore act on DATA cells past the end of the program, never on an instruction
    cell, and the program runs the same on the 1998 reference interpreter (which encrypts [c] after it executes, so a
    program that rewrites its own instruction cell is undefined there).
  * Those data cells are the load-time fill, crz([i-1], [i-2]); they depend only on the program's length L and its
    last two characters. So the length is fixed first (the tail is always 'o' then 'v'), the fill is computed, and a
    breadth-first search over {'*', 'p', 'o'} finds the shortest run that leaves a % 256 equal to the next character;
    then '<' prints it. L must stay <= 41, so every data cell (c + 40) lies in the fill, not in the program.
  * Verified on the independent VM below (same rules as malbolge/vm.c, written separately) before anything is written.
The crazy table's orientation was fixed by the classic Hello World program: it prints "Hello, world." only with
crz(x, y) = T[trit of y][trit of x], x = a (or [i-1]) and y = [d] (or [i-2]).
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEM = 59049
# the encryption applied to [c] after each instruction (Olmstead 1998), index = value - 33
XLAT2 = "5z]&gqtyfr$(we4{WP)H-Zn,[%\\3dL+Q;>U!pJS72FhOA1CB6v^=I_0/8|jsb9m<.TVac`uY*MK'X~xDl}REokN:#?G\"i@"
assert len(XLAT2) == 94 and sorted(XLAT2) == [chr(c) for c in range(33, 127)]
# (value + address) % 94 -> instruction
OPS = {4: 'i', 5: '<', 23: '/', 39: '*', 40: 'j', 62: 'p', 68: 'o', 81: 'v'}
CODE = {v: k for k, v in OPS.items()}
TRIT = [[1, 0, 0], [1, 0, 2], [2, 2, 1]]          # TRIT[y][x]
P3 = [3 ** k for k in range(10)]


def crz(x, y):
    out = 0
    for k in range(10):
        out += TRIT[(y // P3[k]) % 3][(x // P3[k]) % 3] * P3[k]
    return out


def rotr(v):
    return v // 3 + (v % 3) * 19683


def char_at(op, addr):
    """The one printable character that means `op` at address `addr`."""
    for x in range(33, 127):
        if (x + addr) % 94 == CODE[op]:
            return chr(x)
    raise ValueError((op, addr))


def run(src, budget=200000):
    """Independent VM: load (whitespace skipped; every character must decode), fill with crz, execute.
    Halts on 'v', on a non-printable [c] before or after an instruction, or when the budget runs out."""
    mem = [0] * MEM
    i = 0
    for ch in src:
        if ch in ' \t\r\n':
            continue
        x = ord(ch)
        if not (33 <= x <= 126 and (x + i) % 94 in OPS):
            raise ValueError(f'character {ch!r} at {i} is not an instruction')
        mem[i] = x
        i += 1
    if i < 2:
        raise ValueError('program shorter than two characters')
    while i < MEM:
        mem[i] = crz(mem[i - 1], mem[i - 2])
        i += 1
    a = c = d = 0
    out = []
    for _ in range(budget):
        if not 33 <= mem[c] <= 126:
            break
        op = OPS.get((mem[c] + c) % 94, 'o')
        if op == 'j':
            d = mem[d]
        elif op == 'i':
            c = mem[d]
        elif op == '*':
            a = mem[d] = rotr(mem[d])
        elif op == 'p':
            a = mem[d] = crz(a, mem[d])
        elif op == '<':
            out.append(chr(a % 256))
        elif op == '/':
            a = MEM - 1                               # no input in the game: EOF
        elif op == 'v':
            break
        if not 33 <= mem[c] <= 126:
            break
        mem[c] = ord(XLAT2[mem[c] - 33])
        c = (c + 1) % MEM
        d = (d + 1) % MEM
    return ''.join(out)


def fill_for(length):
    """The load-time fill of a program of this length whose last two characters are 'o' then 'v'."""
    mem = {length - 2: ord(char_at('o', length - 2)), length - 1: ord(char_at('v', length - 1))}
    for i in range(length, 160):                    # data cells reach at most 40 + 41 + 30 search steps
        mem[i] = crz(mem[i - 1], mem[i - 2])
    return mem


def search(text, length):
    fill = fill_for(length)
    lead = 40                                       # after 'j' at 0, d = 40; both then step, so d = c + 40
    ops, a, c = ['j'], 0, 1
    for ch in text:
        target = ord(ch)
        frontier = {a: []}
        found = None if a % 256 != target else (a, [])
        depth = 0
        while found is None:
            nxt = {}
            for av, path in frontier.items():
                cell = fill[c + len(path) + lead]
                for op in ('*', 'p', 'o'):
                    na = rotr(cell) if op == '*' else crz(av, cell) if op == 'p' else av
                    if na not in nxt:
                        nxt[na] = path + [op]
                        if na % 256 == target:
                            found = (na, path + [op])
                            break
                if found:
                    break
            frontier = nxt
            depth += 1
            if depth > 30:
                return None
        a, path = found
        ops += path + ['<']
        c += len(path) + 1
    if len(ops) > length - 2:
        return None
    ops += ['o'] * (length - 2 - len(ops)) + ['o', 'v']
    return ''.join(char_at(op, i) for i, op in enumerate(ops))


def generate(text):
    for length in range(len(text) + 4, 42):
        prog = search(text, length)
        if prog is not None and run(prog) == text:
            return prog
    raise SystemExit(f'no program for {text!r} within 41 characters')


HELLO = "(=<`#9]~6ZY327Uv4-QsqpMn&+Ij\"'E%e{Ab~w=_:]Kw%o44Uqp0/Q?xNvL:`H%c#DD2^WV>gY;dts76qKJImZkj"


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--selftest' in sys.argv:
        got = run(HELLO)
        if got != 'Hello, world.':
            raise SystemExit(f'SELFTEST FAILED: Hello World printed {got!r}')
        print('SELFTEST OK  the classic Hello World prints', repr(got))
    text = args[0] if args else '27'
    prog = generate(text)
    got = run(prog)
    if got != text:
        raise SystemExit(f'VERIFY FAILED: printed {got!r}')
    for d in (os.path.join(ROOT, 'malbolge'), os.path.join(ROOT, 'live', 'polyitch', 'pkg-malbolge')):
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'word.mal'), 'w', encoding='ascii', newline='') as f:
            f.write(prog)
    print(f'MALBOLGE OK  {len(prog)} characters print {got!r}:  {prog}')


if __name__ == '__main__':
    main()
