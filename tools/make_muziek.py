"""Makes src/muziek-noten.js: the classical pieces that the app plays itself.

    git clone https://github.com/MutopiaProject/MutopiaProject.git mutopia
    git clone https://github.com/pl-wnifc/humdrum-chopin-first-editions.git chopin
    python3 tools/make_muziek.py mutopia chopin

The sheet music comes from the Mutopia Project, where only files with the licence CC0-1.0 (public domain) are used, and
from Chopin's first editions by the Fryderyk Chopin Institute (CC BY 4.0). Kortjakje and Asturias were set for this
project. The files are read as text by lees_lilypond.py and lees_kern.py; nothing in them is run. A piece is refused when its parts do not
end together or when bar lines are in the wrong place.
"""
import json
import pathlib
import re
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import lees_kern  # noqa: E402
import lees_lilypond  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
TICK = 96                                  # parts of a whole note
SAFE = ''.join(chr(c) for c in range(33, 127) if chr(c) not in '\'"\\`<$')      # 88 signs
MAX = 150                                  # seconds
# composer | title | file | quarter notes a minute | whole notes to keep (0 = all) | p = as printed, without repeats
PIECES = '''
J.S. Bach|Prelude in C|BWV846/wtk1-prelude1/wtk1-prelude1.ly|72|0|
C. Petzold|Menuet in G|anna-magdalena-04/anna-magdalena-04.ly|124|0|
Uit het boekje van A.M. Bach|Menuet in G|anna-magdalena-07/anna-magdalena-07.ly|120|0|
Uit het boekje van A.M. Bach|Musette|anna-magdalena-22/anna-magdalena-22.ly|84|0|
J.S. Bach|Inventie 4|bach-invention-04.ly|88|0|
J.S. Bach|Inventie 8|bach-invention-08.ly|104|0|
J.S. Bach|Inventie 10|bach-invention-10.ly|126|0|
J.S. Bach|Inventie 14|bach-invention-14.ly|66|0|
J.S. Bach|Prelude in D|bwv850a.ly|84|0|
J.S. Bach|Prelude voor luit|Bach_Prelude_BWV999.ly|78|0|
J.S. Bach|Air|bach_air_bmv_1068.ly|50|0|p
J.S. Bach|Siciliano|bach_siciliano_bmv_1031.ly|62|0|
G.F. Händel|La Réjouissance|LaRej.ly|112|0|
G.F. Händel|Sonatina|sonatina-in-b-flat-major.ly|104|0|
G.F. Händel|Impertinence|06-impertinence.ly|120|0|p
J.-Ph. Rameau|Tambourin|tambourin.ly|200|0|
D. Scarlatti|Sonate in C|ds_sonate_c.ly|150|0|
J.S. Bach|Polonaise in g|BWV-119/BWV-119.ly|84|0|
J. Haydn|Menuet|hob-xvi-27-ii-menuet-trio.ly|112|0|p
J. Haydn|Presto|hob-xvi-27-iii-presto.ly|132|0|p
W.A. Mozart|Turkse mars|KV331_3_RondoAllaTurca.ly|126|0|
W.A. Mozart|Menuet, geschreven toen hij zes was|menuet_k2.ly|112|0|
Oud wijsje|Altijd is Kortjakje ziek|@kortjakje.ly|92|0|
L. van Beethoven|Für Elise|fur_Elise_WoO59.ly|68|0|
L. van Beethoven|Pathétique|pathetique-2.ly|31|0|e
L. van Beethoven|Menuet uit Sonate 20|LVB_Sonate_49no2_2.ly|118|90|
L. van Beethoven|Andante uit Sonate 25|LVB_Sonate_79_2.ly|72|0|
L. van Beethoven|Vivace uit Sonate 25|LVB_Sonate_79_3.ly|132|0|
L. van Beethoven|Ode aan de vreugde|ode/ode.ly|104|0|
L. van Beethoven|Mondscheinsonate|moonlight-guitar-duo.ly|54|0|
M. Clementi|Sonatine in C|sonatina-1.ly|160|0|
F. Schubert|Moment musical|MomentsNo3.ly|84|0|
F. Schubert|Impromptu in Ges|SchubertF-D899-3-Impromptu.ly|116|0|
F. Schubert|Militaire mars|SchubertF-D733-1-TroisMarches.ly|112|44|
F. Schubert|Wiegelied|schubert_wiegen_lied.ly|56|0|
F. Schubert|Ave Maria|SchubertF-D839_AveMaria.ly|42|15|
F. Schubert|Heideroosje|SchubertF-D257-Heidenroeslein.ly|72|0|
F. Chopin|Polonaise in g, geschreven toen hij zeven was|K:PolGm-1-CY|92|0|
F. Chopin|Polonaise in cis|K:026-1-BH-001|90|0|
F. Chopin|Militaire polonaise|K:040-1a-BH-001|96|0|
F. Chopin|Heldenpolonaise|K:053-1-BH|84|0|
F. Chopin|Nocturne in bes|K:009-1-KI-001|104|0|
F. Chopin|Nocturne in Es|K:009-1-KI-002|64|0|
F. Chopin|Nocturne in Fis|K:015-1a-BH-002|40|0|
F. Chopin|Nocturne in Des|K:027-1-BH-002|66|0|
F. Chopin|Nocturne in g|K:037-1-BH-001|66|0|
F. Chopin|Nocturne in f|K:055-1-BH-001|68|0|
F. Chopin|Nocturne in e|K:072-1-MEIf-001-nocturne|66|0|
F. Chopin|Grande valse brillante|K:018-1a-Sm-001|220|0|
F. Chopin|Wals in a|K:034_2-1-BH-002|138|0|
F. Chopin|Minutenwals|K:064-1a-BH-001|240|0|
F. Chopin|Wals in cis|K:064-1a-BH-002|160|0|
F. Chopin|Wals in b|w10-h-moll-cfi|138|0|pe
F. Chopin|Wals in e|K:WaltzEm-1b-SCH|208|0|
F. Chopin|Mazurka in Bes|K:007-1-W-001|150|0|
F. Chopin|Mazurka in a|K:067-1-Sam-004|132|0|
F. Chopin|Mazurka in a, opus 68|K:068-1-MEIf-002|116|0|
F. Chopin|Prelude in e|K:028-1-BH-004|56|0|
F. Chopin|Prelude in b|K:028-1-BH-006|58|0|
F. Chopin|Prelude in A|K:028-1-BH-007|66|0|
F. Chopin|Regendruppelprelude|K:028-1-BH-015|66|0|
F. Chopin|Prelude in c|K:028-1-BH-020|44|0|
F. Chopin|Etude Tristesse|K:010-1b-Sm-003|42|0|
F. Chopin|Etude op de zwarte toetsen|K:010-1b-Sm-005|104|0|
F. Chopin|Etude De harp|K:025-1b-LE-001|92|0|
F. Chopin|Etude De vlinder|K:025-1b-LE-009|104|0|
F. Chopin|Berceuse|K:057-2-BH|66|0|
F. Chopin|Fantaisie-Impromptu|chopin_fantaisie-impromptu.ly|152|82|
R. Schumann|Van vreemde landen en mensen|SchumannOp15No01.ly|72|0|
R. Schumann|Gelukkig genoeg|SchumannOp15No05.ly|88|0|
R. Schumann|Träumerei|SchumannOp15No07.ly|66|0|
F. Mendelssohn|Kinderstuk|SongWW_opus102no3.ly|190|285/4|
F. Burgmüller|Arabesque|25EF-02.ly|150|0|p
F. Burgmüller|Pastorale|25EF-03.ly|100|0|p
F. Burgmüller|Het heldere beekje|25EF-07.ly|126|0|p
F. Burgmüller|De kwikstaart|25EF-11.ly|126|0|p
F. Burgmüller|Ballade|25EF-15.ly|150|0|p
J. Brahms|Wals in As|waltz-op39-15.ly|108|0|
E. Grieg|In de hal van de bergkoning|Dans_l_antre_du_roi_de_la_montagne.ly|150|88|e
E. Grieg|Bruiloft op Troldhaugen|troldhaugen.ly|126|0|
E. Grieg|Mars van de trollen|Troldtog.ly|130|0|
P.I. Tsjaikovski|Mars van de houten soldaatjes|05MarchOfTheWoodenSoldiers.ly|132|0|
P.I. Tsjaikovski|Oud Frans liedje|16OldFrenchSong.ly|66|0|
P.I. Tsjaikovski|Januari|Tschaikowsky-op37.1.ly|78|0|
P.I. Tsjaikovski|Napolitaanse dans|dansenapolitaine.ly|104|0|
J. Strauss jr.|Donder en bliksem|blitz.ly|200|80|
G. Fauré|Berceuse|faure_dolly_berceuse.ly|66|0|e
C. Debussy|Arabesque|debussy_Arabesque_1.ly|96|0|
C. Debussy|Clair de lune|debussy_Ste_Bergamesq_Clair.ly|72|0|
I. Albéniz|Asturias|@asturias|132|0|
I. Albéniz|Rumores de la Caleta|Rumores_de_la-caleta.ly|120|0|
F. Tárrega|Lágrima|lagrima-duo.ly|76|0|p
F. Tárrega|Claro de luna|claro-de-luna.ly|110|0|
E. Grieg|De dood van Åse|02-lamortdase.ly|50|0|
E. Grieg|Koeienroep uit de bergen|7-MountaineersSong.ly|200|0|
F. Mendelssohn|Volkslied|SongWW_opus53no5.ly|168|0|
F. Mendelssohn|Scherzo in e|mendelssohn-scherzo-eminor.ly|176|0|
F. Kuhlau|Rondo|sonatine-1-rondo.ly|132|0|
P.I. Tsjaikovski|Ochtendgebed|01MorningPrayer.ly|58|0|
G. Verdi|Voorspel van La traviata|Traviata_Preludio.ly|66|0|
S. Joplin|The Entertainer|entertainer.ly|76|0|p
S. Joplin|Maple Leaf Rag|maple.ly|84|0|p
S. Joplin|The Easy Winners|winners.ly|80|0|p
S. Joplin|Solace|joplin_solace.ly|54|0|p
J.Ph. Sousa|The Stars and Stripes Forever|TheStarsAndStripesForever.ly|232|0|p
E. Satie|Gymnopédie 1|gymnopedie_1.ly|72|0|
E. Satie|Gymnopédie 2|gymnopedie_2.ly|68|0|
E. Satie|Gymnopédie 3|gymnopedie_3.ly|66|0|e
'''


