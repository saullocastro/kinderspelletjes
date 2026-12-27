// ---------- Gazellesprong: schuif- en springpuzzels op de savanne ----------
const GZP = {
  g: `<circle cx="50" cy="54" r="45" fill="#9ccc5a" style="fill:var(--gz,#9ccc5a)"/>` + line('M42 32 Q30 22 36 4 M58 32 Q70 22 64 4', 6, '#4a3326') + line('M33 17 L40 15 M67 17 L60 15 M35 10 L41 9 M65 10 L59 9', 2, '#a3835f') + E(17, 40, 16, 8, '#c9803c', 20) + E(83, 40, 16, 8, '#c9803c', -20) + E(17, 40, 10, 4, '#ffd9b8', 20) + E(83, 40, 10, 4, '#ffd9b8', -20)
    + P('M50 25 Q75 26 71 54 Q66 86 58 93 Q50 98 42 93 Q34 86 29 54 Q25 26 50 25Z', '#e39a4e') + P('M50 30 Q57 46 55 78 H45 Q43 46 50 30Z', '#c9803c') + line('M36 40 Q37 62 43 78 M64 40 Q63 62 57 78', 5, '#fff6e0') + E(50, 86, 11, 8, '#fff6e0') + E(50, 82, 6, 4.5, K) + LACH(50, 88, 5) + OG(36, 64, 50, 6),
  h: line('M172 58 Q196 58 188 34', 7, '#e0a030') + C(188, 29, 9, '#c2611a') + [66, 92, 134, 160].map(x => R(x, 66, 15, 27, '#e0a030', 7)).join('') + R(40, 36, 142, 46, '#f2b134', 23) + E(112, 74, 46, 8, '#ffd27a') + at(PIC2.leeuw, 2, 0, .96),
  v: line('M62 178 Q88 190 86 160', 7, '#e0a030') + C(86, 155, 9, '#c2611a') + [104, 150].map(y => R(14, y, 26, 15, '#e0a030', 7) + R(60, y, 26, 15, '#e0a030', 7)).join('') + R(27, 60, 46, 124, '#f2b134', 23) + E(50, 132, 11, 36, '#ffd27a') + at(PIC2.leeuw, 2, 2, .96),
  // een acacia: de platte boom van de savanne
  m: E(50, 91, 30, 6, 'rgba(90,60,30,.25)') + P('M46 92 Q48 70 47 56 L38 44 L42 42 L49 52 L52 40 L56 41 L53 54 L63 44 L66 47 L55 60 Q53 74 55 92Z', '#8a5a35') + line('M50 60 Q42 50 30 44 M52 58 Q62 50 72 44', 4, '#8a5a35')
    + E(50, 36, 46, 15, '#5f8f2a') + E(30, 31, 22, 10, '#77a83a') + E(68, 30, 24, 11, '#77a83a') + E(50, 26, 26, 10, '#8cc046') + E(36, 25, 10, 4, '#a6d45c') + E(62, 22, 11, 4, '#a6d45c'),
  o: E(50, 54, 45, 40, '#d9b060') + E(50, 53, 40, 35, '#4a9fbe') + E(50, 56, 33, 27, '#8fd0e0') + line('M34 50 Q40 46 46 50 T58 50 M46 64 Q52 60 58 64 T70 64', 3.5, '#fff') + line('M14 34 V16 M20 30 V10 M82 82 V66', 4, '#6a8f2e')
};
const GZMAAT = { g: [1, 1], m: [1, 1], o: [1, 1], h: [2, 1], v: [1, 2] };
const gzDefs = () => `<svg style="position:absolute;width:0;height:0" aria-hidden="true">${Object.keys(GZP).map(k => `<symbol id="gz${k}" viewBox="0 0 ${GZMAAT[k][0] * 100} ${GZMAAT[k][1] * 100}">${GZP[k]}</symbol>`).join('')}</svg>`;
const gzUse = (k, x, y) => `<use xlink:href="#gz${k}" x="${x * 100}" y="${y * 100}" width="${GZMAAT[k][0] * 100}" height="${GZMAAT[k][1] * 100}"/>`, gzPlaat = k => `<svg viewBox="0 0 ${GZMAAT[k][0] * 100} ${GZMAAT[k][1] * 100}">${gzUse(k, 0, 0)}</svg>`;
// Van tekst naar bord: g gazelle, A-D leeuw, m boom, o drinkplaats
function gzLees(t) {
  const n = Math.sqrt(t.length), b = { n, water: new Set(), vast: new Set(), as: [], g: [], l: [] }; [...t].forEach((c, i) => { if (c === 'o') b.water.add(i); else if (c === 'm') b.vast.add(i); else if (c === 'g') b.g.push(i); else if (c !== '.') { const k = c.charCodeAt(0) - 65; if (b.l[k] === undefined) b.l[k] = i; else b.as[k] = i - b.l[k]; } }); return b;
}
// Alle zetten. Een gazelle springt recht over alles wat aansluitend voor haar staat. Een leeuw schuift in zijn eigen richting over lege vakjes, maar nooit door het water.
function gzZetten(b, g, l) {
  const n = b.n, vol = new Set([...b.vast, ...g]), r = []; l.forEach((a, i) => { vol.add(a); vol.add(a + b.as[i]); });
  g.forEach((a, i) => [1, -1, n, -n].forEach(s => { let c = a, k = -1, uit = false; do { if (Math.abs(s) === 1 && Math.floor((c + s) / n) !== Math.floor(c / n)) uit = true; c += s; k++; } while (!uit && c >= 0 && c < n * n && vol.has(c)); if (k && !uit && c >= 0 && c < n * n) r.push({ t: 'g', i, s, naar: c, vak: c }); }));
  l.forEach((a, i) => [1, -1].forEach(q => { const s = b.as[i]; for (let p = a + q * s; ; p += q * s) { const kop = q > 0 ? p + s : p; if (kop < 0 || kop >= n * n || (s === 1 && Math.floor(kop / n) !== Math.floor(a / n)) || vol.has(kop) || b.water.has(kop)) break; r.push({ t: 'l', i, s: q * s, naar: p, vak: kop }); } }));
  return r;
}
const gzKlaar = (b, g) => g.every(a => b.water.has(a));
// Zoekt de kortste oplossing: alle standen een voor een, steeds een zet verder
function gzOplossing(b, g, l) {
  const sl = (g, l) => g.slice().sort((p, q) => p - q).join() + '|' + l.join(), gezien = new Set([sl(g, l)]); let laag = [{ g, l, v: null, z: null }];
  if (gzKlaar(b, g)) return [];
  while (laag.length) { const nu = []; for (const p of laag) for (const z of gzZetten(b, p.g, p.l)) { const g2 = p.g.slice(), l2 = p.l.slice(); (z.t === 'g' ? g2 : l2)[z.i] = z.naar; const k = sl(g2, l2); if (gezien.has(k)) continue; gezien.add(k); const q = { g: g2, l: l2, v: p, z }; if (gzKlaar(b, g2)) { const r = []; for (let a = q; a.z; a = a.v) r.unshift(a.z); return r; } nu.push(q); } laag = nu; }
  return null;
}
const gzBord = t => { const b = gzLees(t), n = b.n; let s = R(0, 0, n * 100, n * 100, '#f3dca4'); range(n * n).forEach(i => { if ((i % n + Math.floor(i / n)) % 2) s += R(i % n * 100, Math.floor(i / n) * 100, 100, 100, '#e9c987'); }); const op = (k, i) => gzUse(k, i % n, Math.floor(i / n)); b.water.forEach(i => { s += op('o', i); }); b.vast.forEach(i => { s += op('m', i); }); b.l.forEach((a, i) => { s += op(b.as[i] === 1 ? 'h' : 'v', a); }); b.g.forEach(a => { s += op('g', a); }); return `<svg viewBox="0 0 ${n * 100} ${n * 100}">${s}</svg>`; };
// De lijst met alle puzzels van een bord, in groepen, met de sterren erbij. Ook voor Uitparkeren
// o.nu = de puzzel die nog niet af is, of -1
function puzzelLijst(api, o) {
  const { n, L, ster } = o, s = el('div', 'stkp gzg', o.defs, api.stage), op = L.filter((_, i) => ster(i)).length;
  el('h2', '', vt`Borden van ${n} bij ${n}`, s); el('p', '', vt`Je hebt ${op} van de ${L.length} puzzels opgelost.`, s); const g = el('div', 'gzk', '', s);
  const knop = L.map((p, i) => { if (!i || o.groep(i) !== o.groep(i - 1)) el('h3', 'gzkop', o.kop(o.groep(i)), g); return btn(ster(i) ? 'op' : '', '', g, () => { tick(); rust(); s.remove(); o.start(i); }, i === o.nu ? vt`${vt`Puzzel ${i + 1}, het kan in ${p[1]} zetten`}, nog niet af` : vt`Puzzel ${i + 1}, het kan in ${p[1]} zetten`); });
  const vul = i => { knop.slice(i, i + 12).forEach((b, k) => { const j = i + k, p = L[j]; b.innerHTML = `${o.plaat(j)}<span>${vt`<b>${j + 1}</b><small>${p[1]} zetten</small>`}</span><i class="gzs">${range(3).map(q => `<u class="${q < ster(j) ? '' : 'nt'}">${IC.star}</u>`).join('')}</i>${j === o.nu ? `<u class="half">${IC.half}</u>` : ''}`; }); if (i + 12 < L.length) return api.later(() => vul(i + 12), 16); const eerst = knop[o.nu] || knop.find((b, k) => !ster(k)); if (eerst && (op || o.nu >= 0) && !s.scrollTop && eerst.offsetTop + eerst.offsetHeight > s.clientHeight) s.scrollTop = Math.max(0, eerst.offsetTop - 80); }; vul(0);
}
let gzStart = null;
// De puzzels staan al op volgorde van het aantal zetten; drie kopjes maken er groepen van. Een puzzel houdt zijn nummer en zijn sterren.
const GZGROEP = [['Instappers', 'tot en met 5 zetten', 0], ['Doordenkers', '6 tot en met 12 zetten', 6], ['Kampioenen', '13 zetten of meer', 13]];
function gazelle(api) {
  const n = 5 + api.d, L = GAZELLEN[n], G2 = api.G; if (!S.gaz || typeof S.gaz !== 'object' || Array.isArray(S.gaz)) S.gaz = {}; const ster = i => { const v = S.gaz[n + '-' + i]; return v === 1 || v === 2 || v === 3 ? v : 0; }; let B2 = null, los = null, terug = null;
  const galerij = () => { api.say = vt('Kies een puzzel. Help alle gazellen naar het water!'); const groep = i => GZGROEP.filter(q => q[2] <= L[i][1]).length - 1; puzzelLijst(api, { n, L, ster, defs: gzDefs(), plaat: i => gzBord(L[i][0]), nu: (bewBij(api, lees) || { i: -1 }).i, start: i => speel(i, bewVan(api, lees, i)), groep, kop: k => { const l = range(L.length).filter(j => groep(j) === k); return vt`${GZGROEP[k][0]}<small>${GZGROEP[k][1]} · ${l.filter(ster).length} van ${l.length} opgelost</small>`; } }); };
  const speel = (i, half) => {
    const [t, min] = L[i], b = gzLees(t); let g = half ? half.g : b.g.slice(), l = half ? half.l : b.l.slice(), oud = half ? half.o : [], tel = half ? half.k : 0, kies = null, hulp = half ? half.h : 0, klaar = false, sleep = null, slik = false, rem = 0;
    el('div', '', gzDefs(), api.stage); const V = B2 = bord(api, n, n, { top: 58, bot: 84, max: 132, cls: 'gz' }), kop = pil(api, ''), o = onder(api); o.classList.add('gzo');
    const cel = range(n * n).map(c => btn((c % n + Math.floor(c / n)) % 2 ? 'dk' : '', b.water.has(c) ? gzPlaat('o') : b.vast.has(c) ? gzPlaat('m') : '', V.e, () => { if (sleep && slik) return; if (slik) { slik = false; return; } tik(c); }, vt('vakje')));
    const stuk = (k, h) => { const e = el('div', 'st ' + k, h, V.e); e.style.width = GZMAAT[k][0] * 100 / n + '%'; e.style.height = GZMAAT[k][1] * 100 / n + '%'; return e; }, ls = l.map((_, k) => stuk(b.as[k] === 1 ? 'h' : 'v', gzPlaat(b.as[k] === 1 ? 'h' : 'v'))), gs = g.map(() => stuk('g', gzPlaat('g')));
    const zet1 = (e, a) => { e.style.left = a % n * 100 / n + '%'; e.style.top = Math.floor(a / n) * 100 / n + '%'; }, wie = c => { const p = g.indexOf(c); if (p >= 0) return { t: 'g', i: p }; const q = l.findIndex((a, k) => a === c || a + b.as[k] === c); return q >= 0 ? { t: 'l', i: q } : null; }, mag = () => kies && !klaar ? gzZetten(b, g, l).filter(z => z.t === kies.t && z.i === kies.i) : [];
    const teken = () => {
      g.forEach((a, k) => { zet1(gs[k], a); gs[k].classList.toggle('kies', !!kies && kies.t === 'g' && kies.i === k); gs[k].classList.toggle('nat', b.water.has(a)); }); l.forEach((a, k) => { zet1(ls[k], a); ls[k].classList.toggle('kies', !!kies && kies.t === 'l' && kies.i === k); });
      const m = mag(); cel.forEach((e, c) => { e.classList.toggle('mag', m.some(z => z.vak === c)); e.classList.remove('wenk'); }); kop(vt`Puzzel&nbsp;${i + 1} &nbsp; Zetten:&nbsp;${tel} &nbsp; Het&nbsp;kan&nbsp;in&nbsp;${min}`);
    };
    const bewaarZ = () => bewaar(api, '', tel ? { i, t, g, l, k: tel, h: hulp, o: oud.slice(-40) } : null);
    const doe = z => {
      tel++; oud.push([g.slice(), l.slice(), 1]); if (z.t === 'g') { g[z.i] = z.naar; const e = gs[z.i]; e.classList.remove('hup'); void e.offsetWidth; e.classList.add('hup'); veeg(320, 620, 0, .14, 'triangle', .25); } else { l[z.i] = z.naar; note(300, 0, .09); }
      kies = { t: z.t, i: z.i }; teken(); if (!gzKlaar(b, g)) return bewaarZ();
      { klaar = true; kies = null; teken(); api.later(good, 260); const k = tel, w = k <= min && !hulp ? 3 : k <= Math.ceil(min * 1.5) + 1 ? 2 : 1, sl = n + '-' + i; S.gaz[sl] = Math.max(w, ster(i)); save(); gzStart = null; G2.na = { t: i + 1 < L.length ? vt('Volgende puzzel') : '', f: () => { gzStart = [n, i + 1]; open(G2, api.d); } }; G2.weer = { t: vt('Opnieuw'), f: () => { gzStart = [n, i]; open(G2, api.d); } }; api.later(() => { if (k > min) api.slot = vt`Jij deed ${k} zetten. Het kan in ${min}.`; else if (hulp) api.slot = vt('Zonder tip krijg je drie sterren.'); api.win(w); }, 1000); }
    };
    const tik = c => { if (klaar || (sleep && slik)) return; const z = mag().find(q => q.vak === c); if (z) return doe(z); const w = wie(c); kies = w; if (w) tick(); teken(); };
    // Slepen: een gazelle springt in de richting van je vinger, een leeuw schuift mee
    V.e.addEventListener('pointerdown', e => { if (klaar || (sleep && slik)) return; clearTimeout(rem); sleep = null; slik = false; const r = V.e.getBoundingClientRect(), c = Math.min(n - 1, Math.max(0, Math.floor((e.clientX - r.left) / V.s))) + n * Math.min(n - 1, Math.max(0, Math.floor((e.clientY - r.top) / V.s))), w = wie(c); if (w) sleep = { w, x: e.clientX, y: e.clientY, id: e.pointerId, p: 0 }; });
    const beweeg = e => {
      if (!sleep || e.pointerId !== sleep.id) return; const dx = e.clientX - sleep.x, dy = e.clientY - sleep.y, w = sleep.w; if (!slik && Math.hypot(dx, dy) < V.s * .3) return; if (!slik) { slik = true; kies = w; teken(); }
      if (w.t === 'g') { const s = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * n, z = mag().find(q => q.s === s); sleep = null; return z ? doe(z) : bad(); }
      const s = b.as[w.i], a = l[w.i], d = (s === 1 ? dx : dy) / V.s, m = mag().map(z => (z.naar - a) / s), p = Math.max(Math.min(0, ...m), Math.min(Math.max(0, ...m), d)); sleep.p = p; ls[w.i].classList.add('vrij'); ls[w.i].style[s === 1 ? 'left' : 'top'] = ((s === 1 ? a % n : Math.floor(a / n)) + p) * 100 / n + '%';
    }, laat = e => { if (!sleep || e.pointerId !== sleep.id) return; const w = sleep.w, p = Math.round(sleep.p); sleep = null; if (w.t === 'l') { ls[w.i].classList.remove('vrij'); const z = p && mag().find(q => q.naar === l[w.i] + p * b.as[w.i]); if (z) doe(z); else teken(); } if (slik) rem = setTimeout(() => { slik = false; }, 120); };
    window.addEventListener('pointermove', beweeg); window.addEventListener('pointerup', laat); window.addEventListener('pointercancel', laat); los = () => { window.removeEventListener('pointermove', beweeg); window.removeEventListener('pointerup', laat); window.removeEventListener('pointercancel', laat); };
    btn('wis', vt('Stap terug'), o, () => { if (klaar || !oud.length) return; const q = oud.pop(); [g, l] = q; tel -= q[2]; kies = null; tick(); teken(); bewaarZ(); }); btn('wis', vt('Opnieuw'), o, () => { if (klaar) return; oud = []; tel = 0; hulp = 0; g = b.g.slice(); l = b.l.slice(); kies = null; tick(); teken(); bewaarZ(); });
    btn('wis', vt('Tip'), o, eens(() => { if (klaar) return; const p = gzOplossing(b, g, l); if (!p || !p.length) return; hulp++; if (tel) bewaarZ(); tick(); kies = { t: p[0].t, i: p[0].i }; teken(); cel[p[0].vak].classList.add('wenk'); })); const naarG = () => { if (klaar) return; tick(); gzStart = 'lijst'; open(G2, api.d); }; btn('wis', vt('Alle puzzels'), o, naarG); terug = () => { naarG(); return true; };
    api.kort = g.length === 1 ? vt('Help de gazelle naar het water.') : vt('Help alle gazellen naar het water.'); api.say = [api.kort, vt('Een gazelle kan niet lopen, maar springt over leeuwen, bomen en andere gazellen heen.'), l.length ? vt('Leeuwen kun je schuiven.') : ''].filter(Boolean).join(' '); if (!half) zeg(api.say);
    api.stage.volg = () => { if (klaar) return null; const p = gzOplossing(b, g, l), z = p[0]; return [cel[z.t === 'g' ? g[z.i] : l[z.i]], cel[z.vak]]; }; api.stage.kijk = () => ({ g, l, zetten: tel, min, klaar }); teken();
  };
  // Een stand klopt als elk stuk op het bord staat, elke leeuw in zijn eigen baan, en niets op elkaar
  const klopt = (b, q) => { if (!Array.isArray(q) || !Array.isArray(q[0]) || !Array.isArray(q[1]) || q[0].length !== b.g.length || q[1].length !== b.l.length || !q[0].concat(q[1]).every(c => Number.isInteger(c) && c >= 0 && c < n * n)) return false; const vol = q[0].slice(); q[1].forEach((a, k) => vol.push(a, a + b.as[k])); return new Set(vol).size === vol.length && !vol.some(c => c >= n * n || b.vast.has(c)) && q[1].every((a, k) => b.as[k] === 1 ? Math.floor(a / n) === Math.floor(b.l[k] / n) && a % n < n - 1 : a % n === b.l[k] % n); };
  const lees = v => { if (!L[v.i] || L[v.i][0] !== v.t) return null; const b = gzLees(v.t); return klopt(b, [v.g, v.l]) && !gzKlaar(b, v.g) && Array.isArray(v.o) && v.o.every(q => klopt(b, q) && q[2] === 1) && Number.isInteger(v.k) && v.k > 0 && v.k >= v.o.length && Number.isInteger(v.h) && v.h >= 0 ? v : null; };
  const st = gzStart; gzStart = null; if (st && st[0] === n && L[st[1]]) speel(st[1]); else if (st) galerij(); else bewVraag(api, '', lees, v => v ? speel(v.i, v) : galerij(), '', vt('Alle puzzels'));
  return { size: () => B2 && B2.size(), end: () => los && los(), terug: () => !!terug && !app.querySelector('.win') && terug() };
}
const gaz = () => ({ name: 'Gazellesprong', go: gazelle, say: 'Kies een puzzel. Help alle gazellen naar het water!', lijst: 'Alle puzzels', icon: R(6, 6, 88, 88, '#f3dca4', 12) + R(6, 50, 44, 44, '#e9c987', 12) + R(50, 6, 44, 44, '#e9c987', 12) + at(GZP.o, 52, 52, .4) + at(GZP.m, 30, 50, .3) + line('M22 40 Q44 8 68 46', 4, '#c2386b') + at(GZP.g, 4, 24, .42) });
