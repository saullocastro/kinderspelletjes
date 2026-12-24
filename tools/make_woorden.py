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
WEG += ('aambei', 'abort', 'alco', 'bastaard', 'beff', 'besnij', 'bitch', 'blowe', 'bloot', 'bongo', 'bonk', 'bimbo', 'castr', 'cocai', 'coke', 'condo', 'crack', 'cunni', 'debiel', 'dealer', 'dope', 'doof', 'ecstasy', 'ejac', 'escort', 'executi', 'fag', 'fella', 'fetisj', 'flapdrol', 'fuck', 'gaskamer', 'galg', 'genoc', 'gevloe', 'gigolo', 'goddom', 'graf', 'gvd', 'harem', 'hash', 'heks', 'hitler', 'hufter', 'idioot', 'imbeciel', 'incest', 'jap', 'jezus', 'jod', 'jood', 'junk', 'kaffer', 'kanker', 'klap', 'kloot', 'klote', 'koloniaal', 'krank', 'kreng', 'kruisig', 'kwezel', 'lebber', 'lijk', 'loeder', 'lust', 'maagd', 'macho', 'mars', 'masoch', 'mastur', 'menstr', 'minna', 'mof', 'mokk', 'mongo', 'nicht', 'nik', 'nuk', 'ontuch', 'orgie', 'orale', 'ovul', 'pedo', 'pees', 'pijp', 'pis', 'poot', 'poppers', 'pooier', 'potente', 'preuts', 'prosti', 'prut', 'rape', 'rassen', 'retard', 'ruk', 'sadis', 'satan', 'schaam', 'schoft', 'secre', 'shema', 'shit', 'slaaf', 'slavin', 'slijm', 'sloer', 'smeerl', 'snuiv', 'sodom', 'spast', 'spuit', 'stoned', 'strip', 'stront', 'suici', 'swing', 'takke', 'temei', 'teler', 'terror', 'tet', 'tiet', 'tipp', 'transs', 'travest', 'trip', 'tuig', 'tyf', 'verdo', 'vloek', 'voetjeb', 'vrij', 'vulva', 'wied', 'wiet', 'wip', 'xtc', 'zeik', 'zigeun', 'zuip', 'zwart')
WEG += ('aanrand', 'abattoir', 'bajes', 'barbaar', 'blowj', 'bom', 'cum', 'decolt', 'dief', 'drank', 'erogeen', 'erogene', 'ethanol', 'fist', 'gasman', 'geblow', 'gebral', 'gekut', 'geluld', 'geneuk', 'gepijpt', 'gerukt', 'gewipt', 'godver', 'griet', 'hersend', 'herpes', 'hetaer', 'hitsig', 'hiv', 'hoerig', 'kolere', 'lijder', 'lijf', 'milf', 'mijt', 'onanie', 'onaneer', 'opium', 'piemel', 'pijnig', 'ploert', 'pijper', 'rotmof', 'rotzak', 'rotwijf', 'sigaar', 'sigaret', 'snikkel', 'snol', 'soa', 'spijker', 'stijve', 'tampon', 'tieten', 'tuthola', 'tut', 'verkr', 'vrijen', 'vrijt', 'vrijst', 'wapen', 'whisky', 'wijven', 'wodka', 'zelfm')
WEG += ('gekloot', 'gegeil', 'gepoep', 'gekakt', 'bilna', 'dikbil', 'topless', 'tanga', 'mietje', 'janet', 'gasdood', 'putgalg', 'sigaren')
# Deze woorden beginnen toevallig hetzelfde, maar zijn wel goed.
TOCH = {'dief', 'diefje', 'diefjes', 'soap', 'soaps', 'tutor', 'tutu', 'bombast', 'barbaar', 'borst', 'doof', 'zakken', 'vrije', 'nikkel', 'klapte', 'klapten', 'borstel', 'borstels', 'borstelt', 'drankje', 'drankjes', 'drank', 'gerukt', 'griet', 'lijf', 'lijfje', 'mijt', 'spijker', 'spijkers', 'tut', 'bomen', 'bom', 'bommen', 'lijkt', 'lijken', 'lijk' + 't', 'wapen', 'wapens', 'wijfje', 'wijfjes', 'lijkje' * 0, 'eikel', 'eikels', 'bonken', 'bongo', 'doofpot', 'galgje', 'graf', 'grafiek', 'heks', 'heksen', 'japon', 'japonnen', 'klap', 'klappen', 'klapper', 'klapt', 'mars', 'marsen', 'mokken', 'nicht', 'nichten', 'nichtje', 'nuk', 'nukkig', 'pees', 'pijp', 'pijpen', 'poot', 'poten', 'pootje', 'pootjes', 'poten', 'prut', 'ruk', 'rukt', 'rukwind', 'slijm', 'spuit', 'spuiten', 'spuitje', 'strip', 'strips', 'stripje', 'swing', 'tetter', 'tippen', 'tipt', 'trip', 'triplex', 'tuig', 'vloek', 'vrij', 'vrijdag', 'vrijer', 'vrijheid', 'wipt', 'wip', 'wippen', 'wipneus', 'zwart', 'zwarte', 'zwartst', 'lust', 'lusten', 'kreng', 'bloot', 'blote', 'potentie', 'sloerie'} - {'', 'lijkje', 'sloerie', 'potentie', 'ruk', 'rukt', 'pijpen', 'kreng', 'bloot', 'blote', 'lusten', 'vrijer'}
# Ook gewone woorden die het begin van een woord hierboven hebben.
TOCH |= set("""behaal behaalt behaald behaalde behaalden behalen behalve behandel behandelt behandeld behang behangt behangen behanger behangers behangsel bommetje bommetjes bonk bonkt condor condors
cumulus dieft diefstal doofde doofheid doperwt doperwten doperwtje dopen drollig fagot fagotten grafiet grafisch grafieken graffiti hashtag hashtags hekst heksje heksjes heksend hoera
hoeraatje jodelen jodelt jodel jodium kakel kakelt kakelen kakelde kakelden kakelend kakelbont kakelvers kaketoe kaketoes kakkerlak kaki klapbes klaphek klapje klapjes klappert klapperen
klapwiek klapstuk klitten lesboek lesboeken lesboekje lesbrief lijfelijk luster lustig lustige lustrum marsje marsjes marsepein mijter mijters mijtertje mokka naaktslak nichtjes nikkelen
niks niksje niksdoen niksen pijplijn pikant pikante pikdonker pikzwart pikzwarte pikken pikte pikten pikt pikeur pissebed pistache pistaches piste pistes piston prutsen prutst prutser
prutsers prutsding pruttel pruttelt pruttelen pruttelde rapen rapend secretie sextant slijmerig slijmpjes snuiven spijkert spijkeren spijkerde spuitbus spuitfles stripjes swingen swingt
swingend swingde schaamt schaamte teelt teelde tutorial tuigage tuigje tuigjes trippelt trippelen trippel tripje tripjes trips tyfoon tyfoons triptiek verdoofd verdooft verdoven verdoving
verdorde verdord verdort verdorren verdonker verdoken verkramp verkrampt verkreeg verkregen verkreukt verkreuk verkrijg verkrijgt verkrimp verkrimpt vloekt vloeken vrijaf vrijdagen vrijdags
vrijgeven vrijgevig vrijkomen vrijlaten vrijlaat vrijloop vrijmaken vrijstaan vrijuit vrijwel wapent wapentje wapenrok wieden wiedt wipmolen wipneuzen wipkip wipwap wipplank zaad zaadje
zaadjes zaadcel zaadknop zwartste""".split())
d = pathlib.Path(sys.argv[1])
rules = collections.defaultdict(list)
for line in (d / 'index.aff').read_text(encoding='utf-8').replace('ĳ', 'ij').splitlines():
    p = line.split()
    if len(p) >= 4 and p[0] == 'SFX' and not (len(p) == 4 and p[3].isdigit()) or len(p) >= 5 and p[0] == 'SFX':
        add = p[3].split('/')[0]
        rules[p[1]].append(('' if p[2] == '0' else p[2], '' if add == '0' else add, p[4] if len(p) > 4 else '.'))
