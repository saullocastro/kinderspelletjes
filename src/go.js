// ---------- Go: het scherm en de lessen (de regels en de tegenstander staan in go-regels.js) ----------
// De stenen zijn bessen: een zwarte met een kroontje en een witte met een donker puntje. Zo zie je het verschil ook zonder kleur.
const GOBES = { x: C(50, 50, 45, '#1d2733') + C(50, 50, 43, 'none').replace('/>', ' stroke="#8ea3b8" stroke-width="4"/>') + P('M50 30 L56 43 L70 44 L59 53 L63 67 L50 59 L37 67 L41 53 L30 44 L44 43Z', '#5f7690') + C(50, 50, 6, '#1d2733') + E(32, 27, 11, 6, 'rgba(255,255,255,.35)'), o: C(50, 50, 45, '#fffdf2') + C(50, 50, 43, 'none').replace('/>', ' stroke="#8f6b43" stroke-width="4"/>') + line('M50 14 Q34 34 40 52 M50 14 Q66 34 60 52 M50 14 V50', 3, '#e2d2b0') + E(50, 70, 9, 7, '#7a5433') };
const goBes = k => svg(GOBES[k], 100, 100), GOX = 'ABCDEFGHJKLMN', goNaam = (n, i) => GOX[i % n] + (n - Math.floor(i / n));
// De lijnen van het bord, met een stip waar je op een groot bord houvast aan hebt
const goLijn = n => { let d = ''; range(n).forEach(i => { const v = i * 100 + 50; d += `M50 ${v} H${n * 100 - 50} M${v} 50 V${n * 100 - 50}`; }); const s = n > 8 ? [n > 12 ? 3 : 2, (n - 1) / 2, n > 12 ? 9 : 6] : n % 2 ? [(n - 1) / 2] : []; return svg(line(d, 4, '#7a5230') + [].concat(...s.map(x => s.filter(y => n > 12 || n < 9 || (x === 4) === (y === 4)).map(y => C(x * 100 + 50, y * 100 + 50, 10, '#7a5230')))).join(''), n * 100, n * 100); };
// Een klein bordje als plaatje: x en o zijn stenen, de rest is leeg
const goPlaat = r => { const n = r.length; return svg(R(0, 0, n * 100, n * 100, '#e9c88c', 30) + goLijn(n).replace(/^<svg[^>]*>|<\/svg>$/g, '') + r.map((l, y) => [...l].map((k, x) => /[xo]/i.test(k) ? at(GOBES[k.toLowerCase()], x * 100 + 4, y * 100 + 4, .92) : '').join('')).join(''), n * 100, n * 100); };
function goVeld(api, n, tik, o) {
  o = Object.assign({ top: 62, bot: 82, max: 104, uit: 16, cls: 'gob' }, o); const b = bord(api, n, n, o), sz = b.size, zeg0 = pil(api, ''), p = api.stage.querySelector('.hint span'); p.className = 'gohint';
  const top0 = o.top; let maat = '', lang = []; const laag = () => api.stage.clientHeight < 480, lucht = () => laag() ? 14 : 24;
  // Lange tekst krijgt kleinere letters tot hij past: naast het bord in de hoogte, erboven in een vijfde van het scherm
  const pas = () => { const h = api.stage.clientHeight, zij = api.stage.classList.contains('zij'), max = zij ? h - 12 : Math.max(50, h * .2); p.style.fontSize = ''; for (let f = Math.ceil(parseFloat(getComputedStyle(p).fontSize)) - 1; f > (zij ? 11 : 13) && p.offsetHeight > max; f--) p.style.fontSize = f + 'px'; };
  // Erboven houden we meteen plek vrij voor de langste zin, zodat het bord niet verspringt
  const ruim = () => { const m = api.stage.clientWidth + 'x' + api.stage.clientHeight, nu = p.innerHTML; if (m === maat) return; maat = m; o.top = top0; if (!api.stage.classList.contains('zij')) lang.concat(nu).forEach(t => { p.innerHTML = t; pas(); o.top = Math.max(o.top, p.offsetHeight + lucht()); }); p.innerHTML = nu; };
  b.ruim = l => { lang = l; maat = ''; b.size(); };
  b.size = () => { o.bot = laag() ? 76 : 82; sz(); ruim(); pas(); if (!api.stage.classList.contains('zij')) o.top = Math.max(o.top, p.offsetHeight + lucht()); sz(); b.e.style.left = parseFloat(b.e.style.left) + o.uit / 2 + 'px'; b.e.classList.toggle('gokl', b.s < 36); }; b.zet = t => { zeg0(t); b.size(); }; el('div', 'gol', goLijn(n), b.e); const kr = [el('div', 'gokr', '', b.e), el('div', 'gokr op', '', b.e)];
  b.cel = range(n * n).map(i => btn('', '<i></i>', b.e, () => tik(i), goNaam(n, i)));
  // g = het bord als tekst, m = wat er bij een plek hoort: { klasse: [plekken] }
  b.teken = (g, m) => b.cel.forEach((e, i) => { const k = g[i]; if (e.k !== k) { e.k = k; e.firstChild.innerHTML = GOBES[k] ? goBes(k) : ''; e.setAttribute('aria-label', goNaam(n, i) + (k === 'x' ? ', ' + vt('zwart') : k === 'o' ? ', ' + vt('wit') : '')); } e.className = (k === 'x' ? 'z' : k === 'o' ? 'w' : 'l') + Object.keys(m).map(q => m[q].indexOf(i) >= 0 ? ' ' + q : '').join(''); });
  // Een kruis van lijnen naar de gekozen plek, want die zit op een klein scherm onder je vinger
  b.kruis = i => kr.forEach((e, k) => { e.style.display = i < 0 ? 'none' : 'block'; if (i >= 0) e.style[k ? 'left' : 'top'] = ((k ? i % n : Math.floor(i / n)) + .5) * 100 / n + '%'; }); b.kruis(-1); return b;
}
const goAf = () => Array.isArray(S.gol) ? S.gol : [], goSpel = () => alleSpellen(S.lvl).find(q => q.name === 'Go'), GOFOUT = f => f === 'vrij' ? vt('Dat mag niet. Je steen heeft daar geen vrijheid en pakt ook niets.') : vt('Dat mag nu niet. Dan komt hetzelfde bord weer terug. Speel eerst ergens anders.');
function go(api) {
  let B2 = null; const les = goAf().length > 0, start = (deel, half) => { B2 = goPartij(api, !!deel, half); };
  bewKies(api, { '': vt('Tegen de Wiebel'), samen: vt('Met z’n tweeën') }, (deel, v) => goTerug(GOL[api.lvl], !!deel, v.z), start, kies => {
    const m = [[vt('Tegen de Wiebel'), () => { kies(''); if (B2) zeg(api.say); }, 'wiebel'], [vt('Met z’n tweeën'), () => { kies('samen'); if (B2) zeg(api.say); }, 'samen'], [vt('Leer Go'), () => goLesOpen(), 'les']]; menuK(api, vt('Hoe wil je spelen?'), les ? m : [m[2], m[0], m[1]]);
    api.say = les ? vt('Hoe wil je spelen? Tegen de Wiebel of met z’n tweeën?') : vt('Ken je Go nog niet? Begin dan met Leer Go.');
  });
  return { size: () => B2 && B2.size(), terug: () => B2 && !app.querySelector('.win') ? (open(api.G, api.d), true) : false };
}
// Een bewaarde partij opnieuw naspelen: z is de lijst van zetten, met -1 voor passen en -2 voor 'nee, speel verder' bij het tellen
function goTerug(L, samen, z) {
  if (!Array.isArray(z) || !z.length || z.length > 1500) return null; let s = goBegin(L.n); const oud = [];
  for (let k = 0; k < z.length; k++) { const i = z[k]; if (!Number.isInteger(i) || i < -2 || i >= L.n * L.n || (i < 0 && L.doel) || L.doel && (s.pak[1] >= L.doel || s.pak[2] >= L.doel)) return null; if (i === -2) { s = goNee(s, samen); continue; } if (s.pas > 1) return null; oud.push([s, k]); s = i < 0 ? goPas(s) : goZet(s, i); if (s.fout) return null; }
  return L.doel && (s.pak[1] >= L.doel || s.pak[2] >= L.doel) ? null : { s, oud, z: z.slice() };
}
const goNee = (s, samen) => Object.assign({}, s, { pas: 0, rij: [0, 0, 0], beurt: samen ? s.beurt : 1 });
function goPartij(api, samen, half) {
  const nr = api.lvl, L = GOL[nr], n = L.n, doel = L.doel, hulp = nr < 5, V = goVeld(api, n, i => tik(i)), o = onder(api), zet = V.zet; o.classList.add('gzo');
  let s = half ? half.s : goBegin(n), oud = half ? half.oud : [], z = half ? half.z : [], kies = -1, wenk = -1, klaar = false, denkt = false, vraag = false, dood = [], tel = {}, toon = null, beurtNr = 0, zaad = 1 + rnd(1e8), gewaarschuwd = '', open1 = '';
  const ik = () => samen || s.beurt === 1, kl = () => GOK[s.beurt], zegt = t => { zet(t); zeg(persoonlijk(t.replace(/&nbsp;/g, ' '))); }, gevaar = () => { const l = []; if (hulp && ik() && !klaar && !vraag) range(n * n).forEach(i => { if (s.g[i] === kl() && l.indexOf(i) < 0) { const q = goGroep(n, s.g, i); if (q.vrij.length === 1) l.push(...q.st); } }); return l; };
  const draw = () => { const k = kies >= 0 ? s.g.slice(0, kies) + kl() + s.g.slice(kies + 1) : s.g; V.teken(tel.g || k, Object.assign({ net: !tel.g && s.net >= 0 ? [s.net] : [], kies: [kies], wenk: [wenk], letop: gevaar(), dood, vrij: toon ? toon.vrij : [], groep: toon ? toon.st : [] }, tel.m)); V.kruis(kies); const weg = vraag || klaar; knop.style.display = V.s < 36 && !weg ? '' : 'none'; knop.disabled = kies < 0; pasK.style.display = doel || weg ? 'none' : ''; [terugK, tipK].forEach(b => { b.style.display = weg ? 'none' : ''; }); };
  const stand = () => samen ? vt`Zwart: ${s.pak[1]} van ${doel} &nbsp; Wit: ${s.pak[2]} van ${doel}` : vt`Jij: ${s.pak[1]} van ${doel} &nbsp; Wiebel: ${s.pak[2]} van ${doel}`;
  const standT = () => stand().split(' &nbsp; ').map(t => `<em class="gost">${t}</em>`).join(' &nbsp; ');
  const beurtT = () => { const w = samen ? (s.beurt === 1 ? vt('Zwart is aan de beurt') : vt('Wit is aan de beurt')) : vt('Jij bent aan de beurt'); return doel ? samen ? w + '<br>' + standT() : standT() : w; };
  // Bij een andere zin staat er klein onder wie er aan de beurt is, en bij het pakspel de stand. Die tweede regel wordt niet voorgelezen
  const regel2 = () => samen || doel ? `<small>${beurtT()}</small>` : '', zet2 = t => zet(t + regel2()), zegt2 = t => { zet2(t); zeg(persoonlijk(t)); };
  // De gewone regel. Heeft de ander net gepast, dan hoort dat erbij, want dan telt Pas meteen
  const regel = (praat, let1) => { if (!s.pas) return let1 ? zegt2(let1) : zet(beurtT()); const t = samen ? vt('De ander past. Pas jij ook, dan tellen we de punten.') : vt('De Wiebel past. Pas jij ook, dan tellen we de punten.'); zet2(t); if (praat) zeg(persoonlijk((let1 ? let1 + ' ' : '') + t)); };
  // Beide spelers moeten altijd iets kunnen doen dat niet hun eigen oog vult. Bij het pakspel is het anders afgelopen
  const kan = () => range(n * n).some(i => s.g[i] === '.' && !goOog(n, s.g, i, kl()) && !goZet(s, i).fout);
  const uitslag = v => { klaar = true; if (samen || v <= 0) bewWeg(api); draw(); const w = v > 0, gl = !v; if (samen) api.duo = gl ? vt('Gelijkspel!') : w ? vt('Zwart wint!') : vt('Wit wint!'); else api.tegen = 1; api.later(() => api.win(samen ? 1 : w ? 3 : gl ? 2 : 0), tel.g ? 2600 : 1500); };
  const bewaarG = () => bewaar(api, samen ? 'samen' : '', z.length ? { z } : null);
  const verder = () => {
    denkt = false; if (doel) { if (s.pak[1] >= doel || s.pak[2] >= doel) { const w = s.pak[1] >= doel; zet(samen ? (w ? vt('Zwart heeft genoeg stenen!') : vt('Wit heeft genoeg stenen!')) : w ? vt('Jij hebt genoeg stenen!') : vt('De Wiebel heeft genoeg stenen.')); return uitslag(w ? 1 : -1); } if (!kan()) { zegt(vt('Het bord is vol. Wie de meeste stenen pakte, wint.')); return uitslag(s.pak[1] - s.pak[2]); } }
    bewaarG(); if (s.pas > 1) return slot();
    if (!ik()) { denkt = true; zet2(vt('De Wiebel denkt na…')); draw(); return api.later(denk, 350); }
    draw(); const l = gevaar(), sl = l.join(); if (l.length && sl !== gewaarschuwd) { gewaarschuwd = sl; return regel(true, l.length > 1 && goGroep(n, s.g, l[0]).st.length > 1 ? vt('Pas op! Deze stenen hebben samen nog maar één vrijheid.') : vt('Pas op! Deze steen heeft nog maar één vrijheid.')); } if (!l.length) gewaarschuwd = '';
    regel(true);
  };
  // Na elke zet bewaren. Een stand van de tests, zonder zetten, blijft erbuiten
  const doe = r => { oud.push([s, z.length]); z.push(r.net >= 0 ? r.net : -1); const w = s.beurt === 1; s = r; kies = wenk = -1; toon = null; beurtNr++; if (r.net >= 0) { note(w ? 440 : 330, 0, .09); if (r.weg.length) note(w ? 660 : 250, .09, .14); } else tick(); verder(); };
  // Denkt in korte stukjes, zodat het scherm blijft werken. Na ruim een seconde speelt hij het beste dat hij dan weet
  const reken = (w, ms, na) => { const nu = beurtNr, my = () => api.ok() && nu === beurtNr && !klaar; let eind = Date.now() + ms; const stap = () => { if (!my()) return; if (PAUZE) { eind += 120; return setTimeout(stap, 120); } if (w.stap(18) || Date.now() >= eind) return na(); setTimeout(stap, 0); }; stap(); };
  const denk = () => { const w = goWiebel(s, L, zaad++); reken(w, 1000, () => { const i = w.zet(); doe(i < 0 ? goPas(s) : goZet(s, i)); }); };
  const tik = i => {
    if (klaar || denkt || vraag) return; wenk = -1; toon = null; if (s.g[i] !== '.') { kies = -1; toon = goGroep(n, s.g, i); tick(); zet2(toon.vrij.length === 1 ? vt('Hier is nog maar één vrijheid.') : vt`Hier zijn ${toon.vrij.length} vrijheden.`); return draw(); }
    const r = goZet(s, i); if (r.fout) { kies = -1; bad(); draw(); return zegt2(GOFOUT(r.fout)); }
    // Op een klein bord kies je eerst een plek. Nog een keer tikken, of de knop, zet de steen echt neer
    if (V.s < 36 && kies !== i) { kies = i; tick(); if (oud.length) regel(); else zet2(vt('Tik nog een keer, of tik op Zet hier.')); return draw(); } doe(r);
  };
  // Voor de tip denkt de Wiebel goed na, ook op Makkelijk, en zegt erbij waarom als dat duidelijk is
  const reden = i => { if (i < 0) return vt('Er valt niet veel meer te halen. Je mag passen.'); const r = goZet(s, i), b = goBuren(n, i); if (r.weg.length) return r.weg.length > 1 ? vt`Hier pak je ${r.weg.length} stenen.` : vt('Hier pak je een steen.'); if (b.some(j => s.g[j] === kl() && goGroep(n, s.g, j).vrij.length === 1) && goGroep(n, r.g, i).vrij.length > 1) return vt('Hier red je je steen.'); if (b.some(j => s.g[j] !== '.' && s.g[j] !== kl() && goGroep(n, r.g, j).vrij.length === 1)) return vt('Zo heeft de ander hier nog maar één vrijheid.'); return vt('Dit is een goede plek.'); };
  const tip = () => { if (klaar || denkt || vraag) return; tick(); denkt = true; kies = -1; toon = null; zet2(vt('Even kijken…')); draw(); const w = goWiebel(s, { sim: Math.max(600, L.sim), mis: 0, doel, komi: L.komi }, zaad++); reken(w, 1000, () => { denkt = false; const i = w.zet(doel ? .15 : .05); wenk = i; draw(); zegt2(reden(i)); }); };
  // Wie voorstaat maar te vroeg past, kan bij het tellen toch verliezen: open plekken tellen niet mee. Dat zeggen we één keer per stand. Nog een keer Pas, en het gebeurt
  const passen = () => {
    if (klaar || denkt || vraag) return; if (doel || samen || open1 === s.g || !goTel(n, s.g, []).niemand) return doe(goPas(s));
    denkt = true; zet2(vt('Even kijken…')); draw(); const p = goPeil(s); reken(p, 700, () => { denkt = false; const v = p.van(), t = goTel(n, s.g, goDood(s, v)); if (v.reduce((a, b) => a + b, 0) <= L.komi || t.zwart - t.wit > L.komi) return doe(goPas(s)); open1 = s.g; draw(); zegt2(vt('Er zijn nog open plekken te verdelen. Speel door, of tik nog een keer op Pas.')); });
  };
  // Twee keer gepast: welke stenen zijn verloren? De app laat het zien, en wie het er niet mee eens is, speelt verder
  const slot = () => { denkt = true; zet(vt('Even kijken…')); draw(); const p = goPeil(s); reken(p, 1500, () => { denkt = false; dood = goDood(s, p.van()); if (!dood.length) return telling(); vraag = true; draw(); zegt(vt('De stenen met een kruis kun je niet meer redden. Klopt dat?')); jaK.style.display = neeK.style.display = ''; }); };
  const antwoord = ja => { if (!vraag || klaar) return; vraag = false; jaK.style.display = neeK.style.display = 'none'; tick(); beurtNr++; if (ja) return telling(); dood = []; s = goNee(s, samen); z.push(-2); bewaarG(); draw(); zegt2(vt('Speel maar verder. Pas als je klaar bent.')); };
  // Tellen: eerst zwart, dan wit. Elke plek krijgt een stip en telt voor een punt
  const telling = () => {
    klaar = true; const t = goTel(n, s.g, dood), g = [...s.g].map((k, i) => dood.indexOf(i) >= 0 ? '.' : k).join(''); dood = []; tel = { g, m: { t1: [], t2: [] } }; draw(); const per = Math.ceil(n * n / 40);
    const rij = c => range(n * n).filter(i => t.van[i] === c).sort((a, b) => (g[a] === '.') - (g[b] === '.') || a - b), kleur = (c, na) => { const l = rij(c); let k = 0; const stap = () => { k = Math.min(l.length, k + per); tel.m['t' + c] = l.slice(0, k); draw(); note(300 + k * 6, 0, .05, 'sine', .12); zet(c === 1 ? vt`Zwart: ${k}` : vt`Wit: ${k}`); if (k < l.length) api.later(stap, 80); else api.later(na, 900); }; l.length ? stap() : na(); };
    kleur(1, () => kleur(2, () => { const w = t.wit + L.komi, v = t.zwart - w; const tk = vt`Zwart: ${t.zwart} punten.<br>Wit: ${t.wit} en ${L.komi} extra, dat is ${w}.`; zet(tk); zeg(tk.replace('<br>', ' ')); api.slot = vt`Zwart heeft ${t.zwart} punten en wit heeft er ${w}.`; api.uitslag = v; uitslag(v); }));
  };
  const knop = btn('wis gozet', vt('Zet hier'), o, () => { if (kies < 0 || klaar || denkt || vraag) return; doe(goZet(s, kies)); }), pasK = btn('wis', vt('Pas'), o, eens(passen));
  const terugK = btn('wis', vt('Zet terug'), o, () => { if (klaar || denkt || vraag || !oud.length) return; do { const q = oud.pop(); s = q[0]; z.length = q[1]; } while (!samen && s.beurt !== 1 && oud.length); bewaarG(); beurtNr++; kies = wenk = -1; toon = null; tick(); draw(); regel(true); }), tipK = btn('wis', vt('Tip'), o, eens(tip)), jaK = btn('wis goja', vt('Ja, tel de punten'), o, () => antwoord(true)), neeK = btn('wis', vt('Nee, speel verder'), o, () => antwoord(false)); jaK.style.display = neeK.style.display = 'none';
  // voor de tests: een eigen stand en vast toeval
  api.stage.laad = (g, q) => { api.proef = 1; g = g.replace(/[^xo.]/g, ''); s = Object.assign({ n, g, beurt: 1, pak: [0, 0, 0], pas: 0, rij: [0, 0, 0], oud: [g] }, q); oud = []; z = []; kies = -1; dood = []; klaar = denkt = vraag = false; beurtNr++; verder(); }; api.stage.zaai = z => { zaad = z; }; api.stage.go = () => ({ s, kies, wenk, klaar, denkt, vraag, dood, tel, doel, L, klein: V.s < 36 });
  api.say = doel ? (samen ? (doel > 1 ? vt`Zwart begint. Wie pakt het eerst ${doel} stenen?` : vt('Zwart begint. Wie pakt het eerst een steen?')) : doel > 1 ? vt`Jij speelt met zwart. Wie pakt het eerst ${doel} stenen?` : vt('Jij speelt met zwart. Wie pakt het eerst een steen?')) : (samen ? vt('Zwart begint.') : vt('Jij speelt met zwart en begint.')) + ' ' + vt`Daarom krijgt wit ${L.komi} punten extra. Wie heeft aan het eind het grootste gebied?`;
  if (half) verder(); else { draw(); zet(doel ? (samen ? standT() : doel > 1 ? vt`Pak ${doel} stenen van de Wiebel` : vt('Pak een steen van de Wiebel')) : vt`Zwart begint. Wit krijgt ${L.komi} punten extra.`); } const sz = V.size; V.size = () => { sz(); draw(); }; V.ruim([GOFOUT('vrij'), GOFOUT('ko'), vt('Pas op! Deze stenen hebben samen nog maar één vrijheid.'), vt('Er zijn nog open plekken te verdelen. Speel door, of tik nog een keer op Pas.')].map(t => t + regel2())); return V;
}

