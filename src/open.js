// ---------- Klassieke spellen met open software van anderen (zie THIRD_PARTY.md) ----------
// Schaken: spelregels door chess.js. Tekeningen, tegenstander en scherm zijn van Wiebelwoud.
const stuk = (t, wit, groot) => {
  const a = wit ? '#fff6e0' : '#4b4a9c', b = wit ? '#6b3f1a' : '#24234f', v = d => `<path d="${d}" fill="${a}" stroke="${b}" stroke-width="5" stroke-linejoin="round"/>`, voet = v('M24 90 Q22 78 34 76 H66 Q78 78 76 90Z'), c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}" stroke="${b}" stroke-width="5"/>`;
  const vorm = {
    p: v('M38 76 Q44 60 40 50 H60 Q56 60 62 76Z') + c(50, 38, 15),
    r: v('M34 76 L38 42 H62 L66 76Z') + v('M28 18 H38 V26 H45 V18 H55 V26 H62 V18 H72 V42 H28Z'),
    n: v('M34 76 Q34 58 50 50 Q36 54 26 52 Q20 46 28 38 Q36 22 50 20 L56 10 L62 22 Q78 36 70 76Z') + `<circle cx="48" cy="32" r="4" fill="${b}"/>`,
    b: v('M36 76 Q42 64 36 52 Q30 34 50 16 Q70 34 64 52 Q58 64 64 76Z') + c(50, 14, 5) + line('M50 32 V48 M43 39 H57', 4.5, b),
    q: v('M32 76 L20 28 L37 46 L50 18 L63 46 L80 28 L68 76Z') + c(20, 26, 5) + c(50, 15, 6) + c(80, 26, 5),
    k: line('M50 34 V8 M40 17 H60', 7, b) + v('M34 76 L26 44 Q38 28 50 30 Q62 28 74 44 L66 76Z') + line('M34 58 H66', 5, b)
  }[t];
  // groot: zonder de lege rand om de tekening, zodat het stuk zijn vakje beter vult; alle stukken houden dezelfde maat ten opzichte van elkaar
  return groot ? svg(vorm + voet, 100, 100).replace('viewBox="0 0 100 100" width="100" height="100"', 'viewBox="13 3 74 90" width="74" height="90"') : svg(vorm + voet, 100, 100);
};
const WAARDE = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
// na: alleen bij het pionnenspel uit de lessen; dan wint wie het eerst een dame heeft, en gaat het verder met na(sterren)
const schaken = (api, na) => na ? schaakspel(api, na) : bewSpel(api, '', v => { const c = new OSS.Chess(); if (typeof v.z !== 'string' || !v.z) return null; v.z.split(' ').forEach(m => c.move(m)); if (c.isGameOver()) return null; c.gaf = bewTal(v.g, 3) ? v.g : 0; return c; }, c => schaakspel(api, null, c));
function schaakspel(api, na, half) {
  const d = api.d, ch = half || new OSS.Chess(...(na ? ['4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1'] : [])), b = bord(api, 8, 8, { top: 58, bot: 74, max: 92, cls: 'schaak', rand: 30 }), o = onder(api), zet = pil(api, ''), vak = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  // Geslagen stukken: wat de Wiebel van jou pakte boven het bord, wat jij van de Wiebel pakte eronder
  const vang = [el('div', 'vang', '', api.stage), el('div', 'vang', '', api.stage)];
  const leg = () => { const r = [[], []]; ch.history({ verbose: true }).forEach(m => { if (m.captured) r[m.color === 'b' ? 0 : 1].push(m.captured); }); vang.forEach((e, k) => { const l = r[k].sort((p, q) => WAARDE[q] - WAARDE[p] || (p < q ? -1 : 1)); e.innerHTML = l.map(t => stuk(t, k === 0, 1)).join(''); const n = l.length; e.setAttribute('role', 'img'); e.setAttribute('aria-label', n === 1 ? k ? vt('Jij pakte 1 stuk') : vt('De Wiebel pakte 1 stuk') : k ? vt`Jij pakte ${n} stukken` : vt`De Wiebel pakte ${n} stukken`); }); plaats(); };
  // Is er links van het bord genoeg ruimte (een liggende telefoon of tablet), dan staan de stukken daar: bovenaan wat de Wiebel
  // pakte, onderaan wat jij pakte, in één rij die zo nodig over elkaar schuift. Anders erboven en eronder.
  const plaats = () => { const x = b.e.offsetLeft, y = b.e.offsetTop, w = b.e.offsetWidth, h = b.e.offsetHeight, zij = b.naast, kol = b.kolom, n = Math.max(1, vang[0].childNodes.length, vang[1].childNodes.length);
    const mk = vang.map(e => e.childNodes.length), hint = api.stage.querySelector('.hint span'), hh = hint && api.stage.classList.contains('zij') ? hint.offsetHeight : 0;
    let z, p, L = 1, stapV; // stapV: de afstand tussen de stukken bij q stukken in een rij of kolom
    if (kol) {
      // Een smalle kolom links: niet groter dan een vakje. Schuiven de stukken te ver over elkaar, dan twee kolommen naast elkaar.
      const hoog = h / 2 - 4 - 8, stapK = (m, q) => q > 1 ? Math.min(m, Math.max(3, (hoog - m) / (q - 1))) : m;
      z = Math.max(14, Math.min(30, x - 18, b.s * .9)); p = stapK(z, n);
      // twee kolommen: ook zo klein dat elk stuk voor minstens de helft te zien blijft
      if (n > 1 && p < z * .45) { const q = Math.ceil(n / 2), z2 = Math.max(14, Math.min(z, (x - 22) / 2, hoog / (1 + .55 * (q - 1)))), p2 = stapK(z2, q); if (p2 / z2 > p / z) { z = z2; p = p2; L = 2; } }
      // Is er links meer ruimte (een groter scherm), dan zoveel kolommen van volle grootte dat er niets over elkaar schuift
      const past = Math.min(4, Math.floor((x - 18) / (z + 4))); if (z >= 28) while (L < past && p < z) p = stapK(z, Math.ceil(n / ++L));
      stapV = q => stapK(z, q);
    }
    else {
      // Breedte die er is voor één rij (min de rand van 4 px aan elke kant); de stukken schuiven over elkaar, zodat de rij er altijd in past
      const ruim = zij ? Math.max(30, x - 24) - 8 : w + 6 - 8, maat = q => { let m = zij ? Math.round(Math.max(24, Math.min(40, b.s * .45))) : 24; if (m + 10 * (q - 1) > ruim) m = Math.max(14, Math.floor(ruim - 10 * (q - 1))); return m; };
      const stap = (m, q) => q > 1 ? Math.min(m, Math.max(4, (ruim - m) / (q - 1))) : m;
      z = maat(n); p = stap(z, n);
      // Naast het bord: worden de stukken klein of schuiven ze ver over elkaar, dan liever twee rijen, als die niet tegen de tekst in het midden komen
      if (zij && n > 1 && (z < 22 || p < z * .65)) { const q = Math.ceil(n / 2), z2 = maat(q), p2 = stap(z2, q); if ((z2 > z || p2 > p) && 2 * z2 + 4 <= (h - hh) / 2 - 6) { z = z2; p = p2; L = 2; } }
      stapV = q => stap(z, q);
    }
    // per kant: een kant met weinig stukken schuift niet over elkaar omdat de andere kant vol is
    const alle = L; vang.forEach((e, k) => { const m = mk[k]; let L = 1; while (L < alle && stapV(Math.ceil(m / L)) < z) L++; const per = Math.ceil(m / L), p = stapV(per), br = m ? (kol ? L * z + (L - 1) * 4 : z + p * (per - 1) + 8 + (L > 1 ? 1 : 0)) : 0, hoog = m ? (kol ? z + p * (per - 1) + 8 : L * z + (L - 1) * 4) : 0;
      e.classList.toggle('zij', zij); e.classList.toggle('kol', kol); e.classList.toggle('twee', L > 1); e.classList.toggle('omlaag', L > 1 && k === 1);
      e.style.setProperty('--z', z + 'px'); e.style.setProperty('--p', p + 'px'); e.style.width = br + 'px'; e.style.height = hoog + 'px';
      // kolommen als raster: even veel stukken in elke kolom, de laatste kan korter zijn
      e.style.gridTemplateColumns = kol && L > 1 ? `repeat(${L}, ${z}px)` : ''; e.style.gridTemplateRows = kol && L > 1 ? (per > 1 ? `repeat(${per - 1}, ${p}px) ${z}px` : `${z}px`) : '';
      if (kol) { e.style.left = (x - 10 - br) + 'px'; e.style.top = (k ? y + h - hoog : y) + 'px'; }
      else if (zij) { e.style.left = (x - 12 - br) + 'px'; e.style.top = (k ? y + h - hoog : y) + 'px'; }
      else { e.style.left = (x + (w - br) / 2) + 'px'; e.style.top = (k ? y + h + 6 : y - 30) + 'px'; } }); };
  const sz = b.size; b.size = () => { sz(); plaats(); };
  let kies = -1, doel = [], klaar = false, denkt = false, laatst = [], weg = '', dame = '', einde = 0;
  // Makkelijk: een eigen stuk dat de Wiebel zomaar kan pakken, krijgt een rode rand
  const letop = (v, s) => { if (d || klaar || denkt || !s || s.color !== 'w' || s.type === 'k' || ch.turn() !== 'w') return false; const a = ch.attackers(v, 'b'); return a.length > 0 && (!ch.attackers(v, 'w').length || Math.min(...a.map(q => WAARDE[ch.get(q).type] || 9999)) < WAARDE[s.type]); };
  const cel = range(64).map(i => btn((i + Math.floor(i / 8)) % 2 ? 'don' : '', '', b.e, () => tik(i), vak(i)));
  const draw = () => { leg(); const B = [].concat(...ch.board()); cel.forEach((e, i) => { const s = B[i], k = s ? s.type + s.color : ''; if (e.k !== k) { e.k = k; e.innerHTML = s ? stuk(s.type, s.color === 'w', 1) : ''; } e.classList.toggle('sel', i === kies); e.classList.toggle('mag', doel.indexOf(vak(i)) >= 0); e.classList.toggle('net', laatst.indexOf(vak(i)) >= 0); e.classList.toggle('weg', vak(i) === weg); e.classList.toggle('letop', letop(vak(i), s)); e.classList.toggle('schaakt', !!s && s.type === 'k' && s.color === ch.turn() && ch.isCheck()); }); };
  const eind = () => {
    if (!ch.isGameOver() && !dame) return false; klaar = true; const mat = ch.isCheckmate(), ik = ch.turn() === 'b', wint = dame ? dame === 'w' : mat && ik, gelijk = !dame && !mat; if (!wint) bewWeg(api); draw();
    if (gelijk) api.slot = ch.isStalemate() ? (ik ? vt('Dit heet pat: de Wiebel staat niet schaak, maar kan geen zet meer doen. Dan wint niemand.') : vt('Dit heet pat: jij staat niet schaak, maar kunt geen zet meer doen. Dan wint niemand.')) : ch.isInsufficientMaterial() ? vt('Er zijn te weinig stukken over om nog schaakmat te zetten.') : ch.isThreefoldRepetition() ? vt('Dezelfde stand kwam drie keer op het bord. Dan wint niemand.') : vt('Er is heel lang niets geslagen en geen pion verzet. Dan wint niemand.');
    else if (!wint) api.tegen = 1;
    zet(gelijk ? (ch.isStalemate() ? vt('Pat: gelijkspel') : vt('Gelijkspel')) : dame ? (wint ? vt('Jij hebt het eerst een dame!') : vt('De Wiebel heeft het eerst een dame.')) : wint ? vt('Schaakmat! Jij wint!') : vt('Schaakmat. De Wiebel wint deze keer. Goed gespeeld!'));
    const n = wint ? 3 : gelijk ? 2 : 0, e = ++einde; api.terug = !na && ch.history().length >= hoeveel() ? { t: vt('Zet terug'), f: zetTerug } : null; api.later(() => { if (klaar && e === einde) na ? na(n) : api.win(n); }, 1500); return true;
  };
  // Zet terug: jouw zet en die van de Wiebel. Het kan ook als het spel uit is, bij schaakmat of gelijkspel. Deed jij de laatste zet, dan alleen die
  const hoeveel = () => ch.turn() === 'b' ? 1 : 2, zetTerug = () => { const n = hoeveel(); if (denkt || ch.history().length < n || api.stage.querySelector('.win')) return; for (let i = 0; i < n; i++) ch.undo(); einde++; klaar = false; dame = ''; api.tegen = 0; api.slot = ''; kies = -1; doel = []; laatst = []; weg = ''; stil(); tick(); draw(); beurtT(); bewaarS(); };
  // g: de sterren die dit spel al gaf, voor wie na het einde een zet terugnam en later verder speelt
  if (half) api.gaf = half.gaf;
  // Na elke zet bewaren, ook als de Wiebel nog moet: dan denkt hij straks verder
  const bewaarS = () => { if (!na) bewaar(api, '', ch.history().length ? Object.assign({ z: ch.history().join(' ') }, api.gaf ? { g: api.gaf } : {}) : null); };
  const beurt = () => { if (ch.isCheck()) { const t = vt('Schaak! Je koning is in gevaar. Red hem!'); zet(t); zeg(t); } else zet(ch.history().length ? vt('Jij bent aan de beurt') : na ? vt('Wie heeft het eerst een dame? Jij speelt met wit.') : vt('Jij bent aan de beurt, met wit')); };
  // Waarom kan dit stuk niet weg? Een stuk dat zonder de koning wel zou kunnen, beschermt de koning.
  const vast = (v, s) => { if (ch.isCheck()) return vt('Je koning staat schaak. Red hem eerst!'); if (s.type === 'k') return vt('Je koning kan nu nergens veilig heen. Kies een ander stuk.'); const kan = range(64).some(i => { const t = ch.get(vak(i)); return (!t || t.color === 'b') && (s.type === 'p' ? (vak(i)[0] === v[0] ? !t && +vak(i)[1] === +v[1] + 1 : !!t && ch.attackers(vak(i), 'w').indexOf(v) >= 0) : ch.attackers(vak(i), 'w').indexOf(v) >= 0); }); return kan ? vt('Dit stuk beschermt je koning en moet blijven staan.') : vt('Dit stuk kan nu niet weg. Kies een ander stuk.'); };
  const tik = i => {
    if (klaar || denkt) return; const v = vak(i); if (kies >= 0 && doel.indexOf(v) >= 0) { const m = ch.move({ from: vak(kies), to: v, promotion: 'q' }); laatst = [m.from, m.to]; weg = m.flags.indexOf('e') >= 0 ? m.to[0] + m.from[1] : ''; if (na && m.promotion) dame = 'w'; kies = -1; doel = []; note(m.captured ? 620 : 480, 0, .1); draw(); if (eind()) return; bewaarS(); denkt = true; draw(); zet(vt('De Wiebel denkt na…')); api.later(denk, 450); return; }
    const s = ch.get(v); if (s && s.color === 'w') { kies = i; doel = ch.moves({ square: v, verbose: true }).map(m => m.to); if (!doel.length) { bad(); const t = vast(v, s); zet(t); zeg(t); } else { tick(); beurtT(); } } else { kies = -1; doel = []; } draw();
  };
  // terug naar de gewone tekst, zonder hem nog eens voor te lezen
  const beurtT = () => { zet(ch.isCheck() ? vt('Schaak! Je koning is in gevaar. Red hem!') : vt('Jij bent aan de beurt')); };
  const schat = () => { let t = 0; ch.board().forEach((r, y) => r.forEach((s, x) => { if (!s) return; const m = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5)), q = WAARDE[s.type] + (s.type === 'p' ? (s.color === 'w' ? 6 - y : y - 1) * 6 + m * 5 : s.type === 'k' ? -m * 8 : m * 9); t += s.color === 'b' ? q : -q; })); return t; };
  const denk = () => {
    let stopt = 0; const orde = l => l.sort((p, q) => (q.captured ? WAARDE[q.captured] + 20 - WAARDE[q.piece] / 50 : 0) - (p.captured ? WAARDE[p.captured] + 20 - WAARDE[p.piece] / 50 : 0));
    const zoek = (n, al, be) => { if (Date.now() > stopt) throw 0; const l = orde(ch.moves({ verbose: true })); const ik = ch.turn() === 'b'; if (!l.length) return ch.isCheck() ? (ik ? -1e6 - n : 1e6 + n) : 0; if (n <= 0) { const s = schat(); if (n < -1) return s; const sl = l.filter(m => m.captured); let t = s; for (const m of sl) { if (ik ? t >= be : t <= al) break; ch.move(m); let v; try { v = zoek(n - 1, al, be); } finally { ch.undo(); } t = ik ? Math.max(t, v) : Math.min(t, v); if (ik) al = Math.max(al, t); else be = Math.min(be, t); } return t; } let t = ik ? -1e9 : 1e9; for (const m of l) { ch.move(m); let v; try { v = zoek(n - 1, al, be); } finally { ch.undo(); } if (ik) { t = Math.max(t, v); al = Math.max(al, t); } else { t = Math.min(t, v); be = Math.min(be, t); } if (al >= be) break; } return t; };
    // een pion van de Wiebel wordt altijd een dame
    const z = orde(shuf(ch.moves({ verbose: true }).filter(m => !m.promotion || m.promotion === 'q'))); let best = z[0]; stopt = Date.now() + [300, 700, 1600][d];
    const zetten = () => {
    ch.move(best); laatst = [best.from, best.to]; weg = ''; note(best.captured ? 300 : 390, 0, .1); denkt = false;
    // En passant: de pion slaat schuin naar een leeg vakje en jouw pion ernaast verdwijnt. Dat laten we zien en zeggen.
    if (na && best.promotion) dame = 'b'; const ep = best.flags.indexOf('e') >= 0; weg = ep ? best.to[0] + best.from[1] : '';
    draw(); if (eind()) return; bewaarS(); if (ep) { const t = ch.isCheck() ? vt('En passant! De Wiebel sloeg je pion. Schaak!') : vt('En passant! De Wiebel sloeg je pion'); zet(t); zeg(persoonlijk(t)); api.later(() => { if (!klaar && !denkt) beurt(); }, 3500); } else beurt(); };
    // Makkelijk: de Wiebel gokt vaak, vooral in het begin, en ziet een groot stuk soms over het hoofd
    if (d === 0) { if (Math.random() < (ch.history().length < 20 ? .6 : .5)) { best = pick(z.filter(m => !m.captured || WAARDE[m.captured] < 500).concat(z.slice(0, 1))); return zetten(); } if (rnd(2)) { const k = z.filter(m => !m.captured || WAARDE[m.captured] < 500); if (k.length) z.splice(0, z.length, ...k); best = z[0]; } }
    // Steeds één zet bekijken en dan het scherm weer laten bijwerken
    let n = 0, k = 0, t = -1e9, m0 = best, l = z; const stapje = () => { if (!api.ok()) return; if (PAUZE) { stopt += 120; return setTimeout(stapje, 120); } const tot = Date.now() + 25; try { do { const m = l[k++]; ch.move(m); let v; try { v = zoek(n, t, 1e9); } finally { ch.undo(); } if (v > t) { t = v; m0 = m; } if (k === l.length) { best = m0; if (++n >= [1, 2, 4][d]) return zetten(); k = 0; t = -1e9; l = [best].concat(z.filter(q => q !== best)); } } while (Date.now() < tot); } catch (e) { if (e !== 0) throw e; return zetten(); } setTimeout(stapje, 0); }; stapje();
  };
  btn('wis', vt('Zet terug'), o, zetTerug); btn('wis', na ? vt('Alle lessen') : vt('Leer de stukken'), o, () => { tick(); lesOpen(); });
  plaats();
  // voor de tests: laad een stand (FEN) of een hele partij (PGN)
  api.stage.laad = f => { api.proef = 1; if (/^1\./.test(f)) ch.loadPgn(f); else ch.load(f); draw(); }; api.stage.ch = ch; if (half) { const m = ch.history({ verbose: true }).pop(); laatst = [m.from, m.to]; weg = m.flags.indexOf('e') >= 0 ? m.to[0] + m.from[1] : ''; } draw(); if (ch.turn() === 'w') beurt(); else { denkt = true; draw(); zet(vt('De Wiebel denkt na…')); api.later(denk, 900); } api.say = na ? vt('Alleen de pionnen en de koningen doen mee. Wie het eerst met een pion aan de overkant komt, krijgt een dame en wint!') : vt('Jij speelt met wit. Tik op een stuk en dan op een stip. Zet de koning van de Wiebel vast!'); return b;
}

