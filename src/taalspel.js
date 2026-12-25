// ---------- De spellen in een andere taal ----------
// Wat een spel per taal anders heeft. In het Nederlands geeft elke functie hier de lijst die bij het spel zelf staat; in de andere talen
// komt het uit inhoud_*.js, een keer omgezet en dan onthouden (perTaal, zie taal.js).
const kaalL = l => l.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // ç wordt c, ã wordt a: de toetsen in de spellen hebben geen accenten
const kortTaal = () => TAAL.slice(0, 2), hoofdL = t => t && t[0].toUpperCase() + t.slice(1);
// De vaardigheid die bij de taal van nu hoort. Beide soorten Engels delen woorden en spelling, want dat is dezelfde taal
const vaardig = v => isNl() ? v : v === 'readnl' ? 'read' + kortTaal() : v === 'spellnl' ? 'spell' + kortTaal() : v === 'placesnl' ? { 'en-US': 'placesus', 'en-GB': 'placesgb', 'pt-BR': 'placesbr' }[TAAL] : v === 'wordsen' ? { es: 'wordses', en: 'wordsenpt', nl: 'wordsnl', pt: 'wordspt' }[leerTaal()] : v;
// Woorden met een plaatje: per niveau de sleutels van de plaatjes; het woord zelf is plaatNaam(sleutel)
const leesW = perTaal(() => isNl() ? LEESW : inh('lees').map(t => t.split(' ')));
const raadW = perTaal(() => isNl() ? CLUE : [inh('raad')[1], inh('raad')[2]]);
const blokjes = w => isNl() ? klanken(w) : w.match(new RegExp(inh('letters').groep.split(' ').join('|') + '|.', 'g'));
// Kleur en vorm in een zin. In het Portugees staat de kleur achter de vorm en verandert ze mee: k = wat er gevraagd wordt, v = 0 bubbels, 1-5 VORMN
const kleurZin = (z, k, v) => { const o = inh('kleur'), w = o.vorm[v], b = o.bubbel[k]; return o[z].replace('{k}', Array.isArray(b) ? b[w[1]] : b).replace('{v}', Array.isArray(w) ? w[0] : w); };
// Winkeltje: r, n en dicht zijn in elk land hetzelfde
const winkelNiv = i => isNl() ? WNIV[i] : Object.assign({}, WNIV[i], inh('geld').niveau[i]), winkelPrijs = () => isNl() ? WPRIJS : inh('geld').prijs;
const geldStuk = v => { const s = inh('geld').stuk[v]; return s[0] === 'munt' ? inhoudMunt(s, v >= 100) : null; };
const LELIJKER = { en: 'ass tit tits titties poo pee piss arse wank wanker fag faggot sex rape crap slag twat bastard bugger bollocks prick pussy cum boob boobs porn coon paki spic gook hoe'.split(' '), pt: 'cu cuzao bosta caralho foda fode foder buceta teta tetas xota xoxota viado bicha pica piroca rola cacete puto cagar rabo mijo peido estupro sexo trouxa retardado macaco preto'.split(' ') };
// Hoofdsteden: landen als [naam, hoofdstad], met de neutrale code erbij. van = 'van Frankrijk' als één stuk, voor het Portugees
const landen = perTaal(() => isNl() ? STAD : [null, 1, 2].map(d => d && LANDC[d].map(c => { const l = inh('land')[d][c]; return Object.assign([l[0], l[1]], { c, van: l[2] || l[0] }); })));
const landC = (d, p) => p.c || LANDC[d][STAD[d].indexOf(p)];
const vulV = (z, v) => z.replace('{v}', v).replace('{h}', v).replace('{s}', v).replace('{w}', v).replace('{b}', v);
// Elke streek om de beurt, anders hebben de vragen na elkaar hetzelfde antwoord
const omDeBeurt = (l, van) => { const n = {}; return l.map((p, i) => [n[van(p)] = (n[van(p)] || 0) + 1, i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(a => a[2]); };
const streken = () => inh('regio').r, streekVan = c => { const r = streken()[c]; return r[3] || r[0]; };
// De delen van het land en hun hoofdsteden. Zijn er te weinig hoofdsteden (Verenigd Koninkrijk), dan zijn de foute antwoorden andere steden
function streekSpel(api) {
  const V = vaardig('placesnl'), R = inh('regio'), pre = V.slice(-2), C2 = LEER[V].hoofd, L = api.proef || shuf(leerKies(V, C2, Math.min(4, C2.length)).concat(leerKies(V, LEER[V].plaats, KAARTL - Math.min(4, C2.length)))), code = it => it[2] === ':' ? R.plaats.find(p => p[0] === it.slice(3))[1] : it.slice(3);
  return kaartRonde(api, L, q => {
    const it = L[q], leer = [V, it]; if (it[2] === ':') { const s = it.slice(3), r = R.r[R.plaats.find(p => p[0] === s)[1]]; return { leer, kaart: kaartBij(0, code(it), 0, s), q: `<h2>${vulV(R.ligt, `<em>${s}</em>`)}</h2>`, o: [r[0]].concat(shuf(Object.keys(R.r).filter(c => R.r[c] !== r)).slice(0, 3).map(c => R.r[c][0])), say: vulV(R.ligt, s) }; }
    const c = it.slice(3), r = R.r[c], ander = Object.keys(R.r).filter(k => k !== c && R.r[k][1]).map(k => R.r[k][1]); return { leer, kaart: kaartBij(0, c, 1), q: `<h2>${vulV(R.hoofd, `<em>${streekVan(c)}</em>`)}</h2>`, o: [r[1]].concat(shuf(ander).concat(shuf(R.plaats.map(p => p[0]))).slice(0, 3)), say: vulV(R.hoofd, streekVan(c)) };
  }, code);
}
// Engels, of in het Engels: Spaans. Een vreemd woord zegt de app met de stem van die taal (zeg(w, stem))
const leerTaal = () => Object.keys(inh('leer'))[0], vreemdT = () => inh('leer')[leerTaal()], metLid = w => inhoudLid(vreemdT().lid, w);
function vreemd(api) {
  const T = vreemdT(), v = vaardig('wordsen'), d = api.d;
  const l = d === 0 ? Object.keys(T.plaat).map(k => [k, metLid(T.plaat[k])]) : d === 1 ? T.gewoon.map(p => [p[0], metLid(p[1])]) : T.moeilijk.map(p => [metLid(p[0])].concat(p.slice(1))), id = new Map(); l.forEach((p, i) => id.set(p, d === 0 ? T.plaat[p[0]] : d === 1 ? T.gewoon[i][1] : T.moeilijk[i][0]));
  paren(api, l, { v, id: p => id.get(p), stem: T.stem, h: p => d === 0 ? `<div class="groot">${stSvg(p[0])}</div>` : `<h2>${vulV(d === 1 ? T.naar : T.uit, `<em>${p[0]}</em>`)}</h2>`, s: p => d === 0 ? T.dit : d === 1 ? vulV(T.naar, p[0]) : vt('Wat betekent dit woord?'), klinkt: p => p[d < 2 ? 1 : 0] });
}
const leerEs = () => !isNl() && leerTaal() === 'es';
// Op sommige tegels staat een woord in de tekening. Hier de letters in de volgorde van de tekening: bij de kruiswoorden eerst de rij, dan boven en onder
const TEGEL = {
  en: { Woorden: 'fox', Kruiswoordjes: 'toyfx', Woordzoeker: 'kavoakreg', 'Raad het woord': 'rs', Kruiswoord: 'owlto', Woordenbos: 'oak', Letterdoolhof: 'sun', Boskrant: ['th'] },
  pt: { Woorden: 'sol', Kruiswoordjes: 'golsl', Woordzoeker: 'cavipêreg', 'Raad het woord': 'fo', Kruiswoord: 'melri', Woordenbos: 'ipê', Letterdoolhof: 'sol', Boskrant: ['nh'] }
};
const tegelPlaat = G => {
  if (isNl()) return G.icon; const l = (TEGEL[TAAL.slice(0, 2)] || {})[G.name]; let i = 0, p = G.icon; if (l) p = p.replace(/>[a-z]{1,2}</g, m => l[i] ? `>${l[i++]}<` : m);
  return G.name === 'Boskrant' ? p.replace('KRANT', vt('KRANT')) : leerEs() && G.name === 'Engels' ? p.replace('Hi!', '¡Sí!') : p;
};
// Kaartjes: de delen van het eigen land, en de landen van de wereld
const landKaarten = d => d ? landen()[d].map(p => [`<b>${p[0]}</b><small>${vt('Wat is de hoofdstad?')}</small>`, `<b>${p[1]}</b>`, vulV(inh('land').hoofd, p.van), p[1], ['places', p.c]])
  : Object.keys(streken()).filter(c => streken()[c][1]).map(c => { const r = streken()[c], v = vaardig('placesnl'); return [`<b>${r[0]}</b><small>${vt('Wat is de hoofdstad?')}</small>`, `<b>${r[1]}</b>`, vulV(inh('regio').hoofd, streekVan(c)), r[1], [v, v.slice(-2) + '-' + c]]; });
// Quiz, Mijn streek: eerst vragen over de eigen streek, dan over drie andere. Wat de naam verklapt of geen hoofdstad heeft, krijgt de andere vraag
function streekQuiz(api, L5, vragen) {
  const R = inh('regio'), r = R.r, A = Object.keys(r), an = (f, g) => [...new Set(shuf(A.filter(x => x !== g)).map(f).filter(Boolean))].slice(0, 3), zelf = x => !r[x][1] || r[x][1].indexOf(r[x][0]) >= 0 || r[x][0].indexOf(r[x][1]) >= 0;
  const steden = x => an(y => r[y][1], x).concat(shuf(R.plaats.map(q => q[0]))).slice(0, 3), naam = x => an(y => r[y][0], x), V = (x, m) => m ? { v: vulV(R.hoofd, streekVan(x)), o: [r[x][1]].concat(steden(x)) } : { v: vulV(R.om, streekVan(x)), o: [r[x][2]].concat(an(y => r[y][2], x)) }, welk = x => ({ v: vulV(R.welk, r[x][2]), o: [r[x][0]].concat(naam(x)) });
  menuK(api, R.kies, A.map(p => [r[p][0], () => vragen((zelf(p) ? [] : [V(p, 1)]).concat([V(p, 0), welk(p)], ...shuf(A.filter(x => x !== p)).slice(0, 3).map(x => [V(x, 0), zelf(x) ? welk(x) : { v: vulV(R.van, r[x][1]), o: [r[x][0]].concat(naam(x)) }])).map(q => L5 ? q : Object.assign(q, { o: q.o.slice(0, 3) }))), p]));
}
const wiebelNaam = k => isNl() ? KIND[k].n : inh('wiebel')[k];
// Woordenbos: alle woorden uit de lijst die met deze letters kunnen
const maakbaar = basis => { const tel = {}; [...basis].forEach(l => { tel[l] = (tel[l] || 0) + 1; }); return woordT().lijst.filter(w => { if (w.length < 3 || w.length > basis.length) return false; const t = {}; for (const l of w) { t[l] = (t[l] || 0) + 1; if (t[l] > (tel[l] || 0)) return false; } return true; }).filter(w => w !== basis).concat(basis); };
// Van de naam op het scherm terug naar het plaatje
const plaatOp = perTaal(() => { const m = {}; if (!isNl()) Object.keys(PIC).concat(Object.keys(PIC2)).forEach(k => { m[plaatNaam(k)] = k; }); return m; }), plaatVan = w => isNl() ? w : plaatOp()[w];
// De woordenlijst van een andere taal, een keer uitgepakt. lijst = zonder accenten, zoals een kind typt; mooi = zoals het hoort; ook = telt per soort,
// maar wordt niet voorgesteld; tips = gewone woorden die een kind kent
const uitpak = t => { let v = ''; return (t.match(/\d[a-zà-ÿ]*/g) || []).map(x => v = v.slice(0, +x[0]) + x.slice(1)); };
const woordT = perTaal(() => {
  const W = inh('woord'), SO = inh('soort'), sp = t => (t || '').split(' ').filter(Boolean), gb = TAAL === 'en-GB', niet = new Set((gb ? uitpak(LIJST_BRITS[1]) : []).concat(sp(W.weg))), mooi = {}, ook = {}, soort = [];
  const l = uitpak(TAAL === 'pt-BR' ? LIJST_PT : LIJST_EN).concat(gb ? uitpak(LIJST_BRITS[0]) : []).filter(w => !niet.has(w)).concat(sp(W.bij)); l.forEach(w => { const k = kaal(w); if (k !== w && mooi[k] !== k) mooi[k] = mooi[k] || w; else if (k === w) mooi[k] = w; }); sp(W.mooi).forEach(w => { mooi[kaal(w)] = w; });
  Object.keys(SO).forEach(k => { sp(SO[k].w).forEach(w => { mooi[kaal(w)] = w.replace(/_/g, ' '); soort.push(kaal(w)); }); ook[k] = sp(SO[k].ook).map(w => { const q = w.split('='), b = kaal(q[0]); mooi[b] = (q[1] || q[0]).replace(/_/g, ' '); return b; }); });
  const nooit = new Set(sp(W.stil).map(kaal).concat(...Object.keys(ook).map(k => ook[k]))), R2 = raadW();
  return { lijst: [...new Set(l.map(kaal))], mooi, ook, tips: [...new Set(soort.concat(sp(inh('zoek')).map(kaal), Object.keys(PIC).map(k => kaal(plaatNaam(k))), inh('kruis').concat(R2[0], R2[1]).map(o => kaal(o[0]))))].filter(w => !nooit.has(w)) };
});
// Zoeken in het gelezen woord mag zonder accenten: maçã en maca zijn hetzelfde
const vindLetters = perTaal(() => isNl() ? NLLET : inh('letters').vul);

// ---------- Leerlijnen per taal ----------
// Lezen, spelling, plaatsen en vreemde woorden horen bij een taal: wat een kind in het Nederlands kent, telt niet in het Portugees.
// taal: bij welke talen de leerlijn hoort. Een diploma blijft altijd te zien, ook in een andere taal. Sleutels in de opslag veranderen nooit.
const leerHier = v => { const V = LEER[v]; return !V.taal || V.taal.indexOf(TAAL) >= 0; };
['readnl', 'spellnl', 'placesnl', 'wordsen'].forEach(v => { LEER[v].taal = 'nl-NL'; });
// Per stap: de naam, de zin met naam en de zin zonder naam
const STREEKT = {
  placesus: ['Mijn land: de Verenigde Staten', ['Staten en hun hoofdsteden', '{n} kent staten en hun hoofdsteden.', 'Jij kent staten en hun hoofdsteden.'], ['Steden en de staat waar ze liggen', '{n} weet in welke staat steden liggen.', 'Jij weet in welke staat steden liggen.']],
  placesgb: ['Mijn land: het Verenigd Koninkrijk', ['Hoofdsteden in het Verenigd Koninkrijk', '{n} kent de hoofdsteden in het Verenigd Koninkrijk.', 'Jij kent de hoofdsteden in het Verenigd Koninkrijk.'], ['Steden in het Verenigd Koninkrijk', '{n} weet waar steden in het Verenigd Koninkrijk liggen.', 'Jij weet waar steden in het Verenigd Koninkrijk liggen.']],
  placesbr: ['Mijn land: Brazilië', ['Staten van Brazilië en hun hoofdsteden', '{n} kent staten van Brazilië en hun hoofdsteden.', 'Jij kent staten van Brazilië en hun hoofdsteden.'], ['Steden in Brazilië en hun staat', '{n} weet in welke staat steden van Brazilië liggen.', 'Jij weet in welke staat steden van Brazilië liggen.']]
}, SPAANST = ['Spaanse woorden', ['Dieren in het Spaans', '{n} kent de dieren in het Spaans.', 'Jij kent de dieren in het Spaans.'], ['Eten en natuur in het Spaans', '{n} kent eten en natuur in het Spaans.', 'Jij kent eten en natuur in het Spaans.'], ['Dingen in het Spaans', '{n} weet hoe veel dingen in het Spaans heten.', 'Jij weet hoe veel dingen in het Spaans heten.'], ['Gewone Spaanse woorden', '{n} kent gewone Spaanse woorden.', 'Jij kent gewone Spaanse woorden.'], ['Meer gewone Spaanse woorden', '{n} kent nog meer Spaanse woorden.', 'Jij kent nog meer Spaanse woorden.'], ['Spaanse woorden die je foppen', '{n} laat zich niet foppen door Spaanse woorden.', 'Jij laat je niet foppen door Spaanse woorden.'], ['Moeilijke Spaanse woorden', '{n} kent moeilijke Spaanse woorden.', 'Jij kent moeilijke Spaanse woorden.']],
  ENGELST = [['Gewone Engelse woorden', '{n} kent gewone Engelse woorden.', 'Jij kent gewone Engelse woorden.'], ['Meer gewone Engelse woorden', '{n} kent nog meer Engelse woorden.', 'Jij kent nog meer Engelse woorden.']];
if (TALENAAN) {
  [STREEKT, SPAANST, ENGELST].forEach(l => zinnenIn(l));
  // Vraag de inhoud van een andere taal op dan die van nu. De items hangen af van de taal: Brits heeft een paar eigen woorden
  const in1 = (taal, f) => { const oud = TAAL; TAAL = taal; try { return f(); } finally { TAAL = oud; } }, per = (V, f) => { const m = {}; return () => { const k = V.taal.indexOf(TAAL) >= 0 ? TAAL : V.taal.split(' ')[0]; return m[k] || (m[k] = in1(k, f)); }; };
  const stap = (id, s, items, T) => ({ id, bij: s.bij, lvl: s.lvl, get items() { return items(); }, get t() { return T()[0]; }, get zin() { return T()[1]; }, get zinz() { return T()[2]; } });
  const bijv = (v, nl, taal, x) => LEER[v] = Object.assign({}, LEER[nl], { taal, stap: [] }, x), EN = 'en-US en-GB', blok3 = (a, b, c) => () => R(4, 32, 28, 36, '#f2b134', 7) + R(36, 24, 28, 36, '#8bc34a', 7) + R(68, 34, 28, 36, '#ff9cc0', 7) + tx(a, 18, 60, 30, K) + tx(b, 50, 52, 30, K) + tx(c, 82, 62, 30, K), ballon = t => () => P('M10 18 H90 V66 H48 L30 84 V66 H10Z', '#fff') + tx(t, 50, 52, 26, '#a8323a');
  [['readen', EN, blok3('c', 'a', 't')], ['readpt', 'pt-BR', blok3('s', 'o', 'l')]].forEach(([v, taal, beeld]) => { const V = bijv(v, 'readnl', taal, { beeld, lees: it => in1(V.taal.indexOf(TAAL) >= 0 ? TAAL : V.taal.split(' ')[0], () => plaatNaam(it)) }); LEER.readnl.stap.forEach((s, i) => V.stap.push(stap(v + (i + 1), s, per(V, () => inh('lees')[i].split(' ')), () => [s.t, s.zin, s.zinz]))); });
  // Eerst de delen van het land met hun hoofdstad, dan steden. Een lange lijst wordt twee diploma's
  [['placesus', 'en-US'], ['placesgb', 'en-GB'], ['placesbr', 'pt-BR']].forEach(([v, taal]) => {
    const Q = in1(taal, () => inh('regio')), pre = v.slice(-2), T = STREEKT[v], hoofd = Object.keys(Q.r).filter(c => Q.r[c][1]).map(c => pre + '-' + c), plaats = omDeBeurt(Q.plaats, p => p[1]).map(p => pre + ':' + p[0]), V = bijv(v, 'placesnl', taal, { hoofd, plaats, lees: it => it[2] === ':' ? it.slice(3) : (Q.r[it.slice(3)] || [''])[0] }); Object.defineProperty(V, 'naam', { get: () => T[0], enumerable: true });
    [hoofd, plaats].forEach((l, k) => { const n = l.length > 30 ? 2 : 1, h = Math.ceil(l.length / n); range(n).forEach(i => { const deel = l.slice(i * h, i * h + h), nr = n > 1 ? ` (${i + 1})` : ''; V.stap.push(stap(v + (V.stap.length + 1), { bij: [0], lvl: 0 }, () => deel, () => [T[k + 1][0] + nr, T[k + 1][1], T[k + 1][2]])); }); });
  });
  // Vreemde woorden: het onderdeel is het woord in die taal, zonder lidwoord. De stappen zijn dezelfde als bij Engels
  [['wordses', EN, '¡Hola!'], ['wordsenpt', 'pt-BR', 'Hello']].forEach(([v, taal, hoi]) => {
    const V = bijv(v, 'wordsen', taal, { beeld: ballon(hoi), lees: it => it }), E2 = LEER.wordsen.stap, pt = v === 'wordsenpt'; if (!pt) Object.defineProperty(V, 'naam', { get: () => SPAANST[0], enumerable: true });
    const I = per(V, () => { const T = vreemdT(), p = T.plaat, pl = l => l.map(w => p[ENGN[w]]).filter(Boolean), a = pl(ENGA), b = pl(ENGE), g = T.gewoon.map(q => q[1]), z = T.moeilijk.map(q => q[0]), h = Math.ceil(g.length / 2), m = Math.ceil(z.length / 2); return [a, b, Object.keys(p).map(k => p[k]).filter(w => a.concat(b).indexOf(w) < 0), g.slice(0, h), g.slice(h), z.slice(0, m), z.slice(m)].map(l => l.filter((w, i) => l.indexOf(w) === i)); });
    E2.forEach((s, i) => V.stap.push(stap(v + (i + 1), s, () => I()[i], () => !pt ? SPAANST[i + 1] : i === 3 || i === 4 ? ENGELST[i - 3] : [s.t, s.zin, s.zinz])));
  });
  // Spelling: één diploma per soort woorden in de krant. De naam van een soort staat in de inhoud, in de taal van de woorden
  [['spellen', EN, 'ee'], ['spellpt', 'pt-BR', 'ão']].forEach(([v, taal, l]) => {
    const V = bijv(v, 'spellnl', taal, { beeld: () => R(10, 12, 80, 76, '#fff', 6) + tx(l, 50, 54, 40, '#5b4a9c') + line('M20 66 H80 M20 78 H62', 5, '#c9b78b') }), Q = in1(taal.split(' ')[0], () => inh('krant'));
    Object.keys(Q.soort).forEach((s, i) => { const naam = per(V, () => inh('krant').soort[s].naam); V.stap.push(stap(v + (i + 1), { bij: range(6).filter(L => Q.niveau[L][s]) }, per(V, () => [].concat(...range(6).map(L => krantVragen(L).filter(q => q.soort === s).map(q => q.id)))), () => [hoofdL(naam()), vt`{n} schrijft deze woorden goed: ${naam()}.`, vt`Jij schrijft deze woorden goed: ${naam()}.`])); });
  });
}
