"""Checks of the learning and thinking games changed in 3.13: Sommen, Woorden, Klokkijken, Doolhof, Verschillen, Notenrace,
Zing na, Mancala, Kruiswoordjes, Letterdoolhof, Boter-kaas-en-eieren, Bessenveld and Kaartjes.
Usage: python3 tests/regressions_age6.py"""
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


# Always the same dice, so nothing here depends on luck
SEED = 'let zaad=7;Math.random=()=>{zaad=(zaad*16807)%2147483647;return (zaad-1)/2147483646};'
STEM = 'window.LOG=[];window.Android={zeg:t=>LOG.push(t),stil:()=>{}};'

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1180, h=800, saved=None, scheme='light'):
        context = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, color_scheme=scheme, locale='nl-NL')
        page = context.new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        page.add_init_script(SEED + STEM)
        if saved is not None:
            page.add_init_script(f"localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(saved))})")
        page.goto(URL)
        page.evaluate('S.muz=false;S.snd=true')
        return page

    def go(page, name, age, level=0, levels=None, wait=350):
        page.evaluate("""([n,a,d,L])=>{LOG.length=0;S.lvl=a;S.dif[a]=d;const G=Object.assign({},GAMES[a].concat(MEER[a],...GAMES,...MEER).find(g=>g.name===n));
            delete S.bew;if(L)G.L=L;G.color=G.color||'#2d7d9c';open(G)}""", [name, age, level, levels])
        page.wait_for_timeout(wait)

    page = start()
    # --- Sommen
    r = page.evaluate("""()=>{const uit=[];for(const L of [0,1,2])for(let k=0;k<200;k++){const l=somRij(L);let over=0,een=0;
        l.forEach(([a,b,m])=>{const v=m?a-b:a+b;if(b<1||a<1||v<1||Math.max(a,v)>[10,20,100][L])uit.push([L,a,b,m]);if(m?a%10<b%10:a%10+b%10>10)over++;if(a===1||b===1)een++});
        if(l.length!==8||new Set(l.map(String)).size!==8||een>1||over<[0,3,4][L])uit.push([L,'mix',over,een])}return uit.slice(0,5)}""")
    check('Sommen: a fixed mix, inside the range of the level, with enough sums over ten', not r, str(r))
    for level in (0, 1, 2):
        go(page, 'Sommen', 1, level)
        r = page.evaluate("""()=>{const [a,b,m]=document.querySelector('.stage').rij[0],v=m?a-b:a+b;LOG.length=0;
            [...document.querySelectorAll('.ans')].filter(x=>+x.textContent!==v).slice(0,2).forEach(x=>x.click());
            const c=[...document.querySelectorAll('.rrek circle')],vol=c.filter(x=>x.getAttribute('r')==='8').length;return [document.querySelectorAll('.rrek').length,vol,v,LOG.length,LOG[0]]}""")
        check(f'Sommen level {level}: a counting rack with the right number after a mistake, said once', r[0] == 1 and r[1] == r[2] and r[3] == 1 and r[4].startswith('Bijna!'), str(r))

    # --- Words
    r = page.evaluate("""()=>{const a=[].concat(...LEESW);return [a.length,new Set(a).size,a.filter(w=>!tekening(w)),LEESW.map(l=>l.length)]}""")
    check('at least 50 different words, all with a picture', r[0] >= 50 and r[0] == r[1] and not r[2], str(r))
    r = page.evaluate("['boom','huis','koe','uil','bij','kaas','vis','boek'].map(w=>klanken(w).join('-')).join(' ')")
    check('sounds of two letters stay together', r == 'b-oo-m h-ui-s k-oe ui-l b-ij k-aa-s v-i-s b-oe-k', r)
    r = page.evaluate("""()=>{const l=LEESW[0],fout=[];l.forEach(w=>{LEESW[0]=[w,w,w,w,w];S.lvl=1;S.dif[1]=0;open(GAMES[1].find(g=>g.name==='Woorden'));
        const s=document.querySelectorAll('.slots div').length,k=klanken(w);if(s!==k.length||document.querySelectorAll('.lets button').length<4)fout.push(w);
        k.forEach(t=>[...document.querySelectorAll('.lets button:not(.weg)')].find(b=>b.textContent===t).click());if([...document.querySelectorAll('.slots .v')].map(x=>x.textContent).join('')!==w)fout.push(w)});LEESW[0]=l;return fout}""")
    check('Woorden: every easy word can be laid with sound tiles', not r, str(r))
    go(page, 'Woorden', 1, 1)
    r = page.evaluate("""()=>{const w=LOG[0].split(': ')[1];LOG.length=0;const x=[...document.querySelectorAll('.lets button')].find(b=>b.textContent!==w[0]);x.click();x.click();return [w,LOG]}""")
    check('Woorden: after two mistakes the word is said again', r[1] == [r[0]], str(r))
    for level in (0, 1, 2):
        r = page.evaluate("""d=>{let kort=99,ok=1;const W=new Set();for(let k=0;k<12;k++){S.lvl=1;S.dif[1]=d;open(GAMES[1].find(g=>g.name==='Kruiswoordjes'));kort=Math.min(kort,document.querySelectorAll('.krw button small').length);W.add(api_say());}
            function api_say(){return document.querySelector('.kvraag i').innerHTML}return [kort,W.size]}""", level)
        check(f'Kruiswoordjes level {level}: the puzzle can be made, with changing words', r[0] >= [2, 3, 4][level] and r[1] >= 5, str(r))

    # --- Klokkijken
    r = page.evaluate("""()=>[[3,0],[3,15],[3,20],[3,30],[3,45],[12,30],[15,30],[0,5],[23,45]].map(t=>tijdTekst(...t)).concat(tijdTekst(15,30,'dag'),tijdTekst(9,5,'digi24'),tijdTekst(15,30,'digi'),tijdTekst(23,30,'dag')).join('|')""")
    check('Klokkijken: the words for the time', r == '3 uur|kwart over 3|10 voor half 4|half 4|kwart voor 4|half 1|half 4|5 over 12|kwart voor 12|half 4 ’s middags|09:05|3:30|half 12 ’s avonds', r)
    for level in (0, 1, 2, 3):
        r = page.evaluate("""async L=>{const fout=[],soort={};S.snd=false;for(let k=0;k<60;k++){S.lvl=1;S.dif[1]=0;const G=Object.assign({},GAMES[1].find(g=>g.name==='Klokkijken'),{L:[L,L,L]});open(G);
            const T=[...document.querySelectorAll('.ans')].map(x=>x.textContent);if(T.length!==4||new Set(T).size!==4||document.querySelectorAll('.ans[data-goed]').length!==1)fout.push(T.join())}S.snd=true;return fout}""", level)
        check(f'Klokkijken level {level}: four different answers, one right', not r, str(r[:3]))

    def tot_zet(level, age=1, levels=None):
        """Answers questions until the hands have to be set."""
        go(page, 'Klokkijken', age, level, levels)
        page.evaluate('S.snd=false')
        for _ in range(9):
            if page.locator('.klokk.zet').count():
                page.evaluate('S.snd=true;LOG.length=0')
                return True
            page.evaluate("document.querySelector('.ans[data-goed]').click()")
            page.wait_for_timeout(1250)
        return False

    check('Klokkijken: setting the hands comes in every game', tot_zet(0))

    def sleep(minuten, straal):
        import math
        b = page.locator('.klokk.zet').bounding_box()
        a = math.radians(minuten)
        return b['x'] + b['width'] / 2 + b['width'] / 2 * straal * math.sin(a), b['y'] + b['height'] / 2 - b['width'] / 2 * straal * math.cos(a)

    doel, nu, stap = page.evaluate("document.querySelector('.stage').zet()")
    page.mouse.move(*sleep((nu % 60) * 6, .6)); page.mouse.down(); page.mouse.move(*sleep(90, .6), steps=4); page.mouse.move(*sleep(180, .6), steps=4); page.mouse.up()
    r = page.evaluate("document.querySelector('.stage').zet()[1]")
    check('Klokkijken: dragging the big hand to 6 makes it half past, the hour stays', r == nu + 30, f'{nu} -> {r}')
    uur = ((nu // 60) + 4) % 12
    page.mouse.move(*sleep(r / 2, .35)); page.mouse.down(); page.mouse.move(*sleep((uur + .5) * 30, .35), steps=6); page.mouse.up()
    r = page.evaluate("document.querySelector('.stage').zet()[1]")
    check('Klokkijken: dragging the small hand changes the hour only', r == uur * 60 + 30, f'{uur}:30 -> {r}')
    fout = page.evaluate("""()=>{const st=document.querySelector('.stage'),k=v=>window.dispatchEvent(new KeyboardEvent('keydown',{key:v}));k('ArrowUp');if(st.zet()[0]===st.zet()[1])k('ArrowUp');LOG.length=0;const b=document.querySelector('.center>.big');b.click();const een=document.querySelectorAll('.klokk g').length;b.click();return [een,document.querySelectorAll('.klokk g').length,LOG[0]]}""")
    check('Klokkijken: a hint after a mistake, and the place of the hands after two', fout[0] == 0 and fout[1] == 1 and fout[2].startswith('Bijna! Kijk nog eens naar de'), str(fout))
    r = page.evaluate("""()=>{const st=document.querySelector('.stage'),k=v=>window.dispatchEvent(new KeyboardEvent('keydown',{key:v}));LOG.length=0;for(let i=0;i<24&&st.zet()[0]!==st.zet()[1];i++)k(i===12?'ArrowRight':'ArrowUp');const vol=document.querySelectorAll('.prog .on').length;document.querySelector('.center>.big').click();return [st.zet()[0]===st.zet()[1],LOG]}""")
    check('Klokkijken: the right time is praised with its name', r[0] and r[1] and r[1][-1].startswith('Ja, '), str(r))

    # --- Verschillen
    r = page.evaluate("""()=>{const uit=[];[...LUCHT,...GROND,...SCHEEF].forEach(n=>{if(!tekening(n))uit.push(n)});for(let d=0;d<3;d++)for(let k=0;k<25;k++){S.lvl=1;S.dif[1]=d;open(GAMES[1].find(g=>g.name==='Verschillen'));
        const [a,b]=[...document.querySelectorAll('.twee svg')].map(s=>s.innerHTML);if(a===b)uit.push('same '+d);if(JSON.parse(document.querySelector('.twee').dataset.df).length!==[3,5,7][d])uit.push('n '+d);if(/undefined|NaN/.test(a+b))uit.push('NaN')}return uit.slice(0,5)}""")
    check('Verschillen: drawings exist and the number of differences fits', not r, str(r))
    go(page, 'Verschillen', 1, 2)
    r = page.evaluate("""()=>{const t=document.querySelector('.twee'),df=JSON.parse(t.dataset.df),v=t.querySelector('svg'),m=v.getScreenCTM();LOG.length=0;df.slice(0,6).forEach(p=>v.dispatchEvent(new PointerEvent('pointerdown',{clientX:p[0]*m.a+m.e,clientY:p[1]*m.d+m.f,bubbles:true})));return [document.querySelector('.hint').textContent,LOG]}""")
    check('Verschillen: every difference can be tapped, and the last one is announced', r == ['Verschillen: 6/7', ['Nog één!']], str(r))

    # --- Letterdoolhof
    go(page, 'Letterdoolhof', 1, 1)
    r = page.evaluate("""()=>{const a=LOG.slice();LOG.length=0;document.querySelector('.herh').click();return [a,LOG,document.querySelector('.hint').textContent.trim(),document.querySelectorAll('.ldpl svg').length]}""")
    woord = re.search(r'het woord (\w+)\.', r[0][-1]) if r[0] else None
    check('Letterdoolhof: the first word is heard and the button repeats it', bool(woord) and len(r[0]) == 1 and r[1] == [f'Pak de letters van het woord {woord.group(1)}.'], str(r))
    check('Letterdoolhof: a picture in place of the written word', r[3] == 1 and not r[2].replace('\xa0', ''), str(r))
    page.evaluate("S.naam='Noor';S.namen=['Noor']")
    go(page, 'Letterdoolhof', 1, 0)
    r = page.evaluate("[LOG[0],document.querySelector('.hint').textContent.replace(/\\u00a0/g,''),document.querySelectorAll('.ldl').length]")
    check('Letterdoolhof: the own name has its capital', 'je eigen naam: Noor.' in r[0] and r[1:] == ['N', 4], str(r))
    page.evaluate("S.naam='';S.namen=[]")
    r = page.evaluate("""()=>{const uit=[];for(let L=0;L<6;L++)for(let k=0;k<15;k++){S.lvl=1;S.dif[1]=0;open(Object.assign({},MEER[1].find(g=>g.name==='Letterdoolhof'),{L:[L,L,L]}));if(/undefined/.test(document.querySelector('.hint').innerHTML))uit.push(L)}return uit}""")
    check('Letterdoolhof: every word has a picture or a description', not r, str(r))

    # --- Kaartjes
    for age, decks in ((1, ['Plaatje en woord', 'Sommen', 'Tegenstellingen', 'Engels']), (2, ['Tafels', 'Hoofdsteden', 'Tegenstellingen', 'Engels'])):
        for k, deck in enumerate(decks):
            go(page, 'Kaartjes', age, 2, wait=60)
            r = page.evaluate("""k=>{const b=document.querySelectorAll('.keuze .ans')[k],n=b.textContent,m=LOG[0];LOG.length=0;b.click();const v=LOG.slice();LOG.length=0;document.querySelector('.herh').click();const h=LOG.slice();LOG.length=0;document.querySelector('.flits').click();return [n,m,v,h,LOG,document.querySelector('.flits b').textContent,/undefined/.test(document.querySelector('.flits').innerHTML)]}""", k)
            ok = r[0] == deck and r[1].endswith('Welke kaartjes kies je?') and len(r[2]) == 1 and r[2] == r[3] and r[2][0].endswith('?') and not r[6] and (r[4] == [r[5]] or deck == 'Engels')
            check(f'Kaartjes, {deck} (age {age}): the voice asks the question and says the answer', ok, str(r))

    # --- Boter-kaas-en-eieren
    go(page, 'Boter-kaas-en-eieren', 1, 2)
    r = page.evaluate("""()=>{const K=i=>document.querySelectorAll('.bke button')[i];const uitleg=document.querySelector('.keuze .tip').textContent;document.querySelectorAll('.keuze .ans')[1].click();[0,4,1,3,5,2].forEach(i=>K(i).click());const oud=K(0).className;K(7).click();return [uitleg,oud,K(0).innerHTML,[...document.querySelectorAll('.bke button')].filter(x=>x.innerHTML).length,LOG[0]]}""")
    check('Boter-kaas: with Drie en weg the oldest mark fades and goes', 'oud' in r[1] and r[2] == '' and r[3] == 6 and 'vierde' in r[0] and r[4].startswith('Drie en weg'), str(r))
    # A child that takes a winning place and stops the other must be able to win on Moeilijk
    r = page.evaluate("""()=>{const LN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],w=(r,p)=>LN.some(l=>l.every(i=>r[p].includes(i))),na=(r,p,i)=>{const n=[0,r[1].slice(),r[2].slice()];n[p].push(i);if(n[p].length>3)n[p].shift();return n},denk=document.querySelector('.stage').denk;
        let win=0,gelijk=0;const N=300;for(let k=0;k<N;k++){let r=[0,[],[]],p=1+k%2,n=0;while(n++<60){const v=shuf(range(9).filter(i=>!r[1].includes(i)&&!r[2].includes(i)));let i;if(p===2)i=denk(r);else{i=v.find(q=>w(na(r,1,q),1));if(i===undefined)i=v.find(q=>{const s=na(r,1,q);return !range(9).some(z=>!s[1].includes(z)&&!s[2].includes(z)&&w(na(s,2,z),2))});if(i===undefined)i=v[0]}r=na(r,p,i);if(w(r,p)){if(p===1)win++;break}p=3-p}if(n>60)gelijk++}return [win/N,gelijk/N]}""")
    check('Boter-kaas: Moeilijk can be won, and draws are rare', .3 < r[0] < .9 and r[1] < .1, str(r))

    # --- Mancala, Bessenveld, Zing na, Doolhof
    go(page, 'Mancala', 1, 0)
    page.locator('.keuze .ans').first.click()
    check('Mancala: each pot shows whose it is', page.locator('.manc .pot u svg').count() == 2)
    for age, goal in ((1, '5'), (3, '11')):
        go(page, 'Bessenveld', age, 0)
        page.evaluate("LOG.length=0;document.querySelectorAll('.keuze .ans')[1].click()")
        check(f'Bessenveld: {goal} points at age {age}', f'eerst {goal} punten' in page.evaluate('LOG[0]'), str(page.evaluate('LOG')))
    for level, n, goal in ((5, 3, 3), (0, 4, 4), (6, 4, 5), (3, 5, 10)):
        go(page, 'Zing na', 1, 0, [level] * 3, 60)
        r = page.evaluate("""()=>new Promise(ja=>setTimeout(()=>ja([document.querySelectorAll('.choir button').length,document.querySelectorAll('.prog i').length]),2700))""")
        check(f'Zing na: {n} singers and {goal} notes', r == [n, goal], str(r))
    r = page.evaluate("""()=>{const uit=[];['Doolhof','Zing na','Klokkijken','Boter-kaas-en-eieren'].forEach(n=>UITLEG[n][2].forEach((t,i)=>{const G=Object.assign({},[].concat(...GAMES,...MEER).find(g=>g.name===n),{L:[i,i,i]});if(NIV(G)[0]!==t)uit.push(n+i);G.color='#2d7d9c';S.lvl=1;S.dif[1]=0;open(G)}));return uit}""")
    check('games that are ready for more ages open on every level, each with its own description', not r and not page.errors, str(r) + str(page.errors))

    # --- Doolhof with keys and gates
    r = page.evaluate("""()=>{const uit=[],K=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'];for(let L=0;L<6;L++)for(let k=0;k<15;k++){S.lvl=1;S.dif[1]=0;open(Object.assign({},GAMES[1].find(g=>g.name==='Doolhof'),{L:[L,L,L]}));
        const st=document.querySelector('.stage');if(st.pt.length!==[0,1,2,3,3,1][L])uit.push(L+' gates '+st.pt.length);let n=0;while(st.pt.some(o=>!o.had)&&n++<9)st.weg().forEach(i=>window.dispatchEvent(new KeyboardEvent('keydown',{key:K[i]})));st.weg().forEach(i=>window.dispatchEvent(new KeyboardEvent('keydown',{key:K[i]})));if(st.pt.some(o=>!o.open)||st.weg().length)uit.push(L+' no way home')}return uit}""")
    check('Doolhof: every key can be reached before its gate, and then the way home is free', not r, str(r))
    go(page, 'Doolhof', 1, 1)
    r = page.evaluate("""()=>{const st=document.querySelector('.stage'),K=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'],s0=LOG[0];LOG.length=0;const had=st.pt[0];had.had=true;const route=st.weg();had.had=false;route.forEach(i=>window.dispatchEvent(new KeyboardEvent('keydown',{key:K[i]})));return [s0,LOG,had.open]}""")
    check('Doolhof: a gate without its key stays shut and says why', 'sleutel' in r[0] and len(r[1]) >= 1 and r[1][0].startswith('Dit poortje') and not r[2], str(r))
    go(page, 'Donker doolhof', 4, 0)
    check('Donker doolhof has no gates', page.evaluate("document.querySelector('.stage').pt.length") == 0)
    # --- Notenrace with a shopping list
    for level in (0, 1, 2):
        r = page.evaluate("""d=>{const uit=[];for(let k=0;k<40;k++){S.lvl=1;S.dif[1]=d;open(GAMES[1].find(g=>g.name==='Notenrace'));const s=document.querySelector('.stage').kijk(),rij={};s.it.forEach(i=>{const t=i.d.toFixed(3);(rij[t]=rij[t]||[]).push(i)});
            Object.keys(rij).sort((a,b)=>a-b).forEach(t=>{const i=rij[t].find(i=>!i.b&&s.nodigNu(i.k));if(i)s.nodigNu(i.k).n++});if(s.lijst.length!==(d?3:2)||s.lijst.some(o=>o.n<o.nodig))uit.push(s.lijst.map(o=>o.n+'/'+o.nodig).join())}return uit}""", level)
        check(f'Notenrace level {level}: the list can always be filled', not r, str(r[:3]))
    go(page, 'Nachtrace', 3, 0)
    check('Nachtrace keeps its berries', page.evaluate("document.querySelector('.hint').textContent") == 'Bessen: 0')

    # --- Two children on one tablet: the end screen says who won, and it is always one star
    SNEL = "(()=>{const D=Date.now,n=D(),s=window.setTimeout.bind(window);window.ECHT=s;Date.now=()=>n+(D()-n)*20;window.setTimeout=(f,ms)=>s(f,(ms||0)/20)})()"
    page = start(saved={'naam': 'Noor', 'namen': ['Noor']})
    page.evaluate(SNEL)
    SPEEL = """([knop,wit])=>new Promise(ja=>{const st=document.querySelector('.stage'),beurt=new Set(),fout=[],voor=S.ster[1];let n=0;document.querySelectorAll('.keuze .ans')[knop].click();
        const t=()=>{const w=document.querySelector('.win');if(w||n++>3000)return ja({kop:w&&w.querySelector('h2').textContent,ster:S.ster[1]-voor,beurt:[...beurt].sort().join(),fout,stand:st.querySelector('.hint').textContent,moeilijker:/Moeilijker/.test(st.textContent)});
        const h=st.querySelector('.hint').textContent;if(st.kan){const k=st.kan();if(k.length){if(knop){const r=/^Rood/.test(h);beurt.add(r?'Rood':'Groen');if(k.some(i=>r?i>5:i<7))fout.push(k)}st.querySelector('.manc .k'+k[k.length-1]).click()}}
        else if(st.kijk){st.kijk().b.y=wit?-.4:1.4}else{const o=[0,3,1,4,2][n-2];if(o!==undefined)document.querySelectorAll('.bke button')[o].click()}ECHT(t,30)};ECHT(t,30)})"""
    go(page, 'Mancala', 1, 1)
    r = page.evaluate(SPEEL, [1, True])
    check('Mancala for two: red and green both get turns, one star, and the end screen says who won', r['beurt'] == 'Groen,Rood' and not r['fout'] and r['ster'] == 1 and r['kop'] in ('Rood wint!', 'Groen wint!', 'Gelijkspel!') and not r['moeilijker'], str(r))
    go(page, 'Mancala', 1, 2)
    r = page.evaluate(SPEEL, [0, True])
    a, b = map(int, re.findall(r'\d+', r['stand']))
    check('Mancala against the Wiebel: a lost game says that the Wiebel wins', r['ster'] == (3 if a > b else 2 if a == b else 0) and (a >= b or r['kop'].startswith('Deze keer wint de Wiebel')) and 'Rood' not in r['kop'], str(r))
    go(page, 'Boter-kaas-en-eieren', 1, 0)
    r = page.evaluate(SPEEL, [1, True])
    check('Boter-kaas for two: one star and the winner', r['ster'] == 1 and r['kop'] == 'Kruisje wint!', str(r))
    for wit, kop in ((True, 'Rood wint!'), (False, 'Groen wint!')):
        go(page, 'Bessenveld', 1, 0)
        r = page.evaluate(SPEEL, [2, wit])
        check(f'Bessenveld for two: one star, {kop}', r['ster'] == 1 and r['kop'] == kop, str(r))
    check('no errors with two players', not page.errors, str(page.errors))

    # --- Layout on small screens
    for w, h in ((390, 760), (740, 360), (1180, 800)):
        page = start(w, h)
        for name, level in (('Woorden', 0), ('Woorden', 2), ('Klokkijken', 2), ('Sommen', 2), ('Mancala', 0), ('Boter-kaas-en-eieren', 2)):
            go(page, name, 1, level, wait=120)
            if name == 'Mancala':
                page.locator('.keuze .ans').last.click()
            if name == 'Sommen':
                page.evaluate("(()=>{const [a,b,m]=document.querySelector('.stage').rij[0];[...document.querySelectorAll('.ans')].find(x=>+x.textContent!==(m?a-b:a+b)).click()})()")
            r = page.evaluate("""()=>{const s=document.querySelector('.stage').getBoundingClientRect();return [...document.querySelectorAll('.stage button,.stage .rrek,.stage .klokk,.stage .slots div')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.left<s.left-1||b.right>s.right+1||b.top<s.top-1||b.bottom>s.bottom+1)}).length}""")
            check(f'{name} {level} fits on {w}x{h}', r == 0, str(r))
        check(f'no errors on {w}x{h}', not page.errors, str(page.errors))
    browser.close()

print(f'{len(bad)} failed' if bad else 'All fine')
sys.exit(bool(bad))
