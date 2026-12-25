"""Makes src/kaarten.js: the maps of Hoofdsteden, from Natural Earth (public domain).

Usage: python3 -I tools/make_kaarten.py FOLDER     (FOLDER holds the .geojson files named in BESTAND; see THIRD_PARTY.md)

The files are data from outside: nothing in them is run. Needs Python 3 and shapely (pip install shapely).

How: every map is a set of shapes that share their borders. The shapes are cut into arcs, a border between two shapes is one
arc, and an arc is simplified once (Visvalingam: the point that matters least goes first). So neighbours always fit.
Then all coordinates become small whole numbers, and the differences between them letters: see lees() in src/kaart.js.

Borders. The maps mostly follow who governs an area now, as Natural Earth draws it. They do not say who is right, and there is no
name on an area that is disputed. The exceptions, where the map does not follow who governs:
  - Crimea and the occupied east are Ukraine; Transnistria is Moldova; Cyprus is the whole island; Somaliland is Somalia, and Abkhazia and South Ossetia are Georgia
  - Western Sahara is one area of its own, also the part that Morocco governs
  - the Golan, and the two areas that Suriname claims (Tigri, governed by Guyana, and Marouini, governed by France) belong to nobody.
    A tap there is never a mistake when Suriname is asked
  - Abyei, the Ilemi triangle, Bir Tawil and the ice between Chile and Argentina also belong to nobody
Kosovo, Taiwan, Palestine (the West Bank and Gaza) and the Falkland Islands are areas of their own. All these areas are never asked and
have no name. Kashmir and the border of India and China follow the lines of control.
"""
import heapq
import json
import math
import pathlib
import re
import sys
from collections import defaultdict

from shapely.geometry import Point, Polygon, mapping, shape
from shapely.ops import unary_union

HIER = pathlib.Path(__file__).resolve().parent.parent
BESTAND = {'land': 'ne_10m_admin_0_countries_nld', 'iso': 'ne_10m_admin_0_countries_iso', 'twist': 'ne_10m_admin_0_disputed_areas', 'deel': 'ne_10m_admin_1_states_provinces_lakes',
           'meer': 'ne_50m_lakes', 'meer10': 'ne_10m_lakes', 'plaats': 'ne_10m_populated_places_simple'}
MAP = pathlib.Path(sys.argv[1])
gelezen = {}


def lees(k):
    if k not in gelezen:
        gelezen[k] = json.loads((MAP / (BESTAND[k] + '.geojson')).read_text(encoding='utf-8'))['features']
    return gelezen[k]


# ---------- Places that Natural Earth does not have, or has with another name: longitude, latitude ----------
EIGEN = {
    'nl': """Leeuwarden 5.79 53.20|Assen 6.56 52.99|Zwolle 6.09 52.51|Lelystad 5.47 52.51|Arnhem 5.91 51.98|Haarlem 4.64 52.38|Den Haag 4.31 52.08|Middelburg 3.61 51.50
|'s-Hertogenbosch 5.30 51.69|Maastricht 5.69 50.85|Groningen 6.57 53.22|Utrecht 5.12 52.09|Eindhoven 5.48 51.44|Tilburg 5.09 51.56|Breda 4.78 51.59|Nijmegen 5.86 51.84|Apeldoorn 5.97 52.21
|Wageningen 5.66 51.97|Enschede 6.89 52.22|Deventer 6.16 52.25|Kampen 5.91 52.56|Rotterdam 4.48 51.92|Leiden 4.49 52.16|Delft 4.36 52.01|Dordrecht 4.69 51.81|Gouda 4.71 52.01|Amsterdam 4.90 52.37
|Alkmaar 4.75 52.63|Den Helder 4.76 52.96|Hilversum 5.17 52.22|Almere 5.22 52.37|Urk 5.60 52.66|Vlissingen 3.57 51.44|Terneuzen 3.83 51.33|Goes 3.89 51.50|Venlo 6.17 51.37|Roermond 5.99 51.19
|Heerlen 5.98 50.89|Sneek 5.66 53.03|Harlingen 5.42 53.17|Drachten 6.10 53.11|Emmen 6.90 52.78|Hoogeveen 6.48 52.72|Meppel 6.19 52.70|Amersfoort 5.39 52.16|Zeist 5.23 52.09|Nieuwegein 5.08 52.03
|Delfzijl 6.92 53.33|Winschoten 7.03 53.14|Stadskanaal 6.95 52.99""",
    'us': 'New York City -74.0 40.71|Saint Louis -90.2 38.63|Saint Paul -93.09 44.95',
    'gb': """Wrexham -2.99 53.05|Aberystwyth -4.08 52.41|Llandudno -3.83 53.32|Newry -6.34 54.18|Newcastle upon Tyne -1.61 54.97|Durham -1.57 54.78|Derby -1.48 52.92|Lincoln -0.54 53.23
|Stoke-on-Trent -2.18 53.00|Shrewsbury -2.75 52.71|Wembley -0.30 51.55|Greenwich 0.0 51.48|Canterbury 1.08 51.28|Truro -5.05 50.26""",
    'br': """Paraty -44.71 -23.22|Guarapari -40.50 -20.67|Maragogi -35.22 -9.01|Lagarto -37.65 -10.92|Xapuri -68.50 -10.65|Oiapoque -51.83 3.84|Pacaraima -61.15 4.48|Chapecó -52.62 -27.10|Gramado -50.87 -29.38""",
}
R = 6371.0088
rad = math.radians


