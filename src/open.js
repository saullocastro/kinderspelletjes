// ---------- Klassieke spellen met open software van anderen (zie THIRD_PARTY.md) ----------
// Schaken: spelregels door chess.js. Tekeningen, tegenstander en scherm zijn van Wiebelwoud.
const stuk = (t, wit) => {
  const a = wit ? '#fff6e0' : '#4b4a9c', b = wit ? '#6b3f1a' : '#24234f', v = d => `<path d="${d}" fill="${a}" stroke="${b}" stroke-width="5" stroke-linejoin="round"/>`, voet = v('M24 90 Q22 78 34 76 H66 Q78 78 76 90Z'), c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}" stroke="${b}" stroke-width="5"/>`;
  const vorm = {
    p: v('M38 76 Q44 60 40 50 H60 Q56 60 62 76Z') + c(50, 38, 15),
    r: v('M34 76 L38 42 H62 L66 76Z') + v('M28 18 H38 V26 H45 V18 H55 V26 H62 V18 H72 V42 H28Z'),
    n: v('M34 76 Q34 58 50 50 Q36 54 26 52 Q20 46 28 38 Q36 22 50 20 L56 10 L62 22 Q78 36 70 76Z') + `<circle cx="48" cy="32" r="4" fill="${b}"/>`,
    b: v('M36 76 Q42 64 36 52 Q30 34 50 16 Q70 34 64 52 Q58 64 64 76Z') + c(50, 14, 5) + line('M50 32 V48 M43 39 H57', 4.5, b),
    q: v('M32 76 L20 28 L37 46 L50 18 L63 46 L80 28 L68 76Z') + c(20, 26, 5) + c(50, 15, 6) + c(80, 26, 5),
    k: line('M50 34 V8 M40 17 H60', 7, b) + v('M34 76 L26 44 Q38 28 50 30 Q62 28 74 44 L66 76Z') + line('M34 58 H66', 5, b)
  }[t];
  return svg(vorm + voet, 100, 100);
};
const WAARDE = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
function schaken(api) {
  const d = api.d, ch = new OSS.Chess(), b = bord(api, 8, 8, { top: 58, bot: 74, max: 92, cls: 'schaak' }), o = onder(api), zet = pil(api, ''), vak = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  let kies = -1, doel = [], klaar = false, denkt = false, laatst = [];
  const cel = range(64).map(i => btn((i + Math.floor(i / 8)) % 2 ? 'don' : '', '', b.e, () => tik(i), vak(i)));
  const draw = () => { const B = [].concat(...ch.board()); cel.forEach((e, i) => { const s = B[i], k = s ? s.type + s.color : ''; if (e.k !== k) { e.k = k; e.innerHTML = s ? stuk(s.type, s.color === 'w') : ''; } e.classList.toggle('sel', i === kies); e.classList.toggle('mag', doel.indexOf(vak(i)) >= 0); e.classList.toggle('net', laatst.indexOf(vak(i)) >= 0); e.classList.toggle('schaakt', !!s && s.type === 'k' && s.color === ch.turn() && ch.isCheck()); }); };
  const eind = () => { if (!ch.isGameOver()) return false; klaar = true; const mat = ch.isCheckmate(), ik = ch.turn() === 'b'; zet(mat ? 'Schaakmat!' : 'Gelijkspel'); api.later(() => api.win(mat ? (ik ? 3 : 0) : 2), 1500); return true; };
  const beurt = () => zet(ch.isCheck() ? 'Schaak! Bescherm je koning' : 'Jij bent wit. Jij bent aan de beurt');
  const tik = i => {
    if (klaar || denkt) return; const v = vak(i); if (kies >= 0 && doel.indexOf(v) >= 0) { const m = ch.move({ from: vak(kies), to: v, promotion: 'q' }); laatst = [m.from, m.to]; kies = -1; doel = []; note(m.captured ? 620 : 480, 0, .1); draw(); if (eind()) return; denkt = true; zet('De Wiebel denkt na…'); api.later(denk, 450); return; }
    const s = ch.get(v); if (s && s.color === 'w') { kies = i; doel = ch.moves({ square: v, verbose: true }).map(m => m.to); if (!doel.length) bad(); else tick(); } else { kies = -1; doel = []; } draw();
  };
  const schat = () => { let t = 0; ch.board().forEach((r, y) => r.forEach((s, x) => { if (!s) return; const m = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5)), q = WAARDE[s.type] + (s.type === 'p' ? (s.color === 'w' ? 6 - y : y - 1) * 6 + m * 5 : s.type === 'k' ? -m * 8 : m * 9); t += s.color === 'b' ? q : -q; })); return t; };
  const denk = () => {
    let stopt = 0; const orde = l => l.sort((p, q) => (q.captured ? WAARDE[q.captured] + 20 - WAARDE[q.piece] / 50 : 0) - (p.captured ? WAARDE[p.captured] + 20 - WAARDE[p.piece] / 50 : 0));
    const zoek = (n, al, be) => { if (Date.now() > stopt) throw 0; const l = orde(ch.moves({ verbose: true })); const ik = ch.turn() === 'b'; if (!l.length) return ch.isCheck() ? (ik ? -1e6 - n : 1e6 + n) : 0; if (n <= 0) { const s = schat(); if (n < -1) return s; const sl = l.filter(m => m.captured); let t = s; for (const m of sl) { if (ik ? t >= be : t <= al) break; ch.move(m); let v; try { v = zoek(n - 1, al, be); } finally { ch.undo(); } t = ik ? Math.max(t, v) : Math.min(t, v); if (ik) al = Math.max(al, t); else be = Math.min(be, t); } return t; } let t = ik ? -1e9 : 1e9; for (const m of l) { ch.move(m); let v; try { v = zoek(n - 1, al, be); } finally { ch.undo(); } if (ik) { t = Math.max(t, v); al = Math.max(al, t); } else { t = Math.min(t, v); be = Math.min(be, t); } if (al >= be) break; } return t; };
    const z = orde(shuf(ch.moves({ verbose: true }))); let best = z[0]; stopt = Date.now() + [300, 700, 1600][d];
    if (d === 0 && rnd(5) < 2) best = pick(z); else try { for (let n = 0; n < [1, 2, 4][d]; n++) { let t = -1e9, m0 = best; const l = [best].concat(z.filter(m => m !== best)); for (const m of l) { ch.move(m); let v; try { v = zoek(n, t, 1e9); } finally { ch.undo(); } if (v > t) { t = v; m0 = m; } } best = m0; } } catch (e) { if (e !== 0) throw e; }
    ch.move(best); laatst = [best.from, best.to]; note(best.captured ? 300 : 390, 0, .1); denkt = false; draw(); if (!eind()) beurt();
  };
  btn('wis', 'Zet terug', o, () => { if (klaar || denkt || ch.history().length < 2) return; ch.undo(); ch.undo(); kies = -1; doel = []; laatst = []; tick(); draw(); beurt(); });
  api.stage.laad = f => { ch.load(f); draw(); }; api.stage.ch = ch; draw(); beurt(); api.say = 'Schaakmat wint! Tik op een stuk en dan op een vakje met een stip.'; return b;
}

