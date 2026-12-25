// ---------- De kaart bij Hoofdsteden ----------
// De vormen staan in kaarten.js (gemaakt door tools/make_kaarten.py). Hier worden de letters weer punten, de punten een tekening die precies past,
// en een tik weer een land. Alles is getekend in de pixels van het scherm: zo zijn lijnen, letters en de ruimte om te tikken overal even groot.
const KABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', KKLAAR = {};
// Een rij letters terug naar hele getallen: vijf bits per letter, het teken in het laagste bit
function kaartLezer(t) { let i = 0; return () => { let n = 0, s = 0, v; do { v = KABC.indexOf(t[i++]); n += (v & 31) * Math.pow(2, s); s += 5; } while (v & 32); return n % 2 ? -(n - 1) / 2 : n / 2; }; }
function kaartLees(k) {
  if (KKLAAR[k]) return KKLAAR[k]; const D = KAARTEN[k], codes = D.c.split(' '), boog = [], vorm = [], mid = {}, stad = {}, water = [];
  let g = kaartLezer(D.p), r = kaartLezer(D.r), x = 0, y = 0; const ringen = []; for (let i = 0; i < D.n; i++) ringen.push(range(r()).map(() => range(r()).map(r)));
  const m = 1 + Math.max(...[].concat(...[].concat(...ringen)).map(b => b >> 1)); for (let i = 0; i < m; i++) boog.push(range(g()).map(() => [x += g(), y += g()]));
  ringen.forEach(l => vorm.push(l.map(s => [].concat(...s.map(b => (b & 1 ? boog[b >> 1].slice().reverse() : boog[b >> 1]).slice(0, -1))))));
  g = kaartLezer(D.m); codes.forEach(c => { mid[c] = [g(), g()]; }); D.s.split('|').forEach(s => { const p = s.split(' '), n = p.length; stad[p.slice(0, n - 2).join(' ')] = [+p[n - 2], +p[n - 1]]; });
  if (D.w) { g = kaartLezer(D.w); for (let n = 0; n < D.wn; n++) { x = y = 0; water.push(range(g()).map(() => [x += g(), y += g()])); } }
  const nr = {}; codes.forEach((c, i) => { nr[c] = i; });
  // Een grens tussen twee van de vier delen van het Verenigd Koninkrijk is dikker dan die tussen twee streken van Engeland
  const dik = []; if (k === 'gb') { const van = {}; ringen.forEach((l, i) => l.forEach(s => s.forEach(b => { (van[b >> 1] = van[b >> 1] || []).push(codes[i]); }))); Object.keys(van).forEach(b => { if (van[b].length > 1 && van[b].some(c => ['sc', 'wa', 'ni'].indexOf(c) >= 0)) dik.push(boog[b]); }); }
  return KKLAAR[k] = { codes, nr, vorm, mid, stad, water, dik, v: D.v, k: D.k || [], b: D.b || {} };
}
// De delen van de wereld: het midden in lengte en breedte, hoeveel kilometer breed en hoog, en onder welke naam. De eerste is de hele wereld.
// Een X in de naam van een venster: daar staat maar één land goed in beeld. Dat verklapt het bij zoeken op de kaart, dus dan doet zo'n venster niet mee
const KWERELD = { w: [11, 11, 34600, 14300], na: [-96, 46, 8600, 6200], ma: [-76, 17, 3600, 2700], maX: [-76, 19, 1700, 1300, 'ma'], sa: [-60, -21, 6400, 7800], sn: [-66, 1, 4200, 3900, 'sa'], sg: [-57, 5, 1800, 1500, 'sa'], sz: [-61, -31, 3400, 3200, 'sa'], af: [18, 2, 8200, 8400], aw: [-2, 13, 4300, 3600, 'af'], anX: [-5, 30, 2200, 1700, 'af'], ao: [34, 1, 3300, 3300, 'af'], am: [32, -1, 1700, 1500, 'af'], az: [30, -18, 4700, 3700, 'af'], mo: [44, 29, 4300, 3400], ml: [38, 33, 1500, 1300, 'mo'], tr: [33, 38, 2700, 2200, 'mo'], as: [96, 34, 8200, 6400], zu: [81, 24, 4000, 3600, 'as'], zo: [112, 9, 4900, 4400, 'as'], oa: [125, 38, 3700, 3300, 'as'], ok: [128, 38, 1900, 1600, 'as'], oc: [147, -28, 6600, 5000] };
// In welk werelddeel een land ligt. Alleen vensters van dat werelddeel doen mee, anders staat India op een kaart met de naam Afrika
const KDEEL = {}; Object.entries({ na: 'ca us', ma: 'cu ht jm', sa: 'ar br cl co ec pe py sr uy ve', af: 'ao eg et gh ke ma mg ng rw sn ug zw', mo: 'eg iq ir jo lb sa tr', as: 'bd cn in jp kp kr mn my np ph pk th vn', oc: 'au nz' }).forEach(q => q[1].split(' ').forEach(c => { (KDEEL[c] = KDEEL[c] || []).push(q[0]); }));
const kaartNaam = (k, v) => ({ nl: vt('Nederland'), us: vt('de Verenigde Staten'), gb: vt('het Verenigd Koninkrijk'), br: vt('Brazilië'), eu: vt('Europa'), w: vt('de wereld'), na: vt('Noord-Amerika'), ma: vt('Midden-Amerika'), sa: vt('Zuid-Amerika'), af: vt('Afrika'), mo: vt('het Midden-Oosten'), as: vt('Azië'), oc: vt('Oceanië') })[k === 'w' ? KWERELD[v][4] || v : k];
// Van een punt op aarde naar een plat vlak in kilometers. De hele wereld: Equal Earth. Een deel: van boven gezien, zodat de vormen kloppen. In allebei is elk land even veel te groot of te klein
const kaartPlat = v => {
  const r = Math.PI / 180, [l0, b0] = KWERELD[v]; if (v === 'w') return (x, y) => { const t = Math.asin(.8660254 * Math.sin(y / 40 * r)), u = t * t, w = u * u * u; return [6371 * (x / 40 - l0) * r * Math.cos(t) / (.8660254 * (1.340264 - .243318 * u + w * (.006251 + .034164 * u))), -6371 * t * (1.340264 - .081106 * u + w * (.000893 + .003796 * u))]; };
  const s0 = Math.sin(b0 * r), c0 = Math.cos(b0 * r); return (x, y) => { const d = (x / 40 - l0) * r, s = Math.sin(y / 40 * r), c = Math.cos(y / 40 * r), n = 1 + s0 * s + c0 * c * Math.cos(d), k = 6371 * Math.sqrt(2 / n); return n < .25 ? null : [k * c * Math.sin(d), -k * (c0 * s - s0 * c * Math.cos(d))]; };
};
const kaartVensters = k => k === 'w' ? Object.keys(KWERELD) : Object.keys(KAARTEN[k].v);
// Een venster op een vlak van W bij H pixels: p(punt) = waar het punt komt, s = pixels per stap of kilometer. Boven blijft rand over voor de naam van het werelddeel
function kaartBeeld(k, v, W, H, rand) {
  let vak, plat; if (k === 'w') { const q = KWERELD[v], f = kaartPlat(v), m = v === 'w' ? f(11 * 40, 14 * 40) : [0, 0]; vak = [m[0] - q[2] / 2, m[1] - q[3] / 2, q[2], q[3]]; plat = f; } else { vak = KAARTEN[k].v[v]; plat = (x, y) => [x, y]; }
  const h = H - (rand || 0), s = Math.min(W / vak[2], h / vak[3]), ox = W / 2 - (vak[0] + vak[2] / 2) * s, oy = (rand || 0) + h / 2 - (vak[1] + vak[3] / 2) * s; const p = q => { const a = plat(q[0], q[1]); return a && [a[0] * s + ox, a[1] * s + oy]; }; return { v, s, W, H, p, ring: l => l.map(r => r.map(p)).filter(r => r.every(Boolean)) }; // land aan de andere kant van de aarde doet niet mee
}
const kaartOpp = r => { let a = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(a) / 2; };
// Hoe groot is een land in beeld, en past het erin? maat = de zijde van een vierkant dat even groot is, in pixels
function kaartMaat(L, B, c) { const l = B.ring(L.vorm[L.nr[c]]); if (!l.length) return { maat: 0, past: false }; let a = 0, uit = 0; l.forEach(r => { const o = kaartOpp(r); a += o; if (r.some(p => p[0] < 5 || p[1] < 5 || p[0] > B.W - 5 || p[1] > B.H - 5)) uit += o; }); return { maat: Math.sqrt(a), past: uit < a * .12 }; }
// Het venster voor een land: het hele gebied als het land daar groot genoeg is, anders het eerste kleinere waar het wel groot genoeg is
function kaartKies(k, c, W, H, min, tik) {
  const L = kaartLees(k); let best = null; kaartVensters(k).filter(v => (!tik || !/X/.test(v)) && (k !== 'w' || v === 'w' || KDEEL[c].indexOf(KWERELD[v][4] || v) >= 0)).map((v, i) => { const B = kaartBeeld(k, v, W, H, kaartRand(k, v)); const m = kaartMaat(L, B, c); if (!i) m.past = true; return [v, B, m]; }).filter(q => q[2].past).sort((a, b) => a[2].maat - b[2].maat).forEach(q => { if (!best || best[2].maat < min) best = q; }); return { B: best[1], maat: best[2].maat };
}
const kaartRand = (k, v) => k === 'w' && v !== 'w' ? 26 : 0;
const kaartPad = l => l.map(r => 'M' + r.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z').join('');
const kaartIn = (l, x, y) => { let c = false; l.forEach(r => r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; })); return c; };
const kaartVer = (l, x, y) => { let m = 1e9; l.forEach(r => r.forEach((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); })); return m; };
// Zo lang (in milliseconden) telt een tik op een nieuwe kaart nog niet
let KWACHT = 400;
// Teken een kaart in vak. o: { k = welke kaart, c = het land waar het om gaat, naam, stad = [sleutel, naam], toon = het land is meteen gekleurd, tik = het kind zoekt het zelf }
function kaart(vak, o) {
  const L = kaartLees(o.k), e = el('div', 'kaart k-' + o.k, '', vak); let B, vak0 = '', svgE, stand = o.toon ? 'vraag' : '', mis = null, bij = null, punten = {}, W = 0, H = 0, vizier = null;
  const px = c => punten[c] || (punten[c] = B.ring(L.vorm[typeof c === 'number' ? c : L.nr[c]]));
  // Een kaart die veel breder of hoger is dan het gebied, heeft alleen maar meer zee. Dan is de tekening kleiner dan het vak
  const maat = () => { const v = o.k === 'w' ? KWERELD.w.slice(2) : KAARTEN[o.k].v[kaartVensters(o.k)[0]].slice(2), a = v[0] / v[1]; W = e.clientWidth; H = Math.min(e.clientHeight, Math.round(W / a * (o.k === 'w' ? 3 : 1.25))); W = Math.min(W, Math.round(H * a * 1.6)); };
  const venster = () => { if (!o.tik || vak0 !== W + 'x' + H) B = !o.tik && !stand ? kaartBeeld(o.k, kaartVensters(o.k)[0], W, H, 0) : kaartKies(o.k, o.c, W, H, o.tik ? 36 : 30, o.tik).B; vak0 = W + 'x' + H; if (B.v === 'w' && H > W * .56) B = kaartBeeld('w', 'w', W, Math.round(W * .56), 0); H = B.H; };
  // Een naambordje bij een punt: de eerste plek waar het binnen de kaart past en niets bedekt
  const vol = [], bord = (t, x, y, r, f, kl) => {
    const b = kaartBreed(t, f) + 14, h = f + 9, past = (a, c) => a > 3 && c > 3 && a + b < W - 3 && c + h < H - 3 && vol.every(v => a + b < v[0] || a > v[2] || c + h < v[1] || c > v[3]);
    const kan = [[x - b / 2, y - r - h], [x - b / 2, y + r], [x + r, y - h / 2], [x - r - b, y - h / 2], [x + r * .7, y - r - h], [x - r * .7 - b, y - r - h], [x + r * .7, y + r], [x - r * .7 - b, y + r]]; range(4).forEach(i => kan.push([Math.max(4, Math.min(W - b - 4, x - b / 2)), y - r - h * (i + 1.6)], [Math.max(4, Math.min(W - b - 4, x - b / 2)), y + r + h * (i + .6)]));
    const q = kan.find(p => past(p[0], p[1])); if (!q) return ''; vol.push([q[0] - 2, q[1] - 2, q[0] + b + 2, q[1] + h + 2]); return `<g class="kbord ${kl || ''}"><rect x="${q[0].toFixed(1)}" y="${q[1].toFixed(1)}" width="${b.toFixed(1)}" height="${h}" rx="${h / 2.4}"/><text x="${(q[0] + b / 2).toFixed(1)}" y="${(q[1] + h / 2 + f * .36).toFixed(1)}" font-size="${f}">${t}</text></g>`;
  };
  const teken = () => {
    maat(); if (!W || !H) return; venster(); punten = {}; vol.length = 0; const land = [], ander = [], f = W < 420 || H < 300 ? 15 : 18, wel = l => l.filter(r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; r.forEach(p => { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }); return c > -9 && d > -9 && a < W + 9 && b < H + 9; });
    L.vorm.forEach((v, i) => { (i < L.codes.length ? land : ander).push(kaartPad(wel(px(i)))); }); const klein = o.k === 'eu' || o.k === 'w';
    let s = `<path class="kander${klein ? ' ook' : ''}" d="${ander.join('')}"/>`; L.k.forEach(q => { const a = B.p([q[0], q[1]]), b = B.p([q[0] + q[2], q[1] + q[3]]); s += `<rect class="kkader" x="${a[0]}" y="${a[1]}" width="${b[0] - a[0]}" height="${b[1] - a[1]}" rx="8"/>`; });
    s += `<path class="kland" d="${land.join('')}"/>`; if (L.dik.length) s += `<path class="kdik" d="${L.dik.map(r => kaartPad([r.map(B.p)]).slice(0, -1)).join('')}"/>`;
    const water = L.water.length ? `<path class="kwater" d="${kaartPad(wel(B.ring(L.water)))}"/>` : ''; s += water;
    const vlak = (c, kl) => { const m = B.p(L.mid[c]), g = Math.sqrt(px(c).reduce((a, r) => a + kaartOpp(r), 0)); s += `<path class="kvlak ${kl}" d="${kaartPad(px(c))}"/>${water}`; if (g < 20) s += `<circle class="kring ${kl}" cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="${Math.max(17, g * 1.1).toFixed(1)}"/>`; return [m[0], m[1], g]; };
    const deel = kaartRand(o.k, B.v) ? hoofdL(kaartNaam(o.k, B.v)) : ''; if (deel) vol.push([8, 2, 18 + kaartBreed(deel, f), f + 12]);
    if (mis) { const m = vlak(mis, 'mis'); s += `<path class="kkruis" d="M${m[0] - 7} ${m[1] - 7}l14 14m0 -14l-14 14"/>`; vol.push([m[0] - 9, m[1] - 9, m[0] + 9, m[1] + 9]); }
    if (stand) {
      const m = vlak(o.c, stand), st = stand === 'goed' && o.stad && L.stad[o.stad[0]], rm = m[2] < 20 ? 20 : 12; if (st) { const q = B.p(st); vol.push([q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8]); s += `<circle class="kstip" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="6"/>` + bord(o.stad[1], q[0], q[1], m[2] < 20 ? 19 : 11, f, 'st'); }
      if (o.tik && (!st || o.stad[1] !== o.naam)) s += bord(hoofdL(o.naam), m[0], m[1], rm, f);
    }
    if (mis && bij) { const m = B.p(L.mid[mis]); s += bord(hoofdL(bij), m[0], m[1], 12, f, 'mis'); }
    if (deel) s += `<text class="kdeel" x="12" y="${f + 5}" font-size="${f}">${deel}</text>`;
    if (vizier) { const [x, y] = [vizier[0] * W, vizier[1] * H]; s += ['', ' in'].map(q => `<path class="kviz${q}" d="M${x - 16} ${y}h11m10 0h11M${x} ${y - 16}v11m0 10v11"/>`).join(''); }
    const t = vt`Kaart: ${kaartNaam(o.k, B.v)}.` + (stand ? ' ' + vt`Gekleurd: ${o.naam}.` : ''); e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:${W}px;height:${H}px" role="img" aria-label="${esc(t)}">${s}</svg>`; svgE = e.firstChild;
  };
  // Betwist land dat van niemand is (L.b) geeft een '?': bij het land dat er aanspraak op maakt is dat niet goed en niet fout.
  // Welk land bedoelt het kind? Een klein land heeft ruimte om zich heen, maar midden in een ander land tikken is altijd dat andere land. In zee telt het land vlakbij; ver in zee telt niet
  const lees = (x, y) => {
    const d = px(o.c), g = Math.sqrt(d.reduce((a, r) => a + kaartOpp(r), 0)), i = range(L.vorm.length).find(n => kaartIn(px(n), x, y)), c = i === undefined ? null : L.codes[i] || '-', ver = p => Math.hypot(p[0] - x, p[1] - y); if (c === o.c) return o.c; if (c && (L.b[o.c] || []).indexOf(i) >= 0) return '?';
    if (kaartVer(d, x, y) <= (c ? Math.max(8, 26 - g / 3) : 26) && !(c && c !== '-' && ver(B.p(L.mid[c])) < ver(B.p(L.mid[o.c])))) return o.c; if (c) return c;
    let best = null, m = 24; L.codes.forEach(q => { const a = kaartVer(px(q), x, y); if (a < m) { m = a; best = q; } }); return best;
  };
  teken();
  return { e, lees, size: teken, punt: c => { const r = svgE.getBoundingClientRect(), m = B.p(L.mid[c]); return [r.left + m[0], r.top + m[1]]; }, get venster() { return B; },
    zet: (st, fout, naam) => { stand = st; mis = fout && fout !== '-' ? fout : null; bij = naam; teken(); },
    // Tikken, of met het toetsenbord: de pijltjes schuiven een kruisje over de kaart en Enter tikt. Wie nog snel op het vorige antwoord tikte, raakt de nieuwe kaart niet meteen
    op: f => {
      const t0 = Date.now(), kruis = p => { vizier = p.map(v => Math.max(.01, Math.min(.99, v))); teken(); }; e.classList.add('tik'); e.tabIndex = 0; e.setAttribute('role', 'application'); e.setAttribute('aria-label', vt`Kaart: ${kaartNaam(o.k, B.v)}.` + ' ' + vt('Zoek met de pijltjes en druk op Enter.'));
      e.addEventListener('click', ev => { if (Date.now() - t0 < KWACHT) return; const r = svgE.getBoundingClientRect(); vizier = null; e.querySelectorAll('.kviz').forEach(q => q.remove()); f(lees(ev.clientX - r.left, ev.clientY - r.top)); });
      e.addEventListener('keydown', ev => {
        const v = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (!v && ev.key !== 'Enter' && ev.key !== ' ') return; ev.preventDefault(); if (ev.repeat && !v) return;
        // Na een fout staat het kruisje op de goede plek, dus dan is Enter genoeg
        if (v) kruis(vizier ? [vizier[0] + v[0] * 10 / W, vizier[1] + v[1] * 10 / H] : [.5, .5]); else if (!vizier) kruis([.5, .5]); else { f(lees(vizier[0] * W, vizier[1] * H)); if (stand === 'kijk') { const m = B.p(L.mid[o.c]); kruis([m[0] / W, m[1] / H]); } }
      }); if (TOETS) { kruis([.5, .5]); setTimeout(() => { if (e.isConnected && TOETS) e.focus({ preventScroll: true }); }); }
    } };
}
let KMEET; const kaartBreed = (t, f) => { KMEET = KMEET || document.createElement('canvas').getContext('2d'); KMEET.font = `700 ${f}px Grandstander,sans-serif`; return KMEET.measureText(t).width; };
// Eerst de zin en dan de kaart: een langere zin maakt de kaart soms kleiner.
// Een kind zoekt een land op de kaart. Na een fout licht het goede land op, en tikt het kind daarop. Een tik in zee, ver van land, is geen fout
function kaartZoek(c, kk, o, klaar, fout) {
  const zin = t => { c.querySelector('.kzin').innerHTML = t; }; let al = false, af = false; if (TOETS) zin(vt('Zoek met de pijltjes en druk op Enter.'));
  kk.op(x => {
    if (af) return; if (x === o.c) { af = true; zin(o.stad ? vt`Goed zo! ${o.stad[1]} is de hoofdstad.` : vt('Goed zo!')); kk.zet('goed'); klaar(); return; } if (al) return; if (x === '?') { zin(vt('Tik op de kaart.')); zeg(vt('Tik op de kaart.')); return; } if (!x) { zin(vt('Tik op het land.')); zeg(vt('Tik op het land.')); return; }
    al = true; const t = vt`Kijk, hier is het: ${o.naam}.`; zin(`${t} ${vt('Tik erop.')}`); kk.zet('kijk', x, o.heet(x)); fout(`${t} ${vt('Tik erop.')}`);
  });
}

