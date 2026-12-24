// ---------- Hoe heet je? ----------
// De naam staat alleen in het geheugen van dit apparaat. Meer kinderen kunnen hun naam bewaren en wisselen.
const NMAX = 14, NVOL = 6, WEGN = 2, /* zoveel weggehaalde kinderen bewaren we */ GOEDN = /^[A-Za-zÀ-ÖØ-öø-ÿŒœŸ](?:[A-Za-zÀ-ÖØ-öø-ÿŒœŸ]|[' -](?=[A-Za-zÀ-ÖØ-öø-ÿŒœŸ]))*$/, groot1 = l => l === 'ß' ? l : l.toUpperCase();
function namenNa() { const ok = n => typeof n === 'string' && n.length <= NMAX && GOEDN.test(n); const net = n => typeof n === 'string' ? n.trim().replace(/\s+/g, ' ') : n; S.namen = [...new Set((Array.isArray(S.namen) ? S.namen : []).map(net).filter(ok))].slice(0, NVOL + WEGN); S.naam = ok(net(S.naam)) ? net(S.naam) : ''; if (S.naam && !S.namen.includes(S.naam)) S.namen = [S.naam].concat(S.namen).slice(0, NVOL + WEGN); }
namenNa();
let begroet = ''; // wie al 'Hoi' heeft gehoord
// Eerste keer 'Hoi Noor!', daarna af en toe de naam in de zin: 'Noor, hoeveel zie je er?'
function metNaam(t) { const n = S.naam; if (!n || !t) return t; if (begroet !== n) { begroet = n; return `Hoi ${n}! ${t}`; } return Math.random() < .34 ? `${n}, ${klein1(t)}` : t; }
// 'Jij bent aan de beurt' wordt 'Noor is aan de beurt'
function persoonlijk(t) { const n = S.naam; return !n || /^(jij|ik|je|u)$/i.test(n) || typeof t !== 'string' ? t : t.replace(/\bJij bent aan de beurt/, n + ' is aan de beurt').replace(/\bJij wint\b/, n + ' wint').replace(/\bJij hebt gewonnen\b/, n + ' heeft gewonnen').replace(/^Jij(:| \(rood\)| \d)/, n + '$1').replace(/<br>Jij /, '<br>' + n + ' ').replace('Jij mag nog een keer', n + ' mag nog een keer'); }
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
  const los = () => { if (key) { window.removeEventListener('keydown', key); key = null; } c.innerHTML = ''; c.classList.remove('vraagt'); };
  const kiezen = () => {
    samen(); los(); c.classList.add('vraagt'); el('h2', '', 'Wie speelt er nu?', c); const l = el('div', 'wnamen', '', c);
    S.namen.forEach(q => { const r = el('div', 'wrij', '', l), b = btn('big' + (q === S.naam ? ' b3' : ''), `<i aria-hidden="true">${poppetje(q)}</i><span>${q}</span>`, r, () => ga(q)); b.setAttribute('aria-pressed', q === S.naam); btn('wweg', svg(line('M24 24 L76 76 M76 24 L24 76', 13, 'currentColor'), 100, 100), r, () => { rust(); tick(); weg(q); }, q + ' weghalen of de naam veranderen'); });
    const o = el('div', 'acties', '', c); if (S.namen.length < NVOL) btn('big b2', 'Nieuwe naam', o, () => { rust(); tick(); n = ''; schrijf(); }); if (S.naam) btn('big b2', 'Zonder naam', o, () => ga('')); zegt('Wie speelt er nu? Tik op je naam.');
  };
  // Naar een ander kind. Wie nog geen eigen spullen heeft, kiest eerst: verdergaan, of opnieuw beginnen.
  const ga = (q, nieuw, hoe) => {
    samen(); if (!hoe && nieuwNaam(q)) { if (aanbod(q)) { rust(); tick(); return hoeBeginnen(q); } hoe = 'nieuw'; }
    if (!wissel(q, hoe)) { bad(); return meld(api, VOLK); }
    begroet = q; q ? nieuw ? tada() : good() : tick(); rust(); home(); if (hoe === 'nieuw' || q) zeg([q ? `Hoi ${q}!` : '', q && nieuw ? 'Wat fijn dat je er bent.' : '', hoe === 'nieuw' ? 'Kies hoe oud je bent.' : ''].filter(Boolean).join(' '));
  };
  const ZELF = "Diploma's en badges haalt ieder kind zelf.";
  const hoeBeginnen = q => {
    const a = aanbod(q), wie0 = S.naam, veilig = a.toen ? 'Van de andere kinderen verdwijnt niets.' : wie0 ? `Van ${wie0} verdwijnt niets.` : 'Er verdwijnt niets.'; los(); c.classList.add('vraagt');
    el('h2', '', q ? `Hoi ${q}! Hoe wil je beginnen?` : 'Hoe wil je beginnen?', c); const k = el('div', 'hoebeg', '', c);
    btn('big mee', `<i aria-hidden="true">${wSvg(a.o.me.k, a.o.me)}<em>${IC.star}</em></i><b>Verdergaan</b><span>${a.toen ? `Je krijgt de ${sterTekst(a.o)} en de stickers van toen iedereen nog samen speelde.` : wie0 ? `Je krijgt een kopie van alles van ${wie0}.` : 'Je houdt alle sterren en stickers van nu.'}</span>`, k, () => ga(q, 1, 'mee'));
    btn('big b2 nul', `<i aria-hidden="true">${IC.blad}</i><b>Opnieuw beginnen</b><span>Je begint zonder sterren en stickers.</span>`, k, () => { rust(700); tick(); opnieuw(q, veilig); });
    el('p', 'tip', `${veilig} ${ZELF}`, c); btn('big b2', 'Terug', el('div', 'acties', '', c), () => { rust(); tick(); kiezen(); });
    zegt(`${q ? `Hoi ${q}! ` : ''}Hoe wil je beginnen? ${a.toen ? 'Tik op de Wiebel met de ster om verder te gaan met de sterren en stickers van toen iedereen nog samen speelde.' : 'Tik op de Wiebel met de ster om verder te gaan met alles van nu.'} Tik op het blaadje om helemaal opnieuw te beginnen. ${veilig} ${ZELF}`);
  };
  const opnieuw = (q, veilig) => {
    los(); c.classList.add('vraagt'); el('h2', '', 'Helemaal opnieuw beginnen?', c); el('p', 'tip', `Je begint dan met een nieuwe Wiebel, zonder sterren en stickers. ${veilig}`, c); const o = el('div', 'acties', '', c);
    knopI('big', 'kruis', 'Nee, terug', o, () => { rust(); tick(); hoeBeginnen(q); }); knopI('big b2', 'blad', 'Ja, opnieuw beginnen', o, () => ga(q, 1, 'nieuw'));
    zegt(`Wil je helemaal opnieuw beginnen, zonder sterren en stickers? ${veilig} Tik op het blaadje als je dat wilt. Tik op het kruis om terug te gaan.`);
  };
  // Een naam weghalen: eerst een vraag, daarna een knop die je twee tellen vasthoudt. Een klein kind dat overal op tikt, haalt zo niemand weg.
  const weg = q => {
    samen(); const v = PN(q) === S.prof.van ? S : S.prof[PN(q)], van = v && heeftIets(v) ? v : null, W = S.prof.weg; los(); c.classList.add('vraagt'); el('h2', '', `${q} weghalen?`, c);
    const t = !van ? v ? `${q} heeft nog geen sterren of stickers. Alleen de naam en de Wiebel gaan weg.` : `${q} heeft nog geen eigen sterren of stickers. Alleen de naam gaat weg.` : `Dan gaat alles van ${q} van het scherm: de Wiebel, ${sterTekst(van)}, de stickers, het stickerboek, ${dipAantal(van) ? watTekst(van).split(' en ')[1] : 'wat geoefend is'} en het avontuur. Een volwassene kan ${q} later terugzetten. De foto's en de eigen vragen blijven, en van de andere kinderen verdwijnt niets.`;
    el('p', 'tip', t, c); el('p', 'tip', 'Is de naam verkeerd getypt? Verander dan de naam. Dan blijft alles staan.', c); const o = el('div', 'acties', '', c);
    const doe = () => { if (!haalWeg(q)) { bad(); return meld(api, VOLK); } rust(); tick(); S.namen.length ? kiezen() : schrijf(); };
    btn('big', 'Nee', o, () => { rust(); tick(); kiezen(); }); btn('big b2', 'Naam veranderen', o, () => { rust(); tick(); n = q; schrijf(q); });
    btn('big weg2', van ? 'Weghalen' : 'Ja', o, () => {
      if (!van) return doe(); rust(700); tick(); los(); c.classList.add('vraagt'); el('h2', '', 'Vraag het aan een volwassene', c);
      const z = `${q} staat daarna bij Over dit spel. Daar kan een volwassene ${q} terugzetten. De app bewaart de laatste twee kinderen die zijn weggehaald.` + (W.length >= WEGN ? ` Daarom verdwijnt ${W[W.length - 1].n} (${watTekst(W[W.length - 1].o)}) daar dan voorgoed.` : ''); el('p', 'tip', z, c);
      const a = el('div', 'acties', '', c); btn('big', 'Nee, laat staan', a, () => { rust(); tick(); kiezen(); }); houdKnop('big weg2', 'Houd vast om weg te halen', a, doe); zegt(`Vraag het aan een volwassene. ${z} Houd de rode knop twee tellen vast om ${q} weg te halen.`);
    }); zegt(`${q} weghalen? ${t}`);
  };
  let key = null; const schrijf = oud => {
    c.innerHTML = ''; c.classList.remove('vraagt'); el('h2', '', oud ? 'Verander de naam' : 'Hoe heet jij?', c); const v = el('div', 'wvak', '', c), kb = el('div', 'toets wkb', '', c); let hoog = true, meer = false;
    // Een hoofdletter aan het begin en na een spatie of streepje
    const toon = () => { const groot = !n || /[ '-]$/.test(n); v.innerHTML = (n ? n.replace(/ /g, '&nbsp;') : '') + '<i></i>'; v.classList.toggle('lang', n.length > 8); if (groot !== hoog || !kb.firstChild) { hoog = groot; toetsen(); } klaar.disabled = !GOEDN.test(n.trim().replace(/[ '-]+$/, '')) || n.length > NMAX; };
    const bij = l => { if (n.length >= NMAX) return bad(); if (!n && /[ '-]/.test(l)) return; if (/[ '-]$/.test(n) && /[ '-]/.test(l)) return; n += l; tick(); if (/[^ '-]/.test(l)) zeg(l.toLowerCase()); toon(); }, terug = () => { n = n.slice(0, -1); tick(); toon(); };
    const toetsen = () => { kb.innerHTML = ''; const L = meer ? [...'éèëêáàäâãíìïîóòöôõúùüûçñåøæœß'] : [...'abcdefghijklmnopqrstuvwxyz']; L.forEach(l => { const t = hoog ? groot1(l) : l; btn('', t, kb, () => bij(t)).dataset.l = l; }); if (!meer) { btn('', '-', kb, () => bij('-'), 'streepje'); btn('breed', 'spatie', kb, () => bij(' ')); } btn('breed', meer ? 'a b c' : 'é ë ï', kb, () => { meer = !meer; tick(); toetsen(); }, meer ? 'gewone letters' : 'letters met een teken'); btn('breed wis', '⌫', kb, terug, 'letter weghalen'); };
    const o = el('div', 'acties', '', c); if (S.namen.length) btn('big b2', 'Terug', o, () => { rust(); tick(); kiezen(); }); const klaar = btn('big', 'Klaar', o, () => { const q = n.trim().replace(/[-']+$/, '').trim(); if (!GOEDN.test(q) || q.length > NMAX) return bad(); if (!oud) return ga(q, 1); if (q !== oud && S.namen.includes(q)) { bad(); return meld(api, 'Deze naam is er al.'); } if (!hernoem(oud, q)) { bad(); return meld(api, VOLK); } good(); rust(); kiezen(); });
    if (key) window.removeEventListener('keydown', key); key = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { terug(); e.preventDefault(); } else if (e.key === 'Enter') { if (!klaar.disabled) klaar.click(); e.preventDefault(); } else if (e.key.length === 1 && /[A-Za-zÀ-ÖØ-öø-ÿŒœŸ' -]/.test(e.key)) { bij(hoog ? groot1(e.key) : e.key.toLowerCase()); e.preventDefault(); } }; window.addEventListener('keydown', key); toon(); zegt(oud ? 'Verander de naam en tik op klaar.' : 'Hoe heet jij? Typ je naam en tik op klaar.');
  };
  S.namen.length ? kiezen() : schrijf(); return { end: () => key && window.removeEventListener('keydown', key) };
}
const WIE = { name: 'Wie ben jij?', go: wie, say: '', vrij: 1, color: '#f2b134', dark: 1 };