// Dammen op 64 velden: spelregels en tegenstander door rapid-draughts.
function dammen(api) {
  const d = api.d, g = OSS.EnglishDraughts.setup(), slim = OSS.EnglishDraughtsComputerFactory.alphaBeta({ maxDepth: [1, 3, 6][d] }), b = bord(api, 8, 8, { top: 58, bot: 8, max: 96, cls: 'dam' }), zet = pil(api, ''); let kies = -1, klaar = false, denkt = false;
  const cel = range(64).map(k => { const s = g.board[63 - k]; return btn(s.dark ? 'don' : '', '', b.e, () => { if (s.dark) tik(s.position); }, 'vakje'); }), plek = {}; g.board.forEach((s, i) => { if (s.dark) plek[s.position] = cel[63 - i]; });
  const draw = () => { const mijn = !klaar && !denkt; g.board.forEach(s => { if (!s.dark) return; const e = plek[s.position], p = s.piece; e.className = 'don' + (p ? (p.player === 'dark' ? ' p1' : ' p2') : '') + (s.position === kies ? ' sel' : '') + (mijn && kies < 0 && g.moves.some(m => m.origin === s.position) ? ' kan' : '') + (mijn && kies >= 0 && g.moves.some(m => m.origin === kies && m.destination === s.position) ? ' mag' : ''); e.innerHTML = p ? `<i>${p.king ? svg(P('M18 74 L10 30 L34 50 L50 18 L66 50 L90 30 L82 74Z', '#fff6e0'), 100, 100) : ''}</i>` : '<i></i>'; }); };
  const eind = () => { if (g.status === 'playing') return false; klaar = true; const ik = g.status === 'dark_won', gl = g.status === 'draw'; draw(); zet(gl ? 'Gelijkspel' : ik ? 'Jij hebt gewonnen!' : 'De Wiebel wint'); api.later(() => api.win(gl ? 2 : ik ? 3 : 0), 1200); return true; }, beurt = () => zet(g.moves.some(m => m.captures.length) ? 'Je moet slaan!' : 'Jij bent rood. Jij bent aan de beurt');
  const tik = p => { if (klaar || denkt) return; const l = g.moves.filter(m => m.origin === kies && m.destination === p); if (kies >= 0 && l.length) { const m = l.sort((x, y) => y.captures.length - x.captures.length)[0]; g.move(m); kies = -1; note(m.captures.length ? 640 : 480, 0, .1); if (eind()) return; denkt = true; draw(); zet('De Wiebel denkt na…'); api.later(denk, 420); return; } if (g.moves.some(m => m.origin === p)) { kies = p; tick(); } else { if (kies < 0) bad(); kies = -1; } draw(); };
  const denk = () => { const doe = m => { if (!api.ok()) return; g.move(m); note(m.captures.length ? 300 : 390, 0, .1); denkt = false; if (!eind()) { draw(); beurt(); } }; if (d === 0 && rnd(2)) return doe(pick(g.moves)); slim(g).then(m => doe(m || g.moves[0])); };
  draw(); beurt(); api.say = 'Spring over de groene bessen om ze te slaan. Haal je de overkant, dan krijg je een dam!'; return b;
}

