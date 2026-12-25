// Checks of the rules of Go and of its opponent (src/go-regels.js), without a browser. Usage: node tests/go.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../src/go-regels.js', import.meta.url), 'utf8');
const { goBegin, goBuren, goGroep, goZet, goPas, goOog, goTel, goSnel, goDenk, GOL, goWiebel, goDood, goPeil } = new Function('range', src + ';return {goBegin,goBuren,goGroep,goZet,goPas,goOog,goTel,goSnel,goDenk,GOL,goWiebel,goDood,goPeil}')(n => Array.from({ length: n }, (_, i) => i));
let bad = 0; const check = (name, ok, extra) => { console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : JSON.stringify(extra)); if (!ok) bad++; };
let r = 20191; const rnd = n => { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) % n; };
const bord = (rows, beurt) => { const g = rows.join(''); return Object.assign(goBegin(rows.length), { g, beurt: beurt || 1, oud: [g] }); }, af = w => { while (!w.stap(1e6)); return w; };

// ---------- The rules ----------
let s = bord(['.x...', 'xo...', '.x...', '.....', '.....']), q = goZet(s, 7);
check('a stone without liberties is taken', q.g === '.x...x.x...x............'.padEnd(25, '.') && q.weg.join() === '6' && q.pak[1] === 1 && q.beurt === 2, q);
check('a taken point can be played by black', !goZet(goPas(q), 6).fout);
s = bord(['.oo..', 'oxxo.', '.oxo.', '..o..', '.....'], 2);
check('a whole group shares its liberties', goGroep(5, s.g, 6).st.length === 3 && goGroep(5, s.g, 6).vrij.length === 0);
s = bord(['.o...', 'o....', '.....', '.....', '.....']); check('no suicide', goZet(s, 0).fout === 'vrij', goZet(s, 0));
check('two empty points next to each other are no suicide', goZet(bord(['..o..', 'oo...', '.....', '.....', '.....']), 0).g[0] === 'x');
s = bord(['.ox..', 'ox...', 'x....', '.....', '.....']); q = goZet(s, 0); check('filling the last liberty is allowed when it takes something', !q.fout && q.weg.length === 2 && q.g[0] === 'x' && goGroep(5, q.g, 0).vrij.length === 2, q);
check('no stone on a stone', goZet(s, 1).fout === 'bezet');
s = bord(['.xo..', 'xo.o.', '.xo..', '.....', '.....']); q = goZet(s, 7);
check('ko: not taken back at once', q.weg.join() === '6' && goZet(q, 6).fout === 'ko', q); q = goZet(goZet(q, 24), 20); check('ko: allowed after a move somewhere else', goZet(q, 6).weg.join() === '7');
{ // Whole-board repetition with random play: no board ever comes back
  let twice = 0, k = 0; for (let g = 0; g < 60; g++) { let t = goBegin(4), seen = new Set([t.g]); for (let m = 0; m < 150; m++) { const l = [...t.g].map((c, i) => i).filter(i => !goZet(t, i).fout); if (!l.length) { t = goPas(t); if (t.pas > 1) break; continue; } t = goZet(t, l[rnd(l.length)]); k++; if (seen.has(t.g)) twice++; seen.add(t.g); } } check(`no board comes back in ${k} moves on 4 by 4`, twice === 0 && k > 3000, [twice, k]); }
{ // The fast engine of the search follows the same rules
  const bug = []; for (let g = 0; g < 80 && !bug.length; g++) { const n = [5, 7, 9][g % 3]; let t = goBegin(n); const f = goSnel(n); for (let m = 0; m < n * n * 2; m++) { const l = [...t.g].map((c, i) => i).filter(i => !goZet(t, i).fout); if (!l.length) break; const w = goDenk(t, { sim: 1, zaad: g + 1 }); af(w); const z = w.zetten().map(v => v.i).filter(i => i >= 0); if (z.some(i => goZet(t, i).fout)) { bug.push([n, t.g, z]); break; } t = goZet(t, l[rnd(l.length)]); } } check('the search only looks at legal moves', !bug.length, bug); }