// ---------- Leer de stukken: korte lessen, daarna schaakmat in één zet en een spel met alleen pionnen ----------
// Een les heeft drie bordjes van 6 bij 6. Het stuk pakt alle bessen: * = bes, # = boom, de letter is het stuk zelf.
const SLES = [
  { id: 'r', kort: 'De toren gaat recht, zo ver als hij wil.', naam: 'De toren', uitleg: 'De toren gaat recht, zo ver als hij wil. Pak alle bessen.', nee: 'Daar kan de toren niet heen. Hij gaat alleen recht.', b: ['......|......|*...*.|......|......|r.....', '*....*|......|......|......|..*...|r....*', '..*#.*|......|#.....|...#*.|......|r..*..'] },
  { id: 'b', kort: 'De loper gaat schuin, zo ver als hij wil.', naam: 'De loper', uitleg: 'De loper gaat schuin, zo ver als hij wil. Pak alle bessen.', nee: 'Daar kan de loper niet heen. Hij gaat alleen schuin.', b: ['......|....*.|......|..*...|......|b.....', '...*..|......|.*...*|......|......|..b...', '.*.#.*|......|...*..|#...#.|......|b...*.'] },
  { id: 'q', kort: 'De dame gaat recht en schuin.', naam: 'De dame', uitleg: 'De dame gaat recht en schuin, zo ver als zij wil. Pak alle bessen.', nee: 'Daar kan de dame niet heen. Zij gaat recht of schuin.', b: ['.....*|......|......|......|......|q....*', '*.....|....*.|......|.*....|......|..q..*', '*..#..|.....*|.#....|...*..|.#....|q...#*'] },
  { id: 'k', kort: 'De koning gaat één stap, alle kanten op.', naam: 'De koning', uitleg: 'De koning gaat één stap, alle kanten op. Pak alle bessen.', nee: 'Daar kan de koning niet heen. Hij gaat maar één stap, en niet door een boom.', b: ['......|......|..*...|...*..|..k...|......', '......|.*.*..|......|..k.*.|......|...*..', '......|.*#*..|.##...|.k#.*.|......|..#*..'] },
  { id: 'n', kort: 'Het paard springt twee recht en een opzij.', naam: 'Het paard', uitleg: 'Het paard springt: twee recht en een opzij. Het mag over bomen en stukken heen.', nee: 'Daar kan het paard niet heen. Het springt twee recht en een opzij.', b: ['......|...*..|......|..*...|......|.n....', '......|.*....|...*..|.....*|......|....n.', '......|.*.#*.|..#...|##..*.|.#....|n#*...'] },
  { id: 'p', kort: 'De pion gaat vooruit en slaat schuin.', naam: 'De pion', uitleg: 'De pion gaat één stap vooruit, en de eerste keer mogen het er twee zijn. Slaan doet hij schuin. Breng hem naar de overkant.', nee: 'Daar kan de pion niet heen. Hij gaat vooruit en slaat schuin.', b: ['......|......|......|......|..p...|......', '......|......|...*..|..*...|...p..|......', '......|..*...|......|.*#...|..p...|......'] }
];
// Waar kan het stuk heen? g: het bordje als tekst van 36 tekens, i: de plek, b: de plekken van de bessen die er nog liggen
const LRIJ = 6, lesHeen = (g, t, i, b) => {
  const x = i % LRIJ, y = Math.floor(i / LRIJ), uit = [], op = (a, c) => a >= 0 && c >= 0 && a < LRIJ && c < LRIJ && g[c * LRIJ + a] !== '#', RE = [[1, 0], [-1, 0], [0, 1], [0, -1]], SC = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  if (t === 'p') { const vrij = k => op(x, y - k) && b.indexOf((y - k) * LRIJ + x) < 0; if (vrij(1)) { uit.push(i - LRIJ); if (y === LRIJ - 2 && vrij(2)) uit.push(i - 2 * LRIJ); } [-1, 1].forEach(k => { const n = (y - 1) * LRIJ + x + k; if (op(x + k, y - 1) && b.indexOf(n) >= 0) uit.push(n); }); return uit; }
  const ver = t === 'r' || t === 'b' || t === 'q', R2 = t === 'r' ? RE : t === 'b' ? SC : t === 'n' ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : RE.concat(SC);
  R2.forEach(r => { for (let k = 1; k < (ver ? LRIJ : 2); k++) { const a = x + r[0] * k, c = y + r[1] * k; if (!op(a, c)) break; uit.push(c * LRIJ + a); if (b.indexOf(c * LRIJ + a) >= 0) break; } }); return uit;
};
const lesStart = s => { const g = s.replace(/\|/g, ''); return { g, i: g.search(/[a-z]/), b: range(g.length).filter(k => g[k] === '*') }; }, lesKlaar = (t, i, b) => !b.length && (t !== 'p' || i < LRIJ);
// Het kleinste aantal zetten, of -1 als het niet kan
const lesMin = (g, t, i, b) => { let laag = [[i, b]], n = 0; const gezien = new Set([i + '/' + b]); while (laag.length) { const v = []; for (const q of laag) { if (lesKlaar(t, q[0], q[1])) return n; lesHeen(g, t, q[0], q[1]).forEach(j => { const c = q[1].filter(k => k !== j), s = j + '/' + c; if (!gezien.has(s)) { gezien.add(s); v.push([j, c]); } }); } laag = v; n++; } return -1; };
// Schaakmat in één zet: eigen standen, wit is aan de beurt
const SMAT = ['6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', '7k/1R6/8/8/8/8/8/R3K3 w - - 0 1', '7k/8/6K1/8/8/8/8/1Q6 w - - 0 1', '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1', '7k/5P2/6K1/8/8/8/8/8 w - - 0 1', '5rk1/5ppp/8/7Q/8/3B4/8/6K1 w - - 0 1', '7k/8/6K1/3B4/8/8/8/2B5 w - - 0 1', '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1'];

