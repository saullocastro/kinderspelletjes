// The Dutch content of the app in the shape of src/inhoud_*.js. The Dutch texts stay where they are, in the games themselves:
// this file only reads them. It proves that the shape has room for everything, and it shows writers what each part looks like.
//   node tools/taal_nl.mjs PART     prints one part, for example: node tools/taal_nl.mjs quiz
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
// The files in the order of build.py, without the sheet music and Blockly
const FILES = 'taal inhoud art stickers vendor woorden app rekenen boskrant leerstof leren muziek naam profiel bewaar louis open blokken meer meer2 quiz gazellen gazelle parkeerplaatsen parkeren go-regels go avontuur-regels avonturen avontuur uitleg'.split(' ');
const NAMES = 'PIC PIC2 PLAAT STICK ACHTER HAT FACE NECK HAND KIND KLANK NAAM WORDS CLUE LEESW KLANKX klanken split BC VORMN KLEUR GELD LAND WPRIJS WNIV STAD PLAATS ENG ENGP ENG2 ENGK SOORTEN MOOI STIL WAT kaal SAMEN BEGINKLANK GEENBEGIN QV WIJS STREEK HOOFD POST OMSCHR MAAK LDOEL AVWERELD AVBAAS AVVRIEND AVONTUREN JAPPLAAT RKMATEN BK BKNAAM krantVraag krantTip krantRegel tijdTekst euro ALLW NLLET MUZIEK OSS woordenlijst UITLEG'.split(' ');
// Just enough of a browser to load the files; nothing is drawn
function browser() {
  const niets = new Proxy(function () { }, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () { } : k === 'length' ? 0 : k === 'then' ? undefined : niets, set: () => true, has: () => true, apply: () => niets, construct: () => niets });
  const c = { console, setTimeout: () => 0, clearTimeout() { }, setInterval: () => 0, clearInterval() { }, requestAnimationFrame: () => 0, cancelAnimationFrame() { }, matchMedia: () => ({ matches: false, addListener() { }, addEventListener() { } }), addEventListener() { }, removeEventListener() { }, document: niets, navigator: { userAgent: '', languages: ['nl-NL'] }, localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, Image: function () { }, Blob: function () { }, URL, location: { search: '', hash: '' }, performance: { now: () => 0 }, indexedDB: niets, Blockly: niets, screen: {}, innerWidth: 1180, innerHeight: 800 };
  c.window = c; c.self = c; return vm.createContext(c);
}
let BRON;
export function bron() {
  if (BRON) return BRON;
  const c = browser(), notes = src('muziek-noten.js');
  vm.runInContext('const LICENTIES=[];' + FILES.map(f => (f === 'muziek' ? notes : '') + src(f + '.js')).join('\n') + `\n;globalThis.__uit={${NAMES.join(',')}};`, c, { filename: 'app' });
  // pieces that stand inside a function and have no name of their own
  const los = (f, re) => { const m = src(f).match(re); if (!m) throw new Error('taal_nl: not found any more in src/' + f + ': ' + re); return m[1]; };
  return BRON = Object.assign(c.__uit, {
    TG: los('meer.js', /TG = inh\('tegen', '([^']+)'/), ZOEK: los('app.js', /ALLW\(\)\.concat\(\[([^\]]+)\]\)/).replace(/[' ]/g, '').split(','), ERBIJ: los('app.js', /isNl\(\) \? '([a-z]+)' : inh\('letters'\)\.erbij/), JONG: los('meer.js', /\{ jong: '([a-z]+)' \}/),
    WLET: los('meer.js', /inh\('woord', \{ letters: '([a-z]+)' \}/), GROEP: los('app.js', /klanken = w => w\.match\(\/([^/]+)\|\.\/g\)/), CADEAU: los('app.js', /\{ cadeau: '([a-z]+)' \}/)
  });
}
// Neutral codes, so that progress on a country means the same in every language (the same codes as src/leerstof.js)
export const PROV = 'fr dr ov fl ge nh zh ze nb li'.split(' ');
export const LANDEN = { 1: 'fr de be es it pt at pl dk se no fi gr ie hu cz hr is nl gb ch sk si ro bg rs al ee lv lt ua mt cy mk me ba by md'.split(' '), 2: 'ca au jp br eg tr ma ar cn in kr th ke pe nz us cu sr co cl ve uy ec py jm ht ph vn my np pk bd mn kp ir iq sa lb jo et gh ng sn ug rw zw ao mg'.split(' ') };
export const LOUISK = ['ijs', 'speelhoek', 'vliegtuigen', 'bagage', 'duiven', 'hond', 'verstoppen'];
const obj = (k, f) => Object.fromEntries(k.map((x, i) => [x, f(x, i)]));

