// ---------- Louis de ontsnapper ----------
// Op het vliegveld staan jullie in de rij om de koffer af te geven. Kleine Louis rent steeds weg.
// Tik op Louis om erheen te lopen. Ben je te lang weg, dan gaat er iemand voor je.
const LW = 18, LH = 12;
// Een lint houdt jou tegen: sleep de gele gesp weg om het open te doen, en terug naar het paaltje om het dicht te doen.
// # muur of ding, . vloer, t lint (Louis kruipt eronderdoor), p paaltje, D balie
const LKAART = (() => {
  const g = []; for (let y = 0; y < LH; y++) { g.push([]); for (let x = 0; x < LW; x++) g[y].push(x === 0 || y === 0 || y === LH - 1 || x === LW - 1 ? '#' : '.'); }
  for (let x = 3; x <= 14; x++) { g[1][x] = 't'; g[9][x] = 't'; }
  for (let y = 1; y <= 9; y++) { g[y][3] = 't'; g[y][14] = 't'; }
  [[3, 4], [5, 13], [7, 4]].forEach(([y, gat]) => { for (let x = 4; x <= 13; x++) if (x !== gat) g[y][x] = 't'; });
  g[8][14] = '.'; g[2][14] = '.'; // de ingang en de uitgang van de rij
  g[2][16] = 'D'; g[5][16] = 'D'; g[8][16] = 'D';
  [[1, 1], [2, 1], [1, 10], [1, 6], [16, 10]].forEach(([x, y]) => { g[y][x] = '#'; });
  return g;
})();
// De stukken lint: van paaltje a naar paaltje b (daar zit de gesp), met de vakjes v ertussen. Langs (15,10) kun je altijd omlopen.
const LINT = (() => {
  const r = [], reeks = (ps, f) => ps.slice(1).forEach((b, i) => { const v = []; for (let k = ps[i] + 1; k < b; k++) v.push(f(k)); r.push({ a: f(ps[i]), b: f(b), v }); });
  [1, 9].forEach(y => reeks([3, 7, 11, 14], x => [x, y])); [3, 7].forEach(y => reeks([5, 8, 11, 14], x => [x, y])); reeks([3, 6, 9, 12], x => [x, 5]);
  reeks([1, 5, 9], y => [3, y]); reeks([3, 7], y => [14, y]);
  r.forEach(q => [q.a, q.b].forEach(([x, y]) => { LKAART[y][x] = 'p'; })); return r;
})();
const LVAK = {}; LINT.forEach((q, i) => q.v.forEach(c => { LVAK[c] = i; }));
// De rij: van de ingang tot vóór de balie
const LPAD = (() => { const p = [[15, 8], [14, 8]]; const lijn = (y, a, b) => { for (let x = a; a < b ? x <= b : x >= b; x += a < b ? 1 : -1) p.push([x, y]); }; lijn(8, 13, 4); p.push([4, 7]); lijn(6, 4, 13); p.push([13, 5]); lijn(4, 13, 4); p.push([4, 3]); lijn(2, 4, 13); p.push([14, 2], [15, 2]); return p; })();
const louisZin = q => isNl() ? q.z : inh('louis')[['ijs', 'speelhoek', 'vliegtuigen', 'bagage', 'duiven', 'hond', 'verstoppen'][LDOEL.indexOf(q)]];
const LDOEL = [{ z: 'Hij wil naar de ijsjes.', x: 2, y: 2, d: [1.5, 1] }, { z: 'Hij wil naar de speelhoek.', x: 2, y: 10, d: [1, 10] }, { z: 'Hij wil naar de vliegtuigen kijken.', x: 9, y: 1, d: [9, 0] }, { z: 'Hij wil naar de bagageband.', x: 16, y: 9, d: [17, 9] }, { z: 'Hij wil naar de duiven.', x: 8, y: 10, d: [8, 10.3] }, { z: 'Hij wil het hondje aaien.', x: 2, y: 5, d: [1, 6] }, { z: 'Hij wil zich verstoppen.', x: 15, y: 10, d: [16, 10] }];
// Het hondje van opzij; de staart tekenen we los, want die kwispelt
const LHOND = svg([26, 40, 60, 72].map((v, i) => R(v, 66, 10, 26, i % 2 ? '#b8743a' : '#96592a', 5)).join('') + E(50, 58, 32, 17, '#b8743a') + E(50, 67, 20, 7, '#f0d2a8') + R(66, 38, 12, 20, '#b8743a', 5) + line('M65 50 L80 54', 6, '#e6483d') + E(90, 36, 13, 9, '#f0d2a8') + C(76, 28, 18, '#b8743a') + E(88, 37, 12, 8, '#f0d2a8') + E(98, 32, 5, 4, K) + P('M66 12 Q50 14 52 36 Q56 48 65 40 Q72 28 66 12Z', '#6e3f1c') + C(82, 25, 3.6, K) + C(83, 24, 1.2, '#fff') + P('M86 44 Q90 54 94 43Z', '#ff8fa8'), 104, 96);
function louis(api) {
  const L = api.lvl, cv = canvas(api), x = cv.x, st = api.stage, kort = api.age === 0;
  const vL = [1.5, 1.9, 2.3, 2.7, 3], vP = 3.3, Ts = [3.4, 3.1, 2.9, 2.7, 2.5][L], A = [3, 5, 7, 9, 11][L], E = [2, 3, 4, 5, 6][L], geduld = [4, 3, 3, 2, 2][L], vlucht = [0, 0, 1.2, 1.8, 2.4][L];
  const limiet = L ? Math.round(A * Ts + E * 18 + 30) : 0;
  const me = sprite(wSvg(S.me.k, S.me)), lo = sprite(wSvg(2, { hat: 'muts' })), hond = sprite(LHOND), soorten = [0, 1, 3, 4].filter(k => k !== S.me.k), mens = soorten.map(k => sprite(wSvg(k, {})));
  const hint = el('div', 'hint lhint', '<span></span>', st).firstChild;
  const vrij = c => { if (!c) return false; const t = LKAART[c[1]] && LKAART[c[1]][c[0]]; return t === '.' || t === 't'; };
  // welke linten open zijn, en waar het losse eind van elk lint nu is
  const los = LINT.map(() => false), eind = LINT.map(q => q.b.slice()), dicht = c => LVAK[c] !== undefined && !los[LVAK[c]];
  const rust = i => { const { a, b } = LINT[i]; return los[i] ? [a[0] + Math.sign(b[0] - a[0]) * .42, a[1] + Math.sign(b[1] - a[1]) * .42] : b; };
  // de gesp zit aan het losse eind, bij een dicht lint net naast het paaltje
  const gesp = i => { const { a } = LINT[i], e = eind[i], d = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, w = los[i] ? 0 : .32; return [e[0] - (e[0] - a[0]) / d * w, e[1] - (e[1] - a[1]) / d * w]; };
  // Kortste weg, of null. 'pas' is wat een dicht lint kost: 0 = je kunt er niet door
  const weg = (a, b, pas) => {
    const K = (x, y) => y * LW + x, dist = new Array(LW * LH).fill(1e9), van = new Array(LW * LH).fill(-1), open = [[0, a[0], a[1]]]; dist[K(a[0], a[1])] = 0;
    while (open.length) { open.sort((p, q) => p[0] - q[0]); const [d, cx, cy] = open.shift(); if (d > dist[K(cx, cy)]) continue; if (cx === b[0] && cy === b[1]) break;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = cx + dx, ny = cy + dy, n = [nx, ny]; if (!vrij(n)) return; const zit = dicht(n); if (zit && !pas) return; const nd = d + (zit ? pas : 1); if (nd < dist[K(nx, ny)]) { dist[K(nx, ny)] = nd; van[K(nx, ny)] = K(cx, cy); open.push([nd, nx, ny]); } }); }
    const p = [], s = K(a[0], a[1]); let k = K(b[0], b[1]); if (van[k] < 0 && k !== s) return null; while (k !== s) { p.unshift([k % LW, Math.floor(k / LW)]); k = van[k]; } return p;
  };
  // Jouw weg naar c. Is c onder een dicht lint, dan ga je er vlak naast staan
  const route = c => { if (!dicht(c)) return weg(cel(ik), c, 0); let b = null; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const n = [c[0] + dx, c[1] + dy]; if (!vrij(n) || dicht(n)) return; const p = weg(cel(ik), n, 0); if (p && (!b || p.length < b.length)) b = p; }); return b; };
  // De rij: voorste eerst. 'ik' is jullie plek.
  const rij = []; for (let i = 0; i < A; i++) rij.push({ k: rnd(mens.length), kl: rnd(5) }); rij.push('ik'); for (let i = 0; i < 3; i++) rij.push({ k: rnd(mens.length), kl: rnd(5) });
  const PI = i => Math.max(0, LPAD.length - 1 - i * 2), plekVan = i => LPAD[PI(i)];
  // een plek op de rij, ook tussen twee vakjes in
  const opPad = f => { const a = Math.floor(f), b = Math.min(LPAD.length - 1, a + 1), q = f - a; return [LPAD[a][0] + (LPAD[b][0] - LPAD[a][0]) * q, LPAD[a][1] + (LPAD[b][1] - LPAD[a][1]) * q]; };
  rij.forEach((q, i) => { if (q !== 'ik') q.pi = PI(i); });
  const KLEUR = ['#e0583a', '#4a9fbe', '#9a4f9c', '#f2b134', '#6cab3f'];
  // jij en Louis
  const ik = { x: 0, y: 0, pad: [], draagt: false, inRij: true, pi: PI(A) }, lou = { x: 0, y: 0, s: 'mee', pad: [], t: 0, doel: null };
  const zetOp = (o, c) => { o.x = c[0]; o.y = c[1]; };
  zetOp(ik, plekVan(A)); lou.x = ik.x - .45; lou.y = ik.y + .2; let oudeHint = '';
  let tijd = 0, balieT = 0, wacht = 0, kwijt = 0, ontsnapt = 0, rustT = Math.max(2, A * Ts / (E + 1)), klaar = false, slotT = 0, tekst = '', tekstT = 0, bord = 0;
  // de volgende keer wegrennen: verdeeld over de tijd die jullie nog in de rij staan
  const nuRust = () => Math.max(Ts, Math.min(6, (plekNu() * Ts + balieT * 0) / (E - ontsnapt + .5)));
  const plekNu = () => rij.indexOf('ik'), wachtT = p => p === 0 ? vt('Jullie zijn aan de beurt!') : vt`Nog ${p} voor jullie`;
  const zegT = (t, z) => { tekst = t; tekstT = 3.2; if (z !== false) zeg(t); };
  const toon = () => { const p = plekNu(), h = klaar ? vt('Goede reis!') : wachtT(p) + (limiet ? ` · ${Math.max(0, Math.ceil(limiet - tijd))}\u00a0s` : ''); if (h !== oudeHint) { oudeHint = h; hint.textContent = h; } };
  const cel = o => [Math.round(o.x), Math.round(o.y)];
  // scherm: liggend gewoon, staand gedraaid
  let u = 1, ox = 0, oy = 0, rot = false;
  const maat = () => { const oud = cv.w + 'x' + cv.h; cv.pas(); if (oud !== cv.w + 'x' + cv.h) slepen.clear(); rot = cv.h > cv.w * 1.1; const gw = rot ? LH : LW, gh = rot ? LW : LH; const boven = cv.h > 420 ? 58 : 48, onder = cv.h > 420 ? 46 : 30; u = Math.min(cv.w / gw, (cv.h - boven - onder) / gh); ox = (cv.w - gw * u) / 2; oy = boven + (cv.h - boven - onder - gh * u) / 2; };
  const S_ = (gx, gy) => rot ? [ox + (gy + .5) * u, oy + (gx + .5) * u] : [ox + (gx + .5) * u, oy + (gy + .5) * u];
  const G_ = (sx, sy) => rot ? [(sy - oy) / u - .5, (sx - ox) / u - .5] : [(sx - ox) / u - .5, (sy - oy) / u - .5];
  const loopNaar = c => { if (!vrij(c)) return; ik.naar = c; ik.pad = route(c) || []; ik.inRij = false; };
  // ---------- linten open en dicht slepen ----------
  // per vinger een lint, zodat een vinger die op het scherm rust niemand in de weg zit
  const slepen = new Map(), sleepVan = i => { for (const q of slepen.values()) if (q.ver && q.i === i) return q; return null; }, ver = () => Math.max(.8, 24 / u);
  let geopend = 0, tip = -1, tipT = 0, uitgelegd = false;
  const zet = (i, open) => { if (los[i] === open) return true;
    if (!open && LINT[i].v.some(c => Math.hypot(ik.x - c[0], ik.y - c[1]) < .8)) { zegT(vt('Wacht, jij staat nog bij het lint.')); return false; }
    los[i] = open; if (open) geopend++; note(open ? 523 : 392, 0, .07); note(open ? 698 : 330, .07, .09); tipT = 0;
    if (ik.draagt) ik.pad = []; else if (!ik.inRij && ik.naar) loopNaar(ik.naar); return true; };
  // het lint bij je vinger: een dicht lint pak je overal, een open lint bij het opgerolde eind
  const lintBij = (gx, gy) => { let b = -1, bd = Math.min(.95, Math.max(.6, 26 / u)); LINT.forEach((q, i) => { let d; if (los[i]) { const e = rust(i); d = Math.hypot(gx - e[0], gy - e[1]) - .25; } else { const nx = Math.max(q.a[0], Math.min(q.b[0], gx)), ny = Math.max(q.a[1], Math.min(q.b[1], gy)); const e = gesp(i); d = Math.min(Math.hypot(gx - nx, gy - ny), Math.hypot(gx - e[0], gy - e[1]) - .4); } if (d < bd) { bd = d; b = i; } }); return b; };
  const neer = e => { slepen.delete(e.pointerId); const [sx, sy] = pos(e, cv.c), [gx, gy] = G_(sx, sy), i = klaar ? -1 : lintBij(gx, gy);
    const opLouis = lou.s !== 'mee' && Math.hypot(gx - lou.x, gy - lou.y) < 1; if (i < 0 || opLouis) tik(e); if (i < 0 || sleepVan(i)) return;
    slepen.set(e.pointerId, { i, sx, sy, gx, gy, was: los[i], ver: false, tik: !opLouis && e }); try { cv.c.setPointerCapture(e.pointerId); } catch (q) { } };
  const sleept = e => { const q = slepen.get(e.pointerId); if (!q || klaar) return; if (!q.ver && los[q.i] !== q.was) return void slepen.delete(e.pointerId); // iemand anders deed dit lint al open of dicht
    const [sx, sy] = pos(e, cv.c), [gx, gy] = G_(sx, sy), { i } = q, { a, b } = LINT[i];
    if (!q.ver) { if (Math.hypot(sx - q.sx, sy - q.sy) < 10 || sleepVan(i)) return; q.ver = true; }
    let ex = q.was ? gx : b[0] + gx - q.gx, ey = q.was ? gy : b[1] + gy - q.gy; const d = Math.hypot(ex - a[0], ey - a[1]), m = Math.hypot(b[0] - a[0], b[1] - a[1]) + 1; if (d > m) { ex = a[0] + (ex - a[0]) / d * m; ey = a[1] + (ey - a[1]) / d * m; } eind[i] = [ex, ey];
    if (!q.was && Math.hypot(gx - q.gx, gy - q.gy) > ver() && zet(i, true)) q.om = true; };
  const op = e => { const q = slepen.get(e.pointerId); if (!q) return; slepen.delete(e.pointerId); if (klaar) return; const [sx, sy] = pos(e, cv.c), { b } = LINT[q.i];
    if (q.ver && los[q.i] && Math.hypot(eind[q.i][0] - b[0], eind[q.i][1] - b[1]) < (q.was ? 1.1 : .8)) zet(q.i, false);
    // een tik die een beetje schuift blijft een tik
    if (q.tik && !q.om && e.type === 'pointerup' && los[q.i] === q.was && (!q.ver || Math.hypot(sx - q.sx, sy - q.sy) <= ver() * u)) tik(q.tik); };
  const tik = e => { if (klaar || ik.draagt || lou.s === 'mee') { if (lou.s === 'mee' && !klaar) zegT(vt('Louis staat netjes bij jou. Wacht maar rustig.'), false); return; } const [sx, sy] = pos(e, cv.c), [gx, gy] = G_(sx, sy); let c = [Math.round(gx), Math.round(gy)];
    if (Math.hypot(gx - lou.x, gy - lou.y) < 1.6) c = cel(lou); if (!vrij(c)) { // naast een ding getikt: de dichtstbijzijnde vloer
      let b = null, bd = 9; for (let y = 0; y < LH; y++) for (let x2 = 0; x2 < LW; x2++) if (vrij([x2, y])) { const d = Math.hypot(x2 - gx, y - gy); if (d < bd) { bd = d; b = [x2, y]; } } c = b; }
    loopNaar(c); tick(); };
  cv.c.addEventListener('pointerdown', neer); cv.c.addEventListener('pointermove', sleept); cv.c.addEventListener('pointerup', op); cv.c.addEventListener('pointercancel', op);
  let pijl = false; // na een pijltje speel je met de toetsen, na Tab bedien je weer de knoppen
  const key = e => { if (st.querySelector('.hulp')) return; if (/^Arrow/.test(e.key)) pijl = true; else if (e.key === 'Tab') pijl = false; if ((e.key === 'Enter' || e.key === ' ') && (pijl || e.target === document.body) && !klaar) { let b = -1, bd = 1.6; LINT.forEach((q, i) => q.v.forEach(c => { const d = Math.hypot(c[0] - ik.x, c[1] - ik.y); if (d < bd) { bd = d; b = i; } })); if (b >= 0) zet(b, !los[b]); e.preventDefault(); return; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || ik.draagt || lou.s === 'mee' || klaar) return; const [dx, dy] = rot ? [d[1], d[0]] : d, c = cel(ik); loopNaar([c[0] + dx, c[1] + dy]); e.preventDefault(); };
  window.addEventListener('keydown', key);
  // stap voor stap over een pad lopen
  const stap = (o, v, dt, louisLoopt) => { if (!o.pad.length) return true; const [tx, ty] = o.pad[0], s = v * (louisLoopt && dicht([tx, ty]) ? .5 : 1) * dt, dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d <= s) { o.x = tx; o.y = ty; o.pad.shift(); } else { o.x += dx / d * s; o.y += dy / d * s; } o.kant = dx < -.01 ? -1 : dx > .01 ? 1 : o.kant; o.kantY = dy < -.01 ? -1 : dy > .01 ? 1 : o.kantY; return !o.pad.length; };
  const ontsnap = () => {
    ontsnapt++; if (plekNu() === 0) ontsnapt = E; rustT = 4; const opties = LDOEL.filter(q => !lou.doel || q !== lou.doel), q = pick(opties); lou.doel = q; lou.s = 'ren'; lou.pad = weg(cel(lou), [q.x, q.y], 2) || [];
    zegT(pick([vt('O nee, Louis rent weg!'), vt('Hé Louis, waar ga je heen?'), vt('Daar gaat Louis weer!')]) + ' ' + louisZin(q)); note(660, 0, .1); note(880, .1, .12);
  };
  const vang = () => { lou.s = 'gedragen'; ik.draagt = true; note(523, 0, .1); note(784, .1, .16); zegT(vt`${pick([vt('Hebbes!'), vt('Gevangen!'), vt('Daar ben je!')])} Terug naar de rij.`); ik.pad = weg(cel(ik), plekVan(plekNu()), 0) || []; };
  const doe = dt => {
    tijd += dt; tekstT -= dt;
    // de balie helpt steeds de voorste
    balieT += dt; if (balieT >= Ts) { balieT = 0;
      if (rij[0] !== 'ik') { rij.shift(); const n = { k: rnd(mens.length), kl: rnd(5) }; n.pi = 0; rij.push(n); }
      // ben je weg, dan wacht de reiziger achter je even, en daarna gaat hij voor
      if (!ik.inRij || ik.draagt || lou.s !== 'mee') { if (++wacht >= geduld) { wacht = 0; const p = plekNu(); if (rij[p + 1]) { rij.splice(p, 2, rij[p + 1], 'ik'); kwijt++; zegT(pick([vt('Er gaat iemand voor jullie staan.'), vt('Jullie plek was even leeg. Er gaat iemand voor.')])); } } } else wacht = 0;
    }
    rij.forEach((q, i) => { if (q === 'ik') return; const d = PI(i); q.pi = Math.min(d, q.pi + dt * 2.6); [q.x, q.y] = opPad(q.pi); });
    // in de rij schuif je zelf mee
    if (ik.inRij && !ik.draagt) { const d = PI(plekNu()); ik.pi = ik.pi < d ? Math.min(d, ik.pi + dt * 2.6) : Math.max(d, ik.pi - dt * 2.6); const [px, py] = opPad(ik.pi); ik.kant = px < ik.x - .01 ? -1 : px > ik.x + .01 ? 1 : ik.kant; ik.kantY = py < ik.y - .01 ? -1 : py > ik.y + .01 ? 1 : ik.kantY; ik.x = px; ik.y = py; ik.pad = []; }
    if (ik.draagt) { const d = plekVan(plekNu()); if (!ik.pad.length || ik.pad[ik.pad.length - 1] + '' !== d + '') ik.pad = weg(cel(ik), d, 0) || []; }
    const aan = stap(ik, vP, dt, false);
    if (ik.draagt) { lou.x = ik.x + .3; lou.y = ik.y - .2; if (aan) { ik.draagt = false; ik.inRij = true; ik.naar = null; ik.pi = PI(plekNu()); lou.s = 'mee'; rustT = nuRust(); wacht = 0; zegT(pick([vt('Blijf maar bij mij, Louis.'), vt('Zo, daar staan we weer.'), vt('Hand vast, Louis!')]), false); } }
    // Louis
    const afst = Math.hypot(ik.x - lou.x, ik.y - lou.y);
    if (lou.s === 'mee') { lou.x += (ik.x - .45 - lou.x) * Math.min(1, dt * 6); lou.y += (ik.y + .2 - lou.y) * Math.min(1, dt * 6); rustT -= dt;
      const balie = ontsnapt < E && plekNu() === 0 && !ik.pad.length; // op het moeilijkste niveau nog één keer bij de balie
      if (ik.inRij && !klaar && ontsnapt < E && (rustT <= 0 && plekNu() > 0 || balie)) ontsnap(); }
    else if (lou.s === 'ren') { if (stap(lou, vL[L], dt, true)) { lou.s = 'kijk'; lou.t = [9, 6, 5, 4, 3.5][L] + Math.random() * 2; } }
    else if (lou.s === 'kijk') { lou.t -= dt; if (vlucht && afst < 2.4 && (route(cel(lou)) || LPAD).length < 4) { lou.s = 'vlucht'; lou.t = vlucht; lou.pad = []; } else if (lou.t <= 0) { const q = pick(LDOEL.filter(z => z !== lou.doel)); lou.doel = q; lou.s = 'ren'; lou.pad = weg(cel(lou), [q.x, q.y], 2) || []; } }
    else if (lou.s === 'vlucht') { lou.t -= dt; if (!lou.pad.length) { const c = cel(lou); let b = null, bs = -9; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const n = [c[0] + dx, c[1] + dy]; if (!vrij(n)) return; const s = Math.hypot(n[0] - ik.x, n[1] - ik.y) + (LKAART[n[1]][n[0]] === 't' ? .6 : 0) + Math.random() * .3; if (s > bs) { bs = s; b = n; } }); if (b) lou.pad = [b]; } stap(lou, vL[L] * 1.05, dt, true); if (lou.t <= 0 && !lou.pad.length) { lou.s = 'moe'; lou.t = 2.6; zegT(vt('Louis is moe en gaat even zitten.'), false); } }
    else if (lou.s === 'moe') { lou.t -= dt; if (lou.t <= 0) { lou.s = 'kijk'; lou.t = 3; } }
    if (lou.s !== 'mee' && lou.s !== 'gedragen' && !ik.inRij && afst < ((lou.s === 'kijk' || lou.s === 'moe') && dicht(cel(lou)) ? 1.15 : .75)) vang(); // alleen als jij hem achterna bent gegaan; zit hij stil bij een dicht lint, dan kun je er net bij
    // klaar?
    if (rij[0] === 'ik' && ik.inRij && lou.s === 'mee' && !ik.pad.length && !klaar && ontsnapt >= E) { klaar = true; slotT = 0; zegT(vt('Jullie zijn aan de beurt! De koffer gaat op de band. Goede reis!')); }
    if (klaar) { slotT += dt; if (slotT > 3) { api.slot = kwijt ? (kwijt === 1 ? vt('Er ging 1 reiziger voor jullie.') : vt`Er gingen ${kwijt} reizigers voor jullie.`) : vt('Niemand ging voor jullie!'); api.win(kwijt <= ontsnapt ? 3 : kwijt <= ontsnapt * 2.2 ? 2 : 1); return false; } }
    if (limiet && tijd > limiet && !klaar) { api.slot = vt('De balie is net dicht. De volgende keer zijn jullie op tijd!'); api.win(0); return false; }
    // welk lint kan het best open? Het eerste dichte lint op de weg waarbij een lint openen 5 stappen kost
    if ((tipT -= dt) <= 0) { tipT = .4; tip = -1; const naar = ik.draagt ? plekVan(plekNu()) : lou.s !== 'mee' ? cel(lou) : null; if (naar && !klaar) { const p = weg(cel(ik), naar, 5) || [], d = p.find((c, i) => dicht(c) && i < p.length - 1); if (d) tip = LVAK[d]; } }
    if (tip >= 0 && !geopend && !uitgelegd && tekstT <= 0) { uitgelegd = true; zegT(vt('Sleep de gele gesp opzij. Dan gaat het lint open.')); }
    LINT.forEach((q, i) => { if (sleepVan(i)) return; const d = rust(i), e = eind[i], m = Math.min(1, dt * 14); e[0] += (d[0] - e[0]) * m; e[1] += (d[1] - e[1]) * m; });
    toon();
  };
  // ---------- tekenen ----------
  const vak = (gx, gy, w, h, kleur, r) => { const [a, b] = S_(gx - .5, gy - .5), [c, d] = S_(gx - .5 + w, gy - .5 + h); x.fillStyle = kleur; x.beginPath(); x.roundRect ? x.roundRect(Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b), r || 0) : x.rect(Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b)); x.fill(); };
  const rond = (gx, gy, r, kleur) => { const [a, b] = S_(gx, gy); x.fillStyle = kleur; x.beginPath(); x.arc(a, b, r * u, 0, 7); x.fill(); };
  const plaatje = (im, gx, gy, h, spiegel) => { if (!im.complete) return; const [a, b] = S_(gx, gy), w = h * u * 200 / 240; x.save(); x.translate(a, b); if (spiegel) x.scale(-1, 1); x.drawImage(im, -w / 2, -h * u * .82, w, h * u); x.restore(); };
  const koffer = (gx, gy, k) => { const [a, b] = S_(gx, gy); x.fillStyle = KLEUR[k]; x.beginPath(); x.roundRect ? x.roundRect(a - u * .2, b - u * .36, u * .4, u * .46, u * .07) : x.rect(a - u * .2, b - u * .36, u * .4, u * .46); x.fill(); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(a - u * .2, b - u * .16, u * .4, u * .05); x.strokeStyle = K; x.lineWidth = u * .05; x.beginPath(); x.moveTo(a - u * .08, b - u * .36); x.lineTo(a - u * .08, b - u * .46); x.lineTo(a + u * .08, b - u * .46); x.lineTo(a + u * .08, b - u * .36); x.stroke(); };
  const teken = t => {
    x.fillStyle = '#3d5a66'; x.fillRect(0, 0, cv.w, cv.h);
    for (let y = 0; y < LH; y++) for (let gx = 0; gx < LW; gx++) { const c = LKAART[y][gx], [a, b] = S_(gx, y); if (c === '#' && (gx === 0 || y === 0 || gx === LW - 1 || y === LH - 1)) continue; x.fillStyle = (gx + y) % 2 ? '#e9e4d8' : '#f1ede3'; x.fillRect(a - u / 2, b - u / 2, u + .6, u + .6); }
    // het grote raam met vliegtuigen
    { const [a, b] = S_(4, 0), [c, d] = S_(13, 0), X0 = Math.min(a, c) - u / 2, Y0 = Math.min(b, d) - u / 2, w = Math.abs(c - a) + u, h = Math.abs(d - b) + u; const g = x.createLinearGradient(X0, Y0, X0, Y0 + h); g.addColorStop(0, '#8fd3f4'); g.addColorStop(1, '#d9f2ff'); x.fillStyle = g; x.fillRect(X0 + 3, Y0 + 3, w - 6, h - 6); x.save(); x.beginPath(); x.rect(X0 + 3, Y0 + 3, w - 6, h - 6); x.clip();
      const lang = Math.max(w, h), op = ((t * 18) % (lang + 80)) - 40; x.translate(w >= h ? X0 + op : X0 + w * .5, w >= h ? Y0 + h * .5 : Y0 + op); if (h > w) x.rotate(Math.PI / 2); const vx = 0, vy = 0; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(vx, vy, u * .6, u * .14, 0, 0, 7); x.fill(); x.fillStyle = '#f0704f'; x.beginPath(); x.moveTo(vx - u * .1, vy); x.lineTo(vx - u * .35, vy - u * .35); x.lineTo(vx + u * .05, vy); x.fill(); x.beginPath(); x.moveTo(vx - u * .5, vy); x.lineTo(vx - u * .62, vy - u * .25); x.lineTo(vx - u * .42, vy); x.fill(); x.restore(); }
    // linten met paaltjes en gespen
    x.lineCap = 'round';
    const lintT = (q, i) => { const [a, b] = S_(...q.a), [c, d] = S_(...eind[i]); x.strokeStyle = los[i] ? '#e08a72' : '#c94a2e'; x.lineWidth = Math.max(3, u * .13); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }, gespT = (q, i) => { const [a, b] = S_(...gesp(i)), g = u * (.17 + (i === tip && (kort || !geopend) ? Math.abs(Math.sin(t * 4)) * .07 : 0)); x.fillStyle = '#f2b134'; x.strokeStyle = K; x.lineWidth = Math.max(1, u * .04); x.beginPath(); x.roundRect ? x.roundRect(a - g, b - g, g * 2, g * 2, g * .5) : x.rect(a - g, b - g, g * 2, g * 2); x.fill(); x.stroke(); };
    LINT.forEach((q, i) => { if (!sleepVan(i)) lintT(q, i); });
    LINT.forEach(q => [q.a, q.b].forEach(([gx, gy]) => { rond(gx, gy, .17, '#4b4f57'); rond(gx, gy, .09, '#c7ccd4'); }));
    LINT.forEach((q, i) => { if (!sleepVan(i)) gespT(q, i); });
    // balies met bagageband
    { const [a, b] = S_(17, 1), [c, d] = S_(17, 10); x.fillStyle = '#7d858f'; x.fillRect(Math.min(a, c) - u / 2, Math.min(b, d) - u / 2, Math.abs(c - a) + u, Math.abs(d - b) + u); x.fillStyle = '#5c636c'; const o = (t * 1.2) % 1; for (let i = 0; i < 10; i++) { const [p, q] = S_(17, .5 + i + o); if (rot) x.fillRect(p - u * .03, q - u * .45, u * .06, u * .9); else x.fillRect(p - u * .45, q - u * .03, u * .9, u * .06); } }
    [2, 5, 8].forEach((y, i) => { vak(16, y, 1, 1, '#b98d5e', u * .15); const [a, b] = S_(16, y); x.fillStyle = '#fff6e0'; x.font = `bold ${Math.round(u * .26)}px Grandstander, sans-serif`; x.textAlign = 'center'; x.fillText(i ? vt('Dicht') : vt('Bagage'), a, b - u * .05); if (!i) { x.fillStyle = '#6cab3f'; x.beginPath(); x.ellipse(a, b + u * .22, u * .2, u * .09, 0, 0, 7); x.fill(); } });
    // dingen in de hal
    { const [a, b] = S_(1.5, 1); x.fillStyle = '#fff'; x.fillRect(a - u * .8, b - u * .3, u * 1.6, u * .7); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#ff8fb3' : '#fff6e0'; x.fillRect(a - u * .85 + i * u * .425, b - u * .55, u * .43, u * .3); } x.fillStyle = '#e8b06a'; x.beginPath(); x.moveTo(a - u * .12, b + u * .05); x.lineTo(a + u * .12, b + u * .05); x.lineTo(a, b + u * .4); x.fill(); rond(1.5, .95, .15, '#ff8fb3'); }
    { rond(1, 10, .32, '#e0583a'); vak(.75, 9.6, .45, .45, '#4a9fbe', 3); vak(1.05, 9.75, .4, .4, '#f2b134', 3); }
    { const [a, b] = S_(1, 6), h = u * 1.15, w = h * 104 / 96, X = a - w / 2, Y = b - h * .62; x.strokeStyle = '#96592a'; x.lineWidth = h * .08; x.beginPath(); x.moveTo(X + w * .2, Y + h * .52); x.quadraticCurveTo(X + w * .06, Y + h * .42, X + w * (.08 + Math.sin(t * 9) * .07), Y + h * .2); x.stroke(); if (hond.complete) x.drawImage(hond, X, Y, w, h); }
    { rond(16, 10, .34, '#a0632f'); rond(16, 9.85, .3, '#4c8a2e'); rond(15.85, 9.7, .18, '#6cab3f'); rond(16.15, 9.75, .16, '#6cab3f'); }
    [0, 1, 2].forEach(i => { const px = 7.4 + i * .6 + Math.sin(t * 1.3 + i * 2) * .25, py = 10.15 + Math.cos(t * 1.7 + i) * .12, [a, b] = S_(px, py); x.fillStyle = '#8b94a3'; x.beginPath(); x.ellipse(a, b, u * .17, u * .11, 0, 0, 7); x.fill(); x.beginPath(); x.arc(a + u * .14, b - u * .08, u * .07, 0, 7); x.fill(); x.fillStyle = '#f2b134'; x.beginPath(); x.moveTo(a + u * .2, b - u * .09); x.lineTo(a + u * .27, b - u * .06); x.lineTo(a + u * .2, b - u * .04); x.fill(); });
    // jullie plek in de rij, met de koffer
    const p = plekNu(), pl = plekVan(p); if (!ik.inRij || ik.draagt) { const [a, b] = S_(pl[0], pl[1]); x.strokeStyle = `rgba(242,177,52,${.55 + Math.sin(t * 6) * .35})`; x.lineWidth = u * .08; x.beginPath(); x.arc(a, b, u * .45, 0, 7); x.stroke(); koffer(pl[0] + .15, pl[1] + .1, 0); }
    // mensen, van achter naar voor
    const lijst = [];
    rij.forEach(q => { if (q === 'ik' || q.x === undefined) return; lijst.push([q.y, () => { koffer(q.x + .3, q.y + .15, q.kl); plaatje(mens[q.k], q.x, q.y, 1.05); }]); });
    lijst.push([ik.y + .01, () => { if (ik.inRij && !ik.draagt) koffer(ik.x + .35, ik.y + .15, 0); plaatje(me, ik.x, ik.y, 1.3, (rot ? ik.kantY : ik.kant) < 0); }]);
    lijst.push([lou.s === 'gedragen' ? ik.y + .02 : lou.y, () => { const sp = lou.s === 'ren' || lou.s === 'vlucht' ? Math.abs(Math.sin(t * 14)) * .12 : 0; plaatje(lo, lou.x, lou.y - sp, lou.s === 'moe' || (lou.s !== 'gedragen' && lou.s !== 'mee' && dicht(cel(lou))) ? .55 : .72, (rot ? lou.kantY : lou.kant) < 0); if (lou.s === 'moe') { const [a, b] = S_(lou.x + .3, lou.y - .7); x.fillStyle = '#fff'; x.font = `bold ${Math.round(u * .3)}px Grandstander, sans-serif`; x.fillText('z', a, b - Math.sin(t * 3) * 4); } }]);
    lijst.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    // pijl boven Louis als hij weg is
    if (lou.s !== 'mee' && lou.s !== 'gedragen') { const [a, b] = S_(lou.x, lou.y - 1.05 - Math.abs(Math.sin(t * 5)) * .15); x.fillStyle = '#f2b134'; x.beginPath(); x.moveTo(a - u * .2, b - u * .2); x.lineTo(a + u * .2, b - u * .2); x.lineTo(a, b + u * .08); x.fill(); }
    // het lint dat je sleept hangt boven alles
    slepen.forEach(({ i, ver }) => { if (!ver) return; const q = LINT[i], [a, b] = S_(...q.b); lintT(q, i); gespT(q, i); if (los[i]) { x.strokeStyle = '#4c8a2e'; x.lineWidth = u * .08; x.beginPath(); x.arc(a, b, u * (.36 + Math.sin(t * 7) * .05), 0, 7); x.stroke(); } });
    // een vinger doet voor hoe je het lint open sleept
    if (tip >= 0 && !slepen.size && (kort || !geopend)) { const q = LINT[tip], f = (t * .7) % 1, d = Math.min(1, f * 1.5), [a, b] = S_(q.b[0] - Math.sign(q.b[0] - q.a[0]) * (.32 + d * 1.5), q.b[1] - Math.sign(q.b[1] - q.a[1]) * (.32 + d * 1.5)); x.globalAlpha = f > .75 ? (1 - f) * 4 : 1; x.fillStyle = '#fff'; x.strokeStyle = K; x.lineWidth = Math.max(1.5, u * .05); x.beginPath(); x.arc(a, b, u * .24, 0, 7); x.fill(); x.stroke(); x.globalAlpha = 1; }
    // de koffer gaat op de band
    if (klaar) { const k = Math.min(1, slotT / 1.6); koffer(15.2 + k * 1.8, 2 + Math.sin(k * Math.PI) * -.4, 0); }
    if (tekstT > 0) { const fs = Math.max(14, Math.min(22, u * .45)); x.font = `bold ${fs}px Grandstander, sans-serif`; const w = Math.min(cv.w - 16, x.measureText(tekst).width + 28); x.fillStyle = 'rgba(23,59,66,.86)'; x.beginPath(); x.roundRect ? x.roundRect(cv.w / 2 - w / 2, cv.h - fs * 2.6, w, fs * 2, fs) : x.rect(cv.w / 2 - w / 2, cv.h - fs * 2.6, w, fs * 2); x.fill(); x.fillStyle = '#fff6e0'; x.textAlign = 'center'; x.fillText(tekst, cv.w / 2, cv.h - fs * 1.32, cv.w - 30); }
  };
  maat(); toon();
  api.kort = vt('Vang Louis en breng hem terug naar de rij.');
  api.say = kort ? vt('Louis rent steeds weg! Tik op Louis, dan ga je hem halen.') : vt('Jullie staan in de rij om de koffer af te geven, maar Louis rent steeds weg! Tik op Louis om erheen te lopen en hem te vangen. Is er een lint in de weg? Sleep de gele gesp opzij, dan gaat het open. Ben je te lang weg, dan gaat er iemand voor jullie.');
  st.kijk = () => { const a = S_(lou.x, lou.y - .3), b = S_(ik.x, ik.y); return { weg: lou.s !== 'mee' && lou.s !== 'gedragen', l: a, ik: b, s: lou.s, plek: plekNu(), kwijt, tijd, klaar, tip, cel: cel(ik), linten: LINT.map((q, i) => ({ a: S_(...q.a), b: S_(...q.b), gesp: S_(...gesp(i)), open: los[i] })) }; };
  st.snel = 1;
  loop(api, (dt, t) => { maat(); const n = st.snel === 0 ? 0 : Math.max(1, Math.round(st.snel || 1)); let r; for (let i = 0; i < n; i++) { r = doe(dt); if (r === false) break; } teken(t); return r; });
  return { size: maat, end: () => window.removeEventListener('keydown', key) };
}
const LOUIS = L => ({ name: 'Louis de ontsnapper', go: louis, say: 'Vang Louis!', L, icon: R(4, 4, 92, 92, '#e9e4d8', 14) + line('M10 70 H90', 5, '#c94a2e') + C(10, 70, 5, '#4b4f57') + C(50, 70, 5, '#4b4f57') + C(90, 70, 5, '#4b4f57') + at(wiebel(2, { hat: 'muts' }), 46, 22, .2) + R(14, 40, 16, 20, '#4a9fbe', 4) + P('M66 22 L92 14 L86 26 Z', '#f0704f') + E(76, 22, 14, 4, '#fff') });
