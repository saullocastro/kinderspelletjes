// ---------- Go: de spelregels, de telling en de tegenstander ----------
// Alleen rekenwerk, zonder tekenen of geluid. Daardoor kan tests/go.mjs de regels en de sterkte van de Wiebel los nakijken.
// Een stand is { n, g, beurt, pak, pas, rij, oud }: g is de tekst van het bord (. leeg, x zwart, o wit), pak = hoeveel stenen zwart en wit pakten,
// pas = hoe vaak er net achter elkaar gepast is, rij = hoe vaak zwart en wit zelf
// achter elkaar pasten, ook als de ander ertussen speelde, oud = alle borden die er al waren. Een stand verandert nooit: goZet() geeft een nieuwe.
const GOK = ['.', 'x', 'o'];
const goBegin = n => { const g = '.'.repeat(n * n); return { n, g, beurt: 1, pak: [0, 0, 0], pas: 0, rij: [0, 0, 0], oud: [g] }; };
const goBuren = (n, i) => { const x = i % n, y = Math.floor(i / n), r = []; if (x) r.push(i - 1); if (x < n - 1) r.push(i + 1); if (y) r.push(i - n); if (y < n - 1) r.push(i + n); return r; };
// De groep van een steen: alle stenen van dezelfde kleur die aan elkaar vastzitten, en hun vrijheden (de lege plekken ernaast)
function goGroep(n, g, i) {
  const k = g[i], st = [i], in1 = new Set([i]), vrij = new Set();
  for (let q = 0; q < st.length; q++) goBuren(n, st[q]).forEach(j => { if (g[j] === '.') vrij.add(j); else if (g[j] === k && !in1.has(j)) { in1.add(j); st.push(j); } });
  return { st, vrij: [...vrij] };
}
// Doet een zet. Mag het niet, dan komt er { fout } terug: 'bezet', 'vrij' (je eigen steen zou geen vrijheid hebben) of 'ko' (hetzelfde bord was er al)
function goZet(s, i) {
  if (s.g[i] !== '.') return { fout: 'bezet' };
  const n = s.n, ik = GOK[s.beurt], a = GOK[3 - s.beurt], b = [...s.g], weg = []; b[i] = ik;
  goBuren(n, i).forEach(j => { if (b[j] === a) { const q = goGroep(n, b, j); if (!q.vrij.length) q.st.forEach(k => { b[k] = '.'; weg.push(k); }); } });
  if (!weg.length && !goGroep(n, b, i).vrij.length) return { fout: 'vrij' };
  const g = b.join(''); if (s.oud.indexOf(g) >= 0) return { fout: 'ko' };
  const pak = s.pak.slice(); pak[s.beurt] += weg.length; const rij = s.rij.slice(); rij[s.beurt] = 0; return { n, g, beurt: 3 - s.beurt, pak, pas: 0, rij, oud: s.oud.concat(g), net: i, weg };
}
const goPas = s => { const rij = s.rij.slice(); rij[s.beurt]++; return Object.assign({}, s, { beurt: 3 - s.beurt, pas: s.pas + 1, rij, net: -1, weg: [] }); };
// Een eigen oog: een lege plek met alleen eigen stenen eromheen, die niet kapot kan. Die vult niemand graag
function goOog(n, g, i, k) {
  if (g[i] !== '.' || goBuren(n, i).some(j => g[j] !== k)) return false; const x = i % n, y = Math.floor(i / n); let mis = 0, rand = 0;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { const a = x + q[0], b = y + q[1]; if (a < 0 || b < 0 || a >= n || b >= n) rand = 1; else if (g[b * n + a] !== k && g[b * n + a] !== '.') mis++; }); return mis + rand < 2;
}
// Punten: stenen op het bord en de lege plekken die alleen aan die kleur grenzen. dood = stenen die eerst van het bord gaan
function goTel(n, g, dood) {
  const b = [...g], van = Array(n * n).fill(0), gezien = {}, p = [0, 0, 0]; (dood || []).forEach(i => { b[i] = '.'; });
  b.forEach((k, i) => { if (k !== '.') { van[i] = GOK.indexOf(k); return; } if (gezien[i]) return; const q = [i], raakt = {}; gezien[i] = 1; for (let h = 0; h < q.length; h++) goBuren(n, q[h]).forEach(j => { if (b[j] !== '.') raakt[b[j]] = 1; else if (!gezien[j]) { gezien[j] = 1; q.push(j); } }); const w = raakt.x && !raakt.o ? 1 : raakt.o && !raakt.x ? 2 : 0; q.forEach(j => { van[j] = w; }); });
  van.forEach(w => { p[w]++; }); return { van, zwart: p[1], wit: p[2], niemand: p[0] };
}