// Mancala: spelregels door mancala.js.
function mancala(api) {
  const d = api.d, g = new OSS.CommonMancalaGame('w', 'ik', 'wiebel'), e = el('div', 'manc', '', api.stage), zet = pil(api, ''); let bezig = false, klaar = false;
  const stand = () => g.board.getStoneArray(), bes = n => `<svg viewBox="${50 - (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${50 - (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${2 * (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))} ${2 * (14 + 9 * Math.sqrt(Math.max(3, Math.min(n, 24))))}">` + range(Math.min(n, 24)).map(i => { const r = 9 * Math.sqrt(i), a = i * 2.4; return `<circle cx="${(50 + r * Math.cos(a)).toFixed(1)}" cy="${(50 + r * Math.sin(a)).toFixed(1)}" r="8" fill="${['#e6483d', '#ffc928', '#f0704f'][i % 3]}" stroke="#5b3a29" stroke-width="1.5"/>`; }).join('') + '</svg>';
  const kuil = range(14).map(i => { const k = btn('k' + i + (i === 6 || i === 13 ? ' pot' : ''), '', e, () => tik(i), i === 6 ? 'jouw pot' : i === 13 ? 'pot van de Wiebel' : 'kuiltje'); return k; });
  const draw = (s, nu) => kuil.forEach((k, i) => { if (k.n !== s[i]) { k.n = s[i]; k.innerHTML = `<i>${bes(s[i])}</i><b>${s[i]}</b>`; } k.classList.toggle('nu', i === nu); k.classList.toggle('kan', !bezig && !klaar && i < 6 && s[i] > 0); });
  const beurt = () => { const ik = g.isTurnPlayer1(); bezig = !ik; zet(ik ? 'Jij bent aan de beurt. Kies een kuiltje' : 'De Wiebel denkt na…'); draw(stand()); if (!ik) api.later(denk, 600); };
  const speel = i => { const s = stand(), n = s[i], st = n === 1 ? i + 1 : i; bezig = true; s[i] = 0; draw(s, i); let k = 0; const stap = () => { if (k < n) { const j = (st + k) % 14; s[j]++; k++; draw(s, j); note(420 + k * 18, 0, .06, 'sine', .14); api.later(stap, 150); } else { g.moveByPlayerPit(i < 6 ? 'ik' : 'wiebel', i < 6 ? i : i - 7); draw(stand()); if (g.state === 'ended') { klaar = true; const t = stand(), v = t[6] - t[13]; draw(t); zet(`Jij: ${t[6]} &nbsp; Wiebel: ${t[13]}`); api.later(() => api.win(v > 0 ? 3 : v === 0 ? 2 : 0), 1500); } else api.later(beurt, 250); } }; api.later(stap, 200); };
  const tik = i => { if (bezig || klaar) return; if (i > 5 || !stand()[i]) return bad(); speel(i); };
  const na = (s, i, wb) => { const h = new OSS.CommonMancalaGame('w', 'ik', 'wiebel'); h.board.pits.forEach((p, k) => { p.stoneCount = s[k]; }); h.turnPlayerId = wb ? 'wiebel' : 'ik'; h.moveByPlayerPit(h.turnPlayerId, i); return h; };
  const zoek = (s, wb, n, al, be) => { const t = range(6).filter(i => s[wb ? 7 + i : i] > 0); if (!n || !t.length) return s[13] - s[6]; let r = wb ? -99 : 99; for (const i of t) { const h = na(s, i, wb), v = zoek(h.board.getStoneArray(), h.isTurnPlayer2(), h.state === 'ended' ? 0 : n - 1, al, be); if (wb) { r = Math.max(r, v); al = Math.max(al, r); } else { r = Math.min(r, v); be = Math.min(be, r); } if (al >= be) break; } return r; };
  const denk = () => { const s = stand(), z = shuf(range(6).filter(i => s[7 + i] > 0)); let i = z[0]; if (d || rnd(2)) { let t = -999; z.forEach(k => { const h = na(s, k, true), v = zoek(h.board.getStoneArray(), h.isTurnPlayer2(), h.state === 'ended' ? 0 : [0, 1, 4][d], -999, 999); if (v > t) { t = v; i = k; } }); } speel(7 + i); };
  api.stage.kan = () => !bezig && !klaar ? range(6).filter(i => stand()[i] > 0) : []; beurt();
  api.say = 'Kies een kuiltje. De bessen worden een voor een verder gelegd. Eindig je in jouw eigen pot, dan mag je nog een keer! Wie de meeste bessen heeft, wint.';
}