# ---------- Projections: longitude, latitude -> km to the right, km down ----------
def laea(lon0, lat0):
    s0, c0 = math.sin(rad(lat0)), math.cos(rad(lat0))

    def f(lon, lat):
        d, s, c = rad(lon - lon0), math.sin(rad(lat)), math.cos(rad(lat))
        k = R * math.sqrt(2 / max(1e-9, 1 + s0 * s + c0 * c * math.cos(d)))
        return k * c * math.sin(d), -k * (c0 * s - s0 * c * math.cos(d))
    return f


def albers(lon0, lat0, a, b):
    n = (math.sin(rad(a)) + math.sin(rad(b))) / 2
    C = math.cos(rad(a)) ** 2 + 2 * n * math.sin(rad(a))
    rho = lambda lat: R * math.sqrt(C - 2 * n * math.sin(rad(lat))) / n

    def f(lon, lat):
        t = n * rad(lon - lon0)
        return rho(lat) * math.sin(t), rho(lat) * math.cos(t) - rho(lat0)
    return f


# ---------- Shapes ----------
def opp(r):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) / 2


def ringen(g):
    """All rings of a geometry, without the closing point; the outside counter-clockwise, holes clockwise."""
    for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']) if g else []:
        for i, r in enumerate(p):
            r = [(round(c[0], 6), round(c[1], 6)) for c in r]
            r = [c for c, d in zip(r, r[1:] + r[:1]) if c != d]
            if len(r) > 2:
                yield r if (opp(r) > 0) == (i == 0) else r[::-1]


def knip(r, box):
    """Sutherland-Hodgman: the part of a ring inside a box."""
    for as_, grens, teken in ((0, box[0], 1), (1, box[1], 1), (0, box[2], -1), (1, box[3], -1)):
        uit = []
        for a, b in zip(r, r[1:] + r[:1]):
            ia, ib = (a[as_] - grens) * teken >= 0, (b[as_] - grens) * teken >= 0
            if ia:
                uit.append(a)
            if ia != ib:
                p, q = (a, b) if a < b else (b, a)      # the same corner, whichever way the border is walked
                t = (grens - p[as_]) / (q[as_] - p[as_])
                s = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
                s[as_] = grens
                uit.append((round(s[0], 4), round(s[1], 4)))
        r = [c for c, d in zip(uit, uit[1:] + uit[:1]) if c != d]
        if len(r) < 3:
            return []
    return r


def smelt(rr):
    """Joins shapes: a border that is walked both ways is inside, and goes."""
    n = defaultdict(int)
    for r in rr:
        for a, b in zip(r, r[1:] + r[:1]):
            if n[(b, a)] > 0:
                n[(b, a)] -= 1
            else:
                n[(a, b)] += 1
    uit = defaultdict(list)
    for (a, b), k in n.items():
        uit[a] += [b] * k
    res = []
    for s in list(uit):
        while uit[s]:
            r, p = [s], uit[s].pop()
            while p != s:
                r.append(p)
                p = uit[p].pop()
            if len(r) > 2:
                res.append(r)
    return res


def vis(p, drempel, dicht):
    """Visvalingam: takes away the points whose triangle with their neighbours is smaller than drempel (km2)."""
    n = len(p)
    if n < 3:
        return list(range(n))
    voor, na, weg = list(range(-1, n - 1)), list(range(1, n + 1)), [False] * n
    if dicht:
        voor[0], na[n - 1] = n - 1, 0
    A = lambda i: abs((p[voor[i]][0] - p[i][0]) * (p[na[i]][1] - p[i][1]) - (p[na[i]][0] - p[i][0]) * (p[voor[i]][1] - p[i][1])) / 2
    h = [(A(i), i) for i in (range(n) if dicht else range(1, n - 1))]
    nu = dict((i, a) for a, i in h)
    heapq.heapify(h)
    over = n
    while h:
        a, i = heapq.heappop(h)
        if weg[i] or nu[i] != a:
            continue
        if a > drempel or over <= (4 if dicht else 2):
            break
        weg[i] = True
        over -= 1
        na[voor[i]], voor[na[i]] = na[i], voor[i]
        for j in (voor[i], na[i]):
            if dicht or 0 < j < n - 1:
                nu[j] = max(a, A(j))
                heapq.heappush(h, (nu[j], j))
    return [i for i in range(n) if not weg[i]]


def binnen(rr, x, y):
    c = False
    for r in rr:
        for (ax, ay), (bx, by) in zip(r, r[1:] + r[:1]):
            if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
                c = not c
    return c