let lesNu = ''; // de les die meteen moet beginnen
const lesOpen = id => { lesNu = id || ''; open(Object.assign({}, SLES0, { color: SCHAAK.color || '#24807a', dark: SCHAAK.dark })); };
elkKind(S => { const goed = SLES.map(l => l.id).concat('mat', 'pion'); if (S.les !== undefined) { S.les = (Array.isArray(S.les) ? S.les : []).filter((v, i, a) => goed.indexOf(v) >= 0 && a.indexOf(v) === i); if (!S.les.length) delete S.les; } });
function schaakles(api) {
  const G = api.G, id = lesNu; let nu = null, menuOpen = false; lesNu = '';
  const lijst = SLES.map(l => l.id).concat('mat', 'pion'), knopNaam = k => k === 'mat' ? vt('Schaakmat in één zet') : k === 'pion' ? vt('Pionnenspel') : SLES.find(l => l.id === k).naam;
  const klaar = (k, n) => { S.les = S.les || []; if (n && S.les.indexOf(k) < 0) S.les.push(k); save(); const v = lijst[lijst.indexOf(k) + 1]; G.na = { t: !v ? vt('Hele partij') : v === 'mat' ? vt('Schaakmat in één zet') : v === 'pion' ? vt('Pionnenspel') : vt('Volgende les'), f: () => v ? lesOpen(v) : open(SCHAAK) }; G.weer = { t: vt('Opnieuw'), f: () => lesOpen(k) }; api.win(n); };
  const menu = () => {
    menuOpen = true; api.say = vt('Wat wil je leren?'); const c = el('div', 'center keuze lessen', '', api.stage); el('h2', '', vt('Wat wil je leren?'), c); const p = el('div', 'kz', '', c);
    lijst.forEach(k => { const af = S.les && S.les.indexOf(k) >= 0, b = btn('ans', `<i style="background:#e9cfa0;border-radius:14px;padding:4px">${k === 'mat' ? stuk('k', false, 1) : k === 'pion' ? stuk('p', false, 1) : stuk(k, true, 1)}</i><span>${knopNaam(k)}</span>${af ? `<u>${IC.star}</u>` : ''}`, p, () => lesOpen(k), af ? vt`${knopNaam(k)}, al gedaan` : knopNaam(k)); b.dataset.k = k; });
    btn('big', vt('Hele partij'), c, () => { tick(); open(SCHAAK); });
  };
  const les = l => {
    let k = 0, extra = 0, zetten = 0, q, i, b, dicht = false; const B = bord(api, LRIJ, LRIJ, { top: 58, bot: 74, max: 104, cls: 'schaak' }), o = onder(api), zet = pil(api, ''); api.say = l.uitleg;
    const cel = range(LRIJ * LRIJ).map(n => btn((n + Math.floor(n / LRIJ)) % 2 ? 'don' : '', '', B.e, () => tik(n), 'abcdef'[n % LRIJ] + (LRIJ - Math.floor(n / LRIJ))));
    const draw = () => { const m = dicht ? [] : lesHeen(q.g, l.id, i, b); cel.forEach((e, n) => { const w = n === i ? 's' : b.indexOf(n) >= 0 ? 'b' : q.g[n] === '#' ? 'h' : ''; if (e.w !== w) { e.w = w; e.innerHTML = w === 's' ? stuk(l.id, true, 1) : w === 'b' ? berry : w === 'h' ? pSvg('boom') : ''; } e.classList.toggle('sel', n === i); e.classList.toggle('mag', m.indexOf(n) >= 0); }); tel.textContent = vt`Bord ${k + 1} van ${l.b.length}`; };
    const begin = () => { q = lesStart(l.b[k]); i = q.i; b = q.b.slice(); zetten = 0; dicht = false; zet(l.kort); draw(); }, opnieuw = () => { extra += 2; begin(); };
    const tik = n => { if (dicht) return; if (n === i) return tick(); if (lesHeen(q.g, l.id, i, b).indexOf(n) < 0) { bad(); zet(l.nee); return zeg(l.nee); } const pak = b.indexOf(n) >= 0; i = n; b = b.filter(x => x !== n); zetten++; note(pak ? 720 : 480, 0, .1);
      if (lesKlaar(l.id, i, b)) { dicht = true; draw(); good(); extra += zetten - lesMin(q.g, l.id, q.i, q.b); if (l.id === 'p') { cel[i].innerHTML = stuk('q', true, 1); cel[i].w = ''; zet(vt('De pion wordt een dame!')); zeg(vt('De pion wordt een dame!')); } else zet(vt('Goed zo!')); api.later(() => { if (++k < l.b.length) return begin(); if (extra > 1) api.slot = vt('Het kan met minder zetten. Kijk goed voordat je gaat.'); klaar(l.id, starsFor(extra, 1, 6)); }, l.id === 'p' ? 1800 : 1000); return; }
      draw(); if (lesMin(q.g, l.id, i, b) < 0) { dicht = true; draw(); bad(); const t = vt('Een pion kan niet terug. We beginnen dit bord opnieuw.'); zet(t); zeg(t); api.later(opnieuw, 2600); } };
    btn('wis', vt('Opnieuw'), o, () => { if (dicht || !zetten) return; tick(); opnieuw(); }); btn('wis', vt('Alle lessen'), o, () => { tick(); lesOpen(); }); const tel = el('span', '', '', o); begin(); nu = B; api.stage.les = () => ({ id: l.id, k, i, b, dicht, g: q.g });
  };
  const mat = () => {
    const L = shuf(range(SMAT.length)).slice(0, 5).sort((a, b) => a - b), ch = new OSS.Chess(), B = bord(api, 8, 8, { top: 58, bot: 74, max: 92, cls: 'schaak' }), o = onder(api), zet = pil(api, ''), vak = n => 'abcdefgh'[n % 8] + (8 - Math.floor(n / 8)), taak = vt('Zet de koning vast in één zet.'); let k = 0, miss = 0, kies = -1, doel = [], dicht = false, wijs = ''; api.say = vt('Val de koning zo aan, dat hij nergens meer heen kan. Dat heet schaakmat. Het kan in één zet!');
    const cel = range(64).map(n => btn((n + Math.floor(n / 8)) % 2 ? 'don' : '', '', B.e, () => tik(n), vak(n))), draw = () => { const S8 = [].concat(...ch.board()); cel.forEach((e, n) => { const s = S8[n]; e.innerHTML = s ? stuk(s.type, s.color === 'w', 1) : ''; e.classList.toggle('sel', n === kies); e.classList.toggle('mag', doel.indexOf(vak(n)) >= 0); e.classList.toggle('net', vak(n) === wijs); e.classList.toggle('schaakt', !!s && s.type === 'k' && s.color === ch.turn() && ch.isCheck()); }); tel.textContent = vt`${k + 1} van ${L.length}`; };
    const begin = () => { ch.load(SMAT[L[k]]); kies = -1; doel = []; dicht = false; wijs = ''; zet(taak); draw(); }, raak = () => ch.moves({ verbose: true }).filter(m => { ch.move(m); const r = ch.isCheckmate(); ch.undo(); return r; });
    const tik = n => { if (dicht) return; const v = vak(n); if (kies >= 0 && doel.indexOf(v) >= 0) { ch.move({ from: vak(kies), to: v, promotion: 'q' }); kies = -1; doel = []; wijs = ''; dicht = true; draw(); if (ch.isCheckmate()) { good(); zet(vt('Schaakmat! De koning kan nergens heen.')); api.later(() => { if (++k < L.length) begin(); else klaar('mat', starsFor(miss, 1, 4)); }, 1500); return; } miss++; bad(); const t = ch.isCheck() ? vt('Dat is schaak, maar de koning kan zich nog redden.') : vt('De koning staat nog niet schaak. Val hem aan!'); zet(t); zeg(t); api.later(() => { ch.undo(); dicht = false; zet(taak); draw(); }, 2400); return; }
      const s = ch.get(v); if (s && s.color === 'w') { kies = n; doel = ch.moves({ square: v, verbose: true }).map(m => m.to); if (!doel.length) bad(); else tick(); } else { kies = -1; doel = []; } draw(); };
    btn('wis', vt('Tip'), o, eens(() => { if (dicht) return; const m = raak()[0]; miss++; tick(); kies = -1; doel = []; wijs = m.from; draw(); const t = vt('Het stuk met de gele rand kan het doen.'); zet(t); zeg(t); })); btn('wis', vt('Alle lessen'), o, () => { tick(); lesOpen(); }); const tel = el('span', '', '', o); begin(); nu = B; api.stage.mat = () => dicht ? null : raak().map(m => [m.from, m.to])[0];
  };
  const l = SLES.find(x => x.id === id); if (l) les(l); else if (id === 'mat') mat(); else if (id === 'pion') nu = schaken(api, n => klaar('pion', n)); else menu();
  return { size: () => nu && nu.size && nu.size(), terug: () => { if (menuOpen) open(SCHAAK); else lesOpen(); return true; } };
}
const SLES0 = { name: 'Schaken', go: schaakles, say: '', vrij: 1, lijst: 'Alle lessen' };

