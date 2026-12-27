"""Checks of Go on the screen (src/go.js). The rules and the opponent by themselves: tests/go.mjs. Usage: python3 tests/regressions_go.py"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'release/Wiebelwoud.html').as_uri()
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else str(extra)[:700], flush=True)
    if not ok:
        bad.append(name)


HELP = """()=>{S.snd=false;S.muz=false;window.Q=s=>[...document.querySelectorAll(s)];window.ST=()=>document.querySelector('.stage').go();window.LES=()=>document.querySelector('.stage').goles();
  window.HINT=()=>document.querySelector('.hint').textContent;window.STARS=()=>Q('.win .st i:not(.nt)').length;window.WIN=()=>document.querySelector('.win').textContent;
  window.KNOP=t=>Q('.onder .wis').find(b=>b.textContent===vt(t));window.TIK=i=>Q('.gob button')[i].click();
  window.SPEEL=(a,d,m)=>{delete S.bew;S.lvl=a;const G=GAMES[a].concat(MEER[a]).find(g=>g.name==='Go');zetMoeite(G,a,d);open(G);if(m){document.querySelector(`[data-k="${m}"]`).click();document.querySelector('.stage').zaai(7)}};
  window.wachtPas=()=>setTimeout(()=>KNOP('Pas').click(),700);window.PASPAS=()=>{setTimeout(()=>KNOP('Pas').click(),720);setTimeout(()=>KNOP('Pas').click(),1500)};window.LAAD=(r,o)=>document.querySelector('.stage').laad(r.join(''),o)}"""
# Black has 4 by 7 with two eyes, white the rest with two eyes: nothing is left to do
VOL = ['.xxxoo.', 'xxxxooo', '.xxxoo.', 'xxxxooo', 'xxxxooo', 'xxxxooo', 'xxxxooo']
# The same, with a white stone in the black area that cannot be saved
DOOD = ['...xoo.', '...xooo', '.o.xoo.', 'xxxxooo', 'xxxxooo', 'xxxxooo', 'xxxxooo']

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1180, 'height': 800}, locale='nl-NL')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.evaluate(HELP)
    wacht, ev = page.wait_for_timeout, page.evaluate

    def tot(js, ms=8000):
        page.wait_for_function(js, timeout=ms)

    # ---------- Where it is, and what it says ----------
    r = ev("[0,1,2,3,4].map(a=>{const g=GAMES[a].concat(MEER[a]).filter(g=>g.name==='Go');return g.length?g[0].L.map(l=>GOL[l].n+(GOL[l].doel?'p'+GOL[l].doel:'')).join(' '):''})")
    check('the taking game for 6-7, the whole game from 8-9, not for 4-5', r == ['', '7p1 7p3 9p5', '7 9 9', '7 9 13', '7 9 13'], r)
    r = ev("[1,2,3,4].every(a=>{const G=MEER[a].find(g=>g.name==='Go');return NIV(G).every((t,d)=>t.includes(GOL[G.L[d]].n+' bij')&&/pakt/.test(t)===!!GOL[G.L[d]].doel)})")
    check('the explanation has the right line for every level', r is True)
    ev("SPEEL(1,0)")
    a = ev("Q('.keuze .ans').map(b=>b.dataset.k).join()")
    ev("S.gol=['vrij'];SPEEL(1,0)")
    b = ev("Q('.keuze .ans').map(b=>b.dataset.k).join()")
    check('who is new starts with the lessons', a == 'les,wiebel,samen' and b == 'wiebel,samen,les', (a, b))
    ev("delete S.gol")

    # ---------- The taking game ----------
    ev("SPEEL(1,1,'samen')")
    check('no pass button in the taking game', ev("KNOP('Pas').style.display") == 'none' and ev("KNOP('Zet hier').style.display") == 'none')
    ev("LAAD(['.......','..x....','.xo....','..x....','.......','.......','.......'])")
    ev("TIK(16)")
    r = ev("document.querySelector('.hint small').textContent")
    check('two players: whose turn it is and the score stay in a second line', r.startswith('Zwart is aan de beurt') and 'Zwart: 0 van 3' in r, r)
    check('a tap on a stone shows its liberties', ev("Q('.gob .vrij').length") == 1 and 'maar één vrijheid' in ev('HINT()'), ev('HINT()'))
    ev("KNOP('Tip').click()")
    tot("!ST().denkt")
    check('the tip shows a stone that can be taken, and says why', ev("ST().wenk") == 17 and ev('HINT()').startswith('Hier pak je een steen.'), ev("[ST().wenk,HINT()]"))
    ev("TIK(17)")
    check('taking a stone', ev("[ST().s.pak[1],ST().s.g[16],ST().s.beurt]") == [1, '.', 2] and 'Zwart: 1 van 3' in ev('HINT()'), ev('HINT()'))
    check('the last stone is marked', ev("Q('.gob button').findIndex(b=>b.classList.contains('net'))") == 17)
    ev("KNOP('Zet terug').click()")
    check('a step back brings the stone back', ev("[ST().s.pak[1],ST().s.g[16],ST().s.beurt]") == [0, 'o', 1])
    ev("window.GEZEGD=[];window.ZEG0=zeg;zeg=t=>{GEZEGD.push(t)};LAAD(['.o.....','o......','.......','.......','.......','.......','.......']);TIK(0);zeg=ZEG0")
    r = ev("GEZEGD")
    check('the second line is there with a forbidden point too, and is not spoken', len(r) == 1 and 'geen vrijheid' in r[0] and 'beurt' not in r[0] and 'Zwart is aan de beurt' in ev('HINT()'), r)
    check('a forbidden point says why', 'geen vrijheid' in ev('HINT()') and ev("ST().s.g[0]") == '.', ev('HINT()'))
    ev("LAAD(['.xo....','x.xo...','.xo....','.......','.......','.......','.......'],{beurt:2});TIK(8);TIK(9)")
    check('ko says why', 'hetzelfde bord' in ev('HINT()') and ev("ST().s.g[9]") == '.', ev('HINT()'))
    ev("LAAD(['.......','..o....','.oxx...','..oo...','.......','.......','.......'],{beurt:1})")
    check('no warning with two liberties', ev("Q('.gob .letop').length") == 0)
    ev("LAAD(['.......','..oo...','.oxx...','..oo...','.......','.......','.......'],{beurt:1})")
    check('a warning for a group with one liberty', ev("Q('.gob .letop').length") == 2 and 'Pas op! Deze stenen' in ev('HINT()'), ev('HINT()'))
    r = ev("""()=>{SPEEL(2,0,'samen');const oud=window.zeg,l=[];window.zeg=zeg=t=>l.push(t);LAAD(['.......','..oo...','.oxx...','..oo...','.......','.......','.......'],{beurt:1,pas:1});const h=HINT();window.zeg=zeg=oud;SPEEL(1,1,'samen');return [l,h]}""")
    check('a pass and a warning at once: both are spoken, the pass is on the screen', len(r[0]) == 1 and 'Pas op!' in r[0][0] and 'past' in r[0][0] and 'past' in r[1], r)
    ev("LAAD(['.......','..x....','.xo....','..x....','.......','.......','.......'],{pak:[0,2,0]});TIK(17)")
    tot("document.querySelector('.win')")
    check('three stones: black wins, one star with two players', 'Zwart wint!' in ev('WIN()') and ev('STARS()') == 1, ev('WIN()'))

    ev("SPEEL(1,0,'wiebel');LAAD(['.......','..x....','.xo....','..x....','.......','.......','.......']);TIK(17)")
    tot("document.querySelector('.win')")
    check('winning from the Wiebel gives three stars', ev('STARS()') == 3, ev('WIN()'))
    ev("SPEEL(1,0,'wiebel');GOL[0].mis0=GOL[0].mis;GOL[0].mis=0;LAAD(['.......','..o....','.ox....','..o....','.......','.......','.......'],{beurt:2})")
    tot("document.querySelector('.win')")
    ev("GOL[0].mis=GOL[0].mis0")
    check('the Wiebel can win: no stars, and the right words', ev('STARS()') == 0 and ev("ST().s.pak[2]") == 1, ev('WIN()'))
    ev("SPEEL(1,0,'wiebel');TIK(24)")
    check('against the Wiebel the score stays while it thinks', 'denkt na' in ev('HINT()') and 'van 1' in ev('HINT()'), ev('HINT()'))
    tot("ST().s.beurt===1&&!ST().denkt")
    ev("KNOP('Zet terug').click()")
    check('against the Wiebel a step back takes back both stones', ev("ST().s.g").count('.') == 49)
    ev("SPEEL(1,0,'samen');LAAD(['.xxx.xx','xxxxxxx','xxxxxxx','xxxxxxx','ooooooo','ooooooo','.ooo.oo'],{pak:[0,0,0]})")
    tot("document.querySelector('.win')")
    check('a full board without a taken stone is a draw', 'Gelijkspel!' in ev('WIN()'), ev('WIN()'))

    # ---------- The whole game ----------
    ev("SPEEL(3,2,'wiebel');KNOP('Pas').click()")
    tot("ST().s.beurt===1&&!ST().denkt")
    wacht(700)
    ev("KNOP('Pas').click()")
    tot("ST().klaar||ST().vraag", 6000)
    check('two passes at the start end the game, and the child does not win it', ev("(t=>t.zwart===0&&t.wit>100&&ST().s.pas===2)(goTel(13,ST().s.g,[]))"), ev('ST().s'))
    ev("SPEEL(2,1,'samen');TIK(40);KNOP('Pas').click();TIK(41);KNOP('Zet terug').click()")
    check('a step back to a pass says that the next one counts the points', 'De ander past. Pas jij ook' in ev('HINT()') and ev("ST().s.pas") == 1, ev('HINT()'))
    r = ev("[5,6,7,9,13].map(n=>[...goLijn(n).matchAll(/<circle cx=\"([\\d.]+)\" cy=\"([\\d.]+)\"/g)].map(m=>[m[1],m[2]]).filter(q=>q.some(v=>v%100!==50)).length+(n%2?0:goLijn(n).split('<circle').length-1))")
    check('the dots of the board lie on the lines, and an even board has none', r == [0] * 5 and ev("goLijn(7).includes('<circle')"), r)
    ev("SPEEL(2,0,'wiebel')")
    check('it says who starts and what white gets', 'Wit krijgt 3 punten extra' in ev('HINT()'), ev('HINT()'))
    ev("r=>{LAAD(r);KNOP('Pas').click()}", VOL)
    tot("document.querySelector('.hint').textContent.includes('punten')", 12000)
    check('the Wiebel passes too, and the points are counted', 'Zwart: 28 punten.Wit: 21 en 3 extra, dat is 24.' in ev('HINT()') and ev("[Q('.gob .t1').length,Q('.gob .t2').length]") == [28, 21], ev('HINT()'))
    check('no buttons while counting', ev("Q('.onder .wis').every(b=>b.style.display==='none')"))
    tot("document.querySelector('.win')")
    check('more points: three stars, and the count', ev('STARS()') == 3 and 'Zwart heeft 28 punten en wit heeft er 24.' in ev('WIN()'), ev('WIN()'))
    ev("SPEEL(3,0,'wiebel')")
    ev("r=>{LAAD(r.map(l=>l));GOL[6].komi=7;KNOP('Pas').click()}", VOL)
    tot("document.querySelector('.win')", 15000)
    check('equal points: a draw with two stars', ev('STARS()') == 2, ev('WIN()'))
    ev("GOL[6].komi=5")
    ev("r=>{SPEEL(2,0,'samen');LAAD(r);KNOP('Pas').click()}", DOOD)
    check('after one pass it says what a second one does', 'Pas jij ook' in ev('HINT()'), ev('HINT()'))
    ev("wachtPas()")
    tot("ST().vraag")
    check('dead stones get a cross, and the child is asked', ev("[ST().dood.join(),Q('.gob .dood').length]") == ['15', 1] and 'Klopt dat?' in ev('HINT()'), ev('[ST().dood,HINT()]'))
    ev("TIK(0)")
    check('the board waits for the answer', ev("ST().s.g[0]") == '.')
    ev("KNOP('Nee, speel verder').click();TIK(8)")
    check('who does not agree plays on', ev("[ST().vraag,ST().s.g[8],ST().s.pas]") == [False, 'x', 0])
    ev("PASPAS()")
    tot("ST().vraag")
    ev("KNOP('Ja, tel de punten').click()")
    tot("document.querySelector('.win')", 12000)
    check('a dead stone counts for the other', 'Zwart heeft 28 punten' in ev('WIN()') and 'Zwart wint!' in ev('WIN()') and ev('STARS()') == 1, ev('WIN()'))
    ev("r=>{SPEEL(2,1,'samen');LAAD(r);PASPAS()}", ['.xooxo...', '.xooxo...', '.xooxo...', '.xo.xo...', '.xoxxo...', '.xo.xo...', '.xoxxo...', '.xoxxo...', '.xoxxo...'])
    tot("ST().vraag||ST().klaar")
    check('seki: nobody is called dead, and the shared points count for nobody', ev("!ST().vraag&&!ST().dood.length&&(t=>t.niemand===2&&t.zwart+t.wit===79)(goTel(9,ST().s.g,[]))"))
    # Leaving in the middle of thinking, and the explanation on top
    ev("SPEEL(4,1,'wiebel');TIK(40)")
    wacht(450)
    ev("home()")
    wacht(1500)
    check('leaving while the Wiebel thinks does no harm', page.locator('.home').count() == 1 and errors == [], errors)

    # ---------- A whole game against the easiest and the best Wiebel, with a plain player ----------
    for a, d, most in ((2, 0, 90), (4, 0, 90)):
        ev("([a,d])=>SPEEL(a,d,'wiebel')", [a, d])
        ev("""()=>{window.ZETTEN=0;const s0=goBegin(7);window.LOOP=setInterval(()=>{if(document.querySelector('.win')){clearInterval(LOOP);return}const k=ST();if(k.klaar||k.denkt)return;if(k.vraag){KNOP('Ja, tel de punten').click();return}
            const w=goWiebel(k.s,{sim:40,mis:0,komi:k.L.komi},5+ZETTEN);w.stap(1e6);const i=w.zet();ZETTEN++;if(i<0)KNOP('Pas').click();else TIK(i)},30)}""")
        tot("document.querySelector('.win')", 170000)
        r = ev("clearInterval(LOOP),[ZETTEN,ST().s.pas,STARS()]")
        check(f'a whole game comes to its end (age {a}, {r[0]} moves, {r[2]} stars)', 5 < r[0] < most and r[1] == 2, r)

    # ---------- Passing too early while ahead ----------
    ev("SPEEL(2,0,'wiebel')")
    r = []
    ev("LAAD(['.......','..xxx..','.......','..x.x..','.......','oo....o','..o....'])")
    for k in range(2):
        ev("KNOP('Pas').click()")
        wacht(200)
        tot("!ST().denkt||document.querySelector('.win')", 15000)
        r.append(ev("[ST().s.rij[1],HINT().includes('open plekken')]"))
        wacht(700)
    check('who passes too early is told once, and may still pass', r == [[0, True], [1, False]], r)

    # ---------- Never slow, also on an old tablet ----------
    cdp = page.context.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 6})
    r = ev("""async()=>{const uit=[];for(const [a,d] of [[1,2],[2,1],[3,2],[4,2]]){SPEEL(a,d,'wiebel');let most=0,last=performance.now();const t=setInterval(()=>{const n=performance.now();most=Math.max(most,n-last);last=n},4);await new Promise(f=>setTimeout(f,400));most=0;last=performance.now();
        const n=ST().s.n;TIK(3*n+3);const t0=performance.now();while(ST().s.beurt!==1||ST().denkt)await new Promise(f=>setTimeout(f,10));clearInterval(t);uit.push([n,Math.round(performance.now()-t0),Math.round(most)])}return uit}""")
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
    check(f'with a processor six times as slow a move takes at most two seconds, without long stops {r}', all(300 < q[1] < 2000 and q[2] < 200 for q in r), r)

    # ---------- The lessons ----------
    r = ev("""()=>{const f=[];GOLES.forEach(l=>l.b.forEach((b,k)=>{const q=goLees(b),n=q.n,s=Object.assign(goBegin(n),{g:q.g,oud:[q.g]}),leeg=[...q.g].map((c,i)=>c==='.'?i:-1).filter(i=>i>=0),is=(i,w)=>i.slice().sort((x,y)=>x-y).join()===w.slice().sort((x,y)=>x-y).join();
        if(b.g.some(r=>r.length!==n)||n<5||n!==l.b[0].g.length)f.push([l.id,k,'size']);[...q.g].forEach((c,i)=>{if(c!=='.'&&!goGroep(n,q.g,i).vrij.length)f.push([l.id,k,'no liberties',i])});
        if(l.id==='vrij'&&!is(goGroep(n,q.g,q.plek.X[0]).vrij,q.plek.a))f.push([l.id,k]);
        if((l.id==='pak'||l.id==='groep'&&k<2)&&!leeg.every(i=>(!goZet(s,i).fout&&goZet(s,i).weg.includes(q.plek.O[0]))===(q.plek.a.includes(i))))f.push([l.id,k]);
        if(l.id==='red'&&!leeg.every(i=>{const z=goZet(s,i);return (!z.fout&&goGroep(n,z.g,q.plek.X[0]).vrij.length>1)===q.plek.a.includes(i)}))f.push([l.id,k]);
        if(l.id==='nee'&&k<2&&!is(leeg.filter(i=>goZet(s,i).fout),q.plek.a))f.push([l.id,k]);if(l.id==='nee'&&k===2&&!(goZet(s,q.plek.b[0]).fout&&goZet(s,q.plek.a[0]).weg.length))f.push([l.id,k]);
        if(l.id==='gebied'&&!b.zet&&!is(leeg.filter(i=>goTel(n,q.g,[]).van[i]===1),q.plek.a))f.push([l.id,k]);
        if(l.id==='gebied'&&b.zet&&!leeg.every(i=>(goTel(n,goZet(s,i).g||q.g,[]).van[i?0:1]===1)===q.plek.a.concat(q.plek.b).includes(i)))f.push([l.id,k])}));return f}""")
    check('every lesson board has exactly the right answers', r == [], r)
    # Only the two ringed points can be tapped on the third board of the forbidden move
    ev("()=>{S.lvl=2;goLesOpen('nee')}")
    for k in range(2):
        tot(f"LES().k==={k}&&!LES().dicht")
        wacht(600)
        ev("TIK(LES().goed[0])")
    tot("LES().k===2&&!LES().dicht")
    r = ev("()=>{const h=HINT(),q=goLees(GOLES.find(l=>l.id==='nee').b[2]),vrij=[...q.g].map((c,i)=>c==='.'?i:-1).filter(i=>i>=0&&i!==q.plek.a[0]&&i!==q.plek.b[0]);vrij.forEach(TIK);const z=HINT()===h&&LES().k===2;TIK(q.plek.b[0]);return [vrij.length,z,HINT()!==h]}")
    check('a tap beside the two ringed points does nothing', r[0] > 3 and r[1:] == [True, True], r)
    ev("()=>{delete S.gol;S.lvl=1;goLesOpen()}")
    a = ev("Q('.lessen .ans').length")
    ev("()=>{S.lvl=2;goLesOpen()}")
    check('five lessons for 6-7, eight from 8-9', a == 5 and ev("Q('.lessen .ans').length") == 8, a)
    ids = ev("GOLES.map(l=>l.id)")
    for les in ids:
        ev("l=>goLesOpen(l)", les)
        fout = False
        if les == 'pak':
            ev("TIK(4)")
            fout = 'Daar pak je niets' in ev('HINT()')
        ev("()=>{window.LOOP=setInterval(()=>{if(document.querySelector('.win'))return clearInterval(LOOP);const g=LES().goed;if(g.length)TIK(g[0])},60)}")
        tot("document.querySelector('.win')", 30000)
        ev("clearInterval(LOOP)")
        check(f'lesson {les}: three boards, three stars, and it is kept', ev('STARS()') == 3 and ev("l=>S.gol.includes(l)", les) and (fout or les != 'pak'), ev('[STARS(),S.gol]'))
        check(f'lesson {les}: what comes next', ('Speel Go' if les == ids[-1] else 'Volgende les') in ev('WIN()'), ev('WIN()'))
    ev("goLesOpen()")
    check('all lessons have a star in the list', ev("Q('.lessen .ans u').length") == 8)
    ev("goLesOpen('ko')")
    ev("TIK(24)")
    wacht(50)
    ev("KNOP('Tip').click()")
    check('a hint in a lesson', ev("Q('.gob .wenk').length") == 1)
    check('back goes to the list of lessons', ev("terug()") is not False and ev("Q('.lessen .ans').length") == 8)

    # ---------- Saved per child ----------
    r = ev("[EIGEN.includes('gol'),['x',5,null,{},['vrij','vrij','oog','zzz',3]].map(v=>{const s=schoonKind(Object.assign(nieuwKind(),{gol:v}));return JSON.stringify(s.gol)})]") if ev("typeof schoonKind==='function'") else [ev("EIGEN.includes('gol')")]
    check('the lessons belong to the child', r[0] is True, r)
    for v in ("'x'", '5', '{}', "['zzz',3]"):
        ev(f"()=>{{S.gol={v};try{{goLesOpen();SPEEL(2,0)}}catch(e){{window.FOUT1=String(e)}}}}")
    check('damaged progress does no harm', not ev('window.FOUT1') and errors == [], ev('window.FOUT1'))
    ev("delete S.gol")

    # ---------- It fits, in every language ----------
    f, klein = [], set()
    MEET = """()=>{const f=[],st=document.querySelector('.stage').getBoundingClientRect(),b=document.querySelector('.gob').getBoundingClientRect(),h=document.querySelector('.hint span').getBoundingClientRect(),k=Q('.onder>*').filter(e=>e.style.display!=='none').map(e=>e.getBoundingClientRect());
        if(Math.abs((b.left+b.right)/2-innerWidth/2)>1.5)f.push('not in the middle');const m=Q('.gob .net')[0];if(m&&parseFloat(getComputedStyle(m,':after').width)<6)f.push('small mark');if(b.left<st.left+4||b.right>innerWidth-4||b.top<st.top+4||b.bottom>innerHeight-4)f.push('board outside');
        k.forEach((q,i)=>{if(q.left<0||q.right>innerWidth||q.bottom>innerHeight||q.top<st.top-1)f.push('button outside');if(q.left<b.right+4&&q.right>b.left-4&&q.top<b.bottom+4&&q.bottom>b.top-4)f.push('button over the board');k.slice(i+1).forEach(r=>{if(r.left<q.right-1&&r.right>q.left+1&&r.top<q.bottom-1&&r.bottom>q.top+1)f.push('buttons over each other')})});
        if(h.left<b.right+4&&h.right>b.left-4&&h.bottom>b.top-6&&h.top<b.bottom)f.push('text over the board '+Math.round(h.bottom-b.top));if(h.top<st.top-1||h.bottom>innerHeight+1||h.left<0||h.right>innerWidth)f.push('text outside '+Math.round(h.height));return f}"""
    for t in ('nl', 'pt-BR', 'en-US', 'en-GB'):
        ev("t=>taalKies(t)", t)
        ev(HELP)
        for w, h in ((1280, 800), (800, 1280), (1024, 600), (390, 760), (360, 640), (320, 568), (740, 360), (568, 320)):
            page.set_viewport_size({'width': w, 'height': h})
            wacht(60)
            for wat, js in (('13', "SPEEL(4,2,'samen');TIK(30);ST().klein&&TIK(30)"), ('take', "SPEEL(1,2,'samen');window.VOOR=document.querySelector('.gob').offsetWidth;LAAD(['.o.......','o........'].concat(Array(7).fill('.........')));TIK(0);if(document.querySelector('.gob').offsetWidth!==VOOR)window.SPRONG=1;"), ('dead', "SPEEL(3,0,'samen');LAAD(DOODR);KNOP('Pas').click()"), ('asked', "wachtPas()"), ('counted', "KNOP('Ja, tel de punten').click()")) + tuple((f'les {i}{k}', f"goLesOpen('{i}')") for i in ids for k in ('',)):
                ev("r=>{window.DOODR=r}", DOOD)
                ev("()=>{" + js + "}")
                if wat == 'asked':
                    tot("ST().vraag")
                if wat == 'counted':
                    tot("ST().tel.g&&!KNOP('Pas').offsetParent&&HINT().includes('28')&&/27|29|\\d\\D+\\d\\D+\\d/.test(HINT())", 9000)
                r = ev(MEET)
                if r:
                    f.append((t, w, h, wat, r))
                if wat == '13':
                    s = ev("[document.querySelector('.gob').offsetWidth/13,KNOP('Zet hier').style.display!=='none']")
                    if (s[0] < 36) != s[1] or s[0] < (17 if w > 320 else 14):
                        f.append((t, w, h, 'small points', s))
            if t == 'nl':
                ev("goLesOpen()")
                page.locator('.lessen .big').scroll_into_view_if_needed()
                r = ev("(q=>q.top>=0&&q.bottom<=innerHeight+1)(document.querySelector('.lessen .big').getBoundingClientRect())")
                if not r:
                    f.append((w, h, 'lessons'))
    check('board, text and buttons fit on 8 screens in 4 languages', f == [], (len(f), f[:12]))
    check('the board keeps its size when a long message comes', not ev('window.SPRONG'))
    # On small points you choose first
    page.set_viewport_size({'width': 360, 'height': 640})
    ev("taalKies('nl')")
    ev(HELP)
    ev("SPEEL(4,2,'samen');TIK(100);TIK(100);TIK(100);TIK(30)")
    check('choosing a point brings the normal line back', ev('HINT()') == 'Wit is aan de beurt', ev('HINT()'))
    ev("KNOP('Zet terug').click();TIK(30)")
    a = ev("[ST().kies,ST().s.g[30],Q('.gob .kies').length]")
    ev("TIK(31);KNOP('Zet hier').click()")
    b = ev("[ST().kies,ST().s.g[30],ST().s.g[31]]")
    ev("TIK(44);TIK(44)")
    check('on small points: choose, then place with the button or a second tap', a == [30, '.', 1] and b == [-1, '.', 'x'] and ev("ST().s.g[44]") == 'o', (a, b))
    check('no page errors', errors == [], errors)
    browser.close()

print('all good' if not bad else f'{len(bad)} failed: ' + '; '.join(bad))
sys.exit(1 if bad else 0)
