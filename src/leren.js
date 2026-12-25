// ---------- Leren: wat een kind al kan, diploma's en badges ----------
// Een spel meldt per vraag alleen het eerste antwoord: leer(api, 'times', '7x8', true). Spellen met quiz() of kies() geven
// bij de vraag leer: ['times', '7x8'] mee; dan gaat het vanzelf. Met leerKies() kiest een spel wat er aan de beurt komt.
// Er telt geen tijd en geen aantal spelletjes: alleen of een kind het op verschillende dagen meteen goed heeft.
// De namen van vaardigheden, stappen en badges zijn sleutels in de opslag en veranderen nooit.
//
// S.leer = { i: { times: { '7x8': getal } }, d: { times1: dag }, b: { comeback: dag }, t: { times1: blaadjes 0-10 },
//            p: { times1: dag van de eerste gelukte proef }, v: { times1: dag van de laatste proef }, s: [spellen, tot de badge Ontdekker],
//            o: { times1: [dag, '110', ...de vragen] } een proef waar het kind vandaag mee begon, met de eerste antwoorden tot nu toe }
// Een datum in de toekomst (de klok van het apparaat stond verkeerd) telt nergens mee, maar wordt ook niet weggegooid.
// Eén getal per onderdeel: dag * 1024 + k * 128 + h. De dag telt vanaf 1 januari 2026. k = op hoeveel dagen goed (een fout halveert),
// h = de laatste zes antwoorden als bits, met een 1 ervoor. Welke vaardigheden er zijn, staat in leerstof.js.

