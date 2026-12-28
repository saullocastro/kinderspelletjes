"""Checks of unfinished games: they are kept after every move, and can be continued (src/bewaar.js). The long puzzles: regressions_save_puzzles.py.
Usage: python3 build.py; python3 tests/regressions_save.py [PART]   (PART: 1, 2 or 3; without it everything)"""
import json
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
# As a website: for a loose file, Chromium sometimes gives back older storage when the page is loaded again within a second
URL = 'http://spel.test/'
HTML = (ROOT / 'release/Wiebelwoud.html').read_bytes()
PART = sys.argv[1] if len(sys.argv) > 1 else ''
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else str(extra)[:700], flush=True)
    if not ok:
        bad.append(name)


HELP = r"""()=>{S.snd=false;S.muz=false;window.Q=s=>[...document.querySelectorAll(s)];window.ST=()=>document.querySelector('.stage');
  window.SPEL0=(n,a)=>GAMES[a].concat(MEER[a]).find(g=>g.name===n);window.OPEN0=(n,a,d)=>{S.lvl=a;const G=SPEL0(n,a);zetMoeite(G,a,d);open(G)};window.KIES0=k=>{const b=document.querySelector(`.keuze [data-k="${k}"]`);if(b)b.click();return !!b};
  window.VRAAG0=()=>!!document.querySelector('.keuze [data-k="verder"]');
  // everything one sees of the board, and the state behind it
  window.STAAT0=()=>{const s=ST(),b=s.querySelector('.bord,.manc');return JSON.stringify([b&&[...b.querySelectorAll('button')].map(e=>e.className.replace(/ ?(schud|wenk|hup)/g,'').trim()+'|'+e.textContent+'|'+(e.querySelector('svg')?1:0)),[...s.querySelectorAll('.bord .st,.vang')].map(e=>[e.style.left,e.style.top,e.childNodes.length]),(s.querySelector('.hint')||{}).textContent,
    s.ch?s.ch.fen():0,s.go?[s.go().s.g,s.go().s.beurt,s.go().s.pak,s.go().s.pas,s.go().s.rij,s.go().s.oud.length]:0,s.dam?s.dam().engine.data:0,s.kijk?s.kijk():0])};
  window.BEURT0=()=>{const s=ST();return s.ch?s.ch.turn()==='w':s.go?!s.go().denkt:s.dam?Q('.dam .kan').length>0:s.kan?s.kan().length>0:Q('.omd .mag').length>0||!Q('.omd').length};
  // one sensible move, always the same one for the same position
  window.ZET0=i=>{const s=ST();if(s.ch){const m=s.ch.moves({verbose:true})[i*7%s.ch.moves().length],n=v=>Q('.schaak button')['abcdefgh'.indexOf(v[0])+8*(8-v[1])];n(m.from).click();n(m.to).click()}
    else if(s.go){const g=s.go().s,l=[...g.g].map((c,k)=>k).filter(k=>g.g[k]==='.'&&!goZet(g,k).fout);Q('.gob button')[l[(i*11+5)%l.length]].click();const k=Q('.onder .gozet').find(b=>b.style.display!=='none'&&!b.disabled);if(k)k.click()}
    else if(s.dam){const a=Q('.dam .kan');a[i%a.length].click();Q('.dam .mag')[0].click()}
    else if(s.kan){const l=s.kan();document.querySelector('.manc .k'+l[i%l.length]).click()}
    else if(s.volg){const v=s.volg();v[0].click();v[1].click()}
    else{const l=Q('.omd .mag');l[i%l.length].click()}}}"""

# name, age, level, how (menu choice), moves
GAMES = [('Schaken', 3, 0, None, 5), ('Schaken', 2, 1, None, 3), ('Go', 3, 1, 'wiebel', 5), ('Go', 2, 0, 'samen', 6), ('Go', 1, 2, 'wiebel', 4), ('Go', 4, 2, 'samen', 7),
         ('Dammen', 2, 0, None, 5), ('Dammen', 3, 2, None, 4), ('Mancala', 1, 0, 'wiebel', 3), ('Mancala', 2, 2, 'samen', 4), ('Omdraaien', 4, 0, 'wiebel', 4), ('Omdraaien', 4, 2, 'samen', 5),
         ('Gazellesprong', 3, 2, None, 3), ('Uitparkeren', 2, 2, None, 4)]

