// ---------- Basis ----------
const KEY = 'wiebelwoud1';
let S = { lvl: 0, stars: 0, snd: true, me: { k: 0, hat: 'bloemen', bg: 0 } };
let EERDER = false; // speelde hier al iemand?
try { EERDER = localStorage.getItem(KEY) !== null; const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (o && typeof o === 'object' && !Array.isArray(o)) S = Object.assign(S, o); } catch (e) { }
// Opgeslagen gegevens kunnen oud of beschadigd zijn: alles wat niet klopt, krijgt een veilige waarde. Ook voor elk kind in S.prof (profiel.js).
const NAKIJK = []; // wat de spellen zelf nakijken, met elkKind()
const schoon = S => {
  const heel = (v, min, max, d) => Number.isInteger(v) && v >= min && v <= max ? v : d, vijf = (l, max) => [0, 1, 2, 3, 4].map(i => heel(Array.isArray(l) ? l[i] : 0, 0, max, 0)), obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  if (!S || typeof S !== 'object') S = {}; S.lvl = heel(S.lvl, 0, 4, 0); S.blad = S.blad === 1 ? 1 : 0; S.snd = S.snd !== false; S.muz = S.muz === undefined ? S.snd : S.muz !== false; if (!Array.isArray(S.ster)) { const n = heel(S.stars, 0, 1e6, 0); S.ster = [0, 0, 0, 0, 0]; S.ster[S.lvl] = n; } S.ster = vijf(Array.isArray(S.ster) ? S.ster.map(v => typeof v === 'number' && v > 1e6 ? 1e6 : v) : S.ster, 1e6); S.dif = vijf(S.dif, 2); if (!S.gd || typeof S.gd !== 'object' || Array.isArray(S.gd)) S.gd = {}; for (const k in S.gd) if (![0, 1, 2].includes(S.gd[k])) delete S.gd[k];
  if (S.donker !== true && S.donker !== false) delete S.donker; if (!heeftTaal(S.taal)) delete S.taal;
  const m = obj(S.me), me = { k: heel(m.k, 0, 4, 0), bg: heel(m.bg, 0, 4, 0) }; [['hat', HAT], ['face', FACE], ['neck', NECK], ['hand', HAND]].forEach(r => { me[r[0]] = typeof m[r[0]] === 'string' && Object.prototype.hasOwnProperty.call(r[1], m[r[0]]) ? m[r[0]] : ''; }); S.me = me;
  const vr = obj(S.vers); S.vers = {}; Object.keys(vr).slice(0, 40).forEach(k => { if (/^[A-Za-z]+\d$/.test(k) && Array.isArray(vr[k])) S.vers[k] = vr[k].filter((v, i) => heel(v, 0, 499, -1) >= 0 && vr[k].indexOf(v) === i); });
  const jp = Array.isArray(S.jap) ? S.jap : []; S.jap = [0, 1, 2].map(i => heel(jp[i], 0, 0xffffff, 0));
  const dt = obj(S.dt); S.dt = {}; Object.keys(dt).forEach(k => { S.dt[k] = heel(dt[k], 0, 2, 0); }); S.dagen = (Array.isArray(S.dagen) ? S.dagen : []).filter(t => typeof t === 'string'); S.eigen = (Array.isArray(S.eigen) ? S.eigen : []).filter(q => Array.isArray(q) && q.length > 2 && q.every(t => typeof t === 'string')); const av = obj(S.av); S.av = {}; Object.keys(av).forEach(k => { if (/^\d+$/.test(k) && heel(av[k], 1, 8, 0)) S.av[k] = av[k]; }); NAKIJK.forEach(f => f(S)); leerSchoon(S); return S;
};
schoon(S);
// Een spel dat zelf iets bewaart, kijkt het na bij elk kind: nu, en later als er gewisseld wordt
const elkKind = f => { NAKIJK.push(f); f(S); Object.keys(S.prof || {}).forEach(k => { if (k.slice(0, 2) === 'n:') f(S.prof[k]); }); };
donkerZet();
let SND0 = null; // geluid dat een luisterspel tijdelijk aanzet
let VOLT = 0; // wanneer we voor het laatst zeiden dat de opslag vol is
const save = () => { samen(); if (schrijfS()) return true; if (Date.now() - VOLT > 60000) { VOLT = Date.now(); setTimeout(() => { const m = el('div', 'melding vol', vt('Let op: de opslag van dit apparaat is vol of staat uit. Sterren, namen en kleren worden nu niet bewaard.'), document.body); m.setAttribute('role', 'status'); setTimeout(() => m.remove(), 6000); }, 400); } return false; };
const app = document.getElementById('app');
const rnd = n => Math.floor(Math.random() * n);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
function el(tag, cls, html, par) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (par) par.appendChild(e); return e; }
function btn(cls, html, par, fn, label) { const b = el('button', cls, html, par); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; }
const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const sprite = s => { const i = new Image(); i.src = uri(s); return i; };

// ---------- Geluid en stem ----------
let ac, BUS = null, LANG = null;
const uitgang = () => BUS || ac.destination;
function stilLang() { if (LANG) { try { LANG.disconnect(); } catch (e) { } LANG = null; } }
// Speelt een langer geluid dat ophoudt als je weggaat of iets anders laat horen
function lang(f) { stilLang(); if (!S.snd) return; try { note(1, 0, .01, 'sine', .0001); LANG = ac.createGain(); LANG.connect(ac.destination); BUS = LANG; f(); } catch (e) { } BUS = null; }
function geluidAan() { if (document.hidden) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => { }); } } catch (e) { } }
function note(f, t, d, type, v) { if (S.snd) toon(f, t, d, type, v); }
function toon(f, t, d, type, v) {
  try {
    geluidAan();
    const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + (t || 0); d = d || .18;
    o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v || .22, n + .015); g.gain.exponentialRampToValueAtTime(.001, n + d);
    o.connect(g); g.connect(uitgang()); o.start(n); o.stop(n + d + .02);
  } catch (e) { }
}
const good = () => { note(660, 0, .14); note(880, .09, .22); };
const bad = () => note(190, 0, .22, 'sine', .25);
const tick = () => note(520, 0, .07, 'sine', .14);
const tada = () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .12, .3));
// taal: alleen voor een woord uit een andere taal dan die van het spel. Zonder goede stem blijft het stil (zie taal.js)
function zeg(t, taal) {
  if (!S.snd || !t) return; t = persoonlijk(t); MZzacht = Date.now() + 700 + t.length * 80;
  try {
    if (window.Android && Android.zeg) return taal && Android.zegIn ? Android.zegIn(t, taal) : Android.zeg(t);
    if (window.speechSynthesis) { speechSynthesis.cancel(); const nl = isNl() && !taal, st = nl ? null : stemVoor(taal || TAAL); if (!nl && st === null) return void (MZzacht = 0); const u = new SpeechSynthesisUtterance(t); u.lang = taal || TAAL; if (st) u.voice = st; u.rate = .95; speechSynthesis.speak(u); }
  } catch (e) { }
}
const stil = () => { try { if (window.Android && Android.stil) Android.stil(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } };

// ---------- Knoppictogrammen ----------
const ic = (d, c) => svg(line(d, 9, c || '#fff'), 100, 100);
const IC = {
  home: ic('M14 50 L50 16 L86 50 M26 44 V84 H74 V44', K),
  say: svg(P('M12 38 H32 L56 16 V84 L32 62 H12Z', '#fff') + line('M70 36 Q80 50 70 64 M82 24 Q98 50 82 76', 8, '#fff'), 100, 100),
  praat: svg(P('M10 16 H90 Q96 16 96 24 V62 Q96 70 88 70 H48 L26 90 V70 H14 Q4 70 4 62 V24 Q4 16 10 16Z', '#fff') + C(30, 43, 7, K) + C(50, 43, 7, K) + C(70, 43, 7, K), 100, 100),
  noot: uit => svg(line('M34 74 V24 L78 16 V64', 8, '#fff') + E(24, 76, 13, 10, '#fff') + E(68, 66, 13, 10, '#fff') + (uit ? line('M10 10 L92 92', 16, '#173b42') + line('M10 10 L92 92', 9, '#ff6b5e') : ''), 100, 100),
  mute: svg(P('M12 38 H32 L56 16 V84 L32 62 H12Z', '#fff') + line('M70 38 L92 62 M92 38 L70 62', 9, '#fff'), 100, 100),
  star: svg(P(starPath(50, 54, 46, 21), '#ffd24a'), 100, 100),
  leaf: pSvg('blad'),
  // Voor op een knop met tekst; ze nemen de kleur van de tekst over
  trap: ic('M10 86 H34 V62 H58 V38 H82 V12', 'currentColor'), weer: svg(line('M80 36 A34 34 0 1 0 84 56', 10, 'currentColor') + P('M92 14 L88 48 L60 32Z', 'currentColor'), 100, 100), huis: ic('M12 50 L50 16 L88 50 M26 44 V84 H74 V44', 'currentColor'), verder: ic('M12 50 H84 M56 20 L86 50 L56 80', 'currentColor'),
  lijst: svg([[12, 12], [54, 12], [12, 54], [54, 54]].map(q => R(q[0], q[1], 34, 34, 'currentColor', 8)).join(''), 100, 100), klaar: svg(P(starPath(50, 54, 46, 21), 'currentColor'), 100, 100), kruis: ic('M24 24 L76 76 M76 24 L24 76', 'currentColor'),
  lees: svg(P('M12 38 H32 L56 16 V84 L32 62 H12Z', 'currentColor') + line('M70 36 Q80 50 70 64 M82 24 Q98 50 82 76', 8, 'currentColor'), 100, 100), blad: svg(P('M88 10 Q92 86 34 88 L12 94 L16 70 Q14 12 88 10Z', 'currentColor'), 100, 100),
  half: svg(C(50, 50, 46, '#fff') + R(30, 26, 14, 48, K, 5) + R(56, 26, 14, 48, K, 5), 100, 100),
  terug: ic('M36 16 L12 40 L36 64 M14 40 H62 A23 23 0 0 1 62 86 H34', 'currentColor'),
  start: svg(P('M22 10 L90 50 L22 90Z', K), 100, 100),
  oog: svg(P('M4 50 Q50 4 96 50 Q50 96 4 50Z', '#fff') + C(50, 50, 19, K) + C(56, 44, 6, '#fff') + `<path d="M4 50 Q50 4 96 50 Q50 96 4 50Z" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>`, 100, 100)
};
// Een knop met een plaatje naast de tekst, voor wie nog niet leest
const knopI = (cls, ic, t, par, f) => btn(cls + ' ki', `<i aria-hidden="true">${IC[ic]}</i><span>${t}</span>`, par, f);
// Een knop met een plaatje ervoor, voor wie nog niet kan lezen
const metIc = (i, t) => `<i class="kic" aria-hidden="true">${i}</i>${t}`;
// Een gesproken aanwijzing na een fout. Niet bij elke tik opnieuw, dat wordt te druk.
function wenk(api, t) { if (Date.now() - (api.wenk || 0) < 4000) return; api.wenk = Date.now(); zeg(t); }
// Wacht tot de stem ongeveer klaar is; zonder stem alleen ms
function naStem(api, f, ms) { api.later(() => { const r = MZzacht - Date.now(); if (S.snd && r > 0) api.later(f, r); else f(); }, ms); }

// Twee knoppen: de luidspreker is voor geluiden en praten, het muzieknootje alleen voor muziek
function geluidKnoppen(par, cls, weer) {
  const g = btn(cls, '', par, () => { SND0 = null; S.snd = !S.snd; save(); if (S.snd) weer(); else { stil(); stilLang(); } toon(); }), m = btn(cls, '', par, () => { S.muz = !S.muz; save(); tick(); if (S.muz) muziekAan(); muziekTik(); toon(); });
  const toon = () => { g.innerHTML = S.snd ? IC.say : IC.mute; m.innerHTML = IC.noot(!S.muz); g.setAttribute('aria-label', vt('Geluid en stem')); g.setAttribute('aria-pressed', S.snd); m.setAttribute('aria-label', vt('Muziek')); m.setAttribute('aria-pressed', S.muz); }; toon(); return toon;
}

// Donker of licht: zoals de tablet staat ingesteld, tot je zelf kiest
// De Android-app vertelt zelf of de tablet op donker staat; in de browser zegt prefers-color-scheme het
function tabletDonker() { try { if (window.Android && Android.nacht) return !!Android.nacht(); } catch (e) { } return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
function donkerNu() { return S.donker === true || (S.donker !== false && tabletDonker()); }
// Wat er nu op het scherm staat. Tekeningen gebruiken dit, zodat een spel niet half licht en half donker wordt
// als de tablet tijdens het spel van stand verandert.
const donkerAan = () => document.documentElement.classList.contains('ww-donker');
// Mengt een kleur met een donkere kleur van dezelfde tint, zodat lucht blauw blijft en zand bruin
const meng = (c, d) => {
  const a = parseInt(c.slice(1), 16), v = [16, 8, 0].map(s => ((a >> s) & 255) / 255), hi = Math.max(...v), lo = Math.min(...v), l = (hi + lo) / 2, z = hi - lo;
  const sat = z ? z / (1 - Math.abs(2 * l - 1)) : 0, h = !z ? 0 : hi === v[0] ? ((v[1] - v[2]) / z + 6) % 6 : hi === v[1] ? (v[2] - v[0]) / z + 2 : (v[0] - v[1]) / z + 4;
  const L = .07 + l * .15 + (1 - d) * .14, S2 = Math.min(sat, .55), C = (1 - Math.abs(2 * L - 1)) * S2, X = C * (1 - Math.abs(h % 2 - 1)), m = L - C / 2, k = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][Math.floor(h) % 6];
  return '#' + k.map(q => Math.round((q + m) * 255).toString(16).padStart(2, '0')).join('');
};
const lichtKl = (c, g) => { const a = parseInt(c.slice(1), 16); return (Math.max(a >> 16, (a >> 8) & 255, a & 255) + Math.min(a >> 16, (a >> 8) & 255, a & 255)) / 510 > (g || .6); };
const dk = (c, d) => donkerAan() ? meng(c, d) : c;
function donkerZet() {
  const d = donkerNu(); document.documentElement.classList.toggle('ww-donker', d); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = d ? '#12232a' : '#bfe8ee';
  // Voor de volgende start: 1 donker, 0 licht, of 'tablet' als je nog niet gekozen hebt
  const keuze = S.donker === true ? 1 : S.donker === false ? 0 : -1;
  try { localStorage.setItem('wiebelwoud-donker', keuze < 0 ? 'tablet' : String(keuze)); if (window.Android && Android.achter) Android.achter(keuze, d); } catch (e) { }
}
// Verandert de tablet van licht naar donker, dan volgt het beginscherm meteen; een spel pas bij het volgende scherm,
// omdat de tekening van een spel bij het begin zijn kleuren kiest
function nachtVeranderd() { if (S.donker === undefined && donkerNu() !== donkerAan() && app.querySelector('.home')) home(); }
function donkerKnop(par) {
  const k = btn('info', '', par, () => { S.donker = !donkerNu(); save(); donkerZet(); tick(); if (app.querySelector('.home')) { home(); const n = app.querySelectorAll('.hkn button')[3]; if (n && TOETS) n.focus(); } else toon(); }), toon = () => { const d = donkerNu(); k.innerHTML = d ? svg(C(50, 50, 22, '#ffd24a') + line('M50 8 V20 M50 80 V92 M8 50 H20 M80 50 H92 M20 20 L28 28 M72 72 L80 80 M80 20 L72 28 M28 72 L20 80', 8, '#ffd24a'), 100, 100) : svg(P('M64 10 A42 42 0 1 0 90 66 A34 34 0 1 1 64 10Z', '#fff6e0'), 100, 100); k.setAttribute('aria-label', vt('Donker scherm')); k.setAttribute('aria-pressed', d); };
  toon(); return toon;
}
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', nachtVeranderd); } catch (e) { }

// ---------- Schermen ----------
let cur = null, tok = 0, ZEGD = ''; // ZEGD: bij 4 tot en met 7 jaar hoor je welke moeilijkheid je koos
let PAUZE = false, RUST = 0;
// Een dubbele tik op een knop mag niet ook nog iets op het volgende scherm doen
['click', 'pointerdown'].forEach(t => document.addEventListener(t, e => { if (e.isTrusted && Date.now() < RUST) { e.stopPropagation(); e.preventDefault(); } }, true));
const rust = ms => { RUST = Date.now() + (ms || 320); };
// Een tip kost sterren, dus een dubbele tik telt één keer
const eens = f => { let t = 0; return () => { if (Date.now() - t < 700) return; t = Date.now(); f(); }; };
// Bij een tik met twee vingers tegelijk, of met een vinger die een beetje schuift, stuurt de browser geen klik. Dan doen wij het.
const VING = new Map(); let WACHT = [], SCROL = 0;
const knopVan = e => e.target && e.target.closest && e.target.closest('#app button');
document.addEventListener('touchstart', e => { const b = e.isTrusted && knopVan(e); if (b) { b.zelf = 0; if (Date.now() >= RUST && Date.now() - SCROL > 150) [...e.changedTouches].forEach(t => VING.set(t.identifier, { b, x: t.clientX, y: t.clientY })); } }, { capture: true, passive: true });
// Wie een lijst laat glijden en met een vinger stopt, wil niets kiezen
document.addEventListener('touchcancel', () => VING.clear(), { capture: true, passive: true });
document.addEventListener('scroll', () => { VING.clear(); SCROL = Date.now(); }, { capture: true, passive: true });
document.addEventListener('touchend', e => [...e.changedTouches].forEach(t => {
  const v = VING.get(t.identifier); VING.delete(t.identifier); if (!v || Math.hypot(t.clientX - v.x, t.clientY - v.y) > 48 || !v.b.contains(document.elementFromPoint(t.clientX, t.clientY))) return;
  WACHT.push(v); setTimeout(() => { WACHT = WACHT.filter(q => q !== v); if (v.klik || !v.b.isConnected || Date.now() < RUST) return; v.b.zelf = Date.now(); v.b.click(); }, 80);
}), { capture: true, passive: true });
document.addEventListener('click', e => { const b = e.isTrusted && knopVan(e); if (!b) return; WACHT.forEach(v => { if (v.b === b) v.klik = 1; }); if (b.zelf && Date.now() - b.zelf < 500) { b.zelf = 0; e.stopPropagation(); e.preventDefault(); } }, true);
function stop() { tok++; MZzacht = 0; stil(); stilLang(); PAUZE = false; rust(); if (SND0 !== null) { S.snd = SND0; SND0 = null; } if (cur && cur.end) cur.end(); cur = null; }
const STICK = Object.keys(PIC), PER = 4;
// Plaatjes voor de zoek- en onthoudspellen: STICK en de duidelijkste stickers, met een naam die iedereen kent.
// Zonder witte figuren (vallen weg op een witte kaart), zonder figuren met dunne donkere lijnen (vallen weg in het donker) en zonder dubbelgangers van STICK, zoals de zeester en de palmboom.
const PLAAT = STICK.concat('kat hond konijn muis egel uil kikker schildpad olifant giraf leeuw beer vos koe varken paard aap eend krab octopus walvis lieveheersbeestje bij rups flamingo dino aardbei banaan citroen watermeloen ananas taart donut pizza kaas auto trein vliegtuig raket tractor brandweerauto helikopter cactus eikel robot vlieger trommel gitaar trompet paraplu sleutel boek potlood cadeau kroon laars schatkist molen klomp tent kasteel draak'.split(' '));
// Groepjes die als schaduw op elkaar lijken
const LIJKT = ['appel peer citroen aardbei bal ballon', 'kat hond beer vos muis konijn koe', 'bus auto trein tractor brandweerauto boot', 'boom bloem paddenstoel blad wortel ijs cactus', 'slak schildpad vis walvis eend varken', 'huis tent kasteel molen boot ster'].map(t => t.split(' '));
const tx = (t, x, y, s, f) => `<text x="${x}" y="${y}" font-family="Grandstander" font-weight="700" font-size="${s}" fill="${f || '#fff'}" text-anchor="middle">${t}</text>`;

const AGE = [
  { n: '4-5', zeg: 'vier en vijf jaar', sky: '#bfe8ee', a: '#a5d46a', b: '#6cab3f' },
  { n: '6-7', zeg: 'zes en zeven jaar', sky: '#ffe0a6', a: '#f2b860', b: '#d98a3d' },
  { n: '8-9', zeg: 'acht en negen jaar', sky: '#ffd0d8', a: '#c98fc9', b: '#8c5aa0' },
  { n: '10-11', zeg: 'tien en elf jaar', sky: '#b9c9f2', a: '#5f9fb5', b: '#2f6f86' },
  { n: '12+', zeg: 'twaalf jaar en ouder', sky: '#39437f', a: '#3f7d6c', b: '#24544a', nacht: 1 }
];
const DIF = ['Makkelijk', 'Gewoon', 'Moeilijk'];
// Wie met toetsen speelt, houdt de focus op een zinvolle plek
let TOETS = false; document.addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') TOETS = true; }, true); document.addEventListener('pointerdown', () => { TOETS = false; }, true);
const wakker = aan => { try { if (window.Android && Android.wakker) Android.wakker(aan); } catch (e) { } };
function home() {
  stop(); taalNa(); wakker(false); donkerZet(); const A = AGE[S.lvl], lucht = dk(A.sky, .8); document.body.style.background = lucht; app.innerHTML = '';
  const h = el('div', 'home' + (A.nacht ? ' nacht' : ''), '', app); h.style.background = lucht;
  el('div', 'hills', `<svg viewBox="0 0 600 200" preserveAspectRatio="none"><path d="M0 90 Q130 0 290 80 T600 50 V200 H0Z" fill="${dk(A.a, .5)}"/><path d="M0 150 Q200 80 360 140 T600 120 V200 H0Z" fill="${dk(A.b, .5)}"/></svg>`, h);
  if (A.nacht) { const z = el('div', 'sterren', '', h); for (let i = 0; i < 14; i++) { const q = el('i', '', '', z); q.style.left = (i * 37 + 5) % 97 + '%'; q.style.top = (i * 23 + 4) % 60 + '%'; } }
  const s = el('div', 'side', '', h);
  el('div', 'logo', [...'Wiebelwoud'].map(c => `<span>${c}</span>`).join(''), s).setAttribute('aria-label', vt('Wiebelwoud'));
  btn('hoi', `<span${S.naam.length > 9 ? ' class="lang"' : ''}>${wieNu()}</span>${anderen()}`, s, () => { tick(); open(WIE); }, S.naam ? vt`${S.naam} speelt nu. Tik om een andere naam te kiezen.` : S.namen.length ? vt('Kies wie er speelt') : vt('Vul je naam in'));
  btn('me', wSvg(S.me.k, S.me), s, () => { tick(); open(KLEED); }, vt('Kleed jouw Wiebel aan'));
  const lv = el('div', 'lv', '', s); el('p', '', vt('Hoe oud ben je?'), lv);
  AGE.forEach((l, i) => { const b = btn(i === S.lvl ? 'on' : '', vt`<b>${l.n}</b>jaar`, lv, () => { S.lvl = i; S.blad = 0; save(); tick(); home(); app.querySelector('.grid').classList.add('nieuw'); zeg(vt`Spelletjes voor ${AGE[i].zeg}`); }, vt`${l.n} jaar`); b.setAttribute('aria-pressed', i === S.lvl); });
  DT = null; const B2 = S.blad === 1, L = B2 ? MEER[S.lvl].concat(STK, TERUG) : GAMES[S.lvl].concat(FST, VERDER), g = el('div', 'grid' + (L.length > 15 ? ' meer veel vol' : L.length > 12 ? ' meer veel' : L.length > 9 ? ' meer' : ''), '', h);
  const kn = el('div', 'hkn', '', h); h.insertBefore(kn, h.firstChild); btn('info', 'i', kn, () => { tick(); open(OVER); }, vt('Over dit spel')); geluidKnoppen(kn, 'info', () => zeg(groet())); donkerKnop(kn); taalKnop(kn);
  const ander = (B2 ? GAMES : MEER)[S.lvl].some(q => bewNieuwst(q.name, S.lvl) >= 0); // ligt er op de andere bladzijde iets dat nog niet af is?
  L.forEach((G, i) => { const half = G.go ? bewNieuwst(G.name, S.lvl) : -1, blad = G.blad !== undefined && ander, c = G === STK ? ['#2450c8'] : G === FST ? [FST.color] : G === VERDER || G === TERUG ? (donkerAan() ? ['#2c4247'] : ['#fff6e0', 1]) : KL[i % KL.length], b = btn('tile' + (c[1] ? ' dark' : ''), `<i aria-hidden="true">${svg(tegelPlaat(G), 100, 100)}</i>${afbreek(spelNaam(G.name))}`, g, () => { tick(); if (G.blad !== undefined) { S.blad = G.blad; save(); home(); app.querySelector('.grid').classList.add('nieuw'); } else open(G, half < 0 ? undefined : half); }, blad ? vt`${spelNaam(G.name)}, met een spel dat nog niet af is` : half < 0 ? '' : vt`${spelNaam(G.name)}, nog niet af`); if (half >= 0 || blad) el('u', 'half', IC.half, b); b.style.background = c[0]; b.style.animationDelay = i * .04 + 's'; G.color = c[0]; G.dark = c[1]; });
  if (TOETS) { const f = app.querySelector('.lv .on'); if (f) f.focus({ preventScroll: true }); }
}
// Hoe moeilijk een spel begint. Meestal één keuze per leeftijd; een spel met dif0 (zoals Schaken) onthoudt zijn eigen keuze
// Lange namen mogen op een smalle tegel afbreken, op een plek die klopt
const AFB = ['Aan|kleden', 'Sticker|boek', 'Geluiden|memory', 'Wiebel|avontuur', 'Gazelle|sprong', 'Uit|parkeren', 'Kastanje|boom', 'Letter|doolhof', 'Vissen|vijver', 'Letter|regen', 'Leg|puzzel', 'Eikel|golf', 'Spiegel|tekenen', 'Tafel|bubbels', 'Priem|bubbels', 'Letter|woorden', 'Getallen|reeks', 'Hersen|krakers', 'Geheim|schrift', 'Woorden|bos', 'Bessen|robot', 'Bessen|veld', 'Spring|stenen', 'Schuif|puzzel', 'Woord|zoeker', 'Kruis|woordjes', 'Kruis|woord', 'Bos|krant', 'Dag|training', 'Foto|album', 'Kras|plaat', 'Om|draaien', 'ont|snapper', 'ont|houden', 'Hoofd|steden', 'Wiebel|sprong', 'Wiebel|pad', 'Teken|wiebel', 'Noten|race', 'Nacht|race', 'Vuur|vliegjes', 'Wiebel|feest'];
const afbreek = n => { for (const a of AFB) { const w = a.replace('|', ''); if (a.indexOf('|') > 0 && n.indexOf(w) >= 0) return n.replace(w, a.replace('|', '&shy;')); } return n; };
// De naam in de bovenbalk past altijd: eerst afbreken op een goede plek, dan kleiner, en als het echt niet gaat zonder de sterren.
// Hij wordt nooit hoger dan de knoppen, zodat het spel zijn hoogte houdt.
function pasTitel() {
  const bar = app.querySelector('.bar'), h = bar && bar.querySelector('h1'), c = bar && bar.querySelector('.cnt'); if (!h) return; const naam = h.textContent; h.removeAttribute('style'); h.textContent = naam; c.style.display = ''; if (!h.offsetWidth) return;
  const af = afbreek(naam).replace('&shy;', '<i class="kst"></i><br>'), rg = document.createRange(), breed = () => { rg.selectNodeContents(h); const cs = getComputedStyle(h); return rg.getBoundingClientRect().width <= h.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + .05; }, past = () => h.scrollWidth <= h.clientWidth && breed() && h.scrollHeight <= Math.min(h.clientHeight + 1, hoog), hoog = bar.querySelector('.rb').offsetHeight, s0 = parseFloat(getComputedStyle(h).fontSize); if (past()) return;
  h.style.whiteSpace = 'normal'; h.style.lineHeight = 1.05;
  for (let k = 0; k < 3; k++) { for (let s = s0; s > (k < 2 ? 11.9 : 9.5); s -= s > 20 ? 2 : 1) { h.style.fontSize = s + 'px'; for (const t of af === naam ? [naam] : [naam, af]) { h.innerHTML = t; if (past()) return; } } if (!k) c.style.display = 'none'; }
}
function zetMoeite(G, age, v) { if (G.dif0) S.gd[G.name + '|' + age] = v; else S.dif[age] = v; }
function moeite(G, age) { const k = G.name + '|' + age; return G.dif0 ? (S.gd[k] !== undefined ? S.gd[k] : G.dif0[age] !== undefined ? G.dif0[age] : S.dif[age]) : S.dif[age]; }
function open(G, dtd) {
  // Een spel krijgt zijn kleur op het beginscherm. Wie er vanaf de diploma's heen gaat, was misschien nog niet op die bladzijde.
  if (!G.color) { const i = Math.max(GAMES[S.lvl].indexOf(G), MEER[S.lvl].indexOf(G)), c = KL[i < 0 ? 1 : i % KL.length]; G.color = c[0]; G.dark = c[1]; }
  stop(); taalNa(); wakker(true); donkerZet(); const my = tok, naam = spelNaam(G.name), age = S.lvl, d = G.vrij ? 0 : dtd !== undefined ? dtd : moeite(G, age); document.body.style.background = G.color; app.innerHTML = '';
  const bar = el('div', 'bar' + (G.dark ? ' donker' : '') + (G.vrij ? ' vrij' : ''), '', app); bar.style.background = G.color;
  btn('rb', IC.home, bar, home, vt('Naar het begin'));
  el('h1', naam.length > 12 ? 'lang' : naam.length > 8 ? 'mid' : '', naam, bar).dataset.n = G.name;
  el('div', 'cnt', `<i>${IC.star}</i><span>${S.ster[age]}</span>`, bar);
  btn('rb herh', IC.praat, bar, () => { api.geluid(); zeg(api.say); }, vt('Vertel wat ik moet doen'));
  const mute = geluidKnoppen(bar, 'rb', () => zeg(api.kort || api.say)); // geluid weer aan: kort zeggen wat de bedoeling is
  if (UITLEG[G.name]) btn('rb vr', '?', bar, () => hulp(G, () => api.geluid(), api.lvl), vt('Uitleg'));
  if (DT) el('div', 'dif dtb', `<span>${vt`Oefening ${DT.i + 1} van ${DT.l.length}`}</span>`, bar);
  else if (!G.vrij) { const dr = el('div', 'dif' + (age < 2 ? ' bl' : ''), '', bar); DIF.forEach((t, i) => { const b = btn(i === d ? 'on' : '', (age < 2 ? `<i aria-hidden="true">${range(i + 1).map(() => IC.blad).join('')}</i>` : '') + t, dr, () => { if (age < 2) ZEGD = t + '. '; zetMoeite(G, age, i); save(); tick(); if (cur && cur.graad) cur.graad(); open(G); }); b.setAttribute('aria-pressed', i === d); }); }
  const stage = el('div', 'stage', '', app);
  const api = {
    G, say: G.say, d, age, lvl: G.L ? G.L[d] : d, stage, ok: () => my === tok, geluid: () => { if (!S.snd) { SND0 = false; S.snd = true; mute(); } },
    knop: () => mute(), luister: () => { MZstil = tok; api.geluid(); muziekTik(); }, // spellen waarin je goed moet luisteren: geen muziek
    later: (f, ms) => { let rest = ms, t0 = Date.now(); const stap = () => { if (my !== tok) return; const n = Date.now(); if (!PAUZE) rest -= n - t0; t0 = n; if (rest <= 3 && !PAUZE) f(); else setTimeout(stap, PAUZE ? 120 : Math.min(rest, 250)); }; setTimeout(stap, Math.min(ms, 250)); },
    win: n => {
      if (my !== tok || stage.querySelector('.win')) return; rust(800); if (n) tada(); else { note(392, 0, .2); note(330, .18, .3); }
      /* na Zet terug kan hetzelfde spel nog eens uit zijn: dan alleen de sterren die het nog niet gaf */ const a = Math.floor(S.ster[age] / PER); S.ster[age] += Math.max(0, n - (api.gaf || 0)); api.gaf = Math.max(n, api.gaf || 0); bewKlaar(api); save(); const z = Math.floor(S.ster[age] / PER);
      bar.querySelector('.cnt span').textContent = S.ster[age]; pasTitel();
      // api.duo = 'Rood wint!': met z'n tweeën gespeeld, de zin zegt wie er wint. Dan geen naam en geen Moeilijker!
      const lr = leerNa(api), duo = api.duo, txt = duo || lof(n, age, api.tegen), slot = [duo ? vt('Goed gespeeld, allebei!') : '', api.slot ? persoonlijk(api.slot) : ''].filter(Boolean).join(' '), NS = stikkers(age)[a], nw = z > a && !!NS;
      const w0 = el('div', 'win', '', stage), w = el('div', 'wk', '', w0);
      if (slot || nw || lr) w0.className += ' vol'; if (n) for (let i = 0; i < 14; i++) { const l = el('div', 'lf', pSvg('blad')); w0.insertBefore(l, w); l.style.left = rnd(100) + '%'; l.style.animationDelay = (-Math.random() * 3.4) + 's'; }
      el('div', 'dn', wSvg(S.me.k, Object.assign({}, S.me, n ? { zing: 1 } : {})), w); el('h2', '', txt, w); if (slot) el('p', 'slot', slot, w);
      if (n) el('div', 'st', [0, 1, 2].map(i => `<i class="${i < n ? '' : 'nt'}" style="animation-delay:${.2 + i * .2}s">${IC.star}</i>`).join(''), w);
      if (nw) el('div', 'new', `<span>${vt`Nieuwe sticker: ${plaatNaam(NS)}!`}</span><i>${stSvg(NS)}</i>`, w); if (lr) el('div', 'new lr', `<span>${lr.t}</span><i>${lr.svg}</i>`, w);
      if (DT) dtKlaar(n);
      // api.terug = { t, f }: na het einde toch nog een zet terug. Verloren: als eerste knop. Niet in de training of bij het feest, daar telt het al
      const zt = !DT && !G.feest && !G.lijst && api.terug, ztk = () => knopI('big ' + (n ? 'b2' : 'b3'), 'terug', zt.t, b, () => { w0.remove(); zt.f(); rust(600); });
      const b = el('div', 'bt', '', w); if (zt && !n) ztk(); if (DT) DT.i < DT.l.length ? knopI('big', 'verder', vt('Volgende oefening'), b, dtVolg) : knopI('big', 'klaar', vt('Bekijk je resultaat'), b, dtVolg); else { if (G.feest) knopI('big b3', 'verder', vt('Terug naar het feest'), b, G.feest); else if (G.lijst) { if (G.na && G.na.t) knopI('big b3', G.na.i || 'verder', G.na.t, b, G.na.f); if (G.weer && G.weer.t) knopI('big', 'weer', G.weer.t, b, G.weer.f); } else if (lr && lr.f) knopI('big b3', lr.i, lr.knop, b, lr.f); else if (n > 1 && d < 2 && !duo) knopI('big b3', 'trap', vt('Moeilijker!'), b, () => { zetMoeite(G, age, d + 1); save(); open(G); }); knopI('big', G.lijst ? 'lijst' : 'weer', G.lijst || vt('Nog een keer'), b, () => open(G, d)); if (zt && n) ztk(); knopI('big b2', 'huis', vt('Ander spel'), b, home); }
      zeg([txt, slot, nw ? vt('Je hebt een nieuwe sticker!') : '', lr ? lr.zeg : ''].filter(Boolean).join(' '));
    }
  };
  cur = G.go(api) || {};
  if (G.vrij && !api.say) bar.querySelector('.herh').style.display = 'none';
  if (TOETS) { const f = bar.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  pasTitel();
  const z = ZEGD; ZEGD = ''; zeg(G === WIE ? api.say : z ? z + (api.say || '') : metNaam(api.say));
}
window.terug = () => { if (cur && cur.terug && cur.terug()) return true; if (cur) { home(); return true; } return false; };
window.addEventListener('resize', () => { pasTitel(); if (cur && cur.size) cur.size(); });
document.addEventListener('contextmenu', e => e.preventDefault());

// Grootste vakjes zoeken die passen
function fit(W, H, n, ratio, gap) { let best = { s: 0 }; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), w = Math.min((W - gap * (c + 1)) / c, ((H - gap * (r + 1)) / r) * ratio); if (w > best.s + .5 && (n % c === 0 || n < 5)) best = { s: w, c, r }; } return best; }
function canvas(api, eigen) {
  const c = el('canvas', '', null, api.stage), x = c.getContext('2d'), o = { c, x, w: 0, h: 0 };
  o.size = () => { const d = Math.min(window.devicePixelRatio || 1, 2); o.w = api.stage.clientWidth; o.h = api.stage.clientHeight; c.width = o.w * d; c.height = o.h * d; c.style.width = o.w + 'px'; c.style.height = o.h + 'px'; x.setTransform(d, 0, 0, d, 0, 0); };
  // Past de tekening aan als het vak intussen een andere maat heeft
  o.pas = () => { if (api.stage.clientWidth !== o.w || api.stage.clientHeight !== o.h) o.size(); };
  // In het donker wordt een grote lichte achtergrond (lucht, gras, zand) donkerder; wit papier en de figuren blijven zoals ze zijn.
  // Een speelveld waarvan de kleuren nodig zijn om te kunnen spelen (een doolhof) vraagt canvas(api, 1) en blijft zoals het is.
  if (donkerAan() && !eigen) {
    const vul = x.fillRect.bind(x), lijn = x.createLinearGradient.bind(x), hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
    x.fillRect = (a, b, w, h) => { const v = x.fillStyle; if (hex(v) && v !== '#ffffff' && lichtKl(v, .5) && o.w && w * h >= o.w * o.h * .3) { x.fillStyle = meng(v, .72); vul(a, b, w, h); x.fillStyle = v; } else vul(a, b, w, h); };
    x.createLinearGradient = (a, b, c2, d) => { const g = lijn(a, b, c2, d); if (o.h && a === c2 && Math.abs(d - b) >= o.h * .8) { const st = g.addColorStop.bind(g); g.addColorStop = (t, k) => st(t, hex(k) && lichtKl(k) ? meng(k, .72) : k); } return g; };
  }
  o.size(); return o;
}
function loop(api, f) { let last = 0; const r = t => { if (!api.ok()) return; if (PAUZE) { last = 0; return requestAnimationFrame(r); } const dt = last ? Math.min((t - last) / 1000, .05) : 0; last = t; if (f(dt, t / 1000) !== false) requestAnimationFrame(r); }; requestAnimationFrame(r); }
const pos = (e, c) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

