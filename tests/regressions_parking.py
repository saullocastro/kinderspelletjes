"""Checks of Uitparkeren (src/parkeren.js). The puzzles themselves: tests/parking.py. Usage: python3 tests/regressions_parking.py"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'release/Wiebelwoud.html').as_uri()
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else str(extra)[:600], flush=True)
    if not ok:
        bad.append(name)


HELP = """()=>{S.snd=false;S.muz=false;window.SPEEL=(a,d,i)=>{S.lvl=a;const G=GAMES[a].concat(MEER[a]).find(g=>g.name==='Uitparkeren');zetMoeite(G,a,d);if(i!==undefined)pkStart=[4+G.L[d],i];open(G);return 4+G.L[d]};
  window.KIJK=()=>document.querySelector('.stage').kijk();window.Q=s=>[...document.querySelectorAll(s)];}"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1180, 'height': 800}, locale='nl-NL')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.evaluate(HELP)
    wacht = page.wait_for_timeout

    def drag(car, squares, let_go=True):
        """Drag a car (its number) along its own way. The middle of the car follows the finger"""
        r = page.locator('.pk .st').nth(car).bounding_box()
        s = page.locator('.pk').bounding_box()['width'] / page.evaluate("Math.sqrt(Q('.pk>button').length)")
        op = r['height'] > r['width']
        x, y = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2
        page.mouse.move(x, y)
        page.mouse.down()
        for k in range(1, 9):
            page.mouse.move(x + (0 if op else squares * s * k / 8), y + (squares * s * k / 8 if op else 0))
        if let_go:
            page.mouse.up()
            wacht(300)

    # ---------- The list ----------
    r = page.evaluate("[0,1,2,3,4].map(a=>[0,1,2].map(d=>SPEEL(a,d)))")
    check('every age has the game, and every level its own size', r == [[4, 5, 6]] + [[5, 6, 7]] * 4, r)
    for d, n in enumerate((5, 6, 7)):
        page.evaluate("d=>{S.park={'5-0':3,'5-13':1,'6-59':2,'7-1':9};SPEEL(2,d)}", d)
        wacht(500)
        r = page.evaluate("[Q('.gzk button').length,Q('.gzk button>svg').length,Q('.gzkop').map(e=>e.textContent),Q('.gzk .op').map(e=>Q('.gzk button').indexOf(e)),document.querySelector('.gzg h2').textContent]")
        check(f'{n} by {n}: sixty car parks in five places, solved ones are marked', r[0] == r[1] == 60 and len(r[2]) == 5 and all('van 12 opgelost' in t and 'zetten' in t for t in r[2]) and r[3] == [[0, 13], [59], []][d] and f'{n} bij {n}' in r[4], r)
    r = page.evaluate("""()=>{let bad=[],most=0;Object.keys(PARKEER).forEach(n=>PARKEER[n].forEach(([t,m],i)=>{const b=pkLees(t),t0=performance.now(),z=pkOplossing(b,b.p);most=Math.max(most,performance.now()-t0);let p=b.p.slice(),ok=z&&z.length===m;
        (z||[]).forEach(q=>{ok=ok&&pkZetten(b,p).some(v=>v.i===q.i&&v.naar===q.naar)&&!pkKlaar(b,p);p[q.i]=q.naar});if(!ok||!pkKlaar(b,p))bad.push([n,i])}));return [bad,most]}""")
    check('the hint knows the shortest way for all 240, and is fast', r[0] == [] and r[1] < 1500, r)
    r = page.evaluate("""()=>{const f=[];Object.keys(PARKEER).forEach(n=>PARKEER[n].forEach(([t],i)=>{const b=pkLees(t),v=pkVol(b,b.p);if([...v].filter(c=>c===99).length!==(t.match(/m/g)||[]).length||[...t].some((c,k)=>(c==='.')!==(v[k]===0)||(c==='W')!==(v[k]===1)))f.push([n,i]);
        const s=b.k;if(s.length!==b.a.length||s.filter(x=>x==='W').length!==1||s.some((x,j)=>j&&!(b.a[j].l>2?PKLANG:PKKORT)[x]))f.push([n,i,'W']);
        if([...v].some((c,k)=>[k%n<n-1?k+1:-1,k+ +n].some(d=>c&&c<99&&v[d]&&v[d]<99&&v[d]!==c&&s[c-1]===s[v[d]-1])))f.push([n,i,'twins'])}));return f}""")
    check('every vehicle is read and drawn in its place', r == [], r)

    r = page.evaluate("[0,1,4].map(a=>NIV(MEER[a].find(g=>g.name==='Uitparkeren')).map(t=>t.match(/\\d/)[0]).join(''))")
    check('the explanation names the right boards', r == ['456', '567', '567'], r)

    # ---------- Playing: a car park of our own. Wiebel in row 2, a long truck in his way, a tree above it ----------
    page.evaluate("()=>{window.OUD=PARKEER[5][0];PARKEER[5][0]=['..m..'+'..A..'+'WWA..'+'..A..'+'BB...',2];S.park={};SPEEL(2,0,0)}")
    wacht(600)
    k = lambda: page.evaluate('KIJK()')
    check('the game starts with no moves', k() == {'p': [0, 1, 0], 'zetten': 0, 'min': 2, 'klaar': False, 'fase': 0}, k())
    drag(0, 3)
    check('Wiebel does not drive through a truck', k()['p'] == [0, 1, 0] and k()['zetten'] == 0, k())
    drag(1, -2)
    check('a truck stops at a tree', k()['p'][1] == 1 and k()['zetten'] == 0, k())
    drag(2, 3)
    check('a long drive is one move', k()['p'][2] == 3 and k()['zetten'] == 1, k())
    drag(1, 2)
    check('a truck uses the free way', k()['p'] == [0, 2, 3] and k()['zetten'] == 2, k())
    page.get_by_text('Stap terug', exact=True).click()
    wacht(250)
    page.evaluate("()=>{while(KIJK().zetten)Q('.gzo .wis')[0].click()}")
    check('steps can be taken back', k()['p'] == [0, 1, 0] and k()['zetten'] == 0, k())
    drag(2, .3)
    check('a small push does not count', k()['p'][2] == 0 and k()['zetten'] == 0, k())
    page.evaluate("()=>{const c=Q('.pk>button');c[20].click()}")
    r = page.evaluate("Q('.pk>button').map((e,i)=>e.classList.contains('mag')?i:-1).filter(i=>i>=0)")
    check('a tap on a car shows where it can go', r == [22, 23, 24], r)
    page.evaluate("Q('.pk>button')[23].click()")
    check('a tap on a dot drives there', k()['p'][2] == 2 and k()['zetten'] == 1, k())
    page.get_by_text('Opnieuw', exact=True).click()
    check('start again', k()['p'] == [0, 1, 0] and k()['zetten'] == 0, k())
    page.evaluate("Q('.pk>button')[3].click()")
    check('a tap on an empty square does nothing', page.locator('.pk .mag').count() == 0 and k()['zetten'] == 0)

    # Winning: first with too many moves, then without a mistake, then with a hint
    page.evaluate("()=>{PARKEER[5][0]=['.....'+'..A..'+'WWA..'+'.....'+'BB...',2];SPEEL(2,0,0)}")
    wacht(600)
    drag(2, 1)
    drag(1, 2)
    check('a truck stops at a car', k()['p'] == [0, 2, 1] and k()['zetten'] == 2, k())
    drag(2, 2)
    drag(1, 2)
    drag(0, 3)
    wacht(1700)
    r = page.evaluate("[S.park['5-0'],document.querySelector('.win').textContent,Q('.win .st i:not(.nt)').length]")
    check('too many moves: one star, and how it can be done', r[0] == 1 and 'Jij deed 5 zetten. Het kan in 2.' in r[1] and 'Volgende puzzel' in r[1], r)
    page.evaluate("SPEEL(2,0,0)")
    wacht(600)
    drag(1, 2)
    drag(0, 5)
    check('Wiebel drives out through the gate', page.evaluate("KIJK().klaar&&Q('.pk .w.weg').length===0||Q('.pk .w.weg').length===1"))
    wacht(500)
    check('the gate opens', page.locator('.pk .uit.op').count() == 1 and page.locator('.pk .w.weg').count() == 1)
    wacht(1500)
    check('the smallest number of moves gives three stars', page.evaluate("S.park['5-0']") == 3 and page.locator('.win').count() == 1, page.evaluate('S.park'))
    page.evaluate("()=>{S.park={};SPEEL(2,0,0)}")
    wacht(600)
    page.get_by_text('Tip', exact=True).click()
    check('a hint points at one square', page.locator('.pk .wenk.mag').count() == 1 and page.locator('.pk .kies').count() == 1)
    page.locator('.pk .wenk').click()
    wacht(300)
    drag(0, 3)
    wacht(1700)
    r = page.evaluate("[S.park['5-0'],document.querySelector('.win').textContent]")
    check('with a hint: two stars', r[0] == 2 and 'Zonder tip krijg je drie sterren.' in r[1], r)
    wacht(500)
    page.get_by_text('Volgende puzzel', exact=True).click()
    wacht(600)
    check('the next car park follows', 'Puzzel\u00a02' in page.locator('.hint').inner_text(), page.locator('.hint').inner_text())
    page.evaluate("()=>{S.park={};for(let i=1;i<12;i++)S.park['5-'+i]=1;SPEEL(2,0,0)}")
    wacht(600)
    drag(1, 2)
    drag(0, 3)
    wacht(1700)
    check('the last one of a place says so', 'Bij het bos: alles opgelost!' in page.locator('.win').inner_text(), page.locator('.win').inner_text())
    page.evaluate("PARKEER[5][0]=OUD")

    # A finger that is still down, and the way out
    page.evaluate("SPEEL(2,0,3)")
    wacht(600)
    voor = k()
    page.evaluate("()=>{const e=document.querySelector('.pk'),r=e.getBoundingClientRect(),f=(t,id,x)=>e.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+x,clientY:r.top+30,bubbles:true}));f('pointerdown',1,30);f('pointerdown',2,90);f('pointermove',2,300);f('pointerup',2,300);f('pointercancel',1,30)}")
    check('a second finger moves nothing', k()['p'] == voor['p'], k())
    page.evaluate("()=>{window.OUD=PARKEER[5][0];PARKEER[5][0]=['.....'+'..A..'+'WWA..'+'.....'+'BB...',2];SPEEL(2,0,0)}")
    wacht(600)
    r = page.evaluate("""()=>{const e=document.querySelector('.pk'),r=e.getBoundingClientRect(),s=r.width/5,f=(t,id,x,y)=>e.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+x*s,clientY:r.top+y*s,bubbles:true}));
        f('pointerdown',1,.5,4.5);f('pointermove',1,1.6,4.5);f('pointerdown',2,3.5,.5);f('pointerup',2,3.5,.5);Q('.pk>button')[3].click();const vast=document.querySelector('.pk .vrij')!==null;f('pointermove',1,2.6,4.5);f('pointerup',1,2.6,4.5);PARKEER[5][0]=OUD;return [vast,KIJK().p,KIJK().zetten]}""")
    check('a second finger during a drag does not matter', r == [True, [0, 1, 2], 1], r)
    r = page.evaluate("""async()=>{PARKEER[5][0]=['.....'+'..A..'+'WWA..'+'.....'+'BB...',2];SPEEL(2,0,0);await new Promise(d=>setTimeout(d,600));
        const e=document.querySelector('.pk'),r=e.getBoundingClientRect(),s=r.width/5,f=(t,id,x,y)=>e.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+x*s,clientY:r.top+y*s,bubbles:true})),uit=[];
        // a thumb rests on Wiebel's car: a tap and a drag with another finger still work
        f('pointerdown',1,.5,2.5);f('pointerdown',2,.5,4.5);f('pointerup',2,.5,4.5);Q('.pk>button')[20].click();f('pointerdown',2,3.5,4.5);f('pointerup',2,3.5,4.5);Q('.pk>button')[23].click();uit.push(KIJK().p);
        f('pointerdown',2,2.5,4.5);f('pointermove',2,1.5,4.5);f('pointerup',2,1.5,4.5);uit.push(KIJK().p);f('pointerup',1,.5,2.5);f('pointerdown',1,.5,2.5);Q('.gzo .wis')[0].click();uit.push(KIJK().p);Q('.gzo .wis')[2].click();uit.push(Q('.pk .wenk').length);Q('.gzo .wis')[1].click();uit.push(KIJK().p);f('pointerup',1,.5,2.5);
        // two drags right after each other
        f('pointerdown',1,.5,4.5);f('pointermove',1,2.6,4.5);f('pointerup',1,2.6,4.5);f('pointerdown',1,2.5,4.5);f('pointermove',1,3.6,4.5);await new Promise(d=>setTimeout(d,200));f('pointerup',1,3.6,4.5);
        uit.push(KIJK().p,document.querySelectorAll('.pk .vrij').length);PARKEER[5][0]=OUD;return uit}""")
    check('a resting thumb and two quick drags', r == [[0, 1, 2], [0, 1, 1], [0, 1, 2], 1, [0, 1, 0], [0, 1, 3], 0], r)
    wacht(300)
    page.get_by_text('Alle puzzels', exact=True).click()
    wacht(500)
    check('back to the list', page.locator('.gzk button').count() == 60 and page.locator('.pk').count() == 0)

    # ---------- Saved per child, and put together ----------
    r = page.evaluate("[EIGEN.includes('park'),isLeeg({park:{'5-1':2}}),isLeeg({park:{}})]")
    check('the stars belong to the child', r == [True, False, True], r)
    r = page.evaluate("()=>['x',[],5,null].map(v=>{S.park=v;SPEEL(2,0);return Q('.gzk button').length})")
    check('damaged progress does no harm', r == [60] * 4, r)

    # ---------- It fits, in every language ----------
    for t, w in (('en-US', 'By the woods|4 to'), ('pt-BR', 'Perto do bosque|de 4 a'), ('nl', 'Bij het bos|4 tot')):
        page.evaluate('t=>{taalKies(t);SPEEL(2,1)}', t)
        wacht(300)
        r = page.evaluate("(e=>e.firstChild.textContent.trim()+'|'+e.lastChild.textContent)(document.querySelector('.gzkop'))")
        check(f'the places have a name in {t}', r.startswith(w), r)
    page.evaluate("S.park={}")
    f = []
    for t in ('nl', 'pt-BR', 'en-US', 'en-GB'):
        page.evaluate("t=>taalKies(t)", t)
        page.evaluate(HELP)
        if page.evaluate("park([1,2,3]).name") != 'Uitparkeren':
            f.append((t, 'name'))
        for w, h in ((1280, 800), (800, 1280), (1024, 600), (390, 760), (360, 640), (320, 568), (740, 360), (568, 320)):
            page.set_viewport_size({'width': w, 'height': h})
            for a, d in ((0, 0), (2, 2)):
                page.evaluate("([a,d])=>SPEEL(a,d,14)", [a, d])
                wacht(90)
                r = page.evaluate("""()=>{const f=[],st=document.querySelector('.stage').getBoundingClientRect(),b=document.querySelector('.pk').getBoundingClientRect(),h=document.querySelector('.hint span').getBoundingClientRect(),k=Q('.gzo .wis').map(e=>e.getBoundingClientRect());
                    const u=document.querySelector('.uit svg').getBoundingClientRect();if(u.width<20||u.right>innerWidth||u.left<b.right||k.some(q=>q.left<u.right&&q.right>u.left&&q.top<u.bottom&&q.bottom>u.top))f.push('exit '+Math.round(u.right));
                    if(b.left<st.left+4||b.right>innerWidth-4||b.top<st.top||b.bottom>innerHeight)f.push('board outside');if(b.width/Math.sqrt(Q('.pk>button').length)<30)f.push('small '+b.width);
                    k.forEach(q=>{if(q.left<0||q.right>innerWidth||q.bottom>innerHeight||q.height<36)f.push('button outside');if(q.left<b.right&&q.right>b.left&&q.top<b.bottom+6&&q.bottom>b.top)f.push('button over the board')});
                    if(h.left<b.right&&h.right>b.left&&h.bottom>b.top-4&&h.top<b.bottom)f.push('text over the board '+Math.round(h.bottom-b.top));return f}""")
                if r:
                    f.append((t, w, h, a, r))
    check('board, text and buttons fit on 8 screens in 4 languages', f == [], f)
    r = page.evaluate("Q('.wis').map(e=>e.textContent).join()+document.querySelector('.hint').textContent")
    check('no Dutch in English', 'Moves' in r and 'zet' not in r.lower(), r)
    check('no page errors', errors == [], errors)
    browser.close()

print('all good' if not bad else f'{len(bad)} failed: ' + '; '.join(bad))
sys.exit(1 if bad else 0)
