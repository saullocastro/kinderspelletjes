"""Checks of the Wiebel party (src/feest.js): one story for the whole family. Usage: python3 tests/regressions_feest.py"""
import json
import pathlib
import subprocess
import sys
import tempfile

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILE = ROOT / 'release/Wiebelwoud.html'
URL = FILE.as_uri()
SIZES = ((1180, 800), (800, 1180), (390, 760), (740, 360), (568, 320))
LANGS = ('nl', 'pt-BR', 'en-US', 'en-GB')
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else str(extra)[:600], flush=True)
    if not ok:
        bad.append(name)


KIND = lambda k, lvl, **q: dict({'me': {'k': k, 'bg': 0, 'hat': '', 'face': '', 'neck': '', 'hand': ''}, 'lvl': lvl, 'blad': 0, 'ster': [0] * 5, 'dif': [0] * 5}, **q)
GEZIN = dict(KIND(1, 0), stars=0, snd=False, muz=False, naam='Noor', namen=['Noor', 'Sam', 'Lies'],
             prof={'van': 'n:Noor', 'sinds': '2026-12-1', 'n:Sam': KIND(2, 3, ster=[0, 0, 0, 9, 0]), 'n:Lies': KIND(3, 1)})
FEEST = {'r': 1, 'z': 12345, 'v': 0, 'h': [[] for _ in range(10)], 's': 0, 'p': [0] * 10, 'd': 0, 'w': {}}
# Tasks done by child 111 (n of them, friend after friend in the order of the story)
MAAK = """window.doeTaken=(n,q)=>{S.fid=S.fid||111;S.fst=Object.assign(kopie(%s),q||{});const l=feestRij(S.fst);S.fst.v=1<<l[0]|1<<l[1];
  for(let i=0;i<n;i++){const k=l[i>>1];S.fst.h[2*k+i%%2]=[S.fid];S.fst.v|=1<<k}S.fst.w[S.fid]=feestMe(S.me);save();return l};
  window.klik=s=>{const b=typeof s==='string'?document.querySelector(s):s;if(!b)throw Error('no '+s);b.click()};
  window.uit=n=>{A.win(n)};window.stub=()=>GAMES.concat(MEER).forEach(l=>l.forEach(G=>{G.go=a=>{window.A=a;return {}}}))""" % json.dumps(FEEST)
WAAR = "document.querySelector('.wfb,.wfk,.wfv,.wfdeur,.wffeest')?.className"

