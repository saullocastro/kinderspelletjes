// ---------- Programmeren: eigen spellen en levels, met de open bibliotheek Blockly ----------
const RI = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// Doolhofje tekenen: # heg, . pad, H huis, b bes
function padTeken(cv, K2, st, im) {
  const x = cv.x, w = K2[0].length, h = K2.length, s = Math.min((cv.w - 16) / w, (cv.h - 16) / h, 96), ox = (cv.w - s * w) / 2, oy = (cv.h - s * h) / 2; if (!(s > 0)) return; x.fillStyle = '#6cab3f'; x.fillRect(0, 0, cv.w, cv.h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = K2[j][i], X = ox + i * s, Y = oy + j * s; if (c === '#') { x.fillStyle = '#4c8a2e'; x.beginPath(); x.arc(X + s / 2, Y + s / 2, s * .42, 0, 7); x.fill(); } else { x.fillStyle = (i + j) % 2 ? '#f2dcae' : '#f8e8c6'; x.fillRect(X, Y, s + .5, s + .5); } if (c === 'H' && im.h.complete) x.drawImage(im.h, X + s * .08, Y + s * .08, s * .84, s * .84); if (st.b.has(j * w + i) && im.b.complete) x.drawImage(im.b, X + s * .22, Y + s * .22, s * .56, s * .56); }
  const X = ox + (st.x + .5) * s, Y = oy + (st.y + .5) * s; if (st.d >= 0) { x.save(); x.translate(X, Y); x.rotate(st.d * Math.PI / 2); x.fillStyle = '#c2386b'; x.beginPath(); x.moveTo(s * .62, 0); x.lineTo(s * .36, -s * .2); x.lineTo(s * .36, s * .2); x.fill(); x.restore(); } if (im.w.complete) x.drawImage(im.w, X - s * .36, Y - s * .5 + (st.au ? Math.sin(Date.now() / 30) * 4 : 0), s * .72, s * .86);
}
const padPlaat = () => ({ h: sprite(pSvg('huis')), b: sprite(berry), w: sprite(wSvg(S.me.k, S.me)) });
const vind = (K2, t) => { for (let j = 0; j < K2.length; j++) { const i = K2[j].indexOf(t); if (i >= 0) return [i, j]; } return null; };
const bessen = K2 => { const s = new Set(); K2.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'b') s.add(j * r.length + i); })); return s; };

// 4-5 jaar (en 6-7): route leggen met pijlen. Vanaf niveau 2 liggen er bessen op de weg die eerst mee moeten.
// Per niveau: veld, bessen, kortste en langste weg, hoeveel richtingen je echt nodig hebt
const PADNIV = [[3, 0, 3, 4, 1], [4, 1, 5, 8, 2], [5, 2, 7, 12, 3], [6, 3, 9, 14, 4]];
function pijlen(api) {
  const [n, nb, kortst, langst, richt] = PADNIV[api.lvl], rondes = 4, s = el('div', 'pijl', '', api.stage), pr = el('div', '', '', s), veld = el('div', 'veld', '', s), rij = el('div', 'route', '', s), kn = el('div', 'pknop', '', s), im = padPlaat(), cv = canvas({ stage: veld }); let q = 0, miss = 0, mis2 = 0, K2, st, van, cmd = [], bezig = false, kort = [], nog = [0, 1, 2, 3];
  const teken = () => { if (K2) { cv.pas(); padTeken(cv, K2, st, im); } }, pijl = d => svg(`<g transform="rotate(${d * 90} 50 50)">${line('M16 50 H80 M54 22 L84 50 L54 78', 15, '#fff')}</g>`, 100, 100);
  // De kortste weg langs alle bessen naar huis; zonder: een richting die niet mag, om te zien of die echt nodig is
  const weg = zonder => {
    const B = [...bessen(K2)], N = n * n, vol = (1 << B.length) - 1, v = new Map([[van, null]]), Q = [van]; for (let k = 0; k < Q.length; k++) {
      const c = Q[k], cel = c % N, m = Math.floor(c / N), x = cel % n, y = Math.floor(cel / n); if (m === vol && K2[y][x] === 'H') { const r = []; let t = c; while (v.get(t)) { r.unshift(v.get(t)[1]); t = v.get(t)[0]; } return r; }
      RI.forEach((r, d) => { const a = x + r[0], b = y + r[1]; if (d === zonder || a < 0 || b < 0 || a >= n || b >= n || K2[b][a] === '#') return; const i = B.indexOf(b * n + a), t = b * n + a + N * (i < 0 ? m : m | 1 << i); if (!v.has(t)) { v.set(t, [c, d]); Q.push(t); } });
    } return null;
  };
  // Elke ronde heeft een richting nodig die nog niet aan de beurt was; na vier rondes zijn ze alle vier nodig geweest
  const maak = () => {
    for (let k = 0; ; k++) {
      const l = range(n * n).map(() => Math.random() < [.2, .26, .28, .28][api.lvl] ? '#' : '.'), vrij = shuf(range(n * n).filter(i => l[i] === '.')); if (vrij.length < nb + 2 || vrij.length === n * n) continue;
      van = vrij[0]; l[vrij[1]] = 'H'; range(nb).forEach(i => { l[vrij[i + 2]] = 'b'; }); K2 = range(n).map(j => l.slice(j * n, j * n + n).join('')); kort = weg(); if (!kort || kort.length < (q || nb ? kortst : 2) || kort.length > langst) continue;
      const nodig = [0, 1, 2, 3].filter(d => !weg(d)); if (k < 4000 && nodig.length < richt || !nodig.some(d => nog.includes(d)) && nog.length) continue;
      nog = nog.filter(d => !nodig.includes(d)); return;
    }
  };
  const rijT = (nu, mis) => { rij.innerHTML = ''; cmd.forEach((d, i) => { const b = btn(i === nu ? 'nu' : i === mis ? 'mis' : '', pijl(d), rij, () => { if (!bezig) { cmd.splice(i, 1); tick(); rijT(); } }, vt('pijl weghalen')); b.className += ' r' + d; }); if (!cmd.length) rij.innerHTML = `<span>${vt('Tik op de pijlen')}</span>`; teken(); };
  const terug = () => { st.x = van % n; st.y = Math.floor(van / n); st.b = bessen(K2); };
  const nieuw = () => { pr.innerHTML = prog(q, rondes); if (q === rondes) return api.win(starsFor(miss, 1, 4)); maak(); st = { d: -1 }; terug(); cmd = []; rijT(); cv.size(); teken(); };
  const start = () => {
    if (bezig || !cmd.length) return; bezig = true; terug(); let i = 0;
    const mis = (zin, w) => { miss++; mis2++; bad(); st.au = 1; teken(); zeg(zin); api.later(() => { st.au = 0; terug(); bezig = false; rijT(-1, w); }, 700); };
    const stap = () => {
      if (K2[st.y][st.x] === 'H' && !st.b.size) { good(); leer(api, 'route', 'way' + n, mis2 < 2); mis2 = 0; q++; return api.later(() => { bezig = false; nieuw(); }, 900); }
      if (i === cmd.length) return st.b.size ? mis(vt('Er ligt nog een bes. Pak eerst alle bessen en ga dan naar huis.')) : mis(vt('Je bent er nog niet. Leg er nog een pijl bij.'));
      rijT(i); const r = RI[cmd[i++]], a = st.x + r[0], b = st.y + r[1]; if (a < 0 || b < 0 || a >= n || b >= n || K2[b][a] === '#') return mis(vt('Oeps, daar kan de Wiebel niet lopen. Tik op de pijl met de rode rand om hem weg te halen.'), i - 1);
      st.x = a; st.y = b; if (st.b.delete(b * n + a)) { note(784, 0, .1); note(988, .08, .14); } else note(440 + i * 30, 0, .08); teken(); api.later(stap, 380);
    }; teken(); api.later(stap, 250);
  };
  [2, 3, 1, 0].forEach(d => btn('r' + d, pijl(d), kn, () => { if (bezig || cmd.length > 13) return; cmd.push(d); tick(); rijT(); }, [vt('rechts'), vt('omlaag'), vt('links'), vt('omhoog')][d]).dataset.d = d); btn('big', metIc(IC.start, vt('Start!')), kn, start); nieuw(); api.stage.kort = () => bezig || q === rondes ? null : kort; api.stage.nodig = () => [0, 1, 2, 3].filter(d => !weg(d)); [im.h, im.w, im.b].forEach(i => { i.onload = teken; });
  api.say = (nb ? vt('Pak eerst alle bessen en breng de Wiebel dan naar huis.') : vt('Breng de Wiebel naar huis.')) + ' ' + (api.age ? vt('Leg de pijlen neer en tik op Start.') : vt('Leg eerst de pijlen neer. Tik dan op de gele knop.')); return { size: () => { cv.size(); teken(); } };
}

