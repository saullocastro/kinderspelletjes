"""Checks of the 3.13 changes to the shared screens, Louis, Gazellesprong and Omdraaien. Usage: python3 tests/regressions_shared.py"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'release/Wiebelwoud.html').as_uri()
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else extra, flush=True)
    if not ok:
        bad.append(name)


# speel(name, age) opens a game and keeps its api in API, so that a check can end the game with API.win(n). ZEI holds what was said.
HULP = """window.speel=(n,a,d)=>{delete S.bew;S.lvl=a;const G=GAMES[a].concat(MEER[a]).find(g=>g.name===n);if(d!==undefined)zetMoeite(G,a,d);const o=G.go;G.go=q=>{window.API=q;return o(q)};try{open(G)}finally{G.go=o}};
window.klaar=(n,o)=>{Object.assign(API,o||{});API.win(n);const w=document.querySelector('.win'),t=s=>[...w.querySelectorAll(s)].map(e=>e.textContent);return {kop:t('h2')[0],reden:t('.slot')[0]||'',nieuw:t('.new')[0]||'',knop:t('.big'),zei:ZEI[ZEI.length-1]}};0"""

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1180, h=800, saved=None):
        context = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL', color_scheme='light')
        page = context.new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.add_init_script("window.ZEI=[];window.Android={zeg:t=>{ZEI.push(t)},stil(){},nacht:()=>false}")
        if saved:
            page.add_init_script(f"if(!localStorage.wiebelwoud1)localStorage.wiebelwoud1={json.dumps(json.dumps(saved))}")
        page.goto(URL)
        page.wait_for_timeout(200)
        page.evaluate(HULP)
        return page

    # ---------- top bar: the whole name of every game, and never a higher bar ----------
    page = start(390, 760, {'snd': False})
    page.evaluate("()=>[0,1,2,3,4].forEach(a=>[0,1].forEach(b=>{S.lvl=a;S.blad=b;home()}))")
    fout = []
    for w, h, hoog in ((360, 640, 100), (375, 667, 100), (390, 760, 100), (568, 320, 58), (600, 500, 76), (640, 360, 58), (740, 360, 60), (1024, 600, 76), (1180, 800, 76)):
        page.set_viewport_size({'width': w, 'height': h})
        fout += page.evaluate('''hoog=>[0,1,2,3,4].flatMap(a=>GAMES[a].concat(MEER[a],STK,KLEED,WIE).filter(G=>{S.lvl=a;S.ster[a]=888;open(G);const t=document.querySelector('.bar h1'),b=document.querySelector('.bar').offsetHeight;
            return t.textContent!==G.name||(t.offsetWidth&&(t.scrollWidth>t.clientWidth+1||t.scrollHeight>t.clientHeight+1))||(innerWidth>innerHeight&&b>hoog)}).map(G=>innerWidth+'x'+innerHeight+' '+G.name))''', hoog)
    check('the name in the top bar is never cut off and the bar does not get higher', not fout, f'{len(fout)}: ' + '; '.join(fout[:10]))

    # ---------- start screen ----------
    fout = []
    for w, h in ((390, 760), (740, 360), (1180, 800)):
        page.set_viewport_size({'width': w, 'height': h})
        fout += page.evaluate('''()=>{const uit=[],oG=GAMES[2],oM=MEER[2],keer=oM.concat(oM).slice(0,16).map(G=>Object.assign({},G));
            for(const b of [0,1]){S.lvl=2;S.blad=b;GAMES[2]=keer;MEER[2]=keer;home();const t=[...document.querySelectorAll('.grid .tile')],q=t.map(e=>e.getBoundingClientRect());
              if(t.length!==18)uit.push('count '+t.length);if(q.some(r=>r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||r.height<40))uit.push('outside');if(t.some(e=>!e.style.background))uit.push('colour');if(new Set(t.map(e=>e.style.background)).size<t.length)uit.push('same colour twice');
              t.forEach(e=>{if(e.scrollWidth>e.clientWidth+2)uit.push('wide '+e.textContent)})}GAMES[2]=oG;MEER[2]=oM;return uit.map(x=>innerWidth+'x'+innerHeight+' '+x)}''')
    check('a page of the start screen has room for 16 games', not fout and not page.errors, '; '.join(fout[:8] + page.errors[:2]))
    r = page.evaluate('''()=>[0,1,2,3,4].map(a=>{S.lvl=a;S.blad=1;home();const c=getComputedStyle([...document.querySelectorAll('.tile')].find(e=>e.textContent==='Stickers')).backgroundColor.match(/\\d+/g).map(Number);
        return Math.min(...[AGE[a].a,AGE[a].b,AGE[a].sky].map(h=>{const n=parseInt(h.slice(1),16);return Math.abs(c[0]-(n>>16))+Math.abs(c[1]-((n>>8)&255))+Math.abs(c[2]-(n&255))}))})''')
    check('the Stickers tile stands out from the hills at every age', min(r) > 90, str(r))
    page.context.close()

    # ---------- end screen ----------
    page = start(390, 760, {'naam': 'Noor', 'namen': ['Noor'], 'muz': False})
    r = page.evaluate("[0,4].map(a=>[0,1,2,3].map(n=>[...new Set(range(24).map(()=>lof(n,a)))]))")
    alles = [set(x) for a in r for x in a]
    check('other words for every number of stars, and for older children', all(not alles[i] & alles[j] for i in range(8) for j in range(i)) and all(len(x) > 1 for x in alles), str(r))
    check('the name is in every line once', all(s.count('Noor') == 1 and '{' not in s for x in alles for s in x), str(r))
    check('the same line never comes twice in a row', page.evaluate("(()=>{let v='';return range(60).every(()=>{const t=lof(3,0),o=t!==v;v=t;return o})})()"))
    check("a strange name stays as it is", page.evaluate("(()=>{S.naam=\"O'$&\";const t=lof(3,0);S.naam='Noor';return t})()").count("O'$&") == 1)
    r = page.evaluate("speel('Sommen',1,1);S.ster[1]=3;klaar(2,{slot:'De reden.'})")
    check('the reason and the new sticker are read aloud too', r['zei'] == f"{r['kop']} De reden. Je hebt een nieuwe sticker!", str(r))
    check('the line about the new sticker is short', r['nieuw'].startswith('Nieuwe sticker: ') and 'Noor' not in r['nieuw'], str(r))
    check('after a win you can go on harder', r['knop'] == ['Moeilijker!', 'Nog een keer', 'Ander spel'], str(r))
    check('every button on the end screen has a picture', page.evaluate("[...document.querySelectorAll('.win .big')].every(b=>b.querySelector('i svg'))"))
    r = page.evaluate("speel('Sommen',1,0);S.ster[1]=0;leerWees().b.together=1;klaar(3,{duo:'Rondje wint!'})")
    check('two players: the winner in the title, no name and no Moeilijker!', r['kop'] == 'Rondje wint!' and r['knop'] == ['Nog een keer', 'Ander spel'] and 'Noor' not in str(r) and r['zei'] == 'Rondje wint! Goed gespeeld, allebei!', str(r))
    r = page.evaluate("speel('Sommen',1,0);klaar(0,{tegen:1})")
    check('lost against the Wiebel: that is what it says', 'wint de Wiebel' in r['kop'], str(r))
    fout = []
    for w, h in ((360, 640), (390, 760), (480, 320), (568, 320), (740, 360), (1180, 800), (800, 1180)):
        page.set_viewport_size({'width': w, 'height': h})
        fout += page.evaluate('''()=>{S.naam='Wilhelminaatje';const uit=[];for(const nm of ['Sommen','Gazellesprong'])for(const nw of [0,3])for(let v=0;v<16;v++){const a=nm==='Sommen'?1:3,n=v%4;S.lvl=a;const G=GAMES[a].concat(MEER[a]).find(g=>g.name===nm);G.na=G.lijst?{t:'Volgende puzzel'}:undefined;G.weer=G.lijst?{t:'Opnieuw'}:undefined;speel(nm,a,0);S.ster[a]=nw;
            klaar(n,G.lijst?{slot:'Jij deed 19 zetten. Het kan in 17.'}:{});const s=document.querySelector('.stage').getBoundingClientRect();document.querySelectorAll('.win h2,.win .slot,.win .new,.win .big').forEach(e=>{const q=e.getBoundingClientRect();if(q.top<s.top-1||q.bottom>s.bottom+1||q.left<-1||q.right>innerWidth+1)uit.push(innerWidth+'x'+innerHeight+' '+nm+n+' '+e.textContent)})}S.naam='Noor';return [...new Set(uit)]}''')
    check('the end screen fits, also with four buttons, a new sticker and a long name', not fout, '; '.join(fout[:6]))

    # ---------- for children who cannot read yet ----------
    page.set_viewport_size({'width': 740, 'height': 360})
    r = page.evaluate("[0,1,2].map(a=>{speel(a===0?'Tellen':a===1?'Sommen':'Tafels',a,0);return [...document.querySelectorAll('.dif button')].map(b=>b.querySelectorAll('svg').length)})")
    check('one, two and three leaves on the difficulty buttons at 4 to 7 years', r == [[1, 2, 3], [1, 2, 3], [0, 0, 0]], str(r))
    page.evaluate("speel('Tellen',0,0)")
    page.wait_for_timeout(500)
    page.locator('.dif button', has_text='Moeilijk').click()
    check('the chosen difficulty is said aloud', page.evaluate("ZEI[ZEI.length-1]").startswith('Moeilijk. '), page.evaluate("ZEI[ZEI.length-1]"))
    r = page.evaluate("[0,1].map(a=>{const n=a?'Sommen':'Tellen';speel(n,a,0);const v=ZEI.length;document.querySelector('.vr').click();return [ZEI.slice(v),UITLEG[n][1]]})")
    check('at 4-5 the help reads itself aloud, for older children it waits', r[0][0] == [r[0][1]] and r[1][0] == [], str(r))
    r = page.evaluate("Object.keys(UITLEG).filter(n=>UITLEG[n][2].length).map(n=>{const G=[].concat(...GAMES,...MEER).find(g=>g.name===n);if(!G)return '';open(G);hulp(G,()=>0);return [...document.querySelectorAll('.hulpk li')].map(l=>l.textContent)}).flat().filter(t=>t&&!/^(Makkelijk|Gewoon|Moeilijk): \\S/.test(t))")
    check('the help has a colon after the difficulty', not r, str(r[:4]))

    # ---------- names ----------
    r = page.evaluate("(()=>{const o=Math.random;begroet='';const a=metNaam('Hoeveel zie je er?');Math.random=()=>0;const b=metNaam('Hoeveel zie je er?'),c=metNaam('Louis rent weg!');Math.random=()=>.9;const d=metNaam('Tik maar.');Math.random=o;return [a,b,c,d,persoonlijk('Jij bent aan de beurt'),persoonlijk('Jij bent rood.'),persoonlijk('Jij deed 9 zetten.')]})()")
    check('the name is used in the sentence', r == ['Hoi Noor! Hoeveel zie je er?', 'Noor, hoeveel zie je er?', 'Noor, Louis rent weg!', 'Tik maar.', 'Noor is aan de beurt', 'Jij bent rood.', 'Jij deed 9 zetten.'], str(r))
    for w, h in ((390, 760), (740, 360)):
        page.set_viewport_size({'width': w, 'height': h})
        page.evaluate("open(WIE)")
        page.wait_for_timeout(400)
        page.get_by_text('Nieuwe naam').click()
        page.wait_for_timeout(400)
        for k in 'jo':
            page.get_by_role('button', name=k.upper() if k == 'j' else k, exact=True).click()
        page.get_by_text('é ë ï').click()
        page.get_by_role('button', name='ã', exact=True).click()
        page.get_by_role('button', name='õ', exact=True).click()
        r = page.evaluate("[...document.querySelectorAll('.wkb button,.acties button')].every(b=>{const q=b.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight&&q.width>=24})")
        page.get_by_text('Klaar', exact=True).click()
        page.wait_for_timeout(400)
        page.locator('.mee').click()    # since 3.14 a new name first chooses: go on, or start again
        page.wait_for_timeout(400)
        check(f'ã and õ are on the keyboard and every key fits ({w}x{h})', r and page.evaluate("S.naam") == 'Joãõ', page.evaluate("S.naam"))
        page.evaluate("haalWeg('Joãõ');wissel('Noor')")

    # ---------- Dagtraining ----------
    page.evaluate("()=>{S.dagen=[];S.lvl=0;home();dtStart();DT.i=4;const G=DT.l[4],o=G.go;G.go=q=>{window.API=q;return o(q)};dtOpen();G.go=o;API.win(3)}")
    check('the last exercise leads to the result', page.locator('.win .big').inner_text() == 'Bekijk je resultaat')
    page.evaluate("document.querySelector('.win .big').click()")
    r = page.evaluate("ZEI[ZEI.length-1]")
    check('the result of the training is said, not the invitation', 'klaar' in r and '1 dag getraind' in r and 'Doe je mee' not in r, r)
    check('no page errors on the shared screens', not page.errors, str(page.errors))
    page.context.close()

    # ---------- Louis ----------
    page = start(1180, 800, {'muz': False, 'me': {'k': 0, 'hat': '', 'bg': 0}})
    r = page.evaluate("[0,1].map(a=>{speel('Louis de ontsnapper',a,0);return API.say})")
    check('Louis: a short start for the youngest', len(r[0]) < 70 and len(r[1]) > 120, str(r))
    r = page.evaluate("""()=>{const o=window.Image,l=[];window.Image=function(){const e=new o();l.push(e);return e};try{speel('Louis de ontsnapper',0,0)}finally{window.Image=o}
        const s=l.map(e=>e.src);return [s.filter(q=>q===uri(wSvg(2,{hat:'muts'}))).length,s.filter(q=>q===uri(wSvg(2,{}))).length,s.filter(q=>q===uri(wSvg(1,{}))).length]}""")
    check('Louis: he is the only yellow one in the queue', r == [1, 0, 1], str(r))
    check('Louis: every place has its own whole sentence', page.evaluate("LDOEL.every(q=>/^[A-Z].*\\.$/.test(q.z))&&new Set(LDOEL.map(q=>q.z)).size===LDOEL.length"))
    page.wait_for_function("document.querySelector('.lhint').textContent.startsWith('Nog ')", timeout=5000)
    check('Louis: the counter is short', page.locator('.lhint').inner_text().endswith(' voor jullie'), page.locator('.lhint').inner_text())
    check('no page errors in Louis', not page.errors, str(page.errors))

    # ---------- Gazellesprong ----------
    page.evaluate("S.gaz={'5-0':3,'5-20':2,'6-71':1,'7-3':3}")
    r = page.evaluate("""[0,1,2].map(d=>{speel('Gazellesprong',3,d);const L=GAZELLEN[5+d],k=[...document.querySelectorAll('.gzk button')],kop=[...document.querySelectorAll('.gzkop')];let g=-1,goed=true;
        [...document.querySelector('.gzk').children].forEach(e=>{if(e.className==='gzkop')g++;else{const i=k.indexOf(e),m=L[i][1];goed=goed&&g===(m<6?0:m<13?1:2)&&e.getAttribute('aria-label').startsWith('Puzzel '+(i+1)+',')}});return [k.length===L.length,kop.length,goed,k.filter(e=>e.classList.contains('op')).map(e=>k.indexOf(e)),kop.map(e=>+e.textContent.match(/(\\d+) van \\d+ opgelost/)[1]).join()]})""")
    check('Gazellesprong: three groups by number of moves, solved puzzles stay solved', r == [[True, 3, True, [0, 20], '1,1,0'], [True, 3, True, [71], '0,0,1'], [True, 3, True, [3], '1,0,0']], str(r))
    r = page.evaluate("(()=>{gzStart=[5,40];speel('Gazellesprong',3,0);return [document.querySelector('.stage').kijk().min===GAZELLEN[5][40][1],document.querySelector('.hint').textContent]})()")
    check('Gazellesprong: a puzzle still has the same number', r[0] and 'Puzzel\u00a041' in r[1] and 'Het\u00a0kan\u00a0in' in r[1], str(r))

    # ---------- Wiebelavontuur ----------
    check('Wiebelavontuur: every big animal tells why it was cross', page.evaluate("AVVRIEND.length===5&&AVVRIEND.every((t,i)=>t.toLowerCase().includes(AVBAAS[i].slice(3).toLowerCase())&&t.includes('vriend'))"))

    # ---------- Omdraaien with two players ----------
    page.evaluate("S.naam='Noor';S.namen=['Noor'];speel('Omdraaien',4,0);document.querySelector('[data-k=samen]').click()")
    r = page.evaluate("""()=>{const uit=[];for(let i=0;i<4;i++){uit.push(document.querySelector('.hint').textContent.includes(i%2?'Geel':'Rood')&&document.querySelector('.omd').classList.contains('geel')===!!(i%2));document.querySelector('.omd .mag').click()}return uit}""")
    check('Omdraaien: red and yellow take turns', r == [True] * 4, str(r))
    page.wait_for_timeout(1200)
    check('Omdraaien: the Wiebel does not play along with two players', page.evaluate("document.querySelectorAll('.omd .p1,.omd .p2').length") == 8)
    page.evaluate("()=>{for(let i=0;i<80;i++){const m=document.querySelector('.omd .mag');if(!m)break;m.click()}}")
    r = page.evaluate("[document.querySelectorAll('.omd .p1').length,document.querySelectorAll('.omd .p2').length]")
    page.wait_for_selector('.win', timeout=5000)
    want = 'Rood wint!' if r[0] > r[1] else 'Geel wint!' if r[1] > r[0] else 'Gelijkspel!'
    check('Omdraaien: the end screen names the colour that won', page.locator('.win h2').inner_text() == want and 'Noor' not in page.locator('.win').inner_text(), page.locator('.win').inner_text())
    page.evaluate("speel('Omdraaien',4,0);document.querySelector('[data-k=wiebel]').click();document.querySelector('.omd .mag').click()")
    page.wait_for_function("document.querySelectorAll('.omd .p1,.omd .p2').length===6", timeout=5000)
    check('Omdraaien: the Wiebel still plays when you choose the Wiebel', True)
    check('no page errors in the games', not page.errors, str(page.errors))
    page.context.close()

if bad:
    sys.exit(f'\n{len(bad)} problems: ' + '; '.join(bad))
print('All 3.13 checks of the shared screens passed.')