// ---------- Spellen ----------
function memory(api) {
  const n = [3, 4, 6, 8, 10, 12][api.lvl], set = shuf(PLAAT).slice(0, n), cards = [];
  api.say = api.age ? vt('Kijk goed waar alles ligt en tik op Start. Zoek dan steeds twee dezelfde plaatjes.') : vt('Kijk goed waar alles ligt. Tik dan op de gele knop. Zoek steeds twee dezelfde plaatjes.');
  let a = null, busy = false, left = n, turns = 0;
  shuf(set.concat(set)).forEach(p => {
    const c = btn('card', `<div class="bk">${IC.leaf}</div><div class="ft">${stSvg(p)}</div>`, api.stage, () => {
      if (busy || c.classList.contains('op')) return; c.classList.add('op'); tick(); zeg(plaatNaam(p));
      if (!a) { a = c; return; } turns++; const b = a; a = null;
      if (b.p === p) { b.classList.add('ok'); c.classList.add('ok'); api.later(good, 250); if (!--left) api.later(() => api.win(turns <= n * 1.6 ? 3 : turns <= n * 2.4 ? 2 : 1), 1000); }
      else { busy = true; api.later(() => { b.classList.remove('op'); c.classList.remove('op'); busy = false; }, 1000); }
    }, vt('kaartje')); c.p = p; cards.push(c);
  });
  busy = true; cards.forEach(c => c.classList.add('op')); const so = onder(api), sb = btn('big', metIc(IC.start, vt('Start')), so, () => { cards.forEach(c => c.classList.remove('op')); so.remove(); busy = false; tick(); });
  const size = () => { const W = api.stage.clientWidth, H = api.stage.clientHeight - 84, g = 12, f = fit(W, H, n * 2, 1, g), ox = (W - f.c * (f.s + g) + g) / 2, oy = (H - f.r * (f.s + g) + g) / 2; cards.forEach((c, i) => { c.style.width = c.style.height = f.s + 'px'; c.style.left = ox + (i % f.c) * (f.s + g) + 'px'; c.style.top = oy + Math.floor(i / f.c) * (f.s + g) + 'px'; }); };
  size(); return { size };
}

// Antwoorden zoals 3700 m staan op één regel, met ruimte tot de rand. Past er één niet, dan worden ze allemaal even groot kleiner.
function knopPas(r) {
  if (!r) return; const l = [...r.children]; r.classList.add('regel'); l.forEach(b => { b.style.fontSize = ''; }); const m = document.createRange();
  const f = Math.min(1, ...l.map(b => { m.selectNodeContents(b); const w = m.getBoundingClientRect().width; return w ? Math.min(b.clientWidth - 32, b.clientWidth * .82) / w : 1; })); if (f < 1) { const z = Math.floor(parseFloat(getComputedStyle(l[0]).fontSize) * f); l.forEach(b => { b.style.fontSize = z + 'px'; }); }
}
function quiz(api, total, make) {
  let q = 0, miss = 0, sm, ar; const c = el('div', 'center', '', api.stage), pas = () => { knopPas(ar); sm.style.fontSize = ''; const b = api.stage.clientWidth - 20, w = sm.scrollWidth; if (w > b) sm.style.fontSize = Math.floor(parseFloat(getComputedStyle(sm).fontSize) * b / w) + 'px'; };
  const next = () => {
    if (q === total) return api.win(miss === 0 ? 3 : miss < 4 ? 2 : 1);
    const m = make(q); c.innerHTML = '';
    el('div', 'prog', Array.from({ length: total }, (_, i) => `<i class="${i < q ? 'on' : ''}"></i>`).join(''), c);
    sm = el('div', 'sum' + (m.html('?').length > 26 ? ' lang' : ''), m.html('?'), c); pas(); if (m.vis) el('div', 'berries', m.vis, c);
    const r = ar = el('div', 'ansr', '', c), na = m.les ? el('p', 'tip', '', c) : null; let done = false;
    const opts = new Set([m.a]), zeker = leerEen(api, m); let guard = 0;
    while (opts.size < 4) { const v = guard++ < 40 ? m.a + pick(m.off || [-3, -2, -1, 1, 2, 3]) : m.a + opts.size + guard - 40; if (v >= (m.min || 0)) opts.add(v); }
    shuf([...opts]).forEach(v => { const b = btn('ans', v, r, () => { if (done || b.classList.contains('no')) return; zeker(v === m.a); if (v === m.a) { done = true; b.classList.add('yes'); sm.innerHTML = m.html(v); pas(); good(); const les = m.les || m.goed; if (na) na.textContent = m.les; if (les) zeg(les); q++; api.later(next, na ? 2600 : m.goed ? 1300 : 900); } else { miss++; b.classList.add('no'); bad(); if (typeof m.fout === 'function') m.fout(c, r); else if (m.fout) wenk(api, m.fout); } }); if (v === m.a) b.dataset.goed = 1; });
    if (m.na) m.na(c); knopPas(r);
    if (m.say) { api.say = m.say; if (q) zeg(m.say); else { api.say = (/Reken/.test(api.G.say || '') ? api.G.say + ' ' : '') + m.say; } }
  };
  next(); return { size: pas };
}
const berry = svg(C(50, 56, 34, '#c2386b') + C(39, 45, 8, '#ff8fb3') + P('M50 26 Q34 22 34 8 Q50 8 50 26Z', '#6cab3f') + P('M50 26 Q66 22 66 8 Q50 8 50 26Z', '#4c8a2e'), 100, 100);
const sm = (t, a, say, off) => ({ a, html: v => `${somT(t)} = <em>${v}</em>`, say: vt`Hoeveel is ${say}?`, off });
const ZWAAR = { 3: ['add3', 'sub3', 'mult', 'divi'], 4: ['order', 'perc', 'square', 'mult2', 'brack', 'equa'] };
function zwaar(k) {
  const far = [-100, -20, -10, 10, 20, 100], near = [-10, -5, -2, -1, 1, 2, 5, 10], leer = ['sums', k], met = m => Object.assign(m, { leer });
  if (k === 'add3') { const a = 110 + rnd(640), b = 25 + rnd(240); return met(sm(`${a} + ${b}`, a + b, vt`${a} plus ${b}`, far)); }
  if (k === 'sub3') { const a = 300 + rnd(700), b = 25 + rnd(260); return met(sm(`${a} − ${b}`, a - b, vt`${a} min ${b}`, far)); }
  if (k === 'mult') { const a = 12 + rnd(38), b = 3 + rnd(7); return met(sm(`${a} × ${b}`, a * b, vt`${a} keer ${b}`, [-10, 10, -b, b, 20, -2])); }
  if (k === 'divi') { const b = 3 + rnd(7), a = 11 + rnd(20); return met(sm(`${a * b} : ${b}`, a, vt`${a * b} gedeeld door ${b}`, near)); }
  if (k === 'order') { const a = 10 + rnd(60), b = 3 + rnd(9), c = 4 + rnd(9), w = (a + b) * c; return { leer, a: a + b * c, html: v => `${a} + ${b} × ${c} = <em>${v}</em>`, say: vt`Hoeveel is ${a} plus ${b} keer ${c}?`, off: [w - a - b * c, -10, 10, -c, c, b] }; }
  if (k === 'perc') { const p = pick([5, 10, 20, 25, 50, 75]), b = 20 * (2 + rnd(24)); return met(sm(vt`${p}% van ${b}`, p * b / 100, vt`${p} procent van ${b}`, near)); }
  if (k === 'square') { const a = 11 + rnd(10); return met(sm(`${a}²`, a * a, vt`${a} in het kwadraat`, [-20, -10, 10, 20, a, -a])); }
  if (k === 'mult2') { const a = 12 + rnd(28), b = 11 + rnd(15); return met(sm(`${a} × ${b}`, a * b, vt`${a} keer ${b}`, [-20, -10, 10, 20, a, -a])); }
  if (k === 'brack') { const a = 4 + rnd(9), b = 4 + rnd(16), c = 3 + rnd(8); return met(sm(`(${a} + ${b}) × ${c}`, (a + b) * c, vt`${a} plus ${b}, en dat samen keer ${c}`, [-10, 10, -c, c, a + b * c - (a + b) * c])); }
  const x = 3 + rnd(25), m = 2 + rnd(6), c = 2 + rnd(30); return { leer, a: x, html: v => `${m} × <em>${v}</em> + ${c} = ${m * x + c}`, say: vt`${m} keer welk getal, plus ${c}, is ${m * x + c}?`, off: [-3, -2, -1, 1, 2, 3, 5] };
}
// Een rekenrek: rijen van tien met een kier na vijf. Eerst het ene getal, dan het andere; bij min zijn de weggehaalde bessen open rondjes
function rekenrek(a, b, min) {
  const n = min ? a : a + b, r = Math.ceil(n / 10), over = min ? a - b : a;
  return svg(range(r * 10).map(i => { const x = 12 + i % 10 * 20 + (i % 10 > 4 ? 8 : 0), y = 12 + Math.floor(i / 10) * 20; return i < over ? C(x, y, 8, '#e6483d') : i < n && !min ? C(x, y, 8, '#f2a81d') : `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${i < n ? '#e6483d' : '#c9b78b'}" stroke-width="2"${i < n ? ' stroke-dasharray="3 3"' : ''}/>`; }).join(''), 212, r * 20 + 4);
}
// Elk niveau heeft een vaste mengeling, zodat elk spel genoeg sommen over het tiental heeft. Een som is [a, b, min]
const SOM = {
  plus: () => { const a = 2 + rnd(7); return [a, 1 + rnd(10 - a), false]; }, min: () => { const a = 4 + rnd(7); return [a, 1 + rnd(a - 1), true]; },
  plus20: () => { const a = 11 + rnd(7); return [a, 2 + rnd(18 - a), false]; }, min20: () => { const u = 3 + rnd(7); return [10 + u, 2 + rnd(u - 1), true]; },
  over10: () => { const a = 3 + rnd(7); return [a, 11 - a + rnd(a - 1), false]; }, terug10: () => { const a = 11 + rnd(8); return [a, a - 9 + rnd(19 - a), true]; }, dubbel: () => { const a = 6 + rnd(4); return [a, a, false]; },
  tien: () => { const a = 1 + rnd(8); return [a * 10, 10 * (1 + rnd(10 - a)), false]; }, tienMin: () => { const a = 3 + rnd(7); return [a * 10, 10 * (1 + rnd(a - 1)), true]; },
  erbij: () => { const u = 1 + rnd(6); return [10 * (2 + rnd(7)) + u, 2 + rnd(8 - u), false]; }, eraf: () => { const u = 3 + rnd(7); return [10 * (2 + rnd(7)) + u, 2 + rnd(u - 1), true]; },
  over: () => { const u = 3 + rnd(7); return [10 * (1 + rnd(8)) + u, 11 - u + rnd(u - 1), false]; }, terug: () => { const u = 1 + rnd(8); return [10 * (2 + rnd(8)) + u, u + 1 + rnd(9 - u), true]; },
  over2: () => { const u = 3 + rnd(7); return [10 * (1 + rnd(4)) + u, 10 * (1 + rnd(4)) + 11 - u + rnd(u - 1), false]; }, terug2: () => { const u = 1 + rnd(8), t = 4 + rnd(6); return [10 * t + u, 10 * (1 + rnd(t - 2)) + u + 1 + rnd(9 - u), true]; }
}, SOMMIX = ['plus plus plus plus plus min min min', 'over10 over10 terug10 terug10 dubbel plus20 plus20 min20', 'tien tienMin erbij eraf over terug over2 terug2'];
// Hoogstens een som met 1, en geen som twee keer
function somRij(L, P) { const l = []; let een = 0; (P || leerWissel('add', SOMMIX[L].split(' '), 1)).forEach(k => { let s; do s = SOM[k](); while ((een && (s[0] === 1 || s[1] === 1)) || l.some(o => o.join() === s.join())); if (s[0] === 1 || s[1] === 1) een++; s.k = k; l.push(s); }); return P ? l : shuf(l); }
// Hersenkrakers: moeilijke sommen, elke keer een andere soort
const hersens = api => { const L = api.lvl, P = api.proef; return quiz(api, P ? P.length : 8, q => P ? zwaar(P[q]) : leerTrek('sums', () => zwaar(pick(ZWAAR[L === 5 ? 3 + rnd(2) : L])), m => m.leer[1])); };
function sommen(api) {
  const L = api.lvl, P = api.proef; if (L > 2) return rekenen(api); const rij = somRij(L, P); api.stage.rij = rij;
  return quiz(api, P ? P.length : 8, q => {
    const [a, b, min] = rij[q], i = `<i>${berry}</i>`; let hulp = false;
    return { a: min ? a - b : a + b, leer: ['add', rij[q].k], html: v => `${a} ${min ? '−' : '+'} ${b} = <em>${v}</em>`, say: min ? vt`Hoeveel is ${a} min ${b}?` : vt`Hoeveel is ${a} plus ${b}?`, off: L === 2 ? [-10, -2, -1, 1, 2, 10] : null,
      vis: L === 0 ? (min ? Array.from({ length: a }, (_, k) => k < a - b ? i : `<i class="weg">${berry}</i>`).join('') : i.repeat(a) + '<b>+</b>' + i.repeat(b)) : '',
      fout: (c, r) => { if (hulp) return; hulp = true; const oud = c.querySelector('.berries'); if (oud) oud.remove(); const h = el('div', 'rrek', rekenrek(a, b, min)); c.insertBefore(h, r); zeg(min ? vt('Bijna! Tel de bessen die overblijven.') : vt('Bijna! Tel de bessen maar.')); } };
  });
}
function tafels(api) {
  const c = el('div', 'center', '', api.stage); el('h2', '', vt('Welke tafel wil je oefenen?'), c); const p = el('div', 'pick', '', c);
  const start = t => {
    // Een tafel op volgorde blijft op volgorde. Anders kiest leren.js: lastige sommen komen vaker terug.
    tick(); rust(); c.remove(); const L = api.lvl, l = range(10).map(i => leerPaar(i + 1, t)), rij = !t ? leerKies('times', leerTafel([2, 5, 10, 1, 3, 4, 6, 7, 8, 9]), 10) : L ? leerWissel('times', l) : l, deel = (k, n) => L > 1 && lastigIt('divide', k + 'x' + n); api.stage.rij = rij;
    // Een deelsom die nog lastig is, komt ook terug: hoogstens twee, op de plek van een keersom die niet lastig is
    if (!t && L > 1 && S.leer && S.leer.i.divide) shuf(Object.keys(S.leer.i.divide).filter(it => lastigIt('divide', it))).slice(0, 2).forEach((it, i) => { const p = leerPaar(...it.split('x').map(Number)), j = 2 + i * 4 + rnd(3); if (rij.indexOf(p) < 0 && !lastigIt('times', rij[j])) rij[j] = p; });
    quiz(api, 10, q => {
      const p = rij[q].split('x').map(Number), w = t ? p[1] === t : deel(p[0], p[1]) ? 1 : deel(p[1], p[0]) ? 0 : rnd(2), n = w ? p[1] : p[0], k = w ? p[0] : p[1], moet = deel(k, n), las = !moet && lastigIt('times', rij[q]), les = v => ({ leer: [v, v === 'divide' ? k + 'x' + n : rij[q]], rij: L || !t ? [rij, q, 'times'] : null });
      if (L > 2 && !las && rnd(2)) return Object.assign(sm(`${k * n} : ${n}`, k, vt`${k * n} gedeeld door ${n}`), les('divide'));
      if (L > 1 && !las && (moet || rnd(2))) return Object.assign({ a: k, html: v => `<em>${v}</em> × ${n} = ${k * n}`, say: vt`Hoeveel keer ${n} is samen ${k * n}?` }, les('divide'));
      return Object.assign({ a: k * n, html: v => `${k} × ${n} = <em>${v}</em>`, say: vt`Hoeveel is ${k} keer ${n}?`, off: [-n, n, -1, 1, 2 * n, -2] }, les('times'));
    }); zeg(api.say);
  };
  // Een blaadje bij elke tafel die het kind helemaal kent
  for (let t = 1; t <= 10; t++) { const ken = range(10).every(i => kentIt('times', leerPaar(i + 1, t))); btn('ans' + (ken ? ' ken' : ''), t + (ken ? `<i aria-hidden="true">${IC.leaf}</i>` : ''), p, () => start(t), ken ? vt`Tafel van ${t}, die ken je` : vt`Tafel van ${t}`); }
  btn('ans wide', vt('Alles door elkaar'), p, () => start(0));
  const open2 = leerOpen('times').concat(leerOpen('divide')), nu = open2.find(s => (leerStand(s.id).klaar || halfWeg(s.id)) && proefMag(s.id)), b = open2.length && el('div', 'acties', '', c);
  if (nu) knopI('big', 'diploma', vt('Doe de diplomaproef'), b, () => { tick(); open(PROEF(nu.id)); }); else if (b) knopI('big b2', 'diploma', vt('Ik kan dit al!'), b, () => { tick(); open(Object.assign({}, KANAL, { go: a => kanAl(a, ['times', 'divide']) })); });
}

// Een plaat maken van een achtergrond van het stickerboek: op vaste plekken steeds andere figuren, en meestal een Wiebel (x, y, schaal)
const TAFEREEL = {
  bos: [[230, 180, .8], ['luchtballon vlieger vlinder', 200, 6, .8], ['schildpad slak rups egel', 40, 262, 1.1], ['paddenstoel lieveheersbeestje uil', 430, 262, 1.1]],
  zee: [null, ['vis octopus onderzeeër', 60, 90, 1.4], ['walvis schildpad vis', 360, 120, 1.6], ['krab schatkist', 240, 270, 1.1], ['zeester schelp', 480, 290, .8], ['octopus vis', 250, 20, .8]],
  boerderij: [[250, 170, .85], ['luchtballon vlieger vlinder', 300, 10, 1], ['eend', 375, 285, .9], ['tractor kuiken kip', 60, 280, 1.15], ['zonnebloem tulp', 520, 250, .9]],
  stad: [[250, 190, .7], ['auto bus', 30, 290, 1.2], ['brandweerauto fiets', 440, 284, 1.2], ['helikopter vliegtuig ballon', 290, 4, .75]],
  ruimte: [[230, 180, .85], ['raket ufo', 60, 130, 1.5], ['robot ufo', 440, 240, 1.3], ['ster maan', 300, 50, .8]],
  kasteel: [[250, 210, .75], ['draak eenhoorn', 420, 170, 1.5], ['luchtballon vlinder vlieger', 40, 134, 1], ['schatkist bloem slak', 130, 300, .9]],
  slaapkamer: [[110, 180, .85], ['trein robot trommel', 300, 280, 1.1], ['bal ballon cadeau', 20, 270, .9], ['klok beer', 90, 38, .8]]
};
// Eerst wordt gekozen wat erop komt, dan pas getekend. Met dezelfde keuze (klein genoeg om te bewaren) krijg je precies dezelfde plaat: [nummer] of [naam, [figuren], Wiebel, [kleren]]
const plaatKeus = k => { const T = TAFEREEL[k], n = []; T.slice(1).forEach(f => n.push(pick(f[0].split(' ').filter(x => n.indexOf(x) < 0)))); const eigen = !T[0] || !rnd(3); return [k, n].concat(!T[0] ? [] : eigen ? [S.me.k, Object.assign({}, S.me)] : [rnd(5), { hat: pick(Object.keys(HAT)), neck: pick(Object.keys(NECK)) }]); };
const plaatGoed = q => { if (!Array.isArray(q)) return false; if (q.length === 1) return bewTal(q[0], SCENE.length - 1); const T = typeof q[0] === 'string' && Object.prototype.hasOwnProperty.call(TAFEREEL, q[0]) && TAFEREEL[q[0]], o = q[3], kan = (l, v) => v === undefined || v === '' || typeof v === 'string' && Object.prototype.hasOwnProperty.call(l, v); return !!T && Array.isArray(q[1]) && q[1].length === T.length - 1 && T.slice(1).every((f, i) => f[0].split(' ').indexOf(q[1][i]) >= 0) && (T[0] ? q.length === 4 && bewTal(q[2], 4) && isObj(o) && kan(HAT, o.hat) && kan(FACE, o.face) && kan(NECK, o.neck) && kan(HAND, o.hand) : q.length === 2); };
const plaatTeken = q => { if (q.length === 1) return SCENE[q[0]](); const T = TAFEREEL[q[0]], w = T[0]; return ACHTER[q[0]]() + T.slice(1).map((f, i) => at(tekening(q[1][i]), f[1], f[2], f[3])).join('') + (w ? at(wiebel(q[2], q[3]), w[0], w[1], w[2]) : ''); };
// Een grote plaat, nooit twee keer achter elkaar dezelfde soort
let PLVORIG = -1; const plaatKies = () => { const T = Object.keys(TAFEREEL); let i; do i = rnd(SCENE.length + T.length); while (i === PLVORIG); PLVORIG = i; return i < SCENE.length ? [i] : plaatKeus(T[i - SCENE.length]); }, plaat = () => plaatTeken(plaatKies());
// Stukjes die er precies hetzelfde uitzien (zoals lege lucht of behang) mogen op elkaars plek. Geeft per stukje het nummer van het eerste dat gelijk is.
function gelijk(src, c, r, klaar) {
  const im = new Image(); im.onload = () => { try {
    const k = document.createElement('canvas'), q = k.getContext('2d'), w = 600 / c, h = 400 / r; k.width = 600; k.height = 400; q.drawImage(im, 0, 0, 600, 400);
    const D = range(c * r).map(i => q.getImageData(Math.round(i % c * w) + 1, Math.round(Math.floor(i / c) * h) + 1, Math.floor(w) - 2, Math.floor(h) - 2).data);
    klaar(D.map((d, i) => { for (let j = 0; j < i; j++) { const e = D[j]; let z = 0; while (z < d.length && Math.abs(d[z] - e[z]) < 12) z++; if (z >= d.length) return j; } return i; }));
  } catch (e) { } }; im.src = uri(src);
}
function puzzel(api) {
  const [c, r] = [[2, 2], [3, 2], [4, 3]][api.lvl], n = c * r, src = svg(plaat(), 600, 400), bg = `url("${uri(src)}")`;
  let sig = range(n); gelijk(src, c, r, l => { sig = l; });
  const fits = i => sig[ord[i]] === sig[i];
  let ord; do ord = shuf([...Array(n).keys()]); while (ord.filter((v, i) => v === i).length > 1);
  let sel = null, moves = 0, done = false, W, H, ox, oy; const t = []; api.say = vt('De plaat is door elkaar. Tik op twee stukjes, dan ruilen ze van plek.');
  for (let i = 0; i < n; i++) t.push(btn('pz', '', api.stage, () => {
    if (done) return; if (sel === null) { sel = i; t[i].classList.add('sel'); tick(); return; }
    t[sel].classList.remove('sel'); if (sel !== i) { const a = ord.indexOf(sel), b = ord.indexOf(i);[ord[a], ord[b]] = [ord[b], ord[a]]; moves++; fits(a) || fits(b) ? good() : tick(); size(); if (ord.every((v, k) => fits(k))) { done = true; api.later(() => t.forEach(e => e.classList.add('done')), 250); api.later(() => api.win(moves <= n ? 3 : moves <= n * 1.6 ? 2 : 1), 1900); } } sel = null;
  }, vt`puzzelstukje ${i + 1}`));
  const size = () => {
    const sw = api.stage.clientWidth - 28, sh = api.stage.clientHeight - 28; W = Math.min(sw, sh * 1.5); H = W / 1.5; ox = (sw - W) / 2 + 14; oy = (sh - H) / 2 + 14; const w = W / c, h = H / r;
    ord.forEach((p, at) => { const s = t[p].style; s.width = w + 'px'; s.height = h + 'px'; s.left = ox + (at % c) * w + 'px'; s.top = oy + Math.floor(at / c) * h + 'px'; s.backgroundImage = bg; s.backgroundOrigin = 'border-box'; s.backgroundSize = W + 'px ' + H + 'px'; s.backgroundPosition = -(p % c) * w + 'px ' + -Math.floor(p / c) * h + 'px'; });
  };
  size(); return { size };
}

const WORDS = [['vis', 'zon', 'bal', 'ijs', 'sok', 'pet', 'bus'], ['maan', 'ster', 'boom', 'huis', 'boot', 'slak', 'blad', 'peer'], ['appel', 'bloem', 'vlinder', 'paddenstoel', 'ballon', 'regenboog', 'wortel']];
const CLUE = [[['vulkaan', 'Berg die lava spuwt'], ['piraat', 'Rover op zee'], ['kompas', 'Wijst het noorden aan'], ['dolfijn', 'Slim zeedier dat lucht ademt'], ['bibliotheek', 'Hier leen je boeken'], ['astronaut', 'Reist door de ruimte'], ['eekhoorn', 'Verstopt nootjes voor de winter'], ['gitaar', 'Instrument met zes snaren'], ['woestijn', 'Droog gebied met veel zand of stenen'], ['pannenkoek', 'Plat en lekker met stroop'], ['vleermuis', 'Slaapt ondersteboven'], ['schildpad', 'Draagt zijn huis op zijn rug'],
    ['tijger', 'Grote kat met strepen'], ['koffer', 'Daar gaan je kleren in als je op reis gaat'], ['trompet', 'Blaasinstrument van koper'], ['oerwoud', 'Warm en nat bos vol dieren'], ['hamster', 'Bewaart eten in zijn wangen'], ['vlieger', 'Danst aan een touw in de wind'], ['paleis', 'Groot huis van een koning'], ['ijsbeer', 'Wit roofdier van de Noordpool'], ['toneel', 'Daar staan acteurs op'], ['zwembad', 'Daar trek je baantjes'], ['potlood', 'Schrijft grijs, en je kunt het uitgummen'], ['kasteel', 'Gebouw met torens en een slotgracht'], ['aardbei', 'Rood zomerfruit met pitjes aan de buitenkant'], ['raadsel', 'Vraag waar je lang over nadenkt'], ['oceaan', 'Heel grote zee'], ['spion', 'Verzamelt in het geheim informatie'], ['komeet', 'Hemellichaam van ijs met een lange staart'], ['lantaarn', 'Geeft licht op straat'], ['krokodil', 'Groot reptiel met veel tanden'], ['detective', 'Zoekt uit wie het heeft gedaan'], ['goochelaar', 'Haalt een konijn uit een hoed'], ['verrekijker', 'Daarmee zie je dingen die ver weg zijn'], ['dirigent', 'Leidt een orkest met een stokje'], ['handdoek', 'Daarmee droog je je af']],
  [['onmiddellijk', 'Meteen, zonder te wachten'], ['enthousiast', 'Zo ben je als je er heel veel zin in hebt'], ['abonnement', 'Je betaalt elke maand om iets te mogen gebruiken'], ['interessant', 'Boeiend, je wilt er meer van weten'], ['burgemeester', 'Leidt het bestuur van een gemeente'], ['fotosynthese', 'Zo maken planten voedsel met zonlicht'], ['temperatuur', 'Meet je met een thermometer'], ['geschiedenis', 'Alles wat vroeger is gebeurd'], ['wetenschapper', 'Doet onderzoek en proeven'], ['evenwicht', 'Dat houd je als je over een koord loopt'], ['verrassing', 'Iets wat je niet zag aankomen'], ['chauffeur', 'Bestuurt een bus of taxi'],
    ['wiskunde', 'Vak met getallen, figuren en formules'], ['horizon', 'Lijn waar de lucht en de aarde elkaar lijken te raken'], ['parachute', 'Laat je veilig naar beneden zweven'], ['elektriciteit', 'Stroom voor lampen en apparaten'], ['discussie', 'Gesprek waarin mensen het niet eens zijn'], ['ingewikkeld', 'Moeilijk, met veel onderdelen'], ['uitvinding', 'Iets nieuws dat iemand heeft bedacht'], ['professor', 'Geeft les aan de universiteit'], ['atmosfeer', 'Laag lucht om de aarde'], ['archeoloog', 'Graaft oude voorwerpen op'], ['nieuwsgierig', 'Je wilt er alles van weten'], ['symmetrie', 'De ene helft is het spiegelbeeld van de andere'], ['bioscoop', 'Daar kijk je films op een groot scherm'], ['regisseur', 'Vertelt de acteurs hoe ze moeten spelen'], ['reusachtig', 'Heel erg groot'], ['restaurant', 'Daar eet je zonder zelf te koken'], ['handtekening', 'Je naam, zoals alleen jij hem schrijft'], ['tegenstander', 'Speelt tegen jou'], ['zwaartekracht', 'Daardoor valt alles naar beneden'], ['voorzichtig', 'Zonder risico te nemen']]];
