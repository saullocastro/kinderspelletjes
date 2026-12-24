// Proves the shape of the language files with the Dutch content: it fits, the shared steps in src/inhoud.js say exactly what the app says now,
// and tools/taalcheck.mjs finds a mistake in every part.      node tests/inhoud_nl.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, bron, nederlands, inhoudSamen, inhoudTijd, inhoudGeld, inhoudKrant, inhoudLid } from '../tools/taal_nl.mjs';
import { check, DELEN } from '../tools/taalcheck.mjs';
const B = bron(), NL = nederlands(); let fouten = 0; const goed = (ok, t) => { console.log((ok ? 'ok    ' : 'FAIL  ') + t); if (!ok) fouten++; };

// 1. All Dutch content passes the checker
const u = check('nl-NL', NL), e = [].concat(...Object.keys(u).map(k => u[k].error.map(x => k + ': ' + x))); goed(!e.length && Object.keys(u).length === DELEN.length, `${DELEN.length} parts of Dutch content, ${e.length} errors ${e.slice(0, 5).join(' / ')}`);

// 2. Boskrant: every sentence gives the same gap, choices, tip and rule as the app
let n = 0; const anders = [];
NL.krant.niveau.forEach((N, L) => Object.keys(N).forEach(s => { const o = B.BK[L][s].split('\n'); N[s].split('\n').forEach((r, i) => {
  const v = inhoudKrant(s, NL.krant.soort[s], r), w = B.krantVraag(s, o[i]); n++;
  const a = [v.id.replace(/^[^:]+/, B.BKNAAM[s]), v.begin, v.kop, v.goed, v.na, v.eind, v.woord, v.zin, v.o.slice().sort().join(), v.tip, v.regel], b = [w.id, w.begin, w.kop, w.goed, w.na, w.eind, w.woord, w.zin, w.o.slice().sort().join(), B.krantTip(w), B.krantRegel(w)];
  a.forEach((x, k) => { if (x !== b[k]) anders.push(`${x} <> ${b[k]}`); });
}); })); goed(!anders.length && n > 400, `Boskrant: ${n} sentences the same ${anders.slice(0, 3).join(' / ')}`);

