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
function schaken(api) {
  const d = api.d, ch = new OSS.Chess(), b = bord(api, 8, 8, { top: 58, bot: 74, max: 92, cls: 'schaak', rand: 30 }), o = onder(api), zet = pil(api, ''), vak = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  // Geslagen stukken: wat de Wiebel van jou pakte boven het bord, wat jij van de Wiebel pakte eronder
  const vang = [el('div', 'vang', '', api.stage), el('div', 'vang', '', api.stage)];
  const leg = () => { const r = [[], []]; ch.history({ verbose: true }).forEach(m => { if (m.captured) r[m.color === 'b' ? 0 : 1].push(m.captured); }); vang.forEach((e, k) => { const l = r[k].sort((p, q) => WAARDE[q] - WAARDE[p] || (p < q ? -1 : 1)); e.innerHTML = l.map(t => stuk(t, k === 0, 1)).join(''); const n = l.length + (l.length === 1 ? ' stuk' : ' stukken'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', k ? 'Jij pakte ' + n : 'De Wiebel pakte ' + n); }); plaats(); };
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
  let kies = -1, doel = [], klaar = false, denkt = false, laatst = [], weg = '';
  const cel = range(64).map(i => btn((i + Math.floor(i / 8)) % 2 ? 'don' : '', '', b.e, () => tik(i), vak(i)));
  const draw = () => { leg(); const B = [].concat(...ch.board()); cel.forEach((e, i) => { const s = B[i], k = s ? s.type + s.color : ''; if (e.k !== k) { e.k = k; e.innerHTML = s ? stuk(s.type, s.color === 'w', 1) : ''; } e.classList.toggle('sel', i === kies); e.classList.toggle('mag', doel.indexOf(vak(i)) >= 0); e.classList.toggle('net', laatst.indexOf(vak(i)) >= 0); e.classList.toggle('weg', vak(i) === weg); e.classList.toggle('schaakt', !!s && s.type === 'k' && s.color === ch.turn() && ch.isCheck()); }); };
  const eind = () => { if (!ch.isGameOver()) return false; klaar = true; const mat = ch.isCheckmate(), ik = ch.turn() === 'b'; zet(mat ? 'Schaakmat!' : 'Gelijkspel'); api.later(() => api.win(mat ? (ik ? 3 : 0) : 2), 1500); return true; };
  const beurt = () => zet(ch.isCheck() ? 'Schaak! Bescherm je koning' : 'Jij bent aan de beurt, met wit');
  const tik = i => {
    if (klaar || denkt) return; const v = vak(i); if (kies >= 0 && doel.indexOf(v) >= 0) { const m = ch.move({ from: vak(kies), to: v, promotion: 'q' }); laatst = [m.from, m.to]; weg = m.flags.indexOf('e') >= 0 ? m.to[0] + m.from[1] : ''; kies = -1; doel = []; note(m.captured ? 620 : 480, 0, .1); draw(); if (eind()) return; denkt = true; zet('De Wiebel denkt na…'); api.later(denk, 450); return; }
    const s = ch.get(v); if (s && s.color === 'w') { kies = i; doel = ch.moves({ square: v, verbose: true }).map(m => m.to); if (!doel.length) bad(); else tick(); } else { kies = -1; doel = []; } draw();
  };
  const schat = () => { let t = 0; ch.board().forEach((r, y) => r.forEach((s, x) => { if (!s) return; const m = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5)), q = WAARDE[s.type] + (s.type === 'p' ? (s.color === 'w' ? 6 - y : y - 1) * 6 + m * 5 : s.type === 'k' ? -m * 8 : m * 9); t += s.color === 'b' ? q : -q; })); return t; };
  const denk = () => {
    let stopt = 0; const orde = l => l.sort((p, q) => (q.captured ? WAARDE[q.captured] + 20 - WAARDE[q.piece] / 50 : 0) - (p.captured ? WAARDE[p.captured] + 20 - WAARDE[p.piece] / 50 : 0));
    const zoek = (n, al, be) => { if (Date.now() > stopt) throw 0; const l = orde(ch.moves({ verbose: true })); const ik = ch.turn() === 'b'; if (!l.length) return ch.isCheck() ? (ik ? -1e6 - n : 1e6 + n) : 0; if (n <= 0) { const s = schat(); if (n < -1) return s; const sl = l.filter(m => m.captured); let t = s; for (const m of sl) { if (ik ? t >= be : t <= al) break; ch.move(m); let v; try { v = zoek(n - 1, al, be); } finally { ch.undo(); } t = ik ? Math.max(t, v) : Math.min(t, v); if (ik) al = Math.max(al, t); else be = Math.min(be, t); } return t; } let t = ik ? -1e9 : 1e9; for (const m of l) { ch.move(m); let v; try { v = zoek(n - 1, al, be); } finally { ch.undo(); } if (ik) { t = Math.max(t, v); al = Math.max(al, t); } else { t = Math.min(t, v); be = Math.min(be, t); } if (al >= be) break; } return t; };
    // een pion van de Wiebel wordt altijd een dame
    const z = orde(shuf(ch.moves({ verbose: true }).filter(m => !m.promotion || m.promotion === 'q'))); let best = z[0]; stopt = Date.now() + [300, 700, 1600][d];
    const zetten = () => {
    ch.move(best); laatst = [best.from, best.to]; weg = ''; note(best.captured ? 300 : 390, 0, .1); denkt = false;
    // En passant: de pion slaat schuin naar een leeg vakje en jouw pion ernaast verdwijnt. Dat laten we zien en zeggen.
    const ep = best.flags.indexOf('e') >= 0; weg = ep ? best.to[0] + best.from[1] : '';
    draw(); if (eind()) return; if (ep) { const t = 'En passant! De Wiebel sloeg je pion' + (ch.isCheck() ? '. Schaak!' : ''); zet(t); zeg(persoonlijk(t)); api.later(() => { if (!klaar && !denkt) beurt(); }, 3500); } else beurt(); };
    if (d === 0 && rnd(5) < 2) { best = pick(z); return zetten(); }
    // Steeds één zet bekijken en dan het scherm weer laten bijwerken
    let n = 0, k = 0, t = -1e9, m0 = best, l = z; const stapje = () => { if (!api.ok()) return; if (PAUZE) { stopt += 120; return setTimeout(stapje, 120); } const tot = Date.now() + 25; try { do { const m = l[k++]; ch.move(m); let v; try { v = zoek(n, t, 1e9); } finally { ch.undo(); } if (v > t) { t = v; m0 = m; } if (k === l.length) { best = m0; if (++n >= [1, 2, 4][d]) return zetten(); k = 0; t = -1e9; l = [best].concat(z.filter(q => q !== best)); } } while (Date.now() < tot); } catch (e) { if (e !== 0) throw e; return zetten(); } setTimeout(stapje, 0); }; stapje();
  };
  btn('wis', 'Zet terug', o, () => { if (klaar || denkt || ch.history().length < 2) return; ch.undo(); ch.undo(); kies = -1; doel = []; laatst = []; weg = ''; tick(); draw(); beurt(); });
  plaats();
  // voor de tests: laad een stand (FEN) of een hele partij (PGN)
  api.stage.laad = f => { if (/^1\./.test(f)) ch.loadPgn(f); else ch.load(f); draw(); }; api.stage.ch = ch; draw(); beurt(); api.say = 'Schaakmat wint! Tik op een stuk en dan op een vakje met een stip.'; return b;
}

// Dammen op 64 velden: spelregels en tegenstander door rapid-draughts.
function dammen(api) {
  const d = api.d, g = OSS.EnglishDraughts.setup(), slim = OSS.EnglishDraughtsComputerFactory.alphaBeta({ maxDepth: [1, 3, 6][d] }), b = bord(api, 8, 8, { top: 58, bot: 8, max: 96, cls: 'dam' }), zet = pil(api, ''); let kies = -1, klaar = false, denkt = false;
  const cel = range(64).map(k => { const s = g.board[63 - k]; return btn(s.dark ? 'don' : '', '', b.e, () => { if (s.dark) tik(s.position); }, 'vakje'); }), plek = {}; g.board.forEach((s, i) => { if (s.dark) plek[s.position] = cel[63 - i]; });
  const draw = () => { const mijn = !klaar && !denkt; g.board.forEach(s => { if (!s.dark) return; const e = plek[s.position], p = s.piece; e.className = 'don' + (p ? (p.player === 'dark' ? ' p1' : ' p2') : '') + (s.position === kies ? ' sel' : '') + (mijn && kies < 0 && g.moves.some(m => m.origin === s.position) ? ' kan' : '') + (mijn && kies >= 0 && g.moves.some(m => m.origin === kies && m.destination === s.position) ? ' mag' : ''); e.innerHTML = p ? `<i>${p.king ? svg(P('M18 74 L10 30 L34 50 L50 18 L66 50 L90 30 L82 74Z', '#fff6e0'), 100, 100) : ''}</i>` : '<i></i>'; }); };
  const eind = () => { if (g.status === 'playing') return false; klaar = true; const ik = g.status === 'dark_won', gl = g.status === 'draw'; draw(); zet(gl ? 'Gelijkspel' : ik ? 'Jij hebt gewonnen!' : 'De Wiebel wint'); api.later(() => api.win(gl ? 2 : ik ? 3 : 0), 1200); return true; }, beurt = () => zet(g.moves.some(m => m.captures.length) ? 'Je moet slaan!' : 'Jij bent aan de beurt, met rood');
  const tik = p => { if (klaar || denkt) return; const l = g.moves.filter(m => m.origin === kies && m.destination === p); if (kies >= 0 && l.length) { const m = l.sort((x, y) => y.captures.length - x.captures.length)[0]; g.move(m); kies = -1; note(m.captures.length ? 640 : 480, 0, .1); if (eind()) return; denkt = true; draw(); zet('De Wiebel denkt na…'); api.later(denk, 420); return; } if (g.moves.some(m => m.origin === p)) { kies = p; tick(); } else { if (kies < 0) bad(); kies = -1; } draw(); };
  const denk = () => { const doe = m => { if (!api.ok()) return; if (PAUZE) return setTimeout(() => doe(m), 120); g.move(m); note(m.captures.length ? 300 : 390, 0, .1); denkt = false; if (!eind()) { draw(); beurt(); } }; if (d === 0 && rnd(2)) return doe(pick(g.moves)); slim(g).then(m => doe(m || g.moves[0])); };
  draw(); beurt(); api.say = 'Spring over de groene bessen om ze te slaan. Haal je de overkant, dan krijg je een dam!'; return b;
}

// Mancala: spelregels door mancala.js.
function mancala(api) {
  menuK(api, 'Hoe wil je spelen?', [['Tegen de Wiebel', () => mancaspel(api, false), 'wiebel'], ['Met z’n tweeën', () => mancaspel(api, true), 'samen']]);
}
function mancaspel(api, samen) {
  const d = api.d, g = new OSS.CommonMancalaGame('w', 'ik', 'wiebel'), e = el('div', 'manc' + (samen ? ' duo' : ''), '', api.stage), zet = pil(api, ''); let bezig = false, klaar = false;
  const stand = () => g.board.getStoneArray(), bes = n => `<svg viewBox="${50 - (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${50 - (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${2 * (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${2 * (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))}">` + range(Math.min(n, 24)).map(i => { const r = 9 * Math.sqrt(i), a = i * 2.4; return `<circle cx="${(50 + r * Math.cos(a)).toFixed(1)}" cy="${(50 + r * Math.sin(a)).toFixed(1)}" r="8" fill="${['#e6483d', '#ffc928', '#f0704f'][i % 3]}" stroke="#5b3a29" stroke-width="1.5"/>`; }).join('') + '</svg>';
  const kuil = range(14).map(i => { const k = btn('k' + i + (i === 6 || i === 13 ? ' pot' : ''), '', e, () => tik(i), samen && i === 6 ? 'rode pot' : samen && i === 13 ? 'groene pot' : i === 6 ? 'jouw pot' : i === 13 ? 'pot van de Wiebel' : 'kuiltje'); return k; });
  // 0 tot en met 5 is de onderste rij, 7 tot en met 12 de bovenste; met z'n tweeën is de kleur van de beurt aan zet
  const mag = i => samen && !g.isTurnPlayer1() ? i > 6 && i < 13 : i < 6;
  const draw = (s, nu) => kuil.forEach((k, i) => { if (k.n !== s[i]) { k.n = s[i]; k.innerHTML = (!samen && (i === 6 || i === 13) ? `<u>${i === 6 ? wSvg(S.me.k, S.me) : wSvg((S.me.k + 1) % 5, {})}</u>` : '') + `<i>${bes(s[i])}</i><b>${s[i]}</b>`; } k.classList.toggle('nu', i === nu); k.classList.toggle('kan', !bezig && !klaar && mag(i) && s[i] > 0); });
  const beurt = () => { const ik = g.isTurnPlayer1(); bezig = !ik && !samen; zet(samen ? (ik ? 'Rood is aan de beurt' : 'Groen is aan de beurt') : ik ? 'Jij bent aan de beurt. Kies een kuiltje' : 'De Wiebel denkt na…'); draw(stand()); if (bezig) api.later(denk, 600); };
  const speel = i => { const s = stand(), n = s[i], st = n === 1 ? i + 1 : i; bezig = true; s[i] = 0; draw(s, i); let k = 0; const stap = () => { if (k < n) { const j = (st + k) % 14; s[j]++; k++; draw(s, j); note(420 + k * 18, 0, .06, 'sine', .14); api.later(stap, 150); } else { g.moveByPlayerPit(i < 6 ? 'ik' : 'wiebel', i < 6 ? i : i - 7); draw(stand()); if (g.state === 'ended') { klaar = true; const t = stand(), v = t[6] - t[13]; draw(t); zet(samen ? `Rood: ${t[6]} &nbsp; Groen: ${t[13]}` : `Jij: ${t[6]} &nbsp; Wiebel: ${t[13]}`); if (samen) api.duo = v > 0 ? 'Rood wint!' : v < 0 ? 'Groen wint!' : 'Gelijkspel!'; else api.tegen = 1; api.later(() => api.win(samen ? 1 : v > 0 ? 3 : v === 0 ? 2 : 0), 1500); } else api.later(beurt, 250); } }; api.later(stap, 200); };
  const tik = i => { if (bezig || klaar) return; if (!mag(i) || !stand()[i]) return bad(); speel(i); };
  const na = (s, i, wb) => { const h = new OSS.CommonMancalaGame('w', 'ik', 'wiebel'); h.board.pits.forEach((p, k) => { p.stoneCount = s[k]; }); h.turnPlayerId = wb ? 'wiebel' : 'ik'; h.moveByPlayerPit(h.turnPlayerId, i); return h; };
  const zoek = (s, wb, n, al, be) => { const t = range(6).filter(i => s[wb ? 7 + i : i] > 0); if (!n || !t.length) return s[13] - s[6]; let r = wb ? -99 : 99; for (const i of t) { const h = na(s, i, wb), v = zoek(h.board.getStoneArray(), h.isTurnPlayer2(), h.state === 'ended' ? 0 : n - 1, al, be); if (wb) { r = Math.max(r, v); al = Math.max(al, r); } else { r = Math.min(r, v); be = Math.min(be, r); } if (al >= be) break; } return r; };
  const denk = () => { const s = stand(), z = shuf(range(6).filter(i => s[7 + i] > 0)); let i = z[0]; if (d === 2 || rnd([2, 4][d])) { let t = -999; z.forEach(k => { const h = na(s, k, true), v = zoek(h.board.getStoneArray(), h.isTurnPlayer2(), h.state === 'ended' ? 0 : [0, 1, 4][d], -999, 999); if (v > t) { t = v; i = k; } }); } speel(7 + i); };
  api.stage.kan = () => !bezig && !klaar ? range(13).filter(i => mag(i) && stand()[i] > 0) : [];
  api.say = 'Kies een kuiltje. De bessen gaan een voor een verder. Eindig je in jouw eigen pot, dan mag je nog een keer! Wie de meeste bessen heeft, wint.'; api.kort = 'Kies een kuiltje.'; zeg(api.say); beurt();
}

// Woordenbos: woorden van OpenTaal.
function woordenbos(api) {
  const d = api.d, G = MAAK[d], basis = vers('Woordenbos' + d, Object.keys(G), 1)[0], goed = G[basis].split(' '), doel = [5, 8, 12][d], vond = []; let nu = [], tips = 0, L = shuf([...basis]).map(l => ({ l })); api.say = `Maak ${doel} woorden met deze letters.`;
  const c = el('div', 'center bosw', '', api.stage), pr = el('div', '', '', c), w = el('div', 'slots woord', '', c), lt = el('div', 'lets' + (basis.length > 9 ? ' klein' : ''), '', c), a = el('div', 'acties', '', c), tp = el('p', 'tip', 'Minstens drie letters', c), v = el('div', 'onder2', '', c); api.stage.goed = goed;
  const draw = () => { pr.innerHTML = prog(vond.length, doel); w.innerHTML = nu.map(i => `<div class="v">${L[i].l}</div>`).join('') || '<div></div>'; lt.innerHTML = ''; L.forEach((x, i) => { const b = btn(nu.indexOf(i) >= 0 ? 'weg' : '', x.l, lt, () => { if (nu.indexOf(i) < 0) { nu.push(i); tick(); draw(); } }); b.dataset.l = x.l; }); v.innerHTML = vond.map(x => `<span>${x}</span>`).join(''); };
  btn('big b2', 'Wis', a, () => { nu.pop(); tick(); draw(); }); btn('big b2', 'Hussel', a, () => { nu = []; L = shuf(L); tick(); draw(); }); btn('big b2', 'Tip', a, eens(() => { let t = goed.filter(x => vond.indexOf(x) < 0 && x.length < 6); if (!t.length) return; const g = tipwoorden(), gewoon = t.filter(x => g.indexOf(x) >= 0); if (gewoon.length) t = gewoon; const x = pick(t); tips++; tp.innerHTML = `Zoek een woord van ${x.length} letters dat begint met <b>${x.slice(0, 2)}</b>`; tick(); }));
  btn('big', 'Klaar!', a, () => { const x = nu.map(i => L[i].l).join(''); if (vond.length >= doel) return; if (x.length < 3) { tp.textContent = 'Minstens drie letters'; return bad(); } if (x === basis) { tp.textContent = 'Wauw, je gebruikt alle letters!'; } else if (vond.indexOf(x) >= 0) { tp.textContent = 'Dat woord heb je al'; nu = []; draw(); return bad(); } else if (goed.indexOf(x) < 0) { tp.textContent = `Het woord "${x}" ken ik niet. Probeer een ander!`; nu = []; draw(); return bad(); } else tp.textContent = 'Goed gevonden!'; if (vond.indexOf(x) < 0) vond.unshift(x); good(); zeg(x); nu = []; draw(); if (vond.length === doel) api.later(() => api.win(starsFor(tips, 1, 5)), 900); });
  draw();
}

// Springstenen: spelregels door tobiishi.
function springen(api) {
  const d = api.d, bd = OSS.boardOf('english'), m = d === 2 ? null : OSS.generate(bd, String(Math.random()), [5, 11][d]), b = bord(api, 7, 7, { top: 58, bot: 76, max: 96, cls: 'spring' }), o = onder(api), zet = pil(api, ''), oud = []; let g = m ? m.game : OSS.classicEnglish(), kies = -1, terug = 0, klaar = false; if (g.game) g = g.game; const begin = g, plek = {};
  range(49).forEach(i => { const k = g.board.cells.findIndex(c => c.x === i % 7 && c.y === Math.floor(i / 7)); if (k < 0) el('div', '', '', b.e); else plek[k] = btn('', '<i></i>', b.e, () => tik(k), 'kuiltje ' + (k + 1)); });
  const draw = () => { const l = OSS.legalJumps(g), n = OSS.pegCount(g); Object.keys(plek).forEach(k => { const e = plek[k]; k = +k; e.className = (g.pegs[k] ? 'p1' : '') + (k === kies ? ' sel' : '') + (kies < 0 && !klaar && l.some(j => j.from === k) ? ' kan' : '') + (kies >= 0 && l.some(j => j.from === kies && j.to === k) ? ' mag' : ''); }); zet(n > 1 && !l.length ? `Geen sprong meer! Nog ${n} bessen over` : `Nog ${n} ${n === 1 ? 'bes' : 'bessen'}`); af.style.display = d === 2 && n > 1 && !l.length ? '' : 'none'; };
  const tik = k => { if (klaar) return; if (kies >= 0) { const h = OSS.jumpAt(g, kies, k); if (h !== g) { oud.push(g); g = h; kies = -1; note(560, 0, .08); draw(); if (OSS.pegCount(g) === 1) { klaar = true; good(); api.later(() => api.win(starsFor(terug, 3, 12)), 800); } return; } } if (g.pegs[k] && OSS.legalJumps(g).some(j => j.from === k)) { kies = k; tick(); } else { kies = -1; if (g.pegs[k]) bad(); } draw(); };
  btn('wis', 'Zet terug', o, () => { if (klaar || !oud.length) return; g = oud.pop(); terug++; kies = -1; tick(); draw(); }); btn('wis', 'Opnieuw', o, () => { if (klaar || !oud.length) return; g = begin; oud.length = 0; terug += 2; kies = -1; tick(); draw(); });
  const af = btn('wis', 'Klaar', o, () => { if (klaar) return; klaar = true; const n = OSS.pegCount(g); api.win(n < 4 ? 2 : n < 8 ? 1 : 0); });
  api.stage.antw = m ? m.answer.map(j => [plek[j.from], plek[j.to]]) : null; draw(); api.say = 'Spring met een bes over een andere bes. Die verdwijnt dan. Houd er maar één over!'; return b;
}

// De plaatjes van de Japanse puzzel. Elke letter is een kleur, een punt blijft leeg. tests/regressions_d.py controleert dat elk plaatje precies één oplossing heeft.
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
function japans(api) {
  const d = api.d, P = JAPPLAAT[d], n = [5, 8, 10][d], h = [2, 3, 3][d], groep = l => { const r = []; let t = 0; l.concat(0).forEach(v => { if (v) t++; else if (t) { r.push(t); t = 0; } }); return r; }, over = range(P.length).filter(i => !(S.jap[d] >> i & 1)), welk = vers('Japans' + d, P, over.length ? P.length : 1), nr = over.length ? pick(over) : P.indexOf(welk[0]), K2 = P[nr][1].split(' ').map(r => [...r]); if (!over.length && rnd(2)) K2.forEach(r => r.reverse()); const s = K2.map(r => r.map(c => c === '.' ? 0 : 1));
  const e = el('div', 'bord jap', '', api.stage), o = onder(api), zet = pil(api, ''), vol = new Set(), kr = new Set(), tot = s.reduce((t, r) => t + r.reduce((a, v) => a + v, 0), 0); let kruis = false, miss = 0, klaar = false;
  el('div', '', '', e).style.cssText = `grid-column:1/span ${h};grid-row:1/span ${h}`;
  const kh = range(n).map(x => { const q = el('div', 'hk', groep(s.map(r => r[x])).map(v => `<b>${v}</b>`).join(''), e); q.style.cssText = `grid-column:${h + x + 1};grid-row:1/span ${h}`; return q; }), rh = range(n).map(y => { const q = el('div', 'hr', groep(s[y]).map(v => `<b>${v}</b>`).join(''), e); q.style.cssText = `grid-row:${h + y + 1};grid-column:1/span ${h}`; return q; });
  const cel = range(n * n).map(i => { const c = btn((i % n % 5 === 0 && i % n ? 'li ' : '') + (Math.floor(i / n) % 5 === 0 && i >= n ? 'bo' : ''), '', e, () => tik(i), 'vakje'); c.style.gridColumn = h + i % n + 1; c.style.gridRow = h + Math.floor(i / n) + 1; return c; }), upd = () => { zet(`Vakjes: ${vol.size}/${tot}`); kh.forEach((q, x) => q.classList.toggle('af', range(n).every(y => !s[y][x] || vol.has(y * n + x)))); rh.forEach((q, y) => q.classList.toggle('af', range(n).every(x => !s[y][x] || vol.has(y * n + x)))); };
  const tik = i => { if (klaar || vol.has(i)) return; if (kruis) { kr.has(i) ? kr.delete(i) : kr.add(i); cel[i].innerHTML = kr.has(i) ? '×' : ''; return tick(); } if (kr.has(i)) return; if (s[Math.floor(i / n)][i % n]) { vol.add(i); cel[i].classList.add('vol'); note(420 + vol.size * 8, 0, .08); upd(); if (vol.size === tot) { klaar = true; good(); e.classList.add('mooi'); K2.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') cel[y * n + x].style.background = JAPKL[c]; })); S.jap[d] |= 1 << nr; const af2 = range(P.length).filter(k => S.jap[d] >> k & 1).length, t = `Het is ${P[nr][0]}!`; zet(t); zeg(t); api.slot = af2 < P.length ? `${t} Je hebt nu ${af2} van de ${P.length} plaatjes gevonden.` : `${t} Je hebt alle ${P.length} plaatjes gevonden!`; api.later(() => api.win(starsFor(miss, 1, 4)), 2600); } } else { miss++; bad(); kr.add(i); cel[i].innerHTML = '<u>×</u>'; } };
  const k = btn('wis', '', o, () => { kruis = !kruis; tick(); kn(); }), kn = () => { k.innerHTML = kruis ? 'Nu: kruisje zetten' : 'Nu: vakje vullen'; k.classList.toggle('on', kruis); }; kn(); upd(); api.stage.sol = [].concat(...s);
  const size = () => { const W = api.stage.clientWidth, H = api.stage.clientHeight, zij = terzij(api), z = Math.floor(Math.min((W - 16 - (zij ? 320 : 0)) / (n + h), (H - (zij ? 0 : 136) - 12) / (n + h), 78)); kant(api, W, z * (n + h)); e.style.gridTemplateColumns = `repeat(${n + h},${z}px)`; e.style.gridTemplateRows = `repeat(${n + h},${z}px)`; e.style.width = e.style.height = z * (n + h) + 'px'; e.style.left = (W - z * (n + h)) / 2 + 'px'; e.style.top = (zij ? (H - z * (n + h)) / 2 : 58 + (H - 136 - z * (n + h)) / 2) + 'px'; e.style.fontSize = z * .52 + 'px'; }; size();
  api.say = 'De getallen vertellen hoeveel vakjes naast elkaar gekleurd zijn in die rij of kolom. Welk plaatje zit erin verstopt?'; return { size };
}

// Kruiswoord: cwg legt de woorden in elkaar. De omschrijvingen zijn van Wiebelwoud.
const OMSCHR = [['anker', 'Houdt een schip op zijn plek'], ['banaan', 'Krom, geel fruit'], ['cactus', 'Stekelige plant uit de woestijn'], ['draak', 'Spuwt vuur in sprookjes'], ['eiland', 'Land met water eromheen'], ['fluit', 'Muziekinstrument waar je op blaast'], ['herfst', 'Dan vallen de bladeren'], ['iglo', 'Huis van sneeuw'], ['kanaal', 'Gegraven vaarweg'], ['lente', 'Seizoen na de winter'], ['magneet', 'Trekt spijkers aan'], ['neus', 'Daarmee ruik je'], ['oase', 'Groene plek in de woestijn'], ['robot', 'Machine die klusjes doet'], ['storm', 'Heel harde wind'], ['tunnel', 'Weg door een berg of onder water'], ['uil', 'Vogel die ’s nachts jaagt'], ['vulkaan', 'Berg die lava spuwt'], ['zebra', 'Dier met strepen'], ['adelaar', 'Grote roofvogel'], ['bliksem', 'Flits bij onweer'], ['dokter', 'Helpt als je ziek bent'], ['gitaar', 'Instrument met zes snaren'], ['ladder', 'Daarmee klim je omhoog'], ['molen', 'Draait door de wind'], ['piramide', 'Graf van een farao'], ['raket', 'Vliegt naar de ruimte'], ['trommel', 'Muziekinstrument waar je op slaat'], ['kompas', 'Wijst het noorden aan'], ['piraat', 'Rover op zee'], ['tulp', 'Bekende Nederlandse bloem'], ['dam', 'Houdt water tegen'], ['fiets', 'Heeft twee wielen en trappers'], ['regen', 'Valt uit de wolken'], ['honing', 'Wordt gemaakt door bijen'], ['octopus', 'Zeedier met acht armen'], ['spiegel', 'Daarin zie je jezelf'], ['kameel', 'Dier met twee bulten'], ['egel', 'Rolt zich op tot een stekelbal'], ['brug', 'Daarmee ga je over het water'], ['schaduw', 'Donkere vorm die met je meeloopt'], ['winter', 'Koudste seizoen'], ['planeet', 'Draait om een ster'], ['eekhoorn', 'Verstopt nootjes']];
function kruis(api, pl) {
  const d = api.d, N = pl ? [4, 5, 7][d] : [5, 7, 9][d], M = [8, 9, 11][d], alle = pl ? [].concat(...LEESW.slice(0, d + 2 > 3 ? 3 : 2)).filter(w => w.indexOf('ij') < 0 && w.length < 9 && (d || !/d$/.test(w))).map(w => [w, w]) : OMSCHR.filter(o => o[0].length < [7, 8, 9][d]); let r, keer = 0;
  do r = OSS.kruiswoord(shuf(alle).slice(0, keer > 300 ? Math.max(3, N - 2) : N).map(o => o[0])); while (++keer < 900 && (!r || r.width > M || r.height > M));
  const om = {}; alle.forEach(o => { om[o[0]] = o[1]; }); const W = r.width, H = r.height, ws = r.positionObjArr.map(p => ({ w: p.wordStr, v: range(p.wordStr.length).map(i => (p.yNum + (p.isHorizon ? 0 : i)) * W + p.xNum + (p.isHorizon ? i : 0)) })).sort((a, b) => a.v[0] - b.v[0]);
  const vraag = el('div', 'kvraag', '', api.stage), b = bord(api, W, H, { top: 100, bot: 160, max: 70, cls: 'krw', naast: () => { const n = api.stage.clientWidth > api.stage.clientHeight; api.stage.classList.toggle('naast', n); return n; } }), kb = el('div', 'onder kb', '', api.stage), goed = {}, cel = {}, vol = new Set(); let nu = 0, miss = 0, klaar = false; ws.forEach(w => w.v.forEach((i, k) => { goed[i] = w.w[k]; }));
  range(W * H).forEach(i => { if (!goed[i]) { el('div', '', '', b.e); return; } cel[i] = btn('', '<b></b>', b.e, () => { const m = range(ws.length).filter(k => ws[k].v.indexOf(i) >= 0); nu = m.indexOf(nu) >= 0 ? m[(m.indexOf(nu) + 1) % m.length] : m[0]; tick(); draw(); zeg(api.say); }, 'letter'); }); ws.forEach((w, k) => { if (!cel[w.v[0]].querySelector('small')) cel[w.v[0]].insertAdjacentHTML('afterbegin', `<small>${k + 1}</small>`); });
  const af = w => w.v.every(i => vol.has(i)), draw = () => { const w = ws[nu], leeg = w.v.find(i => !vol.has(i)); Object.keys(cel).forEach(i => { const e = cel[i]; i = +i; e.classList.toggle('in', w.v.indexOf(i) >= 0); e.classList.toggle('sel', i === leeg); e.classList.toggle('v', vol.has(i)); e.querySelector('b').textContent = vol.has(i) ? goed[i] : ''; }); vraag.innerHTML = (pl ? `<i>${leesPl(w.w)}</i>` : `<h2>${om[w.w]}</h2>`) + `<span>${w.v.length} letters</span>`; api.say = pl ? 'Schrijf het woord: ' + w.w : om[w.w]; };
  toetsen(kb, (l, k) => { if (klaar) return; const w = ws[nu], i = w.v.find(q => !vol.has(q)); if (i === undefined) return; if (goed[i] !== l) { miss++; bad(); k.classList.remove('schud'); void k.offsetWidth; k.classList.add('schud'); return; } vol.add(i); tick(); if (af(w)) { good(); const t = ws.findIndex(x => !af(x)); if (t < 0) { klaar = true; draw(); return api.later(() => api.win(starsFor(miss, 2, 8)), 1000); } nu = t; draw(); zeg(api.say); } else draw(); });
  api.stage.volgende = () => { const i = ws[nu].v.find(q => !vol.has(q)); return klaar || i === undefined ? null : goed[i]; }; draw(); return b;
}

// ---------- Over dit spel ----------
function over(api) {
  const c = el('div', 'over', '', api.stage), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const mz = el('div', 'nuspeelt', '', c), toon = () => { const q = muziekNu(); mz.firstChild.textContent = !S.muz ? 'De muziek staat uit.' : q ? `Nu hoor je: ${q[1]} (${q[0]})` : 'Zo begint er een muziekstuk.'; }; el('span', '', '', mz); btn('big', 'Volgend stuk', mz, () => { tick(); if (!S.muz) { S.muz = true; save(); api.knop(); } muziekVolgend(1); muziekAan(); api.later(toon, 900); }); const kijk = () => { toon(); api.later(kijk, 1500); }; kijk();
  el('div', '', `<h2>Wiebelwoud</h2><p>Gemaakt door <b>Claude</b> (Anthropic) en <b>Lis Isler Castro</b> (eisen en testen), met een bijdrage van <b>Saullo G. P. Castro</b>: conceptualisering, eisen, en de keuze van spellen en muziek.</p><p>De app speelt ${MUZIEK.length} klassieke stukken. De noten komen van het Mutopia Project en van The Fryderyk Chopin Institute (Chopin First Editions, CC BY 4.0).</p><h3>Op een andere tablet of telefoon</h3><p><b>Android:</b> zet het bestand dat eindigt op <i>-Android.apk</i> erop, uit de nieuwste versie op github.com/<wbr>saullocastro/<wbr>kinderspelletjes/<wbr>releases.</p><p><b>iPhone en iPad:</b> open saullocastro.github.io/<wbr>kinderspelletjes in Safari, tik op Deel en kies Zet op beginscherm. Zie je Deel niet, tik dan eerst op •••. Open het één keer met internet, daarna werkt het ook zonder.</p><p><b>Computer:</b> download op dezelfde GitHub-pagina het bestand dat eindigt op <i>.html</i> en open het in een browser.</p><p>Namen, sterren en tekeningen blijven alleen op dit toestel.</p><p>Dit spel is open software. Het gebruikt ook open software en een lettertype van anderen. Hieronder staan alle licenties.</p>` + LICENTIES.map(l => `<details><summary>${esc(l[0])} <small>${esc(l[1])}</small></summary><pre>${esc(l[2])}</pre></details>`).join(''), c);
}
const OVER = { name: 'Over dit spel', go: over, say: '', vrij: 1, color: '#24544a' };

const damveld = range(16).map(i => (i + Math.floor(i / 4)) % 2 ? R(8 + i % 4 * 21, 8 + Math.floor(i / 4) * 21, 21, 21, '#8a5a35') : '').join('');
GAMES[1].push(G_('Mancala', mancala, 'Verzamel de meeste bessen.', R(4, 20, 92, 60, '#a0632f', 22) + range(6).map(i => E(26 + i % 3 * 24, 36 + Math.floor(i / 3) * 28, 10, 11, '#5b3a29') + C(23 + i % 3 * 24, 36 + Math.floor(i / 3) * 28, 4, '#ffc928') + C(30 + i % 3 * 24, 39 + Math.floor(i / 3) * 28, 4, '#e6483d')).join('')));
GAMES[2].push(G_('Dammen', dammen, 'Sla alle groene bessen.', R(8, 8, 84, 84, '#fff1d0', 4) + damveld + C(39.5, 18.5, 8, '#8bc34a') + C(81.5, 18.5, 8, '#8bc34a') + C(60.5, 39.5, 8, '#8bc34a') + C(18.5, 81.5, 8, '#e6483d') + C(60.5, 81.5, 8, '#e6483d') + C(39.5, 60.5, 8, '#e6483d')));
// Schaken staat bij 8-9, 10-11 en 12+ jaar: de eerste twee beginnen op Makkelijk, 12+ op Gewoon
const SCHAAK = G_('Schaken', schaken, 'Schaakmat wint!', stuk('n', true)); SCHAAK.dif0 = { 2: 0, 3: 0, 4: 1 };
GAMES[3].push(SCHAAK);
GAMES[4].push(G_('Woordenbos', woordenbos, 'Maak woorden met deze letters.', R(44, 58, 12, 36, '#8a5a35', 4) + C(30, 46, 24, '#4c8a2e') + C(70, 46, 24, '#4c8a2e') + C(50, 28, 25, '#6cab3f') + tx('b', 28, 56, 26) + tx('o', 50, 37, 26) + tx('s', 72, 56, 26)));
const krs = (a, b, c) => [[0, 1, a[0]], [1, 1, a[1]], [2, 1, a[2]], [1, 0, b[0]], [1, 2, b[2]]].map(q => R(8 + q[0] * 28, 8 + q[1] * 28, 27, 27, '#fff', 4) + tx(q[2], 21.5 + q[0] * 28, 29 + q[1] * 28, 20, K)).join('') + c;
GAMES[1].push(G_('Kruiswoordjes', a => kruis(a, true), '', krs('bal', 'man', mini('bal', 66, 66, .3))));
GAMES[2].push(G_('Springstenen', springen, 'Houd één bes over!', C(50, 50, 45, '#f2dcae') + range(9).map(i => C(26 + i % 3 * 24, 26 + Math.floor(i / 3) * 24, 8, i === 4 ? '#a0632f' : '#e6483d')).join('')));
GAMES[3].push(G_('Kruiswoord', a => kruis(a, false), '', krs('uil', 'dit', tx('?', 80, 92, 34))));
GAMES[4].push(G_('Japanse puzzel', japans, 'Kleur de goede vakjes.', range(25).map(i => R(9 + i % 5 * 17, 9 + Math.floor(i / 5) * 17, 15, 15, '0110011111111110111000100'[i] === '1' ? '#c2386b' : '#fff', 2)).join('')));