const split = w => w.match(isNl() ? /ij|./g : /./g);
// Woorden met een plaatje om te leren lezen en schrijven: klankzuiver, dan met twee medeklinkers of een d aan het eind, dan langer
const LEESW = ['vis zon bal sok pet bus vos kat kip uil maan boom huis boot peer koe aap kaas boek beer muis bij', 'ster slak blad klok krab spin draak kroon trein taart tent wolk tulp rups spook bloem hond paard eend fiets', 'appel ballon kikker molen egel banaan konijn sleutel raket robot wortel vlinder regenboog varken'].map(t => t.split(' '));
// Witte tekeningen krijgen een blauw kaartje, anders zie je ze niet
const leesPl = w => 'kip koe wolk spook'.split(' ').indexOf(w) < 0 ? stSvg(w) : svg(R(0, 0, 100, 100, '#8ccbe0', 18) + at(tekening(w), 9, 9, .82), 100, 100);
// Klanken van twee of drie letters op een blokje, zoals kinderen in groep 3 ze leren
const klanken = w => w.match(/aai|ooi|oei|aa|ee|oo|uu|ie|oe|eu|ui|ij|ei|ou|au|ch|ng|./g), KLANKX = 'a e i o aa ee oo oe ui ie k l m n p r s t'.split(' ');
function woorden(api) {
  const hard = api.lvl > 2, V = vaardig('readnl'), list = api.proef || (hard ? shuf(raadW()[api.lvl - 3]).slice(0, 5) : leerKies(V, leesW()[api.lvl], 5)); api.stage.rij = list; let q = 0, miss = 0; const c = el('div', 'center', '', api.stage);
  const next = () => {
    if (q === list.length) return api.win(miss < 2 ? 3 : miss < 7 ? 2 : 1);
    const pl = hard ? '' : list[q], w = hard ? list[q][0] : plaatNaam(pl), clue = hard && list[q][1], ls = api.lvl ? split(w) : blokjes(w), zeker = leerEen(api, { leer: hard ? null : [V, pl], rij: [list, q] }); let k = 0, mis = 0; c.innerHTML = ''; api.say = clue ? vt`Welk woord is dit? ${clue}` : vt`Maak het woord: ${w}`;
    el('div', 'prog', list.map((_, i) => `<i class="${i < q ? 'on' : ''}"></i>`).join(''), c); clue ? el('h2', 'clue', clue, c) : btn('pict', leesPl(pl), c, () => zeg(w), vt('Zeg het woord'));
    const s = el('div', 'slots', ls.map(() => '<div></div>').join(''), c), p = el('div', 'lets', '', c); if (ls.length > 8) { s.className += ' klein'; p.className += ' klein'; }
    const extra = shuf((api.lvl ? [...(isNl() ? 'aeoklmnprst' : inh('letters').erbij)] : isNl() ? KLANKX : inh('letters').klank.split(' ')).filter(x => ls.indexOf(x) < 0)).slice(0, api.lvl ? [1, 2, 2, 3, 4][api.lvl] : Math.max(1, 4 - ls.length));
    let mix; do mix = shuf(ls.concat(extra)); while (mix.join('').indexOf(w) >= 0);
    mix.forEach(l => { const b = btn('', l.length > 1 ? `<span>${l}</span>` : l, p, () => { if (k >= ls.length) return; if (l === ls[k]) { s.children[k].innerHTML = b.innerHTML; s.children[k].className = 'v'; b.className = 'weg'; k++; mis = 0; tick(); if (k === ls.length) { zeker(true); good(); zeg(w); q++; api.later(next, 1500); } } else { miss++; zeker(false); bad(); if (++mis === 2 && !clue) zeg(w); b.className = ''; void b.offsetWidth; b.className = 'no'; } }); });
    if (q) zeg(clue || w);
  };
  next();
}

// Sleutels en poortjes: kleur en vorm horen bij elkaar, zodat ook kleurenblinde kinderen ze herkennen
const SLOT = [['#e6483d', C(50, 50, 30, '#fff')], ['#2f74b5', R(24, 24, 52, 52, '#fff', 4)], ['#9a4f9c', P('M50 18 L84 78 H16Z', '#fff')]], slotSvg = k => svg(C(50, 50, 49, '#fff') + C(50, 50, 44, SLOT[k][0]) + `<g transform="translate(17 17) scale(.66)">${SLOT[k][1]}</g>`, 100, 100), sleutelSvg = k => svg(line('M50 44 V94 M50 74 H70 M50 90 H66', 17, '#fff') + line('M50 44 V94 M50 74 H70 M50 90 H66', 11, SLOT[k][0]) + `<g transform="translate(18 0) scale(.64)">${C(50, 50, 50, '#fff') + C(50, 50, 46, SLOT[k][0])}<g transform="translate(17 17) scale(.66)">${SLOT[k][1]}</g></g>`, 100, 100);
// Zet poortjes op de weg naar huis en legt de sleutel van elk poortje in een zijpad dat je daarvoor al kunt bereiken
function poortjes(open, n, aantal) {
  const N = open.length, van = Array(N).fill(-1), diep = Array(N).fill(0), Q = [0], D = [1, n, -1, -n], weg = [], plek = {}; van[0] = 0;
  for (let q = 0; q < Q.length; q++) D.forEach((d, i) => { const u = Q[q] + d; if (open[Q[q]][i] && van[u] < 0) { van[u] = Q[q]; diep[u] = diep[Q[q]] + 1; Q.push(u); } });
  for (let c = N - 1; ; c = van[c]) { weg.unshift(c); if (!c) break; } weg.forEach((c, i) => { plek[c] = i; });
  const tak = c => { while (plek[c] === undefined) c = van[c]; return c; }, uit = []; let vorige = -1;
  [[], [.65], [.42, .85], [.3, .6, .88]][aantal].forEach(f => {
    const j = Math.max(vorige + 1, Math.min(weg.length - 2, Math.round((weg.length - 1) * f))), kan = m => range(N).filter(c => plek[c] === undefined && !uit.some(o => o.v === c) && plek[tak(c)] > m && plek[tak(c)] <= j).sort((a, b) => diep[b] - diep[tak(b)] - diep[a] + diep[tak(a)]);
    let l = kan(vorige); if (!l.length) l = kan(-1); if (!l.length) return; uit.push({ a: weg[j], b: weg[j + 1], v: l[rnd(Math.ceil(l.length / 6))], k: uit.length, had: false, open: false }); vorige = j;
  });
  return uit;
}
function doolhof(api, donker) {
  const cv = canvas(api, 1), x = cv.x; let [n, m] = [[6, 4], [10, 7], [15, 10], [20, 13], [26, 17], [8, 5]][api.lvl]; if (cv.h > cv.w) [n, m] = [m, n];
  const N = n * m, D = [[1, 0], [0, 1], [-1, 0], [0, -1]], aantal = donker ? 0 : [0, 1, 2, 3, 3, 1][api.lvl]; let open, pt, keer = 0;
  do {
  open = Array.from({ length: N }, () => [0, 0, 0, 0]); const seen = new Set([0]), st = [0];
  while (st.length) { const v = st[st.length - 1], vx = v % n, vy = Math.floor(v / n), o = D.map((d, i) => [vx + d[0], vy + d[1], i]).filter(a => a[0] >= 0 && a[1] >= 0 && a[0] < n && a[1] < m && !seen.has(a[1] * n + a[0])); if (!o.length) { st.pop(); continue; } const a = pick(o), u = a[1] * n + a[0]; open[v][a[2]] = 1; open[u][(a[2] + 2) % 4] = 1; seen.add(u); st.push(u); }
  pt = poortjes(open, n, aantal); } while (pt.length < aantal && ++keer < 60); // niet in elk doolhof is plaats voor alle sleutels
  let px = 0, py = 0, dx = 0, dy = 0, s, ox, oy, won = false, dicht = 0; const trail = new Set([0]), me = sprite(wSvg(S.me.k, S.me)), hs = sprite(pSvg('huis')), im = pt.map(o => [sprite(slotSvg(o.k)), sprite(sleutelSvg(o.k))]);
  if (pt.length) api.say = pt.length === 1 ? vt('Het poortje is dicht. Zoek de sleutel en breng jouw Wiebel naar huis.') : vt('De poortjes zijn dicht. Zoek de sleutels en breng jouw Wiebel naar huis.');
  const poort = (a, b) => pt.find(o => (o.a === a && o.b === b) || (o.a === b && o.b === a));
  const size = () => { cv.size(); s = Math.min((cv.w - 30) / n, (cv.h - 30) / m); ox = (cv.w - s * n) / 2; oy = (cv.h - s * m) / 2; };
  const step = i => { if (won || !open[py * n + px][i]) return false; const hier = py * n + px, g = poort(hier, hier + D[i][0] + D[i][1] * n);
    if (g && !g.had) { if (Date.now() - dicht > 1500) { bad(); zeg(vt('Dit poortje is nog dicht. Zoek eerst de sleutel.')); } dicht = Date.now(); return false; }
    if (g && !g.open) { g.open = true; note(523, 0, .1); note(784, .1, .2); } px += D[i][0]; py += D[i][1]; const sl = pt.find(o => !o.had && o.v === py * n + px); if (sl) { sl.had = true; note(880, 0, .12); note(1175, .1, .2); zeg(vt('Je hebt de sleutel!')); } trail.add(py * n + px); note(300 + (px + py) * 22, 0, .05, 'sine', .1); if (px === n - 1 && py === m - 1) { won = true; good(); api.later(() => api.win(3), 700); } return true; };
  let down = false;
  const go = e => { if (!down) return; const p = pos(e, cv.c), tx = Math.floor((p[0] - ox) / s), ty = Math.floor((p[1] - oy) / s); for (let g = 0; g < 30; g++) { const a = tx - px, b = ty - py; if (!a && !b) break; const h = a > 0 ? 0 : 2, v = b > 0 ? 1 : 3; if (Math.abs(a) >= Math.abs(b)) { if (!(a && step(h)) && !(b && step(v))) break; } else if (!(b && step(v)) && !(a && step(h))) break; } };
  cv.c.addEventListener('pointerdown', e => { down = true; go(e); }); cv.c.addEventListener('pointermove', go);
  const up = () => down = false, key = e => { const i = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].indexOf(e.key); if (i >= 0) step(i); };
  window.addEventListener('pointerup', up); window.addEventListener('keydown', key); size();
  loop(api, (dt, t) => {
    dx += (px - dx) * Math.min(1, dt * 16); dy += (py - dy) * Math.min(1, dt * 16);
    x.fillStyle = '#4c8a2e'; x.fillRect(0, 0, cv.w, cv.h); x.fillStyle = '#e9f4c4'; x.fillRect(ox, oy, s * n, s * m);
    x.fillStyle = '#ffd98a'; trail.forEach(v => { x.beginPath(); x.arc(ox + (v % n + .5) * s, oy + (Math.floor(v / n) + .5) * s, s * .13, 0, 7); x.fill(); });
    x.strokeStyle = '#3a6e22'; x.lineWidth = Math.max(6, s * .13); x.lineCap = 'round'; x.beginPath();
    for (let v = 0; v < N; v++) { const X = ox + v % n * s, Y = oy + Math.floor(v / n) * s; if (!open[v][0]) { x.moveTo(X + s, Y); x.lineTo(X + s, Y + s); } if (!open[v][1]) { x.moveTo(X, Y + s); x.lineTo(X + s, Y + s); } }
    x.rect(ox, oy, s * n, s * m); x.stroke();
    pt.forEach(o => {
      const a = Math.min(o.a, o.b), l = Math.abs(o.a - o.b) === 1, X = ox + (a % n + 1) * s, Y = oy + (Math.floor(a / n) + 1) * s, z = im[o.k], w = x.lineWidth, u = s * .62; x.strokeStyle = SLOT[o.k][0]; x.lineWidth = Math.max(7, s * .15); x.lineCap = 'butt'; x.beginPath();
      // open: alleen nog twee stukjes aan de kant
      (o.open ? [[0, .16], [.84, 1]] : [[.04, .96]]).forEach(q => { if (l) { x.moveTo(X, Y - s + q[0] * s); x.lineTo(X, Y - s + q[1] * s); } else { x.moveTo(X - s + q[0] * s, Y); x.lineTo(X - s + q[1] * s, Y); } }); x.stroke(); x.lineWidth = w; x.lineCap = 'round';
      if (!o.open && z[0].complete) x.drawImage(z[0], (l ? X : X - s / 2) - u / 2, (l ? Y - s / 2 : Y) - u / 2, u, u);
      if (!o.had && z[1].complete) x.drawImage(z[1], ox + (o.v % n + .02) * s, oy + (Math.floor(o.v / n) + .03 + Math.sin(t * 3 + o.k) * .03) * s, s * .96, s * .96);
    });
    if (hs.complete) x.drawImage(hs, ox + (n - .88) * s, oy + (m - .9) * s, s * .76, s * .76);
    // de sleutels die je bij je hebt
    pt.filter(o => o.had && !o.open).forEach((o, i) => { if (im[o.k][1].complete) x.drawImage(im[o.k][1], ox + (dx + .56) * s, oy + (dy + .04 + i * .3) * s, s * .5, s * .5); });
    if (me.complete) { x.save(); x.translate(ox + (dx + .5) * s, oy + (dy + .9) * s); x.rotate(Math.sin(t * 5) * .07); x.drawImage(me, -s * .33, -s * .8, s * .66, s * .8); x.restore(); }
    if (donker && !won) { const X = ox + (dx + .5) * s, Y = oy + (dy + .5) * s, q = Math.max(s * 3.2, 95), gr = x.createRadialGradient(X, Y, q * .45, X, Y, q); gr.addColorStop(0, 'rgba(20,24,60,0)'); gr.addColorStop(1, 'rgb(20,24,60)'); x.fillStyle = gr; x.fillRect(0, 0, cv.w, cv.h); x.fillStyle = '#ffd98a'; x.globalAlpha = .4; trail.forEach(v => { x.beginPath(); x.arc(ox + (v % n + .5) * s, oy + (Math.floor(v / n) + .5) * s, s * .1, 0, 7); x.fill(); }); x.fillStyle = '#ffd24a'; x.globalAlpha = .6 + .4 * Math.sin(t * 3); x.beginPath(); x.arc(ox + (n - .5) * s, oy + (m - .5) * s, s * .22, 0, 7); x.fill(); x.globalAlpha = 1; }
  });
  // Voor de tests: de weg naar de dichtste sleutel, of naar huis als je alle sleutels hebt
  api.stage.pt = pt; api.stage.weg = () => { const v = new Map([[py * n + px, []]]), Q = [py * n + px], af = pt.every(o => o.had); for (const c of Q) { if (af ? c === N - 1 : pt.some(o => !o.had && o.v === c)) return v.get(c); D.forEach((d, i) => { const u = c + d[0] + d[1] * n, g = poort(c, u); if (open[c][i] && !v.has(u) && !(g && !g.had)) { v.set(u, v.get(c).concat(i)); Q.push(u); } }); } return []; };
  return { size, end: () => { window.removeEventListener('pointerup', up); window.removeEventListener('keydown', key); } };
}

function race(api, nacht) {
  const cv = canvas(api), x = cv.x, me = sprite(wSvg(S.me.k, S.me)), sp = { boom: sprite(pSvg('boom')), pad: sprite(pSvg('paddenstoel')), bloem: sprite(pSvg('bloem')) };
  const hint = el('div', 'hint', `<span>${vt('Bessen: 0')}</span>`, api.stage).firstChild;
  // Overdag rijd je met een boodschappenlijstje. Op Moeilijk pak je alles op volgorde. Het derde ding op Makkelijk staat niet op de lijst.
  const SPUL = [berry, stSvg('eikel'), pSvg('peer')], spul = SPUL.map(sprite), lijst = nacht ? [] : shuf([0, 1, 2]).slice(0, api.lvl ? 3 : 2).map(k => ({ k, n: 0, nodig: [9, 12, 9][api.lvl] })), opRij = api.lvl === 2, nodigNu = k => { const o = opRij ? lijst.find(q => q.n < q.nodig) : lijst.find(q => q.k === k); return o && o.k === k && o.n < o.nodig ? o : null; };
  const toonLijst = () => { hint.innerHTML = lijst.map(o => `<i class="bdl${o.n === o.nodig ? ' af' : opRij && !nodigNu(o.k) ? ' later' : ''}">${SPUL[o.k]}<b>${o.n}/${o.nodig}</b></i>`).join(''); };
  if (!nacht) { toonLijst(); api.say = opRij ? vt('Pak alles van je lijstje op volgorde, en rijd om de modder heen!') : vt('Pak alles wat op je lijstje staat, en rijd om de modder heen!'); }
  const len = nacht ? 46 : [46, 57, 77, 46, 46][api.lvl], base = [.42, .58, .78, .92, 1.05][api.lvl] * (nacht ? .82 : 1), laag = .5 + .06 * (4 - api.lvl); let lamp = .9, lane = 1, lx = 1, y = 0, v = .2, got = 0, slow = 0, fin = false; const it = [];
  for (let d = 2.2; d < len - 1.5; d += [1, .85, .72, .85, .8][api.lvl]) { const l = rnd(3), b = Math.random() < [.3, .42, .5, .7, .8][api.lvl]; it.push({ d, l, b }); if (b && api.lvl > 2 && rnd(2)) { const f = 1 + rnd(2); it.push({ d, l: (l + f) % 3, b: true }, { d, l: (l + 3 - f) % 3, b: false }); } else if (b || rnd(3) === 0) it.push({ d, l: (l + 1 + rnd(2)) % 3, b: false }); }
  if (nacht) for (let d = 5; d < len - 3; d += 5) { const v = rnd(3), dd = d + .4; if (!it.some(i => i.l === v && Math.abs(i.d - dd) < .3)) it.push({ d: dd, l: v, v: 1 }); }
  let zak = []; it.forEach(i => { if (!i.b && !i.v) { if (!zak.length) zak = shuf([0, 1, 2]); i.k = nacht ? 0 : zak.pop(); } }); const total = it.filter(i => !i.b && !i.v).length; api.stage.kijk = () => ({ y, it, lane, lijst, nodigNu, len });
  const move = l => { l = Math.max(0, Math.min(2, l)); if (l !== lane) { lane = l; tick(); } };
  const road = () => { const w = Math.min(cv.w * .84, cv.h * .95); return [(cv.w - w) / 2, w]; };
  let drag = false; const set = e => { const [rx, w] = road(); move(Math.floor((pos(e, cv.c)[0] - rx) / (w / 3))); };
  cv.c.addEventListener('pointerdown', e => { drag = true; set(e); }); cv.c.addEventListener('pointermove', e => { if (drag) set(e); });
  const up = () => drag = false, key = e => { if (e.key === 'ArrowLeft') move(lane - 1); if (e.key === 'ArrowRight') move(lane + 1); };
  window.addEventListener('pointerup', up); window.addEventListener('keydown', key);
  loop(api, (dt, t) => {
    const H = cv.h, [rx, w] = road(), lw = w / 3, sz = Math.min(lw * .78, H * .24), py = H * .78;
    slow = Math.max(0, slow - dt); v += ((fin ? 0 : slow ? base * .3 : base) - v) * Math.min(1, dt * 4); y += v * dt * 2.2; lx += (lane - lx) * Math.min(1, dt * 12);
    const Y = d => py - (d - y) * H * .5;
    x.fillStyle = nacht ? '#24544a' : '#8bc34a'; x.fillRect(0, 0, cv.w, H); x.fillStyle = nacht ? '#5b5f94' : '#d9b27c'; x.fillRect(rx, 0, w, H); x.fillStyle = nacht ? '#ffd24a' : '#b98c55'; x.fillRect(rx - 8, 0, 8, H); x.fillRect(rx + w, 0, 8, H);
    x.fillStyle = nacht ? '#8f94c9' : '#efd3a4'; const o = (y * H * .5) % 90; for (let k = 1; k < 3; k++) for (let j = -90; j < H; j += 90) x.fillRect(rx + lw * k - 5, j + o, 10, 45);
    for (let i = Math.floor(y - 1); i < y + 3; i++) { /* op een breed en laag scherm (de auto) niet groter dan bij de hoogte past, en dan meer naast elkaar */ const g = Math.max(70, Math.min(rx * .8, H * .42)), st = g * 1.35; for (let k = 0; !k || (k + 1) * st < rx; k++) { const im = [sp.boom, sp.bloem, sp.pad][(((i + k) * 7) % 3 + 3) % 3], h = k % 2 / 2; if (im.complete) { x.drawImage(im, rx - g - 12 - k * st, Y(i + h) - g / 2, g, g); x.drawImage(im, rx + w + 12 + k * st, Y(i + .5 - h) - g / 2, g, g); } } }
    const fy = Y(len); if (fy > -80) for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? K : '#fff'; x.fillRect(rx + i * w / 12, fy + j * w / 12, w / 12 + 1, w / 12); }
    it.forEach(i => {
      const Q = Y(i.d), X = rx + lw * (i.l + .5); if (i.x || Q < -100 || Q > H + 100) return;
      if (i.v) return; if (i.b) { x.fillStyle = nacht ? '#262b5c' : '#7a5433'; x.beginPath(); x.ellipse(X, Q, lw * .38, lw * .2, 0, 0, 7); x.fill(); x.fillStyle = nacht ? '#4a508c' : '#a3754a'; x.beginPath(); x.ellipse(X - lw * .08, Q - lw * .04, lw * .18, lw * .06, 0, 0, 7); x.fill(); }
      else if (spul[i.k].complete) { const b = sz * .6; x.drawImage(spul[i.k], X - b / 2, Q - b / 2 + Math.sin(t * 5 + i.d) * 4, b, b); }
    });
    // De koplamp: alles buiten de bundel is donker. Vuurvliegjes geven zelf licht en maken de bundel langer
    if (nacht && !fin) {
      lamp = Math.max(laag, lamp - dt * .025); const mx = rx + lw * (lx + .5), top = py - (py + 20) * lamp; x.fillStyle = 'rgba(12,16,44,.62)';
      [1, .86, .72].forEach(f => { const b = lw * (.5 + .9 * lamp) * f, y2 = py - (py - top) * f; x.beginPath(); x.rect(0, 0, cv.w, H); x.moveTo(mx - lw * .5 * f, py); x.lineTo(mx - b, y2 + b * .4); x.quadraticCurveTo(mx, y2 - b * .4, mx + b, y2 + b * .4); x.lineTo(mx + lw * .5 * f, py); x.quadraticCurveTo(mx, py + sz * 1.3 * f, mx - lw * .5 * f, py); x.closePath(); x.fill('evenodd'); });
    }
    it.forEach(i => {
      const Q = Y(i.d), X = rx + lw * (i.l + .5); if (i.x || Q < -100 || Q > H + 100) return;
      if (i.v) { const g = 1 + Math.sin(t * 6 + i.d) * .12; x.fillStyle = 'rgba(255,226,120,.22)'; x.beginPath(); x.arc(X, Q, lw * .3 * g, 0, 7); x.fill(); x.fillStyle = 'rgba(255,226,120,.45)'; x.beginPath(); x.arc(X, Q, lw * .17 * g, 0, 7); x.fill(); x.fillStyle = '#fff3b8'; x.beginPath(); x.arc(X, Q, lw * .08, 0, 7); x.fill(); }
      if (Math.abs(Q - py) < H * .06 && Math.abs(i.l - lx) < .5) { if (i.v) { i.x = 1; lamp = Math.min(1, lamp + .25); note(980, 0, .18); return; } if (i.b && !i.h) lamp = Math.max(laag, lamp - .15); i.x = !i.b; if (!i.b) { const o = nacht || nodigNu(i.k); if (o) got++; if (nacht) hint.textContent = vt`Bessen: ${got}`; else if (o) { o.n++; toonLijst(); if (lijst.every(q => q.n === q.nodig)) { good(); zeg(vt('Je lijstje is vol!')); } else if (o.n === o.nodig) good(); } if (o) note(700 + got % 8 * 50, 0, .1); else note(380, 0, .06, 'sine', .12); } else if (!i.h) { i.h = 1; slow = .9; note(130, 0, .3, 'sawtooth', .12); } }
    });
    // notendop-karretje
    x.save(); x.translate(rx + lw * (lx + .5), py); x.rotate((lane - lx) * .25 + (slow ? Math.sin(t * 40) * .08 : Math.sin(t * 12) * .015));
    if (me.complete) x.drawImage(me, -sz * .34, -sz * .74, sz * .68, sz * .82);
    x.fillStyle = K; [-1, 1].forEach(d => { x.beginPath(); x.ellipse(d * sz * .44, sz * .3, sz * .09, sz * .17, 0, 0, 7); x.fill(); });
    x.fillStyle = '#a0632f'; x.beginPath(); x.moveTo(-sz * .46, -sz * .02); x.quadraticCurveTo(-sz * .44, sz * .46, 0, sz * .46); x.quadraticCurveTo(sz * .44, sz * .46, sz * .46, -sz * .02); x.closePath(); x.fill();
    x.strokeStyle = '#c98a4b'; x.lineWidth = sz * .05; x.beginPath(); x.moveTo(-sz * .46, 0); x.lineTo(sz * .46, 0); x.stroke(); x.restore();
    if (y >= len && !fin) { fin = true; const alles = lijst.reduce((a, o) => a + o.nodig, 0); api.slot = nacht ? (got === 1 ? vt('Je pakte 1 bes.') : vt`Je pakte ${got} bessen.`) : got === alles ? vt('Je lijstje is helemaal vol!') : vt`Je pakte ${got} van de ${alles} dingen op je lijstje.`; const deel = nacht ? got / total : got / alles; api.later(() => api.win(nacht ? (deel > .75 ? 3 : deel > .4 ? 2 : 1) : deel === 1 ? 3 : deel >= .7 ? 2 : 1), 700); }
  });
  return { size: cv.size, end: () => { window.removeEventListener('pointerup', up); window.removeEventListener('keydown', key); } };
}

// Elke kleur heeft een vaste vorm, zodat ook kleurenblinde kinderen ze uit elkaar kunnen houden
const BC = [['rode', '#e6483d'], ['gele', '#ffc928'], ['blauwe', '#2f74b5'], ['groene', '#3f8a2a'], ['paarse', '#9a4f9c']];
const VORM = f => [C(50, 50, 38, f), P(starPath(50, 54, 46, 22), f), R(14, 14, 72, 72, f, 12), P('M50 10 L92 86 H8Z', f), P('M50 88 Q6 56 14 32 Q22 12 40 20 Q48 24 50 34 Q52 24 60 20 Q78 12 86 32 Q94 56 50 88Z', f)], vormen = f => VORM(f).map(v => svg(v, 100, 100));
// De vormen in het meervoud, in de volgorde van VORM; VERWAR: kleuren die een kleurenblind kind makkelijk verwisselt
const VORMN = ['rondjes', 'sterren', 'vierkanten', 'driehoeken', 'harten'], VERWAR = [3, -1, 4, 0, 2];
const prime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
function som(v) { const k = rnd(4), d = [2, 3, 4, 6].filter(x => v % x === 0); if (k === 0 && d.length) { const a = pick(d); return `${a}×${v / a}`; } if (k === 1) { const a = 2 + rnd(4); return `${v * a}${DEEL()}${a}`; } if (k === 2) { const a = 3 + rnd(25); return `${v + a}−${a}`; } const a = 1 + rnd(v - 1); return `${a}+${v - a}`; }
// Een tafel om te prikken: vaak een tafel waar nog lastige sommen in zitten
const leerT = l => { const n = t => range(10).filter(i => lastigIt('times', leerPaar(i + 1, t))).length, m = Math.max(...l.map(n)); return m > 1 && rnd(3) ? pick(l.filter(t => n(t) === m)) : pick(l); };
function bubbels(api) {
  const cv = canvas(api), x = cv.x, L = api.lvl, goal = [15, 12, 12, 12, 15, 12][L]; let n = 0, miss = 0, wait = 0, done = false, B = [], bits = [], want = rnd(5), wv = 1 + rnd(4); const KV = L === 1 || L === 5; const T = L === 3 ? pick([12, 16, 18, 20, 24, 30, 36]) : leerT([[2, 5, 10], [3, 4, 6], [6, 7, 8, 9]][api.d]);
  const VS = KV ? vormen('#fff').map(sprite) : [], opdracht = () => !isNl() ? kleurZin('alleen', want, L === 5 ? wv + 1 : 0) : L === 5 ? `Prik alleen de ${BC[want][0]} ${VORMN[wv]}!` : `Prik alleen de ${BC[want][0]} bubbels!`;
  // Geen rondjes, want een bubbel is zelf al rond.
  const anders = () => pick([1, 2, 3, 4].filter(v => v !== wv));
  // Kleur en vorm van een bubbel. Bij kleur én vorm klopt een foute bubbel vaak half: de goede kleur of de goede vorm
  const trek = yes => L !== 5 ? [L === 1 && yes ? want : rnd(5), 0] : yes ? [want, wv] : rnd(2) ? [want, anders()] : [pick([0, 1, 2, 3, 4].filter(k => k !== want && k !== VERWAR[want])), rnd(3) ? wv : anders()];
  const h = el('div', 'hint', '<span></span>', api.stage).firstChild;
  const upd = () => { h.innerHTML = (L === 0 ? vt('Prik de bubbels') : KV ? `${isNl() ? `Prik de ${BC[want][0]} ${L === 5 ? VORMN[wv] : 'bubbels'}` : kleurZin('kort', want, L === 5 ? wv + 1 : 0)}<u class="vu">${vormen(BC[want][1])[L === 5 ? wv : want]}</u>` : L === 2 ? vt`Prik de getallen uit de tafel van ${T}` : L === 3 ? vt`Prik alles waar ${T} uitkomt` : vt('Prik de priemgetallen')) + `<b class="bij">&nbsp; ${n}/${goal}</b>`; };
  api.say = L === 0 ? vt('Prik alle bubbels lek!') : KV ? opdracht() : L === 2 ? vt`Prik alleen getallen uit de tafel van ${T}!` : L === 3 ? vt`Prik alle sommen waar ${T} uitkomt!` : vt('Prik alleen de priemgetallen! Die kun je alleen delen door 1 en door zichzelf.'); upd();
  const okB = b => L === 0 || (L === 5 ? b.c === want && b.v5 === wv : L === 1 ? b.c === want : L === 2 ? b.v % T === 0 : L === 3 ? b.v === T : prime(b.v));
  cv.c.addEventListener('pointerdown', e => {
    if (done) return; const p = pos(e, cv.c); for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; if (Math.hypot(b.x - p[0], b.y - p[1]) < b.r * 1.15) {
      if (!okB(b)) { miss++; b.sh = .4; bad(); if (KV) wenk(api, opdracht()); if (L === 4) { let k = 2; while (b.v % k) k++; h.textContent = `${b.v} = ${k} × ${b.v / k}`; const m = miss; api.later(() => { if (m === miss) upd(); }, 1800); } return; } B.splice(i, 1); for (let k = 0; k < 10; k++) bits.push({ x: b.x, y: b.y, a: k * .628, l: .4, c: BC[b.c][1], r: b.r }); note(500 + rnd(5) * 90, 0, .09, 'sine', .3); n++;
      if (n >= goal) { done = true; api.later(() => api.win(miss < 2 ? 3 : miss < 6 ? 2 : 1), 600); } else if (KV && n % 4 === 0) { want = (want + 1 + rnd(4)) % 5; if (L === 5) wv = anders(); api.say = opdracht(); api.wenk = Date.now(); zeg(!isNl() ? kleurZin('nu', want, L === 5 ? wv + 1 : 0) : L === 5 ? `Nu de ${BC[want][0]} ${VORMN[wv]}!` : `Nu de ${BC[want][0]} bubbels!`); } upd(); return;
    } }
  });
  loop(api, (dt, t) => {
    wait -= dt; if (wait <= 0 && !done) { wait = [.75, .6, .7, .95, .6, .65][L]; const r = Math.min(cv.w, cv.h) * [.095, .085, .085, .105, .08, .095][L], yes = rnd(5) < 2; let v = yes ? T * (1 + rnd(10)) : 1 + rnd(T * 10), tx = null; if (L === 3) { v = yes ? T : T + pick([-6, -4, -2, -1, 1, 2, 4, 6]); tx = som(v); } if (L === 4) do v = 2 + rnd([28, 58, 96][api.d]); while (prime(v) !== yes); const kv = trek(yes); let bx, pg = 0; do bx = r + Math.random() * (cv.w - 2 * r); while (L === 2 && pg++ < 12 && B.some(b => b.y > cv.h - 2.2 * r && Math.abs(b.x - bx) < 2.1 * r)); B.push({ x: bx, y: cv.h + r, r, c: KV ? kv[0] : rnd(5), v5: kv[1], v, tx, s: cv.h * (.12 + Math.random() * .07) * [1, 1.12, 1.15, .95, 1.2, .9][L] * [.85, 1.05, 1.3][api.d], p: Math.random() * 6 }); }
    x.fillStyle = '#d6f1f7'; x.fillRect(0, 0, cv.w, cv.h); x.fillStyle = '#a5d46a'; x.beginPath(); x.ellipse(cv.w * .3, cv.h + 40, cv.w * .7, 110, 0, 0, 7); x.fill(); x.fillStyle = '#6cab3f'; x.beginPath(); x.ellipse(cv.w * .85, cv.h + 50, cv.w * .6, 110, 0, 0, 7); x.fill();
    B = B.filter(b => b.y > -b.r); B.forEach(b => {
      b.y -= b.s * dt; b.sh = Math.max(0, (b.sh || 0) - dt); const X = b.x + Math.sin(t * 1.4 + b.p) * 12 + (b.sh ? Math.sin(t * 50) * 6 : 0);
      x.globalAlpha = .85; x.fillStyle = BC[b.c][1]; x.beginPath(); x.arc(X, b.y, b.r, 0, 7); x.fill(); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(X - b.r * .42, b.y - b.r * .45, b.r * .2, b.r * .12, -.8, 0, 7); x.fill();
      const vs = KV && VS[L === 5 ? b.v5 : b.c]; if (vs && vs.complete) x.drawImage(vs, X - b.r * .42, b.y - b.r * .38, b.r * .84, b.r * .84);
      if (L > 1 && L < 5) { x.fillStyle = b.c === 1 ? K : '#fff'; x.font = `700 ${b.tx ? b.r * 2.6 / Math.max(4, b.tx.length) : b.r}px Grandstander`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.tx || b.v, X, b.y + b.r * .1); }
    });
    bits = bits.filter(b => (b.l -= dt) > 0); bits.forEach(b => { const d = b.r * (1.6 - b.l * 1.6); x.fillStyle = b.c; x.beginPath(); x.arc(b.x + Math.cos(b.a) * d, b.y + Math.sin(b.a) * d, 7 * b.l / .4, 0, 7); x.fill(); });
  });
  return { size: cv.size };
}