// Blokken
const heeftBlokken = () => typeof BLK !== 'undefined' && BLK.default;
let blokKlaar = false, BLOKNL = null; bijTaal(() => { blokKlaar = false; });
const LEN = [10, 25, 50, 100, 150], HOEK = [10, 30, 45, 60, 72, 90, 120, 135, 144, 180], TEL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 18, 24, 36], KLEUR = [['rood', '#e6483d'], ['blauw', '#3f8fd0'], ['groen', '#4c8a2e'], ['paars', '#9a4f9c'], ['oranje', '#f7a13d']];
function blokken() {
  if (blokKlaar) return; blokKlaar = true; const B = BLK.default; BLOKNL = BLOKNL || Object.assign({}, B.Msg); Object.assign(B.Msg, BLOKNL, isNl() ? null : BLOKWOORD.en, TAAL === 'pt-BR' ? BLOKWOORD.pt : null); const o = (l, e) => l.map(v => [v + (e || ''), String(v)]), kant = [[vt('vooruit#als er een pad is ...'), 'v'], [vt('links#als er een pad is ...'), 'l'], [vt('rechts#als er een pad is ...'), 'r']], A = (n, msg, args, kleur, x) => Object.assign({ type: n, message0: msg, args0: args || [], previousStatement: null, nextStatement: null, colour: kleur }, x || {}), D = (n, l) => ({ type: 'field_dropdown', name: n, options: l }), I = n => ({ type: 'input_statement', name: n });
  B.defineBlocksWithJsonArray([
    { type: 'w_start', message0: vt('als je op Start tikt'), nextStatement: null, colour: '#c2386b' }, A('w_v', vt('ga vooruit'), [], '#2d7d9c'), A('w_l', vt('draai naar links ↺'), [], '#2d7d9c'), A('w_r', vt('draai naar rechts ↻'), [], '#2d7d9c'),
    A('w_h', vt('herhaal %1 keer'), [D('N', o(TEL))], '#e0783a', { message1: '%1', args1: [I('A')] }), A('w_t', vt('herhaal tot je thuis bent'), [], '#e0783a', { message1: '%1', args1: [I('A')] }),
    A('w_a', vt('als er een pad is %1'), [D('K', kant)], '#4b4a9c', { message1: '%1', args1: [I('A')] }), A('w_e', vt('als er een pad is %1'), [D('K', kant)], '#4b4a9c', { message1: '%1', args1: [I('A')], message2: vt('anders'), message3: '%1', args3: [I('B')] }), A('w_b', vt('als je net een bes hebt gepakt'), [], '#4b4a9c', { message1: '%1', args1: [I('A')] }),
    A('t_v', vt('teken %1 stappen'), [D('N', o(LEN))], '#2d7d9c'), A('t_l', vt('draai links %1'), [D('N', o(HOEK, '°'))], '#2d7d9c'), A('t_r', vt('draai rechts %1'), [D('N', o(HOEK, '°'))], '#2d7d9c'), A('t_k', vt('kies kleur %1'), [D('N', KLEUR.map((k, i) => [isNl() ? k[0] : inh('kleur').blok[i], String(i)]))], '#4c8a2e')
  ]);
}
// Korte schrijfwijze voor de oplossingen: v l r, h4(..), t(..), al(..), El(..)(..), b(..) = net een bes gepakt; bij tekenen v50 r90
function lees(t) { let p = 0; const lijst = () => { const r = []; while (p < t.length && t[p] !== ')') { if (t[p] === ' ') { p++; continue; } const b = { t: t[p++] }; let m = /^[a-z0-9]*/.exec(t.slice(p))[0]; if (!/[abEhtvlrk]/.test(b.t)) throw new Error(t); if (b.t === 'a' || b.t === 'E') m = m[0]; else m = /^\d*/.exec(m)[0]; b.n = m; p += m.length; if (t[p] === '(') { p++; b.a = lijst(); p++; } if (b.t === 'E') { p++; b.b = lijst(); p++; } r.push(b); } return r; }; return lijst(); }
function bouw(ws, start, t, teken) {
  const maak = b => { const e = ws.newBlock((teken && 'vlrk'.includes(b.t) ? 't_' : 'w_') + (b.t === 'E' ? 'e' : b.t)); e.initSvg(); e.render(); if (b.n) e.setFieldValue(b.n, b.t === 'a' || b.t === 'E' ? 'K' : 'N'); ['a', 'b'].forEach(k => { if (b[k]) hang(e.getInput(k.toUpperCase()).connection, b[k]); }); return e; }, hang = (c, l) => l.forEach(b => { const e = maak(b); c.connect(e.previousConnection); c = e.nextConnection; });
  hang(start.nextConnection, lees(t));
}
// Andersom: het programma van het kind in de korte schrijfwijze
function schrijfwijze(b) {
  const r = [], in2 = k => '(' + schrijfwijze(b.getInputTargetBlock(k)) + ')';
  for (; b; b = b.getNextBlock()) { const t = b.type.slice(2), n = b.getFieldValue('N') || '', k = b.getFieldValue('K') || ''; r.push(t === 'e' ? 'E' + k + in2('A') + in2('B') : t === 'a' || t === 'b' || t === 'h' || t === 't' ? t + k + n + in2('A') : t + n); }
  return r.join(' ');
}
const PAD = [
  [{ k: ['S..H'], o: 'v v v', tip: 'Je hebt drie keer "ga vooruit" nodig.' }, { k: ['S..', '##.', '##H'], o: 'v v r v v', tip: 'Draai bij de bocht naar rechts.' }, { k: ['##H', 'S..', '###'], o: 'v v l v', tip: 'Draai bij de bocht naar links.' }, { k: ['##H', 'b..', 'S##'], d: 3, o: 'v r v v l v', tip: 'De Wiebel kijkt nu omhoog.' }, { k: ['S.b', '##.', 'H..'], o: 'v v r v v r v v', tip: 'Eerst de bes, dan twee keer rechtsaf.' }, { k: ['S.###', '#..##', '##..H'], o: 'v r v l v r v l v v', tip: 'Volg de trap: vooruit, rechts, vooruit, links.' }],
  [{ k: ['S......H'], o: 'h7(v)', max: 2, tip: 'Zet "ga vooruit" in een herhaal-blok.' }, { k: ['S....', '####.', '####.', '####.', '####H'], o: 'h4(v) r h4(v)', max: 5, tip: 'Gebruik twee herhaal-blokken, met een bocht ertussen.' }, { k: ['S.###', '#..##', '##..#', '###..', '####H'], o: 'h4(v r v l)', max: 5, tip: 'Elke trede is hetzelfde: vooruit, rechts, vooruit, links.' }, { k: ['S.b####', '##.####', '##..b##', '####.##', '####..H'], o: 'h2(h2(v) r h2(v) l) h2(v)', max: 9, tip: 'Elke trede is twee stappen.' }, { k: ['b..b..b', '.#####.', 'S#####H'], d: 3, o: 'h2(v) r h6(v) r h2(v)', max: 8, tip: 'Omhoog, opzij, omlaag.' }, { k: ['S....', '####.', '####.', '####.', 'H....'], o: 'h3(h4(v) r)', max: 4, tip: 'Zet een herhaal-blok in een ander herhaal-blok.' }],
  [{ k: ['S..........H'], o: 't(v)', max: 2, tip: 'Herhaal tot je thuis bent.' }, { k: ['S....', '####.', '####.', '####H'], o: 't(v ar(r))', max: 4, tip: 'Kijk na elke stap of er rechts een pad is.' }, { k: ['S.###', '#..##', '##..#', '###.H'], o: 't(v ar(r) al(l))', max: 6, tip: 'Kijk na elke stap rechts en daarna links.' }, { k: ['S.b###', '##.###', '##..b#', '####.#', '###H.#'], o: 't(v ar(r) al(l))', max: 6, tip: 'Kijk na elke stap rechts en links.' }, { k: ['S.....', '#####.', '..H##.', '.####.', '......'], o: 't(v ar(r))', max: 4, tip: 'Deze weg draait steeds naar rechts.' }],
  // voor 10-11 jaar: kiezen met als en anders, met zijpaden die nergens heen gaan
  [{ k: ['S.b#', '##.#', '#b.#', '#.##', '#..H'], o: 't(v ar(r) al(l))', max: 6, tip: 'Kijk na elke stap rechts en daarna links.' }, { k: ['S...b', '##.#.', 'H##..', '.#.#.', 'b....'], o: 't(Ev(v)(r))', max: 4, tip: 'Ga rechtdoor zolang het kan. Kan het niet? Draai dan naar rechts.' }, { k: ['S....', '#.#..', '####b', '#.##.', 'H....'], o: 't(h2(v) ar(r))', max: 5, tip: 'De zijpaden lopen dood. Kijk pas na twee stappen of er rechts een pad is.' }, { k: ['##b####', '##.####', 'S....##', '####.##', '####..b', '####.##', '####H##'], o: 't(v El(l h2(v) r r h2(v) l)(ar(r)))', max: 13, tip: 'Is er links een pad? Haal daar de bes en kom terug. Anders kijk je of je naar rechts moet.' }]
];
const LINKS = 't(El(l v)(Ev(v)(r)))', RECHTS = 't(Er(r v)(Ev(v)(l)))', WEGWIJS = 't(Ev(v b(r))(l))';
const ROB = [
  [{ k: ['S..b', 'H##.', '.##.', 'b..b'], o: 'h4(h3(v) r)', max: 4, tip: 'Vier keer hetzelfde: drie stappen en een bocht.' }, { k: ['S..####', '##.####', '##b..##', '####.##', '####b..', '######.', '######H'], o: 'h3(h2(v) r h2(v) l)', max: 7, tip: 'Twee kleine herhaal-blokken in een grote.' }, { k: ['#b#b#b#', 'S.....H'], o: 'h3(v l v r r v l v)', max: 9, tip: 'Haal een bes, draai om en ga weer terug.' }, { k: ['#b#b#b#', '#.#.#.#', 'S.....H'], o: 'h3(v l h2(v) r r h2(v) l v)', max: 11, tip: 'Net als de vorige, maar de bessen liggen twee stappen ver.' }],
  [{ k: ['.....S', '.#####', 'b##H..', '.####.', '..b...'], d: 2, o: 't(v al(l))', max: 4, tip: 'Deze weg draait steeds naar links.' }, { k: ['S.b###', '##.###', '##b..#', '####.#', '####bH'], o: 't(v ar(r) al(l))', max: 6, tip: 'Kijk na elke stap rechts en links.' }, { k: ['#b##b#b#', 'S......H'], o: 't(al(l v r r v l) v)', max: 9, tip: 'Alleen als er links een pad is, ga je een bes halen.' }, { k: ['#b####b#', 'S......H', '##b#b###'], o: 't(al(l v r r v l) ar(r v l l v r) v)', max: 16, tip: 'Kijk links, kijk rechts, en ga dan vooruit.' }],
  [[7, 5], [9, 7]].map(g => ({ g, o: LINKS, max: 7, tip: ['Loop met je linkerhand langs de heg. Wat doe je als er links een pad is? En als dat er niet is? Tik nog eens voor meer hulp.', 'Is er links een pad? Draai dan naar links en ga vooruit. Is dat er niet? Kijk dan of je vooruit kunt, en draai anders naar rechts.'] })).concat([
    { g: [11, 7], hand: 1, o: RECHTS, max: 7, tip: ['Met je linkerhand langs de heg mis je hier een bes. Welke hand kun je nog meer gebruiken?', 'Verander je programma: kijk eerst of er rechts een pad is. Kun je niet naar rechts en niet vooruit? Draai dan naar links.'] },
    { wei: [11, 9], o: WEGWIJS, max: 8, t: 'De bessen zijn wegwijzers. Ga bij elke bes rechtsaf en bij elke heg linksaf.', tip: ['Kijk eerst of er vooruit een pad is. Wat doe je als je net een bes hebt gepakt?', 'Is er vooruit een pad? Ga dan vooruit, en draai naar rechts als je net een bes hebt gepakt. Is er vooruit geen pad? Draai dan naar links.'] }
  ])
];
function maakDoolhof(w, h) {
  const g = range(h).map(() => Array(w).fill('#')), ga = (x, y) => { g[y][x] = '.'; shuf(RI).forEach(r => { const a = x + r[0] * 2, b = y + r[1] * 2; if (a >= 0 && b >= 0 && a < w && b < h && g[b][a] === '#') { g[y + r[1]][x + r[0]] = '.'; ga(a, b); } }); }; ga(0, 0); g[0][0] = 'S'; g[h - 1][w - 1] = 'H';
  return g;
}
// Loopt een programma door een doolhof, zonder te tekenen. Geeft de vakjes terug, of of het lukt
function loopt2(k, prog2) {
  const p = vind(k, 'S'), b = bessen(k), w = k[0].length, langs = [p[1] * w + p[0]]; let [x, y] = p, d = 0, net = false, n = 0;
  const kan = t => { const r = RI[(d + { v: 0, r: 1, l: 3 }[t]) % 4], c = (k[y + r[1]] || '')[x + r[0]]; return !!c && c !== '#'; }, thuis = () => k[y][x] === 'H';
  const doe = l => l.every(q => { if (++n > 6000) return false; if (q.t === 'v') { if (!kan('v')) return false; x += RI[d][0]; y += RI[d][1]; langs.push(y * w + x); net = b.delete(y * w + x); } else if (q.t === 'l') d = (d + 3) % 4; else if (q.t === 'r') d = (d + 1) % 4; else if (q.t === 't') { while (!thuis()) if (!doe(q.a)) return false; } else if (q.t === 'b') return !net || doe(q.a); else if (q.t === 'E') return doe(kan(q.n) ? q.a : q.b); return true; });
  const goed = doe(lees(prog2)) && thuis() && !b.size; return { goed, langs };
}
// Een doolhof met bessen langs de linkerkant. Met hand: er ligt een bes die je alleen met je rechterhand langs de heg vindt
function bessenhof(l) {
  for (;;) {
    const g = maakDoolhof(l.g[0], l.g[1]), k = g.map(r => r.join('')), w = l.g[0], vrij = p => p.filter((c, i) => p.indexOf(c) === i && k[Math.floor(c / w)][c % w] === '.'), li = vrij(loopt2(k, LINKS).langs), re = vrij(loopt2(k, RECHTS).langs), alleen = re.filter(c => li.indexOf(c) < 0);
    if (l.hand ? alleen.length < 2 : li.length < 3) continue; const b = l.hand ? [pick(alleen)] : []; shuf(l.hand ? re : li).forEach(c => { if (b.length < 3 && b.indexOf(c) < 0) b.push(c); }); b.forEach(c => { g[Math.floor(c / w)][c % w] = 'b'; }); return g.map(r => r.join(''));
  }
}
// Een open wei: bij een bes gaat de weg naar rechts, bij een heg naar links
function maakWei(w, h) {
  for (;;) {
    const g = range(h).map(() => Array(w).fill('.')), pad2 = new Set([0]); let x = 0, y = 0, d = 0, nb = 0, nh = 0, ok = true; g[0][0] = 'S';
    for (let s = 0; ok && s < 9; s++) {
      const n = 2 + rnd(5), bes = nb < 2 || rnd(2); let i = 0; for (; i < n; i++) { const a = x + RI[d][0], b = y + RI[d][1]; if (a < 0 || b < 0 || a >= w || b >= h || g[b][a] === '#') break; if (pad2.has(b * w + a)) { ok = false; break; } x = a; y = b; pad2.add(y * w + x); }
      if (!ok || i < 2) { ok = false; break; } if (s === 8 || nb > 3 && nh > 1) { g[y][x] = 'H'; break; } const a = x + RI[d][0], b = y + RI[d][1], rand2 = a < 0 || b < 0 || a >= w || b >= h;
      if (i === n && bes) { g[y][x] = 'b'; nb++; d = (d + 1) % 4; } else { if (!rand2) { if (pad2.has(b * w + a)) { ok = false; break; } g[b][a] = '#'; } nh++; d = (d + 3) % 4; }
    }
    if (!ok || nb < 3 || nh < 2 || !vind(g, 'H')) continue; range(w * h).forEach(i => { const q = g[Math.floor(i / w)]; if (!pad2.has(i) && q[i % w] === '.' && rnd(4) === 0) q[i % w] = '#'; }); const k = g.map(r => r.join('')); if (loopt2(k, WEGWIJS).goed && !loopt2(k, LINKS).goed && !loopt2(k, RECHTS).goed) return k;
  }
}
// Gedeeld scherm: links het plaatje, rechts de blokken
function werkplaats(api, levels, o) {
  if (!heeftBlokken()) { el('div', 'center', `<h2>${vt('Deze tablet is te oud voor dit spel. Kies een ander spel.')}</h2>`, api.stage); return {}; }
  blokken(); const B = BLK.default; B.common.setParentContainer(document.body); const sch = el('div', 'werk', '', api.stage), kop = el('div', 'wkop', '', sch), pr = el('div', '', '', kop), tel = el('span', '', '', kop), veld = el('div', 'veld', '', sch), tip = el('p', 'wtip', '', sch), kn = el('div', 'wknop', '', sch), bl = el('div', 'wblok', '', sch), cv = canvas({ stage: veld }); let q = 0, miss = 0, mis2 = 0, tip2 = 0, loopt = 0, ws, start, lv, doet = 0, nt = 0, vrij = 0, vrijP = '';
  const ruim = () => { if (ws) { ws.dispose(); ws = null; } }, aantal = () => ws.getAllBlocks(false).length - 1, telT = () => { if (ws) tel.textContent = lv.max ? vt`Blokken: ${aantal()} van ${lv.max}` : vrij ? '' : o.teken2 ? vt`Tekening ${q + 1} van ${levels.length}` : vt`Level ${q + 1}`; };
  const zet = () => { pr.innerHTML = vrij ? '' : prog(q, levels.length); ruim(); bl.innerHTML = ''; const breed = api.stage.clientWidth > api.stage.clientHeight;
    ws = B.inject(bl, { toolbox: { kind: 'flyoutToolbox', contents: o.blokken(lv).map(b => Object.assign({ kind: 'block' }, b)) }, horizontalLayout: !breed, toolboxPosition: breed ? 'start' : 'end', renderer: 'zelos', sounds: false, trashcan: false, media: 'data:,', maxBlocks: lv.max ? lv.max + 1 : Infinity, zoom: { startScale: api.stage.clientWidth < 600 ? .56 : .85, controls: false, wheel: false, pinch: false }, move: { scrollbars: true, drag: true, wheel: false }, theme: B.Theme.defineTheme('wiebel', { base: B.Themes.Zelos, fontStyle: { family: 'Grandstander', weight: '700', size: 13 }, componentStyles: { workspaceBackgroundColour: '#ffffff', flyoutBackgroundColour: '#f0d9a8', flyoutOpacity: 1 } }) });
    start = ws.newBlock('w_start'); start.setDeletable(false); start.setMovable(false); start.initSvg(); start.render(); start.moveBy(16, 16); ws.addChangeListener(telT); telT(); };
  const level = () => { if (q === levels.length) { api.win(starsFor(miss, 2, 6)); const b = api.stage.querySelector('.win .bt'); if (b && o.bewaar) btn('big b2', vt('Tekening bewaren'), b, o.bewaar); return; } const oud = o.houd && ws ? schrijfwijze(start.getNextBlock()) : ''; lv = o.klaar(levels[q]); nt = mis2 = tip2 = 0; tip.textContent = o.opdracht(lv, oud); zet(); if (oud) bouw(ws, start, oud); o.begin(lv); teken(); api.later(teken, 60); }, teken = () => { if (lv) { cv.pas(); o.teken(cv, lv); } };
  function* doe(b) { while (b) { yield { blok: b.id }; const t = b.type.slice(2), n = b.getFieldValue('N'); if (t === 'h') { for (let i = 0; i < +n; i++) yield* doe(b.getInputTargetBlock('A')); } else if (t === 't') { const gezien = new Set(); while (!o.thuis(lv)) { const p = o.plek && o.plek(); if (gezien.has(p)) { yield { nooit: 1 }; return; } gezien.add(p); yield { rust: 1 }; yield* doe(b.getInputTargetBlock('A')); } } else if (t === 'a' || t === 'e') { if (o.pad(lv, b.getFieldValue('K'))) yield* doe(b.getInputTargetBlock('A')); else if (t === 'e') yield* doe(b.getInputTargetBlock('B')); } else if (t === 'b') { if (o.net()) yield* doe(b.getInputTargetBlock('A')); } else if (t !== 'start') yield { doe: t, n }; b = b.getNextBlock(); } }
  const licht = id => { if (ws) ws.highlightBlock(id); }, stop2 = () => { loopt++; licht(null); go.textContent = vt('Start!'); doet = 0; };
  const mis = t => { if (!vrij) { miss++; mis2++; } bad(); tip.textContent = t; teken(); zeg(t); stop2(); const m = loopt; api.later(() => { if (m === loopt) { o.begin(lv); teken(); } }, 1300); };
  const gelukt = () => { if (o.leer && !tip2 && mis2 < 2) leer(api, 'coding', `${o.leer}-${q + 1}`, true); B.DropDownDiv.hideWithoutAnimation(); stop2(); good(); tip.textContent = vt('Goed geprogrammeerd!'); teken(); doet = 1; api.later(() => { doet = 0; q++; level(); }, 1100); };
  const start2 = () => { if (doet === 1) return; if (doet === 2) { stop2(); o.begin(lv); teken(); return; } if (!start.getNextBlock()) { tip.textContent = vt('Sleep eerst blokken onder het roze startblok.'); teken(); return bad(); } o.begin(lv); teken(); doet = 2; go.textContent = vt('Stop'); const m = ++loopt, G = doe(start); let stil2 = 0;
    const stap = () => { if (m !== loopt || !api.ok()) return; for (let k = 0; k < 60; k++) { const r = G.next(); if (r.done && vrij) { stop2(); good(); tip.textContent = vt('Mooi! Met de pijl bewaar je je tekening.'); return teken(); } if (r.done) return o.goed(lv) ? gelukt() : mis(o.fout(lv)); if (r.value.blok) { licht(r.value.blok); continue; } if (r.value.nooit) return mis(o.thuis ? vt('Zo komt de Wiebel nooit thuis. Wat kun je veranderen?') : vt('Dit programma stopt nooit. Wat kun je veranderen?')); if (r.value.rust) { if (++stil2 > 3000) return mis(o.thuis ? vt('Zo komt de Wiebel nooit thuis. Wat kun je veranderen?') : vt('Dit programma stopt nooit. Wat kun je veranderen?')); continue; } const a = o.actie(lv, r.value.doe, r.value.n); if (a) return mis(a); teken(); if (o.vroeg && o.vroeg(lv)) return gelukt(); if (o.tempo(r.value.doe)) return api.later(stap, api.stage.snel ? 8 : o.tempo(r.value.doe)); } api.later(stap, 0); }; stap(); };
  const go = btn('big', vt('Start!'), kn, start2); btn('big b2', vt('Wis'), kn, () => { if (doet) return; start.getNextBlock() && zet(); ws.getAllBlocks(false).length > 1 && zet(); tick(); o.begin(lv); teken(); }); btn('big b2', vt('Tip'), kn, () => { tip2 = 1; leerBadge('asker'); const t = [].concat(lv.tip), z = t[Math.min(nt++, t.length - 1)]; tip.textContent = z; teken(); zeg(z); tick(); }); if (o.bewaar) btn('big b2 bwk', PIJL('currentColor'), kn, o.bewaar, vt('Tekening bewaren'));
  // Vrij tekenen: geen voorbeeld en geen grens. Het programma blijft staan als je heen en weer gaat
  if (o.vrij) { const vk = btn('vrijk', vt('Vrij tekenen'), kop, () => { if (doet || q === levels.length) return; tick(); if (vrij) { vrijP = schrijfwijze(start.getNextBlock()); vrij = 0; vk.textContent = vt('Vrij tekenen'); return level(); } vrij = 1; vk.textContent = vt('Terug naar de opdracht'); lv = o.vrij; nt = 0; tip.textContent = vt('Teken wat je wilt. Met de pijl bewaar je je tekening.'); zet(); if (vrijP) bouw(ws, start, vrijP, 1); o.begin(lv); teken(); }); }
  api.stage.los = () => { if (doet || !lv || vrij || q === levels.length) return; api.stage.snel = 1; zet(); bouw(ws, start, lv.o, o.teken2); if (lv.max && aantal() > lv.max) throw new Error('te veel blokken: ' + lv.o); start2(); }; api.stage.q = () => q;
  level(); return { size: () => { B.DropDownDiv.hideWithoutAnimation(); cv.size(); teken(); if (ws) B.svgResize(ws); }, end: () => { loopt++; ruim(); if (heeftBlokken() && B.WidgetDiv) { B.WidgetDiv.hide(); B.DropDownDiv.hideWithoutAnimation(); } } };
}
function looppad(api, levels, houd) {
  const im = padPlaat(); let st; const kan = (lv, k) => { const r = RI[(st.d + { v: 0, r: 1, l: 3 }[k]) % 4], c = (lv.k[st.y + r[1]] || '')[st.x + r[0]]; return !!c && c !== '#'; }, thuis = lv => lv.k[st.y][st.x] === 'H';
  const stap = PAD.indexOf(levels), o = { thuis, houd, leer: stap < 0 ? 5 + ROB.indexOf(levels) : stap + 1, pad: kan, net: () => !!st.net, plek: () => [st.x, st.y, st.d, st.b.size, st.net].join(), klaar: l => l.g ? Object.assign({}, l, { k: bessenhof(l) }) : l.wei ? Object.assign({}, l, { k: maakWei(l.wei[0], l.wei[1]) }) : l, opdracht: (l, oud) => l.t ? l.t : oud ? vt('Je programma staat er nog. Pakt het hier ook alle bessen?') : bessen(l.k).size ? vt('Pak alle bessen en breng de Wiebel naar huis.') : vt('Breng de Wiebel naar huis.'), begin: l => { const p = vind(l.k, 'S'); st = { x: p[0], y: p[1], d: l.d || 0, b: bessen(l.k) }; }, teken: (cv, l) => padTeken(cv, l.k, st, im), tempo: () => 300,
    actie: (l, a) => { if (a === 'l') st.d = (st.d + 3) % 4; else if (a === 'r') st.d = (st.d + 1) % 4; else { if (!kan(l, 'v')) { st.au = 1; return vt('Au! Daar staat een heg.'); } st.x += RI[st.d][0]; st.y += RI[st.d][1]; const i = st.y * l.k[0].length + st.x; st.net = st.b.delete(i); if (st.net) note(820, 0, .08); else note(460, 0, .05); } return ''; },
    vroeg: l => thuis(l) && !st.b.size, goed: l => thuis(l) && !st.b.size, fout: l => thuis(l) ? vt('Je bent thuis, maar je mist nog bessen.') : vt('Nog niet thuis. Welk blok mist er?'),
    blokken: l => { const d = l.o, b = [{ type: 'w_v' }, { type: 'w_l' }, { type: 'w_r' }]; if (/h/.test(d)) b.push({ type: 'w_h', fields: { N: '3' } }); if (/t/.test(d)) b.push({ type: 'w_t' }); if (/a|E/.test(d)) b.push({ type: 'w_a' }); if (/E/.test(d)) b.push({ type: 'w_e' }); if (/b/.test(d)) b.push({ type: 'w_b' }); return b; } };
  const r = werkplaats(api, levels, o); [im.h, im.b, im.w].forEach(i => { i.onload = () => api.ok() && r.size && r.size(); }); return r;
}
const FIG = [
  [{ s: [110, 110, 0], o: 'v100 r90 v100', tip: 'Teken 100, draai rechts 90 graden, teken weer 100.' }, { s: [110, 110, 0], o: 'v100 r90 v100 r90 v100 r90 v100', tip: 'Een vierkant heeft vier zijden en hoeken van 90 graden.' }, { s: [85, 95, 0], o: 'v50 r90 v50 l90 v50 r90 v50 l90 v50', tip: 'Draai om de beurt naar rechts en naar links.' }, { s: [110, 120, 0], o: 'v100 r120 v100 r120 v100', tip: 'Draai bij elke punt 120 graden.' }],
  [{ s: [110, 110, 0], o: 'h4(v100 r90)', max: 3, tip: 'Vier keer: tekenen en draaien.' }, { s: [135, 116, 0], o: 'h6(v50 r60)', max: 3, tip: 'Zes zijden, dus zes keer. Draai steeds 60 graden.' }, { s: [85, 130, 0], o: 'h5(v150 r144)', max: 3, tip: 'Vijf punten, en draai steeds 144 graden.' }, { s: [110, 150, 0], o: 'h4(v100 r90) l60 v100 r120 v100', max: 7, tip: 'Eerst een vierkant met een herhaal-blok. Draai dan 60 graden naar links voor het dak.' }],
  [{ s: [60, 180, 0], o: 'h4(h3(v50 r120) v50)', max: 5, tip: 'Teken een driehoek, schuif 50 op, en herhaal dat.' }, { s: [160, 160, 0], o: 'h8(v100 r180 v100 r135)', max: 5, tip: 'Ga heen, draai om, ga terug en draai dan 135 graden.' }, { s: [160, 103, 0], o: 'h36(v10 r10)', max: 3, tip: 'Een cirkel is heel vaak een klein stapje en een klein bochtje.' }, { s: [160, 160, 0], o: 'h6(h4(v100 r90) r60)', max: 5, tip: 'Teken een vierkant, draai 60 graden, en doe dat zes keer.' }]
];
function tekenwiebel(api) {
  const me = sprite(wSvg(S.me.k, S.me)); let st, lijn = [], doel, laatste = []; const loop2 = (l, f, n) => { (function ga(L) { L.forEach(b => { if (b.t === 'h') for (let i = 0; i < +b.n; i++) ga(b.a); else f(b.t, b.n); }); })(lees(l)); }, zet = (s, r, t, n) => { if (t === 'v') { const a = s.h * Math.PI / 180, x = s.x + n * Math.cos(a), y = s.y + n * Math.sin(a); r.push([s.x, s.y, x, y, s.k]); s.x = x; s.y = y; } else if (t === 'k') s.k = KLEUR[n][1]; else s.h += t === 'r' ? +n : -n; };
  const punten = L => { const p = []; L.forEach(l => { const n = Math.max(1, Math.round(Math.hypot(l[2] - l[0], l[3] - l[1]) / 5)); for (let i = 0; i <= n; i++) p.push([l[0] + (l[2] - l[0]) * i / n, l[1] + (l[3] - l[1]) * i / n]); }); return p; }, dekt = (a, b) => a.every(p => b.some(q => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 5));
  const maak = () => { const l = lijn.length ? lijn : laatste; if (!l.length) return ''; const X = l.map(q => q[0]).concat(l.map(q => q[2])), Y = l.map(q => q[1]).concat(l.map(q => q[3])), x = Math.min(0, ...X) - 10, y = Math.min(0, ...Y) - 10, b = [x, y, Math.max(320, ...X) + 10 - x, Math.max(320, ...Y) + 10 - y].map(getal); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}" width="${b[2] * 2}" height="${b[3] * 2}"><rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="#ffffff"/><g fill="none" stroke-width="5" stroke-linecap="round">${l.map(q => `<path d="${pad([[q[0], q[1]], [q[2], q[3]]])}" stroke="${q[4]}"/>`).join('')}</g></svg>`; };
  return werkplaats(api, FIG[api.d], { teken2: true, vrij: { s: [160, 160, 0], o: '', vrij: 1, tip: [vt('Herhaal: teken 100 stappen en draai 144 graden. Vijf keer, en je hebt een ster.'), vt('Zet een figuur in een herhaal-blok en draai na elk figuur een stukje.'), vt('Kies steeds een andere kleur voor een regenboog van lijnen.')] }, bewaar: bewaren(api, maak), klaar: l => l, opdracht: () => vt('Teken de grijze lijnen na.'), thuis: () => true, pad: () => false, begin: l => { const s = { x: l.s[0], y: l.s[1], h: l.s[2], k: KLEUR[0][1] }; doel = []; loop2(l.o, (t, n) => zet(s, doel, t, n)); st = { x: l.s[0], y: l.s[1], h: l.s[2], k: KLEUR[0][1] }; if (lijn.length) laatste = lijn; lijn = []; }, actie: (l, t, n) => { zet(st, lijn, t, +n); note(t === 'v' ? 500 : 420, 0, .04); return lijn.length > 2000 ? vt('Dat zijn te veel lijnen.') : ''; }, tempo: t => t === 'k' ? 0 : 130, goed: () => dekt(punten(doel), punten(lijn)) && dekt(punten(lijn), punten(doel)), fout: () => vt('Bijna! Kijk waar jouw lijn van de grijze lijn afwijkt.'),
    blokken: l => [{ type: 't_v', fields: { N: api.d ? '50' : '100' } }, { type: 't_r', fields: { N: '90' } }, { type: 't_l', fields: { N: '90' } }].concat(api.d || l.vrij ? [{ type: 'w_h', fields: { N: '4' } }] : [], [{ type: 't_k' }]),
    teken: cv => { const x = cv.x, z = Math.min(cv.w, cv.h) / 320; x.setTransform(cv.c.width / cv.w, 0, 0, cv.c.height / cv.h, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.w, cv.h); x.save(); x.translate((cv.w - 320 * z) / 2, (cv.h - 320 * z) / 2); x.scale(z, z); x.lineCap = 'round'; const L = (l, b, k) => l.forEach(q => { x.strokeStyle = k || q[4]; x.lineWidth = b; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); }); L(doel, 11, '#d5dbdc'); L(lijn, 5); x.translate(st.x, st.y); x.rotate(st.h * Math.PI / 180); x.fillStyle = '#c2386b'; x.beginPath(); x.moveTo(26, 0); x.lineTo(13, -9); x.lineTo(13, 9); x.fill(); x.rotate(-st.h * Math.PI / 180); if (me.complete) x.drawImage(me, -13, -17, 26, 31); x.restore(); } });
}
const blok = (y, w, k, x) => R(x || 10, y, w, 18, k, 6) + R((x || 10) + 10, y + 16, 12, 5, k, 2);
GAMES[0].push(G_('Pijlenpad', pijlen, 'Leg de weg naar huis.', R(6, 30, 40, 40, '#2d7d9c', 9) + line('M14 50 H36 M27 40 L38 50 L27 60', 6, '#fff') + mini('huis', 50, 26, .46)));
GAMES[2].push(G_('Wiebelpad', a => looppad(a, PAD[a.lvl]), 'Bouw een programma met blokken en breng de Wiebel naar huis.', blok(14, 56, '#c2386b') + blok(34, 70, '#2d7d9c') + blok(54, 62, '#2d7d9c') + blok(74, 76, '#e0783a')));
GAMES[3].push(G_('Tekenwiebel', tekenwiebel, 'Bouw een programma dat de grijze lijnen natekent.', P(starPath(50, 52, 42, 20), '#fff') + line('M50 10 L60 36 L90 38 L66 56 L75 86', 6, '#e6483d') + at(wiebel(0, {}), 60, 62, .15)));
GAMES[4].push(G_('Bessenrobot', a => looppad(a, ROB[a.d], true), 'Programmeer de Wiebel: pak alle bessen en ga naar huis.', R(22, 30, 56, 44, '#d9dde0', 10) + line('M50 30 V16', 5, '#d9dde0') + C(50, 13, 6, '#e6483d') + eye(38, 48, 8) + eye(62, 48, 8) + line('M40 64 H60', 5) + R(30, 78, 40, 12, '#8f9aa0', 5)));
