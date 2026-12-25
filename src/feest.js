// ---------- Het Wiebelfeest: één verhaal voor het hele gezin ----------
// Vijf vrienden maken het feest klaar. Elk van hen heeft twee klusjes, en een klusje is een gewoon spel op de leeftijd van wie er nu speelt.
// Het eerste klusje geeft een aanwijzing naar een volgende vriend, het tweede een schat. De vijf schatten samen openen de deur van de feestboom.
//
// S.fst is van het hele gezin (GEZIN in profiel.js):
//   r = het hoeveelste feest, z = het getal waar de volgorde en het slot uit volgen, v = bits: welke vrienden zijn gevonden,
//   h = voor elk van de tien klusjes wie er hielpen, s = bits: klusjes die twee kinderen samen aan één scherm deden,
//   p = hoe vaak een klusje eerlijk is geprobeerd zonder ster (0, 1 of 2), d = 1: de deur is open, w = hoe de helpers eruitzien, o = het vorige feest { r, l }.
// Een helper is een getal, S.fid, en dat hoort bij het kind zelf. Daarom blijft alles kloppen als een kind een andere naam krijgt, weggaat of terugkomt.
// Alles kan er alleen bij komen, dus twee vensters of een oude en een nieuwe kopie zijn altijd samen te voegen (feestSamen).
const FTAAK = 10, FHULP = 12, feestLeeg = () => ({ r: 1, z: 1 + rnd(2147483645), v: 0, h: range(FTAAK).map(() => []), s: 0, p: range(FTAAK).map(() => 0), d: 0, w: {} });
const feestHeel = (v, min, max, d) => Number.isInteger(v) && v >= min && v <= max ? v : d, feestIds = (l, max) => (Array.isArray(l) ? l : []).filter((v, i, q) => feestHeel(v, 1, 2147483646, 0) && q.indexOf(v) === i).sort((a, b) => a - b).slice(0, max || FHULP);
function feestMe(m) { const r = { k: feestHeel(m && m.k, 0, 4, 0) }; [['hat', HAT], ['face', FACE], ['neck', NECK], ['hand', HAND]].forEach(q => { const v = m && m[q[0]]; if (typeof v === 'string' && Object.prototype.hasOwnProperty.call(q[1], v)) r[q[0]] = v; }); return r; }
// Nakijken bij het laden. Is er iets kapot, dan blijft alles staan wat nog wel klopt
function feestSchoon(o) {
  if (o.fid !== undefined && !feestHeel(o.fid, 1, 2147483646, 0)) delete o.fid; if (o.fst === undefined) return; const F = o.fst; if (!isObj(F)) { delete o.fst; return; }
  const w = {}, h = range(FTAAK).map(i => feestIds(Array.isArray(F.h) ? F.h[i] : 0)); Object.keys(isObj(F.w) ? F.w : {}).filter(k => /^[1-9]\d{0,9}$/.test(k) && feestHeel(+k, 1, 2147483646, 0) && isObj(F.w[k])).slice(0, 24).forEach(k => { w[k] = feestMe(F.w[k]); });
  const n = o.fst = { r: feestHeel(F.r, 1, 99999, 1), z: feestHeel(F.z, 1, 2147483646, 1), v: feestHeel(F.v, 0, 31, 0), h, s: feestHeel(F.s, 0, 1023, 0), p: range(FTAAK).map(i => feestHeel(Array.isArray(F.p) ? F.p[i] : 0, 0, 2, 0)), d: F.d ? 1 : 0, w };
  h.forEach((l, i) => { if (l.length) n.v |= 1 << (i >> 1); }); if (isObj(F.o)) n.o = { r: feestHeel(F.o.r, 1, 99999, 1), l: feestIds(F.o.l) };
}
// Twee standen samen: alles wat in een van beide gedaan is, is gedaan. Het maakt niet uit welke van de twee eerst komt
function feestSamen(a, b) {
  if (!a || !b) return a || b; a = kopie(a); b = kopie(b); const w = {}; [a, b].forEach(F => Object.keys(F.w).forEach(k => { if (!w[k] || JSON.stringify(F.w[k]) > JSON.stringify(w[k])) w[k] = F.w[k]; })); const bij = (x, y) => feestIds(x.concat(y));
  if (a.r !== b.r) { const n = a.r > b.r ? a : b, v = a.r > b.r ? b : a; n.w = w; if (v.r === n.r - 1) n.o = { r: v.r, l: bij(n.o ? n.o.l : [], feestWie(v)) }; return n; }
  const n = { r: a.r, z: Math.min(a.z, b.z), v: a.v | b.v, h: a.h.map((l, i) => bij(l, b.h[i])), s: a.s | b.s, p: a.p.map((v, i) => Math.max(v, b.p[i])), d: a.d | b.d, w }, o = [a.o, b.o].filter(Boolean).sort((x, y) => y.r - x.r);
  if (o.length) n.o = o[1] && o[1].r === o[0].r ? { r: o[0].r, l: bij(o[0].l, o[1].l) } : o[0]; return n;
}
// Iedereen die bij dit feest hielp
const feestWie = F => feestIds([].concat(...F.h));
elkKind(feestSchoon);
IC.muziek = svg(line('M34 74 V24 L78 16 V64', 8, 'currentColor') + E(24, 76, 13, 10, 'currentColor') + E(68, 66, 13, 10, 'currentColor'), 100, 100);
// Een volwassene zette een kopie terug. Het feest gaat verder waar het was, en elk kind houdt zijn eigen getal
function feestTerug(nu) { S.fst = feestSamen(S.fst, nu.fst); if (!S.fst) delete S.fst; const z = alleKinderen(nu), al = []; Object.keys(z).forEach(k => { const o = k === S.prof.van ? S : S.prof[k]; if (o && z[k].fid) { o.fid = z[k].fid; al.push(o.fid); } }); kinderen(S.prof).concat(S.prof.van).forEach(k => { const o = k === S.prof.van ? S : S.prof[k]; if (o.fid && !(z[k] && z[k].fid === o.fid) && al.indexOf(o.fid) >= 0) delete o.fid; }); }
// Een oudere versie kan een kind gekopieerd hebben met het getal erbij. Dan houdt wie het eerst bij de namen stond het
(() => { const al = []; S.namen.map(PN).concat(S.prof.van, kinderen(S.prof)).filter((k, i, l) => l.indexOf(k) === i).forEach(k => { const o = k === S.prof.van ? S : S.prof[k]; if (!o || !o.fid) return; if (al.indexOf(o.fid) >= 0) delete o.fid; else al.push(o.fid); }); })();
// Het getal van dit kind. Het volgt uit de naam, zodat twee vensters hetzelfde kiezen, en schuift op als het al van een ander is
function feestIk() {
  if (S.fid) return S.fid; let n = 7; for (const c of 'n:' + S.naam) n = (n * 31 + c.charCodeAt(0)) % 2147483629; const F = S.fst, weg = (S.prof.weg || []).map(q => q.o.fid), bezet = v => weg.indexOf(v) >= 0 || kinderen(S.prof).some(k => S.prof[k].fid === v) || !!F && (!!F.w[v] || feestWie(F).indexOf(v) >= 0); n = n || 1; while (bezet(n)) n = n % 2147483600 + 1; return S.fid = n;
}
const feestKind = id => { if (S.fid === id) return { n: S.naam, me: S.me }; const k = kinderen(S.prof).find(q => S.prof[q].fid === id); return k ? { n: k.slice(2), me: S.prof[k].me } : { n: '', me: S.fst && S.fst.w[id] || { k: 0 } }; };
const feestPop = id => { const q = feestKind(id); return wSvg(q.me.k, q.me); }, feestNamen = l => l.map(id => feestKind(id).n).filter(Boolean).join(', ');