// ---------- Counting ----------
let t = goTel(5, '.xo...xo..xxo..oooo......', []); check('area: stones and the points they surround', t.zwart === 6 && t.wit === 19 && t.niemand === 0, t);
t = goTel(5, '.xo...xo..xxo..oo.o..x...', [21]); check('dead stones become area of the other', t.zwart === 6 && t.wit === 19, t);
t = goTel(3, 'x.o......'.replace('......', 'x.ox.o'), []); check('points between both colours belong to nobody', t.zwart === 3 && t.wit === 3 && t.niemand === 3, t);
const dood = s => { const p = af(goPeil(s)); return goDood(s, p.van()).sort((a, b) => a - b).join(); };
const vast = [['one eye is dead', ['.ox....', 'oox....', 'xxxxxxx', 'ooooooo', '.......', '.......', '.......'], '1,7,8'],
  ['two eyes live', ['.o.ox..', 'ooooxxx', 'xxxx...', '.......', 'xxxxxxx', 'ooooooo', '.......'], ''],
  ['a lost stone is seen', ['.x..o..', '.xo.o..', '.xoo.o.', '.xxooo.', '..xxxoo', 'x...xxo', '.x.o..x'], '45'],
  ['a lonely stone in the area of the other', ['...xoo.', '...xooo', '.o.xoo.', '...xooo', 'x.xxooo', 'xxxxooo', 'xxxxooo'], '15'],
  ['a group that can still make two eyes stays', ['.x..o', '.x.o.', '.xoo.', 'xxxoo', '...xo'], ''],
  ['stones in the open stay', ['.......', '.......', '..xxx..', '...o...', '...oo..', '.......', '.......'], ''],
  ['seki: both live', ['.xooxo...', '.xooxo...', '.xooxo...', '.xo.xo...', '.xoxxo...', '.xo.xo...', '.xoxxo...', '.xoxxo...', '.xoxxo...'], '']];
vast.forEach(([n, g, w]) => check(n, [1, 2].every(b => dood(bord(g, b)) === w), dood(bord(g))));

// ---------- The Wiebel ----------
const zet = (s, L, z) => af(goWiebel(s, L, z)).zet(), wieb = L => s => zet(s, L, 1 + rnd(1e9));
const wil = s => { const l = [...s.g].map((c, i) => i).filter(i => s.g[i] === '.' && !goOog(s.n, s.g, i, '.xo'[s.beurt]) && !goZet(s, i).fout); return l.length ? l[rnd(l.length)] : -1; };
s = bord(['.......', '..x....', '.xo....', '..x....', '.......', '.....o.', '.......']); check('the same seed gives the same move', zet(s, GOL[7], 5) === zet(s, GOL[7], 5));
check('it takes a stone in the taking game', [1, 2, 3].every(z => zet(s, Object.assign({}, GOL[0], { mis: 0 }), z) === 17), zet(s, GOL[0], 1));
s = bord(['.o.oxx.', 'ooooxxx', 'xxxxxx.', '.xxxxxx', 'xxxxxxx', 'x.xxxxx', 'xxxxxxx'], 2); check('it never fills its own last eye', GOL.slice(3).every((L, i) => zet(Object.assign({}, s), L, i + 1) !== 0 && zet(s, L, i + 1) !== 2));
s = bord(['xxxxxxx', 'xxxoxox', 'xooooox', 'xx.oxxx', 'xxxooox', 'xxoooxx', 'xooxxxx'], 2); check('it does not pass while a big group hangs on one point', GOL.slice(3).filter(L => L.n === 7).every((L, i) => zet(s, L, i + 1) === 23));
s = bord(['.x.xo.o', 'xxxxooo', 'xxxxooo', 'xxxxooo', 'xxxxooo', 'xxxxooo', 'xxxxooo'], 2); check('it passes when nothing is left', GOL.slice(3).filter(L => L.n === 7).every((L, i) => zet(s, L, i + 1) === -1));
const partij = (L, z, w) => { let s = goBegin(L.n), k = 0, eigen = 0; while (k++ < L.n * L.n * 3) { const wit = s.beurt === 2, i = (wit ? w : z)(s); if (i < 0) { s = goPas(s); if (s.pas > 1) break; continue; } if (wit && goOog(s.n, s.g, i, 'o')) eigen++; s = goZet(s, i); if (s.fout) return { fout: s.fout }; if (L.doel && (s.pak[1] >= L.doel || s.pak[2] >= L.doel)) return { m: s.pak[1] >= L.doel ? 1 : -1, eigen }; }
  if (L.doel) return { m: Math.sign(s.pak[1] - s.pak[2]), eigen }; const p = af(goPeil(s)), t = goTel(s.n, s.g, goDood(s, p.van())); return { m: Math.sign(t.zwart - t.wit - L.komi), eigen, uit: s.pas > 1 }; };
