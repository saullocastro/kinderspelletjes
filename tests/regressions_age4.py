"""Checks of the games for looking, listening and thinking (4-5 years and up). Usage: python3 tests/regressions_age4.py"""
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


# A fixed series instead of Math.random, and a list of everything that is said (T) or sounded
VAST = """s=>{let a=s;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}"""
OOR = """()=>{window.T=[];const z=zeg,l=lang;zeg=t=>{T.push({zeg:t,om:performance.now()});z(t);window.TOT=MZzacht};lang=f=>{T.push({geluid:1,om:performance.now(),stem:Date.now()<MZzacht-60});l(f)}}"""

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1180, h=800, saved=None):
        page = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL', color_scheme='light').new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        if saved is not None:
            page.add_init_script(f"localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(saved))})")
        page.goto(URL)
        page.evaluate(VAST, 7)
        page.evaluate(OOR)
        return page

    def go(page, name, age, d=0, levels=None, wait=350):
        """levels: play these levels instead of the ones in the list of the age group."""
        page.evaluate('([n,a,d,L])=>{T.length=0;delete S.bew;S.lvl=a;const g=alleSpellen(a).find(g=>g.name===n);open(L?Object.assign({},g,{L}):g,g.vrij?undefined:d)}', [name, age, d, levels])
        page.wait_for_timeout(wait)

    page = start()
    said = lambda: page.evaluate('T.filter(x=>x.zeg).map(x=>x.zeg)')

    # The brown board of Vier bessen stays with Vier bessen
    bg = "s=>getComputedStyle(document.querySelector(s)).backgroundColor"
    for name, age in (('Schaduw', 0), ('Wie hoor je?', 0), ('Wie hoor je?', 1)):
        go(page, name, age, 1)
        check(f'{name} ({age}): no brown bar behind the answers', page.evaluate(bg, '.ansr.vier') == 'rgba(0, 0, 0, 0)')
    go(page, 'Vier bessen', 3, wait=600)
    page.locator('.keuze .ans[data-k=wiebel]').click()
    page.wait_for_timeout(100)
    check('Vier bessen keeps its brown board', page.evaluate(bg, '.bord.vier') == 'rgb(138, 90, 53)')

    # Every sound can be heard on a small loudspeaker: enough of it lies above 300 Hz
    hard = page.evaluate("""async()=>{const o={},s=S.snd,a0=ac,m=S.muz;S.snd=true;S.muz=false;for(const k of KN){ac=new OfflineAudioContext(1,88200,44100);RUIS=null;BUS=null;KLANK[k][0]();
        const h=ac.destination,b=await ac.startRendering(),q=new OfflineAudioContext(1,88200,44100),n=q.createBufferSource();n.buffer=b;let v=n;for(let i=0;i<2;i++){const f=q.createBiquadFilter();f.type='highpass';f.frequency.value=350;v.connect(f);v=f}v.connect(q.destination);n.start();
        const d=(await q.startRendering()).getChannelData(0);let e=0,p=0;d.forEach(x=>{e+=x*x});b.getChannelData(0).forEach(x=>{p=Math.max(p,Math.abs(x))});o[k]=[Math.sqrt(e/d.length),p]}ac=a0;RUIS=null;S.snd=s;S.muz=m;return o}""")
    zacht = {k: v for k, v in hard.items() if v[0] < .008 or v[1] > 1}
    check('every sound is loud enough on a small loudspeaker, and none is distorted', not zacht and hard['hart'][0] > .02, str(zacht or hard['hart']))

    # Wie hoor je?: first the instruction, then the sound
    go(page, 'Wie hoor je?', 0, 0, wait=300)
    page.wait_for_function('T.some(x=>x.geluid)', timeout=9000)
    t = page.evaluate('[T.find(x=>x.zeg).om,T.find(x=>x.geluid)]')
    check('Wie hoor je?: the first sound waits for the instruction', t[1]['om'] - t[0] > 3000 and not t[1]['stem'], str(t))
    page.evaluate("T.length=0;document.querySelector('.ans:not([data-goed])').click()")
    page.wait_for_function('T.some(x=>x.geluid)', timeout=9000)
    t = page.evaluate('T')
    check('Wie hoor je?: a wrong answer gets a hint and the sound again', 'Luister nog eens' in t[0].get('zeg', '') and not t[-1]['stem'], str(t))
    go(page, 'Wie hoor je?', 0)
    page.evaluate("document.querySelector('.hoor').click()")
    page.wait_for_timeout(4500)
    check('Wie hoor je?: who taps the button does not hear the sound twice', page.evaluate('T.filter(x=>x.geluid).length') == 1)

    go(page, 'Geluidenmemory', 0)
    page.evaluate("()=>{const c=document.querySelector('.krt');c.click();c.click()}")
    check('Geluidenmemory: the open card can be heard again', page.evaluate("T.filter(x=>x.geluid).length") == 2 and page.locator('.speelt').count() == 1)
    page.evaluate("()=>{const c=[...document.querySelectorAll('.krt')];c.find(x=>x!==c[0]&&x.dataset.s===c[0].dataset.s).click()}")
    page.wait_for_timeout(1800)
    check('Geluidenmemory: the pair is found after listening twice', page.locator('.krt.goed').count() == 2)

    # Krasplaat: the layer is as large as the picture
    for w, h in ((1180, 800), (390, 760), (740, 360)):
        page.set_viewport_size({'width': w, 'height': h})
        for soort in range(3):
            go(page, 'Krasplaat', 0)
            page.locator('.keuze .ans').nth(soort).click()
            page.wait_for_timeout(350)
            m = page.evaluate("()=>{const r=e=>{const b=document.querySelector(e).getBoundingClientRect();return[b.left,b.top,b.width,b.height]},k=r('.kras'),c=r('.kras canvas'),o=r('.onder .big');return{k,c,vrij:o[0]>=k[0]+k[2]||o[1]>=k[1]+k[3],in:k[0]>=0&&k[0]+k[2]<=innerWidth&&k[1]+k[3]<=innerHeight}}")
            check(f'Krasplaat {w}x{h}, kind {soort}: the layer fits the picture', abs(m['c'][2] / m['c'][3] - 1.5) < .02 and all(abs(a - b) < 2 for a, b in zip(m['k'], m['c'])) and m['vrij'] and m['in'], str(m))
    page.set_viewport_size({'width': 1180, 'height': 800})
    go(page, 'Krasplaat', 0)
    page.locator('.keuze .ans').nth(1).click()
    page.wait_for_timeout(400)
    b = page.locator('.kras').bounding_box()
    page.mouse.move(b['x'] + 5, b['y'] + 5)
    page.mouse.down()
    for k in range(14):
        page.mouse.move(b['x'] + (5 if k % 2 else b['width'] - 5), b['y'] + b['height'] * (k + .5) / 14, steps=6)
    page.mouse.up()
    check('Krasplaat: the voice names what was hidden', page.evaluate("PLAAT.includes(T[T.length-1].zeg)&&app.querySelector('.stage').open2()"), str(said()))

    # Pijlenpad: boards that need every direction, with berries on the way
    r = page.evaluate("""()=>{const o=[];const G=GAMES[0].find(g=>g.name==='Pijlenpad');for(let l=0;l<4;l++){const c={n:0,min:99,max:0,start:new Set(),richt:9,ms:0};for(let i=0;i<40;i++){const t=performance.now();open(Object.assign({},G,{L:[l,l,l]}),0);c.ms=Math.max(c.ms,performance.now()-t);const s=app.querySelector('.stage'),k=s.kort();c.min=Math.min(c.min,k.length);c.max=Math.max(c.max,k.length);c.richt=Math.min(c.richt,s.nodig().length);k.forEach(d=>c.start.add(d))}o.push([c.min,c.max,c.richt,c.start.size,Math.round(c.ms)])}return o}""")
    check('Pijlenpad: the route grows with the level and all four arrows are used', [x[2] for x in r] == [1, 2, 3, 4] and all(x[3] == 4 for x in r) and r[0][1] <= 4 and r[3][1] <= 14, str(r))
    check('Pijlenpad: a new board is made quickly', max(x[4] for x in r) < 400, str(r))

    def leg(route):
        page.evaluate("k=>{k.forEach(d=>document.querySelector(`.pknop [data-d='${d}']`).click());T.length=0;document.querySelector('.pknop .big').click()}", route)

    for l in (0, 3):
        go(page, 'Pijlenpad', 0, 0, [l] * 3)
        nodig = set()
        for q in range(4):
            page.wait_for_function("document.querySelector('.stage').kort()&&!document.querySelector('.route button')&&document.querySelectorAll('.prog .on').length===%d" % q, timeout=20_000)
            nodig |= set(page.evaluate("document.querySelector('.stage').nodig()"))
            leg(page.evaluate("document.querySelector('.stage').kort()"))
        page.wait_for_selector('.win', timeout=20_000)
        check(f'Pijlenpad level {l}: left, right, up and down are each really needed in one game', nodig == {0, 1, 2, 3}, str(nodig))
    go(page, 'Pijlenpad', 0, 0, [1] * 3)
    leg([1] * 8)
    page.wait_for_selector('.route .mis')
    check('Pijlenpad: after a bump the wrong arrow is marked and the voice explains', 'kan de Wiebel niet lopen' in said()[-1] and page.locator('.route button').count() == 8, str(said()))
    page.evaluate("document.querySelector('.route .mis').click()")
    check('Pijlenpad: a marked arrow can be taken away', page.locator('.route button').count() == 7 and page.locator('.route .mis').count() == 0)
    # one arrow only
    r = page.evaluate("""async()=>{const G=GAMES[0].find(g=>g.name==='Pijlenpad'),wacht=ms=>new Promise(j=>setTimeout(j,ms));open(Object.assign({},G,{L:[1,1,1]}),0);const k=app.querySelector('.stage').kort(),B=d=>document.querySelector(`.pknop [data-d='${d}']`).click();B(k[0]);T.length=0;document.querySelector('.pknop .big').click();await wacht(1600);return T.map(x=>x.zeg)}""")
    check('Pijlenpad: who forgets a berry or stops early hears what to do', len(r) == 1 and ('bes' in r[0] or 'nog een pijl' in r[0]), str(r))

    # Tellen: never 0, counting aloud, the answer is said
    r = page.evaluate("()=>{const G=GAMES[0].find(g=>g.name==='Tellen');let nul=0,vier=1;for(let d=0;d<3;d++)for(let i=0;i<60;i++){open(G,d);const a=[...document.querySelectorAll('.ans')].map(x=>+x.textContent);if(a.includes(0))nul++;if(new Set(a).size!==4)vier=0}return[nul,vier]}")
    check('Tellen: 0 is never offered, and there are always four answers', r == [0, 1], str(r))
    go(page, 'Tellen', 0, 1)
    n = page.locator('.tel i').count()
    page.evaluate("T.length=0")
    for i in reversed(range(n)):
        page.locator('.tel i').nth(i).click()
    page.locator('.tel i').nth(0).click()
    check('Tellen: tapping the pictures counts aloud, each picture once', said() == [str(i + 1) for i in range(n)] + [str(n)] and page.locator('.tel u').count() == n, str(said()))
    page.evaluate("n=>{T.length=0;[...document.querySelectorAll('.ans')].find(b=>+b.textContent!==n).click()}", n)
    check('Tellen: a wrong answer gets a hint', 'tellen we samen' in said()[0], str(said()))
    page.evaluate("n=>{T.length=0;[...document.querySelectorAll('.ans')].find(b=>+b.textContent===n).click()}", n)
    check('Tellen: the right answer is said', said() == [str(n)], str(said()))

    # The second list of pictures
    r = page.evaluate("()=>[PLAAT.length,PLAAT.filter(k=>!tekening(k)),PLAAT.length===new Set(PLAAT).size,STICK.length,LIJKT.map(l=>[l.length>=6,l.every(k=>PLAAT.includes(k))]),SAMEN.every(s=>PLAAT.includes(s[0])&&PLAAT.includes(s[1])&&s[2]),new Set([].concat(...SAMEN.map(s=>s.slice(0,2)))).size===SAMEN.length*2]")
    check('the picture list is complete, without doubles, and the first stickers stay the same', r[0] > 70 and not r[1] and r[2] and r[3] == 22 and all(all(x) for x in r[4]) and r[5] and r[6], str(r))
    go(page, 'Memory', 0, 0, [0, 1, 2])
    a = page.locator('.card').count()
    go(page, 'Memory', 1 if page.evaluate("alleSpellen(1).some(g=>g.name==='Memory')") else 0, 2, [2, 3, 4])
    check('Memory: ready for 3 to 6 and for 6 to 10 pairs', a == 6 and page.locator('.card').count() == 20)

    # Schaduw on Moeilijk: look-alikes, never the same picture twice
    r = page.evaluate("""async()=>{const G=GAMES[0].find(g=>g.name==='Schaduw'),w=ms=>new Promise(j=>setTimeout(j,ms));open(G,2);const g=[];for(let i=0;i<6;i++){for(let k=0;k<40&&(!document.querySelector('.ans[data-goed]')||document.querySelector('.ans.yes'));k++)await w(100);T.length=0;document.querySelector('.ans[data-goed]').click();g.push(T[0].zeg)}return g}""")
    check('Schaduw: six different pictures, and the voice names them', len(set(r)) == 6 and page.evaluate('r=>r.every(k=>PLAAT.includes(k))', r), str(r))

    # Opruimen on Moeilijk: the rule changes halfway
    go(page, 'Opruimen', 0, 2)
    kinds = []
    for i in range(12):
        if i == 6:
            check('Opruimen: halfway the voice tells the new rule', any('dezelfde vormen' in s for s in said()), str(said()))
        page.wait_for_function("document.querySelector('.ding').firstChild&&!document.querySelector('.mand.blij')")
        kinds.append(page.evaluate("()=>{const d=document.querySelector('.ding'),k=d.dataset.k;[...document.querySelectorAll('.mand')].find(b=>b.dataset.k===k).click();return k[0]}"))
        page.wait_for_timeout(480)
    page.wait_for_selector('.win')
    check('Opruimen: six times by colour, six times by shape', kinds == ['#'] * 6 + ['v'] * 6 and page.locator('.win .st i:not(.nt)').count() == 3, str(kinds))

    # Bubbels: a colour, and a colour with a shape
    for l, zin in ((1, 'bubbels'), (5, 'sterren|vierkanten|driehoeken|harten')):
        go(page, 'Bubbels', 0, 2, [l] * 3)
        check(f'Bubbels level {l}: the voice says what to pop', page.evaluate("z=>new RegExp('^Prik alleen de \\\\w+ ('+z+')!$').test(T[0].zeg.replace(/^.*! (?=Prik)/,''))", zin), str(said()))

    # Wat hoort bij elkaar?: real pairs
    go(page, 'Wat hoort bij elkaar?', 0, 1)
    page.evaluate("()=>{T.length=0;const c=[...document.querySelectorAll('.krt')];c[0].click();c.find(x=>x!==c[0]&&x.dataset.i===c[0].dataset.i).click()}")
    check('Wat hoort bij elkaar?: a pair gets a sentence', page.evaluate('SAMEN.some(s=>s[2]===T[T.length-1].zeg)') and page.locator('.krt.goed').count() == 2, str(said()))
    r = page.evaluate("()=>{const G=MEER[0].find(g=>g.name==='Wat hoort bij elkaar?');let f=0;S.snd=false;/* with sound on it takes turns with pairs of pictures (3.15) */for(let i=0;i<60;i++){open(G,2);const l=[...document.querySelectorAll('.krt b')].map(b=>b.textContent);if(l.length!==6||new Set(l).size!==6||l.includes('c'))f++}S.snd=true;return f}")
    check('Wat hoort bij elkaar?: six different first letters, without confusing ones', r == 0, str(r))
    for w, h in ((1180, 800), (390, 760)):
        page.set_viewport_size({'width': w, 'height': h})
        r = page.evaluate("()=>{const G=MEER[3].find(g=>g.name==='Wat hoort bij elkaar?'),f=new Set();S.lvl=3;for(let d=0;d<3;d++)for(let i=0;i<12;i++){open(G,d);document.querySelectorAll('.krt b').forEach(b=>{const r=b.getBoundingClientRect(),k=b.parentNode.getBoundingClientRect();if(r.left<k.left+4||r.right>k.right-4)f.add(b.textContent)})}return[...f]}")
        check(f'Wat hoort bij elkaar? {w}x{h}: every word fits on its card', not r, str(r))
    page.set_viewport_size({'width': 1180, 'height': 800})

    # Pictures on the buttons
    for name, tekst in (('Memory', 'Start'), ('Wat is er anders?', 'Start'), ('Pijlenpad', 'Start!')):
        go(page, name, 0)
        k = page.locator('.stage .big').last
        check(f'{name}: the button has a picture', k.locator('.kic svg').count() == 1 and k.text_content() == tekst)
    go(page, 'Wat is er anders?', 0)
    page.locator('.stage .big').click()
    page.wait_for_function("document.querySelector('.stage').nieuw>=0")
    page.evaluate("()=>{T.length=0;const s=document.querySelector('.stage');document.querySelectorAll('.krt')[(s.nieuw+1)%4].click()}")
    check('Wat is er anders?: Spiek has a picture, a wrong tap gets a hint', page.locator('.stage .big').text_content() == 'Spiek' and page.locator('.stage .big svg').count() == 1 and 'was er al' in said()[0], str(said()))

    # New scenes: every one can be drawn, never the same kind twice in a row, and equal pieces may change places
    r = page.evaluate("""()=>{let v=null,dub=0,fout=0;for(let i=0;i<120;i++){const p=plaat();if(PLVORIG===v)dub++;v=PLVORIG;const d=new DOMParser().parseFromString(svg(p,600,400),'image/svg+xml');if(d.querySelector('parsererror')||/undefined|NaN/.test(p))fout++}return[dub,fout]}""")
    check('new pictures for the puzzles', r == [0, 0], str(r))
    r = page.evaluate("""()=>new Promise(j=>gelijk(svg(R(0,0,300,400,'#ff0000')+R(300,0,300,400,'#0000ff')+C(75,100,20,'#fff'),600,400),4,2,j))""")
    check('equal pieces are recognised, different ones are not', r == [0, 1, 2, 2, 1, 1, 2, 2], str(r))
    go(page, 'Vissenvijver', 0)
    page.locator('.keuze .ans').first.click()
    page.wait_for_timeout(300)

    check('no page errors', not page.errors, str(page.errors[:3]))
    page.context.close()

if bad:
    sys.exit(f'\n{len(bad)} problems: ' + '; '.join(bad))
print('All checks of these games pass.')
