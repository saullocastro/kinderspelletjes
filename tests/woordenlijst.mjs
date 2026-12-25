// The word lists of Woordenbos and Letterwoorden in English and Portuguese: no ordinary word is missing, no rude word is in it.
//   node tests/woordenlijst.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, talenBron, inhoudWoorden, kaal, pak, uitpak } from '../tools/taal_nl.mjs';
import { woordenVan } from '../tools/taalcheck.mjs';
import { vormenEn } from '../tools/make_woorden_talen.mjs';
const lijst = n => fs.readFileSync(path.join(ROOT, 'tools/woorden', n + '.txt'), 'utf8').replace(/#.*/g, '').split(/\s+/).filter(Boolean), T = talenBron();
let fouten = 0; const goed = (ok, wat, meer) => { if (!ok) fouten++; console.log((ok ? 'ok    ' : 'FAIL  ') + wat + (ok ? '' : ' ' + (meer || ''))); };
// The words that were missing when the lists were filtered on beginnings, and the words that a child may type but that are never suggested
const ooit = { en: 'button buttons butter hello heroine heroines butterfly buttercup stable stables class glass pass grass cocoa peacock title assist shell skill cracker womb ovary urine'.split(' '), pt: 'sapato tesouro tesoura teste bicho armário transporte sexta feia computador custo curso discurso picolé pintura ovário urina'.split(' ') };
for (const [taal, k] of [['en-US', 'en'], ['en-GB', 'en'], ['pt-BR', 'pt']]) {
  const L = woordenVan(taal), S = new Set(L.map(kaal)), weg = lijst(k + '-weg'), bij = new Set(lijst(k + '-bij')), kind = lijst(k + '-kind').concat(taal === 'en-GB' ? lijst('gb-kind') : []), mist = a => [...new Set(a)].filter(w => !S.has(kaal(w)));
  const brits = taal === 'en-GB' ? new Set(woordenVan('en-US').filter(w => !S.has(w))) : new Set();
  let m = mist(kind).filter(w => !brits.has(w)); goed(kind.length > 500 && !m.length, `${taal}: ${kind.length} ordinary words are known`, m.join(' '));
  m = mist(ooit[k].filter(w => w.length <= 7)); goed(!m.length, `${taal}: button, sapato and the others are back`, m.join(' '));
  m = mist(inhoudWoorden(T[taal]).filter(w => w.length <= 7)); goed(!m.length, `${taal}: every word of the content is known`, m.join(' '));
  const vol = new Set(L); m = weg.flatMap(w => w.endsWith('*') ? k === 'en' ? vormenEn(w.slice(0, -1)) : [w.slice(0, -1)] : [w]).filter(w => vol.has(w) && !bij.has(w)); goed(!m.length, `${taal}: ${weg.length} rude words and their forms are not in it`, m.join(' '));
  goed(L.length > 15000 && L.every(w => /^[a-zà-ÿ]{3,9}$/.test(w)) && new Set(L).size === L.length && uitpak(pak(L)).join() === L.join(), `${taal}: ${L.length} words, all of 3 to 9 letters`);
}
const us = new Set(woordenVan('en-US')), gb = new Set(woordenVan('en-GB')); goed(us.has('color') && !us.has('colour') && gb.has('colour') && !gb.has('color'), 'color is American and colour is British');
console.log(fouten ? `${fouten} failed` : 'all good'); process.exit(fouten ? 1 : 0);
