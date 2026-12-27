// Maakt manual/SPELLEN.md uit src/uitleg.js en de spellenlijsten. Gebruik: node tools/make_manual.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), lees = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const niets = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : niets(), apply: () => niets(), construct: () => niets(), set: () => true });
const ctx = { document: niets(), window: { addEventListener() { } }, localStorage: { getItem: () => null, setItem() { } }, setTimeout() { }, Image: class { }, requestAnimationFrame() { }, OSS: {}, LICENTIES: [] }; ctx.window.window = ctx.window;
const code = ['taal.js', 'inhoud.js', 'art.js', 'stickers.js', 'woorden.js', 'app.js', 'rekenen.js', 'boskrant.js', 'leerstof.js', 'leren.js', 'bewaar.js', 'open.js', 'blokken.js', 'meer.js', 'meer2.js', 'quiz.js', 'gazellen.js', 'gazelle.js', 'parkeerplaatsen.js', 'parkeren.js', 'go-regels.js', 'go.js', 'avontuur-regels.js', 'avonturen.js', 'avontuur.js', 'louis.js', 'uitleg.js', 'lijst2.js'].map(lees).join('\n').replace(/\nGAMES\.concat\(MEER, \[\[KLEED\]\]\)[^]*$/, '\n') + '\n;UIT = { GAMES, MEER, UITLEG, AGE, DIF, NIV };';
vm.runInNewContext(code, ctx);
const klein1 = t => /^Engels/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
const { GAMES, MEER, UITLEG, AGE, DIF, NIV } = ctx.UIT, waar = {};
let t = '# Handleiding van alle spellen\n\nDit bestand wordt gemaakt uit `src/uitleg.js` met `node tools/make_manual.mjs`. Dezelfde uitleg staat in het spel achter de knop **?**.\n\nWiebelwoud installeren op een Android-tablet, een iPhone, een iPad of een computer staat in de [README](../README.md#install). Kort: Android met het APK-bestand uit de nieuwste versie, iPhone en iPad via https://saullocastro.github.io/kinderspelletjes/ in Safari en dan Deel > Zet op beginscherm (zie je Deel niet, tik dan eerst op •••).\n\nBijna elk spel heeft drie niveaus: makkelijk, gewoon en moeilijk. Een paar hebben er geen: Wiebelfeest, Aankleden, Stickers, Stickerboek, Fotoalbum, Krasplaat en Dagtraining. Een spel dat bij meer leeftijden voorkomt, wordt moeilijker naarmate de leeftijd stijgt.\n\n## Overzicht per leeftijd\n\n';
AGE.forEach((a, i) => { t += `- **${a.n} jaar:** ${GAMES[i].concat(MEER[i]).map(g => g.name).join(', ')}\n`; GAMES[i].concat(MEER[i]).forEach(g => (waar[g.name] = waar[g.name] || []).push([a.n, g])); });
t += '\n## De spellen\n';
for (const n of Object.keys(waar)) { const u = UITLEG[n]; t += `\n### ${n}\n\n- **Leeftijd:** ${[...new Set(waar[n].map(w => w[0]))].join(', ')} jaar\n- **Je oefent:** ${klein1(u[0])}\n\n${u[1]}\n`; if (u[2].length) { t += `\n| Leeftijd | ${DIF.join(' | ')} |\n|---|---|---|---|\n`; waar[n].forEach(w => { t += `| ${w[0]} | ${NIV(w[1]).join(' | ')} |\n`; }); } }
for (const n of ['Wiebelfeest', 'Aankleden', 'Stickers', 'Stickerboek']) t += `\n### ${n}\n\n${UITLEG[n][1]}\n`;
fs.writeFileSync(path.join(root, 'manual/SPELLEN.md'), t); console.log(Object.keys(waar).length, 'spellen beschreven');