function zingna(api) {
  api.luister();
  const goal = [4, 6, 8, 10, 12, 3, 5][api.lvl], who = api.lvl === 5 ? [0, 1, 4] : api.lvl === 3 || api.lvl === 4 ? [0, 1, 2, 3, 4] : [0, 1, 3, 4], N = who.length, F = [262, 330, 392, 523, 659], gap = [750, 620, 500, 420, 360, 850, 750][api.lvl], c = el('div', 'center', '', api.stage), pr = el('div', 'prog', '', c), h2 = el('h2', '', '', c), ch = el('div', 'choir wait', '', c), seq = [rnd(N)]; let i = 0, turn = false, miss = 0;
  const sing = k => { const b = ch.children[k]; b.classList.add('zing'); note(F[k], 0, Math.min(.42, gap / 1000), 'triangle', .3); api.later(() => b.classList.remove('zing'), Math.min(360, gap * .7)); };
  const show = () => { turn = false; i = 0; ch.classList.add('wait'); h2.textContent = vt('Luister goed...'); pr.innerHTML = Array.from({ length: goal }, (_, k) => `<i class="${k < seq.length - 1 ? 'on' : ''}"></i>`).join(''); seq.forEach((k, n) => api.later(() => sing(k), 900 + n * gap)); api.later(() => { turn = true; ch.classList.remove('wait'); h2.textContent = vt('Nu jij!'); }, 900 + seq.length * gap); };
  if (N > 4) ch.className += ' vijf';
  who.forEach((k, n) => btn('', wSvg(k, {}, 's1') + wSvg(k, { zing: 1 }, 's2'), ch, () => {
    if (!turn) return; sing(n); if (n !== seq[i]) { turn = false; miss++; api.later(bad, 250); h2.textContent = vt('Oeps! Luister nog een keer'); api.later(show, 1100); return; }
    if (++i === seq.length) { turn = false; if (seq.length === goal) return api.later(() => api.win(miss === 0 ? 3 : miss < 3 ? 2 : 1), 700); h2.textContent = vt('Goed zo!'); seq.push(rnd(N)); api.later(show, 900); }
  }, wiebelNaam(k)));
  api.later(show, 2600); h2.textContent = vt('Luister en zing na');
}

const BGS = ['#d9f2c7', '#bfe8ee', '#ffd9e6', '#ffe6a8', '#cfc8ee'];
const INK = ['#e6483d', '#f7a13d', '#ffd24a', '#b9dc7e', '#4c8a2e', '#4a9fbe', '#37367d', '#9a4f9c', '#ff9cc0', '#8a5a35', '#f3c9a5', '#ffffff', '#9aa5a8', '#173b42'];
// ---------- Een tekening bewaren als vectorbestand (SVG) ----------
const PIJL = k => svg(line('M50 12 V58 M30 40 L50 60 L70 40 M16 62 V86 H84 V62', 10, k), 100, 100);
const getal = n => +n.toFixed(1), pad = p => 'M' + p.map(a => getal(a[0]) + ' ' + getal(a[1])).join('L') + (p.length === 1 ? 'h.1' : '');
// Tekent een SVG op een canvas. Geeft '' als dat op dit toestel niet lukt.
function alsPng(s, m, f) {
  let al = false; const klaar = u => { if (!al) { al = true; f(/^data:image\/png;base64,.{5000}/.test(u) ? u : ''); } }, i = new Image();
  i.onload = () => { try { const c = document.createElement('canvas'); c.width = m[0]; c.height = m[1]; const x = c.getContext('2d'); x.drawImage(i, 0, 0, m[0], m[1]); klaar(c.toDataURL('image/png')); } catch (e) { klaar(''); } }; i.onerror = () => klaar(''); setTimeout(() => klaar(''), 4000);
  i.src = uri(s.replace(/ width="\d+" height="\d+"/, ` width="${m[0]}" height="${m[1]}"`));
}
function meld(api, t) { const oud = api.stage.querySelector('.melding'); if (oud) oud.remove(); const m = el('div', 'melding', t, api.stage); m.setAttribute('role', 'status'); zeg(t); api.later(() => m.remove(), 5000); }
// maak() geeft de hele SVG als tekst, of niets als er nog geen tekening is
// dip = [breed, hoog]: een diploma. Dat wordt een PNG, want die kan elk fotoboek laten zien; lukt dat niet, dan blijft het een SVG.
function bewaren(api, maak, dip) {
  const w = dip ? 'diploma' : 'tekening';
  let laatst = '', bezig = 0;
  return () => {
    if (bezig && Date.now() - bezig < 2000) return; const s = maak(); if (!s) { bad(); return meld(api, vt('Maak eerst een tekening.')); }
    if (s === laatst) { tick(); return meld(api, dip ? vt('Dit diploma is al bewaard.') : vt('Deze tekening is al bewaard.')); }
    bezig = Date.now(); const svgt = '<?xml version="1.0" encoding="UTF-8"?>\n' + s, n = x => ('0' + x).slice(-2), d = new Date(), naam = `${S.naam ? S.naam.normalize('NFD').replace(/[^A-Za-z]+/g, '').toLowerCase() || w : w}-${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}${n(d.getSeconds())}`;
    const klaar = (ok, tekst) => { bezig = 0; if (!api.ok()) return; if (ok) { laatst = s; good(); if (!dip) leerBadge('maker'); } else bad(); meld(api, tekst); }, mis = () => klaar(false, vt('Het bewaren is niet gelukt.'));
    window.bewaard = r => r === 'map' ? klaar(true, dip ? vt('Bewaard! Je diploma staat bij Downloads, in de map Wiebelwoud.') : vt('Bewaard! Je tekening staat bij Downloads, in de map Wiebelwoud.')) : r === 'ok' ? klaar(true, dip ? vt('Je diploma is bewaard!') : vt('Je tekening is bewaard!')) : r === 'nee' ? klaar(false, dip ? vt('Je diploma is niet bewaard.') : vt('Je tekening is niet bewaard.')) : mis();
    const weg = png => {
      if (window.Android) { try { if (png && Android.bewaarPlaatje) Android.bewaarPlaatje(naam + '.png', png.split(',')[1]); else Android.bewaar(naam + '.svg', svgt); } catch (e) { mis(); } return; }
      const t = png ? Uint8Array.from(atob(png.split(',')[1]), q => q.charCodeAt(0)) : svgt, type = png ? 'image/png' : 'image/svg+xml', best = naam + (png ? '.png' : '.svg');
      const los = () => { try { const u = URL.createObjectURL(new Blob([t], { type })), a = el('a', '', '', document.body); a.href = u; a.download = best; a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); good(); if (!dip) leerBadge('maker'); meld(api, dip ? vt('Je diploma staat bij je downloads.') : vt('Je tekening staat bij je downloads.')); } catch (e) { mis(); } };
    // Op een iPad of telefoon kiest het kind (of een ouder) zelf waar de tekening heen gaat
    try { const f = new File([t], best, { type }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) return void navigator.share({ files: [f] }).then(() => bewaard('ok'), e => e && e.name === 'AbortError' ? bewaard('nee') : los()); } catch (e) { }
      los();
    }; dip ? alsPng(s, dip, weg) : weg('');
  };
}
// Een kleurplaat waar je al aan begon. Bewaard: p = welke plaat, h = haar merk, k = per vlak de kleur (een punt is nog wit). Alleen de vakjes; een eigen tekening is te groot en heeft haar eigen knop
const kleurLees = (v, platen, lijnen) => bewTal(v.p, platen.length - 1) && v.h === bewMerk(platen[v.p]()) && bewTekst(v.k, lijnen(platen[v.p]()).split('data-f=').length - 1, /^[.0-9a-d]*[0-9a-d][.0-9a-d]*$/) ? v : null;
function kleur(api, sym) {
  let resize = null; const outline = s => { const t = el('div', '', svg(s, 600, 400)); t.querySelectorAll('[fill]').forEach(e => { if (e.getAttribute('fill') === 'none') { e.setAttribute('stroke', K); e.setAttribute('pointer-events', 'none'); return; } if (e.classList.contains('k')) { e.setAttribute('pointer-events', 'none'); return; } e.setAttribute('fill', '#ffffff'); e.setAttribute('stroke', K); e.setAttribute('stroke-width', '2.5'); e.setAttribute('vector-effect', 'non-scaling-stroke'); e.dataset.f = 1; }); return t.innerHTML; };
  const een = p => () => R(0, 0, 600, 400, '#fff') + at(PIC[p], 110, 10, 3.8), pages = sym ? [] : [['appel', 'vis', 'bloem', 'huis', 'ballon'].map(een), ['vlinder', 'slak'].map(een).concat(SCENE.slice(0, 3)), SCENE.concat(MANDALA)][api.d];
  const menu = () => {
    rust(); if (sym) return work(null);
    resize = null; api.stage.innerHTML = ''; const c = el('div', 'center', '', api.stage); el('h2', '', vt('Kies een plaat'), c); const p = el('div', 'pages', '', c);
    pages.forEach((s, i) => btn('', outline(s()), p, () => { tick(); work(s, i); }, vt`Kleurplaat ${i + 1}`)); btn('', svg(R(0, 0, 600, 400, '#fff') + line('M120 280 Q200 80 300 220 T490 130', 22, '#c2386b') + line('M470 330 L540 250', 26, '#f2b134'), 600, 400), p, () => { tick(); work(null); }, vt('Zelf tekenen'));
  };
  const work = (scene, nr, eerder) => {
    rust();
    api.stage.innerHTML = ''; let ink = INK[0], wide = 16; const s = el('div', 'split kl', '', api.stage), sh = el('div', 'sheet', '', s), p = el('div', 'paint', '', s);
    INK.forEach(c => { const b = btn(c === ink ? 'on' : '', '', p, () => { ink = c; p.querySelectorAll('.on').forEach(e => e.classList.remove('on')); b.classList.add('on'); tick(); }, vt('kleur')); b.style.background = c; });
    const undo = []; let un, maak;
    if (scene) {
      const tek = scene(), merk = bewMerk(tek); sh.innerHTML = outline(tek); const vlak = [...sh.querySelectorAll('[data-f]')], bew = () => { const k = vlak.map(e => { const c = e.getAttribute('fill'), i = INK.indexOf(c); return c === '#ffffff' || i < 0 ? '.' : i.toString(36); }).join(''); /* bijna vol telt als af: een klein vlakje of een wit vlak mag openblijven */ bewaar(api, '', /[^.]/.test(k) ? Object.assign({ p: nr, h: merk, k }, k.replace(/[^.]/g, '').length <= (k.length < 6 ? 0 : Math.max(1, k.length >> 3)) ? { af: 1 } : {}) : null); };
      if (eerder) vlak.forEach((e, i) => { const c = INK[parseInt(eerder.k[i], 36)]; if (c) e.setAttribute('fill', c); });
      sh.addEventListener('pointerdown', e => { if (e.target.dataset && e.target.dataset.f) { undo.push([e.target, e.target.getAttribute('fill')]); e.target.setAttribute('fill', ink); note(420 + rnd(5) * 60, 0, .08, 'sine', .2); bew(); } });
      un = () => { const u = undo.pop(); if (u) { u[0].setAttribute('fill', u[1]); bew(); } };
      maak = () => { const k = sh.querySelector('svg').cloneNode(true); k.querySelectorAll('*').forEach(e => ['class', 'data-f', 'pointer-events'].forEach(a => e.removeAttribute(a))); return new XMLSerializer().serializeToString(k); };
    } else {
      const c = el('canvas', '', null, sh), x = c.getContext('2d'); const L2 = new Map(); c.style.top = c.style.left = '10px'; c.style.borderRadius = '8px';
      const lines = []; let W0 = 0, H0, kk = 1, kx = 0, ky = 0; const op = e => { const q = pos(e, c); return [(q[0] - kx) / kk, (q[1] - ky) / kk]; }, seg1 = q => { x.strokeStyle = q.c; x.lineWidth = q.w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(q.p[0][0], q.p[0][1]); q.p.forEach(a => x.lineTo(a[0], a[1])); x.lineTo(q.p[q.p.length - 1][0] + .1, q.p[q.p.length - 1][1]); x.stroke(); }, seg = q => { if (!sym) return seg1(q); const cx = W0 / 2, cy = H0 / 2; for (let i = 0; i < sym; i++) for (let f = 1; f > -2; f -= 2) { x.save(); x.translate(cx, cy); x.rotate(i * 2 * Math.PI / sym); x.scale(f, 1); x.translate(-cx, -cy); seg1(q); x.restore(); } };
      resize = () => { const d = Math.min(window.devicePixelRatio || 1, 2), w = sh.clientWidth - 20, h = sh.clientHeight - 20; c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px'; if (!lines.length) { W0 = w; H0 = h; } kk = Math.min(w / W0, h / H0); kx = (w - W0 * kk) / 2; ky = (h - H0 * kk) / 2; x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); if (sym) { x.strokeStyle = '#e8ddc2'; x.lineWidth = 2; for (let i = 0; i < sym * 2; i++) { const a = i * Math.PI / sym; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + 2000 * Math.sin(a), h / 2 - 2000 * Math.cos(a)); x.stroke(); } } x.translate(kx, ky); x.scale(kk, kk); lines.forEach(seg); }; resize();
      c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch (q) { } const l = { c: ink, w: wide, p: [op(e)] }; L2.set(e.pointerId, l); lines.push(l); seg(l); }); c.addEventListener('pointermove', e => { const l = L2.get(e.pointerId); if (l) { l.p.push(op(e)); seg({ c: l.c, w: l.w, p: l.p.slice(-2) }); } });['pointerup', 'pointercancel'].forEach(t => c.addEventListener(t, e => L2.delete(e.pointerId)));
      un = () => { L2.clear(); lines.pop(); resize(); };
      maak = () => { if (!lines.length) return ''; const b = [-kx / kk, -ky / kk, (sh.clientWidth - 20) / kk, (sh.clientHeight - 20) / kk].map(getal), cx = getal(W0 / 2), cy = getal(H0 / 2); return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${b.join(' ')}" width="${b[2]}" height="${b[3]}"><rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="#ffffff"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${lines.map((q, n) => `<path id="l${n}" d="${pad(q.p)}" stroke="${q.c}" stroke-width="${q.w}"/>` + range((sym || .5) * 2 - 1).map(j => { const i = (j + 1) >> 1, f = j % 2 ? 1 : -1; return `<use xlink:href="#l${n}" transform="translate(${cx} ${cy}) rotate(${getal(i * 360 / sym)}) scale(${f} 1) translate(${-cx} ${-cy})"/>`; }).join('')).join('')}</g></svg>`; };
      const wb = btn('tl', '', p, () => { wide = wide === 16 ? 34 : wide === 34 ? 6 : 16; dot(); }, vt('Dikte van de stift')), dot = () => wb.innerHTML = svg(C(50, 50, wide * 1.3, K), 100, 100); dot();
    }
    btn('tl', svg(line('M34 22 L14 44 L36 64 M16 44 H62 Q88 46 86 70 Q84 86 64 86', 10), 100, 100), p, () => { un(); tick(); }, vt('Stap terug'));
    btn('tl', svg(line('M18 18 H82 V82 H18Z M18 50 H82 M50 18 V82', 8), 100, 100), p, menu, sym ? vt('Nieuwe tekening') : vt('Andere plaat'));
    btn('tl', PIJL(), p, bewaren(api, maak), vt('Tekening bewaren'));
    if (!scene) resize();
  };
  if (sym) menu(); else bewVraag(api, '', v => kleurLees(v, pages, outline), v => v ? work(pages[v.p], v.p, v) : menu(), '', vt('Andere plaat'), vt('Er ligt nog een kleurplaat van jou. Wil je daarmee verder?')); return { size: () => resize && resize() };
}

// ---------- Hulpjes voor de nieuwe spellen ----------
const starsFor = (miss, a, b) => miss <= a ? 3 : miss <= b ? 2 : 1;
const range = n => Array.from({ length: n }, (_, i) => i);
// Kiest n dingen uit een lijst die het kind nog niet, of het langst geleden, heeft gezien. Alleen de nummers worden bewaard.
function vers(naam, lijst, n) {
  if (!isNl() && /^(Raad|Geheim|Post|Woordenbos)/.test(naam)) naam = naam.replace(/(\d)$/, kortTaal() + '$1'); // elke taal heeft eigen woorden
  const oud = (S.vers[naam] || []).filter(i => i < lijst.length), nieuw = shuf(range(lijst.length).filter(i => oud.indexOf(i) < 0)), k = nieuw.concat(shuf(oud.slice(0, Math.max(n, Math.floor(oud.length / 2))))).slice(0, n);
  S.vers[naam] = oud.filter(i => k.indexOf(i) < 0).concat(k); save(); return shuf(k).map(i => lijst[i]);
}
const prog = (q, n) => `<div class="prog">${range(n).map(i => `<i class="${i < q ? 'on' : ''}"></i>`).join('')}</div>`;
// Meerkeuze met plaatjes of woorden; m.o[0] is altijd het goede antwoord
function kies(api, total, make) {
  let q = 0, miss = 0, kk = null; const c = el('div', 'center', '', api.stage);
  const next = () => {
    kk = null; if (q === total) return api.win(starsFor(miss, 0, 3)); const m = make(q), zoek = m.kaart && m.kaart.tik; c.className = 'center' + (m.kaart ? ' metk' + (zoek ? ' zoek' : '') : ''); c.innerHTML = prog(q, total); el('div', 'vraag', m.q, c);
    if (zoek) { kk = kaart(c, m.kaart); kaartZoek(c, kk, m.kaart, () => { good(); q++; api.later(next, 1900); }, t => { miss++; bad(); zeg(t); }); } else {
      const r = el('div', 'ansr ' + (m.cls || 'txt'), '', c), zeker = leerEen(api, m); let done = false;
      shuf(m.o.map((h, i) => [h, i])).forEach(p => { const b = btn('ans', p[0], r, () => { if (done || b.classList.contains('no')) return; zeker(p[1] === 0); if (p[1] === 0) { done = true; b.classList.add('yes'); good(); if (kk) kk.zet('goed'); if (m.goed) zeg(m.goed, m.stem); q++; api.later(next, kk ? 1700 : m.goed ? 1300 : 900); } else { miss++; b.classList.add('no'); bad(); if (m.fout) wenk(api, m.fout); } }); if (p[1] === 0) b.dataset.goed = 1; });
      if (m.kaart) kk = kaart(c, m.kaart);
    }
    api.stage.kaart = kk && { zoek, doel: () => kk.punt(m.kaart.c), kk, m }; if (m.say) { api.say = m.say; if (q) zeg(m.say); } if (m.na) m.na(c);
  }; next(); return { size: () => { if (kk) kk.size(); } };
}
// Speelbord van vierkante vakjes, altijd passend
// Op een laag scherm staan de tekst en de knoppen naast het speelveld, zodat de vakjes groter zijn
const terzij = api => { const z = api.stage.clientWidth > api.stage.clientHeight * 1.45 && api.stage.clientHeight < 580; api.stage.classList.toggle('zij', z); return z; }, kant = (api, W, b) => api.stage.style.setProperty('--zij', Math.floor((W - b) / 2 - 22) + 'px');
function bord(api, c, r, o) {
  o = o || {}; const e = el('div', 'bord ' + (o.cls || ''), '', api.stage), b = { e, s: 0, c, r };
  b.size = () => { const n = o.naast && o.naast(), W = api.stage.clientWidth * (n ? .56 : 1) - (o.uit || 0), H = api.stage.clientHeight, z = !n && terzij(api), t = n || z ? 0 : o.top || 0, u = n || z ? 0 : o.bot || 0, s0 = Math.floor(Math.min((W - 20 - (z ? 320 - (o.uit || 0) : 0)) / c, (H - t - u - 20) / r, o.max || 120)); const zs = Math.max(24, Math.min(40, s0 * .45)); b.naast = !!o.rand && (z || (W - s0 * c) / 2 - 24 >= zs + 10 * 14);
    // Een bord met rand (Schaken) kiest de plek voor de geslagen stukken die het grootste bord geeft: ernaast in rijen (b.naast),
    // in een smalle kolom links (b.kolom), of erboven en eronder. Bij gelijke maat gaat erboven en eronder voor.
    const sB = Math.floor(Math.min((W - 20 - (z ? 320 : 0)) / c, (H - t - u - 20 - 2 * (o.rand || 0)) / r, o.max || 120)), sK = Math.floor(Math.min((W - 20 - 44) / c, (H - t - u - 24) / r, o.max || 120));
    b.kolom = !!o.rand && !b.naast && !n && !z && sK >= sB * 1.05 && sK < 60;   // alleen als het bord dan echt groter wordt, en niet op een tablet
    const s = b.naast || n || !o.rand ? s0 : b.kolom ? sK : sB; kant(api, W, s * c); b.s = s; e.style.width = s * c + 'px'; e.style.height = s * r + 'px'; e.style.left = (W - s * c) / 2 + (b.kolom ? 22 : 0) + 'px'; e.style.top = t + (H - t - u - s * r) / 2 + 'px'; e.style.gridTemplateColumns = `repeat(${c},${s}px)`; e.style.gridTemplateRows = `repeat(${r},${s}px)`; e.style.fontSize = s * .55 + 'px'; };
  b.size(); return b;
}
const pil = (api, t) => { const h = el('div', 'hint', `<span>${persoonlijk(t)}</span>`, api.stage).firstChild; return v => { h.innerHTML = persoonlijk(v); }; };
const onder = api => el('div', 'onder', '', api.stage);
const ALLW = () => [].concat(WORDS[0], WORDS[1], WORDS[2]);

// ---------- 4-5 jaar ----------
function schaduw(api) {
  // Op Moeilijk lijken de keuzes op elkaar. Geen plaatje komt twee keer aan de beurt.
  const n = [3, 4, 6][api.d], al = {}; kies(api, 6, q => { const l = api.d === 2 ? LIJKT[q % LIJKT.length] : PLAAT, s = shuf(l).slice(0, n), i = s.findIndex(p => !al[p]); [s[0], s[i]] = [s[i], s[0]]; al[s[0]] = 1; const om = api.d > 0 && rnd(2); return { cls: 'plaat' + (n === 4 ? ' vier' : ''), q: `<div class="groot${om ? '' : ' zwart'}">${stSvg(s[0])}</div>`, o: s.map(p => `<div class="${om ? 'zwart' : ''}">${stSvg(p)}</div>`), goed: plaatNaam(s[0]), fout: om ? vt('Kijk goed naar de vorm van het plaatje.') : vt('Kijk goed naar de vorm van de schaduw.'), say: om ? vt('Welke schaduw hoort bij dit plaatje?') : vt('Welk plaatje hoort bij deze schaduw?') }; });
}
function tellen(api) {
  const top = [5, 10, 20][api.d]; let last0 = 0; const rij = leerKies('count', leerTot(top), 6); api.stage.rij = rij;
  // Tik op een plaatje: het krijgt een getal en de stem telt hardop mee
  const telMee = c => { let n = 0; [...c.querySelectorAll('.tel i')].forEach(e => e.addEventListener('click', () => { if (!e.dataset.n) { e.dataset.n = ++n; el('u', '', n, e); } e.classList.add('nu'); api.later(() => e.classList.remove('nu'), 260); tick(); zeg(e.dataset.n); })); };
  quiz(api, 6, q => { const a = +rij[q], p = pick(['appel', 'ster', 'vis', 'bloem', 'vlinder', 'ballon', 'peer', 'aardbei', 'kat', 'auto', 'eikel', 'schildpad', 'raket', 'cadeau']); return { a, leer: ['count', rij[q]], rij: [rij, q], min: 1, goed: String(a), fout: vt('Tik de plaatjes een voor een aan. Dan tellen we samen.'), html: v => `<em>${v}</em>`, say: last0 ? vt('Hoeveel zie je er?') : (last0 = 1, vt('Hoeveel zie je er? Tik op de plaatjes, dan tellen we samen.')), na: telMee, vis: `<div class="tel${top > 10 ? ' veel' : ''}">${`<i>${stSvg(p)}</i>`.repeat(a)}</div>` }; });
}
const SOORT = [['eten', ['appel', 'peer', 'wortel', 'ijs', 'banaan', 'kaas', 'pizza', 'taart'], 'appel'], ['dieren', ['vis', 'slak', 'vlinder', 'kat', 'hond', 'koe', 'olifant', 'eend'], 'vis'], ['kleren', ['sok', 'pet', 'laars', 'klomp'], 'sok'], ['om mee te reizen', ['bus', 'boot', 'auto', 'trein', 'helikopter', 'vliegtuig'], 'bus']];
// Op Moeilijk wisselt halverwege de regel: eerst telt alleen de kleur, daarna alleen de vorm. De manden laten zien wat telt.
const KLODDER = f => svg(C(48, 52, 26, f) + C(26, 40, 13, f) + C(66, 32, 15, f) + C(72, 62, 13, f) + C(36, 74, 13, f) + C(84, 24, 6, f) + C(16, 66, 6, f) + C(62, 86, 6, f), 100, 100);
function opruimen(api) {
  const d = api.d, wissel = d === 2, half = 6, total = [6, 10, 12][d], kl = wissel ? shuf([BC[pick([0, 3])], BC[1], BC[pick([2, 4])]]) : shuf(BC).slice(0, 2), vm = shuf(range(5)).slice(0, 3);
  const manden = fase => wissel ? (fase ? vm.map(v => ({ k: 'v' + v, h: vormen('#7d8f96')[v] })) : kl.map(k => ({ k: k[1], h: KLODDER(k[1]) }))) : d ? SOORT.map(s => ({ k: s[0], h: stSvg(s[2]) })) : kl.map(k => ({ k: k[1], h: vormen(k[1])[BC.indexOf(k)] }));
  let bins = manden(0); const regel = () => wissel ? (q < half ? vt('Leg dezelfde kleuren bij elkaar. De vorm maakt niet uit.') : vt('Leg nu dezelfde vormen bij elkaar. De kleur maakt niet uit.')) : d ? vt('Waar hoort dit bij? Sleep het naar de goede mand.') : vt('Sleep alles naar de mand met dezelfde kleur en vorm.');
  const list = range(total).map(i => { if (wissel) { const k = i < half ? kl[i % 3] : pick(kl), v = i < half ? pick(vm) : vm[i % 3]; return { k: i < half ? k[1] : 'v' + v, h: vormen(k[1])[v] }; } if (d) { const s = SOORT[i % 4]; return { k: s[0], h: stSvg(pick(s[1])) }; } const k = kl[i % 2]; return { k: k[1], h: vormen(k[1])[BC.indexOf(k)] }; });
  const it = wissel ? shuf(list.slice(0, half)).concat(shuf(list.slice(half))) : shuf(list); let q = 0, miss = 0; const c = el('div', 'center ruim', '', api.stage), pr = el('div', '', '', c), z = el('div', 'ding', '', c), bs = el('div', 'manden', '', c);
  let item, busy = false; api.say = regel();
  const put = (i, b) => { if (busy || !it[q]) return; if (bins[i].k === it[q].k) { busy = true; good(); b.classList.add('blij'); z.innerHTML = ''; api.later(() => { b.classList.remove('blij'); busy = false; q++; if (wissel && q === half) draai(); toon(); }, 450); } else { miss++; bad(); wenk(api, wissel ? (q < half ? vt('Kijk alleen naar de kleur.') : vt('Kijk alleen naar de vorm.')) : d ? vt('Kijk goed naar de plaatjes op de manden.') : vt('Kijk goed naar de kleur en de vorm.')); item.style.transform = ''; } };
  const draai = () => { bins = manden(1); bb.forEach((b, i) => { b.innerHTML = `<i>${bins[i].h}</i>`; b.dataset.k = bins[i].k; b.classList.add('blij'); api.later(() => b.classList.remove('blij'), 500); }); api.say = regel(); api.wenk = Date.now(); zeg(vt`Let op, nu wordt het anders! ${api.say}`); };
  const bb = bins.map((x, i) => { const b = btn('mand', `<i>${x.h}</i>`, bs, () => put(i, b), vt('mand')); b.dataset.k = x.k; return b; });
  const toon = () => { pr.innerHTML = prog(q, total); if (q === total) return api.win(starsFor(miss, 1, 4)); z.innerHTML = ''; item = el('div', '', it[q].h, z); z.dataset.k = it[q].k; let a = null; const me = item; me.style.touchAction = 'none'; me.addEventListener('pointerdown', e => { a = [e.clientX, e.clientY]; try { me.setPointerCapture(e.pointerId); } catch (x) { } }); me.addEventListener('pointermove', e => { if (a) me.style.transform = `translate(${e.clientX - a[0]}px,${e.clientY - a[1]}px)`; }); const los = e => { if (!a) return; a = null; const i = bb.findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }); if (i >= 0) put(i, bb[i]); else me.style.transform = ''; }; me.addEventListener('pointerup', los); me.addEventListener('pointercancel', los); };
  toon();
}
function kiekeboe(api) {
  const d = api.d, [c, r] = [[3, 2], [3, 3], [4, 3]][d], b = bord(api, c, r, { top: 60, max: 230, cls: 'hol' }), goal = [10, 15, 20][d], tijd = [2100, 1500, 1050][d], zet = pil(api, ''); let n = 0, miss = 0, last = -1, done = false;
  const upd = () => zet(vt`Gekieteld: ${n}/${goal}`); upd(); api.say = d === 2 ? vt('Kietel de Wiebels, maar raak de slak niet aan!') : vt('Zie je een Wiebel? Tik er snel op, dan kietel je hem.');
  const g = range(c * r).map(() => { const x = btn('', '<div class="kuil"></div><div class="kop"></div>', b.e, () => { if (!x.op || done) return; if (x.slak) { miss++; bad(); wenk(api, vt('Oeps, dat was de slak! Kietel alleen de Wiebels.')); } else { n++; note(600 + rnd(4) * 90, 0, .12); note(880, .08, .12); x.querySelector('.kop').innerHTML = wSvg(x.k, { zing: 1 }); upd(); } x.op = false; api.later(() => x.classList.remove('op'), 160); if (n >= goal) { done = true; api.later(() => api.win(starsFor(miss, 2, 6)), 700); } }, vt('holletje')); return x; });
  const pop = () => { if (done) return; let i; do i = rnd(g.length); while (i === last || g[i].op); last = i; const x = g[i], t = (x.t = (x.t || 0) + 1); x.slak = d === 2 && rnd(4) === 0; x.k = rnd(5); x.querySelector('.kop').innerHTML = x.slak ? pSvg('slak') : wSvg(x.k, {}); x.op = true; x.classList.add('op'); x.dataset.goed = x.slak ? '' : 1; api.later(() => { if (x.op && x.t === t) { x.op = false; x.classList.remove('op'); if (!x.slak) miss += .5; } }, tijd); api.later(pop, tijd * .62); };
  api.later(pop, 900); return b;
}