// ---------- De vragen met een kaart ----------
// Op welke kaart staat een niveau, en hoe heten de delen? heet(code) = [naam, hoofdstad, de naam van de stip, de naam na 'waar ligt']
const kaartVan = d => d ? { k: d === 1 ? 'eu' : 'w', heet: c => { const p = landen()[d].find(p => landC(d, p) === c); return p && [p[0], p[1], c, p.van || p[0]]; } }
  : isNl() ? { k: 'nl', heet: c => { const p = LANDN['nl-' + c]; return p && [p[0], p[1], p[1], p[0]]; } } : { k: vaardig('placesnl').slice(-2), heet: c => { const r = streken()[c]; return r && [r[0], r[1], r[1], streekVan(c)]; } };
// De kaart bij een vraag. toon: het land is de vraag en mag meteen gekleurd zijn. Anders is de kaart leeg tot het goede antwoord er is, want de kaart mag het antwoord niet verklappen
const kaartBij = (d, c, toon, plaats) => { const K1 = kaartVan(d), h = K1.heet(c); return { k: K1.k, c, naam: h[0], stad: plaats ? [plaats, plaats] : h[1] ? [h[2], h[1]] : null, toon }; };
// Waar ligt ...? In het Portugees hoort er een lidwoord bij: van 'da França' naar 'a França'. Een naam in het meervoud heeft een andere zin
const kaartWaar = (d, h, f) => {
  if (isNl()) return /^de (V|F)/.test(h[0]) ? vt`Waar liggen ${f(h[0])}?` : vt`Waar ligt ${f(h[0])}?`;
  const T = inh(d ? 'land' : 'regio'), m = h[3].match(/^d([ao]s?) (.+)$/), n = m ? m[1] + ' ' + f(m[2]) : f(h[0]); return vulV(m && m[1][1] && T.waren || T.waar, n);
};
// Is een land groot genoeg om op te tikken, ook op een kleine telefoon? Anders vragen we het niet
const kaartTikt = perTaal(() => ({})), kaartKan = (d, c) => { const T = kaartTikt(), k = d + c; return T[k] === undefined ? T[k] = kaartKies(kaartVan(d).k, c, 290, 210, 36, 1).maat >= 9 : T[k]; };
const kaartVraag = (d, c) => { const K1 = kaartVan(d), h = K1.heet(c), tik = vt('Tik op de kaart.'); return { q: `<h2>${kaartWaar(d, h, x => `<em>${x}</em>`)}</h2><p class="tip kzin">${tik}</p>`, say: `${kaartWaar(d, h, x => x)} ${tik}`, kaart: Object.assign(kaartBij(d, c), { tik: 1, heet: x => (K1.heet(x) || [''])[0] }) }; };
// Een ronde: zeven vragen over hoofdsteden en plaatsen, en drie keer zoeken op de kaart. Zoeken gaat over een land dat net aan de beurt was: eerst zien, dan zelf vinden.
// Het telt niet als bewijs: het onderdeel betekent dat een kind de hoofdstad kent, en dat zie je niet aan een tik op de kaart. In een proef wordt niet gezocht
const KAARTL = 7, KAARTR = [0, 1, 2, -1, 3, 4, -1, 5, 6, -1];
function kaartRonde(api, L, vraag, code) {
  if (api.proef) return kies(api, L.length, vraag); const d = api.d, al = [], K1 = kaartVan(d);
  return kies(api, KAARTR.length, i => {
    if (KAARTR[i] >= 0) return vraag(KAARTR[i]); const n = KAARTR.slice(0, i).filter(x => x >= 0).length, straks = L.slice(n).filter(it => it[2] !== ':').map(code), mag = c => al.indexOf(c) < 0 && straks.indexOf(c) < 0 && kaartKan(d, c);
    let l = L.slice(0, n).map(code).filter((c, j, a) => a.indexOf(c) === j && mag(c)); if (l.length > 1) l.pop(); if (!l.length) l = kaartLees(K1.k).codes.filter(c => K1.heet(c) && mag(c)); const c = pick(l); al.push(c); return kaartVraag(d, c);
  });
}
