// The Dutch sentences in the source: which are there, where are they shown, and are they ready for other languages?
//   npm install --no-save acorn@8 acorn-walk@8      once
//   node tools/taalzinnen.mjs                       a table: how many sentences per file, how many are ready
//   node tools/taalzinnen.mjs open.js quiz.js       the sentences of these files, with line, place, game and values
//   node tools/taalzinnen.mjs --kaal [FILE ...]     the check: every Dutch sentence outside vt(); ends with an error if there is one
//   node tools/taalzinnen.mjs --mal en-US open.js   src/zinnen/en-US/open.js with every sentence, ready to be filled in; what is there stays
//   node tools/taalzinnen.mjs --mens [FILE ...]     what needs a person: a value that is a word or a piece of a sentence (gender, article, word order), and loose words
//   node tools/taalzinnen.mjs --sleutels [LANGUAGE] [FILE ...]   the check of src/zinnen: nothing missing, left over or empty, the same {0} and tags
// Ready is: vt('Hoeveel zie je er?') or vt`Nog ${n} te gaan`. See tools/TAALPLAN.md.
// Not ready: vt('a') in a list at the top level, vt('Kaart ') + n, vt(`Nog ${n}`).
// tools/zinnen_niet.txt has the few texts that look like Dutch sentences and are not: FILE|TEXT.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ROOT, bron, talenBron } from './taal_nl.mjs';
const SRC = process.env.BRON_MAP || path.join(ROOT, 'src'), ZIN = path.join(ROOT, 'src/zinnen'), TALEN = ['en-US', 'en-GB', 'pt-BR'];
let acorn, walk; try { const r = createRequire(process.env.ACORN_MAP ? path.join(process.env.ACORN_MAP, 'x.js') : import.meta.url); acorn = r('acorn'); walk = r('acorn-walk'); } catch (e) { console.log('Acorn is needed once: npm install --no-save acorn@8 acorn-walk@8'); process.exit(2); }
// Files without sentences: data, drawings by others, and the content files
const GEEN = /^(vendor|woorden|blokwoorden|muziek-noten|gazellen|parkeerplaatsen|kaarten|inhoud)/;
export const bestanden = () => fs.readdirSync(SRC).filter(f => /\.js$/.test(f) && !GEEN.test(f)).sort();
// Content: these come out of INHOUD[language] and get no vt(). Also everything in boskrant.js
const INHOUDSNAAM = new Set('FSPEL PIC PIC2 PLAAT STICK ACHTER HAT FACE NECK HAND KIND KLANK NAAM WORDS CLUE LEESW KLANKX BC VORMN KLEUR GELD LAND WPRIJS WNIV STAD PLAATS ENG ENGP ENG2 ENGK SOORTEN STIL WAT SAMEN BEGINKLANK GEENBEGIN QV WIJS STREEK HOOFD POST OMSCHR MAAK LDOEL AVWERELD AVBAAS AVVRIEND AVONTUREN JAPPLAAT RKMATEN BK BKNAAM ALLW NLLET MUZIEK tijdTekst euro TAFEREEL SPUL SOORT SOMMIX KLEREN ROWS AFB DTN RKMIX LIJKT ENGE'.split(' '));
// Places where a text is never read by a child
const NIET = /^((inh|uitInh|avT2|vaardig|bijv|perTaal)#0|el#[01]|btn#0|(var|prop) (EIGEN|GEZIN|BEWSPEL|DTN|toolboxPosition)$|(knopI|vers|menuK)#[01]|Error#|bewaard#0|geluidKnoppen#|splice#|houdKnop#0|ga#|(P|C|E|R|D|I|A|OG|T|line|at|mini|vak|note|toon|veeg|ruis|svg|kSvg|pSvg|wSvg|wiebel|tekening|plaat|petals|sprite|strooi|kleurFigure)#\d|(add|remove)EventListener#|(querySelector|querySelectorAll|closest|contains|add|remove|toggle|getElementById|matches|createElement|createElementNS|getContext|hasOwnProperty|getAttribute|removeAttribute|matchMedia|getItem|setItem|removeItem|split|join|indexOf|lastIndexOf|includes|startsWith|endsWith|normalize|padStart|localeCompare|fetch|transaction|objectStore|createObjectStore|match|test|exec|RegExp|importNode|execCommand|addColorStop|setProperty|toDataURL|defineTheme|newBlock|createTreeWalker|dispatchEvent|Event|Blob|require|leer|leerKies|leerWat)#|setAttribute#0|replace#0|=(fillStyle|strokeStyle|font|lineCap|lineJoin|textAlign|textBaseline|className|type|id|href|src|cssText|display|visibility|background|backgroundImage|transform|cursor|height|width|left|top|opacity|touchAction|animation|transition|color|outline|fill|flex|gridTemplateColumns|download|accept|lang)$|prop (spel|cls|type|colour|color|kind|id|toolbox|renderer|media|family|sky|leer|style|vaardigheid)$|CMP|CASE|KEY|DOT|INDEX)/;
// Where a child meets the text: the first that fits, looking outwards
const PLEK = [[/^(zeg|zegt|zegT|zegIn|spreek)#|^=(say|kort)$|^prop (say|zeg|kort)$|^[GN]_#2$|^(sm|rkS)#2$/, 'spoken'], [/^btn#1$/, 'button'], [/^(btn#4|k#0|knopI#4|label)$/, 'label'], [/^(el#2|=innerHTML|=textContent|insertAdjacentHTML#1|vraag#0|kop#\d|createTextNode#0|prop (html|kop|tekst|titel|tip))$/, 'screen'], [/^meld#/, 'message'], [/^zet#0$/, 'screen'], [/^(tx#0|fillText#0)$/, 'in a drawing'], [/^prop (tip|opdracht|message\d*|tooltip)$/, 'blocks']];
const KORT = 'aan af al als bij bijna dat de deze die dit door een eens en er ga geen goed haar het hij hoe hun ik in is ja je jij jou jouw kan kies klaar kon mag me meer met mij mijn na naar nee niet nog nu of om ook op over pak per te tik toe tot u uit van veel voor wat we wie wij wil wis ze zei zich zij zijn zo zoek zonder'.split(' ');
let NL; const nederlands = w => { if (!NL) { const B = bron(); NL = new Set(B.woordenlijst().concat(KORT)); [...Object.keys(B.PIC), ...Object.keys(B.PIC2), ...B.ALLW()].forEach(x => NL.add(x)); } return NL.has(w); };
const isNl = n => n.type === 'CallExpression' && n.callee.name === 'isNl';
const naam = c => c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' ? c.property.name || '[]' : c.type === 'CallExpression' ? naam(c.callee) : 'fn';
const zicht = t => t.replace(/<[^>]*>/g, ' ').replace(/<[^>]*$|^[^<]*"\s*\/?>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\{\d+\}/g, ' ').replace(/\s+/g, ' ').trim();
const code = t => /^\s*((class|style|fill)=.*|#[0-9a-f]{3,8}|(rgba?|hsla?|url|translate|rotate|scale)\(.*|[a-z0-9]+([-_.:/+][a-z0-9*]+)+|M[\d. -].*|-?[\d.]+(px|deg|%|s|vh|vw|em)?.*(px|deg|%|solid).*|[.#][a-z].*|[a-z-]+:[^ ].*;?)\s*$/i.test(t);

// tools/zinnen_lijst.txt: FILE NAME of the lists that are shown through vt(): the list stays Dutch, and vt(list[i]) stands where it is shown.
// A list is made when the app starts, so vt() inside it would keep the first language for ever
const regels = n => { const p = path.join(ROOT, 'tools', n); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n').filter(l => l && l[0] !== '#') : []; }, lijst = new Set(regels('zinnen_lijst.txt')), niet = new Set(regels('zinnen_niet.txt')), mag = r => r.soort !== 'ready' && niet.has(r.f + '|' + r.t), telt = r => /^(ready|list)$/.test(r.soort);

// A function that runs at once does not count as later: list.map(x => …) at the top level, (() => …)()
const METEEN = (f, om) => om && om.type === 'CallExpression' && (om.callee === f || om.callee.type === 'MemberExpression' && /^(map|forEach|filter|reduce|find|some|every|sort|from|concat)$/.test(om.callee.property.name));
// A menu, { name: 'Over dit spel', go: … }: its name is shown through vt(), unless the content has a name for it
let SPEL; const menuNaam = (a, t) => { const o = a[a.length - 3]; if (!o || o.type !== 'ObjectExpression' || !o.properties.some(p => p.key && /^(go|blad)$/.test(p.key.name))) return false; if (!SPEL) SPEL = (talenBron()['en-US'] || {}).spel || {}; return SPEL[t] === undefined; };
// All texts of one file
export function zinnen(f) {
  const tekst = fs.readFileSync(path.join(SRC, f), 'utf8'), ast = acorn.parse(tekst, { ecmaVersion: 2023, locations: true }), uit = [], spel = {};
  // Which function belongs to which game: G_('Memory', memory, …) and N_('Quiz', …) in every file
  if (!zinnen.spel) { zinnen.spel = {}; bestanden().forEach(b => { const t = fs.readFileSync(path.join(SRC, b), 'utf8'); if (/\b[GN]_\('/.test(t)) walk.simple(acorn.parse(t, { ecmaVersion: 2023 }), { CallExpression(n) { if (!/^[GN]_$/.test(naam(n.callee)) || !n.arguments[1] || n.arguments[0].type !== 'Literal') return; const g = n.arguments[1], h = g.type === 'Identifier' ? g.name : g.body && g.body.type === 'CallExpression' ? naam(g.body.callee) : ''; if (h) (zinnen.spel[h] = zinnen.spel[h] || []).push(n.arguments[0].value); } }); }); }
  Object.assign(spel, zinnen.spel);
  const doe = (n, t, waarden, a) => {
    const pad = []; let klaar = false, recht = true, diepte = 0, boven = '', inhoud = f === 'boskrant.js', lijsten = false;
    for (let i = a.length - 2; i >= 0; i--) {
      const x = a[i], k = a[i + 1]; if (x.type === 'TemplateLiteral' && x !== n) { const j = x.expressions.indexOf(k); if (j >= 0 && /(class|style)="[^"]*$/.test(x.quasis[j].value.cooked)) return; } if (/Function/.test(x.type) && !METEEN(x, a[i - 1])) diepte++;
      if (x.type === 'CallExpression' || x.type === 'NewExpression') { const j = x.arguments.indexOf(k), w = naam(x.callee); if (j >= 0) { if (w === 'vt' && recht && !waarden.length) klaar = true; recht = false; pad.push(w === 'setAttribute' && j === 1 && x.arguments[0].type === 'Literal' ? (/^(aria-label|title|alt|placeholder|aria-description|aria-valuetext)$/.test(x.arguments[0].value) ? 'label' : 'KEY') : w + '#' + j); } }
      else if (x.type === 'TaggedTemplateExpression') { if (naam(x.tag) === 'vt' && x.quasi === k && i === a.length - 2) klaar = true; }
      else if (x.type === 'AssignmentExpression') pad.push(k === x.left ? 'KEY' : '=' + naam(x.left)); else if (x.type === 'VariableDeclarator') pad.push('var ' + (x.id.name || '')); else if (x.type === 'Property') pad.push(k === x.key ? 'KEY' : 'prop ' + (x.key.name === undefined ? x.key.value : x.key.name));
      else if (x.type === 'BinaryExpression' && /^([!=<>]=?=?|in)$/.test(x.operator)) pad.push('CMP'); else if (x.type === 'SwitchCase' && x.test === k) pad.push('CASE'); else if (x.type === 'MemberExpression') { if (!(k.type === 'ArrayExpression' && k === x.object && (x.computed || /^(map|forEach|concat|filter|slice|reduce)$/.test(x.property.name)))) pad.push(k === x.property ? 'INDEX' : 'DOT'); } else if (x.type === 'ConditionalExpression' && x.test === k) pad.push('CMP');
      // isNl() ? 'Dutch only' : …, and the Dutch content given to inh('part', …): the other languages take theirs from INHOUD
      if (x.type === 'ConditionalExpression' && (isNl(x.test) && k === x.consequent || x.test.type === 'UnaryExpression' && isNl(x.test.argument) && k === x.alternate) || x.type === 'CallExpression' && naam(x.callee) === 'inh' && k === x.arguments[1]) inhoud = true;
      if (!/^(CallExpression|ConditionalExpression|LogicalExpression|ArrayExpression)$/.test(x.type)) recht = false;
      if (/^Program$/.test(x.type)) { const wortel = e => e.type === 'MemberExpression' ? wortel(e.object) : e.name, e0 = (k.type === 'BlockStatement' && a[i + 2] || k).expression, d = k.type === 'VariableDeclaration' ? a[i + 2] && a[i + 2].id && a[i + 2].id.name : k.id ? k.id.name : e0 && e0.type === 'AssignmentExpression' ? wortel(e0.left) : e0 && e0.type === 'CallExpression' && naam(e0.callee) === 'assign' && e0.arguments[0] ? wortel(e0.arguments[0]) : e0 && e0.type === 'CallExpression' && e0.callee.object && e0.callee.object.type === 'ArrayExpression' ? '[]' : ''; boven = d || ''; if (INHOUDSNAAM.has(boven)) inhoud = true; if (lijst.has(f + ' ' + boven) || pad.some(q => lijst.has(f + ' ' + q.slice(1)))) lijsten = true; }
    }
    const v = zicht(t), eerst = pad[0] || '', woord = v.split(/[^A-Za-zÀ-ÿ’]+/).filter(w => w.length > 1), nl = woord.filter(w => nederlands(w.toLowerCase())).length; if (!/[A-Za-zÀ-ÿ]{2}/.test(v)) return;
    const p = pad.map(x => { const r = PLEK.find(q => q[0].test(x)); return r && r[1]; }).find(Boolean) || '', diep = pad.slice(0, 4).join(' < '); const menu = eerst === 'prop name' && menuNaam(a, t), hier = lijsten && (!diepte || /^prop (say|lijst)$/.test(eerst)) && (nl || /^[A-ZÀ-Ý]|^\d+ [a-z]/.test(v) || / /.test(v) && !/[():#]/.test(v) || /^(REKENK|KLOKK|KLOKW2|GELDK|BREUKK)$/.test(boven)); if (!klaar && !menu) { if (/^[GN]_#0$|^OOK#[23]$|^prop name$/.test(eerst)) { uit.push({ f, l: n.loc.start.line, t, soort: 'name' }); return; } if (NIET.test(eerst) || code(t) || (!nl && !hier && !(p && !/^(blocks|in a drawing)$/.test(p)) && !woord.some(w => w.length > 7 && /^[a-zà-ÿ’]+$/i.test(w)))) return; }
    const g = spel[boven] || [], los = woord.length === 1 && !p && /^\w+$/.test(t) && !/^[A-Z]/.test(t) && !lijsten; uit.push({ s: n.start, e: n.end, diepte, laad: klaar && !diepte, plak: klaar && /^\s|\s$/.test(t), f, l: n.loc.start.line, k: n.loc.start.column, t, waarden, plek: p || (f === 'uitleg.js' ? 'help' : ''), diep, boven, spel: g, soort: klaar ? 'ready' : inhoud ? 'content' : menu || hier || /^[GN]_#2$/.test(eerst) ? 'list' : los ? 'unsure' : 'bare' });
  };
  walk.ancestor(ast, {
    Literal(n, _, a) { if (typeof n.value === 'string') doe(n, n.value, [], a); },
    TemplateLiteral(n, _, a) { const w = n.expressions.map(e => tekst.slice(e.start, e.end)); doe(n, n.quasis.map((q, i) => q.value.cooked + (i < w.length ? `{${i}}` : '')).join(''), w, a); }
  });
  return uit;
}
// For tools/taalwikkel.mjs: does this piece of text have a Dutch word, and is it one that has been looked at before?
export const magNiet = r => mag(r), isZin = t => { const v = zicht(t); return !code(t) && v.split(/[^A-Za-zÀ-ÿ’]+/).some(w => w.length > 1 && nederlands(w.toLowerCase())); };
const kort = (t, n) => { t = t.replace(/\s+/g, ' '); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const uniek = r => [...new Map(r.map(x => [x.t, x])).values()];
// src/zinnen/en-US/open.js holds one call: ZINNEN('en-US', { 'Kies een plaat': 'Choose a picture' });
const leesZinnen = (taal, f) => { const p = path.join(ZIN, taal, f); let uit = {}; if (fs.existsSync(p)) new Function('ZINNEN', fs.readFileSync(p, 'utf8'))((t, o) => { if (t !== taal) throw new Error(`${p}: this says ${t}`); uit = o; }); return uit; };
const js = t => "'" + t.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";

// A sentence that is in more files belongs to the first one, so that nobody translates it twice
let EIG = null; const eigenaar = () => { if (!EIG) { EIG = new Map(); bestanden().forEach(f => zinnen(f).filter(telt).filter(x => !mag(x)).forEach(r => { if (!EIG.has(r.t)) EIG.set(r.t, f); })); } return EIG; };
function sleutels(kies, talen) {
  const alle = eigenaar(); let fout = 0; const meld = t => { fout++; console.log('  ' + t); }, mal = t => (t.match(/\{\w+\}/g) || []).sort().join(' '), tags = t => (t.match(/<\/?[a-z]+[^>]*>/g) || []).sort().join(' '), T = {};
  TALEN.forEach(taal => { const map = path.join(ZIN, taal); T[taal] = {}; if (!fs.existsSync(map)) return; if (talen.indexOf(taal) < 0) { fs.readdirSync(map).filter(f => /\.js$/.test(f)).forEach(f => Object.assign(T[taal], leesZinnen(taal, f))); return; } console.log(taal); fs.readdirSync(map).filter(f => /\.js$/.test(f) && kies.indexOf(f) >= 0).forEach(f => { const o = leesZinnen(taal, f); Object.keys(o).forEach(k => { if (T[taal][k] !== undefined && T[taal][k] !== o[k]) meld(`${f}: two different translations of "${kort(k, 60)}"`); T[taal][k] = o[k]; if (!alle.has(k)) meld(`${f}: not in the source any more: "${kort(k, 70)}"`); if (!o[k]) return taal !== 'en-GB' && meld(`${f}: empty: "${kort(k, 70)}"`); if (mal(k) !== mal(o[k])) meld(`${f}: other values: "${kort(k, 50)}" / "${kort(o[k], 50)}"`); if (tags(k) !== tags(o[k])) meld(`${f}: other tags: "${kort(o[k], 70)}"`); if (/[^=]"[^>]*$|'/.test(o[k].replace(/<[^>]*>/g, ''))) meld(`${f}: straight quote: "${kort(o[k], 70)}"`); }); });
    const mijn = [...alle].filter(q => kies.indexOf(q[1]) >= 0), mist = mijn.filter(([k]) => taal === 'en-GB' ? T['en-US'][k] === undefined && T[taal][k] === undefined : T[taal][k] === undefined); if (taal !== 'en-GB') mist.slice(0, 40).forEach(([k, f]) => meld(`${f}: missing: "${kort(k, 70)}"`)); if (mist.length > 40) console.log(`  and ${mist.length - 40} more missing`); console.log(`  ${Object.values(T[taal]).filter(Boolean).length} of ${mijn.length} sentences`); });
  return fout;
}
function maakMal(taal, f) {
  const oud = leesZinnen(taal, f), r = uniek(zinnen(f).filter(x => telt(x) || x.soort === 'bare').filter(x => !mag(x)).filter(x => x.soort === 'bare' || eigenaar().get(x.t) === f)), map = path.join(ZIN, taal); let s = `// ${f} in ${taal}. Left Dutch, do not change; right the translation. {0} is a value: see node tools/taalzinnen.mjs ${f}\nZINNEN('${taal}', {\n`, laatst = '';
  r.forEach(x => { const w = x.boven + (x.spel.length ? ' = ' + x.spel.join(', ') : ''); if (w !== laatst) { s += `  /* ${w} */\n`; laatst = w; } s += `  ${js(x.t)}: ${js(oud[x.t] || '')},\n`; }); s = s.replace(/,\n$/, '\n') + '});\n'; fs.mkdirSync(map, { recursive: true }); fs.writeFileSync(path.join(map, f), s); console.log(`${path.join(map, f)}: ${r.length} sentences, ${r.filter(x => oud[x.t]).length} already done`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), wat = /^--/.test(a[0] || '') ? a.shift() : '', taal = wat === '--sleutels' && TALEN.indexOf(a[0]) >= 0 ? [a.shift()] : TALEN, kies = a.length && wat !== '--mal' ? a.map(f => path.basename(f, '.js') + '.js') : bestanden();
  if (wat === '--kaal') { let n = 0; kies.forEach(f => zinnen(f).forEach(r => { const w = r.laad ? 'vt() in a list that is made at the start, use tools/zinnen_lijst.txt' : r.plak ? 'glued: write the whole sentence' : r.soort === 'bare' && !mag(r) ? r.plek || r.diep || '?' : ''; if (w) { n++; console.log(`${r.f}:${r.l}:${r.k}  ${w}  ${kort(r.t, 110)}`); } })); const o = kies.reduce((s, f) => s + zinnen(f).filter(x => x.soort === 'unsure' && !mag(x)).length, 0); if (o) console.log(`${o} single words that can be a text or a name; see them with: node tools/taalzinnen.mjs FILE`); console.log(n ? `${n} to solve` : 'all good'); process.exit(n ? 1 : 0); }
  else if (wat === '--mens') {
    const WOORD = /naam|Naam|[tT]ekst|Zeg|klein1|hoofdL|vt\(|vt`|\.(t|uit|n|wat|z|zeg)\b(?!\()|pick\(|Datum|dagKort|watErin|cadeau|avT2|inh\(|\.say|lees\(|sterren\(|telw|sterTekst|aantal\(|weer\(|Maker|GROEP|RKPROC|^(wat|heel|geleden|kwijt|say|clue|cat|dag|dagen|x|w|got|nd|een\[0\]|veel\[1\]|t\[[01]\]|s\[[01]\])$/i; let tot = 0;
    kies.forEach(f => { const r = uniek(zinnen(f).filter(telt).filter(x => !mag(x))), w = r.filter(x => x.waarden.some(v => WOORD.test(v))), los = r.filter(x => !x.waarden.length && /^[a-zà-ÿ]+(&nbsp;|\s)*$/.test(zicht(x.t))); if (!w.length && !los.length) return; tot += w.length + los.length; console.log(`\n# ${f}: ${w.length} with a word inside, ${los.length} loose words`); w.forEach(x => console.log(`- line ${x.l}: ${kort(x.t, 120)}  (${x.waarden.map((v, i) => `{${i}} = ${kort(v, 50)}`).join('; ')})`)); if (los.length) console.log('- loose: ' + los.map(x => `${x.t.trim()} (${x.l})`).join(', ')); }); console.log(`\n${tot} places`);
  }
  else if (wat === '--sleutels') { const n = sleutels(kies, taal); console.log(n ? `${n} to solve` : 'all good'); process.exit(n ? 1 : 0); }
  else if (wat === '--mal') { if (TALEN.indexOf(a[0]) < 0 || !a[1]) { console.log('--mal en-US|en-GB|pt-BR FILE'); process.exit(2); } a.slice(1).forEach(f => maakMal(a[0], path.basename(f, '.js') + '.js')); }
  else if (a.length) kies.forEach(f => { const r = zinnen(f).filter(x => /^(bare|ready|list|unsure)$/.test(x.soort) && !mag(x)); let laatst = ''; console.log(`# ${f}: ${r.filter(x => x.soort !== 'unsure').length} sentences\n`); r.forEach(x => { const w = (x.boven || 'loose') + (x.spel.length ? ', the game ' + x.spel.join(', ') : ''); if (w !== laatst) { console.log(`\n## ${w}\n`); laatst = w; } console.log(`- line ${x.l}, ${x.plek || 'place: ' + (x.diep || '?')}${x.soort === 'unsure' ? ', UNSURE: a text or a name?' : telt(x) ? '' : ', without vt'}: \`${x.t.replace(/\s+/g, ' ')}\`${x.waarden.length ? '  (' + x.waarden.map((v, i) => `{${i}} = ${kort(v, 60)}`).join('; ') + ')' : ''}`); }); });
  else { const T = { ready: 0, bare: 0, unsure: 0, content: 0, words: 0 }; console.log('file                 ready   bare unsure content  words to translate'); kies.forEach(f => { const r = zinnen(f).filter(x => !mag(x)), n = k => r.filter(x => k === 'ready' ? telt(x) : x.soort === k).length, w = uniek(r.filter(x => x.soort === 'bare' || telt(x))).reduce((s, x) => s + zicht(x.t).split(' ').length, 0); ['ready', 'bare', 'unsure', 'content'].forEach(k => { T[k] += n(k); }); T.words += w; if (r.length) console.log(f.padEnd(20) + ['ready', 'bare', 'unsure', 'content'].map(k => String(n(k)).padStart(6)).join(' ') + String(w).padStart(8)); }); console.log('together'.padEnd(20) + ['ready', 'bare', 'unsure', 'content'].map(k => String(T[k]).padStart(6)).join(' ') + String(T.words).padStart(8)); }
}
