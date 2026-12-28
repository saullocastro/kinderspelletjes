"""Checks of the puzzles that are kept until next time (src/bewaar.js): everything is back as it was, damaged data is
thrown away, and every child and every language has its own. Usage: python3 tests/regressions_save_puzzles.py"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'release/Wiebelwoud.html').as_uri()
ONLY = sys.argv[1:]        # optional: names of games
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else str(extra)[:900], flush=True)
    if not ok:
        bad.append(name)


# ZET[game]: some moves of a child, with enough mistakes to lose the third star. KIEKJE: everything there is to see, without what is only selected.
HELP = r"""()=>{S.snd=false;S.muz=false;const W=window;W.Q=s=>[...document.querySelectorAll(s)];W.ST=()=>document.querySelector('.stage');W.slaap=ms=>new Promise(r=>setTimeout(r,ms));
  W.BEW=()=>Object.keys(S.bew||{}).map(k=>[k,JSON.stringify(S.bew[k].v)]);W.V=()=>{const l=BEW();return l.length?JSON.parse(l[l.length-1][1]):null};W.STARS=()=>Q('.win .st i:not(.nt)').length;W.VRAAG=()=>Q('.keuze .ans').map(b=>b.dataset.k).join()==='verder,nieuw';
  W.OPEN=(a,n,d)=>{S.lvl=a;open(GAMES[a].concat(MEER[a]).find(g=>g.name===n),d)};W.KIES=k=>document.querySelector(`[data-k="${k}"]`).click();W.KNOP=t=>Q('.stage .wis,.stage .big').find(b=>b.textContent===vt(t)).click();
  const pe=(t,ty,x,y)=>t.dispatchEvent(new PointerEvent(ty,{clientX:x,clientY:y,bubbles:true,pointerId:1}));
  W.SLEEP=(a,z)=>{const b=document.querySelector('.bord'),r=b.getBoundingClientRect(),s=r.width/Math.sqrt(b.children.length),X=p=>r.left+(p[0]+.5)*s,Y=p=>r.top+(p[1]+.5)*s;pe(b,'pointerdown',X(a),Y(a));pe(b,'pointermove',X(z),Y(z));pe(b,'pointerup',X(z),Y(z))};
  W.WERK=()=>BLK.default.common.getMainWorkspace();W.PROG=()=>{const s=WERK().getTopBlocks(false).find(b=>b.type==='w_start');return s?schrijfwijze(s.getNextBlock()):'?'};
  W.BOUW=t=>{const w=WERK();w.getTopBlocks(false).filter(b=>b.type!=='w_start').forEach(b=>b.dispose());const s=w.getTopBlocks(false)[0];if(s.getNextBlock())s.getNextBlock().dispose();bouw(w,s,t,Q('.bar h1')[0].dataset.n==='Tekenwiebel')};
  const blokjes=async()=>{BOUW(Q('.bar h1')[0].dataset.n==='Tekenwiebel'?'r90 l90':'l');for(let i=0;i<3;i++){KNOP('Start!');await slaap(2300)}BOUW(Q('.bar h1')[0].dataset.n==='Tekenwiebel'?'v50 r90 k2 v100':'v l v r');await slaap(150)};
  const kruis=async()=>{const s=ST(),l=()=>Q('.kb [data-l]');for(let i=0;i<3;i++){l().find(b=>b.dataset.l!==s.volgende()).click()}for(let i=0;i<4;i++)l().find(b=>b.dataset.l===s.volgende()).click()};
  W.ZET={
    Sudoku:async()=>{const c=Q('.sud button'),k=Q('.cijfers button'),op=ST().op,leeg=range(c.length).filter(i=>!c[i].textContent);k[k.length-1].click();[1,2].forEach(j=>{c[leeg[j+3]].click();k[0].click();k[j].click();k[3].click()});k[k.length-1].click();
      for(let j=0;j<2;j++){c[leeg[j]].click();k[op[leeg[j]]%Math.sqrt(op.length)].click()}for(let j=0;j<3;j++){c[leeg[j]].click();k[op[leeg[j]]-1].click()}c[leeg[4]].click();k[k.length-1].click();k[0].click();await slaap(500)},
    'Japanse puzzel':async()=>{const c=Q('.jap button'),s=ST().sol,n=range(c.length),ja=n.filter(i=>s[i]),nee=n.filter(i=>!s[i]);[0,1,3].forEach(i=>c[ja[i]].click());[0,1].forEach(i=>c[nee[i]].click());Q('.onder .wis')[0].click();c[nee[2]].click();c[nee[1]].click()},
    Kruiswoord:kruis,Kruiswoordjes:kruis,
    Woordzoeker:async()=>{const w=ST().ws;for(let i=0;i<4;i++)SLEEP(w[0].p[0],w[0].p[1]);[2,0].forEach(i=>SLEEP(w[i].p[w[i].p.length-1],w[i].p[0]))},
    Springstenen:async()=>{const a=ST().antw;for(let i=0;i<2;i++){a[i][0].click();a[i][1].click()}KNOP('Zet terug');a[1][0].click();a[1][1].click();for(let i=0;i<2;i++){KNOP('Tip');await slaap(750)}ST().antw.splice(0,2)},
    Schuifpuzzel:async()=>{const s=ST();for(let i=0;i<3;i++)Q('.pz')[s.antw.shift()].click()},
    Legpuzzel:async()=>{const s=ST();for(let i=0;i<2;i++){const n=s.nu();Q('.lvak')[range(Q('.lvak').length).find(k=>k!==n&&!Q('.lvak')[k].classList.contains('vol'))].click()}for(let i=0;i<4;i++)Q('.lvak')[s.nu()].click()},
    Bijenveld:async()=>{const c=Q('.bijen button'),s=ST();c[0].click();const b=[...s.bij];Q('.onder .wis')[0].click();c[b[0]].click();c[b[1]].click();c[b[1]].click();Q('.onder .wis')[0].click();c[b[2]].click();const i=range(c.length).find(k=>!s.bij.has(k)&&!c[k].classList.contains('open'));c[i].click()},
    Woordenbos:async()=>{const s=ST();for(let i=0;i<2;i++){Q('.acties .big')[2].click();await slaap(750)}s.goed.filter(w=>w.length>2&&w.length<6).slice(0,2).forEach(w=>{[...w].forEach(l=>Q('.lets button:not(.weg)').find(b=>b.dataset.l===l).click());Q('.acties .big')[3].click()});Q('.acties .big')[1].click()},
    Letterwoorden:async()=>{const s=ST(),l=s.lijst();for(let i=0;i<3;i++)s.typ(l[0][0]+'qqq');[1,9].forEach(i=>s.typ(l[i]))},
    Wiebelpad:blokjes,Tekenwiebel:blokjes,Bessenrobot:blokjes,
    Kleuren:async()=>{Q('.pages button')[3].click();const v=Q('.sheet [data-f]'),k=Q('.paint button');[3,0,5].forEach((c,i)=>{k[c].click();pe(v[i],'pointerdown',5,5)});pe(v[3],'pointerdown',5,5);Q('.paint .tl')[0].click()}};
  // kaal: without places and sizes, to compare with a screen of another size
  W.KIEKJE=kaal=>{const s=ST().cloneNode(true),n=Q('.bar h1')[0].dataset.n;const echt=[...ST().querySelectorAll('canvas')].filter(c=>c.width&&!c.closest('.wblok')).map(c=>c.toDataURL()).join();
    if(ST().querySelector('.werk')){return JSON.stringify([PROG(),s.querySelector('.wkop').textContent,s.querySelectorAll('.wkop .on').length,kaal?'':bewMerk(echt),V()])}
    s.querySelectorAll('.tip').forEach(e=>e.remove());s.querySelectorAll('[class]').forEach(e=>{['sel','gel','zelf','tipje','schud','mis','nu'].forEach(c=>e.classList.remove(c));if(!e.className)e.removeAttribute('class')});if(n==='Springstenen')s.querySelector('.hint').remove();
    if(kaal)s.querySelectorAll('[style]').forEach(e=>{const c=e.style.color,b=e.style.backgroundColor,g=e.closest('.sheet')?e.getAttribute('style'):'';e.removeAttribute('style');if(c||b||g)e.setAttribute('style',[c,b,g].join())});const lijst=e=>e.nodeType===3?e.data:'<'+e.tagName+[...e.attributes].filter(q=>q.value).map(q=>' '+q.name+'='+(q.name==='class'?[...e.classList].sort().join(' '):q.value)).sort().join('')+'>'+[...e.childNodes].map(lijst).join('');s.querySelectorAll('.paint .on').forEach(e=>e.removeAttribute('class'));return [...s.childNodes].map(lijst).join('')+'|'+(kaal?'':bewMerk(echt))+'|'+JSON.stringify(V())}}"""
SPEL = [  # game, age, difficulty, stars at the end (None: a drawing without an end)
    ('Sudoku', 4, 1, 2), ('Japanse puzzel', 4, 2, 2), ('Kruiswoord', 3, 1, 2), ('Kruiswoordjes', 1, 2, 2), ('Woordzoeker', 2, 1, 2), ('Springstenen', 2, 2, 2),
    ('Schuifpuzzel', 2, 1, 3), ('Legpuzzel', 2, 1, 2), ('Bijenveld', 3, 2, 2), ('Woordenbos', 4, 1, 2), ('Letterwoorden', 3, 2, 2), ('Wiebelpad', 2, 0, 2), ('Tekenwiebel', 3, 0, 2), ('Bessenrobot', 4, 2, 2), ('Kleuren', 0, 1, None)]

with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []

    def nieuw(w=1180, h=800):
        page = browser.new_context(viewport={'width': w, 'height': h}, locale='nl-NL', color_scheme='light').new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(URL)
        page.evaluate(HELP)
        return page

    def herlaad(page):
        """The app starts again with the same storage. Directly after writing, Chromium sometimes still gives the old storage of a file."""
        page.wait_for_timeout(60)
        oud = page.evaluate("(()=>{const r={};Object.keys(localStorage).forEach(k=>r[k]=localStorage[k]);return r})()")
        for _ in range(8):
            page.reload()
            if page.evaluate("o=>Object.keys(o).length===Object.keys(localStorage).length&&Object.keys(o).every(k=>localStorage[k]===o[k])", oud):
                break
            page.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])}", oud)
            page.wait_for_timeout(100)
        page.evaluate(HELP)

    def zet(page, a, n, d):
        page.evaluate("([a,n,d])=>OPEN(a,n,d)", [a, n, d])
        page.evaluate("n=>ZET[n]()", n)
        page.wait_for_timeout(120)

    page = nieuw()
    ev = page.evaluate
    sizes, saves, plain = {}, {}, {}
    BOT = (ROOT / 'tests/bot.js').read_text(encoding='utf-8')
    for n, a, d, stars in SPEL:
        if ONLY and n not in ONLY:
            continue
        ev("delete S.bew")
        zet(page, a, n, d)
        a1 = ev("KIEKJE()")
        rest = ev("ST().antw&&ST().antw.length&&typeof ST().antw[0]==='number'?ST().antw:null")
        saves[n], plain[n] = ev("BEW()")[0], ev("KIEKJE(1)")
        sizes[n] = len(ev("JSON.stringify(V())"))
        vers = ev("JSON.stringify([S.vers,S.jap])")
        herlaad(page)
        ev("([a,n,d])=>OPEN(a,n,d)", [a, n, d])
        vr = ev("VRAAG()")
        check(f'{n}: asks whether to continue', vr, ev("ST().textContent"))
        if not vr:
            continue
        ev("KIES('verder')")
        page.wait_for_timeout(500)                   # taps straight after a change of screen are ignored
        a2 = ev("KIEKJE()")
        i = next((i for i in range(min(len(a1), len(a2))) if a1[i] != a2[i]), min(len(a1), len(a2)))
        check(f'{n}: everything is as it was', a1 == a2, (a1[max(0, i - 80):i + 160], '######', a2[max(0, i - 80):i + 160]))
        check(f'{n}: continuing does not count as a new puzzle', ev("JSON.stringify([S.vers,S.jap])") == vers)
        if stars is None:
            ev("Q('.paint .tl')[1].click()")
            check(f'{n}: another picture keeps the old one until the first colour', len(ev("BEW()")) == 1)
            continue
        ev("r=>{if(r)ST().antw=r;if(Q('.bar h1')[0].dataset.n==='Springstenen')ST().antw.splice(0,2);if(Q('.potl[aria-pressed=true]').length)Q('.potl')[0].click();Q('.sud button').forEach((c,i)=>{if(c.querySelector('.klad')){c.click();Q('.cijfers button')[ST().op[i]-1].click()}});if(Q('.jap').length)Q('.onder .on').forEach(b=>b.click())}", rest)
        ev(BOT)
        ev("n=>{window.GN=n;window.GD=0;window.AUTO=0;window.H=[];window.ME=0}", n)
        try:
            page.wait_for_selector('.win', timeout=25000)
        except Exception:
            check(f'{n}: can be finished', False, ev("ST().textContent"))
            ev("window.GN=''")
            continue
        check(f'{n}: the mistakes from before count for the stars', ev("STARS()") == stars, ev("STARS()"))
        page.wait_for_timeout(100)
        check(f'{n}: finished, so nothing is kept', ev("BEW()") == [], ev("BEW()"))
        ev("window.GN=''")
    print('    characters:', sizes)
    if not ONLY:
        ev("delete S.bew")
        zet(page, 2, 'Schuifpuzzel', 1)
        z = ev("V().z")
        rest = ev("ST().antw[0]")
        ev("OPEN(2,'Schuifpuzzel',1);KIES('verder')")
        page.wait_for_timeout(500)
        ev("i=>Q('.pz')[i].click()", rest)
        check('Schuifpuzzel: the moves count on', z == 3 and ev("V().z") == 4, (z, ev("V()")))
        ev("delete S.bew")
        zet(page, 3, 'Tekenwiebel', 0)
        n = ev("()=>{const b=S.bew['Tekenwiebel|3|0|'].v;b.f=Array(700).fill('v50 r90').join(' ');b.x=1;OPEN(3,'Tekenwiebel',0);return VRAAG()&&b.f.length}")
        check('a very long program is read back too', n > 5000, n)
        # ---------- A program comes back in one go: in its own place, without saving again after every block ----------
        plek = "(()=>{const w=WERK(),r=w.getTopBlocks(false).find(b=>b.type==='w_start').getSvgRoot().getBoundingClientRect();return [Math.round(r.left),Math.round(r.top)]})()"
        ev("()=>{delete S.bew;OPEN(3,'Tekenwiebel',0)}")
        page.wait_for_timeout(400)
        leeg = ev(plek)
        ev("ZET.Tekenwiebel&&BOUW('v50 h3(r90 v50) k2')")
        page.wait_for_timeout(300)
        ev("()=>{S.bew['Tekenwiebel|3|0|'].v.p=Array(40).fill('v50 h3(r90 v50) k2').join(' ');OPEN(3,'Tekenwiebel',0);window.N0=0;const s=schrijfS;schrijfS=()=>{window.N0++;return s()};KIES('verder')}")
        page.wait_for_timeout(600)
        r = ev(f"[PROG()===Array(40).fill('v50 h3(r90 v50) k2').join(' '),{plek},N0]")
        check('a program comes back in its own place, without saving after every block', r[0] and r[1] == leeg and r[2] <= 2, (r, leeg))
    check('small', max(sizes.values()) <= 1500, sizes)
    if ONLY:
        sys.exit('\nFailed: ' + ', '.join(bad) if bad or errors else 0)

    # ---------- On a small upright screen ----------
    small = nieuw(412, 860)
    small.evaluate("l=>{S.bew={};l.forEach(q=>S.bew[q[0]]={t:1,v:JSON.parse(q[1])})}", list(saves.values()))
    for n, a, d, stars in SPEL:
        small.evaluate("([a,n,d])=>{home();OPEN(a,n,d);KIES('verder')}", [a, n, d])
        small.wait_for_timeout(120)
        b = small.evaluate("k=>{const s=S.bew,x=s[k];S.bew={[k]:x};const f=KIEKJE(1);S.bew=s;return f}", saves[n][0])
        i = next((i for i in range(min(len(plain[n]), len(b))) if plain[n][i] != b[i]), min(len(plain[n]), len(b)))
        check(f'{n}: the same on a phone', plain[n] == b, (plain[n][max(0, i - 80):i + 160], '######', b[max(0, i - 80):i + 160]))
    small.close()

    # ---------- Damaged data ----------
    # First what must be refused, then everything there is, broken in many ways: a game always starts, and never with an error
    STUK = {
        'Sudoku': ["v.s=v.s.replace(/0/g,'2')", "v.o=v.o.slice(1)+v.o[0]", "v.s=v.s.replace('1','0')", "v.k=v.k.slice(1)", "v.k=v.k.replace(/\\./,'55.')"],
        'Japanse puzzel': ["v.n=(v.n+1)%13", "v.p=v.p.replace(/[a-z]/,'.')", "v.s=[...v.s].map((x,i)=>v.p.replace(/ /g,'')[i]==='.'?'1':x).join('')", "v.m=0"],
        'Kruiswoord': ["v.w=v.w.replace(/^[a-z]+/,'qqqq')", "v.r='99.1'", "v.v=v.v.replace(/0/g,'1')", "v.n=50", "v.w=v.w.split(' ').slice(0,2).join(' ')"],
        'Kruiswoordjes': ["v.w+=' '+v.w.split(' ')[0]", "v.v=v.v.replace(/1/g,'0')"],
        'Woordzoeker': ["v.l=[...v.l].reverse().join('')", "v.f=v.f.split(' ')[0]+' '+v.f", "v.f=''", "v.w=v.w.replace(/\\.\\d+\\./,'.999.')", "v.l='<'+v.l.slice(1)"],
        'Springstenen': ["v.z='0.1'", "v.z=v.a", "v.a=v.z", "v.b=v.b.replace('1','0')"],
        'Schuifpuzzel': ["v.s=(v.s+1)%SCENE.length", "v.p='012345678'", "v.p=v.p.replace(/([0-7])([0-7])/,'$2$1')", "v.p='000000000'", "v.s='map'", "v.h='abc'"],
        'Legpuzzel': ["v.r=''", "v.r='11'", "v.r='z'", "v.h='abc'", "v.p=[99]", "v.p=['bos',['<img>','x','y'],0,{}]", "v.p=['toString',[],0,{}]"],
        'Bijenveld': ["v.s=v.s.replace('1','0')", "v.s=v.s.replace(/1/g,'3')", "v.s=v.s.replace(/[04]/g,'2')", "v.s=v.s.replace('0','7')"],
        'Woordenbos': ["v.b='toString'", "v.l=v.l.slice(1)", "v.w+=' qqq'", "v.w+=' '+v.w.split(' ')[0]"],
        'Letterwoorden': ["v.l='ab'", "v.w+=' qqq'", "v.w+=' '+v.w.split(' ')[0]"],
        'Wiebelpad': ["v.p='h99(v)'", "v.p='v v)'", "v.p='h2(v'", "v.p='z'", "v.l='abc'", "v.q=77", "v.f='v50'", "v.p='v v v v v v h2'"],
        'Tekenwiebel': ["v.p='v'", "v.p='v51'", "v.p='al(v50)'", "v.f='k9'"],
        'Bessenrobot': ["v.k=v.k.replace('H','.')", "v.k=''", "v.k=v.k.replace(/b/g,'.')", "v.k=v.k.replace(/\\./g,'#')", "v.p='v v v v v v v v v v v v'"],
        'Kleuren': ["v.h='abc'", "v.k=v.k.replace(/[^.]/g,'.')", "v.k+='.'", "v.k='z'+v.k.slice(1)", "v.p=99"]}
    for n, a, d, stars in SPEL:
        r = ev("""async([a,n,d,k,j,stuk])=>{home();const uit=[],zet=v=>{S.bew={[k]:{t:1,v}};OPEN(a,n,d)};
            for(const c of stuk){const v=JSON.parse(j);new Function('v','SCENE',c)(v,SCENE);zet(v);if(VRAAG()||S.bew)uit.push('accepted: '+c);else if(!ST().children.length)uit.push('empty: '+c)}
            const v0=JSON.parse(j);for(const q of Object.keys(v0))for(const w of [undefined,null,-1,1.5,1e9,'','<b>x</b>','0','1.1',[],{},[[]],true,String(v0[q]).slice(1),String(v0[q])+'1']){const v=JSON.parse(j);if(w===undefined)delete v[q];else v[q]=w;zet(v);if(VRAAG()){KIES('verder');}if(!ST().children.length||ST().querySelector('b b'))uit.push(q+' '+JSON.stringify(w))}
            delete S.bew;return uit}""", [a, n, d, saves[n][0], saves[n][1], STUK[n]])
        check(f'{n}: damaged data gives a new game', r == [], r)
    check('no errors from damaged data', not errors, errors[:3])

    # ---------- A new game, and when a game is not kept ----------
    LEG = "([k,j])=>{S.bew={[k]:{t:1,v:JSON.parse(j)}}}"
    k = saves['Sudoku']
    ev(LEG, k)
    ev("OPEN(4,'Sudoku',1);KIES('nieuw')")
    page.wait_for_timeout(450)
    a1 = ev("BEW()")
    ev("(()=>{const c=Q('.sud button'),i=c.findIndex(e=>!e.textContent),g=Q('.cijfers button');g[9].click();c[i].click();g[9].click();g[ST().op[i]%9].click()})()")
    b1 = ev("BEW()")
    ev("(()=>{const c=Q('.sud button'),i=c.findIndex(e=>!e.textContent);c[i].click();Q('.cijfers button')[ST().op[i]-1].click()})()")
    c1 = ev("BEW()")
    check('a new game keeps the old one until the first move', a1 == b1 == [k] and len(c1) == 1 and c1 != a1, (a1, b1, c1))
    ev("delete S.bew;OPEN(4,'Sudoku',0)")
    page.wait_for_timeout(450)
    r = ev("(()=>{const c=Q('.sud button'),i=c.findIndex(e=>!e.textContent),g=Q('.cijfers button'),r=[];g[6].click();c[i].click();g[0].click();r.push(BEW().length);g[0].click();r.push(BEW().length);return r})()")
    check('back at the start there is nothing to keep', r == [1, 0], r)
    r = ev("[[0,'Legpuzzel',0],[0,'Legpuzzel',1],[1,'Schuifpuzzel',0],[2,'Springstenen',0],[3,'Bijenveld',0]].map(([a,n,d])=>{OPEN(a,n,d);if(n==='Legpuzzel')Q('.lvak')[ST().nu()].click();else if(n==='Schuifpuzzel')Q('.pz')[ST().antw[0]].click();else if(n==='Springstenen')ST().antw[0].forEach(b=>b.click());else Q('.bijen button')[0].click();hulp(cur.G||GAMES[a].concat(MEER[a]).find(g=>g.name===n),()=>{},ST()&&(GAMES[a].concat(MEER[a]).find(g=>g.name===n).L||[0,1,2])[d]);const t=ST().querySelector('.hulp').textContent;home();return BEW().length+(t.includes(vt('Stop je halverwege? Je spel wordt bewaard, en de volgende keer kun je verder spelen.'))?'!':'')}).join()")
    check('very short levels are not kept, and the help does not say so', r == '0,0,0,0,0', r)
    r = ev("(()=>{PAUZE=false;OPEN(0,'Kleuren',1);Q('.vr')[0].click();const t=ST().querySelector('.hulp').textContent;Q('.hulp .big')[1].click();PAUZE=false;OPEN(2,'Woordzoeker',1);Q('.vr')[0].click();const u=ST().querySelector('.hulp').textContent;PAUZE=false;home();return [t.includes('Je kleurplaat wordt bewaard. Een eigen tekening bewaar je zelf met de pijl.'),u.includes('Je spel wordt bewaard')]})()")
    check('the help says that the game is kept', r == [True, True], r)
    ev(LEG, saves['Woordzoeker'])
    r = ev("(()=>{S.lvl=2;DT={a:2,i:0,l:[GAMES[2].concat(MEER[2]).find(g=>g.name==='Woordzoeker')],r:[]};open(DT.l[0],1);const r=[VRAAG()];SLEEP(ST().ws[0].p[0],ST().ws[0].p[ST().ws[0].p.length-1]);r.push(BEW());DT=null;home();return r})()")
    check('the daily training starts at the beginning and leaves the kept game alone', r == [False, [saves['Woordzoeker']]], r)

    # ---------- Languages ----------
    for t in ('en-US', 'pt-BR'):
        ev("t=>{taalKies(t);home()}", t)
        half = ev("Q('.tile .half').length")
        for n, a, d in (('Woordzoeker', 2, 1), ('Woordenbos', 4, 1), ('Kruiswoord', 3, 1), ('Kruiswoordjes', 1, 2), ('Letterwoorden', 3, 2)):
            ev(LEG, saves[n])
            zet(page, a, n, d)
            r = ev("Object.keys(S.bew)")
            a1 = ev("(()=>{const s=S.bew,k=Object.keys(s).find(k=>k.endsWith(TAAL));S.bew={[k]:s[k]};const f=KIEKJE();S.bew=s;return f})()")
            ev("([a,n,d])=>OPEN(a,n,d)", [a, n, d])
            vr = ev("VRAAG()")
            ev("KIES('verder')")
            page.wait_for_timeout(100)
            b1 = ev("(()=>{const s=S.bew,k=Object.keys(s).find(k=>k.endsWith(TAAL));S.bew={[k]:s[k]};const f=KIEKJE();S.bew=s;return f})()")
            check(f'{n} in {t}: its own game next to the Dutch one, and the same after continuing', len(r) == 2 and vr and a1 == b1, (r, vr, a1[-300:], b1[-300:]))
        check(f'{t}: a Dutch word game does not mark the tile', half == 0, half)
    ev("t=>{taalKies(t);home()}", 'nl-NL')

    # ---------- Two children ----------
    ev(LEG, saves['Sudoku'])
    ev("S.namen=[];S.naam='';save();wissel('Noor','alles');save()")
    r = [ev("BEW().length")]
    ev("wissel('Sam','nieuw')")
    r.append(ev("BEW().length"))
    zet(page, 4, 'Sudoku', 1)
    sam = ev("BEW()")
    ev("home();wissel('Noor')")
    r.append(ev("BEW()") == [saves['Sudoku']])
    ev("home();wissel('Sam')")
    r.append(ev("BEW()") == sam)
    check('every child has its own games', r == [1, 0, True, True], r)
    ev("home();delete S.bew")

    # ---------- Blocks: dragging, and drawing without an example ----------
    ev("OPEN(3,'Tekenwiebel',0)")
    page.wait_for_timeout(500)
    van = page.locator('.blocklyFlyout .blocklyDraggable').first.bounding_box()
    naar = ev("(()=>{const r=WERK().getTopBlocks(false)[0].getSvgRoot().getBoundingClientRect();return {x:r.x,y:r.y,height:r.height}})()")
    page.mouse.move(van['x'] + 14, van['y'] + van['height'] / 2)
    page.mouse.down()
    page.mouse.move(naar['x'] + 40, naar['y'] + naar['height'] + 30, steps=8)
    tijdens = ev("BEW().length")
    page.mouse.move(naar['x'] + 14, naar['y'] + naar['height'] + van['height'] / 2 + 2, steps=4)
    page.mouse.up()
    page.wait_for_timeout(300)
    r = ev("[V()&&V().p,PROG()]")
    check('a block that was dragged with a finger is kept, but not during the drag', tijdens == 0 and r == ['v100', 'v100'], (tijdens, r))
    page.locator('.vrijk').click()
    page.wait_for_timeout(400)
    ev("BOUW('h5(v100 r144) k3 v50')")
    page.wait_for_timeout(200)
    ev("OPEN(3,'Tekenwiebel',0);KIES('verder')")
    page.wait_for_timeout(200)
    r = ev("[V().x,V().f,PROG(),Q('.vrijk')[0].textContent]")
    check('drawing without an example goes on where it was', r == [1, 'h5(v100 r144) k3 v50', 'h5(v100 r144) k3 v50', 'Terug naar de opdracht'], r)

    # ---------- Pieces that look exactly the same ----------
    r = ev("""async()=>{delete S.bew;let sig,src=svg(plaatTeken([2]),600,400);await new Promise(k=>gelijk(src,6,5,l=>{sig=l;k()}));const n=range(30),x=n.find(i=>sig.filter(q=>q===sig[i]).length>1),y=n.find(i=>i!==x&&sig[i]===sig[x]);if(y===undefined)return 'no twins';
        const z=n.filter(i=>i!==x&&i!==y)[0],T=i=>i.toString(36);S.bew={'Legpuzzel|2|2|':{t:1,v:{p:[2],h:bewMerk(src),r:[x,z,y].map(T).join(''),m:0}}};OPEN(2,'Legpuzzel',2);if(!VRAAG())return 'no question';KIES('verder');await slaap(900);
        Q('.lvak')[y].click();const r=V().r;OPEN(2,'Legpuzzel',2);KIES('verder');await slaap(900);const leeg=n.filter(i=>!Q('.lvak')[i].classList.contains('vol'));return [r===T(z)+T(x),leeg.sort().join()===[x,z].sort().join(),V().m]}""")
    check('a piece on the place of its twin', r == [True, True, 0], r)
    check('no errors on the page', not errors, errors)
    browser.close()

sys.exit('\nFailed: ' + ', '.join(bad) if bad else 0)