// Dammen op 64 velden: spelregels en tegenstander door rapid-draughts.
// Een bewaard spel: het bord en de laatste standen, voor Zet terug. Elke stand is [licht, donker, dammen, zonder slaan, zonder steen, beurt van rood]
const damPak = d => [d.board.light, d.board.dark, d.board.king, d.stats.sinceCapture, d.stats.sinceNonKingAdvance, d.player === 'dark' ? 1 : 0];
const damUit = q => { if (!Array.isArray(q) || q.length !== 6 || !q.every(v => Number.isInteger(v) && v >= -0x80000000 && v <= 0xffffffff) || q[0] & q[1] || q[2] & ~(q[0] | q[1]) || q[3] < 0 || q[4] < 0) throw Error('dammen'); return { player: q[5] ? 'dark' : 'light', board: { light: q[0], dark: q[1], king: q[2] }, stats: { sinceCapture: q[3], sinceNonKingAdvance: q[4] } }; };
const dammen = api => bewSpel(api, '', v => { const g = OSS.EnglishDraughts.setup(damUit(v.d)); return g.status === 'playing' && g.moves.length && Array.isArray(v.o) && v.o.length <= 30 ? { g, samen: v.s === 1, oud: v.o.map(q => ({ data: damUit(q), ik: !!q[5] })), net: (Array.isArray(v.n) ? v.n : []).filter(Number.isInteger) } : null; }, half => damspel(api, half));
function damspel(api, half) {
  // 0-2: 8 jaar en ouder; 3: voor 6-7 jaar, de Wiebel gokt dan bijna altijd
  const L = api.lvl, slim = OSS.EnglishDraughtsComputerFactory.alphaBeta({ maxDepth: [1, 3, 6, 1][L] }), gok = [.5, 0, 0, .85][L], b = bord(api, 8, 8, { top: 58, bot: 74, max: 96, cls: 'dam' }), o = onder(api), zet = pil(api, ''); let g = half ? half.g : OSS.EnglishDraughts.setup(), kies = -1, klaar = false, denkt = false, samen = !!half && half.samen, oud = half ? half.oud : [], net = half ? half.net : [], eerst = !half, beurtNr = 0;
  const cel = range(64).map(k => { const s = g.board[63 - k]; return btn(s.dark ? 'don' : '', '', b.e, () => { if (s.dark) tik(s.position); }, vt('vakje')); }), plek = {}, vakVan = {}; g.board.forEach((s, i) => { if (s.dark) { plek[s.position] = cel[63 - i]; vakVan[s.position] = i; } }); const opPlek = {}; Object.keys(vakVan).forEach(p => { opPlek[vakVan[p]] = +p; });
  const stand = () => { const t = {}; g.board.forEach(s => { if (s.dark) t[s.position] = s.piece; }); return t; };
  const draw = t => { const vrij = !t && !klaar && !denkt; t = t || stand(); Object.keys(t).forEach(k => { const p = t[k], e = plek[k]; k = +k; e.className = 'don' + (p ? (p.player === 'dark' ? ' p1' : ' p2') : '') + (net.indexOf(k) >= 0 ? ' net' : '') + (k === kies ? ' sel' : '') + (vrij && kies < 0 && g.moves.some(m => m.origin === k) ? ' kan' : '') + (vrij && kies >= 0 && g.moves.some(m => m.origin === kies && m.destination === k) ? ' mag' : ''); e.innerHTML = p ? `<i>${p.king ? svg(P('M18 74 L10 30 L34 50 L50 18 L66 50 L90 30 L82 74Z', '#fff6e0'), 100, 100) : ''}</i>` : '<i></i>'; }); };
  const beurt = () => {
    const slaan = g.moves.some(m => m.captures.length), rood = g.player === 'dark';
    if (samen) return zet(slaan ? (rood ? vt('Rood kan slaan. Dat moet!') : vt('Groen kan slaan. Dat moet!')) : rood ? vt('Rood is aan de beurt') : vt('Groen is aan de beurt'));
    zet(slaan ? vt('Je kunt slaan. Dat moet!') : eerst ? vt('Jij speelt met rood. Tik op een steen.') : vt('Jij bent aan de beurt'));
  };
  const eind = () => {
    if (g.status === 'playing') return false; klaar = true; const rood = g.status === 'dark_won', gl = g.status === 'draw'; if (samen || !rood) bewWeg(api); draw(); knop2.style.display = 'none';
    if (samen) { api.duo = gl ? vt('Gelijkspel!') : rood ? vt('Rood wint!') : vt('Groen wint!'); zet(api.duo); }
    else if (gl) { zet(vt('Gelijkspel')); api.slot = vt('Jullie waren even sterk.'); }
    else if (rood) zet(vt('Jij hebt gewonnen!'));
    else { api.tegen = 1; zet(vt('De Wiebel wint deze keer. Goed gespeeld!')); }
    api.later(() => api.win(samen ? 1 : gl ? 2 : rood ? 3 : 0), 1600); return true;
  };
  // Een steen slaat soms meer stenen achter elkaar. De weg langs die stenen: van vakje naar vakje, telkens over één steen heen.
  const weg = m => { const RC = p => [Math.floor(vakVan[p] / 8), vakVan[p] % 8], zoek = (p, over) => { if (!over.length) return p === m.destination ? [] : null; const [r, k] = RC(p); for (const c of over) { const [a, q] = RC(c); if (Math.abs(a - r) !== 1 || Math.abs(q - k) !== 1) continue; const r2 = 2 * a - r, k2 = 2 * q - k, n = opPlek[r2 * 8 + k2]; if (r2 < 0 || k2 < 0 || r2 > 7 || k2 > 7 || n === undefined) continue; const v = zoek(n, over.filter(x => x !== c)); if (v) return [[n, c]].concat(v); } return null; }; return zoek(m.origin, m.captures) || [[m.destination, m.captures[0]]]; };
  // Doet de zet, en laat bij meer dan één steen elke sprong los zien. Daarna gaat het spel verder met na().
  const speel = (m, na) => {
    oud.push({ data: g.engine.data, ik: g.player === 'dark' }); kies = -1; eerst = false; beurtNr++; const hoog = g.player === 'dark' ? 480 : 340, t = stand(), stappen = m.captures.length > 1 ? weg(m) : null; g.move(m);
    if (!stappen) { net = [m.origin, m.destination]; note(m.captures.length ? hoog + 160 : hoog, 0, .1); return na(); }
    denkt = true; let p = m.origin, i = 0; net = [m.origin]; const stap = () => { const [n, c] = stappen[i++]; t[n] = t[p]; t[p] = undefined; t[c] = undefined; p = n; net.push(n); note(hoog + 80 + i * 70, 0, .1); draw(t); if (i < stappen.length) api.later(stap, 300); else api.later(() => { denkt = false; na(); }, 260); }; stap();
  };
  const bewaarD = () => bewaar(api, '', oud.length ? { d: damPak(g.engine.data), s: samen ? 1 : 0, o: oud.slice(-30).map(v => damPak(v.data)), n: net } : null);
  const verder = () => { if (eind()) return; bewaarD(); if (samen || g.player === 'dark') { denkt = false; draw(); beurt(); } else { denkt = true; draw(); zet(vt('De Wiebel denkt na…')); api.later(denk, 420); } };
  const tik = p => { if (klaar || denkt) return; const l = g.moves.filter(m => m.origin === kies && m.destination === p); if (kies >= 0 && l.length) return speel(l.sort((x, y) => y.captures.length - x.captures.length)[0], verder); if (g.moves.some(m => m.origin === p)) { kies = p; tick(); } else { const s = stand()[p]; if (kies < 0 || s) bad(); if (s && s.player === g.player) zet(g.moves.some(m => m.captures.length) ? vt('Een andere steen kan slaan. Dat moet eerst!') : vt('Deze steen kan nu niet weg. Kies een steen met een gele rand.')); kies = -1; } draw(); };
  const denk = () => { const nr = beurtNr, doe = m => { if (!api.ok() || nr !== beurtNr || klaar) return; if (PAUZE) return setTimeout(() => doe(m), 120); speel(m, verder); }; if (Math.random() < gok) return doe(pick(g.moves)); slim(g).then(m => doe(m || g.moves[0])); };
  btn('wis', vt('Zet terug'), o, () => { if (klaar || denkt || !oud.length) return; let v; do v = oud.pop(); while (!samen && !v.ik && oud.length); g = OSS.EnglishDraughts.setup(v.data); beurtNr++; kies = -1; net = []; tick(); draw(); beurt(); bewaarD(); });
  // Halverwege een potje eerst vragen: dan begint het spel opnieuw
  let zeker = 0; const knopT = () => { knop2.textContent = samen ? vt('Tegen de Wiebel') : vt('Met z’n tweeën'); }, knop2 = btn('wis', samen ? vt('Tegen de Wiebel') : vt('Met z’n tweeën'), o, () => { if (klaar || denkt) return; if (oud.length > 1 && !zeker) { zeker = 1; knop2.textContent = vt('Opnieuw beginnen?'); tick(); return api.later(() => { zeker = 0; knopT(); }, 3500); } samen = !samen; g = OSS.EnglishDraughts.setup(); beurtNr++; oud = []; net = []; kies = -1; eerst = true; tick(); knopT(); draw(); beurt(); if (samen) zeg(vt('Speel met z’n tweeën. Rood begint.')); });
  // voor de tests: een eigen stand
  api.stage.laad = data => { api.proef = 1; g = OSS.EnglishDraughts.setup(data); oud = []; net = []; kies = -1; klaar = denkt = false; draw(); beurt(); }; api.stage.dam = () => g;
  if (half) verder(); else { draw(); beurt(); } api.say = vt('Jij speelt met rood. Spring over de groene stenen om ze te slaan. Haal je de overkant, dan krijg je een dam!'); return b;
}

