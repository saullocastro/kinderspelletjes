// Proves that every level of Wiebelavontuur can be finished, with all three golden acorns, on every difficulty.
//   node tests/avontuur.mjs            replays the stored solutions (fast, used by GitHub Actions)
//   node tests/avontuur.mjs solve [LEVEL [DIFFICULTY]]   searches for new solutions with the real rules of the game
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const hier = path.dirname(fileURLToPath(import.meta.url)), src = f => fs.readFileSync(path.join(hier, '../src', f), 'utf8'), STORE = path.join(hier, 'avontuur.json');
const { AVONTUREN, avMaak, avStap, avKopie, avVast, AVH } = new Function(src('avontuur-regels.js') + src('avonturen.js') + ';return {AVONTUREN,avMaak,avStap,avKopie,avVast,AVH}')();
const STUK = 8;                                  // the search decides every 8 steps (0.13 s), like a quick child
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';     // a letter for what is pressed, then how many times

function field(W, goals) {                       // walking distance from every square to the goal, through hollow trees
  const d = new Float32Array(W.w * AVH).fill(1e6), q = goals.slice(), doors = {};
  Object.values(W.deur).forEach(v => { if (v.length === 2) { const [a, b] = v.map(p => p[1] * W.w + p[0]); doors[a] = b; doors[b] = a; } });
  goals.forEach(g => { d[g] = 0; });
  for (let h = 0; h < q.length; h++) {
    const c = q[h], x = c % W.w, y = (c - x) / W.w, e = d[c] + 1, go = n => { if (d[n] > e) { d[n] = e; q.push(n); } };
    if (doors[c] !== undefined) go(doors[c]);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = x + a, Y = y + b; if (X < 0 || X >= W.w || Y < 0 || Y >= AVH) continue; const t = W.t[Y * W.w + X]; if (avVast[t] && t !== 71 && t !== 66) continue; go(Y * W.w + X); }
  }
  return d;
}
function solve(lev, d, width, log) {
  let W = avMaak(lev, d); const maxHart = W.p.hart, finish = [...W.t].map((c, i) => c === 70 ? i : -1).filter(i => i >= 0), entry = i => { const x = i % W.w; for (const v of Object.values(W.deur)) { const z = W.zone.findIndex(q => x >= q[0] && x < q[1]); if (z > 0) { const out = v.find(p => p[0] < W.zone[0][1]), inn = v.find(p => p[0] >= W.zone[z][0] && p[0] < W.zone[z][1]); if (out && inn) return out[0] + .5; } } return x; };
  const goals = W.eiken.map((t, i) => ({ t, i })).sort((a, b) => entry(a.t) - entry(b.t)); goals.push({ t: finish[0], i: -1 }); let path = [];
  for (const g of goals) {
    const baas = g.i < 0 && W.baas >= 0, F = field(W, [g.t]), done = V => g.i < 0 ? V.klaar : V.eik >> g.i & 1; let B = null; if (baas) { const z = W.e[W.baas]; B = field(W, [Math.floor(z.y0) * W.w + Math.floor(z.x0)]); }
    const waarde = V => { const p = V.p, i = Math.max(0, Math.min(AVH - 1, Math.floor(p.y + .3))) * V.w + Math.floor(p.x); let s = (maxHart - p.hart) * 4 - (p.groot ? 3 : 0) - (p.pw ? 1 : 0); if (baas && V.e[V.baas].s !== 9) { const z = V.e[V.baas]; s += 400 + z.hp * 60 - z.t * .0 + (B[i] > 9 ? B[i] : 4 + Math.abs(p.x - z.x) * .4); } else s += F[i]; return s; };
    let beam = [{ W, s: waarde(W), u: null, a: 0 }], found = null, seen = new Map(), best = 1e9, since = 0;
    for (let n = 0; n < 900 && !found && beam.length; n++) {
      const next = new Map();
      for (const b of beam) {
        const p = b.W.p, at = b.W.t[Math.max(0, Math.floor(p.y + .1)) * b.W.w + Math.floor(p.x)], acts = [2, 6, 1, 5, 4, 0]; if (at >= 49 && at <= 57 && p.gr && !p.deur) acts.push(8);
        for (const a of acts) {
          const V = avKopie(b.W); let ok = true; for (let i = 0; i < STUK && ok; i++) { avStap(V, a); if (V.p.dood || V.verloren) ok = false; if (V.klaar) break; } if (!ok) continue; const q = { W: V, s: 0, u: b, a }; if (done(V)) { found = q; break; }
          const r = V.p, z = baas ? V.e[V.baas] : null, key = `${Math.round(r.x * 2)},${Math.round(r.y * 2)},${Math.round(r.vx / 3)},${Math.round(r.vy / 5)},${r.groot}${r.pw}${r.hart},${r.jh}${z ? ',' + z.hp + ',' + z.s + ',' + (z.t >> 4) + ',' + Math.round(z.x) : ''}`, when = seen.get(key); if (when !== undefined && n - when < 14) continue; q.s = waarde(V); const o = next.get(key); if (!o || o.s > q.s) next.set(key, q);
        }
        if (found) break;
      }
      for (const k of next.keys()) seen.set(k, n); beam = [...next.values()].sort((a, b) => a.s - b.s);
      if (beam.length > width) { const keep = beam.slice(0, width >> 1), rest = beam.slice(width >> 1), step = rest.length / (width >> 1); for (let i = 0; i < width >> 1; i++) keep.push(rest[Math.floor(i * step)]); beam = keep; }
      if (beam.length && beam[0].s < best - .5) { best = beam[0].s; since = n; } if (n - since > 170) break;
    }
    if (!found) { const b = beam.sort((a, b) => a.s - b.s)[0]; return { fail: `${g.i < 0 ? 'lantern' : 'acorn ' + (g.i + 1) + ' at ' + g.t % W.w + ',' + Math.floor(g.t / W.w)} not reached, nearest ${Math.round(best)}${b ? ` (Wiebel at ${b.W.p.x.toFixed(1)},${b.W.p.y.toFixed(1)}, hearts ${b.W.p.hart})` : ' (nobody left)'}` }; }
    const r = []; let q = found; for (; q.u; q = q.u) r.unshift(q.a); path = path.concat(r); W = found.W;
  }
  return { path, W };
}
const pack = l => { let r = ''; for (let i = 0; i < l.length;) { let k = i; while (l[k] === l[i]) k++; r += LETTERS[l[i]] + (k - i); i = k; } return r; }, unpack = t => [].concat(...[...t.matchAll(/([a-z])(\d+)/g)].map(m => Array(+m[2]).fill(LETTERS.indexOf(m[1]))));
function replay(lev, d, t) { const W = avMaak(lev, d); for (const a of unpack(t)) for (let i = 0; i < STUK && !W.klaar; i++) avStap(W, a); return W; }
const store = fs.existsSync(STORE) ? JSON.parse(fs.readFileSync(STORE, 'utf8')) : {}; let bad = 0;
if (process.argv[2] === 'solve') {
  const only = process.argv[3] === undefined ? null : +process.argv[3], od = process.argv[4] === undefined ? null : +process.argv[4];
  for (let i = 0; i < AVONTUREN.length; i++) for (let d = 2; d >= 0; d--) {
    if ((only !== null && only !== i) || (od !== null && od !== d)) continue; const key = `${i}-${d}`, lev = AVONTUREN[i]; if (only === null && store[key]) { const W = replay(lev, d, store[key]); if (W.klaar && W.eik === (1 << W.eiken.length) - 1 && !W.poging) continue; }
    const t0 = Date.now(); let r; for (const w of [60, 220, 700]) { r = solve(lev, d, w); if (r.path) break; }
    if (r.path) { store[key] = pack(r.path); console.log(`ok   ${key} ${lev.naam}: ${(r.W.n / 60).toFixed(0)} s of play, hearts ${r.W.p.hart}, ${r.W.bes} berries (${((Date.now() - t0) / 1000).toFixed(0)} s)`); } else { bad++; delete store[key]; console.log(`FAIL ${key} ${lev.naam}: ${r.fail} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); }
    fs.writeFileSync(STORE, JSON.stringify(store, Object.keys(store).sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b)), 0).replace(/","/g, '",\n"') + '\n');
  }
} else {
  AVONTUREN.forEach((lev, i) => { for (let d = 0; d < 3; d++) { const key = `${i}-${d}`, W = store[key] ? replay(lev, d, store[key]) : null; if (!W || !W.klaar || W.eiken.length !== 3 || W.eik !== 7 || W.poging) { bad++; console.log(`FAIL level ${i >> 2 | 0}-${i % 4} "${lev.naam}", difficulty ${d + 1}: the stored solution no longer works. Run: node tests/avontuur.mjs solve ${i}`); } } });
  // Mistakes that were found before
  const fout = t => { bad++; console.log('FAIL ' + t); }, stil = (W, n, k) => { for (let i = 0; i < n; i++) avStap(W, k || 0); return W; };
  AVONTUREN.forEach((lev, i) => {
    let W = avMaak(lev, 2); const n = c => W.mast.filter(m => m[2] === c).length; if (n('C') !== 1 || n('F') !== 1) fout(`${lev.naam}: needs one checkpoint and one lantern`);
    for (let y = 0; y < AVH; y++) for (let x = W.zone[0][0] + 1; x < W.w - 1; x++) if (W.nat[y * W.w + x] && [-1, 1].some(d => W.t[y * W.w + x + d] === 46)) return fout(`${lev.naam}: water without a bank at ${x},${y}`);
    stil(W, 900); if (W.p.hart !== 3 || W.poging) fout(`${lev.naam}: hurt while standing still at the start`);
    W = avMaak(lev, 2); W.cp = [W.mast.find(m => m[2] === 'C')[0], W.mast.find(m => m[2] === 'C')[1]]; W.wacht = 0; W.p.dood = 1; W.p.weer = 1; stil(W, 900); if (W.p.hart !== 3 || W.poging !== 1) fout(`${lev.naam}: hurt while standing still after a restart`);
    for (const m of avMaak(lev, 1).mast) { W = avMaak(lev, 1); W.e = []; W.baas = -1; W.p.x = m[0] - 1.5; W.p.y = Math.min(m[1] + 3.5, 11); W.p.vx = 7; W.p.vy = 4; stil(W, 24, 6); if (m[2] === 'F' ? !W.klaar : W.cp[0] !== m[0]) fout(`${lev.naam}: one can jump over the lantern at ${m[0]}`); }
  });
  { const W = avMaak({ wereld: 0, stuk: ['90*2 | S2,2 C5,2 F88,2'] }, 1); let top = 0; for (let i = 0; i < 400; i++) { avStap(W, 2); top = Math.max(top, W.p.vx); } if (top > 7.7 || top < 7) fout('running: top speed ' + top); const v = W.p.x; stil(W, 60); if (W.p.x - v > 1.5) fout('running: slides on too far'); }
  { const W = avMaak(AVONTUREN[0], 0); for (let i = 0; i < 120; i++) { W.p.dood = 1; W.p.weer = 1; avStap(W, 0); } if (W.verloren) fout('easy: the game ended'); }
  if (!bad) console.log(`All ${AVONTUREN.length} levels can be finished with three golden acorns on every difficulty, without losing a life.`);
}
process.exit(bad ? 1 : 0);
