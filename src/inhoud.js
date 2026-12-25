// ---------- Inhoud per taal ----------
// Eén voorwerp per taal, met alles wat een taal anders heeft: woorden, vragen, geld, klok, hoofdsteden, spelling.
// inhoud_en.js, inhoud_engb.js en inhoud_pt.js vullen het; tools/taalcheck.mjs kijkt het na. De vorm staat in tools/INHOUD.md.
const INHOUD = {};
// Brits Engels is Amerikaans Engels met verschillen. Een onderdeel met namen wordt aangevuld, een lijst of zin wordt vervangen.
// anders: 'color>colour gray>grey' geldt voor elk heel woord dat uit het Amerikaans komt, ook als er een [gat] in zit. Niet voor sleutels, en niet voor wat het Brits zelf schrijft.
// vervang: { 'hele Amerikaanse tekst of regel': 'Britse tekst' } verandert één ding in een lijst. '' haalt het weg, ook een naam met die tekst, en het hele rijtje als het de eerste van een rijtje is.
const INHEEL = ['quiz', 'geld', 'regio', 'maat', 'klok'], INNIET = ['anders', 'vervang'];
function inhoudSamen(basis, eigen, meld) {
  const paar = {}, isO = o => o && typeof o === 'object' && !Array.isArray(o), heeft = (o, k) => Object.prototype.hasOwnProperty.call(o, k), V = eigen.vervang || {}; (eigen.anders || '').split(' ').filter(Boolean).forEach(p => { const q = p.split('>'); paar[q[0]] = q[1]; });
  const hoofd = (v, n) => v === v.toUpperCase() && v.length > 1 ? n.toUpperCase() : v[0] !== v[0].toLowerCase() ? n[0].toUpperCase() + n.slice(1) : n, nieuw = w => heeft(paar, w.toLowerCase()) ? hoofd(w, paar[w.toLowerCase()]) : w;
  const woord = t => t.replace(/[A-Za-z]+/g, nieuw);
  // Een woord met een gat: wat voor en na het gat staat moet gelijk blijven, dan verandert alleen het gat. Het oude goede antwoord wordt een fout antwoord.
  // Is alleen het begin anders (turtle[s], tortoise[s]), dan blijft het gat. Lukt geen van beide, dan krijgt meld null: die regel moet in vervang
  const regel = t => {
    const m = t.match(/([A-Za-z]*)\[([A-Za-z]+)\]([A-Za-z]*)/); if (!m) return woord(t); const oud = m[1] + m[2] + m[3], n = nieuw(oud), past = n !== oud && n.length > m[1].length + m[3].length && n.slice(0, m[1].length) === m[1] && n.slice(n.length - m[3].length) === m[3], p = t.split('|'), staart = m[2] + m[3], kop = n !== oud && !past && n.slice(-staart.length) === staart ? n.slice(0, -staart.length) : null; if (kop) p[0] = p[0].replace(m[0], `${kop}[${m[2]}]${m[3]}`); else if (meld && (n !== oud ? !past : m[1] && nieuw(m[1]) !== m[1])) meld(t, null); if (!past) return p.map((x, i) => i === 1 || i === 3 || i === 4 ? x : x.replace(/[A-Za-z[\]]+/g, w => /[[\]]/.test(w) ? w : nieuw(w))).join('|');
    const gat = n.slice(m[1].length, n.length - m[3].length); p[0] = p[0].replace(m[0], '\u0001').replace(/[A-Za-z]+/g, nieuw).replace('\u0001', `${m[1]}[${gat}]${m[3]}`); if (p[1]) p[1] = p[1].split(' ').map(x => x === gat ? m[2] : x).join(' '); if (meld) meld(t, p.join('|')); return p.join('|');
  };
  const tekst = t => heeft(V, t) ? V[t] : t.indexOf('\n') >= 0 || /\[[^\]]+\]/.test(t) ? t.split('\n').map(l => heeft(V, l) ? V[l] : regel(l)).filter(Boolean).join('\n') : woord(t), weg = x => heeft(V, x) && !V[x];
  const om = v => typeof v === 'string' ? tekst(v) : Array.isArray(v) ? v.filter(x => !weg(x) && !(Array.isArray(x) && weg(x[0]))).map(om) : isO(v) ? Object.keys(v).reduce((r, k) => { if (!weg(v[k])) r[k] = om(v[k]); return r; }, {}) : v;
  const uit = om(basis); Object.keys(eigen).forEach(k => { if (INNIET.indexOf(k) < 0) uit[k] = isO(eigen[k]) && isO(uit[k]) && INHEEL.indexOf(k) < 0 ? Object.assign({}, uit[k], eigen[k]) : eigen[k]; });
  return uit;
}
// De tijd in woorden. h loopt van 0 tot en met 23. hoe: 'digi' = 3:30, 'digi24' = de digitale klok op het moeilijkste niveau, 'dag' = half 4 's middags
function inhoudTijd(K, h, m, hoe) {
  const u = (h + 11) % 12 + 1, n = u % 12 + 1, mm = (m < 10 ? '0' : '') + m, ap = K.ap[h < 12 ? 0 : 1] || '', vul = t => t.replace('{u}', u).replace('{n}', n).replace('{mm}', mm).replace('{HH}', (h < 10 ? '0' : '') + h).replace('{ap}', ap);
  if (hoe === 'digi') return vul(K.digi); if (hoe === 'digi24') return vul(K.digidag);
  const t0 = K.t[m], t = vul((t0.indexOf('{n}') < 0 ? u : n) === 1 && K.een[m] !== undefined ? K.een[m] : t0);
  // vast: tijden met een eigen naam op een klok van 24 uur, zoals noon en meio-dia
  if (hoe !== 'dag') return t; if (K.vast && K.vast[h + ':' + mm]) return K.vast[h + ':' + mm]; let d = K.dag[0][1]; K.dag.forEach(x => { if (h >= x[0]) d = x[1]; }); return d.replace('{t}', t);
}
// Een bedrag in centen, geschreven en gezegd
function inhoudGeld(G, R, v, heel) { const t = heel ? String(v / 100) : (v / 100).toFixed(2).replace('.', R.komma), s = G.spatie ? ' ' : ''; return G.voor ? G.teken + s + t : t + s + G.teken; }
function inhoudGeldZeg(G, v) { const h = Math.floor(v / 100), c = v % 100, a = h + ' ' + G.heel[h === 1 ? 0 : 1], b = c + ' ' + G.cent[c === 1 ? 0 : 1]; return !c ? a : !h ? b : a + ' ' + G.en + ' ' + b; }
// Hoe een munt eruitziet, met de tekenhulpjes van art.js: rond, of met zeven licht gebogen kanten zoals de Britse 20 en 50 pence
function inhoudMunt(s, groot) {
  const vorm = (r, k) => { if (s[4] !== 7) return C(50, 50, r, k); const p = i => [50 + r * Math.sin(i * Math.PI * 2 / 7), 50 - r * Math.cos(i * Math.PI * 2 / 7)].map(x => x.toFixed(1)).join(' '); let d = 'M' + p(0); for (let i = 1; i < 8; i++) d += `A${r * 1.95} ${r * 1.95} 0 0 1 ${p(i)}`; return P(d + 'Z', k); };
  return svg(vorm(s[4] === 7 ? 47 : 44, s[2]) + vorm(s[4] === 7 ? 40 : 34, s[3]) + tx(s[1], 50, groot ? 64 : 61, groot ? 42 : 32, K), 100, 100);
}
// Een woord met zijn lidwoord. lid: { el: 'pez sol', la: 'luna copo_de_nieve' }; een woord dat er niet in staat, heeft er geen
const inhoudLid = (lid, w) => { const k = Object.keys(lid || {}).filter(l => lid[l].split(/\s+/).indexOf(w.replace(/ /g, '_')) >= 0)[0]; return k === undefined ? w : k + (/’$/.test(k) ? '' : ' ') + w; };
// Eén regel van de krant: zin met [gat]|foute keuzes|hulp a;b;c|welke uitleg|eigen naam in de opslag. In een keuze en in het gat is _ een spatie
function inhoudKrant(soort, S, regel) {
  const p = regel.split('|'), m = p[0].match(/^(.*?)([^\s“‘"(]*)\[(.+?)\]([^\s.,:;?!”"’)]*)(.*)$/); if (!m) return null;
  const spatie = t => t.replace(/_/g, ' '), goed = spatie(m[3]), woord = (m[2] + goed + m[4]).toLowerCase(), h = (p[2] || '').split(';'), o = (p[1] ? p[1].split(' ').concat(m[3]) : (S.keuze || '').split(' ')).map(spatie).filter((x, i, l) => x && l.indexOf(x) === i);
  const hoofd = t => t ? t[0].toUpperCase() + t.slice(1) : t, van = t => typeof t !== 'object' ? t : p[3] && t[p[3]] !== undefined ? t[p[3]] : t[goed] !== undefined ? t[goed] : t.anders;
  const vul = t => t && t.replace(/\{([wWga-f])\}/g, (x, l) => l === 'w' ? woord : l === 'W' ? hoofd(woord) : l === 'g' ? goed : h['abcdef'.indexOf(l)] || x);
  return { id: soort + ':' + (p[4] || woord), soort, begin: m[1], kop: m[2], goed, na: m[4], eind: m[5], woord, zin: spatie(p[0].replace(/[[\]]/g, '')), o, tip: vul(van(S.tip)), regel: vul(van(S.regel)) };
}