def asturias():
    """Asturias by Isaac Albéniz (1892), set for this project after the plan of the piece: the tune that goes to and fro
    with one repeated note, a loud part with chords, a slow song in the middle, the tune again, and quiet chords at the end.
    The middle song and the end are written in his style; they do not copy a printed edition."""
    names, out, bar = dict(zip('CDEFGAB', (0, 2, 4, 5, 7, 9, 11))), [], F(3, 4)
    midi = lambda t: names[t[0]] - ('-' in t) + ('#' in t) + 12 * (int(t[-1]) + 1)
    chord = lambda at, d, l: out.extend((at, d, midi(n)) for n in l.split())
    a, b, c = 'G3 D4 E-4 C4 D4 B-3', 'C4 A3 B-3 C4 A3 B-3', 'C4 A3 B-3 G3 F3 E-3'
    d, e, f, g, h = 'D3 D4 E-4 C4 D4 A3', 'D3 A3 C4 D4 E-4 F4', 'D4 E-4 C4 D4 B-3 A3', 'D3 C4 D4 E-4 F4 D4', 'E-4 C4 D4 B-3 C4 A3'
    tune = [a, a, a, b, a, a, a, c, d, d, e, f, d, d, g, h]
    gm, dm = 'G1 G2 D3 G3 B-3 D4', 'D2 D3 A3 D4 F#4 A4'
    t = F(0)
    # 1 the tune, first soft, then with the high note too, then with the bass
    for part in range(3):
        for i, n6 in enumerate(tune):
            for k, n in enumerate(n6.split()):
                at = t + F(k, 8)
                if part == 2 and k == 0:
                    chord(at, F(1, 8), gm if n[0] in 'GCB' else dm)
                    continue
                out.append((at, F(1, 8), midi(n)))
                if part == 0:
                    out.append((at + F(1, 16), F(1, 16), 62))
                else:
                    out += [(at + F(1, 24), F(1, 24), 62), (at + F(1, 12), F(1, 24), 74)]
                    if part == 2:
                        out.append((at, F(1, 8), midi(n) - 12))
            t += bar
    # 2 loud chords that answer each other
    for l in ['G1 G2 D4 G4 B-4 D5', 'G1 G2 D4 G4 B-4 D5', 'C2 C3 E-4 G4 C5 E-5', 'G1 G2 D4 G4 B-4 D5', 'D2 D3 D4 F#4 A4 D5', 'D2 D3 C4 F#4 A4 D5', 'E-2 E-3 E-4 G4 B-4 E-5', 'D2 D3 D4 F#4 A4 D5']:
        chord(t, F(3, 8), l)
        out += [(t + F(3, 8) + F(k, 8), F(1, 8), midi(l.split()[2]) + (12 if k % 2 else 0)) for k in range(3)]
        t += bar
    # 3 the repeated note dies away
    for k in range(4):
        out.append((t, bar, 38))
        out += [(t + F(i, 8), F(1, 8), 62) for i in range(6 - k)]
        t += bar
    # 4 the slow song: the tune low in octaves, soft chords above it
    song = [('D4:2 E-4:1', 'D F#4 A4 D5'), ('D4 C4 B-3', 'G B-3 D4 G4'), ('A3:3', 'D F#4 A4 D5'), ('A3 B-3 C4', 'C E-4 G4 C5'),
            ('D4:2 E-4:1', 'D F#4 A4 D5'), ('F4 E-4 D4', 'B- D4 F4 B-4'), ('C4:2 D4:1', 'E- E-4 G4 C5'), ('D4:3', 'D F#4 A4 D5'),
            ('G4:2 F4:1', 'G B-3 D4 G4'), ('E-4 D4 C4', 'C E-4 G4 C5'), ('D4 E-4 C4', 'E- G4 B-4 E-5'), ('B-3:3', 'G B-3 D4 G4'),
            ('C4 B-3 A3', 'C E-4 G4 C5'), ('B-3:2 A3:1', 'G G4 B-4 D5'), ('E-4 D4 C4', 'E- G4 C5 E-5'), ('D4:3', 'D F#4 A4 D5')]
    for up in (0, 12):
        for mel, harm in song:
            k = F(0)
            for n in mel.split():
                name, _, beats = n.partition(':')
                dur = F(int(beats or 1), 4)
                out += [(t + k, dur, midi(name) + up), (t + k, dur, midi(name) + up - 12)]
                k += dur
            root, *top = harm.split()
            out.append((t, bar, midi((root if len(root) > 1 else root + '2') if root[-1].isdigit() else root + '2') - (0 if up else 0)))
            for beat in (1, 2):
                out += [(t + F(beat, 4), F(1, 4), midi(q) + (0 if up else 0)) for q in top]
            t += bar
    # 5 the tune once more, softly
    for n6 in [a, a, a, b, a, a, a, c]:
        for k, n in enumerate(n6.split()):
            out += [(t + F(k, 8), F(1, 8), midi(n)), (t + F(k, 8) + F(1, 16), F(1, 16), 62)]
        t += bar
    # 6 quiet chords, like a hymn, to finish
    for l, beats in [('G2 D3 G3 B-3 D4', 3), ('E-2 E-3 G3 B-3 E-4', 3), ('C2 C3 G3 C4 E-4', 3), ('D2 D3 A3 D4 F#4', 3), ('G2 D3 G3 B-3 D4', 3),
                     ('E-2 B-2 G3 B-3 E-4', 2), ('C2 G2 G3 C4 E-4', 1), ('D2 A2 F#3 A3 D4', 3), ('G1 G2 D3 G3 B-3 D4', 6)]:
        chord(t, F(beats, 4), l)
        t += F(beats, 4)
    return sorted(out), t, [], set(), [], [bar * i for i in range(int(t / bar) + 1)]