// 3. The clock: all times of the day, in four ways
let k = 0; const klok = []; for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) ['', 'dag', 'digi', 'digi24'].forEach(hoe => { k++; const a = inhoudTijd(NL.klok, h, m, hoe), b = B.tijdTekst(h, m, hoe); if (a !== b) klok.push(`${a} <> ${b}`); }); goed(!klok.length, `clock: ${k} times the same ${klok.slice(0, 3).join(' / ')}`);
// 4. Money
const geld = []; for (let v = 5; v <= 2000; v += 5) [false, true].forEach(h => { if (h && v % 100) return; const a = inhoudGeld(NL.geld, NL.reken, v, h), b = B.euro(v, h); if (a !== b) geld.push(`${a} <> ${b}`); }); goed(!geld.length, `money: all amounts to 20 euro the same ${geld.slice(0, 3).join(' / ')}`);
// 5. The sentences that taal_nl.mjs writes down itself are really in the app
const bronnen = fs.readdirSync(path.join(ROOT, 'src')).filter(f => /\.js$/.test(f) && !/^inhoud|muziek-noten/.test(f)).map(f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')).join('\n'), stuk = [];
[...['kies', 'hoofd', 'van', 'om', 'welk', 'ligt'].map(x => NL.regio[x]), NL.land.hoofd, NL.land.van, NL.kleur.alleen, NL.kleur.nu, NL.kleur.kort, NL.leer.en.naar, NL.leer.en.uit, NL.leer.en.dit].forEach(t => t.split(/\{\w+\}/).forEach(d => { d = d.trim(); if (d.length > 3 && bronnen.indexOf(d) < 0) stuk.push(d); })); goed(!stuk.length, `the question sentences are in the app ${stuk.join(' / ')}`);

// 6. A mistake in every part is found
const kopie = () => JSON.parse(JSON.stringify(NL)), krant = (t, r) => { const s = Object.keys(t.krant.niveau[0])[0]; t.krant.niveau[0][s] += '\n' + r; };
const FOUT = [
  ['spel', 'a missing name', t => { delete t.spel.Memory; }], ['spel', 'two games with one name', t => { t.spel.Memory = 'Tellen'; }], ['plaat', 'a missing picture', t => { delete t.plaat.vis; }], ['plaat', 'two pictures with one name', t => { t.plaat.vis = 'zon'; }], ['achter', 'a missing name', t => { delete t.achter.bos; }], ['kleding', 'a name that is too long', t => { t.kleding.muts = 'een heel erg lange gebreide muts'; }], ['wiebel', 'four names', t => { t.wiebel.pop(); }],
  ['klank', 'an unknown name', t => { t.klank.koe = 'koe'; }], ['japans', 'an empty text', t => { t.japans['een kat'] = ''; }], ['schaak', 'a missing piece', t => { delete t.schaak.q; }], ['muziek', 'a missing title', t => { delete t.muziek['Für Elise']; }], ['reken', 'two times the same sign', t => { t.reken.duizend = ','; }],
  ['klok', 'the same words for two times', t => { t.klok.t[15] = '10 over {u}'; }], ['klok', 'a day part that is not clear', t => { t.klok.dag[2][1] = t.klok.dag[0][1]; }], ['geld', 'an amount that cannot be paid', t => { t.geld.niveau[1].g = [20, 50, 100, 200, 500, 1000]; }], ['geld', 'an unknown coin', t => { t.geld.niveau[0].g.push(5000); }], ['maat', 'inches between the tens', t => { t.maat.tien.push(['ft', 'in', 12, ['foot', 'feet'], ['inch', 'inches']]); }],
  ['kleur', 'a sentence without a place for the colour', t => { t.kleur.nu = 'Nu de {v}!'; }], ['letters', 'one gift letter', t => { t.letters.cadeau = 'e'; }], ['lees', 'a word that is too long', t => { t.lees[0] += ' olifant'; }], ['lees', 'a picture that does not exist', t => { t.lees[1] += ' stoel'; }], ['hoort', 'a picture used twice', t => { t.hoort[0][1] = 'kaas'; }], ['begin', 'another first letter', t => { t.begin[0][0] += ' vis'; }], ['geenbegin', 'a picture that does not exist', t => { t.geenbegin += ' xylofoon'; }],
  ['zoek', 'a word twice', t => { t.zoek += ' ' + t.zoek.split(' ')[0]; }], ['tegen', 'a word in two pairs', t => { t.tegen += ' groot/mini'; }], ['raad', 'a clue with the word in it', t => { t.raad[1][0] = ['vulkaan', 'Een vulkaan spuwt lava']; }], ['raad', 'two words', t => { t.raad[2][0][0] = 'rode kool'; }], ['kruis', 'only long words', t => { t.kruis = t.kruis.filter(x => x[0].length > 6); }], ['post', 'a comma', t => { t.post[0] = 'kom snel, het regent'; }], ['maak', 'a word that is too long', t => { t.maak[0] += ' brandweerwagen'; }], ['woord', 'a sign', t => { t.woord.letters = 'abc de'; }],
  ['soort', 'too few words', t => { t.soort.landen.w = 'peru chili'; }], ['soort', 'a word twice', t => { t.soort.dieren.w += ' aap'; }], ['quiz', 'the same answer twice', t => { t.quiz.Algemeen.v += '\n1|Hoeveel poten heeft een hond?|vier|drie|drie|zes'; }], ['quiz', 'five answers', t => { t.quiz.Algemeen.v += '\n1|Hoeveel poten heeft een hond?|vier|drie|twee|zes|acht'; }], ['quiz', 'the same question twice', t => { t.quiz.Algemeen.v += '\n' + t.quiz.Algemeen.v.split('\n')[0]; }], ['quiz', 'a question that is too long', t => { t.quiz.Algemeen.v += '\n1|' + 'heel '.repeat(18) + 'lang?|a|b|c|d'; }],
  ['wijs', 'a missing title', t => { delete t.wijs['Jingle Bells']; }], ['regio', 'a town in no region', t => { t.regio.plaats[0][1] = 'xx'; }], ['regio', 'a capital twice', t => { t.regio.r.fr[1] = 'Assen'; }], ['land', 'a missing country', t => { delete t.land[2].br; }], ['leer', 'a trap that is right', t => { const m = t.leer.en.moeilijk.find(x => x[2]); m[2] = m[1]; }], ['lid', 'a picture without an article', t => { t.lid.de = t.lid.de.replace(' zon ', ' '); }], ['krant', 'no gap', t => krant(t, 'De hond blaft.')], ['krant', 'the same word twice', t => krant(t, 'De tr[ei]n rijdt.')], ['krant', 'a sentence without an end', t => krant(t, 'De r[ei]s was lang')], ['krant', 'a rule that is not filled in', t => { t.krant.soort.eiij.regel.ei = 'Onthoud {f}.'; }], ['soort', 'a country that is known twice', t => { t.soort.landen.ook = 'Peru'; }], ['krant', 'choices that are too long', t => krant(t, 'Dit is een z[in].|onnatuurlijk')], ['louis', 'a missing sentence', t => { delete t.louis.hond; }], ['avontuur', 'four worlds', t => { t.avontuur.wereld.pop(); }]
];
const gemist = FOUT.filter(([d, , f]) => { const t = kopie(); f(t); return !check('nl-NL', t, { deel: d })[d].error.length; }), geen = DELEN.filter(d => !FOUT.some(f => f[0] === d));
goed(!gemist.length && !geen.length, `${FOUT.length} mistakes in ${DELEN.length} parts found ${gemist.map(f => f[0] + ': ' + f[1]).concat(geen.map(d => 'no test for ' + d)).join(' / ')}`);

// 7. British on top of American: only the differences
const us = { plaat: { vis: 'fish', regenboog: 'gray rainbow' }, post: ['the color is Gray', 'COLOR'], quiz: { a: 1, b: 2 }, krant: { soort: {}, niveau: [{ s: 'The col[o]r.\nA c[a]t.\nSnail trave[l]ed.|ll|travel' }] }, kruis: [['truck', 'It is big'], ['fall', 'Season'], ['cat', 'It says meow']], naam: 'le, el, or al' }, gb = { anders: 'color>colour gray>grey traveled>travelled truck>lorry', plaat: { vis: 'the gray fish' }, quiz: { a: 3 }, vervang: { fall: '', 'le, el, or al': 'le, el or al', 'It is big': 'It is huge' } }, s = inhoudSamen(us, gb);
goed(JSON.stringify(s) === JSON.stringify({ plaat: { vis: 'the gray fish', regenboog: 'grey rainbow' }, post: ['the colour is Grey', 'COLOUR'], quiz: { a: 3 }, krant: { soort: {}, niveau: [{ s: 'The col[ou]r.\nA c[a]t.\nSnail trave[ll]ed.|l|travel' }] }, kruis: [['lorry', 'It is huge'], ['cat', 'It says meow']], naam: 'le, el or al' }) && us.plaat.vis === 'fish', 'British English takes over the American content with its differences');
// 8. Small things that Dutch does not use: times with a name, choices with a space, articles
const K = Object.assign({}, NL.klok, { vast: { '12:00': 'noon' } }), S = { naam: 'x', tip: 'x.', regel: '{W} is goed.' }, v = inhoudKrant('por', S, '[Por_que] ela riu?|porque por_quê porquê');
goed(inhoudTijd(K, 12, 0, 'dag') === 'noon' && inhoudTijd(K, 12, 0) === '12 uur' && v.o.join() === 'porque,por quê,porquê,Por que' && v.woord === 'por que' && v.zin === 'Por que ela riu?' && inhoudLid({ el: 'pez', la: 'copa_de_oro' }, 'copa de oro') === 'la copa de oro' && inhoudLid({ el: 'pez' }, 'azul') === 'azul', 'noon, choices with a space and articles');
console.log(fouten ? `${fouten} failed` : 'all good'); process.exit(fouten ? 1 : 0);
