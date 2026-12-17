"""Reads notes from a Humdrum **kern file, as plain text.

read(path) gives the same as lees_lilypond.read: (notes, length, tempos, unknown, uneven, bars), where notes is a list of
(start, duration, midi) in whole notes. Repeats are played when the file says how (*>[...]).
"""
import pathlib
import re
from fractions import Fraction as F

BASE = dict(zip('cdefgab', (0, 2, 4, 5, 7, 9, 11)))
TOKEN = re.compile(r'(\d+)(?:%(\d+))?(\.*)')
PITCH = re.compile(r'([a-g]+|[A-G]+)(#+|-+|n)?')


def duration(t):
    m = TOKEN.search(t)
    if not m:
        return None
    n = int(m.group(1))
    d = F(2) if n == 0 else F(int(m.group(2) or 1), n)
    return d * (2 - F(1, 2 ** len(m.group(3))))


def midi(t):
    m = PITCH.search(t)
    if not m:
        return None
    s, a = m.groups()
    p = BASE[s[0].lower()] + 12 * (4 + len(s) if s[0].islower() else 5 - len(s))      # c = 60, cc = 72, C = 48, CC = 36
    return p + (len(a) if a and a[0] == '#' else -len(a) if a and a[0] == '-' else 0)


def rows(text):
    """The lines in the order in which they sound."""
    lines = text.splitlines()
    order, parts, now = None, {}, None
    head = []
    for q in lines:
        first = q.split('\t')[0]
        m = re.match(r'\*>\[([^\]]*)\]$', first)
        if m and order is None:
            order = [p for p in m.group(1).split(',') if p]
        elif re.match(r'\*>[^\[\]]+$', first) and 'norep' not in first:
            now = first[2:]
            parts[now] = []
        (head if now is None else parts[now]).append(q)
    if not order or any(p not in parts for p in order):
        return lines
    return head + [q for p in order for q in parts[p]]


def read(path, unfold=True):
    text = pathlib.Path(path).read_text(encoding='utf-8', errors='ignore')
    notes, tempos, uneven, bars, spines, tied = [], [], [], [], None, {}
    now = F(0)
    for q in (rows(text) if unfold else text.splitlines()):
        if not q or q.startswith('!'):
            continue
        c = q.split('\t')
        if q.startswith('**'):
            spines = [{'kern': t == '**kern', 'end': F(0), 'id': i} for i, t in enumerate(c)]
            continue
        if spines is None or len(c) != len(spines):
            if c[0].startswith('*') and not q.startswith('**'):
                continue
            raise ValueError(f'{len(c)} columns instead of {len(spines or [])}: {q[:60]}')
        if q.startswith('*'):
            new, i = [], 0
            while i < len(c):
                if c[i] == '*^':
                    new += [spines[i], dict(spines[i])]
                elif c[i] == '*v':
                    k = i
                    while k < len(c) and c[k] == '*v' and spines[k]['id'] == spines[i]['id']:
                        k += 1
                    new.append(dict(spines[i], end=max(s['end'] for s in spines[i:k])))
                    i = k
                    continue
                elif c[i] != '*-':
                    new.append(spines[i])
                m = re.match(r'\*MM\[?[^\d]*(\d+)', c[i])
                if m and (not tempos or tempos[-1] != int(m.group(1))):
                    tempos.append(int(m.group(1)))
                i += 1
            if new:
                spines = new
            continue
        if q.startswith('='):
            ends = {s['end'] for s in spines if s['kern']}
            if len(ends) > 1:
                uneven.append((0, float(max(ends)), float(max(ends) - min(ends))))
            now = max(ends)
            for s in spines:
                s['end'] = now
            bars.append(now)
            continue
        here = [(s, t) for s, t in zip(spines, c) if s['kern'] and t != '.' and not re.search('[qQ]', t)]
        if not here:
            continue
        at = max(s['end'] for s, _ in here)
        for s, t in here:
            longest = F(0)
            for one in t.split(' '):
                d = duration(one)
                if d is None:
                    continue
                longest = max(longest, d) if len(t.split(' ')) == 1 else (d if not longest else min(longest, d))
                p = None if 'r' in one else midi(re.sub(r'^[^\da-gA-G]*[\d%.]+', '', one))
                if p is None:
                    continue
                key = (s['id'], p)
                if ('_' in one or ']' in one) and key in tied:
                    k = tied[key]
                    notes[k] = (notes[k][0], at + d - notes[k][0], p)
                    if ']' in one:
                        del tied[key]
                    continue
                notes.append((at, d, p))
                if '[' in one:
                    tied[key] = len(notes) - 1
            s['end'] = at + longest
    length = max([s['end'] for s in spines if s['kern']] + [now])
    return sorted(notes), length, tempos, set(), uneven, bars
