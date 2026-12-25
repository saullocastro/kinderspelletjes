// ---------- Taal ----------
// De Nederlandse zin is de sleutel: vt('Hoeveel zie je er?') of vt`Nog ${n} stukken`. In het Nederlands komt precies die zin terug.
// Wat nog niet vertaald is, blijft Nederlands; tools/taalzinnen.mjs --sleutels wijst dat aan. Hoe het werkt, staat in tools/TAALPLAN.md.
// Van taal wisselen gaat zonder opnieuw laden, want elk kind heeft een eigen taal. Daarom maakt niets hier bij het begin al een vertaalde tekst.
//
// TALENKLAAR = true: de vlag en alle talen zijn te zien. Met false speelt iedereen in het Nederlands en ziet niemand iets van de andere talen;
// dan staan die alleen in release/Wiebelwoud-talen.html, voor vertalers en tests. build.py zet daar WWTALEN aan.
const TALENKLAAR = true, TALENAAN = TALENKLAAR || !!window.WWTALEN;
const TALEN = { 'nl-NL': { n: 'Nederlands', v: 'nl' }, 'en-US': { n: 'English (US)', v: 'us' }, 'en-GB': { n: 'English (UK)', v: 'gb' }, 'pt-BR': { n: 'Português (Brasil)', v: 'br' } };
let TAAL = 'nl-NL', ZIN = {};
const heeftTaal = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(TALEN, k), isNl = () => TAAL === 'nl-NL';
// De zinnen per taal, uit src/zinnen/. Brits is Amerikaans met de Britse spelling, en daaroverheen de zinnen die echt anders zijn
const ZINT = {}, ZINNEN = (taal, o) => { ZINT[taal] = Object.assign(ZINT[taal] || {}, o); };
let ZINGB = null;
function zinnenVan(k) {
  if (k !== 'en-GB') return ZINT[k] || {}; if (ZINGB) return ZINGB;
  return ZINGB = Object.assign(inhoudSamen({ z: ZINT['en-US'] || {} }, { anders: (INHOUD['en-GB'] || {}).anders }).z, ZINT['en-GB'] || {});
}
// Voor de tests: elke vertaalde tekst krijgt haken en wordt een derde langer, en GEMIST zijn de zinnen zonder vertaling
const PROEFTAAL = !!window.WWPROEFTAAL, GEMIST = new Set(); let TEVROEG = [], BEGONNEN = false;
function vt(s, ...v) {
  const k = typeof s === 'string' ? s : s.reduce((a, b, i) => a + '{' + (i - 1) + '}' + b); if (!BEGONNEN) TEVROEG.push(k);
  let r = isNl() ? undefined : ZIN[k]; if (!r) { if (!isNl()) GEMIST.add(k); r = k.split('#')[0] || k; }
  if (PROEFTAAL && !isNl()) r = '⟦' + r + '~'.repeat(Math.ceil(r.length / 3)) + '⟧';
  return v.length ? r.replace(/\{(\d+)\}/g, (m, i) => v[i]) : r;
}
// Lijsten die bij het begin worden gemaakt, blijven in het Nederlands staan. zinnenIn(LEER, 't zin') zorgt dat elke t en zin daarin pas
// vertaald wordt op het moment dat iemand hem leest. Zonder namen: elke tekst in het hele voorwerp, ook in lijsten.
function zinnenIn(o, namen, diep) {
  const n = namen && (Array.isArray(namen) ? namen : namen.split(' ')); if (!o || typeof o !== 'object' || diep > 8) return o;
  Object.keys(o).forEach(k => {
    const d = Object.getOwnPropertyDescriptor(o, k); if (d.get) return; const v = o[k], mag = !n || n.indexOf(k) >= 0;
    if (typeof v === 'string') { if (mag && v) Object.defineProperty(o, k, { get: () => vt(v), set: x => Object.defineProperty(o, k, { value: x, writable: true, enumerable: true, configurable: true }), enumerable: true, configurable: true }); }
    else if (v && typeof v === 'object') zinnenIn(v, mag ? null : n, (diep || 0) + 1);
  });
  return o;
}
// ---------- Inhoud ----------
// Eén manier om iets te vragen dat per taal anders is: inh('klok', KLOKNL). Het Nederlands staat bij het spel zelf, de rest in inhoud_*.js.
let INHGB = null; const inhoudNu = () => { if (TAAL !== 'en-GB') return INHOUD[TAAL] || {}; return INHGB = INHGB || inhoudSamen(INHOUD['en-US'], INHOUD['en-GB']); };
const inh = (deel, nl) => isNl() ? nl : inhoudNu()[deel];
// De naam van een spel of een plaatje. De Nederlandse naam blijft de sleutel, ook in de opslag
const uitInh = (deel, k) => { const o = isNl() ? null : inhoudNu()[deel]; let r = o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : k; if (o && r === k && o[k] === undefined) GEMIST.add(deel + ': ' + k); return r; };
// Schermen die geen spel zijn, zoals Voor ouders, staan niet in de inhoud maar bij de zinnen
const spelNaam = k => !k || isNl() ? k : (inhoudNu().spel || {})[k] === undefined ? vt(k) : uitInh('spel', k), plaatNaam = k => uitInh('plaat', k);
// Rekentekens: in het Nederlands 12 : 3 en 1,5, elders 12 ÷ 3, en in het Engels 1.5. somT() staat overal waar een som op het scherm komt
const KOMMA = () => isNl() ? ',' : inh('reken').komma, DEEL = () => isNl() ? ':' : inh('reken').deelteken, somT = t => isNl() || typeof t !== 'string' ? t : t.replace(/ : /g, ` ${DEEL()} `);
// ---------- Wisselen ----------
// Wat een spel onthoudt en per taal anders is: bijTaal(() => { TIPS = null; }) maakt het leeg als de taal verandert
const BIJTAAL = [], bijTaal = f => { BIJTAAL.push(f); };
// Een lijst die per taal anders is: pas gemaakt als iemand erom vraagt, dan onthouden tot de taal verandert
const perTaal = f => { let w, is = false; bijTaal(() => { w = undefined; is = false; }); return () => { if (!is) { w = f(); is = true; } return w; }; };
function taalZet(k) {
  if (!heeftTaal(k)) k = 'nl-NL'; if (k === TAAL) return false; stil(); TAAL = k; ZIN = isNl() ? {} : zinnenVan(k);
  document.documentElement.lang = isNl() ? 'nl' : k; BIJTAAL.forEach(f => f()); stemNaar(); return true;
}
// De taal van het apparaat, of null als wij die taal niet hebben
const taalVan = l => { for (const q of l) { const s = String(q).replace('_', '-').toLowerCase(), b = s.split('-')[0]; if (b === 'nl') return 'nl-NL'; if (b === 'pt') return 'pt-BR'; if (b === 'en') return /^en(-(us|ca|ph|pr))?$/.test(s) ? 'en-US' : 'en-GB'; } return null; };
let TAALVRAAG = false; // een nieuw apparaat in een taal die wij niet hebben: dan komt eerst het taalscherm
// Eén keer bij het begin. Wie al speelde toen er alleen Nederlands was, houdt Nederlands
function taalBegin(eerder) {
  if (!TALENAAN) return; if (!eerder && !S.taal) { const k = taalVan(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'nl']); TAALVRAAG = !k; S.taal = k || 'en-GB'; }
  taalZet(S.taal); if (!TAALVRAAG) stemNood();
}
// Voor elk scherm: speelt er nu een ander kind, dan geldt de taal van dat kind
const taalNa = () => { if (TALENAAN && taalZet(S.taal)) stemNood(); };
function taalKies(k) { TAALVRAAG = false; S.taal = k; save(); taalZet(k); stemNood(true); }

