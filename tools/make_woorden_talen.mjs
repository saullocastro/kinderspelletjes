// Makes src/woorden_en.js and src/woorden_pt.js: the words that Woordenbos and Letterwoorden accept in English and Portuguese.
//   node tools/make_woorden_talen.mjs WORDLIST-ENGLISH DICTIONARY-PT ICF
//     WORDLIST-ENGLISH  the unpacked npm package wordlist-english 1.2.1 (SCOWL)
//     DICTIONARY-PT     the unpacked npm package dictionary-pt 4.0.0 (VERO)
//     ICF               the file icf of github.com/fserb/pt-br: how rare a Portuguese word is. Only used here to leave out rare words
// Words go out only as whole words, never because of how they begin (butt must not take button with it). In tools/woorden/:
//   en-weg.txt pt-weg.txt    words to leave out; "word*" also leaves out its other forms (kill* : kills killed killing killer)
//   en-bij.txt pt-bij.txt    words to add, or to keep although a form of a word in the other list looks the same
//   en-kind.txt pt-kind.txt  ordinary words of children; tests/woordenlijst.mjs checks that none of them is missing
// A language file can still change the result: woord: { bij: 'word word', weg: 'word word' }.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, talenBron, inhoudWoorden, pak, kaal } from './taal_nl.mjs';
const lees = f => fs.readFileSync(f, 'utf8'), rij = t => t.split(/\s+/).filter(Boolean), lijst = n => rij(lees(path.join(ROOT, 'tools/woorden', n + '.txt')).replace(/#.*/g, ''));
const past = w => /^[a-zà-ÿ]{3,9}$/.test(w) && kaal(w).length === w.length;

// The other forms of an English word, by rule. Only used to leave words out
export function vormenEn(w) {
  const r = [w, w + 's', w + 'es', w + 'ed', w + 'ing', w + 'er', w + 'ers', w + 'y', w + 'ier', w + 'iest', w + 'ish', w + 'in']; if (/e$/.test(w)) { const s = w.slice(0, -1); r.push(w + 'd', w + 'r', w + 'rs', s + 'ing', s + 'y'); } if (/y$/.test(w)) { const s = w.slice(0, -1); r.push(s + 'ies', s + 'ied', s + 'ier', s + 'iest', s + 'ily'); }
  if (/[^aeiou][aeiou][^aeiouwxy]$/.test(w)) { const d = w + w[w.length - 1]; r.push(d + 'ed', d + 'ing', d + 'er', d + 'ers', d + 'y', d + 'ier', d + 'iest'); } return r;
}
export function engels(dir) {
  const uit = {}; for (const [taal, soort] of [['en-US', 'american'], ['en-GB', 'british']]) { const s = new Set(); [10, 20, 35, 40, 50].forEach(n => ['english', soort].forEach(k => JSON.parse(lees(path.join(dir, `${k}-words-${n}.json`))).forEach(w => { if (past(w)) s.add(w); }))); uit[taal] = s; }
  const vorm = new Map(); return { uit, vormen: w => vorm.get(w) || vorm.set(w, vormenEn(w)).get(w) };
}
// Portuguese: every entry of the dictionary with all its endings. The forms stay with the entry, so that "word*" is exact
export function portugees(dir, icf) {
  const regel = {}, voor = {}, zeldzaam = {}, uit = new Set(), vorm = new Map(); lees(icf).split('\n').forEach(l => { const i = l.lastIndexOf(','); if (i > 0) zeldzaam[l.slice(0, i)] = +l.slice(i + 1); });
  lees(path.join(dir, 'index.aff')).split('\n').forEach(l => { const p = l.trim().split(/\s+/); if (p[0] === 'PFX' && p.length >= 5) (voor[p[1]] = voor[p[1]] || []).push([p[3].split('/')[0], new RegExp('^(?:' + p[4] + ')')]); if (p[0] === 'SFX' && p.length >= 5) (regel[p[1]] = regel[p[1]] || []).push([p[2] === '0' ? '' : p[2], p[3].split('/')[0].replace(/^0$/, ''), p[4] === '.' ? null : new RegExp('(?:' + p[4] + ')$')]); });
  lees(path.join(dir, 'index.dic')).split('\n').slice(1).forEach(l => { const [w, f] = l.trim().split('\t')[0].split('/'); if (!/^[a-zà-ÿ]{2,13}$/.test(w)) return; const r = [w]; [...(f || '')].forEach(k => (regel[k] || []).forEach(([af, bij, als]) => { if (w.endsWith(af) && (!als || als.test(w))) { const x = w.slice(0, w.length - af.length) + bij; if (past(x)) r.push(x); } })); vorm.set(w, (vorm.get(w) || []).concat(r));
    // Words with a beginning (re-lação, a-cesso, in-útil): the rules make many that nobody uses, so only those that are in the frequency list
    [...(f || '')].forEach(k => (voor[k] || []).forEach(([v, als]) => { const q = r.filter(x => als.test(x)).map(x => v + x).filter(past); if (!q.length) return; vorm.set(v + w, (vorm.get(v + w) || []).concat(q)); q.forEach(x => { if (zeldzaam[x] <= 15) uit.add(x); }); }));
    const z = zeldzaam[w] === undefined ? 99 : zeldzaam[w], buig = z <= 13 ? buigPt(w) : []; r.forEach(x => { const y = zeldzaam[x] === undefined ? 99 : zeldzaam[x]; if (past(x) && (y <= 15 || y === 99 && buig.indexOf(kaal(x)) >= 0)) uit.add(x); }); });
  return { uit: { 'pt-BR': uit }, vormen: w => vorm.get(w) || [w] };
}
// Plural and feminine of a noun or adjective, without accents: the frequency list misses many of them (feio has a number, feia has none)
export function buigPt(w) {
  const k = kaal(w), s = k.slice(0, -1), r = [k + 's']; if (/o$/.test(k)) r.push(s + 'a', s + 'as', s + 'os'); if (/ao$/.test(k)) r.push(k.slice(0, -2) + 'oes', k.slice(0, -2) + 'aes', k.slice(0, -2) + 'a', k.slice(0, -2) + 'as'); if (/l$/.test(k)) r.push(s + 'is', k.slice(0, -2) + 'is', k.slice(0, -2) + 'eis'); if (/m$/.test(k)) r.push(s + 'ns'); if (/[rzs]$/.test(k)) r.push(k + 'es'); if (/(or|es)$/.test(k)) r.push(k + 'a', k + 'as'); return r;
}
// What is left after the two lists, with the words of the content files
export function kies(woorden, vormen, weg, bij, eigen, basis) {
  const nee = new Set(), hou = new Set(bij); weg.forEach(w => (w.endsWith('*') ? vormen(w.slice(0, -1)) : [w]).forEach(x => nee.add(x))); const tel = w => { const c = {}; [...kaal(w)].forEach(l => { c[l] = (c[l] || 0) + 1; }); return c; }, B = basis.map(tel), maakbaar = w => { const c = tel(w); return B.some(b => Object.keys(c).every(l => c[l] <= (b[l] || 0))); };
  return [...new Set([...woorden, ...bij, ...eigen])].filter(w => past(w) && (hou.has(w) || !nee.has(w)) && (w.length <= 7 || maakbaar(w))).sort((a, b) => a < b ? -1 : 1);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [en, pt, icf] = process.argv.slice(2); if (!icf) { console.log('node tools/make_woorden_talen.mjs WORDLIST-ENGLISH DICTIONARY-PT ICF'); process.exit(2); }
  const T = talenBron(), E = engels(en), P = portugees(pt, icf), basis = t => rij(((T[t] || {}).maak || []).join(' ')), maak = (t, S, k) => kies(S.uit[t], S.vormen, lijst(k + '-weg'), lijst(k + '-bij'), T[t] ? inhoudWoorden(T[t]) : [], basis(t));
  const us = maak('en-US', E, 'en'), gb = maak('en-GB', E, 'en'), br = maak('pt-BR', P, 'pt'), U = new Set(us), G = new Set(gb), schrijf = (f, t) => { fs.writeFileSync(path.join(ROOT, 'src', f), t); console.log(`src/${f}: ${Math.round(Buffer.byteLength(t) / 1024)} kB`); };
  schrijf('woorden_en.js', `// English words: SCOWL, by Kevin Atkinson and others (see THIRD_PARTY.md). Made by tools/make_woorden_talen.mjs. BRITS: [only British, only American]\nconst LIJST_EN = '${pak(us)}';\nconst LIJST_BRITS = ['${pak(gb.filter(w => !U.has(w)))}', '${pak(us.filter(w => !G.has(w)))}'];\n`);
  schrijf('woorden_pt.js', `// This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.\n// Portuguese words: VERO, by Raimundo Santos Moura and others (see THIRD_PARTY.md). Made by tools/make_woorden_talen.mjs\nconst LIJST_PT = '${pak(br)}';\n`);
  console.log(`en-US ${us.length}, en-GB ${gb.length}, pt-BR ${br.length} words`);
}