with sync_playwright() as p:
    browser = p.chromium.launch()

    def laad(page, saved, url=URL):
        """See regressions_children.py: directly after a reload Chromium sometimes still shows the old storage of a file."""
        for _ in range(8):
            page.evaluate("s=>{localStorage.clear();localStorage.setItem('wiebelwoud1',typeof s==='string'?s:JSON.stringify(s))}", saved)
            page.wait_for_timeout(60)
            page.goto(url)
            if page.evaluate('EERDER'):
                page.evaluate(MAAK)
                return
        raise RuntimeError('the saved data never arrived')

    def start(saved=GEZIN, w=1180, h=800, dark='light'):
        page = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL', color_scheme=dark).new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.add_init_script("window.ZEI=[];window.Android={zeg:t=>{ZEI.push(t)},stil(){},nacht:()=>false}")
        page.goto(URL)
        laad(page, saved)
        return page

    def tik(page, sel):
        page.wait_for_timeout(380)
        page.locator(sel).first.click()

    # ---------- the content, for every age ----------
    page = start()
    r = page.evaluate("""()=>{const uit=[];range(5).forEach(a=>{const alle=GAMES[a].concat(MEER[a]).map(G=>G.name),W=range(10).map(()=>new Set());
      FSPEL[a].forEach((l,i)=>l.forEach(n=>{if(alle.indexOf(n)<0)uit.push([a,i,n,'does not exist']);if(l.length<2)uit.push([a,i,'no choice'])}));
      for(let r=1;r<13;r++){const l=feestSpellen(a,r);l.forEach((n,i)=>W[i].add(n));if(l.length!==10||new Set(l).size!==10||l.some((n,i)=>FSPEL[a][i].indexOf(n)<0))uit.push([a,r,l.join()]);
        for(let i=0;i<10;i++)for(let k=1;k<4;k++){const w=feestSpellen(a,r,{[i]:k});if(new Set(w).size!==10)uit.push([a,r,i,k,'double'])}
        if(r<12&&feestSpellen(a,r+1).filter((n,i)=>n!==l[i]).length<5)uit.push([a,r,'the next party is almost the same'])}
      if(W.filter(s=>s.size>1).length<9)uit.push([a,'too little variation'])});return uit}""")
    check('ten different games that exist at every age, other ones at the next party', not r, r[:6])
    r = page.evaluate("""()=>{const uit=[];for(let q=1;q<80;q++){const z=(q*48271*97)%2147483646+1;[0,1,2,3,4].forEach(a=>{const s=feestSlot(z,a);if(s.op.slice().sort().join('')!=='01234')uit.push([z,a,'order']);if(!a)return;
        const p=range(5).map(k=>s.op.indexOf(k)),mis=s.l.filter(h=>!feestWaar(h,p)).length,wil=a===4?1:0;if(s.l.length!==5||mis!==wil||(s.fout<0)===(a===4))uit.push([z,a,s.l.length,mis,s.fout]);
        const n=FVOLG.filter(v=>s.l.filter(h=>!feestWaar(h,v)).length===wil).length;if(n!==1)uit.push([z,a,n,'solutions']);
        if(s.l.map(feestZin).some(t=>/[{}]|undefined/.test(t)))uit.push([z,a,'text'])})}return uit}""")
    check('the lock always has exactly one solution, with exactly one mistake at 12+', not r, r[:6])
    r = page.evaluate("""()=>{const uit=[];for(let q=1;q<200;q++){const F=Object.assign(feestLeeg(),{z:q*7919,v:q%31+1});for(let s=0;s<18&&!feestVol(F);s++){const k=range(5).find(k=>feestGevonden(F,k)&&feestTel(F,k)<2);if(k!==undefined){F.h[2*k+(feestAf(F,2*k)?1:0)]=[1];F.v|=1<<k}else{const w=feestWijs(F);if(!w.length){uit.push(q);break}F.v|=1<<w[0]}}if(!feestVol(F)&&uit.indexOf(q)<0)uit.push(q)}return uit}""")
    check('the story never gets stuck, whichever friends were found', not r, r[:9])

    # ---------- the whole story by taps, at 4-5 and at 12+ ----------
    for age in (0, 4):
        laad(page, dict(GEZIN, lvl=age))
        page.evaluate("()=>{stub();home()}")
        tik(page, 'button:has(b:text-is("Wiebelfeest")), .tile[aria-label="Wiebelfeest"]') if page.locator('.tile[aria-label="Wiebelfeest"]').count() else page.evaluate("open(FST)")
        for _ in range(3):
            tik(page, '.wfb .b3')
        check(f'age {age}: the story starts, then the map with two friends', page.evaluate(WAAR) == 'wf wfk' and page.locator('.wfp.open').count() == 2 and page.locator('.wfp.dicht').count() == 3, page.evaluate(WAAR))
        tik(page, '.wfp.dicht')
        check(f'age {age}: without a clue nobody is found', page.evaluate(WAAR) == 'wf wfk' and page.locator('.wfp.dicht').count() == 3)
        tik(page, '.wfboom')
        check(f'age {age}: the door says that five treasures are needed', (page.evaluate(WAAR) or '').startswith('wf wfdeur') and 'Vijf' in page.inner_text('.wfdeur .wft').title())
        tik(page, '.wfdeur .big')
        tekst, stap = set(), 0
        while page.evaluate("S.fst.h.some(l=>!l.length)") and stap < 40:
            stap += 1
            if page.evaluate(WAAR) == 'wf wfk':
                if page.locator('.wfp.open').count():
                    tik(page, '.wfp.open')
                else:
                    k = page.evaluate("feestWijs(S.fst)[0]")
                    tik(page, f'.wfp[data-k="{k}"]')
                    if stap < 9:
                        check(f'age {age}: the clue leads to the next friend', page.evaluate(WAAR) == 'wf wfv')
            if page.evaluate(WAAR) == 'wf wfv':
                tekst.add(page.inner_text('.wfz p'))
                if page.locator('.wfc:not(.af) .wfn').count():
                    tik(page, '.wfc:not(.af) .wfn')
                    page.evaluate("uit(1)")
                    page.wait_for_timeout(500)
                    tik(page, '.win .big')
                    tekst.add(page.inner_text('.wfz p'))
                if page.locator('.wfc:not(.af)').count() == 0:
                    tik(page, '.wft2 .acties .big')
        check(f'age {age}: all ten tasks are done, and the friends said fifteen different things', page.evaluate("feestVol(S.fst)") and len(tekst) == 15, (stap, len(tekst)))
        check(f'age {age}: with the last treasure you stand at the door', (page.evaluate(WAAR) or '').startswith('wf wfdeur'), page.evaluate(WAAR))
        op = page.evaluate("document.querySelector('.stage').op()")
        if age == 4:
            for i, k in enumerate(op[1:] + op[:1]):
                tik(page, f'.wfsch[data-k="{k}"]')
                tik(page, f'.wfgat[data-p="{i}"]')
            tik(page, '.wfdeur .acties .big')
            check('12+: a wrong order tells that nothing is right, and stays', 'nog geen schat goed' in page.inner_text('.wfdeur .wft') and not page.evaluate("S.fst.d") and page.locator('.wfgat.vol').count() == 5)
        else:
            tik(page, f'.wfsch[data-k="{op[1]}"]')
            tik(page, '.wfgat[data-p="0"]')
            check('4-5: a treasure only fits in its own shape', page.locator('.wfgat.vol').count() == 0)
        for i, k in enumerate(op):
            tik(page, f'.wfsch[data-k="{k}"]') if page.locator('.wfsch.kies').count() == 0 or age else None
            if age == 0 and page.locator(f'.wfsch.kies[data-k="{k}"]').count() == 0:
                tik(page, f'.wfsch[data-k="{k}"]')
            tik(page, f'.wfgat[data-p="{i}"]')
        if age:
            tik(page, '.wfdeur .acties .big')
        check(f'age {age}: the right order opens the door', page.evaluate("S.fst.d") == 1 and 'deur gaat open' in page.inner_text('.wfdeur .wft'), page.inner_text('.wfdeur .wft'))
        if age:
            check('12+: it says who was mistaken', 'had zich vergist' in page.inner_text('.wfdeur .wft'))
        page.wait_for_timeout(900)
        tik(page, '.wfdeur .big')
        check(f'age {age}: the party has five friends and all three children', page.evaluate(WAAR).startswith('wf wffeest') and page.locator('.wfri.vr .wfg2').count() == 5 and page.locator('.wfri.ki .wfg2').count() == 3 and 'Noor' in page.inner_text('.wffeest .wfr p'))
        n = page.evaluate("ZEI.length")
        page.evaluate("S.snd=true")
        for sel in ('.wfri.vr .wfg2', '.wfri.ki .wfg2', '.wflamp', '.wfbo'):
            page.evaluate("s=>klik(s)", sel)
        check(f'age {age}: tapping makes the party move', page.locator('.wffeest .spring').count() >= 3 and page.locator('.wfco').count() > 10 and page.evaluate("ZEI.length") > n)
        page.evaluate("S.snd=false")
        # a new party
        voor = page.evaluate("[feestSpellen(S.lvl,S.fst.r),S.fst.z]")
        page.wait_for_timeout(400)
        page.evaluate("klik([...document.querySelectorAll('.wffeest .big')].find(b=>b.textContent.includes('Nieuw feest')))")
        tik(page, '.hulp .b3')
        r = page.evaluate("[S.fst.r,S.fst.h.join(''),S.fst.d,S.fst.o,feestSpellen(S.lvl,S.fst.r),S.fst.z]")
        check(f'age {age}: a new party is empty and different, the previous one can be seen', r[:3] == [2, '', 0] and r[3]['r'] == 1 and len(r[3]['l']) == 1 and r[4] != voor[0] and r[5] != voor[1], r)
        tik(page, '.wfb .b3')
        tik(page, '.wfb .b3')
        page.wait_for_timeout(400)
        page.evaluate("klik([...document.querySelectorAll('.wfk .big')].find(b=>b.textContent.includes('Vorig feest')))")
        check(f'age {age}: the previous party plays again and changes nothing', page.evaluate(WAAR).startswith('wf wffeest wfth0') and page.evaluate("S.fst.r===2&&!S.fst.d"))
    check('no page errors in the story', not page.errors, page.errors)

    # ---------- when a task counts ----------
    laad(page, GEZIN)
    page.evaluate("()=>{stub();doeTaken(0);feestSpeel(2,feestSpellen(0,1)[2]);uit(0)}")
    r = page.evaluate("[S.fst.p[2],S.fst.h[2].length,document.querySelector('.win').textContent]")
    check('one try without a star: a warm word, not done yet', r[:2] == [1, 0] and 'Goed geprobeerd' in r[2], r)
    page.evaluate("()=>{feestSpeel(2,feestSpellen(0,1)[2]);uit(0)}")
    r = page.evaluate("[S.fst.h[2].length,document.querySelector('.win').textContent,document.querySelector('.win .big').textContent]")
    check('the second honest try counts, and the first button goes back to the party', r[0] == 1 and 'is klaar' in r[1] and 'Terug naar het feest' in r[2], r)
    page.evaluate("()=>{feestSpeel(3,feestSpellen(0,1)[3]);A.duo='Rood wint!';uit(0)}")
    check('two children together at one screen: done, with a heart', page.evaluate("[S.fst.h[3].length,feestHart(S.fst,3),feestHart(S.fst,2)]") == [1, True, False])
    page.evaluate("()=>{feestSpeel(4,feestSpellen(0,1)[4]);S.fst=Object.assign(feestLeeg(),{r:2,v:3});uit(3)}")
    check('a game that was started before a new party began does not count for the new one', page.evaluate("S.fst.h.join('')") == '' and page.locator('.win').count() == 1)
    page.evaluate("()=>{const G=GAMES[0][0];open(G);uit(3)}")
    check('games outside the party change nothing in it', page.evaluate("S.fst.h.join('')") == '' and 'feest' not in page.inner_text('.win'))
    page.evaluate("()=>{const l=doeTaken(1);open(FST);home();open(FST);klik('.wfp[data-k=\"'+l[0]+'\"]');klik('.wfc:not(.af) .wfn')}")
    r = []
    for _ in range(4):
        r.append(page.evaluate(f"[!!cur,{WAAR}||null]"))
        page.evaluate("terug()")
        page.wait_for_timeout(350)
    check('the back button goes from the game to the party, and then to the start page', r == [[True, None], [True, 'wf wfk'], [False, None], [False, None]], r)

    # ---------- the children share it ----------
    laad(page, GEZIN)
    page.evaluate("()=>{stub();doeTaken(1);const i=S.fst.h.findIndex(l=>l.length);window.I=i;wissel('Sam');open(FST)}")
    check('another child sees what the first one did, with games of its own age', page.evaluate("[S.naam,S.fst.h[I].length,S.fid===undefined,feestNamen(S.fst.h[I])]") == ['Sam', 1, True, 'Noor'])
    page.evaluate("()=>{feestSpeel(I,feestSpellen(3,1)[I]);uit(2)}")
    r = page.evaluate("[S.fst.h[I].length,feestHart(S.fst,I),feestNamen(S.fst.h[I]).split(', ').sort().join(),feestWie(S.fst).includes(S.fid)]")
    check('a second child on the same task: a heart and both names', r == [2, True, 'Noor,Sam', True], r)
    page.evaluate("hernoem('Sam','Samuel');hernoem('Noor','Nora')")
    check('after a new name the helpers are the same children', page.evaluate("feestNamen(S.fst.h[I]).split(', ').sort().join()") == 'Nora,Samuel')
    page.evaluate("haalWeg('Nora')")
    r = page.evaluate("[S.fst.h[I].length,feestNamen(S.fst.h[I]),feestPop(111).length>200,feestKind(111).me.k]")
    check('a child that is taken away leaves its help and its Wiebel, not its name', r == [2, 'Samuel', True, 1], r)
    page.evaluate("terugKind(0)")
    check('put back, the name is there again', page.evaluate("feestNamen(S.fst.h[I]).split(', ').sort().join()") == 'Nora,Samuel')
    page.evaluate("()=>{wissel('Lies');open(FST);feestSpeel(I,feestSpellen(1,1)[I]);uit(1);wissel('Eva','mee')}")
    r = page.evaluate("[S.fid===undefined,S.fst.h[I].length,new Set([S].concat(kinderen(S.prof).map(k=>S.prof[k])).map(o=>o.fid).filter(Boolean)).size]")
    check('a child that goes on with the progress of another is still a helper of its own', r == [True, 3, 3], r)
    r = page.evaluate("()=>{const n=feestIk();S.fid=n;save();return [n!==111,feestWie(S.fst).indexOf(n)<0]}")
    check('and gets a number that nobody has', r == [True, True], r)

    # ---------- copies ----------
    laad(page, dict(GEZIN, prof=None, namen=['Noor', 'Sam']))
    page.evaluate("()=>{stub();doeTaken(3);wissel('Sam','nieuw');doeTaken(0,kopie(S.fst));}")
    laad(page, dict(GEZIN, prof=None, namen=['Noor', 'Sam']))
    page.evaluate("()=>{stub();doeTaken(2);wissel('Sam','nieuw');open(FST);const i=S.fst.h.findIndex(l=>!l.length);window.I=i;feestSpeel(i,feestSpellen(S.lvl,1)[i]);uit(3)}")
    r = page.evaluate("()=>{const h=JSON.stringify(S.fst.h),f=S.fid;const ok=zetTerug(KVOOR);return [ok,JSON.stringify(S.fst.h)===h,S.naam,S.fid]}")
    check('putting a copy back never takes a task away', r == [True, True, 'Noor', 111], r)
    r = page.evaluate("()=>{const ok=zetTerug(KNA);return [ok,S.fst.h.filter(l=>l.length).length,S.naam]}")
    check('nor does undoing that', r == [True, 3, 'Sam'], r)

    # ---------- merging ----------
    r = page.evaluate("""()=>{const d=feestDobbel(5),uit=[],een=()=>{const F={fst:{r:1+d(2),z:1+d(3),v:d(32),h:range(10).map(()=>range(d(3)).map(()=>1+d(20))),s:d(1024),p:range(10).map(()=>d(3)),d:d(2),w:{}}};F.fst.h.forEach(l=>l.forEach(i=>F.fst.w[i]={k:d(5)}));if(d(2))F.fst.o={r:F.fst.r-1||1,l:[1+d(20)]};feestSchoon(F);return F.fst};
      const j=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((r,q)=>(r[q]=v[q],r),{}):v);
      for(let i=0;i<300;i++){const a=een(),b=een(),ab=feestSamen(a,b),ba=feestSamen(b,a);if(j(ab)!==j(ba))uit.push(['order',i]);if(j(feestSamen(a,a))!==j(a))uit.push(['same',i]);if(j(feestSamen(ab,b))!==j(ab))uit.push(['again',i,j(ab),j(feestSamen(ab,b))]);
        [a,b].forEach(F=>{if(F.r===ab.r&&F.h.some((l,k)=>l.some(q=>ab.h[k].indexOf(q)<0)))uit.push(['lost',i])});const s={fst:kopie(ab)};feestSchoon(s);if(j(s.fst)!==j(ab))uit.push(['clean',i])}return uit}""")
    check('merging: the order does not matter, nothing is lost, twice is the same as once', not r, r[:3])

    # ---------- two windows ----------
    laad(page, GEZIN)
    page.evaluate("()=>{stub();doeTaken(0)}")
    b = page.context.new_page()
    b.on('pageerror', lambda e: page.errors.append(str(e)))
    b.goto(URL)
    b.evaluate(MAAK)
    b.evaluate("()=>{stub();wissel('Sam');open(FST);feestSpeel(5,feestSpellen(3,1)[5]);uit(2)}")
    page.evaluate("()=>{feestSpeel(5,feestSpellen(0,1)[5]);uit(2);feestSpeel(7,feestSpellen(0,1)[7]);uit(1)}")
    page.wait_for_timeout(600)
    r = [q.evaluate("[S.naam,S.fst.h[5].length,S.fst.h[7].length,feestNamen(S.fst.h[5]).split(', ').sort().join()]") for q in (page, b)]
    check('two children in two windows: both helped, also on the same task', [q[1:] for q in r] == [[2, 1, 'Noor,Sam']] * 2, r)
    # both saved without seeing each other
    b.evaluate("()=>{window.OUDE=localStorage[KEY];feestSpeel(0,feestSpellen(3,1)[0]);uit(3)}")
    page.evaluate("s=>{localStorage.setItem(KEY,s);LAATST=s;S=leesTekst(s);feestSpeel(9,feestSpellen(S.lvl,1)[9]);uit(3)}", b.evaluate("OUDE"))
    page.wait_for_timeout(700)
    r = [q.evaluate("[S.fst.h[0].length,S.fst.h[9].length,JSON.parse(localStorage[KEY]).fst.h[0].length]") for q in (page, b)]
    check('two windows that save at the same moment both keep their task', r == [[1, 1, 1]] * 2, r)
    # a first visit in both windows at the same time: two different beginnings become one
    page.evaluate("()=>{home();delete S.fst;save()}")
    page.wait_for_timeout(400)
    b.evaluate("()=>{home();S.fst=Object.assign(feestLeeg(),{z:777,v:3});S.fst.h[0]=[5];save()}")
    page.evaluate("()=>{S.fst=Object.assign(feestLeeg(),{z:555,v:24});S.fst.h[8]=[6];save()}")
    page.wait_for_timeout(700)
    r = [q.evaluate("[S.fst.z,S.fst.h[0].length,S.fst.h[8].length]") for q in (page, b)]
    check('two beginnings become one story', r[0] == r[1] and r[0][1:] == [1, 1], r)
    b.close()

    # ---------- damaged data ----------
    KAPOT = [None, 5, 'x', [], {}, {'r': 'a'}, dict(FEEST, h=None), dict(FEEST, h=[[1, 1, -4, 'q', 2.5, 99999999999], 'x', None, {'0': 1}]), dict(FEEST, z=0, v=999, s=-1, p=[9, 'x'], d='ja', w=[1]),
             dict(FEEST, w={'5': {'k': 77, 'hat': '<img src=x onerror=alert(1)>', 'neck': 'constructor'}, '__proto__x': {'k': 1}}, h=[[5]] * 10, o={'r': -3, 'l': 'x'}), dict(FEEST, h=[list(range(1, 60))] * 10, w={str(i): {'k': 1} for i in range(1, 90)}, o=7), dict(FEEST, z=1e99, r=1e9)]
    mis = []
    for i, f in enumerate(KAPOT):
        laad(page, dict(GEZIN, fst=f, fid=[None, 'x', -1, 1.5, 0, 111][i % 6]))
        r = page.evaluate("""()=>{home();open(FST);const F=S.fst;if(document.querySelector('.wfb'))for(let k=0;k<3;k++)klik('.wfb .b3');range(5).forEach(a=>{S.lvl=a;open(FST);klik('.wfboom');open(FST)});save();
          return [F.h.length===10&&F.h.every(l=>Array.isArray(l)&&l.length<=12&&l.every(v=>v>0&&v===Math.floor(v))),F.p.length===10,F.v<32&&F.z>0&&F.r>0,Object.values(F.w).every(m=>m.k<5&&m.k>=0&&!/</.test(m.hat||'')&&m.neck!=='constructor'),JSON.stringify(F).length<4000,S.ster.join()+S.prof['n:Sam'].ster.join(),S.fid===undefined||S.fid>0]}""")
        if r != [True, True, True, True, True, '0,0,0,0,00,0,0,9,0', True]:
            mis.append((i, r))
    check('damaged party data is repaired, stars and names stay', not mis and not page.errors, (mis[:3], page.errors[:3]))
    laad(page, dict(GEZIN, fst=dict(FEEST, h=[[111], [111, 222], 'broken'] + [[]] * 7, p=5), fid=111))
    check('what is still good in damaged data is kept', page.evaluate("[S.fst.h[0],S.fst.h[1],S.fst.z,S.fid]") == [[111], [111, 222], 12345, 111])
    laad(page, dict(GEZIN, fid=111, prof=dict(GEZIN['prof'], **{'n:Sam': KIND(2, 3, fid=111)})))
    check('two children with the same number: the first name keeps it', page.evaluate("[S.fid,S.prof['n:Sam'].fid===undefined]") == [111, True])

    # ---------- an older version of the app that does not know the party, and back ----------
    nieuw = FILE.read_text()
    oud = nieuw.replace("'taal', 'fid'], GEZIN", "'taal'], GEZIN").replace("'stars', 'fst'];", "'stars'];").replace('\nelkKind(feestSchoon);', '\n')
    assert oud.count("'fid'], GEZIN") == 0 and oud.count('\nelkKind(feestSchoon);') == 0 and len(oud) < len(nieuw) - 30
    paginas = {'without the party': oud}
    for tag in ('v3.15', 'v3.16'):
        q = subprocess.run(['git', 'show', tag + ':release/Wiebelwoud.html'], cwd=ROOT, capture_output=True, text=True)
        if q.returncode == 0 and 'const EIGEN' in q.stdout:
            paginas[tag] = q.stdout
    for f in sys.argv[1:]:
        paginas[pathlib.Path(f).stem] = pathlib.Path(f).read_text()
    with tempfile.TemporaryDirectory() as d:
        for naam, html in paginas.items():
            f = pathlib.Path(d) / 'oud.html'
            f.write_text(html)
            laad(page, GEZIN)
            page.evaluate("()=>{stub();doeTaken(4);window.I=S.fst.h.findIndex(l=>l.length);wissel('Sam');open(FST);feestSpeel(I,feestSpellen(3,1)[I]);uit(2);home()}")
            voor = page.evaluate("[JSON.stringify(S.fst),S.fid,S.prof['n:Noor'].fid]")
            tekst = page.evaluate("localStorage[KEY]")
            q = page.context.new_page()
            fout = []
            q.on('pageerror', lambda e: fout.append(str(e)))
            q.goto(f.as_uri())
            laad_ = "s=>{localStorage.clear();localStorage.setItem('wiebelwoud1',s)}"
            for _ in range(8):
                q.evaluate(laad_, tekst)
                q.wait_for_timeout(60)
                q.reload()
                if q.evaluate("S.naam==='Sam'"):
                    break
            q.evaluate("()=>{home();S.ster[3]+=1;save();wissel('Noor');S.ster[0]+=2;save();wissel('Lies');S.ster[1]+=3;save();hernoem('Sam','Sem');wissel('Bo','nieuw');home();wissel('Noor')}")
            q.wait_for_timeout(300)
            tekst = q.evaluate("localStorage[KEY]")
            q.close()
            laad(page, tekst)
            r = page.evaluate("[JSON.stringify(S.fst),S.prof['n:Sem']&&S.prof['n:Sem'].fid,S.fid,S.naam,S.ster[0],S.prof['n:Lies'].ster[1],feestNamen(S.fst.h[S.fst.h.findIndex(l=>l.length>1)]).split(', ').sort().join(),S.prof['n:Lies'].fid===undefined]")
            check(f'an older version ({naam}) keeps the party, and back everything is right', r == voor + ['Noor', 2, 3, 'Noor,Sem', True] and not fout, (r, voor, fout))
    page.context.close()

    # ---------- every age, language and size ----------
    OPEN = {
        'begin': "S.fst=Object.assign(feestLeeg(),{z:12345});open(FST);klik('.wfb .b3')",
        'map': "doeTaken(6);open(FST)",
        'friend': "const l=doeTaken(0);open(FST);klik('.wfp[data-k=\"'+l[0]+'\"]')",
        'friend done': "const l=doeTaken(4);open(FST);klik('.wfp[data-k=\"'+l[1]+'\"]')",
        'lock': "doeTaken(10);open(FST);klik('.wfboom')",
        'party': "doeTaken(10,{d:1});open(FST);klik('.wfboom')"}
    PAST = """()=>{const st=document.querySelector('.stage').getBoundingClientRect(),uit=[];document.querySelectorAll('.wf p,.wf h2,.wf .big,.wf .wfn,.wf .wfp,.wf .wfgat,.wf .wfsch,.wf .wfhz,.wf .wfg2').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width&&getComputedStyle(e).display==='none'||!r.width&&!e.offsetParent)return;
      if(r.left<st.left-3||r.right>st.right+3||r.top<st.top-3||r.bottom>st.bottom+3)uit.push(e.className+' '+e.textContent.slice(0,20)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round)+' of '+[st.right,st.bottom].map(Math.round));if(e.scrollWidth>e.clientWidth+3&&e.clientWidth)uit.push('text too wide: '+e.textContent.slice(0,40));if(/undefined|[{}]/.test(e.textContent))uit.push(e.textContent)});
      document.querySelectorAll('.wf button.big,.wf .wfgat,.wf .wfsch,.wf .wfn,.wf .wfa').forEach(e=>{const r=e.getBoundingClientRect();if(Math.min(r.width,r.height)<34)uit.push('small: '+e.className+' '+Math.round(r.width)+'x'+Math.round(r.height))});return uit.slice(0,3)}"""
    # One window still stands at the closed door, while the other opened it and began a new party
    page = start()
    page.evaluate("()=>{doeTaken(10);open(FST);klik('.wfboom')}")
    b = page.context.new_page()
    b.goto(URL)
    b.evaluate("()=>{S.fst.d=1;save();S.fst=Object.assign(feestLeeg(),{r:2,z:777,v:3,o:{r:1,l:[111]}});save()}")
    page.wait_for_timeout(500)
    page.evaluate("()=>{const op=feestSlot(12345,0).op;op.forEach((k,p)=>{klik('.wfsch[data-k=\"'+k+'\"]');klik('.wfgat[data-p=\"'+p+'\"]')})}")
    r = page.evaluate("[S.fst.r,S.fst.d,!!document.querySelector('.wfk'),JSON.parse(localStorage[KEY]).fst.d]")
    check('the lock of the last party does not open the next one', r == [2, 0, True, 0] and not page.errors, (r, page.errors))
    page.context.close()

    # Put back a removed child while a child with the same number is playing: each gets the credit for their own help
    oud = KIND(4, 0, ster=[7, 0, 0, 0, 0], fid=111)
    for naam, fid, wil in (('in use', 111, [True, 'Noor']), ('free', 222, [False, 'Noor B'])):
        page = start(dict(GEZIN, ster=[3, 0, 0, 0, 0], fid=fid, fst=dict(FEEST, v=3), prof=dict(GEZIN['prof'], weg=[{'n': 'Noor', 't': 1, 'o': oud}])))
        r = page.evaluate("()=>{const n=terugKind(0),o=S.prof['n:'+n];return [n,o.ster[0],S.naam,S.fid,o.fid===undefined,feestKind(111).n]}")
        check(f'a child that is put back, the number is {naam}', r == ['Noor B', 7, 'Noor', fid] + wil and not page.errors, (r, page.errors))
        page.evaluate("()=>{wissel('Noor B')}")
        r = page.evaluate("()=>{const a=feestIk();wissel('Noor');return [a!==feestIk(),feestIk()]}")
        check(f'and the two have a number of their own, {naam}', r == [True, fid], r)
        page.context.close()

    # A new child with the same name who only helped, without a star yet, is not lost when the old one is put back
    page = start(dict(GEZIN, fid=333, fst=dict(FEEST, v=3), prof=dict(GEZIN['prof'], weg=[{'n': 'Noor', 't': 1, 'o': oud}])))
    r = page.evaluate("()=>[terugKind(0),S.naam,S.fid,S.prof['n:Noor B']&&S.prof['n:Noor B'].ster[0]]")
    check('a child without a star who helped stays when a child of that name is put back', r == ['Noor B', 'Noor', 333, 7], r)
    page.context.close()

    # A child who cannot read hears which task is left
    page = start()
    page.evaluate("()=>{S.snd=true;doeTaken(1);open(FST);ZEI.length=0;const l=feestRij(S.fst);klik('.wfp[data-k=\"'+l[0]+'\"]')}")
    page.wait_for_timeout(700)
    q = page.evaluate("[ZEI.join(' '),FT.vriend[feestRij(S.fst)[0]].klus[1][0],FT.vriend[feestRij(S.fst)[0]].klus[0][0]]")
    check('with one task done, the other task is spoken', q[1] + '.' in q[0] and q[2] + '.' not in q[0], q)
    page.context.close()

    # Every friend with 0, 1 and 2 tasks done, on small phones: the button is in view, or the screen can be moved to it, and no text is cut off
    for w, h, ruim in ((375, 553, 0), (360, 560, 0), (320, 568, 30), (320, 480, 110), (568, 320, 0)):
        page = start(w=w, h=h)
        page.add_style_tag(content='.wf *{animation:none!important;transition:none!important}')
        mis = []
        for lang in LANGS:
            for age in range(5):
                page.evaluate("([a,t])=>{home();S.lvl=a;S.taal=t;if(t==='nl')delete S.taal;home()}", [age, lang])
                mis += [(lang, age, q) for q in page.evaluate("""ruim=>{const uit=[];for(let q=0;q<5;q++)for(let d=0;d<3;d++){
                  const l=doeTaken(2*q+d);S.fst.v=31;save();open(FST);klik('.wfp[data-k="'+l[q]+'"]');const s=document.querySelector('.wfv'),st=document.querySelector('.stage').getBoundingClientRect(),z=s.querySelector('.wfz'),b=s.querySelector('.acties .big');
                  const over=Math.round(b.getBoundingClientRect().bottom-st.bottom);s.scrollTop=9999;const na=b.getBoundingClientRect().bottom-st.bottom;
                  if(over>ruim||na>1||z.scrollHeight>z.clientHeight+2)uit.push([q,d,over,Math.round(na),z.scrollHeight-z.clientHeight])}return uit}""", ruim)]
        check(f'{w}x{h}: with every friend the button can be reached and the text is whole', not mis, mis[:6])
        page.context.close()

    pages = {}
    for w, h in SIZES:
        page = pages[w] = start(w=w, h=h)
        page.add_style_tag(content='.wf *{animation:none!important;transition:none!important}')
        for lang in LANGS:
            mis = []
            for age in range(5):
                page.evaluate("([a,t])=>{home();S.lvl=a;S.taal=t;if(t==='nl')delete S.taal;home();GEMIST.clear&&GEMIST.clear()}", [age, lang])
                for naam, js in OPEN.items():
                    page.evaluate('()=>{' + js + '}')
                    page.wait_for_timeout(40)
                    mis += [(age, naam, q) for q in page.evaluate(PAST)]
                if lang != 'nl':
                    mis += [(age, 'not translated', q) for q in page.evaluate('[...GEMIST]')]
            check(f'{w}x{h} {lang}: every screen fits at every age', not mis, mis[:6])
        # the start page keeps its games, with tiles of a good size
        page.evaluate("()=>{delete S.taal}")
        mis = []
        for age in range(5):
            r = page.evaluate("""a=>{S.lvl=a;S.blad=0;home();const t=[...document.querySelectorAll('.tile')],R=t.map(e=>e.getBoundingClientRect());return [GAMES[a].every(G=>t.some(e=>e.textContent.replace(/\u00AD/g,'').includes(G.name)||(e.getAttribute('aria-label')||'').includes(G.name))),t.some(e=>e.textContent.replace(/\u00AD/g,'').includes('Wiebelfeest')),
              R.every(r=>r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1),Math.round(Math.min(...R.map(r=>Math.min(r.width,r.height)))),R.some((r,i)=>R.some((q,j)=>j>i&&r.left<q.right-2&&q.left<r.right-2&&r.top<q.bottom-2&&q.top<r.bottom-2))]}""", age)
            if r[:3] != [True, True, True] or r[3] < 40 or r[4]:
                mis.append((age, r))
        check(f'{w}x{h}: all games are still on the start page, next to the party', not mis, mis)
        check(f'{w}x{h}: no page errors', not page.errors, page.errors[:3])
        page.context.close()
    browser.close()

print(f'\n{len(bad)} problem(s)' + (': ' + '; '.join(bad) if bad else ''))
sys.exit(1 if bad else 0)
