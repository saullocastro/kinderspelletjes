"""Solves every car park of Uitparkeren again, with a solver that shares no code with the app or the generator,
and checks the number of moves and the phases. Usage: python3 tests/parking.py"""
import multiprocessing
import pathlib
import re
import sys

text = (pathlib.Path(__file__).resolve().parent.parent / 'src/parkeerplaatsen.js').read_text(encoding='utf-8')


def solve(rows):
    """The smallest number of moves, with every vehicle as a set of squares."""
    n = len(rows)
    at = {}
    for y in range(n):
        for x in range(n):
            at.setdefault(rows[y][x], []).append((x, y))
    walls = frozenset(at.pop('m', []))
    at.pop('.', None)
    names = sorted(at)
    assert 'W' in names and len(at['W']) == 2 and at['W'][0][1] == at['W'][1][1]
    way = {}
    for c in names:
        q = at[c]
        assert len(q) in (2, 3), c
        dx, dy = q[1][0] - q[0][0], q[1][1] - q[0][1]
        assert (dx, dy) in ((1, 0), (0, 1)) and all(q[k] == (q[0][0] + k * dx, q[0][1] + k * dy) for k in range(len(q))), c
        way[c] = dx, dy
        assert c == 'W' or dy or q[0][1] != at['W'][0][1], 'a car that never leaves the row of Wiebel'
    start = tuple(at[c][0] for c in names)
    size, me = [len(at[c]) for c in names], names.index('W')
    seen, layer, moves = {start}, [start], 0
    while layer:
        if any(s[me][0] + 2 == n for s in layer):
            return moves
        new = []
        for s in layer:
            full = set(walls)
            for (x, y), c, l in zip(s, names, size):
                for k in range(l):
                    full.add((x + k * way[c][0], y + k * way[c][1]))
            for i, (x, y) in enumerate(s):
                dx, dy = way[names[i]]
                for sign, edge in ((-1, -1), (1, size[i])):
                    k = 0
                    while True:
                        a, b = x + (edge + sign * k) * dx, y + (edge + sign * k) * dy
                        if not (0 <= a < n and 0 <= b < n) or (a, b) in full:
                            break
                        k += 1
                        t = s[:i] + ((x + sign * k * dx, y + sign * k * dy),) + s[i + 1:]
                        if t not in seen:
                            seen.add(t)
                            new.append(t)
        layer = new
        moves += 1


def one(q):
    n, i, board, least = q
    found = solve([board[k:k + n] for k in range(0, n * n, n)]) if len(board) == n * n else None
    return None if found == least else f'{n}x{n} number {i + 1}: the file says {least}, the solver finds {found}'


if __name__ == '__main__':
    bad, jobs = [], []
    for n, part in re.findall(r'^  (\d): \[(.*)\],?$', text, re.M):
        n = int(n)
        items = [(b, int(m)) for b, m in re.findall(r"\['([^']+)', (\d+)\]", part)]
        moves = [m for _, m in items]
        flip = lambda b: ''.join(b[k:k + n] for k in range(n * n - n, -1, -n))
        form = lambda b: re.sub(r'[A-V]', lambda c, d={}: d.setdefault((b, c.group()), chr(65 + len([k for k in d if k[0] == b]))), b)
        if len(items) != 60 or moves != sorted(moves) or moves[0] < 2 or len({min(form(b), form(flip(b))) for b, _ in items}) != 60:
            bad.append(f'{n}x{n}: not sixty different car parks in order')
        # Fixed things and upside down do not count: two car parks must really have other cars
        def lanes(b):
            out = []
            for c in set(b) - {'m', '.'}:
                q = [k for k, v in enumerate(b) if v == c]
                down = q[1] - q[0] == n
                out.append((down, q[0] % n if down else q[0] // n, len(q)))
            return min(sorted(out), sorted((d, lane if d else n - 1 - lane, size) for d, lane, size in out))
        if len({tuple(lanes(b)) for b, _ in items}) != 60:
            bad.append(f'{n}x{n}: two car parks have the same cars')
        jobs += [(n, i, b, m) for i, (b, m) in enumerate(items)]
        print(f'{n}x{n}: {len(items)} car parks, {moves[0]} to {moves[-1]} moves; phases', ', '.join(f'{moves[k]}-{moves[k + 11]}' for k in range(0, len(moves) - 11, 12)), flush=True)
    with multiprocessing.Pool() as pool:
        bad += [r for r in pool.imap_unordered(one, jobs, 4) if r]
    if bad or len(jobs) != 240:
        sys.exit('\n'.join(bad) or 'too few car parks')
    print(f'All {len(jobs)} car parks are solvable in exactly the number of moves that is shown.')
