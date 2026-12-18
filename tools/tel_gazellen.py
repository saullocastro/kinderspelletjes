"""Counts the least number of moves of every puzzle of Gazellesprong again, with one move per square that a lion
moves (as in the original game, since 3.7), and puts the puzzles in order again. The boards stay the same.
GAZELLEN_OUD says where each puzzle was before, so that the stars a child earned stay with the right puzzle.

    g++ -O3 -march=native -std=c++17 -o /tmp/mg tools/make_gazellen.cpp
    python3 tools/tel_gazellen.py /tmp/mg
"""
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILE = ROOT / 'src/gazellen.js'
text = FILE.read_text(encoding='utf-8')
if 'GAZELLEN_OUD' in text:
    sys.exit('The moves were already counted again.')
parts = {int(n): re.findall(r"\['([^']+)', (\d+)\]", p) for n, p in re.findall(r'^  ([567]): \[(.*)\],?$', text, re.M)}
inp = ''.join(f'{n} {b}\n' for n in parts for b, _ in parts[n])
counts = iter(int(x) for x in subprocess.run([sys.argv[1], 'tel'], input=inp, capture_output=True, text=True, check=True).stdout.split())
out, old = [], {}
for n in sorted(parts):
    items = [(b, next(counts)) for b, _ in parts[n]]
    order = sorted(range(len(items)), key=lambda i: (items[i][1], i))
    old[n] = [order.index(i) for i in range(len(items))]
    out.append(f"  {n}: [" + ', '.join(f"['{items[i][0]}', {items[i][1]}]" for i in order) + ']')
FILE.write_text('// Puzzels van Gazellesprong, gemaakt door tools/make_gazellen.cpp: [bord, kleinste aantal zetten].\n'
                '// g gazelle, A-D leeuw, m termietenheuvel, o drinkplaats. Van makkelijk naar moeilijk.\n'
                '// Een leeuw doet één zet per vakje dat hij schuift (sinds 3.7, geteld door tools/tel_gazellen.py).\n'
                'const GAZELLEN = {\n' + ',\n'.join(out) + '\n};\n'
                '// Voor 3.7 stond puzzel i van een bord op plek GAZELLEN_OUD[n][i]: zo blijven verdiende sterren bij de goede puzzel.\n'
                'const GAZELLEN_OUD = ' + json.dumps(old, separators=(',', ':')) + ';\n', encoding='utf-8')
print('counted', sum(len(v) for v in parts.values()), 'puzzles')