// ---------- Wat er in dit feest zit ----------
// Alles volgt uit z en r, zodat er bijna niets bewaard hoeft te worden en elk venster hetzelfde ziet
const feestDobbel = z => { let q = z % 2147483646 + 1; range(5).forEach(() => { q = q * 16807 % 2147483647; }); return n => { q = q * 16807 % 2147483647; return Math.floor(q / 2147483647 * n); }; };
const feestHussel = (l, d) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = d(i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
// In welke volgorde de vrienden komen: de eerste twee staan er meteen (ook als twee vensters elk een eigen begin maakten, anders loopt het verhaal vast), de eerste wijst naar de derde, de tweede naar de vierde, en die twee allebei naar de vijfde
const feestRij = F => feestHussel(range(5), feestDobbel(F.z)), feestDoel = (F, k) => { const l = feestRij(F), i = [2, 3, 4, 4, -1][l.indexOf(k)]; return i < 0 ? -1 : l[i]; };
const feestAf = (F, i) => F.h[i].length > 0, feestTel = (F, k) => (feestAf(F, 2 * k) ? 1 : 0) + (feestAf(F, 2 * k + 1) ? 1 : 0), feestSchat = (F, k) => feestTel(F, k) === 2, feestHart = (F, i) => F.h[i].length > 1 || !!(F.s >> i & 1);
const feestGevonden = (F, k) => !!F.v && (!!(F.v >> k & 1) || feestRij(F).indexOf(k) < 2), feestWijs = F => range(5).filter(k => !feestGevonden(F, k) && range(5).some(q => feestTel(F, q) && feestDoel(F, q) === k)), feestVol = F => range(5).every(k => feestSchat(F, k));
// Per leeftijd en per klusje de spellen die erbij passen. Geen spellen met een eigen kaart, geen lange partijen en geen spellen zonder einde
const FSPEL = [
  ['Tellen,Opruimen,Wat hoort bij elkaar?', 'Schaduw,Opruimen,Wat is er anders?', 'Letterregen,Wat hoort bij elkaar?,Schaduw', 'Pijlenpad,Doolhof,Louis de ontsnapper', 'Puzzel,Legpuzzel', 'Bubbels,Vissenvijver,Kiekeboe', 'Wie hoor je?,Zing na', 'Memory,Geluidenmemory,Wat is er anders?', 'Kiekeboe,Boter-kaas-en-eieren,Vissenvijver', 'Wat is er anders?,Schaduw,Louis de ontsnapper'],
  ['Sommen,Winkeltje,Klokkijken', 'Verschillen,Winkeltje,Namaken', 'Woorden,Letterregen,Kruiswoordjes', 'Doolhof,Pijlenpad,Louis de ontsnapper', 'Schuifpuzzel,Namaken,Verschillen', 'Notenrace,Bessenveld,Eikelgolf', 'Zing na,Wie hoor je?', 'Memory,Getallen onthouden', 'Boter-kaas-en-eieren,Eikelgolf,Mancala', 'Kruiswoordjes,Letterdoolhof,Klokkijken'],
  ['Tafels,Sommen,Winkeltje', 'Woordzoeker,Vissenvijver,Wat is er anders?', 'Boskrant,Letterregen,Woordzoeker', 'Letterdoolhof,Louis de ontsnapper,Hongerige rups', 'Legpuzzel,Schuifpuzzel', 'Tafelbubbels,Wiebelsprong,Vissenvijver', 'Zing na,Getallen onthouden', 'Wat is er anders?,Getallen onthouden,Zing na', 'Eikelgolf,Kastanjeboom,Mancala', 'Quiz,Springstenen,Klokkijken'],
  ['Breuken,Sommen', 'Wat hoort bij elkaar?,Bijenveld,Vuurvliegjes', 'Boskrant,Kruiswoord,Letterwoorden', 'Hoofdsteden,Engels,Springstenen', 'Vuurvliegjes,Schuifpuzzel,Japanse puzzel', 'Nachtrace,Letterregen,Bessenveld', 'Geluidenmemory,Getallen onthouden', 'Getallen onthouden,Geluidenmemory,Wat hoort bij elkaar?', 'Vier bessen,Bessenveld,Dammen', 'Raad het woord,Quiz,Springstenen'],
  ['Hersenkrakers,Getallenreeks', 'Bijenveld,Geheimschrift', 'Woordenbos,Letterwoorden,Engels', 'Donker doolhof,Letterdoolhof', 'Japanse puzzel,Sudoku', 'Priembubbels,Kastanjeboom', 'Getallen onthouden,Wat is er anders?', 'Wat is er anders?,Getallen onthouden', 'Omdraaien,Eikelgolf', 'Code kraken,Quiz,Geheimschrift,Getallenreeks']
].map(l => l.map(t => t.split(',')));
// Tien verschillende spellen. Elk feest begint een plek verder in de rijtjes; wissel = op een klusje een spel verder gekozen door het kind
function feestSpellen(a, r, wissel) {
  const L = FSPEL[a], uit = [], w = wissel || {}, zet = i => { if (i === FTAAK) return true; const l = L[i], b = r - 1 + (i > 1 && i % 3 === 0 ? 1 : 0); return range(l.length).some(k => { const n = l[(b + k) % l.length]; if (uit.indexOf(n) >= 0) return false; uit[i] = n; if (zet(i + 1)) return true; uit.length = i; return false; }); };
  zet(0); Object.keys(w).forEach(i => { const l = L[i], b = l.indexOf(uit[i]), k = range(l.length).map(q => l[(b + q) % l.length]).filter((n, q) => !q || uit.indexOf(n) < 0); uit[i] = k[w[i] % k.length]; }); return uit;
}
const feestG = (a, n) => GAMES[a].concat(MEER[a]).find(G => G.name === n), feestKleur = (a, G) => { const i = Math.max(GAMES[a].indexOf(G), MEER[a].indexOf(G)); return KL[i % KL.length]; };

// ---------- De teksten ----------
// ding: de schat, dan 'van' en 'naast' ervoor: andere talen hebben daar een eigen vorm voor. Alles wordt vertaald als het gelezen wordt (lijst2.js)
const FT = {
  vriend: [
    {
      vraag: ['Brom! Ik bak een honingtaart voor het feest. Maar mijn poten zijn te groot voor het kleine werk. Help jij mee?', 'Brom! Ik kook een pan soep voor iedereen. Dat is veel soep! Help jij mee?', 'Brom! Ik bak een berg pannenkoeken. Ik heb nu al trek. Help jij mee?'],
      klus: [['Help met het recept', 'Zorg dat alles klopt', 'Verdeel het eten'], ['Zoek de spullen voor de taart', 'Zoek wat er nog in de soep moet', 'Zoek de spullen voor het beslag']],
      dank: 'Brom, brom! Wat fijn. Kom, wij likken samen de lepel af.', schat: 'Brom! Het eten is klaar. Neem mijn honingpot maar mee. Hij is leeg, eerlijk waar. Hij past in het slot van de feestboom.',
      zoek: 'Zoek in het bos. Daar ruikt het naar honing.', raadsel: 'Zoek waar het overal groen is. Volg daar je neus, want het ruikt er zoet.', feest: 'Brom! Wie wil er nog een hapje?', ding: ['de honingpot', 'van de honingpot', 'naast de honingpot']
    }, {
      vraag: ['Koninklijk nieuws! De uitnodigingen moeten nog weg. Maar het is hier zo donker dat ik niets kan lezen. Help jij mee?', 'Koninklijk nieuws! Ik schrijf een feestlied. Maar de letters liggen overal. Help jij mee?', 'Koninklijk nieuws! Er komt een groot bord: hier is het feest. Help jij mee?'],
      klus: [['Maak de uitnodigingen', 'Zoek woorden voor het lied', 'Maak het bord'], ['Breng de post weg', 'Haal de zangers op', 'Wijs iedereen de weg']],
      dank: 'Voortreffelijk! Jij krijgt van mij de Orde van de Molshoop.', schat: 'Voortreffelijk, alles is geregeld! Neem mijn diamant. Die heb ik zelf opgegraven. Hij past in het slot van de feestboom.',
      zoek: 'Zoek in de grot. Daar woont een koning onder de grond.', raadsel: 'Zoek waar het altijd donker is, ook als de zon schijnt. Daar draagt iemand een kroon.', feest: 'Dit is een koninklijk feest!', ding: ['de diamant', 'van de diamant', 'naast de diamant']
    }, {
      vraag: ['Knip, knip! Ik maak slingers, wel honderd! Maar nu zit ik zelf in de knoop. Help jij mee?', 'Knip, knip! Ik maak hoedjes voor iedereen. Maar ze waaien steeds weg. Help jij mee?', 'Knip, knip! Ik maak een feestplaat. Maar ik heb hem per ongeluk in stukjes geknipt. Help jij mee?'],
      klus: [['Maak de slingers af', 'Maak de hoedjes mooi', 'Maak de plaat weer heel'], ['Vang de ballonnen', 'Vang de hoedjes', 'Vang de snippers']],
      dank: 'Knip, knip, hoera! Ik dans van blijdschap. Wel een beetje opzij.', schat: 'Knip, knip, klaar! Wat is het mooi! Hier is mijn schelp. Houd hem goed vast. Hij past in het slot van de feestboom.',
      zoek: 'Zoek op het strand. Daar hoor je knip, knip, knip.', raadsel: 'Zoek waar het water komt en weer gaat. Daar loopt iemand altijd opzij.', feest: 'Knip, knip! Dans je mee, een stapje opzij?', ding: ['de schelp', 'van de schelp', 'naast de schelp']
    }, {
      vraag: ['Oehoe! Vanavond zing ik het feestlied. Maar ik vergeet steeds hoe het gaat. Help jij mee?', 'Oehoe! Ik leer iedereen een dansje. Maar wat komt er ook alweer na de draai? Help jij mee?', 'Oehoe! Ik vertel straks een verhaal. Maar ik ben het begin kwijt. Help jij mee?'],
      klus: [['Oefen het lied', 'Oefen het dansje', 'Oefen het verhaal'], ['Onthoud wie er komen', 'Onthoud alle pasjes', 'Onthoud wat er gebeurt']],
      dank: 'Oehoe, nu weet ik het weer! Ik schrijf het meteen op, anders vergeet ik het nog een keer.', schat: 'Oehoe! Ik ken alles uit mijn hoofd. Hier is mijn mooiste veer. Hij past in het slot van de feestboom. Dat vergeet ik nooit.',
      zoek: 'Zoek in de sneeuw. Daar zingt iemand oehoe.', raadsel: 'Zoek waar je witte voetstappen maakt. Daar slaapt iemand overdag, en zingt in de nacht.', feest: 'Oehoe! Ik weet het hele lied nog!', ding: ['de veer', 'van de veer', 'naast de veer']
    }, {
      vraag: ['Rommel, rommel … Iedereen doet iets voor het feest, maar ik niet. Speel jij met mij?', 'Rommel, rommel … Ik oefen de spelletjes voor het feest. Alleen is dat niet zo leuk. Speel jij met mij?', 'Rommel, rommel … Ik vind het feest een beetje spannend. Dan ga ik regenen. Speel jij met mij?'],
      klus: [['Speel een spelletje', 'Probeer een feestspel', 'Speel met de Bromwolk'], ['Los een raadsel op', 'Zoek de oplossing', 'Los een puzzel op']],
      dank: 'Dat was leuk! Kijk, ik ben al een beetje lichter geworden.', schat: 'Ik ben zo blij dat ik niet meer hoef te regenen! Hier is mijn ster. Die bleef een keer aan mij hangen. Hij past in het slot van de feestboom.',
      zoek: 'Zoek hoog in de wolken. Daar rommelt het een beetje.', raadsel: 'Zoek waar je wel kunt kijken, maar niet kunt lopen. Daar woont iemand die soms rommelt en soms druppelt.', feest: 'Ik regen niet. Dit zijn blije druppels!', ding: ['de ster', 'van de ster', 'naast de ster']
    }],
  begin: ['Vanavond is het Wiebelfeest, in de grote feestboom! Maar o jee, de deur zit op slot.', 'In het slot passen vijf schatten. Vijf vrienden bewaren er elk één. Maar de vrienden hebben het nog veel te druk.', 'Help jij de vrienden? Dan krijg je hun schatten. Twee vrienden wachten al op jou. De anderen moet je zoeken.'],
  weer: ['Het vorige feest was zo leuk dat er weer een komt! De vrienden hebben nieuwe plannen, en het slot is veranderd.', 'Er passen weer vijf schatten in. Help de vrienden met hun klusjes. Twee staan er al klaar, de anderen moet je zoeken.'],
  slot: { links: '{0} ligt helemaal links.', rechts: '{0} ligt helemaal rechts.', midden: '{0} ligt precies in het midden.', voor: '{0} ligt meteen links {1}.', eerder: '{0} ligt links {1}, maar niet meteen ernaast.', naast: '{0} ligt {1}.', niet: '{0} ligt niet {1}.', rand: '{0} ligt niet aan de rand.', tussen: '{0} ligt ergens tussen {1} en {2}.' }
};
const feestVul = (t, ...v) => t.replace(/\{(\d)\}/g, (m, i) => v[i]), feestHoofd = t => t.charAt(0).toUpperCase() + t.slice(1), feestNaam = k => avT2('baas')[k];
const feestDing = k => [AVP.iP, PIC2.diamant, PIC2.schelp, AVP.iQ, PIC.ster][k];

// ---------- Het slot ----------
// op = welke schat op elke plek hoort, van links naar rechts. l = vijf aanwijzingen, van elke vriend één. Met alle vijf is er precies één oplossing.
// Hoe ouder het kind dat nu speelt, hoe meer het moet nadenken. Bij 12+ klopt precies één aanwijzing niet (fout = van welke vriend).
const FWAAR = { links: (p, x) => p[x] === 0, rechts: (p, x) => p[x] === 4, midden: (p, x) => p[x] === 2, voor: (p, x, y) => p[x] === p[y] - 1, eerder: (p, x, y) => p[x] < p[y] - 1, naast: (p, x, y) => Math.abs(p[x] - p[y]) === 1, niet: (p, x, y) => Math.abs(p[x] - p[y]) > 1, rand: (p, x) => p[x] > 0 && p[x] < 4, tussen: (p, x, y, z) => (p[x] - p[y]) * (p[z] - p[x]) > 0 };
const FVOLG = (() => { const r = [], ga = (l, q) => { if (!q.length) r.push(l); q.forEach(v => ga(l.concat(v), q.filter(w => w !== v))); }; ga([], range(5)); return r; })();
const feestWaar = (h, p) => FWAAR[h[0]](p, h[1], h[2], h[3]);
let FSLOT = {};
function feestSlot(z, a) {
  const sl = z + '-' + a; if (FSLOT[sl]) return FSLOT[sl]; const op = feestHussel(range(5), feestDobbel(z % 1e6 * 7 + 3)), p = range(5).map(k => op.indexOf(k)), uit = { op, l: [], fout: -1 }; FSLOT = { [sl]: uit }; if (!a) return uit;
  const d = feestDobbel(z % 1e6 * 11 + a), soort = [, 'links rechts midden voor', 'links rechts midden voor tussen naast', 'midden rand voor eerder naast niet tussen', 'midden rand voor eerder naast niet tussen'][a].split(' '), vast = h => /links|rechts|midden/.test(h[0]) ? 1 : 0, alle = [];
  soort.forEach(s => range(5).forEach(x => { if (/links|rechts|midden|rand/.test(s)) alle.push([s, x]); else range(5).forEach(y => { if (y === x || (s === 'naast' || s === 'niet') && y < x) return; if (s !== 'tussen') alle.push([s, x, y]); else range(5).forEach(q => { if (q > y && q !== x) alle.push([s, x, y, q]); }); }); }));
  const waar = alle.filter(h => feestWaar(h, p)), mis = alle.filter(h => !feestWaar(h, p)), min = [0, 2, 1, 0, 0][a], max = [0, 3, 2, 1, 1][a], fouten = a === 4 ? 1 : 0;
  for (let t = 0; t < 6000; t++) {
    const l = feestHussel(waar, d).slice(0, 5 - fouten).concat(fouten ? [mis[d(mis.length)]] : []), n = l.reduce((s, h) => s + vast(h), 0); if (n < min || n > max || l.some((h, i) => l.some((q, j) => j < i && q[0] === h[0] && (q[1] === h[1] || t < 3000 && a > 1 && l.filter(v => v[0] === h[0]).length > 2)))) continue;
    if (FVOLG.filter(v => l.reduce((s, h) => s + (feestWaar(h, v) ? 0 : 1), 0) === fouten).length !== 1) continue; uit.l = feestHussel(range(5), d).map(i => l[i]); if (fouten) uit.fout = uit.l.findIndex(h => !feestWaar(h, p)); break;
  }
  return uit;
}
const feestZin = h => { const n = k => FT.vriend[k].ding, s = h[0]; return feestVul(FT.slot[s], feestHoofd(n(h[1])[0]), s === 'tussen' ? n(h[2])[0] : h[2] === undefined ? '' : n(h[2])[s === 'naast' || s === 'niet' ? 2 : 1], s === 'tussen' ? n(h[3])[0] : ''); };

// ---------- Een klusje doen ----------
let FNA = null, FWIS = {}; // FNA: dit klusje is net gedaan, dus de vriend wil iets zeggen. FWIS: een ander spel gekozen, alleen voor nu
function feestKlaar(i, api, n) {
  const F = S.fst, r = F.r; if (!n && !api.duo && F.p[i] < 1 && !feestAf(F, i)) { F.p[i] = 1; api.slot = [api.slot, vt('Goed geprobeerd! Doe het nog een keer, dan is het klusje klaar.')].filter(Boolean).join(' '); return; }
  const id = feestIk(), was = feestAf(F, i), had = feestHart(F, i), telde = feestTel(F, i >> 1); F.w[id] = feestMe(S.me); F.h[i] = feestIds(F.h[i].concat(id)); if (api.duo) F.s |= 1 << i; if (!n) F.p[i] = 2; F.v |= 1 << (i >> 1);
  FNA = { i, r, was, hart: !had && feestHart(F, i), schat: telde < 2 && feestSchat(F, i >> 1) }; api.slot = [api.slot, feestVul(vt('Het klusje voor {0} is klaar!'), feestNaam(i >> 1))].filter(Boolean).join(' ');
}
function feestSpeel(i, n) {
  const a = S.lvl, G = feestG(a, n), kl = feestKleur(a, G), ronde = S.fst.r;
  open(Object.assign({}, G, { L: G.L, color: kl[0], dark: kl[1], feest: () => open(FST), go: api => {
    const w = api.win; let klaar = false; api.win = q => { if (!klaar && api.ok() && !api.stage.querySelector('.win') && S.fst && S.fst.r === ronde) { klaar = true; feestKlaar(i, api, q); } w(q); }; const o = G.go(api) || {}, t = o.terug; o.terug = () => t && t() || (open(FST), true); return o;
  } }));
}

// ---------- Tekenen ----------
const FLAMP = [[70, 96], [104, 60], [150, 44], [196, 40], [242, 58], [276, 94], [92, 134], [138, 104], [204, 100], [250, 136]];
// De feestboom: voor elk klusje gaat er een lampion aan
const feestBoom = (F, open2) => { const aan = i => F && (F.d || feestAf(F, i)); return E(173, 236, 130, 12, 'rgba(0,0,0,.16)') + P('M128 240 Q146 190 138 130 H208 Q200 190 218 240Z', '#8a5a35') + P('M138 238 Q150 190 146 140', 'none') + C(96, 104, 58, '#4c8a2e') + C(250, 104, 58, '#4c8a2e') + C(173, 72, 68, '#5da339') + C(128, 88, 50, '#6cab3f') + C(218, 88, 50, '#6cab3f') + (open2 ? P('M150 240 V194 Q150 170 173 170 Q196 170 196 194 V240Z', '#ffe08f') + P('M150 240 V194 Q150 180 158 175 L140 184 V246Z', '#6b4426') : P('M150 240 V194 Q150 170 173 170 Q196 170 196 194 V240Z', '#5b3a29') + P('M156 240 V196 Q156 177 173 177 Q190 177 190 196 V240Z', '#a0632f') + C(173, 208, 11, '#ffd24a') + C(173, 208, 5, '#8a5a35')) + FLAMP.map((q, i) => aan(i) ? at(AVP.F, q[0] - 15, q[1] - 4, .32) : `<circle cx="${q[0] + 1}" cy="${q[1] + 12}" r="9" fill="none" stroke="#2f5e2a" stroke-width="3" stroke-dasharray="4 4"/>`).join(''); };
// De plek van elke vriend, met de kleuren van zijn wereld. Nog niet gevonden: alleen een vraagteken
const FPLEK = [() => at(AVP.boom, 4, 38, .5) + at(PIC.boom, 142, 62, .56) + at(PIC.paddenstoel, 160, 104, .26), () => P('M0 150 V60 Q20 10 60 16 Q100 0 140 14 Q190 8 200 62 V150 H184 V80 Q170 34 140 40 Q100 24 62 40 Q26 36 16 84 V150Z', '#17132b') + at(PIC2.diamant, 12, 112, .24) + at(PIC2.diamant, 166, 106, .28), () => P('M0 96 Q25 88 50 96 T100 96 T150 96 T200 96 V118 H0Z', '#4fb3cf') + at(PIC2.palmboom, 134, 22, .72) + at(PIC2.zeester, 12, 116, .24), () => at(PIC2.sneeuwpop, 146, 72, .52) + [[20, 26], [52, 50], [168, 30], [126, 20], [30, 84]].map(q => at(PIC2.sneeuwvlok, q[0], q[1], .16)).join(''), () => [[16, 22], [150, 18], [176, 56], [40, 60]].map(q => P(starPath(q[0], q[1], 7, 3), '#ffe08f')).join('') + E(30, 124, 40, 18, '#fff') + E(172, 128, 44, 18, '#fff')];
const feestPlek = (k, zien) => { const c = AVKL[k], d = donkerAan(), id = 'fp' + k; return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dk(c[0], .7)}"/><stop offset="1" stop-color="${dk(c[1], .7)}"/></linearGradient></defs>` + R(0, 0, 200, 150, `url(#${id})`) + E(60, 150, 110, 46, dk(c[2], .7)) + E(160, 152, 90, 40, dk(c[3], .7)) + FPLEK[k]() + (zien ? at(AVBLIJ(k), 52, 40, .53) : C(100, 88, 34, d ? '#24363b' : '#fff6e0') + tx('?', 100, 108, 56, d ? '#fff6e0' : '#173b42')); };
const FICOON = n => R(4, 4, 92, 92, '#2c2a66', 14) + [[16, 16], [84, 14], [50, 12], [12, 44], [90, 46]].map(q => P(starPath(q[0], q[1], 4, 1.8), '#ffe08f')).join('') + P('M40 92 Q46 74 44 58 H58 Q56 74 62 92Z', '#a0632f') + C(28, 48, 17, '#4c8a2e') + C(74, 48, 17, '#4c8a2e') + C(51, 38, 21, '#6cab3f') + [[22, 46], [40, 32], [58, 28], [74, 44], [48, 52]].map((q, i) => i * 2 < n || !n ? at(AVP.F, q[0] - 8, q[1] - 4, .2) : C(q[0] + 1, q[1] + 5, 4, '#2f5e2a')).join('');

// ---------- Het scherm ----------
function wiebelfeest(api) {
  let terug = null, scherm = null; const weg = () => { if (scherm) scherm.remove(); const s = scherm = el('div', 'wf', '', api.stage); return s; }, zegt = t => { api.say = t; }, praat = t => { zegt(t); zeg(t); };
  if (!S.fst) S.fst = feestLeeg(); if (FNA && FNA.r !== S.fst.r) FNA = null;
  // Het begin van het verhaal
  const begin = (n, stem) => {
    terug = null; const F = S.fst, l = F.r > 1 ? FT.weer : FT.begin, s = weg(), c = el('div', 'wfb', '', s), laatst = n === l.length - 1, rij = feestRij(F); (stem ? praat : zegt)(l[n]);
    el('div', 'wfbp', svg(n === 0 ? feestBoom(null) : R(0, 30, 346, 190, dk('#fff1d0', .5), 24) + (laatst ? at(AVBLIJ(rij[0]), 14, 48, .76) + at(AVBLIJ(rij[1]), 180, 48, .76) : range(5).map(k => at(feestDing(k), 12 + k * 65, 92 + (k % 2) * 26, .62)).join('')), 346, 250), c); el('p', 'wft', l[n], c); el('div', 'prog', l.map((q, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join(''), c);
    const a = el('div', 'acties', '', c); if (n) knopI('big b2', 'verder', vt('Terug'), a, () => { tick(); rust(); begin(n - 1, 1); }).classList.add('spiegel'); knopI('big b3', laatst ? 'klaar' : 'verder', laatst ? vt('Ik help mee!') : vt('Verder'), a, () => { rust(); if (!laatst) { tick(); return begin(n + 1, 1); } good(); S.fst.v |= 1 << rij[0] | 1 << rij[1]; save(); kaart(1); });
  };
  const wieAf = (F, i) => F.h[i].slice(0, 4).map(id => `<i>${feestPop(id)}</i>`).join('') + (feestHart(F, i) ? `<u>${svg(AVP.hart, 100, 100)}</u>` : '');
  const tip = (F, k) => S.lvl < 2 ? FT.vriend[k].zoek : FT.vriend[k].raadsel;
  // De kaart: vijf plekken en de feestboom
  const kaart = stem => {
    terug = null; const F = S.fst, s = weg(), wijs = feestWijs(F), vol = feestVol(F), n = range(FTAAK).filter(i => feestAf(F, i)).length, m = range(5).filter(k => feestSchat(F, k)).length;
    s.className += ' wfk'; s.style.background = dk('#cfe8b5', .75); el('div', 'wfw', `<svg viewBox="0 0 600 400" preserveAspectRatio="none"><path d="M0 300 Q160 230 320 300 T600 280 V400 H0Z" fill="${dk('#b5d990', .6)}"/><path d="M90 110 Q200 60 300 130 T520 110 M90 300 Q180 360 300 300 T520 300 M300 130 V300 M90 110 V300 M520 110 V300" fill="none" stroke="${dk('#f2dcae', .5)}" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 24"/></svg>`, s);
    const t = F.d ? vt('Het is feest! Tik op de feestboom en kom binnen.') : vol ? vt('Je hebt alle vijf de schatten! Tik op de deur van de feestboom.') : wijs.length ? wijs.map(k => tip(F, k)).join(' ') : n ? vt('Er is nog werk voor het feest. Kies een vriend.') : vt('Kies een vriend die je wilt helpen.');
    const g = el('div', 'wfg', '', s), b = btn('wfp wfboom' + (vol && !F.d || F.d ? ' nu' : ''), `<i class="wfs">${svg(feestBoom(F, F.d), 346, 250)}</i><b>${vt('Feestboom')}</b><span>${range(5).map(k => `<i class="${feestSchat(F, k) || F.d ? '' : 'nt'}">${svg(feestDing(k), 100, 100)}</i>`).join('')}</span>`, g, () => { tick(); rust(); if (F.d) feest(1); else deur(1); }, F.d ? vt('Feestboom: naar het feest') : feestVul(vt('Feestboom: {0} van 5 schatten'), m));
    range(5).forEach(k => {
      const zien = feestGevonden(F, k), naam = zien ? feestHoofd(feestNaam(k)) : avT2('wereld')[k], af = feestTel(F, k), wie = feestNamen(feestIds(F.h[2 * k].concat(F.h[2 * k + 1])));
      btn('wfp' + (zien ? '' : ' dicht') + (zien && af < 2 && !F.d ? ' open' : ''), `<i class="wfs">${svg(feestPlek(k, zien), 200, 150).replace('<svg', '<svg preserveAspectRatio="xMidYMax slice"')}</i><b>${naam}</b><span>${!zien ? '' : [0, 1].map(j => `<em class="${feestAf(F, 2 * k + j) ? 'af' : ''}">${wieAf(F, 2 * k + j)}</em>`).join('')}</span>`, g, () => {
        rust(); if (zien) { tick(); return vriend(k, 1); } if (wijs.indexOf(k) >= 0) { good(); S.fst.v |= 1 << k; save(); return vriend(k, 1, 1); }
        bad(); meld(api, wijs.length ? vt('Hier is nog niemand. Luister nog eens naar de aanwijzing.') : vt('Hier is nog niemand. Help eerst een vriend, dan krijg je een aanwijzing.'));
      }, zien ? [feestVul(vt('{0}: {1} van 2 klusjes klaar'), naam, af), wie ? feestVul(vt('Hier hielpen: {0}.'), wie) : ''].filter(Boolean).join('. ') : naam).dataset.k = k;
    });
    const br = el('div', 'wfr' + (wijs.length ? ' wijs' : ''), (wijs.length > 1 && !F.d && !vol ? wijs.map(k => `<p>${tip(F, k)}</p>`).join('') : `<p>${t}</p>`), s); if (F.d) knopI('big b3', 'weer', vt('Nieuw feest'), br, nieuw); if (F.o && !F.d) btn('big b2', vt('Vorig feest'), br, () => { tick(); rust(); feest(1, 1); }); (stem ? praat : zegt)(t);
  };
  const nieuw = () => { tick(); rust(); const h = el('div', 'hulp', '', api.stage), k = el('div', 'hulpk', `<h2>${vt('Nog een Wiebelfeest?')}</h2><p>${vt('De vrienden maken nieuwe plannen, met andere klusjes en een ander slot. Dit feest kun je dan nog terugzien bij Vorig feest.')}</p>`, h), a = el('div', 'acties', '', k); zeg(vt('Nog een Wiebelfeest?')); btn('big', vt('Nee'), a, () => { tick(); rust(); h.remove(); }); btn('big b3', vt('Ja, leuk!'), a, () => { rust(); good(); const F = S.fst; if (F.d) { S.fst = Object.assign(feestLeeg(), { r: F.r + 1, z: feestDobbel(F.z)(2147483645) + 1, w: F.w, o: { r: F.r, l: feestWie(F) } }); FWIS = {}; FNA = null; save(); } h.remove(); begin(0, 1); }); };
  // Bij een vriend: wat hij zegt en zijn twee klusjes
  const vriend = (k, stem, net) => {
    terug = () => { tick(); rust(); kaart(1); return true; }; const F = S.fst, V = FT.vriend[k], af = feestTel(F, k), na = FNA && FNA.i >> 1 === k ? FNA : null, s = weg(), v = (F.r - 1) % 3, namen = feestSpellen(S.lvl, F.r, FWIS), doel = feestDoel(F, k), wijs = af && doel >= 0 && !feestGevonden(F, doel) ? tip(F, doel) : ''; FNA = null; s.className += ' wfv'; s.style.background = `linear-gradient(${dk(AVKL[k][0], .75)},${dk(AVKL[k][1], .75)})`;
    const samen2 = na && na.hart ? vt('Een hartje! Dit klusje deden jullie samen.') : '', slot = feestSlot(F.z, S.lvl), weet = af === 2 && !F.d && slot.l[k] ? feestVul(vt('Over het slot weet ik nog dit: {0}'), feestZin(slot.l[k])) : '';
    const tekst = af === 2 ? V.schat : af ? V.dank : V.vraag[v], extra = [samen2, af === 1 ? wijs ? feestVul(vt('Weet je wie er ook kan helpen? {0}'), wijs) : vt('Doe je ook het andere klusje? Dan krijg je mijn schat.') : weet].filter(Boolean).join(' ');
    const l = el('div', 'wfl', '', s); el('div', 'wfd' + (na || net ? ' blij' : ''), svg(AVBLIJ(k), 200, 200) + (af === 2 ? `<i class="${na && na.schat ? 'nieuw' : ''}">${svg(feestDing(k), 100, 100)}</i>` : ''), l); el('div', 'wfz', `<h2>${feestHoofd(feestNaam(k))}</h2><p>${tekst}</p>` + (extra ? `<p class="wfx">${extra}</p>` : ''), l);
    const r = el('div', 'wft2', '', s), titels = [0, 1].map(j => V.klus[j][v]); [0, 1].forEach(j => {
      const i = 2 * k + j, G = feestG(S.lvl, namen[i]), kl = feestKleur(S.lvl, G), klaar = feestAf(F, i), rij = el('div', 'wfc' + (klaar ? ' af' : ''), '', r), b = btn('wfn', `<i aria-hidden="true" style="background:${kl[0]}">${svg(tegelPlaat(G), 100, 100)}</i><span><b>${titels[j]}</b><small>${spelNaam(G.name)}</small>${klaar ? `<em>${wieAf(F, i)}</em>` : ''}</span>`, rij, () => { tick(); feestSpeel(i, namen[i]); }, `${titels[j]}: ${spelNaam(G.name)}` + (klaar ? '. ' + vt('Klaar') + (feestNamen(F.h[i]) ? ': ' + feestNamen(F.h[i]) : '') : '')); b.dataset.i = i;
      if (FSPEL[S.lvl][i].some(n => namen.indexOf(n) < 0)) btn('wfa', IC.weer, rij, () => { tick(); rust(); FWIS[i] = (FWIS[i] || 0) + 1; vriend(k); zeg(spelNaam(feestSpellen(S.lvl, S.fst.r, FWIS)[i])); }, vt('Kies een ander spel'));
    });
    const klaarMet = af === 2 || !!wijs; knopI('big' + (klaarMet ? ' b3' : ' b2'), 'verder', feestVol(F) && !F.d ? vt('Naar de feestboom') : vt('Naar de kaart'), el('div', 'acties', '', r), () => { tick(); rust(); if (feestVol(S.fst) && !S.fst.d) deur(1); else kaart(1); });
    if (na) { good(); for (let i = 0; i < 10; i++) { const q = el('div', 'lf', pSvg('blad'), s); q.style.left = rnd(100) + '%'; q.style.animationDelay = -Math.random() * 3.4 + 's'; } }
    (stem ? praat : zegt)([tekst, af ? '' : extra, titels.filter((t, j) => af < 2 && !feestAf(F, 2 * k + j)).map(t => t + '.').join(' '), af ? extra : ''].filter(Boolean).join(' '));
  };
  // De deur van de feestboom
  const deur = stem => {
    terug = () => { tick(); rust(); kaart(1); return true; }; const F = S.fst, a = S.lvl, vol = feestVol(F), Q = feestSlot(F.z, a), s = weg(), ligt = range(5).map(() => -1), vast = []; let kies = -1, mis = 0; s.className += a ? ' wfdeur zin' : ' wfdeur'; if (F.d) return feest(stem); s.style.background = `repeating-linear-gradient(90deg,${dk('#e8c08a', .8)} 0,${dk('#e8c08a', .8)} 86px,${dk('#d6a669', .7)} 88px,${dk('#d6a669', .7)} 91px)`;
    const heb = range(5).filter(k => feestSchat(F, k)), uitleg = !vol ? heb.length ? vt('Je hebt nog niet alle schatten. Help de vrienden, dan krijg je ze.') : vt('In dit slot passen vijf schatten. De vrienden geven ze als je hen helpt.') : !a ? vt('Welke schat past waar? Tik op een schat en dan op de goede plek.') : a === 4 ? vt('Leg de schatten in de goede volgorde. Maar let op: precies één vriend vergist zich!') : vt('Leg de schatten in de goede volgorde. De vrienden weten nog hoe het moet.');
    const links = el('div', 'wfl3', '', s), kop = el('p', 'wft', uitleg, links), sl = el('div', 'wfsl', '', links), bak = el('div', 'wfbak', '', links), zin = el('div', 'wfh', '', s), knop = el('div', 'acties', '', links); let kijk = null;
    if (a) heb.forEach(k => btn('wfhz', `<i>${svg(AVBLIJ(k), 200, 200)}</i><span>${feestZin(Q.l[k])}</span>`, zin, () => { tick(); zeg(feestZin(Q.l[k])); })); else zin.style.display = 'none'; const zinnen = vol && a ? heb.map(k => feestZin(Q.l[k])).join(' ') : '';
    const vraag = b => { b.classList.remove('schud'); b.offsetWidth; b.classList.add('schud'); };
    const klaar = () => { samen(); if (S.fst.r !== F.r) return kaart(1); vast.length = 0; S.fst.d = 1; S.fst.w[feestIk()] = feestMe(S.me); save(); tada(); rust(900); sl.classList.add('goed'); const wie = Q.fout; [...knop.children].forEach(b => b.remove()); const t = [vt('Klik! De deur gaat open!'), wie >= 0 ? feestVul(vt('{0} had zich vergist. Dat geeft niets!'), feestHoofd(feestNaam(wie))) : ''].filter(Boolean).join(' '); kop.innerHTML = t; praat(t); knopI('big b3', 'verder', vt('Naar binnen!'), knop, () => { tick(); feest(1); }); };
    const leg = p => {
      if (S.fst.d || vast.indexOf(p) >= 0) return; if (kies < 0) { if (ligt[p] >= 0) { kies = ligt[p]; ligt[p] = -1; tick(); toon(); } else if (vol) zeg(vt('Tik eerst op een schat.')); return; }
      if (!a) { if (Q.op[p] !== kies) { bad(); vraag(sl.children[p]); return wenk(api, vt('Die past hier niet. Kijk goed naar de vorm.')); } ligt[p] = kies; vast.push(p); kies = -1; good(); toon(); if (vast.length === 5) klaar(); return; }
      const w = ligt[p], van = ligt.indexOf(kies); if (van >= 0) ligt[van] = w; ligt[p] = kies; kies = -1; tick(); toon();
    };
    const pak = k => { if (S.fst.d || vast.some(p => ligt[p] === k)) return; const p = ligt.indexOf(k); if (kies >= 0 && kies !== k && p >= 0) return leg(p); kies = kies === k ? -1 : k; tick(); if (kies >= 0) zeg(feestHoofd(FT.vriend[k].ding[0])); toon(); };
    const toon = () => {
      sl.innerHTML = ''; bak.innerHTML = ''; range(5).forEach(p => { const k = ligt[p], b = btn('wfgat' + (k >= 0 ? ' vol' : '') + (vast.indexOf(p) >= 0 ? ' vast' : '') + (k >= 0 && k === kies ? ' kies' : ''), k >= 0 ? svg(feestDing(k), 100, 100) : !a && vol ? `<i class="schim">${svg(feestDing(Q.op[p]), 100, 100)}</i>` : `<b>${p + 1}</b>`, sl, () => { if (k >= 0 && kies < 0) pak(k); else leg(p); }, feestVul(vt('Plek {0}'), p + 1) + (k >= 0 ? ': ' + FT.vriend[k].ding[0] : '')); b.dataset.p = p; });
      range(5).forEach(k => { const ik = heb.indexOf(k) >= 0, b = btn('wfsch' + (kies === k ? ' kies' : '') + (!ik ? ' nt' : ligt.indexOf(k) >= 0 ? ' weg' : ''), ik ? svg(feestDing(k), 100, 100) : '<b>?</b>', bak, () => { if (ik) pak(k); else { bad(); zeg(vt('Deze schat heb je nog niet.')); } }, ik ? FT.vriend[k].ding[0] : vt('Deze schat heb je nog niet.')); b.dataset.k = k; }); if (kijk) kijk.disabled = ligt.some(v => v < 0);
    };
    if (vol && a) kijk = knopI('big b3', 'klaar', vt('Probeer het slot'), knop, () => {
      const n = range(5).filter(p => ligt[p] === Q.op[p]); if (n.length === 5) return klaar(); mis++; bad(); vraag(sl); rust(); if (a < 3 || mis > 2) n.forEach(p => { if (vast.indexOf(p) < 0) vast.push(p); }); kies = -1; toon(); const zg = !n.length ? vt('Er ligt nog geen schat goed. Lees de aanwijzingen nog eens.') : n.length === 1 ? vt('Eén schat ligt goed. Kijk nog eens naar de aanwijzingen.') : feestVul(vt('{0} schatten liggen goed. Kijk nog eens naar de aanwijzingen.'), n.length); kop.innerHTML = zg; zeg(zg);
    }); else if (!vol) knopI('big b3', 'verder', vt('Naar de kaart'), knop, () => { tick(); rust(); kaart(1); });
    api.stage.op = () => Q.op; toon(); (stem ? praat : zegt)([uitleg, a && a < 3 ? zinnen : ''].filter(Boolean).join(' '));
  };
  // Het feest zelf
  const feest = (stem, vorig) => {
    terug = () => { tick(); rust(); kaart(1); return true; }; const F = S.fst, r = vorig && F.o ? F.o.r : F.r, l = vorig && F.o ? F.o.l : feestWie(F), th = (r - 1) % 3, s = weg(); s.className += ' wffeest wfth' + th; s.style.background = ['linear-gradient(#25245c,#5b4a9c)', 'linear-gradient(#5a2f6e,#d9786a)', 'linear-gradient(#143a5a,#3f8aa0)'][th];
    // Alle kinderen van het gezin zijn er, ook wie dit keer niet hielp, en helpers die niet meer bij de namen staan
    const gezin = [S].concat(kinderen(S.prof).filter(k => S.namen.indexOf(k.slice(2)) >= 0).map(k => S.prof[k])), poppen = gezin.map(o => ({ me: o.me, n: o === S ? S.naam : kinderen(S.prof).filter(k => S.prof[k] === o)[0].slice(2) })).concat(l.filter(id => !gezin.some(o => o.fid === id)).map(id => { const q = feestKind(id); return { me: q.me, n: '' }; })).slice(0, 8);
    el('div', 'wfl2', range(12).map(i => `<button type="button" class="wflamp" aria-label="${vt('Lampion')}" style="animation-delay:${-i * .37}s">${svg([AVP.F, PIC.ballon, PIC.ster][th], 100, 100)}</button>`).join(''), s); const boom = btn('wfbo', svg(feestBoom({ d: 1 }, 1), 346, 250), s, () => { note(523, 0, .2); note(659, .1, .2); note(784, .2, .3); regen(14); }, vt('Feestboom'));
    const vr = el('div', 'wfri vr', '', s), ki = el('div', 'wfri ki' + (poppen.length > 5 ? ' veel' : ''), '', s), spring = b => { b.classList.remove('spring'); b.offsetWidth; b.classList.add('spring'); };
    const regen = n => { range(n).forEach(i => { const q = el('div', 'wfco', svg([PIC.ster, PIC.bloem, AVP.hart, PIC.blad][i % 4], 100, 100), s); q.style.left = rnd(96) + '%'; q.style.animationDelay = rnd(8) / 10 + 's'; api.later(() => q.remove(), 4200); }); };
    range(5).forEach(k => { const b = btn('wfg2', svg(AVBLIJ(k) + at(feestDing(k), 142, 118, .52), 200, 200), vr, () => { spring(b); note([196, 262, 330, 392, 220][k], 0, .2); zeg(FT.vriend[k].feest); }, feestHoofd(feestNaam(k))); b.style.animationDelay = -k * .3 + 's'; });
    poppen.forEach((q, i) => { const b = btn('wfg2', wSvg(q.me.k, Object.assign({}, q.me, { zing: 1 })) + (q.n ? `<b>${q.n}</b>` : ''), ki, () => { spring(b); note([523, 587, 659, 698, 784][i % 5], 0, .16); note([523, 587, 659, 698, 784][(i + 2) % 5], .14, .24); }, q.n || wiebelNaam(q.me.k)); b.style.animationDelay = -i * .23 + 's'; });
    [...s.querySelectorAll('.wflamp')].forEach((b, i) => b.addEventListener('click', () => { b.classList.toggle('om'); spring(b); note([392, 440, 494, 523, 587, 659][i % 6], 0, .2, 'sine'); })); s.addEventListener('pointerdown', e => { if (e.target === s || e.target === vr || e.target === ki) { regen(4); note(784, 0, .12, 'sine', .12); } });
    const namen = feestNamen(l), t = namen ? feestVul(vt('Wat een feest! Dit feest is klaargemaakt door {0}.'), namen) : vt('Wat een feest! Alle vrienden zijn er.'), a = el('div', 'wfkn', '', el('div', 'wfr', `<p>${t}</p>`, s)); knopI('big b2', 'muziek', vt('Ander liedje'), a, () => { tick(); lied(); }); if (!vorig && F.d) knopI('big b3', 'weer', vt('Nieuw feest'), a, nieuw); knopI('big', 'verder', vt('Naar de kaart'), a, terug);
    regen(10); lied(1); (stem ? praat : zegt)([t, vt('Tik op iedereen, dan gebeurt er iets.')].join(' '));
  };
  // Vrolijke stukken uit de muziek van de app. Staat de muziek uit, dan speelt de speeldoos een kort wijsje als het geluid wel aan is
  const lied = eerst => {
    const l = [12, 15, 20, 33, 79, 81, 84, 97, 100, 102].filter(i => MUZIEK[i] && i !== MZlaatst); if (S.muz) { muziekPauze(); MZoud = null; MZrij = [pick(l)]; MZna = 0; muziekAan(); return; }
    if (eerst) return; const m = AVMUZ[(S.fst.r - 1) % 5]; lang(() => m.m.split(' ').forEach((q, i) => { if (q !== 'n') note(m.b * Math.pow(2, (m.t[+q % 7] + 12 * Math.floor(+q / 7)) / 12), i * m.s, m.s * 1.5, 'triangle', .12); }));
  };
  if (!S.fst.v) begin(0); else if (FNA) vriend(FNA.i >> 1); else kaart();
  return { terug: () => { const h = api.stage.querySelector('.hulp'); if (h) { h.remove(); return true; } return !!terug && terug(); } };
}
const FST = { name: 'Wiebelfeest', go: wiebelfeest, say: '', vrij: 1, color: '#6a3fa0', get icon() { const F = S.fst; return FICOON(F && F.v && !F.d ? Math.max(1, F.h.filter(l => l.length).length) : 0); } };
