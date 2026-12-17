// ---------- Wiebelavontuur: de spelregels ----------
// Alleen rekenwerk, zonder tekenen of geluid, en zonder echt toeval. Daardoor kan tests/avontuur.mjs bewijzen dat elk level te halen is.
// Een vakje is 1 groot, y loopt omhoog en een stap duurt 1/60 seconde.
const AVH = 13, AVDT = 1 / 60, AVC = c => c.charCodeAt(0), avVast = new Uint8Array(128); [...'#XBKMPQILuG'].forEach(c => { avVast[AVC(c)] = 1; });
const LEEG = AVC('.'), WATER = AVC('~'), KLIM = AVC('V'), TAK = AVC('=');
// Leest een level: elk stuk is 'grond | dingen'. Grond: aantal*hoogte. Dingen: teken x,y, met xN (naast elkaar) of ^N (boven elkaar).
function avLees(stukken) {
  const deel = stukken.map(s => { const streep = s.indexOf('|'), g = streep < 0 ? s : s.slice(0, streep), o = streep < 0 ? '' : s.slice(streep + 1), kol = [].concat(...g.trim().split(/\s+/).map(q => { const [n, h] = q.split('*'); return Array(+n).fill(+h); })); return { kol, o: o.trim().split(/\s+/).filter(Boolean) }; });
  const w = deel.reduce((t, q) => t + q.kol.length, 0), t = new Uint8Array(w * AVH).fill(LEEG); let x0 = 0;
  deel.forEach(q => { q.kol.forEach((h, x) => { for (let y = 0; y < h; y++) t[y * w + x0 + x] = AVC('#'); }); q.o.forEach(s => { const m = /^(.)(\d+),(\d+)(?:x(\d+))?(?:\^(\d+))?$/.exec(s); if (!m) throw new Error('level: ' + s); for (let i = 0; i < +(m[4] || 1); i++) for (let j = 0; j < +(m[5] || 1); j++) { const x = x0 + +m[2] + i, y = +m[3] + j; if (x >= w || y >= AVH) throw new Error('buiten het level: ' + s); const oud = String.fromCharCode(t[y * w + x]); if (!'.~'.includes(oud) && m[1] === 'b') continue; if (!'.~#Xb'.includes(oud)) throw new Error(`${s} staat op ${oud}`); t[y * w + x] = AVC(m[1]); } }); x0 += q.kol.length; });
  return { w, t };
}
const AVDIER = { k: [.4, .7], s: [.42, .75], p: [.4, .7], m: [.38, .6], g: [.42, .7], w: [.42, .7], o: [.4, .9], v: [.45, .5], r: [.48, .6], x: [.25, .9] };
function avMaak(lev, d) {
  const W = { n: 0, d, w: 0, wereld: lev.wereld, t: null, e: [], pl: [], sch: [], it: [], zone: [], deur: {}, eik: 0, eiken: [], bes: 0, klaar: 0, verloren: 0, levens: [99, 5, 3][d], poging: 0, ev: [], baas: -1, r: 7 + d, wacht: 1, mast: [], harten: 0 }; // wacht: de dieren beginnen pas als je iets doet
  const hoofd = avLees(lev.stuk), kamers = (lev.kamer || []).map(k => avLees(k)), al = [hoofd].concat(kamers); W.w = al.reduce((t, q) => t + q.w, 0) + al.length - 1; W.t = new Uint8Array(W.w * AVH).fill(AVC('X')); let x0 = 0;
  al.forEach(q => { for (let y = 0; y < AVH; y++) for (let x = 0; x < q.w; x++) W.t[y * W.w + x0 + x] = q.t[y * q.w + x]; W.zone.push([x0, x0 + q.w]); x0 += q.w + 1; });
  const snel = [.7, 1, 1.25][d]; let s = [2.5, 3];
  for (let x = 0; x < W.w; x++) for (let y = 0; y < AVH; y++) {
    const i = y * W.w + x, c = String.fromCharCode(W.t[i]); let weg = true;
    if (AVDIER[c]) { const e = { k: c, x: x + .5, y, x0: x + .5, y0: y, vx: 0, vy: 0, s: 0, t: 0, d: 0, w: AVDIER[c][0], h: AVDIER[c][1], z: snel }; if (c === 'k' || c === 's' || c === 'p') e.vx = -1.5 * snel; if (c === 'r') e.vx = -2.8 * snel; if (c === 'w' || c === 'v' || c === 'x') e.y = y + .1; if (c === 'o') { e.y = y - 1; e.t = x * 17 % 90; } W.e.push(e); }
    else if (c === 'Z') { W.baas = W.e.length; W.e.push({ k: 'Z', x: x + .5, y, x0: x + .5, y0: y, vx: 0, vy: 0, s: 0, t: 0, d: 0, w: .95, h: 1.7, z: snel, hp: 3 + (d === 2 ? 1 : 0), i: 0 }); }
    else if (c === '>' || c === '|' || c === '_') W.pl.push({ k: c, x: x + .5, y: y + 1, x0: x + .5, y0: y + 1, w: c === '_' ? 1 : 1.3, t: 0, vy: 0, f: x % 7 });
    else if (c === 'S') s = [x + .5, y]; else weg = false;
    if (c === 'E') W.eiken.push(i); if (c >= '1' && c <= '9') (W.deur[c] = W.deur[c] || []).push([x, y]);
    if (c === 'C' || c === 'F') W.mast.push([x + .5, y, c]); if (weg) W.t[i] = LEEG;
  }
  // Waar is het nat? Ook achter bessen, doorns en dieren die in het water zitten.
  const nat = W.nat = new Uint8Array(W.t.length), boven = W.w; for (let i = 0; i < nat.length; i++) nat[i] = W.t[i] === WATER ? 1 : 0;
  for (let k = 0, wijzig = true; wijzig && k < 12; k++) { wijzig = false; for (let i = 1; i < nat.length - 1; i++) if (!nat[i] && !avVast[W.t[i]] && (nat[i - 1] && (nat[i + 1] || avVast[W.t[i + 1]] || W.t[i] !== LEEG) || nat[i + 1] && (avVast[W.t[i - 1]] || W.t[i] !== LEEG)) && (nat[i + boven] || i + 2 * boven < nat.length && nat[i + 2 * boven] || (nat[i - 1] && !nat[i - 1 + boven]) || (nat[i + 1] && !nat[i + 1 + boven]))) { nat[i] = 1; wijzig = true; if (W.t[i] === LEEG) W.t[i] = WATER; } }
  W.cp = s; W.p = avSpeler(W, s); return W;
}
const avSpeler = (W, s) => ({ x: s[0], y: s[1], vx: 0, vy: 0, gr: 0, op: -1, groot: 0, pw: '', inv: 60, ster: 0, kl: 0, jh: 0, jb: 0, coy: 0, dub: 0, vrij: 0, ren: 0, dir: 1, hart: [5, 4, 3][W.d], dood: 0, gooi: 0, wat: 0, deur: 0, veilig: s.slice() });
function avKopie(W) { const q = o => Object.assign({}, o), V = Object.assign({}, W); V.t = W.t.slice(); V.e = W.e.map(q); V.pl = W.pl.map(q); V.sch = W.sch.map(q); V.it = W.it.map(q); V.p = q(W.p); V.p.veilig = W.p.veilig.slice(); V.ev = []; return V; }
const avT = (W, x, y) => x < 0 || x >= W.w ? 88 : y < 0 || y >= AVH ? LEEG : W.t[y * W.w + x], avMuur = (W, x, y) => avVast[avT(W, Math.floor(x), Math.floor(y))];
const avNat = (W, x, y) => { const X = Math.floor(x), Y = Math.floor(y); return X >= 0 && X < W.w && Y >= 0 && Y < AVH && W.nat[Y * W.w + X] === 1; };
const avTij = W => { W.r = (W.r * 16807) % 2147483647; return W.r / 2147483647; };
function avRaak(W, x) { // de speler wordt geraakt
  const p = W.p; if (p.inv || p.ster || p.dood || W.klaar) return; p.inv = 96; p.vx = p.x < x ? -5 : 5; p.vy = 7; p.vrij = 1; W.ev.push(['au', p.x, p.y]);
  if (p.pw) p.pw = ''; else if (p.groot) p.groot = 0; else if (--p.hart <= 0) { p.dood = 70; p.vy = 12; p.weer = 1; }
}
function avTerug(W) { // opnieuw vanaf de laatste lantaarn
  const p = W.p; W.poging++; if (p.weer || p.hart <= 0) { if (W.d && --W.levens <= 0) { W.verloren = 1; return; } const n = avSpeler(W, W.cp); W.p = n; } else { const n = avSpeler(W, W.d === 0 ? p.veilig : W.cp); n.hart = p.hart; n.groot = p.groot; n.pw = p.pw; W.p = n; }
  W.wacht = 1; const x = W.p.x; W.e.forEach(e => { if (e.d || e.k === 'Z' || Math.min(Math.abs(e.x - x), Math.abs(e.x0 - x)) > 9) return; e.x = Math.abs(e.x0 - x) < 2 && !'mwov'.includes(e.k) ? x + (e.x0 < x ? -3 : 3) : e.x0; if (avMuur(W, e.x, e.y0 + .1) || !avMuur(W, e.x, e.y0 - .3) && 'ksprg'.includes(e.k)) e.x = e.x0; e.y = e.k === 'o' ? e.y0 - 1 : 'wvx'.includes(e.k) ? e.y0 + .1 : e.y0; e.vy = e.s = 0; e.t = e.k === 'o' ? Math.floor(e.x0) * 17 % 90 : 0; if ('ksp'.includes(e.k)) e.vx = (e.x < x ? -1.5 : 1.5) * e.z; if (e.k === 'r') e.vx = (e.x < x ? -2.8 : 2.8) * e.z; });
  W.sch = []; if (W.baas >= 0 && W.e[W.baas].s !== 9) { const b = W.e[W.baas]; b.x = b.x0; b.y = b.y0; b.vx = b.vy = 0; b.s = 0; b.t = 0; b.hp = Math.max(b.hp, 2); }
}
function avBots(W, x, y) { // met het hoofd tegen een vakje
  const i = y * W.w + x, c = String.fromCharCode(W.t[i]), p = W.p, u = () => { W.t[i] = AVC('u'); };
  W.e.forEach(e => { if (!e.d && e.k !== 'Z' && Math.abs(e.x - x - .5) < .9 && Math.abs(e.y - y - 1) < .3) avWeg(W, e); });
  if (c === 'K') { u(); W.bes++; W.ev.push(['bes', x + .5, y + 1.4, 1]); } else if (c === 'H') { u(); W.bes += 3; W.ev.push(['bes', x + .5, y + 1.4, 3]); }
  else if (c === 'M') { const m = W.t0 = W.t0 || {}; W.t0 = Object.assign({}, m); W.t0[i] = (m[i] || 0) + 1; if (W.t0[i] >= 6) u(); W.bes++; W.ev.push(['bes', x + .5, y + 1.4, 1]); }
  else if (c === 'P' || c === 'Q' || c === 'I' || c === 'L') { u(); W.it.push({ k: c === 'P' ? (p.groot ? 'D' : 'P') : c, x: x + .5, y: y + 1, n: 0 }); W.ev.push(['uit', x + .5, y + 1]); }
  else if (c === 'B' && p.groot) { W.t[i] = LEEG; W.ev.push(['stuk', x + .5, y + .5]); } else W.ev.push(['bonk', x + .5, y]);
}
function avWeg(W, e) { e.d = 1; e.t = 0; W.ev.push(['plof', e.x, e.y + .4]); }
function avHoog(W, p) { if (!p.groot) return .86; const y = Math.floor(p.y + 1.45); if (y > Math.floor(p.y + .84) && (avMuur(W, p.x - .34, y) || avMuur(W, p.x + .34, y))) return .86; return 1.45; }
// Een dier of schot beweegt met zwaartekracht. Geeft 1 bij een muur.
function avLoop(W, e, rand) {
  let muur = 0; const nx = e.x + e.vx * AVDT, q = nx + Math.sign(e.vx) * e.w; if (e.vx && (avMuur(W, q, e.y + .1) || avMuur(W, q, e.y + Math.min(.8, e.h - .1)))) muur = 1; else if (rand && e.op && e.vx && !avMuur(W, q, e.y - .3) && avT(W, Math.floor(q), Math.floor(e.y - .3)) !== TAK) muur = 1; else e.x = nx;
  e.vy = Math.max(-16, e.vy - 40 * AVDT); const ny = e.y + e.vy * AVDT, r = Math.floor(ny), c = avT(W, Math.floor(e.x), r); e.op = 0; if (e.vy <= 0 && (avVast[c] || (c === TAK && e.y >= r + .98))) { e.y = r + 1; e.vy = 0; e.op = 1; } else e.y = ny; return muur;
}
function avStap(W, k) {
  W.n++; let p = W.p; if (W.klaar || W.verloren) return;
  if (p.dood) { p.vy -= 30 * AVDT; p.y += p.vy * AVDT; if (--p.dood === 0) avTerug(W); return; }
  if (W.wacht && k) { W.wacht = 0; p.inv = Math.max(p.inv, 90); } const oy0 = p.y; p.op2 = p.op; if (Math.floor(W.bes / 25) > W.harten && p.hart < [5, 4, 3][W.d]) { W.harten = Math.floor(W.bes / 25); if (p.hart < [5, 4, 3][W.d]) { p.hart++; W.ev.push(['hartje', p.x, p.y + 1]); } } // elke 25 bessen: een hart terug
  // platen die bewegen
  for (let i = 0; i < W.pl.length; i++) {
    const q = W.pl[i], ox = q.x, oy = q.y, t = W.n * AVDT; if (q.k === '>') q.x = q.x0 + 2.6 * Math.sin(t * 1.25 + q.f); else if (q.k === '|') q.y = q.y0 + 2.2 * Math.sin(t * 1.2 + q.f); else if (q.t) { q.t++; if (q.t > 34) { q.vy -= 26 * AVDT; q.y += q.vy * AVDT; } if (q.t > 200) { q.t = 0; q.vy = 0; q.y = q.y0; } }
    if (p.op === i) { if (q.k === '_' && !q.t) { q.t = 1; W.ev.push(['kraak', q.x, q.y]); } const nx = p.x + q.x - ox; if (!avMuur(W, nx + Math.sign(q.x - ox) * .34, p.y + .3)) p.x = nx; p.y = q.y; if (q.k === '_' && q.t > 60) p.op = -1; }
    q.oy = oy;
  }
  const half = p.groot ? .38 : .34, ri = (k & 2 ? 1 : 0) - (k & 1 ? 1 : 0), spring = k & 4, nieuw = spring && !p.jh; p.jh = spring ? 1 : 0; if (ri) p.dir = ri;
  const wat = avNat(W, p.x, p.y + .45); if (wat !== !!p.wat) W.ev.push(['plons', p.x, p.y + .5]); p.wat = wat ? 1 : 0;
  p.ren = ri && ri * p.vx > 0 && !wat ? Math.min(60, p.ren + 1) : ri ? 0 : Math.max(0, p.ren - 4);
  const glad = W.wereld === 3 && p.gr && !wat, mx = (wat ? 3.8 : p.ren > 26 ? 7.6 : 5.2), acc = glad ? 9 : p.gr ? 30 : 20; const v0 = Math.abs(p.vx); if (ri) { p.vx += ri * acc * (ri * p.vx < 0 && !glad ? 1.8 : 1) * AVDT; } else { const r = (glad ? 3 : p.gr ? 28 : 8) * AVDT; p.vx = Math.abs(p.vx) < r ? 0 : p.vx - Math.sign(p.vx) * r; } if (Math.abs(p.vx) > mx) p.vx = Math.sign(p.vx) * Math.max(mx, Math.min(Math.abs(p.vx), v0 - 20 * AVDT));
  p.jb = nieuw ? 7 : Math.max(0, p.jb - 1); p.coy = p.gr ? 6 : Math.max(0, p.coy - 1);
  const aan = avT(W, Math.floor(p.x), Math.floor(p.y + .45)) === KLIM, was = p.kl; p.kl = aan && (spring ? p.vy <= 5 || was : was) ? 1 : 0;
  if (p.kl) { p.vy = spring ? 4.8 : -1.8; p.dub = 0; if (!ri) p.vx *= .7; else p.vx = Math.max(-3, Math.min(3, p.vx)); if (nieuw && ri) { p.vy = 13; p.kl = 0; p.vrij = 0; } }
  else {
    if (was && spring) { p.vy = 12; p.vrij = 1; }
    if (p.jb && p.coy && !wat) { p.vy = Math.abs(p.vx) > 6 ? 18.7 : 18; p.jb = p.coy = 0; p.gr = 0; p.op = -1; p.vrij = 0; W.ev.push(['hup', p.x, p.y]); }
    else if (wat && nieuw) { p.vy = avNat(W, p.x, p.y + 1.1) ? 6.4 : 14.5; p.vrij = p.vy > 10 ? 1 : 0; W.ev.push(['zwem', p.x, p.y]); }
    else if (nieuw && p.pw === 'veer' && !p.dub && !p.gr) { p.dub = 1; p.jb = 0; p.vy = 14.5; p.vrij = 0; W.ev.push(['hup', p.x, p.y]); }
    p.vy -= (wat ? 12 : p.vy > 0 ? (spring || p.vrij ? 38 : 84) : 44) * AVDT; if (p.vy <= 0) p.vrij = 0; p.vy = Math.max(wat ? -3 : p.pw === 'veer' && spring ? -3.4 : -17, p.vy);
  }
  // opzij
  const zn = W.zone.find(z => p.x >= z[0] && p.x < z[1]) || W.zone[0]; let nx = Math.max(zn[0] + half, Math.min(zn[1] - half, p.x + p.vx * AVDT)); if (p.vx) { const q = nx + Math.sign(p.vx) * half, c = Math.floor(q); if (avMuur(W, q, p.y + .04) || avMuur(W, q, p.y + .82)) { nx = p.vx > 0 ? c - half - .001 : c + 1 + half + .001; p.vx = 0; p.ren = 0; } } p.x = nx;
  // omhoog en omlaag
  const h = avHoog(W, p); let ny = p.y + p.vy * AVDT; const a = Math.floor(p.x - half + .05), b = Math.floor(p.x + half - .05), los = p.gr; p.gr = 0;
  if (p.vy > 0) { const r = Math.floor(ny + h); let best = -1, bd = 9; for (let c = a; c <= b; c++) { const t = avT(W, c, r); if (avVast[t] || (t === 72 && p.y + h <= r + .06)) { const z = Math.abs(c + .5 - p.x); if (z < bd) { bd = z; best = c; } } } if (best >= 0 && p.y + h <= r + .4) { ny = r - h - .001; p.vy = -1; p.vrij = 0; avBots(W, best, r); p.kl = 0; } p.op = -1; }
  else {
    const r = Math.floor(ny); for (let c = a; c <= b; c++) { const t = avT(W, c, r); if (avVast[t] || (t === TAK && p.y >= r + .98)) { ny = r + 1; p.gr = 1; } else if (t === 74 && p.y >= r + .55 && ny < r + .62) { p.vy = 23.5; p.vrij = 1; p.dub = 0; ny = p.y; W.ev.push(['veer', c + .5, r]); break; } }
    if (p.vy <= 0 && !p.gr) { p.op = -1; for (let i = 0; i < W.pl.length; i++) { const q = W.pl[i]; if (q.k === '_' && q.t > 60) continue; if (Math.abs(q.x - p.x) < q.w + .25 && p.y >= Math.min(q.oy, q.y) - .12 && ny <= q.y + .03) { ny = q.y; p.gr = 1; p.op = i; } } } else if (p.gr) p.op = -1;
    if (p.gr) { if (!los && p.vy < -9) W.ev.push(['land', p.x, ny]); p.vy = 0; p.dub = 0; p.kl = 0; }
  }
  p.y = ny; if (p.gr && p.op < 0 && W.n % 8 === 0 && avMuur(W, p.x - 1, p.y - .5) && avMuur(W, p.x + 1, p.y - .5) && ![-1, 0, 1].some(d => avT(W, Math.floor(p.x) + d, Math.floor(p.y)) === 94)) { p.veilig[0] = p.x; p.veilig[1] = p.y; }
  if (p.inv) p.inv--; if (p.ster) p.ster--; if (p.gooi) p.gooi--; if (p.deur) p.deur--;
  if (p.y < -1.2) { if (W.d && --p.hart <= 0) p.weer = 1; p.dood = 40; p.vy = 0; W.ev.push(['val', p.x, 0]); return; }
  // Een lantaarn of lampion telt ook als je eroverheen springt
  for (const [x, y, c] of W.mast) { if (Math.abs(p.x - x) > .9 || p.y < y - .6) continue; if (c === 'F') { W.klaar = 1; W.ev.push(['klaar', x, y]); return; } if (W.cp[0] !== x) { W.cp = [x, y]; W.ev.push(['lamp', x, y]); if (p.hart < [5, 4, 3][W.d]) p.hart++; } }
  // wat raken we aan?
  for (let y = Math.max(0, Math.floor(p.y)); y <= Math.min(AVH - 1, Math.floor(p.y + h - .05)); y++) for (let x = Math.max(0, Math.floor(p.x - half)); x <= Math.min(W.w - 1, Math.floor(p.x + half)); x++) {
    const i = y * W.w + x, c = W.t[i]; if (c === LEEG || c === WATER || avVast[c]) continue;
    if (c === 98) { W.t[i] = W.nat[i] ? WATER : LEEG; W.bes++; W.ev.push(['bes', x + .5, y + .5, 1]); } else if (c === 69) { W.t[i] = W.nat[i] ? WATER : LEEG; W.eik |= 1 << W.eiken.indexOf(i); W.ev.push(['eik', x + .5, y + .5]); }
    else if (c === 94 && p.y < y + .5 && Math.abs(p.x - x - .5) < .72) avRaak(W, x + .5 + (p.vx > 0 ? .01 : -.01));
    else if (c >= 49 && c <= 57 && (k & 8) && p.gr && !p.deur && Math.abs(p.x - x - .5) < .75) { const q = W.deur[String.fromCharCode(c)], z = q && q.find(a => a[0] !== x || a[1] !== y); if (z) { p.x = z[0] + .5; p.y = z[1]; p.vx = p.vy = 0; p.deur = 45; p.op = -1; W.ev.push(['deur', p.x, p.y]); return; } }
  }
  // spullen uit knoppen
  W.it = W.it.filter(q => { q.n++; if (q.n < 16 || Math.abs(q.x - p.x) > .8 || q.y > p.y + h || q.y + .7 < p.y) return true; if (q.k === 'P') { if (p.groot) p.hart = Math.max(p.hart, Math.min([5, 4, 3][W.d], p.hart + 1)); p.groot = 1; } else if (q.k === 'D') { p.groot = 1; p.pw = 'den'; } else if (q.k === 'Q') { p.groot = 1; p.pw = 'veer'; } else if (q.k === 'I') p.ster = 600; else p.hart = Math.min([5, 4, 3][W.d] + 1, p.hart + 1); W.ev.push(['kracht', q.x, q.y, q.k]); return false; });
  if ((k & 16) && p.pw === 'den' && !p.gooi && W.sch.filter(s => s.k === 'd').length < 3) { p.gooi = 18; W.sch.push({ k: 'd', x: p.x + p.dir * .5, y: p.y + .6, vx: p.dir * 11, vy: 1, w: .2, h: .4, n: 0 }); W.ev.push(['gooi', p.x, p.y]); }
  W.sch = W.sch.filter(s => {
    if (++s.n > 150 || s.y < -1) return false; if (s.k === 'f') { s.x += s.vx * AVDT; s.y += s.vy * AVDT; if (s.zw) s.vy -= 16 * AVDT; if (avMuur(W, s.x, s.y + .2)) { W.ev.push(['stof', s.x, s.y]); return false; } } else { const v = s.vy; if (avLoop(W, s)) { W.ev.push(['stof', s.x, s.y]); return false; } if (s.op) s.vy = Math.min(9, Math.max(6, -v * .7)); }
    if (s.k === 'd') { for (const e of W.e) if (!e.d && Math.abs(e.x - s.x) < e.w + .25 && s.y < e.y + e.h && s.y + .4 > e.y) { if (e.k === 'Z') { if (e.s !== 9 && !e.i) { e.klap = (e.klap || 0) + 1; if (e.klap % 4 === 0) avBaasAu(W, e); } } else if (e.k !== 'o' || e.s === 1) avWeg(W, e); else continue; return false; } }
    else if (Math.abs(s.x - p.x) < half + .25 && s.y < p.y + h && s.y + .4 > p.y) { avRaak(W, s.x); return false; } return true;
  });
  // dieren
  if (!W.wacht) for (const e of W.e) {
    if (e.d) { e.t++; continue; } if (Math.abs(e.x - p.x) > 17 && !(e.k === 'p' && e.s === 2)) continue; if (e.k === 'Z') { avBaas(W, e); } else avDier(W, e); if (e.d) continue;
    if (e.y < -2) { e.d = 1; e.t = 99; continue; } if (e.k === 'Z' && e.s === 9) continue; if (e.k === 'o' && e.s !== 1) continue;
    if (Math.abs(e.x - p.x) < e.w + half - .06 && p.y < e.y + e.h && p.y + h > e.y + .08) {
      if (p.ster && e.k !== 'Z') { avWeg(W, e); continue; } const op = p.vy < (e.vy > 0 ? e.vy : 0) && oy0 > e.y + e.h * .4 && !wat;
      if (e.k === 'Z') { if (op) { p.vy = spring ? 16 : 12; p.vrij = 1; p.dub = 0; if (!e.i) avBaasAu(W, e); } else if (!e.i) avRaak(W, e.x); continue; }
      if (op && 'swx'.indexOf(e.k) < 0) { p.vy = spring ? 16 : 9.5; p.vrij = spring ? 0 : 1; p.dub = 0; if (e.k === 'p') { if (e.s === 0 || e.s === 2) { e.s = 1; e.t = 0; e.vx = 0; W.ev.push(['rol', e.x, e.y]); } else { e.s = 2; e.t = 0; e.vx = p.x < e.x ? 9 : -9; W.ev.push(['rol', e.x, e.y]); } } else avWeg(W, e); continue; }
      if (e.k === 'p' && e.s === 1) { e.s = 2; e.t = 0; e.vx = p.x < e.x ? 9 : -9; W.ev.push(['rol', e.x, e.y]); continue; } if (e.k === 'p' && e.s === 2 && e.t < 16) continue; avRaak(W, e.x);
    }
  }
}
function avDier(W, e) {
  const p = W.p, t = ++e.t, dx = p.x - e.x;
  if (e.k === 'k' || e.k === 's' || e.k === 'r') { if (avLoop(W, e, 1)) e.vx = -e.vx; }
  else if (e.k === 'p') { if (e.s === 0) { if (avLoop(W, e, 1)) e.vx = -e.vx; } else if (e.s === 1) { avLoop(W, e); if (t > 420) { e.s = 0; e.vx = -1.5 * e.z; } } else { if (avLoop(W, e)) e.vx = -e.vx; for (const a of W.e) if (a !== e && !a.d && a.k !== 'Z' && Math.abs(a.x - e.x) < a.w + e.w && Math.abs(a.y - e.y) < .8 && !(a.k === 'o' && a.s !== 1)) avWeg(W, a); if (t > 600) avWeg(W, e); } }
  else if (e.k === 'm') { const a = t * AVDT * 1.5 * e.z; e.vx = Math.cos(a); e.x = e.x0 + 2.4 * Math.sin(a); e.y = e.y0 + .55 * Math.sin(a * 2.3); }
  else if (e.k === 'g') { if (e.op && t > 95 / e.z) { e.t = 0; e.vy = 12.5; e.vx = Math.sign(dx || -1) * 2.6; e.op = 0; } if (avLoop(W, e)) e.vx = -e.vx; if (e.op) e.vx = 0; }
  else if (e.k === 'w') { e.y = e.y0 - 1.7 + 1.8 * Math.cos(t * AVDT * 1.5 * e.z); }
  else if (e.k === 'o') { const c = t % Math.round(190 / Math.sqrt(e.z)); if (c === 0) e.s = 0; if (e.s === 0 && c > 95 && Math.abs(dx) > 1.15) { e.s = 1; } if (c < 90) e.s = 0; e.y += ((e.s ? e.y0 : e.y0 - 1) - e.y) * .16; }
  else if (e.k === 'v') { if (e.s === 0) { if (Math.abs(dx) < 5.5 && p.y < e.y + 1) { e.s = 1; e.t = 0; e.vx = Math.sign(dx || 1) * 3 * e.z; } } else { e.x += e.vx * AVDT; e.y = Math.max(.3, e.y0 - 2.4 + 2.5 * Math.cos(Math.min(t * AVDT * 2.1, 60))); if (t > 700) e.d = 1; } }
  else if (e.k === 'x') { if (e.s === 0) { if (Math.abs(dx) < 1.5 && p.y < e.y) { e.s = 1; e.t = 0; } } else if (t > 26) { e.vy -= 34 * AVDT; e.y += e.vy * AVDT; if (avMuur(W, e.x, e.y)) { e.d = 1; e.t = 0; W.ev.push(['stof', e.x, e.y]); } } }
}
function avBaasAu(W, b) { b.hp--; b.i = 110; b.t = 0; b.klap = 0; W.ev.push(['baas', b.x, b.y + 1]); if (b.hp <= 0) { b.s = 9; b.i = 0; b.vx = 0; W.sch = []; for (let i = 0; i < W.t.length; i++) if (W.t[i] === AVC('G')) W.t[i] = LEEG; W.ev.push(['vriend', b.x, b.y + 1]); } else b.s = b.vlieg ? 5 : 0; }
// De grote dieren. 0 Brombeer loopt en springt, 1 Mollenkoning graaft, 2 Knipkrab stormt, 3 Sneeuwuil en 4 Bromwolk vliegen.
function avBaas(W, b) {
  const p = W.p, w = W.wereld, dx = p.x - b.x, kwaad = 1 + (3 - Math.min(3, b.hp)) * .22; if (b.i) b.i--; b.t++;
  if (b.s === 9) { b.vx = 0; if (w < 3) avLoop(W, b); else if (b.y > b.y0) b.y = Math.max(b.y0, b.y - .04); return; } if (Math.abs(b.x0 - p.x) > 13) { b.t = 0; return; }
  const gooi = (vx, vy, zw) => { W.sch.push({ k: 'f', x: b.x, y: b.y + 1, vx, vy, zw, w: .2, h: .4, n: 0 }); W.ev.push(['gooi', b.x, b.y + 1]); };
  if (w === 0) { if (b.s === 0) { b.vx = Math.sign(dx) * 1.8 * b.z * kwaad; if (b.i) b.vx = 0; if (b.t > 110 / b.z) { b.s = 1; b.t = 0; b.vx = 0; } } else if (b.s === 1) { if (b.t === 30) { b.vy = 14; b.vx = Math.max(-4, Math.min(4, dx * 1.2)); b.op = 0; } if (b.t > 34 && b.op) { b.s = 0; b.t = 0; W.ev.push(['land', b.x, b.y]); } } if (avLoop(W, b)) b.vx = 0; }
  else if (w === 1) { if (b.s === 0) { b.vx = 0; if (b.t === 40 && !b.i) { gooi(Math.sign(dx) * 4.5, 8, 1); if (b.hp < 3) gooi(Math.sign(dx) * 7, 8, 1); } if (b.t > 130 / b.z) { b.s = 1; b.t = 0; } avLoop(W, b); } else if (b.s === 1) { b.i = Math.max(b.i, 2); b.y = b.y0 - Math.min(2, b.t * .05); if (b.t === 45) b.x = Math.max(b.x0 - 6, Math.min(b.x0 + 4, p.x + (p.vx > 0 ? -2.6 : 2.6))); if (b.t > 100) { b.s = 2; b.t = 0; } } else { b.i = Math.max(b.i, b.t < 12 ? 2 : b.i); b.y = b.y0 - 2 + Math.min(2, b.t * .16); if (b.t > 14) { b.y = b.y0; b.vy = 0; b.s = 0; b.t = 0; W.ev.push(['land', b.x, b.y]); } } }
  else if (w === 2) { if (b.s === 0) { b.vx = 0; if (b.t > 60 / b.z) { b.s = 1; b.t = 0; b.vx = Math.sign(dx) * 6 * b.z * kwaad; } if (b.i > 20) b.t = 0; } if (avLoop(W, b) && b.s === 1) { b.s = 2; b.t = 0; b.vx = 0; W.ev.push(['land', b.x, b.y]); } if (b.s === 1 && b.t > 150) { b.s = 0; b.t = 0; } if (b.s === 2 && b.t > 95) { b.s = 0; b.t = 0; } }
  else { b.vlieg = 1; const top = b.y0 + 4.6; if (b.s === 0 || b.s === 5) { const doel = Math.max(b.x0 - 7, Math.min(b.x0 + 4, p.x + (w === 4 ? 2.5 * Math.sin(b.t * .03) : 0))); b.x += Math.max(-3.4, Math.min(3.4, (doel - b.x) * 1.6)) * b.z * AVDT; b.y += (top - b.y) * .05; if (w === 4 && b.t % 70 === 45 && !b.i) gooi((avTij(W) - .5) * 4, -2, 1); if (b.t > (w === 4 ? 230 : 130) / b.z && Math.abs(b.y - top) < .4) { b.s = 1; b.t = 0; } } else if (b.s === 1) { if (b.t > 26) { b.y = Math.max(b.y0, b.y - 9 * b.z * AVDT); if (b.y === b.y0) { b.s = 2; b.t = 0; W.ev.push(['land', b.x, b.y]); } } } else if (b.t > 100 / kwaad) { b.s = 0; b.t = 0; } }
}
