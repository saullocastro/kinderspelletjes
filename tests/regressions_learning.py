"""Checks of learning: first answers, what comes back, diplomas, badges and the page for parents. Usage: python3 tests/regressions_learning.py"""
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


VAST = """s=>{let a=s;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}"""
# The answer to the sum on the screen: right or wrong
TIK = """goed=>{const t=document.querySelector('.sum').textContent.replace(/×/g,'*').replace(':','/').split('='),juist=x=>t[0].includes('?')?eval(t[0].replace('?',x.textContent))==t[1]:eval(t[0])==x.textContent;
  [...document.querySelectorAll('.ans')].find(x=>juist(x)===goed&&!x.classList.contains('no')).click()}"""

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1180, h=800, saved=None):
        page = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL', color_scheme='light').new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        if saved is not None:
            page.add_init_script(f"if(!localStorage.getItem('wiebelwoud1'))localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(saved))})")
        page.goto(URL)
        page.evaluate(VAST, 7)
        page.evaluate("()=>{S.snd=S.muz=false;window.NUDAG=400;leerDag=()=>NUDAG;window.speel=(n,a,d)=>{delete S.bew;S.lvl=a;open(GAMES[a].concat(MEER[a]).find(g=>g.name===n),d)};window.zet=(v,l,k,h,d)=>{const L=leerWees();L.i[v]=L.i[v]||{};l.forEach(i=>L.i[v][i]=leerIn({d:d===undefined?NUDAG-1:d,k,h}))}}")
        return page

    page = start()

    # What counts as knowing
    r = page.evaluate("""()=>{const uit=[],doe=l=>{S.leer=undefined;l.forEach(([d,g])=>{NUDAG=d;leer(null,'times','7x8',g)});return kentIt('times','7x8')};
        return [doe([[1,1]]),doe([[1,1],[1,1],[1,1],[1,1]]),doe([[1,1],[2,1]]),doe([[1,1],[2,1],[3,0]]),doe([[1,0],[2,0],[3,1],[4,1]]),doe([[1,0],[2,0],[3,1],[4,1],[5,1]]),doe([[1,0],[1,1],[2,1]])]}""")
    check('something is known after good first answers on different days, not after many on one day', r == [False, False, True, False, False, True, True], str(r))
    r = page.evaluate("()=>{S.leer=undefined;NUDAG=9;leer(null,'nietbekend','x',1);const a=S.leer;leer(null,'times','2x3',1);return [a===undefined,JSON.parse(localStorage.wiebelwoud1).leer]}")
    check('answers are saved, and an unknown skill is not', r == [True, {'i': {'times': {'2x3': 9 * 1024 + 128 + 3}}, 'd': {}, 'b': {}, 't': {}, 'p': {}, 'v': {}, 's': []}], str(r))

    # Every step has the items it promises, and all identifiers can be saved
    r = page.evaluate("()=>{const t=[],id=/^[a-z][a-z0-9]{1,13}$/;for(const v in LEER){if(!id.test(v))t.push(v);LEER[v].stap.forEach(s=>{if(!id.test(s.id)||new Set(s.items).size!==s.items.length||!s.zin.includes('{n}'))t.push(s.id)})}Object.keys(BADGE).forEach(b=>{if(!id.test(b))t.push(b)});return [t,LEER.times.stap.map(s=>s.items.length),LEER.times.stap[2].items.includes('7x8'),LEER.times.stap[0].items.includes('7x8')]}")
    check('steps and identifiers are right', r == [[], [27, 27, 34], True, False], str(r))

    # Damaged data
    r = page.evaluate("""()=>[5,null,[],'x',{},{i:[]},{i:{times:{'7x8':-1,'2x2':1.5,'3x3':'a','4x4':99999999,'5x5':1024}}},{d:{times1:-3},b:{'<b>':4},t:{times1:11}},{i:{'Slechte Naam':{a:1155}},p:[],v:{times1:-1},s:'x'}].map(v=>{const o={leer:v};leerSchoon(o);return 'leer' in o})""")
    check('damaged learning data is left out', r == [False] * 9, str(r))
    r = page.evaluate("""()=>{const o={leer:{i:{times:{'7x8':131459,'<i>':131459},later9:{vlinder:131459}},d:{times1:12,elders3:4},b:{comeback:3},t:{times1:4},p:{times2:3,X:2},v:{times2:3},s:['Memory',5,'Memory']}};return leerSchoon(o).leer}""")
    check('good data stays, also of a newer version', r == {'i': {'times': {'7x8': 131459}, 'later9': {'vlinder': 131459}}, 'd': {'times1': 12, 'elders3': 4}, 'b': {'comeback': 3}, 't': {'times1': 4}, 'p': {'times2': 3}, 'v': {'times2': 3}, 's': ['Memory']}, str(r))
    r = page.evaluate("()=>{const L={i:{},d:{},b:{},t:{}};for(let k=0;k<40;k++){L.i['skill'+k]={};for(let j=0;j<200;j++)L.i['skill'+k]['item'+j]=1500000}const o={leer:L};leerSchoon(o);return JSON.stringify(o.leer).length}")
    check('learning data stays small, whatever was saved', r < 60000, str(r))
    q = start(saved={'lvl': 2, 'leer': {'i': {'times': {'7x8': 131459}}, 'd': {'times1': 300}}})
    check('learning data is read again after a restart', q.evaluate("leerHeeft('times1')&&leerVan('times','7x8').d===128") and not q.errors, str(q.errors))
    q = start(saved={'lvl': 2, 'ster': [9, 9, 90, 0, 0], 'leer': 7})
    check('stars alone give no diploma', q.evaluate("S.leer===undefined&&S.ster[2]===90") and not q.errors)
    q.context.close()

    # What comes back
    r = page.evaluate("""()=>{const all=leerTafel([2,5,10,1,3,4,6,7,8,9]);let las=0,rust=0,naast=0,dubbel=0,begin=0;for(let i=0;i<200;i++){S.leer=undefined;NUDAG=400;zet('times',all,3,15,397);zet('times',['7x8','6x9'],0,0b1100,397);
        const l=leerKies('times',all,10);las+=l.includes('7x8');rust+=l.includes('2x3');if(new Set(l).size!==10)dubbel++;if(['7x8','6x9'].includes(l[0]))begin++;for(let j=1;j<10;j++)if(['7x8','6x9'].includes(l[j])&&['7x8','6x9'].includes(l[j-1]))naast++}return [las,rust<80,naast,dubbel,begin]}""")
    check('a hard sum comes back every time, never first and never next to another', r == [200, True, 0, 0, 0], str(r))
    r = page.evaluate("()=>{const all=leerTafel([2,5,10,1,3,4,6,7,8,9]);S.leer=undefined;zet('times',all,0,0b1100);let m=0;for(let i=0;i<30;i++){S.leer.i.times={};zet('times',all.slice(0,30),3,15);zet('times',all.slice(30),0,0b1100,397);m=Math.max(m,leerKies('times',all,10).filter(x=>leerMoeilijk(leerVan('times',x))).length)}return m}")
    check('at most a third of the sums is hard, also when much is hard', r == 3, str(r))
    r = page.evaluate("()=>{S.leer=undefined;const l=leerKies('count',leerTot(5),6);return [l.length,new Set(l).size,l.every((x,i)=>!i||x!==l[i-1])]}")
    check('with few items one comes twice, not in a row', r == [6, 5, True], str(r))
    r = page.evaluate("()=>{S.leer=undefined;zet('times',['2x2','2x3','2x4','2x5','2x6'],3,15);const l=['7x8','2x2','2x3','2x4','2x5','2x6'];leerTerug('times',l,0);return l}")
    check('a mistake comes back a few questions later, in the place of something known', r == ['7x8', '2x2', '2x3', '7x8', '2x5', '2x6'], str(r))

    def ronde(page, n, fout=(), wait=1000):
        for i in range(n):
            if i in fout:
                page.evaluate(TIK, False)
                page.wait_for_timeout(60)
            page.evaluate(TIK, True)
            page.wait_for_timeout(wait)

    # Tafels: only the first answer counts
    page.evaluate("()=>{S.leer=undefined;speel('Tafels',2,0)}")
    page.wait_for_timeout(400)
    page.locator('.pick .ans').nth(6).click()
    page.wait_for_timeout(400)
    ronde(page, 10, fout=(7,), wait=940)
    r = page.evaluate("()=>[Object.keys(S.leer.i.times).length,leerRij(leerVan('times','7x8')),leerRij(leerVan('times','1x7')),!!document.querySelector('.win'),document.querySelectorAll('.win .lr').length]")
    check('Tafels on Makkelijk: ten sums in order are remembered, 8 x 7 as wrong', r == [10, [0], [1], True, 0], str(r))

    # The proof: offered when ready, once a day
    page.evaluate("()=>{S.naam='Noor';S.namen=['Noor'];S.leer=undefined;zet('times',leerTafel([2,5,10]),2,7);speel('Tafels',2,1)}")
    page.wait_for_timeout(400)
    check('Tafels: the proof is on the choice screen when the child is ready, and known tables have a leaf', page.locator('.big', has_text='Doe de diplomaproef').count() == 1 and page.locator('.ans.ken').count() == 3)
    page.locator('.big', has_text='Doe de diplomaproef').click()
    page.wait_for_timeout(900)
    page.locator('.big', has_text='Ik begin').click()
    page.wait_for_timeout(400)
    ronde(page, 10, fout=(1, 4, 7), wait=940)
    r = page.evaluate("()=>[document.querySelector('.stage h2').textContent,document.querySelector('.stage .tip').textContent,leerHeeft('times1'),S.leer.t.times1||0]")
    check('the proof with three mistakes: a friendly word, no diploma, nothing lost', r[0] == 'Je bent er bijna!' and '7 van de 10' in r[1] and r[2] is False, str(r))
    page.evaluate("()=>{S.leer=undefined;zet('times',leerTafel([2,5,10]),2,7);open(PROEF('times1'))}")
    page.wait_for_timeout(900)
    page.locator('.big', has_text='Ik begin').click()
    page.wait_for_timeout(400)
    ster = page.evaluate('S.ster[2]')
    ronde(page, 10, fout=(3, 6), wait=940)
    r = page.evaluate("()=>[leerHeeft('times1'),S.leer.d.times1,document.querySelectorAll('.dipg svg').length,document.querySelector('.dipg').textContent,JSON.parse(localStorage.wiebelwoud1).leer.d.times1]")
    check('the proof with two mistakes gives the diploma, with name and date', r[:3] == [True, 400, 1] and 'Noor' in r[3] and 'Jij kent de tafels' in r[3] and '5 februari 2027' in r[3] and r[4] == 400, str(r))
    check('the proof gives no extra stars', page.evaluate('S.ster[2]') == ster)
    r = page.evaluate("()=>{zet('times',leerTafel([2,5,10]),0,0b1000);speel('Tafels',2,1);open(DIPLOMAS);return [leerHeeft('times1'),document.querySelectorAll('.dipt').length]}")
    check('a diploma never goes away', r == [True, 1], str(r))

    # A diploma as a picture: complete, with the typeface, and nothing from outside
    r = page.evaluate("()=>{const t=diplomaBestand('times1'),d=new DOMParser().parseFromString(t,'image/svg+xml');return [d.getElementsByTagName('parsererror').length,t.includes('@font-face'),t.length<60000,/(href|src)=\"http/.test(t)]}")
    check('the diploma can be saved as a picture', r == [0, True, True, False], str(r))
    r = page.evaluate("""()=>{const uit=[];['Noor','Maximiliaantje','WWWWWWWWWWWWWW',''].forEach(n=>{S.naam=n;for(const v in LEER)LEER[v].stap.forEach(s=>{S.leer.d[s.id]=400;open(DIPLOMA(s.id));const b=document.querySelector('.dipg svg');[...b.querySelectorAll('text')].forEach(t=>{const q=t.getBBox(),m=t.getCTM(),x=q.x,w=q.width;if(t.getAttribute('x')==='300'&&(x<150||x+w>450)&&+t.getAttribute('font-size')<60&&+t.getAttribute('y')<335)uit.push(n+' '+s.id+' '+t.textContent)})})});return uit}""")
    check('all texts fit on every diploma', r == [], str(r))

    # Tellen: the diploma comes by itself
    page.evaluate("()=>{S.naam='';S.leer=undefined;zet('count',leerTot(5),1,3);speel('Tellen',0,0)}")
    page.wait_for_timeout(400)
    for i in range(6):
        page.evaluate("()=>{const n=document.querySelectorAll('.tel i').length;[...document.querySelectorAll('.ans')].find(x=>+x.textContent===n).click()}")
        page.wait_for_timeout(1380)
    page.wait_for_timeout(900)
    r = page.evaluate("()=>[leerHeeft('count1'),document.querySelector('.win .lr').textContent]")
    check('Tellen: the diploma comes by itself after good answers on two days', r[0] and r[1].startswith('Je hebt een diploma!'), str(r))
    page.locator('.win .big', has_text='Bekijk je diploma').click()
    page.wait_for_timeout(500)
    check('... and can be seen at once', page.locator('.dipg svg').count() == 1)

    # Guessing does not earn a diploma; an average child does
    r = page.evaluate("""()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=()=>{};const kind=(p0,leert,dagen)=>{S.leer=undefined;NUDAG=400;const w={};for(let d=1;d<=dagen;d++){NUDAG++;for(let r=0;r<2;r++){const l=leerKies('times',LEER.times.stap[0].items,10);
        l.forEach((it,q)=>{if(w[it]===undefined)w[it]=p0;const g=Math.random()<w[it]+(1-w[it])*.25;w[it]+=(1-w[it])*leert;leer(null,'times',it,g);if(!g)leerTerug('times',l,q)});if(leerStand('times1').klaar)return d}}return 0};
        const gok=range(60).map(()=>kind(0,0,60)).filter(Boolean).length,gem=range(60).map(()=>kind(.6,.2,20)).filter(Boolean).sort((a,b)=>a-b);Storage.prototype.setItem=o;return [gok,gem.length,gem[Math.floor(gem.length/2)]]}""")
    check('guessing for 60 days never gets to the proof; a child that learns gets there within two weeks', r[0] == 0 and r[1] >= 55 and 4 <= r[2] <= 14, str(r))

    # Badges
    r = page.evaluate("()=>{S.leer=undefined;NIEUWB=[];const a={};[[1,0],[2,0],[3,1],[4,1],[5,1]].forEach(([d,g])=>{NUDAG=d;leer(a,'times','7x8',g)});return [S.leer.b,leerNa(a).t]}")
    check('a badge for something that was hard and is known now', r == [{'comeback': 5}, 'Nieuwe badge: Doorzetter! 7 × 8 was eerst lastig, en nu ken je hem!'], str(r))

    r = page.evaluate("()=>{S.leer=undefined;NIEUWB=[];leer(null,'places','fr',1);NUDAG+=15;leer(null,'places','fr',1);const a=S.leer.b.memory!==undefined;S.leer=undefined;for(let i=0;i<8;i++)leerNa({G:{name:'Spel '+i},d:0});const b=S.leer.b.explorer!==undefined&&!S.leer.s.length;leerNa({G:{name:'Doolhof'},d:2});const c=S.leer.b.brave!==undefined;S.leer=undefined;S.leer=undefined;for(let i=0;i<20;i++)leerNa({G:{name:'Memory'},d:0});return [a,b,c,Object.keys(S.leer.b)]}")
    check('badges for remembering, trying different games and daring; none for playing the same game twenty times', r == [True, True, True, []], str(r))
    page.evaluate("()=>{NUDAG=400;S.leer=undefined;NIEUWB=[]}")

    # I can already do this: the proof without practice, passed on two different days
    q = start()
    def proef(page, day, wrong=0, step='times1', begin=True):
        page.evaluate("([d,s])=>{NUDAG=d;S.lvl=2;AANBOD='';open(PROEF(s))}", [day, step])
        page.wait_for_timeout(850)
        if page.locator('.stage .big', has_text='Ik begin').count() == 0:
            return page.locator('.stage .tip').text_content()
        page.locator('.stage .big', has_text='Ik begin').click()
        page.wait_for_timeout(150)
        page.evaluate("()=>{if(!window.SNEL){window.SNEL=1;const D=Date.now.bind(Date),t=D(),s=window.setTimeout.bind(window);Date.now=()=>t+(D()-t)*12;window.setTimeout=(f,m,...a)=>s(f,(m||0)/12,...a)}}")
        for i in range(10):
            if i < wrong:
                page.evaluate("()=>[...document.querySelectorAll('.ans')].find(x=>!x.dataset.goed).click()")
            page.evaluate("()=>document.querySelector('.ans[data-goed]').click()")
            page.wait_for_timeout(110)
        page.wait_for_timeout(150)
        return page.evaluate("()=>(document.querySelector('.stage h2')||{}).textContent+'|'+(document.querySelector('.stage .tip')||{}).textContent+'|'+leerHeeft('times1')")
    a = proef(q, 500, 2)
    b = proef(q, 501)
    c = proef(q, 503, 1)
    d = proef(q, 503)
    e = proef(q, 504, 1)
    check('without practice eight of ten is not enough', a.startswith('Je bent er bijna!|') and '8 van de 10' in a and a.endswith('false'), a)
    check('... then the proof rests for three days', b == 'Over twee dagen mag je de proef weer doen.', b)
    check('... nine of ten is the first of two times', c.startswith('Wat goed!') and 'eerste keer' in c and c.endswith('false'), c)
    check('... and the second time is on another day', d == 'Morgen mag je de proef weer doen.', d)
    check('... which gives the diploma', 'Mijn' not in e and q.evaluate("leerHeeft('times1')&&S.leer.d.times1===504&&S.leer.p.times1===undefined&&document.querySelectorAll('.dipg svg').length===1"), e)
    q.evaluate("S.leer=undefined")
    e0, e4, e5 = proef(q, 700, 10), proef(q, 710, 6), proef(q, 720, 5)
    check('a low score gets a kind word and no number', all(e.startswith('Goed geprobeerd!|') and 'van de 10' not in e for e in (e0, e4)) and e5.startswith('Je bent er bijna!|'), str((e0, e4, e5)))
    r = q.evaluate("()=>{S.leer=undefined;NUDAG=600;['times1','times2','times3'].forEach(s=>proefUit(s,2,proefStand(s)));return [proefMag('divide1'),proefWeer('divide1'),(NUDAG++,proefMag('divide1')),proefMag('times1')]}")
    check('at most three proofs a day', r == [False, 'Morgen mag je de proef weer doen.', True, False], str(r))
    r = q.evaluate("()=>{S.leer=undefined;zet('add',['plus','min'],4,127);const a=proefStand('add1');S.leer=undefined;zet('times',leerTafel([2,5,10]),2,7);const b=proefStand('times1');return [a.klaar,a.eis,b.klaar,b.eis]}")
    check('the bar is higher where a proof has few kinds of questions', r == [True, 9, True, 8], str(r))
    # The offer after a perfect game
    r = q.evaluate("()=>{S.leer=undefined;NIEUWB=[];AANBOD='';const A=leerTafel([2]).map(i=>['times',i,1]);A.forEach(a=>leer(null,...a));const a=leerNa({G:{name:'Tafels'},d:0,leera:A}),b=leerNa({G:{name:'Tafels'},d:0,leera:A});AANBOD='';A[0][2]=0;const c=leerNa({G:{name:'Tafels'},d:0,leera:A});return [a&&a.t,b&&b.t,c&&c.t]}")
    check('a perfect game leads to the question whether the child knows it all, once a day', r == ['Alles in één keer goed! Kun je dit al? Doe de diplomaproef: de tafels van 2, 5 en 10.', None, None], str(r))
    check('no errors in the proofs', not q.errors, str(q.errors))
    q.context.close()

    # What the skills are made of
    r = page.evaluate("()=>{const uit=[];STAD.forEach((l,i)=>{const c=i?LANDC[i]:PROVC;if(c.length!==l.length||new Set(c).size!==c.length)uit.push('codes '+i)});Object.keys(LEER).forEach(v=>LEER[v].stap.forEach(s=>s.items.forEach(it=>{const t=LEER[v].lees(it);if(!it||it.length>30||!t||/undefined/.test(t))uit.push(v+' '+it+' '+t);if(v==='wordsen'&&!ENGN[it])uit.push(it)})));Object.keys(LEER).forEach(v=>LEER[v].stap.forEach(s=>s.items.forEach(it=>{const k=leerSchoon({leer:{i:{[v]:{[it]:leerIn({d:300,k:2,h:7})}},d:{[s.id]:300},b:{},t:{},p:{},v:{}}}).leer;if(!k||!k.i[v]||k.i[v][it]===undefined||k.d[s.id]!==300)uit.push('not kept '+v+' '+it)})));if(LANDN.jp[1]!=='Tokio'||LANDN.mg[1]!=='Antananarivo'||LANDN.md[1]!=='Chisinau'||LANDN['nl-li'][1]!=='Maastricht')uit.push('order');return uit}")
    r2 = page.evaluate("()=>{const i={},d={};let n=0;for(const v in LEER){i[v]={};LEER[v].stap.forEach(s=>{d[s.id]=300;s.items.forEach(it=>{i[v][it]=leerIn({d:300,k:2,h:7})})});n+=Object.keys(i[v]).length}const k=leerSchoon({leer:{i,d,b:{},t:{},p:{},v:{}}}).leer;return [n,Object.values(k.i).reduce((a,o)=>a+Object.keys(o).length,0),Object.keys(d).length,Object.keys(k.d).length]}")
    check('a child that learns everything in all languages loses nothing', r2[0] == r2[1] and r2[2] == r2[3], str(r2))
    check('every item has a short name and plain words for parents, and country codes fit the list', r == [], str(r))
    r = page.evaluate("()=>[0,1,2,3,4].map(a=>{S.lvl=a;return kanRij().map(q=>q[1].id).filter(i=>/1$/.test(i)).join(' ')})")
    check('every age has steps that fit its games', all(set(m.split()) <= set(k.split()) for m, k in zip(['', 'readnl1 add1 clock1 money1', 'times1 divide1 money1 spellnl1', 'fraction1 placesnl1 places1 wordsen1 spellnl11', 'sums1 wordsen1'], r)), str(r))
    # Each game reports what was asked, as a kind that belongs to a step
    r = page.evaluate(r'''()=>{const uit={},G=[['Tellen',0],['Pijlenpad',0],['Woorden',1],['Sommen',1],['Klokkijken',1],['Winkeltje',2],['Tafels',2],['Breuken',3],['Hoofdsteden',3],['Engels',3],['Hersenkrakers',4]];
        for(const v of Object.keys(LEER)){const alle=[].concat(...LEER[v].stap.map(s=>s.items));uit[v]=alle.length}
        const kl=[];for(let L=0;L<4;L++)[0,5,10,15,20,25,30,35,40,45,50,55].forEach(m=>['lees','zet','digi'].forEach(w=>{const it=klokIt(L,m,w);if(L===3||!([0,30].includes(m)&&L>0||m%15===0&&L===2)){const s=LEER.clock.stap[L];if((L!==0||m%30===0&&w!=='digi')&&(L!==1||m%15===0)&&!s.items.includes(it))kl.push(L+it)}}));
        const g=[];WNIV.forEach((N,i)=>N.r.forEach(m=>{const it=geldIt(N,m),s=LEER.money.stap.find(s=>s.bij.includes(i));if(!s||!s.items.includes(it)||geldM[it]!==m)g.push(i+m)}));
        const z=Object.keys(ZWAAR).map(k=>ZWAAR[k].every(x=>{const m=zwaar(x);return m.leer[1]===x&&Number.isInteger(m.a)}));return [kl,g,z,SOMMIX.map((t,i)=>t.split(' ').every(k=>LEER.add.stap[i].items.includes(k)))]}''')
    check('clock, money and sums: every question belongs to a step', r == [[], [], [True, True], [True, True, True]], str(r))
    r = page.evaluate("()=>{S.lvl=2;S.leer=undefined;let n=0,m=0;zet('clock',['qto-r'],0,0b1100);for(let i=0;i<4000;i++){if(leerTrek('clock',()=>pick([0,15,30,45]),m=>klokIt(1,m,'lees'))===45)n++;if(pick([0,15,30,45])===45)m++}return n/m}")
    check('a hard kind of question comes about twice as often', 1.6 < r < 2.6, str(r))
    # The daily training looks at what is hard, only when something is known about the child
    r = page.evaluate("()=>{S.leer=undefined;NUDAG=400;const t=()=>{let n=0;for(let i=0;i<300;i++)n+=dtKies(3).includes('Engels');return n/300};const a=t();zet('wordsen',LEER.wordsen.stap[0].items.slice(0,9),0,0b1100,398);const b=t();zet('wordsen',['fish'],0,0b1100,400);const c=t(),l=dtKies(3);S.leer=undefined;return [a,b,c,l.length,new Set(l).size]}")
    check('the daily training includes what is hard, but not twice on a day', .55 < r[0] < .87 and r[1] == 1 and .55 < r[2] < .87 and r[3:] == [5, 5], str(r))

    # Two children: diplomas are not copied, and parents can look at one child at a time
    q = start(saved={'lvl': 2, 'naam': 'Noor', 'namen': ['Noor'], 'ster': [0, 0, 9, 0, 0], 'leer': {'i': {'times': {'7x8': 131459}}, 'd': {'times1': 300}, 'b': {'comeback': 300}, 't': {'times1': 10}}})
    r = q.evaluate("()=>{S.namen=['Noor'];S.prof.van='n:Noor';save();open(WIE);return 1}")
    q.wait_for_timeout(850)
    q.get_by_text('Nieuwe naam').click()
    q.wait_for_timeout(850)
    q.keyboard.type('Sam')
    q.keyboard.press('Enter')
    q.wait_for_timeout(300)
    r = q.locator('.stage').text_content()
    check('going on with a copy says that diplomas are not copied', 'Hoe wil je beginnen' in r and "Diploma's en badges haalt ieder kind zelf." in r, r[:200])
    r = q.evaluate("()=>{const ok=wissel('Sam','mee');return [ok,S.naam,S.leer===undefined,S.ster[2],S.prof['n:Noor'].leer.d.times1]}")
    check('a copy for another child has the stars, but no diplomas', r == [True, 'Sam', True, 9, 300], str(r))
    q.evaluate("open(OUDERS)")
    r = [q.locator('.kindr .big').count(), 'Zo gaat het met Sam' in q.locator('.over').text_content()]
    q.wait_for_timeout(850)
    q.locator('.kindr .big', has_text='Noor').click()
    t = q.locator('.over').text_content()
    check('parents switch between children, one at a time', r == [2, True] and 'Zo gaat het met Noor' in t and 'Diploma:' in t and 'Sam' not in q.locator('.over h2').text_content() and q.evaluate('S.naam') == 'Sam', t[:200])
    q.wait_for_timeout(850)
    q.locator('.oud .big', has_text='Geef de badge Helper').click()
    check('the badge for helping goes to the right child, and is saved', q.evaluate("S.leer===undefined&&JSON.parse(localStorage.wiebelwoud1).prof['n:Noor'].leer.b.helper===400") and 'is gegeven op' in q.locator('.over').text_content())
    r = q.evaluate("()=>{wissel('Noor');return (leerNa({G:{name:'Memory'},d:0})||{}).t}")
    check('... who sees it after the next game', r == 'Nieuwe badge: Helper! Je hebt iemand geholpen. Dankjewel!', str(r))
    q.evaluate("open(DIPLOMAS)")
    q.wait_for_timeout(850)
    q.locator('.ouders').click()
    q.wait_for_timeout(300)
    r = q.locator('h1').text_content(), q.locator('.ouders').text_content()
    box = q.locator('.ouders').bounding_box()
    q.mouse.move(box['x'] + 30, box['y'] + 20)
    q.mouse.down()
    q.wait_for_timeout(1500)
    q.mouse.up()
    check('the page for parents opens only when the button is held', r == ('Diploma’s', 'Voor ouders: houd deze knop even vast') and q.locator('h1').text_content() == 'Voor ouders' and not q.errors, str(r) + str(q.errors))
    q.context.close()

    # Dividing: the step, the proof, the words for parents and the game all mean the same sum
    r = page.evaluate("()=>{const d=s=>LEER.divide.stap.find(x=>x.id===s).items,q=d('divide1').map(i=>[i,deelSom(i),LEER.divide.lees(i)]);return [q.length,q.every(x=>/ : (2|5|10) = /.test(x[1].html(0))&&x[1].html(0).indexOf(x[2])===0&&String(x[1].a)===x[0].split('x')[0]),d('divide2').length,d('divide2').every(i=>/ : [346789]$/.test(LEER.divide.lees(i)))]}")
    check('dividing by 2, 5 and 10 only divides by 2, 5 and 10', r == [30, True, 60, True], str(r))
    r = page.evaluate("""()=>{S.lvl=2;const G=Object.assign({},alleSpellen(2).find(g=>g.name==='Tafels'),{L:[3,3,3]}),uit=[];let hard=0;for(let i=0;i<40;i++){S.leer=undefined;leerWees().i.divide={'7x5':leerIn({d:leerDag()-1,k:0,h:2})};open(G,2);
      [...document.querySelectorAll('.stage .pick button')].find(b=>b.textContent==='Alles door elkaar').click();if(document.querySelector('.stage').rij.indexOf('5x7')>=0)hard++;
      const t=document.querySelector('.stage .sum').textContent;document.querySelector('.ans[data-goed]').click();const g=S.leer.i.divide,k=Object.keys(g).find(x=>x!=='7x5');if(k&&!S.leer.i.times){const a=k.split('x').map(Number),n=t.match(/\\d+/g).map(Number);if(n.indexOf(a[1])<0||n.indexOf(a[0]*a[1])<0)uit.push(k+' '+t)}}return [uit,hard]}""")
    check('Tafels counts a division as it was asked, and a hard one comes back', r[0] == [] and r[1] == 40, str(r))
    r = page.evaluate("()=>[LEER.placesnl.stap[0].items.length,new Set(LEER.placesnl.stap[0].items.map(i=>LANDN[i][0])).size,LEER.count.lees('1'),LEER.count.lees('4'),LEER.coding.lees('1-4')]")
    check('all twelve provinces, and plain words for counting and puzzles', r[:4] == [12, 12, '1 ding tellen', '4 dingen tellen'] and r[4].startswith('puzzel 4 van “'), str(r))
    r = page.evaluate("()=>['money','route','coding','times'].map(v=>{S.leer=undefined;const it=LEER[v].stap[0].items[0];leerWees().i[v]={[it]:leerIn({d:leerDag(),k:0,h:2})};const t=ouderTekst();return [/Goed om samen/.test(t),/vanzelf vaker/.test(t)].join()})")
    check('parents only read that something comes back where the game does that', r == ['true,false'] * 3 + ['true,true'], str(r))

    r = page.evaluate("()=>{S.lvl=3;S.blad=0;const uit=[];MEER[3].concat(GAMES[3]).forEach(g=>{delete g.color;if(g.go===sommen||g.go===engels){open(g);uit.push(!!document.querySelector('.bar').style.background)}});return uit}")
    check('a game opened from the diplomas has its colour', len(r) > 1 and all(r), str(r))
    # Leaving a proof is not failing: the same questions go on later that day, as long as the proof can still be passed
    q = start(1180, 800)
    BEGIN = "k=>{const b=[...document.querySelectorAll('.pscherm .big')].find(x=>x.textContent===k);b.click()}"
    ANTW = "g=>{const l=[...document.querySelectorAll('.ans')];(g?l.find(x=>x.dataset.goed):l.find(x=>!x.dataset.goed)).click()}"
    q.evaluate("()=>{S.naam='Noor';S.lvl=2;open(PROEF('times1'))}")
    q.evaluate(BEGIN, 'Ik begin')
    vragen = q.evaluate("S.leer.o.times1.slice(2)")
    for g in (1, 0, 1):
        q.evaluate(ANTW, g)
        if not g:
            q.evaluate(ANTW, 1)
        q.wait_for_timeout(1050)
    r = q.evaluate("()=>{home();const L=JSON.parse(localStorage.wiebelwoud1).leer;return [L.o.times1[1],L.v.times1===undefined,proefOver('times1'),leerSchoon({leer:L}).leer.o.times1.length]}")
    check('leaving a proof with one mistake costs nothing', r == ['101', True, 0, 12], str(r))
    q.evaluate("open(PROEF('times1'))")
    t = q.locator('.stage .tip').text_content()
    q.evaluate(BEGIN, 'Ik ga verder')
    r = q.evaluate("[S.leer.o.times1.slice(2),document.querySelectorAll('.prog i').length,document.querySelector('.sum').textContent.match(/\\d+/g).slice(0,2)]")
    check('... and the same proof goes on with the next question', t.startswith('Je was al begonnen. Er komen nog 7 vragen.') and r[0] == vragen and r[1] == 7 and sorted(r[2]) == sorted(vragen[3].split('x')), t + str(r))
    q.evaluate(ANTW, 0)
    r = q.evaluate("()=>{home();return [S.leer.o,S.leer.v.times1,proefOver('times1')]}")
    check('... until it cannot be passed any more', r == [None, 400, 3], str(r))
    r = q.evaluate("""()=>{const f=[],l=leerStap('times1').s.items.slice(0,10);for(const a of [1,0,null,true,[],['1'],{},'k','kk','2','1'.repeat(11),'k'+'1'.repeat(11),undefined])for(const o of [[400,a].concat(l),[400,a],[a],a,{times1:a}]){try{const u=leerSchoon({leer:{i:{},d:{times2:5},b:{},t:{},p:{},v:{},o:{times1:o}}});if(!u.leer||u.leer.d.times2!==5)f.push('lost '+JSON.stringify(o));S.leer=u.leer;open(PROEF('times1'));open(DIPLOMAS)}catch(e){f.push(JSON.stringify(o)+e.message)}}S.leer=undefined;home();return f}""")
    check('a damaged half proof never stops the app', r == [], str(r)[:300])
    # Not ready at the start: a pause during the proof does not make the child ready, although the answers count as practice
    r = q.evaluate("""()=>{S.leer=undefined;const a=leerTafel([2,5,10]);zet('times',a,3,15);const l=a.slice(0,10);leerWees().o={times1:[400,'11111111'].concat(l)};const x=[leerStand('times1').klaar,proefStand('times1').klaar,proefStand('times1').eis];S.leer.o.times1[1]='k11111111';x.push(proefStand('times1').klaar,proefStand('times1').eis);S.leer=undefined;return x}""")
    check('a pause never makes the proof easier or harder', r == [True, False, 9, True, 8], str(r))
    # A child that was ready stays ready, also after mistakes and a pause: eight of ten is enough
    for pauze in (False, True):
        q.evaluate("()=>{S.leer=undefined;zet('times',leerTafel([2,5,10]),3,15);home();open(PROEF('times1'))}")
        klaar = q.evaluate("leerStand('times1').klaar")
        q.evaluate(BEGIN, 'Ik begin')
        for k in range(10):
            if pauze and k == 2:
                q.evaluate("()=>{home();S.leer=leerSchoon({leer:JSON.parse(localStorage.wiebelwoud1).leer}).leer;open(PROEF('times1'))}")
                q.wait_for_timeout(300)
                q.evaluate(BEGIN, 'Ik ga verder')
            if k < 2:
                q.evaluate(ANTW, 0)
            q.evaluate(ANTW, 1)
            q.wait_for_timeout(1050)
        q.wait_for_timeout(400)
        r = q.evaluate("[S.leer.d.times1,S.leer.o,document.querySelectorAll('.dipg').length]")
        check('eight of ten gives a ready child the diploma' + (', also with a pause after two mistakes' if pauze else ''), klaar and r == [400, None, 1], str([klaar, r]))
    r = q.evaluate("()=>{S.leer=undefined;const L=leerWees(),o=id=>[400,'1'].concat(leerStap(id).s.items.slice(0,10));L.o={times1:o('times1'),divide1:o('divide1')};L.v={times2:400};const a=[proefOver('times1'),proefOver('divide1'),proefOver('times3')];NUDAG=401;const b=[proefOver('times1'),!!proefOpen('times1')];NUDAG=400;return a.concat(b)}")
    check('at most three proofs a day, also when they were left; the next day starts fresh', r == [0, 0, 1, 0, False], str(r))
    r = q.evaluate("""()=>{const f=[];for(const v in LEER)for(const s of LEER[v].stap){if(!heeftProef(v))continue;const n=LEER[v].n||10;S.leer=undefined;S.taal=(LEER[v].taal||'nl-NL').split(' ')[0];taalZet(S.taal);const l=proefVragen(s.id);leerWees().o={[s.id]:[400,'1'.repeat(n-2)].concat(l)};open(PROEF(s.id));
      let api;const w=leerNa;try{const b=[...document.querySelectorAll('.pscherm .big')].find(x=>x.textContent===vt('Ik ga verder'));if(!b){f.push(s.id+' no button');continue}b.click();const p=document.querySelectorAll('.stage .prog i').length;if(p!==2||document.querySelector('.pscherm'))f.push(s.id+' '+p)}catch(e){f.push(s.id+' '+e.message)}}taalKies('nl-NL');home();return f}""")
    check('every proof can go on halfway', r == [], str(r[:8]))
    r = q.evaluate("[{times1:[400,'12','2x2']},{times1:[400,'','<b>']},{times1:'x'},{'X!':[400,'','2x2']},[1],{times1:[400,'111','2x2']}].map(o=>leerSchoon({leer:{o}}).leer===undefined)")
    check('a damaged half proof is left out', r == [True] * 6, str(r))

    # The clock was years ahead and is right again: such dates block nothing and are not shown
    r = q.evaluate("()=>{S.leer=undefined;NUDAG=1500;const L=leerWees();proefTelt('times1');L.d.times2=1500;leer(null,'times','7x8',false);NUDAG=400;const a=[proefOver('times1'),leerDatum(L.d.times2)===leerDatum(400),leerSamen({v:{x1:1500},i:{times:{a:leerIn({d:1500,k:1,h:3})}}},{v:{x1:399},i:{times:{a:leerIn({d:399,k:2,h:7})}}})];leer(null,'times','7x8',true);return [a[0],a[1],a[2].v.x1,leerUit(a[2].i.times.a).d,leerVan('times','7x8').d]}")
    check('a clock that was ahead blocks no proof and no answer', r == [0, True, 399, 399, 400], str(r))

    # A child for whom everything stays hard still gets other questions: at most a third again, nothing three games in a row
    r = q.evaluate("""()=>{const uit=[];[['times',leerTafel([2,5,10,1,3,4,6,7,8,9]),10],['readnl',LEESW[0],5],['spellnl',krantVragen(0).map(v=>v.id),12],['wordsen',LEER.wordsen.stap[0].items,8]].forEach(([v,l,n])=>[0,1,9].forEach(per=>{S.leer=undefined;NUDAG=400;for(const k in GEHAD)delete GEHAD[k];let a=[],b=[],weer=0,drie=0,max=0,las=0;
      for(let g=0;g<40;g++){if(per===1||per===9)NUDAG++;if(per===9)for(const k in GEHAD)delete GEHAD[k];const s=leerKies(v,l,n),api={};s.forEach(it=>leer(api,v,it,false));const w=s.filter(it=>a.indexOf(it)>=0);max=Math.max(max,w.length);drie+=w.filter(it=>b.indexOf(it)>=0).length;if(w.length)las++;b=a;a=s}uit.push([v,per,max<=Math.floor(n/3),drie,las>9])}));NUDAG=400;return uit.filter(x=>!x[2]||x[3]||!x[4]&&x[1]!==9)}""")
    check('who keeps finding it hard gets at most a third of the last game again, never three times in a row', r == [], str(r))
    r = q.evaluate("()=>{let m=0,d=0,a=[],b=[];S.leer=undefined;for(const k in GEHAD)delete GEHAD[k];const l=LEER.wordsen.stap[0].items.concat(LEER.wordsen.stap[1].items).map(w=>[w]);l.forEach(x=>leer(null,'wordsen',x[0],false));for(let g=0;g<40;g++){const s=leerVoor(l,x=>['wordsen',x[0]],8).map(x=>x[0]),w=s.filter(x=>a.indexOf(x)>=0);m=Math.max(m,w.length);d+=w.filter(x=>b.indexOf(x)>=0).length;b=a;a=s}return [l.length,m,d]}")
    check('the same for the cards', r[1] <= 2 and r[2] == 0, str(r))

    # Text and buttons on low and small screens
    OVER_ELKAAR = """()=>{const e=document.querySelector('.pscherm')||document.querySelector('.wk'),k=[...e.children].filter(x=>x.offsetHeight&&x.className!=='dn').map(x=>[x.className||x.tagName,x.getBoundingClientRect()]),f=[];
      k.forEach((a,i)=>k.slice(i+1).forEach(b=>{if(a[1].right>b[1].left+1&&b[1].right>a[1].left+1&&a[1].bottom>b[1].top+2&&b[1].bottom>a[1].top+2)f.push(a[0]+' / '+b[0])}));if(e.scrollWidth>e.clientWidth)f.push('wide');e.scrollTop=9999;const z=[...e.querySelectorAll('.big')].pop().getBoundingClientRect();if(z.bottom>innerHeight+1)f.push('button below the screen');return f}"""
    for w, h in ((740, 360), (568, 320), (320, 568)):
        q = start(w, h)
        q.evaluate("()=>{S.lvl=2;S.naam='Maximiliaantje';open(PROEF('times3'))}")
        r = [q.evaluate(OVER_ELKAAR)]
        for fout in (1, 4):
            q.evaluate("m=>{S.leer=undefined;open(PROEF('times3'));const Q=quiz;quiz=(a,n,mk)=>{for(let i=0;i<n;i++)a.leerm(mk(i).leer[1],i>=m);a.win();return {}};document.querySelector('.pscherm .big').click();quiz=Q}", fout)
            r.append(q.evaluate(OVER_ELKAAR))
        q.evaluate("()=>{const G=alleSpellen(2).find(g=>g.name==='Klokkijken'),o=G.go;let A;G.go=a=>{A=a;return o(a)};S.ster[2]=9;open(G,2);G.go=o;A.slot='Je had 7 van de 8 vragen meteen goed.';leerWees().b={brave:1,comeback:1};NIEUWB=[{b:'comeback',wie:S.naam,uit:'Kwart voor was eerst lastig, en nu ken je hem!'}];A.win(3)}")
        r.append(q.evaluate(OVER_ELKAAR))
        check(f'{w}x{h}: proof, results and end screen: nothing lies over anything else', r == [[]] * 4 and q.locator('.win .lr').count() == 1, str(r))
        r = q.evaluate("""()=>[0,1,2,3,4].reduce((f,a)=>{S.leer=undefined;S.lvl=a;open(KANAL);document.querySelectorAll('.tak').forEach(t=>{const o=document.createRange();o.selectNodeContents(t.querySelector('b'));const x=o.getBoundingClientRect(),z=t.querySelector('.big').getBoundingClientRect();if(x.bottom>z.top+1&&x.right>z.left-4)f.push(t.textContent)});return f},[])""")
        check(f'{w}x{h}: the names of the steps stay clear of the buttons', r == [], str(r))
    for w, h in ((1180, 800), (568, 320), (320, 568)):
        q = start(w, h)
        q.evaluate("document.fonts.ready")
        r = q.evaluate("""()=>{const f=[],R=rkVraag;S.lvl=3;const G=alleSpellen(3).find(g=>g.name==='Sommen');for(const k in RK)for(let t=0;t<3;t++){rkVraag=()=>R(k);open(G,1);rkVraag=R;document.querySelectorAll('.ansr .ans').forEach(e=>{const o=document.createRange();o.selectNodeContents(e);const z=o.getBoundingClientRect(),y=e.getBoundingClientRect();if(z.width>y.width-15||z.height>y.height)f.push([k,e.textContent,z.width,y.width])})}return f.slice(0,5)}""")
        check(f'{w}x{h}: Sommen: every answer has room in its button', r == [], str(r))

    # Over dit spel leads to the page for parents too, also only when the button is held
    q = start(1180, 800)
    q.evaluate("open(OVER)")
    b = q.locator('.ouders')
    b.click()
    r = [q.locator('h1').text_content()]
    m = b.bounding_box()
    q.mouse.move(m['x'] + 20, m['y'] + 20)
    q.mouse.down()
    q.mouse.move(m['x'] + 20, m['y'] + m['height'] + 90)
    q.wait_for_timeout(1500)
    r.append(q.locator('h1').text_content())
    q.mouse.up()
    b.hover()
    q.mouse.down()
    q.wait_for_timeout(1500)
    q.mouse.up()
    r.append(q.locator('h1').text_content())
    check('Voor ouders opens from Over dit spel only when held, and sliding off cancels', r == ['Over dit spel', 'Over dit spel', 'Voor ouders'], str(r))

    # Two windows open: what is earned in either of them stays
    r = page.evaluate("""()=>{NUDAG=402;const A={i:{times:{'2x3':leerIn({d:400,k:2,h:7}),'2x4':leerIn({d:401,k:1,h:3})}},d:{times1:400},b:{brave:399},t:{times1:10},p:{},v:{times1:400},s:['Tafels']},
      B={i:{times:{'2x3':leerIn({d:402,k:1,h:14})},count:{'3':leerIn({d:402,k:1,h:3})}},d:{},b:{maker:402},t:{times1:6,count1:2},p:{times1:399,add1:402},v:{add1:402},s:['Tellen','Tafels']},r=leerSamen(A,B);
      return [r.i.times['2x3']===B.i.times['2x3'],r.i.times['2x4']===A.i.times['2x4'],Object.keys(r.i).length,r.d.times1,r.p.times1===undefined&&r.p.add1,Object.keys(r.b).sort().join(),r.t.times1,r.s.join(),isLeeg({leer:r}),isLeeg({})]}""")
    check('two windows: the newest answers and everything earned stay', r == [True, True, 2, 400, 402, 'brave,maker', 10, 'Tafels,Tellen', False, True], str(r))

    # Sommen (8-11) and Boskrant count too, and their proofs work with the same questions
    q = start(1180, 800)
    q.evaluate("()=>{S.lvl=2;open(alleSpellen(2).find(g=>g.name==='Boskrant'),0)}")
    q.wait_for_timeout(900)
    q.locator('.bkh[data-goed]').click()
    r = q.evaluate("[Object.keys(S.leer.i.spellnl).length,Object.keys(S.leer.i.spellnl)[0]]")
    check('Boskrant counts a first right answer under its own word', r[0] == 1 and ':' in r[1], str(r))
    q.evaluate("()=>{S.leer=undefined;open(alleSpellen(2).find(g=>g.name==='Sommen'),2)}")
    q.wait_for_timeout(900)
    q.locator('.ans[data-goed]').click()
    r = q.evaluate("Object.keys(S.leer.i.add)")
    check('Sommen up to 1000 counts the kind of sum', len(r) == 1 and '1000:' in r[0] or r == ['keer:splits'], str(r))
    for i, n in (('spellnl1', 15), ('add6', 10)):
        q.evaluate("i=>{open(PROEF(i))}", i)
        q.wait_for_timeout(900)
        q.locator('.stage .big', has_text='Ik begin').click()
        q.wait_for_timeout(300)
        r = q.evaluate("[document.querySelectorAll('.prog i, .prog span').length,document.querySelectorAll('.ans[data-goed]').length,document.querySelectorAll('.ans').length]")
        check(f'the proof {i} has {n} questions with one right answer', r[0] == n and r[1] == 1 and r[2] > 1, str(r))
    check('no errors in these games', not q.errors, str(q.errors))
    q.context.close()

    # The screens
    for w, h in ((1180, 800), (390, 760), (740, 360)):
        q = start(w, h)
        q.evaluate("()=>{S.naam='Noor';S.namen=['Noor'];S.lvl=2;zet('times',leerTafel([2,5,10]),2,7);zet('times',['7x8','6x9'],0,0b10010);zet('count',leerTot(5),2,7);S.leer.d.count1=390;S.leer.b.comeback=395;open(DIPLOMAS)}")
        r = q.evaluate("()=>{const s=document.querySelector('.dipk');return [document.querySelectorAll('.dipt').length,document.querySelectorAll('.tak').length,document.querySelectorAll('.badr button').length,s.scrollWidth<=s.clientWidth,[...s.querySelectorAll('button')].filter(b=>b.offsetHeight<44).length]}")
        check(f'{w}x{h}: diplomas, branches and badges are on the page', r == [1, 2, 1, True, 0], str(r))
        q.evaluate("open(DIPLOMA('count1'))")
        r = q.evaluate("()=>{const a=document.querySelector('.dipg').getBoundingClientRect(),s=document.querySelector('.stage').getBoundingClientRect(),v=document.querySelector('.dipg svg').getBoundingClientRect();return v.top>=s.top-1&&v.bottom<=s.bottom+1&&v.left>=s.left-1&&v.right<=s.right+1&&v.height>120}")
        check(f'{w}x{h}: the whole diploma is in view', r)
        q.evaluate("open(KANAL)")
        r = q.evaluate("()=>{const s=document.querySelector('.dipk');return [document.querySelectorAll('.tak').length,s.scrollWidth<=s.clientWidth,[...document.querySelectorAll('.tak')].every(t=>t.scrollWidth<=t.clientWidth+1)]}")
        check(f'{w}x{h}: Ik kan dit al! shows every step of this age', r[0] >= 9 and r[1] and r[2], str(r))
        q.evaluate("open(OUDERS)")
        t = q.locator('.over').text_content()
        check(f'{w}x{h}: the page for parents names what goes well and what to practise', 'Zo gaat het met Noor' in t and '7 × 8' in t and '6 × 9' in t and 'Van de 27 sommen' in t, t[:400])
        check(f'{w}x{h}: no errors', not q.errors, str(q.errors))
        q.context.close()
    # A diploma is kept as a PNG; when that does not work, as an SVG
    q = start(1180, 800)
    q.evaluate("()=>{S.naam='Noor';leerWees().d.times1=400;open(DIPLOMA('times1'))}")
    q.wait_for_timeout(900)
    with q.expect_download() as d:
        q.locator('.dipb').click()
    b0 = open(d.value.path(), 'rb').read()
    check('a diploma is downloaded as a PNG of 1500 by 1000', re.fullmatch(r'noor-[0-9-]+\.png', d.value.suggested_filename) is not None and b0[:8] == b'\x89PNG\r\n\x1a\n' and int.from_bytes(b0[16:20], 'big') == 1500 and int.from_bytes(b0[20:24], 'big') == 1000, d.value.suggested_filename)
    AP = "()=>{window.BE=[];window.Android={zeg(){},stil(){},achter(){},wakker(){},nacht:()=>false,bewaar:(n,t)=>{BE.push(['svg',n,t.slice(0,5)]);bewaard('map')},bewaarPlaatje:(n,t)=>{BE.push(['png',n,t.slice(0,8)]);bewaard('map')}}}"
    q.evaluate(AP)
    for i, (doe, soort) in enumerate((("1", 'png'), ("delete Android.bewaarPlaatje", 'svg'), ("window.Android&&(HTMLCanvasElement.prototype.toDataURL=()=>{throw new Error('x')})", 'svg'))):
        q.evaluate(f"()=>{{BE.length=0;{doe};open(DIPLOMA('times1'))}}")
        q.wait_for_timeout(900)
        q.locator('.dipb').click()
        q.wait_for_timeout(1200)
        r = q.evaluate("[BE,document.querySelector('.melding').textContent]")
        check(f'the Android app gets the diploma as {soort} ({i + 1})', len(r[0]) == 1 and r[0][0][0] == soort and r[0][0][1].endswith('.' + soort) and r[1].startswith('Bewaard!'), str(r))
    check('saving a diploma gives no errors', not q.errors, str(q.errors))
    q.context.close()
    r = page.evaluate("()=>{S.leer=undefined;open(OUDERS);const a=document.querySelector('.over').textContent;open(DIPLOMAS);return [a.includes('Er is nog niets te zien'),document.querySelector('.dipz').textContent,S.leer===undefined]}")
    check('without any answer the pages are friendly and save nothing', r[0] and r[1].startswith('Hier komen jouw diploma') and r[2], str(r))
    check('no errors', not page.errors, str(page.errors))
    browser.close()

print(f'\n{len(bad)} problems' if bad else '\nAll checks passed')
sys.exit(bool(bad))
