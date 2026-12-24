// ---------- Inhoud per taal ----------
// Eén voorwerp per taal, met alles wat een taal anders heeft: woorden, vragen, geld, klok, hoofdsteden, spelling.
// inhoud_en.js, inhoud_engb.js en inhoud_pt.js vullen het; tools/taalcheck.mjs kijkt het na. De vorm staat in tools/INHOUD.md.
const INHOUD = {};
// Brits Engels is Amerikaans Engels met verschillen. Een onderdeel met namen wordt aangevuld, een lijst of zin wordt vervangen.
// anders: 'color>colour gray>grey' geldt voor elk heel woord dat uit het Amerikaans komt, niet voor sleutels en niet voor wat het Brits zelf schrijft.
const INHEEL = ['quiz', 'geld', 'regio', 'maat', 'klok', 'krant'];
function inhoudSamen(basis, eigen) {
  const paar = {}, isO = o => o && typeof o === 'object' && !Array.isArray(o); (eigen.anders || '').split(' ').filter(Boolean).forEach(p => { const q = p.split('>'); paar[q[0]] = q[1]; });
  const hoofd = (v, n) => v === v.toUpperCase() && v.length > 1 ? n.toUpperCase() : v[0] !== v[0].toLowerCase() ? n[0].toUpperCase() + n.slice(1) : n;
  const woord = t => t.replace(/[A-Za-z]+/g, w => Object.prototype.hasOwnProperty.call(paar, w.toLowerCase()) ? hoofd(w, paar[w.toLowerCase()]) : w);
  // Zinnen van de krant houden hun gat: een woord met [ ] erin verandert niet
  const om = v => typeof v === 'string' ? woord(v) : Array.isArray(v) ? v.map(om) : isO(v) ? Object.keys(v).reduce((r, k) => { r[k] = om(v[k]); return r; }, {}) : v;
  const uit = om(basis);
  Object.keys(eigen).forEach(k => { if (k !== 'anders') uit[k] = isO(eigen[k]) && isO(uit[k]) && INHEEL.indexOf(k) < 0 ? Object.assign({}, uit[k], eigen[k]) : eigen[k]; });
  // Een zin van de krant die in het Brits anders is: krantanders: { 'Amerikaanse regel': 'Britse regel' }; '' haalt hem weg
  const ka = eigen.krantanders; if (ka && uit.krant) { delete uit.krantanders; uit.krant = Object.assign({}, uit.krant, { niveau: basis.krant.niveau.map((n, i) => Object.keys(n).reduce((r, s) => { const van = n[s].split('\n'), nu = uit.krant.niveau[i][s].split('\n'); r[s] = van.map((l, j) => ka[l] === undefined ? nu[j] : ka[l]).filter(Boolean).join('\n'); return r; }, {})) }); }
  return uit;
}
// De tijd in woorden. h loopt van 0 tot en met 23. hoe: 'digi' = 3:30, 'digi24' = de digitale klok op het moeilijkste niveau, 'dag' = half 4 's middags
function inhoudTijd(K, h, m, hoe) {
  const u = (h + 11) % 12 + 1, n = u % 12 + 1, mm = (m < 10 ? '0' : '') + m, ap = K.ap[h < 12 ? 0 : 1] || '', vul = t => t.replace('{u}', u).replace('{n}', n).replace('{mm}', mm).replace('{HH}', (h < 10 ? '0' : '') + h).replace('{ap}', ap);
  if (hoe === 'digi') return vul(K.digi); if (hoe === 'digi24') return vul(K.digidag);
  const t0 = K.t[m], t = vul((t0.indexOf('{n}') < 0 ? u : n) === 1 && K.een[m] !== undefined ? K.een[m] : t0);
  if (hoe !== 'dag') return t; let d = K.dag[0][1]; K.dag.forEach(x => { if (h >= x[0]) d = x[1]; }); return d.replace('{t}', t);
}
// Een bedrag in centen, geschreven en gezegd
function inhoudGeld(G, R, v, heel) { const t = heel ? String(v / 100) : (v / 100).toFixed(2).replace('.', R.komma), s = G.spatie ? ' ' : ''; return G.voor ? G.teken + s + t : t + s + G.teken; }
function inhoudGeldZeg(G, v) { const h = Math.floor(v / 100), c = v % 100, a = h + ' ' + G.heel[h === 1 ? 0 : 1], b = c + ' ' + G.cent[c === 1 ? 0 : 1]; return !c ? a : !h ? b : a + ' ' + G.en + ' ' + b; }
// Eén regel van de krant: zin met [gat]|foute keuzes|hulp a;b;c|welke uitleg|eigen naam in de opslag
function inhoudKrant(soort, S, regel) {
  const p = regel.split('|'), m = p[0].match(/^(.*?)([^\s“‘"(]*)\[(.+?)\]([^\s.,:;?!”"’)]*)(.*)$/); if (!m) return null;
  const goed = m[3], woord = (m[2] + goed + m[4]).toLowerCase(), h = (p[2] || '').split(';'), o = (p[1] ? p[1].split(' ').concat(goed) : (S.keuze || '').split(' ')).filter((x, i, l) => x && l.indexOf(x) === i);
  const hoofd = t => t ? t[0].toUpperCase() + t.slice(1) : t, van = t => typeof t !== 'object' ? t : p[3] && t[p[3]] !== undefined ? t[p[3]] : t[goed] !== undefined ? t[goed] : t.anders;
  const vul = t => t && t.replace(/\{([wWga-f])\}/g, (x, l) => l === 'w' ? woord : l === 'W' ? hoofd(woord) : l === 'g' ? goed : h['abcdef'.indexOf(l)] || x);
  return { id: soort + ':' + (p[4] || woord), soort, begin: m[1], kop: m[2], goed, na: m[4], eind: m[5], woord, zin: p[0].replace(/[[\]]/g, ''), o, tip: vul(van(S.tip)), regel: vul(van(S.regel)) };
}