// Nakijken bij het laden, ook voor de andere kinderen in S.prof. Gebruikt niets van buiten, want app.js roept hem al aan voordat dit bestand aan de beurt is.
function leerSchoon(o) {
  const isO = v => !!v && typeof v === 'object' && !Array.isArray(v), L = o.leer, uit = { i: {}, d: {}, b: {}, t: {}, p: {}, v: {}, s: [] }, id = /^[a-z][a-z0-9]{1,13}$/, heel = (v, max) => Number.isInteger(v) && v >= 0 && v <= max; if (L === undefined) return o;
  if (!isO(L)) { delete o.leer; return o; } let n = 0;
  if (isO(L.i)) Object.keys(L.i).filter(k => id.test(k) && isO(L.i[k])).slice(0, 40).forEach(k => { const r = {}; Object.keys(L.i[k]).forEach(q => { if (n < 3200 && q.length > 0 && q.length < 31 && !/["\\<>&]/.test(q) && q !== '__proto__' && heel(L.i[k][q], 16777215) && (L.i[k][q] & 127) > 1) { r[q] = L.i[k][q]; n++; } }); if (Object.keys(r).length) uit.i[k] = r; });
  if (Array.isArray(L.s)) uit.s = L.s.filter((q, i) => typeof q === 'string' && q.length > 0 && q.length < 31 && L.s.indexOf(q) === i).slice(0, 8);
  [['d', 16383], ['b', 16383], ['t', 10], ['p', 16383], ['v', 16383]].forEach(w => { if (isO(L[w[0]])) Object.keys(L[w[0]]).filter(k => id.test(k) && heel(L[w[0]][k], w[1])).slice(0, 300).forEach(k => { uit[w[0]][k] = L[w[0]][k]; }); });
  if (isO(L.o)) Object.keys(L.o).slice(0, 5).forEach(k => { const w = L.o[k]; if (id.test(k) && Array.isArray(w) && w.length > 2 && w.length < 23 && heel(w[0], 16383) && typeof w[1] === 'string' && /^k?[01]{0,20}$/.test(w[1]) && w[1].replace('k', '').length <= w.length - 2 && w.slice(2).every(q => typeof q === 'string' && q.length > 0 && q.length < 31 && !/["\\<>&]/.test(q))) (uit.o = uit.o || {})[k] = w.slice(); });
  if (Object.keys(uit).some(k => Object.keys(uit[k]).length)) o.leer = uit; else delete o.leer; return o;
}
let leerDag = () => { const d = new Date(); return Math.max(0, Math.min(16383, Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) - 20454)); };
const leerWees = () => { if (!S.leer) S.leer = { i: {}, d: {}, b: {}, t: {}, p: {}, v: {}, s: [] }; return S.leer; };
const leerUit = v => ({ d: v >> 10, k: v >> 7 & 7, h: v & 127 }), leerIn = o => o.d * 1024 + o.k * 128 + o.h;
const leerVan = (v, it) => { const q = S.leer && S.leer.i[v], w = q && Object.prototype.hasOwnProperty.call(q, it) ? q[it] : 0; return w ? leerUit(w) : null; };
// De laatste antwoorden, nieuwste eerst: [1, 1, 0]
const leerRij = o => { const r = []; for (let h = o.h; h > 1; h >>= 1) r.push(h & 1); return r; };
// Twee vensters bewaarden allebei iets van hetzelfde kind: van elk onderdeel telt het nieuwste antwoord, en wat verdiend is blijft
function leerSamen(w, z) {
  const O = v => v || {}, bij = (a, b, f) => { const r = Object.assign({}, O(a)); Object.keys(O(b)).forEach(k => { r[k] = r[k] === undefined ? b[k] : f(r[k], b[k]); }); return r; }, nu = leerDag(), nieuwst = m => (a, b) => (a >= (nu + 1) * m) !== (b >= (nu + 1) * m) ? Math.min(a, b) : Math.max(a, b), r = { i: bij(w.i, z.i, (a, b) => bij(a, b, nieuwst(1024))), d: bij(w.d, z.d, Math.min), b: bij(w.b, z.b, Math.min), t: bij(w.t, z.t, Math.max), p: bij(w.p, z.p, Math.min), v: bij(w.v, z.v, nieuwst(1)) };
  if (w.o || z.o) { r.o = bij(w.o, z.o, (a, b) => (a[0] - b[0] || a[1].length - b[1].length) < 0 ? b : a); Object.keys(r.o).forEach(k => { if (r.v[k] === r.o[k][0]) delete r.o[k]; }); }
  Object.keys(r.p).forEach(k => { if (r.d[k] !== undefined) delete r.p[k]; }); if (w.s || z.s) r.s = (w.s || []).concat((z.s || []).filter(n => (w.s || []).indexOf(n) < 0)).slice(0, 8); return leerSchoon({ leer: r }).leer;
}
// Kent het kind dit? Een feit (7 x 8): op genoeg verschillende dagen goed, de laatste keer goed, en hoogstens één fout bij de laatste vier.
// Ging het kort geleden vaker mis, dan is er één dag meer nodig: zo telt geluk met raden niet mee.
// Een soort vraag (kwart voor): op genoeg dagen goed, en bij de laatste zes hoogstens één fout.
const leerKent = (v, o) => {
  if (!o || !(o.h & 1)) return false; const r = leerRij(o), mis = l => l.filter(b => !b).length, V = LEER[v];
  return V.soort ? o.k >= V.dagen && r.length > 4 && mis(r) < (V.streng ? 1 : 2) : o.k >= V.dagen + (mis(r) > 1 ? 1 : 0) && mis(r.slice(0, 4)) < 2;
};
const kentIt = (v, it) => leerKent(v, leerVan(v, it));
const leerMoeilijk = o => !!o && leerRij(o).slice(0, 3).indexOf(0) >= 0, lastigIt = (v, it) => leerMoeilijk(leerVan(v, it));
// Een deel telt ook al: zo groeien de blaadjes meteen, ook bij een kind dat meer tijd nodig heeft
const leerDeel = (v, o) => !o ? 0 : leerKent(v, o) ? 1 : Math.min(.8, (o.k + (o.k && o.h & 1 ? .5 : 0)) / (LEER[v].dagen + 1));
const leerStap = id => { for (const v in LEER) for (const s of LEER[v].stap) if (s.id === id) return { v, s, V: LEER[v] }; return null; };

// ---------- Bijhouden ----------
// Het eerste antwoord op een vraag. api mag null zijn. Het eerste goede antwoord van een nieuwe dag telt voor k; een fout halveert k.
// Bij een soort vraag gaat er pas iets af na twee fouten achter elkaar, want zo'n vraag komt vaak meer keren per dag.
function leer(api, v, it, goed) {
  const V = LEER[v]; if (!V) return; it = String(it); const L = leerWees(), nu = leerDag(), q = L.i[v] = L.i[v] || {}, oud = leerVan(v, it), o = oud || { d: -1, k: 0, h: 1 }, had = leerKent(v, oud);
  if (goed) { if (o.k && oud && nu - oud.d >= 14) leerBadge('memory'); if (o.k === 0 || o.d !== nu) o.k = Math.min(7, o.k + 1); } else if (!V.soort) o.k >>= 1; else if (o.h > 1 && !(o.h & 1)) o.k = Math.max(0, o.k - 1);
  o.d = goed || !V.soort || o.d === nu ? nu : Math.max(0, nu - 1); o.h = o.h << 1 | (goed ? 1 : 0); if (o.h > 127) o.h = o.h & 63 | 64; q[it] = leerIn(o);
  if (api) { (api.leera = api.leera || []).push([v, it, goed ? 1 : 0]); leerGezien(api, v, it); }
  if (goed && !had && leerKent(v, o) && leerRij(o).filter(b => !b).length > (V.soort ? 0 : 1)) leerBadge('comeback', v === 'times' ? vt`${V.lees(it)} was eerst lastig, en nu ken je hem!` : ''); save();
}
// Een nieuwe badge wacht op het eerstvolgende eindscherm. Zo stoort hij nooit tijdens een spel.
let NIEUWB = [];
function leerBadge(b, uit) { const L = leerWees(); if (L.b[b] !== undefined) return false; L.b[b] = leerDag(); NIEUWB.push({ b, wie: S.naam, uit: uit || BADGE[b].uit }); return true; }
// Voor quiz(), kies() en andere spellen: meldt alleen het eerste antwoord op een vraag met leer: [vaardigheid, onderdeel].
// Met rij: [vragen, nummer] komt een fout later in hetzelfde spel nog eens terug. Horen die vragen bij een andere vaardigheid, dan staat die erachter.
function leerEen(api, m) { let al = !m.leer; return ok => { if (al) return; al = true; leer(api, m.leer[0], m.leer[1], ok); if (api.leerm) api.leerm(m.leer[1], ok); if (!ok && m.rij && !api.proef) leerTerug(m.rij[2] || m.leer[0], m.rij[0], m.rij[1]); }; }
// Hoe ver is een stap? ken = aantal dat het kind kent, klaar = het mag de proef doen (of krijgt het diploma)
function leerStand(id) {
  const { s, V, v } = leerStap(id), l = s.items.map(it => leerVan(v, it)), n = l.length, gezien = l.filter(Boolean), ken = l.filter(o => leerKent(v, o)).length, vol = ken >= Math.ceil(n * .9);
  // Wie het al lang kan, hoeft niet alles twee keer te laten zien: de helft gezien, op twee dagen, en alles meteen goed. De proef doet de rest.
  const snel = !V.soort && !!(V.proef || V.doe) && n > 19 && gezien.length * 2 >= n && gezien.every(o => leerRij(o).indexOf(0) < 0) && gezien.some(o => o.d !== gezien[0].d);
  return { n, ken, gezien: gezien.length, klaar: vol || snel, blad: vol ? 10 : Math.min(9, Math.floor(l.reduce((a, o) => a + leerDeel(v, o), 0) * 10 / n)) };
}
const leerHeeft = id => !!S.leer && S.leer.d[id] !== undefined;
// Welke stappen zijn er nog? Bouwen ze op elkaar, dan alleen wat na het hoogste diploma komt.
const leerOpen = v => { const l = LEER[v].stap, h = LEER[v].op ? l.reduce((a, s, i) => leerHeeft(s.id) ? i : a, -1) : -1; return l.filter((s, i) => i > h && !leerHeeft(s.id)); };
// De stap waar het kind nu aan werkt: de eerste open stap waar het iets van gezien heeft
const leerNu = v => { const l = leerOpen(v); return l.find(s => leerStand(s.id).gezien) || l[0]; };

// ---------- Kiezen wat er aan de beurt komt ----------
// l: de onderdelen, in de volgorde waarin je ze leert. Hoogstens een derde is lastig, en er komt pas veel nieuws bij als er weinig
// lastigs openstaat. Zo leert een kind steeds een klein groepje goed, in plaats van alles half. Is er te weinig keus, dan komt iets twee keer.
// Wat kwam er in de vorige twee spellen voorbij? Hoogstens een derde komt meteen terug, en niets staat in drie spellen achter elkaar,
// ook niet als het lastig blijft. Is er te weinig keus, dan mag het toch. Dit wordt niet bewaard: na het opstarten telt de laatste dag
// als vorig spel, en slaat iets wat gisteren voor de tweede keer misging één keer over.
const GEHAD = {};
function leerGezien(api, v, it) { const k = S.naam + '|' + v, q = GEHAD[k] = GEHAD[k] || []; if (!q.length || q[0].api !== api) { q.unshift({ api, l: [] }); q.length = Math.min(q.length, 2); } q[0].l.push(it); }
function leerVorig(v, l) {
  const q = GEHAD[S.naam + '|' + v] || [], d = l.map(it => leerVan(v, it)).filter(Boolean).reduce((a, o) => Math.max(a, o.d), -1), een = q.length ? q[0].l : l.filter(it => { const o = leerVan(v, it); return o && o.d === d; });
  return { een: it => een.indexOf(it) >= 0, twee: it => een.indexOf(it) >= 0 && (q.length > 1 ? q[1].l.indexOf(it) >= 0 : !q.length && leerDag() - d < 2 && leerRij(leerVan(v, it) || { h: 1 }).slice(0, 2).join('') === '00') };
}
function leerKies(v, l, n) {
  const nu = leerDag(), W = [0, 1, 3, 7, 16, 35, 60, 90], bak = { lastig: [], toe: [], bezig: [], nieuw: [], straks: [], rust: [] }, bij = it => l.indexOf(it) + rnd(5), H = leerVorig(v, l);
  shuf(l).forEach(it => { const o = leerVan(v, it), oud = o ? Math.abs(nu - o.d) : 0, k = !o ? 'nieuw' : leerKent(v, o) ? (oud >= W[o.k] ? 'toe' : 'rust') : leerMoeilijk(o) ? 'lastig' : oud ? 'bezig' : 'straks'; bak[k].push([it, k === 'lastig' ? bij(it) + (H.een(it) ? 6 : 0) : k === 'toe' ? -oud / W[o.k] : k === 'rust' ? Math.random() : (k === 'bezig' && oud === 0 ? 99 : 0) + bij(it)]); });
  // Lastig, bezig en nieuw: ongeveer in de leervolgorde. Wat het kind al kent: wat het langst op zich laat wachten eerst.
  Object.keys(bak).forEach(k => bak[k].sort((a, b) => a[1] - b[1]));
  const uit = [], derde = Math.max(1, Math.floor(n / 3)), open = bak.lastig.length; let weer = 0, ruim = 0;
  const pak = (k, m) => { for (let i = 0; i < bak[k].length && m > 0 && uit.length < n;) { const it = bak[k][i][0], een = H.een(it); if (een && (ruim < 1 && weer >= derde || ruim < 2 && H.twee(it))) { i++; continue; } bak[k].splice(i, 1); if (een) weer++; uit.push([it, k === 'lastig']); m--; } };
  pak('lastig', derde); pak('bezig', Math.ceil(n * .4)); pak('nieuw', Math.max(1, Math.ceil(n / 2) - Math.floor(open / 2))); pak('toe', derde); // Gaat alles goed, dan liever iets nieuws dan iets wat vandaag al goed ging
  // De rest: eerst wat niet net langskwam, dan nog eens iets wat het kind al kent. Pas daarna meer dan een derde lastigs.
  const vul = (r, l) => { ruim = r; l.forEach(k => pak(k, n)); }, alle = ['rust', 'toe', 'bezig'].concat(open < derde ? ['nieuw', 'straks', 'lastig'] : ['straks', 'lastig', 'nieuw']);
  vul(0, alle.slice(0, open < derde ? 5 : 4)); vul(1, ['rust', 'toe']); vul(0, alle); vul(1, alle); vul(2, alle);
  for (let i = 0; uit.length < n && uit.length; i++) uit.push(uit[i]);
  return leerRijg(uit);
}
// Iets dat net misging, komt een paar vragen later nog eens, op de plek van iets dat het kind al kent. rij = de vragen, q = welke vraag dit was.
function leerTerug(v, rij, q) {
  for (let j = q + 3; j < rij.length; j++) if (rij[j] !== rij[q] && rij[j - 1] !== rij[q] && rij[j + 1] !== rij[q] && kentIt(v, rij[j])) { rij[j] = rij[q]; return; }
}
function leerRijg(uit) {
  let best = null, punten = 1e9; for (let t = 0; t < 40 && punten; t++) { const r = shuf(uit); let p = (r[0][1] ? 2 : 0) + (r[r.length - 1][1] ? 1 : 0); r.forEach((q, i) => { if (i && q[0] === r[i - 1][0]) p += 9; if (i > 1 && q[0] === r[i - 2][0]) p += 3; if (i && q[1] && r[i - 1][1]) p += 2; }); if (p < punten) { best = r; punten = p; } }
  return best ? best.map(q => q[0]) : [];
}
// Een vaste mengeling, zoals één tafel van tien sommen: wat het kind al goed kent, maakt soms plaats voor iets dat nog lastig is.
// Met vak = 1 houdt de lijst zijn volgorde.
function leerWissel(v, l, vak) {
  const lastig = shuf(l.filter((it, i) => l.indexOf(it) === i && lastigIt(v, it))).slice(0, 2), ken = shuf(range(l.length).filter(i => kentIt(v, l[i]))).slice(0, lastig.length);
  const uit = l.map((it, i) => { const k = ken.indexOf(i); return k < 0 ? [it, lastig.indexOf(it) >= 0] : [lastig[k], true]; }); return vak ? uit.map(q => q[0]) : leerRijg(uit);
}
// Voor vragen die een spel zelf bedenkt: maak() geeft een vraag, it(vraag) zegt welk onderdeel dat is. Lastige onderdelen komen vaker.
function leerTrek(v, maak, it) { const x = maak(); if (Math.random() < .4) for (let i = 0; i < 12; i++) { const y = maak(); if (lastigIt(v, it(y))) return y; } return x; }
// Een stapel kaartjes: gewoon geschud, maar met hoogstens een derde lastige erbij. it(kaartje) = [vaardigheid, onderdeel] of niets.
// Bij kaartjes zegt het kind zelf of het goed was. Daarom kiezen ze wel wat er terugkomt, maar tellen ze niet mee voor een diploma.
function leerVoor(l, it, n) {
  const id = x => { const q = it(x); return q ? q.join('|') : ''; }, s = shuf(l), v = 'kaartjes ' + (id(s[0]) ? it(s[0])[0] : ''), q = GEHAD[S.naam + '|' + v] || [], een = x => !!q[0] && q[0].l.indexOf(id(x)) >= 0, twee = x => een(x) && !!q[1] && q[1].l.indexOf(id(x)) >= 0, derde = Math.floor(n / 3);
  const las = s.filter(x => id(x) && !twee(x) && lastigIt(...it(x))).sort((a, b) => een(a) - een(b)).slice(0, derde), rest = s.filter(x => las.indexOf(x) < 0), uit = shuf(las.concat(rest.filter(x => !id(x) || !een(x)), rest.filter(x => id(x) && een(x) && !twee(x)), rest.filter(x => id(x) && twee(x))).slice(0, n));
  const nr = {}; uit.forEach(x => { if (id(x)) leerGezien(nr, v, id(x)); }); return uit;
}

// ---------- Aan het eind van een spel ----------
// Werkt de blaadjes bij, geeft diploma's die vanzelf komen, en vertelt het eindscherm of er iets moois te laten zien is
let AANBOD = ''; // de proef hoogstens één keer per dag aanbieden; bij de diploma's staat hij altijd
function leerNa(api) {
  let uit = null; const L = leerWees(), G = api.G || {}, A = api.leera || [], bied = s => { const w = S.naam + leerDag(); if (AANBOD === w || api.proef || DT || !proefMag(s.id)) return false; AANBOD = w; return true; };
  if (api.duo) leerBadge('together'); if (!api.proef && G.name && !G.lijst) { if (api.d === 2 && !G.vrij) leerBadge('brave'); if (L.b.explorer === undefined && L.s.indexOf(G.name) < 0) { L.s.push(G.name); if (L.s.length > 7) { L.s = []; leerBadge('explorer'); } } }
  Object.keys(LEER).filter(v => A.some(q => q[0] === v)).forEach(v => {
    const V = LEER[v], open2 = leerOpen(v), mijn = A.filter(q => q[0] === v);
    V.stap.forEach(s => { const st = leerStand(s.id); if (st.blad > (L.t[s.id] || 0)) L.t[s.id] = st.blad; if (st.blad > 4) leerBadge('grower'); if (uit || open2.indexOf(s) < 0 || !st.klaar) return;
      if (!V.proef && !V.doe) { L.d[s.id] = leerDag(); L.t[s.id] = 10; uit = { t: vt('Je hebt een diploma!'), zeg: vt`Je hebt een diploma! ${leerTekst(s)}`, svg: diplomaKlein(s.id), knop: vt('Bekijk je diploma'), i: 'diploma', f: () => open(DIPLOMA(s.id)) }; } else if (bied(s)) uit = biedAan(s, V, vt`Je bent klaar voor de diplomaproef: ${klein1(s.t)}.`, vt('Je bent klaar voor de diplomaproef!')); });
    // Al eens gelukt op een andere dag, of alles in één keer goed: dan mag het kind het laten zien, ook zonder veel oefenen
    if (uit || !V.proef && !V.doe) return; const s = open2.map(q => [q, mijn.filter(a => q.items.indexOf(a[1]) >= 0).length]).sort((a, b) => b[1] - a[1])[0]; if (!s || s[1] < 5) return;
    if (halfWeg(s[0].id) && bied(s[0])) uit = biedAan(s[0], V, vt('Vandaag mag je de proef voor de tweede keer doen. Lukt hij weer? Dan is het diploma van jou!'), vt('Vandaag mag je de proef voor de tweede keer doen!'));
    else if (mijn.every(a => a[2]) && bied(s[0])) uit = biedAan(s[0], V, vt`Alles in één keer goed! Kun je dit al? Doe de diplomaproef: ${klein1(s[0].t)}.`, vt('Alles in één keer goed! Kun je dit al? Dan mag je de diplomaproef doen.')); });
  NIEUWB = NIEUWB.filter(b => b.wie === S.naam && L.b[b.b] !== undefined); if (!uit && !api.proef && NIEUWB.length) { const q = NIEUWB.shift(), B = BADGE[q.b]; uit = { t: vt`Nieuwe badge: ${B.t}! ${q.uit}`, zeg: vt`Je hebt een badge: ${B.t}! ${q.uit.replace(/ × /g, ` ${vt('keer')} `)}`, svg: badgeSvg(q.b) }; }
  save(); return uit;
}
const biedAan = (s, V, t, z) => ({ t, zeg: z, svg: lintje(V.kl, V.beeld()), knop: vt('Doe de proef'), i: 'diploma', f: () => open(PROEF(s.id)) });

// ---------- De diplomaproef ----------
// Tien vragen, zonder klok (bij spelling vijftien, want daar is vaak maar uit twee te kiezen). Er zijn twee wegen naar een diploma:
// - veel geoefend: het spel weet al dat het kind bijna alles kent, en acht keer meteen goed is genoeg;
// - Ik kan dit al!: zonder oefenen, maar dan negen keer meteen goed, op twee verschillende dagen.
// Elke proef mag één keer per dag, en er zijn hoogstens drie proeven op een dag. Lukt Ik kan dit al! niet, dan mag die proef na drie dagen weer,
// of zodra het kind genoeg heeft geoefend. Zo wordt niemand moe van een proef die niet lukt, en helpt gokken niet.
// proefOver: over hoeveel dagen mag het weer? 0 = nu
// Weggaan is niet hetzelfde als niet lukken: zolang de proef nog kan lukken, gaat het kind er later op de dag mee verder, met dezelfde vragen.
const proefOpen = id => { const w = S.leer && S.leer.o && S.leer.o[id], { s, V } = leerStap(id); return w && w[0] === leerDag() && w.length - 2 === (V.n || 10) && w.slice(2).every(q => s.items.indexOf(q) >= 0) ? { l: w.slice(2), a: w[1].replace('k', ''), k: w[1][0] === 'k' } : null; };
// Hoeveel proeven kwamen er vandaag al aan de beurt, op deze na?
const proefVol = id => { const L = S.leer, nu = leerDag(); return !!L && Object.keys(L.v).filter(k => L.v[k] === nu).concat(Object.keys(L.o || {}).filter(k => L.o[k][0] === nu)).filter((k, i, l) => k !== id && l.indexOf(k) === i).length > 2; };
const proefOver = id => { const L = S.leer, nu = leerDag(); if (!L || proefOpen(id)) return 0; const v = L.v[id] > nu ? undefined : L.v[id], d = v === undefined ? 0 : v + (L.p[id] === v || leerStand(id).klaar ? 1 : 3) - nu; return Math.max(0, Math.min(3, d), proefVol(id) ? 1 : 0); };
const proefMag = id => !proefOver(id), proefWeer = id => [vt('Je mag de proef nu doen.'), vt('Morgen mag je de proef weer doen.'), vt('Over twee dagen mag je de proef weer doen.'), vt('Over drie dagen mag je de proef weer doen.')][proefOver(id)];
// Was het kind klaar voor de proef toen het begon (k in o)? Dat blijft zo als het later verdergaat: een pauze maakt het nooit makkelijker of moeilijker.
const proefKlaar = id => { const o = proefOpen(id); return o ? o.k : leerStand(id).klaar; };
const proefEis = id => { const { V, s } = leerStap(id), n = V.n || 10; return n < 10 || s.items.length < 4 || !proefKlaar(id) ? n - 1 : n - 2; };
// Is de proef al één keer gelukt, op een andere dag?
const halfWeg = id => !!S.leer && S.leer.p[id] !== undefined && S.leer.p[id] !== leerDag();
const proefStand = id => ({ klaar: proefKlaar(id), half: halfWeg(id), eis: proefEis(id) });
const proefTelt = id => { const L = leerWees(); L.v[id] = leerDag(); if (L.o) { delete L.o[id]; if (!Object.keys(L.o).length) delete L.o; } save(); };
// Wat levert de proef op? stand = hoe het was voordat de proef begon
function proefUit(id, goed, stand) {
  const L = leerWees(); proefTelt(id); let r = 'nee';
  if (goed >= stand.eis) { if (stand.klaar || stand.half || leerHeeft(id)) { r = 'diploma'; if (!leerHeeft(id)) L.d[id] = leerDag(); L.t[id] = 10; delete L.p[id]; } else { r = 'half'; L.p[id] = leerDag(); } } save(); return r;
}
const isHalf = id => !!S.leer && S.leer.p[id] !== undefined || !!proefOpen(id), proefKnop = id => proefOpen(id) ? vt('Ga verder met de proef') : vt('Doe de proef');
// Eerst wat nog het minst zeker is, dan van alles wat. Zijn er minder onderdelen dan vragen, dan komt alles even vaak.
function proefVragen(id) {
  const { s, v, V } = leerStap(id), n = V.n || 10, zeker = it => { const o = leerVan(v, it); return !o ? 0 : leerRij(o).reduce((a, b) => a + b, 0) + o.k * 2 - (leerMoeilijk(o) ? 6 : 0); }, l = shuf(s.items).sort((a, b) => zeker(a) - zeker(b)), m = Math.round(n * .6), kies = l.slice(0, m).concat(shuf(l.slice(m))).slice(0, n);
  while (kies.length < n) kies.push(kies[kies.length - l.length]); return leerRijg(kies.map(it => [it, !kentIt(v, it)]));
}
const PROEF = id => ({ name: 'Diplomaproef', go: a => proef(a, id), say: '', vrij: 1, color: leerStap(id).V.kl });
function proef(api, id) {
  const { s, v, V } = leerStap(id), c = el('div', 'center pscherm', '', api.stage), n = V.n || 10, telw = { 8: vt('acht opdrachten'), 10: vt('tien vragen'), 15: vt('vijftien korte vragen') }[n], al = proefMag(id) && proefOpen(id), nog = al ? n - al.a.length : n; let goed = 0, klaarM = {}, geteld = false; const mis = [];
  el('div', 'groot lint', lintje(V.kl, V.beeld()), c); el('h2', '', s.t, c);
  if (!proefMag(id)) { const t = proefWeer(id); el('p', 'tip', t, c); api.say = t; knopI('big', 'lijst', vt('Mijn diploma’s'), c, () => { tick(); open(DIPLOMAS); }); return; }
  const stand = proefStand(id), { klaar, half } = stand, eerst = !klaar && !half;
  const kort = n === 8, verder = nog > 1 ? kort ? vt`Je was al begonnen. Er komen nog ${nog} opdrachten.` : vt`Je was al begonnen. Er komen nog ${nog} vragen.` : !nog ? vt('Je was al begonnen. Je hebt alles al gedaan.') : kort ? vt('Je was al begonnen. Er komt nog 1 opdracht.') : vt('Je was al begonnen. Er komt nog 1 vraag.');
  const uit = [al ? verder : vt`Je krijgt ${telw}. Neem rustig de tijd.`, eerst ? vt('Lukt het op twee verschillende dagen? Dan is het diploma van jou.') : half ? vt('Lukt het nog een keer? Dan is het diploma van jou.') : ''].filter(Boolean).join(' ');
  el('p', 'tip proefuit', uit, c); if (!klaar) tweeKeer(c, half ? 1 : 0); api.say = `${s.t}. ${uit}`;
  // De proef telt als proef van vandaag zodra hij niet meer kan lukken, of aan het eind. Tot dan staat bij o hoe ver het kind is.
  const telt = () => { geteld = true; proefTelt(id); };
  knopI('big', 'start', al ? vt('Ik ga verder') : vt('Ik begin'), c, () => {
    tick(); rust(); c.remove(); const alle = al ? al.l : proefVragen(id), l = alle.slice(n - nog); let a = al ? al.a : '';
    const bewaar = () => { const L = leerWees(), nu = leerDag(); L.o = L.o || {}; Object.keys(L.o).forEach(k => { if (L.o[k][0] !== nu) delete L.o[k]; }); L.o[id] = [nu, (klaar ? 'k' : '') + a].concat(alle); save(); };
    [...a].forEach((x, i) => { if (x === '1') goed++; else mis.push(alle[i]); }); bewaar();
    const a2 = Object.assign({}, api, { G: { say: '', name: '' }, proef: l, leerm: (it, ok) => { if (ok) goed++; else mis.push(it); a += ok ? 1 : 0; if (mis.length > n - stand.eis) telt(); else if (!geteld) bewaar(); }, win: () => { telt(); leerNa(a2); if (klaarM.end) klaarM.end(); klaarM = {}; api.stage.innerHTML = ''; uitslag(); } });
    if (s.lvl !== undefined) a2.lvl = a2.d = s.lvl;
    Object.defineProperty(a2, 'say', { get: () => api.say, set: t => { api.say = t; } });
    if (!nog) return a2.win();
    klaarM = (V.proef ? quiz(a2, nog, q => Object.assign(V.proef(l[q]), { leer: [v, l[q]] })) : V.doe(a2)) || {}; if (cur) { cur.size = () => klaarM.size && klaarM.size(); cur.end = () => klaarM.end && klaarM.end(); } zeg(api.say);
  });
  const uitslag = () => {
    const r = proefUit(id, goed, stand); if (r === 'nee') return bijna(); rust(700); if (r === 'diploma') return toonDiploma(api, id, 1); tada(); const e = el('div', 'center pscherm', '', api.stage), t = goed === n ? vt('Je had alles meteen goed!') : vt`Je had er ${goed} van de ${n} meteen goed.`, u = vt('Dit was de eerste keer. Doe de proef op een andere dag nog een keer. Lukt hij weer? Dan is het diploma van jou!');
    el('div', 'groot', wSvg(S.me.k, Object.assign({}, S.me, { zing: 1 })), e); el('h2', '', vt('Wat goed!'), e); tweeKeer(e, 1); el('p', 'tip proefuit', `${t} ${u}`, e); api.say = vt`Wat goed! ${t} ${u}`; zeg(api.say); knoppen(e);
  };
  const knoppen = e => { const b = el('div', 'acties', '', e), G = leerSpel(v, s); knopI('big', 'lijst', vt('Mijn diploma’s'), b, () => { tick(); open(DIPLOMAS); }); if (G) knopI('big b2', 'weer', vt('Nog even oefenen'), b, () => open(G)); };
  const bijna = () => {
    good(); const e = el('div', 'center pscherm', '', api.stage), laag = goed * 2 < n, kop = laag ? vt('Goed geprobeerd!') : vt('Je bent er bijna!'), t = laag ? vt('Dit is nog lastig, en dat geeft niets.') : vt`Je had er ${goed} van de ${n} meteen goed.`, w = mis.filter((x, i) => mis.indexOf(x) === i).slice(0, V.soort ? 3 : 5).map(k => V.soort ? V.lees(k) : `<span class="heel">${V.lees(k)}</span>`).join(V.soort ? '; ' : ', '), u = vt`Deze oefenen we nog even. ${proefWeer(id)}`;
    el('div', 'groot', wSvg(S.me.k, S.me), e); el('h2', '', kop, e); el('p', 'tip proefuit', t, e); el('p', 'proefrij' + (V.soort ? ' lang' : ''), w, e); el('p', 'tip proefuit', u, e); api.say = `${kop} ${t} ${u}`; zeg(api.say); knoppen(e);
  };
  return {};
}
// Twee rondjes: hoe vaak is de proef al gelukt?
const tweeKeer = (c, n) => { const d = el('div', 'tweek', [0, 1].map(i => `<i class="${i < n ? 'aan' : ''}">${i < n ? IC.star : ''}</i>`).join(''), c); d.setAttribute('role', 'img'); d.setAttribute('aria-label', n ? vt('Eén van de twee keer gelukt') : vt('Nog geen van de twee keer gelukt')); };
// Het spel bij een vaardigheid of stap, op een van de bladzijden van deze leeftijd
const leerSpel = (v, s) => { const n = (s && s.spel) || LEER[v].spel; return GAMES[S.lvl].concat(MEER[S.lvl]).find(g => g.name === n); };
// Hoort deze stap bij wat een kind van deze leeftijd in het spel tegenkomt? Zo ja, op welke stand (0, 1 of 2)?
const leerGraad = (v, s) => { const G = leerSpel(v, s); if (!G) return -1; return s.bij ? (G.L || [0, 1, 2]).findIndex(l => s.bij.indexOf(l) >= 0) : 0; };
// Open het spel op een stand waar deze stap geoefend wordt. De eigen keuze van het kind verandert daar niet door.
function leerOefen(v, s) { const G = leerSpel(v, s), g = leerGraad(v, s); if (!G) return; g >= 0 && s.bij && !s.bij.some(l => (G.L || [0, 1, 2])[moeite(G, S.lvl)] === l) ? open(G, g) : open(G); }

// ---------- Diploma's tekenen ----------
IC.diploma = svg(P('M34 56 L24 96 L42 86 L54 98 L58 60Z', '#e6483d') + P('M66 56 L78 96 L60 86 L48 98 L44 60Z', '#c2386b') + petals(50, 38, 24, 11, 10, '#f2b134') + C(50, 38, 24, '#fff6e0') + P(starPath(50, 39, 16, 7), '#e0583a'), 100, 100);
const lintG = (kl, beeld) => P('M30 62 L18 116 L38 104 L50 120 L56 66Z', '#e6483d') + P('M70 62 L82 116 L62 104 L50 120 L44 66Z', '#c2386b') + petals(50, 44, 34, 11, 14, '#f2b134') + C(50, 44, 35, kl) + C(50, 44, 30, '#fff6e0') + at(beeld, 29, 23, .42);
const lintje = (kl, beeld) => svg(lintG(kl, beeld), 100, 122);
const badgeSvg = b => svg(petals(50, 50, 38, 11, 12, BADGE[b].kl) + C(50, 50, 40, BADGE[b].kl) + C(50, 50, 34, BADGE[b].lucht || '#8fd0e0') + at(BADGE[b].beeld(), 26, 26, .48), 100, 100);
const MAAND = 'januari februari maart april mei juni juli augustus september oktober november december'.split(' ');
const leerDatum = d => { const t = new Date((Math.min(d, leerDag()) + 20454) * 864e5); return isNl() ? `${t.getUTCDate()} ${MAAND[t.getUTCMonth()]} ${t.getUTCFullYear()}` : t.toLocaleDateString(TAAL, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
const leerTekst = s => S.naam ? s.zin.replace('{n}', () => S.naam) : s.zinz;
// Een takje met blaadjes en bessen, voor de rand
const TAKJE = (() => { let t = line('M0 0 Q60 -14 120 0 T240 0', 4, '#4c8a2e'); range(8).forEach(i => { const x = 14 + i * 29, y = i < 4 ? -8 + Math.abs(i - 1.6) * 2 : 5 - Math.abs(i - 5.6) * 2; t += `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 32 : -32})">${P(i % 2 ? 'M0 0 Q14 2 20 16 Q2 16 0 0Z' : 'M0 0 Q14 -2 20 -16 Q2 -16 0 0Z', i % 3 ? '#6cab3f' : '#8bc34a')}</g>`; }); return t + [40, 126, 206].map((x, i) => C(x, i % 2 ? -10 : 9, 7, '#c2386b') + C(x - 2, i % 2 ? -12 : 7, 2, '#ff8fb3')).join(''); })();
const dtx = (t, x, y, s, f, max) => { const b = [...t].reduce((a, l) => a + (/[MWmw]/.test(l) ? .92 : .56), 0) * s; return `<text x="${x}" y="${y}" font-family="Grandstander, 'Comic Neue', 'Comic Sans MS', sans-serif" font-weight="700" font-size="${max && b > max ? +(s * max / b).toFixed(1) : s}" fill="${f || K}" text-anchor="middle">${t}</text>`; };
// 600 bij 400, op papier dat ook in het donker licht blijft. De tekst past altijd, ook bij een lange naam.
function diplomaTek(id) {
  const { s, V } = leerStap(id), d = leerHeeft(id) ? S.leer.d[id] : leerDag(), w = `<g transform="translate(436 186) scale(.6)">${wiebel(S.me.k, Object.assign({}, S.me, { zing: 1 }))}</g>`;
  const zin = s.zinz, rand = [[180, 24, 0], [420, 376, 180]].map(q => `<g transform="translate(${q[0]} ${q[1]}) rotate(${q[2]})">${TAKJE}</g>`).join('');
  // De zin op één regel, of op twee regels die ongeveer even lang zijn
  const r = zin.split(' '), knip = zin.length > 26 ? (() => { let k = 1, best = 1e9; for (let i = 1; i < r.length; i++) { const m = Math.max(r.slice(0, i).join(' ').length, r.slice(i).join(' ').length); if (m < best) { best = m; k = i; } } return [r.slice(0, k).join(' '), r.slice(k).join(' ')]; })() : [zin];
  return R(0, 0, 600, 400, V.kl) + R(12, 12, 576, 376, '#fff6e0', 18) + `<rect x="24" y="24" width="552" height="352" rx="12" fill="none" stroke="#f2b134" stroke-width="4"/>` + `<rect x="33" y="33" width="534" height="334" rx="8" fill="none" stroke="${V.kl}" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>` + R(170, 14, 260, 22, '#fff6e0') + R(170, 364, 260, 22, '#fff6e0') + rand +
    [[52, 52], [548, 52]].map(p => P(starPath(p[0], p[1], 13, 6), '#ffd24a')).join('') + dtx(vt('Diploma'), 300, 112, 66, V.kl) + (S.naam ? dtx(vt('Dit diploma is van'), 300, 144, 18, '#6a5a35') + dtx(S.naam.replace(/&/g, '&amp;').replace(/</g, '&lt;'), 300, 192, 46, K, 300) : '') +
    knip.map((t, i) => dtx(t, 300, (S.naam ? 236 : 196) + i * 34, 27, K, 290)).join('') + dtx(leerDatum(d), 300, 318, 21, '#6a5a35') + dtx(vt('Gezien door alle Wiebels van het Wiebelwoud'), 300, 346, 14, '#6a5a35') + `<g transform="translate(50 176) scale(1.05)">${lintG(V.kl, V.beeld())}</g>` + w;
}
const diplomaSvg = id => svg(diplomaTek(id), 600, 400), diplomaKlein = diplomaSvg;
// Voor een bestand gaat het lettertype mee, anders ziet het diploma er buiten de app anders uit
const diplomaBestand = id => { const m = [...document.querySelectorAll('style')].map(q => q.textContent.match(/@font-face\{[^}]*\}/)).find(Boolean); return svg((m ? `<style>${m[0]}</style>` : '') + diplomaTek(id), 600, 400).replace(/ class="k"/g, ''); };

const DIPLOMA = id => ({ name: 'Diploma', go: a => toonDiploma(a, id), say: '', vrij: 1, color: leerStap(id).V.kl });
function toonDiploma(api, id, nieuw) {
  const { s } = leerStap(id), c = el('div', 'center dipl', '', api.stage), p = el('div', 'dipg' + (nieuw ? ' nieuw' : ''), diplomaSvg(id), c), t = nieuw ? vt`Hoera, je hebt een diploma! ${leerTekst(s)}` : leerTekst(s);
  p.setAttribute('role', 'img'); p.setAttribute('aria-label', vt`Diploma. ${leerTekst(s)} ${leerDatum(S.leer.d[id])}`); api.say = t; app.querySelector('.herh').style.display = '';
  if (nieuw) { tada(); zeg(t); for (let i = 0; i < 14; i++) { const l = el('div', 'lf', pSvg('blad'), c); l.style.left = rnd(100) + '%'; l.style.animationDelay = (-Math.random() * 3.4) + 's'; } }
  const b = el('div', 'acties', '', c); knopI('big', 'lijst', vt('Mijn diploma’s'), b, () => { tick(); open(DIPLOMAS); }); btn('big dipb', PIJL(), b, bewaren(api, () => diplomaBestand(id), [1500, 1000]), vt('Diploma bewaren als plaatje'));
}

// ---------- Mijn diploma's en badges ----------
const takBlad = n => svg(line('M4 34 Q60 22 120 34 T236 28', 5, '#8a5a35') + range(10).map(i => { const x = 16 + i * 23, y = 31 - Math.sin(i / 1.6) * 3; return `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 20 : -20})">${P(i % 2 ? 'M0 0 Q18 4 20 24 Q-2 22 0 0Z' : 'M0 0 Q18 -4 20 -24 Q-2 -22 0 0Z', i < n ? (i % 3 ? '#6cab3f' : '#8bc34a') : 'rgba(120,150,140,.32)')}</g>`; }).join(''), 244, 62);
// Een stap met een plaatje, een naam en wat je ermee kunt doen
function stapRij(g, v, s, n) { const V = LEER[v], b = el('div', 'tak', `<i>${lintje(V.kl, V.beeld())}</i><div><b>${s.t}</b>${n === undefined ? '' : takBlad(n)}</div>`, g); if (n !== undefined) b.dataset.blad = n; b.dataset.id = s.id; return b; }
const heeftProef = v => !!(LEER[v].proef || LEER[v].doe);
function diplomas(api) {
  const c = el('div', 'dipk', '', api.stage), L = S.leer, heeft = [], bezig = [], dag = v => Math.max(...Object.keys(L.i[v]).map(k => leerUit(L.i[v][k]).d));
  for (const v in LEER) { LEER[v].stap.forEach(s => { if (leerHeeft(s.id)) heeft.push(s); }); if (!L || !leerHier(v)) continue; const l = leerOpen(v), s = leerNu(v), h = l.filter(q => q !== s && (leerStand(q.id).klaar || isHalf(q.id))); (s && L.i[v] && leerStand(s.id).gezien || s && isHalf(s.id) ? [s] : []).concat(h).forEach(q => bezig.push([v, q, L.i[v] ? dag(v) : 0])); }
  const nD = heeft.length, zin = !nD ? vt('Hier komen jouw diploma’s. Speel een leerspel, dan groeien er blaadjes aan je tak.') : nD === 1 ? vt('Je hebt 1 diploma. Tik erop om het groot te zien.') : vt`Je hebt ${nD} diploma’s. Tik op een diploma om het groot te zien.`; api.say = zin; el('p', 'dipz', zin, c);
  if (nD) { const g = el('div', 'dipr', '', c); heeft.sort((a, b) => L.d[b.id] - L.d[a.id]).forEach(s => btn('dipt', diplomaKlein(s.id), g, () => { tick(); open(DIPLOMA(s.id)); }, vt`Diploma: ${s.t}`)); }
  if (bezig.length) { el('h2', '', vt('Hier werk je aan'), c); const g = el('div', 'takr', '', c); bezig.sort((a, b) => b[2] - a[2]).slice(0, 6).forEach(q => { const s = q[1], st = leerStand(s.id), b = stapRij(g, q[0], s, Math.max(L.t[s.id] || 0, st.blad)), G = leerSpel(q[0], s), mag = heeftProef(q[0]) && (st.klaar || halfWeg(s.id) || proefOpen(s.id)) && proefMag(s.id); if (S.leer.p[s.id] !== undefined) tweeKeer(b.children[1], 1); if (mag) knopI('big', 'diploma', proefKnop(s.id), b, () => { tick(); open(PROEF(s.id)); }); else if (G) btn('big speelk', IC.start, b, () => { tick(); leerOefen(q[0], s); }, vt`Oefenen met ${spelNaam(G.name)}`); }); }
  if (kanRij().length) knopI('big b3 kanal', 'diploma', vt('Ik kan dit al!'), c, () => { tick(); open(KANAL); });
  const B = Object.keys(BADGE).filter(b => L && L.b[b] !== undefined); if (B.length) { el('h2', '', vt('Mijn badges'), c); const g = el('div', 'badr', '', c); B.forEach(b => btn('', `<i>${badgeSvg(b)}</i><b>${BADGE[b].t}</b>`, g, () => { tick(); zeg(`${BADGE[b].t}. ${BADGE[b].uit}`); }, `${BADGE[b].t}. ${BADGE[b].uit}`)); }
  ouderKnop(c);
}
const DIPLOMAS = { name: 'Diploma’s', go: diplomas, say: '', vrij: 1, color: '#2d7d9c' };
// ---------- Ik kan dit al! ----------
// Alle stappen die bij de spellen van deze leeftijd horen en nog open zijn. Wie iets al kent, laat het hier zien zonder eerst te oefenen.
// Op de pagina met alles staan van elk onderwerp de eerste twee stappen: een lange lijst helpt een kind niet
const kanRij = v0 => [].concat(...Object.keys(LEER).filter(v => (!v0 || v0.indexOf(v) >= 0) && heeftProef(v) && leerHier(v)).map(v => leerOpen(v).filter(s => leerGraad(v, s) >= 0).map(s => [v, s])));
function kanAl(api, v0) {
  const c = el('div', 'dipk', '', api.stage), t = vt('Kun je iets al heel goed? Laat het zien in een proef. Lukt het op twee verschillende dagen, dan krijg je het diploma.'), vol = proefVol() && !Object.keys(S.leer.o || {}).some(k => leerStap(k) && proefOpen(k)); api.say = t; el('p', 'dipz', t, c); if (vol) el('p', 'dipz', vt('Voor vandaag is het genoeg. Morgen mag je weer een proef doen.'), c);
  const g = el('div', 'takr kanr', '', c); kanRij(v0).filter((q, i, l) => v0 || isHalf(q[1].id) || l.filter(x => x[0] === q[0]).indexOf(q) < 2).forEach(q => { const b = stapRij(g, q[0], q[1]); if (S.leer && S.leer.p[q[1].id] !== undefined) tweeKeer(b.children[1], 1); if (proefMag(q[1].id)) knopI('big', 'diploma', proefKnop(q[1].id), b, () => { tick(); open(PROEF(q[1].id)); }); else el('span', 'morgen', ['', vt('Morgen weer'), vt('Over twee dagen weer'), vt('Over drie dagen weer')][proefOver(q[1].id)], b); });
}
const KANAL = { name: 'Ik kan dit al!', go: a => kanAl(a), say: '', vrij: 1, color: '#2d7d9c' };

// ---------- Voor ouders ----------
// Rustig en in gewone woorden, over één kind tegelijk. Geen cijfers, geen gemiddelden en geen vergelijking met een ander kind.
// De knop moet je even vasthouden, zodat een kind er niet per ongeluk komt. Met het toetsenbord: Enter of spatie vasthouden.
function ouderKnop(c, naam) {
  let t = 0; const b = btn('ouders', `<span>${naam || vt('Voor ouders')}</span>`, c, () => { }), ga = () => { t = 0; tick(); open(OUDERS); }, uit = () => { clearTimeout(t); if (t) { t = 0; b.firstChild.textContent = vt('Voor ouders: houd deze knop even vast'); } b.classList.remove('vast'); }, aan = () => { if (t) return; b.classList.add('vast'); t = setTimeout(ga, 1200); };
  b.addEventListener('pointerdown', aan); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(k => b.addEventListener(k, uit)); b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) uit(); }); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aan(); } }); b.addEventListener('keyup', uit); return b;
}
// Kijk of schrijf even bij een ander kind. Daarna is alles weer van het kind dat speelt.
function metKind(k, f) { if (k === S.prof.van || !S.prof[k]) return f(); const oud = S, o = S.prof[k]; S = Object.assign({}, S, { leer: undefined, me: undefined }, o, { naam: k.slice(2) }); try { return f(); } finally { if (S.leer) o.leer = S.leer; S = oud; } }
function ouders(api) {
  const c = el('div', 'over', '', api.stage), alle = () => [S.prof.van].concat(kinderen(S.prof).filter(k => k !== S.prof.van && (S.namen.indexOf(k.slice(2)) >= 0 || S.prof[k].leer))); let l = alle(), wie = l[0];
  const toon = () => {
    // In een ander venster kan een kind intussen weggehaald zijn
    l = alle(); if (l.indexOf(wie) < 0) wie = l[0];
    c.innerHTML = ''; c.scrollTop = 0; if (l.length > 1) { const r = el('div', 'kindr', '', c); l.forEach(k => { const o = k === S.prof.van ? S : S.prof[k], b = btn('big' + (k === wie ? '' : ' b2'), `<i aria-hidden="true">${wSvg(o.me.k, o.me)}</i><span>${escT(k === S.prof.van ? S.naam : k.slice(2)) || vt('Zonder naam')}</span>`, r, () => { tick(); wie = k; toon(); }); b.setAttribute('aria-pressed', k === wie); }); }
    metKind(wie, () => { el('div', '', ouderTekst(), c); const k = wie, d = el('div', 'oud', '', c); if (S.leer && S.leer.b.helper !== undefined) el('p', '', vt`De badge Helper is gegeven op ${leerDatum(S.leer.b.helper)}.`, d); else { el('p', '', vt('Helpt je kind iemand, bijvoorbeeld een broertje, zusje of vriend? Dat ziet het spel niet, maar jij wel. Met deze badge kun je dat laten merken. Je kind ziet hem na het volgende spel.'), d); btn('big b2', vt('Geef de badge Helper'), d, () => { if (alle().indexOf(k) >= 0) metKind(k, () => leerBadge('helper')); save(); good(); toon(); }); } });
    el('div', '', vt(OUDERUIT), c);
  }; toon();
}
const escT = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const OUDERUIT = '<h3>Hoe werkt dit?</h3><p>Het spel let alleen op het eerste antwoord op een vraag. Iets telt als gekend als het op verschillende dagen meteen goed was. Hoe lang of hoe vaak een kind speelt, maakt niet uit.</p><p>Voor de meeste diploma’s doet een kind een korte proef. Kent een kind iets al, dan mag het de proef meteen doen, met de knop <b>Ik kan dit al!</b> bij de diploma’s. Dan moet de proef op twee verschillende dagen lukken. Bij Tellen, Pijlenpad en het programmeren komt het diploma vanzelf.</p><p>Een diploma gaat nooit weg, en er gaat niets verloren als een kind een tijd niet speelt. Een korte vraag tussendoor, bijvoorbeeld onderweg, helpt vaak meer dan lang achter elkaar oefenen.</p><h3>Wat het spel niet meet</h3><p>Het spel kijkt niet hoe snel een antwoord komt. Op school is het bij de tafels en bij sommen tot en met 20 ook belangrijk dat het vlot gaat. Dat hoor je het best als je af en toe zelf een som vraagt.</p><p>Bij de meeste vragen kiest een kind uit een paar antwoorden. Zelf opschrijven is moeilijker. Dit is geen toets en geen schooladvies.</p><p>Alles op deze bladzijde blijft op dit apparaat. Niemand anders kan het zien.</p>';
function ouderTekst() {
  const n = S.naam, L = S.leer, nu = leerDag(); let t = `<h2>${n ? vt`Zo gaat het met ${escT(n)}` : vt('Zo gaat het leren')}</h2>`, iets = false;
  for (const v in LEER) {
    if (!L || !L.i[v] || !leerHier(v) && !LEER[v].stap.some(q => leerHeeft(q.id))) continue; iets = true; const V = LEER[v], open2 = leerOpen(v), s = leerNu(v), af = V.stap.filter(q => leerHeeft(q.id)), laatst = Math.max(...Object.keys(L.i[v]).map(k => leerUit(L.i[v][k]).d)), geleden = nu - laatst; t += `<div class="oud"><h3>${V.naam}${leerHier(v) ? '' : ` (${TALEN[V.taal.split(' ')[0]].n.replace(/ \(.*/, '')})`}</h3>`;
    if (af.length) t += `<p>${vt`<b>Diploma:</b> ${af.map(q => `${klein1(q.t)} (${leerDatum(L.d[q.id])})`).join('; ')}.`}</p>`;
    // In een andere taal geoefend: alleen wat al behaald is
    if (!leerHier(v)) { t += '</div>'; continue; }
    if (s) { const st = leerStand(s.id), heel = V.ken && st.ken > 1 ? V.ken.replace('{n}', st.n).replace('{k}', st.ken) : V.ken && !st.ken ? vt('Dit is net begonnen.') : ''; t += `<p>${vt`<b>Nu aan het leren:</b> ${klein1(s.t)}. ${heel}`}</p>`; if (L.p[s.id] !== undefined) t += `<p>${vt('De diplomaproef is al één keer gelukt.')}</p>`; } else if (!open2.length) t += `<p>${vt('Alle stappen zijn gehaald.')}</p>`;
    const lang = V.soort || V.vast, las = Object.keys(L.i[v]).filter(k => lastigIt(v, k) && !kentIt(v, k) && V.lees(k)).sort((a, b) => leerVan(v, a).k - leerVan(v, b).k).slice(0, lang ? 3 : 5); t += las.length ? `<p>${(l => V.vast ? vt`<b>Goed om samen te oefenen:</b> ${l}.` : las.length > 1 ? vt`<b>Goed om samen te oefenen:</b> ${l}. In het spel komen deze vanzelf vaker terug.` : vt`<b>Goed om samen te oefenen:</b> ${l}. In het spel komt dit vanzelf vaker terug.`)(las.map(k => lang ? V.lees(k) : `<span class="heel">${V.lees(k)}</span>`).join(lang ? '; ' : ', '))}</p>` : `<p>${vt('Er is op dit moment niets dat steeds misgaat.')}</p>`;
    t += `<p class="klein">${geleden <= 0 ? vt('Vandaag geoefend.') : geleden === 1 ? vt('Gisteren voor het laatst geoefend.') : vt`${geleden} dagen geleden voor het laatst geoefend.`}</p></div>`;
  }
  return t + (iets ? '' : `<p>${vt('Er is nog niets te zien. Na een paar leerspelletjes staat hier wat al goed gaat en wat nog lastig is.')}</p>`);
}
const OUDERS = { name: 'Voor ouders', go: ouders, say: '', vrij: 1, color: '#24544a' };