let ogen = 0; const reeks = (L, z, w, n) => { let p = 0; for (let i = 0; i < n; i++) { const u = partij(L, z, w); if (u.fout) { bad++; console.log('FAIL', u.fout); } ogen += u.eigen; p += (u.m + 1) / 2; } return p / n; };
const w0 = reeks(GOL[0], wil, wieb(GOL[0]), 60), w4 = reeks(GOL[4], wil, wieb(GOL[4]), 12), w7 = reeks(GOL[7], wil, wieb(GOL[7]), 6);
check(`who plays at random sometimes wins the first level (${Math.round(w0 * 100)}%), and never a high one`, w0 > .01 && w0 < .4 && w7 === 0, [w0, w4, w7]);
const w9 = reeks(GOL[9], wil, wieb(GOL[9]), 10); check(`and not the best one on a small board (${Math.round(w9 * 100)}%)`, w9 < .15, w9);
const o1 = reeks(GOL[3], wieb(GOL[6]), wieb(GOL[3]), 12), o2 = reeks(GOL[4], wieb(GOL[7]), wieb(GOL[4]), 6); check(`a higher level beats a lower one (${Math.round(o1 * 100)}% and ${Math.round(o2 * 100)}%)`, o1 > .6 && o2 > .6, [o1, o2]);
// Every level against the one an age lower, with its own strength but all on 7 by 7, so that it stays quick
const op7 = i => Object.assign({}, GOL[i], { n: 7, doel: 0, komi: 5 });
[[8, 5, 10], [10, 7, 10], [11, 8, 8]].forEach(([h, l, n]) => { const w = 1 - reeks(op7(h), wieb(op7(l)), wieb(op7(h)), n); check(`level ${h} beats level ${l} (${Math.round(w * 100)}%)`, w > .6, w); });
// A small child: takes a stone when it sees one, saves none, and otherwise plays next to another stone
const kind = s => { const l = [...s.g].map((c, i) => i).filter(i => s.g[i] === '.' && !goOog(s.n, s.g, i, '.xo'[s.beurt]) && !goZet(s, i).fout), pak = l.filter(i => goZet(s, i).weg.length), bij = l.filter(i => goBuren(s.n, i).some(j => s.g[j] !== '.')); const k = pak.length && rnd(10) < 8 ? pak : bij.length && rnd(10) < 8 ? bij : l; return k.length ? k[rnd(k.length)] : -1; };
[[0, .3], [1, .2]].forEach(([i, min]) => { const w = reeks(GOL[i], kind, wieb(GOL[i]), 80); check(`a small child can win level ${i} (${Math.round(w * 100)}%)`, w > min, w); });
// Komi: with two equal players both colours must be able to win
[[6, 20], [9, 14]].forEach(([i, n]) => { const w = reeks(GOL[i], wieb(GOL[i]), wieb(GOL[i]), n); check(`komi of level ${i} is fair (black wins ${Math.round(w * 100)}%)`, w > .15 && w < .85, w); });
{ // Black has 28 points and white 21: with 5 extra white loses, with 9 extra it wins. The search has to know that
  const kans = (komi, b) => { const w = af(goDenk(bord(['..xxoo.', '..xxooo', 'xxxxo..', 'xxxxo..', 'xxxxooo', '.xxxooo', 'xxxxooo'], b), { sim: 200, komi, zaad: 3 })); return Math.max(...w.zetten().map(v => v.w)); }, l = [kans(5, 2), kans(9, 2), kans(5, 1), kans(9, 1)];
  check('the search counts komi for white', l[0] < .5 && l[1] > .5 && l[2] > .5 && l[3] < .5, l); }