// ---------- Stem ----------
// Een stem in een andere taal leest alles verkeerd voor. Is er geen goede stem, dan blijft het stil en zegt de app dat één keer tegen de ouder.
const stemLijst = () => { try { return window.speechSynthesis && speechSynthesis.getVoices ? speechSynthesis.getVoices() : []; } catch (e) { return []; } };
// Een stem voor deze taal: precies goed en op het apparaat zelf, dan precies goed, dan een ander land. undefined = de lijst is er nog niet, null = geen stem
function stemVoor(taal) {
  const l = stemLijst(), net = v => String(v.lang).replace('_', '-').toLowerCase(), t = taal.toLowerCase(), b = t.split('-')[0]; if (!l.length) return undefined;
  return l.find(v => net(v) === t && v.localService) || l.find(v => net(v) === t) || l.find(v => net(v).split('-')[0] === b) || null;
}
function stemNaar(taal) { try { if (window.Android && Android.taal) Android.taal(taal || TAAL); } catch (e) { } }
// 0 = er is een stem, 1 = de stem moet nog opgehaald worden, 2 = geen stem, -1 = nog niet bekend
function stemStand(taal) {
  taal = taal || TAAL; try { if (window.Android && Android.zeg) return Android.stem ? Android.stem(taal) : 0; } catch (e) { return 0; }
  const s = stemVoor(taal); return s === undefined ? -1 : s ? 0 : 2;
}
// Op dit apparaat al gezegd? Dan niet bij elk begin opnieuw, wel als iemand deze taal net zelf kiest
let STEMGEZEGD = {}; const stemOoit = k => { try { const l = (localStorage.getItem('wiebelwoud-stem') || '').split(' '), was = l.indexOf(k) >= 0; if (!was) localStorage.setItem('wiebelwoud-stem', l.concat(k).filter(q => heeftTaal(q)).join(' ')); return was; } catch (e) { return false; } };
function stemNood(nu) {
  if (isNl() || !S.snd || STEMGEZEGD[TAAL]) return; const k = TAAL, kijk = n => { if (TAAL !== k || STEMGEZEGD[k]) return; let s = stemStand(); if (s < 0 && n) return void setTimeout(() => kijk(n - 1), 700); if (s < 0 && window.Android) s = 2; if (s < 1) return; if (stemOoit(k) && !nu) return; STEMGEZEGD[k] = 1; const m = el('div', 'melding vol', stemUitleg(s), document.body); m.setAttribute('role', 'status'); setTimeout(() => m.remove(), 12000); };
  setTimeout(() => kijk(window.Android ? 14 : 5), nu ? 900 : 1500);
}
const stemUitleg = s => s === 1 ? vt('Voor ouders: de stem voor deze taal staat nog niet op dit apparaat. Je kunt hem ophalen bij de instellingen van het apparaat, bij tekst-naar-spraak. Tot die tijd is het spel stil, maar alles is te lezen.') : vt('Voor ouders: dit apparaat heeft geen stem voor deze taal. Misschien kun je er een ophalen bij de instellingen van het apparaat, bij tekst-naar-spraak. Tot die tijd is het spel stil, maar alles is te lezen.');

