"""Checks for the games improved in 3.13 (group C): Winkeltje, Schuifpuzzel, Hongerige rups, Woordzoeker, Wiebelsprong,
Dammen, Springstenen, Wiebelpad, Kastanjeboom, Letterregen, Quiz and Schaken.

Usage: python3 tests/regressions_age8.py
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / 'release/Wiebelwoud.html').as_uri()
bad = 0


def check(name, ok, info=''):
    global bad
    bad += not ok
    print('ok  ' if ok else 'FAIL', name, '' if ok else info, flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1000, h=720, saved=None):
        page = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL').new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.add_init_script(f"if(!localStorage.getItem('wiebelwoud1'))localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(dict({'snd': False, 'muz': False}, **(saved or {}))))})")
        page.goto(URL)
        # GA(name, age, level numbers of the game, or null, difficulty); ZEI: everything that was said
        page.evaluate("""()=>{window.GA=(n,a,L,d)=>{delete S.bew;S.lvl=a;home();let g=alleSpellen(a).find(g=>g.name===n)||[].concat(...GAMES,...MEER).find(g=>g.name===n);if(L)g=Object.assign({},g,{L});open(g,d||0)};
            window.Q=s=>[...document.querySelectorAll(s)];window.HINT=()=>document.querySelector('.hint').textContent;window.ST=()=>document.querySelector('.stage')}""")
        return page

    def go(page, name, age=2, levels=None, d=0, wait=250):
        page.evaluate('([n,a,L,d])=>GA(n,a,L,d)', [name, age, levels, d])
        page.wait_for_timeout(wait)

    page = start()
    # ---- Hongerige rups waits for the child, also after a crash
    go(page, 'Hongerige rups', d=2, wait=2600)
    k = page.evaluate('ST().kijk()')
    check('Hongerige rups stands still until the first swipe', k['wacht'] and k['lijf'][0][0] == k['c'] // 2 and 'Veeg' in page.evaluate('HINT()'), str(k))
    page.keyboard.press('ArrowRight')
    page.wait_for_function('ST().kijk().wacht===true', timeout=8000)
    a = page.evaluate('[JSON.stringify(ST().kijk()),HINT()]')
    page.wait_for_timeout(700)
    check('Hongerige rups: after a crash it says what happened and waits again', 'rand' in a[1] and a[0] == page.evaluate('JSON.stringify(ST().kijk())'), str(a))
    # ---- Wiebelsprong waits for the first tap
    go(page, 'Wiebelsprong', d=2, wait=900)
    a = page.evaluate('ST().kijk().X')
    page.mouse.click(500, 400)
    page.wait_for_timeout(500)
    check('Wiebelsprong starts at the first tap', a == 0 and page.evaluate('ST().kijk().X') > 0)
    # ---- Letterregen: the drawing is as high as the field; the digit keys are wide enough on a phone on its side
    for w, h in ((1000, 720), (760, 390)):
        page.set_viewport_size({'width': w, 'height': h})
        for age, d in ((1, 1), (2, 0), (3, 2)):
            go(page, 'Letterregen', age, [[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5]][age], d, 120)
            r = page.evaluate("(()=>{const v=Q('.regen')[0],c=v.querySelector('canvas');return [c.offsetHeight,v.clientHeight]})()")
            check(f'Letterregen {age}/{d} {w}x{h}: the ground is in view', r[0] == r[1], str(r))
    go(page, 'Letterregen', 0, None, 0, 120)
    check('Letterregen: digit keys are wide enough on a phone on its side', page.evaluate("Math.min(...Q('.rkb button').map(b=>b.offsetWidth))") > 40)
    page.set_viewport_size({'width': 1000, 'height': 720})
    # ---- Winkeltje
    kl = page.evaluate("[100,200].map(v=>geld(v).match(/fill=\"(#[0-9a-f]{6})\"/g).slice(0,2).join())")
    check('Winkeltje: 1 euro has a gold ring, 2 euro a silver ring', kl[0].startswith('fill="#f0c04a"') and kl[1].startswith('fill="#d9dde0"'), str(kl))
    go(page, 'Winkeltje', d=0)
    r = page.evaluate("""(()=>{const c=Q('.win2')[0],m=Q('.munten button')[0],K=()=>Q('.win2>.big')[0].click(),t=()=>Q('.toonbank span')[0].textContent,uit=[];K();uit.push(t());m.click();K();uit.push(t());for(let i=0;i<14;i++)Q('.munten button')[0].click();uit.push(t(),Q('.bak button').length);
        while(Q('.bak button').length)Q('.bak button')[0].click();const g=Q('.munten button').pop();for(let i=0;i<3;i++)g.click();K();uit.push(t(),Q('.toonbank b')[0].textContent);return uit})()""")
    check('Winkeltje says: nothing yet, too little, full, too much', r[0].startswith('Leg eerst') and r[1].startswith('Te weinig') and 'vol' in r[2] and r[3] == 14 and r[4].startswith('Te veel'), str(r))
    check('Winkeltje: whole euros without zeros', ',' not in r[5], r[5])
    SOLVE = """()=>{const c=Q('.win2')[0];if(Q('.toonbank .goed').length)return 0;if(c.dataset.beurs){const w=Q('.wl button');let z=0;w.forEach((a,i)=>w.slice(0,i).forEach((b,j)=>w.slice(0,j).forEach(e=>{if(!z&&+a.dataset.p+ +b.dataset.p+ +e.dataset.p===+c.dataset.beurs)z=[a,b,e]})));if(!z)return 'beurs';z.forEach(b=>b.click())}else{let d=+c.dataset.doel;Q('.munten button').reverse().forEach(b=>{while(+b.dataset.v<=d){b.click();d-=b.dataset.v}});if(d)return 'geld '+d;if(Q('.bak button').length>14)return 'vol'}
        const s=(Q('.toonbank.meer .wl>*').length||1)+(c.dataset.beurs?'k':'');Q('.win2>.big')[0].click();return Q('.toonbank .goed').length?s:'fout'}"""
    for lvl, want in ((0, ['1'] * 5), (1, ['1', '2', '1', '2', '2']), (2, ['1', '3', '5k', '1', '5k']), (3, ['1'] * 5), (4, ['1'] * 5), (5, ['1', '2', '1', '2', '2'])):
        go(page, 'Winkeltje', 2, [lvl] * 3)
        got, uit = [], 0
        for i in range(5):
            uit += page.evaluate("Q('.toonbank .wl>* svg').filter(x=>{const a=x.getBoundingClientRect(),k=x.closest('.wl>*').getBoundingClientRect();return a.left<k.left-1||a.right>k.right+1||a.top<k.top-1||a.bottom>k.bottom+1}).length")
            got.append(str(page.evaluate(SOLVE)))
            page.wait_for_function("i=>Q('.win').length||Q('.prog i.on').length>i&&!Q('.toonbank .goed').length", arg=i, timeout=4000)
        check(f'Winkeltje level {lvl}: every round can be paid', got == want and page.locator('.win .st i:not(.nt)').count() == 3, str(got))
        check(f'Winkeltje level {lvl}: every picture stays inside its card', uit == 0, str(uit))
    # ---- Woordzoeker: the filler letters give nothing away, and wrong swipes cost stars
    r = page.evaluate("""(()=>{const t={};for(let i=0;i<40;i++){GA('Woordzoeker',2,null,1);const w=new Set();ST().ws.forEach(x=>x.p.forEach(p=>w.add(p[1]*9+p[0])));Q('.letters>div').forEach((c,i)=>{if(!w.has(i))t[c.textContent]=(t[c.textContent]||0)+1})}return t})()""")
    check('Woordzoeker: h, j, p, w and z are also filler letters', all(r.get(x, 0) > 3 for x in 'hjpwz'), str(r))
    r = page.evaluate("""(()=>{const uit=[],t0=performance.now();for(const d of [0,1,2])for(let k=0;k<120;k++){GA('Woordzoeker',2,null,d);const n=[7,9,11][d],g=Q('.letters>div').map(c=>c.textContent),heel=ST().ws.map(x=>x.w).join(' ');
        for(const v of [[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]])for(let s=0;s<n*n;s++){let t='';for(let x=s%n,y=s/n|0;x>=0&&y>=0&&x<n&&y<n;x+=v[0],y+=v[1])t+=g[y*n+x];const w=LELIJK.find(w=>t.startsWith(w)&&!heel.includes(w));if(w)uit.push(w)}}return [uit,(performance.now()-t0)/360]})()""")
    check('Woordzoeker: no rude word appears by chance, in any direction', not r[0], str(r))
    go(page, 'Woordzoeker', d=0)
    page.evaluate("""()=>{const b=Q('.bord')[0],r=b.getBoundingClientRect(),s=r.width/7,pe=(t,x,y)=>b.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,pointerId:1})),X=p=>r.left+(p[0]+.5)*s,Y=p=>r.top+(p[1]+.5)*s,v=(a,z)=>{pe('pointerdown',X(a),Y(a));pe('pointermove',X(z),Y(z));pe('pointerup',X(z),Y(z))};
        for(let i=0;i<5;i++)v([0,0],[6,6]);ST().ws.forEach(w=>v(w.p[0],w.p[w.p.length-1]))}""")
    page.wait_for_selector('.win', timeout=4000)
    check('Woordzoeker: guessing costs a star', page.locator('.win .st i:not(.nt)').count() == 2)
    # ---- Schuifpuzzel: every level can be solved
    for lvl in range(5):
        go(page, 'Schuifpuzzel', 2, [lvl] * 3, wait=80)
        page.evaluate("()=>{const a=ST().antw;while(a.length)Q('.pz')[a.shift()].click()}")
        check(f'Schuifpuzzel level {lvl} can be solved', page.evaluate("ST().pl().every((v,i)=>v===i)"))
    # ---- Spiegeltekenen: every level has its own mirror
    check('Spiegeltekenen has help and a mirror for five levels', page.evaluate("UITLEG.Spiegeltekenen[2].length===5&&[0,1,2,3,4].every(l=>{GA('Spiegeltekenen',2,[l,l,l],0);return Q('.sheet canvas').length===1})"))
    check('no page errors (1)', not page.errors, str(page.errors))
    page.context.close()

    page = start()
    # ---- Dammen: a long capture is shown step by step, a move can be taken back, two children can play
    STAND = "{board:{light:(1<<30|1<<22|1<<18)>>>0,dark:(1<<5|1<<25)>>>0,king:0},player:'dark'}"
    go(page, 'Dammen', d=1)
    check('Dammen starts at once against the Wiebel', page.locator('.dam .kan').count() == 4 and page.locator('.p2').count() == 12)
    page.evaluate(f"ST().laad({STAND})")
    check('Dammen: capturing is a duty, and it says so', 'Dat moet' in page.evaluate('HINT()'))
    r = page.evaluate("(()=>{Q('.dam .kan')[0].click();Q('.dam .mag')[0].click();return Q('.p2').length})()")
    page.wait_for_timeout(1000)
    check('Dammen: two stones are taken one after the other', r == 2 and page.evaluate("Q('.p2').length") == 1, str(r))
    page.wait_for_function("Q('.dam .kan').length>0", timeout=6000)
    page.locator('.onder button', has_text='Zet terug').click()
    check('Dammen: Zet terug brings both stones back', page.evaluate("[Q('.p1').length,Q('.p2').length]") == [2, 3])
    page.locator('.onder button', has_text='tweeën').click()
    check('Dammen for two starts a new game', page.evaluate("[Q('.p1').length,Q('.p2').length,HINT()]") == [12, 12, 'Rood is aan de beurt'])
    page.wait_for_timeout(400)
    page.evaluate("()=>{Q('.dam .kan')[0].click();Q('.dam .mag')[0].click()}")
    page.wait_for_timeout(900)
    check('Dammen for two: green is moved by a child', page.evaluate("[HINT(),Q('.p2.kan').length>0]") == ['Groen is aan de beurt', True])
    page.evaluate("ST().laad({board:{light:1<<30,dark:1<<5,king:0},player:'dark'});Q('.dam .kan')[0].click();Q('.dam .mag')[0].click()")
    page.wait_for_selector('.win', timeout=5000)
    check('Dammen for two: the board says who won', 'Rood wint' in page.evaluate('HINT()'), page.evaluate('HINT()'))
    r = page.evaluate("[Q('.win h2')[0].textContent,Q('.win .st i:not(.nt)').length]")
    check('Dammen for two: the end screen names the winner and gives one star', r == ['Rood wint!', 1], str(r))
    go(page, 'Dammen', d=0)
    page.evaluate("ST().laad({board:{light:1<<9,dark:1<<17,king:0},player:'dark'});Q('.dam .kan')[0].click();Q('.dam .mag')[0].click()")
    page.wait_for_selector('.win', timeout=9000)
    r = page.evaluate("Q('.win')[0].textContent")
    check('Dammen lost: the end screen says that the Wiebel wins', 'wint de Wiebel' in r and not page.locator('.win .st i:not(.nt)').count(), r)
    # ---- Springstenen
    n = [page.evaluate("l=>{GA('Springstenen',2,[l,l,l],0);return Q('.spring .p1').length}", lvl) for lvl in range(6)]
    check('Springstenen: 4, 6, 9, 12, 14 and 32 berries', n == [4, 6, 9, 12, 14, 32], str(n))
    for lvl in (1, 5):
        go(page, 'Springstenen', 2, [lvl] * 3)
        for i in range(n[lvl] - 1):
            r = page.evaluate("(()=>{Q('.onder .wis').find(b=>b.textContent==='Tip').click();const t=Q('.spring .tipje');if(t.length!==2)return HINT();t.find(e=>e.classList.contains('p1')).click();Q('.spring .tipje').find(e=>!e.classList.contains('p1')).click();return ''})()")
            if r:
                break
            page.wait_for_timeout(720) if i < 2 else page.evaluate("Date.now=(o=>()=>o()+1e4*(window.EX=(window.EX||0)+1))(Date.now.bind(Date))")
        check(f'Springstenen with {n[lvl]} berries: Tip leads to one berry', page.evaluate("Q('.spring .p1').length") == 1, str(r))
    # A tip on the full board may not freeze the game
    go(page, 'Springstenen', 2, [5] * 3)
    t = page.evaluate("()=>{const T=Q('.wis').find(b=>b.textContent==='Tip');let m=0;for(let k=0;k<6;k++){const a=Q('.spring .kan');if(!a.length)break;a[a.length-1].click();const n=Q('.spring .mag');n[n.length-1].click();const s=performance.now();T.click();m=Math.max(m,performance.now()-s)}return m}")
    check('Springstenen: Tip answers quickly on the full board', t < 1200, str(t))
    page.context.close()

    page = start()
    # ---- Kastanjeboom: hitting the golden acorns wins
    for lvl, want in ((0, 1), (3, 3)):
        go(page, 'Kastanjeboom', 2, [lvl] * 3)
        page.evaluate("()=>{let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const st=ST();st.snel=1;window.IV=setInterval(()=>{const k=st.kijk();if(!k)return;const r=k.c.getBoundingClientRect(),X=r.left+k.b.x+Math.random()*30-15,Y=r.top+k.b.y;['pointerdown','pointerup'].forEach(t=>k.c.dispatchEvent(new PointerEvent(t,{clientX:X,clientY:Y,bubbles:true,pointerId:1})))},30)}")
        page.wait_for_selector('.win', timeout=20000)
        page.evaluate('clearInterval(IV)')
        check(f'Kastanjeboom level {lvl}: aiming at the golden acorns wins', page.locator('.win .st').count() == 1 and 'Raak!' in page.evaluate('HINT()'), page.evaluate('HINT()'))
    # ---- Wiebelpad: every level is played with its own solution
    for lvl, want in ((0, 6), (1, 6), (2, 5), (3, 4)):
        go(page, 'Wiebelpad', 2, [lvl] * 3)
        page.evaluate("()=>{clearInterval(window.IV);IV=setInterval(()=>{if(!Q('.win').length)ST().los()},90)}")
        page.wait_for_selector('.win', timeout=30000)
        page.evaluate('clearInterval(IV)')
        check(f'Wiebelpad {lvl}: all {want} levels can be solved', page.evaluate("Q('.wkop .prog i').length") == want and page.locator('.win .st i:not(.nt)').count() == 3)
    check('no page errors (2)', not page.errors, str(page.errors))
    page.context.close()

    # ---- Quiz
    page = start(saved={'qz': {'Algemeen': ['abc', 5, 'x' * 30], 'Weg': ['a']}, 'les': ['r', 'r', 'zz', 7]})
    check('saved data of the quiz and the chess lessons is cleaned', page.evaluate('[S.qz,S.les]') == [{'Algemeen': ['abc']}, ['r']], str(page.evaluate('[S.qz,S.les]')))
    r = page.evaluate("Object.keys(QV).map(k=>{const r=QV[k].split('\\n').map(x=>x.split('|'));return r.every(x=>x.length===6&&new Set(x.slice(2)).size===4&&/^[123]$/.test(x[0]))&&new Set(r.map(x=>qCode(x[1]))).size===r.length})")
    check('Quiz: every question has one right and three other answers, and no question is there twice', r == [True] * 4, str(r))
    for lvl in range(5):
        for k in ('Algemeen', 'Geschiedenis', 'Koningshuis', 'Spreekwoorden'):
            r = page.evaluate("""([l,k])=>{delete S.qz;const ronde=()=>{GA('Quiz',2,[l,l,l],0);Q('.keuze .ans').find(b=>b.dataset.k===k).click();return S.qz[k].slice(-10)};const a=ronde(),b=ronde();return b.filter(x=>a.includes(x)).length}""", [lvl, k])
            if r:
                break
        check(f'Quiz level {lvl}: the next round asks other questions', r == 0, f'{k} {r}')
    check('Quiz: at most 40 short codes are kept', page.evaluate("(()=>{for(let i=0;i<9;i++){GA('Quiz',2,[2,2,2],0);Q('.keuze .ans')[0].click()}return S.qz.Algemeen.length<=40})()"))
    r = page.evaluate("""(()=>{const uit=[],oud=kies;kies=(a,n,f)=>{for(let i=0;i<n;i++){const q=f(i);uit.push(q.q.replace(/<[^>]+>/g,'')+' > '+q.o[0])}};['Groningen','Utrecht','Friesland'].forEach(p=>{for(let i=0;i<12;i++){GA('Quiz',2,[1,1,1],0);Q('.keuze .ans').find(b=>b.dataset.k==='streek').click();Q('button').find(b=>b.textContent.trim()===p).click()}});kies=oud;return uit})()""")
    check('Quiz, Mijn streek: no question gives its own answer away', len(set(r)) > 15 and not [x for x in r if x.split(' > ')[1] in x.split(' > ')[0]], str(set(r)))
    page.context.close()

    # ---- Schaken
    page = start()
    page.evaluate("()=>{S.lvl=3;home();delete S.bew;open(SCHAAK,0)}")
    page.wait_for_timeout(300)
    check('Schaken starts with the whole game', page.evaluate("ST().ch.fen()").startswith('rnbqkbnr/pppppppp') and page.locator('.dif button').count() == 3)
    V = lambda v: page.evaluate("v=>Q('.schaak button').find(b=>b.getAttribute('aria-label')===v).click()", v)
    V('a1')
    check('Schaken: a piece that is locked in says so', 'kan nu niet weg' in page.evaluate('HINT()'))
    page.evaluate("ST().laad('4r2k/8/8/8/8/8/4B3/R3K3 w - - 0 1')")
    V('e2')
    check('Schaken: a pinned piece says that it guards the king', 'beschermt je koning' in page.evaluate('HINT()'), page.evaluate('HINT()'))
    page.evaluate("ST().laad('4r2k/8/8/8/8/8/7P/R3K3 w - - 0 1')")
    V('h2')
    check('Schaken: in check it says to save the king first', 'Red hem eerst' in page.evaluate('HINT()'), page.evaluate('HINT()'))
    page.evaluate("ST().laad('3r3k/8/8/8/3Q4/8/8/4K3 w - - 0 1')")
    check('Schaken on Makkelijk warns for a piece that can be taken', page.evaluate("Q('.letop').map(b=>b.getAttribute('aria-label')).join()") == 'd4')
    page.evaluate("ST().laad('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1')")
    V('f1')
    V('f7')
    page.wait_for_selector('.win', timeout=4000)
    check('Schaken explains stalemate', 'pat' in page.locator('.win .slot').text_content() and page.locator('.win .st i:not(.nt)').count() == 2)
    page.evaluate("()=>{home();delete S.bew;open(SCHAAK,0)}")
    page.wait_for_timeout(500)
    page.locator('.onder button', has_text='Leer de stukken').click()
    page.wait_for_timeout(500)
    check('Schaken: eight lessons', page.locator('.lessen .kz .ans').count() == 8)
    check('Schaken lessons: every board can be solved', page.evaluate("SLES.every(l=>l.b.every(s=>{const q=lesStart(s);return q.g.length===36&&lesMin(q.g,l.id,q.i,q.b)>0}))"))
    # one move of the shortest solution at a time
    ZET = "()=>{const q=ST().les();if(q.dicht)return;const m=lesMin(q.g,q.id,q.i,q.b);const j=lesHeen(q.g,q.id,q.i,q.b).find(j=>lesMin(q.g,q.id,j,q.b.filter(x=>x!==j))===m-1);Q('.schaak button')[j].click()}"
    for les in ('n', 'p'):
        page.evaluate('l=>lesOpen(l)', les)
        page.evaluate(f"()=>{{clearInterval(window.IV);IV=setInterval({ZET},40)}}")
        page.wait_for_selector('.win', timeout=15000)
        page.evaluate('clearInterval(IV)')
        check(f'Schaken lesson {les}: three boards, three stars', page.locator('.win .st i:not(.nt)').count() == 3 and page.evaluate('l=>S.les.includes(l)', les))
    page.wait_for_timeout(900)
    page.locator('.win .bt button').first.click()
    page.wait_for_timeout(300)
    check('Schaken: after the pawn comes checkmate in one', page.evaluate('!!ST().mat()'))
    page.evaluate("()=>{IV=setInterval(()=>{const m=ST().mat&&ST().mat();if(m)m.forEach(v=>Q('.schaak button').find(b=>b.getAttribute('aria-label')===v).click())},60)}")
    page.wait_for_selector('.win', timeout=15000)
    page.evaluate('clearInterval(IV)')
    check('Schaken: checkmate in one, five times', page.locator('.win .st i:not(.nt)').count() == 3)
    page.evaluate("lesOpen('pion')")
    page.wait_for_timeout(300)
    page.evaluate("ST().laad('4k3/P7/8/8/8/8/8/4K3 w - - 0 1')")
    V('a7')
    V('a8')
    page.wait_for_selector('.win', timeout=4000)
    check('Schaken, pawn game: the first queen wins', page.locator('.win .st i:not(.nt)').count() == 3 and page.evaluate("S.les.includes('pion')"))
    page.wait_for_timeout(900)
    page.locator('.win .bt button', has_text='Hele partij').click()
    page.wait_for_timeout(300)
    check('Schaken: after the last lesson the whole game opens', page.evaluate("ST().ch.fen()").startswith('rnbqkbnr/pppppppp') and page.evaluate('terug()') is True and page.locator('.home').count() == 1)
    check('Schaken: the help says how every piece moves', all(x in page.evaluate('UITLEG.Schaken[1]') for x in ('toren gaat recht', 'loper gaat schuin', 'dame gaat recht en schuin', 'koning gaat één stap', 'paard springt', 'slaat schuin')))
    check('no page errors (3)', not page.errors, str(page.errors))
    page.context.close()
    browser.close()

sys.exit(1 if bad else 0)