// The rules of Boskrant per kind, with places to fill in: {w} word, {W} word with a capital, {g} the missing letters, {a} to {f} from the sentence
const ONTHOUD = 'Dit is een woord om te onthouden. Hoe heb je het vaker gezien?', GIST = 'Gisteren: {a}. Je hoort -';
const KRANT = {
  eiij: { naam: 'ei of ij', keuze: 'ei ij', tip: { eind: 'Kijk naar het laatste stukje van het woord. Dat schrijf je altijd op dezelfde manier.', anders: ONTHOUD }, regel: { eind: 'Woorden op -{a} schrijf je altijd met {g}: {w}.', ei: '{W} schrijf je met een korte ei. Dat is een woord om te onthouden.', ij: '{W} schrijf je met een lange ij. Dat is een woord om te onthouden.' } },
  auou: { naam: 'au of ou', keuze: 'au ou', tip: ONTHOUD, regel: '{W} schrijf je met {g}. Dat is een woord om te onthouden.' },
  dt: { naam: 'd of t', keuze: 'd t', tip: 'Maak het woord langer. Welke letter hoor je dan?', regel: 'Maak het woord langer: {a}. Je hoort een {g}, dus je schrijft {w} met een {g}.' },
  ol: { naam: 'lange of korte klank', tip: 'Zeg het woord langzaam, in stukjes. Klinkt de klinker lang? En eindigt het stukje op die klinker? Klinkt hij kort, dan komen er twee medeklinkers.', regel: { open: 'Je zegt {a}. Het stukje {b} eindigt op een lange {c}. Dan schrijf je er één.', dubbel: 'Je hoort een korte {c}. Daarna schrijf je twee keer de {d}: {w}.', lang: 'Je hoort een lange {c}, en in hetzelfde stukje volgt nog een {d}: {b}. Dan schrijf je twee keer de {c}.' } },
  fv: { naam: 'f of v', keuze: 'f v', tip: 'Een Nederlands woord eindigt nooit op een v. Midden in een woord kan hij wel staan. Hoor je een f of een v?', regel: { v: 'Van {a} maak je {w}. Aan het eind staat een f, maar midden in het woord komt de v.', f: 'Van {a} maak je {w}. Hier blijft de f gewoon een f.' } },
  sz: { naam: 's of z', keuze: 's z', tip: 'Een Nederlands woord eindigt bijna nooit op een z. Midden in een woord kan hij wel staan. Hoor je een s of een z?', regel: { z: 'Van {a} maak je {w}. Aan het eind staat een s, maar midden in het woord komt de z.', s: 'Van {a} maak je {w}. Hier blijft de s gewoon een s.' } },
  tt: { naam: 'd, t of dt', keuze: 'd t dt', tip: { stam: 'Zet een vorm van lopen op deze plek. Is het loopt? Dan hoort er een t achter. Eindigt de stam al op een t? Dan komt er geen bij.', anders: 'Zet een vorm van lopen op deze plek. Is het loop of loopt?' }, regel: { hij: 'Je zegt: hij loopt, met een t. Dus achter {b} komt ook een t: {w}.', ik: 'Je zegt: ik loop, zonder t. Dus ook: ik {w}, zonder t.', jij: 'Je zegt: jij loopt, met een t. Dus ook: jij {w}, met dt.', inv: 'Staat jij erachter, dan valt de t weg. Je zegt: loop jij? Dus ook: {w} jij?', zus: 'Hier betekent je: jouw. Je zegt: loopt je zus? Dus ook: {w}, met dt.', vol: 'Dit gebeurt nu. Je zegt: hij loopt, met een t. Dus ook: {w}, met een t.', stam: 'De stam van {a} is {b}. Daar staat al een t aan het eind. Er komt er geen bij.' } },
  s: { naam: 'meervoud met s', keuze: 's ’s', tip: { eau: 'Haal de s weg. Dan eindigt het woord op -eau. Die drie letters zijn samen één klank, dus je leest het altijd goed.', anders: 'Haal de s weg. Is de laatste letter een a, i, o, u of y?' }, regel: { s: '{a} eindigt niet op a, i, o, u of y. Dan plak je de s eraan vast: {w}.', '’s': '{a} eindigt op een lange klank met één letter. Dan komt er een apostrof voor de s: {w}.', eau: '{a}', eigen: '{a}' } },
  vt: { naam: 'gisteren', tip: { stam: 'Haal -en van {a} af. Eindigt de stam al op een t of een d? Dan komt daar nog -te of -de achter.', anders: 'Haal -en van {a} af. Zit de laatste klank in ’t kofschip? Dat zijn t, k, f, s, ch en p.' }, regel: { stam: 'De stam is al {b}. Daar komt {c} achter, dus schrijf je twee keer de {d}: {w}.', te: 'Haal -en van {a} af. Aan het eind staat dan een {b}. Die zit wel in ’t kofschip, dus: {w}.', de: 'Haal -en van {a} af. Aan het eind staat dan een {b}. Die zit niet in ’t kofschip, dus: {w}.' } },
  vd: { naam: 'voltooid deelwoord', keuze: 'd t dt', tip: 'Denk aan gisteren: hoe klinkt het woord dan? Hoor je -de of -te?', regel: { d: GIST + 'de, dus schrijf je een d: {w}.', t: GIST + 'te, dus schrijf je een t: {w}.' } }
};
// The Dutch game works out most of a rule by itself. Here it becomes a sentence with fields, the way another language writes it.
function krantRegelNl(B, soort, r) {
  const v = B.krantVraag(soort, r), [zin] = r.split('|'), g = v.goed, w = v.woord, kiest = KRANT[soort].keuze; let hulp = v.a || '', welke = '';
  if (soort === 'eiij') { const e = w.match(/(heid|teit|lijk|erij)$/); if (e) { hulp = e[1]; welke = 'eind'; } }
  if (soort === 'ol') { const k = g[0], m = g[g.length - 1]; welke = g.length === 2 ? 'open' : g[1] === m ? 'dubbel' : 'lang'; hulp = welke === 'open' ? [v.voor + k + '-' + m + v.na, v.voor + k, k].join(';') : welke === 'dubbel' ? ['', '', k, m].join(';') : ['', v.voor + g, k, m].join(';'); }
  if (soort === 'tt') { welke = v.b; hulp = [v.a, v.voor + (g === 't' && v.b !== 'stam' ? '' : v.b === 'stam' ? 't' : 'd')].join(';'); }
  if (soort === 's') { hulp = v.b || v.a[0].toUpperCase() + v.a.slice(1); welke = /eau$/.test(v.a) ? 'eau' : v.b ? 'eigen' : ''; }
  if (soort === 'vt') { const s = v.a.replace(/en$/, '').replace(/([a-z])\1$/, '$1'), l = /ch$/.test(s) ? 'ch' : s[s.length - 1]; welke = g.length === 3 ? 'stam' : ''; hulp = g.length === 3 ? [v.a, v.voor + g[0], g.slice(1), g[0]].join(';') : [v.a, l].join(';'); }
  const zelfde = kiest && kiest.split(' ').sort().join() === v.o.slice().sort().join();
  return [zin, zelfde ? '' : v.o.filter(x => x !== g).join(' '), hulp, welke, v.vorm === w ? '' : v.vorm].join('|').replace(/\|+$/, '');
}