// ---------- 6-7 jaar ----------
const LUCHT = 'zon maan ster ballon vlinder regenboog wolk vlieger vliegtuig luchtballon helikopter bij'.split(' '), GROND = 'boom huis bus slak paddenstoel bloem auto trein fiets tent molen konijn hond egel eend kip tractor schildpad beer bal sneeuwpop kasteel'.split(' '), SCHEEF = 'slak bus auto trein fiets tent eend kip tractor schildpad vlieger vliegtuig helikopter bij maan'.split(' ');
function verschil(api) {
  // Bovenaan alleen dingen die in de lucht horen, daaronder alleen dingen die op de grond staan
  const d = api.d, nd = [3, 5, 7][d], s = el('div', 'twee', '', api.stage), zet = pil(api, ''), wz = shuf(LUCHT), wg = shuf(GROND), plek = shuf(range(4)).slice(0, [2, 3, 4][d]).concat(shuf(range(8)).slice(0, [6, 7, 8][d]).map(k => k + 4)); api.say = vt`Wat is er anders? Zoek ${nd} verschillen en tik erop.`;
  const A = plek.map(p => ({ x: p % 4 * 148 + 8 + rnd(30), y: Math.floor(p / 4) * 134 + 4 + rnd(14), s: .95 + Math.random() * .2, p: (p < 4 ? wz : wg).pop(), g: p > 3 })), B = A.map(a => Object.assign({}, a)), df = shuf(range(A.length)).slice(0, nd);
  const soort = ['weg ander kleiner', 'weg ander kleiner spiegel draai', 'weg ander kleiner spiegel draai erbij spiegel'][d].split(' ');
  df.forEach((i, k) => { let t = soort[k]; if (t === 'spiegel' && SCHEEF.indexOf(A[i].p) < 0) t = k > 5 ? 'kleiner' : 'draai'; if (t === 'draai' && A[i].p === 'bal') t = 'weg'; if (t === 'weg') B[i].p = null; else if (t === 'erbij') A[i].p = null; else if (t === 'ander') B[i].p = (A[i].g ? wg : wz).pop(); else if (t === 'kleiner') { B[i].s = A[i].s * .6; B[i].x += 20 * A[i].s; B[i].y += (A[i].g ? 40 : 20) * A[i].s; } else B[i].t = t; });
  const bg = pick([['#bfe8ee', '#8bc34a'], ['#ffe3b3', '#e0a35a'], ['#d9d4f2', '#6f9f8c']]), teken = L => svg(R(0, 0, 600, 400, bg[0]) + P('M0 176 Q160 128 330 168 T600 152 V400 H0Z', bg[1]) + L.map(a => a.p ? (a.g ? E(a.x + 50 * a.s, a.y + 96 * a.s, 38 * a.s, 7 * a.s, 'rgba(23,59,66,.16)') : '') + at(a.t ? `<g transform="${a.t === 'spiegel' ? 'translate(100 0) scale(-1 1)' : 'rotate(180 50 50)'}">${tekening(a.p)}</g>` : tekening(a.p), a.x, a.y, a.s) : '').join('') + '<g class="rings"></g>', 600, 400);
  const el2 = [A, B].map(L => el('div', '', teken(L), s)), vond = new Set(); let miss = 0; btn('wis hlp', vt('Tip'), api.stage, eens(() => { const i = df.find(k => !vond.has(k)); if (i === undefined) return; miss += 2; tick(); el2.forEach(q => { const r = q.querySelector('.rings'), o = r.innerHTML; r.innerHTML = o + `<circle class="tipr" cx="${A[i].x + 50}" cy="${A[i].y + 50}" r="74" fill="#ffd24a" opacity=".5"/>`; api.later(() => { const t = r.querySelector('.tipr'); if (t) t.remove(); }, 900); }); })); const upd = () => zet(vt`Verschillen: ${vond.size}/${nd}`); upd(); s.dataset.df = JSON.stringify(df.map(i => [A[i].x + 50, A[i].y + 50]));
  el2.forEach(p => p.addEventListener('pointerdown', e => {
    const v = p.firstChild, m = v.getScreenCTM().inverse(), x = e.clientX * m.a + m.e, y = e.clientY * m.d + m.f; if (vond.size === nd) return;
    const i = df.find(k => !vond.has(k) && Math.hypot(A[k].x + 50 * A[k].s - x, A[k].y + 50 * A[k].s - y) < 64);
    if (i === undefined) { if (!df.some(k => Math.hypot(A[k].x + 50 - x, A[k].y + 50 - y) < 64)) { miss++; bad(); } return; }
    vond.add(i); good(); el2.forEach(q => { q.querySelector('.rings').innerHTML += `<circle cx="${A[i].x + 50 * A[i].s}" cy="${A[i].y + 50 * A[i].s}" r="58" fill="none" stroke="#c2386b" stroke-width="9"/>`; }); upd(); if (vond.size === nd - 1) zeg(vt('Nog één!')); if (vond.size === nd) api.later(() => api.win(starsFor(miss, 2, 6)), 900);
  }));
}
// Alle woorden voor de tijd staan in deze ene functie, want elke taal zegt de tijd anders. h loopt van 0 tot en met 23.
// hoe: 'digi' = 3:30, 'digi24' = 15:30, 'dag' = half 4 's middags, anders half 4
function tijdTekst(h, m, hoe) {
  if (!isNl()) return inhoudTijd(inh('klok'), h, m, hoe);
  const u = (h + 11) % 12 + 1, n = u % 12 + 1, mm = (m < 10 ? '0' : '') + m;
  if (hoe === 'digi') return `${u}:${mm}`; if (hoe === 'digi24') return `${h < 10 ? '0' : ''}${h}:${mm}`;
  const t = { 0: `${u} uur`, 5: `5 over ${u}`, 10: `10 over ${u}`, 15: `kwart over ${u}`, 20: `10 voor half ${n}`, 25: `5 voor half ${n}`, 30: `half ${n}`, 35: `5 over half ${n}`, 40: `10 over half ${n}`, 45: `kwart voor ${n}`, 50: `10 voor ${n}`, 55: `5 voor ${n}` }[m];
  return hoe === 'dag' ? `${t} ’s ${['nachts', 'ochtends', 'middags', 'avonds'][Math.floor(h / 6)]}` : t;
}
// spook: laat ook zien waar de wijzers moeten staan, in minuten na 12 uur
const klokje = (h, m, spook) => { const p = (a, r) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)], wijzer = (a, r, w, c) => { const q = p(a, r); return line(`M100 100 L${q[0].toFixed(1)} ${q[1].toFixed(1)}`, w, c); }; let s = C(100, 100, 96, '#c2386b') + C(100, 100, 84, '#fff'); for (let i = 1; i <= 12; i++) { const q = p(i * Math.PI / 6, 68); s += tx(i, q[0].toFixed(1), (q[1] + 8).toFixed(1), 20, K); } for (let i = 0; i < 60; i += 5) { const q = p(i * Math.PI / 30, 80); s += C(q[0].toFixed(1), q[1].toFixed(1), i % 15 ? 1.5 : 3, K); } if (spook !== undefined) s += `<g opacity=".3">${wijzer(spook * Math.PI / 360, 38, 14, '#3f7d2c')}${wijzer(spook % 60 * Math.PI / 30, 60, 10, '#3f7d2c')}</g>`; return svg(s + wijzer((h % 12 + m / 60) * Math.PI / 6, 38, 10) + wijzer(m * Math.PI / 30, 60, 6, '#e0583a') + C(100, 100, 7, K), 200, 200); };
// Een klok met wijzers die je versleept. De kleine wijzer loopt mee met de grote, zoals bij een echte klok.
function draaiKlok(par, min, stap) {
  const e = el('div', 'klokk zet', '', par), o = { e, min, spook: undefined }; let hand = '';
  o.teken = () => { e.innerHTML = klokje(Math.floor(o.min / 60), o.min % 60, o.spook); };
  o.naar = m => { m = (m + 720) % 720; if (m === o.min) return; o.min = m; tick(); o.teken(); };
  const hoek = ev => { const r = e.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 200 - 100, y = (ev.clientY - r.top) / r.height * 200 - 100; return [(Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, Math.hypot(x, y)]; }, ver = (a, b) => { const v = Math.abs(a - b) % 360; return Math.min(v, 360 - v); };
  const zet = a => { const m = o.min % 60; if (hand === 'm') { let v = Math.round(a / 6 / stap) * stap % 60 - m; if (v > 30) v -= 60; if (v < -30) v += 60; o.naar(o.min + v); } else o.naar((Math.round(a / 30 - m / 60) + 12) % 12 * 60 + m); };
  e.addEventListener('pointerdown', ev => { const [a, r] = hoek(ev), dm = ver(a, o.min % 60 * 6), du = ver(a, o.min / 2); hand = Math.abs(dm - du) < 24 ? (r > 46 ? 'm' : 'u') : dm < du ? 'm' : 'u'; o.vast = true; try { e.setPointerCapture(ev.pointerId); } catch (x) { } zet(a); });
  e.addEventListener('pointermove', ev => { if (o.vast) zet(hoek(ev)[0]); }); ['pointerup', 'pointercancel'].forEach(t => e.addEventListener(t, () => { o.vast = false; })); o.teken(); return o;
}
// lees: welke tijd is het, digi: welke digitale klok past erbij, zet: zet zelf de wijzers goed
function klok(api) {
  const P = api.proef, N = P ? P.length : 8, L = api.lvl, stap = [30, 15, 5, 5][L], ms = [[0, 30], [0, 15, 30, 45], [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]][L], c = el('div', 'center', '', api.stage), rij = P ? P.map(it => klokW[it.slice(-1)]) : ['lees'].concat(shuf(['lees lees lees lees zet zet zet', 'lees lees digi digi zet zet zet', 'lees lees digi digi zet zet zet', 'digi digi digi digi zet zet zet'][L].split(' '))); let q = 0, miss = 0, dek = null;
  const klaar = t => { good(); zeg(vt`Ja, ${t}!`); q++; api.later(next, S.snd ? 1900 : 1000); }, digit = t => `<span class="dig">${t}</span>`;
  const next = () => {
    dek = null; api.stage.zet = null; if (q === N) return api.win(starsFor(miss, 0, 3));
    const w = rij[q], h = L === 3 ? 7 + rnd(16) : 1 + rnd(12), m = P ? pick(ms.filter(m => klokIt(L, m, w) === P[q])) : leerTrek('clock', () => pick(ms), m => klokIt(L, m, w)), zeker = leerEen(api, { leer: ['clock', klokIt(L, m, w)] }), kort = tijdTekst(h, m), dag = tijdTekst(h, m, 'dag'), d24 = tijdTekst(h, m, 'digi24'); let mis = 0; c.innerHTML = prog(q, N);
    if (w === 'zet') {
      const wat = L === 3 ? d24 : kort; el('div', 'vraag', `<h2>${vt`Zet de klok op <em>${wat}</em>`}</h2>`, c); api.say = vt`Zet de klok op ${wat}.`; const doel = h % 12 * 60 + m; let af = false, s0; do s0 = rnd(12) * 60; while (s0 === doel - m);
      const k = dek = draaiKlok(c, s0, stap); api.stage.zet = () => [doel, k.min, stap];
      btn('big', vt('Klaar!'), c, () => { if (af) return; zeker(k.min === doel); if (k.min === doel) { af = true; dek = null; k.e.classList.add('goed'); return klaar(kort); } miss++; mis++; bad(); if (mis > 1) { k.spook = doel; k.teken(); } zeg(k.min % 60 !== m ? vt('Bijna! Kijk nog eens naar de grote wijzer.') : vt('Bijna! Kijk nog eens naar de kleine wijzer.')); });
    } else {
      // Naast het goede antwoord staat altijd dezelfde tijd een uur ernaast: dat is de fout die kinderen het meest maken
      const digi = w === 'digi', T = (a, b) => tijdTekst(a, b, digi ? (L === 3 ? 'digi24' : 'digi') : ''), uur = v => L === 3 ? (h + v + 24) % 24 : (h + v + 11) % 12 + 1, o = [T(h, m)], bij = t => { if (o.length < 4 && o.indexOf(t) < 0) o.push(t); }; bij(T(uur(rnd(2) ? 1 : -1), m)); if (digi && L === 3) bij(T(uur(12), m)); while (o.length < 4) bij(T(uur(pick([0, 1, -1])), pick(ms)));
      el('div', 'vraag', L < 3 ? `<div class="klokk">${klokje(h, m)}</div>` : digi ? `<h2><em>${dag}</em></h2>` : `<div class="digk">${digit(d24)}</div>`, c); api.say = !digi ? vt('Hoe laat is het?') : L === 3 ? vt`Het is ${dag}. Welke digitale klok hoort daarbij?` : vt('Welke digitale klok is even laat?');
      const r = el('div', 'ansr txt' + (digi ? ' digs' : ''), '', c); let af = false;
      shuf(o.map((t, i) => [t, i])).forEach(p => { const b = btn('ans', digi ? digit(p[0]) : p[0], r, () => { if (af || b.classList.contains('no')) return; zeker(!p[1]); if (!p[1]) { af = true; b.classList.add('yes'); klaar(kort); } else { miss++; b.classList.add('no'); bad(); if (!mis++) zeg(L < 3 ? vt('Kijk eerst naar de grote wijzer.') : digi ? vt('Kijk goed of het ochtend, middag of avond is.') : vt('Kijk eerst naar de minuten.')); } }); if (!p[1]) b.dataset.goed = 1; });
    }
    if (q) zeg(api.say);
  };
  const key = e => { const v = { ArrowRight: stap, ArrowLeft: -stap, ArrowUp: 60, ArrowDown: -60 }[e.key]; if (v && dek) { dek.naar(dek.min + v); e.preventDefault(); } }; window.addEventListener('keydown', key);
  next(); return { end: () => window.removeEventListener('keydown', key) };
}
const ROWS = { k: [0, 1, 2, 3, 4], hat: ['', 'kroon', 'muts', 'strik', 'punthoed', 'bloemen'], face: [''].concat(Object.keys(FACE)), neck: [''].concat(Object.keys(NECK)), hand: [''].concat(Object.keys(HAND)), bg: [0, 1, 2, 3, 4] };
function rijen(w, keys, m, cb) {
  w.innerHTML = ''; const nix = svg(line('M28 28 L72 72 M72 28 L28 72', 9, '#c9b78b'), 100, 100), crop = (g, b) => `<svg viewBox="${b}">${g}</svg>`;
  const art = { k: v => wSvg(v, {}), hat: v => crop(HAT[v], '35 -4 130 90'), face: v => crop(FACE[v], v === 'sproet' ? '50 98 100 50' : '44 74 112 72'), neck: v => crop(NECK[v], '6 132 188 86'), hand: v => crop(HAND[v], { ballon: '135 4 80 140', staf: '145 58 70 98', bloem: '140 58 76 98', ijsje: '136 68 78 94' }[v]), bg: () => '' };
  keys.forEach(k => { const r = el('div', 'row', '', w); r.style.gridTemplateColumns = `repeat(${ROWS[k].length},1fr)`; ROWS[k].forEach(v => { const b = btn(v === (m[k] || ROWS[k][0]) ? 'on' : '', v === '' ? nix : art[k](v), r, () => { m[k] = v; note(440 + rnd(4) * 110, 0, .1); cb(); }, v === '' ? vt('niets') : isNl() ? String(v || 'niets') : k === 'k' ? wiebelNaam(v) : inh('kleding')[v] || String(v)); ; b.dataset.r = k + ':' + v; if (k === 'bg') b.style.background = dk(BGS[v], .3); }); });
}
function kleed(api) {
  const s = el('div', 'split', '', api.stage), d = el('div', 'doll', '', s), w = el('div', 'ward', '', s), m = S.me;
  const draw = () => { save(); d.style.background = dk(BGS[m.bg || 0], .3); d.innerHTML = wSvg(m.k, m); rijen(w, Object.keys(ROWS), m, draw); }; draw();
}
function namaken(api) {
  const d = api.d, keys = [['k', 'hat', 'neck'], ['k', 'hat', 'neck', 'hand'], ['k', 'hat', 'face', 'neck', 'hand', 'bg']][d], s = el('div', 'split', '', api.stage), d2 = el('div', 'doll paar', '', s), w = el('div', 'ward', '', s); let q = 0, miss = 0, t, m, zien = true, beurt = 0;
  api.say = d ? vt('Kijk goed en onthoud de kleren. Maak daarna precies dezelfde Wiebel!') : vt('Maak precies dezelfde Wiebel!');
  const draw = () => { d2.innerHTML = prog(q, 3); const a = el('div', '', zien ? wSvg(t.k, t) : svg(R(20, 20, 160, 200, '#4b4a9c', 30) + tx('?', 100, 155, 110, '#ffe08f'), 200, 240), d2), b = el('div', '', wSvg(m.k, m), d2); a.style.background = zien ? dk(BGS[t.bg || 0], .3) : 'transparent'; b.style.background = dk(BGS[m.bg || 0], .3); w.innerHTML = ''; const r = el('div', 'rijen', '', w); rijen(r, keys, m, draw); btn('big', vt('Klaar!'), w, check); s.dataset.t = JSON.stringify(t); };
  const toon = ms => { zien = true; draw(); if (d) { const n = ++beurt; api.later(() => { if (n === beurt) { zien = false; draw(); } }, ms); } };
  let t0 = 0; const check = () => { if (Date.now() - t0 < 700 || q === 3) return; t0 = Date.now(); if (keys.every(k => (m[k] || ROWS[k][0]) === (t[k] || ROWS[k][0]))) { good(); if (++q === 3) { zien = true; draw(); return api.later(() => api.win(starsFor(miss, 0, 2)), 700); } nieuw(); } else { miss++; bad(); zeg(vt('Bijna! Kijk nog eens goed.')); toon(2500); } };
  const nieuw = () => { t = { k: 0 }; m = { k: 0 }; keys.forEach(k => { t[k] = pick(ROWS[k]); }); if (!t.hat) t.hat = 'kroon'; toon([0, 6000, 8000][d]); }; nieuw();
}

// ---------- 8-9 jaar ----------
// 0-2: 8-9 jaar; 3: 3 bij 3, maar weinig geschud (6-7 jaar); 4: 4 bij 3 (10-11 jaar)
const SCHUIF = [[3, 2], [3, 3], [4, 4], [3, 3], [4, 3]];
// Bewaard: b = het begin en p = de stand (per vak het nummer van het stukje), z = zetten, s = welke plaat en h = haar merk
function schuifLees(api, v) {
  const [c, r] = SCHUIF[api.lvl], n = c * r, rij = t => { const l = typeof t === 'string' ? [...t].map(q => parseInt(q, 36)) : []; return l.length === n && range(n).every(i => l.indexOf(i) >= 0) ? l : null; }, pl = rij(v.p), begin = rij(v.b); if (!pl || !begin || !bewTal(v.z, 99999) || !v.z || !bewTal(v.s, SCENE.length - 1) || bewMerk(SCENE[v.s]()) !== v.h) return null;
  // Elke zet ruilt twee stukjes: alleen de helft van alle standen is met schuiven te maken
  const kan = l => { let w = 0; l.forEach((x, i) => { for (let j = 0; j < i; j++) if (l[j] > x) w++; }); const g = l.indexOf(n - 1); return (w + c - 1 - g % c + r - 1 - Math.floor(g / c)) % 2 === 0; };
  return kan(pl) && kan(begin) && v.p !== v.b && pl.some((x, i) => x !== i) ? { pl, begin, zet: v.z, s: v.s } : null;
}
const schuif = api => bewSpel(api, '', v => schuifLees(api, v), v => schuifSpel(api, v));
function schuifSpel(api, oud) {
  const [c, r] = SCHUIF[api.lvl], n = c * r, scene = oud ? oud.s : rnd(SCENE.length), plaatje = SCENE[scene](), bg = `url("${uri(svg(plaatje, 600, 400))}")`, N = [12, 40, 120, 12, 80][api.lvl], terug = []; let pl = oud ? oud.pl : range(n), gat = pl.indexOf(n - 1), zet = oud ? oud.zet : 0, klaar = false;
  const buur = (a, b) => Math.abs(a % c - b % c) + Math.abs(Math.floor(a / c) - Math.floor(b / c)) === 1; let vor = -1;
  if (!oud) do { for (let i = 0; i < N; i++) { const o = range(n).filter(k => buur(k, gat) && k !== vor), k = pick(o); vor = gat; terug.unshift(pl[k]); pl[gat] = pl[k]; pl[k] = n - 1; gat = k; } } while (pl.every((v, i) => v === i));
  const begin = oud ? oud.begin : pl.slice(), tekst = l => l.map(x => x.toString(36)).join(''), bew = () => bewaar(api, '', pl.some((x, i) => x !== begin[i]) ? { b: tekst(begin), p: tekst(pl), z: zet, s: scene, h: bewMerk(plaatje) } : null);
  let W, H, ox, oy; const t = range(n).map(p => btn('pz schuif', `<b>${p + 1}</b>`, api.stage, () => { const a = pl.indexOf(p); if (klaar || p === n - 1 || !buur(a, gat)) { if (!klaar) bad(); return; } pl[gat] = p; pl[a] = n - 1; gat = a; zet++; tick(); size(); if (pl.every((v, i) => v === i)) { klaar = true; t.forEach(e => e.classList.add('done')); t[n - 1].style.visibility = 'visible'; good(); api.later(() => api.win(starsFor(zet, [14, 70, 260, 24, 160][api.lvl], [30, 160, 600, 60, 360][api.lvl])), 1500); } else bew(); }, vt`stukje ${p + 1}`));
  t[n - 1].style.visibility = 'hidden'; api.stage.pl = () => pl.slice(); api.stage.antw = terug;
  const size = () => { const sw = api.stage.clientWidth - 28, sh = api.stage.clientHeight - 28; W = Math.min(sw, sh * 1.5); H = W / 1.5; ox = (sw - W) / 2 + 14; oy = (sh - H) / 2 + 14; const w = W / c, h = H / r; pl.forEach((p, i) => { const s = t[p].style; s.width = w + 'px'; s.height = h + 'px'; s.left = ox + i % c * w + 'px'; s.top = oy + Math.floor(i / c) * h + 'px'; s.backgroundImage = bg; s.backgroundOrigin = 'border-box'; s.backgroundSize = W + 'px ' + H + 'px'; s.backgroundPosition = -(p % c) * w + 'px ' + -Math.floor(p / c) * h + 'px'; }); }; size(); return { size };
}
function rups(api) {
  const cv = canvas(api), x = cv.x, d = api.d, goal = [8, 14, 20][d], snel = [3.4, 5, 7][d], im = sprite(pSvg('blad')), zet = pil(api, ''); let s, c, r, ox, oy, lijf, dir = [1, 0], q = [], eten, n = 0, miss = 0, t = 0, klaar = false, start = null, wacht = true, vl = 0; const vlin = sprite(pSvg('vlinder'));
  const maat = () => { cv.size(); if (!c) { s = Math.max(30, Math.min(62, Math.sqrt(cv.w * cv.h / [80, 130, 190][d]))); c = Math.floor((cv.w - 8) / s); r = Math.floor((cv.h - 60) / s); } else s = Math.min((cv.w - 8) / c, (cv.h - 60) / r); ox = (cv.w - c * s) / 2; oy = 56 + (cv.h - 60 - r * s) / 2; }; maat(); const leg = () => { do eten = [rnd(c), rnd(r)]; while (lijf.some(p => p[0] === eten[0] && p[1] === eten[1])); };
  const midden = () => { const a = Math.floor(c / 2), b = Math.floor(r / 2); lijf = [[a, b], [a - 1, b], [a - 2, b]]; dir = [1, 0]; q = []; }; midden(); leg(); const upd = () => zet(vt`Blaadjes: ${n}/${goal}`); zet(vt('Veeg om te beginnen')); api.say = d === 2 ? vt('Stuur de rups naar de blaadjes. Niet tegen de rand en niet in je eigen staart!') : vt('Stuur de rups naar de blaadjes, maar bijt niet in je eigen staart!');
  // De rups wacht op de eerste veeg, tik of pijl, ook na een botsing. Zo kan een kind eerst luisteren en kijken.
  const draai = v => { if (wacht && !klaar) { wacht = false; t = 0; upd(); } const l = q.length ? q[q.length - 1] : dir; if (q.length < 3 && (v[0] !== 0) !== (l[0] !== 0)) q.push(v); };
  cv.c.addEventListener('pointerdown', e => { start = pos(e, cv.c); }); cv.c.addEventListener('pointermove', e => { if (!start) return; const p = pos(e, cv.c), a = p[0] - start[0], b = p[1] - start[1]; if (Math.max(Math.abs(a), Math.abs(b)) > 26) { draai(Math.abs(a) > Math.abs(b) ? [Math.sign(a), 0] : [0, Math.sign(b)]); start = p; start.veeg = 1; } });
  cv.c.addEventListener('pointerup', () => { if (start && !start.veeg) { const h = lijf[0], a = start[0] - (ox + (h[0] + .5) * s), b = start[1] - (oy + (h[1] + .5) * s); draai(dir[0] ? [0, Math.sign(b) || 1] : [Math.sign(a) || 1, 0]); } start = null; });
  const key = e => { const v = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (v) draai(v); }; window.addEventListener('keydown', key); api.stage.kijk = () => ({ lijf, eten, dir, c, r, wacht });
  const au = rand => { miss++; bad(); if (miss >= [9, 7, 5][d]) { klaar = true; api.slot = vt('De rups heeft nog honger.'); return api.later(() => api.win(0), 500); } const m = rand ? vt('Oei, de rand! De rups wordt wat korter.') : vt('Oei, je staart! De rups wordt wat korter.'); zet(vt`${m} Veeg om verder te gaan.`); zeg(m); const l = Math.max(3, Math.ceil(lijf.length / 2)); midden(); while (lijf.length < l && lijf[lijf.length - 1][0] > 0) lijf.push([lijf[lijf.length - 1][0] - 1, lijf[0][1]]); leg(); wacht = true; };
  loop(api, dt => {
    if (!klaar && !wacht) { t += dt; if (t > 1 / snel) { t = 0; if (q.length) dir = q.shift(); let a = lijf[0][0] + dir[0], b = lijf[0][1] + dir[1]; const buiten = a < 0 || b < 0 || a >= c || b >= r; a = (a + c) % c; b = (b + r) % r; if ((buiten && d === 2) || lijf.slice(0, -1).some(p => p[0] === a && p[1] === b)) au(buiten && d === 2); else { lijf.unshift([a, b]); if (a === eten[0] && b === eten[1]) { n++; note(600 + n % 6 * 60, 0, .1); upd(); if (n === goal) { klaar = true; vl = .01; good(); zet(vt('Kijk, de rups is een vlinder!')); api.slot = vt('De rups is een vlinder geworden!'); api.later(() => api.win(starsFor(miss, 0, 2)), 1900); } else leg(); } else lijf.pop(); } } }
    x.fillStyle = '#4c8a2e'; x.fillRect(0, 0, cv.w, cv.h); const vD = dk('#d8ecac', .72), vL = dk('#e6f4c4', .72); for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) { x.fillStyle = (i + j) % 2 ? vD : vL; x.fillRect(ox + i * s, oy + j * s, s + .5, s + .5); } if (im.complete && !vl) x.drawImage(im, ox + eten[0] * s, oy + eten[1] * s, s, s);
    if (vl) { vl += dt; const z = s * (1 + Math.min(1.6, vl * 1.6)), X = ox + (lijf[0][0] + .5) * s, Y = oy + (lijf[0][1] + .5) * s; if (vlin.complete) x.drawImage(vlin, Math.max(0, Math.min(cv.w - z, X - z / 2 + Math.sin(vl * 5) * s * .5)), Math.max(50, Y - z / 2 - vl * s * .9), z, z * (.86 + .14 * Math.sin(vl * 16))); return; }
    for (let i = lijf.length - 1; i >= 0; i--) { const p = lijf[i], X = ox + (p[0] + .5) * s, Y = oy + (p[1] + .5) * s; x.fillStyle = i === 0 ? '#e0583a' : i % 2 ? '#f2b134' : '#f7a13d'; x.beginPath(); x.arc(X, Y, s * (i ? .44 : .52), 0, 7); x.fill(); if (!i) [-1, 1].forEach(k => { const ex = X + dir[0] * s * .16 + (dir[1] ? k * s * .2 : 0), ey = Y + dir[1] * s * .16 + (dir[0] ? k * s * .2 : 0); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex, ey, s * .15, 0, 7); x.fill(); x.fillStyle = K; x.beginPath(); x.arc(ex + dir[0] * 2, ey + dir[1] * 2, s * .08, 0, 7); x.fill(); }); }
  }); return { size: maat, end: () => window.removeEventListener('keydown', key) };
}
// Geld per land in één tabel: hoe je een bedrag schrijft en hoe elke munt en elk biljet eruitziet (waarde in centen)
const GELD = {
  euro: {
    schrijf: (v, heel) => '€ ' + (heel ? String(v / 100) : (v / 100).toFixed(2).replace('.', ',')),
    // [soort, wat erop staat, kleur van de rand, kleur van het midden]; de 1 is goud met zilver, de 2 is zilver met goud
    stuk: { 5: ['munt', '5', '#d58a55', '#e8ad80'], 10: ['munt', '10', '#f0c04a', '#f7d67e'], 20: ['munt', '20', '#f0c04a', '#f7d67e'], 50: ['munt', '50', '#f0c04a', '#f7d67e'], 100: ['munt', '1', '#f0c04a', '#d9dde0'], 200: ['munt', '2', '#d9dde0', '#f0c04a'], 500: ['biljet', '5', '#9fb8a0'], 1000: ['biljet', '10', '#f0a08a'], 2000: ['biljet', '20', '#8fb9e0'] }
  }
};
const LAND = GELD.euro, euro = (v, heel) => isNl() ? LAND.schrijf(v, heel) : inhoudGeld(inh('geld'), inh('reken'), v, heel), euroK = v => euro(v, v % 100 === 0);
const geld = v => { const m = isNl() ? null : geldStuk(v); if (m) return m; const [soort, t, a, b] = isNl() ? LAND.stuk[v] : inh('geld').stuk[v]; return svg(soort === 'biljet' ? R(2, 22, 96, 56, a, 7) + R(8, 28, 84, 44, 'rgba(255,255,255,.35)', 4) + line('M16 34 V66 M22 34 V66 M78 34 V66 M84 34 V66', 3, 'rgba(255,255,255,.7)') + tx(t, 50, 63, 34, K) : C(50, 50, 44, a) + C(50, 50, 34, b) + tx(t, 50, v >= 100 ? 64 : 61, v >= 100 ? 42 : 32, K), 100, 100); };
// Wat iets ongeveer kost, in centen: van en tot
const WPRIJS = { appel: [30, 150], peer: [30, 150], wortel: [30, 150], ijs: [150, 400], ballon: [100, 300], bloem: [200, 600], bal: [300, 1200], sok: [400, 900], pet: [700, 1800], boot: [900, 1800] };
// 0-2: 8-9 jaar, 3-5: 6-7 jaar. st: stappen in centen, max: hoogste prijs, r: de vijf rondes, n: dingen op het lijstje, dicht: het bedrag in de bak zie je pas na Klaar!
const WNIV = [
  { st: 100, max: 1800, r: ['een', 'een', 'een', 'een', 'een'], g: [100, 200, 500, 1000] },
  { st: 10, max: 1500, r: ['een', 'lijst', 'een', 'lijst', 'lijst'], n: 2, dicht: 1, g: [10, 20, 50, 100, 200, 500, 1000] },
  { st: 5, max: 1800, r: ['wissel', 'lijst', 'kies', 'wissel', 'kies'], n: 3, dicht: 1, g: [5, 10, 20, 50, 100, 200, 500, 1000] },
  { st: 100, max: 500, r: ['een', 'een', 'een', 'een', 'een'], g: [100, 200, 500] },
  { st: 100, max: 1000, r: ['een', 'een', 'een', 'een', 'een'], g: [100, 200, 500, 1000] },
  { st: 100, max: 900, r: ['een', 'lijst', 'een', 'lijst', 'lijst'], n: 2, dicht: 1, g: [100, 200, 500, 1000] }
];
function winkel(api) {
  const P = api.proef, V5 = P ? P.length : 5, N = winkelNiv(api.lvl), WP = winkelPrijs(), heel = N.st === 100, c = el('div', 'center win2', '', api.stage), E2 = v => euro(v, heel); let q = 0, miss = 0;
  const grens = w => { const [a, b] = WP[w]; return [Math.max(heel ? 200 : a, a), Math.min(b, N.max)]; }, waar = Object.keys(WP).filter(w => { const g = grens(w); return g[0] <= g[1]; }), prijsVan = w => { const [a, b] = grens(w), k = Math.ceil(a / N.st), z = Math.floor(b / N.st); return (k + rnd(z - k + 1)) * N.st; };
  // Prijzen op een rij: samen niet boven de grens, zodat het in de bak past
  const lijst = (n, tot) => { let l; do l = shuf(waar).slice(0, n).map(w => ({ w, p: prijsVan(w) })); while (l.reduce((t, x) => t + x.p, 0) > tot); return l; }, som = l => l.reduce((t, x) => t + x.p, 0);
  // Het beursje: vijf dingen in ronde dubbeltjes. Drie ervan kosten samen precies wat je hebt; niet de drie goedkoopste of de drie duurste
  const beurs = () => { let l, t, S3; do { l = lijst(5, 9900).map(x => ({ w: x.w, p: Math.round(x.p / 10) * 10 })); S3 = []; range(5).forEach(i => range(i).forEach(j => range(j).forEach(k => S3.push(l[i].p + l[j].p + l[k].p)))); S3.sort((x, y) => x - y); t = S3[2 + rnd(6)]; } while (t > 2000 || t === S3[0] || t === S3[9]); return { l, b: t }; };
  const next = () => {
    if (q === V5) return api.win(starsFor(miss, 0, 3)); const m = P ? geldM[P[q]] : N.r[q], zeker = leerEen(api, { leer: ['money', geldIt(N, m)] }); let leg = [], vast = false, zie = !N.dicht; c.innerHTML = prog(q, V5); delete c.dataset.doel; delete c.dataset.beurs;
    const kaart = x => `<i>${pSvg(x.w)}</i><b>${E2(x.p)}</b>`; let doel, uitleg, tb;
    if (m === 'een') { const x = lijst(1, 1900)[0]; doel = x.p; uitleg = vt('Leg het geld op de toonbank.'); api.say = vt('Betaal precies genoeg.'); tb = el('div', 'toonbank', `<i>${pSvg(x.w)}</i><div><b>${E2(x.p)}</b><span></span></div>`, c); }
    else if (m === 'wissel') { let x = lijst(1, 1900)[0]; const bet = x.p < 500 ? 500 : x.p < 1000 ? 1000 : 2000; doel = bet - x.p; uitleg = vt`De klant betaalt met ${euroK(bet)}. Hoeveel geef jij terug?`; api.say = uitleg; tb = el('div', 'toonbank', `<i>${pSvg(x.w)}</i><div><b>${E2(x.p)}</b><span></span></div>`, c); }
    else { const b = m === 'kies' ? beurs() : null, l = b ? b.l : lijst(N.n, 2000); doel = b ? b.b : som(l); uitleg = b ? vt`Je hebt ${euroK(b.b)}. Kies drie dingen die samen precies zoveel kosten.` : N.n === 2 ? vt('Dit staat op je lijstje. Betaal de twee dingen samen.') : vt('Dit staat op je lijstje. Betaal de drie dingen samen.'); api.say = uitleg; tb = el('div', 'toonbank meer' + (b ? ' rek' : ''), '', c); const w = el('div', 'wl', '', tb); l.forEach(x => { if (!b) return el('div', '', kaart(x), w); const k = btn('', kaart(x), w, () => { if (vast) return; const i = leg.indexOf(x); if (i >= 0) leg.splice(i, 1); else if (leg.length === 3) { bad(); return zeglet(vt('Je hebt al drie dingen. Leg er eerst een terug.')); } else leg.push(x); tick(); k.classList.toggle('on', i < 0); k.setAttribute('aria-pressed', i < 0); zegt(uitleg); }, plaatNaam(x.w) + ' ' + euro(x.p)); k.dataset.p = x.p; k.setAttribute('aria-pressed', false); }); el('span', '', '', tb); if (b) c.dataset.beurs = b.b; }
    const mld = tb.querySelector('span'), zegt = t => { mld.textContent = t; mld.className = ''; }, zeglet = t => { mld.textContent = t; mld.className = 'let'; zeg(t); }, mis = (t, e) => { miss++; zeker(false); bad(); e.classList.remove('schud'); void e.offsetWidth; e.classList.add('schud'); zeglet(t); }, ja = t => { vast = true; zeker(true); good(); mld.textContent = t; mld.className = 'goed'; zeg(t); q++; api.later(next, 1500); }; mld.setAttribute('role', 'status'); zegt(uitleg); if (q) zeg(api.say);
    if (m === 'kies') { btn('big', vt('Klaar!'), c, () => { if (vast) return; if (leg.length < 3) { bad(); return zeglet(vt('Kies nog iets. Je hebt drie dingen nodig.')); } const t = som(leg); if (t !== doel) return mis(t > doel ? vt`Te veel. Samen kost dat ${euroK(t)}. Je hebt ${euroK(doel)}.` : vt`Te weinig. Samen kost dat ${euroK(t)}. Je hebt ${euroK(doel)}.`, tb); ja(vt('Precies goed!')); }); return; }
    const bak = el('div', 'bak', '', c), knop = el('div', 'munten', '', c); c.dataset.doel = doel;
    const draw = () => { bak.innerHTML = ''; leg.forEach((v, i) => btn('', geld(v), bak, () => { if (vast) return; leg.splice(i, 1); tick(); zie = !N.dicht; zegt(uitleg); draw(); }, vt`haal ${euro(v)} weg`)); el('b', '', zie ? E2(leg.reduce((a, b) => a + b, 0)) : leg.length ? vt('Samen: ?') : '', bak); };
    draw(); N.g.forEach(v => { btn('', geld(v), knop, () => { if (vast) return; if (leg.length >= 14) { bad(); return zeglet(vt('De toonbank is vol. Probeer grotere munten.')); } leg.push(v); note(700 + rnd(3) * 120, 0, .08); zie = !N.dicht; zegt(uitleg); draw(); }, euro(v)).dataset.v = v; });
    btn('big', vt('Klaar!'), c, () => { if (vast) return; if (!leg.length) { bad(); return zeglet(vt('Leg eerst geld op de toonbank.')); } const t = leg.reduce((a, b) => a + b, 0); zie = true; draw(); if (t === doel) ja(vt('Precies goed!')); else mis(t < doel ? vt('Te weinig. Er moet nog geld bij.') : vt('Te veel. Haal er iets af.'), bak); });
  }; next();
}
// Vulletters: vooral letters uit de verborgen woorden, en verder zoals ze in het Nederlands voorkomen. Zo verraadt geen letter een woord.
const NLLET = 'eeeeeeeeennnnnaaaatttiiirrrooodddsslllgghhvvkkmmuubbppwwjjzzccff';
// Woorden die niet per ongeluk in de letters mogen staan
const LELIJK = 'lul kut hoer neger pik piemel penis vagina tiet tieten kont anus reet poep pis kak stront slet seks sex porno homo flikker mof jood nazi hitler kanker tering tyfus kloot klote neuk neuken fuck shit cunt dick cock bitch nigger nigga slut whore puta merda bunda porra dood moord drugs trut teef drol bef'.split(' ');
const ZOEK = [[7, 4], [9, 6], [11, 8]]; // per niveau: het veld en hoeveel woorden
const zoekDirs = d => [[1, 0], [0, 1]].concat(d ? [[1, 1], [1, -1]] : [], d > 1 ? [[-1, 0], [0, -1], [-1, -1]] : []);
// Bewaard: l = alle letters, w = de woorden als woord.beginvak.richting, f = gevonden, op volgorde, als woord.beginvak.eindvak, m = missers
function zoekLees(api, v) {
  const [n, m] = ZOEK[api.d], dirs = zoekDirs(api.d), L = /^[a-zß-öø-ÿ]+$/; if (!bewTekst(v.l, n * n, L) || typeof v.w !== 'string' || typeof v.f !== 'string' || !bewTal(v.m, 9999)) return null;
  const tal = (t, max) => /^\d+$/.test(t || '') && +t < max ? +t : -1, in2 = p => p[0] >= 0 && p[1] >= 0 && p[0] < n && p[1] < n, tekst = p => p.map(q => v.l[q[1] * n + q[0]]).join(''), lijn = (a, x, y, k) => range(k).map(i => [a % n + x * i, Math.floor(a / n) + y * i]);
  const ws = v.w.split(' ').map(t => { const q = t.split('.'), a = tal(q[1], n * n), r = dirs[tal(q[2], dirs.length)]; if (q.length !== 3 || q[0].length < 2 || !L.test(q[0]) || a < 0 || !r) return null; const p = lijn(a, r[0], r[1], q[0].length); return p.every(in2) && tekst(p) === q[0] ? { w: q[0], p } : null; });
  if (ws.length !== m || ws.some((w, i) => !w || ws.findIndex(x => x && x.w === w.w) !== i)) return null;
  const vond = (v.f ? v.f.split(' ') : []).map(t => { const q = t.split('.'), i = tal(q[0], m), a = tal(q[1], n * n), z = tal(q[2], n * n); if (q.length !== 3 || i < 0 || a < 0 || z < 0) return null; const x = z % n - a % n, y = Math.floor(z / n) - Math.floor(a / n), k = Math.max(Math.abs(x), Math.abs(y)) + 1; if (x && y && Math.abs(x) !== Math.abs(y)) return null; const p = lijn(a, Math.sign(x), Math.sign(y), k), s = tekst(p); return s === ws[i].w || [...s].reverse().join('') === ws[i].w ? { i, p } : null; });
  return vond.length && vond.length < m && !vond.some((q, j) => !q || vond.findIndex(x => x && x.i === q.i) !== j) ? { l: [...v.l], ws, vond, mis: v.m } : null;
}
const zoeker = api => bewSpel(api, TAAL, v => zoekLees(api, v), v => zoekSpel(api, v));
function zoekSpel(api, oud) {
  const d = api.d, [n, m] = ZOEK[d], dirs = zoekDirs(d); let g, ws, mis = 0, uitw, vul;
  // Elk lelijk woord, in alle acht richtingen, behalve als het gewoon in een verborgen woord zit, zoals hoer in hoera. Achterstevoren in een verborgen woord mag niet, alleen twee letters
  const lelijk = () => { const uit = [], lt = vul.map(l => kaal(l)); [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [-1, -1], [1, -1]].forEach(v => range(n * n).forEach(s => { const p = []; for (let x = s % n, y = Math.floor(s / n); x >= 0 && x < n && y >= 0 && y < n; x += v[0], y += v[1]) p.push(y * n + x); const t = p.map(i => lt[i]).join(''); (isNl() ? LELIJK : LELIJK.concat(LELIJKER[kortTaal()])).forEach(w => { if (t.indexOf(w)) return; const q = p.slice(0, w.length); if (!ws.some(a => { const c = a.p.map(k => k[1] * n + k[0]); if (w.length < 3 && q.every(k => c.indexOf(k) >= 0)) return true; const i = c.indexOf(q[0]); return i >= 0 && q.every((k, j) => c[i + j] === k); })) uit.push(q); }); })); return uit; }, letter = () => Math.random() < .7 ? pick([...uitw]) : pick([...vindLetters()]);
  const schoon = () => { uitw = ws.map(w => w.w).join(''); vul = g.map(l => l || letter()); for (let k = 0; k < 60; k++) { const l = lelijk(); if (!l.length) return true; if (l.some(q => q.every(i => g[i]))) return false; l.forEach(q => q.forEach(i => { if (!g[i]) vul[i] = letter(); })); } return false; };
  if (oud) { ws = oud.ws; vul = oud.l; mis = oud.mis; } else do { g = Array(n * n).fill(''); ws = []; shuf(isNl() ? ALLW().concat(['uil', 'egel', 'vos', 'beer', 'haas', 'konijn', 'mol', 'eik', 'tent', 'wolk', 'bos']) : inh('zoek').split(' ')).filter((w, i, a) => a.indexOf(w) === i && w.length <= n && (!isNl() || w.indexOf('regen') && w.indexOf('ij') < 0)).some(w => { for (let k = 0; k < 60; k++) { const v = pick(dirs), x = rnd(n), y = rnd(n), p = [...w].map((_, i) => [x + v[0] * i, y + v[1] * i]); if (p.every((a, i) => a[0] >= 0 && a[1] >= 0 && a[0] < n && a[1] < n && (!g[a[1] * n + a[0]] || g[a[1] * n + a[0]] === w[i]))) { p.forEach((a, i) => g[a[1] * n + a[0]] = w[i]); ws.push({ w, p }); break; } } return ws.length === m; }); } while (ws.length < m || !schoon());
  const b = bord(api, n, n, { bot: 108, cls: 'letters' }), o = onder(api), cel = vul.map(l => el('div', '', l, b.e)), vond = new Set(), lijst = []; let van = null, nu = []; ws.forEach(w => el('span', '', w.w, o)); api.stage.ws = ws;
  const plek = e => { const r = b.e.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / b.s), Math.floor((e.clientY - r.top) / b.s)]; }, lijn = (a, z) => { let x = z[0] - a[0], y = z[1] - a[1]; const l = Math.max(Math.abs(x), Math.abs(y)); if (l) { if (Math.abs(x) < l * .42) x = 0; else x = Math.sign(x) * l; if (Math.abs(y) < l * .42) y = 0; else y = Math.sign(y) * l; } return range(l + 1).map(i => [a[0] + Math.sign(x) * i, a[1] + Math.sign(y) * i]).filter(p => p[0] >= 0 && p[1] >= 0 && p[0] < n && p[1] < n); };
  b.e.style.touchAction = 'none'; const kleurt = () => { cel.forEach(c => c.classList.remove('nu')); nu.forEach(p => cel[p[1] * n + p[0]].classList.add('nu')); };
  b.e.addEventListener('pointerdown', e => { van = plek(e); nu = [van]; kleurt(); }); b.e.addEventListener('pointermove', e => { if (van) { nu = lijn(van, plek(e)); kleurt(); } });
  // lijst: de gevonden woorden op volgorde, want wie later komt, kleurt over een eerder woord heen
  const raak = (i, p) => { vond.add(i); lijst.push({ i, p }); p.forEach(q => { const c = cel[q[1] * n + q[0]]; c.style.background = BC[i % 5][1]; c.style.color = i % 5 === 1 ? K : '#fff'; }); o.children[i].classList.add('weg'); };
  const bew = () => { if (vond.size === m) return; const vak = q => q[1] * n + q[0]; bewaar(api, TAAL, lijst.length ? { l: vul.join(''), w: ws.map(w => [w.w, vak(w.p[0]), dirs.findIndex(r => r[0] === w.p[1][0] - w.p[0][0] && r[1] === w.p[1][1] - w.p[0][1])].join('.')).join(' '), f: lijst.map(q => [q.i, vak(q.p[0]), vak(q.p[q.p.length - 1])].join('.')).join(' '), m: mis } : null); };
  if (oud) oud.vond.forEach(q => raak(q.i, q.p));
  const los = () => { if (!van) return; const s = nu.map(p => cel[p[1] * n + p[0]].textContent).join(''), r = [...s].reverse().join(''), i = ws.findIndex((w, k) => !vond.has(k) && (w.w === s || w.w === r)); if (i >= 0) { good(); zeg(ws[i].w); raak(i, nu); bew(); if (vond.size === m) api.later(() => { if (mis > 3) api.slot = vt('Zoek eerst met je ogen en sleep dan. Dan krijg je drie sterren.'); api.win(starsFor(mis, 3, 8)); }, 900); } else if (nu.length > 1) { mis++; bew(); bad(); } van = null; nu = []; kleurt(); };
  window.addEventListener('pointerup', los); return { size: b.size, end: () => window.removeEventListener('pointerup', los) };
}
function sprong(api) {
  const cv = canvas(api), x = cv.x, d = api.d, zet = pil(api, ''), me = sprite(wSvg(S.me.k, S.me)), im = { p: sprite(pSvg('paddenstoel')), s: sprite(pSvg('slak')), b: sprite(berry), t: sprite(pSvg('boom')) }, v = [.42, .56, .72][d], len = [22, 30, 38][d]; let y = 0, vy = 0, sp = 0, X = 0, hits = 0, n = 0, bl = 0, klaar = false, begin = false; const it = []; let a = 1.6; while (a < len) { it.push({ x: a, k: rnd(2) ? 'p' : 's' }); it.push({ x: a + .02, k: 'b', h: .42 }); if (rnd(2)) it.push({ x: a + .5, k: 'b', h: .06 }); a += 1.05 + Math.random() * .75 - d * .08; }
  const upd = () => zet(vt`Bessen: ${n} &nbsp; Gebotst: ${hits}`); zet(vt('Tik om te springen!')); const spring = () => { if (!begin) { begin = true; upd(); } if (sp < 2 && !klaar) { vy = sp ? 1.25 : 1.5; sp++; note(400 + sp * 130, 0, .1, 'sine'); } }, key = e => { if (e.key === ' ' || e.key === 'ArrowUp') spring(); }; cv.c.addEventListener('pointerdown', spring); window.addEventListener('keydown', key); api.stage.kijk = () => ({ it, X, y, sp, begin });
  loop(api, (dt, t) => {
    const H = cv.h, u = Math.min(H, cv.w * .9), G = H * .8, Z = u * .24, mx = cv.w * .2, zicht = (cv.w - mx) / (u * v * 1.5); /* op een smal scherm langzamer, zodat je alles op tijd ziet aankomen */ if (!klaar && begin) X += dt * v * 1.5 * Math.min(1, zicht / 1.2); vy -= dt * 3.9; y += vy * dt; if (y < 0) { y = 0; vy = 0; sp = 0; } bl = Math.max(0, bl - dt);
    x.fillStyle = '#ffe3b3'; x.fillRect(0, 0, cv.w, H); x.fillStyle = '#f7c77d'; x.beginPath(); x.arc(cv.w * .78, H * .25, u * .1, 0, 7); x.fill(); x.fillStyle = '#b8cf7a'; for (let i = -1; i < 6; i++) { const q = i * u * .7 - (X * u * .18) % (u * .7); x.beginPath(); x.ellipse(q, G + 20, u * .5, u * .2, 0, 0, 7); x.fill(); } if (im.t.complete) for (let i = -1; i < 8; i++) { const q = i * u * .6 - (X * u * .42) % (u * .6); x.drawImage(im.t, q, G - u * .34, u * .36, u * .36); } x.fillStyle = '#6cab3f'; x.fillRect(0, G, cv.w, H); x.fillStyle = '#4c8a2e'; x.fillRect(0, G, cv.w, 10); for (let i = -1; i < 20; i++) x.fillRect(i * 90 - (X * u) % 90, G + 34, 40, 8);
    it.forEach(o => { const q = mx + (o.x - X) * u; if (o.weg || q < -Z || q > cv.w + Z) return; const b = o.k === 'b', z = b ? u * .1 : u * .15, yy = b ? G - z - o.h * u : G - z; if (im[o.k].complete) x.drawImage(im[o.k], q - z / 2, yy, z, z); if (Math.abs(q - mx) < (b ? Z * .5 : Z * .34)) { if (b) { if (Math.abs(y - o.h) < .2) { o.weg = 1; n++; note(800, 0, .08); upd(); } } else if (!o.raak && y * u < z * .62) { o.raak = 1; hits++; bl = .9; bad(); upd(); } } });
    const fx = mx + (len + .6 - X) * u; if (fx < cv.w + 80) { x.fillStyle = K; x.fillRect(fx, G - u * .5, 8, u * .5); for (let i = 0; i < 12; i++) { x.fillStyle = (i + Math.floor(i / 4)) % 2 ? K : '#fff'; x.fillRect(fx + 8 + i % 4 * 18, G - u * .5 + Math.floor(i / 4) * 18, 18, 18); } }
    if (me.complete && !(bl && Math.floor(t * 12) % 2)) { x.save(); x.translate(mx, G - y * u); x.rotate(sp ? .12 : Math.sin(t * 14) * .08); x.drawImage(me, -Z * .42, -Z, Z * .84, Z); x.restore(); } if (X >= len + .6 && !klaar) { klaar = true; api.later(() => api.win(starsFor(hits, 1, 5)), 500); }
  }); return { size: cv.size, end: () => window.removeEventListener('keydown', key) };
}