// Mancala: spelregels door mancala.js.
function mancala(api) {
  const tot = new OSS.CommonMancalaGame('w', 'ik', 'wiebel').board.getStoneArray().reduce((a, b) => a + b, 0), heel = v => Array.isArray(v.s) && v.s.length === 14 && v.s.every(k => Number.isInteger(k) && k >= 0) && v.s.reduce((a, b) => a + b, 0) === tot && (v.b === 1 || v.b === 2) && v.s.slice(0, 6).some(Boolean) && v.s.slice(7, 13).some(Boolean);
  bewKies(api, { '': vt('Tegen de Wiebel'), samen: vt('Met z’n tweeën') }, (deel, v) => heel(v) ? v : null, (deel, half) => mancaspel(api, !!deel, half), kies => { menuK(api, vt('Hoe wil je spelen?'), [[vt('Tegen de Wiebel'), () => kies(''), 'wiebel'], [vt('Met z’n tweeën'), () => kies('samen'), 'samen']]); api.say = MANCAZEG(); });
}
const MANCAZEG = () => vt('Kies een kuiltje. De bessen gaan een voor een verder. Eindig je in jouw eigen pot, dan mag je nog een keer! Wie de meeste bessen heeft, wint.');
function mancaspel(api, samen, half) {
  const d = api.d, g = new OSS.CommonMancalaGame('w', 'ik', 'wiebel'), e = el('div', 'manc' + (samen ? ' duo' : ''), '', api.stage), zet = pil(api, ''); let bezig = false, klaar = false;
  const stand = () => g.board.getStoneArray(), bes = n => `<svg viewBox="${50 - (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${50 - (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${2 * (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${2 * (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))}">` + range(Math.min(n, 24)).map(i => { const r = 9 * Math.sqrt(i), a = i * 2.4; return `<circle cx="${(50 + r * Math.cos(a)).toFixed(1)}" cy="${(50 + r * Math.sin(a)).toFixed(1)}" r="8" fill="${['#e6483d', '#ffc928', '#f0704f'][i % 3]}" stroke="#5b3a29" stroke-width="1.5"/>`; }).join('') + '</svg>';
  const kuil = range(14).map(i => { const k = btn('k' + i + (i === 6 || i === 13 ? ' pot' : ''), '', e, () => tik(i), samen && i === 6 ? vt('rode pot') : samen && i === 13 ? vt('groene pot') : i === 6 ? vt('jouw pot') : i === 13 ? vt('pot van de Wiebel') : vt('kuiltje')); return k; });
  // 0 tot en met 5 is de onderste rij, 7 tot en met 12 de bovenste; met z'n tweeën is de kleur van de beurt aan zet
  const mag = i => samen && !g.isTurnPlayer1() ? i > 6 && i < 13 : i < 6;
  const draw = (s, nu) => kuil.forEach((k, i) => { if (k.n !== s[i]) { k.n = s[i]; k.innerHTML = (!samen && (i === 6 || i === 13) ? `<u>${i === 6 ? wSvg(S.me.k, S.me) : wSvg((S.me.k + 1) % 5, {})}</u>` : '') + `<i>${bes(s[i])}</i><b>${s[i]}</b>`; } k.classList.toggle('nu', i === nu); k.classList.toggle('kan', !bezig && !klaar && mag(i) && s[i] > 0); });
  const beurt = () => { const ik = g.isTurnPlayer1(); bezig = !ik && !samen; zet(samen ? (ik ? vt('Rood is aan de beurt') : vt('Groen is aan de beurt')) : ik ? vt('Jij bent aan de beurt. Kies een kuiltje') : vt('De Wiebel denkt na…')); draw(stand()); if (bezig) api.later(denk, 600); };
  const speel = i => { const s = stand(), n = s[i], st = n === 1 ? i + 1 : i; bezig = true; s[i] = 0; draw(s, i); let k = 0; const stap = () => { if (k < n) { const j = (st + k) % 14; s[j]++; k++; draw(s, j); note(420 + k * 18, 0, .06, 'sine', .14); api.later(stap, 150); } else { g.moveByPlayerPit(i < 6 ? 'ik' : 'wiebel', i < 6 ? i : i - 7); draw(stand()); if (g.state === 'ended') { klaar = true; const t = stand(), v = t[6] - t[13]; if (samen || v <= 0) bewWeg(api); draw(t); zet(samen ? vt`Rood: ${t[6]} &nbsp; Groen: ${t[13]}` : vt`Jij: ${t[6]} &nbsp; Wiebel: ${t[13]}`); if (samen) api.duo = v > 0 ? vt('Rood wint!') : v < 0 ? vt('Groen wint!') : vt('Gelijkspel!'); else api.tegen = 1; api.later(() => api.win(samen ? 1 : v > 0 ? 3 : v === 0 ? 2 : 0), 1500); } else { bewaar(api, samen ? 'samen' : '', { s: stand(), b: g.isTurnPlayer1() ? 1 : 2 }); api.later(beurt, 250); } } }; api.later(stap, 200); };
  const tik = i => { if (bezig || klaar) return; if (!mag(i) || !stand()[i]) return bad(); speel(i); };
  const na = (s, i, wb) => { const h = new OSS.CommonMancalaGame('w', 'ik', 'wiebel'); h.board.pits.forEach((p, k) => { p.stoneCount = s[k]; }); h.turnPlayerId = wb ? 'wiebel' : 'ik'; h.moveByPlayerPit(h.turnPlayerId, i); return h; };
  const zoek = (s, wb, n, al, be) => { const t = range(6).filter(i => s[wb ? 7 + i : i] > 0); if (!n || !t.length) return s[13] - s[6]; let r = wb ? -99 : 99; for (const i of t) { const h = na(s, i, wb), v = zoek(h.board.getStoneArray(), h.isTurnPlayer2(), h.state === 'ended' ? 0 : n - 1, al, be); if (wb) { r = Math.max(r, v); al = Math.max(al, r); } else { r = Math.min(r, v); be = Math.min(be, r); } if (al >= be) break; } return r; };
  const denk = () => { const s = stand(), z = shuf(range(6).filter(i => s[7 + i] > 0)); let i = z[0]; if (d === 2 || rnd([2, 4][d])) { let t = -999; z.forEach(k => { const h = na(s, k, true), v = zoek(h.board.getStoneArray(), h.isTurnPlayer2(), h.state === 'ended' ? 0 : [0, 1, 4][d], -999, 999); if (v > t) { t = v; i = k; } }); } speel(7 + i); };
  api.stage.kan = () => !bezig && !klaar ? range(13).filter(i => mag(i) && stand()[i] > 0) : [];
  if (half) { g.board.pits.forEach((p, k) => { p.stoneCount = half.s[k]; }); g.turnPlayerId = half.b === 2 ? 'wiebel' : 'ik'; } api.say = MANCAZEG(); api.kort = vt('Kies een kuiltje.'); if (!half) zeg(api.say); beurt();
}

// Woordenbos: woorden van OpenTaal.
const BOSDOEL = [5, 8, 12], bosGoed = (d, b) => isNl() ? MAAK[d][b].split(' ') : maakbaar(kaal(b)), bosWoorden = d => isNl() ? Object.keys(MAAK[d]) : inh('maak')[d].split(' ');
// Bewaard: b = het grote woord, l = de letters zoals ze liggen, w = de gevonden woorden, t = tips
function bosLees(api, v) {
  if (typeof v.b !== 'string' || typeof v.l !== 'string' || typeof v.w !== 'string' || !bewTal(v.t, 999) || bosWoorden(api.d).indexOf(v.b) < 0) return null; const op = t => [...t].sort().join(''), goed = bosGoed(api.d, v.b), w = v.w.split(' ');
  return op(v.l) === op(isNl() ? v.b : kaal(v.b)) && w.length < BOSDOEL[api.d] && w.every((x, i) => goed.indexOf(x) >= 0 && w.indexOf(x) === i) ? { b: v.b, l: v.l, w, t: v.t } : null;
}
const woordenbos = api => bewSpel(api, TAAL, v => bosLees(api, v), v => bosSpel(api, v));
function bosSpel(api, oud) {
  const d = api.d, G = isNl() ? MAAK[d] : null, bas2 = oud ? oud.b : vers('Woordenbos' + d, bosWoorden(d), 1)[0], basis = G ? bas2 : kaal(bas2), goed = bosGoed(d, bas2), doel = BOSDOEL[d], vond = oud ? oud.w : []; let nu = [], tips = oud ? oud.t : 0, L = (oud ? [...oud.l] : shuf([...basis])).map(l => ({ l })); const bew = () => { if (vond.length < doel) bewaar(api, TAAL, vond.length ? { b: bas2, l: L.map(x => x.l).join(''), w: vond.join(' '), t: tips } : null); }; api.say = vt`Maak ${doel} woorden met deze letters.`;
  const c = el('div', 'center bosw', '', api.stage), pr = el('div', '', '', c), w = el('div', 'slots woord', '', c), lt = el('div', 'lets' + (basis.length > 9 ? ' klein' : ''), '', c), a = el('div', 'acties', '', c), tp = el('p', 'tip', vt('Minstens drie letters'), c), v = el('div', 'onder2', '', c); api.stage.goed = goed;
  const draw = () => { pr.innerHTML = prog(vond.length, doel); w.innerHTML = nu.map(i => `<div class="v">${L[i].l}</div>`).join('') || '<div></div>'; lt.innerHTML = ''; L.forEach((x, i) => { const b = btn(nu.indexOf(i) >= 0 ? 'weg' : '', x.l, lt, () => { if (nu.indexOf(i) < 0) { nu.push(i); tick(); draw(); } }); b.dataset.l = x.l; }); v.innerHTML = vond.map(x => `<span>${G ? x : mooiW(x)}</span>`).join(''); };
  btn('big b2', vt('Wis'), a, () => { nu.pop(); tick(); draw(); }); btn('big b2', vt('Hussel'), a, () => { nu = []; L = shuf(L); tick(); draw(); bew(); }); btn('big b2', vt('Tip'), a, eens(() => { let t = goed.filter(x => vond.indexOf(x) < 0 && x.length < 6); if (!t.length) return; const g = tipwoorden(), gewoon = t.filter(x => g.indexOf(x) >= 0); if (gewoon.length) t = gewoon; const x = pick(t); tips++; bew(); tp.innerHTML = vt`Zoek een woord van ${x.length} letters dat begint met <b>${x.slice(0, 2)}</b>`; tick(); }));
  btn('big', vt('Klaar!'), a, () => { const x = nu.map(i => L[i].l).join(''); if (vond.length >= doel) return; if (x.length < 3) { tp.textContent = vt('Minstens drie letters'); return bad(); } if (x === basis) { tp.textContent = vt('Wauw, je gebruikt alle letters!'); } else if (vond.indexOf(x) >= 0) { tp.textContent = vt('Dat woord heb je al'); nu = []; draw(); return bad(); } else if (goed.indexOf(x) < 0) { tp.textContent = vt`Het woord "${x}" ken ik niet. Probeer een ander!`; nu = []; draw(); return bad(); } else tp.textContent = vt('Goed gevonden!'); if (vond.indexOf(x) < 0) vond.unshift(x); bew(); good(); zeg(G ? x : x === basis ? bas2 : mooiW(x)); nu = []; draw(); if (vond.length === doel) api.later(() => api.win(starsFor(tips, 1, 5)), 900); });
  draw();
}

