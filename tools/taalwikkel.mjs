// Puts vt() around the Dutch sentences of a source file, where that is safe to do by machine. Run it again after new texts came in.
//   node tools/taalwikkel.mjs FILE …        writes src/FILE
//   node tools/taalwikkel.mjs --lijst FILE  only shows what is left for a person
// It does: 'Klaar!' to vt('Klaar!'), 'Nog ' + n + ' stukken' and `Nog ${n} stukken` to vt`Nog ${n} stukken`, and in a piece of HTML every text apart.
// It leaves: lists that are made at the start (see zinnenIn() in src/taal.js) and single words that can be a name.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './taal_nl.mjs';
import { zinnen, isZin, magNiet } from './taalzinnen.mjs';
const r = createRequire(process.env.ACORN_MAP ? path.join(process.env.ACORN_MAP, 'x.js') : import.meta.url), acorn = r('acorn'), walk = r('acorn-walk');
const LOS = /^\/?(b|em|i|strong|br|u|s|kbd|small)$/;   // tags that may stand inside a sentence

function wikkel(f) {
  const p = path.join(ROOT, 'src', f), tekst = fs.readFileSync(p, 'utf8'), ast = acorn.parse(tekst, { ecmaVersion: 2023 }), los = zinnen(f).filter(x => x.soort === 'bare' && x.diepte && !magNiet(x)), op = new Map(los.map(x => [x.s, x])), nieuw = [];
  const ouder = new Map(); walk.fullAncestor(ast, (n, _, a) => { if (a.length > 1 && !ouder.has(n)) ouder.set(n, a[a.length - 2]); });
  const isT = n => n.type === 'Literal' && typeof n.value === 'string' || n.type === 'TemplateLiteral';
  // a + b + c as a row; everything before the first text is one sum
  const rij = n => { const l = []; let x = n; while (x.type === 'BinaryExpression' && x.operator === '+') { l.unshift(x.right); x = x.left; } l.unshift(x); const i = l.findIndex(isT); if (i < 0) return null; if (i > 1) { const w = l.splice(0, i); l.unshift({ type: 'Som', start: w[0].start, end: w[w.length - 1].end }); } return l; };
  const plus = n => { let x = n; while (ouder.get(x) && ouder.get(x).type === 'BinaryExpression' && ouder.get(x).operator === '+') x = ouder.get(x); return x; };
  const doe = (a, b) => { let s = tekst.slice(a, b); klaar.filter(q => q.s >= a && q.e <= b && !klaar.some(z => z !== q && z.s >= a && z.e <= b && z.s <= q.s && z.e >= q.e)).sort((x, y) => y.s - x.s).forEach(q => { s = s.slice(0, q.s - a) + q.t + s.slice(q.e - a); }); return s; };
  const klaar = [], gedaan = new Set();
  // The deepest first, so that a text inside a value is done before the sentence around it
  const punt = []; walk.full(ast, n => { if (isT(n) && op.has(n.start)) punt.push(n); });
  const top = [...new Set(punt.map(plus))].sort((a, b) => (a.end - a.start) - (b.end - b.start));
  top.forEach(n => {
    const delen = isT(n) ? [n] : rij(n); if (!delen) return; gedaan.add(n);
    // one row of raw template text with values
    const w = []; let ruw = ''; const rauw = s => s.replace(/\\'/g, "'").replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
    delen.forEach(d => { if (d.type === 'TemplateLiteral') d.quasis.forEach((q, i) => { ruw += q.value.raw; if (i < d.expressions.length) { const e = d.expressions[i]; w.push(doe(e.start, e.end)); ruw += `\u0001${w.length - 1}\u0002`; } }); else if (d.type === 'Literal' && typeof d.value === 'string') ruw += rauw(tekst.slice(d.start + 1, d.end - 1)); else { let e = doe(d.start, d.end); if (tekst[d.start - 1] === '(' && /^\(.*\)$/s.test(e) === false) e = e; w.push(e); ruw += `\u0001${w.length - 1}\u0002`; } });
    const maak = s => { const v = /\u0001/.test(s); return v ? 'vt`' + s.replace(/\u0001(\d+)\u0002/g, (_, i) => '${' + w[i] + '}') + '`' : /'/.test(s) || /\\`/.test(s) || /\n/.test(s) ? 'vt`' + s + '`' : `vt('${s}')`; };
    const vol = s => s.replace(/\u0001(\d+)\u0002/g, (_, i) => '${' + w[i] + '}'), kaal = s => s.replace(/\u0001\d+\u0002/g, '{0}');
    const tag = s => s.match(/<\/?[a-z][a-z0-9]*[^>]*>/g) || [], hard = tag(ruw).some(t => !LOS.test(t.match(/^<(\/?[a-z0-9]+)/)[1]) || /=/.test(t)) || /<[^>]*$|^[^<]*>/.test(ruw);
    if (!hard) { klaar.push({ s: n.start, e: n.end, t: delen.length === 1 && n.type === 'Literal' ? `vt(${tekst.slice(n.start, n.end)})` : maak(ruw) }); return; }
    // HTML: cut at the tags that are not part of a sentence, and look in aria-label="…" too
    const uit = ruw.replace(/(aria-label|title|alt|placeholder)="([^"]*)"|(<\/?([a-z][a-z0-9]*)[^>]*>)|([^<]+)/g, m => m);
    let s = '', rest = ruw; const stuk = []; let zin = '';
    const einde = () => { if (!zin) return; const m = zin.match(/^((?:\s|<[^>]*>|\u0001\d+\u0002(?=\s*<))*)([\s\S]*?)(\s*)$/); let kop = m[1], lijf = m[2], voet = m[3]; const o = (lijf.match(/<(b|em|i|strong|u|s|kbd|small)>/g) || []).length, c = (lijf.match(/<\/(b|em|i|strong|u|s|kbd|small)>/g) || []).length; if (o !== c) { kop = zin.match(/^\s*/)[0]; voet = zin.match(/\s*$/)[0]; lijf = zin.slice(kop.length, zin.length - voet.length); } s += isZin(kaal(lijf)) ? vol(kop) + '${' + maak(lijf) + '}' + vol(voet) : vol(zin); zin = ''; };
    for (const m of rest.match(/<[^>]*>|<[^>]*$|[^<]+/g) || []) {
      if (m[0] !== '<') { zin += m; continue; } const nm = (m.match(/^<(\/?[a-z0-9]+)/) || [])[1] || ''; if (LOS.test(nm) && !/=/.test(m) && !(nm === '/i' && !/<i>/.test(zin))) { zin += m; continue; }
      einde(); s += vol(m.replace(/((?:aria-label|title|alt|placeholder)=")([^"]*)(")/g, (_, a, b, c) => isZin(kaal(b)) ? a + '\u0003' + maak(b) + '\u0004' + c : _)).replace(/\u0003/g, '${').replace(/\u0004/g, '}');
    }
    einde(); klaar.push({ s: n.start, e: n.end, t: '`' + s + '`' });
  });
  const uit = doe(0, tekst.length); acorn.parse(uit, { ecmaVersion: 2023 }); return { p, uit, n: klaar.length };
}
const a = process.argv.slice(2), kijk = a[0] === '--lijst' && a.shift();
a.forEach(f => { f = path.basename(f, '.js') + '.js'; if (!kijk) { const w = wikkel(f); fs.writeFileSync(w.p, w.uit); console.log(`${f}: ${w.n} places`); } });