// ---------- 10-11 jaar ----------
const br = (a, b) => `<span class="br"><b>${a}</b><b>${b}</b></span>`, ggd = (a, b) => b ? ggd(b, a % b) : a;
const taart = (a, b) => { let s = ''; for (let i = 0; i < b; i++) { const p = k => [100 + 92 * Math.sin(k * 2 * Math.PI / b), 100 - 92 * Math.cos(k * 2 * Math.PI / b)], u = p(i), v = p(i + 1); s += `<path d="M100 100 L${u[0].toFixed(1)} ${u[1].toFixed(1)} A92 92 0 0 1 ${v[0].toFixed(1)} ${v[1].toFixed(1)}Z" fill="${i < a ? '#e0583a' : '#fff'}" stroke="${K}" stroke-width="4"/>`; } return svg(s, 200, 200); };
function breuken(api) {
  const d = api.d, echt = () => { const b = 2 + rnd(7), a = 1 + rnd(b - 1); return [a, b]; }, klein = f => { const g = ggd(f[0], f[1]); return [f[0] / g, f[1] / g]; };
  const fout = (f, n, mk) => { const o = [f]; let g = 0; while (o.length < n && g++ < 500) { const e = mk(); if (e[0] > 0 && o.every(x => x[0] * e[1] !== e[0] * x[1])) o.push(e); } return o; }, H = o => o.map(f => f[1] === 1 ? String(f[0]) : br(f[0], f[1]));
  const P = api.proef, vraag = q => {
    if (d === 0) { const f = echt(); return { leer: ['fraction', 'part' + f[1]], q: `<div class="groot">${taart(f[0], f[1])}</div>`, o: H(fout(f, 4, echt)), cls: 'br4', say: vt('Welk deel is gekleurd?') }; }
    if (d === 1 && q % 2) { const o = fout(echt(), 4, echt).sort((a, b) => b[0] / b[1] - a[0] / a[1]); return { leer: ['fraction', 'comp'], q: `<h2>${vt('Welke breuk is het grootst?')}</h2>`, o: H(o), cls: 'br4', say: vt('Welke breuk is het grootst?') }; }
    if (d === 1) { const f = klein(echt()), k = 2 + rnd(4); return { leer: ['fraction', 'simp' + k], q: `<h2>${vt('Vereenvoudig de breuk')}</h2><div class="sum">${br(f[0] * k, f[1] * k)} = <em>?</em></div>`, o: H(fout(f, 4, echt)), cls: 'br4', say: vt('Welke breuk is even groot, maar met kleinere getallen?') }; }
    if (q % 3 === 0) { const f = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 20], [3, 20], [9, 20]]), p = f[0] * 100 / f[1], o = [p]; while (o.length < 4) { const v = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 65, 70, 75, 80, 85]); if (o.indexOf(v) < 0) o.push(v); } return { leer: ['fraction', 'perc' + (f[1] === 4 ? 2 : f[1])], q: `<div class="sum">${br(f[0], f[1])} = <em>?</em></div>`, o: o.map(v => v + '%'), say: vt('Hoeveel procent is dat?') }; }
    const b = pick([2, 3, 4, 5]), k = pick([2, 3]), a = 1 + rnd(b - 1), e = 1 + rnd(b * k - 1), s = klein([a * k + e, b * k]); return { leer: ['fraction', 'add' + k], q: `<div class="sum">${br(a, b)} + ${br(e, b * k)} = <em>?</em></div>`, o: H(fout(s, 4, () => klein([Math.max(1, s[0] + rnd(7) - 3), pick([s[1], b * k, b + b * k])]))), cls: 'br4', say: vt('Tel de breuken op.') };
  };
  // In een proef liggen de soorten vast; anders komt een soort die nog lastig is wat vaker
  kies(api, P ? P.length : 8, q => { if (!P) return leerTrek('fraction', () => vraag(q), m => m.leer[1]); let m, g = 0; do m = vraag(g++); while (m.leer[1] !== P[q]); return m; });
}
const STAD = [[['Friesland', 'Leeuwarden'], ['Drenthe', 'Assen'], ['Overijssel', 'Zwolle'], ['Flevoland', 'Lelystad'], ['Gelderland', 'Arnhem'], ['Noord-Holland', 'Haarlem'], ['Zuid-Holland', 'Den Haag'], ['Zeeland', 'Middelburg'], ['Noord-Brabant', "'s-Hertogenbosch"], ['Limburg', 'Maastricht']],
  [['Frankrijk', 'Parijs'], ['Duitsland', 'Berlijn'], ['België', 'Brussel'], ['Spanje', 'Madrid'], ['Italië', 'Rome'], ['Portugal', 'Lissabon'], ['Oostenrijk', 'Wenen'], ['Polen', 'Warschau'], ['Denemarken', 'Kopenhagen'], ['Zweden', 'Stockholm'], ['Noorwegen', 'Oslo'], ['Finland', 'Helsinki'], ['Griekenland', 'Athene'], ['Ierland', 'Dublin'], ['Hongarije', 'Boedapest'], ['Tsjechië', 'Praag'], ['Kroatië', 'Zagreb'], ['IJsland', 'Reykjavik'],
    ['Nederland', 'Amsterdam'], ['het Verenigd Koninkrijk', 'Londen'], ['Zwitserland', 'Bern'], ['Slowakije', 'Bratislava'], ['Slovenië', 'Ljubljana'], ['Roemenië', 'Boekarest'], ['Bulgarije', 'Sofia'], ['Servië', 'Belgrado'], ['Albanië', 'Tirana'], ['Estland', 'Tallinn'], ['Letland', 'Riga'], ['Litouwen', 'Vilnius'], ['Oekraïne', 'Kyiv'], ['Malta', 'Valletta'], ['Cyprus', 'Nicosia'], ['Noord-Macedonië', 'Skopje'], ['Montenegro', 'Podgorica'], ['Bosnië en Herzegovina', 'Sarajevo'], ['Belarus', 'Minsk'], ['Moldavië', 'Chisinau']],
  [['Canada', 'Ottawa'], ['Australië', 'Canberra'], ['Japan', 'Tokio'], ['Brazilië', 'Brasilia'], ['Egypte', 'Caïro'], ['Turkije', 'Ankara'], ['Marokko', 'Rabat'], ['Argentinië', 'Buenos Aires'], ['China', 'Peking'], ['India', 'New Delhi'], ['Zuid-Korea', 'Seoul'], ['Thailand', 'Bangkok'], ['Kenia', 'Nairobi'], ['Peru', 'Lima'], ['Nieuw-Zeeland', 'Wellington'], ['de Verenigde Staten', 'Washington D.C.'], ['Cuba', 'Havana'],
    ['Suriname', 'Paramaribo'], ['Colombia', 'Bogota'], ['Chili', 'Santiago'], ['Venezuela', 'Caracas'], ['Uruguay', 'Montevideo'], ['Ecuador', 'Quito'], ['Paraguay', 'Asunción'], ['Jamaica', 'Kingston'], ['Haïti', 'Port-au-Prince'], ['de Filipijnen', 'Manilla'], ['Vietnam', 'Hanoi'], ['Maleisië', 'Kuala Lumpur'], ['Nepal', 'Kathmandu'], ['Pakistan', 'Islamabad'], ['Bangladesh', 'Dhaka'], ['Mongolië', 'Ulaanbaatar'], ['Noord-Korea', 'Pyongyang'], ['Iran', 'Teheran'], ['Irak', 'Bagdad'], ['Saoedi-Arabië', 'Riyad'], ['Libanon', 'Beiroet'], ['Jordanië', 'Amman'], ['Ethiopië', 'Addis Abeba'], ['Ghana', 'Accra'], ['Nigeria', 'Abuja'], ['Senegal', 'Dakar'], ['Oeganda', 'Kampala'], ['Rwanda', 'Kigali'], ['Zimbabwe', 'Harare'], ['Angola', 'Luanda'], ['Madagaskar', 'Antananarivo']]];