// Woordenbos: woorden van OpenTaal.
function woordenbos(api) {
  const d = api.d, G = MAAK[d], basis = pick(Object.keys(G)), goed = G[basis].split(' '), doel = [5, 8, 12][d], vond = []; let nu = [], tips = 0, L = shuf([...basis]).map(l => ({ l })); api.say = `Maak ${doel} woorden met deze letters.`;
  const c = el('div', 'center bosw', '', api.stage), pr = el('div', '', '', c), w = el('div', 'slots woord', '', c), lt = el('div', 'lets' + (basis.length > 9 ? ' klein' : ''), '', c), a = el('div', 'acties', '', c), tp = el('p', 'tip', 'Minstens drie letters', c), v = el('div', 'onder2', '', c); api.stage.goed = goed;
  const draw = () => { pr.innerHTML = prog(vond.length, doel); w.innerHTML = nu.map(i => `<div class="v">${L[i].l}</div>`).join('') || '<div></div>'; lt.innerHTML = ''; L.forEach((x, i) => { const b = btn(nu.indexOf(i) >= 0 ? 'weg' : '', x.l, lt, () => { if (nu.indexOf(i) < 0) { nu.push(i); tick(); draw(); } }); b.dataset.l = x.l; }); v.innerHTML = vond.map(x => `<span>${x}</span>`).join(''); };
  btn('big b2', 'Wis', a, () => { nu.pop(); tick(); draw(); }); btn('big b2', 'Hussel', a, () => { nu = []; L = shuf(L); tick(); draw(); }); btn('big b2', 'Tip', a, () => { const t = goed.filter(x => vond.indexOf(x) < 0 && x.length < 6); if (!t.length) return; const x = pick(t); tips++; tp.textContent = `Er is een woord met ${x.length} letters dat begint met ${x.slice(0, 2)}`; tick(); });
  btn('big', 'Klaar!', a, () => { const x = nu.map(i => L[i].l).join(''); if (vond.length >= doel) return; if (x.length < 3) { tp.textContent = 'Minstens drie letters'; return bad(); } if (x === basis) { tp.textContent = 'Wauw, je gebruikt alle letters!'; } else if (vond.indexOf(x) >= 0) { tp.textContent = 'Dat woord heb je al'; nu = []; draw(); return bad(); } else if (goed.indexOf(x) < 0) { tp.textContent = `"${x}" staat niet in de woordenlijst`; nu = []; draw(); return bad(); } else tp.textContent = 'Goed gevonden!'; if (vond.indexOf(x) < 0) vond.unshift(x); good(); zeg(x); nu = []; draw(); if (vond.length === doel) api.later(() => api.win(starsFor(tips, 1, 5)), 900); });
  draw();
}

