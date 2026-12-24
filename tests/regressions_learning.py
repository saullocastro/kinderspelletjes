"""Checks of learning: first answers, what comes back, diplomas, badges and the page for parents. Usage: python3 tests/regressions_learning.py"""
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
        page.evaluate("()=>{S.snd=S.muz=false;window.NUDAG=400;leerDag=()=>NUDAG;window.speel=(n,a,d)=>{S.lvl=a;open(GAMES[a].concat(MEER[a]).find(g=>g.name===n),d)};window.zet=(v,l,k,h,d)=>{const L=leerWees();L.i[v]=L.i[v]||{};l.forEach(i=>L.i[v][i]=leerIn({d:d===undefined?NUDAG-1:d,k,h}))}}")
        return page

    page = start()

    # What counts as knowing
    r = page.evaluate("""()=>{const uit=[],doe=l=>{S.leer=undefined;l.forEach(([d,g])=>{NUDAG=d;leer(null,'times','7x8',g)});return leerKent(leerVan('times','7x8'),2)};
        return [doe([[1,1]]),doe([[1,1],[1,1],[1,1],[1,1]]),doe([[1,1],[2,1]]),doe([[1,1],[2,1],[3,0]]),doe([[1,0],[2,0],[3,1],[4,1]]),doe([[1,0],[2,0],[3,1],[4,1],[5,1]]),doe([[1,0],[1,1],[2,1]])]}""")
    check('something is known after good first answers on different days, not after many on one day', r == [False, False, True, False, False, True, True], str(r))
    r = page.evaluate("()=>{S.leer=undefined;NUDAG=9;leer(null,'nietbekend','x',1);const a=S.leer;leer(null,'times','2x3',1);return [a===undefined,JSON.parse(localStorage.wiebelwoud1).leer]}")
    check('answers are saved, and an unknown skill is not', r == [True, {'i': {'times': {'2x3': 9 * 1024 + 128 + 3}}, 'd': {}, 'b': {}, 't': {}}], str(r))

    # Every step has the items it promises, and all identifiers can be saved
    r = page.evaluate("()=>{const t=[],id=/^[a-z][a-z0-9]{1,13}$/;for(const v in LEER){if(!id.test(v))t.push(v);LEER[v].stap.forEach(s=>{if(!id.test(s.id)||new Set(s.items).size!==s.items.length||!s.zin.includes('{n}'))t.push(s.id)})}Object.keys(BADGE).forEach(b=>{if(!id.test(b))t.push(b)});return [t,LEER.times.stap.map(s=>s.items.length),LEER.times.stap[2].items.includes('7x8'),LEER.times.stap[0].items.includes('7x8')]}")
    check('steps and identifiers are right', r == [[], [27, 27, 34], True, False], str(r))

    # Damaged data
    r = page.evaluate("""()=>[5,null,[],'x',{},{i:[]},{i:{times:{'7x8':-1,'2x2':1.5,'3x3':'a','4x4':99999999,'5x5':1024}}},{d:{times1:-3},b:{'<b>':4},t:{times1:11}},{i:{'Slechte Naam':{a:1155}}}].map(v=>{const o={leer:v};leerSchoon(o);return 'leer' in o})""")
    check('damaged learning data is left out', r == [False] * 9, str(r))
    r = page.evaluate("""()=>{const o={leer:{i:{times:{'7x8':131459,'<i>':131459},later9:{vlinder:131459}},d:{times1:12,elders3:4},b:{comeback:3},t:{times1:4}}};return leerSchoon(o).leer}""")
    check('good data stays, also of a newer version', r == {'i': {'times': {'7x8': 131459}, 'later9': {'vlinder': 131459}}, 'd': {'times1': 12, 'elders3': 4}, 'b': {'comeback': 3}, 't': {'times1': 4}}, str(r))
    r = page.evaluate("()=>{const L={i:{},d:{},b:{},t:{}};for(let k=0;k<40;k++){L.i['skill'+k]={};for(let j=0;j<200;j++)L.i['skill'+k]['item'+j]=1500000}const o={leer:L};leerSchoon(o);return JSON.stringify(o.leer).length}")
    check('learning data stays small, whatever was saved', r < 40000, str(r))
    q = start(saved={'lvl': 2, 'leer': {'i': {'times': {'7x8': 131459}}, 'd': {'times1': 300}}})
    check('learning data is read again after a restart', q.evaluate("leerHeeft('times1')&&leerVan('times','7x8').d===128") and not q.errors, str(q.errors))
    q = start(saved={'lvl': 2, 'ster': [9, 9, 90, 0, 0], 'leer': 7})
    check('stars alone give no diploma', q.evaluate("S.leer===undefined&&S.ster[2]===90") and not q.errors)
    q.context.close()

    # What comes back
    r = page.evaluate("""()=>{const all=leerTafel([2,5,10,1,3,4,6,7,8,9]);let las=0,rust=0,naast=0,dubbel=0,begin=0;for(let i=0;i<200;i++){S.leer=undefined;NUDAG=400;zet('times',all,3,15,399);zet('times',['7x8','6x9'],0,0b1100);
        const l=leerKies('times',all,10);las+=l.includes('7x8');rust+=l.includes('2x3');if(new Set(l).size!==10)dubbel++;if(['7x8','6x9'].includes(l[0]))begin++;for(let j=1;j<10;j++)if(['7x8','6x9'].includes(l[j])&&['7x8','6x9'].includes(l[j-1]))naast++}return [las,rust<80,naast,dubbel,begin]}""")
    check('a hard sum comes back every time, never first and never next to another', r == [200, True, 0, 0, 0], str(r))
    r = page.evaluate("()=>{const all=leerTafel([2,5,10,1,3,4,6,7,8,9]);S.leer=undefined;zet('times',all,0,0b1100);let m=0;for(let i=0;i<30;i++){S.leer.i.times={};zet('times',all.slice(0,30),3,15);zet('times',all.slice(30),0,0b1100);m=Math.max(m,leerKies('times',all,10).filter(x=>leerMoeilijk(leerVan('times',x))).length)}return m}")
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
    r = page.evaluate("()=>{S.leer=undefined;const a={};[[1,0],[2,0],[3,1],[4,1],[5,1]].forEach(([d,g])=>{NUDAG=d;leer(a,'times','7x8',g)});return [S.leer.b,a.leerb&&a.leerb.uit]}")
    check('a badge for something that was hard and is known now', r == [{'comeback': 5}, '7 × 8 was eerst lastig, en nu ken je hem!'], str(r))

    # The screens
    for w, h in ((1180, 800), (390, 760), (740, 360)):
        q = start(w, h)
        q.evaluate("()=>{S.naam='Noor';S.namen=['Noor'];S.lvl=2;zet('times',leerTafel([2,5,10]),2,7);zet('times',['7x8','6x9'],0,0b10010);zet('count',leerTot(5),2,7);S.leer.d.count1=390;S.leer.b.comeback=395;open(DIPLOMAS)}")
        r = q.evaluate("()=>{const s=document.querySelector('.dipk');return [document.querySelectorAll('.dipt').length,document.querySelectorAll('.tak').length,document.querySelectorAll('.badr button').length,s.scrollWidth<=s.clientWidth,[...s.querySelectorAll('button')].filter(b=>b.offsetHeight<44).length]}")
        check(f'{w}x{h}: diplomas, branches and badges are on the page', r == [1, 2, 1, True, 0], str(r))
        q.evaluate("open(DIPLOMA('count1'))")
        r = q.evaluate("()=>{const a=document.querySelector('.dipg').getBoundingClientRect(),s=document.querySelector('.stage').getBoundingClientRect(),v=document.querySelector('.dipg svg').getBoundingClientRect();return v.top>=s.top-1&&v.bottom<=s.bottom+1&&v.left>=s.left-1&&v.right<=s.right+1&&v.height>120}")
        check(f'{w}x{h}: the whole diploma is in view', r)
        q.evaluate("open(OUDERS)")
        t = q.locator('.over').text_content()
        check(f'{w}x{h}: the page for parents names what goes well and what to practise', 'Zo gaat het met Noor' in t and '7 × 8' in t and '6 × 9' in t and 'Van de 27 sommen' in t, t[:400])
        check(f'{w}x{h}: no errors', not q.errors, str(q.errors))
        q.context.close()
    r = page.evaluate("()=>{S.leer=undefined;open(OUDERS);const a=document.querySelector('.over').textContent;open(DIPLOMAS);return [a.includes('Er is nog niets te zien'),document.querySelector('.dipz').textContent,S.leer===undefined]}")
    check('without any answer the pages are friendly and save nothing', r[0] and r[1].startswith('Hier komen jouw diploma') and r[2], str(r))
    check('no errors', not page.errors, str(page.errors))
    browser.close()

print(f'\n{len(bad)} problems' if bad else '\nAll checks passed')
sys.exit(bool(bad))
