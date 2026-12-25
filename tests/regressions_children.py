"""Checks of the separate progress for each child (src/profiel.js, src/naam.js). Usage: python3 tests/regressions_children.py"""
import json
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'release/Wiebelwoud.html').as_uri()
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else extra, flush=True)
    if not ok:
        bad.append(name)


# As 3.12 saved it: one child's things for everybody
OUD = {'lvl': 3, 'stars': 0, 'snd': True, 'me': {'k': 3, 'bg': 2, 'hat': 'kroon', 'face': '', 'neck': '', 'hand': ''}, 'blad': 1, 'muz': False,
       'ster': [4, 0, 9, 30, 0], 'dif': [0, 1, 0, 2, 0], 'gd': {'Schaken|3': 2}, 'dt': {'3:Schaken': 1}, 'dagen': ['2026-9-1', '2026-9-2'],
       'eigen': [['Hoe heet onze poes?', 'Minoes', 'Karel', 'Pluis']], 'av': {'0': 8, '1': 2}, 'gaz': {'5-0': 3, '6-2': 1},
       'boek': [{'bg': 'wei', 'l': [{'n': 'kat', 'x': 50, 'y': 50, 's': 1, 'r': 0, 'f': 1}]}], 'namen': ['Noor', 'Sam', 'Lies'], 'naam': 'Noor',
       'jap': [5, 0, 3], 'vers': {'Japans0': [0, 2]}, 'les': ['r', 'mat'], 'qz': {'Algemeen': ['abc']}}