// Makkelijk vraagt ook in welke provincie een plaats ligt; hier doen Groningen en Utrecht wel mee
const PLAATS = [['Eindhoven', 'Noord-Brabant'], ['Tilburg', 'Noord-Brabant'], ['Breda', 'Noord-Brabant'], ['Nijmegen', 'Gelderland'], ['Apeldoorn', 'Gelderland'], ['Wageningen', 'Gelderland'], ['Enschede', 'Overijssel'], ['Deventer', 'Overijssel'], ['Kampen', 'Overijssel'], ['Rotterdam', 'Zuid-Holland'], ['Leiden', 'Zuid-Holland'], ['Delft', 'Zuid-Holland'], ['Dordrecht', 'Zuid-Holland'], ['Gouda', 'Zuid-Holland'], ['Amsterdam', 'Noord-Holland'], ['Alkmaar', 'Noord-Holland'], ['Den Helder', 'Noord-Holland'], ['Hilversum', 'Noord-Holland'], ['Almere', 'Flevoland'], ['Urk', 'Flevoland'], ['Vlissingen', 'Zeeland'], ['Terneuzen', 'Zeeland'], ['Goes', 'Zeeland'], ['Venlo', 'Limburg'], ['Roermond', 'Limburg'], ['Heerlen', 'Limburg'], ['Sneek', 'Friesland'], ['Harlingen', 'Friesland'], ['Drachten', 'Friesland'], ['Emmen', 'Drenthe'], ['Hoogeveen', 'Drenthe'], ['Meppel', 'Drenthe'], ['Amersfoort', 'Utrecht'], ['Zeist', 'Utrecht'], ['Nieuwegein', 'Utrecht'], ['Delfzijl', 'Groningen'], ['Winschoten', 'Groningen'], ['Stadskanaal', 'Groningen']];
// Vier antwoorden: het goede, soms een valkuil (p[2]), en andere uit de lijst van dezelfde soort (werkwoorden bij werkwoorden)
const werkw = x => /^to /.test(x[0]) || /^to /.test(x[1]);
// v = de vaardigheid, id(p) = het onderdeel. leerKies zorgt dat er steeds iets nieuws komt, en dat wat lastig is terugkomt
function paren(api, lijst, vraag) { const P = api.proef, van = {}; lijst.forEach(p => { van[vraag.id(p)] = p; }); const L = P || leerKies(vraag.v, lijst.map(vraag.id), vraag.kaart ? KAARTL : 8), ronde = vraag.kaart ? (n, f) => kaartRonde(api, L, f, it => it) : (n, f) => kies(api, n, f); return ronde(L.length, q => { const p = van[L[q]], om = vraag.om && rnd(2) ? 1 : 0, goed = p[1 - om], o = [goed]; if (p[2]) o.push(p[2]); shuf(lijst.filter(x => x !== p && werkw(x) === werkw(p))).forEach(x => { if (o.length < 4 && o.indexOf(x[1 - om]) < 0) o.push(x[1 - om]); }); return { q: vraag.h(p, om), o, goed: vraag.klinkt && vraag.klinkt(p), stem: vraag.stem, leer: [vraag.v, L[q]], rij: [L, q], say: vraag.s(p, om), kaart: vraag.kaart && vraag.kaart(L[q], om) }; }); }
function provincies(api) {
  const L = api.proef || shuf(leerKies('placesnl', PROVC.concat(PROV2), 4).concat(leerKies('placesnl', PLAATS.map(p => 'nl:' + p[0]), KAARTL - 4))), code = it => it[2] === ':' ? PROVC.concat(PROV2).find(c => LANDN[c][0] === LANDN[it][1]).slice(3) : it.slice(3), P = STAD[0].map(p => p[0]).concat('Groningen', 'Utrecht');
  return kaartRonde(api, L, q => { const p = LANDN[L[q]], leer = ['placesnl', L[q]]; return L[q][2] === ':' ? { leer, kaart: kaartBij(0, code(L[q]), 0, p[0]), q: `<h2>${vt`In welke provincie ligt <em>${p[0]}</em>?`}</h2>`, o: [p[1]].concat(shuf(P.filter(x => x !== p[1])).slice(0, 3)), say: vt`In welke provincie ligt ${p[0]}?` } : { leer, kaart: kaartBij(0, code(L[q]), 1), q: `<h2>${p[0] === p[1] ? vt`Wat is de hoofdstad van de provincie <em>${p[0]}</em>?` : vt`Wat is de hoofdstad van <em>${p[0]}</em>?`}</h2>`, o: [p[1]].concat(shuf(STAD[0].filter(x => x[0] !== p[0])).slice(0, 3).map(x => x[1])), say: p[0] === p[1] ? vt`Wat is de hoofdstad van de provincie ${p[0]}?` : vt`Wat is de hoofdstad van ${p[0]}?` }; }, code);
}
const steden = api => api.d === 0 ? (isNl() ? provincies(api) : streekSpel(api)) : paren(api, landen()[api.d], { v: 'places', kaart: (c, om) => kaartBij(api.d, c, !om), id: p => landC(api.d, p), om: api.d === 2, h: (p, om) => `<h2>${!isNl() ? vulV(inh('land')[om ? 'van' : 'hoofd'], `<em>${om ? p[1] : p.van}</em>`) : om ? vt`<em>${p[1]}</em> is de hoofdstad van…` : vt`Wat is de hoofdstad van <em>${p[0]}</em>?`}</h2>`, s: (p, om) => !isNl() ? vulV(inh('land')[om ? 'van' : 'hoofd'], om ? p[1] : p.van) : om ? vt`${p[1]} is de hoofdstad van welk land?` : vt`Wat is de hoofdstad van ${p[0]}?` });
const ENG = { vis: 'fish', zon: 'sun', bal: 'ball', ijs: 'ice cream', sok: 'sock', pet: 'cap', maan: 'moon', ster: 'star', boom: 'tree', huis: 'house', boot: 'boat', slak: 'snail', blad: 'leaf', peer: 'pear', appel: 'apple', bloem: 'flower', vlinder: 'butterfly', paddenstoel: 'mushroom', ballon: 'balloon', regenboog: 'rainbow', wortel: 'carrot' };
// Meer plaatjes voor Engels, uit de stickers
const ENGP = { kat: 'cat', hond: 'dog', konijn: 'rabbit', muis: 'mouse', egel: 'hedgehog', uil: 'owl', kikker: 'frog', olifant: 'elephant', giraf: 'giraffe', leeuw: 'lion', beer: 'bear', vos: 'fox', koe: 'cow', varken: 'pig', schaap: 'sheep', kip: 'chicken', eend: 'duck', paard: 'horse', aap: 'monkey', krab: 'crab', walvis: 'whale', bij: 'bee', spin: 'spider', aardbei: 'strawberry', kersen: 'cherries', citroen: 'lemon', druiven: 'grapes', watermeloen: 'watermelon', ananas: 'pineapple', taart: 'cake', kaas: 'cheese', ei: 'egg', auto: 'car', trein: 'train', raket: 'rocket', fiets: 'bike', paraplu: 'umbrella', sleutel: 'key', boek: 'book', potlood: 'pencil', cadeau: 'present', klok: 'clock', kroon: 'crown', diamant: 'diamond', laars: 'boot', molen: 'windmill', kasteel: 'castle', sneeuwpop: 'snowman', spook: 'ghost', draak: 'dragon', eenhoorn: 'unicorn', planeet: 'planet', schelp: 'shell', eikel: 'acorn', wolk: 'cloud', trommel: 'drum' };
// Gewoon: Nederlands naar Engels. Moeilijk: Engels naar Nederlands; het derde woord is een valkuil, omdat het zo op het Engelse woord lijkt
const ENG2 = [[['keuken', 'kitchen'], ['spiegel', 'mirror'], ['brug', 'bridge'], ['toekomst', 'future'], ['buurman', 'neighbour'], ['gevaarlijk', 'dangerous'], ['vergeten', 'to forget'], ['lenen van iemand', 'to borrow'], ['duur', 'expensive'], ['stil', 'quiet'], ['morgen', 'tomorrow'], ['gisteren', 'yesterday'], ['zwaar (niet licht)', 'heavy'], ['kussen (in bed)', 'pillow'], ['trap', 'stairs'], ['lepel', 'spoon'],
    ['vork', 'fork'], ['mes', 'knife'], ['raam', 'window'], ['dak', 'roof'], ['muur', 'wall'], ['zolder', 'attic'], ['tuin', 'garden'], ['deken', 'blanket'], ['handdoek', 'towel'], ['ziekenhuis', 'hospital'], ['bibliotheek', 'library'], ['vliegveld', 'airport'], ['eiland', 'island'], ['bos', 'forest'], ['rivier', 'river'], ['strand', 'beach'], ['berg', 'mountain'], ['donder', 'thunder'], ['schaar', 'scissors'], ['huiswerk', 'homework'], ['geheim', 'secret'], ['schouder', 'shoulder'], ['elleboog', 'elbow'], ['tong', 'tongue'], ['moe', 'tired'], ['boos', 'angry'], ['trots', 'proud'], ['verlegen', 'shy'], ['lui', 'lazy'], ['leeg', 'empty'], ['goedkoop', 'cheap'], ['lelijk', 'ugly'], ['moeilijk', 'difficult'], ['vroeg', 'early'], ['altijd', 'always'], ['nooit', 'never'], ['soms', 'sometimes'], ['kiezen', 'to choose'], ['fluisteren', 'to whisper'], ['lachen', 'to laugh'], ['huilen', 'to cry'], ['vallen', 'to fall'], ['vangen', 'to catch'], ['gooien', 'to throw']],
  [['eventually', 'uiteindelijk', 'eventueel'], ['actually', 'eigenlijk', 'actueel'], ['brave', 'dapper', 'braaf'], ['smart', 'slim'], ['rare', 'zeldzaam', 'raar'], ['novel', 'roman', 'novelle'], ['fabric', 'stof', 'fabriek'], ['receipt', 'kassabon', 'recept'], ['warehouse', 'magazijn', 'warenhuis'], ['roof', 'dak', 'roof'], ['trap', 'val', 'trap'], ['chef', 'kok', 'baas'], ['pet', 'huisdier', 'pet'], ['beer', 'bier', 'beer'], ['boot', 'laars', 'boot'], ['wet', 'nat', 'wet'], ['mug', 'beker', 'mug'], ['fast', 'snel'], ['gift', 'cadeau', 'gif'], ['hose', 'tuinslang', 'hoes'], ['brand', 'merk', 'brand'], ['dove', 'duif', 'doof'], ['art', 'kunst', 'arts'], ['map', 'landkaart', 'map'],
    ['to remember', 'onthouden'], ['neighbourhood', 'buurt'], ['environment', 'milieu'], ['knowledge', 'kennis'], ['to achieve', 'bereiken'], ['although', 'hoewel'], ['reliable', 'betrouwbaar'], ['disappointed', 'teleurgesteld'], ['advantage', 'voordeel'], ['suddenly', 'plotseling'], ['opinion', 'mening'], ['purpose', 'doel'], ['to avoid', 'vermijden'], ['curious', 'nieuwsgierig'], ['to discover', 'ontdekken'], ['to improve', 'verbeteren'], ['to believe', 'geloven'], ['to hesitate', 'aarzelen'], ['to convince', 'overtuigen'], ['to compare', 'vergelijken'], ['journey', 'reis'], ['courage', 'moed'], ['freedom', 'vrijheid'], ['proof', 'bewijs'], ['harvest', 'oogst'], ['healthy', 'gezond'], ['jealous', 'jaloers'], ['lonely', 'eenzaam'], ['necessary', 'noodzakelijk'], ['probably', 'waarschijnlijk'], ['recently', 'onlangs'], ['perhaps', 'misschien'], ['however', 'echter'], ['ancient', 'eeuwenoud']]];
const engels = api => !isNl() ? vreemd(api) : api.d === 0 ? paren(api, Object.keys(ENG).map(k => [k, ENG[k]]).concat(Object.keys(ENGP).map(k => [k, ENGP[k]])), { v: 'wordsen', id: p => p[1], h: p => `<div class="groot">${stSvg(p[0])}</div>`, s: () => vt('Hoe heet dit in het Engels?') }) : paren(api, ENG2[api.d - 1], { v: 'wordsen', id: p => p[2 - api.d], h: p => api.d === 1 ? `<h2>${vt`Wat is <em>${p[0]}</em> in het Engels?`}</h2>` : `<h2>${vt`Wat betekent <em>${p[0]}</em>?`}</h2>`, s: p => api.d === 1 ? vt`Wat is ${p[0]} in het Engels?` : vt('Wat betekent dit Engelse woord?') });
const ABC = [...'abcdefghijklmnopqrstuvwxyz'];
function toetsen(par, fn) { const t = el('div', 'toets', '', par); ABC.forEach(l => { const b = btn('', l, t, () => fn(l, b)); b.dataset.l = l; }); return t; }
function raad(api) {
  const d = api.d, L = vers('Raad' + d, (C => [C[0], C[1], C[0].concat(C[1])][d])(raadW()), 3), max = [9, 8, 8][d]; let q = 0, kwijt = 0; const c = el('div', 'center', '', api.stage); api.say = vt('Raad het woord, letter voor letter. Bij een foute letter valt er een bloemblaadje af.');
  const next = () => {
    if (q === 3) return api.win(kwijt === 3 ? 0 : 3 - kwijt); const [w, cl] = L[q], ls = [...w], kl = ls.map(kaalL); let fout = 0, open = 0, klaar = false; c.innerHTML = prog(q, 3); const bl = el('div', 'bloemp', '', c); if (d < 2) el('h2', 'clue', cl, c); const s = el('div', 'slots klein', ls.map(() => '<div></div>').join(''), c); c.dataset.w = kl.join('');
    const verloren = () => { const h = c.querySelector('.clue') || c.insertBefore(el('h2', 'clue'), s); h.innerHTML = vt`Het woord was <em>${w}</em>.`; zeg(vt`Het woord was ${w}.`); }, teken = () => { bl.innerHTML = svg(line('M100 100 V196', 10, '#4c8a2e') + E(124, 160, 24, 10, '#6cab3f', -30) + range(max - fout).map(i => { const a = i * 6.283 / max; return E((100 + 46 * Math.sin(a)).toFixed(1), (80 - 46 * Math.cos(a)).toFixed(1), 17, 27, '#ff8fb3', (a * 57.3).toFixed(0)); }).join('') + C(100, 80, 27, '#ffd24a') + eye(91, 76, 5) + eye(109, 76, 5) + line(max - fout > 2 ? 'M90 90 Q100 98 110 90' : 'M90 95 Q100 88 110 95', 3.5), 200, 200); }; teken();
    toetsen(c, (l, b) => { if (klaar || b.disabled) return; b.disabled = true; if (kl.indexOf(l) >= 0) { tick(); ls.forEach((x, i) => { if (kl[i] === l) { s.children[i].textContent = x; s.children[i].className = 'v'; open++; } }); if (open === ls.length) { klaar = true; good(); zeg(w); q++; api.later(next, 1400); } } else { fout++; bad(); teken(); if (fout === max) { klaar = true; kwijt++; ls.forEach((x, i) => { s.children[i].textContent = x; }); verloren(); q++; api.later(next, 2800); } } });
  }; next();
}
function vier(api) {
  let B2; const go = samen => { B2 = vierBord(api, samen); zeg(api.say); };
  menuK(api, vt('Hoe wil je spelen?'), [[vt('Tegen de Wiebel'), () => go(false), 'wiebel'], [vt('Met z’n tweeën'), () => go(true), 'samen']]); api.say = vt('Hoe wil je spelen? Tegen de Wiebel of met z’n tweeën?'); return { size: () => B2 && B2.size() };
}
function vierBord(api, samen) {
  const d = api.d, W = 7, H = 6, b = bord(api, W, H, { top: 60, cls: 'vier' }), zet = pil(api, samen ? vt('Rood begint. Kies waar je bes valt!') : vt('Jij bent rood. Kies waar je bes valt!')), g = Array(W * H).fill(0), cel = range(W * H).map(i => btn('', '<i></i>', b.e, () => speel(i % W), vt`kolom ${i % W + 1}`)); let beurt = true, wie = 1, klaar = false; api.stage.g = g;
  const rij = (g, k) => { for (let r = H - 1; r >= 0; r--) if (!g[r * W + k]) return r * W + k; return -1; }, LN = []; for (let r = 0; r < H; r++) for (let k = 0; k < W; k++) [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(v => { const l = range(4).map(i => [k + v[0] * i, r + v[1] * i]); if (l.every(p => p[0] < W && p[1] >= 0 && p[1] < H)) LN.push(l.map(p => p[1] * W + p[0])); });
  const wint = g => LN.find(l => g[l[0]] && l.every(i => g[i] === g[l[0]])), vol = g => g.every(Boolean), O = [3, 2, 4, 1, 5, 0, 6];
  const schat = g => { let s = 0; LN.forEach(l => { let a = 0, e = 0; l.forEach(i => { if (g[i] === 2) a++; else if (g[i] === 1) e++; }); if (!e) s += [0, 1, 4, 16, 1000][a]; if (!a) s -= [0, 1, 4, 18, 1000][e]; }); return s; };
  const mm = (g, dp, al, be, ik) => { const w = wint(g); if (w) return (g[w[0]] === 2 ? 1 : -1) * (10000 + dp); if (vol(g)) return 0; if (!dp) return schat(g); let best = ik ? -1e9 : 1e9; for (const k of O) { const i = rij(g, k); if (i < 0) continue; g[i] = ik ? 2 : 1; const v = mm(g, dp - 1, al, be, !ik); g[i] = 0; if (ik) { best = Math.max(best, v); al = Math.max(al, v); } else { best = Math.min(best, v); be = Math.min(be, v); } if (al >= be) break; } return best; };
  const eind = () => { const w = wint(g); if (w) { klaar = true; w.forEach(i => cel[i].classList.add('raak')); const ik = g[w[0]] === 1; if (samen) { api.duo = ik ? vt('Rood wint!') : vt('Groen wint!'); zet(vt('Vier op een rij!')); api.later(() => api.win(1), 1300); return true; } api.tegen = 1; zet(ik ? vt('Vier op een rij!') : vt('De Wiebel heeft vier op een rij.')); api.later(() => api.win(ik ? 3 : 0), 1300); } else if (vol(g)) { klaar = true; zet(vt('Gelijkspel!')); if (samen) api.duo = vt('Gelijkspel!'); else api.tegen = 1; api.later(() => api.win(samen ? 1 : 2), 900); } return klaar; };
  const leg = (i, p) => { g[i] = p; cel[i].classList.add('p' + p); note(p === 1 ? 520 : 390, 0, .1); };
  const denk = () => { const z = O.filter(k => rij(g, k) >= 0); let best; if (Math.random() < [.6, .35, 0][d]) best = pick(z); else { const sc = z.map(k => { const i = rij(g, k); g[i] = 2; const v = mm(g, [1, 2, 5][d], -1e9, 1e9, false); g[i] = 0; return [v, k]; }), t = Math.max(...sc.map(x => x[0])); best = pick(sc.filter(x => x[0] === t))[1]; } leg(rij(g, best), 2); if (!eind()) { beurt = true; zet(vt('Jij bent aan de beurt')); } };
  const speel = k => { if (!beurt || klaar) return; const i = rij(g, k); if (i < 0) return bad(); if (samen) { leg(i, wie); if (!eind()) { wie = 3 - wie; zet(wie === 1 ? vt('Rood is aan de beurt') : vt('Groen is aan de beurt')); } return; } leg(i, 1); beurt = false; if (!eind()) { zet(vt('De Wiebel denkt na…')); api.later(denk, 550); } }; api.say = samen ? vt('Rood begint. Wie heeft het eerst vier bessen op een rij?') : vt('Leg vier bessen op een rij, voordat de Wiebel dat doet.'); return b;
}
function lichtjes(api) {
  const n = [3, 4, 5][api.d], pr = [3, 6, 10][api.d], b = bord(api, n, n, { top: 60, max: 130, cls: 'licht' }), zet = pil(api, ''), g = Array(n * n).fill(true); let k = 0, klaar = false; const druk = i => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(v => { const x = i % n + v[0], y = Math.floor(i / n) + v[1]; if (x >= 0 && y >= 0 && x < n && y < n) g[y * n + x] = !g[y * n + x]; });
  const op = shuf(range(n * n)).slice(0, pr); op.forEach(druk); if (g.every(Boolean)) { druk(0); op.push(0); } api.stage.op = op; const vuur = svg(E(34, 34, 20, 11, '#d6f1f7', 35) + E(66, 34, 20, 11, '#d6f1f7', -35) + E(50, 58, 17, 28, '#ffd24a') + C(50, 32, 13, K) + eye(45, 30, 4) + eye(55, 30, 4), 100, 100);
  const cel = g.map((_, i) => btn('', vuur, b.e, () => { if (klaar) return; druk(i); k++; tick(); draw(); if (g.every(Boolean)) { klaar = true; good(); api.later(() => api.win(starsFor(k, pr * 2, pr * 5)), 900); } }, vt('vuurvliegje'))); const draw = () => { cel.forEach((c, i) => c.classList.toggle('aan', g[i])); zet(vt`Laat alle vuurvliegjes schijnen &nbsp; ${g.filter(Boolean).length}/${n * n}`); }; draw(); api.say = vt('Laat alle vuurvliegjes schijnen. Als je er één aantikt, veranderen de buren mee!'); return b;
}
const BIJEN = [[6, 6, 5], [8, 8, 10], [10, 10, 18]];
// Bewaard: s = per vakje 1 voor een bij, 2 voor open en 4 voor een bloem, bij elkaar opgeteld; b = bloemen neerzetten staat aan
function bijenLees(api, v) {
  const [c, r, m] = BIJEN[api.d]; if (!bewTekst(v.s, c * r, /^[0-5]+$/)) return null; const s = [...v.s].map(Number), wie = f => range(c * r).filter(i => f(s[i])), bij = wie(x => x & 1), au = wie(x => x === 3).length, vl = wie(x => x & 4);
  return bij.length === m && au < 3 && vl.length + au <= m && s.indexOf(2) >= 0 && (s.indexOf(0) >= 0 || s.indexOf(4) >= 0) ? { bij, open: wie(x => x & 2), vl, au, vlag: v.b === 1 } : null;
}
const bijen = api => bewSpel(api, '', v => bijenLees(api, v), v => bijenSpel(api, v));
function bijenSpel(api, oud) {
  const d = api.d, [c, r, m] = BIJEN[d], b = bord(api, c, r, { top: 58, bot: 84, max: 76, cls: 'bijen' }), zet = pil(api, ''), o = onder(api), N = c * r, bij = new Set(oud ? oud.bij : []), open = new Set(), vl = new Set(); let au = oud ? oud.au : 0, vlag = !!oud && oud.vlag, klaar = false;
  const bs = svg(E(34, 30, 17, 12, '#d6f1f7', 30) + E(66, 30, 17, 12, '#d6f1f7', -30) + E(50, 56, 30, 24, '#ffd24a') + R(40, 33, 8, 46, K, 3) + R(56, 34, 8, 44, K, 3) + eye(31, 52, 5), 100, 100), vs = pSvg('bloem'), buren = i => { const x = i % c, y = Math.floor(i / c), l = []; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) if ((p || q) && x + p >= 0 && y + q >= 0 && x + p < c && y + q < r) l.push((y + q) * c + x + p); return l; };
  const over = () => m - vl.size - [...bij].filter(i => open.has(i)).length, upd = () => zet(vt`Bijen: ${Math.max(0, over())} &nbsp; Prikken: ${au}/3`), einde = w => bij.forEach(i => { if (vl.has(i) || open.has(i)) return; cel[i].innerHTML = w ? vs : bs; if (!w) cel[i].classList.add('open'); }), tel = i => buren(i).filter(k => bij.has(k)).length, verf = i => { open.add(i); const e = cel[i]; e.classList.add('open'); const t = tel(i); if (bij.has(i)) e.innerHTML = bs; else if (t) { e.textContent = t; e.style.color = ['', '#2d7d9c', '#3f7d2c', '#c2386b', '#4b4a9c', '#8a3f25', '#173b42', '#173b42', '#173b42'][t]; } }, toon = i => { if (open.has(i) || vl.has(i)) return; verf(i); if (!bij.has(i) && !tel(i)) buren(i).forEach(toon); };
  const bew = () => { if (!klaar) bewaar(api, '', bij.size && open.size ? { s: range(N).map(i => (bij.has(i) ? 1 : 0) + (open.has(i) ? 2 : 0) + (vl.has(i) ? 4 : 0)).join(''), b: vlag ? 1 : 0 } : null); };
  const tik = (i, v) => { if (klaar || open.has(i)) return; if (v) { if (!vl.has(i) && over() <= 0) { bad(); return zet(vt('Je bloemen zijn op. Haal er eerst één weg.')); } vl.has(i) ? vl.delete(i) : vl.add(i); cel[i].innerHTML = vl.has(i) ? vs : ''; tick(); bew(); return upd(); } if (vl.has(i)) return; if (!bij.size) shuf(range(N).filter(k => k !== i && buren(i).indexOf(k) < 0)).slice(0, m).forEach(k => bij.add(k)); toon(i); if (bij.has(i)) { au++; bad(); note(160, .1, .5, 'sawtooth', .1); if (au === 3) { klaar = true; bewWeg(api); einde(false); vl.forEach(k => { if (!bij.has(k)) cel[k].classList.add('mis'); }); zet(vt('Drie prikken! Hier zaten de bijen.')); zeg(vt('Drie prikken! Hier zaten de bijen.')); return api.later(() => api.win(0), 3200); } } else tick(); upd(); if (!klaar && range(N).every(k => bij.has(k) || open.has(k))) { klaar = true; einde(true); good(); api.later(() => api.win(3 - au), 1200); } bew(); };
  const cel = range(N).map(i => { let t, lang = false; const e = btn('', '', b.e, () => { if (lang) { lang = false; return; } tik(i, vlag); }, vt('vakje')); e.addEventListener('pointerdown', () => { lang = false; t = setTimeout(() => { lang = true; tik(i, true); }, 450); });['pointerup', 'pointerleave', 'pointercancel'].forEach(k => e.addEventListener(k, () => clearTimeout(t))); return e; }); api.stage.bij = bij;
  const k1 = btn('wis', '', o, () => { vlag = !vlag; tick(); kn(); bew(); }), kn = () => { k1.innerHTML = `<i>${vlag ? vs : bs}</i>${vlag ? vt('Bloem neerzetten') : vt('Vakje openen')}`; k1.classList.toggle('on', vlag); }; if (oud) { oud.vl.forEach(i => { vl.add(i); cel[i].innerHTML = vs; }); oud.open.forEach(verf); } kn(); upd(); api.say = vt('Open alle vakjes zonder bij. Het getal vertelt hoeveel bijen ernaast zitten. Zet een bloem waar je een bij verwacht.'); return b;
}

