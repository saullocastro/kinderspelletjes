"""Maakt src/woorden.js: per beginwoord alle Nederlandse woorden die je met die letters kunt maken.

Gebruik: python3 tools/make_woorden.py MAP      (MAP bevat index.dic en index.aff uit npm-pakket dictionary-nl)
De woorden komen van OpenTaal, zie THIRD_PARTY.md.
"""
import collections
import json
import pathlib
import re
import sys

BASE = [
    ['boerderij', 'sterren', 'kasteel', 'spelen', 'plaatjes', 'bloemen', 'vlinder', 'strand', 'tekenen', 'dieren', 'wandelen', 'paarden'],
    ['speelgoed', 'zeilboot', 'sneeuwpop', 'egelnest', 'trampoline', 'dansles', 'regenboog', 'bakkerij', 'fietstas', 'olifanten', 'tuinkers', 'pannenkoek'],
    ['avonturen', 'sterrenkunde', 'bibliotheek', 'wetenschapper', 'ruimtevaart', 'schatkaart', 'onderzoeker', 'vuurtoren', 'krokodil', 'astronaut', 'ontdekking', 'grottenstelsel'],
]
# Woorden die niet in een kinderspel horen, ook als begin van een langer woord.
WEG = ('anaal', 'anus', 'aars', 'bal' 'zak', 'beha', 'bordeel', 'borst', 'dild', 'dood', 'drol', 'dronk', 'drug', 'eik' 'el', 'erecti', 'erot', 'flikk',
       'geil', 'genita', 'hasj', 'heroin', 'hoer', 'homo', 'joint', 'kak', 'kank', 'klit', 'klote', 'kont', 'kots', 'kut', 'lesb', 'lijk', 'lul', 'moord', 'naakt',
       'nazi', 'neger', 'neuk', 'orgas', 'penis', 'pies', 'pik', 'poep', 'porno', 'pot' 'en', 'reet', 'scheet', 'schijt', 'seks', 'sex', 'sletten', 'slet', 'snol',
       'sperma', 'strip' 't', 'teef', 'teel', 'tepel', 'tering', 'tiet', 'trut', 'tyfus', 'urine', 'vagina', 'verkracht', 'wijf', 'zaad', 'zak' 'ken', 'zelfmoord')
d = pathlib.Path(sys.argv[1])
rules = collections.defaultdict(list)
for line in (d / 'index.aff').read_text(encoding='utf-8').splitlines():
    p = line.split()
    if len(p) >= 4 and p[0] == 'SFX' and not (len(p) == 4 and p[3].isdigit()) or len(p) >= 5 and p[0] == 'SFX':
        add = p[3].split('/')[0]
        rules[p[1]].append(('' if p[2] == '0' else p[2], '' if add == '0' else add, p[4] if len(p) > 4 else '.'))
skip = {'Fw', 'NS', 'Wn', 'Kc', 'Cx'}
words = set()
for line in (d / 'index.dic').read_text(encoding='utf-8').splitlines()[1:]:
    m = re.fullmatch(r'([a-z]{2,14})(?:/([A-Za-z0-9]+))?', line.split('\t')[0].split(' ')[0])
    if not m:
        continue
    w, f = m.group(1), m.group(2) or ''
    flags = [f[i:i + 2] for i in range(0, len(f), 2)]
    if skip & set(flags):
        continue
    words.add(w)
    for flag in flags:
        for strip, add, cond in rules.get(flag, ()):
            if (not strip or w.endswith(strip)) and (cond == '.' or re.search('(?:' + cond + ')$', w)) and re.fullmatch('[a-z]*', add):
                words.add((w[:-len(strip)] if strip else w) + add)
words = {w for w in words if 3 <= len(w) <= 9 and not w.startswith(WEG) and re.search('[aeiouy]', w)}
out = []
for group in BASE:
    g = {}
    for b in group:
        c = collections.Counter(b)
        ok = sorted(w for w in words if w != b and not collections.Counter(w) - c)
        g[b] = ' '.join(ok)
    out.append(g)
(pathlib.Path(__file__).resolve().parent.parent / 'src/woorden.js').write_text(
    '// Woorden: OpenTaal, https://opentaal.org (BSD-3-Clause, zie THIRD_PARTY.md). Gemaakt door tools/make_woorden.py.\nconst MAAK = ' + json.dumps(out, separators=(',', ':')) + ';\n', encoding='utf-8')
for g in out:
    print({b: len(v.split()) for b, v in g.items()})
print(sorted({w for g in out for v in g.values() for w in v.split() if len(w) == 5})[::9])
