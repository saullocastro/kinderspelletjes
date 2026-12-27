// ---------- Een spel dat nog niet af is ----------
// Lange spellen bewaren na elke zet hoe ver je bent. Wie het spel weer opent, kiest: verder spelen of een nieuw spel.
// S.bew = { 'Schaken|2|0|': { t: tijd, v: stand } }: spel, leeftijd, moeilijkheid en wat het spel zelf nog apart wil houden (met z'n tweeën, de taal).
const BEWMAX = 40, BEWLANG = 12000, BEWALLES = 60000; // hoeveel spellen per kind, en hoeveel tekens
const BEWSPEL = ['Schaken', 'Go', 'Dammen', 'Mancala', 'Omdraaien', 'Gazellesprong', 'Uitparkeren', 'Sudoku', 'Schuifpuzzel', 'Woordzoeker', 'Bijenveld', 'Springstenen', 'Japanse puzzel', 'Kruiswoord', 'Kruiswoordjes', 'Woordenbos', 'Letterwoorden', 'Legpuzzel', 'Wiebelpad', 'Tekenwiebel', 'Bessenrobot', 'Kleuren'];
// Levels die zo kort zijn dat opnieuw beginnen minder moeite is dan de vraag
const BEWKORT = { Legpuzzel: [0, 1], Schuifpuzzel: [0], Springstenen: [0], Bijenveld: [0] }, bewKort = (G, lvl) => (BEWKORT[G.name] || []).indexOf(lvl) >= 0;
const BEWPL = { verder: svg(C(50, 50, 44, '#4c8a2e') + P('M38 26 L76 50 L38 74Z', '#fff'), 100, 100), nieuw: svg(C(50, 50, 44, '#e08a1e') + line('M50 28 V72 M28 50 H72', 12, '#fff'), 100, 100) };
const bewSleutel = (api, deel) => [api.G.name, api.age, api.d, deel || ''].join('|');
// In de dagtraining, bij het feest en in een les begint een spel altijd vooraan
const bewMag = api => !DT && !api.G.feest && !api.G.vrij && !api.proef && !bewKort(api.G, api.lvl); // proef: een test zette zelf een stand neer
const bewGoed = k => { const q = k.split('|'); return q.length === 4 && BEWSPEL.indexOf(q[0]) >= 0 && /^[0-4]$/.test(q[1]) && /^[0-2]$/.test(q[2]) && (!q[3] || q[3] === 'samen' || heeftTaal(q[3])); };
elkKind(S => {
  if (S.bew === undefined) return; const o = isObj(S.bew) ? S.bew : {}, l = Object.keys(o).filter(k => bewGoed(k) && isObj(o[k]) && Number.isFinite(o[k].t) && isObj(o[k].v) && JSON.stringify(o[k].v).length <= BEWLANG);
  l.forEach(k => { o[k].t = Math.min(o[k].t, Date.now()); }); l.sort((a, b) => o[b].t - o[a].t); let n = 0; S.bew = {}; l.slice(0, BEWMAX).forEach(k => { n += JSON.stringify(o[k]).length + k.length; if (n <= BEWALLES) S.bew[k] = o[k]; }); if (!Object.keys(S.bew).length) delete S.bew;
});
// Hulpjes voor lees(): een heel getal van 0 tot en met max, een tekst van precies n tekens, en een kort merk waaraan je ziet dat iets nog precies hetzelfde is
const bewTal = (v, max) => Number.isInteger(v) && v >= 0 && v <= max, bewTekst = (v, n, re) => typeof v === 'string' && v.length === n && re.test(v), bewMerk = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
// v = een klein voorwerp waarmee het spel zichzelf weer kan opbouwen, of null: dan is er niets te bewaren (een ouder spel dat er nog ligt, blijft liggen)
function bewaar(api, deel, v) {
  if (!bewMag(api) || !api.ok()) return; const k = bewSleutel(api, deel), b = S.bew || {}; if (v === null) { if (!b[k] || api.bew !== k) return; delete b[k]; } else { if (JSON.stringify(v).length > BEWLANG) return; b[k] = { t: Math.max(Date.now(), ...Object.keys(b).map(q => b[q].t + 1)), v }; api.bew = k; }
  const l = Object.keys(b).sort((x, y) => b[y].t - b[x].t); let n = 0; l.forEach((q, i) => { n += JSON.stringify(b[q]).length + q.length; if (i >= BEWMAX || n > BEWALLES) delete b[q]; }); if (Object.keys(b).length) S.bew = b; else delete S.bew; bewSchrijf();
}
// Zonder melding als het niet lukt: de tablet zegt dat al bij de sterren, en een melding na elke zet stoort
const bewSchrijf = () => { samen(); schrijfS(); };
// Het spel is uit: het hoeft niet meer bewaard te blijven. api.win() doet dit zelf
const bewKlaar = api => { if (api.bew && S.bew) { delete S.bew[api.bew]; if (!Object.keys(S.bew).length) delete S.bew; } api.bew = ''; };
// Verloren, gelijkspel of met z'n tweeën uit: meteen weg. Anders kan wie snel naar huis gaat de laatste zet overdoen
const bewWeg = api => { if (api.bew) { bewKlaar(api); bewSchrijf(); } };
// Welk spel van deze naam ligt er nog? Het nieuwste, met zijn moeilijkheid. Een kleurplaat die helemaal vol is (af) telt niet mee. Een woordspel telt alleen in zijn eigen taal
const bewNieuwst = (naam, age) => { const b = S.bew || {}, l = Object.keys(b).filter(k => { const deel = k.split('|')[3]; return k.indexOf(naam + '|' + age + '|') === 0 && !b[k].v.af && (!heeftTaal(deel) || deel === TAAL); }).sort((x, y) => b[y].t - b[x].t); return l.length ? +l[0].split('|')[2] : -1; };
// Ligt er een spel, dan vragen we het. lees(v) kijkt het na en geeft terug wat start() nodig heeft; klopt er iets niet, dan is er geen spel.
// start(null) begint een nieuw spel. Het oude blijft liggen tot de eerste zet, dus een verkeerde tik kost niets.
// bij = wat er klein onder Verder spelen staat, nieuw = een andere tekst voor Nieuw spel
function bewVraag(api, deel, lees, start, bij, nieuw, vraag) {
  const k = bewSleutel(api, deel), e = bewMag(api) && S.bew && S.bew[k]; let g = null; if (e) { try { g = lees(e.v) || null; } catch (z) { } if (!g) { delete S.bew[k]; if (!Object.keys(S.bew).length) delete S.bew; save(); } }
  if (!g) return start(null); const t = vraag || vt('Je was nog niet klaar met dit spel. Wil je verder spelen?'); api.say = bij ? t + ' ' + bij + '.' : t; api.kort = '';
  menuK(api, t, [[vt('Verder spelen') + (bij ? `<small>${bij}</small>` : ''), () => { api.bew = k; start(g); const w = vt('We gaan verder waar je was gebleven.'); zeg(w); }, 'verder', BEWPL.verder], [nieuw || vt('Nieuw spel'), () => { start(null); zeg(metNaam(api.say)); }, 'nieuw', BEWPL.nieuw]]);
}
// Een spel met een lijst puzzels. bewBij: de puzzel waar het kind nog mee bezig is. Wie die in de lijst kiest, gaat gewoon verder
const bewBij = (api, lees) => { const e = bewMag(api) && S.bew && S.bew[bewSleutel(api, '')]; try { return e && lees(e.v) || null; } catch (z) { return null; } };
function bewVan(api, lees, i) {
  const g = bewBij(api, lees); if (!g || g.i !== i) return null; api.bew = bewSleutel(api, ''); zeg(vt('We gaan verder waar je was gebleven.')); return g;
}
// Hetzelfde voor een spel dat meteen begint, zonder keuzes vooraf: maak(null of het oude spel) geeft { size, ... } terug
function bewSpel(api, deel, lees, maak) {
  let nu = null; bewVraag(api, deel, lees, g => { nu = maak(g); }); return { size: () => nu && nu.size && nu.size(), end: () => nu && nu.end && nu.end(), graad: () => nu && nu.graad && nu.graad(), terug: () => !!(nu && nu.terug) && nu.terug() };
}
// Voor een spel dat eerst vraagt hoe je wilt spelen. delen = { '': 'Tegen de Wiebel', samen: 'Met z’n tweeën' }: van elk kan er een spel liggen.
// We vragen eerst naar het nieuwste. Bij Nieuw spel volgt menu(kies), en ligt er dan van die keuze ook nog een spel, dan vragen we dat ook.
function bewKies(api, delen, lees, start, menu) {
  const b = bewMag(api) && S.bew || {}, t = d => b[bewSleutel(api, d)], l = Object.keys(delen).filter(t).sort((x, y) => t(y).t - t(x).t), vraag = (d, f) => bewVraag(api, d, v => lees(d, v), f, delen[d]);
  if (!l.length) return menu(d => start(d, null)); vraag(l[0], g => g ? start(l[0], g) : menu(d => d === l[0] ? start(d, null) : vraag(d, q => start(d, q))));
}