// ---------- Leer Go: korte lessen met een paar kleine borden ----------
// x en o zijn stenen. Een hoofdletter is de steen waar het om gaat. a en b zijn lege plekken: a is goed. Andere letters zijn plekken waar wit speelt.
// Alle borden van een les zijn even groot. s = de stappen van een bord: [wat zwart mag spelen, waar wit daarna speelt (de eerste plek die nog leeg is), wat er dan gezegd wordt]. Zonder s: speel op een a.
// tik: hier zet je geen steen, maar tik je alle plekken aan. t = een eigen opdracht voor dit bord, ring = letters die je mag zien.
const GOLES = [
  { id: 'vrij', naam: 'Vrijheden', tik: 1, uitleg: 'De lege plekken naast een steen heten vrijheden. Alleen recht ernaast telt, niet schuin. Tik op alle vrijheden van de stenen met een ring.', nee: 'Dat is geen vrijheid. Zoek de lege plekken recht naast de stenen met een ring.', goed: 'Goed zo! Een steen zonder vrijheden gaat van het bord.',
    b: [{ g: ['.....', '..a..', '.aXa.', '..a..', '.....'] }, { g: ['.....', 'a....', 'Xa...', 'a....', '...o.'] }, { g: ['..a..', '.aXo.', 'aXXa.', '.aa..', '.....'] }] },
  { id: 'pak', naam: 'Een steen pakken', uitleg: 'Heeft een steen geen vrijheden meer, dan pak je hem. Zet jouw zwarte steen op de laatste vrijheid van de witte steen.', nee: 'Daar pak je niets. Zoek de laatste vrijheid van de witte steen met een ring.', goed: 'Gepakt!',
    b: [{ g: ['.....', '..x..', '.xOa.', '..x..', '.....'] }, { g: ['.....', 'x....', 'Ox...', 'a....', '..o..'] }, { g: ['...xO', '.x..a', '..ox.', '..x..', '.....'] }] },
  { id: 'red', naam: 'Je steen redden', uitleg: 'De zwarte steen met een ring heeft nog maar één vrijheid. Red hem! Zorg dat hij er twee of meer krijgt.', nee: 'Dan kan wit je steen nog steeds pakken. Zoek een plek waar hij meer vrijheden krijgt.', goed: 'Gered!',
    b: [{ g: ['.....', '..o..', '.oXo.', '..a..', '.....'] }, { g: ['..x..', '..ao.', '.oXo.', '..o..', '.....'] }, { g: ['.....', 'o....', 'ox...', 'Xox..', '.a...'], t: 'Weglopen helpt hier niet. Kun je een witte steen pakken?' }] },
  { id: 'groep', naam: 'Een groep pakken', uitleg: 'Stenen die recht aan elkaar vastzitten, zijn een groep. Ze delen hun vrijheden, en je pakt ze allemaal tegelijk. Pak de witte groep met een ring.', nee: 'Daar pak je de groep niet mee. Zoek de vrijheden van de hele groep.', goed: 'De hele groep is van jou!',
    b: [{ g: ['.....', '.xx..', 'xOOa.', '.xx..', '.....'] }, { g: ['..xx.', '.xOOx', '.xOx.', '.xOx.', '..a..'] }, { g: ['aOOax', 'xxxx.', '.....', '..o..', '...c.'], t: 'Deze groep heeft nog twee vrijheden. Je hebt twee zetten nodig.', s: [['a', 'c'], ['a']] }] },
  { id: 'nee', naam: 'Verboden plekken', tik: 1, uitleg: 'Je mag geen steen zetten op een plek waar hij meteen geen vrijheid heeft. Op welke plek mag zwart niet spelen? Tik hem aan.', nee: 'Daar mag zwart wel spelen. Zoek een lege plek met alleen witte stenen eromheen.', goed: 'Goed gezien! Daar mag zwart niet spelen.',
    b: [{ g: ['.....', '..o..', '.oao.', '..o..', 'x....'] }, { g: ['ao..x', 'o..xo', '..x..', '.....', '..x..'] }, { g: ['aox..', 'ox...', 'x...o', '...ob', '....o'], ring: 'ab', t: 'Er is één uitzondering: als je iets pakt, mag het wel. Op welke van de twee plekken met een ring mag zwart spelen?', n: 'Daar pak je niets. Dan mag het niet.', j: 'Ja! Je pakt de witte stenen, en dan heeft jouw steen weer vrijheden.' }] },
  { id: 'ko', naam: 'Ko', uitleg: 'Soms kunnen zwart en wit steeds dezelfde steen terugpakken. Dat zou nooit ophouden. Pak de witte steen met een ring.', nee: 'Kijk nog eens goed. Waar kun je nu het beste spelen?', goed: 'Goed zo! Nu snap je ko.',
    b: [{ g: ['.xo...', 'xOao..', '.xo...', '......', '...c..', '......'], s: [['a', 'c', 'Wit mag nu niet meteen terugpakken. Dan komt hetzelfde bord weer terug. Dat heet ko. Wit speelt ergens anders. Zet nu zelf een steen in het gat.'], [7]] }, { g: ['.xoo..', 'xcxo..', '.xo.a.', '...xOx', '....b.', '......'], t: 'Wit pakt jouw steen. Je mag niet meteen terugpakken. Val eerst de witte steen met een ring aan: geef hem nog maar één vrijheid.', n: 'Daar is de witte steen met een ring niet van onder de indruk. Speel er recht naast.', s: [[0, 'c'], ['ab', 'ab', 'Wit redt zijn steen. Het bord is nu veranderd. Pak je steen terug!'], [8]] }] },
  { id: 'oog', naam: 'Twee ogen', uitleg: 'Een oog is een lege plek binnen je groep. Een groep met twee ogen kan nooit meer gepakt worden, want de ander kan ze niet tegelijk vullen. Maak twee ogen voor zwart.', nee: 'Dan heeft de groep geen twee losse ogen. Zoek de plek in het midden.', goed: 'Deze groep is voor altijd veilig!',
    b: [{ g: ['.a.xo', 'xxxxo', 'ooooo', '.....', '.....'] }, { g: ['.a.xo', 'x.xxo', 'xxxoo', 'ooo..', '.....'] }, { g: ['.a.ox', 'oooox', 'xxxxx', '.....', '.....'], t: 'Nu andersom. Speel op de plek waar wit anders twee ogen maakt.', j: 'Goed zo! Wit kan geen twee ogen meer maken.' }] },
  { id: 'gebied', naam: 'Gebied', tik: 1, uitleg: 'Aan het eind tel je je punten: al je stenen, en alle lege plekken die alleen bij jouw stenen horen. Tik op alle lege plekken van zwart.', nee: 'Die plek is niet van zwart. Zoek lege plekken met alleen zwarte stenen eromheen.', goed: 'Goed geteld! Je stenen tellen ook mee.',
    b: [{ g: ['aaxo.', 'aaxo.', 'axxo.', 'xxoo.', 'xoo..'] }, { g: ['.oxaa', '.oxxa', 'oooxa', '.ooxa', 'o.oxx'] }, { g: ['..xo.', '..xo.', '.bao.', 'xxxo.', 'oooo.'], zet: 1, s: [['ab']], t: 'Er zit nog een gat in de muur van zwart. Maak de muur dicht.', n: 'Dan kan wit nog naar binnen. Maak de muur dicht.', j: 'Goed zo! De muur is dicht. Nu is dit gebied van jou.' }] }
];
const GOLESK = () => S.lvl < 2 ? GOLES.slice(0, 5) : GOLES; // wie nog geen vijf stenen hoeft te pakken, leert eerst de helft
let goLesNu = ''; const goLesOpen = id => { goLesNu = id || ''; const G = goSpel() || {}; open(Object.assign({}, GOLES0, { color: G.color || '#24807a', dark: G.dark })); };
elkKind(S => { if (S.gol === undefined) return; S.gol = (Array.isArray(S.gol) ? S.gol : []).filter((v, i, a) => GOLES.some(l => l.id === v) && a.indexOf(v) === i); if (!S.gol.length) delete S.gol; });
// Van tekst naar bord: de stenen, en waar elke letter staat
const goLees = b => { const t = b.g.join(''), plek = {}; [...t].forEach((k, i) => { if (k !== '.' && k !== 'x' && k !== 'o') (plek[k] = plek[k] || []).push(i); }); return { n: b.g.length, g: t.replace(/X/g, 'x').replace(/O/g, 'o').replace(/[^xo]/g, '.'), plek, stappen: b.s || [['a']] }; };
function goles(api) {
  const G = api.G, id = goLesNu, K = GOLESK(); let nu = null, menuOpen = false; goLesNu = ''; const l = K.find(q => q.id === id);
  const klaar = n => { S.gol = goAf(); if (S.gol.indexOf(id) < 0) S.gol.push(id); save(); const v = K[K.indexOf(l) + 1]; G.na = { t: v ? vt('Volgende les') : vt('Speel Go'), f: () => v ? goLesOpen(v.id) : open(goSpel()) }; G.weer = { t: vt('Opnieuw'), f: () => goLesOpen(id) }; api.win(n); };
  const menu = () => {
    menuOpen = true; api.say = vt('Wat wil je leren?'); const c = el('div', 'center keuze lessen', '', api.stage); el('h2', '', vt('Wat wil je leren?'), c); const p = el('div', 'kz', '', c);
    K.forEach(k => { const af = goAf().indexOf(k.id) >= 0, b = btn('ans', `<i>${goPlaat(k.b[0].g)}</i><span>${k.naam}</span>${af ? `<u>${IC.star}</u>` : ''}`, p, () => { tick(); goLesOpen(k.id); }, af ? vt`${k.naam}, al gedaan` : k.naam); b.dataset.k = k.id; }); btn('big', vt('Speel Go'), c, () => { tick(); open(goSpel()); });
  };
  const les = () => {
    const n = l.b[0].g.length, V = nu = goVeld(api, n, i => tik(i), { max: 96 }), o = onder(api), zet = V.zet; o.classList.add('gzo'); let k = 0, st = 0, miss = 0, b, q, s, dicht = false, raak = [], wijs = [];
    const doen = () => l.tik && !b.zet, taak = () => b.t || l.uitleg, goede = () => [].concat(...[].concat(q.stappen[st][0]).map(a => typeof a === 'number' ? [a] : [].concat(...[...a].map(l => q.plek[l] || [])))).filter(i => s.g[i] === '.');
    const draw = () => { const ring = [].concat(q.plek.X || [], q.plek.O || []).filter(i => s.g[i] !== '.').concat(...[...b.ring || ''].map(a => q.plek[a])); V.teken(s.g, { ring, vrij: raak, wenk: wijs, net: s.net >= 0 ? [s.net] : [] }); tel.textContent = vt`Bord ${k + 1} van ${l.b.length}`; }, praat = t => { zet(t); zeg(persoonlijk(t)); };
    const wit = na => { const w = q.stappen[st][1]; if (!w) return na(); dicht = true; api.later(() => { s = Object.assign({}, s, { beurt: 2 }); s = goZet(s, [...w].map(a => q.plek[a][0]).find(i => s.g[i] === '.')); note(330, 0, .09); draw(); api.later(() => { dicht = false; const t = q.stappen[st][2]; st++; if (t) praat(t); na(); }, 500); }, 900); };
    const begin = () => { b = l.b[k]; q = goLees(b); s = Object.assign(goBegin(n), { g: q.g, oud: [q.g] }); st = 0; raak = []; wijs = []; dicht = false; draw(); zet(taak()); if (k) zeg(persoonlijk(taak())); if (!q.stappen[0][0]) wit(draw); };
    const goed = () => { dicht = true; good(); praat(b.j || l.goed); draw(); api.later(() => { if (++k < l.b.length) begin(); else klaar(starsFor(miss, 1, 4)); }, 2300); };
    const mis = t => { miss++; bad(); praat(t); };
    const tik = i => {
      if (dicht || s.g[i] !== '.' || (b.ring && ![...b.ring].some(a => q.plek[a].indexOf(i) >= 0))) return; const g = goede(); if (doen()) { if (raak.indexOf(i) >= 0) return tick(); if (g.indexOf(i) < 0) return mis(b.n || l.nee); raak = raak.concat(i); wijs = []; note(520 + raak.length * 40, 0, .1); draw(); if (raak.length === g.length) goed(); return; }
      const r = goZet(s, i); if (r.fout) return mis(GOFOUT(r.fout)); if (g.indexOf(i) < 0) return mis(b.n || l.nee);
      wijs = []; s = Object.assign(r, { beurt: 1 }); note(440, 0, .09); if (r.weg.length) note(660, .09, .14); draw(); if (st === q.stappen.length - 1) goed(); else wit(() => { });
    };
    btn('wis', vt('Tip'), o, eens(() => { if (dicht) return; miss++; tick(); wijs = goede().filter(i => raak.indexOf(i) < 0).slice(0, 1); draw(); })); btn('wis', vt('Alle lessen'), o, () => { tick(); goLesOpen(); }); const tel = el('span', '', '', o); V.ruim([].concat(l.uitleg, l.nee, l.goed, GOFOUT('ko'), ...l.b.map(x => [x.t, x.n, x.j].concat((x.s || []).map(z => z[2])))).filter(Boolean)); begin(); api.say = taak(); api.stage.goles = () => ({ k, st, dicht, goed: dicht ? [] : goede().filter(i => raak.indexOf(i) < 0), s, doen: doen() });
  };
  if (l) les(); else menu(); return { size: () => nu && nu.size(), terug: () => { if (menuOpen) open(goSpel()); else goLesOpen(); return true; } };
}
const GOLES0 = { name: 'Go', go: goles, say: '', vrij: 1, lijst: 'Alle lessen' };
