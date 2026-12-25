"""Checks for the other languages. They are in the app itself; with TALENKLAAR = false in src/taal.js they are only
in release/Wiebelwoud-talen.html, which python3 build.py always makes, for translators and tests.

Usage: python3 tests/regressions_language.py              all checks
       python3 tests/regressions_language.py --rest pt-BR  a list of Dutch that is left outside vt() and the content, per game
"""
import json
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = (ROOT / 'release/Wiebelwoud.html').as_uri()
URL = APP if 'const TALENKLAAR = true' in (ROOT / 'src/taal.js').read_text(encoding='utf-8') else (ROOT / 'release/Wiebelwoud-talen.html').as_uri()
LANGS = ['en-US', 'en-GB', 'pt-BR']
bad = 0


def check(name, ok, info=''):
    global bad
    bad += not ok
    print('ok  ' if ok else 'FAIL', name, '' if ok else info, flush=True)


# A synthesizer that writes down what is said and in which language; with voices for the languages given
VOICE = """window.ZEI=[];window.SpeechSynthesisUtterance=function(t){this.text=t};const V=%s,B={cancel(){},speak(u){ZEI.push([u.lang,u.text,u.voice?u.voice.lang:''])},getVoices:()=>V.map(l=>({lang:l,localService:true})),addEventListener(){}};
Object.defineProperty(window,'speechSynthesis',{get:()=>B});"""
HELP = """()=>{let z=11;Math.random=()=>{z=z*16807%2147483647;return (z-1)/2147483646};window.Q=s=>[...document.querySelectorAll(s)];
window.SPEL=(n,a,l)=>{S.lvl=a;const G=GAMES[a].concat(MEER[a]).find(g=>g.name===n);if(!G.vrij)zetMoeite(G,a,l);open(G)};
// Half words, in Boskrant and in the hints of Letterwoorden, are left out
window.HALF='.bkm,.bkh,.bkd,.sug button';window.ZIE=()=>[Q(HALF).reduce((t,e)=>t.replace(e.innerText,' '),document.body.innerText)].concat(Q('[aria-label],[title],[alt],[placeholder]').filter(e=>!e.closest('.injectionDiv,'+HALF)).map(e=>['aria-label','title','alt','placeholder'].map(k=>e.getAttribute(k)||'').join(' ')),Q('svg text').map(e=>e.textContent)).join('\\n');
// Dutch words that are neither marked as a translation nor in the content of the language of now
window.REST=t=>{if(!window.NLW){NLW=new Set(LIJST.match(/\\d[a-z]*/g).reduce((r,x)=>{r.push((r[r.length-1]||'').slice(0,+x[0])+x.slice(1));return r},[]));'de het een ik je jij is en op van met zijn dat die niet ook of er aan te naar'.split(' ').forEach(w=>NLW.add(w));}
if(window.OKT!==TAAL){OKT=TAAL;OK=new Set(woordT().lijst.concat(Object.keys(woordT().mooi)));uitpak(TAAL==='pt-BR'?LIJST_PT:LIJST_EN).forEach(w=>OK.add(w));const AL=JSON.stringify(inhoudNu()).toLowerCase();[AL,AL.replace(/[\\[\\]]/g,'')].forEach(t=>(t.match(/[a-zà-ÿ]+/g)||[]).forEach(w=>OK.add(w)));'noor wiebel wiebelwoud nederlands do as os das lee'.split(' ').forEach(w=>OK.add(w));}
for(let i=0;i<4;i++)t=t.replace(/⟦[^⟦⟧]*⟧/g,' ');return [...new Set((t.toLowerCase().match(/[a-zà-ÿ]{2,}/g)||[]).filter(w=>(NLW.has(w)||w.length>7)&&!OK.has(w)))]};}"""

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(url=URL, locale='nl-NL', saved=None, voices=('nl-NL', 'en-US', 'en-GB', 'pt-BR', 'es-ES'), size=(1180, 800), extra='', clock=False):
        page = browser.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=True, locale=locale).new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)[:200]))
        page.add_init_script(VOICE % json.dumps(voices) + extra)
        if clock:
            page.clock.install(time='2026-03-02T10:00:00')
            page.clock.pause_at('2026-03-02T10:00:05')
        if saved is not None:
            page.add_init_script(f"if(!localStorage.getItem('wiebelwoud1'))localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(dict({'snd': True, 'muz': False}, **saved)))})")
        page.goto(url)
        page.evaluate(HELP)
        return page

    def again(page):
        """Close the app and open it with what it saved. Not reload(): for a file the browser then sometimes shows old data."""
        data = json.loads(page.evaluate('localStorage.wiebelwoud1'))
        page.context.close()
        return start(saved=data)

    def tap(page, what):
        page.wait_for_timeout(600)          # a button does nothing just after a screen opens
        page.click(what)

    # ---------- What is left in Dutch, per game ----------
    def rest(lang, levels=None):
        """Opens every game in the language with marked translations, on one level (another one per language) or on all.
        Returns the Dutch left over, strange texts, the errors and the missing content."""
        page = start(saved={'lvl': 1, 'naam': 'Noor', 'taal': lang, 'ster': [9, 30, 60, 90, 120]}, extra='window.WWPROEFTAAL=1;', clock=True)
        uit, raar = {}, {}
        for age in range(5):
            for nr, name in enumerate(page.evaluate("a=>GAMES[a].concat(MEER[a]).map(g=>g.name)", age)):
                for level in levels or [(nr + LANGS.index(lang)) % 3]:
                    page.evaluate("([n,a,l])=>{ZEI=[];SPEL(n,a,l)}", [name, age, level])
                    page.clock.run_for(1200)
                    page.evaluate("()=>{const b=Q('.stage .keuze button, .stage .ans, .stage button');if(b.length)b[rnd(b.length)].click()}")
                    page.clock.run_for(1500)
                    left, odd = page.evaluate("()=>{const t=ZIE()+'\\n'+ZEI.map(z=>z[1]).join('\\n');return [REST(t),(t.match(/.{0,30}(undefined|NaN|\\[object|\\bnull\\b|\\{\\d\\}).{0,20}/)||[])[0]]}")
                    if left:
                        uit.setdefault(name, set()).update(left)
                    if odd:
                        raar[f'{name} {age} {level}'] = odd
        for screen in ['home', 'TAALK', 'WIE', 'OVER', 'OUDERS', 'DIPLOMAS', 'KANAL', 'STK', 'KLEED', 'BOEK', "PROEF('times1')", "PROEF('clock2')"]:
            page.evaluate("n=>{ZEI=[];S.lvl=2;n==='home'?home():open(eval(n))}", screen)
            page.clock.run_for(1500)
            namen = 'português hola draughts grandstander kinderspelletjes nonogram opentaal releases saullocastro tobiishi'.split()     # names, web addresses
            left = page.evaluate("()=>REST(ZIE()+'\\n'+ZEI.map(z=>z[1]).join('\\n'))")
            if set(left) - set(namen):
                uit[screen] = set(left) - set(namen)
        mist = page.evaluate("[...GEMIST].filter(k=>/^[a-z]+: /.test(k))")
        errors = page.errors
        page.context.close()
        return {k: sorted(v) for k, v in uit.items()}, raar, errors, mist

    if len(sys.argv) > 2 and sys.argv[1] == '--rest':
        for part in rest(sys.argv[2], (0, 1, 2)):
            print(json.dumps(part, ensure_ascii=False, indent=1))
        browser.close()
        sys.exit()

    # ---------- The app itself: nobody notices anything ----------
    page = start(APP, 'pt-BR')
    aan = page.evaluate('TALENAAN')
    if not aan:
        r = page.evaluate("[document.documentElement.lang,TAAL,Q('.vlag,.vlk').length,Object.keys(INHOUD).length,typeof LIJST_EN,TAALVRAAG,'taal' in S,document.querySelector('.hoi').textContent]")
        check('Switched off: Dutch on every device, no flag, no content and no word lists', r == ['nl', 'nl-NL', 0, 0, 'undefined', False, False, 'Wie ben jij?'], r)
        page.evaluate("S.taal='pt-BR';home();open(OVER)")
        check('Switched off: a saved language does nothing, and no licence of a word list is shown', page.evaluate("TAAL==='nl-NL'&&!/SCOWL|VERO/.test(ZIE())"))
        check('Switched off: a new child has no language', page.evaluate("JSON.stringify(nieuwKind()).indexOf('taal')<0"))
    page.context.close()

    # ---------- Which language comes first ----------
    r = {}
    for loc in ('nl-NL', 'nl-BE', 'pt-BR', 'pt-PT', 'en-US', 'en-CA', 'en-GB', 'en-AU', 'fr-FR'):
        page = start(locale=loc)
        r[loc] = page.evaluate("[TAAL,TAALVRAAG,TEVROEG.length,document.documentElement.lang]")
        if loc == 'fr-FR':
            check('First time on a device in another language: the language screen, with every language in its own name', page.evaluate("Q('.taalk').map(b=>b.textContent.trim()).join()") == 'Nederlands,English (US),English (UK),Português (Brasil)')
            tap(page, '.taalk[lang=pt-BR]')
            check('A choice there opens the app in that language and is kept', page.evaluate("[TAAL,S.taal,!!document.querySelector('.home'),JSON.parse(localStorage.wiebelwoud1).taal]") == ['pt-BR', 'pt-BR', True, 'pt-BR'])
        page.context.close()
    wil = {'nl-NL': 'nl-NL', 'nl-BE': 'nl-NL', 'pt-BR': 'pt-BR', 'pt-PT': 'pt-BR', 'en-US': 'en-US', 'en-CA': 'en-US', 'en-GB': 'en-GB', 'en-AU': 'en-GB', 'fr-FR': 'en-GB'}
    check('The first time the app follows the device', all(r[k][0] == v and r[k][1] == (k == 'fr-FR') for k, v in wil.items()), r)
    check('No text is translated before the language is known', all(v[2] == 0 for v in r.values()), r)
    page = start(locale='en-US', saved={'naam': 'Noor', 'namen': ['Noor'], 'ster': [5, 0, 0, 0, 0]})
    check('Who already played stays in Dutch', page.evaluate("[TAAL,TAALVRAAG,S.ster[0]]") == ['nl-NL', False, 5])

    # ---------- Changing without loading again ----------
    page.evaluate("window.MERK=1")
    tap(page, '.vlk')
    check('The flag button opens the language screen, with the language of now marked', page.evaluate("Q('.taalk[aria-pressed=true]').map(b=>b.lang).join()") == 'nl-NL')
    for lang in ('pt-BR', 'en-GB', 'en-US', 'nl-NL', 'pt-BR'):
        if page.query_selector('.vlk'):
            tap(page, '.vlk')
        tap(page, f'.taalk[lang={lang}]')
        r = page.evaluate("[window.MERK,TAAL,document.documentElement.lang,S.ster[0],S.naam,Q('.tile').map(t=>t.innerText.trim().split('\\n').pop()).slice(1,4).join()]")
        names = page.evaluate("GAMES[0].slice(1,4).map(g=>spelNaam(g.name).replace(/\\u00ad/g,'')).join()")
        check(f'Change to {lang}: same page, same stars, right names and lang', r[:5] == [1, lang, 'nl' if lang == 'nl-NL' else lang, 5, 'Noor'] and r[5].replace('\xad', '') == names, r)
    page.evaluate("ZEI=[];SPEL('Tellen',0,0)")
    page.wait_for_timeout(300)
    check('The voice is the voice of the language', page.evaluate("ZEI.length>0&&ZEI.every(z=>z[0]==='pt-BR'&&z[2]==='pt-BR')"), page.evaluate('ZEI'))
    check('No errors while changing', not page.errors, page.errors)
    page.context.close()

    # ---------- One language per child ----------
    page = start(saved={'taal': 'pt-BR', 'naam': 'Ana', 'namen': ['Ana', 'Sam'], 'lvl': 1, 'ster': [0, 7, 0, 0, 0]})
    page.evaluate("open(WIE)")
    page.wait_for_timeout(600)
    page.evaluate("Q('.wrij .big').find(b=>/Sam/.test(b.textContent)).click()")
    page.wait_for_timeout(600)
    if page.query_selector('.hoebeg'):                      # a new name asks how to begin: go on
        page.evaluate("Q('.hoebeg .mee')[0].click()")
        page.wait_for_timeout(300)
    page.evaluate("home();taalKies('en-GB');home()")
    r = [page.evaluate("[S.naam,TAAL]")]
    page.evaluate("open(WIE)")
    page.wait_for_timeout(600)
    page.evaluate("()=>{Q('.wrij .big').find(b=>/Ana/.test(b.textContent)).click();home()}")
    r.append(page.evaluate("[S.naam,TAAL,S.ster[1]]"))
    check('Every child has an own language and keeps it', r == [['Sam', 'en-GB'], ['Ana', 'pt-BR', 7]], r)
    page.evaluate("open(WIE)")
    check('A flag stands next to every name', page.evaluate("Q('.wrij .vlag').length") == 2)
    page = again(page)
    check('It is still there after closing the app', page.evaluate("[S.naam,TAAL]") == ['Ana', 'pt-BR'])
    page.context.close()

    # ---------- Voices ----------
    page = start(locale='pt-BR', voices=('nl-NL', 'en-US'))
    page.evaluate("S.snd=true;ZEI=[];zeg('Oi!')")
    page.wait_for_timeout(1900)
    check('Without a voice for the language the app is silent and tells the parents once', page.evaluate("ZEI.length===0&&Q('.melding.vol').length===1&&[1,2].map(stemUitleg).indexOf(Q('.melding.vol')[0].textContent)>=0"), page.evaluate("[ZEI,Q('.melding').length]"))
    gezegd = page.evaluate("localStorage.getItem('wiebelwoud-stem')")
    page.context.close()
    page = start(locale='pt-BR', voices=('nl-NL', 'en-US'), saved={'taal': 'pt-BR'}, extra=f"localStorage.setItem('wiebelwoud-stem',{json.dumps(gezegd)});")
    page.wait_for_timeout(1900)
    r = page.evaluate("Q('.melding.vol').length")
    page.evaluate("taalKies('en-GB');taalKies('pt-BR')")
    page.wait_for_timeout(1500)
    check('... not again at the next start, but again for who chooses the language', gezegd == 'pt-BR' and r == 0 and page.evaluate("Q('.melding.vol').length") == 1, [gezegd, r])
    page.context.close()
    page = start(locale='pt-BR', saved=None, extra="if(!localStorage.getItem('wiebelwoud1'))localStorage.setItem('wiebelwoud1','{\"lvl\":3,');")
    check('A device with data that cannot be read any more keeps Dutch', page.evaluate('TAAL') == 'nl-NL')
    page.context.close()

    # ---------- What parents read ----------
    page = start(locale='pt-BR', saved={'taal': 'pt-BR', 'naam': 'Ana', 'namen': ['Ana']})
    r = page.evaluate("""()=>{S.leer={i:{places:{hu:leerIn({d:leerDag(),k:0,h:4})},divide:{'7x5':leerIn({d:leerDag(),k:0,h:4})},readnl:{vis:leerIn({d:leerDag(),k:0,h:4})},readpt:{},placesbr:{'br-xx':leerIn({d:leerDag(),k:0,h:4})}},d:{readnl1:leerDag()},b:{},t:{},p:{},v:{},s:[]};open(OUDERS);
      const t=document.querySelector('.over').textContent,h=Q('.over .oud').map(e=>e.textContent).find(x=>x.indexOf('Nederlands')>=0)||'';return [t.indexOf('Hungria: Budapeste')>=0,t.indexOf('35 ÷ 5')>=0,h.indexOf('vis')<0&&h.indexOf('Diploma')>=0,/Hongarije|35 : 5/.test(t)]}""")
    check('Voor ouders names places and sums in the chosen language, and of another language only the diploma', r == [True, True, True, False] and not page.errors, [r, page.errors])
    page.context.close()
    andr = "window.DEED=[];window.Android={zeg:t=>DEED.push(['zeg',t]),zegIn:(t,l)=>DEED.push(['zegIn',t,l]),stil:()=>{},taal:t=>DEED.push(['taal',t]),stem:t=>t==='pt-BR'?1:0,wakker:()=>{},achter:()=>{},nacht:()=>false};"
    page = start(locale='pt-BR', extra=andr)
    page.wait_for_timeout(1900)
    check('Android hears which language to speak, and a voice that has to be fetched gives the note', page.evaluate("DEED.some(d=>d[0]==='taal'&&d[1]==='pt-BR')&&Q('.melding.vol').length===1"), page.evaluate('DEED'))
    page.evaluate("taalKies('en-US');home();DEED=[];SPEL('Engels',3,0)")
    page.wait_for_timeout(200)
    page.evaluate("Q('.ans')[0].click()")
    page.wait_for_timeout(1500)
    page.evaluate("Q('.ans:not(.no)').forEach(b=>b.click())")
    page.wait_for_timeout(300)
    check('A Spanish word is said by a Spanish voice', page.evaluate("DEED.some(d=>d[0]==='zegIn'&&/^es/.test(d[2]))"), page.evaluate('DEED'))
    page.context.close()

    # ---------- What a child learns is kept per language ----------
    page = start(saved={'lvl': 1, 'taal': 'pt-BR'})
    r = page.evaluate("""()=>{const uit={};for(const v in LEER){const V=LEER[v],ids=[].concat(...V.stap.map(s=>s.items));uit[v]=[V.taal||'',V.naam,ids.length,new Set(ids).size,V.stap.every(s=>s.items.length>0&&s.t&&s.zin.indexOf('{n}')>=0&&s.zinz.indexOf('{n}')<0),ids.every(i=>{const t=V.lees(i);return t&&!/undefined|NaN/.test(t)})]}return uit}""")
    own = {k: v for k, v in r.items() if v[0] not in ('', 'nl-NL')}
    check('Every skill of another language has items, names and readable items', len(own) == 9 and all(v[1] and v[2] and v[2] == v[3] and v[4] and v[5] for v in own.values()), own)
    check('Reading, spelling, places and foreign words are apart per language', {k: v[0] for k, v in r.items() if v[0]} == {'readnl': 'nl-NL', 'spellnl': 'nl-NL', 'placesnl': 'nl-NL', 'wordsen': 'nl-NL', 'readen': 'en-US en-GB', 'readpt': 'pt-BR', 'spellen': 'en-US en-GB', 'spellpt': 'pt-BR', 'placesus': 'en-US', 'placesgb': 'en-GB', 'placesbr': 'pt-BR', 'wordses': 'en-US en-GB', 'wordsenpt': 'pt-BR'}, {k: v[0] for k, v in r.items() if v[0]})
    page.evaluate("()=>{leer({},'readpt','zon',true);leer({},'plus',LEER.plus?LEER.plus.stap[0].items[0]:'',true)}")
    r = page.evaluate("[Object.keys(S.leer.i),leerHier('readpt'),leerHier('readnl'),leerHier('times')]")
    check('A word in Portuguese counts for Portuguese only', 'readpt' in r[0] and 'readnl' not in r[0] and r[1:] == [True, False, True], r)
    for lang in LANGS + ['nl-NL']:
        page.evaluate("l=>{taalKies(l);SPEL('Quiz',2,0);Q('.kz button')[0].click()}", lang)
    r = page.evaluate("Object.keys(S.qz)")
    check('The quiz remembers its questions per language', sorted(r) == ['Algemeen', 'en:Algemeen', 'pt:Algemeen'], r)
    page = again(page)
    check('and still knows them the next time', sorted(page.evaluate("Object.keys(S.qz)")) == ['Algemeen', 'en:Algemeen', 'pt:Algemeen'])
    page.context.close()

    # ---------- Which language does the child learn? ----------
    page = start(saved={'lvl': 3, 'naam': 'Emma', 'taal': 'en-US'})
    leert = {'nl-NL': 'Engels|English|ingl[êe]s', 'pt-BR': 'Engels|English|ingl[êe]s', 'en-US': 'Spaans|Spanish|espanhol', 'en-GB': 'Spaans|Spanish|espanhol'}
    mis = {}
    for lang, word in leert.items():
        page.evaluate('l=>taalKies(l)', lang)
        t = page.evaluate("""()=>{const V=LEER[vaardig('wordsen')],U=UITLEG.Engels;SPEL('Engels',3,0);const zin=[Q('.stage h2').map(e=>e.innerText).join(' '),ZEI.length?ZEI[ZEI.length-1][1]:''].join(' ');
            return {doel:U[0],vaardigheid:V.naam,...Object.fromEntries(V.stap.map(s=>[s.id,s.t+' / '+s.zin])),vraag:zin,zelfde:U[0]===V.naam,stand:U[2][0]==='Plaatje naar Engels'?'':U[2].slice(0,2).join(' / ')}}""")
        same = t.pop('zelfde')
        wrong = {k: v for k, v in t.items() if v and not re.search(word, v, re.I)}
        if wrong or not same:
            mis[lang] = wrong or t
    check('Help, skill, diplomas and questions name the language that the child learns', not mis, mis)

    # ---------- Words inside the drawings of the tiles ----------
    letters = "()=>{const u={};GAMES.concat(MEER).forEach(l=>l.forEach(G=>{const t=(tegelPlaat(G).match(/>[^<>]*[a-zà-ÿ][^<>]*</gi)||[]).map(x=>x.slice(1,-1)).join('');if(t)u[G.name]=t}));return u}"
    page.evaluate("taalKies('nl-NL')")
    dutch = page.evaluate(letters)
    for lang in LANGS:
        page.evaluate('l=>taalKies(l)', lang)
        r = page.evaluate(letters)
        same = {k for k in dutch if r.get(k) == dutch[k]} - {'Geheimschrift', 'Letterregen', 'Letterwoorden'} - ({'Engels'} if lang == 'pt-BR' else set())
        check(f'{lang}: no Dutch word in the drawing of a tile', not same and {k: len(v) for k, v in r.items() if k not in ('Boskrant', 'Engels')} == {k: len(v) for k, v in dutch.items() if k not in ('Boskrant', 'Engels')}, [same, r])

    # ---------- The name in front of a sentence ----------
    r = page.evaluate("""()=>{const uit={},kans=Math.random;Math.random=()=>.1;for(const l of ['nl-NL','en-US','en-GB','pt-BR']){taalKies(l);begroet=S.naam;uit[l]=metNaam(isNl()?'Hoeveel zie je er?':'I spy with my little eye.')}Math.random=kans;return uit}""")
    check('The name goes in front of a sentence without breaking its capital', r == {'nl-NL': 'Emma, hoeveel zie je er?', **{k: 'Emma! I spy with my little eye.' for k in LANGS}}, r)
    page.context.close()

    # ---------- Numbers, clock and money ----------
    page = start(saved={'taal': 'en-US'})
    r = page.evaluate("""()=>['nl-NL','en-US','en-GB','pt-BR'].map(l=>{taalZet(l);return [somT('12 : 3'),rkKomma(345,2),tijdTekst(15,30,'dag'),rkEuro(250),rkEuroZeg(250)]})""")
    check('Signs, decimals, time and money', [x[:2] for x in r] == [['12 : 3', '3,45'], ['12 ÷ 3', '3.45'], ['12 ÷ 3', '3.45'], ['12 ÷ 3', '3,45']] and r[0][3] == '€ 2,50' and r[1][3] == '$2.50' and r[2][3] == '£2.50' and re.fullmatch(r'R\$\s2,50', r[3][3]), r)
    check('Every language says the time and an amount in its own way', len({x[2] for x in r}) >= 3 and len({x[4] for x in r}) == 4, r)

    # ---------- Blocks ----------
    r = []
    for lang in ('en-US', 'pt-BR', 'nl-NL'):
        page.evaluate("l=>{taalKies(l);GEMIST.clear();SPEL('Wiebelpad',2,0)}", lang)
        page.wait_for_timeout(500)
        r.append(page.evaluate("[BLK.default.Msg.DELETE_BLOCK,Q('.blocklyText').length>0]"))
    check('The blocks change language too', len({x[0] for x in r}) >= 2 and r[1][0] != r[0][0] and all(x[1] for x in r), r)
    check('No errors in all this', not page.errors, page.errors)
    page.context.close()

    # ---------- A sticker in the book is called by its name in this language ----------
    page = start(locale='pt-BR', voices=['pt-BR'])
    page.evaluate("()=>{taalKies('pt-BR');S.snd=true;S.boek=[{bg:'leeg',l:[{n:'hond',x:300,y:200,s:1,r:0,f:1}]}];open(BOEK)}")
    page.wait_for_timeout(500)
    page.locator('.stage .blz img').click()
    page.wait_for_timeout(500)
    b = page.locator('.plak .sheet svg').bounding_box()
    page.evaluate('ZEI.length=0')
    page.mouse.click(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
    r = page.evaluate("[ZEI,plaatNaam('hond')]")
    check('A sticker in the book is called by its name in this language', len(r[0]) == 1 and r[0][0][1] == r[1] != 'hond', r)
    page.context.close()

    # ---------- Words a child should not meet, and words it should ----------
    page = start(locale='pt-BR')
    r = {}
    for lang in LANGS:
        r[lang] = page.evaluate("""l=>{S.snd=false;taalKies(l);const G=[].concat(...GAMES,...MEER).find(g=>g&&g.name==='Woordzoeker'),L=LELIJK.concat(LELIJKER[kortTaal()]),uit=[];
          for(let k=0;k<90;k++){open(G,k%3);const n=[7,9,11][k%3],g=Q('.letters>div').map(c=>kaal(c.textContent)),W=document.querySelector('.stage').ws.map(w=>w.p.map(q=>q[1]*n+q[0]));
            for(const v of [[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]])for(let s=0;s<n*n;s++){const p=[];for(let x=s%n,y=s/n|0;x>=0&&y>=0&&x<n&&y<n;x+=v[0],y+=v[1])p.push(y*n+x);const t=p.map(i=>g[i]).join('');
              L.forEach(w=>{if(!t.startsWith(w))return;const q=p.slice(0,w.length);if(!W.some(c=>{const i=c.indexOf(q[0]);return i>=0&&(w.length<3?q.every(x=>c.includes(x)):q.every((x,j)=>c[i+j]===x))}))uit.push(w)})}}return uit}""", lang)
    check('Woordzoeker: no rude word by chance, in any direction and language', not any(r.values()), r)
    page.evaluate("taalKies('pt-BR')")
    r = page.evaluate("['arvore','musica','manha','braco','bebe','pais','cafe','maca','mae','metro','serio','camara'].map(w=>woordT().mooi[w])")
    check('A Portuguese word typed without accents is written with them', r == ['árvore', 'música', 'manhã', 'braço', 'bebê', 'país', 'café', 'maçã', 'mãe', 'metro', 'sério', 'câmara'], r)
    r = page.evaluate("['placesbr','placesgb','placesus'].map(v=>{const Q2=INHOUD[{placesbr:'pt-BR',placesgb:'en-GB',placesus:'en-US'}[v]].regio,l=LEER[v].plaats.slice(0,4).map(p=>Q2.plaats.find(q=>q[0]===p.slice(3))[1]);return new Set(l).size})")
    check('Hoofdsteden: the first towns are not all in the same part of the country', r == [4, 4, 4], r)
    page.context.close()

    # ---------- The language screen fits ----------
    r = {}
    for size in ((1180, 800), (740, 360), (390, 760), (320, 568)):
        page = start(locale='fr-FR', size=size)
        page.wait_for_timeout(150)
        r[size] = page.evaluate("Q('.taalk').every(b=>{const q=b.getBoundingClientRect(),t=b.querySelector('b').getBoundingClientRect();return q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight&&q.height>=44&&t.left>=q.left&&t.right<=q.right&&t.bottom<=q.bottom+1})")
        page.context.close()
    check('The language screen fits on every size', all(r.values()), r)

    # ---------- Every game in every language ----------
    for lang in LANGS:
        uit, raar, errors, mist = rest(lang)
        check(f'{lang}: every game opens without an error', not errors, errors[:5])
        check(f'{lang}: no undefined, NaN or empty value on the screen', not raar, raar)
        check(f'{lang}: nothing is missing in the content', not mist, mist[:20])
        check(f'{lang}: no Dutch outside vt() and the content', not uit, uit)
    browser.close()

print('all good' if not bad else f'{bad} failed')
sys.exit(1 if bad else 0)