skip = {'Fw', 'NS', 'Wn', 'Kc', 'Cx'}
words = set()
for line in (d / 'index.dic').read_text(encoding='utf-8').replace('ĳ', 'ij').splitlines()[1:]:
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
words = {w for w in words if 3 <= len(w) <= 9 and (w in TOCH or not w.startswith(WEG)) and not re.search('kanker|neuk|shit|fuck|kut(?!$)|cumshot|blow(?!n)|lul$|hoer(?!a)|porno|seks|sperma|tiet|bitch|pisser|klote|nazi|anaal|penis|vagina|zeiker|mongool|rukker|debiel', w) and re.search('[aeiouy]', w)}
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

# Alle woorden van 3 tot en met 7 letters, voor Letterwoorden. Elk woord begint met het aantal letters dat gelijk is aan het vorige woord.
alle, vorige, kort = sorted(w for w in words if len(w) <= 7), '', []
for w in alle:
    n = 0
    while n < min(len(w), len(vorige), 9) and w[n] == vorige[n]:
        n += 1
    kort.append(str(n) + w[n:])
    vorige = w
with open(pathlib.Path(__file__).resolve().parent.parent / 'src/woorden.js', 'a', encoding='utf-8') as f:
    f.write("const LIJST = '" + ''.join(kort) + "';\n")
print(len(alle), 'woorden,', len(''.join(kort)) // 1024, 'kB')
