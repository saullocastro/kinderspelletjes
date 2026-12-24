// ---------- Hoe heet je? ----------
// De naam staat alleen in het geheugen van dit apparaat. Meer kinderen kunnen hun naam bewaren en wisselen.
const NMAX = 14, NVOL = 6, GOEDN = /^[A-Za-zÀ-ÖØ-öø-ÿŒœŸ](?:[A-Za-zÀ-ÖØ-öø-ÿŒœŸ]|[' -](?=[A-Za-zÀ-ÖØ-öø-ÿŒœŸ]))*$/, groot1 = l => l === 'ß' ? l : l.toUpperCase();
(() => { const ok = n => typeof n === 'string' && n.length <= NMAX && GOEDN.test(n); const net = n => typeof n === 'string' ? n.trim().replace(/\s+/g, ' ') : n; S.namen = [...new Set((Array.isArray(S.namen) ? S.namen : []).map(net).filter(ok))].slice(0, NVOL); S.naam = ok(net(S.naam)) ? net(S.naam) : ''; if (S.naam && !S.namen.includes(S.naam)) S.namen = [S.naam].concat(S.namen).slice(0, NVOL); })();
let begroet = ''; // wie al 'Hoi' heeft gehoord
// Eerste keer 'Hoi Noor!', daarna af en toe alleen de naam
function metNaam(t) { const n = S.naam; if (!n || !t) return t; if (begroet !== n) { begroet = n; return `Hoi ${n}! ${t}`; } return Math.random() < .34 ? `${n}! ${t}` : t; }
// 'Jij bent aan de beurt' wordt 'Noor is aan de beurt'
function persoonlijk(t) { const n = S.naam; return !n || /^(jij|ik|je|u)$/i.test(n) || typeof t !== 'string' ? t : t.replace(/\bJij bent\b/, n + ' is').replace(/\. Jij bent aan de beurt/, '. ' + n + ' is aan de beurt').replace(/\bJij wint\b/, n + ' wint').replace(/\bJij hebt gewonnen\b/, n + ' heeft gewonnen').replace(/^Jij(:| \(rood\)| \d)/, n + '$1').replace(/<br>Jij /, '<br>' + n + ' ').replace('Jij mag nog een keer', n + ' mag nog een keer').replace('Jij kunt niet', n + ' kan niet').replace(/^Jij deed (\d+) zetten/, n + ' deed $1 zetten'); }
const metJouw = t => S.naam ? t.replace(/!$/, '') + `, ${S.naam}!` : t;
// Wat je hoort en leest na een spel: per leeftijd (klein, of groot vanaf 10 jaar) en per aantal sterren.
// Steeds een hele zin zonder naam en een hele zin met naam. 'tegen' is verloren van de Wiebel.
const LOF = {
  klein: {
    3: [['Helemaal goed!', 'Helemaal goed, {n}!'], ['Wauw, drie sterren!', 'Wauw {n}, drie sterren!'], ['Dat kun jij goed!', 'Dat kun jij goed, {n}!'], ['Super gespeeld!', 'Super gespeeld, {n}!']],
    2: [['Goed gedaan!', 'Goed gedaan, {n}!'], ['Dat gaat al heel goed!', 'Dat gaat al heel goed, {n}!'], ['Twee sterren, wat goed!', 'Twee sterren, wat goed, {n}!']],
    1: [['Het is je gelukt!', 'Het is je gelukt, {n}!'], ['Goed volgehouden!', 'Goed volgehouden, {n}!'], ['Je gaf niet op!', 'Je gaf niet op, {n}!']],
    0: [['Bijna! Probeer het nog eens.', 'Bijna, {n}! Probeer het nog eens.'], ['Dat was een lastige. Nog een keer?', 'Dat was een lastige, {n}. Nog een keer?']],
    tegen: [['Deze keer wint de Wiebel. Nog een keer?', 'Deze keer wint de Wiebel, {n}. Nog een keer?']]
  },
  groot: {
    3: [['Sterk gespeeld!', 'Sterk gespeeld, {n}!'], ['Dat was niet makkelijk!', 'Dat was niet makkelijk, {n}!'], ['Drie sterren, netjes!', 'Drie sterren, netjes, {n}!']],
    2: [['Netjes gedaan!', 'Netjes gedaan, {n}!'], ['Goed gespeeld!', 'Goed gespeeld, {n}!']],
    1: [['Gehaald!', 'Gehaald, {n}!'], ['Lastig, maar het lukte!', 'Lastig, {n}, maar het lukte!']],
    0: [['Net niet. Nog een poging?', 'Net niet, {n}. Nog een poging?'], ['Deze was pittig. Nog een poging?', 'Deze was pittig, {n}. Nog een poging?']],
    tegen: [['Deze keer wint de Wiebel. Nog een potje?', 'Deze keer wint de Wiebel, {n}. Nog een potje?']]
  }
};
let LOF0 = '';
function lof(n, age, tegen) {
  const l = LOF[age < 3 ? 'klein' : 'groot'], r = !n && tegen ? l.tegen : l[Math.max(0, Math.min(3, n))], q = pick(r.length > 1 ? r.filter(z => z[0] !== LOF0) : r);
  LOF0 = q[0]; return S.naam ? q[1].replace('{n}', () => S.naam) : q[0];
}
const groet = () => S.naam ? `Hoi ${S.naam}!` : 'Hoe heet jij?';
function wie(api) {
  const c = el('div', 'center wie', '', api.stage); let n = '';
  const zegt = t => { api.say = t; zeg(t); };
  const kiezen = () => {
    if (key) { window.removeEventListener('keydown', key); key = null; }
    c.innerHTML = ''; el('h2', '', 'Wie speelt er nu?', c); const l = el('div', 'wnamen', '', c);
    S.namen.forEach(q => { const r = el('div', 'wrij', '', l); btn('big' + (q === S.naam ? ' b3' : ''), q, r, () => { S.naam = q; begroet = q; save(); good(); zeg(`Hoi ${q}!`); rust(); home(); }); btn('wweg', svg(line('M24 24 L76 76 M76 24 L24 76', 13, 'currentColor'), 100, 100), r, () => { rust(); tick(); weg(q); }, q + ' weghalen'); });
    const o = el('div', 'acties', '', c); if (S.namen.length < NVOL) btn('big b2', 'Nieuwe naam', o, () => { rust(); tick(); n = ''; schrijf(); }); if (S.naam) btn('big b2', 'Zonder naam', o, () => { S.naam = ''; save(); tick(); rust(); home(); }); zegt('Wie speelt er nu? Tik op je naam.');
  };
  const weg = q => { if (key) { window.removeEventListener('keydown', key); key = null; } c.innerHTML = ''; el('h2', '', `${q} weghalen?`, c); el('p', 'tip', 'Alleen de naam gaat weg. Sterren en stickers blijven.', c); const o = el('div', 'acties', '', c); btn('big b2', 'Nee', o, () => { rust(); tick(); kiezen(); }); btn('big weg2', 'Ja', o, () => { rust(); tick(); S.namen = S.namen.filter(v => v !== q); if (S.naam === q) S.naam = ''; save(); S.namen.length ? kiezen() : schrijf(); }); };
  let key = null; const schrijf = () => {
    c.innerHTML = ''; el('h2', '', 'Hoe heet jij?', c); const v = el('div', 'wvak', '', c), kb = el('div', 'toets wkb', '', c); let hoog = true, meer = false;
    // Een hoofdletter aan het begin en na een spatie of streepje
    const toon = () => { const groot = !n || /[ '-]$/.test(n); v.innerHTML = (n ? n.replace(/ /g, '&nbsp;') : '') + '<i></i>'; v.classList.toggle('lang', n.length > 8); if (groot !== hoog || !kb.firstChild) { hoog = groot; toetsen(); } klaar.disabled = !GOEDN.test(n.trim().replace(/[ '-]+$/, '')) || n.length > NMAX; };
    const bij = l => { if (n.length >= NMAX) return bad(); if (!n && /[ '-]/.test(l)) return; if (/[ '-]$/.test(n) && /[ '-]/.test(l)) return; n += l; tick(); if (/[^ '-]/.test(l)) zeg(l.toLowerCase()); toon(); }, terug = () => { n = n.slice(0, -1); tick(); toon(); };
    const toetsen = () => { kb.innerHTML = ''; const L = meer ? [...'éèëêáàäâíìïîóòöôúùüûçñåøæœß'] : [...'abcdefghijklmnopqrstuvwxyz']; L.forEach(l => { const t = hoog ? groot1(l) : l; btn('', t, kb, () => bij(t)).dataset.l = l; }); if (!meer) { btn('', '-', kb, () => bij('-'), 'streepje'); btn('breed', 'spatie', kb, () => bij(' ')); } btn('breed', meer ? 'a b c' : 'é ë ï', kb, () => { meer = !meer; tick(); toetsen(); }, meer ? 'gewone letters' : 'letters met een teken'); btn('breed wis', '⌫', kb, terug, 'letter weghalen'); };
    const o = el('div', 'acties', '', c); if (S.namen.length) btn('big b2', 'Terug', o, () => { rust(); tick(); kiezen(); }); const klaar = btn('big', 'Klaar', o, () => { const q = n.trim().replace(/[-']+$/, '').trim(); if (!GOEDN.test(q) || q.length > NMAX) return bad(); S.naam = q; if (!S.namen.includes(q)) S.namen.push(q); begroet = q; save(); tada(); rust(); home(); zeg(`Hoi ${q}! Wat fijn dat je er bent.`); });
    if (key) window.removeEventListener('keydown', key); key = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { terug(); e.preventDefault(); } else if (e.key === 'Enter') { if (!klaar.disabled) klaar.click(); e.preventDefault(); } else if (e.key.length === 1 && /[A-Za-zÀ-ÖØ-öø-ÿŒœŸ' -]/.test(e.key)) { bij(hoog ? groot1(e.key) : e.key.toLowerCase()); e.preventDefault(); } }; window.addEventListener('keydown', key); toon(); zegt('Hoe heet jij? Typ je naam en tik op klaar.');
  };
  S.namen.length ? kiezen() : schrijf(); return { end: () => key && window.removeEventListener('keydown', key) };
}
const WIE = { name: 'Wie ben jij?', go: wie, say: '', vrij: 1, color: '#f2b134', dark: 1 };