// Springstenen: spelregels door tobiishi.
// Aantal bessen per niveau: 0-2 voor 8-9 jaar, de rest voor oudere kinderen; 32 is het volle bord
const SPRING = [4, 6, 9, 12, 14, 32];
// Bewaard: b = het begin (1 = een bes), a = de sprongen van de oplossing, z = de sprongen tot nu toe, als van.naar, t = hoe vaak terug of een tip
function springLees(api, v) {
  const n = SPRING[api.lvl], leeg = OSS.classicEnglish().game, aantal = leeg.pegs.length; if (!bewTekst(v.b, aantal, /^[01]+$/) || !bewTal(v.t, 9999)) return null; const begin = Object.assign({}, leeg, { pegs: [...v.b].map(x => x === '1') });
  const loop2 = t => { if (typeof t !== 'string' || !t) return null; let g = begin; const l = [], oud = []; for (const q of t.split(' ')) { if (!/^\d+\.\d+$/.test(q)) return null; const j = q.split('.').map(Number), h = OSS.jumpAt(g, j[0], j[1]); if (h === g) return null; l.push({ from: j[0], to: j[1] }); oud.push(g); g = h; } return { l, oud, g }; };
  if (OSS.pegCount(begin) !== n) return null; const a = loop2(v.a), z = loop2(v.z); return a && z && OSS.pegCount(a.g) === 1 && OSS.pegCount(z.g) > 1 ? { m: { game: begin, answer: a.l }, z, t: v.t } : null;
}
const springen = api => bewSpel(api, '', v => springLees(api, v), v => springSpel(api, v));
function springSpel(api, eerder) {
  const L = api.lvl, bessen = SPRING[L], vol = bessen === 32, bd = OSS.boardOf('english'), m = eerder ? eerder.m : vol ? OSS.classicEnglish() : OSS.generate(bd, String(Math.random()), bessen - 1), b = bord(api, 7, 7, { top: 58, bot: 76, max: 96, cls: 'spring' }), o = onder(api), zet = pil(api, ''), oud = eerder ? eerder.z.oud : [], sprong2 = eerder ? eerder.z.l : []; let g = eerder ? eerder.z.g : m.game, kies = -1, terug = eerder ? eerder.t : 0, klaar = false, wijs = null; const begin = m.game, plek = {}, sl = x => x.pegs.map(p => p ? 1 : 0).join('');
  range(49).forEach(i => { const k = g.board.cells.findIndex(c => c.x === i % 7 && c.y === Math.floor(i / 7)); if (k < 0) el('div', '', '', b.e); else plek[k] = btn('', '<i></i>', b.e, () => tik(k), vt`kuiltje ${k + 1}`); });
  const kort2 = l => l.map(j => j.from + '.' + j.to).join(' '), bew = () => { if (!klaar) bewaar(api, '', sprong2.length ? { b: sl(begin), a: kort2(m.answer), z: kort2(sprong2), t: terug } : null); };
  // De oplossing die bij het begin hoort, en een zoeker voor elke andere stand met niet te veel bessen
  const pad = new Map(); { let h = begin; m.answer.forEach(j => { pad.set(sl(h), j); h = OSS.jumpAt(h, j.from, j.to); }); }
  const zoek = x => { const dood = new Set(), t0 = Date.now(); let n = 0; const ga = h => { const k = sl(h); if (pad.has(k)) return pad.get(k); if (OSS.pegCount(h) === 1) return 1; if (dood.has(k)) return 0; if (++n > 20000 || (n % 100 === 0 && Date.now() - t0 > 500)) return -1; for (const j of OSS.legalJumps(h)) { const r = ga(OSS.jumpAt(h, j.from, j.to)); if (r === -1) return -1; if (r) return j; } dood.add(k); return 0; }; return ga(x); };
  const draw = () => { const l = OSS.legalJumps(g), n = OSS.pegCount(g), vast = n > 1 && !l.length; Object.keys(plek).forEach(k => { const e = plek[k]; k = +k; e.className = (g.pegs[k] ? 'p1' : '') + (k === kies ? ' sel' : '') + (kies < 0 && !klaar && l.some(j => j.from === k) ? ' kan' : '') + (kies >= 0 && l.some(j => j.from === kies && j.to === k) ? ' mag' : '') + (wijs && (k === wijs.from || k === wijs.to) ? ' tipje' : ''); }); if (vast) { const t = vt`Je kunt niet meer springen. Er zijn nog ${n} bessen. Tik op Zet terug.`; zet(t); zeg(t); } else zet(n === 1 ? vt('Nog 1 bes. Gelukt!') : vt`Nog ${n} bessen`); af.style.display = vol && vast ? '' : 'none'; };
  const tik = k => { if (klaar) return; if (kies >= 0) { const h = OSS.jumpAt(g, kies, k); if (h !== g) { oud.push(g); sprong2.push({ from: kies, to: k }); g = h; kies = -1; wijs = null; note(560, 0, .08); draw(); if (OSS.pegCount(g) === 1) { klaar = true; good(); api.later(() => api.win(starsFor(terug, 3, 12)), 800); } bew(); return; } } if (g.pegs[k] && OSS.legalJumps(g).some(j => j.from === k)) { kies = k; tick(); } else { kies = -1; if (g.pegs[k]) bad(); } draw(); };
  btn('wis', vt('Zet terug'), o, () => { if (klaar || !oud.length) return; g = oud.pop(); sprong2.pop(); terug++; kies = -1; wijs = null; tick(); draw(); bew(); }); btn('wis', vt('Opnieuw'), o, () => { if (klaar || !oud.length) return; g = begin; oud.length = sprong2.length = 0; terug += 2; kies = -1; wijs = null; tick(); draw(); bew(); });
  const af = btn('wis', vt('Klaar'), o, () => { if (klaar) return; klaar = true; const n = OSS.pegCount(g); api.slot = n < 6 ? vt`Nog ${n} bessen op een vol bord. Dat is heel knap!` : vt`Er bleven ${n} bessen over.`; api.win(n < 4 ? 2 : n < 8 ? 1 : 0); });
  btn('wis', vt('Tip'), o, eens(() => { if (klaar) return; const j = zoek(g); if (j && j !== -1 && j !== 1) { terug += 2; kies = -1; wijs = j; tick(); draw(); bew(); const t = vt('Volg de roze randen: spring van de bes naar het kuiltje.'); zet(t); zeg(t); } else { bad(); const t = j === -1 ? vt('Dit is een lastige stand. Zet een paar sprongen terug, dan weet ik weer een tip.') : vt('Zo houd je meer dan één bes over. Tik op Zet terug.'); zet(t); zeg(t); } }));
  api.stage.antw = m.answer.map(j => [plek[j.from], plek[j.to]]); draw(); api.say = vt('Spring met een bes over een andere bes. Die verdwijnt dan. Houd er maar één over!'); return b;
}

