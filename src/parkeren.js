// ---------- Uitparkeren: Wiebel moet met de auto van een volle parkeerplaats af ----------
// Alle auto's zijn van boven getekend en rijden naar rechts: 200 bij 100, of 300 bij 100 voor een lange
const PKWIEL = (l, k) => [24, l * 100 - 54].concat(l > 2 ? [l * 100 - 96] : []).map(x => R(x, 7, 32, 12, k || K, 5) + R(x, 81, 32, 12, k || K, 5)).join('');
const PKLAMP = l => R(l * 100 - 17, 20, 9, 14, '#fff1a8', 4) + R(l * 100 - 17, 66, 9, 14, '#fff1a8', 4) + R(8, 20, 6, 13, '#a82a22', 3) + R(8, 67, 6, 13, '#a82a22', 3);
const PKRUIT = (x, w, u) => P(`M${x} 24 Q${x + w + u} 50 ${x} 76 L${x - w} 70 Q${x - w + u} 50 ${x - w} 30Z`, '#d6f1f7');
const PKLIJF = (l, f) => PKWIEL(l) + R(8, 13, l * 100 - 16, 74, f, 22) + PKLAMP(l);
const PKAUTO = (f, dak) => PKLIJF(2, f) + R(44, 21, 96, 58, dak, 16) + PKRUIT(142, 20, 12) + P('M44 28 L58 32 V68 L44 72 Q36 50 44 28Z', '#d6f1f7') + line('M72 24 H112 M72 76 H112', 5, '#d6f1f7');
const PKBAK = (l, f, bak, wat) => PKWIEL(l) + R(l * 100 - 76, 15, 68, 70, f, 18) + PKLAMP(l) + PKRUIT(l * 100 - 26, 18, 8) + R(8, 11, l * 100 - 86, 78, bak, 7) + (wat || '');
const PKLANG = {
  bus: () => PKLIJF(3, '#e0783a') + R(24, 20, 228, 60, '#f7b26a', 12) + [44, 92, 140].map(x => R(x, 34, 32, 32, '#d6f1f7', 7)).join('') + R(190, 38, 40, 24, '#e0783a', 6) + PKRUIT(278, 16, 8),
  fruit: () => PKBAK(3, '#4a9fbe', '#fff6e0', line('M22 24 H206 M22 76 H206', 4, '#aee0ec') + at(PIC2.aardbei, 26, 24, .52) + at(PIC2.banaan, 86, 24, .52) + at(PIC.appel || PIC2.kersen, 146, 24, .52)),
  brand: () => PKBAK(3, '#d8382c', '#e6483d', line('M20 34 H204 M20 66 H204', 6, '#fff') + line([34, 58, 82, 106, 130, 154, 178].map(x => `M${x} 34 V66`).join(''), 5, '#fff') + C(204, 50, 9, '#4aa3ff')),
  hooi: () => PKWIEL(3) + R(8, 14, 178, 72, '#a3683f', 6) + [[18, 0], [72, 1], [126, 0]].map(q => R(q[0], 21, 50, 58, q[1] ? '#e9b949' : '#f2cc62', 9) + line(`M${q[0] + 9} 36 H${q[0] + 41} M${q[0] + 9} 50 H${q[0] + 41} M${q[0] + 9} 64 H${q[0] + 41}`, 3, '#c9922f')).join('') + line('M186 50 H206', 8, K) + R(200, 26, 92, 48, '#4c8a2e', 12) + R(204, 8, 36, 20, K, 7) + R(204, 72, 36, 20, K, 7) + R(262, 14, 22, 14, K, 5) + R(262, 72, 22, 14, K, 5) + R(210, 32, 34, 36, '#8bc34a', 7) + C(262, 50, 5, K)
};
const PKKORT = {
  rood: () => PKAUTO('#e6483d', '#f28a7e'), blauw: () => PKAUTO('#3f7fd0', '#86b4ea'), groen: () => PKAUTO('#4c9a3c', '#9ccc7a'), paars: () => PKAUTO('#8e4a9c', '#c79ad0'),
  ijs: () => PKLIJF(2, '#ffb3cf') + R(20, 21, 116, 58, '#fff6e0', 10) + at(PIC.ijs, 50, 21, .58) + PKRUIT(168, 20, 10),
  klus: () => PKBAK(2, '#2f9a96', '#8a5a35', R(18, 20, 92, 60, '#a3734a', 4) + R(24, 26, 36, 22, '#e0a35a', 3) + R(66, 26, 38, 48, '#c98a4b', 3) + C(42, 63, 11, '#6cab3f') + C(42, 63, 5, '#8bc34a')),
  kever: () => PKWIEL(2) + E(100, 50, 92, 40, '#e6483d') + P('M150 18 Q196 26 192 50 Q196 74 150 82Z', K) + line('M10 50 H150', 4, K) + [[44, 32], [44, 68], [84, 26], [84, 74], [116, 38], [116, 62]].map(q => C(q[0], q[1], 8, K)).join('') + C(172, 34, 8, '#fff1a8') + C(172, 66, 8, '#fff1a8')
};
const PKK = Object.keys(PKKORT), PKL = Object.keys(PKLANG);
// De auto van Wiebel heeft geen dak: zo zie je wie er rijdt
const pkWiebel = () => PKLIJF(2, '#ffd24a') + R(28, 23, 124, 54, '#7a4526', 18) + R(36, 28, 24, 44, '#a3683f', 9) + line('M28 50 H8 M160 50 H178', 9, '#fff') + PKRUIT(156, 9, 10) + at(wiebel(S.me.k, S.me), 57, 3, .36) + `<ellipse cx="136" cy="54" rx="6" ry="17" fill="none" stroke="${K}" stroke-width="5"/>`;
// De vijf plekken: naam, grond, rand, en wat er vaststaat
const PKPLEK = [['Bij het bos', '#b4bfbb', '#5f9a3a', () => PIC.boom], ['Bij het strand', '#ead6a2', '#4fa9c4', () => PIC2.palmboom], ['Bij de boerderij', '#d3b48c', '#b0573a', () => PIC2.zonnebloem], ['Bij de kermis', '#d8c6e6', '#a8418a', () => PIC2.tent], ['In de sneeuw', '#d9e6ee', '#7fa6c4', () => PIC2.sneeuwpop]], PKFASE = 12;
const pkDefs = () => `<svg style="position:absolute;width:0;height:0" aria-hidden="true">${PKK.map(k => `<symbol id="pk${k}" viewBox="0 0 200 100">${PKKORT[k]()}</symbol>`).join('') + PKL.map(k => `<symbol id="pk${k}" viewBox="0 0 300 100">${PKLANG[k]()}</symbol>`).join('')}<symbol id="pkW" viewBox="0 0 200 100">${pkWiebel()}</symbol></svg>`;
// Welke auto het is staat vast per puzzel (b.k). Naast een auto staat nooit dezelfde, als dat kan
function pkSoorten(b, p) {
  const v = pkVol(b, p), n = b.n, k = ['W']; for (let i = 1; i < b.a.length; i++) { const q = b.a[i], l = q.l > 2 ? PKL : PKK, naast = {}, w = b.a.slice(1, i).filter(x => x.l === q.l).length + b.a[0].b * 3 + b.a.length; v.forEach((a, c) => { if (a === i + 1) [c % n ? c - 1 : c, c % n < n - 1 ? c + 1 : c, c - n, c + n].forEach(d => { const j = v[d]; if (j && j < i + 1) naast[k[j - 1]] = 1; }); }); const o = range(l.length).map(x => l[(w + x) % l.length]); k.push(o.find(x => !naast[x]) || o[0]); }
  return k;
}
const pkUse = (b, i, x, y) => { const q = b.a[i], w = q.l * 100, om = i && (i + q.b) % 2, u = t => `<use xlink:href="#pk${b.k[i]}" width="${w}" height="100" transform="${t}"/>`; return q.d ? u(om ? `translate(${x} ${y + w}) rotate(-90)` : `translate(${x + 100} ${y}) rotate(90)`) : u(om ? `translate(${x + w} ${y + 100}) rotate(180)` : `translate(${x} ${y})`); };
const pkStuk = (b, i) => { const q = b.a[i]; return `<svg viewBox="0 0 ${q.d ? 100 : q.l * 100} ${q.d ? q.l * 100 : 100}">${pkUse(b, i, 0, 0)}</svg>`; };
// Van tekst naar parkeerplaats: W Wiebel, A-Q andere auto's, m iets wat vaststaat. Per auto: d = rijdt op en neer, b = in welke rij of kolom, l = hoe lang. p = hoe ver elke auto staat
function pkLees(t) {
  const n = Math.sqrt(t.length), w = {}, vast = new Set(); [...t].forEach((c, i) => { if (c === 'm') vast.add(i); else if (c !== '.') (w[c] = w[c] || []).push(i); });
  const a = [], p = []; Object.keys(w).sort((x, y) => (y === 'W') - (x === 'W') || (x < y ? -1 : 1)).forEach(c => { const l = w[c], d = l[1] - l[0] > 1; a.push({ d, b: d ? l[0] % n : Math.floor(l[0] / n), l: l.length }); p.push(d ? Math.floor(l[0] / n) : l[0] % n); });
  const b = { n, vast, a, p }; b.k = pkSoorten(b, p); return b;
}
const pkCel = (b, i, o) => b.a[i].d ? o * b.n + b.a[i].b : b.a[i].b * b.n + o;
const pkVol = (b, p) => { const v = new Int8Array(b.n * b.n); b.vast.forEach(c => { v[c] = 99; }); b.a.forEach((q, i) => { for (let k = 0; k < q.l; k++) v[pkCel(b, i, p[i] + k)] = i + 1; }); return v; };
// Alle zetten: een auto rijdt vooruit of achteruit, zo ver als er plek is. vak is het vakje waar de voorkant dan komt
function pkZetten(b, p) {
  const v = pkVol(b, p), r = []; b.a.forEach((q, i) => [1, -1].forEach(s => { for (let o = p[i] + s; o >= 0 && o + q.l <= b.n; o += s) { const c = pkCel(b, i, s > 0 ? o + q.l - 1 : o); if (v[c]) break; r.push({ i, naar: o, vak: c }); } })); return r;
}
const pkKlaar = (b, p) => p[0] === b.n - 2;
// Zoekt de kortste oplossing: alle standen een voor een, steeds een zet verder. Een stand is een getal, dat is snel genoeg voor een oude tablet
function pkOplossing(b, p) {
  if (pkKlaar(b, p)) return []; const m = p.map((_, i) => Math.pow(b.n, i)), nr = q => q.reduce((t, o, i) => t + o * m[i], 0), gezien = new Set([nr(p)]), rij = [{ p, k: nr(p), v: null, z: null }];
  for (let h = 0; h < rij.length; h++) { const s = rij[h]; for (const z of pkZetten(b, s.p)) { const k = s.k + (z.naar - s.p[z.i]) * m[z.i]; if (gezien.has(k)) continue; gezien.add(k); const q = s.p.slice(); q[z.i] = z.naar; const e = { p: q, k, v: s, z }; if (pkKlaar(b, q)) { const r = []; for (let a = e; a.z; a = a.v) r.unshift(a.z); return r; } rij.push(e); } }
  return null;
}
const pkPijl = f => line('M30 30 L52 50 L30 70 M56 30 L78 50 L56 70', 9, f);
const pkBord = (t, f) => { const b = pkLees(t), n = b.n, g = PKPLEK[f], M = 12, r = b.a[0].b * 100; let s = R(-M, -M, n * 100 + 2 * M, n * 100 + 2 * M, g[2], 16) + R(0, 0, n * 100, n * 100, g[1]) + R(n * 100 - 2, r + 4, M + 4, 92, g[1]) + at(pkPijl('#fff'), (n - 1) * 100, r, 1); range(n - 1).forEach(i => { s += line(`M${i * 100 + 100} 0 V${n * 100} M0 ${i * 100 + 100} H${n * 100}`, 3, 'rgba(255,255,255,.65)'); }); b.vast.forEach(i => { s += at(g[3](), i % n * 100, Math.floor(i / n) * 100, 1); }); b.a.forEach((q, i) => { const c = pkCel(b, i, b.p[i]); s += pkUse(b, i, c % n * 100, Math.floor(c / n) * 100); }); return `<svg viewBox="${-M} ${-M} ${n * 100 + 2 * M} ${n * 100 + 2 * M}">${s}</svg>`; };
let pkStart = null;
function parkeren(api) {
  const n = 4 + api.lvl, L = PARKEER[n], G2 = api.G; if (!S.park || typeof S.park !== 'object' || Array.isArray(S.park)) S.park = {}; const ster = i => { const v = S.park[n + '-' + i]; return v === 1 || v === 2 || v === 3 ? v : 0; }, fase = i => Math.floor(i / PKFASE), van = f => range(L.length).filter(i => fase(i) === f); let B2 = null, los = null, terug = null;
  const galerij = () => { api.say = vt('Kies een parkeerplaats. Help Wiebel naar de uitgang!'); puzzelLijst(api, { n, L, ster, defs: pkDefs(), plaat: i => pkBord(L[i][0], fase(i)), nu: (bewBij(api, lees) || { i: -1 }).i, start: i => speel(i, bewVan(api, lees, i)), groep: fase, kop: f => { const l = van(f), a = L[l[0]][1], z = L[l[l.length - 1]][1]; return vt`${PKPLEK[f][0]}<small>${a === z ? vt`${a} zetten` : vt`${a} tot en met ${z} zetten`} · ${l.filter(ster).length} van ${l.length} opgelost</small>`; } }); };
  const speel = (i, half) => {
    const [t, min] = L[i], f = fase(i), b = pkLees(t); let p = half ? half.p : b.p.slice(), oud = half ? half.o : [], tel = half ? half.k : 0, kies = -1, hulp = half ? half.h : 0, klaar = false, sleep = null, slik = false, rem = 0;
    el('div', '', pkDefs(), api.stage); const V = B2 = bord(api, n, n, { top: 64, bot: 84, max: 132, uit: 26, cls: 'pk pk' + f }), kop = pil(api, ''), o = onder(api); o.classList.add('gzo');
    const cel = range(n * n).map(c => btn('', b.vast.has(c) ? svg(PKPLEK[f][3](), 100, 100) : c === pkCel(b, 0, n - 1) ? svg(pkPijl('#fff'), 100, 100) : '', V.e, () => { if (sleep && slik) return; if (slik) { slik = false; return; } tik(c); }, vt('vakje')));
    const uit = el('div', 'uit', `<svg viewBox="24 22 60 56">${pkPijl('#e0479b')}</svg>`, V.e); uit.style.top = b.a[0].b * 100 / n + '%'; uit.style.height = 100 / n + '%';
    const as = b.a.map((q, k) => { const e = el('div', k ? 'st' : 'st w', pkStuk(b, k), V.e); e.style.width = (q.d ? 1 : q.l) * 100 / n + '%'; e.style.height = (q.d ? q.l : 1) * 100 / n + '%'; return e; });
    const zet1 = (k, v) => { const q = b.a[k]; as[k].style.left = (q.d ? q.b : v) * 100 / n + '%'; as[k].style.top = (q.d ? v : q.b) * 100 / n + '%'; }, wie = c => pkVol(b, p)[c], mag = () => kies >= 0 && !klaar ? pkZetten(b, p).filter(z => z.i === kies) : [], toet = () => { note(392, 0, .1, 'square', .08); note(392, .15, .16, 'square', .08); };
    const teken = () => { p.forEach((v, k) => { zet1(k, v); as[k].classList.toggle('kies', kies === k); }); const m = mag(); cel.forEach((e, c) => { e.classList.toggle('mag', m.some(z => z.vak === c)); e.classList.remove('wenk'); }); kop(vt`Puzzel&nbsp;${i + 1} &nbsp; Zetten:&nbsp;${tel} &nbsp; Het&nbsp;kan&nbsp;in&nbsp;${min}`); };
    const bewaarZ = () => bewaar(api, '', tel ? { i, t, p, k: tel, h: hulp, o: oud.slice(-40) } : null);
    const doe = z => {
      tel++; oud.push(p.slice()); p[z.i] = z.naar; kies = z.i; veeg(z.i ? 150 : 190, z.i ? 210 : 280, 0, .16, 'triangle', .22); teken(); if (!pkKlaar(b, p)) return bewaarZ();
      klaar = true; kies = -1; teken(); const k = tel, w = k <= min && !hulp ? 3 : k <= Math.ceil(min * 1.5) + 1 ? 2 : 1, sl = n + '-' + i, was = van(f).every(ster); S.park[sl] = Math.max(w, ster(i)); save(); pkStart = null;
      api.later(() => { good(); uit.classList.add('op'); as[0].classList.add('weg'); veeg(200, 560, .1, .7, 'triangle', .22); }, 260);
      G2.na = { t: i + 1 < L.length ? vt('Volgende puzzel') : '', f: () => { pkStart = [n, i + 1]; open(G2, api.d); } }; G2.weer = { t: vt('Opnieuw'), f: () => { pkStart = [n, i]; open(G2, api.d); } };
      api.later(() => { api.slot = [k > min ? vt`Jij deed ${k} zetten. Het kan in ${min}.` : hulp ? vt('Zonder tip krijg je drie sterren.') : '', !was && van(f).every(ster) ? vt`${PKPLEK[f][0]}: alles opgelost!` : ''].filter(Boolean).join(' '); api.win(w); }, 1350);
    };
    const tik = c => { if (klaar) return; const z = mag().find(q => q.vak === c); if (z) return doe(z); const w = wie(c); kies = w && w < 99 ? w - 1 : -1; teken(); if (kies >= 0) mag().length ? tick() : toet(); };
    // Slepen: de auto rijdt met je vinger mee, tot hij ergens tegenaan komt
    V.e.addEventListener('pointerdown', e => { if (klaar || (sleep && slik)) return; clearTimeout(rem); sleep = null; slik = false; const r = V.e.getBoundingClientRect(), g = v => Math.min(n - 1, Math.max(0, Math.floor(v / V.s))), w = wie(g(e.clientX - r.left) + n * g(e.clientY - r.top)); if (w && w < 99) sleep = { i: w - 1, x: e.clientX, y: e.clientY, id: e.pointerId, p: 0 }; });
    const beweeg = e => {
      if (!sleep || e.pointerId !== sleep.id) return; const dx = e.clientX - sleep.x, dy = e.clientY - sleep.y, k = sleep.i; if (!slik) { if (Math.hypot(dx, dy) < V.s * .15) return; slik = true; kies = k; teken(); sleep.m = mag().map(z => z.naar - p[k]); if (!sleep.m.length) toet(); }
      sleep.p = Math.max(Math.min(0, ...sleep.m), Math.min(Math.max(0, ...sleep.m), (b.a[k].d ? dy : dx) / V.s)); as[k].classList.add('vrij'); zet1(k, p[k] + sleep.p);
    }, laat = e => { if (!sleep || e.pointerId !== sleep.id) return; const k = sleep.i, v = Math.round(sleep.p); sleep = null; as[k].classList.remove('vrij'); if (slik) { const z = v && mag().find(q => q.naar === p[k] + v); if (z) doe(z); else teken(); rem = setTimeout(() => { slik = false; }, 120); } };
    window.addEventListener('pointermove', beweeg); window.addEventListener('pointerup', laat); window.addEventListener('pointercancel', laat); los = () => { window.removeEventListener('pointermove', beweeg); window.removeEventListener('pointerup', laat); window.removeEventListener('pointercancel', laat); };
    btn('wis', vt('Stap terug'), o, () => { if (klaar || (sleep && slik) || !oud.length) return; p = oud.pop(); tel--; kies = -1; tick(); teken(); bewaarZ(); }); btn('wis', vt('Opnieuw'), o, () => { if (klaar || (sleep && slik)) return; oud = []; tel = 0; hulp = 0; p = b.p.slice(); kies = -1; tick(); teken(); bewaarZ(); });
    btn('wis', vt('Tip'), o, eens(() => { if (klaar || (sleep && slik)) return; const z = pkOplossing(b, p); if (!z || !z.length) return; hulp++; if (tel) bewaarZ(); tick(); kies = z[0].i; teken(); cel[z[0].vak].classList.add('wenk'); })); const naarG = () => { if (klaar) return; tick(); pkStart = 'lijst'; open(G2, api.d); }; btn('wis', vt('Alle puzzels'), o, naarG); terug = () => { naarG(); return true; };
    api.kort = vt('Rijd met Wiebel naar de uitgang.'); api.say = [api.kort, vt('Sleep de auto’s aan de kant. Ze rijden alleen vooruit en achteruit.')].join(' '); if (!half) zeg(api.say);
    api.stage.volg = () => { if (klaar) return null; const z = pkOplossing(b, p)[0]; return [cel[pkCel(b, z.i, p[z.i])], cel[z.vak]]; }; api.stage.kijk = () => ({ p: p.slice(), zetten: tel, min, klaar, fase: f }); teken();
  };
  // Een stand klopt als elke auto op het bord staat en ze niet op elkaar staan
  const klopt = (b, p) => Array.isArray(p) && p.length === b.a.length && p.every((v, k) => Number.isInteger(v) && v >= 0 && v + b.a[k].l <= n) && pkVol(b, p).filter(Boolean).length === b.vast.size + b.a.reduce((t, q) => t + q.l, 0);
  const lees = v => { if (!L[v.i] || L[v.i][0] !== v.t) return null; const b = pkLees(v.t); return klopt(b, v.p) && !pkKlaar(b, v.p) && Array.isArray(v.o) && v.o.every(q => klopt(b, q)) && Number.isInteger(v.k) && v.k > 0 && v.k >= v.o.length && Number.isInteger(v.h) && v.h >= 0 ? v : null; };
  const st = pkStart; pkStart = null; if (st && st[0] === n && L[st[1]]) speel(st[1]); else if (st) galerij(); else bewVraag(api, '', lees, v => v ? speel(v.i, v) : galerij(), '', vt('Alle puzzels'));
  return { size: () => B2 && B2.size(), end: () => los && los(), terug: () => !!terug && !app.querySelector('.win') && terug() };
}
const park = L => ({ name: 'Uitparkeren', go: parkeren, L, say: 'Kies een parkeerplaats. Help Wiebel naar de uitgang!', lijst: 'Alle puzzels', get icon() { return R(6, 6, 88, 88, '#b4bfbb', 12) + line('M50 8 V92 M8 50 H92', 2.5, '#fff') + at(`<g transform="translate(100 0) rotate(90)">${PKKORT.blauw()}</g>`, 10, 8, .36) + at(pkWiebel(), 12, 52, .42); } });