// ---------- De tegenstander ----------
// De Wiebel speelt het spel heel vaak in gedachten uit, met zetten die een beetje kloppen, en onthoudt welke zetten het vaakst goed aflopen.
// Hieronder staat het bord in rijen getallen, met een rand eromheen. Zo gaan duizenden partijtjes snel, ook op een oude tablet.
// k = wat er ligt, h = het hoofd van de groep, v = de volgende steen van de groep, m = hoe groot. pn, ps en pq tellen de vrijheden van een groep:
// het aantal, de som en de som van de kwadraten. Zijn ze allemaal dezelfde plek, dan is pn * pq gelijk aan ps * ps, en staat de groep op het punt om gepakt te worden.
function goSnel(n) {
  const w = n + 2, N = w * w, k = new Uint8Array(N), h = new Int16Array(N), v = new Int16Array(N), m = new Int16Array(N), pn = new Int16Array(N), ps = new Int32Array(N), pq = new Int32Array(N), lg = new Int16Array(N), lp = new Int16Array(N), merk = new Int32Array(N), D = [1, -1, w, -w], S2 = [w + 1, w - 1, -w - 1, 1 - w];
  const st = { ln: 0, ko: 0, pak: [0, 0, 0] }; let r = 1, mk = 0;
  const kans = q => { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) % q; }, zaad = z => { r = (z | 0) || 1; }, punt = i => (Math.floor(i / n) + 1) * w + i % n + 1, plek = p => (Math.floor(p / w) - 1) * n + p % w - 1;
  const erbij = p => { lp[p] = st.ln; lg[st.ln++] = p; }, eraf = p => { const i = lp[p], q = lg[--st.ln]; lg[i] = q; lp[q] = i; };
  function pakWeg(kop) {
    let p = kop, t = 0; do { const na = v[p]; k[p] = 0; erbij(p); t++; for (let d = 0; d < 4; d++) { const q = p + D[d]; if (k[q] === 1 || k[q] === 2) { const a = h[q]; pn[a]++; ps[a] += p; pq[a] += p * p; } } p = na; } while (p !== kop); return t;
  }
  function zet(p, c) {
    const a = 3 - c; let weg = 0, wie = 0, kop = p; k[p] = c; h[p] = p; v[p] = p; m[p] = 1; pn[p] = 0; ps[p] = 0; pq[p] = 0; eraf(p); st.ko = 0;
    for (let d = 0; d < 4; d++) { const q = p + D[d], t = k[q]; if (!t) { pn[kop]++; ps[kop] += q; pq[kop] += q * q; } else if (t < 3) { const b = h[q]; pn[b]--; ps[b] -= p; pq[b] -= p * p; if (t === c && b !== kop) { const g = m[b] >= m[kop] ? b : kop, l = g === b ? kop : b; let x = l; do { h[x] = g; x = v[x]; } while (x !== l); x = v[g]; v[g] = v[l]; v[l] = x; m[g] += m[l]; pn[g] += pn[l]; ps[g] += ps[l]; pq[g] += pq[l]; kop = g; } } }
    for (let d = 0; d < 4; d++) { const q = p + D[d]; if (k[q] === a && !pn[h[q]]) { weg += pakWeg(h[q]); wie = q; } }
    if (weg === 1 && m[kop] === 1 && pn[kop] === 1) st.ko = wie; st.pak[c] += weg; return weg;
  }
  const wankel = b => pn[b] * pq[b] === ps[b] * ps[b], gat = b => ps[b] / pn[b];
  const mag = (p, c) => { if (k[p] || p === st.ko) return false; for (let d = 0; d < 4; d++) { const q = p + D[d], t = k[q]; if (!t || t < 3 && (t === c) !== wankel(h[q])) return true; } return false; };
  const oog = (p, c) => { let mis = 0, rand = 0; for (let d = 0; d < 4; d++) { const q = p + D[d]; if (k[q] !== c && k[q] !== 3) return false; } for (let d = 0; d < 4; d++) { const t = k[p + S2[d]]; if (t === 3) rand = 1; else if (t === 3 - c) mis++; } return mis + rand < 2; };
  // Hoeveel vrijheden heeft een groep echt, tot en met max?
  const vrij = (b, max) => { mk++; let t = 0, p = b; do { for (let d = 0; d < 4; d++) { const q = p + D[d]; if (!k[q] && merk[q] !== mk) { merk[q] = mk; if (++t >= max) return t; } } p = v[p]; } while (p !== b); return t; };
  // Zet je jezelf hier klem? Geeft hoeveel stenen er dan samen nog maar een vrijheid hebben, of 0
  const klem = (p, c) => {
    let l = 0, t = 1; mk++; merk[p] = mk; for (let d = 0; d < 4; d++) { const q = p + D[d]; if (!k[q]) { if (merk[q] !== mk) { merk[q] = mk; l++; } } } if (l > 1) return 0;
    for (let d = 0; d < 4; d++) { const q = p + D[d], b = h[q]; if (k[q] === 3 - c && wankel(b)) { if (m[b] > 1 || l) return 0; l++; } else if (k[q] === c) { let al = 0; for (let e = 0; e < d; e++) if (k[p + D[e]] === c && h[p + D[e]] === b) al = 1; if (al) continue; t += m[b]; let x = b; do { for (let e = 0; e < 4; e++) { const y = x + D[e]; if (!k[y] && merk[y] !== mk) { merk[y] = mk; if (++l > 1) return 0; } } x = v[x]; } while (x !== b); } }
    return t;
  };
  // Een zet voor in gedachten: pak wat gepakt kan worden, red wat bijna gepakt is, en anders zomaar iets
  function gok(c, net) {
    const a = 3 - c;
    if (net) {
      for (let d = -1; d < 4; d++) { const q = d < 0 ? net : net + D[d]; if (k[q] === a && wankel(h[q]) && kans(10)) { const p = gat(h[q]); if (mag(p, c)) return p; } }
      for (let d = 0; d < 4; d++) { const q = net + D[d]; if (k[q] === c && wankel(h[q]) && kans(10)) { const b = h[q]; let x = b; do { for (let e = 0; e < 4; e++) { const y = x + D[e]; if (k[y] === a && wankel(h[y])) { const p = gat(h[y]); if (mag(p, c)) return p; } } x = v[x]; } while (x !== b); const p = gat(b); if (mag(p, c) && !klem(p, c)) return p; } }
      if (kans(4)) { let beste = 0, t = 0; for (let d = 0; d < 8; d++) { const p = net + (d < 4 ? D[d] : S2[d - 4]); if (!k[p] && vorm(p, c) && mag(p, c) && !klem(p, c) && !kans(++t)) beste = p; } if (beste) return beste; }
    }
    const L = st.ln; if (!L) return 0; let i = kans(L); for (let q = 0; q < L; q++) { const p = lg[i]; if (!oog(p, c) && mag(p, c)) { const s = klem(p, c); if (!s || s < 4 && !kans(3)) return p; } if (++i === L) i = 0; } return 0;
  }
  // Goede vormen vlak bij de laatste zet: de ander de hoek om (hane) of doorsnijden
  const vorm = (p, c) => { const a = 3 - c; for (let d = 0; d < 4; d++) { const q = p + D[d], z = d < 2 ? w : 1; if (k[q] === a) { if (k[q + z] === c && k[p + z] !== a || k[q - z] === c && k[p - z] !== a) return true; if (k[p - D[d]] === a && (k[p + z] === c || k[p - z] === c)) return true; } } return false; };
  const leeg = () => { st.ln = 0; st.ko = 0; st.pak = [0, 0, 0]; for (let p = 0; p < N; p++) { const x = p % w, y = Math.floor(p / w); k[p] = x && y && x <= n && y <= n ? 0 : 3; h[p] = p; v[p] = p; m[p] = pn[p] = ps[p] = pq[p] = 0; if (!k[p]) erbij(p); } };
  const laad = g => { leeg(); for (let i = 0; i < n * n; i++) if (g[i] !== '.') zet(punt(i), g[i] === 'x' ? 1 : 2); };
  const kopie = () => { const q = [k, h, v, m, pn, ps, pq, lg, lp].map(a => a.slice()), ln = st.ln, ko = st.ko, pk = st.pak.slice(); return () => { k.set(q[0]); h.set(q[1]); v.set(q[2]); m.set(q[3]); pn.set(q[4]); ps.set(q[5]); pq.set(q[6]); lg.set(q[7]); lp.set(q[8]); st.ln = ln; st.ko = ko; st.pak[1] = pk[1]; st.pak[2] = pk[2]; }; };
  return { n, w, N, k, h, v, m, D, st, zet, mag, oog, vrij, klem, wankel, gat, gok, laad, kopie, kans, zaad, punt, plek, lg };
}