// De plaatjes van de Japanse puzzel. Elke letter is een kleur, een punt blijft leeg. tests/regressions_age10.py controleert dat elk plaatje precies één oplossing heeft.
const JAPKL = { r: '#e6483d', o: '#f2a13d', y: '#ffd24a', g: '#6cab3f', G: '#3f7d2c', b: '#4a9fbe', B: '#3b63a8', p: '#ff8fb3', v: '#9a4f9c', n: '#8a5a35', k: '#24363b', w: '#d9dde0', c: '#e8c98f', s: '#8f9aa0' };
const JAPPLAAT = [
  [
    ['een hart', '.r.r. rrrrr rrrrr .rrr. ..r..'],
    ['een huis', '..r.. .rrr. rrrrr .cnc. .cnc.'],
    ['een zeilboot', '..n.. .yn.. yynyy nnnnn .nnn.'],
    ['een boom', '.ggg. ggggg ggggg ..n.. ..n..'],
    ['een paddenstoel', '.rrr. rwrwr ..c.. ..c.. .ccc.'],
    ['een mok', '.s.s. bbbbb bbb.b bbbbb bbb..'],
    ['een paraplu', '..v.. .vvv. vvvvv ..n.. .nn..'],
    ['een kat', 'o...o ooooo okoko oopoo .ooo.'],
    ['een eend', '.yy.. oyy.. .yy.y .yyyy ..yy.'],
    ['een bloem', '.p.p. ppypp .p.p. ..g.. .gg..'],
    ['een appel', '..G.. .rrr. rrrrr rrrrr .r.r.'],
    ['een raket', '..r.. .sss. .sbs. rsssr r.o.r'],
    ['een robot', '..r.. sssss sksks sssss s.s.s'],
    ['een ijsje', '.ppp. ppppp ccccc .ccc. ..c..'],
    ['een spook', '.www. wkwkw wwwww wwwww w.w.w']
  ], [
    ['een slak', '.....g.g .rrr.g.g rnnnrggg rnrnrgkg rnnrrggg .rrrrgg. gggggggg .gggggg.'],
    ['een vis', '...oo... o.oyyoo. oooyyoko oooyyooo oooyyooo o.oyyoo. ...oo... bb..bb.b'],
    ['een vlinder', 'vv.kk.vv vvvkkvvv vpvkkvpv vvvkkvvv .vvkkvv. ..vkkv.. .vvkkvv. .vv..vv.'],
    ['een sleutel', '..yyyy.. .yyyyyy. yyy..yyy yyy..yyy .yyyyyy. ...yy... ...yyyy. ...yyy..'],
    ['een auto', '..bbbb.. .bccbcb. bbccbccb bbbbbbbb bbbbbbby bkkbbkkb .kk..kk. ssssssss'],
    ['een uil', 'n......n nnn..nnn nykyykyn nyyooyyn nnnoonnn nnccccnn .nccccn. ..o..o..'],
    ['een kikker', '.gg..gg. gkg..gkg gggggggg gggggggg grrrrrrg .gggggg. g.gggg.g gg....gg'],
    ['een konijn', '.ss..ss. .sp..ps. .ss..ss. .ssssss. ssksskss sssppsss .sswwss. ..ssss..'],
    ['een aardbei', '...GG... .GGGGGG. rrGrrGrr ryrrryrr rrrryrrr .ryrrry. ..rrrr.. ...rr...'],
    ['een lieveheersbeestje', '..k..k.. ...kk... .rrkkrr. rkrkkrkr rrrkkrrr rkrkkrkr .rrkkrr. k..kk..k'],
    ['een theepot', '...yy... ..vvvv.. v.vvvvv. vvvvvv.v .vppvv.v .vvvvvv. ..vvvv.. .ssssss.'],
    ['een dinosaurus', '.....ggg .....gkg .....ggg g...ggg. gg.ggggg gggggg.. .ggggg.. ..g..g..'],
    ['een kasteel', 's.s..s.s sss..sss sbssssbs ssssssss sssnnsss sssnnsss sssnnsss GGGGGGGG'],
    ['de maan met een ster', '..yyyy.. .yyy.... yyy...o. yyy..ooo yyy...o. yyyy...y .yyyyyy. ..yyyy..']
  ], [
    ['een walvis', '.....b.b.. ......b... B.B..BBBB. BBB.BBBBBB .B.BBBBBBB .BBBBBBkBB .BBBBBBBBB ..BBBBBBBB ..wwwwwww. bb.bbb.bbb'],
    ['een luchtballon', '...ryyr... ..rryyrr.. .rrryyrrr. rrrryyrrrr rrrryyrrrr .rrryyrrr. ..rryyrr.. ...n..n... ...nnnn... ...nnnn...'],
    ['een pinguïn', '...kkkk... ..kkkkkk.. ..kwkkwk.. ..kkookk.. .kkwwwwkk. kkwwwwwwkk k.wwwwww.k ..wwwwww.. ..kwwwwk.. ..oo..oo..'],
    ['een cactus', '....pp.... ....gg.... gg..gg..gg gg..gg..gg gg..gg..gg gggggg..gg .ggggggggg ....ggggg. ..oooooo.. ...oooo...'],
    ['een schildpad', '....gg.... ....gg.... gg.nnnn.gg ggnnGGnngg ..nGnnGn.. ..nGnnGn.. ..nnGGnn.. ggnnnnnngg gg.nnnn.gg ....gg....'],
    ['een vuurtoren', '...rrrr... yy.yyyy.yy ..kkkkkk.. ...rrrr... ...wwww... ...rrrr... ..wwwwww.. ..rrrrrr.. ..wwnnww.. ssssssssss'],
    ['een verjaardagstaart', '..y..y..y. ..b..b..b. ..b..b..b. .pppppppp. .pcppcppp. .cccccccc. pppppppppp pcppcppcpp cccccccccc .ssssssss.'],
    ['een stoomtrein', 'sss....... ..ss...... ..k..rrrrr ..k..rbbr. bbbbbrbbr. bbbbbrrrr. bbbbbrrrr. kkkkkkkkk. .yy.yy.yy. .yy.yy.yy.'],
    ['een olifant', '..ssss.... .ssssssss. skspssssss ssppssssss ssppssssss s.ssssssss s.ssssssss s.ss..ss.. w.ss..ss.s ..ss..ss..'],
    ['een hond', '.nn....nn. nnnccccnnn nnnccccnnn nnckcckcnn nnccccccnn .nccccccn. ..cckkcc.. ..cccccc.. ...crrc... ....rr....'],
    ['een appelboom', '...GGGG... .GGGrGGGG. GGrGGGGrGG GGGGGrGGGG GrGGGGGGGG .GGGrGGrG. ...GnnG... ....nn.... ....nn.... gggggggggg'],
    ['een zeilschip', '....nr.... ....nrr... .yyyn..... .yyynyyyy. yyyynyyyyy yyyynyyyyy ....n..... nnnnnnnnnn .nnnnnnnn. bbb.bb.bbb'],
    ['een vulkaan', '..r..r..r. ...ror.... r..ooo..r. ...nrrn... ..nnrrnn.. ..nnrnnn.. .nnnrrnnn. .nnnnrnnnn nnnnnnnnnn GGGGGGGGGG']
  ]
];
// Japanse puzzel: elk plaatje komt een keer aan de beurt. Daarna komen ze terug, soms in spiegelbeeld.
// Bewaard: n = welk plaatje, p = het plaatje zelf (soms in spiegelbeeld), s = per vakje 1 gevuld, 2 eigen kruisje, 3 kruisje van een fout, m = fouten, k = kruisjes zetten staat aan
function japLees(api, v) {
  const P = JAPPLAAT[api.d]; if (!bewTal(v.n, P.length - 1) || typeof v.p !== 'string' || !bewTal(v.m, 9999)) return null; const r = P[v.n][1].split(' '), c = v.p.replace(/ /g, ''); if (v.p !== r.join(' ') && v.p !== r.map(x => [...x].reverse().join('')).join(' ') || !bewTekst(v.s, c.length, /^[0-3]+$/)) return null;
  const s = [...v.s]; return s.every((x, i) => c[i] === '.' ? x !== '1' : x !== '3') && s.some((x, i) => c[i] !== '.' && x !== '1') && s.some(x => x !== '0') && s.filter(x => x === '3').length <= v.m ? { nr: v.n, K2: v.p.split(' ').map(x => [...x]), s, miss: v.m, kruis: v.k === 1 } : null;
}
const japans = api => bewSpel(api, '', v => japLees(api, v), v => japSpel(api, v));
function japSpel(api, oud) {
  const d = api.d, P = JAPPLAAT[d], n = [5, 8, 10][d], h = [2, 3, 3][d], groep = l => { const r = []; let t = 0; l.concat(0).forEach(v => { if (v) t++; else if (t) { r.push(t); t = 0; } }); return r; }, over = range(P.length).filter(i => !(S.jap[d] >> i & 1)), welk = oud ? null : vers('Japans' + d, P, over.length ? P.length : 1), nr = oud ? oud.nr : over.length ? pick(over) : P.indexOf(welk[0]), K2 = oud ? oud.K2 : P[nr][1].split(' ').map(r => [...r]); if (!oud && !over.length && rnd(2)) K2.forEach(r => r.reverse()); const s = K2.map(r => r.map(c => c === '.' ? 0 : 1));
  const e = el('div', 'bord jap', '', api.stage), o = onder(api), zet = pil(api, ''), vol = new Set(), kr = new Set(), tot = s.reduce((t, r) => t + r.reduce((a, v) => a + v, 0), 0); let kruis = !!oud && oud.kruis, miss = oud ? oud.miss : 0, klaar = false;
  el('div', '', '', e).style.cssText = `grid-column:1/span ${h};grid-row:1/span ${h}`;
  const kh = range(n).map(x => { const q = el('div', 'hk', groep(s.map(r => r[x])).map(v => `<b>${v}</b>`).join(''), e); q.style.cssText = `grid-column:${h + x + 1};grid-row:1/span ${h}`; return q; }), rh = range(n).map(y => { const q = el('div', 'hr', groep(s[y]).map(v => `<b>${v}</b>`).join(''), e); q.style.cssText = `grid-row:${h + y + 1};grid-column:1/span ${h}`; return q; });
  const cel = range(n * n).map(i => { const c = btn((i % n % 5 === 0 && i % n ? 'li ' : '') + (Math.floor(i / n) % 5 === 0 && i >= n ? 'bo' : ''), '', e, () => tik(i), vt('vakje')); c.style.gridColumn = h + i % n + 1; c.style.gridRow = h + Math.floor(i / n) + 1; return c; }), upd = () => { zet(vt`Vakjes: ${vol.size}/${tot}`); kh.forEach((q, x) => q.classList.toggle('af', range(n).every(y => !s[y][x] || vol.has(y * n + x)))); rh.forEach((q, y) => q.classList.toggle('af', range(n).every(x => !s[y][x] || vol.has(y * n + x)))); };
  const mis = new Set(), bew = () => { if (!klaar) bewaar(api, '', vol.size || kr.size ? { n: nr, p: K2.map(r => r.join('')).join(' '), s: range(n * n).map(i => vol.has(i) ? 1 : !kr.has(i) ? 0 : mis.has(i) ? 3 : 2).join(''), m: miss, k: kruis ? 1 : 0 } : null); };
  if (oud) oud.s.forEach((x, i) => { if (x === '1') { vol.add(i); cel[i].classList.add('vol'); } else if (x !== '0') { kr.add(i); if (x === '3') mis.add(i); cel[i].innerHTML = x === '3' ? '<u>×</u>' : '×'; } });
  const tik = i => { if (klaar || vol.has(i)) return; if (kruis) { kr.has(i) ? kr.delete(i) : kr.add(i); mis.delete(i); cel[i].innerHTML = kr.has(i) ? '×' : ''; bew(); return tick(); } if (kr.has(i)) return; if (s[Math.floor(i / n)][i % n]) { vol.add(i); cel[i].classList.add('vol'); note(420 + vol.size * 8, 0, .08); upd(); if (vol.size === tot) { klaar = true; good(); e.classList.add('mooi'); K2.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') cel[y * n + x].style.background = JAPKL[c]; })); S.jap[d] |= 1 << nr; const af2 = range(P.length).filter(k => S.jap[d] >> k & 1).length, t = vt`Het is ${isNl() ? P[nr][0] : inh('japans')[P[nr][0]]}!`; zet(t); zeg(t); api.slot = af2 < P.length ? vt`${t} Je hebt nu ${af2} van de ${P.length} plaatjes gevonden.` : vt`${t} Je hebt alle ${P.length} plaatjes gevonden!`; api.later(() => api.win(starsFor(miss, 1, 4)), 2600); } } else { miss++; bad(); kr.add(i); mis.add(i); cel[i].innerHTML = '<u>×</u>'; } bew(); };
  const k = btn('wis', '', o, () => { kruis = !kruis; tick(); kn(); bew(); }), kn = () => { k.innerHTML = kruis ? vt('Nu: kruisje zetten') : vt('Nu: vakje vullen'); k.classList.toggle('on', kruis); }; kn(); upd(); api.stage.sol = [].concat(...s);
  const size = () => { const W = api.stage.clientWidth, H = api.stage.clientHeight, zij = terzij(api), z = Math.floor(Math.min((W - 16 - (zij ? 320 : 0)) / (n + h), (H - (zij ? 0 : 136) - 12) / (n + h), 78)); kant(api, W, z * (n + h)); e.style.gridTemplateColumns = `repeat(${n + h},${z}px)`; e.style.gridTemplateRows = `repeat(${n + h},${z}px)`; e.style.width = e.style.height = z * (n + h) + 'px'; e.style.left = (W - z * (n + h)) / 2 + 'px'; e.style.top = (zij ? (H - z * (n + h)) / 2 : 58 + (H - 136 - z * (n + h)) / 2) + 'px'; e.style.fontSize = z * .52 + 'px'; }; size();
  api.say = vt('De getallen vertellen hoeveel vakjes naast elkaar gekleurd zijn in die rij of kolom. Welk plaatje zit erin verstopt?'); return { size };
}

// Kruiswoord: cwg legt de woorden in elkaar. De omschrijvingen zijn van Wiebelwoud.
const OMSCHR = [['anker', 'Houdt een schip op zijn plek'], ['banaan', 'Krom, geel fruit'], ['cactus', 'Stekelige plant uit de woestijn'], ['draak', 'Spuwt vuur in sprookjes'], ['eiland', 'Land met water eromheen'], ['fluit', 'Muziekinstrument waar je op blaast'], ['herfst', 'Dan vallen de bladeren'], ['iglo', 'Huis van sneeuw'], ['kanaal', 'Gegraven vaarweg'], ['lente', 'Seizoen na de winter'], ['magneet', 'Trekt spijkers aan'], ['neus', 'Daarmee ruik je'], ['oase', 'Groene plek in de woestijn'], ['robot', 'Machine die klusjes doet'], ['storm', 'Heel harde wind'], ['tunnel', 'Weg door een berg of onder water'], ['uil', 'Vogel die ’s nachts jaagt'], ['vulkaan', 'Berg die lava spuwt'], ['zebra', 'Dier met strepen'], ['adelaar', 'Grote roofvogel'], ['bliksem', 'Flits bij onweer'], ['dokter', 'Helpt als je ziek bent'], ['gitaar', 'Instrument met zes snaren'], ['ladder', 'Daarmee klim je omhoog'], ['molen', 'Draait door de wind'], ['piramide', 'Graf van een farao'], ['raket', 'Vliegt naar de ruimte'], ['trommel', 'Muziekinstrument waar je op slaat'], ['kompas', 'Wijst het noorden aan'], ['piraat', 'Rover op zee'], ['tulp', 'Bekende Nederlandse bloem'], ['dam', 'Houdt water tegen'], ['fiets', 'Heeft twee wielen en trappers'], ['regen', 'Valt uit de wolken'], ['honing', 'Wordt gemaakt door bijen'], ['octopus', 'Zeedier met acht armen'], ['spiegel', 'Daarin zie je jezelf'], ['kameel', 'Dier met twee bulten'], ['egel', 'Rolt zich op tot een stekelbal'], ['brug', 'Daarmee ga je over het water'], ['schaduw', 'Donkere vorm die met je meeloopt'], ['winter', 'Koudste seizoen'], ['planeet', 'Draait om een ster'], ['eekhoorn', 'Verstopt nootjes']];
const kruisWoorden = (d, pl) => pl ? [].concat(...leesW().slice(0, d + 2 > 3 ? 3 : 2)).map(k => [kaalL(plaatNaam(k)), k]).filter(o => (isNl() ? o[0].indexOf('ij') < 0 && (d || !/d$/.test(o[0])) : /^[a-z]+$/.test(o[0])) && o[0].length < 9) : (isNl() ? OMSCHR : inh('kruis').map(o => [kaalL(o[0]), o[1]])).filter(o => o[0].length < [7, 8, 9][d]);
const kruisMaat = (d, pl) => [pl ? [4, 5, 7][d] : [5, 7, 9][d], [8, 9, 11][d]]; // hoeveel woorden, en hoe breed en hoog het hoogstens is
// Bewaard: r = breed.hoog, w = de woorden als woord.beginvak.0 (naar rechts) of 1 (omlaag), v = per vakje of de letter er staat, n = welk woord aan de beurt is, m = fouten.
// De omschrijving hoort bij het woord en komt uit de lijst van nu; staat een woord daar niet meer in, dan is er geen spel.
function kruisLees(api, pl, v) {
  const [N, M] = kruisMaat(api.d, pl), r = typeof v.r === 'string' && /^\d+\.\d+$/.test(v.r) ? v.r.split('.').map(Number) : [0, 0], [W, H] = r; if (!W || !H || W > M || H > M || typeof v.w !== 'string' || !bewTekst(v.v, W * H, /^[01]+$/) || !bewTal(v.m, 9999)) return null;
  const lijst = kruisWoorden(api.d, pl).map(o => o[0]), goed = {}, ws = v.w.split(' ').map(t => { const q = /^([a-z]+)\.(\d+)\.([01])$/.exec(t); if (!q || lijst.indexOf(q[1]) < 0) return null; const a = +q[2], om = q[3] === '1', x = a % W, y = Math.floor(a / W), k = q[1].length; return y + (om ? k : 1) <= H && x + (om ? 1 : k) <= W ? { w: q[1], v: range(k).map(i => a + i * (om ? W : 1)) } : null; });
  if (ws.length < 3 || ws.length > N || ws.some((w, i) => !w || ws.findIndex(x => x && x.w === w.w) !== i) || !bewTal(v.n, ws.length - 1)) return null;
  if (!ws.every(w => w.v.every((i, k) => { if (goed[i] && goed[i] !== w.w[k]) return false; goed[i] = w.w[k]; return true; }))) return null; const vol = range(W * H).filter(i => v.v[i] === '1');
  return vol.length && vol.every(i => goed[i]) && vol.length < Object.keys(goed).length ? { W, H, ws, vol, nu: v.n, miss: v.m } : null;
}
const kruis = (api, pl) => bewSpel(api, TAAL, v => kruisLees(api, pl, v), v => kruisSpel(api, pl, v));
function kruisSpel(api, pl, oud) {
  const d = api.d, [N, M] = kruisMaat(d, pl), alle = kruisWoorden(d, pl); let r, keer = 0;
  if (!oud) do r = OSS.kruiswoord(shuf(alle).slice(0, keer > 300 ? Math.max(3, N - 2) : N).map(o => o[0])); while (++keer < 900 && (!r || r.width > M || r.height > M));
  const om = {}; alle.forEach(o => { om[o[0]] = o[1]; }); const W = oud ? oud.W : r.width, H = oud ? oud.H : r.height, ws = oud ? oud.ws : r.positionObjArr.map(p => ({ w: p.wordStr, v: range(p.wordStr.length).map(i => (p.yNum + (p.isHorizon ? 0 : i)) * W + p.xNum + (p.isHorizon ? i : 0)) })).sort((a, b) => a.v[0] - b.v[0]);
  const vraag = el('div', 'kvraag', '', api.stage), b = bord(api, W, H, { top: 100, bot: 160, max: 70, cls: 'krw', naast: () => { const n = api.stage.clientWidth > api.stage.clientHeight; api.stage.classList.toggle('naast', n); return n; } }), kb = el('div', 'onder kb', '', api.stage), goed = {}, cel = {}, vol = new Set(oud ? oud.vol : []); let nu = oud ? oud.nu : 0, miss = oud ? oud.miss : 0, klaar = false; const bew = () => { if (!klaar) bewaar(api, TAAL, vol.size ? { r: W + '.' + H, w: ws.map(w => [w.w, w.v[0], w.v[1] - w.v[0] === 1 ? 0 : 1].join('.')).join(' '), v: range(W * H).map(i => vol.has(i) ? 1 : 0).join(''), n: nu, m: miss } : null); }; ws.forEach(w => w.v.forEach((i, k) => { goed[i] = w.w[k]; }));
  range(W * H).forEach(i => { if (!goed[i]) { el('div', '', '', b.e); return; } cel[i] = btn('', '<b></b>', b.e, () => { const m = range(ws.length).filter(k => ws[k].v.indexOf(i) >= 0); nu = m.indexOf(nu) >= 0 ? m[(m.indexOf(nu) + 1) % m.length] : m[0]; tick(); draw(); zeg(api.say); }, vt('letter')); }); ws.forEach((w, k) => { if (!cel[w.v[0]].querySelector('small')) cel[w.v[0]].insertAdjacentHTML('afterbegin', `<small>${k + 1}</small>`); });
  const af = w => w.v.every(i => vol.has(i)), draw = () => { const w = ws[nu], leeg = w.v.find(i => !vol.has(i)); Object.keys(cel).forEach(i => { const e = cel[i]; i = +i; e.classList.toggle('in', w.v.indexOf(i) >= 0); e.classList.toggle('sel', i === leeg); e.classList.toggle('v', vol.has(i)); e.querySelector('b').textContent = vol.has(i) ? goed[i] : ''; }); vraag.innerHTML = `${pl ? `<i>${leesPl(om[w.w])}</i>` : `<h2>${om[w.w]}</h2>`}<span>${vt`${w.v.length} letters`}</span>`; api.say = pl ? vt`Schrijf het woord: ${plaatNaam(om[w.w])}` : om[w.w]; };
  toetsen(kb, (l, k) => { if (klaar) return; const w = ws[nu], i = w.v.find(q => !vol.has(q)); if (i === undefined) return; if (goed[i] !== l) { miss++; bew(); bad(); k.classList.remove('schud'); void k.offsetWidth; k.classList.add('schud'); return; } vol.add(i); tick(); if (af(w)) { good(); const t = ws.findIndex(x => !af(x)); if (t < 0) { klaar = true; draw(); return api.later(() => api.win(starsFor(miss, 2, 8)), 1000); } nu = t; draw(); zeg(api.say); } else draw(); bew(); });
  api.stage.volgende = () => { const i = ws[nu].v.find(q => !vol.has(q)); return klaar || i === undefined ? null : goed[i]; }; draw(); return b;
}

// ---------- Over dit spel ----------
// Waar elk onderdeel van anderen voor dient. build.py zet de namen en de licenties zelf in LICENTIES
const LICWAT = () => ({
  Wiebelwoud: 'BSD-3-Clause',
  Grandstander: vt('lettertype, SIL Open Font License'),
  'chess.js': vt('spelregels van Schaken, BSD-2-Clause'),
  'rapid-draughts': vt('spelregels en tegenstander van Dammen, MIT'),
  'mancala.js': vt('spelregels van Mancala, MIT'),
  tobiishi: vt('spelregels van Springstenen, MIT'),
  'monkey-nonogram': vt('controle van de Japanse puzzel, MIT'),
  cwg: vt('maakt de kruiswoordpuzzels, MIT'),
  Blockly: vt('blokken van Wiebelpad, Tekenwiebel en Bessenrobot, Apache License 2.0'),
  Muziek: vt('bladmuziek, CC0 1.0 en CC BY 4.0'),
  OpenTaal: vt('woorden van Woordenbos en Letterwoorden, BSD-3-Clause of CC BY 3.0'),
  'Natural Earth': vt('kaarten van Hoofdsteden, publiek domein'),
  SCOWL: vt('Engelse woorden van Woordenbos en Letterwoorden, eigen vrije licentie'),
  VERO: vt('Portugese woorden van Woordenbos en Letterwoorden, MPL 2.0')
});
function over(api) {
  const c = el('div', 'over', '', api.stage), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const mz = el('div', 'nuspeelt', '', c), toon = () => { const q = muziekNu(); mz.firstChild.textContent = !S.muz ? vt('De muziek staat uit.') : q ? vt`Nu hoor je: ${isNl() ? q[1] : inh('muziek')[q[1]] || q[1]} (${muziekMaker(q[0])})` : vt('Zo begint er een muziekstuk.'); }; el('span', '', '', mz); btn('big', vt('Volgend stuk'), mz, () => { tick(); if (!S.muz) { S.muz = true; save(); api.knop(); } muziekVolgend(1); muziekAan(); api.later(toon, 900); }); const kijk = () => { toon(); api.later(kijk, 1500); }; kijk();
  ouderKnop(c, vt('Voor ouders: zo gaat het leren')).classList.add('knop');
  el('div', '', `<h2>Wiebelwoud</h2><p>${vt('Gemaakt door <b>Claude</b> (Anthropic) en <b>Lis Isler Castro</b> (eisen en testen), met een bijdrage van <b>Saullo G. P. Castro</b>: conceptualisering, eisen, en de keuze van spellen en muziek.')}</p><p>${vt`De app speelt ${MUZIEK.length} klassieke stukken. De noten komen van het Mutopia Project en van The Fryderyk Chopin Institute (Chopin First Editions, CC BY 4.0).`}</p><h3>${vt('Op een andere tablet of telefoon')}</h3><p>${vt('<b>Android:</b> zet het bestand dat eindigt op <i>-Android.apk</i> erop, uit de nieuwste versie op github.com/')}<wbr>saullocastro/<wbr>kinderspelletjes/<wbr>releases.</p><p>${vt('<b>iPhone en iPad:</b> open saullocastro.github.io/')}<wbr>${vt('kinderspelletjes in Safari, tik op Deel en kies Zet op beginscherm. Zie je Deel niet, tik dan eerst op •••. Open het één keer met internet, daarna werkt het ook zonder.')}</p><p>${vt('<b>Computer:</b> download op dezelfde GitHub-pagina het bestand dat eindigt op <i>.html</i> en open het in een browser.')}</p><p>${vt`Elke naam heeft een eigen Wiebel, leeftijd, sterren, stickers en stickerboek. Foto's en eigen vragen zijn van het hele gezin. Alles blijft alleen op dit toestel.`}</p><p>${vt('Dit spel is open software. Het gebruikt ook open software en een lettertype van anderen. Hieronder staan alle licenties.')}</p>${LICENTIES.map(l => `<details><summary>${esc(l[0] === 'Muziek' ? vt('Muziek') : l[0])} <small>${esc(LICWAT()[l[0]])}</small></summary><pre>${esc(l[1])}</pre></details>`).join('')}`, c); kopieen(api, c.lastChild, c.querySelector('details'));
}
const OVER = { name: 'Over dit spel', go: over, say: '', vrij: 1, color: '#24544a' };

const damveld = range(16).map(i => (i + Math.floor(i / 4)) % 2 ? R(8 + i % 4 * 21, 8 + Math.floor(i / 4) * 21, 21, 21, '#8a5a35') : '').join('');
GAMES[1].push(G_('Mancala', mancala, 'Verzamel de meeste bessen.', R(4, 20, 92, 60, '#a0632f', 22) + range(6).map(i => E(26 + i % 3 * 24, 36 + Math.floor(i / 3) * 28, 10, 11, '#5b3a29') + C(23 + i % 3 * 24, 36 + Math.floor(i / 3) * 28, 4, '#ffc928') + C(30 + i % 3 * 24, 39 + Math.floor(i / 3) * 28, 4, '#e6483d')).join('')));
GAMES[2].push(G_('Dammen', dammen, 'Sla alle groene stenen.', R(8, 8, 84, 84, '#fff1d0', 4) + damveld + C(39.5, 18.5, 8, '#8bc34a') + C(81.5, 18.5, 8, '#8bc34a') + C(60.5, 39.5, 8, '#8bc34a') + C(18.5, 81.5, 8, '#e6483d') + C(60.5, 81.5, 8, '#e6483d') + C(39.5, 60.5, 8, '#e6483d')));
// Schaken staat bij 8-9, 10-11 en 12+ jaar: de eerste twee beginnen op Makkelijk, 12+ op Gewoon
const SCHAAK = G_('Schaken', schaken, 'Schaakmat wint!', stuk('n', true)); SCHAAK.dif0 = { 2: 0, 3: 0, 4: 1 };
GAMES[3].push(SCHAAK);
GAMES[4].push(G_('Woordenbos', woordenbos, 'Maak woorden met deze letters.', R(44, 58, 12, 36, '#8a5a35', 4) + C(30, 46, 24, '#4c8a2e') + C(70, 46, 24, '#4c8a2e') + C(50, 28, 25, '#6cab3f') + tx('b', 28, 56, 26) + tx('o', 50, 37, 26) + tx('s', 72, 56, 26)));
const krs = (a, b, c) => [[0, 1, a[0]], [1, 1, a[1]], [2, 1, a[2]], [1, 0, b[0]], [1, 2, b[2]]].map(q => R(8 + q[0] * 28, 8 + q[1] * 28, 27, 27, '#fff', 4) + tx(q[2], 21.5 + q[0] * 28, 29 + q[1] * 28, 20, K)).join('') + c;
GAMES[1].push(G_('Kruiswoordjes', a => kruis(a, true), '', krs('bal', 'man', mini('bal', 66, 66, .3))));
GAMES[2].push(G_('Springstenen', springen, 'Houd één bes over!', C(50, 50, 45, '#f2dcae') + range(9).map(i => C(26 + i % 3 * 24, 26 + Math.floor(i / 3) * 24, 8, i === 4 ? '#a0632f' : '#e6483d')).join('')));
GAMES[3].push(G_('Kruiswoord', a => kruis(a, false), '', krs('uil', 'dit', tx('?', 80, 92, 34))));
GAMES[4].push(G_('Japanse puzzel', japans, 'Kleur de goede vakjes.', range(25).map(i => R(9 + i % 5 * 17, 9 + Math.floor(i / 5) * 17, 15, 15, '0110011111111110111000100'[i] === '1' ? '#c2386b' : '#fff', 2)).join('')));