KIND = ['me', 'lvl', 'blad', 'ster', 'dif', 'gd', 'dt', 'dagen', 'boek', 'av', 'gaz', 'jap', 'vers', 'les', 'qz']
MIJN = "(()=>{const r={};%s.forEach(k=>r[k]=S[k]);return JSON.stringify(r)})()" % json.dumps(KIND)
ALLES = "JSON.stringify(Object.keys(localStorage).filter(k=>k.startsWith('wiebelwoud1')).sort().map(k=>[k,localStorage[k]]))"

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1180, h=800, saved=None, extra=None):
        page = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL', color_scheme='light').new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.add_init_script("window.ZEI=[];window.Android={zeg:t=>{ZEI.push(t)},stil(){},nacht:()=>false}")
        page.goto(URL)
        if saved is not None:
            laad(page, saved, extra)
        return page

    def laad(page, saved, extra=None):
        """Directly after a reload Chromium sometimes still shows the old, empty storage of a file. EERDER tells whether the app found something."""
        for _ in range(8):
            page.evaluate("([s,x])=>{localStorage.clear();localStorage.setItem('wiebelwoud1',typeof s==='string'?s:JSON.stringify(s));for(const k in x||{})localStorage.setItem(k,x[k])}", [saved, extra])
            page.wait_for_timeout(60)
            page.reload()
            if page.evaluate('EERDER'):
                return
        raise RuntimeError('the saved data never arrived')

    def tik(page, tekst):
        page.wait_for_timeout(800 if 'weghalen' in tekst or 'opnieuw' in tekst or 'terug' in tekst.lower() else 360)
        page.evaluate("t=>{const b=[...document.querySelectorAll('.hulp button')].concat([...document.querySelectorAll('.stage button')]).find(b=>b.textContent.trim()===t||['b','span'].some(q=>(b.querySelector(q)||{}).textContent===t));if(!b)throw Error('no button '+t);b.click()}", tekst)

    def houd(page, ms=2300):
        page.wait_for_timeout(800)
        b = page.locator('.houd').bounding_box()
        page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
        page.mouse.down()
        page.wait_for_timeout(ms)
        page.mouse.up()
        page.wait_for_timeout(400)

    def wie(page):
        page.evaluate("open(WIE)")

    # ---------- the first change ----------
    page = start(saved=OUD)
    mijn = page.evaluate(MIJN)
    voor = page.evaluate("JSON.stringify(S)")
    check('after the update the child who plays keeps everything', page.evaluate("[S.naam,S.lvl,S.ster.join(),S.me.k,S.av[0],S.gaz['5-0'],S.boek.length]") == ['Noor', 3, '4,0,9,30,0', 3, 8, 3, 1] and page.evaluate("localStorage.getItem(KVOOR)") is None, mijn)
    wie(page)
    tik(page, 'Sam')
    r = page.evaluate("[S.naam,document.querySelector('.stage h2').textContent,ZEI[ZEI.length-1],localStorage.getItem(KVOOR)]")
    check('a name without its own progress gets the question, spoken, before anything changes', r[0] == 'Noor' and r[1] == 'Hoi Sam! Hoe wil je beginnen?' and 'blaadje' in r[2] and 'Van Noor verdwijnt niets.' in r[2] and r[3] is None, str(r))
    r = page.evaluate("[...document.querySelectorAll('.hoebeg .big')].map(b=>b.offsetWidth*b.offsetHeight)")
    check('going on is the largest button', r[0] > r[1] * 1.3, str(r))
    tik(page, 'Opnieuw beginnen')
    check('starting again asks once more', page.evaluate("[S.naam,document.querySelector('.stage h2').textContent]") == ['Noor', 'Helemaal opnieuw beginnen?'])
    tik(page, 'Nee, terug')
    tik(page, 'Opnieuw beginnen')
    tik(page, 'Ja, opnieuw beginnen')
    r = page.evaluate("[S.naam,S.lvl,S.blad,S.ster.join(),Object.keys(S.av).length,Object.keys(S.gaz||{}).length,(S.boek||[]).length,S.dagen.length,Object.keys(S.gd).length,S.me.k!==3,S.eigen.length,S.muz]")
    check('a fresh start has no stars, stickers or solved puzzles; own questions and music are shared', r == ['Sam', 0, 0, '0,0,0,0,0', 0, 0, 0, 0, 0, True, 1, False], str(r))
    check('nothing of the first child changed', page.evaluate("(()=>{const r={},o=S.prof['n:Noor'];%s.forEach(k=>r[k]=o[k]);return JSON.stringify(r)})()" % json.dumps(KIND)) == mijn)
    r = json.loads(page.evaluate("localStorage.getItem(KVOOR)"))
    v = json.loads(voor)
    v.pop('prof')
    check('a full copy from before the change is kept', r == v, str(r))
    kvoor = page.evaluate("localStorage.getItem(KVOOR)")
    r = page.evaluate("[document.querySelector('.hoi').textContent,document.querySelectorAll('.hoi i').length,document.querySelector('.home .lv .on b').textContent,ZEI[ZEI.length-1]]")
    check('the start screen says who plays and shows the new age', r == ['Sam speelt nu', 1, '4-5', 'Hoi Sam! Wat fijn dat je er bent. Kies hoe oud je bent.'], str(r))
    page.evaluate("S.ster[0]=2;S.gaz={'5-1':2};S.dif[3]=0;save()")
    wie(page)
    tik(page, 'Noor')
    check('choosing the first child again gives everything back without a question', page.evaluate("S.naam") == 'Noor' and page.evaluate(MIJN) == mijn, page.evaluate(MIJN))
    r = page.evaluate("[document.querySelector('.home .lv .on b').textContent,document.querySelector('.me svg').outerHTML===(()=>{const d=document.createElement('div');d.innerHTML=wSvg(S.me.k,S.me);return d.firstChild.outerHTML})(),moeite(GAMES[3][0],3),app.querySelectorAll('.tile').length===MEER[3].length+2]")
    check('age, page, Wiebel and difficulty follow the child', r == ['10-11', True, 2, True], str(r))
    wie(page)
    tik(page, 'Sam')
    check('the second child also finds its own things again', page.evaluate("[S.naam,S.ster[0],S.gaz['5-1'],S.lvl]") == ['Sam', 2, 2, 0])
    page.reload()
    check('and still after closing the app', page.evaluate("[S.naam,S.ster[0],S.prof['n:Noor'].ster[3]]") == ['Sam', 2, 30])
    wie(page)
    tik(page, 'Lies')
    tik(page, 'Verdergaan')
    r = page.evaluate("[S.naam,S.ster[3],S.gaz['5-0'],S.prof['n:Sam'].ster[0]]")
    page.evaluate("S.ster[0]=50;S.gaz['5-0']=1;S.me.k=4;save()")
    check('a child who was there before goes on with the shared progress of before', r == ['Lies', 30, 3, 2], str(r))
    check('that is a real copy: changes do not reach the others', page.evaluate("[S.prof['n:Sam'].ster[0],S.prof['n:Noor'].gaz['5-0'],S.prof['n:Noor'].me.k]") == [2, 3, 3])
    check('the copy from before is never overwritten', page.evaluate("localStorage.getItem(KVOOR)") == kvoor)
    geen_rev = lambda: re.sub(r'\\"rev\\":\{[^}]*\}', '', page.evaluate(ALLES))    # rev only counts how often was saved
    nu = geen_rev()
    wie(page)
    tik(page, 'Lies')
    check('choosing the same name again changes nothing', geen_rev() == nu and page.evaluate("S.naam") == 'Lies')

    # ---------- nothing of one child shows up with another, in any game ----------
    # Every game is opened for a new child on an empty tablet, and for a new child after another one played everything.
    # With the same series of random numbers every game must begin in exactly the same way.
    ZAAD = "s=>{let a=s;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}"
    BEGIN = """()=>{const zaad=%s,uit={};Date.now=()=>1.7e12;[0,1,2,3,4].forEach(l=>[0,1].forEach(b=>{S.lvl=l;S.blad=b;home()}));S.blad=0;
      const vast=JSON.stringify(S);for(let l=0;l<5;l++)for(const G of GAMES[l].concat(MEER[l],STK,KLEED,BOEK))for(let d=0;d<(G.vrij?1:3);d++){stop();S=JSON.parse(vast);S.lvl=l;PLVORIG=-1;LOF0='';begroet=S.naam;zaad(l*100+d);open(G,DT||G.vrij?undefined:d);
        const s=document.querySelector('.stage').cloneNode(true);uit[G.name+' '+l+' '+d]=[s.innerHTML.replace(/ (id|data-id|filter|fill|clip-path|aria-[a-z]+|style)="[^"]*(blockly|url\\(|:|translate)[^"]*"| (data-)?id="[^"]*"/g,l>1&&s.querySelector('.injectionDiv,.blocklySvg')?'':'$&'),document.querySelector('.cnt').textContent,JSON.stringify(S)].join('|')}
      stop();S=JSON.parse(vast);S.lvl=0;home();return uit}""" % ZAAD
    SPEEL = """async()=>{const wacht=ms=>new Promise(q=>setTimeout(q,ms));window.print=()=>0;HTMLAnchorElement.prototype.click=function(){};delete navigator.share;(%s)(7);
      for(let l=0;l<5;l++)for(const G of GAMES[l].concat(MEER[l],STK,KLEED,BOEK)){if(G.name==='Fotoalbum')continue;home();S.lvl=l;const o=G.go;let api;G.go=q=>{api=q;return o(q)};open(G,G.vrij?undefined:l%%3);G.go=o;const t=tok;
        for(let i=0;i<14&&tok===t;i++){const b=[...document.querySelectorAll('.stage button')].filter(b=>b.offsetWidth&&!b.disabled&&!/file|foto/i.test(b.className));if(!b.length)break;b[i*7%%b.length].click();if(i%%5===4)await wacht(1)}
        if(tok===t&&api&&!G.vrij&&!document.querySelector('.win')){api.win(3)}}
      home();S.lvl=2;dtStart();dtKlaar(3);home()}""" % ZAAD
    leeg = start(saved={'naam': 'Sam', 'namen': ['Sam'], 'muz': False, 'me': {'k': 1, 'bg': 0, 'hat': 'bloemen'}})
    eerst = leeg.evaluate(BEGIN)
    zelfde = leeg.evaluate(BEGIN)
    wissels = [k for k in eerst if eerst[k] != zelfde[k]]
    leeg.context.close()
    spel = start(saved=dict(OUD, eigen=[]))
    spel.evaluate(SPEEL)
    # the things that are kept on purpose, made by really finishing a game
    spel.evaluate("()=>{S.lvl=3;S.jap=[1<<20,7,9];S.les=['r','b','q'];S.gd={'Schaken|3':2,'Dammen|1':2};S.dif=[2,2,2,2,2];S.eigen=[];save()}")
    r = spel.evaluate("[Object.keys(S.vers).length>3,Object.keys(S.qz).length>0,Object.keys(S.dt).length>0,S.ster.every(n=>n>30)]")
    check('the first child played all games and has something saved in every place', r == [True] * 4, str(r))
    anders = spel.evaluate(BEGIN)
    check('and that shows in the games', sum(eerst[k].split('|')[0] != anders[k].split('|')[0] for k in eerst) > 20)
    van_noor = spel.evaluate(MIJN)
    spel.evaluate("()=>{wissel('Sam','nieuw');S.me={k:1,bg:0,hat:'bloemen',face:'',neck:'',hand:''};S.namen=['Sam'];save()}")
    r = spel.evaluate("[S.jap.join(),Object.keys(S.vers).length,S.les,S.qz,S.dif.join(),Object.keys(S.gd).length,Object.keys(S.dt).length,lesNu,avVolgend,gzStart,DT,begroet]")
    check('solved puzzles, chess lessons, questions seen and difficulty begin empty', r == ['0,0,0', 0, None, None, '0,0,0,0,0', 0, 0, '', None, None, None, r[11]] and r[11] != 'Sam', str(r))
    check('and the first child finds everything back', spel.evaluate("wissel('Noor')") and spel.evaluate(MIJN) == van_noor and spel.evaluate("wissel('Sam')"))
    spel.evaluate("S.prof={van:'n:Sam',eigen:%s};profNa()" % json.dumps(KIND + ['x']))
    daarna = spel.evaluate(BEGIN)

    def kaal(tekst):
        delen = tekst.rsplit('|', 1)
        s = json.loads(delen[1])
        for k in ('prof', 'stars', 'namen', 'taal'):
            s.pop(k, None)
        return delen[0] + json.dumps(s, sort_keys=True)
    r = [k for k in eerst if k not in wissels and kaal(eerst[k]) != kaal(daarna[k])]
    check(f'{len(eerst) - len(wissels)} games and levels begin exactly as for a child on an empty tablet', not r and not wissels, str(r[:20]) + ' unsteady: ' + str(wissels))
    check('no page errors while playing everything', not spel.errors, str(spel.errors[:3]))
    spel.context.close()

    # ---------- without a name, six names, taking a name away ----------
    wie(page)
    tik(page, 'Zonder naam')
    check('playing without a name gets the same question', page.evaluate("[S.naam,document.querySelector('.stage h2').textContent]") == ['Lies', 'Hoe wil je beginnen?'])
    tik(page, 'Opnieuw beginnen')
    tik(page, 'Ja, opnieuw beginnen')
    r = page.evaluate("[S.naam,S.ster[0],document.querySelector('.hoi').textContent,S.prof['n:Lies'].ster[0]]")
    check('without a name there is separate progress too', r == ['', 0, 'Wie speelt er nu?', 50], str(r))
    page.evaluate("S.ster[0]=7;save()")
    for q in ('Joris', 'Bo', 'Wim'):
        page.evaluate("q=>{wissel(q,'nieuw');S.ster[0]=1;save()}", q)
    wie(page)
    r = page.evaluate("[S.namen.length,document.querySelectorAll('.wrij').length,/Nieuwe naam/.test(document.querySelector('.stage').textContent)]")
    check('six names, and then no more', r == [6, 6, False], str(r))
    page.evaluate("[...document.querySelectorAll('.wweg')][S.namen.indexOf('Sam')].click()")
    r = page.evaluate("document.querySelector('.stage').textContent")
    check('taking a name away says what goes and what stays', '2 sterren' in r and 'het stickerboek' in r and "De foto's en de eigen vragen blijven" in r, r)
    tik(page, 'Weghalen')
    check('and asks a second time', page.evaluate("[document.querySelector('.stage h2').textContent,!!S.prof['n:Sam']]") == ['Vraag het aan een volwassene', True])
    tik(page, 'Nee, laat staan')
    check('no keeps everything', page.evaluate("S.prof['n:Sam'].ster[0]") == 2)
    page.wait_for_timeout(360)
    page.evaluate("[...document.querySelectorAll('.wweg')][S.namen.indexOf('Sam')].click()")
    tik(page, 'Weghalen')
    houd(page)
    r = page.evaluate("[S.namen.includes('Sam'),'n:Sam' in S.prof,S.naam,S.prof['n:Noor'].ster[3],S.prof['n:Lies'].ster[0],S.eigen.length]")
    check('only that child is gone', r == [False, False, 'Wim', 30, 50, 1], str(r))
    page.wait_for_timeout(360)
    page.evaluate("[...document.querySelectorAll('.wweg')][S.namen.indexOf('Wim')].click()")
    tik(page, 'Weghalen')
    houd(page)
    page.reload()
    r = page.evaluate("[S.naam,S.ster[0],S.namen.includes('Wim'),'n:Wim' in S.prof,S.prof['n:Noor'].ster[3]]")
    check('taking away the child who plays goes back to playing without a name', r == ['', 7, False, False, 30], str(r))
    wie(page)
    page.evaluate("[...document.querySelectorAll('.wweg')][S.namen.indexOf('Noor')].click()")
    tik(page, 'Naam veranderen')
    page.wait_for_timeout(360)
    page.evaluate("[...document.querySelectorAll('.wis')].pop().click()")
    page.evaluate("[...document.querySelectorAll('.wkb button')].find(b=>b.dataset.l==='a').click()")
    tik(page, 'Klaar')
    r = page.evaluate("[S.namen.includes('Nooa'),S.namen.includes('Noor'),S.prof['n:Nooa'].ster[3],S.naam]")
    check('a name typed wrongly can be changed and keeps everything', r == [True, False, 30, ''], str(r))
    check('no page errors while changing names', not page.errors, str(page.errors))

    # ---------- the first name on a tablet ----------
    zonder = dict(OUD, naam='', namen=[])
    laad(page, zonder)
    wie(page)
    page.wait_for_timeout(360)
    for k in 'bo':
        page.evaluate("k=>[...document.querySelectorAll('.wkb button')].find(b=>b.dataset.l===k).click()", k)
    tik(page, 'Klaar')
    r = page.evaluate("[S.naam,S.ster[3],Object.keys(S.prof).filter(k=>k.startsWith('n:')).length,localStorage.getItem(KVOOR)]")
    check('the first name keeps everything, without a question', r == ['Bo', 30, 0, None] and page.evaluate(MIJN) == mijn, str(r))
    laad(page, dict(OUD, naam=''))
    wie(page)
    tik(page, 'Noor')
    check('with several names and nobody chosen, each name gets the question', page.evaluate("document.querySelector('.stage h2').textContent") == 'Hoi Noor! Hoe wil je beginnen?')
    tik(page, 'Verdergaan')
    r1 = page.evaluate(MIJN) == mijn and page.evaluate("S.naam") == 'Noor'
    wie(page)
    tik(page, 'Sam')
    r2 = page.evaluate("document.querySelector('.stage h2').textContent") == 'Hoi Sam! Hoe wil je beginnen?'
    tik(page, 'Terug')
    page.wait_for_timeout(360)
    r3 = page.evaluate("[S.naam,document.querySelector('.stage h2').textContent]") == ['Noor', 'Wie speelt er nu?']
    check('each of them once, and Back changes nothing', r1 and r2 and r3, str([r1, r2, r3]))
    laad(page, {'namen': ['Noor'], 'naam': 'Noor'})
    r = page.evaluate("[!!aanbod('Sam'),wissel('Sam'),S.naam,'n:Noor' in S.prof]")
    check('no question when there is nothing to copy', r == [False, True, 'Sam', True], str(r))

    # ---------- an older version, and forward again ----------
    laad(page, OUD)
    page.evaluate("wissel('Sam','nieuw');S.ster[0]=2;save()")

    def oud(js):
        """What an older version does: it reads everything, changes the loose keys and saves everything."""
        page.evaluate("js=>{const S=JSON.parse(localStorage.getItem('wiebelwoud1'));(new Function('S',js))(S);localStorage.setItem('wiebelwoud1',JSON.stringify(S))}", js)
        page.reload()

    oud("S.ster[0]+=3")
    check('stars from an older version are for the child who was playing', page.evaluate("[S.naam,S.ster[0],S.prof['n:Noor'].ster[3]]") == ['Sam', 5, 30])
    oud("S.naam='Noor';S.ster[0]+=1")
    r = page.evaluate("[S.naam,S.ster[0],S.prof['n:Noor'].ster[3]]")
    check('another name chosen in an older version mixes nothing up', r == ['Sam', 6, 30], str(r))
    oud("S.namen=S.namen.filter(q=>q!=='Noor')")
    check('a name taken away in an older version still has its things', page.evaluate("[S.namen.includes('Noor'),S.prof['n:Noor'].ster[3]]") == [True, 30])
    oud("S.namen=S.namen.filter(q=>q!=='Sam').concat('Sofie');S.naam='Sofie'")
    r = page.evaluate("[S.naam,S.ster[0],S.prof['n:Noor'].ster[3],'n:Sam' in S.prof]")
    check('a name replaced in an older version keeps its things', r == ['Sofie', 6, 30, False], str(r))
    oud("S.prof.eigen.push('later');S.later={a:1};S.prof['n:Noor'].later={a:2}")
    r = page.evaluate("[wissel('Noor'),S.later.a,S.prof['n:Sofie'].later.a]")
    check('keys of a newer version go along with the child', r == [True, 2, 1], str(r))
    laad(page, zonder)
    page.evaluate("save()")
    oud("S.naam='Bo';S.namen=['Bo']")
    check('a first name given in an older version keeps everything', page.evaluate("[S.naam,S.ster[3],S.prof.van]") == ['Bo', 30, 'n:Bo'])

    # ---------- damaged data ----------
    kapot = [5, 'x', [1], {'n:Sam': 5}, {'n:Sam': []}, {'n:Sam': None, 'van': 7, 'eigen': 'x', 'sinds': 4}, {'n:Sam': {}, 'van': 'n:', 'eigen': [None, 'prof', 'naam', '__proto__']},
             {'n:Sam': {'me': 3, 'ster': 'veel', 'gd': [], 'dt': 4, 'dagen': {}, 'boek': 7, 'av': [1], 'jap': 'x', 'vers': [3], 'les': 5, 'qz': {'Algemeen': 5}, 'gaz': 'x', 'lvl': 99, 'dif': None}, 'n:<img src=x onerror=alert(1)>': {'ster': [1, 0, 0, 0, 0]}}, {'n:Sam': {'ster': [1e9, -4, 'x', None, 2]}, 'van': 'n:Weg'}]
    fout = []
    for k in kapot:
        page.errors.clear()
        laad(page, dict(OUD, prof=k))
        r = page.evaluate("""()=>{const a=[S.ster[3]];home();open(WIE);open(OVER);a.push(wissel('Sam','nieuw'));[0,1].forEach(b=>{S.blad=b;[0,1,2,3,4].forEach(l=>{S.lvl=l;home()})});S.lvl=3;
          for(const n of ['Gazellesprong','Wiebelavontuur','Dagtraining','Stickers','Quiz','Schaken','Japanse puzzel'])for(const G of GAMES.concat(MEER,[[STK,KLEED,WIE,OVER]]).flat())if(G.name===n)open(G);home();
          const o=kinderen(S.prof).find(q=>S.prof[q].ster[3]===30);a.push(!!o,S.namen.every(q=>GOEDN.test(q)),document.querySelectorAll('img').length);a.push(wissel(o?o.slice(2):'x'),S.ster[3]);return a}""")
        if r != [30, True, True, True, 0, True, 30] or page.errors:
            fout.append([k, r, page.errors[:2]])
    check('damaged progress of a child never stops the app or touches the others', not fout, str(fout))
    laad(page, '{"lvl":3,"ster":[1')
    check('unreadable data gives a working start', page.evaluate("[S.naam,wissel('Bo'),S.naam]") == ['', True, 'Bo'] and not page.errors)

    # ---------- full storage: all or nothing ----------
    page.evaluate("""()=>{const zet=Storage.prototype.setItem;window.VOL={bij:0,max:0,n:0};Storage.prototype.setItem=function(k,v){VOL.n++;const t=Object.keys(localStorage).reduce((a,q)=>a+(q===k?0:q.length+localStorage[q].length),0)+k.length+v.length;
      if((VOL.bij&&VOL.n===VOL.bij)||(VOL.max&&t>VOL.max))throw new DOMException('full','QuotaExceededError');return zet.call(this,k,v)}}""")
    r = page.evaluate("""([o,ALLES])=>{const uit=[],begin=(f)=>{VOL.bij=VOL.max=0;Object.keys(localStorage).forEach(k=>localStorage.removeItem(k));S=schoon(JSON.parse(JSON.stringify(o)));namenNa();profNa();f&&f();save()};
      const sta=()=>eval(ALLES)+JSON.stringify(S),stap=()=>{wissel('Sam','nieuw');S.ster[0]=2},terug=()=>{stap();zetTerug(KVOOR)};
      const doe={eerste:[null,()=>wissel('Sam','nieuw')],kopie:[null,()=>wissel('Sam','mee')],terug:[stap,()=>wissel('Noor')],naam:[stap,()=>hernoem('Noor','Nora')],weg:[stap,()=>haalWeg('Noor')],kind:[()=>{stap();haalWeg('Noor')},()=>terugKind(0)],ikweg:[stap,()=>haalWeg('Sam')],oud:[stap,()=>zetTerug(KVOOR)],weer:[terug,()=>zetTerug(KNA)]};
      for(const k in doe){let mis=0;for(let n=1;n<9;n++){begin(doe[k][0]);const v=sta();VOL.n=0;VOL.bij=n;const ok=doe[k][1](),geteld=VOL.n;VOL.bij=0;if(!ok){mis++;if(sta()!==v)uit.push([k,n,'changed'])}else if(geteld>=n)uit.push([k,n,'said ok but a step failed'])}
        if(!mis)uit.push([k,'never failed']);begin(doe[k][0]);const v2=sta(),t=Object.keys(localStorage).reduce((a,q)=>a+q.length+localStorage[q].length,0);for(const m of [t,t+5,t+200,t+700,t+1500]){begin(doe[k][0]);VOL.max=m;const ok=doe[k][1]();VOL.max=0;if(!ok&&sta()!==v2)uit.push([k,'max',m-t]);if(ok&&JSON.parse(localStorage[KEY]).ster.join()!==S.ster.join())uit.push([k,'max ok',m-t])}}
      return uit}""", [OUD, ALLES])
    check('with full storage every change happens completely or not at all', not r, str(r[:8]))
    page.evaluate("o=>{VOL.bij=VOL.max=0;S=schoon(o);namenNa();profNa();localStorage.clear();save();VOL.max=2000}", OUD)
    wie(page)
    tik(page, 'Sam')
    tik(page, 'Verdergaan')
    r = page.evaluate("[S.naam,document.querySelector('.melding').textContent,S.ster[3],localStorage.getItem(KVOOR)]")
    check('a full tablet keeps working, with a message', r[0] == 'Noor' and 'Er is niets veranderd' in r[1] and r[2:] == [30, None], str(r))

    # ---------- sizes ----------
    page.evaluate("VOL.max=0")
    r = page.evaluate("""o=>{Object.keys(localStorage).forEach(k=>localStorage.removeItem(k));S=schoon(o);namenNa();profNa();const l=[];for(let i=0;i<PERP;i++)l.push({n:'lieveheersbeestje',x:12.3456,y:65.4321,s:1.2345,r:-123.45,f:-1});
      S.boek=heelBoek([...Array(PAGS)].map(()=>({bg:Object.keys(ACHTER)[0],l})));const een=JSON.stringify(S.boek).length;S.dagen=[...Array(700)].map((_,i)=>'2026-12-'+i);save();
      const ok=['Sam','Lies','Joris','Bo','Wim',''].map(q=>wissel(q,'mee'));ok.push(wissel('Noor'),zetTerug(KVOOR),wissel('Sam','mee'),zetTerug(KNA));
      return [ok.every(Boolean),kinderen(S.prof).length,een,Object.keys(localStorage).reduce((a,q)=>a+q.length+localStorage[q].length,0)]}""", OUD)
    print('     characters: one full sticker book', r[2], '- everything with seven full books and both copies', r[3])
    check('seven full sticker books and both copies fit in half of the storage', r[0] and r[1] == 6 and r[3] < 2.6e6, str(r))
    page.context.close()

    # ---------- putting a copy back ----------
    page = start(saved=OUD)
    page.evaluate("open(OVER)")
    check('without a copy there is nothing to put back', page.locator('.kopie').count() == 0)
    page.evaluate("wissel('Sam','nieuw');S.ster[0]=1;S.snd=false;S.eigen.push(['Nieuw?','ja','nee','soms']);save();open(OVER)")
    vol = page.evaluate("JSON.stringify(S)")
    r = page.evaluate("document.querySelector('.kopie').textContent")
    check('the copy says who is in it, for adults', 'Voor volwassenen' in r and 'Noor: 43 sterren' in r, r)
    tik(page, 'Deze kopie terugzetten')
    tik(page, 'Verder')
    r = page.evaluate("[document.querySelector('.hulpk').textContent,S.naam]")
    check('a second confirmation shows what is there now', 'Weet je het zeker?' in r[0] and 'Sam: 1 ster, Noor: 43 sterren' in r[0] and r[1] == 'Sam', str(r))
    tik(page, 'Ja, terugzetten')
    r = page.evaluate("[S.naam,S.ster[3],kinderen(S.prof).length,S.snd,S.eigen.length,JSON.parse(localStorage.getItem(KNA)).ster[0]]")
    check('the copy is back; sound and newer questions stay; the state of before is kept', r == ['Noor', 30, 0, False, 2, 1] and page.evaluate(MIJN) == mijn, str(r))
    page.reload()
    page.evaluate("S.ster[3]++;save();zetTerug(KNA)")
    r = page.evaluate("[S.naam,S.ster[0],S.prof['n:Noor'].ster[3],JSON.parse(localStorage.getItem(KNA)).ster[3]]")
    check('and that can be undone too', r == ['Sam', 1, 30, 31], str(r))
    page.evaluate("zetTerug(KVOOR);S.ster[3]=40;save();wissel('Sam','mee')")
    check('after an undo, the next first change makes a new copy', page.evaluate("JSON.parse(localStorage.getItem(KVOOR)).ster[3]") == 40)
    check('no page errors while putting copies back', not page.errors, str(page.errors))
    page.context.close()

    # ---------- every child who was there before chooses once ----------
    def sterren(page, q):
        return page.evaluate("q=>sterren(PN(q)===S.prof.van?S:S.prof[PN(q)]||{})", q)
    page = start(saved=dict(OUD, namen=['Noor', 'Jan', 'Lies']))
    wie(page)
    tik(page, 'Jan')
    tik(page, 'Opnieuw beginnen')
    tik(page, 'Ja, opnieuw beginnen')
    page.reload()
    for met in (0, 5):
        page.evaluate("n=>{S.ster[0]=n;save()}", met)
        wie(page)
        tik(page, 'Lies')
        r = page.evaluate("[document.querySelector('.stage h2').textContent,document.querySelector('.mee span').textContent,document.querySelector('.mee i').innerHTML.indexOf(wSvg(3,JSON.parse(localStorage.getItem(KVOOR)).me).slice(0,60))>=0,S.naam]")
        check(f'the third child is asked too, and gets the shared progress of before ({met} stars with the second)', r[0] == 'Hoi Lies! Hoe wil je beginnen?' and '43 sterren' in r[1] and 'samen speelde' in r[1] and r[2:] == [True, 'Jan'], str(r))
        tik(page, 'Terug')
        page.evaluate("home()")
        page.reload()
    page.evaluate("wissel('Noor');S.ster[3]=130;save()")
    wie(page)
    page.evaluate("[...document.querySelectorAll('.wweg')][S.namen.indexOf('Lies')].click()")
    check('a name that never chose has nothing to lose', 'Alleen de naam gaat weg' in page.evaluate("document.querySelector('.stage').textContent"))
    page.evaluate("hernoem('Lies','Lieke')")
    wie(page)
    tik(page, 'Lieke')
    tik(page, 'Verdergaan')
    check('after weeks, and with a changed name, it is still the progress of before', page.evaluate("S.naam") == 'Lieke' and sterren(page, 'Lieke') == 43 and sterren(page, 'Noor') == 143 and page.evaluate("S.prof.oud.length") == 0)
    page.evaluate("S.ster[0]=9;save()")
    r = page.evaluate("[aanbod('Eva').toen===undefined,sterren(aanbod('Eva').o),aanbod('Lieke'),aanbod('Jan')]")
    check('a name added later is offered the child who plays now', r == [True, 48, None, None], str(r))
    laad(page, dict(OUD, namen=['Noor', 'Jan', 'Lies']))
    page.evaluate("wissel('Jan','nieuw');localStorage.removeItem(KVOOR)")
    check('without a readable copy the app still works', page.evaluate("[aanbod('Lies'),wissel('Lies','nieuw')]") == [None, True])

    # ---------- one child can still get the progress of before ----------
    laad(page, dict(OUD, namen=['Noor', 'Jan', 'Lies']))
    page.evaluate("wissel('Jan','nieuw');S.ster[0]=7;save();wissel('Noor');S.ster[0]+=5;leer(null,'times','7x8',true);leerWees().d.times1=300;leerBadge('maker');save()")
    eigen = page.evaluate("JSON.stringify(S.leer)")
    for wie_, ster in (('Jan', 7), ('Lies', 0), ('Noor', 48)):
        page.evaluate("open(OVER)")
        tik(page, 'Alleen voor één kind')
        page.wait_for_timeout(400)
        tik(page, wie_)
        r = page.evaluate("document.querySelector('.hulpk').textContent")
        check(f'one child back to before: the text says what {wie_} has now', (f'{wie_} heeft nu {ster} sterren' if ster else f'{wie_} heeft nu nog geen sterren') in r, r)
        if wie_ == 'Noor':
            check('... and that diplomas stay', 'De diploma’s van Noor blijven gewoon staan.' in r, r)
        voor = page.evaluate("n=>JSON.stringify(Object.entries(alleKinderen(S)).filter(e=>e[0]!==PN(n)).sort())", wie_)
        tik(page, 'Ja, terugzetten')
        page.reload()
        r = page.evaluate("n=>[JSON.stringify(Object.entries(alleKinderen(S)).filter(e=>e[0]!==PN(n)).sort()),S.naam]", wie_)
        check(f'one child back to before: {wie_} has it, the others keep theirs', sterren(page, wie_) == 43 and r == [voor, 'Noor'], str(r)[:300])
    check('one child back to before: its own diplomas, badges and practice stay', page.evaluate("[JSON.stringify(S.leer),leerHeeft('times1'),['Jan','Lies'].every(n=>!alleKinderen(S)[PN(n)].leer)]") == [eigen, True, True], page.evaluate("JSON.stringify(S.leer)"))
    check('what they had is kept apart', page.evaluate("S.prof.weg.map(q=>q.n+sterren(q.o)+q.r).join()") == 'Noor481,Jan71')
    page.evaluate("open(OVER)")
    check('and shown as what it is', 'Noor, zoals het was voor het terugzetten' in page.evaluate("document.querySelector('.kopie').textContent"))

    # A diploma earned before the first switch belongs to the child that earned it, and is named in the texts
    laad(page, dict(OUD, namen=['Noor', 'Jan'], leer={'i': {}, 'd': {'times1': 300, 'times2': 301}, 'b': {'grower': 300}, 't': {}, 'p': {}, 'v': {}}))
    page.evaluate("wissel('Jan','nieuw');S.ster[0]=3;save();open(OVER)")
    r = page.evaluate("document.querySelector('.kopie').textContent")
    check('the copy says how many diplomas are in it', 'Noor: 43 sterren en 2 diploma’s' in r, r)
    r = page.evaluate("[kindVanToen('Jan'),S.naam,sterren(S),S.leer===undefined,Object.keys(S.prof['n:Noor'].leer.d).length]")
    check('going back to before gives no diplomas of another child', r == [True, 'Jan', 43, True, 2], str(r))
    page.evaluate("wissel('Noor');haalWeg('Noor');wissel('Noor','nieuw')")
    r = page.evaluate("[kindVanToen('Noor'),Object.keys(S.leer.d).length]")
    check('but the child that earned them gets them back', r == [True, 2], str(r))
    laad(page, dict(OUD, namen=['Noor', 'Jan']))
    page.evaluate("wissel('Jan','nieuw');leer(null,'times','2x5',true);save()")
    wie(page)
    page.evaluate("[...document.querySelectorAll('.wweg')][S.namen.indexOf('Jan')].click()")
    r = page.evaluate("document.querySelector('.stage').textContent")
    check('a child that only practised is not taken away with one tap', 'wat geoefend is' in r and 'Weghalen' in r, r)
    r = page.evaluate("()=>{haalWeg('Jan');const a=S.prof.weg.map(q=>q.n).join();wissel('Noor');open(OUDERS);delete S.prof['n:'];const b=document.querySelectorAll('.kindr button');if(b.length)b[b.length-1].click();return a}")
    check('and is kept', r == 'Jan' and not page.errors, r + str(page.errors[:2]))

    # ---------- a finger that slides off the button takes nobody away ----------
    tel = browser.new_context(locale='nl-NL', viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True).new_page()
    tel.goto(URL)
    laad(tel, dict(OUD, namen=['Noor'], snd=False))
    cdp = tel.context.new_cdp_session(tel)
    for schuif in (True, False):
        wie(tel)
        tel.evaluate("document.querySelector('.wweg').click()")
        tik(tel, 'Weghalen')
        tel.wait_for_timeout(800)
        b = tel.locator('.houd').bounding_box()
        x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
        if schuif:
            for k in range(1, 6):
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y - 40 * k}]})
        tel.wait_for_timeout(2300)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        tel.wait_for_timeout(300)
        check('sliding off the button takes nobody away' if schuif else 'keeping the finger on it does', tel.evaluate("S.naam") == ('Noor' if schuif else ''))
    tel.context.close()

    # ---------- a child taken away can come back ----------
    laad(page, dict(OUD, namen=['Noor']))
    wie(page)
    page.evaluate("document.querySelector('.wweg').click()")
    tik(page, 'Weghalen')
    page.wait_for_timeout(800)
    page.locator('.houd').click()
    houd(page, 1200)
    check('a tap or a short press takes nobody away', page.evaluate("[S.naam,S.prof.weg.length]") == ['Noor', 0] and page.locator('.houd').count() == 1)
    houd(page)
    page.reload()
    check('holding does, and the stars are kept apart', page.evaluate("[S.naam,S.namen.length,sterren(S),S.prof.weg.length,sterren(S.prof.weg[0].o)]") == ['', 0, 0, 1, 43])
    page.evaluate("open(OVER)")
    r = page.evaluate("document.querySelector('.kopie').textContent")
    check('Over dit spel shows who was taken away', 'Noor is weggehaald' in r and '43 sterren' in r and 'laatste twee kinderen' in r, r)
    tik(page, 'Noor terugzetten')
    tik(page, 'Ja, terugzetten')
    wie(page)
    tik(page, 'Noor')
    check('and an adult can put the child back, complete', page.evaluate("S.naam") == 'Noor' and page.evaluate(MIJN) == mijn and page.evaluate("S.prof.weg.length") == 0)
    page.evaluate("()=>{for(const q of ['Sam','Bo','Eva']){wissel(q,'nieuw');S.ster[0]=q.length;save()}haalWeg('Noor');wissel('Noor','nieuw');S.ster[0]=1;save()}")
    r = page.evaluate("[terugKind(0),S.naam,S.namen.join(),sterren(S.prof['n:Noor B']),sterren(S)]")
    check('a child with the same name as another one gets a letter', r == ['Noor B', 'Noor', 'Sam,Bo,Eva,Noor,Noor B', 43, 1], str(r))
    page.evaluate("haalWeg('Sam');haalWeg('Bo')")
    wie(page)
    page.evaluate("[...document.querySelectorAll('.wweg')][S.namen.indexOf('Eva')].click()")
    tik(page, 'Weghalen')
    r = page.evaluate("document.querySelector('.stage').textContent")
    check('a third one says which child is lost for good', 'Daarom verdwijnt Sam (3 sterren) daar dan voorgoed' in r, r)
    houd(page)
    check('the last two are kept', page.evaluate("S.prof.weg.map(q=>q.n).join()") == 'Eva,Bo')
    page.evaluate("()=>{const T=JSON.stringify(S).length;const z=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===KEY&&v.length>T-5)throw new DOMException('full','QuotaExceededError');return z.call(this,k,v)}}")
    check('when the storage is full, the oldest one taken away makes room', page.evaluate("[save(),S.prof.weg.map(q=>q.n).join(),JSON.parse(localStorage[KEY]).prof.weg.length]") == [True, 'Eva', 1])
    page.reload()
    r = page.evaluate("""()=>{let weg=0;const nu=JSON.stringify(S);Math.random=(a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(3);
      for(let i=0;i<150;i++){S=JSON.parse(nu);save();open(WIE);for(let k=0;k<40;k++){const e=document.elementFromPoint(Math.random()*innerWidth,76+Math.random()*(innerHeight-76)),b=e&&e.closest('button');if(!b)continue;b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));b.click();if(!document.querySelector('.wie'))open(WIE)}
        if(kinderen(JSON.parse(nu).prof).some(k=>k!==S.prof.van&&!S.prof[k]&&!S.namen.includes(k.slice(2))&&S.prof.weg.some(q=>PN(q.n)===k&&!JSON.parse(nu).prof.weg.some(z=>z.n===q.n))))weg++}
      S=JSON.parse(nu);save();return weg}""")
    check('tapping everywhere takes no child away', r == 0, str(r))
    page.wait_for_timeout(2300)
    check('no page errors while taking away and putting back', page.evaluate("S.prof.weg.length") == 1 and not page.errors, str(page.errors[:3]))

    # ---------- two windows at the same time ----------
    laad(page, dict(OUD, namen=['Noor']))
    b = page.context.new_page()
    b.errors = page.errors
    b.on('pageerror', lambda e: b.errors.append(str(e)))
    b.goto(URL)
    TEL = "()=>{window.KEREN=0;const z=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===KEY)KEREN++;return z.call(this,k,v)}}"
    page.evaluate(TEL)
    b.evaluate(TEL)
    page.evaluate("open(GAMES[3][0])")
    b.evaluate("wissel('Sam','nieuw');S.ster[0]=6;S.boek=[{bg:'wei',l:[{n:'kat',x:1,y:1,s:1,r:0,f:1}]}];save()")
    page.evaluate("S.ster[3]+=2;save()")
    page.wait_for_timeout(700)
    r = page.evaluate("[S.naam,sterren(S),sterren(S.prof['n:Sam']),S.prof['n:Sam'].boek.length]")
    r2 = b.evaluate("[S.naam,sterren(S),sterren(S.prof['n:Noor']),S.namen.join()]")
    check('saving in one window keeps the child added in the other', r == ['Noor', 45, 6, 1] and r2 == ['Sam', 6, 45, 'Noor,Sam'], str([r, r2]))
    b.evaluate("S.ster[0]=8;wissel('Eva','nieuw');S.ster[1]=3;save()")
    page.wait_for_timeout(100)    # what one window saves reaches the other after a few milliseconds
    page.evaluate("S.ster[3]+=1;save()")
    b.close()
    page.reload()
    r = page.evaluate("[S.naam,sterren(S),sterren(S.prof['n:Sam']),sterren(S.prof['n:Eva'])]")
    check('also when a window is closed at once and the other one starts again', r == ['Noor', 46, 8, 3], str(r))
    b = page.context.new_page()
    b.errors = page.errors
    b.on('pageerror', lambda e: b.errors.append(str(e)))
    b.goto(URL)
    page.evaluate(TEL)
    b.evaluate(TEL)
    page.evaluate("()=>{S.ster[3]+=2;S.gaz['5-0']=3;S.gaz['7-7']=2;S.eigen.push(['a','1','2','3'])}")
    b.evaluate("S.ster[3]+=3;S.av={'0':4,'2':1};S.eigen.push(['b','1','2','3']);save()")
    page.wait_for_timeout(200)
    page.evaluate("save()")
    page.wait_for_timeout(400)
    r = [q.evaluate("[sterren(S),S.av[2],S.gaz['7-7'],S.eigen.length]") for q in (page, b)]
    check('the same child in two windows keeps what was earned in both', r == [[51, 1, 2, 3]] * 2, str(r))
    # both saved without seeing each other: the later one still knows its own child and writes it back
    b.evaluate("wissel('Finn','nieuw');S.ster[2]=4;save()")
    page.evaluate("()=>{const o=JSON.parse(localStorage[KEY]);delete o.prof['n:Finn'];if(o.prof.van==='n:Finn'){o.prof.van='n:Noor';o.naam='Noor';Object.assign(o,o.prof['n:Noor']);delete o.prof['n:Noor']}o.namen=o.namen.filter(q=>q!=='Finn');localStorage.setItem(KEY,JSON.stringify(o));LAATST=localStorage[KEY];S=leesTekst(LAATST)}")
    page.wait_for_timeout(700)
    r = [q.evaluate("[S.namen.includes('Finn'),sterren(PN('Finn')===S.prof.van?S:S.prof['n:Finn']||{})]") for q in (page, b)]
    check('two windows that save at the same moment repair each other', r == [[True, 4]] * 2, str(r))
    # and so do the newest stars of a child that the other window wrote back in an older form
    b.evaluate("S.ster[2]=5;S.me.k=4;save();S.ster[2]=6;save()")
    page.evaluate("()=>{const o=JSON.parse(localStorage[KEY]);const k=o.prof.van==='n:Finn'?o:o.prof['n:Finn'];k.ster[2]=4;k.me.k=1;o.prof.rev['n:Finn']-=2;localStorage.setItem(KEY,JSON.stringify(o));LAATST=localStorage[KEY];S=leesTekst(LAATST)}")
    page.wait_for_timeout(700)
    r = [q.evaluate("(()=>{const o=PN('Finn')===S.prof.van?S:S.prof['n:Finn'];return [o.ster[2],o.me.k]})()") for q in (page, b)]
    check('older stars never replace newer ones', r == [[6, 4]] * 2, str(r))
    b.evaluate("home()")
    page.evaluate("home();haalWeg('Finn');home()")
    page.wait_for_timeout(700)
    r = b.evaluate("[S.namen.includes('Finn'),S.prof.van!=='n:Finn',S.prof.weg.length,document.querySelector('.hoi').textContent.includes('Finn')]")
    check('a child taken away in one window does not come back by the other', r == [False, True, 1, False], str(r))
    page.evaluate("terugKind(0)")
    page.evaluate("hernoem('Finn','Fien')")
    page.wait_for_timeout(400)
    check('neither does an old name', b.evaluate("[S.namen.includes('Finn'),S.namen.includes('Fien'),sterren(S.prof['n:Fien'])]") == [False, True, 6])
    b.evaluate("wissel('Fien');S.ster[4]=0;save()")
    page.evaluate("wissel('Noor');S.ster[4]=0;save()")
    page.wait_for_timeout(200)
    for q in (page, b):
        q.evaluate("()=>{let n=0;const k=setInterval(()=>{S.ster[4]++;save();if(++n===60)clearInterval(k)},5)}")
    page.wait_for_timeout(2000)
    r = [q.evaluate("['Noor','Fien'].map(n=>(PN(n)===S.prof.van?S:S.prof[PN(n)]).ster[4]).concat(['Noor','Fien'].map(n=>{const o=JSON.parse(localStorage[KEY]);return (o.prof.van===PN(n)?o:o.prof[PN(n)]).ster[4]}))") for q in (page, b)]
    check('two children play at the same time in two windows: every star counts', r == [[60] * 4] * 2, str(r))
    for q in (page, b):
        q.evaluate("KEREN=0")
    page.evaluate("S.ster[0]++;save()")
    page.wait_for_timeout(1200)
    r = [q.evaluate("KEREN") for q in (page, b)]
    check('one save is one save: the windows do not keep answering each other', r == [1, 0], str(r))
    page.evaluate("zetTerug(KVOOR)")
    page.wait_for_timeout(400)
    r = b.evaluate("[S.namen.join(),kinderen(S.prof).length,sterren(PN('Noor')===S.prof.van?S:S.prof['n:Noor'])]")
    check('putting back the copy reaches the other window', r == ['Noor', 0, 43], str(r))
    r = page.evaluate("""()=>{const l=[];for(let i=0;i<PERP;i++)l.push({n:'kat',x:12.34,y:65.43,s:1.23,r:-123.45,f:-1});S.boek=[...Array(PAGS)].map(()=>({bg:'wei',l}));save();['Sam','Eva','Bo','Wim'].forEach(q=>wissel(q,'mee'));
      const meet=f=>{const t=[];for(let i=0;i<9;i++){const a=performance.now();f();t.push(performance.now()-a)}return t.sort((a,b)=>a-b)[4]};return [meet(()=>localStorage.setItem(KEY,alsTekst(S))),meet(save),localStorage[KEY].length]}""")
    print(f'     one save with {r[2]} characters: {r[0]:.1f} ms without and {r[1]:.1f} ms with looking at other windows')
    check('saving stays quick', r[1] < r[0] + 8, str(r))
    check('no page errors with two windows', not page.errors, str(page.errors[:3]))
    page.context.close()

    # ---------- unreadable data with a copy ----------
    page = start()
    laad(page, '{"lvl":3,"ster":[1', {'wiebelwoud1-voor-profiel': json.dumps(OUD)})
    page.wait_for_timeout(900)
    r = page.evaluate("[document.querySelector('.melding').textContent,!!leesStand(KVOOR)]")
    check('unreadable data: the app says there is a copy', 'er is nog een kopie' in r[0] and r[1], str(r))
    page.context.close()

    # ---------- layout ----------
    for w, h in ((1180, 800), (390, 760), (740, 360), (568, 320), (320, 568)):
        page = start(w, h, OUD)
        fout = page.evaluate("""()=>{const uit=[];wissel('Wilhelminaatje','mee');wissel('Sam','mee');wissel('Lies','mee');wissel('Bo','nieuw');
          const past=(n,q)=>{document.querySelectorAll(q).forEach(e=>{const r=e.getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1||(innerWidth>330&&e.scrollWidth>e.clientWidth+1))uit.push([n,e.textContent.slice(0,20),Math.round(r.left),Math.round(r.right),Math.round(r.bottom)])})};
          for(const n of ['Noor','Wilhelminaatje','Bo','']){wissel(n,'nieuw');home();past('home '+n,'.hoi,.lv button,.me');const a=document.querySelector('.hoi').getBoundingClientRect();document.querySelectorAll('.info,.logo,.lv').forEach(e=>{const b=e.getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)uit.push(['over',n,e.className])})}
          wissel('Noor');S.namen.push('Maximiliaantje');open(WIE);[...document.querySelectorAll('.wrij .big,.acties button')].forEach(e=>{e.scrollIntoView();const r=e.getBoundingClientRect(),b=document.querySelector('.bar').offsetHeight;if(r.left<0||innerWidth===568&&document.querySelector('.wie').scrollTop||r.right>innerWidth||r.top<b-1||r.bottom>innerHeight+1)uit.push(['wie',e.textContent])});[...document.querySelectorAll('.wrij .big')].pop().click();past('vraag','.hoebeg .big');return uit}""")
        check(f'who plays, the names and the question fit ({w}x{h})', not fout and not page.errors, str(fout[:6]) + str(page.errors))
        page.context.close()
    browser.close()

print('\n' + (f'{len(bad)} FAILED: ' + '; '.join(bad) if bad else 'all ok'))
sys.exit(1 if bad else 0)
