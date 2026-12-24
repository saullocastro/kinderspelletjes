// ---------- Klassieke muziek ----------
// De app speelt de noten uit MUZIEK zelf. De pianoklank wordt één keer berekend: om de vijf tonen een klank, de tonen ertussen gaan iets sneller of langzamer.
const PIANO = {}, PSTAP = 5, PRATE = 22050;
let MZlaatst = -1, MZ = null, MZrij = [], MZna = 0, MZstil = 0, MZzacht = 0, MZtik = 0;
// Eén toon van een snaar: boventonen die elk in hun eigen tempo uitsterven, plus de tik van het hamertje
function* pianoMaak(m) { // geeft na elke boventoon even de beurt terug, zodat een trage tablet niet hapert
  const f = 440 * Math.pow(2, (m - 69) / 12), duur = Math.max(1.1, Math.min(5, 5.4 - (m - 24) * .06)), n = Math.floor(duur * PRATE), y = new Float32Array(n), B = .00012 * Math.pow(2, (m - 48) / 14);
  for (let k = 1; k <= 22; k++) {
    const fk = f * k * Math.sqrt(1 + B * k * k); if (fk > Math.min(9000, 2600 + f * 7)) break;
    const sterk = Math.pow(k, m < 45 ? -.75 : -1.15) * Math.exp(-fk / 3600) * Math.abs(Math.sin(Math.PI * k / 7.6)) / .4, t60 = Math.max(.35, (m < 45 ? 9 : 7.5 - (m - 45) * .085) / (1 + k * .22 + fk / 4200));
    // Een echte toets slaat twee of drie snaren aan die net niet gelijk zijn: eerst snel zachter, daarna lang uitklinken
    for (const [s, g, l] of [[1, .72, 1], [1.0007, .28, 2.6]]) {
      const w = 2 * Math.PI * fk * s / PRATE, r = Math.pow(.001, 1 / (t60 * l * PRATE)), c = 2 * r * Math.cos(w), r2 = r * r, ph = k * 1.7; let a = Math.sin(ph - w) / r, b = Math.sin(ph - 2 * w) / r2; const v = sterk * g;
      for (let i = 0; i < n; i++) { const q = c * a - r2 * b; b = a; a = q; y[i] += v * q; }
      yield;
    }
  }
  let h = 0, z = 7; for (let i = 0; i < 900; i++) { z = (z * 16807) % 2147483647; h += ((z / 1073741823 - 1) - h) * .12; y[i] += h * .5 * Math.exp(-i / 160); }
  for (let i = 0; i < 44; i++) y[i] *= i / 44; const uit = Math.floor(PRATE * .25); for (let i = 0; i < uit; i++) y[n - 1 - i] *= i / uit;
  let p = 0; for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(y[i])); const g = .9 / p; for (let i = 0; i < n; i++) y[i] *= g;
  return y;
}
function pianotoon(m) { const g = pianoMaak(m); let r; do r = g.next(); while (!r.done); return r.value; }
let MZgen = null; // de klank die nu in stukjes wordt berekend
function pianoDeel(m) { if (!MZgen || MZgen.m !== m) MZgen = { m, g: pianoMaak(m) }; const t0 = performance.now(); while (performance.now() - t0 < 5) { const r = MZgen.g.next(); if (r.done) { const b = ac.createBuffer(1, r.value.length, PRATE); b.getChannelData(0).set(r.value); PIANO[m] = b; MZgen = null; return; } } }
const pianoVan = p => 24 + Math.round((p - 24) / PSTAP) * PSTAP;
function piano(m) { if (PIANO[m]) return PIANO[m]; const y = pianotoon(m), b = ac.createBuffer(1, y.length, PRATE); b.getChannelData(0).set(y); return PIANO[m] = b; }
const MZTEKEN = (() => { const t = {}; let i = 0; for (let c = 33; c < 127; c++) { const s = String.fromCharCode(c); if (!'\'"\\`<$'.includes(s)) t[s] = i++; } return t; })();
function stukNoten(s) { const l = []; let i = 0, t = 0; const g = () => { let v = 0, q; do { q = MZTEKEN[s[i++]]; v += q; } while (q === 87); return v; }; while (i < s.length) { t += g(); const p = MZTEKEN[s[i++]] + 21; l.push({ t, p, d: g() }); } return l; }
// Hoe hard elke noot klinkt: de melodie boven het zachtst begeleide deel, de bas ertussenin
function stukKracht(l) {
  let i = 0, mel = 0, melT = -999, n = 0; const oud = {}; while (i < l.length) { let j = i; while (j < l.length && l[j].t === l[i].t) j++; const g = l.slice(i, j), hoog = Math.max(...g.map(q => q.p)), laag = Math.min(...g.map(q => q.p)), top = hoog >= mel - 4 || l[i].t > melT; if (top) { mel = hoog; melT = l[i].t + g.find(q => q.p === hoog).d; }
    // Een toon die steeds terugkomt tussen andere tonen, zoals in Asturias, is begeleiding
    g.forEach(q => { const z = oud[q.p], her = z !== undefined && q.t - z.t <= 12 && n - z.n > 1; oud[q.p] = { t: q.t, n }; q.her = her ? .55 : 1; }); n++;
    g.forEach(q => { q.v = q.her * (top && q.p === hoog ? 1 : q.p === laag && laag < 52 ? .62 : .5) * (.93 + Math.random() * .12) * (.9 + .12 * Math.sin(q.t / 96 * Math.PI / 4)) * (q.t % 24 ? .95 : 1); }); i = j; }
}
const muziekMaker = m => m === 'Oud wijsje' ? vt('Oud wijsje') : m === 'Uit het boekje van A.M. Bach' ? vt('Uit het boekje van A.M. Bach') : m === 'P.I. Tsjaikovski' ? vt('P.I. Tsjaikovski') : m;
const muziekNu = () => MZ ? MUZIEK[MZ.stuk].slice(0, 2) : null;
const muziekMag = () => S.muz && MZstil !== tok && !document.hidden;
function muziekStart(stuk) {
  MZlaatst = stuk;
  const M = MUZIEK[stuk], l = stukNoten(M[3]); stukKracht(l);
  const eind = l.reduce((m, q) => Math.max(m, q.t + q.d), 0), uit = ac.createGain(), echo = ac.createGain(), toon = ac.createBiquadFilter(); toon.type = 'lowpass'; toon.frequency.value = 3200;
  uit.gain.value = .0001; uit.connect(ac.destination);
  // Een beetje kamer: twee korte echo's door elkaar
  [.083, .127].forEach(s => { const d = ac.createDelay(.5), t = ac.createGain(); d.delayTime.value = s; t.gain.value = .42; echo.connect(d); d.connect(toon); d.connect(t); t.connect(d); }); const nat = ac.createGain(); nat.gain.value = .2; toon.connect(nat); nat.connect(uit);
  MZ = { stuk, l, i: 0, t: 0, klok: 0, uit, echo, eind, tel: 240 / M[2] / 96, bron: [] };
}
// Zet de muziek zacht als er gepraat wordt
const muziekHard = () => MZ && MZ.uit.gain.setTargetAtTime(Date.now() < MZzacht ? .07 : .3, ac.currentTime, .25);
function muziekPauze() { if (!MZ) return; const m = MZ; try { m.uit.gain.cancelScheduledValues(ac.currentTime); m.uit.gain.setTargetAtTime(0, ac.currentTime, .06); } catch (e) { } m.bron.forEach(q => { try { q.b.stop(ac.currentTime + .4); } catch (e) { } }); setTimeout(() => { try { m.uit.disconnect(); } catch (e) { } }, 500); while (m.i > 0 && m.l[m.i - 1].op > ac.currentTime) m.i--; MZ = null; return m; }
let MZoud = null; // het stuk dat even stil staat
function muziekVolgend(over) { const m = muziekPauze(); if (over && !m && !MZoud && MZrij.length) MZrij.shift(); if (!MZrij.length) { MZrij = shuf(MUZIEK.map((q, i) => i)); const v = m ? m.stuk : MZoud ? MZoud.stuk : MZlaatst; if (MZrij[0] === v) MZrij.push(MZrij.shift()); } MZoud = null; MZna = 0; return MZrij[0]; }
function muziekTik() {
  if (!ac) return; if (!muziekMag()) { if (MZ) MZoud = muziekPauze(); return; } if (ac.state !== 'running') return;
  const nu = ac.currentTime;
  if (!MZ) {
    if (nu < MZna) return; const v = MZoud ? MZoud.stuk : muziekVolgend(), nodig = [...new Set(stukNoten(MUZIEK[v][3]).map(q => pianoVan(q.p)))].filter(m => !PIANO[m]);
    if (nodig.length) { pianoDeel(nodig[0]); return; } // per keer een klein stukje, dan hapert er niets
    const oud = MZoud; MZoud = null; muziekStart(v); if (oud) { MZ.i = oud.i; MZ.t = oud.l[Math.min(oud.i, oud.l.length - 1)].t; } else MZrij.shift(); MZ.klok = nu + .3;
  }
  muziekHard(); const m = MZ;
  // Na een trage seconde niet alles tegelijk inhalen
  if (m.i < m.l.length && m.klok + tijdVan(m, m.l[m.i].t) < nu - .05) m.klok = nu + .05 - tijdVan(m, m.l[m.i].t);
  muziekPlan(m, nu, nu + .7);
  if (m.i >= m.l.length && nu > m.klok + tijdVan(m, m.eind) + 1.6) { muziekPauze(); MZna = nu + 2.5; }
}
// Zet alle noten klaar die vóór 'tot' moeten klinken
function muziekPlan(m, nu, tot) {
  while (m.i < m.l.length) {
    const q = m.l[m.i], op = m.klok + tijdVan(m, q.t); if (op > tot) break; m.i++; const van = pianoVan(q.p), b = ac.createBufferSource(), g = ac.createGain(), s = Math.max(nu, op + Math.random() * .008), duur = Math.max(.16, tijdVan(m, q.t + q.d) - tijdVan(m, q.t)), laat = q.p > 88 ? 1 : .1 + (q.p < 60 ? .06 : 0);
    b.buffer = PIANO[van]; b.playbackRate.value = Math.pow(2, (q.p - van) / 12); const v = q.v * (q.p > 76 ? .4 : .46); g.gain.value = v; g.gain.setValueAtTime(v, s + duur); g.gain.setTargetAtTime(0, s + duur, laat); b.connect(g); g.connect(m.uit); g.connect(m.echo); b.start(s); b.stop(s + duur + laat * 7); q.op = s;
    const k = { b }; m.bron.push(k); b.onended = () => { try { g.disconnect(); } catch (e) { } m.bron = m.bron.filter(z => z !== k); };
  }
}
// De laatste maat gaat steeds een beetje langzamer
function tijdVan(m, t) { const r = Math.max(0, m.eind - 96), x = t - m.t; return (x + (t > r ? Math.pow(t - r, 2) / 96 * .3 : 0) - (m.t > r ? Math.pow(m.t - r, 2) / 96 * .3 : 0)) * m.tel; }
function muziekAan() { if (!S.muz) return; geluidAan(); if (!MZtik) MZtik = setInterval(muziekTik, 120); }
['pointerup', 'touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, muziekAan, { capture: true, passive: true }));
// Op de achtergrond rust alles, zodat de batterij niet leegloopt
document.addEventListener('visibilitychange', () => { muziekTik(); if (document.hidden) { stil(); stilLang(); clearInterval(MZtik); MZtik = 0; try { if (ac && ac.state === 'running') ac.suspend(); } catch (e) { } } else { try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { } if (S.muz) muziekAan(); } });
