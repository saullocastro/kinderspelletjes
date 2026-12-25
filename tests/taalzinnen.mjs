// Does tools/taalzinnen.mjs see Dutch sentences that are not ready for other languages, and leave the rest alone?
//   npm install --no-save acorn@8 acorn-walk@8 && node tests/taalzinnen.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const map = fs.mkdtempSync(path.join(os.tmpdir(), 'zinnen')); process.env.BRON_MAP = map;
fs.writeFileSync(path.join(map, 'proef.js'), `const LIJST = ['Kies een plaat om te kleuren', vt('Kies een kleur')];
function spel(api) {
  zeg(vt('Hoeveel zie je er?')); zeg(vt\`Nog \${n} stukken te gaan\`); zeg(vt(goed ? 'Goed gedaan!' : 'Probeer het nog eens'));
  zeg('Dit is kaal'); el('div', 'big', vt('Kaart ') + n, k); zeg(vt(\`Nog \${n} bessen\`)); zeg(vt\`Je hebt \${n === 1 ? 'één ster' : n + ' sterren'}\`); zeg('Je hebt ' + n + ' bessen');
  b.setAttribute('aria-label', 'Sluit het venster'); btn('big', 'Klaar!', a, go, 'Klaar met dit spel'); a.style.cssText = 'width:10px'; if (x === 'goed zo') y(); S.gd['Hongerige rups'] = 1; el('div', 'een kaart van hout', '', k); draw('kaart');
}
G_('Memory', spel, 'Zoek twee dezelfde plaatjes.'); const h = () => zeg(isNl() ? 'Hoort dit hier bij?' : inh('soort').hoort);`);
const { zinnen } = await import('../tools/taalzinnen.mjs'), r = zinnen('proef.js'), van = f => r.filter(f).map(x => x.t).join(' / '); let fout = 0;
const goed = (heb, wil, wat) => { if (heb !== wil) fout++; console.log(heb === wil ? 'ok    ' + wat : `FAIL  ${wat}\n  got  ${heb}\n  want ${wil}`); };
goed(van(x => x.soort === 'bare'), 'Kies een plaat om te kleuren / Dit is kaal / Nog {0} bessen / één ster /  sterren / Je hebt  /  bessen / Sluit het venster / Klaar! / Klaar met dit spel', 'every bare sentence is found, and no key, class or style');
goed(van(x => x.soort === 'ready' && !x.laad && !x.plak), 'Hoeveel zie je er? / Nog {0} stukken te gaan / Goed gedaan! / Probeer het nog eens / Je hebt {0}', 'sentences in vt() are ready');
goed(van(x => x.laad), 'Kies een kleur', 'vt() in a list that is made at the start is a mistake'); goed(van(x => x.plak), 'Kaart ', 'a glued sentence is a mistake');
goed(van(x => x.soort === 'list') + ' / ' + van(x => x.soort === 'content'), 'Zoek twee dezelfde plaatjes. / Hoort dit hier bij?', 'the sentence of a tile is a list, and a text only for Dutch is content'); goed(van(x => x.soort === 'unsure'), 'kaart', 'a single word is left to a person'); const z = r.find(x => x.t === 'Dit is kaal'); goed([z.l, z.plek, z.boven, z.spel.join()].join(), '4,spoken,spel,Memory', 'with its line, place and game'); goed(r.find(x => x.t === 'Nog {0} stukken te gaan').waarden.join(), 'n', 'and its values');
fs.rmSync(map, { recursive: true }); console.log(fout ? `${fout} failed` : 'all good'); process.exit(fout ? 1 : 0);
