// ---------- Elk kind zijn eigen voortgang ----------
// Wat los in S staat, is van het kind dat nu speelt; daarom hoeft geen enkel spel iets van de andere kinderen te weten.
// S.prof bewaart de andere kinderen onder 'n:' + naam ('n:' alleen is spelen zonder naam). Verder staat daarin:
// van = van wie de losse gegevens zijn, eigen = welke sleutels bij een kind horen, sinds = de dag van de eerste splitsing.
// Foto's, eigen vragen, geluid, muziek en het donkere scherm zijn van het hele gezin en blijven waar ze zijn.
const EIGEN = ['me', 'lvl', 'blad', 'ster', 'dif', 'gd', 'dt', 'dagen', 'boek', 'av', 'gaz', 'jap', 'vers', 'qz', 'les', 'leer'], GEZIN = ['naam', 'namen', 'prof', 'snd', 'muz', 'donker', 'eigen', 'stars'];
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
  kinderen(p).concat(PN(S.naam)).forEach(k => { const n = k.slice(2); if (n && n.length <= NMAX && GOEDN.test(n) && !S.namen.includes(n)) S.namen.push(n); });
}
profNa();
const isLeeg = o => !(o.ster || []).some(Boolean) && !(o.boek || []).length && !(o.dagen || []).length && ![o.av, o.gaz].some(v => isObj(v) && Object.keys(v).length);
const sterren = o => (o.ster || []).reduce((a, b) => a + b, 0);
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
// Maakt nw de nieuwe stand. Lukt het bewaren niet, dan blijft alles zoals het was.
function wordt(nw, meer, ruim) { if (geenOpslag() || allesOfNiets((meer || []).concat([[KEY, alsTekst(nw)]]), ruim)) { S = nw; return true; } return false; }
// Zonder de sleutels van het kind dat nu speelt, met die van een ander
const metEigen = (o, prof, naam) => { const nw = Object.assign({}, S); eigenK().forEach(k => { delete nw[k]; }); return schoon(Object.assign(nw, kopie(o), { prof, naam })); };
// Een nieuw kind begint met een Wiebel die nog niemand heeft, zodat je ziet wie er speelt
const nieuwKind = () => { const bezet = [S].concat(kinderen(S.prof).map(k => S.prof[k])).map(o => (o.me || {}).k), k = [0, 1, 2, 3, 4].find(i => !bezet.includes(i)); return pakEigen(schoon({ me: { k: k === undefined ? 0 : k, hat: 'bloemen', bg: 0 } })); };
// De allereerste naam op een tablet is van het kind dat al speelde: alles blijft gewoon staan
const eersteNaam = () => !S.naam && !S.namen.length && !kinderen(S.prof).length;
// Moet je eerst kiezen tussen verdergaan en opnieuw beginnen?
const moetKiezen = n => PN(n) !== S.prof.van && !S.prof[PN(n)] && !eersteNaam() && !isLeeg(S);
// hoe: 'mee' (een kopie van alles, behalve diploma's en badges: die haalt ieder kind zelf), 'nieuw' (leeg beginnen), of niets als het kind al eigen gegevens heeft
function wissel(n, hoe) {
  const naar = PN(n), namen = !n || S.namen.includes(n) ? S.namen : S.namen.concat(n), prof = Object.assign({}, S.prof);
  if (naar === prof.van || eersteNaam()) { prof.van = naar; return wordt(Object.assign({}, S, { naam: n, namen, prof })); }
  const nieuw = !prof[naar], mijn = pakEigen(S), o = !nieuw ? prof[naar] : hoe === 'mee' ? Object.assign({}, mijn, { leer: undefined }) : nieuwKind(), meer = [];
  prof[prof.van] = mijn; delete prof[naar]; prof.van = naar;
  // De eerste keer: bewaar alles zoals het nu is. Een kopie die er al is, blijft staan, behalve als die net is teruggezet.
  if (!prof.sinds) { if (S.prof.terug || leesK(KVOOR) === null) { const v = Object.assign({}, S); delete v.prof; meer.push([KVOOR, alsTekst(v)]); } prof.sinds = vandaag(); delete prof.terug; }
  const nw = metEigen(o, prof, n); nw.namen = namen; return wordt(nw, meer, nieuw ? RUIMTE : 0);
}
function haalWeg(n) {
  const prof = Object.assign({}, S.prof), namen = S.namen.filter(q => q !== n); if (prof.van !== PN(n)) { delete prof[PN(n)]; return wordt(Object.assign({}, S, { namen, prof })); }
  const o = prof['n:'] || nieuwKind(); delete prof['n:']; prof.van = 'n:'; const nw = metEigen(o, prof, ''); nw.namen = namen; return wordt(nw);
}
function hernoem(n, naar) {
  if (n === naar) return true; const prof = Object.assign({}, S.prof), nw = Object.assign({}, S, { prof, namen: S.namen.map(q => q === n ? naar : q) });
  if (prof.van === PN(n)) { prof.van = PN(naar); nw.naam = naar; } else if (prof[PN(n)]) { prof[PN(naar)] = prof[PN(n)]; delete prof[PN(n)]; } return wordt(nw);
}
const VOLK = 'De opslag van dit apparaat is vol. Er is niets veranderd en alles is er nog. Vraag een volwassene om bladzijden uit het stickerboek of een naam weg te halen.';
// ---------- Kopieën terugzetten, voor volwassenen ----------
function leesStand(k) { try { const o = JSON.parse(leesK(k)); return isObj(o) ? o : null; } catch (e) { return null; } }
// Wie er in een kopie zitten, zodat je weet wat je terugzet
function watErin(o) {
  const p = isObj(o.prof) ? o.prof : {}, l = kinderen(p).filter(k => isObj(p[k])).map(k => [k.slice(2), p[k]]), nu = typeof o.naam === 'string' ? o.naam : ''; l.unshift([nu, o]);
  return l.map(q => { const s = sterren({ ster: Array.isArray(q[1].ster) ? q[1].ster.filter(Number.isFinite) : [] }), n = GOEDN.test(q[0]) ? q[0] : 'zonder naam'; return s === 1 ? `${n}: 1 ster` : `${n}: ${s} sterren`; }).join(', ');
}
function zetTerug(k) {
  // Geluid, muziek en het donkere scherm blijven zoals ze nu op deze tablet staan; eigen vragen van na de kopie blijven erbij
  const o = leesStand(k), nu = S; if (!o) return false; S = schoon(Object.assign({}, o)); const er = S.eigen.map(q => JSON.stringify(q));
  S.eigen = S.eigen.concat(nu.eigen.filter(q => !er.includes(JSON.stringify(q)))); S.snd = nu.snd; S.muz = nu.muz; if (nu.donker === undefined) delete S.donker; else S.donker = nu.donker;
  if (k === KVOOR) S.prof = { terug: 1 }; namenNa(); profNa(); if (!allesOfNiets([[KNA, alsTekst(nu)], [KEY, alsTekst(S)]])) { S = nu; return false; } begroet = ''; return true;
}
function kopieen(api, c, voor) {
  const v = leesStand(KVOOR), na = leesStand(KNA); if (!v && !na) return;
  const d = el('div', 'kopie', '<h3>Voor volwassenen: een kopie terugzetten</h3>'); c.insertBefore(d, voor || null);
  const rij = (titel, o, k) => {
    el('p', '', `<b>${titel}</b><br>${watErin(o)}`, d); btn('big b2', 'Deze kopie terugzetten', d, () => vraag('Deze kopie terugzetten?', `Dan zie je weer: ${watErin(o)}. Zoals het nu is, wordt eerst apart bewaard, zodat je het hier weer kunt terughalen.`, 'Nee', 'Verder', () =>
      vraag('Weet je het zeker?', `Nu staat er: ${watErin(S)}. Dat gaat van het scherm en wordt als kopie bewaard.` + (na && k !== KNA ? ` De vorige apart bewaarde kopie (${watErin(na)}) verdwijnt daardoor.` : ''), 'Nee, laat alles zo', 'Ja, terugzetten', () => { if (zetTerug(k)) { good(); rust(); home(); } else { bad(); meld(api, 'Het terugzetten is niet gelukt, want de opslag is vol. Er is niets veranderd.'); } })));
  };
  const vraag = (t, p, nee, ja, f) => { rust(); const h = el('div', 'hulp', '', api.stage), k = el('div', 'hulpk', `<h2>${t}</h2><p>${p}</p>`, h), a = el('div', 'acties', '', k); btn('big', nee, a, () => { rust(); tick(); h.remove(); }); btn('big weg2', ja, a, () => { rust(700); tick(); h.remove(); f(); }); };
  if (v) rij('Zoals het was voordat elk kind zijn eigen voortgang kreeg', v, KVOOR); if (na) rij('Zoals het was voordat er een kopie werd teruggezet', na, KNA);
}
// ---------- Kiezen wie er speelt ----------
// Op het beginscherm: de kleine Wiebels van de anderen. Tik erop om te wisselen.
const anderen = () => kinderen(S.prof).filter(k => S.namen.includes(k.slice(2))).slice(0, 3).map(k => `<i>${wSvg(S.prof[k].me.k, S.prof[k].me)}</i>`).join('');
const wieNu = () => !S.namen.length ? 'Wie ben jij?' : !S.naam ? 'Wie speelt er nu?' : S.namen.length > 1 || anderen() ? `${S.naam} speelt nu` : groet();
const poppetje = q => { const o = PN(q) === S.prof.van ? S : S.prof[PN(q)]; return o ? wSvg(o.me.k, o.me) : svg(C(50, 50, 40, 'rgba(23,59,66,.18)') + tx('?', 50, 70, 58, 'currentColor'), 100, 100); };