// Denken in kleine stukjes. s = de stand, o = { sim: hoeveel partijtjes, doel: wie het eerst zoveel stenen pakt wint (0 = gewoon go), komi: punten extra voor wit, zaad, peil: 1 = elke punt telt, ook als de winnaar al vaststaat }
// stap(ms) denkt even verder en zegt of het klaar is. Daarna geeft zetten() de zetten, de beste vooraan, en van() van wie elke plek meestal wordt (-1 wit, 1 zwart).
function goDenk(s, o) {
  const n = s.n, V = n * n, B = goSnel(n), ik = s.beurt, doel = o.doel || 0, komi = o.komi || 0, MAX = V * 2 + 20, eerst = new Int8Array(B.N), eig = new Float64Array(B.N), KW = 1200; let gedaan = 0;
  B.zaad(o.zaad || 1); B.laad(s.g); B.st.pak[1] = s.pak[1]; B.st.pak[2] = s.pak[2]; const terug = B.kopie(), net0 = s.net >= 0 ? B.punt(s.net) : 0;
  // Uitslag voor zwart: 1 is gewonnen, met een klein beetje extra voor meer punten. Zo blijft de Wiebel ook netjes spelen als hij ver voor staat
  const punten = () => { let z = 0; for (let y = 0; y < n; y++) for (let p = (y + 1) * B.w + 1; p <= (y + 1) * B.w + n; p++) { let t = B.k[p]; if (!t) { let e = 0; for (let d = 0; d < 4; d++) { const q = B.k[p + B.D[d]]; if (q === 1) e |= 1; else if (q === 2) e |= 2; } t = e === 3 ? 0 : e; } if (t === 1) { z++; eig[p]++; } else if (t === 2) { z--; eig[p]--; } } return z; };
  const uitslag = () => { if (doel) { const a = B.st.pak[1], b = B.st.pak[2]; return a >= doel ? 1 : b >= doel ? 0 : .5 + (a - b) * .1; } const z = punten() - komi; if (o.peil) return .5 + z / V / 2; return (z > 0 ? .7 : z < 0 ? 0 : .35) + .3 * Math.max(0, Math.min(1, .5 + z / V / 2)); };
  const uit = () => doel > 0 && (B.st.pak[1] >= doel || B.st.pak[2] >= doel);
  // Een knoop: alle zetten van een kleur in een stand. n en w = hoe vaak gedaan en gewonnen, a en b = hetzelfde, maar ook als de zet pas later in het partijtje kwam
  const knoop = (c, net, l) => {
    const z = []; if (l) l.forEach(p => z.push(p)); else for (let i = 0; i < B.st.ln; i++) { const p = B.lg[i]; if (B.mag(p, c) && !B.oog(p, c)) z.push(p); }
    const q = { c, z, n: new Int32Array(z.length), w: new Float64Array(z.length), a: new Float64Array(z.length), b: new Float64Array(z.length), k: [], t: 0 };
    // Wat je vooraf al weet: pakken is goed, jezelf klem zetten niet, dicht bij de laatste zet spelen vaak wel, en de rand is in het begin weinig waard
    z.forEach((p, i) => {
      let a = 10, b = 5; const kl = B.klem(p, c), erop = (v, g) => { a += v; b += v * g; }; if (kl) erop(10 + Math.min(20, kl * 4), 0);
      for (let d = 0; d < 4; d++) { const r = p + B.D[d], t = B.k[r]; if (t === 3 - c && B.wankel(B.h[r])) erop(12 + Math.min(20, B.m[B.h[r]] * 5), 1); else if (t === c && B.wankel(B.h[r]) && !kl) erop(10 + Math.min(20, B.m[B.h[r]] * 5), B.vrij(B.h[r], 3) && 1); }
      if (net) { const x = Math.abs(p % B.w - net % B.w), y = Math.abs(Math.floor(p / B.w) - Math.floor(net / B.w)), e = x + y + Math.max(x, y); if (e < 5) erop([0, 0, 12, 9, 7][e], .8); }
      const x = Math.min(p % B.w, n + 1 - p % B.w), y = Math.min(Math.floor(p / B.w), n + 1 - Math.floor(p / B.w)), r = Math.min(x, y); if (r < 3) { let leeg = 1; for (let e = -B.w; e <= B.w; e += B.w) for (let f = -1; f < 2; f++) { const u = B.k[p + e + f]; if (u && u < 3) leeg = 0; } if (leeg) erop(r === 1 ? 14 : 5, r === 1 ? 0 : .3); } else if (n > 8 && r < 5) erop(4, 1);
      q.a[i] = a; q.b[i] = b;
    }); return q;
  };
  const mijn = range(V).filter(i => s.g[i] === '.' && !goOog(n, s.g, i, GOK[ik])).filter(i => !goZet(s, i).fout).map(B.punt), wortel = knoop(ik, net0, mijn);
  function partij() {
    terug(); eerst.fill(0); let q = wortel, c = ik, net = net0, z = 0, pas = 0; const pad = [];
    while (q && !uit() && z < MAX) {
      let bi = -1, bv = -1; for (let i = 0; i < q.z.length; i++) { const an = q.a[i], vn = q.n[i], be = an / (an + vn + an * vn / KW), x = (vn ? (1 - be) * q.w[i] / vn : 0) + be * q.b[i] / an; if (x > bv) { bv = x; bi = i; } }
      pad.push([q, bi]); if (bi < 0) { net = 0; B.st.ko = 0; if (++pas > 1) break; q = q.p || (q.t > 2 ? q.p = knoop(3 - c, 0) : null); c = 3 - c; continue; }
      const p = q.z[bi]; pas = 0; B.zet(p, c); if (!eerst[p]) eerst[p] = c; net = p; z++; const kind = q.k[bi]; c = 3 - c; if (kind) q = kind; else { q = q.n[bi] > 1 ? q.k[bi] = knoop(c, net) : null; }
    }
    if (pas < 2) for (pas = 0; pas < 2 && z < MAX && !uit(); z++) { const p = B.gok(c, net); if (p) { B.zet(p, c); if (!eerst[p]) eerst[p] = c; pas = 0; } else { pas++; B.st.ko = 0; } net = p; c = 3 - c; }
    const u = uitslag(); pad.forEach(e => { const q = e[0], r = q.c === 1 ? u : 1 - u; q.t++; if (e[1] >= 0) { q.n[e[1]]++; q.w[e[1]] += r; } for (let i = 0; i < q.z.length; i++) if (eerst[q.z[i]] === q.c) { q.a[i]++; q.b[i] += r; } }); gedaan++;
  }
  return {
    stap: ms => { const tot = Date.now() + ms; while (gedaan < o.sim) { partij(); if (Date.now() >= tot) break; } return gedaan >= o.sim; }, gedaan: () => gedaan,
    zetten: () => wortel.z.map((p, i) => ({ i: B.plek(p), n: wortel.n[i], w: wortel.n[i] ? wortel.w[i] / wortel.n[i] : wortel.b[i] / wortel.a[i] })).sort((a, b) => b.n - a.n || b.w - a.w || a.i - b.i),
    van: () => range(V).map(i => gedaan ? eig[B.punt(i)] / gedaan : 0)
  };
}