check('komi fits the board', GOL.every(L => L.doel ? !L.komi : L.komi >= 2 && L.komi <= 7));
{ // White is behind on the board and ahead with komi: after two passes of black it passes too.
  const rij = ['xxxxooo', '.xxxoo.', 'xxxxooo', '.xxxooo', 'xxxxoo.', 'xxxxooo', '.x.xooo'], z = komi => zet(Object.assign(bord(rij, 2), { pas: 1, rij: [0, 2, 0] }), Object.assign({}, GOL[6], { komi, mis: 0 }), 3), open = ['..x.o..', '..x.o..', '..x.o..', '.......', '..x.o..', '..x.o..', '..x.o..'];
  const t = goTel(7, rij.join(''), []); check('the area decides together with komi', t.zwart - t.wit > 0 && t.zwart - t.wit < 9 && z(9) === -1, [t, z(9)]);
  check('it does not pass while there is still area to divide', GOL.slice(3).filter(L => L.n === 7).every((L, i) => [1, 2, 3].every(k => zet(Object.assign(bord(open, 2), { pas: 1 }), L, i * 3 + k) !== -1))); }
check('in all these games it never filled an eye of its own', ogen === 0, ogen);
// Wie steeds past: de Wiebel stopt zodra hij voorstaat, op elk niveau, en anders na een paar keer
const passer = (s, L) => { let k = 0; while (s.pas < 2 && k < 60) { if (s.beurt === 1) { k++; s = goPas(s); } else { const i = zet(s, L, k + 3); s = i < 0 ? goPas(s) : goZet(s, i); } } const t = goTel(s.n, s.g, goDood(s, af(goPeil(s)).van())); return [k, t.zwart - t.wit - L.komi]; };
const echt = GOL.slice(3), leeg = echt.map(L => passer(goBegin(L.n), L)); check('two passes at the start end the game, and do not win it', leeg.every(u => u[0] === 2 && u[1] < 0), leeg);
const achter = ['...o...', '.x.o...', '..xo.o.', '...oo..', '.x..o..', '..xxo..', '...xo..'], kop = [1, 2, 3].map(k => passer(bord(achter), GOL[2 + k])); check('who is behind and passes sees the count after two passes', kop.every(u => u[0] <= 3 && u[1] < 0), kop);
const voorop = ['...x...', 'x..x..x', '..xxx..', 'xxxxxxx', '..x.xx.', 'xxxoooo', 'oooo.o.'], win = [3, 6, 9].map(k => passer(bord(voorop), GOL[k])); check('who is ahead gets the count too, after five passes at most', win.every(u => u[0] <= 5), win);
const ver = passer(bord(['....ooo..', '...xo.ox.', '..oxxox..', '.xox.ooo.', '.xox.o.xx', 'oxxxxxx.o', '.xooooxo.', 'oxx.oxxo.', '.o.xo....']), GOL[5]); check('who is far ahead with open points left does not lose by passing', ver[0] === 2 && ver[1] > 0, ver);
{ let u = goBegin(7); u = goPas(u); const r1 = u.rij[1]; u = goZet(u, 3); u = goPas(u); check('passes in a row are counted per player, and a move starts again', r1 === 1 && u.rij[1] === 2 && goZet(goPas(u), 5).rij[1] === 0, u.rij); }
console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