// ---------- Over dit spel ----------
function over(api) {
  const c = el('div', 'over', '', api.stage), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  c.innerHTML = `<h2>Wiebelwoud</h2><p>Gemaakt door <b>Claude</b> (Anthropic), met een bijdrage van <b>Saullo G. P. Castro</b>: conceptualisering en bevraging.</p><p>Dit spel is open software. Het gebruikt ook open software en een lettertype van anderen. Hieronder staan alle licenties.</p>` + LICENTIES.map(l => `<details><summary>${esc(l[0])} <small>${esc(l[1])}</small></summary><pre>${esc(l[2])}</pre></details>`).join('');
}
const OVER = { name: 'Over dit spel', go: over, say: '', vrij: 1, color: '#24544a' };

const damveld = range(16).map(i => (i + Math.floor(i / 4)) % 2 ? R(8 + i % 4 * 21, 8 + Math.floor(i / 4) * 21, 21, 21, '#8a5a35') : '').join('');
GAMES[1].push(G_('Mancala', mancala, 'Verzamel de meeste bessen.', R(4, 20, 92, 60, '#a0632f', 22) + range(6).map(i => E(26 + i % 3 * 24, 36 + Math.floor(i / 3) * 28, 10, 11, '#5b3a29') + C(23 + i % 3 * 24, 36 + Math.floor(i / 3) * 28, 4, '#ffc928') + C(30 + i % 3 * 24, 39 + Math.floor(i / 3) * 28, 4, '#e6483d')).join('')));
GAMES[2].push(G_('Dammen', dammen, 'Sla alle groene bessen.', R(8, 8, 84, 84, '#fff1d0', 4) + damveld + C(39.5, 18.5, 8, '#8bc34a') + C(81.5, 18.5, 8, '#8bc34a') + C(60.5, 39.5, 8, '#8bc34a') + C(18.5, 81.5, 8, '#e6483d') + C(60.5, 81.5, 8, '#e6483d') + C(39.5, 60.5, 8, '#e6483d')));
GAMES[3].push(G_('Schaken', schaken, 'Schaakmat wint!', stuk('n', true)));
GAMES[4].push(G_('Woordenbos', woordenbos, 'Maak woorden met deze letters.', R(44, 58, 12, 36, '#8a5a35', 4) + C(30, 46, 24, '#4c8a2e') + C(70, 46, 24, '#4c8a2e') + C(50, 28, 25, '#6cab3f') + tx('b', 28, 56, 26) + tx('o', 50, 37, 26) + tx('s', 72, 56, 26)));
home();