// The shared steps from src/inhoud.js: the same code for the app, the checker and this proof
export const { INHOUD, INHEEL, inhoudSamen, inhoudTijd, inhoudGeld, inhoudGeldZeg, inhoudKrant, inhoudLid } = new Function(src('inhoud.js') + ';return {INHOUD,INHEEL,inhoudSamen,inhoudTijd,inhoudGeld,inhoudGeldZeg,inhoudKrant,inhoudLid}')();
// The language files; INHOUD_MAP=/path/to/src/ takes them from another folder
export const laad = f => new Function('INHOUD', fs.readFileSync(path.join(process.env.INHOUD_MAP && fs.existsSync(path.join(process.env.INHOUD_MAP, f)) ? process.env.INHOUD_MAP : path.join(ROOT, 'src'), f), 'utf8'))(INHOUD);
export function talenBron() { ['inhoud_en.js', 'inhoud_engb.js', 'inhoud_pt.js'].forEach(laad); const us = INHOUD['en-US'], gb = INHOUD['en-GB']; return { 'nl-NL': nederlands(), 'en-US': us, 'en-GB': us && gb ? inhoudSamen(us, gb) : gb, 'pt-BR': INHOUD['pt-BR'] }; }
export const kaal = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
// Word lists, packed: a digit says how many letters are the same as in the word before
export const pak = l => { let v = ''; return l.map(w => { let n = 0; while (n < 9 && n < v.length && w[n] === v[n]) n++; v = w; return n + w.slice(n); }).join(''); };
export const uitpak = t => { let v = ''; return (t.match(/\d[a-zà-ÿ]*/g) || []).map(x => v = v.slice(0, +x[0]) + x.slice(1)); };
// All ordinary words in the content of a language: names of pictures, answers and the words of the spelling game
export function inhoudWoorden(T) {
  const r = [], doe = t => String(t || '').split(/[\s\/]+/).forEach(w => { if (/^[a-zà-ÿ]{3,9}$/.test(w)) r.push(w); }); ['plaat', 'kleding'].forEach(k => Object.values(T[k] || {}).forEach(doe)); [T.zoek, T.tegen, (T.maak || []).join(' ')].forEach(doe); [].concat((T.raad || {})[1] || [], (T.raad || {})[2] || [], T.kruis || []).forEach(x => doe(x[0])); (T.post || []).forEach(doe);
  Object.values(T.soort || {}).forEach(s => doe(s.w)); if (T.krant) T.krant.niveau.forEach(n => Object.keys(n).forEach(s => n[s].split('\n').forEach(l => { const v = inhoudKrant(s, T.krant.soort[s], l); if (v) doe(v.zin.replace(/[.,:;!?“”]/g, '').replace(/^\S+/, w => w.toLowerCase())); }))); return [...new Set(r)].sort();
}