// De niveaus. n = hoe groot het bord is, doel = wie het eerst zoveel stenen pakt wint (0 = gewoon go), komi = punten extra voor wit, want zwart mag beginnen,
// sim = hoe vaak de Wiebel het uitspeelt in gedachten, mis = hoe vaak hij niet goed oplet
const GOL = [
  { n: 7, doel: 1, komi: 0, sim: 30, mis: .72 }, { n: 7, doel: 3, komi: 0, sim: 40, mis: .64 }, { n: 9, doel: 5, komi: 0, sim: 80, mis: .55 },
  { n: 7, doel: 0, komi: 3, sim: 40, mis: .66 }, { n: 9, doel: 0, komi: 3, sim: 60, mis: .64 }, { n: 9, doel: 0, komi: 5, sim: 100, mis: .45 },
  { n: 7, doel: 0, komi: 5, sim: 120, mis: .3 }, { n: 9, doel: 0, komi: 6, sim: 160, mis: .25 }, { n: 13, doel: 0, komi: 5, sim: 200, mis: .2 },
  { n: 7, doel: 0, komi: 5, sim: 400, mis: .1 }, { n: 9, doel: 0, komi: 5, sim: 800, mis: .05 }, { n: 13, doel: 0, komi: 6, sim: 2000, mis: 0 }
];
const GOZEKER = .7, GOPEIL = 160, GODOOD = .3, GOGEDULD = 5; // zo vaak dezelfde kleur, dan staat het vast van wie een plek is. En zo vaak van de ander, dan is een steen verloren. Zo vaak achter elkaar passen, en de Wiebel geeft het op
// Is er nog iets te halen voor wie aan de beurt is? van = goDenk().van()
const goRest = (s, van) => range(s.n * s.n).filter(i => s.g[i] === '.' && Math.abs(van[i]) < GOZEKER && !goOog(s.n, s.g, i, GOK[s.beurt]) && !goZet(s, i).fout);
// De zet van de Wiebel, in stukjes: stap(ms) tot hij klaar is, dan zet(): een plek, of -1 als hij past
function goWiebel(s, L, zaad) {
  const V = s.n * s.n, vol = [...s.g].filter(k => k !== '.').length, B = goSnel(s.n), ik = s.beurt; B.laad(s.g); B.zaad(zaad * 7919 + 13); B.kans(9); const mis = B.kans(1000) < L.mis * 1000;
  // Past de ander steeds, dan stopt de Wiebel zodra hij voorstaat bij het tellen, of als hij ver achterstaat, ook met alle open plekken erbij. Anders speelt hij door, maar niet eindeloos
  const past = s.rij[3 - ik] > 1, uitgemaakt = () => { const van = P.van(), t = goTel(s.n, s.g, goDood(s, van)), k = ik === 1 ? 1 : -1, v = (t.zwart - t.wit - L.komi) * k, w = (van.reduce((a, b) => a + b, 0) - L.komi) * k; return v > 0 || v < 0 && w < -t.niemand / 2; };
  const D = goDenk(s, { sim: L.sim, doel: L.doel, komi: L.komi, zaad }), P = !L.doel && (s.pas || vol > V * .35) ? past ? goPeil(goPas(s)) : goPeil(s, GOPEIL, zaad) : null; // is alles al verdeeld, wie er ook mag? Dan kan hij passen
  // Niet opletten: ergens bij de andere stenen, zonder te zien wat er te pakken of te redden valt
  const slordig = () => { const l = range(V).filter(i => { const p = B.punt(i); if (!B.mag(p, ik) || B.oog(p, ik) || B.klem(p, ik) || goZet(s, i).fout) return false; const x = i % s.n, y = Math.floor(i / s.n); if (goBuren(s.n, i).some(j => s.g[j] !== '.' && s.g[j] !== GOK[ik] && goGroep(s.n, s.g, j).vrij.length < 2)) return false; return !vol || range(V).some(j => s.g[j] !== '.' && Math.abs(j % s.n - x) + Math.abs(Math.floor(j / s.n) - y) < 3); }); return l.length ? l[B.kans(l.length)] : -1; };
  return {
    stap: ms => { const t = Date.now(); return (!P || P.stap(ms)) && (mis && !P || Date.now() - t >= ms ? mis : D.stap(ms - (Date.now() - t))); },
    // marge: neem liever een zet die iets pakt als die bijna even goed is (voor de tip, want dat is goed te begrijpen)
    zet: marge => { if (P && past && (uitgemaakt() || s.rij[3 - ik] >= GOGEDULD)) return -1; if (P) { const [a, b] = P.elk(); if (!goRest(s, a).length && !goRest(s, b).length && a.every((v, i) => Math.abs(v - b[i]) < GOZEKER)) return -1; } if (mis) { const i = slordig(); if (i >= 0) return i; if (!D.gedaan()) D.stap(20); } const l = D.zetten(), q = marge && l.find(v => v.w > l[0].w - marge && goZet(s, v.i).weg.length); return l.length ? (q || l[0]).i : -1; }
  };
}
// Voor de telling: van wie wordt elke plek, als zwart begint en als wit begint? Het gemiddelde telt, want er is niemand meer aan de beurt
function goPeil(s, sim, zaad) {
  const D = [1, 2].map(b => goDenk(Object.assign({}, s, { beurt: b, pas: 0 }), { sim: sim || 250, peil: 1, zaad: 11 * b + (zaad || 0) })); return { stap: ms => D[0].stap(ms) ? D[1].stap(ms) : false, van: () => { const a = D[0].van(), b = D[1].van(); return a.map((v, i) => (v + b[i]) / 2); }, elk: () => D.map(d => d.van()) };
}
// Welke stenen kunnen niet meer gered worden? Een hele groep telt als dood als de plek meestal van de ander wordt.
// En alleen als de stenen dan ook echt in het gebied van de ander liggen. Bij twijfel blijven ze staan
function goDood(s, van) {
  const n = s.n, weg = {}, gezien = {}; range(n * n).forEach(i => { if (s.g[i] === '.' || gezien[i]) return; const q = goGroep(n, s.g, i), k = s.g[i] === 'x' ? 1 : -1, t = q.st.reduce((a, j) => a + van[j], 0) / q.st.length * k; q.st.forEach(j => { gezien[j] = 1; if (t < -GODOOD) weg[j] = 1; }); });
  for (let k = 0; k < 9; k++) { const l = Object.keys(weg).map(Number), t = goTel(n, s.g, l).van, mis = l.filter(i => t[i] !== (s.g[i] === 'x' ? 2 : 1)); if (!mis.length) return l; mis.forEach(i => goGroep(n, s.g, i).st.forEach(j => { delete weg[j]; })); } return [];
}
