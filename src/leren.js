// ---------- Leren: wat een kind al kan, diploma's en badges ----------
// Een spel meldt per vraag alleen het eerste antwoord: leer(api, 'times', '7x8', true). Spellen met quiz() of kies() geven
// bij de vraag leer: ['times', '7x8'] mee; dan gaat het vanzelf. Met leerKies() kiest een spel wat er aan de beurt komt.
// Er telt geen tijd en geen aantal spelletjes: alleen of een kind het op verschillende dagen meteen goed heeft.
// De namen van vaardigheden, stappen en badges zijn sleutels in de opslag en veranderen nooit.
//
// S.leer = { i: { times: { '7x8': getal } }, d: { times1: dag }, b: { comeback: dag }, t: { times1: blaadjes 0-10 } }
// Eén getal per onderdeel: dag * 1024 + k * 128 + h. De dag telt vanaf 1 januari 2026. k = op hoeveel dagen goed (een fout halveert),
// h = de laatste zes antwoorden als bits, met een 1 ervoor.

// Nakijken bij het laden, ook voor de andere kinderen in S.prof. Gebruikt niets van buiten, want app.js roept hem al aan voordat dit bestand aan de beurt is.
function leerSchoon(o) {
  const isO = v => !!v && typeof v === 'object' && !Array.isArray(v), L = o.leer, uit = { i: {}, d: {}, b: {}, t: {} }, id = /^[a-z][a-z0-9]{1,13}$/, heel = (v, max) => Number.isInteger(v) && v >= 0 && v <= max; if (L === undefined) return o;
  if (!isO(L)) { delete o.leer; return o; } let n = 0;
  if (isO(L.i)) Object.keys(L.i).filter(k => id.test(k) && isO(L.i[k])).slice(0, 30).forEach(k => { const r = {}; Object.keys(L.i[k]).forEach(q => { if (n < 1500 && q.length > 0 && q.length < 21 && !/["\\<>&]/.test(q) && q !== '__proto__' && heel(L.i[k][q], 16777215) && (L.i[k][q] & 127) > 1) { r[q] = L.i[k][q]; n++; } }); if (Object.keys(r).length) uit.i[k] = r; });
  [['d', 16383], ['b', 16383], ['t', 10]].forEach(w => { if (isO(L[w[0]])) Object.keys(L[w[0]]).filter(k => id.test(k) && heel(L[w[0]][k], w[1])).slice(0, 120).forEach(k => { uit[w[0]][k] = L[w[0]][k]; }); });
  if (Object.keys(uit).some(k => Object.keys(uit[k]).length)) o.leer = uit; else delete o.leer; return o;
}
let leerDag = () => { const d = new Date(); return Math.max(0, Math.min(16383, Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) - 20454)); };
const leerWees = () => { if (!S.leer) S.leer = { i: {}, d: {}, b: {}, t: {} }; return S.leer; };
const leerUit = v => ({ d: v >> 10, k: v >> 7 & 7, h: v & 127 }), leerIn = o => o.d * 1024 + o.k * 128 + o.h;
const leerVan = (v, it) => { const q = S.leer && S.leer.i[v], w = q && Object.prototype.hasOwnProperty.call(q, it) ? q[it] : 0; return w ? leerUit(w) : null; };
// De laatste antwoorden, nieuwste eerst: [1, 1, 0]
const leerRij = o => { const r = []; for (let h = o.h; h > 1; h >>= 1) r.push(h & 1); return r; };
// Kent het kind dit? Op genoeg verschillende dagen goed, de laatste keer goed, en hoogstens één fout bij de laatste vier.
// Ging het kort geleden vaker mis, dan is er één dag meer nodig: zo telt geluk met raden niet mee.
const leerKent = (o, dagen) => { if (!o || !(o.h & 1)) return false; const r = leerRij(o), l = r.slice(0, 4); return o.k >= dagen + (r.reduce((a, b) => a + 1 - b, 0) > 1 ? 1 : 0) && l.length - l.reduce((a, b) => a + b, 0) <= 1; };
const leerMoeilijk = o => !!o && leerRij(o).slice(0, 3).indexOf(0) >= 0;

// ---------- Vaardigheden en stappen ----------
const leerPaar = (a, b) => Math.min(a, b) + 'x' + Math.max(a, b);
const leerTafel = l => { const r = []; l.forEach(n => range(10).forEach(i => { const p = leerPaar(i + 1, n); if (r.indexOf(p) < 0) r.push(p); })); return r; };
const leerTot = n => range(n).map(i => String(i + 1));
const keerSom = it => { const p = it.split('x').map(Number), w = rnd(2), k = p[w], n = p[1 - w]; return { a: k * n, html: v => `${k} × ${n} = <em>${v}</em>`, say: `Hoeveel is ${k} keer ${n}?`, off: [-n, n, -1, 1, 2 * n, -2] }; };
const deelSom = it => { const p = it.split('x').map(Number), w = p[0] === 1 ? 0 : rnd(2), k = p[w], n = p[1 - w]; return sm(`${k * n} : ${n}`, k, `${k * n} gedeeld door ${n}`); };
// dagen: op hoeveel verschillende dagen iets meteen goed moet zijn. proef: het kind laat het zelf zien in een korte proef;
// zonder proef (voor wie nog niet leest) komt het diploma vanzelf. zin en zinz: met en zonder naam, als hele zinnen voor de vertaling.
const LEER = {
  count: { naam: 'Tellen', spel: 'Tellen', ken: 'Van de {n} aantallen zijn er al {k} goed bekend.', kl: '#c4472b', dagen: 2, lees: it => it, beeld: () => mini('appel', 6, 4, .42) + mini('appel', 52, 4, .42) + mini('appel', 6, 50, .42) + tx('3', 72, 90, 46, K), stap: [
    { id: 'count1', items: leerTot(5), t: 'Tellen tot en met 5', zin: '{n} kan tellen tot en met 5.', zinz: 'Jij kunt tellen tot en met 5.' },
    { id: 'count2', items: leerTot(10), t: 'Tellen tot en met 10', zin: '{n} kan tellen tot en met 10.', zinz: 'Jij kunt tellen tot en met 10.' },
    { id: 'count3', items: leerTot(20), t: 'Tellen tot en met 20', zin: '{n} kan tellen tot en met 20.', zinz: 'Jij kunt tellen tot en met 20.' }] },
  times: { naam: 'De tafels', spel: 'Tafels', ken: 'Van de {n} sommen zitten er al {k} goed in het hoofd.', kl: '#2d7d9c', dagen: 2, proef: keerSom, lees: it => it.replace('x', ' × '), beeld: () => range(12).map(i => C(17 + i % 4 * 22, 26 + Math.floor(i / 4) * 24, 9.5, i % 4 === 3 ? '#f2b134' : '#e6483d')).join(''), stap: [
    { id: 'times1', items: leerTafel([2, 5, 10]), t: 'De tafels van 2, 5 en 10', zin: '{n} kent de tafels van 2, 5 en 10.', zinz: 'Jij kent de tafels van 2, 5 en 10.' },
    { id: 'times2', items: leerTafel([1, 3, 4]), t: 'De tafels van 1, 3 en 4', zin: '{n} kent de tafels van 1, 3 en 4.', zinz: 'Jij kent de tafels van 1, 3 en 4.' },
    { id: 'times3', items: leerTafel([6, 7, 8, 9]), t: 'De tafels van 6, 7, 8 en 9', zin: '{n} kent de tafels van 6, 7, 8 en 9.', zinz: 'Jij kent de tafels van 6, 7, 8 en 9.' }] },
  divide: { naam: 'Deelsommen', spel: 'Tafels', ken: 'Van de {n} sommen zitten er al {k} goed in het hoofd.', kl: '#4b4a9c', dagen: 2, proef: deelSom, lees: it => { const p = it.split('x'); return `${p[0] * p[1]} : ${p[1]}`; }, beeld: () => C(50, 50, 38, '#fff1d0') + range(6).map(i => C(50 + 23 * Math.cos(i * 1.047), 50 + 23 * Math.sin(i * 1.047), 7, '#e6483d')).join('') + line('M50 14 V86 M19 32 L81 68 M19 68 L81 32', 4), stap: [
    { id: 'divide1', items: leerTafel([2, 5, 10]), t: 'Delen door 2, 5 en 10', zin: '{n} kan delen door 2, 5 en 10.', zinz: 'Jij kunt delen door 2, 5 en 10.' },
    { id: 'divide2', items: leerTafel([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), t: 'Alle deelsommen van de tafels', zin: '{n} kent alle deelsommen van de tafels.', zinz: 'Jij kent alle deelsommen van de tafels.' }] }
};
const leerStap = id => { for (const v in LEER) for (const s of LEER[v].stap) if (s.id === id) return { v, s, V: LEER[v] }; return null; };
// Badges: voor doorzetten, vragen en samen spelen. Elke badge is er één keer, en ze gaan nooit weg.
const BADGE = {
  comeback: { t: 'Doorzetter', uit: 'Iets was eerst lastig, en nu ken je het!', kl: '#c2386b', beeld: () => P('M10 82 L38 34 L52 58 L64 40 L92 82Z', '#fff6e0') + line('M64 40 V14', 5) + P('M64 14 L86 22 L64 31Z', '#ffd24a') },
  together: { t: 'Samen spelen', uit: 'Je hebt samen met iemand een spel gespeeld!', kl: '#3f7d2c', beeld: () => at(wiebel(0, {}), 4, 22, .27) + at(wiebel(3, {}), 44, 22, .27) }
};

// ---------- Bijhouden ----------
// Het eerste antwoord op een vraag. api mag null zijn. Het eerste goede antwoord van een nieuwe dag telt voor k; een fout halveert k.
function leer(api, v, it, goed) {
  if (!LEER[v]) return; it = String(it); const L = leerWees(), nu = leerDag(), q = L.i[v] = L.i[v] || {}, o = leerVan(v, it) || { d: -1, k: 0, h: 1 }, dagen = LEER[v].dagen, had = leerKent(o, dagen);
  if (goed) { if (o.k === 0 || o.d !== nu) o.k = Math.min(7, o.k + 1); } else o.k >>= 1;
  o.d = nu; o.h = o.h << 1 | (goed ? 1 : 0); if (o.h > 127) o.h = o.h & 63 | 64; q[it] = leerIn(o);
  if (api) { api.leerv = api.leerv || []; if (api.leerv.indexOf(v) < 0) api.leerv.push(v); }
  if (goed && !had && leerKent(o, dagen) && leerRij(o).filter(b => !b).length > 1) leerBadge(api, 'comeback', leerZin(v, it)); save();
}
const leerZin = (v, it) => v === 'times' ? `${LEER[v].lees(it)} was eerst lastig, en nu ken je hem!` : '';
function leerBadge(api, b, uit) { const L = leerWees(); if (L.b[b] !== undefined) return; L.b[b] = leerDag(); if (api) api.leerb = { b, uit: uit || BADGE[b].uit }; }
// Voor quiz() en kies(): meldt alleen het eerste antwoord op een vraag met leer: [vaardigheid, onderdeel].
// Met rij: [vragen, nummer] komt een fout later in hetzelfde spel nog eens terug.
function leerEen(api, m) { let al = !m.leer; return ok => { if (al) return; al = true; leer(api, m.leer[0], m.leer[1], ok); if (api.leerm) api.leerm(m.leer[1], ok); if (!ok && m.rij) leerTerug(m.leer[0], m.rij[0], m.rij[1]); }; }
// Hoe ver is een stap? ken = aantal dat het kind kent, klaar = het mag de proef doen (of krijgt het diploma)
function leerStand(id) {
  const { s, V, v } = leerStap(id), l = s.items.map(it => leerVan(v, it)), n = l.length, gezien = l.filter(Boolean), ken = l.filter(o => leerKent(o, V.dagen)).length, lastig = s.items.filter((it, i) => leerMoeilijk(l[i]) && !leerKent(l[i], V.dagen));
  // Wie het al lang kan, hoeft niet alles twee keer te laten zien: de helft gezien, op twee dagen, en alles meteen goed. De proef doet de rest.
  const snel = !!V.proef && n > 19 && gezien.length * 2 >= n && gezien.every(o => leerRij(o).indexOf(0) < 0) && gezien.some(o => o.d !== gezien[0].d);
  return { n, ken, gezien: gezien.length, lastig, klaar: ken >= Math.ceil(n * .9) || snel, blad: ken >= Math.ceil(n * .9) ? 10 : Math.floor(ken * 10 / n) };
}
const leerHeeft = id => !!S.leer && S.leer.d[id] !== undefined;
// De stap waar het kind nu aan werkt: de eerste zonder diploma
const leerNu = v => LEER[v].stap.find(s => !leerHeeft(s.id));

// ---------- Kiezen wat er aan de beurt komt ----------
// l: de onderdelen, in de volgorde waarin je ze leert. Hoogstens een derde is lastig, en er komt pas veel nieuws bij als er weinig
// lastigs openstaat. Zo leert een kind steeds een klein groepje goed, in plaats van alles half. Is er te weinig keus, dan komt iets twee keer.
function leerKies(v, l, n) {
  const nu = leerDag(), dagen = LEER[v].dagen, W = [0, 1, 3, 7, 16, 35, 60, 90], bak = { lastig: [], toe: [], bezig: [], nieuw: [], rust: [] }, bij = it => l.indexOf(it) + rnd(5);
  shuf(l).forEach(it => { const o = leerVan(v, it), oud = o ? Math.abs(nu - o.d) : 0, k = !o ? 'nieuw' : leerKent(o, dagen) ? (oud >= W[o.k] ? 'toe' : 'rust') : leerMoeilijk(o) ? 'lastig' : 'bezig'; bak[k].push([it, k === 'toe' ? -oud / W[o.k] : k === 'rust' ? Math.random() : (k === 'bezig' && oud === 0 ? 99 : 0) + bij(it)]); });
  // Lastig, bezig en nieuw: ongeveer in de leervolgorde. Wat het kind al kent: wat het langst op zich laat wachten eerst.
  Object.keys(bak).forEach(k => bak[k].sort((a, b) => a[1] - b[1]));
  const uit = [], pak = (k, m) => { while (m-- > 0 && uit.length < n && bak[k].length) uit.push([bak[k].shift()[0], k === 'lastig']); }, derde = Math.max(1, Math.floor(n / 3)), open = bak.lastig.length;
  pak('lastig', derde); pak('bezig', Math.ceil(n * .4)); pak('nieuw', Math.max(1, Math.ceil(n / 2) - Math.floor(open / 2))); pak('toe', derde); ['rust', 'toe', 'bezig', 'lastig', 'nieuw'].forEach(k => pak(k, n));
  for (let i = 0; uit.length < n && uit.length; i++) uit.push(uit[i]);
  return leerRijg(uit);
}
// Iets dat net misging, komt een paar vragen later nog eens, op de plek van iets dat het kind al kent. rij = de vragen, q = welke vraag dit was.
function leerTerug(v, rij, q) {
  for (let j = q + 3; j < rij.length; j++) if (rij[j] !== rij[q] && rij[j - 1] !== rij[q] && rij[j + 1] !== rij[q] && leerKent(leerVan(v, rij[j]), LEER[v].dagen)) { rij[j] = rij[q]; return; }
}
function leerRijg(uit) {
  let best = null, punten = 1e9; for (let t = 0; t < 40 && punten; t++) { const r = shuf(uit); let p = (r[0][1] ? 2 : 0) + (r[r.length - 1][1] ? 1 : 0); r.forEach((q, i) => { if (i && q[0] === r[i - 1][0]) p += 9; if (i > 1 && q[0] === r[i - 2][0]) p += 3; if (i && q[1] && r[i - 1][1]) p += 2; }); if (p < punten) { best = r; punten = p; } }
  return best ? best.map(q => q[0]) : [];
}
// Eén tafel van tien sommen: wat het kind al goed kent, maakt soms plaats voor een som die nog lastig is
function leerWissel(v, l) {
  const lastig = shuf(l.filter(it => leerMoeilijk(leerVan(v, it)))).slice(0, 2), ken = shuf(l.filter(it => leerKent(leerVan(v, it), LEER[v].dagen))).slice(0, lastig.length);
  return leerRijg(l.map(it => { const i = ken.indexOf(it); return i < 0 ? [it, lastig.indexOf(it) >= 0] : [lastig[i], true]; }));
}

// ---------- Aan het eind van een spel ----------
// Werkt de blaadjes bij, geeft diploma's die vanzelf komen, en vertelt het eindscherm of er iets moois te laten zien is
let AANBOD = ''; // de proef hoogstens één keer per dag aanbieden; op het scherm van de tafels en bij de diploma's kan het altijd
function leerNa(api) {
  let uit = null; if (api.duo) leerBadge(api, 'together');
  (api.leerv || []).forEach(v => { const V = LEER[v], L = leerWees(), nu = leerNu(v); V.stap.forEach(s => {
    const st = leerStand(s.id); if (st.blad > (L.t[s.id] || 0)) L.t[s.id] = st.blad; if (leerHeeft(s.id) || !st.klaar || uit) return;
    if (!V.proef) { L.d[s.id] = leerDag(); L.t[s.id] = 10; uit = { t: 'Je hebt een diploma!', zeg: `Je hebt een diploma! ${leerTekst(s)}`, svg: diplomaKlein(s.id), knop: 'Bekijk je diploma', i: 'diploma', f: () => open(DIPLOMA(s.id)) }; } else if (s === nu && AANBOD !== S.naam + s.id + leerDag()) { AANBOD = S.naam + s.id + leerDag(); uit = { t: `Je bent klaar voor de diplomaproef: ${klein1(s.t)}.`, zeg: 'Je bent klaar voor de diplomaproef!', svg: lintje(V.kl, V.beeld()), knop: 'Doe de proef', i: 'diploma', f: () => open(PROEF(s.id)) }; }
  }); });
  if (api.leerb) { const B = BADGE[api.leerb.b]; if (!uit) uit = { t: `Nieuwe badge: ${B.t}! ${api.leerb.uit}`, zeg: `Je hebt een badge: ${B.t}! ${api.leerb.uit.replace(/ × /g, ' keer ')}`, svg: badgeSvg(api.leerb.b) }; api.leerb = null; }
  if (S.leer) save(); return uit;
}

// ---------- De diplomaproef ----------
// Tien vragen: eerst wat nog het minst zeker is, dan van alles wat. Acht keer meteen goed is genoeg. Er is geen klok, en je mag altijd opnieuw.
function proefVragen(id) {
  const { s, v, V } = leerStap(id), zeker = it => { const o = leerVan(v, it); return !o ? 0 : leerRij(o).reduce((a, b) => a + b, 0) + o.k * 2 - (leerMoeilijk(o) ? 6 : 0); }, l = shuf(s.items).sort((a, b) => zeker(a) - zeker(b)), eerst = l.slice(0, 4);
  return leerRijg(eerst.map(it => [it, true]).concat(shuf(l.slice(4)).slice(0, 6).map(it => [it, !leerKent(leerVan(v, it), V.dagen)])));
}
const PROEF = id => ({ name: 'Diplomaproef', go: a => proef(a, id), say: '', vrij: 1, color: leerStap(id).V.kl });
function proef(api, id) {
  const { s, v, V } = leerStap(id), c = el('div', 'center', '', api.stage), n = 10; let goed = 0; const mis = [];
  el('div', 'groot lint', lintje(V.kl, V.beeld()), c); el('h2', '', s.t, c); const uit = 'Je krijgt tien sommen. Neem rustig de tijd.'; el('p', 'tip', uit, c); api.say = `${s.t}. ${uit}`;
  knopI('big', 'start', 'Ik begin', c, () => {
    tick(); rust(); c.remove(); const l = proefVragen(id);
    // Dezelfde vragen als in het spel. Alleen het einde is anders.
    const a2 = Object.assign({}, api, { G: { say: '' }, leerm: (it, ok) => { if (ok) goed++; else mis.push(it); }, win: () => { leerNa(a2); api.stage.innerHTML = ''; if (goed >= 8) { const L = leerWees(); if (!leerHeeft(id)) L.d[id] = leerDag(); L.t[id] = 10; save(); rust(700); toonDiploma(api, id, 1); } else bijna(); } });
    Object.defineProperty(a2, 'say', { get: () => api.say, set: t => { api.say = t; } }); quiz(a2, n, q => Object.assign(V.proef(l[q]), { leer: [v, l[q]] })); zeg(api.say);
  });
  const bijna = () => {
    good(); const e = el('div', 'center', '', api.stage), t = `Je had er ${goed} van de ${n} meteen goed.`, w = mis.filter((x, i) => mis.indexOf(x) === i).slice(0, 5).map(V.lees).join(', '), u = 'Deze oefenen we nog even. Daarna mag je de proef weer doen.';
    el('div', 'groot', wSvg(S.me.k, S.me), e); el('h2', '', 'Je bent er bijna!', e); el('p', 'tip', t, e); el('p', 'proefrij', w, e); el('p', 'tip', u, e); api.say = `Je bent er bijna! ${t} ${u}`; zeg(api.say);
    const b = el('div', 'acties', '', e), G = leerSpel(v); if (G) knopI('big', 'weer', 'Nog even oefenen', b, () => open(G)); knopI('big b2', 'huis', 'Ander spel', b, home);
  };
}
// Het spel bij een vaardigheid, liefst op de bladzijde van deze leeftijd
const leerSpel = v => { const n = LEER[v].spel; return GAMES[S.lvl].concat(MEER[S.lvl]).find(g => g.name === n); };

// ---------- Diploma's tekenen ----------
IC.diploma = svg(P('M34 56 L24 96 L42 86 L54 98 L58 60Z', '#e6483d') + P('M66 56 L78 96 L60 86 L48 98 L44 60Z', '#c2386b') + petals(50, 38, 24, 11, 10, '#f2b134') + C(50, 38, 24, '#fff6e0') + P(starPath(50, 39, 16, 7), '#e0583a'), 100, 100);
const lintG = (kl, beeld) => P('M30 62 L18 116 L38 104 L50 120 L56 66Z', '#e6483d') + P('M70 62 L82 116 L62 104 L50 120 L44 66Z', '#c2386b') + petals(50, 44, 34, 11, 14, '#f2b134') + C(50, 44, 35, kl) + C(50, 44, 30, '#fff6e0') + at(beeld, 29, 23, .42);
const lintje = (kl, beeld) => svg(lintG(kl, beeld), 100, 122);
const badgeSvg = b => svg(petals(50, 50, 38, 11, 12, BADGE[b].kl) + C(50, 50, 40, BADGE[b].kl) + C(50, 50, 34, '#8fd0e0') + at(BADGE[b].beeld(), 26, 26, .48), 100, 100);
const MAAND = 'januari februari maart april mei juni juli augustus september oktober november december'.split(' ');
const leerDatum = d => { const t = new Date((d + 20454) * 864e5); return `${t.getUTCDate()} ${MAAND[t.getUTCMonth()]} ${t.getUTCFullYear()}`; };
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
    [[52, 52], [548, 52]].map(p => P(starPath(p[0], p[1], 13, 6), '#ffd24a')).join('') + dtx('Diploma', 300, 112, 66, V.kl) + (S.naam ? dtx('Dit diploma is van', 300, 144, 18, '#6a5a35') + dtx(S.naam.replace(/&/g, '&amp;').replace(/</g, '&lt;'), 300, 192, 46, K, 300) : '') +
    knip.map((t, i) => dtx(t, 300, (S.naam ? 236 : 196) + i * 34, 27, K, 290)).join('') + dtx(leerDatum(d), 300, 318, 21, '#6a5a35') + dtx('Gezien door alle Wiebels van het Wiebelwoud', 300, 346, 14, '#6a5a35') + `<g transform="translate(50 176) scale(1.05)">${lintG(V.kl, V.beeld())}</g>` + w;
}
const diplomaSvg = id => svg(diplomaTek(id), 600, 400), diplomaKlein = diplomaSvg;
// Voor een bestand gaat het lettertype mee, anders ziet het diploma er buiten de app anders uit
const diplomaBestand = id => { const m = [...document.querySelectorAll('style')].map(q => q.textContent.match(/@font-face\{[^}]*\}/)).find(Boolean); return svg((m ? `<style>${m[0]}</style>` : '') + diplomaTek(id), 600, 400).replace(/ class="k"/g, ''); };

const DIPLOMA = id => ({ name: 'Diploma', go: a => toonDiploma(a, id), say: '', vrij: 1, color: leerStap(id).V.kl });
function toonDiploma(api, id, nieuw) {
  const { s } = leerStap(id), c = el('div', 'center dipl', '', api.stage), p = el('div', 'dipg' + (nieuw ? ' nieuw' : ''), diplomaSvg(id), c), t = nieuw ? `Hoera, je hebt een diploma! ${leerTekst(s)}` : leerTekst(s);
  p.setAttribute('role', 'img'); p.setAttribute('aria-label', `Diploma. ${leerTekst(s)} ${leerDatum(S.leer.d[id])}`); api.say = t; app.querySelector('.herh').style.display = '';
  if (nieuw) { tada(); zeg(t); for (let i = 0; i < 14; i++) { const l = el('div', 'lf', pSvg('blad'), c); l.style.left = rnd(100) + '%'; l.style.animationDelay = (-Math.random() * 3.4) + 's'; } }
  const b = el('div', 'acties', '', c); knopI('big', 'lijst', 'Mijn diploma’s', b, () => { tick(); open(DIPLOMAS); }); btn('big dipb', PIJL(), b, bewaren(api, () => diplomaBestand(id), 1), 'Diploma bewaren als plaatje');
}

// ---------- Mijn diploma's en badges ----------
const takBlad = n => svg(line('M4 34 Q60 22 120 34 T236 28', 5, '#8a5a35') + range(10).map(i => { const x = 16 + i * 23, y = 31 - Math.sin(i / 1.6) * 3; return `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 20 : -20})">${P(i % 2 ? 'M0 0 Q18 4 20 24 Q-2 22 0 0Z' : 'M0 0 Q18 -4 20 -24 Q-2 -22 0 0Z', i < n ? (i % 3 ? '#6cab3f' : '#8bc34a') : 'rgba(23,59,66,.13)')}</g>`; }).join(''), 244, 62);
function diplomas(api) {
  const c = el('div', 'dipk', '', api.stage), L = S.leer, heeft = [], bezig = []; for (const v in LEER) { LEER[v].stap.forEach(s => { if (leerHeeft(s.id)) heeft.push(s); }); const s = leerNu(v); if (s && L && L.i[v] && leerStand(s.id).gezien) bezig.push([v, s]); }
  const nD = heeft.length, zin = !nD ? 'Hier komen jouw diploma’s. Speel een leerspel, dan groeien er blaadjes aan je tak.' : nD === 1 ? 'Je hebt 1 diploma. Tik erop om het groot te zien.' : `Je hebt ${nD} diploma’s. Tik op een diploma om het groot te zien.`; api.say = zin; el('p', 'dipz', zin, c);
  if (nD) { const g = el('div', 'dipr', '', c); heeft.sort((a, b) => L.d[b.id] - L.d[a.id]).forEach(s => btn('dipt', diplomaKlein(s.id), g, () => { tick(); open(DIPLOMA(s.id)); }, 'Diploma: ' + s.t)); }
  if (bezig.length) { el('h2', '', 'Hier werk je aan', c); const g = el('div', 'takr', '', c); bezig.slice(0, 4).forEach(q => { const V = LEER[q[0]], s = q[1], st = leerStand(s.id), n = Math.max(L.t[s.id] || 0, st.blad), G = leerSpel(q[0]), mag = st.klaar && V.proef, b = el('div', 'tak', `<i>${lintje(V.kl, V.beeld())}</i><div><b>${s.t}</b>${takBlad(n)}</div>`, g); b.dataset.blad = n; if (mag) knopI('big', 'diploma', 'Doe de proef', b, () => { tick(); open(PROEF(s.id)); }); else if (G) btn('big b2 speelk', IC.start, b, () => { tick(); open(G); }, 'Oefenen met ' + G.name); }); }
  const B = Object.keys(BADGE).filter(b => L && L.b[b] !== undefined); if (B.length) { el('h2', '', 'Mijn badges', c); const g = el('div', 'badr', '', c); B.forEach(b => btn('', `<i>${badgeSvg(b)}</i><b>${BADGE[b].t}</b>`, g, () => { tick(); zeg(`${BADGE[b].t}. ${BADGE[b].uit}`); }, BADGE[b].t)); }
  btn('ouders', 'Voor ouders', c, () => { tick(); open(OUDERS); });
}
const DIPLOMAS = { name: 'Diploma’s', go: diplomas, say: '', vrij: 1, color: '#2d7d9c' };

// ---------- Voor ouders ----------
// Rustig en in gewone woorden, alleen over het kind dat nu speelt. Geen cijfers, geen gemiddelden en geen vergelijking met een ander kind.
function ouders(api) {
  const c = el('div', 'over', '', api.stage), n = S.naam, L = S.leer, nu = leerDag(), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); let t = `<h2>${n ? `Zo gaat het met ${esc(n)}` : 'Zo gaat het leren'}</h2>`, iets = false;
  for (const v in LEER) {
    if (!L || !L.i[v]) continue; iets = true; const V = LEER[v], s = leerNu(v), af = V.stap.filter(q => leerHeeft(q.id)), laatst = Math.max(...Object.keys(L.i[v]).map(k => leerUit(L.i[v][k]).d)), geleden = nu - laatst; t += `<div class="oud"><h3>${V.naam}</h3>`;
    if (af.length) t += `<p><b>Diploma:</b> ${af.map(q => `${klein1(q.t)} (${leerDatum(L.d[q.id])})`).join('; ')}.</p>`;
    if (s) { const st = leerStand(s.id); t += `<p><b>Nu aan het leren:</b> ${klein1(s.t)}. ${st.ken > 1 ? V.ken.replace('{n}', st.n).replace('{k}', st.ken) : 'Dit is net begonnen.'}</p>`; } else t += '<p>Alle stappen zijn gehaald.</p>';
    const las = Object.keys(L.i[v]).filter(k => leerMoeilijk(leerVan(v, k)) && !leerKent(leerVan(v, k), V.dagen)).sort((a, b) => leerVan(v, a).k - leerVan(v, b).k).slice(0, 5); t += las.length ? `<p><b>Goed om samen te oefenen:</b> ${las.map(V.lees).join(', ')}. In het spel komen deze vanzelf vaker terug.</p>` : '<p>Er is op dit moment niets dat steeds misgaat.</p>';
    t += `<p class="klein">${geleden <= 0 ? 'Vandaag geoefend.' : geleden === 1 ? 'Gisteren voor het laatst geoefend.' : `${geleden} dagen geleden voor het laatst geoefend.`}</p></div>`;
  }
  if (!iets) t += '<p>Er is nog niets te zien. Na een paar leerspelletjes staat hier wat al goed gaat en wat nog lastig is.</p>';
  t += '<h3>Hoe werkt dit?</h3><p>Het spel let alleen op het eerste antwoord op een vraag. Iets telt als gekend als het op verschillende dagen meteen goed was. Hoe lang of hoe vaak een kind speelt, maakt niet uit.</p><p>Een diploma gaat nooit weg, en er gaat niets verloren als een kind een tijd niet speelt. Een korte vraag tussendoor, bijvoorbeeld onderweg, helpt vaak meer dan lang achter elkaar oefenen.</p><p>Dit is geen toets en geen schooladvies. Alles blijft op dit apparaat.</p>'; el('div', '', t, c);
}
const OUDERS = { name: 'Voor ouders', go: ouders, say: '', vrij: 1, color: '#24544a' };
