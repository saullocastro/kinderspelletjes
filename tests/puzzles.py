"""Solves every puzzle of Gazellesprong again, with a solver that shares no code with the app or the
generator, and checks the number of moves. Usage: python3 tests/puzzles.py"""
import collections
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
text = (ROOT / 'src/gazellen.js').read_text(encoding='utf-8')
bad, total = [], 0


def solve(rows):
    n = len(rows)
    at = {(x, y): rows[y][x] for y in range(n) for x in range(n)}
    water = {p for p, c in at.items() if c == 'o'}
    mounds = {p for p, c in at.items() if c == 'm'}
    gazelles = frozenset(p for p, c in at.items() if c == 'g')
    lions = tuple(tuple(sorted(p for p, c in at.items() if c == k)) for k in sorted({c for c in at.values() if c.isupper()}))
    assert all(len(q) == 2 and abs(q[0][0] - q[1][0]) + abs(q[0][1] - q[1][1]) == 1 for q in lions) and gazelles and len(water) >= len(gazelles)
    seen, layer, moves = {(gazelles, lions)}, [(gazelles, lions)], 0
    while layer:
        if any(g <= water for g, _ in layer):
            return moves
        new = []
        for g, ls in layer:
            full = g | mounds | {p for q in ls for p in q}
            for x, y in g:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    k = 1
                    while (x + k * dx, y + k * dy) in full:
                        k += 1
                    to = (x + k * dx, y + k * dy)
                    if k > 1 and to in at:
                        new.append((g - {(x, y)} | {to}, ls))
            for i, ((ax, ay), (bx, by)) in enumerate(ls):
                dx, dy = bx - ax, by - ay
                for sign in (1, -1):
                    k = 1
                    while True:
                        q = tuple((x + sign * k * dx, y + sign * k * dy) for x, y in ((ax, ay), (bx, by)))
                        head = q[1] if sign > 0 else q[0]
                        if head not in at or head in full or head in water:
                            break
                        new.append((g, ls[:i] + (q,) + ls[i + 1:]))
                        k += 1
        layer = [s for s in dict.fromkeys(new) if s not in seen]
        seen.update(layer)
        moves += 1


def turned(rows):
    out = []
    for _ in range(4):
        rows = [''.join(r) for r in zip(*rows[::-1])]
        for q in (rows, [r[::-1] for r in rows]):
            names = {}
            out.append(''.join(names.setdefault(c, chr(65 + len(names))) if c.isupper() else c for c in ''.join(q)))
    return min(out)


for n, part in re.findall(r'^  ([567]): \[(.*)\],?$', text, re.M):
    n = int(n)
    items = re.findall(r"\['([^']+)', (\d+)\]", part)
    kinds = collections.Counter()
    for i, (board, least) in enumerate(items):
        rows = [board[k:k + n] for k in range(0, n * n, n)]
        found = solve(rows)
        kinds[(board.count('g'), len({c for c in board if c.isupper()}), board.count('m'))] += 1
        if found != int(least) or len(board) != n * n:
            bad.append(f'{n}x{n} number {i + 1}: the file says {least}, the solver finds {found}')
    if len(items) < 60 or len({turned([b[k:k + n] for k in range(0, n * n, n)]) for b, _ in items}) != len(items) or [int(q) for _, q in items] != sorted(int(q) for _, q in items):
        bad.append(f'{n}x{n}: too few puzzles, doubles, or not in order')
    total += len(items)
    print(f'{n}x{n}: {len(items)} puzzles, {items[0][1]} to {items[-1][1]} moves, {len(kinds)} combinations of gazelles, lions and mounds', flush=True)
if bad or total < 180:
    sys.exit('\n'.join(bad) or 'too few puzzles')
print(f'All {total} puzzles are solvable in exactly the number of moves that is shown.')