// ---------- 12+ ----------
// Een sudoku van 6 bij 6 of 9 bij 9. weg = hoeveel vakjes leeg zijn, kan = mag dit cijfer hier, tel = hoeveel oplossingen zijn er
const sudRegels = d => {
  const n = d ? 9 : 6, bw = 3, bh = d ? 3 : 2;
  const kan = (g, i, v) => { const r = Math.floor(i / n), c = i % n, r0 = r - r % bh, c0 = c - c % bw; for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v || g[(r0 + Math.floor(k / bw)) * n + c0 + k % bw] === v) return false; return true; };
  const tel = (g, max) => { let bi = -1, bo = null; for (let i = 0; i < n * n; i++) if (!g[i]) { const l = []; for (let v = 1; v <= n; v++) if (kan(g, i, v)) l.push(v); if (!bo || l.length < bo.length) { bo = l; bi = i; if (l.length < 2) break; } } if (bi < 0) return 1; let t = 0; for (const v of bo) { g[bi] = v; t += tel(g, max - t); g[bi] = 0; if (t >= max) break; } return t; };
  return { n, bw, bh, weg: [18, 41, 52][d], kan, tel };
};
// Bewaard: o = de oplossing, s = per vakje 0 leeg, 1 stond er al, 2 zelf ingevuld, k = kleine cijfers, m = fouten, p = potlood aan
function sudLees(api, v) {
  const { n, weg, kan, tel } = sudRegels(api.d), N = n * n, goed = c => c >= 1 && c <= n; if (!bewTekst(v.o, N, /^[1-9]+$/) || !bewTekst(v.s, N, /^[012]+$/) || typeof v.k !== 'string' || !bewTal(v.m, 9999)) return null;
  const op = [...v.o].map(Number), s = [...v.s].map(Number), klad = v.k.split('.').map(t => [...t].map(Number)), vast = s.map(x => x === 1), los = op.map((c, i) => { const g = op.slice(); g[i] = 0; return goed(c) && kan(g, i, c); });
  if (los.indexOf(false) >= 0 || s.indexOf(0) < 0 || vast.filter(x => !x).length > weg || klad.length !== N || klad.some((l, i) => l.length && s[i] || l.some((c, j) => !goed(c) || l.indexOf(c) !== j))) return null;
  return tel(op.map((c, i) => vast[i] ? c : 0), 2) === 1 ? { op, vast, g: op.map((c, i) => s[i] ? c : 0), klad, miss: v.m, pot: v.p === 1 } : null;
}
const sudoku = api => bewSpel(api, '', v => sudLees(api, v), v => sudokuSpel(api, v));
function sudokuSpel(api, oud) {
  const d = api.d, { n, bw, bh, weg, tel } = sudRegels(d), b = bord(api, n, n, { top: 8, get bot() { return api.stage.clientWidth < 480 ? 142 : 92; }, max: 76, cls: 'sud' }), o = onder(api); o.classList.add('cijfers'); const mix = (k, s) => [].concat(...shuf(range(k)).map(g => shuf(range(s)).map(i => g * s + i))), R0 = mix(n / bh, bh), C0 = mix(n / bw, bw), V = shuf(range(n).map(i => i + 1)), op = oud ? oud.op : range(n * n).map(i => { const r = R0[Math.floor(i / n)], c = C0[i % n]; return V[(bw * (r % bh) + Math.floor(r / bh) + c) % n]; }), g = oud ? oud.g : op.slice();
  let x = 0; if (!oud) for (const i of shuf(range(n * n))) { if (x >= weg) break; const v = g[i]; g[i] = 0; if (tel(g.slice(), 2) > 1) g[i] = v; else x++; }
  let sel = -1, miss = oud ? oud.miss : 0, pot = !!oud && oud.pot; const vast = oud ? oud.vast : g.map(Boolean), blk = i => Math.floor(Math.floor(i / n) / bh) * n + Math.floor(i % n / bw), ziet = (i, k) => Math.floor(i / n) === Math.floor(k / n) || i % n === k % n || blk(i) === blk(k), klad = oud ? oud.klad : range(n * n).map(() => []), cel = g.map((v, i) => { const e = btn((vast[i] ? 'vast' : '') + (i % n % bw === 0 && i % n ? ' li' : '') + (Math.floor(i / n) % bh === 0 && i >= n ? ' bo' : ''), v || '', b.e, () => { sel = i; tick(); draw(); }, vt('vakje')); return e; }); api.stage.op = op;
  const draw = () => { cel.forEach((e, i) => { const s = sel >= 0; e.classList.toggle('sel', i === sel); e.classList.toggle('zelf', s && i !== sel && ziet(i, sel)); e.classList.toggle('gel', s && i !== sel && !!g[sel] && g[i] === g[sel]); }); kn.forEach((e, k) => e.classList.toggle('op', g.filter(v => v === k + 1).length === n)); };
  // Met het potlood schrijf je kleine cijfers in een vakje. Vul je een cijfer in, dan verdwijnt het uit de vakjes die het zien
  const schrijf = i => { if (!g[i]) cel[i].innerHTML = klad[i].length ? `<span class="klad">${range(n).map(k => `<i>${klad[i].indexOf(k + 1) >= 0 ? k + 1 : ''}</i>`).join('')}</span>` : ''; }, wisKlad = (i, v) => { const k = klad[i].indexOf(v); if (k >= 0) { klad[i].splice(k, 1); schrijf(i); } };
  const bew = () => { const s = g.map((v, i) => vast[i] ? 1 : v ? 2 : 0); if (s.indexOf(0) >= 0) bewaar(api, '', s.indexOf(2) >= 0 || klad.some(l => l.length) ? { o: op.join(''), s: s.join(''), k: klad.map(l => l.join('')).join('.'), m: miss, p: pot ? 1 : 0 } : null); };
  const kn = range(n).map(k => btn('', k + 1, o, () => { if (sel < 0 || g[sel]) return; if (pot) { if (klad[sel].indexOf(k + 1) >= 0) wisKlad(sel, k + 1); else { klad[sel].push(k + 1); schrijf(sel); } bew(); return tick(); } if (op[sel] === k + 1) { g[sel] = k + 1; klad[sel] = []; cel[sel].textContent = k + 1; range(n * n).forEach(i => { if (!g[i] && ziet(i, sel)) wisKlad(i, k + 1); }); note(500 + k * 40, 0, .1); draw(); bew(); if (g.every(Boolean)) { good(); sel = -1; draw(); api.later(() => api.win(starsFor(miss, 1, 4)), 800); } } else { miss++; bew(); bad(); const e = cel[sel]; e.classList.add('mis'); api.later(() => e.classList.remove('mis'), 450); } }));
  const pk = btn('potl', svg(`<g transform="rotate(45 50 50)">${R(38, 8, 24, 12, '#ff9cc0', 4) + R(38, 20, 24, 48, '#4a9fbe') + P('M38 68 H62 L50 92Z', '#f6d7a8') + P('M46 84 H54 L50 92Z', K)}</g>`, 100, 100), o, () => { pot = !pot; tick(); pk.setAttribute('aria-pressed', pot); o.classList.toggle('klad', pot); bew(); }, vt('Potlood')); pk.setAttribute('aria-pressed', pot); o.classList.toggle('klad', pot); if (oud) { range(n * n).forEach(schrijf); draw(); }
  api.say = vt`Elk cijfer van 1 tot en met ${n} komt één keer voor in elke rij, elke kolom en elk blok. Met het potlood maak je kleine aantekeningen.`; return b;
}
function code(api) {
  const d = api.d, len = [3, 4, 5][d], K2 = ['appel', 'ster', 'vis', 'bloem', 'ballon', 'blad', 'slak'].slice(0, [5, 6, 7][d]), max = [8, 9, 10][d], geheim = range(len).map(() => rnd(K2.length)), c = el('div', 'center code', '', api.stage), lijst = el('div', 'gok', '', c), kn = el('div', 'munten', '', c), rij2 = el('div', 'acties', '', c); let nu = [], n = 0, klaar = false; api.stage.geheim = geheim; api.say = vt`Kraak de geheime code van ${len} plaatjes. Groen: goed plaatje op de goede plek. Geel: goed plaatje, maar op een andere plek. Een plaatje kan ook twee keer in de code zitten.`;
  const rs = range(max).map(i => el('div', '', `<b>${i + 1}</b>` + range(len).map(() => '<i></i>').join('') + '<span></span>', lijst)), draw = () => { rs.forEach((r, i) => { r.classList.toggle('nu', i === n); r.classList.toggle('oud', i < n); }); const r = rs[n]; if (r) range(len).forEach(i => { r.children[i + 1].innerHTML = nu[i] === undefined ? '' : pSvg(K2[nu[i]]); }); }; draw(); const leg = el('p', '', `<u style="background:#6cab3f"></u> ${vt('goede plek &nbsp;')} <u style="background:#f2b134"></u> ${vt('andere plek')}`, rij2);
  K2.forEach((p, i) => btn('', pSvg(p), kn, () => { if (!klaar && nu.length < len) { nu.push(i); tick(); draw(); } }, plaatNaam(p))); btn('big b2', vt('Wis'), rij2, () => { nu.pop(); tick(); draw(); });
  btn('big', vt('Kijk na'), rij2, () => { if (klaar || nu.length < len) return bad(); const a = nu.filter((v, i) => v === geheim[i]).length, s = K2.reduce((t, _, k) => t + Math.min(nu.filter(v => v === k).length, geheim.filter(v => v === k).length), 0) - a; rs[n].lastChild.innerHTML = '<u style="background:#6cab3f"></u>'.repeat(a) + '<u style="background:#f2b134"></u>'.repeat(s); n++; nu = []; if (a === len) { klaar = true; good(); return api.later(() => api.win(starsFor(n, 5, 7)), 900); } if (n === max) { klaar = true; bad(); kn.innerHTML = geheim.map(v => `<button>${pSvg(K2[v])}</button>`).join(''); leg.textContent = vt('Dit was de code.'); zeg(vt('Dit was de code.')); return api.later(() => api.win(0), 2600); } note(440, 0, .1); draw(); });
}
function omdraai(api) {
  let B2; const n = api.d ? 8 : 6;
  bewKies(api, { '': vt('Tegen de Wiebel'), samen: vt('Met z’n tweeën') }, (deel, v) => typeof v.g === 'string' && v.g.length === n * n && /^[012]+$/.test(v.g) && (v.b === 1 || v.b === 2) && /0/.test(v.g) && Number.isInteger(v.l) && v.l >= -1 && v.l < n * n ? v : null, (deel, half) => { B2 = omdraaiBord(api, !!deel, half); }, kies => {
    menuK(api, vt('Hoe wil je spelen?'), [[vt('Tegen de Wiebel'), () => { kies(''); if (B2) zeg(api.say); }, 'wiebel'], [vt('Met z’n tweeën'), () => { kies('samen'); if (B2) zeg(api.say); }, 'samen']]); api.say = vt('Hoe wil je spelen? Tegen de Wiebel of met z’n tweeën?');
  }); return { size: () => B2 && B2.size() };
}
function omdraaiBord(api, samen, half) {
  const d = api.d, n = d ? 8 : 6, b = bord(api, n, n, { top: 60, max: 90, cls: samen ? 'omd duo' : 'omd' }), zet = pil(api, ''), g = Array(n * n).fill(0), h = n / 2; g[(h - 1) * n + h - 1] = g[h * n + h] = 2; g[(h - 1) * n + h] = g[h * n + h - 1] = 1; let klaar = false, beurt = 1, laatst = -1; const DR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const pak = (g, i, p) => { if (g[i]) return []; let uit = []; DR.forEach(v => { let x = i % n + v[0], y = Math.floor(i / n) + v[1]; const l = []; while (x >= 0 && y >= 0 && x < n && y < n && g[y * n + x] === 3 - p) { l.push(y * n + x); x += v[0]; y += v[1]; } if (l.length && x >= 0 && y >= 0 && x < n && y < n && g[y * n + x] === p) uit = uit.concat(l); }); return uit; }, mag = (g, p) => range(n * n).filter(i => pak(g, i, p).length), na = (g, i, p) => { const q = g.slice(); pak(g, i, p).forEach(k => q[k] = p); q[i] = p; return q; };
  const W = i => { const x = Math.min(i % n, n - 1 - i % n), y = Math.min(Math.floor(i / n), n - 1 - Math.floor(i / n)); return x + y === 0 ? 60 : x + y === 1 ? -12 : x === 1 && y === 1 ? -20 : x === 0 || y === 0 ? 6 : 1; }, WW = range(n * n).map(W), sc = g => g.reduce((s, v, i) => s + (v === 2 ? WW[i] : v === 1 ? -WW[i] : 0), 0) + 2 * (mag(g, 2).length - mag(g, 1).length);
  const mm = (g, dp, p, al, be) => { const z = mag(g, p); if (!dp || !z.length) return sc(g); let t = p === 2 ? -1e9 : 1e9; for (const i of z) { const v = mm(na(g, i, p), dp - 1, 3 - p, al, be); if (p === 2) { t = Math.max(t, v); al = Math.max(al, v); } else { t = Math.min(t, v); be = Math.min(be, v); } if (al >= be) break; } return t; };
  const cel = range(n * n).map(i => btn('', '<i></i>', b.e, () => speel(i), vt('vakje'))), draw = () => { const z = (samen || beurt === 1) && !klaar ? mag(g, beurt) : []; b.e.classList.toggle('geel', samen && beurt === 2); cel.forEach((e, i) => { e.className = (g[i] ? 'p' + g[i] : '') + (z.indexOf(i) >= 0 ? ' mag' : '') + (i === laatst ? ' laatst' : ''); }); const a = g.filter(v => v === 1).length, w = g.filter(v => v === 2).length; zet(samen ? vt`Rood: ${a} &nbsp; Geel: ${w}${klaar ? '' : ' &nbsp; ' + (beurt === 1 ? vt('Rood is aan de beurt') : vt('Geel is aan de beurt')).replace(/ /g, '&nbsp;')}` : vt`Jij (rood): ${a} &nbsp; Wiebel (geel): ${w}`); return a - w; };
  const doe = (i, p) => { laatst = samen || p === 2 ? i : -1; na(g, i, p).forEach((v, k) => g[k] = v); note(p === 1 ? 520 : 390, 0, .1); verder(3 - p); }, verder = p => { const over = !mag(g, p).length; if (over) p = 3 - p; if (!mag(g, p).length) { klaar = true; const v = draw(); if (samen || v <= 0) bewWeg(api); if (samen) { api.duo = v > 0 ? vt('Rood wint!') : v < 0 ? vt('Geel wint!') : vt('Gelijkspel!'); return api.later(() => api.win(1), 1200); } api.tegen = 1; return api.later(() => api.win(v > 0 ? 3 : v === 0 ? 2 : 0), 1200); } beurt = p; bewaar(api, samen ? 'samen' : '', { g: g.join(''), b: p, l: laatst }); draw(); if (over) { const t = samen ? (p === 2 ? vt('Rood kan niet. Geel mag nog een keer.') : vt('Geel kan niet. Rood mag nog een keer.')) : p === 2 ? vt('Jij kunt niet. De Wiebel mag nog een keer.') : vt('De Wiebel kan niet. Jij mag nog een keer!'); zet(t); zeg(t); } if (p === 2 && !samen) api.later(denk, over ? 2200 : 650); };
  const denk = () => { const z = mag(g, 2); let i; if (d === 0) i = rnd(2) ? pick(z) : z.slice().sort((a, b) => pak(g, b, 2).length - pak(g, a, 2).length)[0]; else { const s = z.map(k => [mm(na(g, k, 2), d === 1 ? 0 : 3, 1, -1e9, 1e9), k]), t = Math.max(...s.map(a => a[0])); i = pick(s.filter(a => a[0] === t))[1]; } doe(i, 2); }, speel = i => { if (!samen && beurt !== 1 || klaar) return; if (!pak(g, i, beurt).length) return bad(); doe(i, beurt); }; if (half) { [...half.g].forEach((v, i) => { g[i] = +v; }); laatst = half.l; verder(half.b); } else draw(); api.say = samen ? vt('Rood begint. Sluit bessen van de ander in, dan draaien ze om. Wie heeft aan het eind de meeste?') : vt('Sluit gele bessen in tussen twee rode, dan draaien ze om. Wie heeft aan het eind de meeste?'); return b;
}
const POST = ['zoek onder de derde boom', 'de sleutel ligt in de schuur', 'vertrouw de kat niet', 'de taart staat in de molen', 'de schat is niet meer hier', 'volg de rode lantaarn', 'de uil weet het antwoord', 'er is feest op de open plek', 'tel de ramen van het kasteel', 'het wachtwoord is honing', 'klop driemaal en wacht', 'de brug is niet veilig', 'lees de brief in het donker', 'verstop de kaart in je laars', 'de spion draagt een hoed', 'tel de sterren boven het bos', 'de jam staat in de kelder', 'het was de tuinman niet', 'onze boot vertrekt bij eb', 'de kikker vond een oude lepel', 'er is een geheime gang', 'kijk onder het schilderij', 'ik hoor muziek in de schuur', 'de klok loopt een uur voor'];
// Eerst losse woorden, dan geheime post: met de tabel, met een draaischijf, of met een alfabet dat helemaal door elkaar zit
function geheim(api) {
  const d = api.d, L = vers('Geheim' + d, raadW()[0].concat(raadW()[1]).map(x => x[0]).filter(w => w.length < [8, 10, 14][d]), 3), M = vers('Post' + d, inh('post', POST), 2), rondes = [['w', 'w', 'b'], ['w', 'w', 's', 's'], ['w', 'w', 'b']][d]; let q = 0, miss = 0; const c = el('div', 'center', '', api.stage); api.say = [vt('Zoek elke geheime letter op in de tabel. Wat staat er?'), vt('Elke letter is een paar plekken opgeschoven in het alfabet. Wat staat er?'), vt('De sleutel is zoek! Je kent alleen de eerste letter. Wat staat er?')][d];
  const mis = b => { miss++; bad(); if (b) { b.classList.remove('schud'); void b.offsetWidth; b.classList.add('schud'); } }, tabel = ci => el('div', 'tabel', ABC.map(l => `<span><b>${ci(l)}</b>${l}</span>`).join(''), c), klaar = t => { good(); zeg(t); q++; api.later(next, t.length > 16 ? 2600 : 1300); }, vakken = t => { const r = el('div', 'post', '', c), v = []; t.split(' ').forEach(w => { const e = el('div', '', '', r); [...w].forEach(l => v.push([kaalL(l), el('span', '', '<b></b><i></i>', e), l])); }); return v; };
  const woord = () => {
    const w = L[q], k = d ? 1 + rnd(d === 1 ? 5 : 12) : 1 + rnd(8), ci = l => ABC[(ABC.indexOf(l) + k) % 26], ls = [...w].map(kaalL); let i = 0; el('div', 'slots klein gh', ls.map(l => `<div>${ci(l)}</div>`).join(''), c); const s = el('div', 'slots klein', ls.map(() => '<div></div>').join(''), c);
    if (d === 0) tabel(ci); else el('h2', 'clue', d === 1 ? k === 1 ? vt('Sleutel: elke letter is 1 plek vooruit geschoven') : vt`Sleutel: elke letter is ${k} plekken vooruit geschoven` : vt('Sleutel onbekend. De eerste letter krijg je cadeau!'), c);
    const zet = () => { s.children[i].textContent = [...w][i]; s.children[i].className = 'v'; i++; }; if (d === 2) zet(ls[0]); toetsen(c, (l, b) => { if (i >= ls.length) return; if (l === ls[i]) { zet(l); tick(); if (i === ls.length) klaar(w); } else mis(b); }); api.stage.hulp = () => i < ls.length ? ls[i] : '';
  };
  // Een heel bericht: dezelfde geheime letter is overal dezelfde letter
  const bericht = () => {
    const t = M[0], k = 1 + rnd(8), hus = d === 2 ? shuf([...ABC]) : null; if (hus) hus.forEach((l, i) => { if (l === ABC[i]) { const j = (i + 1) % 26; hus[i] = hus[j]; hus[j] = l; } }); const ci = l => hus ? hus[ABC.indexOf(l)] : ABC[(ABC.indexOf(l) + k) % 26];
    el('h2', 'clue', d ? vt('Geheime post! Nu zit het alfabet door elkaar.') : vt('Geheime post! Wat staat er?'), c); const v = vakken(t), weet = new Set(); let nu = 0;
    v.forEach((x, i) => { x[1].firstChild.textContent = ci(x[0]); x[1].onclick = () => { if (!weet.has(x[0])) { nu = i; tick(); teken(); } }; });
    const teken = () => { v.forEach(x => { x[1].lastChild.textContent = weet.has(x[0]) ? x[2] : ''; x[1].className = weet.has(x[0]) ? 'v' : v[nu] && x[0] === v[nu][0] ? 'nu' : ''; }); }, volg = () => { const i = v.findIndex((x, i) => i >= nu && !weet.has(x[0])); nu = i < 0 ? v.findIndex(x => !weet.has(x[0])) : i; teken(); if (nu < 0) klaar(t); };
    const kb = toetsen(c, (l, b) => { if (nu < 0) return; if (weet.has(l)) return tick(); if (l !== v[nu][0]) return mis(b); weet.add(l); kb.querySelector(`[data-l="${l}"]`).classList.add('uit'); tick(); volg(); }); if (!d) { kb.className += ' dubbel'; ABC.forEach((l, i) => { kb.children[i].innerHTML = `<b>${ci(l)}</b>${l}`; }); } if (d) [...inh('letters', { cadeau: 'en' }).cadeau].forEach(l => { weet.add(l); kb.querySelector(`[data-l="${l}"]`).classList.add('uit'); });
    if (d) btn('big b2 klein', vt('Tip: verklap een letter'), c, () => { if (nu < 0) return; miss += 2; const l = v[nu][0]; weet.add(l); kb.querySelector(`[data-l="${l}"]`).classList.add('uit'); tick(); volg(); }); volg(); api.stage.hulp = () => nu < 0 ? '' : v[nu][0]; zeg(d ? vt`Geheime post! Het alfabet zit door elkaar. Dezelfde geheime letter is steeds dezelfde echte letter. De ${inh('letters', { cadeau: 'en' }).cadeau[0]} en de ${inh('letters', { cadeau: 'en' }).cadeau[1]} zijn al ingevuld.` : vt('Geheime post! Vul een letter in, en hij verschijnt overal.'));
  };
  // De draaischijf: draai tot er een zin staat
  const schijf = () => {
    const t = M[q - 2], k = 3 + rnd(20), ci = (l, n) => ABC[((ABC.indexOf(l) + n) % 26 + 26) % 26]; let n = 0, af = false; el('h2', 'clue', vt('Geheime post! Draai tot je het kunt lezen.'), c); const v = vakken(t), ring = (r, f, kl) => ABC.map((l, i) => `<text x="100" y="${100 - r}" transform="rotate(${i / 26 * 360} 100 100)" text-anchor="middle" font-size="${f}" fill="${kl}">${l}</text>`).join(''), w = el('div', 'schijf', '', c), min = btn('big b2', '‹', w, () => draai(-1), vt('draai terug')), s = el('div', '', svg(C(100, 100, 99, '#4b4a9c') + ring(82, 15, '#fff6e0') + `<g class="draait">${C(100, 100, 74, '#fff') + ring(57, 14, K) + C(100, 100, 7, '#c2386b')}</g>`, 200, 200), w), plus = btn('big b2', '›', w, () => draai(1), vt('draai verder')), dr = s.querySelector('.draait');
    const teken = () => { v.forEach(x => { x[1].firstChild.textContent = ci(x[0], k); x[1].lastChild.textContent = ci(x[0], k - n); }); dr.style.transform = `rotate(${n / 26 * 360}deg)`; }, draai = r => { if (af) return; n += r; tick(); teken(); };
    btn('big', vt('Ik kan het lezen!'), w, () => { if (af) return; if ((n - k) % 26) return mis(w); af = true; v.forEach(x => { x[1].className = 'v'; if (x[2] !== x[0]) x[1].lastChild.textContent = x[2]; }); klaar(t); }); teken(); api.stage.hulp = () => af ? '' : (n - k) % 26 ? '›' : vt('Ik kan het lezen!'); zeg(vt('Geheime post! Draai aan de schijf tot je het bericht kunt lezen.')); [min, plus].forEach(b => { b.style.fontSize = '34px'; });
  };
  const next = () => { if (q === rondes.length) return api.win(starsFor(miss, 2, 8)); c.innerHTML = prog(q, rondes.length); ({ w: woord, b: bericht, s: schijf })[rondes[q]](); }; next();
}
function reeks(api) {
  return quiz(api, 8, () => { const t = rnd(3), l = []; let f, na;
    if (api.d === 0) { const a = 1 + rnd(20), s = 2 + rnd(9); f = t < 2 ? i => a + s * i : i => a + s * 6 - s * i; na = t < 2 ? vt`Er komt steeds ${s} bij.` : vt`Er gaat steeds ${s} af.`; } else if (api.d === 1) { const a = 1 + rnd(5), k = 2 + rnd(2), s = 2 + rnd(6), u = 1 + rnd(5); f = t === 0 ? i => a * Math.pow(k, i) : t === 1 ? i => 10 + a + Math.ceil(i / 2) * (s + u + 1) - Math.floor(i / 2) * u : i => a + i * (i + 1) / 2 * k; na = t === 0 ? vt`Elk getal is ${k} keer zo groot als het vorige.` : t === 1 ? vt`Om de beurt ${s + u + 1} erbij en ${u} eraf.` : vt`Eerst ${k} erbij, dan ${2 * k}, dan ${3 * k}: steeds ${k} meer.`; } else { const a = 1 + rnd(5), b = 2 + rnd(6), k = 2 + rnd(2), p = rnd(6); if (t === 0) { const v = [a, b]; for (let i = 2; i < 8; i++) v.push(v[i - 1] + v[i - 2]); f = i => v[i]; na = vt('Elk getal is de som van de twee getallen ervoor.'); } else if (t === 1) { f = i => (i + a) * (i + a) + p; na = p ? vt`Kwadraten met ${p} erbij: ${a} × ${a} + ${p}, ${a + 1} × ${a + 1} + ${p}…` : vt`Dit zijn kwadraten: ${a} × ${a}, ${a + 1} × ${a + 1}…`; } else { const v = [a]; for (let i = 1; i < 8; i++) v.push(v[i - 1] * k + b); f = i => v[i]; na = vt`Steeds keer ${k}, en dan ${b} erbij.`; } }
    for (let i = 0; i < 5; i++) l.push(f(i)); const a = f(5), s = Math.max(1, Math.abs(a - l[4])); return { a, html: v => l.join('&ensp;') + `&ensp;<em>${v}</em>`, les: na, say: vt('Welk getal komt hierna?'), off: [-s, -2, -1, 1, 2, 3, Math.ceil(s / 2), 10] }; });
}

// ---------- Elke leeftijd zijn eigen spellen ----------
const KL = [['#c2386b'], ['#2d7d9c'], ['#f2b134', 1], ['#4b4a9c'], ['#3f7d2c'], ['#c4472b'], ['#8bc34a', 1], ['#9a4f9c'], ['#ff9cc0', 1], ['#8a5a35'], ['#7dcbe3', 1], ['#b5446e'], ['#a24f3c'], ['#24807a'], ['#7a5cc0'], ['#6a7420'], ['#a8487e'], ['#3568a8']];
const G_ = (name, go, say, icon, L) => ({ name, go, say, icon, L });
const mini = (p, x, y, s) => at(PIC[p], x, y, s);
const vak = (n, f) => { let t = ''; for (let i = 0; i < n * n; i++) { const w = 84 / n; t += R(+(8 + i % n * w + 1.5).toFixed(1), +(8 + Math.floor(i / n) * w + 1.5).toFixed(1), +(w - 3).toFixed(1), +(w - 3).toFixed(1), f(i), 4); } return t; };
const GAMES = [
  [
    G_('Memory', memory, 'Kijk goed, tik op start en zoek twee dezelfde plaatjes.', `<g transform="rotate(-9 30 50)">${R(8, 20, 42, 58, '#fff', 8)}${at(PIC.paddenstoel, 12, 32, .34)}</g><g transform="rotate(8 70 50)">${R(50, 22, 42, 58, '#fff', 8)}${at(PIC.paddenstoel, 54, 34, .34)}</g>`, [0, 1, 2]),
    G_('Tellen', tellen, 'Hoeveel zie je er?', mini('appel', 4, 2, .44) + mini('appel', 52, 2, .44) + mini('appel', 4, 50, .44) + tx('3', 74, 92, 50)),
    G_('Schaduw', schaduw, 'Welk plaatje hoort bij deze schaduw?', mini('slak', 2, 4, .6) + `<g transform="translate(40 42) scale(.56)" style="filter:brightness(0)" opacity=".75">${PIC.slak}</g>`),
    G_('Bubbels', a => bubbels(a), 'Prik de bubbels!', C(34, 58, 26, '#ffc928') + C(70, 34, 20, '#e6483d') + C(74, 76, 14, '#9a4f9c') + E(25, 47, 6, 4, '#fff', -40) + E(63, 26, 5, 3, '#fff', -40) + E(69, 71, 4, 2.5, '#fff', -40), [0, 1, 5]),
    G_('Puzzel', puzzel, 'Tik op twee stukjes om ze te ruilen.', R(10, 12, 38, 38, '#bfe8ee', 5) + R(52, 12, 38, 38, '#ffd24a', 5) + R(10, 54, 38, 38, '#f0704f', 5) + `<g transform="rotate(14 74 76)">${R(54, 56, 38, 38, '#fff', 5)}</g>` + C(29, 31, 10, '#fff') + P('M10 88 L29 62 L48 88Z', '#fff1d0') + P(starPath(71, 32, 13, 6), '#fff')),
    G_('Opruimen', opruimen, 'Sleep alles in de goede mand.', C(50, 22, 17, '#ffd24a') + P('M10 46 H90 L80 92 H20Z', '#a0632f') + line('M16 60 H84 M19 76 H81', 5, '#c98a4b') + R(6, 40, 88, 12, '#c98a4b', 6)),
    G_('Kiekeboe', kiekeboe, 'Kietel de Wiebels!', at(wiebel(2, {}), 22, 4, .28) + E(50, 74, 42, 15, '#5b3a29') + R(8, 74, 84, 22, '#4c8a2e', 8)),
    G_('Kleuren', a => kleur(a), 'Kies een plaat en kleur hem in.', P('M50 12 Q94 12 92 48 Q88 64 68 60 Q56 60 60 74 Q60 90 44 88 Q8 82 8 50 Q10 14 50 12Z', '#fff1d0') + C(30, 40, 8, '#e6483d') + C(52, 28, 8, '#ffd24a') + C(74, 40, 8, '#4a9fbe') + C(28, 64, 8, '#4c8a2e'))
  ], [
    G_('Sommen', sommen, 'Reken maar mee!', at(PIC.appel, 2, 4, .44) + at(PIC.appel, 54, 4, .44) + tx('1+1', 50, 92, 42)),
    G_('Woorden', woorden, 'Maak het woord.', R(6, 34, 28, 36, '#f2b134', 7) + R(36, 26, 28, 36, '#fff', 7) + R(66, 36, 28, 36, '#ff9cc0', 7) + tx('v', 20, 62, 30, K) + tx('i', 50, 54, 30, K) + tx('s', 80, 64, 30, K)),
    G_('Klokkijken', klok, 'Hoe laat is het?', C(50, 50, 44, '#c2386b') + C(50, 50, 36, '#fff') + line('M50 50 V24 M50 50 L68 60', 6)),
    G_('Doolhof', a => doolhof(a), 'Breng jouw Wiebel naar huis. Schuif met je vinger.', (line('M12 12 H88 V88 H12 V30 H68 V68 H34 V50 H50', 9, '#24544a') + C(22, 21, 0, '#fff') + C(50, 60, 6, '#e6483d')).replace(/#24544a/g, '#8bc34a')),
    G_('Verschillen', verschil, 'Zoek de verschillen tussen de twee platen.', R(4, 20, 44, 60, '#bfe8ee', 6) + R(52, 20, 44, 60, '#bfe8ee', 6) + mini('boom', 8, 34, .36) + mini('boom', 56, 34, .36) + mini('zon', 26, 22, .2) + `<circle cx="84" cy="32" r="9" fill="none" stroke="#c2386b" stroke-width="4"/>`),
    G_('Notenrace', a => race(a), 'Pak de bessen en rijd om de modder heen!', at(wiebel(3, {}), 22, 2, .28) + P('M12 48 H88 Q84 84 50 84 Q16 84 12 48Z', '#a0632f') + C(28, 82, 12, K) + C(72, 82, 12, K) + C(28, 82, 5, '#fff') + C(72, 82, 5, '#fff')),
    G_('Zing na', zingna, 'Luister goed en zing de Wiebels na.', at(wiebel(4, { zing: 1 }), 2, 14, .34) + line('M72 60 V24 L92 18 V52', 5, '#ffe08f') + E(66, 62, 8, 6, '#ffe08f') + E(86, 54, 8, 6, '#ffe08f')),
    G_('Namaken', namaken, 'Maak precies dezelfde Wiebel!', at(wiebel(3, { hat: 'punthoed' }), 0, 8, .25) + at(wiebel(3, { hat: 'punthoed' }), 50, 8, .25) + R(36, 76, 28, 6, '#fff', 3) + R(36, 88, 28, 6, '#fff', 3))
  ], [
    G_('Tafels', tafels, 'Kies een tafel om te oefenen.', R(8, 12, 84, 76, '#24544a', 10) + tx('3×4', 50, 66, 40, '#ffe08f'), [0, 2, 3]),
    G_('Winkeltje', winkel, 'Betaal precies genoeg.', C(36, 58, 30, '#d9dde0') + C(36, 58, 22, '#f0c04a') + tx('2', 36, 69, 30, K) + C(72, 34, 22, '#f0c04a') + C(72, 34, 16, '#f7d67e') + tx('50', 72, 41, 18, K)),
    G_('Schuifpuzzel', schuif, 'Tik op een stukje naast het lege vak. Maak de plaat weer heel.', vak(3, i => i === 8 ? '#b9872a' : i % 2 ? '#fff6e0' : '#4a9fbe') + line('M80 66 V80 H66', 5, '#fff')),
    G_('Hongerige rups', rups, 'Stuur de rups naar de blaadjes!', C(16, 72, 12, '#f2b134') + C(33, 66, 13, '#f7a13d') + C(50, 70, 13, '#f2b134') + C(68, 60, 18, '#e0583a') + eye(63, 55, 5) + eye(76, 55, 5) + mini('blad', 58, 2, .34)),
    G_('Woordzoeker', zoeker, 'Zoek de woorden en sleep er met je vinger overheen.', vak(3, i => i > 2 && i < 6 ? '#ffd24a' : '#fff') + [...'kavbosreg'].map((l, i) => tx(l, 22 + i % 3 * 28, 30 + Math.floor(i / 3) * 28, 20, K)).join('')),
    G_('Tafelbubbels', a => bubbels(a), 'Prik de goede getallen!', C(32, 60, 27, '#ffc928') + C(70, 34, 24, '#3f8fd0') + C(74, 80, 15, '#9a4f9c') + tx('12', 32, 70, 26, K) + tx('18', 70, 43, 23)+ tx('6', 74, 87, 18), [2, 2, 2]),
    G_('Wiebelsprong', sprong, 'Tik om te springen. Tik in de lucht nog eens voor een dubbele sprong!', at(wiebel(0, {}), 20, 0, .26) + mini('paddenstoel', 50, 54, .38) + R(4, 90, 92, 7, '#3f7d2c', 3) + line('M14 72 Q18 60 26 66', 4, '#fff')),
    G_('Spiegeltekenen', a => kleur(a, [1, 4, 10, 2, 6][a.lvl]), 'Teken maar. De spiegel tekent mee!', C(50, 50, 44, '#fff') + [0, 60, 120, 180, 240, 300].map(r => `<g transform="rotate(${r} 50 50)">${E(50, 25, 8, 15, '#ff8fb3')}${C(50, 25, 4, '#f2b134')}</g>`).join('') + C(50, 50, 8, '#4a9fbe'))
  ], [
    G_('Breuken', breuken, 'Kies de goede breuk.', C(50, 50, 42, '#fff') + P('M50 50 V8 A42 42 0 1 1 8 50Z', '#f2b134') + line('M50 8 V92 M8 50 H92', 4)),
    G_('Hoofdsteden', steden, 'Ken jij de hoofdsteden?', C(50, 50, 42, '#8fd0e0') + P('M20 34 Q34 16 50 22 Q58 34 44 42 Q40 58 28 56 Q16 50 20 34Z', '#6cab3f') + P('M60 50 Q78 42 86 56 Q80 78 66 80 Q54 66 60 50Z', '#6cab3f') + P('M62 18 A15 15 0 0 1 77 33 Q77 44 62 58 Q47 44 47 33 A15 15 0 0 1 62 18Z', '#e6483d') + C(62, 33, 5, '#fff')),
    G_('Raad het woord', raad, 'Raad het woord, letter voor letter.', petals(50, 36, 20, 12, 7, '#ff8fb3') + C(50, 36, 12, '#ffd24a') + [10, 32, 54, 76].map(x => R(x, 84, 16, 6, K, 3)).join('') + tx('b', 18, 82, 22, K) + tx('m', 62, 82, 22, K)),
    G_('Vier bessen', vier, 'Leg vier bessen op een rij.', R(6, 14, 88, 74, '#8a5a35', 10) + range(12).map(i => C(20 + i % 4 * 20, 30 + Math.floor(i / 4) * 21, 8, [11, 8, 9, 10].indexOf(i) >= 0 ? '#e6483d' : i === 5 || i === 6 ? '#8bc34a' : '#fff')).join('')),
    G_('Vuurvliegjes', lichtjes, 'Laat alle vuurvliegjes schijnen.', vak(3, i => [0, 2, 4, 6, 8].indexOf(i) >= 0 ? '#ffd24a' : '#24354a')),
    G_('Engels', engels, 'Hoe heet dit in het Engels?', P('M10 14 H74 Q84 14 84 24 V54 Q84 64 74 64 H40 L22 82 V64 H10 Q4 60 4 52 V24 Q4 14 10 14Z', '#fff') + tx('Hi!', 44, 51, 32, '#e0583a')),
    G_('Bijenveld', bijen, 'Open alle vakjes zonder bij.', E(34, 28, 17, 12, '#fff', 30) + E(66, 28, 17, 12, '#fff', -30) + E(50, 56, 34, 27, '#f2b134') + R(39, 30, 9, 52, K, 3) + R(57, 31, 9, 50, K, 3) + eye(29, 50, 5)),
    G_('Nachtrace', a => race(a, 1), 'Pak de bessen en ontwijk de plassen. Vuurvliegjes geven je lamp meer licht!', mini('maan', 58, 0, .36) + `<g transform="translate(0 10) scale(.9)">${at(wiebel(3, {}), 22, 2, .28) + P('M12 48 H88 Q84 84 50 84 Q16 84 12 48Z', '#a0632f') + C(28, 82, 12, K) + C(72, 82, 12, K) + C(28, 82, 5, '#fff') + C(72, 82, 5, '#fff')}</g>`, [2, 3, 4])
  ], [
    G_('Sudoku', sudoku, 'Vul alle cijfers in.', vak(3, () => '#fff') + [5, '', 3, '', 7, '', 1, '', 9].map((l, i) => tx(l, 22 + i % 3 * 28, 31 + Math.floor(i / 3) * 28, 22, K)).join('')),
    G_('Code kraken', code, 'Kraak de geheime code.', R(16, 42, 68, 48, '#f2b134', 10) + `<path d="M30 42 V30 A20 20 0 0 1 70 30 V42" fill="none" stroke="#fff" stroke-width="9"/>` + mini('ster', 20, 54, .2) + mini('appel', 41, 54, .2) + mini('vis', 62, 54, .2)),
    G_('Omdraaien', omdraai, 'Draai de bessen van de Wiebel om.', vak(4, () => '#4c8a2e') + [[1, 1, 0], [2, 1, 1], [1, 2, 1], [2, 2, 0], [0, 1, 0], [3, 1, 0]].map(a => C(18.5 + a[0] * 21, 18.5 + a[1] * 21, 8, a[2] ? '#ffd24a' : '#e6483d')).join('')),
    G_('Geheimschrift', geheim, 'Ontcijfer het geheime bericht.', R(8, 18, 84, 64, '#fff1d0', 6) + tx('d e f', 50, 46, 24, '#c2386b') + line('M50 51 V59', 4) + tx('a b c', 50, 76, 24, K)),
    G_('Getallenreeks', reeks, 'Welk getal komt hierna?', C(18, 62, 14, '#ffd24a') + C(44, 46, 15, '#ffd24a') + C(76, 28, 19, '#fff') + tx('2', 18, 69, 20, K) + tx('4', 44, 54, 21, K) + tx('?', 76, 39, 30, '#c2386b') + line('M14 88 H86', 5, '#8bc34a')),
    G_('Hersenkrakers', hersens, 'Reken het uit.', R(8, 12, 84, 76, '#24544a', 10) + tx('20%', 50, 48, 28, '#ffe08f') + tx('12²', 50, 78, 28, '#fff'), [3, 5, 4]),
    G_('Donker doolhof', a => doolhof(a, 1), 'Zoek je weg in het donker. Schuif met je vinger.', R(6, 8, 88, 84, '#1c2350', 10) + C(40, 56, 27, '#e9f4c4') + line('M24 50 H40 V68 M50 40 V58', 6, '#3a6e22') + C(80, 22, 6, '#ffd24a'), [2, 3, 4]),
    G_('Priembubbels', a => bubbels(a), 'Prik alleen de priemgetallen!', C(32, 58, 27, '#e6483d') + C(72, 36, 22, '#5da339') + C(72, 80, 15, '#ffc928') + tx('7', 32, 70, 32) + tx('13', 72, 45, 23) + tx('2', 72, 87, 19, K), [4, 4, 4])
  ]
];
const VERDER = { name: 'Meer spellen', blad: 1, icon: C(50, 50, 40, '#e0583a') + line('M42 30 L62 50 L42 70', 10, '#fff') }, TERUG = { name: 'Vorige spellen', blad: 0, icon: C(50, 50, 40, '#e0583a') + line('M58 30 L38 50 L58 70', 10, '#fff') };
const STK = { name: 'Stickers', go: stickers, say: '', vrij: 1, icon: `<g transform="rotate(-8 50 50)">${R(14, 12, 72, 76, '#fff', 10)}${at(PIC.ster, 18, 16, .32)}${at(PIC.bloem, 50, 16, .32)}${at(PIC.vis, 18, 52, .32)}${at(PIC.vlinder, 50, 52, .32)}</g>` };
const KLEED = { name: 'Aankleden', go: kleed, say: 'Kleed jouw Wiebel aan!', vrij: 1, color: '#ff9cc0', dark: 1 };
