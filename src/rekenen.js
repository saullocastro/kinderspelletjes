// ---------- Sommen voor 8 tot en met 11 jaar ----------
// Elk niveau heeft een vaste mengeling van soorten sommen. Een soort heeft een vaste naam, zoals 'plus1000:splits': daarmee onthoudt de app
// wat een kind al kan. Na een fout komt er een rkLijn, een rechthoek of een regel die laat zien hoe je de som in handige stapjes doet.
const rkTx = (t, x, y, s) => `<text x="${x}" y="${y}" font-size="${s}" font-family="Grandstander" font-weight="700" text-anchor="middle" fill="currentColor">${t}</text>`;
// Sprongen op een rkLijn. p = de getallen onder de lijn (het laatste is het antwoord en blijft een vraagteken), j = wat er boven de sprongen staat.
// Bij min springt de lijn naar links.
function rkLijn(p, j, min, open) {
  const n = j.length, b = 600 / n, X = i => 40 + (min ? n - i : i) * b;
  return svg(`<path d="M14 88 H666" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>` + j.map((t, i) => { const a = X(i), c = X(i + 1), m = (a + c) / 2, r = c > a ? -1 : 1; return `<path d="M${a} 82 Q${m} 6 ${c} 80 M${c + r * 14} 72 L${c} 80 L${c + r * 1} 63" fill="none" stroke="#e6483d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + rkTx(t, m, 30, 28); }).join('') + p.map((v, i) => `<path d="M${X(i)} 80 V96" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>` + rkTx(i === n && !open ? '?' : v, X(i), 124, 28)).join(''), 680, 134);
}
// Een rechthoek in twee stukken: 4 × 36 is 4 × 30 en 4 × 6
const rkVlak = (a, d, e) => { const w = Math.max(150, Math.min(430, 560 * d / (d + e))), t = (s, x) => `<text x="${x}" y="68" font-size="32" font-family="Grandstander" font-weight="700" text-anchor="middle" fill="${K}">${s}</text>`; return svg(R(20, 10, w, 90, '#ffd24a', 10) + R(28 + w, 10, 624 - w, 90, '#8fd0e0', 10) + t(`${a} × ${d}`, 20 + w / 2) + t(`${a} × ${e}`, 28 + w + (624 - w) / 2), 680, 110); };
const rkRegel = t => `<div class="rkr">${somT(t)}</div>`;
// Geheel getal naar een kommagetal: rkKomma(345, 2) is 3,45. Geld heeft altijd twee cijfers achter de komma, behalve bij hele euro's
const rkKomma = (v, n) => { let s = String(v); while (s.length <= n) s = '0' + s; return (s.slice(0, -n) + ',' + s.slice(-n)).replace(/,?0+$/, '').replace(',', KOMMA()); };
const rkEuro = c => !isNl() ? inhoudGeld(inh('geld'), inh('reken'), c, c % 100 === 0) : '€ ' + (c % 100 ? Math.floor(c / 100) + ',' + String(100 + c % 100).slice(1) : c / 100);
const rkEuroZeg = c => { if (!isNl()) return inhoudGeldZeg(inh('geld'), c); const e = Math.floor(c / 100), r = c % 100; return (e ? e + ' euro' : '') + (e && r ? ' en ' : '') + (r ? r + ' cent' : ''); };
// Een klein bedrag boven een sprong op de lijn
const rkCent = c => isNl() ? c + ' ct' : rkEuro(c);
// Een som: t = wat er staat, a = het antwoord, z = hoe je het zegt, off = welke fouten er tussen staan, h = [tekening of regel, zin], toon = hoe je een antwoord schrijft
const rkS = (t, a, z, off, h, toon, is) => ({ t, a, z, off, h, toon, is: is || '=' });
const rkTot = (a, b) => a + rnd(b - a + 1);
const rkHon = [-100, -10, 10, 100, -20, 20], rkTien = [-10, -2, -1, 1, 2, 10];
// Splitst een getal in honderden, tientallen en eenheden: 247 wordt 200, 40 en 7
const rkSplits = b => [Math.floor(b / 100) * 100, Math.floor(b % 100 / 10) * 10, b % 10].filter(Boolean);
const rkEn = l => vt`${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`;
const rkPlus = (a, b, off) => { const d = rkSplits(b), p = [a]; d.forEach(v => p.push(p[p.length - 1] + v)); return rkS(`${a} + ${b}`, a + b, vt`${a} plus ${b}`, off, [rkLijn(p, d.map(v => '+ ' + v)), d.length < 2 ? (b % 100 ? vt`Spring ${b} verder. Alleen de tientallen veranderen.` : vt`Spring ${b} verder. Alleen de honderdtallen veranderen.`) : vt`Spring in stukjes: ${b} is ${rkEn(d)}.`]); };
const rkMin = (a, b, off) => { const d = rkSplits(b), p = [a]; d.forEach(v => p.push(p[p.length - 1] - v)); return rkS(`${a} − ${b}`, a - b, vt`${a} min ${b}`, off, [rkLijn(p, d.map(v => '− ' + v), true), vt`Spring in stukjes terug: ${b} is ${rkEn(d)}.`]); };
// Eerst een rond getal, dan een stapje terug (of vooruit)
const rkHandig = (a, b, r, min, off) => rkS(`${a} ${min ? '−' : '+'} ${b}`, min ? a - b : a + b, `${a} ${min ? vt('min') : vt('plus')} ${b}`, off, [rkRegel(min ? `${a} − ${r} + ${r - b}` : `${a} + ${r} − ${r - b}`), min ? vt`Handig: haal er ${r} af. Dat is ${r - b} te veel, dus tel er ${r - b} bij op.` : vt`Handig: tel er ${r} bij op. Dat is ${r - b} te veel, dus haal er ${r - b} af.`]);
const rkVol = (t, b, off) => { const s = t === 100 ? 10 : 100, r = Math.ceil(b / s) * s, p = b % s ? [b, r, t] : [b, t], j = b % s ? ['+ ' + (r - b), '+ ' + (t - r)] : ['+ …']; return rkS(`${t} − ${b}`, t - b, vt`${t} min ${b}`, off, [rkLijn(p, j, false, true), b % s ? vt`Spring van ${b} naar ${r}, en dan naar ${t}. Tel de sprongen op.` : vt`Hoeveel moet er bij ${b} om ${t} te krijgen?`]); };
const rkKeer = (a, b, off) => { const d = Math.floor(b / 10) * 10; return rkS(`${a} × ${b}`, a * b, vt`${a} keer ${b}`, off || [-10, 10, -a, a, -2 * a, 2 * a], [rkVlak(a, d, b - d), vt`Splits ${b} in ${d} en ${b - d}. Tel de twee stukken op.`]); };
const rkRond = (v, s) => Math.round(v / s) * s;
// uit = de namen van de twee maten: van één, en van meer
const rkMaat = (v, n, [van, naar, f, een, veel]) => { const t = n ? rkKomma(v, n) : v; return Object.assign({ wat: veel[1] }, rkS(`${t} ${van}`, v * f / Math.pow(10, n), `${t} ${een[1]}`, null, [rkRegel(`1 ${van} = ${f} ${naar}`), vt`Eén ${een[0]} is ${f} ${veel[1]}. Dus neem ${t} keer ${f}.`], x => `${x} ${naar}`)); };
// In Amerika ook voeten en inches: hele getallen, want daar gaat het niet met tientallen. Half om half met de gewone maten
const rkStap = (min, max) => { const l = isNl() ? [] : inh('maat').stap; if (!l.length || rnd(2)) return null; const M = pick(l), v = rkTot(min, max), m = rkMaat(v, 0, M), f = M[2]; m.off = [-f, f, -v, v, -1, 1, 10 * v - m.a]; return m; };
const RKMATEN = [['m', 'cm', 100, 'meter', 'centimeter'], ['km', 'm', 1000, 'kilometer', 'meter'], ['kg', 'g', 1000, 'kilo', 'gram'], ['l', 'ml', 1000, 'liter', 'milliliter']].map(m => m.slice(0, 3).concat([[m[3], m[3]], [m[4], m[4]]])), rkMaten = () => isNl() ? RKMATEN : inh('maat').tien;
const RKPROC = { 50: ['de helft', 2], 25: ['een kwart', 4], 10: ['een tiende', 10], 20: ['een vijfde', 5] };
const RK = {
  'plus100:tien': () => { const b = 10 * rkTot(2, 6); return rkPlus(rkTot(11, 98 - b), b, rkTien); },
  'plus100:splits': () => { const u = rkTot(4, 9), v = rkTot(11 - u, 9), t = rkTot(1, 5); return rkPlus(t * 10 + u, rkTot(1, 8 - t) * 10 + v, rkTien); },
  'min100:splits': () => { const u = rkTot(1, 6), v = rkTot(u + 1, 9), t = rkTot(4, 9); return rkMin(t * 10 + u, rkTot(1, t - 2) * 10 + v, rkTien); },
  'plus100:handig': () => { const r = 10 * rkTot(2, 5); return rkHandig(rkTot(13, 98 - r), r - 1, r, false, rkTien); },
  'min100:handig': () => { const r = 10 * rkTot(2, 4); return rkHandig(rkTot(r + 12, 97), r - 1, r, true, rkTien); },
  'min100:vol': () => rkVol(100, rkTot(2, 8) * 10 + rkTot(1, 9), [-10, 10, -1, 1, -9, 9]),
  'plus1000:honderd': () => { const b = 100 * rkTot(2, 5); return rkPlus(10 * rkTot(11, (990 - b) / 10), b, rkHon); },
  'plus1000:tien': () => { const t = rkTot(5, 9); return rkS2(100 * rkTot(1, 8) + 10 * t, 10 * rkTot(11 - t, 9), false); },
  'min1000:tien': () => { const t = rkTot(1, 5); return rkS2(100 * rkTot(2, 9) + 10 * t, 10 * rkTot(t + 1, 9), true); },
  'plus1000:los': () => { const u = rkTot(3, 9); return rkS2(100 * rkTot(1, 8) + 10 * rkTot(1, 8) + u, rkTot(11 - u, 9), false); },
  'min1000:los': () => { const u = rkTot(1, 6); return rkS2(100 * rkTot(1, 9) + 10 * rkTot(2, 9) + u, rkTot(u + 1, 9), true); },
  'plus1000:rustig': () => { const u = rkTot(1, 5), t = rkTot(1, 5), h = rkTot(1, 5); return rkPlus(100 * h + 10 * t + u, 100 * rkTot(1, 8 - h) + 10 * rkTot(1, 8 - t) + rkTot(1, 8 - u), rkHon); },
  'plus1000:splits': () => { const u = rkTot(4, 9), t = rkTot(3, 8), h = rkTot(1, 5); return rkPlus(100 * h + 10 * t + u, 100 * rkTot(1, 7 - h) + 10 * rkTot(9 - t, 8) + rkTot(11 - u, 9), rkHon); },
  'min1000:splits': () => { const u = rkTot(1, 6), t = rkTot(1, 6), h = rkTot(4, 9); return rkMin(100 * h + 10 * t + u, 100 * rkTot(1, h - 2) + 10 * rkTot(t, 8) + rkTot(u + 1, 9), rkHon); },
  'plus1000:handig': () => { const r = 100 * rkTot(1, 4), k = rkTot(1, 2); return rkHandig(rkTot(125, 980 - r), r - k, r, false, [-100, 100, -2 * k, 2 * k, -10, 10]); },
  'min1000:handig': () => { const r = 100 * rkTot(1, 4), k = rkTot(1, 2); return rkHandig(rkTot(r + 130, 995), r - k, r, true, [-100, 100, -2 * k, 2 * k, -10, 10]); },
  'min1000:vol': () => rkVol(1000, 10 * rkTot(12, 88) + (rnd(2) ? 5 : 0), [-100, 100, -10, 10, -90, 90]),
  'schat1000:plus': () => { const a = 100 * rkTot(2, 5), b = 100 * rkTot(1, 4), x = a + pick([-9, -4, -3, 3, 6, 11]), y = b + pick([-8, -5, -2, 4, 7, 12]); return rkS(`${x} + ${y}`, a + b, vt`Hoeveel is ${x} plus ${y} ongeveer?`, [-200, -100, 100, 200], [rkRegel(`${a} + ${b}`), vt`${x} ligt vlak bij ${a}, en ${y} vlak bij ${b}.`], null, '≈'); },
  'keer:tien': () => { const a = rkTot(3, 9), b = 10 * rkTot(3, 9); return rkS(`${a} × ${b}`, a * b, vt`${a} keer ${b}`, [-b, b, -10 * a, 10 * a, 9 * a * b], [rkRegel(`${a} × ${b / 10} × 10`), vt`Reken eerst ${a} keer ${b / 10}. Doe dat daarna keer 10.`]); },
  'keer:splits': () => rkKeer(rkTot(3, 8), 10 * rkTot(1, 4) + rkTot(2, 9)),
  'keer:groot': () => rkKeer(rkTot(4, 9), 10 * rkTot(4, 9) + rkTot(3, 9)),
  'geld:plus': () => { const a = 100 * rkTot(1, 8) + 5 * rkTot(10, 19), b = 100 * rkTot(1, 6) + 5 * rkTot(5, 19), c = a % 100 + b % 100; return rkS(`${rkEuro(a)} + ${rkEuro(b)}`, a + b, vt`${rkEuroZeg(a)} plus ${rkEuroZeg(b)}`, [-100, 100, -10, 10, -50, 50], [rkRegel(vt`${rkEuro(a - a % 100)} + ${rkEuro(b - b % 100)}<br>${a % 100} cent + ${b % 100} cent`), c > 99 ? vt('Eerst de euro’s, dan de centen. Honderd cent is één euro.') : vt('Eerst de euro’s, dan de centen.')], rkEuro); },
  'geld:terug': () => { const t = pick([500, 1000, 1000, 2000]), b = t - 100 * rkTot(1, t / 100 - 2) - 5 * rkTot(1, 19), r = Math.ceil(b / 100) * 100; return rkS(`${rkEuro(t)} − ${rkEuro(b)}`, t - b, vt`${rkEuroZeg(t)} min ${rkEuroZeg(b)}`, [-100, 100, -10, 10, -50, 50], [rkLijn([rkEuro(b), rkEuro(r), rkEuro(t)], ['+ ' + rkCent(r - b), '+ ' + rkEuro(t - r)], false, true), vt('Spring eerst naar een hele euro. Tel de sprongen op.')], rkEuro); },
  'geld:keer': () => { const n = rkTot(3, 6), a = 100 * rkTot(1, 4) + pick([10, 20, 25, 50, 75]); return rkS(`${n} × ${rkEuro(a)}`, n * a, vt`${n} keer ${rkEuroZeg(a)}`, [-100, 100, -50, 50, -25, 25], [rkRegel(vt`${n} × ${rkEuro(a - a % 100)}<br>${n} × ${a % 100} cent`), vt('Doe eerst de euro’s, dan de centen. Tel ze samen op.')], rkEuro); },
  'schat:geld': () => { const n = rkTot(3, 8), e = rkTot(2, 9), a = 100 * e - pick([1, 2, 5]); return rkS(`${n} × ${rkEuro(a)}`, n * e * 100, vt`Hoeveel is ${n} keer ${rkEuroZeg(a)} ongeveer?`, [-n * 100, n * 100, -2 * n * 100, 2 * n * 100], [rkRegel(`${n} × ${rkEuro(100 * e)}`), vt`${rkEuro(a)} is bijna ${rkEuro(100 * e)}.`], rkEuro, '≈'); },
  'maat:klein': () => { const u = rkStap(2, 9); if (u) return u; const M = pick(rkMaten()), n = 1, v = 10 * rkTot(1, 8) + rkTot(1, 9), m = rkMaat(v, n, M); m.off = M[2] === 100 ? [-100, 100, -90, -10, 10, 90, 9 * m.a] : [-1000, 1000, -900, 900, -100, 100, -9 * m.a / 10]; return m; },
  'maat:groot': () => { const u = rkStap(4, 12); if (u) return u; const M = pick(rkMaten()), v = 100 * rkTot(1, 6) + pick([25, 40, 75, 35, 60, 5]), m = rkMaat(v, 2, M); m.off = M[2] === 100 ? [-100, 100, -90, -10, 10, 90] : [-1000, 1000, -900, 900, -100, 100, -9 * m.a / 10]; return m; },
  'maat:samen': () => { const M = rkMaten()[0], a = 100 * rkTot(1, 4) + 5 * rkTot(3, 17), b = 5 * rkTot(3, 16); return rkS(`${rkKomma(a, 2)} m + ${b} cm`, a + b, vt`${rkKomma(a, 2)} ${M[3][1]} plus ${b} ${M[4][1]}`, [-100, 100, -10, 10, -b, 50], [rkRegel(`${a} cm + ${b} cm`), vt`Maak alles gelijk: ${rkKomma(a, 2)} ${M[3][1]} is ${a} ${M[4][1]}.`], x => x + ' cm'); },
  'volgorde:plus': () => { const a = rkTot(3, 20), b = rkTot(2, 9), c = rkTot(3, 9); return rkS(`${a} + ${b} × ${c}`, a + b * c, vt`${a} plus ${b} keer ${c}`, [a * (c - 1), -b, b, -c, c, 10], [rkRegel(`${a} + <mark>${b} × ${c}</mark>`), vt('Eerst keer, daarna plus.')]); },
  'volgorde:min': () => { const b = rkTot(2, 8), c = rkTot(3, 8), a = b * c + rkTot(5, 30); return rkS(`${a} − ${b} × ${c}`, a - b * c, vt`${a} min ${b} keer ${c}`, [-b, b, -c, c, -10, 10, (a - b) * c - a + b * c], [rkRegel(`${a} − <mark>${b} × ${c}</mark>`), vt('Eerst keer, daarna min.')]); },
  'volgorde:haakjes': () => { const p = rnd(2), b = rkTot(2, 7), a = p ? rkTot(2, 9) : b + rkTot(2, 8), c = rkTot(3, 9), h = p ? a + b : a - b, g = p ? a + b * c : a * c - b; return rkS(`(${a} ${p ? '+' : '−'} ${b}) × ${c}`, h * c, vt`${a} ${p ? vt('plus') : vt('min')} ${b}, en dat keer ${c}`, [g - h * c, -c, c, -10, 10], [rkRegel(`<mark>(${a} ${p ? '+' : '−'} ${b})</mark> × ${c}`), vt('Eerst wat tussen de haakjes staat.')]); },
  'volgorde:delen': () => { const c = rkTot(2, 9), q = rkTot(2, 9), a = q + rkTot(4, 25); return rkS(`${a} − ${c * q} : ${c}`, a - q, vt`${a} min, ${c * q} gedeeld door ${c}`, [-c, c, -10, 10, -2, 2, -1, 1], [rkRegel(`${a} − <mark>${c * q} : ${c}</mark>`), vt('Eerst delen, daarna min.')]); },
  'volgorde:twee': () => { const a = rkTot(3, 9), b = rkTot(3, 9), c = rkTot(3, 9), d = rkTot(3, 9); return rkS(`${a} × ${b} + ${c} × ${d}`, a * b + c * d, vt`${a} keer ${b}, plus ${c} keer ${d}`, [-a, a, -d, d, -10, 10], [rkRegel(`<mark>${a} × ${b}</mark> + <mark>${c} × ${d}</mark>`), vt('Eerst twee keer een keersom. Tel daarna de antwoorden op.')]); },
  'komma:keer10': () => { const n = rnd(2) ? 10 : 100, v = 100 * rkTot(1, 9) + rkTot(11, 98); return rkS(`${rkKomma(v, 2)} × ${n}`, v * n, vt`${rkKomma(v, 2)} keer ${n}`, [9 * v * n, -9 * v * n / 10, 99 * v * n], [rkRegel(`${rkKomma(v, 2)} → ${n === 10 ? vt('één plek') : vt('twee plekken')}`), n === 10 ? vt('Keer 10: de komma gaat één plek naar rechts.') : vt('Keer 100: de komma gaat twee plekken naar rechts.')], x => rkKomma(x, 2)); },
  'komma:deel10': () => { const n = rnd(2) ? 10 : 100, v = rkTot(11, 98) * (rnd(2) ? 10 : 1); return rkS(`${v} : ${n}`, v * 1000 / n, vt`${v} gedeeld door ${n}`, [9000 * v / n, -900 * v / n, 99000 * v / n], [rkRegel(`${v} → ${n === 10 ? vt('één plek') : vt('twee plekken')}`), n === 10 ? vt('Delen door 10: het getal wordt 10 keer zo klein. De komma gaat één plek naar links.') : vt('Delen door 100: het getal wordt 100 keer zo klein. De komma gaat twee plekken naar links.')], x => rkKomma(x, 3)); },
  'komma:plus': () => { const a = 10 * (10 * rkTot(1, 8) + rkTot(4, 9)), b = 100 * rnd(4) + 10 * rkTot(6, 9) + rkTot(1, 9); return rkS(`${rkKomma(a, 2)} + ${rkKomma(b, 2)}`, a + b, vt`${rkKomma(a, 2)} plus ${rkKomma(b, 2)}`, [-100, 100, -10, 10, -(a % 100) * 9 / 10], [rkRegel(`${rkKomma(a, 2)}0 + ${rkKomma(b, 2)}`), vt`Maak ze even lang: ${rkKomma(a, 2)} is ook ${rkKomma(a, 2)}0. Zet de komma’s onder elkaar.`], x => rkKomma(x, 2)); },
  'komma:min': () => { const h = rkTot(3, 9), b = 100 * rkTot(1, h - 2) + 10 * rkTot(1, 9) + rkTot(1, 9), r = Math.ceil(b / 100) * 100; return rkS(`${h} − ${rkKomma(b, 2)}`, 100 * h - b, vt`${h} min ${rkKomma(b, 2)}`, [-100, 100, -10, 10, -90, 90], [rkLijn([rkKomma(b, 2), r / 100, h], ['+ ' + rkKomma(r - b, 2), '+ ' + (h - r / 100)], false, true), vt('Spring eerst naar een heel getal. Tel de sprongen op.')], x => rkKomma(x, 2)); },
  'komma:keer': () => { const n = rkTot(3, 9), v = pick([15, 25, 35, 45, 12, 60, 75, 8]); return rkS(`${n} × ${rkKomma(v, 2)}`, n * v, vt`${n} keer ${rkKomma(v, 2)}`, [9 * n * v, -v, v, -10, 10], [rkRegel(`${n} × ${v} = ${n * v}`), vt`Reken eerst zonder komma. ${rkKomma(v, 2)} is ${v} honderdsten, dus het antwoord ook.`], x => rkKomma(x, 2)); },
  'procent:los': () => { const p = pick([50, 25, 10, 20]), b = RKPROC[p][1] * rkTot(3, 12) * (p === 50 ? 2 : 1); return rkS(vt`${p}% van ${b}`, b / RKPROC[p][1], vt`${p} procent van ${b}`, [-5, -2, -1, 1, 2, 5], [rkRegel(`${b} : ${RKPROC[p][1]}`), vt`${p} procent is ${RKPROC[p][0]}. Deel door ${RKPROC[p][1]}.`]); },
  'procent:splits': () => { const [p, q, n] = pick([[30, 10, 3], [15, 10, 0], [75, 25, 3], [40, 10, 4], [60, 10, 6], [5, 10, .5]]), b = 20 * rkTot(2, 15), x = b * q / 100; return rkS(vt`${p}% van ${b}`, p * b / 100, vt`${p} procent van ${b}`, [-x, x, 2 * x, -10, 10, -5, 5, -2, 2], [rkRegel(p === 15 ? `10% is ${x}<br>5% is ${x / 2}` : p === 5 ? `10% is ${x}` : vt`${q}% is ${x}`), p === 15 ? vt('Splits 15 procent in 10 en 5 procent.') : p === 5 ? vt('Neem eerst 10 procent. 5 procent is de helft daarvan.') : vt`Neem eerst ${q} procent. ${p} procent is ${n} keer zo veel.`]); },
  'schat:keer': () => { const a = 10 * rkTot(2, 6), b = 10 * rkTot(2, 6), x = a + pick([-1, 1]), y = b + pick([-1, 1]); return rkS(`${x} × ${y}`, a * b, vt`Hoeveel is ${x} keer ${y} ongeveer?`, [-10 * a, 10 * a, -10 * b, 10 * b, 9 * a * b, -9 * a * b / 10], [rkRegel(`${a} × ${b}`), vt`${x} ligt vlak bij ${a}, en ${y} vlak bij ${b}.`], null, '≈'); }
};
// Eén sprong over het tiental of het honderdtal, in tweeën: 460 + 70 is eerst 40 erbij, dan 30
function rkS2(a, b, min) {
  const s = b % 10 ? 10 : 100, e = min ? a % s : s - a % s, r = b - e, m = min ? a - e : a + e, k = min ? '− ' : '+ ';
  return rkS(`${a} ${min ? '−' : '+'} ${b}`, min ? a - b : a + b, `${a} ${min ? vt('min') : vt('plus')} ${b}`, s === 10 ? [-10, 10, -1, 1, -2, 2, -100, 100] : rkHon, [rkLijn([a, m, 0], [k + e, k + r], min), min ? vt`Spring eerst naar ${m}, dan nog ${r} terug.` : vt`Spring eerst naar ${m}, dan nog ${r} verder.`]);
}
const RKMIX = { 3: 'plus100:tien plus100:splits plus100:splits plus100:handig min100:splits min100:splits min100:handig min100:vol', 4: 'plus1000:honderd plus1000:tien plus1000:los plus1000:rustig min1000:tien min1000:los schat1000:plus keer:tien', 5: 'plus1000:splits plus1000:splits min1000:splits min1000:splits plus1000:handig min1000:handig min1000:vol keer:splits',
  6: 'geld:plus geld:plus geld:terug geld:keer schat:geld maat:klein maat:klein keer:groot', 7: 'volgorde:plus volgorde:min volgorde:haakjes volgorde:delen komma:keer10 komma:deel10 procent:los schat:keer', 8: 'komma:plus komma:min komma:keer volgorde:twee volgorde:haakjes procent:splits maat:groot maat:samen' };
function rkVraag(k) {
  const s = RK[k](), T = s.toon || (v => v); let hulp = false;
  return { a: s.a, off: s.off, min: 1, leer: ['add', k], soort: k, html: v => `${somT(s.t)} ${s.is} <em>${typeof v === 'number' || /^maat/.test(k) ? T(v) : v}</em>`, say: s.is === '≈' ? s.z : s.wat ? vt`Hoeveel ${s.wat} is ${s.z}?` : vt`Hoeveel is ${s.z}?`,
    na: c => c.querySelectorAll('.ans').forEach(b => { const v = +b.textContent; if (v === s.a) b.dataset.goed = 1; b.textContent = T(v); }),
    fout: (c, r) => { if (hulp) return; hulp = true; const h = el('div', 'rrek rk', s.h[0] + `<p>${s.h[1]}</p>`); c.insertBefore(h, r); zeg(vt`Bijna! ${s.h[1]}`); }, hulp: s.h };
}
// Wat een kind nog lastig vindt, komt wat vaker terug zodra de app dat bijhoudt (leren.js)
function rekenen(api) { const l = shuf(RKMIX[api.lvl].split(' ')), rij = typeof leerWissel === 'function' ? leerWissel('add', l, 1) : l; api.stage.rij = rij; return quiz(api, 8, q => Object.assign(rkVraag(rij[q]), { rij: [rij, q] })); }