// ---------- Taal kiezen ----------
const VLAG = () => ({
  nl: R(0, 0, 60, 14, '#c8332d') + R(0, 13.5, 60, 13.5, '#fff') + R(0, 27, 60, 13, '#2b4b9b'),
  br: R(0, 0, 60, 40, '#2f9a48') + P('M30 4 L56 20 L30 36 L4 20Z', '#ffd84a') + C(30, 20, 8.5, '#2b4b9b') + line('M22 18.5 Q31 16 38 23', 2, '#fff'),
  us: range(7).map(i => R(0, i * 5.72, 60, 5.9, i % 2 ? '#fff' : '#c8332d')).join('') + R(0, 0, 27, 22.9, '#2b4b9b') + range(12).map(i => C(4 + i % 4 * 6.4, 4 + Math.floor(i / 4) * 7.4, 1.6, '#fff')).join(''),
  gb: R(0, 0, 60, 40, '#2b4b9b') + (line('M0 0 L60 40 M60 0 L0 40', 8, '#fff') + line('M0 0 L60 40 M60 0 L0 40', 3, '#c8332d') + line('M30 0 V40 M0 20 H60', 13, '#fff') + line('M30 0 V40 M0 20 H60', 8, '#c8332d')).replace(/round/g, 'butt')
});
const vlag = k => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" class="vlag" aria-hidden="true">${VLAG()[TALEN[k].v]}</svg>`;
// Naast elke naam bij Wie speelt er nu?: de vlag van de taal van dat kind
// De vlag naast een naam staat er pas als niet alle kinderen in dezelfde taal spelen
const taalBij = q => { const o = q === S.naam ? S : S.prof[PN(q)] || {}; return heeftTaal(o.taal) ? o.taal : 'nl-NL'; };
const taalVlag = q => !TALENAAN || S.namen.every(n => taalBij(n) === taalBij(S.namen[0])) ? '' : vlag(taalBij(q));
// De naam van elke taal staat in die taal zelf, zodat iedereen de eigen taal vindt
function taalScherm(api) {
  const c = el('div', 'center talen', '', api.stage); el('div', 'talenw', wSvg(S.me.k, S.me), c); const g = el('div', 'taalg', '', c); api.say = '';
  Object.keys(TALEN).forEach(k => { const nu = !TAALVRAAG && k === TAAL, b = btn('big taalk' + (nu ? ' b3' : ''), `${vlag(k)}<b>${TALEN[k].n}</b>`, g, () => { tick(); rust(); taalKies(k); home(); zeg(groet()); }); b.lang = k; b.setAttribute('aria-pressed', nu); });
}
const TAALK = { name: 'Taal', go: taalScherm, say: '', vrij: 1, color: '#2d7d9c' };
// Op het beginscherm: de vlag van de taal van nu. Zolang de talen nog niet klaar zijn, is er geen knop
function taalKnop(par) { if (!TALENAAN) return; const b = btn('info vlk', vlag(TAAL), par, () => { tick(); open(TAALK); }, `${vt('Taal')}: ${TALEN[TAAL].n}`); return b; }