def header(text, name):
    m = re.search(rf'^\s*{name}\s*=\s*"([^"]*)"', text, re.M)
    return m.group(1) if m else ''


def number(v):                             # a number in signs of 0 to 86; 87 means: 87 more
    out = ''
    while v >= len(SAFE) - 1:
        out += SAFE[-1]
        v -= len(SAFE) - 1
    return out + SAFE[v]


def clash(got):
    at, n, bad = {}, 0, 0
    for (t, p), _ in got.items():
        at.setdefault(t, set()).add(p)
    for s in at.values():
        for p in s:
            for q in s:
                if p < q:
                    n += 1
                    bad += (q - p) % 12 in (1, 11)
    return 100 * bad / max(1, n)


def main(library, chopin):
    files = list(pathlib.Path(library).rglob('ftp/**/*.ly'))
    out, table, problems, total, pieces = [], [], [], 0, []
    for line in PIECES.strip().splitlines():
        who, title, where, tempo, keep, how = line.split('|')
        kern = where[:2] == 'K:'
        found = [pathlib.Path(chopin) / 'kern' / (where[2:] + '.krn')] if kern else [ROOT / 'tools' / where[1:]] if where[0] == '@' else sorted(f for f in files if where in str(f))
        best = (found[0], asturias()) if where == '@asturias' else None
        for f in [] if best else found:
            try:
                r = lees_kern.read(f) if kern else lees_lilypond.read(f, unfold='p' not in how)
            except (ValueError, IndexError, KeyError):
                continue
            if best is None or len(r[0]) > len(best[1][0]):
                best = (f, r)
        if not best:
            problems.append(f'{title}: not readable')
            continue
        f, (notes, length, _, _, uneven, bars) = best
        own = where == '@asturias'
        text = r'\time 3/4' if own else '\n'.join(q.read_text(encoding='utf-8', errors='ignore') for q in [f] + found + (sorted(f.parent.glob('*.ly')) if not kern else []))
        if kern:
            text = re.sub(r'\*M(\d+)/(\d+)', r'\\time \1/\2', text)
        elif not own and 'CC0' not in text:
            problems.append(f'{title}: not CC0')
            continue
        whole = where[0] == '@'
        end = F(keep) if F(keep) else length
        if not whole:                         # our own settings are played whole
            end = min(end, F(MAX * int(tempo), 240))
        late = [u for u in uneven if u[0] == 0]
        sizes = {F(int(a), int(b)) for a, b in re.findall(r'\\time\s+(\d+)/(\d+)', text)} or {F(1)}
        crooked, part = [], F(0)           # a bar may be cut in two around a repeat sign
        for a, b in zip(bars, bars[1:]):
            part += b - a
            if b <= end and not any((part / s).denominator == 1 for s in sizes):
                if part == b - a:
                    continue
                crooked.append(b)
            part = F(0)
        if (late and 'e' not in how) or len(crooked) > 2:
            problems.append(f'{title}: parts {late[:2]} bars {[float(b) for b in crooked[:4]]}')
            continue
        if end < length:                   # stop at a bar line
            size = max(sizes)
            end = (end // size) * size
        got = {}
        for at, d, p in notes:
            if at < end - F(1, 64):
                k = (round(at * TICK), p)
                got[k] = max(got.get(k, 0), max(1, round(min(d, end - at) * TICK)))
        first = min(at for at, _ in got)          # no silence before the first note
        got = {(at - first, p): d for (at, p), d in got.items()}
        data, now = '', 0
        for (at, p), d in sorted(got.items()):
            data += number(at - now) + SAFE[max(0, min(86, p - 21))] + number(min(d, 2 * TICK))
            now = at
        seconds = float(end) * 240 / int(tempo)
        total += seconds
        out.append([who, title, int(tempo), data])
        table.append((who, title, round(seconds), len(got), re.sub(r'^!+OPS: *', '', (re.search(r'!!!OPS: *\S.*', text) or [''])[0]).strip() if kern else 'Opus 232 nr. 1' if own else header(text, 'mutopiaopus') or header(text, 'opus'), 'Fryderyk Chopin Institute' if kern else header(text, 'maintainer') or 'Wiebelwoud'))
        pieces.append((title, got, int(tempo)))
    if problems:
        sys.exit('\n'.join(problems))
    (ROOT / 'src/muziek-noten.js').write_text('// Klassieke muziek als noten. Bladmuziek: Mutopia Project (CC0) en Chopin First Editions, The Fryderyk Chopin Institute, https://nifc.pl (CC BY 4.0). Gemaakt door tools/make_muziek.py.\n// [componist, titel, kwartnoten per minuut, noten]. Per noot: wachttijd, toon en lengte, in 1/96 hele noot.\nconst MUZIEK = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('],[', '],\n[') + ';\n', encoding='utf-8')
    # A wrong note clashes with its neighbours. Very high numbers point to a piece that was read badly.
    if '-v' in sys.argv:
        for title, got, _ in sorted(pieces, key=lambda q: -clash(q[1])):
            print(f'{clash(got):5.1f}% {title}')
    md = ['# Muziek in Wiebelwoud', '', f'De app speelt {len(out)} klassieke stukken, samen ongeveer {round(total / 60)} minuten. Er zitten geen opnames in: de app speelt de noten zelf, met een pianoklank die op de tablet wordt berekend. Lange stukken stoppen na ongeveer {MAX // 60} en een halve minuut.', '', 'De componisten zijn lang genoeg geleden overleden om hun muziek vrij te gebruiken. De meeste bladmuziek komt van het [Mutopia Project](https://www.mutopiaproject.org) en is door de makers vrijgegeven met [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (publiek domein). De stukken waar *Fryderyk Chopin Institute* bij staat, komen uit [Chopin First Editions](https://github.com/pl-wnifc/humdrum-chopin-first-editions), copyright 2017-2021 The Fryderyk Chopin Institute (https://nifc.pl), met licentie [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Daar zijn alleen de noten van overgenomen, omgezet naar een kleiner formaat en soms ingekort. De noten van Kortjakje zijn voor deze app geschreven. Asturias is voor deze app opnieuw gezet naar het plan van Albéniz: het middendeel en het slot zijn in zijn stijl geschreven en geen kopie van een uitgave. Dank aan iedereen die de noten heeft ingevoerd.', '', '| Componist | Stuk | Werk | Duur | Noten ingevoerd door |', '|---|---|---|---|---|']
    md += [f'| {a} | {b} | {o} | {s // 60}:{s % 60:02d} | {m} |' for a, b, s, _, o, m in table]
    (ROOT / 'manual/MUZIEK.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print(len(out), 'pieces,', round(total / 60), 'minutes,', sum(t[3] for t in table), 'notes,', (ROOT / 'src/muziek-noten.js').stat().st_size // 1024, 'kB')


if __name__ == '__main__':
    main(*sys.argv[1:3]) if len(sys.argv) in (3, 4) else sys.exit(__doc__)