with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={'width': 1180, 'height': 800}, locale='nl-NL')
    context.route('http://spel.test/*', lambda r: r.fulfill(status=200, content_type='text/html', body=HTML) if r.request.url == URL else r.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.evaluate(HELP)
    wacht, ev = page.wait_for_timeout, page.evaluate

    def tot(js, ms=15000):
        page.wait_for_function(js, timeout=ms)

    def opnieuw():
        page.reload()
        ev(HELP)
        wacht(150)

    def begin(name, age, level, how, start=None):
        ev("([n,a,d])=>OPEN0(n,a,d)", [name, age, level])
        if how:
            ev("k=>KIES0(k)", how)
        if name in ('Gazellesprong', 'Uitparkeren') and not ev('VRAAG0()'):
            ev("()=>{const b=Q('.gzgal button,.gal button,.stage button');b[b.length-1].click()}")
        wacht(250)

    def speel(n, start=0):
        for i in range(start, start + n):
            tot('BEURT0()')
            wacht(40)
            ev("i=>ZET0(i)", i)
            wacht(60)
        tot('BEURT0()')
        wacht(500)

    # ---------- Every game: play, close the app, continue ----------
    for nr, (name, age, level, how, n) in enumerate(GAMES):
        if PART and PART != str(nr % 2 + 1):
            continue
        t = f'{name} (age {age}, level {level}{", " + how if how else ""})'
        ev("()=>{delete S.bew;save()}")
        begin(name, age, level, how)
        fresh = ev('STAAT0()')
        check(f'{t}: nothing is kept before the first move', ev('S.bew===undefined') and not ev('VRAAG0()'))
        speel(n)
        before = ev('STAAT0()')
        size = ev("JSON.stringify(S.bew||'').length")
        opnieuw()
        ev("a=>{S.lvl=a;S.blad=MEER[a].some(g=>g.name===S.bew&&0)?1:0;home()}", age)
        d = ev("([n,a])=>bewNieuwst(n,a)", [name, age])
        ev("([n,a])=>{const G=SPEL0(n,a);open(G,bewNieuwst(n,a))}", [name, age])
        wacht(100)
        asked = ev('VRAAG0()')
        ev("KIES0('verder')")
        tot('BEURT0()')
        wacht(700)
        after = ev('STAAT0()')
        strip = lambda s: re.sub(r'(?<=[" ])(laatst|net|kies|letop|sel|mag|kan)(?=[ |])', '', json.dumps([x for i, x in enumerate(json.loads(s)) if i != 2])).replace(' ', '')
        check(f'{t}: continues exactly where it was ({size} characters)', asked and d == level and before != fresh and strip(before) == strip(after) and size < 2500, (asked, d, before[:300], after[:300]))
        # a move back works, also after continuing, and one more move is kept again
        old = ev('JSON.stringify(S.bew)')
        speel(1, 3)
        check(f'{t}: the next move is kept too', ev('JSON.stringify(S.bew)') != old)

    if PART in ('', '3'):
        # ---------- To the end: nothing is left to continue ----------
        ev("()=>{delete S.bew;save()}")
        begin('Omdraaien', 4, 0, 'samen')
        kept = ev("async()=>{let k=false;for(let i=0;i<60&&Q('.omd .mag').length;i++){ZET0(i);k=k||!!S.bew;await new Promise(r=>setTimeout(r,15))}return k}")
        tot("document.querySelector('.win')")
        check('a finished game is gone', kept and ev('S.bew===undefined') and ev("JSON.parse(localStorage.getItem(KEY)).bew===undefined"))
        begin('Uitparkeren', 1, 0, None)
        ev("async()=>{while(ST().kijk&&!ST().kijk().klaar){ZET0(0);await new Promise(r=>setTimeout(r,40))}}")
        tot("document.querySelector('.win')")
        check('a solved car park is gone', ev('S.bew===undefined'))

        # ---------- A new game keeps the old one until the first move ----------
        begin('Schaken', 3, 0, None)
        speel(2)
        a = ev("S.bew['Schaken|3|0|'].v.z")
        ev("OPEN0('Schaken',3,0)")
        wacht(100)
        ev("KIES0('nieuw')")
        wacht(300)
        b = ev("[ST().ch.history().length,S.bew['Schaken|3|0|'].v.z]")
        speel(1, 4)
        c = ev("S.bew['Schaken|3|0|'].v.z")
        check('a new game keeps the old one until the first move', b == [0, a] and c != a and len(c.split()) == 2, (a, b, c))
        ev("Q('.onder .wis')[0].click()")
        wacht(100)
        check('back to the start: nothing to keep', ev('S.bew===undefined'))

        # ---------- Two kinds of Go at the same time ----------
        begin('Go', 2, 0, 'wiebel')
        speel(1)
        wacht(20)
        begin('Go', 2, 0, None)
        ev("KIES0('nieuw')")
        wacht(100)
        ev("KIES0('samen')")
        wacht(200)
        speel(2)
        ev("OPEN0('Go',2,0)")
        wacht(100)
        first = ev("Q('.keuze small').map(e=>e.textContent).join()")
        ev("KIES0('nieuw')")
        wacht(100)
        ev("KIES0('wiebel')")
        wacht(100)
        second = ev("Q('.keuze small').map(e=>e.textContent).join()")
        check('a game against the Wiebel and one with two are both kept', 'tweeën' in first and 'Wiebel' in second, (first, second))

        # ---------- On the start screen ----------
        ev("()=>{S.lvl=2;S.blad=1;home()}")
        r = ev("()=>{const b=Q('.tile').filter(e=>e.querySelector('.half'));return b.map(e=>[e.getAttribute('aria-label'),e.querySelector('.half').getBoundingClientRect().right<=e.getBoundingClientRect().right])}")
        check('the tile shows that a game is not finished', r == [['Go, nog niet af', True]], r)
        ev("()=>{S.blad=0;home()}")
        r = ev("Q('.tile').filter(e=>e.querySelector('.half')).map(e=>e.getAttribute('aria-label'))")
        check('the button to the other page shows it too', r == ['Meer spellen, met een spel dat nog niet af is'], r)
        ev("()=>{S.blad=1;home()}")
        ev("()=>{S.dif[2]=2;Q('.tile').find(e=>e.querySelector('.half')).click()}")
        wacht(100)
        check('the tile opens the level of that game', ev('VRAAG0()') and ev("Q('.dif .on')[0].textContent.includes('Makkelijk')") and ev('S.dif[2]') == 2)

        # ---------- Not in the daily training, the party and lessons ----------
        ev("()=>{delete S.bew;save();S.lvl=4;const G=SPEL0('Omdraaien',4);open(Object.assign({},G,{feest:()=>0}),0);KIES0('samen')}")
        wacht(200)
        speel(3)
        check('a task of the party is not kept', ev('S.bew===undefined'))
        ev("()=>{S.lvl=3;open(Object.assign({},SLES0));KIES0('pion')}")
        wacht(300)
        speel(1)
        check('a chess lesson is not kept', ev('S.bew===undefined'))

        # ---------- Damaged or strange data ----------
        ev("()=>{delete S.bew;save()}")
        r = ev("""()=>{const V={'Schaken|3|0|':[{z:'e4 e5 Ke3'},{z:5},{z:''},{},{z:'f3 e5 g4 Qh4#'}],'Go|3|1|':[{z:[0,0]},{z:'x'},{z:[1,999]},{z:[-1,-1,3]},{z:[]},{z:[-2.5]}],'Go|1|0|':[{z:[-1]}],
          'Dammen|3|0|':[{d:[1,1,0,0,0,1],o:[]},{d:[0,0,0,0,0,1],o:[]},{d:'x',o:[]},{d:[1,2,0,0,0,1]},{d:[1,2,4,0,0,1],o:[]}],'Mancala|1|0|':[{s:[1,2],b:1},{s:Array(14).fill(0),b:1},{s:Array(14).fill(9),b:1},{s:null}],
          'Omdraaien|4|0|':[{g:'1'.repeat(36),b:1,l:0},{g:'0'.repeat(35),b:1,l:0},{g:'0'.repeat(36),b:3,l:0}],'Gazellesprong|3|0|':[{i:0,t:'x',g:[0],l:[]},{i:999},{i:0,t:GAZELLEN[5][0][0],g:[0,0,0,0],l:[],o:[],k:1,h:0}],
          'Uitparkeren|3|0|':[{i:0,t:PARKEER[5][0][0],p:[9,9],o:[],k:1,h:0},{i:0,t:PARKEER[5][0][0],p:pkLees(PARKEER[5][0][0]).p.map(()=>0),o:[[0]],k:1,h:0}]},uit=[];
          Object.keys(V).forEach(k=>V[k].forEach((v,i)=>{S.bew={[k]:{t:1,v}};const q=k.split('|');try{OPEN0(q[0],+q[1],+q[2]);if(VRAAG0()||S.bew)uit.push([k,i])}catch(e){uit.push([k,i,String(e)])}}));return uit}""")
        check('damaged games are thrown away, without a question', r == [], r)
        r = ev("""()=>[5,'x',[],null,{a:1},{'Go|2|0|':{t:'x',v:{}}},{'Go|2|0|':{t:1,v:{z:[1]}},'x':{t:1,v:{}}},{'Go|2|0|':{t:1,v:{z:Array(9000).fill(1)}}}].map(bew=>{const s=schoon({bew,lvl:2});return s.bew===undefined?0:Object.keys(s.bew).join()})""")
        check('the store itself is checked', r == [0, 0, 0, 0, 0, 0, 'Go|2|0|', 0], r)
        r = ev("()=>{S.bew={};for(let i=0;i<60;i++)S.bew['Go|2|0|'+i]={t:i+1,v:{z:Array(300).fill(10)}};OPEN0('Go',2,0);bewaar({G:SPEL0('Go',2),age:2,d:0,ok:()=>1},'',{z:[1]});const k=Object.keys(S.bew),n=JSON.stringify(S.bew).length;const uit=[k.length<=40,k.includes('Go|2|0|'),k.includes('Go|2|0|59'),!k.includes('Go|2|0|0'),n<62000];delete S.bew;save();return uit}")
        check('at most forty games, the oldest go first', r == [True] * 5, r)

        # ---------- Lost: gone at once, also when the child leaves before the end screen ----------
        r = ev("""()=>{delete S.bew;S.lvl=3;delete S.bew;S.bew={'Schaken|3|0|':{t:1,v:{z:'f3 e5'}}};OPEN0('Schaken',3,0);KIES0('verder');const s=ST(),had=!!S.bew;s.ch.move('g4');s.ch.move('Qh4#');return had}""")
        ev("()=>{const s=ST();home()}")
        ev("""()=>{S.bew={'Omdraaien|4|0|samen':{t:1,v:{g:'1'.repeat(34)+'20',b:1,l:0}}};OPEN0('Omdraaien',4,0);KIES0('verder')}""")
        voor = ev("!!S.bew")
        ev("()=>{const m=Q('.omd .mag');if(m[0])m[0].click();home()}")
        check('a game for two that is over is gone at once', voor and ev('S.bew===undefined'), ev('JSON.stringify(S.bew)'))

        # ---------- Taking back everything that is kept, after more than forty moves ----------
        for name in ('Uitparkeren', 'Gazellesprong'):
            ev("n=>{delete S.bew;S.snd=false}", name)
            begin(name, 3, 2, None)
            n = ev("""()=>{const s=ST();let n=0;for(let i=0;i<46;i++){const v=s.volg();v[0].click();v[1].click();if(s.kijk().klaar)break;const w=Q('.onder .wis')[0];if(i%2&&0)w.click();n=s.kijk().zetten;
              if(i>0&&n<46){const l=Q('.bord button.mag');if(l.length){l[0].click()}}}return s.kijk().zetten}""")
            if n < 41 or ev('ST().kijk().klaar'):
                # there and back again with the same piece, until more than forty moves are made
                begin(name, 3, 2, None)
                ev("""()=>{const s=ST();let v=null;for(const b of Q('.bord>button')){b.click();const m=Q('.bord button.mag');if(m.length){v=[b,m[0]];break}}window.HEEN=v;for(let i=0;i<43;i++){const m=Q('.bord button.mag');m[m.length-1].click()}}""")
            n = ev('ST().kijk().zetten')
            begin(name, 3, 2, None)
            ev("KIES0('verder')")
            wacht(200)
            ev("()=>{for(let i=0;i<60;i++)Q('.onder .wis')[0].click()}")
            left = ev('ST().kijk().zetten')
            begin(name, 3, 2, None)
            check(f'{name}: after {n} moves and taking back all that is kept, the game is still there', n > 41 and left == n - 40 and ev('VRAAG0()'), (n, left))

        # ---------- The same puzzle, chosen from the list ----------
        for name in ('Uitparkeren', 'Gazellesprong'):
            ev("()=>{delete S.bew}")
            begin(name, 3, 1, None)
            speel(2)
            old = ev('JSON.stringify(ST().kijk())')
            ev("terug()")
            wacht(200)
            again = ev("()=>{const v=VRAAG0();if(v)KIES0('nieuw');const i=Object.values(S.bew)[0].v.i;Q('.gzk button')[i].click();return i}")
            wacht(200)
            check(f'{name}: the same puzzle from the list goes on', ev('JSON.stringify(ST().kijk())') == old and '"zetten":2' in old, (again, old, ev('JSON.stringify(ST().kijk())')))

        # ---------- What counts on after continuing: hints, whose turn it is, and playing on after the count in Go ----------
        for name in ('Uitparkeren', 'Gazellesprong'):
            ev("()=>{delete S.bew}")
            begin(name, 3, 2, None)
            speel(2)
            ev("()=>{const b=Q('.onder .wis').find(e=>e.textContent===vt('Tip'));b.click()}")
            begin(name, 3, 2, None)
            ev("()=>{KIES0('nieuw')}")
            wacht(200)
            mark = ev("Q('.gzk button').map((b,i)=>b.querySelector('.half')?i:-1).filter(i=>i>=0).join()+'/'+Object.values(S.bew)[0].v.i")
            check(f'{name}: the list shows which puzzle is not finished', mark.split('/')[0] == mark.split('/')[1], mark)
            ev("()=>Q('.gzk button')[Object.values(S.bew)[0].v.i].click()")
            wacht(200)
            speel(1, 1)
            check(f'{name}: a hint and the moves count on', ev("Object.values(S.bew).map(b=>[b.v.h,b.v.k]).join()") == '1,3', ev("JSON.stringify(S.bew)")[:300])
        ev("()=>{const s=[4,4,4,0,5,5,1,4,4,4,4,4,4,0],t=new OSS.CommonMancalaGame('w','ik','wiebel').board.getStoneArray().reduce((a,b)=>a+b,0);s[13]+=t-s.reduce((a,b)=>a+b,0);S.bew={'Mancala|1|0|':{t:1,v:{s,b:2}}};S.lvl=1;OPEN0('Mancala',1,0);window.M0=JSON.stringify(s);KIES0('verder')}")
        wacht(120)
        turn = ev("[Q('.hint').map(e=>e.textContent).join(),ST().kan().length]")
        tot("S.bew['Mancala|1|0|'].v.b===1")
        check('Mancala goes on with the turn of the Wiebel', turn[1] == 0 and ev("JSON.stringify(S.bew['Mancala|1|0|'].v.s)!==M0"), turn)
        r = ev("""()=>{S.lvl=2;S.bew={'Go|2|0|samen':{t:1,v:{z:[8,40,-1,-1,-2]}}};OPEN0('Go',2,0);const v=VRAAG0();KIES0('verder');const s=ST().go().s;return [v,s.pas,s.g.split('').filter(c=>c!=='.').length,S.bew['Go|2|0|samen'].v.z.join()]}""")
        check('Go: a game that went on after the count is still going on', r == [True, 0, 2, '8,40,-1,-1,-2'], r)

        # ---------- A colouring page ----------
        ev("()=>{delete S.bew;OPEN0('Kleuren',0,0);Q('.pages button')[0].click();const pe=e=>e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const v=Q('.sheet [data-f]');v.slice(1).forEach(pe)}")
        half = ev("bewNieuwst('Kleuren',0)")
        ev("()=>{Q('.sheet [data-f]').forEach(e=>e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})))}")
        vol = ev("bewNieuwst('Kleuren',0)")
        ev("OPEN0('Kleuren',0,0)")
        vraag = ev("Q('.keuze h2')[0].textContent")
        ev("KIES0('verder')")
        check('a full colouring page has no mark, and comes back in colour', half == 0 and vol == -1 and 'kleurplaat' in vraag and ev("Q('.sheet [data-f]').every(e=>e.getAttribute('fill')!=='#ffffff')"), (half, vol, vraag))

        r = ev("""()=>{const uit=[];for(let d=0;d<3;d++)for(let i=0;;i++){delete S.bew;OPEN0('Kleuren',0,d);const b=Q('.pages button');if(i>=b.length-1)break;b[i].click();const v=Q('.sheet [data-f]');let k=0;
          while(k<v.length){v[k].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));k++;if(bewNieuwst('Kleuren',0)<0)break}const los=v.length-k;if(los!==(v.length<6?0:Math.max(1,v.length>>3)))uit.push([d,i,v.length,los])}return uit}""")
        check('a tiny spot that was missed does not keep the mark, on every page with six areas or more', r == [], r)

        # ---------- Schaken: Zet terug after the end, for a loss, a win and a draw ----------
        def schaak(z, d=2, age=3):
            ev("([z,d,a])=>{delete S.bew;S.bew={['Schaken|'+a+'|'+d+'|']:{t:1,v:{z}}};OPEN0('Schaken',a,d);KIES0('verder')}", [z, d, age])
            wacht(500)

        def zet(van, naar):
            page.locator(f'.schaak [aria-label="{van}"]').click()
            page.locator(f'.schaak [aria-label="{naar}"]').click()

        def terugknop():
            wacht(900)  # a tap right after the screen changed does not count
            page.locator('.win .bt button', has_text='Zet terug').click()
            wacht(900)
        PARTIJ = "ST().ch.history().join(' ')"
        BEW = "S.bew?Object.values(S.bew).map(e=>e.v.z).join():''"
        STAT = "[ST().ch.isGameOver(),!!document.querySelector('.win'),document.querySelector('.hint').textContent]"
        ev("()=>{S.ster[3]=0}")
        schaak('f3 e5 g4')
        tot("!!document.querySelector('.win')", 20000)
        r = ev("[ST().ch.isCheckmate(),ST().ch.turn(),document.querySelector('.win .bt button').textContent.trim(),S.ster[3],S.bew===undefined]")
        check('Schaken lost: Zet terug is the first button', r == [True, 'w', 'Zet terug', 0, True], r)
        wacht(500)
        terugknop()
        r = ev(f"[{PARTIJ},{BEW},{STAT}]")
        check('Schaken lost: your last move and the mate are taken back, and the game is kept again', r == ['f3 e5', 'f3 e5', [False, False, 'Jij bent aan de beurt']], r)
        zet('e2', 'e4')
        tot("ST().ch.turn()==='w'&&ST().ch.history().length===4", 20000)
        check('Schaken lost: the game goes on after that', ev(BEW).startswith('f3 e5 e4 '), ev(BEW))
        # right away on the board, before the last screen comes
        schaak('f3 e5 g4')
        tot("ST().ch.isGameOver()", 20000)
        page.locator('.onder button', has_text='Zet terug').click()
        wacht(2200)
        r = ev(f"[{PARTIJ},{STAT}]")
        check('Schaken: Zet terug on the board right after the mate, and no last screen follows', r == ['f3 e5', [False, False, 'Jij bent aan de beurt']], r)
        # a win gives its stars once
        ev("()=>{S.ster[3]=0}")
        for k in range(2):
            if not k:
                schaak('e4 e5 Bc4 Nc6 Qh5 Nf6')
            zet('h5', 'f7')
            tot("!!document.querySelector('.win')")
            wacht(500)
            r = ev("[ST().ch.isCheckmate(),S.ster[3],document.querySelectorAll('.win .st i:not(.nt)').length,document.querySelector('.cnt span').textContent]")
            check(f'Schaken won, time {k + 1}: three stars in all', r == [True, 3, 3, '3'], r)
            terugknop()
            r = ev(f"[{PARTIJ},{STAT}[0]]")
            check(f'Schaken won, time {k + 1}: only your own last move is taken back', r == ['e4 e5 Bc4 Nc6 Qh5 Nf6', False], r)
        # the stars this game gave are kept with it: home, continue, and the same mate again gives nothing more
        ev("()=>{home();OPEN0('Schaken',3,2);KIES0('verder')}")
        wacht(700)
        zet('h5', 'f7')
        tot("!!document.querySelector('.win')")
        r = ev("[S.ster[3],S.bew===undefined]")
        check('Schaken won, taken back, left and continued: the same mate gives no stars again', r == [3, True], r)
        # with the keyboard: the button on the board, behind the last screen, does nothing
        ev("()=>{Q('.onder button').find(b=>/Zet terug/.test(b.textContent)).click()}")
        r = ev("[ST().ch.isCheckmate(),!!document.querySelector('.win')]")
        check('Schaken: Zet terug on the board does nothing behind the last screen', r == [True, True], r)
        # a double tap on the last screen takes back once
        wacht(900)
        k = page.locator('.win .bt button', has_text='Zet terug').bounding_box()
        ev("([x,y])=>{const b=Q('.onder button').find(b=>/Zet terug/.test(b.textContent));Object.assign(b.style,{position:'fixed',left:(x-60)+'px',top:(y-20)+'px',width:'120px',height:'40px',zIndex:15})}", [k['x'] + k['width'] / 2, k['y'] + k['height'] / 2])
        page.mouse.click(k['x'] + k['width'] / 2, k['y'] + k['height'] / 2)
        wacht(120)
        page.mouse.click(k['x'] + k['width'] / 2, k['y'] + k['height'] / 2)
        r = ev(PARTIJ)
        check('Schaken: a double tap on Zet terug takes back once', r == 'e4 e5 Bc4 Nc6 Qh5 Nf6', r)
        # a new game gives stars again
        ev("()=>{home();OPEN0('Schaken',3,2);KIES0('nieuw')}")
        ev("()=>{ST().laad('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')}")
        wacht(700)
        zet('a1', 'a8')
        tot("!!document.querySelector('.win')")
        check('Schaken: a new game gives its own stars', ev('S.ster[3]') == 6, ev('S.ster[3]'))
        # a draw first and a win of the same game later: two stars and then one more is not lost
        ev("()=>{S.ster[3]=0}")
        schaak('e3 a5 Qh5 Ra6 Qxa5 h5 h4 Rah6 Qxc7 f6 Qxd7+ Kf7 Qxb7 Qd3 Qxb8 Qh7 Qxc8 Kg6')
        zet('c8', 'e6')
        tot("!!document.querySelector('.win')")
        r = ev("[ST().ch.isStalemate(),S.ster[3],!!document.querySelector('.win .slot')]")
        wacht(500)
        terugknop()
        ev("()=>{ST().laad('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')}")
        zet('a1', 'a8')
        tot("!!document.querySelector('.win')")
        r += ev("[S.ster[3],!!document.querySelector('.win .slot')]")
        check('Schaken: a draw taken back and then won gives three stars, without the words of the draw', r == [True, 2, True, 3, False], r)
        # not where the result already counts
        ev("()=>{delete S.bew;open(Object.assign({},SPEL0('Schaken',3),{feest:()=>{}}),2);ST().laad('1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6')}")
        wacht(700)
        zet('h5', 'f7')
        tot("!!document.querySelector('.win')")
        check('Schaken in the party: no Zet terug on the last screen', ev("!Q('.win .bt button').some(b=>/Zet terug/.test(b.textContent))"))
        # the last screen with one more button fits, in every language
        r = []
        for w, h in ((320, 568), (390, 780), (568, 320), (760, 390), (820, 1180), (1180, 800)):
            page.set_viewport_size({'width': w, 'height': h})
            for z, m in (('f3 e5 g4', None), ('e4 e5 Bc4 Nc6 Qh5 Nf6', ('h5', 'f7'))):
                schaak(z, 2 if m is None else 0)
                if m:
                    zet(*m)
                tot("!!document.querySelector('.win')", 20000)
                wacht(300)
                k = ev("()=>{const w=document.querySelector('.wk'),b=[...w.querySelectorAll('button')].map(e=>e.getBoundingClientRect());return [w.scrollHeight-w.clientHeight,b.length,b.every(q=>q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight+1)]}")
                if k[0] > 1 or not k[2] or k[1] != (3 if m is None else 4):
                    r.append((w, h, z[:5], k))
        page.set_viewport_size({'width': 1180, 'height': 800})
        check('Schaken: the last screen with Zet terug fits', r == [], r)

        # ---------- The mark in the list of puzzles covers nothing ----------
        r = []
        for w, h in ((320, 568), (360, 640), (390, 780), (568, 320), (820, 1180)):
            page.set_viewport_size({'width': w, 'height': h})
            for name in ('Uitparkeren', 'Gazellesprong'):
                ev("()=>{delete S.bew}")
                begin(name, 3, 2, None)
                speel(1)
                ev("terug()")
                wacht(100)
                ev("KIES0('nieuw')")
                wacht(200)
                k = ev("()=>{const h=Q('.gzk .half')[0],a=h.getBoundingClientRect(),raakt=e=>{const b=e.getBoundingClientRect();return b.width&&b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top};return [...h.parentNode.querySelectorAll('.gzs u,b,small,.gzk svg:first-child')].filter(e=>!h.contains(e)&&raakt(e)).length}")
                if k:
                    r.append((name, w, h, k))
        page.set_viewport_size({'width': 1180, 'height': 800})
        check('the mark in the list covers no star, number or picture', r == [], r)

        # ---------- The help only promises what is true ----------
        r = ev("""()=>{S.lvl=3;const G=SPEL0('Sudoku',4),t=()=>{const h=document.querySelector('.hulpk').textContent.includes('bewaard');hulp(G);return h};open(G,0);hulp(G);const a=t();const F=Object.assign({},G,{feest:()=>0});open(F,0);hulp(F);const b=document.querySelector('.hulpk').textContent.includes('bewaard');home();return [a,b]}""")
        check('the help promises to keep a game, but not in a task of the party', r == [True, False], r)
        r = ev("""()=>['Legpuzzel|2|3|','Go|2|0|zomaar','Go|7|0|','Niets|2|0|','__proto__|2|0|','Go|2|0|samen','Woordzoeker|2|0|pt-BR'].map(k=>{const s=schoon({lvl:2,bew:{[k]:{t:Date.now()+1e10,v:{a:1}}}});return s.bew&&s.bew[k]?s.bew[k].t<=Date.now():0})""")
        check('only real games are kept, and a wrong clock does no harm', r == [0, 0, 0, 0, 0, True, True], r)

        # ---------- A full device: a star counts more than an unfinished game ----------
        r = ev("""()=>{delete S.bew;const st=S.ster[2];S.bew={'Go|2|0|':{t:1,v:{z:Array(2000).fill(10)}},'Dammen|2|0|':{t:2,v:{z:Array(2000).fill(10)}},'Schaken|2|0|':{t:3,v:{z:'e4'}}};save();const n=[];try{for(let i=0,k='x'.repeat(100000);;i++){localStorage.setItem('vulA'+i,k);n.push('vulA'+i)}}catch(e){}
          try{for(let i=0;;i++){localStorage.setItem('vulB'+i,'y'.repeat(40));n.push('vulB'+i)}}catch(e){}S.vers.proef=Array(900).fill('abc');S.ster[2]=st+5;const ok=save(),o=JSON.parse(localStorage.getItem(KEY));n.forEach(k=>localStorage.removeItem(k));const uit=[ok,o.ster[2]===st+5,Object.keys(o.bew||{}).sort().join()];S.ster[2]=st;delete S.vers.proef;delete S.bew;save();return uit}""")
        check('a full device: the oldest unfinished games make room, stars are kept', r == [True, True, 'Dammen|2|0|,Schaken|2|0|'], r)

        # ---------- Per child, and with two windows ----------
        ev("()=>{delete S.bew;S.naam='';save()}")
        r = ev("""()=>{const B={'Go|2|0|':{t:1,v:{z:[1]}},'Dammen|2|0|':{t:1,v:{x:1}}},c=o=>JSON.parse(JSON.stringify(o)),af=c(B),verder=c(B),nieuw=c(B);delete af['Go|2|0|'];verder['Go|2|0|']={t:5,v:{z:[1,2]}};nieuw['Schaken|2|0|']={t:3,v:{}};
          const k=o=>o===undefined?'':Object.keys(o).sort().map(q=>q+o[q].t).join();return [k(beide('bew',B,af,c(B))),k(beide('bew',B,c(B),af)),k(beide('bew',B,verder,nieuw)),k(beide('bew',B,af,nieuw)),k(beide('bew',undefined,B,verder)),beide('bew',B,{},{})===undefined]}""")
        check('two windows: finished stays finished, the newest move counts', r == ['Dammen|2|0|1', 'Dammen|2|0|1', 'Dammen|2|0|1,Go|2|0|5,Schaken|2|0|3', 'Dammen|2|0|1,Schaken|2|0|3', 'Dammen|2|0|1,Go|2|0|5', True], r)
        check('it belongs to one child', ev("EIGEN.includes('bew')&&!isLeeg({ster:[0],bew:{a:1}})"))

        # ---------- The question on every screen, in every language ----------
        r = []
        for lang in ('nl', 'en-US', 'en-GB', 'pt-BR'):
            ev("t=>taalKies(t)", lang)
            for w, h in ((320, 568), (568, 320), (360, 740), (820, 1180)):
                page.set_viewport_size({'width': w, 'height': h})
                ev("()=>{S.lvl=2;S.bew={'Go|2|0|samen':{t:1,v:{z:[1,2,3]}}};OPEN0('Go',2,0)}")
                wacht(60)
                q = ev("()=>{const s=document.querySelector('.stage').getBoundingClientRect();return Q('.keuze h2,.keuze .ans').every(e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=s.top-1&&b.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1})&&Q('.keuze .ans').length===2}")
                if not q:
                    r.append((lang, w, h))
        check('the question fits on every screen', r == [], r)
        ev("()=>{taalKies('nl');delete S.bew;save()}")
    check('no errors', errors == [], errors)
    browser.close()

print('failed: ' + ', '.join(bad) if bad else 'all good')
sys.exit(1 if bad else 0)
