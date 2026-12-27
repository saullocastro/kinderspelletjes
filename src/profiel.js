// ---------- Elk kind zijn eigen voortgang ----------
// Wat los in S staat, is van het kind dat nu speelt; daarom hoeft geen enkel spel iets van de andere kinderen te weten.
// S.prof bewaart de andere kinderen onder 'n:' + naam ('n:' alleen is spelen zonder naam). Verder staat daarin:
// van = van wie de losse gegevens zijn, eigen = welke sleutels bij een kind horen, sinds = de dag van de eerste splitsing.
// oud = namen van vóór de splitsing die nog niet kozen, weg = de laatste weggehaalde kinderen, af = namen die weg zijn en rev = hoe vaak een kind bewaard is (die twee zijn voor een tweede venster).
// Foto's, eigen vragen, geluid, muziek, het donkere scherm en het Wiebelfeest (fst, zie feest.js) zijn van het hele gezin en blijven waar ze zijn.
const EIGEN = ['me', 'lvl', 'blad', 'ster', 'dif', 'gd', 'dt', 'dagen', 'boek', 'av', 'gaz', 'park', 'jap', 'vers', 'qz', 'les', 'gol', 'bew', 'leer', 'taal', 'fid'], GEZIN = ['naam', 'namen', 'prof', 'snd', 'muz', 'donker', 'eigen', 'stars', 'fst'];
// KVOOR: alles van vóór de eerste splitsing. KNA: de stand die er was voordat een volwassene een kopie terugzette.
const KVOOR = KEY + '-voor-profiel', KNA = KEY + '-na-profiel', RUIMTE = 150000, PN = n => 'n:' + n;
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), kopie = o => JSON.parse(JSON.stringify(o)), leesK = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const eigenK = () => EIGEN.concat((isObj(S.prof) && Array.isArray(S.prof.eigen) ? S.prof.eigen : []).filter(k => typeof k === 'string' && !EIGEN.includes(k) && !GEZIN.includes(k)));
const pakEigen = o => { const r = {}; eigenK().forEach(k => { if (o[k] !== undefined) r[k] = o[k]; }); return r; };
const kinderen = p => Object.keys(p).filter(k => k.slice(0, 2) === 'n:');
// Nakijken bij het begin. Een kind dat we niet kennen, bijvoorbeeld uit een nieuwere versie, blijft gewoon staan.
function profNa() {
  const o = isObj(S.prof) ? S.prof : {}; S.prof = { eigen: Array.isArray(o.eigen) ? o.eigen : [] }; const p = {}; S.prof.eigen = eigenK();
  kinderen(o).forEach(k => { if (isObj(o[k])) p[k] = pakEigen(schoon(Object.assign({}, o[k]))); });
  if (typeof o.sinds === 'string') p.sinds = o.sinds; if (o.terug === 1) p.terug = 1; p.eigen = S.prof.eigen; p.van = typeof o.van === 'string' && o.van.slice(0, 2) === 'n:' ? o.van : PN(S.naam);
  // In een oudere versie kan de naam veranderd zijn, terwijl de losse gegevens nog van het vorige kind zijn
  if (!kinderen(p).length) p.van = PN(S.naam);
  if (p.van !== PN(S.naam)) { const v = p.van.slice(2); if (!p[PN(S.naam)] && v && !S.namen.includes(v)) p.van = PN(S.naam); else S.naam = !v || GOEDN.test(v) ? v : S.naam; }
  if (p.van === PN(S.naam)) delete p[p.van]; S.prof = p;
  const naam = n => typeof n === 'string' && n.length <= NMAX && GOEDN.test(n);
  p.oud = (Array.isArray(o.oud) ? o.oud : []).filter((n, i, l) => naam(n) && !p[PN(n)] && p.van !== PN(n) && l.indexOf(n) === i).slice(0, 20);
  p.weg = (Array.isArray(o.weg) ? o.weg : []).filter(q => isObj(q) && naam(q.n) && isObj(q.o)).slice(0, WEGN).map(q => Object.assign({ n: q.n, t: Number.isFinite(q.t) ? q.t : 0, o: pakEigen(schoon(Object.assign({}, q.o))) }, q.r ? { r: 1 } : {}));
  p.af = (Array.isArray(o.af) ? o.af : []).filter(k => typeof k === 'string' && k.slice(0, 2) === 'n:' && !p[k] && p.van !== k).slice(-20);
  p.rev = {}; kinderen(p).concat(p.van).forEach(k => { const v = isObj(o.rev) ? o.rev[k] : 0; p.rev[k] = Number.isInteger(v) && v > 0 && v < 1e9 ? v : 0; });
  kinderen(p).concat(PN(S.naam)).forEach(k => { const n = k.slice(2); if (n && n.length <= NMAX && GOEDN.test(n) && !S.namen.includes(n)) S.namen.push(n); });
}
profNa();
const isLeeg = o => !(o.ster || []).some(Boolean) && !(o.boek || []).length && !(o.dagen || []).length && ![o.av, o.gaz, o.park, o.bew].some(v => isObj(v) && Object.keys(v).length) && !(isObj(o.leer) && [o.leer.d, o.leer.b].some(v => isObj(v) && Object.keys(v).length));
const sterren = o => (o.ster || []).reduce((a, b) => a + b, 0), sterTekst = o => sterren(o) === 1 ? vt('1 ster') : vt`${sterren(o)} sterren`;
// Sterren en diploma's samen, voor alles wat bewaard of teruggezet wordt
const dipAantal = o => isObj(o.leer) && isObj(o.leer.d) ? Object.keys(o.leer.d).length : 0, dipTekst = o => dipAantal(o) === 1 ? vt('1 diploma') : vt`${dipAantal(o)} diploma’s`, watTekst = o => dipAantal(o) ? vt`${sterTekst(o)} en ${dipTekst(o)}` : sterTekst(o);
// Ook wie alleen nog maar geoefend heeft, heeft iets te verliezen
const heeftIets = o => !isLeeg(o) || isObj(o.leer) && [o.leer.i, o.leer.p, o.leer.o].some(v => isObj(v) && Object.keys(v).length) || !!o.fid;
// Is de opslag er wel? In sommige browsers staat hij uit. Dan wordt niets bewaard en valt er ook niets te verliezen.
const geenOpslag = () => { if (leesK(KEY) !== null) return false; try { localStorage.setItem(KEY + '-proef', '1'); localStorage.removeItem(KEY + '-proef'); return false; } catch (e) { return true; } };
// Zet alles in één keer op zijn plek, of verandert niets. l = [sleutel, tekst] of [sleutel, null] om weg te halen; ruim = er moet daarna nog plaats zijn.
function allesOfNiets(l, ruim) {
  const oud = l.map(q => [q[0], leesK(q[0])]), zet = q => q[1] === null ? localStorage.removeItem(q[0]) : localStorage.setItem(q[0], q[1]);
  try { l.forEach(zet); if (ruim) { localStorage.setItem(KEY + '-proef', 'x'.repeat(ruim)); localStorage.removeItem(KEY + '-proef'); } return true; } catch (e) {
    // eerst terugzetten wat daardoor kleiner wordt, daarna past de rest weer
    try { localStorage.removeItem(KEY + '-proef'); } catch (z) { } oud.map(q => [q, (q[1] || '').length - (leesK(q[0]) || '').length]).sort((a, b) => a[1] - b[1]).map(q => q[0]).forEach(q => { try { zet(q); } catch (z) { } }); return false;
  }
}
const alsTekst = s => JSON.stringify(SND0 === null ? s : Object.assign({}, s, { snd: SND0 }));
const vandaag = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
// ---------- Twee vensters tegelijk open ----------
// In een browser kan het spel in twee vensters open staan. LAATST is de tekst die dit venster het laatst las of schreef.
// Staat er iets anders, dan heeft een ander venster bewaard: dan voegen we per kind samen, zodat geen van beide iets wist.
let LAATST = leesK(KEY); const zelfde = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function leesTekst(t) { const oud = S; try { const o = JSON.parse(t); if (!isObj(o)) throw Error('geen gegevens'); S = Object.assign({ me: { k: 0, hat: 'bloemen', bg: 0 } }, o); schoon(S); namenNa(); profNa(); return S; } finally { S = oud; } }
const alleKinderen = s => { const r = {}; kinderen(s.prof).forEach(k => { r[k] = s.prof[k]; }); r[s.prof.van] = pakEigen(s); return r; };
// b = zoals het was, w = van dit venster, z = van het andere. Wat maar één van beide veranderde, wint.
// Heeft het andere venster een kind minder vaak bewaard dan wij, dan had het ons nieuwste nog niet gezien: dan is het onze nieuwer.
const lijst3 = (b, w, z) => z.filter(v => !b.some(q => zelfde(q, v)) || w.some(q => zelfde(q, v))).concat(w.filter(v => !b.some(q => zelfde(q, v)) && !z.some(q => zelfde(q, v))));
function beide(k, b, w, z) { // allebei veranderd: dan telt alles wat verdiend is
  // Spellen die nog niet af zijn: per spel telt wat veranderde, en anders het nieuwste. Is het in één venster uit, dan is het uit
  if (k === 'bew') { const B = b || {}, W = w || {}, Z = z || {}, o = {}; Object.keys(Object.assign({}, W, Z)).forEach(q => { const v = zelfde(W[q], B[q]) ? Z[q] : zelfde(Z[q], B[q]) || !Z[q] ? W[q] : !W[q] || W[q].t < Z[q].t ? Z[q] : W[q]; if (v) o[q] = v; }); return Object.keys(o).length ? o : undefined; }
  const meest = (f, o) => { Object.keys(z).forEach(q => { o[q] = o[q] === undefined ? z[q] : f(o[q], z[q]); }); return o; };
  if (w === undefined || z === undefined) return w === undefined ? z : w; if (k === 'ster') return w.map((v, i) => Math.max(v, z[i], b ? z[i] + v - b[i] : 0));
  if (k === 'leer') return leerSamen(w, z); if (k === 'fid') return Math.min(w, z); if (k === 'gaz' || k === 'park') return meest(Math.max, w); if (k === 'av') return meest((x, y) => (x - 1 | y - 1) + 1, w); if (k === 'jap') return w.map((v, i) => v | z[i]);
  return k === 'les' || k === 'gol' || k === 'dagen' ? w.concat(z.filter(v => w.indexOf(v) < 0)) : w;
}
function voegSamen(b, z) {
  const w = S, schoonW = leesTekst(alsTekst(S)), B = alleKinderen(b), W = alleKinderen(schoonW), Z = alleKinderen(z), echt = alleKinderen(w), uit = {}, van = w.prof.van, open = !!cur && !!app.querySelector('.ward,.sheet,.blz');
  Object.keys(Object.assign({}, Z, W)).forEach(k => {
    if (!W[k]) { if (!(B[k] && zelfde(B[k], Z[k]))) uit[k] = Z[k]; return; }
    if (!Z[k]) { if (!(B[k] && z.prof.af.includes(k) && zelfde(B[k], W[k]))) uit[k] = echt[k]; return; }
    const o = uit[k] = {}, meer = (z.prof.rev[k] || 0) - (w.prof.rev[k] || 0); Object.keys(Object.assign({}, W[k], Z[k])).forEach(q => { const bq = B[k] ? B[k][q] : undefined, v = zelfde(W[k][q], Z[k][q]) || meer < 0 || k === van && open && (q === 'me' || q === 'boek') ? echt[k][q] : !meer && !zelfde(Z[k][q], bq) ? beide(q, undefined, echt[k][q], Z[k][q]) : zelfde(W[k][q], bq) ? Z[k][q] : zelfde(Z[k][q], bq) ? echt[k][q] : beide(q, bq, echt[k][q], Z[k][q]); if (v !== undefined) o[q] = v; });
  });
  let nu = van; if (!uit[nu]) { if (cur) uit[nu] = echt[nu]; else nu = z.prof.van; }
  const nw = {}, eigen = b.prof.eigen.concat(w.prof.eigen, z.prof.eigen); Object.keys(Object.assign({}, w, z)).forEach(q => { if (eigen.includes(q) || q === 'naam' || q === 'namen' || q === 'prof') return; const v = q === 'fst' ? feestSamen(w[q], z[q]) : zelfde(schoonW[q], b[q]) ? z[q] : w[q]; if (v !== undefined) nw[q] = v; });
  nw.eigen = w.eigen; nw.eigen.splice(0, nw.eigen.length, ...lijst3(b.eigen, w.eigen.slice(), z.eigen)); if (SND0 !== null) { SND0 = zelfde(schoonW.snd, b.snd) ? z.snd : schoonW.snd; nw.snd = w.snd; }
  nw.naam = nu === van ? w.naam : z.naam; Object.assign(nw, uit[nu]); delete uit[nu]; nw.namen = lijst3(b.namen, w.namen, z.namen);
  Object.keys(uit).concat(nu).forEach(k => { const n = k.slice(2); if (n && GOEDN.test(n) && !nw.namen.includes(n)) nw.namen.push(n); });
  const P = nw.prof = uit, p = w.prof, zp = z.prof; P.eigen = eigen.filter((q, i) => eigen.indexOf(q) === i); P.van = nu; P.rev = {}; kinderen(P).concat(nu).forEach(k => { P.rev[k] = Math.max(p.rev[k] || 0, zp.rev[k] || 0) + (Z[k] && !zelfde(k === nu ? pakEigen(nw) : P[k], Z[k]) ? 1 : 0); }); if (zp.sinds || p.sinds) P.sinds = zp.sinds || p.sinds; else if (zp.terug || p.terug) P.terug = 1;
  P.oud = lijst3(b.prof.oud, p.oud, zp.oud).filter(n => !P[PN(n)] && nu !== PN(n)); P.weg = lijst3(b.prof.weg, schoonW.prof.weg, zp.weg).sort((x, y) => y.t - x.t).slice(0, WEGN); P.af = p.af.concat(zp.af).filter((k, i, l) => l.indexOf(k) === i && !P[k] && k !== nu).slice(-20); return nw;
}
// Haalt binnen wat een ander venster bewaarde. Kost bijna niets als er niets is veranderd.
function samen() {
  const t = leesK(KEY); if (t === LAATST || t === null) return false; let z; try { z = leesTekst(t); } catch (e) { return false; }
  try { S = voegSamen(leesTekst(LAATST || '{}'), z); } catch (e) { return false; } LAATST = t; return true;
}
// Een ander venster heeft bewaard. Schreven beide op hetzelfde moment, dan kan daar iets ontbreken wat wij wel hebben.
// Zodra het even stil is, kijken we dat na en schrijven we het terug. Hooguit 20 keer per minuut, zodat twee vensters elkaar nooit bezig houden.
let TERUGS = [], NAZIEN = 0; const kern = s => { const k = alleKinderen(s); return JSON.stringify([Object.keys(k).sort().map(q => [q, eigenK().map(e => k[q][e])]), s.namen.slice().sort(), s.eigen, s.prof.weg, s.fst]); };
function nazien() {
  samen(); const t = leesK(KEY); if (t === null) return; let z; try { z = leesTekst(t); } catch (e) { return; } if (kern(leesTekst(alsTekst(S))) === kern(z)) return;
  const nu = Date.now(); TERUGS = TERUGS.filter(q => nu - q < 60000); if (TERUGS.length < 20) { TERUGS.push(nu); schrijfS(); }
}
window.addEventListener('storage', e => {
  if (e.key !== KEY || e.newValue === null) return; clearTimeout(NAZIEN); NAZIEN = setTimeout(nazien, 150 + Math.random() * 150); if (samen() && !cur && app.querySelector('.home')) home();
});
const telBij = (s, k) => { const p = s.prof; if (p) p.rev = Object.assign({}, p.rev, { [k || p.van]: ((p.rev || {})[k || p.van] || 0) + 1 }); };
// Bewaart S. Is de opslag vol, dan gaan eerst de spellen eruit die nog niet af zijn, het oudste het eerst. Een ster telt meer dan een half spel.
function schrijfS() {
  const b = S.bew; if (!b) return schrijfT(); const l = Object.keys(b).sort((x, y) => b[x].t - b[y].t);
  for (let i = 0; i <= l.length; i++) { if (i === l.length) delete S.bew; else if (i) { S.bew = {}; l.slice(i).forEach(k => { S.bew[k] = b[k]; }); } if (schrijfT(true)) return true; if (LAATST === null) break; }
  if (schrijfT()) return true; S.bew = b; return false;
}
// Daarna de weggehaalde kinderen, het oudste het eerst
function schrijfT(een) {
  const oud = S.prof && S.prof.weg || []; for (let n = oud.length; n >= 0; n--) { if (n < oud.length) S.prof.weg = oud.slice(0, n); try { if (!n || n === oud.length) telBij(S); const t = alsTekst(S); localStorage.setItem(KEY, t); LAATST = t; return true; } catch (e) { if (een || LAATST === null) break; } }
  if (S.prof) S.prof.weg = oud; return false;
}
// Maakt nw de nieuwe stand. Lukt het bewaren niet, dan blijft alles zoals het was. min: zoveel weggehaalde kinderen moeten blijven.
function wordt(nw, meer, ruim, min) {
  if (geenOpslag()) { S = nw; return true; } const weg = nw.prof.weg || []; if (nw.prof === S.prof) nw.prof = Object.assign({}, nw.prof); telBij(nw); if (nw.prof[S.prof.van]) telBij(nw, S.prof.van);
  for (let n = weg.length; n >= (min || 0); n--) { if (n < weg.length) nw.prof = Object.assign({}, nw.prof, { weg: weg.slice(0, n) }); const t = alsTekst(nw); if (allesOfNiets((meer || []).concat([[KEY, t]]), ruim)) { S = nw; LAATST = t; return true; } } return false;
}
// Zonder de sleutels van het kind dat nu speelt, met die van een ander
const metEigen = (o, prof, naam) => { const nw = Object.assign({}, S); eigenK().forEach(k => { delete nw[k]; }); return schoon(Object.assign(nw, kopie(o), { prof, naam })); };
// Een nieuw kind begint met een Wiebel die nog niemand heeft, zodat je ziet wie er speelt
const nieuwKind = () => { const bezet = [S].concat(kinderen(S.prof).map(k => S.prof[k])).map(o => (o.me || {}).k), k = [0, 1, 2, 3, 4].find(i => !bezet.includes(i)); return pakEigen(schoon({ me: { k: k === undefined ? 0 : k, hat: 'bloemen', bg: 0 }, taal: TALENAAN ? TAAL : undefined })); };
// De allereerste naam op een tablet is van het kind dat al speelde: alles blijft gewoon staan
const eersteNaam = () => !S.naam && !S.namen.length && !kinderen(S.prof).length;
const nieuwNaam = n => PN(n) !== S.prof.van && !S.prof[PN(n)] && !eersteNaam();
// Waarmee kan een nieuw kind verdergaan? Wie er al was toen iedereen nog samen speelde, krijgt de stand van toen: die was ook van dit kind.
// Een naam die later is bijgekomen, krijgt een kopie van wie er nu speelt. Is er niets om mee verder te gaan, dan is er ook geen vraag.
function aanbod(n) {
  if (!nieuwNaam(n)) return null; const v = S.prof.oud.includes(n) && leesStand(KVOOR); if (v) { const o = pakEigen(schoon(Object.assign({}, v))); if (!isLeeg(o)) return { o, toen: 1 }; }
  return isLeeg(S) ? null : { o: pakEigen(S) };
}
const zonder = (l, v) => l.filter(q => q !== v);
// hoe: 'mee' (verdergaan met wat aanbod() geeft, zonder diploma's en badges: die haalt ieder kind zelf), 'nieuw' (leeg beginnen), of niets als het kind al eigen gegevens heeft
function wissel(n, hoe) {
  samen(); const naar = PN(n), namen = !n || S.namen.includes(n) ? S.namen : S.namen.concat(n), prof = Object.assign({}, S.prof); prof.af = zonder(prof.af, naar);
  if (naar === prof.van || eersteNaam()) { prof.van = naar; return wordt(Object.assign({}, S, { naam: n, namen, prof })); }
  const nieuw = !prof[naar], a = nieuw && hoe === 'mee' ? aanbod(n) : null, mijn = pakEigen(S), o = !nieuw ? prof[naar] : a ? Object.assign(a.o, { leer: undefined, fid: undefined }) : nieuwKind(), meer = [];
  // De eerste keer: bewaar alles zoals het nu is. Een kopie die er al is, blijft staan, behalve als die net is teruggezet.
  // Iedereen die er dan al is, mag later nog één keer kiezen: verdergaan met die kopie, of opnieuw beginnen.
  if (!prof.sinds) { if (S.prof.terug || leesK(KVOOR) === null) { const v = Object.assign({}, S); delete v.prof; meer.push([KVOOR, alsTekst(v)]); } prof.sinds = vandaag(); delete prof.terug; prof.oud = S.namen.filter(q => PN(q) !== prof.van && !prof[PN(q)]); }
  prof.oud = zonder(prof.oud, n); prof[prof.van] = mijn; delete prof[naar]; prof.van = naar;
  const nw = metEigen(o, prof, n); nw.namen = namen; return wordt(nw, meer, nieuw ? RUIMTE : 0);
}
function haalWeg(n) {
  samen(); const k = PN(n), nu = S.prof.van === k, o = nu ? pakEigen(S) : S.prof[k], prof = Object.assign({}, S.prof), namen = zonder(S.namen, n), min = o && heeftIets(o) ? 1 : 0;
  if (o) prof.af = zonder(prof.af, k).concat(k).slice(-20); if (min) prof.weg = [{ n, t: Date.now(), o }].concat(prof.weg).slice(0, WEGN);
  if (!nu) { delete prof[k]; return wordt(Object.assign({}, S, { namen, prof }), null, 0, min); }
  const leeg = prof['n:'] || nieuwKind(); delete prof['n:']; prof.van = 'n:'; prof.af = zonder(prof.af, 'n:'); const nw = metEigen(leeg, prof, ''); nw.namen = namen; return wordt(nw, null, 0, min);
}
// Een weggehaald kind terugzetten. Is er intussen een ander met die naam, dan krijgt dit kind er een letter bij. Geeft de naam terug.
function terugKind(i) {
  samen(); const e = S.prof.weg[i]; if (!e) return ''; const prof = Object.assign({}, S.prof, { weg: S.prof.weg.filter(q => q !== e) }), bij = n => n === S.naam ? S : prof[PN(n)], vol = n => S.namen.includes(n) && bij(n) && heeftIets(bij(n)); let n = e.n;
  for (let l = 0; vol(n) && l < 25; l++) n = e.n.slice(0, NMAX - 2).replace(/[ '-]+$/, '') + ' ' + String.fromCharCode(66 + l);
  prof.af = zonder(prof.af, PN(n)); prof.oud = zonder(prof.oud, n); const namen = S.namen.includes(n) ? S.namen : S.namen.concat(n), o = kopie(e.o); let nw;
  // Helpt er intussen een ander kind met hetzelfde getal bij het Wiebelfeest, dan krijgt dit kind straks een nieuw
  if (o.fid && kinderen(prof).concat(prof.van).some(k => k !== PN(n) && (k === prof.van ? S : prof[k]).fid === o.fid)) delete o.fid;
  if (prof.van === PN(n)) nw = metEigen(o, prof, n); else { prof[PN(n)] = o; nw = Object.assign({}, S, { prof }); } nw.namen = namen; return wordt(nw, null, 0, prof.weg.length) ? n : '';
}
// Eén kind krijgt de stand van toen iedereen nog samen speelde, bijvoorbeeld als het per ongeluk opnieuw begon. Wat het nu heeft, komt bij de bewaarde kinderen (r).
function kindVanToen(n) {
  samen(); const v = leesStand(KVOOR); if (!v) return false; const k = PN(n), nu = S.prof.van === k, mijn = nu ? pakEigen(S) : S.prof[k], prof = Object.assign({}, S.prof), o = pakEigen(schoon(Object.assign({}, v))), min = mijn && heeftIets(mijn) ? 1 : 0;
  // Diploma's en wat het kind heeft geoefend, zijn van het kind zelf en blijven: die waren er toen nog niet
  // Diploma's en oefening uit de kopie zijn alleen van het kind dat toen speelde
  if (v.naam !== n) delete o.leer;
  // De taal van nu blijft ook: die kan intussen veranderd zijn
  if (mijn && mijn.taal) o.taal = mijn.taal;
  // En wie het hielp bij het Wiebelfeest ook
  if (mijn && mijn.fid) o.fid = mijn.fid; else delete o.fid;
  if (mijn && mijn.leer) o.leer = o.leer ? leerSamen(o.leer, mijn.leer) : kopie(mijn.leer);
  if (min) prof.weg = [{ n, t: Date.now(), o: mijn, r: 1 }].concat(prof.weg).slice(0, WEGN); prof.oud = zonder(prof.oud, n); let nw; if (nu) nw = metEigen(o, prof, n); else { prof[k] = o; nw = Object.assign({}, S, { prof }); telBij(nw, k); } nw.namen = S.namen; return wordt(nw, null, 0, min);
}
function hernoem(n, naar) {
  if (n === naar) return true; samen(); const prof = Object.assign({}, S.prof), nw = Object.assign({}, S, { prof, namen: S.namen.map(q => q === n ? naar : q) }); prof.oud = prof.oud.map(q => q === n ? naar : q); prof.af = zonder(prof.af, PN(naar));
  if (prof.van === PN(n)) { prof.van = PN(naar); nw.naam = naar; prof.af = prof.af.concat(PN(n)); } else if (prof[PN(n)]) { prof[PN(naar)] = prof[PN(n)]; delete prof[PN(n)]; prof.af = prof.af.concat(PN(n)); } return wordt(nw);
}
const VOLK = 'De opslag van dit apparaat is vol. Er is niets veranderd en alles is er nog. Vraag een volwassene om bladzijden uit het stickerboek of een naam weg te halen.';
// ---------- Kopieën terugzetten, voor volwassenen ----------
function leesStand(k) { try { const o = JSON.parse(leesK(k)); return isObj(o) ? o : null; } catch (e) { return null; } }
// Wie er in een kopie zitten, zodat je weet wat je terugzet
function watErin(o) {
  const p = isObj(o.prof) ? o.prof : {}, l = kinderen(p).filter(k => isObj(p[k])).map(k => [k.slice(2), p[k]]), nu = typeof o.naam === 'string' ? o.naam : ''; l.unshift([nu, o]);
  return l.map(q => { const n = GOEDN.test(q[0]) ? q[0] : vt('zonder naam'); return `${n}: ${watTekst({ ster: Array.isArray(q[1].ster) ? q[1].ster.filter(Number.isFinite) : [], leer: q[1].leer })}`; }).join(', ');
}
function zetTerug(k) {
  samen();
  // Geluid, muziek en het donkere scherm blijven zoals ze nu op deze tablet staan; eigen vragen van na de kopie blijven erbij
  const o = leesStand(k), nu = S; if (!o) return false; S = schoon(Object.assign({}, o)); const er = S.eigen.map(q => JSON.stringify(q));
  S.eigen = S.eigen.concat(nu.eigen.filter(q => !er.includes(JSON.stringify(q)))); S.snd = nu.snd; S.muz = nu.muz; if (nu.donker === undefined) delete S.donker; else S.donker = nu.donker;
  const af = Object.keys(alleKinderen(nu)), weg = nu.prof.weg; if (k === KVOOR) S.prof = { terug: 1 }; namenNa(); S.prof = Object.assign({}, isObj(S.prof) ? S.prof : {}, { af, rev: Object.keys(nu.prof.rev).reduce((r, k) => { r[k] = nu.prof.rev[k] + 1; return r; }, {}) });
  // Wie was weggehaald en niet in de kopie zit, blijft bewaard
  if (!(S.prof.weg || []).length) S.prof.weg = weg; profNa(); feestTerug(nu); const tekst = alsTekst(S); if (!allesOfNiets([[KNA, alsTekst(nu)], [KEY, tekst]])) { S = nu; return false; } LAATST = tekst; begroet = ''; return true;
}
// Een dag in cijfers: 24-12-2026, in Amerika 12/24/2026
const dagKort = d => { const a = d.getDate(), m = d.getMonth() + 1, j = d.getFullYear(); return isNl() ? `${a}-${m}-${j}` : TAAL === 'en-US' ? `${m}/${a}/${j}` : `${a}/${m}/${j}`; };
function kopieen(api, c, voor) {
  samen(); const v = leesStand(KVOOR), na = leesStand(KNA), W = S.prof.weg; if (!v && !na && !W.length) return;
  const d = el('div', 'kopie', `<h3>${vt('Voor volwassenen: terugzetten')}</h3>`); c.insertBefore(d, voor || null);
  const vraag = (t, p, nee, ja, f) => { rust(); const h = el('div', 'hulp', '', api.stage), k = el('div', 'hulpk', `<h2>${t}</h2><p>${p}</p>`, h), a = el('div', 'acties', '', k); btn('big', nee, a, () => { rust(); tick(); h.remove(); }); btn('big weg2', ja, a, () => { rust(700); tick(); h.remove(); f(); }); };
  W.forEach((e, i) => {
    const dag = new Date(e.t); el('p', '', `${e.r ? vt`<b>${e.n}, zoals het was voor het terugzetten</b>` : vt`<b>${e.n} is weggehaald</b>`}<br>${!e.t ? watTekst(e.o) : e.r ? vt`${watTekst(e.o)}, bewaard op ${dagKort(dag)}` : vt`${watTekst(e.o)}, weggehaald op ${dagKort(dag)}`}`, d);
    btn('big b2', vt`${e.n} terugzetten`, d, () => vraag(vt`${e.n} terugzetten?`, vt`Dan staat ${e.n} weer bij de namen, met ${watTekst(e.o)}, de stickers en het stickerboek. Van de andere kinderen verandert niets.`, vt('Nee'), vt('Ja, terugzetten'), () => { const n = terugKind(S.prof.weg.findIndex(q => q.t === e.t && q.n === e.n)); if (!n) { bad(); return meld(api, vt(VOLK)); } good(); rust(); d.remove(); kopieen(api, c, voor); meld(api, n === e.n ? vt`${n} staat weer bij de namen.` : vt`${n} staat weer bij de namen. Er was al een ander kind dat ${e.n} heet.`); }));
  });
  if (W.length) el('p', 'klein', vt('De app bewaart de laatste twee kinderen die zijn weggehaald, zolang er plaats is.'), d);
  const rij = (titel, o, k) => {
    el('p', '', `<b>${titel}</b><br>${watErin(o)}`, d); btn('big b2', vt('Deze kopie terugzetten'), d, () => vraag(vt('Deze kopie terugzetten?'), vt`Dan zie je weer: ${watErin(o)}. Zoals het nu is, wordt eerst apart bewaard, zodat je het hier weer kunt terughalen.`, vt('Nee'), vt('Verder'), () =>
      vraag(vt('Weet je het zeker?'), vt`Nu staat er: ${watErin(S)}. Dat gaat van het scherm en wordt als kopie bewaard.` + (na && k !== KNA ? ' ' + vt`De vorige apart bewaarde kopie (${watErin(na)}) verdwijnt daardoor.` : ''), vt('Nee, laat alles zo'), vt('Ja, terugzetten'), () => { if (zetTerug(k)) { good(); rust(); home(); } else { bad(); meld(api, vt('Het terugzetten is niet gelukt, want de opslag is vol. Er is niets veranderd.')); } })));
  };
  if (v) rij(vt('Zoals het was voordat elk kind zijn eigen voortgang kreeg'), v, KVOOR);
  if (v && S.namen.length) btn('big b2', vt('Alleen voor één kind'), d, () => {
    rust(); tick(); const h = el('div', 'hulp', '', api.stage), k = el('div', 'hulpk', `<h2>${vt('Voor welk kind?')}</h2><p>${vt`Dat kind gaat verder met alles van toen iedereen nog samen speelde: ${sterTekst(pakEigen(schoon(Object.assign({}, v))))}. Van de andere kinderen verandert niets.`}</p>`, h), a = el('div', 'acties', '', k);
    S.namen.forEach(n => btn('big b2', n, a, () => { h.remove(); const p = S.prof.van === PN(n) ? S : S.prof[PN(n)], w = p && heeftIets(p); vraag(vt`${n} zoals toen?`, w ? [vt`${n} heeft nu ${sterTekst(p)}. Dat wordt hier apart bewaard, zodat je het weer kunt terughalen.`, p.leer && Object.keys(p.leer.d).length ? vt`De diploma’s van ${n} blijven gewoon staan.` : '', W.length >= WEGN ? vt`${W[WEGN - 1].n} (${watTekst(W[WEGN - 1].o)}) verdwijnt dan uit deze lijst.` : ''].filter(Boolean).join(' ') : vt`${n} heeft nu nog geen sterren of stickers.`, vt('Nee'), vt('Ja, terugzetten'), () => { if (!kindVanToen(n)) { bad(); return meld(api, vt(VOLK)); } good(); rust(); d.remove(); kopieen(api, c, voor); meld(api, vt`${n} gaat verder met alles van toen.`); }); }));
    btn('big', vt('Terug'), a, () => { rust(); tick(); h.remove(); });
  }); if (na) rij(vt('Zoals het was voordat er een kopie werd teruggezet'), na, KNA);
}
// Een knop die je twee tellen vasthoudt. Kort tikken doet niets, behalve zeggen wat je moet doen.
function houdKnop(cls, t, par, f) {
  let klok = 0; const b = btn(cls + ' houd', `<span>${t}</span>`, par, () => { if (!b.classList.contains('vast')) zeg(vt('Houd de knop twee tellen vast.')); }), los = () => { clearTimeout(klok); klok = 0; b.classList.remove('vast'); };
  const begin = () => { if (klok) return; tick(); b.classList.add('vast'); klok = setTimeout(() => { klok = 0; if (b.isConnected !== false && document.body.contains(b)) f(); }, 2000); };
  b.addEventListener('pointerdown', e => { if (!e.button) begin(); }); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(q => b.addEventListener(q, los));
  // Op een aanraakscherm komt er geen pointerleave als je vinger van de knop schuift
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) los(); });
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) begin(); } }); b.addEventListener('keyup', los); return b;
}
// De gegevens zijn niet te lezen, maar er is nog een kopie: zeg waar die staat
(() => {
  let stuk = false; try { stuk = LAATST !== null && !isObj(JSON.parse(LAATST)); } catch (e) { stuk = true; } if (!stuk || !leesStand(KVOOR) && !leesStand(KNA)) return;
  setTimeout(() => { const t = vt('De sterren en stickers op dit apparaat zijn niet meer te lezen, maar er is nog een kopie. Vraag een volwassene om op de i te tikken en de kopie terug te zetten.'), m = el('div', 'melding vol', t, document.body); m.setAttribute('role', 'status'); zeg(t); setTimeout(() => m.remove(), 20000); }, 600);
})();
// ---------- Kiezen wie er speelt ----------
// Op het beginscherm: de kleine Wiebels van de anderen. Tik erop om te wisselen.
const anderen = () => kinderen(S.prof).filter(k => S.namen.includes(k.slice(2))).slice(0, 3).map(k => `<i>${wSvg(S.prof[k].me.k, S.prof[k].me)}</i>`).join('');
const wieNu = () => !S.namen.length ? vt('Wie ben jij?') : !S.naam ? vt('Wie speelt er nu?') : S.namen.length > 1 || anderen() ? vt`${S.naam} speelt nu` : groet();
const poppetje = q => { const o = PN(q) === S.prof.van ? S : S.prof[PN(q)]; return o ? wSvg(o.me.k, o.me) : svg(C(50, 50, 40, 'rgba(23,59,66,.18)') + tx('?', 50, 70, 58, 'currentColor'), 100, 100); };
