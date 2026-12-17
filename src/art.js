// ---------- Tekeningen: alles zelf getekend als SVG ----------
const K = '#173b42';
const eye = (x, y, r) => `<circle class="k" cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="k" cx="${x + r * .12}" cy="${y + r * .1}" r="${r * .58}" fill="${K}"/><circle class="k" cx="${x + r * .35}" cy="${y - r * .2}" r="${r * .2}" fill="#fff"/>`;
const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c || K}" stroke-width="${w || 4}" stroke-linecap="round" stroke-linejoin="round"/>`;
const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const E = (x, y, a, b, f, t) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${t ? ` transform="rotate(${t} ${x} ${y})"` : ''}/>`;
const R = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${f}"/>`;
const svg = (inner, w, h, cls) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}>${inner}</svg>`;
const starPath = (cx, cy, R1, R2) => { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? R2 : R1, a = Math.PI * i / 5 - Math.PI / 2; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return d + 'Z'; };

// Wiebels: peervormige bosbewoners (200 x 240)
const KIND = [
  { n: 'Mos', c: '#6cab3f', l: '#b9dc7e' },
  { n: 'Pruim', c: '#9a4f9c', l: '#dba6d6' },
  { n: 'Honing', c: '#f2b134', l: '#ffe08f' },
  { n: 'Koraal', c: '#f0704f', l: '#ffbda0' },
  { n: 'Mist', c: '#4a9fbe', l: '#aee0ec' }
];
const HAT = {
  kroon: P('M62 66 L56 22 L80 42 L100 12 L120 42 L144 22 L138 66 Z', '#ffd24a') + C(100, 48, 6, '#c2386b') + C(76, 52, 4, '#4a9fbe') + C(124, 52, 4, '#4a9fbe'),
  muts: P('M54 72 Q56 18 100 16 Q144 18 146 72 Z', '#c2386b') + R(48, 62, 104, 18, '#fff1d0', 9) + C(100, 14, 13, '#fff1d0'),
  strik: P('M100 46 L62 24 Q52 46 62 68 Z', '#ff8fb3') + P('M100 46 L138 24 Q148 46 138 68 Z', '#ff8fb3') + C(100, 46, 11, '#c2386b'),
  bloemen: [58, 79, 100, 121, 142].map((x, i) => { const y = 66 - Math.sin(i / 4 * Math.PI) * 20, f = ['#ff8fb3', '#ffd24a', '#fff', '#ffd24a', '#ff8fb3'][i]; return [0, 1, 2, 3, 4].map(k => C(+(x + 8 * Math.cos(k * 1.257)).toFixed(1), +(y + 8 * Math.sin(k * 1.257)).toFixed(1), 6.5, f)).join('') + C(x, y, 5, '#f0704f'); }).join(''),
  punthoed: P('M60 70 Q92 40 112 2 Q120 44 142 70 Z', '#4b4a9c') + E(100, 70, 62, 11, '#37367d') + P(starPath(104, 46, 11, 5), '#ffd24a')
};
const FACE = {
  bril: `<circle cx="78" cy="105" r="20" fill="none" stroke="#c2386b" stroke-width="6"/><circle cx="122" cy="105" r="20" fill="none" stroke="#c2386b" stroke-width="6"/>` + line('M98 103 h4', 6, '#c2386b'),
  ster: P(starPath(77, 106, 27, 14), '#ffd24a') + P(starPath(123, 106, 27, 14), '#ffd24a') + eye(79, 106, 9) + eye(121, 106, 9),
  snor: P('M100 124 Q84 114 66 130 Q84 142 100 130 Q116 142 134 130 Q116 114 100 124Z', '#5b3a29'),
  sproet: [[60, 120], [66, 127], [56, 129], [140, 120], [134, 127], [144, 129]].map(p => C(p[0], p[1], 3, '#8a3f25')).join('')
};
const NECK = {
  sjaal: P('M46 142 Q100 168 154 142 L158 158 Q100 186 42 158Z', '#e6483d') + P('M124 164 L142 160 L150 206 L130 208Z', '#e6483d') + line('M130 190 L148 187', 5, '#ffe08f'),
  das: P('M100 154 L70 140 L70 168Z', '#37367d') + P('M100 154 L130 140 L130 168Z', '#37367d') + C(100, 154, 7, '#ffd24a'),
  ketting: [0, 1, 2, 3, 4, 5, 6].map(i => C(52 + i * 16, +(146 + Math.sin(i / 6 * Math.PI) * 18).toFixed(1), 7.5, ['#ffd24a', '#4a9fbe', '#ff8fb3'][i % 3])).join(''),
  tutu: P('M34 172 Q100 152 166 172 L190 206 Q178 214 168 204 Q156 216 144 206 Q132 218 120 207 Q110 218 100 207 Q90 218 80 207 Q68 218 56 206 Q44 216 32 204 Q22 214 10 206Z', '#ff9cc0')
};
const HAND = {
  ballon: line('M170 138 Q186 100 176 68', 3) + E(176, 38, 24, 30, '#f0704f') + P('M170 70 L182 70 L176 62Z', '#f0704f'),
  staf: line('M168 152 L184 96', 7, '#8a5a35') + P(starPath(187, 84, 20, 9), '#ffd24a'),
  bloem: line('M170 152 Q182 124 178 98', 5, '#4c8a2e') + [0, 1, 2, 3, 4].map(k => C(+(178 + 12 * Math.cos(k * 1.257)).toFixed(1), +(86 + 12 * Math.sin(k * 1.257)).toFixed(1), 9, '#fff')).join('') + C(178, 86, 8, '#ffd24a'),
  ijsje: P('M162 116 L188 116 L175 158Z', '#e0a35a') + C(175, 104, 16, '#ff9cc0') + C(175, 88, 11, '#fff1d0')
};
const tuft = (k, c, l) => [
  P('M100 58 Q66 44 70 12 Q100 18 100 58Z', '#3f7d2c') + P('M100 58 Q104 14 140 18 Q138 52 100 58Z', '#8bc34a'),
  line('M72 70 Q50 58 54 36 Q60 24 70 34', 12, l) + line('M128 70 Q150 58 146 36 Q140 24 130 34', 12, l),
  C(62, 62, 22, c) + C(62, 62, 11, l) + C(138, 62, 22, c) + C(138, 62, 11, l),
  E(46, 92, 15, 42, c, 24) + E(154, 92, 15, 42, c, -24),
  P('M42 76 Q52 16 100 14 Q148 16 158 76 Q100 92 42 76Z', '#e6e0f5') + C(78, 44, 8, c) + C(112, 34, 10, c) + C(132, 58, 7, c)
][k];
function wiebel(k, o) {
  o = o || {}; const q = KIND[k], b = tuft(k, q.c, q.l);
  const cap = k === 4;
  return (cap ? '' : b) + E(72, 217, 22, 12, q.c) + E(128, 217, 22, 12, q.c)
    + E(34, 158, 11, 24, q.c, 24) + E(166, 158, 11, 24, q.c, -24)
    + P('M100 50 C145 50 155 95 165 140 C178 195 145 215 100 215 C55 215 22 195 35 140 C45 95 55 50 100 50Z', q.c)
    + E(100, 178, 42, 27, q.l) + line('M76 170 Q100 180 124 170', 4, q.c) + line('M74 184 Q100 194 126 184', 4, q.c)
    + eye(78, 105, 14) + eye(122, 105, 14) + E(62, 126, 8, 5, '#ff9c8a') + E(138, 126, 8, 5, '#ff9c8a')
    + (o.zing ? E(100, 134, 10, 12, K) : line('M88 128 Q100 142 112 128', 5))
    + (cap ? b : '')
    + (NECK[o.neck] || '') + (FACE[o.face] || '') + (HAT[o.hat] || '') + (HAND[o.hand] || '');
}
const wSvg = (k, o, cls) => svg(wiebel(k, o), 200, 240, cls);

// Plaatjes (100 x 100)
const petals = (x, y, d, r, n, f) => { let s = ''; for (let i = 0; i < n; i++) s += C(+(x + d * Math.cos(i * 6.283 / n)).toFixed(1), +(y + d * Math.sin(i * 6.283 / n)).toFixed(1), r, f); return s; };
const PIC = {
  vis: P('M66 50 L92 28 L92 72Z', '#f0704f') + E(44, 50, 34, 23, '#f7a13d') + P('M36 28 Q48 10 60 30Z', '#f0704f') + line('M42 34 Q52 50 42 66', 4, '#f0704f') + eye(26, 45, 6),
  zon: [0, 45, 90, 135].map(a => `<rect x="46" y="6" width="8" height="88" rx="4" fill="#f7a13d" transform="rotate(${a} 50 50)"/>`).join('') + C(50, 50, 27, '#ffd24a') + eye(41, 47, 4.5) + eye(59, 47, 4.5) + line('M42 58 Q50 65 58 58', 3),
  bal: C(50, 50, 38, '#4a9fbe') + P('M50 12 Q22 50 50 88 Q78 50 50 12Z', '#fff1d0') + P('M50 12 Q40 50 50 88 Q60 50 50 12Z', '#e6483d'),
  ijs: P('M30 48 L70 48 L50 94Z', '#e0a35a') + line('M38 56 L56 80 M62 56 L44 80', 2, '#a86b2c') + C(38, 38, 17, '#ff9cc0') + C(62, 38, 17, '#b9dc7e') + C(50, 22, 15, '#fff1d0'),
  sok: P('M34 10 L64 10 L64 52 L84 70 Q92 88 72 90 L50 88 Q34 80 34 62Z', '#9a4f9c') + R(32, 8, 34, 14, '#ffd24a', 4) + P('M84 70 Q92 88 72 90 L64 89 Q66 72 78 65Z', '#ffd24a') + line('M36 36 H62 M36 48 H62', 5, '#dba6d6'),
  pet: P('M16 62 Q16 24 50 24 Q78 24 80 62Z', '#e6483d') + P('M44 62 L80 62 Q96 62 96 72 Q70 76 44 70Z', '#37367d') + C(50, 23, 5, '#ffd24a') + line('M50 26 Q40 42 42 60', 3, '#a82a22'),
  bus: R(8, 24, 84, 50, '#f2b134', 10) + R(16, 32, 18, 18, '#d6f1f7', 3) + R(40, 32, 18, 18, '#d6f1f7', 3) + R(64, 32, 20, 18, '#d6f1f7', 3) + R(8, 56, 84, 7, '#e6483d') + C(28, 75, 11, K) + C(72, 75, 11, K) + C(28, 75, 4.5, '#fff') + C(72, 75, 4.5, '#fff'),
  maan: P('M64 10 A42 42 0 1 0 90 66 A34 34 0 0 1 64 10Z', '#ffe08f') + C(34, 44, 6, '#f2c14e') + C(44, 70, 8, '#f2c14e'),
  ster: P(starPath(50, 52, 44, 21), '#ffd24a') + eye(42, 50, 4.5) + eye(58, 50, 4.5) + line('M43 61 Q50 67 57 61', 3),
  boom: R(43, 56, 14, 38, '#8a5a35', 4) + C(32, 48, 20, '#4c8a2e') + C(68, 48, 20, '#4c8a2e') + C(50, 30, 24, '#6cab3f') + C(42, 34, 4, '#e6483d') + C(62, 48, 4, '#e6483d') + C(30, 52, 4, '#e6483d'),
  huis: R(20, 46, 60, 46, '#fff1d0') + P('M10 50 L50 12 L90 50Z', '#e6483d') + R(42, 64, 16, 28, '#4a9fbe', 2) + R(26, 56, 12, 12, '#ffd24a', 2) + R(62, 56, 12, 12, '#ffd24a', 2) + C(54, 79, 2, '#fff'),
  boot: R(47, 8, 5, 58, '#8a5a35') + P('M54 12 L86 58 L54 58Z', '#fff1d0') + P('M45 22 L18 58 L45 58Z', '#ff9cc0') + P('M8 64 L92 64 L76 88 L24 88Z', '#c2386b'),
  slak: P('M8 84 Q6 58 20 56 Q32 56 32 72 L86 74 Q96 78 94 86 Z', '#b9dc7e') + C(60, 52, 28, '#f0704f') + line('M60 52 Q66 44 72 52 Q72 66 58 66 Q42 62 46 48 Q52 34 70 38', 5, '#8a3f25') + line('M16 58 L12 42 M24 57 L28 42', 4, '#6cab3f') + eye(12, 40, 5) + eye(29, 40, 5),
  blad: P('M50 92 Q6 60 22 22 Q34 24 50 6 Q66 24 78 22 Q94 60 50 92Z', '#6cab3f') + line('M50 22 V96 M50 48 L34 36 M50 48 L66 36 M50 68 L34 56 M50 68 L66 56', 4, '#3f7d2c'),
  peer: P('M50 18 Q66 20 64 42 Q84 58 76 78 Q68 94 50 94 Q32 94 24 78 Q16 58 36 42 Q34 20 50 18Z', '#c5d94b') + line('M50 20 Q50 10 56 5', 5, '#8a5a35') + P('M54 14 Q70 2 82 14 Q68 24 54 14Z', '#4c8a2e'),
  appel: P('M50 28 Q72 14 86 36 Q92 70 66 92 Q56 96 50 90 Q44 96 34 92 Q8 70 14 36 Q28 14 50 28Z', '#e6483d') + line('M50 28 Q48 14 54 6', 5, '#8a5a35') + P('M54 18 Q66 4 80 12 Q70 26 54 18Z', '#6cab3f') + E(28, 44, 5, 10, '#ff9c8a', 20),
  bloem: line('M50 50 V96', 6, '#4c8a2e') + P('M50 84 Q30 82 26 64 Q46 64 50 84Z', '#6cab3f') + P('M50 84 Q70 82 74 64 Q54 64 50 84Z', '#6cab3f') + petals(50, 36, 19, 13, 6, '#ff8fb3') + C(50, 36, 12, '#ffd24a'),
  vlinder: E(30, 36, 22, 24, '#9a4f9c', -20) + E(70, 36, 22, 24, '#9a4f9c', 20) + E(34, 70, 16, 18, '#f2b134', 20) + E(66, 70, 16, 18, '#f2b134', -20) + C(28, 34, 8, '#ff8fb3') + C(72, 34, 8, '#ff8fb3') + E(50, 54, 6, 28, K) + line('M48 28 Q42 12 34 12 M52 28 Q58 12 66 12', 3),
  paddenstoel: P('M36 52 L64 52 Q60 72 70 92 L30 92 Q40 72 36 52Z', '#fff1d0') + P('M8 56 Q12 12 50 10 Q88 12 92 56 Q50 66 8 56Z', '#e6483d') + C(32, 36, 7, '#fff') + C(56, 26, 8, '#fff') + C(74, 44, 6, '#fff'),
  ballon: line('M50 72 Q42 82 52 96', 3) + E(50, 38, 28, 33, '#4a9fbe') + P('M43 76 L57 76 L50 68Z', '#4a9fbe') + E(40, 26, 5, 10, '#d6f1f7', 24),
  regenboog: [['#e6483d', 42], ['#f7a13d', 35], ['#ffd24a', 28], ['#6cab3f', 21], ['#4a9fbe', 14]].map(a => P(`M${50 - a[1]} 72 A${a[1]} ${a[1]} 0 0 1 ${50 + a[1]} 72Z`, a[0])).join('') + P('M43 72 A7 7 0 0 1 57 72Z', '#fff1d0') + E(16, 74, 14, 10, '#fff') + E(84, 74, 14, 10, '#fff'),
  wortel: P('M30 30 Q50 20 70 30 Q68 66 50 96 Q32 66 30 30Z', '#f58a2e') + P('M50 30 Q28 22 32 4 Q50 10 50 30Z', '#4c8a2e') + P('M50 30 Q72 22 68 4 Q50 10 50 30Z', '#6cab3f') + line('M36 44 H48 M64 56 H54 M42 68 H50', 3, '#c2611a')
};
const pSvg = (n, cls) => svg(PIC[n], 100, 100, cls);
const at = (g, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;

// Grote platen (600 x 400): voor de puzzel en de kleurplaat
const SCENE = [
  () => R(0, 0, 600, 400, '#bfe8ee') + at(PIC.zon, 470, 14, 1.05) + E(130, 70, 60, 22, '#fff') + E(170, 56, 38, 22, '#fff') + P('M0 250 Q150 170 320 240 Q460 190 600 250 V400 H0Z', '#8bc34a') + at(PIC.huis, 330, 120, 1.5) + at(PIC.boom, 10, 110, 1.9) + P('M0 320 Q300 260 600 320 V400 H0Z', '#4c8a2e') + at(PIC.paddenstoel, 470, 230, 1.3) + at(wiebel(0, { neck: 'sjaal' }), 190, 190, .85),
  () => R(0, 0, 600, 400, '#ffe3b3') + C(100, 90, 46, '#f0704f') + P('M0 190 Q75 160 150 190 T300 190 T450 190 T600 190 V400 H0Z', '#4a9fbe') + at(PIC.boot, 300, 10, 2.2) + P('M0 270 Q75 240 150 270 T300 270 T450 270 T600 270 V400 H0Z', '#2d7d9c') + at(PIC.vis, 70, 290, 1) + at(PIC.vis, 430, 280, 1.15) + at(wiebel(3, { hat: 'muts' }), 170, 60, .72) + C(250, 350, 10, '#d6f1f7') + C(278, 322, 7, '#d6f1f7') + C(300, 360, 13, '#d6f1f7'),
  () => R(0, 0, 600, 400, '#2c3570') + at(PIC.maan, 40, 20, 1.3) + at(PIC.ster, 230, 24, .6) + at(PIC.ster, 500, 40, .75) + at(PIC.ster, 360, 70, .4) + P('M0 290 Q160 220 330 290 Q470 240 600 290 V400 H0Z', '#3f7d6c') + P('M390 360 L470 190 L550 360Z', '#f0704f') + P('M450 360 L470 270 L490 360Z', '#ffe08f') + P('M0 350 Q300 320 600 350 V400 H0Z', '#24544a') + at(wiebel(4, {}), 90, 160, .85) + at(wiebel(2, {}), 240, 190, .74),
  () => R(0, 0, 600, 400, '#d9f2c7') + at(PIC.regenboog, 130, -40, 3.3) + P('M0 230 Q300 180 600 230 V400 H0Z', '#8bc34a') + at(PIC.bloem, 30, 180, 1.6) + at(PIC.bloem, 480, 190, 1.4) + at(PIC.vlinder, 440, 40, 1.1) + at(PIC.vlinder, 40, 60, .8) + at(PIC.slak, 330, 270, 1.2) + at(wiebel(1, { hat: 'bloemen' }), 190, 150, .95)
];

// Fijne kleurplaat voor oudere kinderen
const MANDALA = () => { const ring = (n, r, a, b, o) => { let t = ''; for (let i = 0; i < n; i++) t += `<ellipse cx="300" cy="${200 - r}" rx="${a}" ry="${b}" fill="#fff" transform="rotate(${(i + (o || 0)) * 360 / n} 300 200)"/>`; return t; };
  return R(0, 0, 600, 400, '#fff') + [[70, 70], [530, 70], [70, 330], [530, 330]].map(p => C(p[0], p[1], 52, '#fff') + petals(p[0], p[1], 27, 14, 8, '#fff') + C(p[0], p[1], 17, '#fff')).join('') + C(300, 200, 192, '#fff') + ring(24, 168, 15, 20) + C(300, 200, 150, '#fff') + ring(16, 118, 19, 31) + ring(16, 118, 8, 16) + C(300, 200, 92, '#fff') + ring(12, 70, 15, 22, .5) + ring(12, 70, 6, 10, .5) + P(starPath(300, 200, 52, 32), '#fff') + ring(8, 22, 7, 13) + C(300, 200, 11, '#fff'); };