// het-words among the pictures and the words of Engels; all other nouns take de
const HET = 'ijs huis blad konijn varken schaap paard lieveheersbeestje kuiken ei koekje vliegtuig klavertje boek potlood cadeau kasteel spook kussen_(in_bed) mes raam dak ziekenhuis vliegveld eiland bos strand huiswerk geheim magazijn huisdier bier merk milieu voordeel doel bewijs', DE = 'keuken spiegel brug toekomst buurman trap lepel vork muur zolder tuin deken handdoek bibliotheek rivier berg donder schaar schouder elleboog tong roman stof kassabon val kok tuinslang beker duif kunst landkaart buurt kennis mening reis moed vrijheid oogst';
let NL;
const net = t => t.replace(/'/g, '’');       // the Dutch quiz has straight apostrophes
export function nederlands() {
  if (NL) return NL;
  const B = bron(), kl = ['k', 'hat', 'face', 'neck', 'hand'], euro = B.GELD.euro, dagdeel = ['nachts', 'ochtends', 'middags', 'avonds'], SPEL = Object.keys(B.UITLEG);
  const quiz = obj(Object.keys(B.QV), k => ({ naam: k === 'Koningshuis' ? 'Koning en land' : k, v: net(B.QV[k]) }));
  const regio = { kies: 'In welke provincie woon je?', hoofd: 'Wat is de hoofdstad van {v}?', van: '{h} is de hoofdstad van…', om: 'Waar is {v} bekend om?', welk: 'Welke provincie is bekend om {b}?', ligt: 'In welke provincie ligt {s}?', r: obj(PROV.concat('gr', 'ut'), (c, i) => { const n = i < 10 ? B.STAD[0][i][0] : ['Groningen', 'Utrecht'][i - 10]; return [n, net(B.HOOFD[n]), B.STREEK[n]]; }) };
  const code = n => Object.keys(regio.r).find(c => regio.r[c][0] === n); regio.plaats = B.PLAATS.map(p => [p[0], code(p[1])]);
  const G = h => ({ 0: '{u} uur', 5: '5 over {u}', 10: '10 over {u}', 15: 'kwart over {u}', 20: '10 voor half {n}', 25: '5 voor half {n}', 30: 'half {n}', 35: '5 over half {n}', 40: '10 over half {n}', 45: 'kwart voor {n}', 50: '10 voor {n}', 55: '5 voor {n}' });
  return NL = {
    taal: 'nl-NL', spel: obj(SPEL, x => x),
    plaat: obj(Object.keys(B.PIC).concat(Object.keys(B.PIC2)), x => x), achter: obj(Object.keys(B.ACHTER), k => k === 'leeg' ? 'leeg blad' : k), kleding: obj([...new Set([].concat(...[B.HAT, B.FACE, B.NECK, B.HAND].map(o => Object.keys(o)))).values()].filter(Boolean), x => x), wiebel: B.KIND.map(k => k.n), klank: obj(Object.keys(B.KLANK), k => B.NAAM[k] || k),
    japans: obj([].concat(...B.JAPPLAAT).map(p => p[0]), x => x),
    reken: { plus: 'plus', min: 'min', keer: 'keer', deel: 'gedeeld door', deelteken: ':', komma: ',', duizend: '.', procent: 'procent' },
    klok: { t: G(), een: {}, dag: dagdeel.map((d, i) => [i * 6, '{t} ’s ' + d]), digi: '{u}:{mm}', digidag: '{HH}:{mm}', ap: [] },
    geld: { teken: '€', voor: true, spatie: true, heel: ['euro', 'euro'], cent: ['cent', 'cent'], en: 'en', stuk: euro.stuk, betaal: [500, 1000, 2000], prijs: B.WPRIJS, niveau: B.WNIV.map(n => ({ st: n.st, max: n.max, g: n.g })) },
    maat: { tien: B.RKMATEN.map(m => [m[0], m[1], m[2], [m[3][0], m[3][0]], [m[3][1], m[3][1]]]), stap: [] },
    kleur: { bubbel: B.BC.map(b => b[0]), blok: B.KLEUR.map(k => k[0]), vorm: ['bubbels'].concat(B.VORMN), alleen: 'Prik alleen de {k} {v}!', nu: 'Nu de {k} {v}!', kort: 'Prik de {k} {v}' },
    letters: { accent: 'éèëêáàäâíìïîóòöôúùüûçñ', vul: B.NLLET, erbij: B.ERBIJ, klank: B.KLANKX.join(' '), groep: B.GROEP.split('|').join(' '), een: 'ij', jong: B.JONG, cadeau: B.CADEAU },
    lees: B.LEESW.map(l => l.join(' ')), hoort: B.SAMEN, begin: B.BEGINKLANK, geenbegin: B.PLAAT.filter(p => B.GEENBEGIN.test(p)).join(' '),
    zoek: B.ALLW().filter(w => w.indexOf('ij') < 0).concat(B.ZOEK).join(' '), tegen: B.TG,
    raad: { 1: B.CLUE[0], 2: B.CLUE[1] }, kruis: B.OMSCHR, post: B.POST, maak: B.MAAK.map(m => Object.keys(m).join(' ')), woord: { letters: B.WLET, weg: '' },
    soort: obj(Object.keys(B.SOORTEN), k => ({ naam: k, noem: `Noem {n} ${B.WAT[k]} met een {l}`, hoort: `Hoort {w} bij ${k}?`, w: B.SOORTEN[k].split(' ').filter(w => B.STIL.indexOf(B.kaal(w)) < 0).map(w => B.MOOI[B.kaal(w)].replace(/ /g, '_')).join(' '), ook: B.SOORTEN[k].split(' ').filter(w => B.STIL.indexOf(B.kaal(w)) >= 0).map(w => w + '=' + B.MOOI[B.kaal(w)].replace(/ /g, '_')).join(' ') })),
    quiz, wijs: obj(B.WIJS.map(w => w[0]), x => x), regio,
    land: { hoofd: 'Wat is de hoofdstad van {v}?', van: '{h} is de hoofdstad van…', 1: obj(LANDEN[1], (c, i) => B.STAD[1][i]), 2: obj(LANDEN[2], (c, i) => B.STAD[2][i]) },
    leer: { en: { naam: 'Engels', stem: 'en-GB', dit: 'Hoe heet dit in het Engels?', naar: 'Wat is {w} in het Engels?', uit: 'Wat betekent {w}?', plaat: Object.assign({}, B.ENGK, B.ENG, B.ENGP), gewoon: B.ENG2[0], moeilijk: B.ENG2[1] } },
    lid: { de: Object.keys(B.PIC).concat(Object.keys(B.PIC2)).filter(w => HET.split(' ').indexOf(w) < 0).join(' ') + ' ' + DE, het: HET },
    krant: { soort: KRANT, niveau: B.BK.map(n => obj(Object.keys(n), s => n[s].split('\n').map(r => krantRegelNl(B, s, r)).join('\n'))) },
    louis: obj(LOUISK, (k, i) => B.LDOEL[i].z), avontuur: { wereld: B.AVWERELD, baas: B.AVBAAS, vriend: B.AVVRIEND, naam: B.AVONTUREN.map(a => a.naam) },
    schaak: { k: 'de koning', q: 'de dame', r: 'de toren', b: 'de loper', n: 'het paard', p: 'de pion' }, muziek: obj([...new Set(B.MUZIEK.map(m => m[1]))], x => x)
  };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const p = process.argv[2], n = nederlands(); console.log(p ? JSON.stringify(n[p], null, 1) : Object.keys(n).join(' ')); }