def afstand(rr, x, y):
    m = 1e18
    for r in rr:
        for (ax, ay), (bx, by) in zip(r, r[1:] + r[:1]):
            dx, dy = bx - ax, by - ay
            t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / ((dx * dx + dy * dy) or 1)))
            m = min(m, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return m


def midden(rr):
    """The whole-number point that lies furthest inside the largest part."""
    r = max(rr, key=lambda r: abs(opp(r)))
    xs, ys = [c[0] for c in r], [c[1] for c in r]
    grof = [[r[i] for i in vis(r, abs(opp(r)) / 3000, True)]]
    x0, y0, w, best = min(xs), min(ys), max(max(xs) - min(xs), max(ys) - min(ys)), None
    cx, cy, stap = x0 + w / 2, y0 + w / 2, w / 2
    for ronde in range(5):
        for i in range(-6, 7):
            for j in range(-6, 7):
                x, y = round(cx + i * stap / 6), round(cy + j * stap / 6)
                if binnen([r], x, y):
                    d = afstand(grof, x, y)
                    if best is None or d > best[0]:
                        best = (d, x, y)
        if best:
            cx, cy = best[1], best[2]
        stap /= 3
    return best[1], best[2]


DICHTBIJ = sorted(((i, j) for i in range(-40, 41) for j in range(-40, 41)), key=lambda q: q[0] ** 2 + q[1] ** 2)
ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'


def getal(n):
    """A whole number as letters: 5 bits a letter, the sign in the lowest bit, as in source maps."""
    n, t = n * 2 if n >= 0 else -n * 2 + 1, ''
    while True:
        t += ABC[(n & 31) | (32 if n > 31 else 0)]
        n >>= 5
        if not n:
            return t


BINNEN = re.compile(r'-(li|ad|brt|niemand|betwist)')     # small land with other land all around: left out, it would look like a lake
BETWIST = {'-betwist-tigri': 'B15', '-betwist-marouini': 'B14'}     # governed by Guyana and by France, claimed by Suriname: land of nobody


def kaart(naam, delen, water=(), *, om, km=lambda p: p, drempel, eiland, ruw=lambda c, p: 1, plaats, vensters, los=frozenset()):
    """delen: {code: rings in longitude, latitude}; a code with '-' in front is land that is not asked. om(p) = the whole-number grid, as floats.
    km(p): grid -> km, to measure. drempel, eiland: km2 of the smallest corner and island that stay."""
    codes = sorted(c for c in delen if c[0] != '-') + sorted(c for c in delen if c[0] == '-')
    vorm = {c: [r for r in smelt(delen[c]) if len(r) > 2] for c in codes}
    buren = defaultdict(set)
    for rr in vorm.values():
        for r in rr:
            for a, b in zip(r, r[1:] + r[:1]):
                buren[a].add(b)
                buren[b].add(a)
    knoop = {p for p, b in buren.items() if len(b) != 2}
    boog, van, uit = {}, defaultdict(set), {}
    for c in codes:
        uit[c] = []
        for r in vorm[c]:
            i = next((i for i, p in enumerate(r) if p in knoop), None)
            if i is None:                                # an island, or a hole that fits one shape: one closed arc
                i = r.index(min(r))
                r = r[i:] + r[:i]
                dicht = [r + r[:1]]
            else:
                r = r[i:] + r[:i] + [r[i]]
                k = [j for j, p in enumerate(r) if p in knoop]
                dicht = [r[a:b + 1] for a, b in zip(k, k[1:])]
            stuk = []
            for s in dicht:
                t = s[::-1]
                sl, om_ = (tuple(s), 0) if tuple(s) <= tuple(t) else (tuple(t), 1)
                boog.setdefault(sl, len(boog))
                van[boog[sl]].add(c)
                stuk.append((boog[sl], om_))
            uit[c].append(stuk)
    lijst, ruwe, keus = [None] * len(boog), [None] * len(boog), [None] * len(boog)

    def maak(i):                                         # the chosen points as whole numbers, the same point never twice in a row
        q = []
        for j in keus[i]:
            x, y = round(ruwe[i][j][0]), round(ruwe[i][j][1])
            if not q or q[-1][:2] != (x, y):
                q.append((x, y, j))
        lijst[i] = q if len(q) > 1 or len(ruwe[i]) < 2 else q + [q[0]]
    for sl, i in boog.items():
        ruwe[i] = [om(p) for p in sl]
        k = [km(p) for p in ruwe[i]]
        ring = sl[0] == sl[-1] and len(k) > 4
        d = drempel * min(ruw(c, sl[len(sl) // 2]) for c in van[i])
        keus[i] = vis(k[:-1] if ring else k, d, ring) + [len(k) - 1] * ring
        if ring and keus[i][0] and len(van[i]) > 1:      # Lesotho and the hole in South Africa: begin and end in the same point, in both directions
            keus[i].insert(0, 0)
        maak(i)
    for _ in range(8):                       # two simple borders can cross: there, and only there, they get one point more
        for i, j in {s for k in snijdt([l if not van[i] <= los else [] for i, l in enumerate(lijst)]) for s in k}:
            a, b = [(q[2]) for q in lijst[i][j:j + 2]]
            p, q = ruwe[i][a], ruwe[i][b]
            if b - a > 1:
                keus[i] = sorted(set(keus[i]) | {max(range(a + 1, b), key=lambda m: abs((q[0] - p[0]) * (ruwe[i][m][1] - p[1]) - (q[1] - p[1]) * (ruwe[i][m][0] - p[0])))})
        for i in range(len(lijst)):
            maak(i)
    lijst = [[q[:2] for q in l] for l in lijst]
    # Put the rings together again and leave out what is too small. The largest part of a shape that is asked always stays
    pl = lambda stuk: [p for b, o in stuk for p in (lijst[b][::-1] if o else lijst[b])[:-1]]
    heel, houd = {}, {}
    for c in codes:
        t = [(s, pl(s)) for s in uit[c]]
        gr = [abs(opp([km(p) for p in r])) if len(r) > 2 else 0 for s, r in t]
        t = [q for q, g in zip(t, gr) if g >= eiland * min(ruw(c, None), 3) or (c[0] != '-' or BINNEN.match(c)) and g == max(gr) > 0 or c == '-ps' and g > 0]     # Gaza is small, but never left out
        houd[c], heel[c] = [q[0] for q in t], [q[1] for q in t]
        if not t and c[0] != '-':
            sys.exit(f'{naam}: {c} is gone')
    codes = [c for c in codes if heel[c]]
    nr, tekst, x, y, punten = {}, '', 0, 0, 0
    for c in codes:
        for s in houd[c]:
            for b, _ in s:
                if b not in nr:
                    nr[b] = len(nr)
                    p = lijst[b]
                    punten += len(p)
                    tekst += getal(len(p))
                    for q in p:
                        tekst += getal(q[0] - x) + getal(q[1] - y)
                        x, y = q
    ringtekst = ''
    for c in codes:
        ringtekst += getal(len(houd[c]))
        for s in houd[c]:
            ringtekst += getal(len(s)) + ''.join(getal(nr[b] * 2 + o) for b, o in s)
    watertekst = ''
    for r in water:
        q = [om(p) for p in r]
        q = [q[i] for i in vis(q, drempel * 1.5 / km((1, 0))[0] ** 2, True)]
        q = [(round(a), round(b)) for a, b in q]
        watertekst += getal(len(q))
        x = y = 0
        for a, b in q:
            watertekst += getal(a - x) + getal(b - y)
            x, y = a, b
    stip = {}
    for n, (c, p) in plaats.items():
        x0, y0 = om(p)
        x, y = round(x0), round(y0)
        if not binnen(heel[c], x, y):       # a harbour town can fall in the sea on a simple coast: move it to the shore
            k = next(((i, j) for i, j in DICHTBIJ if binnen(heel[c], x + i, y + j)), None)
            if k is None:
                sys.exit(f'{naam}: {n} lies outside {c}')
            a, b = km((x, y)), km((x + k[0], y + k[1]))
            if math.hypot(a[0] - b[0], a[1] - b[1]) > 15 * drempel ** .5:
                print(f'  {naam}: {n} moved {math.hypot(a[0] - b[0], a[1] - b[1]):.0f} km to reach {c}')
            x, y = x + k[0], y + k[1]
        stip[n] = (x, y)
    vraag = [c for c in codes if c[0] != '-']
    mid = ''.join(getal(a) + getal(b) for a, b in (midden(heel[c]) for c in vraag))
    kruis = len(snijdt([lijst[b] for b in nr]))
    d = {'c': ' '.join(vraag), 'm': mid, 'p': tekst, 'r': ringtekst, 'n': len(codes), 's': '|'.join(f'{n} {x} {y}' for n, (x, y) in stip.items()), 'v': vensters}
    if watertekst:
        d['w'], d['wn'] = watertekst, len(water)
    print(f'{naam}: {len(vraag)} asked, {len(codes) - len(vraag)} other, {len(nr)} arcs, {punten} points, {len(json.dumps(d, ensure_ascii=False).encode()) / 1000:.1f} kB, {kruis} borders that cross')
    open_ = [i for i, c in enumerate(codes) if c in BETWIST]
    if open_ and 'sr' in vraag:
        d['b'] = {'sr': open_}
        if '-eh' in codes and 'ma' in vraag:     # Western Sahara: no mistake when a child looks for Morocco
            d['b']['ma'] = [codes.index('-eh')]
    return d


def snijdt(bogen):
    """Which pieces of lines cross each other? Pairs of (line, piece)."""
    vak, al = defaultdict(list), set()
    S = [(a, b, (i, j)) for i, p in enumerate(bogen) for j, (a, b) in enumerate(zip(p, p[1:]))]
    for i, (a, b, _) in enumerate(S):
        for gx in range(min(a[0], b[0]) // 40, max(a[0], b[0]) // 40 + 1):
            for gy in range(min(a[1], b[1]) // 40, max(a[1], b[1]) // 40 + 1):
                vak[gx, gy].append(i)
    kr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    for l in vak.values():
        for k, i in enumerate(l):
            for j in l[:k]:
                a, b, p = S[i]
                c, d, q = S[j]
                if kr(a, b, c) * kr(a, b, d) < 0 and kr(c, d, a) * kr(c, d, b) < 0:
                    al.add((p, q))
    return al


def rooster(proj, eenheid, x0, y0):
    """Whole-number grid of a map in a flat projection: eenheid = km per step, x0 and y0 = km of the corner."""
    def f(p):
        x, y = proj(*p)
        return (x - x0) / eenheid, (y - y0) / eenheid
    return f


plek = defaultdict(list)
for f in lees('plaats'):
    p = f['properties']
    for n in {p['name'], p['nameascii']}:
        plek[p['adm0_a3'], n].append((p['adm1name'], (p['longitude'], p['latitude'])))
eigen = {k: {(q := s.strip().rsplit(' ', 2))[0]: (float(q[1]), float(q[2])) for s in t.split('|')} for k, t in EIGEN.items()}


def bron(f):
    return (HIER / 'src' / f).read_text(encoding='utf-8')


def streek(bestand, land, a3, naam_van):
    """The capitals and towns of a language file: {name: (code, point)}"""
    t = bron(bestand)
    t = t[t.index('regio: {'):]
    i = t.index('plaats: [')
    l = [(h, c) for c, h in re.findall(r"\b(\w\w): \['[^']+', '([^']*)'", t[:i]) if h] + re.findall(r"\['([^']+)', '(\w\w)'\]", t[i:t.index(']]', i) + 2])
    uit = {}
    for n, c in l:
        p = eigen[land].get(n)
        if not p:
            k = plek[a3, n]
            k = [q for q in k if q[0] == naam_van.get(c)] or k
            if not k:
                sys.exit(f'{land}: where is {n}?')
            p = k[0][1]
        uit[n] = (c, p)
    return uit


def zonder(rr, naam):
    """Takes a lake out of shapes. All borders get their new corners from the same lines, so they stay shared."""
    meer = unary_union([shape(f['geometry']).buffer(0) for f in lees('meer10') if f['properties']['name'] == naam])
    uit = []
    buiten, gaten = [r for r in rr if opp(r) > 0], [r for r in rr if opp(r) < 0]
    for r in buiten:
        v = Polygon(r, [g for g in gaten if Polygon(r).contains(Point(g[0])) and Polygon(r).contains(Point(g[len(g) // 2]))])
        v = v.difference(meer) if v.is_valid else v.buffer(0).difference(meer)
        for q in getattr(v, 'geoms', [v]):
            if q.area > 0:
                uit += list(ringen(q.__geo_interface__))
    return uit


def deel(a3, code):
    """The parts of a country (states, provinces): {code: rings}; code(properties) -> code or None"""
    uit = defaultdict(list)
    for f in lees('deel'):
        p = f['properties']
        if p['adm0_a3'] in a3:
            c = code(p)
            if c:
                uit[c] += list(ringen(f['geometry']))
    return uit


def betwist(delen, voor=''):
    """Takes the areas of BETWIST out of the country that governs them. Only the ring with that area changes."""
    for c, a in BETWIST.items():
        vlak = unary_union([shape(f['geometry']) for f in lees('twist') if f['properties']['BRK_A3'] == a])
        raak = [(k, r) for k, rr in delen.items() for r in rr if opp(r) > 0 and Polygon(r).buffer(0).contains(vlak.representative_point())]
        if vlak.is_empty or len(raak) != 1:
            sys.exit(f'{c}: not found')
        k, r = raak[0]
        delen[k] = [q for q in delen[k] if q is not r] + list(ringen(mapping(Polygon(r).difference(vlak))))
        delen[voor + c[1:]] = list(ringen(mapping(vlak)))


def kader(delen, rand):
    """Cuts all shapes at a box of longitude and latitude."""
    uit = {}
    for c, rr in delen.items():
        l = [k for k in (knip(r, rand) for r in rr) if k]
        if l:
            uit[c] = l
    return uit


UIT = {}
NAAM = {a: {f['properties']['iso_3166_2'][3:].lower(): f['properties']['name'] for f in lees('deel') if f['properties']['adm0_a3'] == a} for a in ('USA', 'BRA')}

# ---------- The Netherlands ----------
app = bron('app.js')
STAD0 = re.findall(r"\['([^']+)', ['\"]([^\]]+?)['\"]\]", app[app.index('const STAD = '):app.index("[['Frankrijk'")])
PR = dict(zip([a for a, _ in STAD0], 'fr dr ov fl ge nh zh ze nb li'.split()))
PR.update(Groningen='gr', Utrecht='ut')
steden = {h: PR[p] for p, h in STAD0}
steden.update(Groningen='gr', Utrecht='ut')
i = app.index('const PLAATS = ')
steden.update({n: PR[p] for n, p in re.findall(r"\['([^']+)', '([^']+)'\]", app[i:app.index(']];', i) + 2])})
d = deel({'NLD', 'BEL', 'DEU', 'GBR', 'FRA', 'LUX', 'DNK'}, lambda p: ('' if 'BQ' in p['iso_3166_2'] else p['iso_3166_2'][3:].lower()) if p['adm0_a3'] == 'NLD' else '-' + p['adm0_a3'].lower())
d = {c: rr if c[0] == '-' else zonder(rr, 'IJsselmeer') for c, rr in d.items()}
P = laea(5.3, 52.2)
UIT['nl'] = kaart('nl', kader(d, (-3.5, 49, 14, 55.6)), om=rooster(P, .4, -140, -160), km=lambda p: (p[0] * .4, p[1] * .4), drempel=1.2, eiland=8,
                  ruw=lambda c, p: 8 if c[0] == '-' else 1, plaats={n: (c, eigen['nl'][n]) for n, c in steden.items()}, vensters={'nl': [0, 0, 695, 820]})

# ---------- The United Kingdom: Scotland, Wales, Northern Ireland, and England in the nine parts that the questions use ----------
GEB = {'North East': 'ne', 'North West': 'nw', 'Yorkshire and the Humber': 'yh', 'East Midlands': 'em', 'West Midlands': 'wm', 'East': 'ea', 'Greater London': 'ld', 'South East': 'se', 'South West': 'sw'}
d = deel({'GBR', 'IRL', 'FRA', 'BEL', 'NLD', 'IMN', 'DEU', 'DNK', 'NOR', 'LUX', 'CHE', 'FRO'}, lambda p: '-' + p['adm0_a3'].lower() if p['adm0_a3'] != 'GBR' else {'Scotland': 'sc', 'Wales': 'wa', 'Northern Ireland': 'ni'}.get(p['geonunit']) or GEB[p['region']])
P = laea(-3, 55)
UIT['gb'] = kaart('gb', kader(d, (-25, 46.5, 18, 63.5)), om=rooster(P, .9, -400, -680), km=lambda p: (p[0] * .9, p[1] * .9), drempel=6, eiland=40,
                  ruw=lambda c, p: 6 if c[0] == '-' else 1, plaats=streek('inhoud_engb.js', 'gb', 'GBR', {}), vensters={'gb': [20, 15, 895, 1385], 'gbe': [220, 640, 620, 750], 'gbs': [500, 900, 330, 420], 'gbiX': [50, 650, 420, 420]})

# ---------- The United States: Alaska smaller and Hawaii closer, in the corner ----------
d = deel({'USA', 'CAN', 'MEX', 'CUB', 'BHS', 'GTM', 'BLZ', 'HTI', 'DOM', 'JAM'}, lambda p: '-' + p['adm0_a3'].lower() if p['adm0_a3'] != 'USA' else p['iso_3166_2'][3:].lower())
dc = d.pop('dc')
weg = {c: d.pop(c) for c in ('ak', 'hi')}
P, PA, PH = albers(-96, 37.5, 29.5, 45.5), laea(-152, 62.5), laea(-157.3, 20.6)
d = kader(d, (-140, 13, -45, 60))
for c, rr in weg.items():                # +1000: so these points are never the same as those of Canada, and us() knows them
    d[c] = [[(p[0] + 1000, p[1]) for p in r] for r in rr if max(p[0] for p in r) < -129 and (max(p[1] for p in r) > 56 or max(p[0] for p in r) > -158) and min(p[0] for p in r) > (-161 if c == 'hi' else -190)]
d['-dc'] = dc
E = 2.


def us(p):
    lon, lat = p
    if lon > 700 and lat > 40:
        x, y = PA(lon - 1000, lat)
        return (x * .32 + 480) / E, (y * .32 + 2790) / E
    if lon > 700:
        x, y = PH(lon - 1000, lat)
        return (x + 1290) / E, (y + 3020) / E
    x, y = P(lon, lat)
    return (x + 2480) / E, (y + 1550) / E


S = {n: (c, (p[0] + 1000, p[1]) if c in ('ak', 'hi') else p) for n, (c, p) in streek('inhoud_en.js', 'us', 'USA', NAAM['USA']).items()}
UIT['us'] = kaart('us', d, om=us, km=lambda p: (p[0] * E, p[1] * E), drempel=45, eiland=250, ruw=lambda c, p: 5 if c[0] == '-' else .35 if c in ('ak', 'hi') else 1,
                  plaats=S, vensters={'us': [30, -5, 2415, 1620], 'usn': [1860, 60, 520, 640], 'ust': [2050, 190, 340, 480], 'uso': [1280, 730, 900, 700], 'usm': [1180, 180, 960, 720],
                                          'usw': [40, -10, 930, 1120], 'usp': [560, 40, 980, 1080], 'ushX': [560, 1420, 250, 210], 'usaX': [90, 1220, 400, 330]}, los={'ak', 'hi'})
UIT['us']['k'] = [[20, 1195, 460, 420], [490, 1375, 330, 240]]

# ---------- Brazil ----------
d = deel({'BRA', 'ARG', 'URY', 'PRY', 'BOL', 'PER', 'COL', 'ECU', 'VEN', 'GUY', 'SUR', 'FRA', 'CHL', 'PAN', 'TTO', 'CRI', 'NIC'}, lambda p: '-' + p['adm0_a3'].lower() if p['adm0_a3'] != 'BRA' else p['iso_3166_2'][3:].lower())
betwist(d, '-')
P = laea(-54, -14.5)
UIT['br'] = kaart('br', kader(d, (-86, -42, -33, 14)), om=rooster(P, 2.2, -2300, -2250), km=lambda p: (p[0] * 2.2, p[1] * 2.2), drempel=55, eiland=400,
                  ruw=lambda c, p: 6 if c[0] == '-' else 1, plaats=streek('inhoud_pt.js', 'br', 'BRA', NAAM['BRA']),
                  vensters={'br': [40, 25, 2030, 1995], 'brn': [1400, 420, 640, 520], 'brm': [1040, 980, 760, 700], 'brs': [840, 1270, 700, 760], 'brx': [1740, 540, 300, 400],
                            'bra': [20, 10, 1000, 1000], 'brd': [1040, 900, 440, 400], 'brt': [760, 30, 760, 960]})

# ---------- Countries: Europe and the world ----------
LANDC = re.findall(r"'((?:\w\w )+\w\w)'\.split", bron('leerstof.js')[bron('leerstof.js').index('LANDC = '):][:900])
EU, WE = LANDC[0].split(), LANDC[1].split()
CYPRUS = {'CYP', 'CYN', 'CNM', 'ESB', 'WSB'}
OP = {'SOL': 'so', 'USG': 'cu'}         # Somaliland is Somalia; the base on Cuba is land of Cuba
land = defaultdict(list)
for f in lees('land'):
    p = f['properties']
    a = p['ADM0_A3']
    if a in ('ATA', 'MAR'):
        continue
    land['cy' if a in CYPRUS else OP.get(a) or (p['ISO_A2_EH'].lower() if p['ISO_A2_EH'] not in ('-99', None) and p['ADM0_A3'] not in ('BRI', 'CLP', 'ATC', 'CSI', 'IOA') else a.lower())] += list(ringen(f['geometry']))
# Morocco without Western Sahara. Natural Earth gives the part west of the wall to Morocco, with the area once more in its list of disputed areas
vlak = lambda soort, a: unary_union([shape(f['geometry']).buffer(0) for f in lees(soort) if f['properties']['ADM0_A3'] == a])
west = unary_union([g for g in getattr(vlak('twist', 'MAR'), 'geoms', [vlak('twist', 'MAR')]) if g.contains(Point(-13, 25))])
if west.is_empty:
    sys.exit('Western Sahara is gone')
land['ma'] += list(ringen(mapping(vlak('iso', 'MAR').difference(west))))
land['eh'] += list(ringen(mapping(unary_union([vlak('iso', 'SAH'), west]))))
# What this view of the world gives to nobody (Abyei, the Golan, the Ilemi triangle, ice between Chile and Argentina): land without a name.
# Such a place is a hole that is not the Caspian Sea
heel = unary_union([Polygon(r).buffer(0) for rr in land.values() for r in rr if opp(r) > 0 and abs(opp(r)) > .5])
heel = heel.difference(unary_union([Polygon(r).buffer(0) for rr in land.values() for r in rr if opp(r) < 0]).difference(unary_union([Polygon(r).buffer(0) for rr in land.values() for r in rr if opp(r) > 0])))
kleintjes = unary_union([Polygon(r).buffer(0) for rr in land.values() for r in rr if .5 >= opp(r) > 0])
for i, h in enumerate(h for p in heel.geoms for h in p.interiors if Polygon(h).area < 5):
    rest = Polygon(h).buffer(0).difference(kleintjes)
    for g in getattr(rest, 'geoms', [rest]):
        if g.area > .01:
            print('nobody:', [round(q, 1) for q in g.representative_point().coords[0]], round(g.area, 3))
            land[f'niemand{i}'] += list(ringen(mapping(g)))
land['nl'] = zonder(land['nl'], 'IJsselmeer')
betwist(land)
HOOFD = {a: None for a in EU + WE}
for f in lees('plaats'):
    p = f['properties']
    c = (p['iso_a2'] or '').lower()
    if c in HOOFD and p['featurecla'] == 'Admin-0 capital' and (HOOFD[c] is None or p['name'] in ('Amsterdam',)):
        HOOFD[c] = (p['name'], (p['longitude'], p['latitude']))
print('capitals:', ', '.join(f'{c} {q[0] if q else "-"}' for c, q in HOOFD.items()))


def meren(namen, om):
    uit = []
    for f in lees('meer'):
        if f['properties']['name'] in namen and f['properties']['scalerank'] <= 1:
            r = max(ringen(f['geometry']), key=lambda r: abs(opp(r)))
            if abs(opp(r)) > .05:
                uit.append(r)
    return uit


gaza = lambda c, p: c == '-ps' and p and p[0] < 34.7      # finer than the rest
P = laea(12, 52)
d = {c if c in EU else '-' + c: [[p for p in r] for r in rr] for c, rr in land.items()}
for c in ('es', 'pt'):                  # islands far out in the ocean, off this map
    d[c] = [r for r in d[c] if max(p[0] for p in r) > -12]
d = kader(d, (-80, 20, 95, 84))
om = rooster(P, 1.6, -1900, -2300)
UIT['eu'] = kaart('eu', d, meren({'Vänern', 'Vättern', 'Lake Ladoga', 'Lake Onega', 'Lake Peipus', 'Lake Geneva'}, om), om=om, km=lambda p: (p[0] * 1.6, p[1] * 1.6), drempel=35, eiland=250,
                  ruw=lambda c, p: .5 if gaza(c, p) else (3 if c == '-tr' else 15 if c in ('-ca', '-gl') else 8) if c[0] == '-' and c not in ('-xk', '-lu') else 5 if p and p[1] > 66 else 1,
                  plaats={c: (c, HOOFD[c][1]) for c in EU},
                  vensters={'eu': [0, 0, 2620, 2660], 'eun': [950, 70, 1170, 1200], 'euw': [370, 870, 1010, 1010], 'eug': [225, 880, 560, 640], 'eui': [120, 1860, 680, 600], 'euf': [400, 1450, 700, 760],
                            'euo': [1040, 1180, 860, 860], 'eub': [1240, 1560, 900, 1010], 'eua': [1230, 1780, 560, 520], 'eum': [900, 1760, 700, 820], 'euc': [1960, 2140, 600, 440],
                            'euu': [1620, 1050, 860, 880], 'eut': [1440, 830, 420, 480], 'euyX': [120, 150, 440, 340], 'euxX': [1180, 2420, 260, 200]})


# The world keeps longitude and latitude, in fortieths of a degree; src/kaart.js makes a flat map of each part of the world
W = 40
d = {}
for c, rr in land.items():
    d[c if c in WE else '-' + c] = [[(x + s, y) for x, y in r] for r in rr for s in [360 if max(q[0] for q in r) < -166 else 0]]     # the far east of Russia belongs on the right
kmw = lambda p: (p[0] / W * 111.2 * max(.15, math.cos(rad(p[1] / W))), -p[1] / W * 111.2)
ver = {'-ru', '-gl', '-fr', '-no', '-is'}
om = lambda p: (p[0] * W, p[1] * W)
UIT['w'] = kaart('w', d, meren({'Lake Superior', 'Lake Michigan', 'Lake Huron', 'Lake Erie', 'Lake Ontario', 'Lake Winnipeg', 'Great Bear Lake', 'Great Slave Lake', 'Lake Victoria', 'Lake Tanganyika', 'Lake Malawi', 'Lake Baikal', 'Lago Titicaca', 'Lake Ladoga', 'Lake Onega', 'Lake Volta', 'Lago de Nicaragua'}, om),
                 om=om, km=kmw, drempel=220, eiland=700, ruw=lambda c, p: .2 if gaza(c, p) else 1 if c in BETWIST else 8 if p and abs(p[1]) > 60 or c in ver else 3 if c[0] == '-' and c not in ('-eh', '-ps', '-il', '-tw', '-kw', '-lk', '-do', '-sy') else 1,
                 plaats={c: (c, HOOFD[c][1]) for c in WE}, vensters={})

js = ('// Gemaakt door tools/make_kaarten.py uit Natural Earth (publiek domein, www.naturalearthdata.com). Niet met de hand veranderen.\n'
      '// Per kaart: c = de vormen die gevraagd worden, m = een punt midden in elk, p = de grenslijnen, r = welke lijnen samen een vorm zijn, n = hoeveel vormen (de rest is ander land),\n'
      '// s = plaatsen, v = vensters [x, y, breed, hoog], w = meren (wn = hoeveel), k = kaders voor Alaska en Hawaii, b = land van niemand waar een tik niet fout is als dit land gevraagd wordt. De wereld staat in lengte en breedte maal 40. src/kaart.js leest het\n'
      'const KAARTEN = {\n' + ',\n'.join(f'  {n}: {{ ' + ', '.join(f'{k}: ' + (json.dumps(v, ensure_ascii=False) if '"' not in str(v) and k != 's' else json.dumps(v, ensure_ascii=False)) for k, v in q.items()) + ' }' for n, q in UIT.items()) + '\n};\n')
(HIER / 'src/kaarten.js').write_text(js, encoding='utf-8')
print(f'src/kaarten.js: {len(js.encode()) / 1000:.1f} kB')
