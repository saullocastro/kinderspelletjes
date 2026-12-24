"""Checks that bugs found earlier stay fixed. Usage: python3 tests/regressions.py"""
import json
import pathlib
import re
import sys
import xml.etree.ElementTree as ET

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'release/Wiebelwoud.html').as_uri()
bad = []


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else extra, flush=True)
    if not ok:
        bad.append(name)


# Returns how many sample points of an element can really be tapped, as a fraction
REACH = """e=>{const r=e.getBoundingClientRect();let n=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++){const t=document.elementFromPoint(r.left+r.width*(i+.5)/5,r.top+r.height*(j+.5)/5);if(t&&(t===e||e.contains(t)))n++}return n/25}"""

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1280, h=800, saved=None, scheme='light'):
        context = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, color_scheme=scheme)
        page = context.new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        if saved is not None:
            page.add_init_script(f"localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(saved))})")
        page.goto(URL)
        return page

    def go(page, name, age, level=2, wait=350):
        page.evaluate('([n,a,d])=>{S.lvl=a;S.dif[a]=d;const g=GAMES[a].concat(MEER[a]).find(g=>g.name===n);if(g.dif0)S.gd[n+"|"+a]=d;open(g)}', [name, age, level])
        page.wait_for_timeout(wait)

    for saved in ({'me': None}, {'me': {}}, {'me': {'hat': 'kroon'}}, {'me': {'k': 9, 'hat': 'constructor'}}, {'lvl': 1.5}, {'lvl': 'x'}, {'dif': [9] * 5}, {'dif': [None] * 5}, {'ster': [1, 2], 'lvl': 4}, {'dt': {'0:Tellen': 99}, 'eigen': 5, 'dagen': 3}, {'lvl': 3, 'stars': 21}):
        page = start(saved=saved)
        page.evaluate('open(GAMES[0][1])')
        stars = page.evaluate('S.ster')
        check(f'saved data {json.dumps(saved)[:50]}', not page.errors and page.locator('.ans').count() == 4 and len(stars) == 5 and all(isinstance(s, int) for s in stars), str(page.errors))
        page.context.close()

    for w, h in ((1280, 800), (960, 540), (800, 1280), (390, 760)):
        page = start(w, h)
        for name, age in (('Wiebelpad', 2), ('Tekenwiebel', 3), ('Bessenrobot', 4)):
            go(page, name, age)
            page.evaluate("hulp(GAMES[S.lvl].find(g=>g.name===document.querySelector('.bar h1').textContent),()=>{})")
            check(f'{name} {w}x{h}: buttons in explanation', all(page.locator('.hulp .big').nth(i).evaluate(REACH) > .9 for i in range(2)))
            page.locator('.hulp .big').nth(1).click()
            page.evaluate('document.querySelector(".stage").los()')
            for _ in range(60):
                page.wait_for_timeout(500)
                if page.locator('.win').count():
                    break
                page.evaluate('document.querySelector(".stage").los()')
            page.wait_for_timeout(400)
            n = page.locator('.win .big').count()
            check(f'{name} {w}x{h}: buttons after winning', all(page.locator('.win .big').nth(i).evaluate(REACH) > .9 for i in range(n)))
        for name, age, cells in (('Japanse puzzel', 4, '.jap button'), ('Schaken', 3, '.schaak button'), ('Springstenen', 2, '.spring button'), ('Bijenveld', 3, '.bijen button')):
            go(page, name, age)
            low = page.locator(cells).evaluate_all(f'l=>Math.min(...l.slice(-5).map({REACH}))')
            check(f'{name} {w}x{h}: bottom row reacts', low > .9, str(low))
        page.context.close()

    page = start(960, 540)
    for name, age, least in (('Kruiswoord', 3, 30), ('Kruiswoordjes', 1, 34)):
        small = 999
        for _ in range(12):
            go(page, name, age, 2, 20)
            small = min(small, page.locator('.krw button').first.bounding_box()['width'])
        check(f'{name} 960x540: cells are large enough', small >= least, f'{small} px')
    page.context.close()

    page = start()
    for name, age in (('Hongerige rups', 2), ('Letterregen', 0), ('Wiebelsprong', 2), ('Notenrace', 1)):
        go(page, name, age, 2, 1500)
        page.evaluate("hulp(GAMES[S.lvl].concat(MEER[S.lvl]).find(g=>g.name===document.querySelector('.bar h1').textContent),()=>{})")
        see = "JSON.stringify((document.querySelector('.stage').kijk||(()=>0))())"
        page.wait_for_timeout(200)
        before = page.evaluate(see)
        page.wait_for_timeout(1500)
        check(f'{name}: waits behind the explanation', before == page.evaluate(see))
        page.locator('.hulp .big').nth(1).click()
        page.wait_for_timeout(2600)
        if before != '0':
            check(f'{name}: continues afterwards', before != page.evaluate(see))
    page.context.close()

    page = start()
    page.evaluate('open(GAMES[0][1])')
    page.wait_for_timeout(400)
    b = page.locator('.rb').first.bounding_box()
    for _ in range(2):
        page.touchscreen.tap(b['x'] + 20, b['y'] + 20)
    page.wait_for_timeout(200)
    check('double tap on the home button', page.locator('.home').count() == 1)

    go(page, 'Krasplaat', 0)
    page.locator('.keuze .ans').first.click()
    page.wait_for_timeout(400)
    b = page.locator('.kras').bounding_box()
    page.mouse.move(b['x'] + 10, b['y'] + b['height'] / 2)
    page.mouse.down()
    page.mouse.move(b['x'] + b['width'] - 10, b['y'] + b['height'] / 2, steps=20)
    page.mouse.up()
    clear = "(()=>{const c=document.querySelector('.kras canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]<9)n++;return n/(d.length/4)})()"
    before = page.evaluate(clear)
    page.set_viewport_size({'width': 800, 'height': 1280})
    page.wait_for_timeout(300)
    check('Krasplaat: turning the tablet keeps the result', before > .08 and abs(page.evaluate(clear) - before) < .04, f'{before} {page.evaluate(clear)}')

    page.set_viewport_size({'width': 1280, 'height': 800})
    page.evaluate('S.snd=false;save()')
    go(page, 'Geluidenmemory', 0)
    on = page.evaluate('S.snd')
    stored = page.evaluate("JSON.parse(localStorage.getItem('wiebelwoud1')).snd")
    page.evaluate('home()')
    check('sound is only switched on for the listening game', on and stored is False and page.evaluate('S.snd') is False)

    page.evaluate("""()=>{S.lvl=0;const c=document.createElement('canvas');c.width=c.height=20;const u=c.toDataURL();return Promise.all([0,1,2].map(i=>FDB.doe('readwrite',o=>o.put({id:'x-'+i,a:'Test',u}))))}""")
    go(page, 'Fotoalbum', 0, 0, 500)
    page.locator('.albk').nth(1).click()
    page.wait_for_timeout(200)
    page.get_by_text('Verwijder foto').dblclick()
    page.wait_for_timeout(200)
    check('Fotoalbum: double tap does not delete', page.locator('.fk span').text_content().endswith('/ 3'))
    page.get_by_text('›').click()
    check('Fotoalbum: browsing cancels deleting', page.get_by_text('Verwijder foto').count() == 1)

    words = page.evaluate("woordenlijst().concat(...MAAK.map(m=>Object.values(m).join(' ').split(' ')))")
    wrong = sorted({w for w in words if re.search(r'shit|shemale|bitch|^beff|^rukk|^piss|^zeik|^mongool|^hufter|^temeier|^sodom|^orgie|^pedo|^vulva|neuk|^hoer(?!a)|^slet|^kut|^lul|fuck', w)})
    check('word list is suitable for children', not wrong, str(wrong[:20]))
    sets = page.evaluate("[2,3,4].map(a=>MEER[a].find(g=>g.name==='Quiz').L)")
    check('Quiz: every level is different', all(len(set(s)) == 3 for s in sets))
    ponds = page.evaluate("""()=>{let n=0;const a=CanvasRenderingContext2D.prototype,o=a.ellipse;S.lvl=4;const G=MEER[4].find(g=>g.name==='Eikelgolf');return new Promise(async ja=>{for(let k=0;k<30;k++){let h=0;a.ellipse=function(){h=1;return o.apply(this,arguments)};S.dif[4]=2;open(G);for(let f=0;f<60&&!h;f++)await new Promise(r=>requestAnimationFrame(r));n+=h}a.ellipse=o;home();ja(n)})}""")
    check('Eikelgolf: there is always a pond', ponds == 30, str(ponds))
    check('no script errors', not page.errors, str(page.errors[:3]))

    # Second round
    page = start()
    r = page.evaluate('''()=>{const W=new Set(woordenlijst()),M=new Set([].concat(...MAAK.map(m=>Object.values(m).join(' ').split(' '))));
        return {no:'konijn tijger kijken zijn blij vijf grijs rijst ijs bij rijden lijst pijl borstel'.split(' ').filter(w=>!W.has(w)),
        yes:'blowjob cumshot milf fisten piemel onanie herpes soa tampon rotzak godver wodka sigaret ploert'.split(' ').filter(w=>W.has(w)||M.has(w)),
        spin:Object.keys(SOORTEN).map(k=>{const a=SOORTEN[k].split(' ').map(kaal);return new Set(a.map(x=>x[0]).filter(x=>a.filter(y=>y[0]===x).length>=12)).size})}}''')
    check('words with ij are accepted', not r['no'], str(r['no']))
    check('adult words are refused', not r['yes'], str(r['yes']))
    check('Draaifles: enough letters in every category', min(r['spin']) >= 3, str(r['spin']))
    pairs = 0
    for _ in range(30):
        go(page, 'Wat hoort bij elkaar?', 0, 2, 5)
        pairs += page.locator('.krt b').evaluate_all("l=>l.filter(b=>b.textContent==='i').length")
    check('ijs is not paired with the letter i', pairs == 0)
    go(page, 'Wiebelpad', 2, 2)
    page.evaluate("(()=>{const w=BLK.default.getMainWorkspace();bouw(w,w.getTopBlocks()[0],'t(r)')})()")
    page.locator('.wknop .big').first.click()
    page.wait_for_function("document.querySelector('.wtip').textContent.includes('stopt nooit')", timeout=8_000)
    check('endless turning is noticed', True)
    page.context.close()
    for w, h in ((390, 760), (600, 960), (760, 390), (960, 540), (1280, 800)):
        page = start(w, h)
        go(page, 'Wiebelpad', 2, 1)
        page.evaluate("(()=>{const w=BLK.default.getMainWorkspace();bouw(w,w.getTopBlocks()[0],'h7(v)')})()")
        page.wait_for_timeout(400)
        page.locator('.wblok .blocklyDropdownText, .wblok .blocklyFieldRect, .wblok .blocklyDropdownField').last.evaluate("e=>0")
        page.evaluate("BLK.default.getMainWorkspace().getAllBlocks(false).find(b=>b.type==='w_h').getField('N').showEditor()")
        page.wait_for_timeout(400)
        n = page.evaluate('''()=>{const L=[...document.querySelectorAll('.blocklyDropDownDiv .blocklyMenuItem')];return L.filter(e=>{e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t&&(t===e||e.contains(t))}).length+'/'+L.length}''')
        check(f'all numbers can be chosen {w}x{h}', n.split('/')[0] == n.split('/')[1] != '0', n)
        page.context.close()
    page = start()
    page.evaluate("()=>{Storage.prototype.setItem=()=>{throw new Error('full')};IDBFactory.prototype.open=()=>{throw new Error('off')}}")
    go(page, 'Quiz', 2, 0)
    page.locator('.keuze .ans').last.click()
    page.wait_for_timeout(400)
    for i, t in enumerate(('Vraag?', 'Ja', 'ja')):
        page.locator('.eigenv .veldt').nth(i).fill(t)
    page.locator('.eigenv .big').first.click()
    check('own question: equal answers are refused', 'hetzelfde' in page.locator('.eigenv .letop').text_content())
    page.locator('.eigenv .veldt').nth(2).fill('Nee')
    page.locator('.eigenv .big').first.click()
    check('own question: says when it cannot be saved', 'niet worden bewaard' in page.locator('.eigenv .letop').text_content())
    go(page, 'Fotoalbum', 0, 0)
    page.set_input_files('.foto input[type=file]', [str(ROOT / 'docs/icon192.png'), str(ROOT / 'README.md')])
    page.wait_for_selector('.foto .letop', timeout=8_000)
    t = page.locator('.foto .letop').text_content()
    check('photo album: says what went wrong', 'niet bewaard' in t and 'niet geopend' in t, t)
    page.context.close()

    # Saving artwork as SVG
    SAME = """async ({svg})=>{const c=document.querySelector('.sheet canvas'),i=new Image();i.src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));await i.decode();
        const g=()=>{const k=document.createElement('canvas');k.width=200;k.height=Math.round(200*c.height/c.width);return k.getContext('2d',{willReadFrequently:true})},a=g(),b=g(),w=a.canvas.width,h=a.canvas.height;
        a.drawImage(c,0,0,w,h);b.drawImage(i,0,0,w,h);const p=a.getImageData(0,0,w,h).data,q=b.getImageData(0,0,w,h).data;let n=0,ink=0;
        for(let k=0;k<p.length;k+=4){if(Math.abs(p[k+1]-q[k+1])>90)n++;if(q[k+1]<200)ink++}return {n:n/(w*h),ink:ink/(w*h)}}"""
    BRIDGE = "()=>{window.SAVED=[];window.Android={zeg(){},stil(){},bewaar:(n,t)=>{SAVED.push([n,t]);setTimeout(()=>bewaard(window.HOW||'map'),30)}}}"
    for w, h in ((1180, 800), (800, 1180), (390, 760)):
        page = start(w, h)
        page.evaluate(BRIDGE)
        for level in (0, 1, 2):
            go(page, 'Spiegeltekenen', 2, level)
            page.get_by_label('Tekening bewaren').click()
            empty = 'Maak eerst' in page.locator('.melding').text_content() and not page.evaluate('SAVED.length')
            box = page.locator('.sheet canvas').bounding_box()
            for k, (a, b) in enumerate(((.55, .2), (.6, .4), (.3, .7))):
                page.locator('.paint button').nth(k * 4).click()
                page.mouse.move(box['x'] + box['width'] * a, box['y'] + box['height'] * b)
                page.mouse.down()
                page.mouse.move(box['x'] + box['width'] * (a + .2), box['y'] + box['height'] * (b + .1), steps=7)
                page.mouse.up()
            page.get_by_label('Tekening bewaren').click()
            page.wait_for_function("document.querySelector('.melding')?.textContent.includes('Downloads')", timeout=5_000)
            name, art = page.evaluate('SAVED.pop()')
            page.evaluate('SAVED=[]')
            ET.fromstring(art.encode())
            r = page.evaluate(SAME, {'svg': art})
            check(f'mirror drawing {level} is saved as it looks {w}x{h}', empty and r['n'] < .02 and r['ink'] > .01 and re.fullmatch(r'tekening-[0-9-]+\.svg', name) is not None, f'{empty} {r} {name}')
            page.wait_for_timeout(2100)
            page.get_by_label('Tekening bewaren').click()
            check('the same drawing is not saved twice', 'al bewaard' in page.locator('.melding').text_content() and not page.evaluate('SAVED.length'))
            page.evaluate("window.SAVED=[]")
        fits = page.evaluate("(()=>{const p=document.querySelector('.paint').getBoundingClientRect();return p.bottom<=innerHeight+1&&p.right<=innerWidth+1&&[...document.querySelectorAll('.paint button')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=p.bottom+1&&r.top>=p.top-1})})()")
        check(f'all drawing buttons fit {w}x{h}', fits)
        page.context.close()
    page = start()
    page.evaluate(BRIDGE)
    go(page, 'Kleuren', 0, 2)
    n = page.locator('.pages button').count()
    for i in range(n - 1):
        go(page, 'Kleuren', 0, 2)
        page.locator('.pages button').nth(i).click()
        page.wait_for_timeout(400)
        page.evaluate("document.querySelectorAll('.sheet [data-f]').forEach((e,i)=>{if(i%2)e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))})")
        page.get_by_label('Tekening bewaren').click()
        art = page.evaluate('SAVED.pop()[1]')
        root = ET.fromstring(art.encode())
        check(f'colouring page {i + 1} is saved with its colours', '#e6483d' in art and 'data-f' not in art and 'class=' not in art and root.get('viewBox') == '0 0 600 400')
    go(page, 'Kleuren', 0, 0)
    page.evaluate("window.HOW='fout'")
    page.locator('.pages button').first.click()
    page.wait_for_timeout(400)
    page.get_by_label('Tekening bewaren').click()
    page.wait_for_function("document.querySelector('.melding')?.textContent.includes('niet gelukt')", timeout=5_000)
    check('says when a drawing cannot be saved', True)
    page.evaluate("window.HOW='map'")
    go(page, 'Tekenwiebel', 3, 1)
    page.evaluate("document.querySelector('.stage').los()")
    page.wait_for_function("document.querySelector('.stage').q()===1", timeout=20_000)
    page.evaluate("SAVED=[]")
    page.get_by_label('Tekening bewaren').click()
    art = page.evaluate('SAVED.pop()[1]')
    check('the last program drawing can be saved', len(ET.fromstring(art.encode()).findall('.//{*}path')) == 4)
    page.context.close()
    page = start()
    go(page, 'Kleuren', 0, 0)
    page.locator('.pages button').first.click()
    page.wait_for_timeout(400)
    with page.expect_download() as d:
        page.get_by_label('Tekening bewaren').click()
    ET.parse(d.value.path())
    check('a computer downloads the drawing', d.value.suggested_filename.endswith('.svg'))
    page.context.close()

    # Touch: double taps, two fingers, sliding fingers
    def finger(page):
        cdp = page.context.new_cdp_session(page)

        def send(kind, *points):
            cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(points)]})

        def tap(target, times=1, gap=120, slide=0):
            b = page.locator(target).first.bounding_box() if isinstance(target, str) else target.bounding_box()
            x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
            for _ in range(times):
                send('touchStart', (x, y))
                if slide:
                    send('touchMove', (x + slide / 2, y))
                    send('touchMove', (x + slide, y))
                send('touchEnd')
                page.wait_for_timeout(gap)
        return send, tap

    page = start()
    send, tap = finger(page)
    go(page, 'Sommen', 1, 0, 450)
    tap('.vr', 2, 130)
    check('double tap on ? leaves the explanation open', page.locator('.hulp').count() == 1)
    page.wait_for_timeout(350)
    tap('.hulp .acties .big:last-child', 2, 130)
    page.wait_for_timeout(300)
    check('double tap on Sluiten does not answer', page.locator('.hulp').count() == 0 and not page.locator('.ans.yes, .ans.no, .ans.fout').count() and page.locator('.prog .on').count() == 0)
    go(page, 'Boter-kaas-en-eieren', 1, 0, 450)
    tap(page.locator('.keuze .ans').nth(1), 2, 130)
    page.wait_for_timeout(300)
    check('double tap in a menu does not play a move', page.locator('.bke button svg').count() == 0)
    go(page, 'Letterwoorden', 3, 0, 450)
    word = page.evaluate("document.querySelector('.stage').lijst().find(w=>w.length>=3&&w.length<=7)")
    for letter in word[1:]:
        page.locator('.rkb button').get_by_text(letter, exact=True).click()
    tap(page.get_by_text('Klaar!', exact=True), 3, 130)
    check('double tap on Klaar! is not a mistake', 'ken ik niet' not in page.locator('.typw').text_content() and 'moet 3' not in page.locator('.typw').text_content())
    page.evaluate("window.N=0;home()")
    go(page, 'Letterregen', 1, 1, 450)
    page.evaluate("document.querySelectorAll('.rkb button').forEach(b=>b.addEventListener('click',()=>{window.N++}))")
    a, b = (page.locator('.rkb button').nth(i).bounding_box() for i in (0, 5))
    a, b = ((q['x'] + q['width'] / 2, q['y'] + q['height'] / 2) for q in (a, b))
    for _ in range(4):
        send('touchStart', a)
        send('touchStart', a, b)
        page.wait_for_timeout(40)
        send('touchEnd', a)
        send('touchEnd')
        page.wait_for_timeout(250)
    check('two thumbs at the same time both count', page.evaluate('N') >= 7, str(page.evaluate('N')))
    page.evaluate('N=0')
    tap('.rkb button', 5, 180)
    check('a normal tap counts once', page.evaluate('N') == 5, str(page.evaluate('N')))
    page.evaluate('N=0')
    tap('.rkb button', 4, 250, 18)
    check('a tap that slides a little counts once', page.evaluate('N') == 4, str(page.evaluate('N')))
    page.context.close()

    page = start(1280, 800)
    for _ in range(12):
        go(page, 'Eikelgolf', 4, 2, 60)
    for w, h in ((800, 1280), (1280, 800), (390, 760), (760, 390)):
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(120)
    check('Eikelgolf survives rotating', not page.errors and page.evaluate("!!document.querySelector('.stage').kijk().b"), str(page.errors))
    for w, h in ((1280, 800), (960, 540), (760, 390), (800, 1280)):
        page.set_viewport_size({'width': w, 'height': h})
        go(page, 'Tekenwiebel', 3, 2, 500)
        r = page.evaluate("(()=>{const v=document.querySelector('.veld'),c=v.querySelector('canvas');return [c.offsetHeight-v.clientHeight,c.offsetWidth-v.clientWidth]})()")
        check(f'Tekenwiebel shows the whole drawing {w}x{h}', r == [0, 0], str(r))
    page.set_viewport_size({'width': 760, 'height': 390})
    for name, age in (('Spiegeltekenen', 2), ('Schaken', 3), ('Bijenveld', 3), ('Japanse puzzel', 4), ('Sudoku', 4), ('Springstenen', 2), ('Woordzoeker', 2)):
        go(page, name, age, 2)
        r = page.evaluate("(()=>{const l=[...document.querySelectorAll('.stage button')].map(b=>b.getBoundingClientRect()).filter(r=>r.width);return [Math.min(...l.map(r=>r.width)),Math.max(...l.map(r=>r.bottom)),Math.max(...l.map(r=>r.right))]})()") if name != 'Woordzoeker' else [30, 0, 0]
        check(f'{name} fits on a phone on its side', r[0] >= 20 and r[1] <= 391 and r[2] <= 761, str(r))
    page.set_viewport_size({'width': 1280, 'height': 800})
    go(page, 'Schaken', 3, 2)
    page.evaluate("window.M=document.querySelector('.stage').ch.history().length")
    page.locator('.schaak button').nth(52).click()
    page.locator('.schaak button').nth(36).click()
    page.wait_for_timeout(600)
    page.locator('.vr').click()
    n = page.evaluate("document.querySelector('.stage').ch.history().length")
    page.wait_for_timeout(2500)
    same = page.evaluate("document.querySelector('.stage').ch.turn()")
    page.locator('.hulp .acties .big').last.click()
    page.wait_for_timeout(3500)
    check('Schaken waits while the explanation is open', same == 'b' and page.evaluate("document.querySelector('.stage').ch.turn()") == 'w', f'{n} {same}')
    page.context.close()

    # Stickers and the sticker book
    page = start(saved={'ster': [87, 91, 120, 0, 600], 'lvl': 0, 'boek': [{'bg': 'constructor', 'l': []}, 5, {'bg': 'zee', 'l': [{'n': 'kat', 'x': 9999, 'y': 5, 's': 1, 'r': 0}, {'n': 'toString', 'x': 1, 'y': 1, 's': 1, 'r': 0}, {'n': 'wiebel', 'w': {'k': 1, 'hat': 'constructor'}, 'x': 9, 'y': 9, 's': 1, 'r': 0}]}]})
    r = page.evaluate("[0,1,2,3,4].map(a=>[stikkers(a).length,new Set(stikkers(a)).size,stikkers(a).slice(0,22).join()===STICK.join(),stikkers(a).every(n=>tekening(n))])")
    check('every age has all stickers once, and the old ones first', all(q == [116, 116, True, True] for q in r), str(r))
    check('no drawing holds broken numbers', page.evaluate("![...Object.values(PIC2),...Object.values(ACHTER).map(f=>f())].some(t=>/NaN|undefined|null/.test(t))"))
    page.evaluate('open(STK)')
    page.wait_for_timeout(400)
    check('earned stickers are shown', page.locator('.stk button:not(.lk)').count() == 21 and '21 van 116' in page.locator('.stkk').text_content(), page.locator('.stkk').text_content())
    page.locator('.naarboek').click()
    page.wait_for_timeout(400)
    check('a damaged sticker book is repaired', page.locator('.blz img').count() == 1 and page.evaluate("S.boek[0].l.length") == 2 and page.evaluate("S.boek[0].l[0].x") == 600 and not page.errors, str(page.errors))
    page.locator('.nieuwb').click()
    page.wait_for_timeout(400)
    page.locator('.blz button').nth(2).click()
    page.wait_for_timeout(400)
    send, tap = finger(page)
    earned = page.evaluate('alleSt().length')
    check('stickers of every age can be used', page.locator('.sbak button').count() == earned + 6 and earned == 116, str(earned))
    BOOK = "document.querySelector('.stage').kijk()"
    tap('.sbak button')
    page.wait_for_timeout(200)
    a = page.locator('.sbak button').nth(6).bounding_box()
    v = page.locator('.plak .sheet svg').bounding_box()
    x0, y0 = a['x'] + 40, a['y'] + 40
    X, Y = v['x'] + v['width'] * .25, v['y'] + v['height'] * .3
    send('touchStart', (x0, y0))
    for k in range(1, 9):
        send('touchMove', (x0 + (X - x0) * k / 8, y0 + (Y - y0) * k / 8))
    send('touchEnd')
    page.wait_for_timeout(250)
    r = page.evaluate(BOOK)
    check('a sticker can be dragged onto the page', len(r['l']) == 2 and abs(r['l'][1]['x'] - 150) < 30 and abs(r['l'][1]['y'] - 120) < 30, json.dumps(r['l']))
    send('touchStart', (X, Y))
    send('touchStart', (X, Y), (X + 60, Y))
    for k in range(1, 7):
        send('touchMove', (X, Y), (X + 60, Y + k * 14))
    send('touchEnd')
    page.wait_for_timeout(150)
    q = page.evaluate(BOOK)['l'][1]
    check('two fingers make it bigger and turn it', q['s'] > 1.1 and 30 < q['r'] < 80, json.dumps(q))
    page.get_by_label('Stap terug').click()
    q = page.evaluate(BOOK)['l'][1]
    check('one step back undoes the whole movement', q['s'] == .9 and q['r'] == 0, json.dumps(q))
    page.evaluate(BRIDGE)
    page.get_by_label('Bladzijde bewaren als plaatje').click()
    root = ET.fromstring(page.evaluate('SAVED.pop()[1]').encode())
    check('a page can be saved as SVG', root.get('viewBox') == '0 0 600 400' and len(root.findall('{*}g[@transform]')) >= 2)
    page.evaluate('home()')
    kept = page.evaluate("JSON.parse(localStorage.getItem('wiebelwoud1')).boek")
    check('the book is kept', [len(q['l']) for q in kept] == [2, 2], json.dumps(kept))
    page.evaluate('open(BOEK)')
    page.wait_for_timeout(400)
    page.locator('.weg3').first.click()
    page.wait_for_timeout(400)
    page.get_by_text('Ja', exact=True).click()
    page.wait_for_timeout(400)
    check('a page can be thrown away', page.locator('.blz img').count() == 1 and not page.errors, str(page.errors))
    page.context.close()
    for w, h in ((1280, 800), (800, 1280), (960, 540), (600, 960), (390, 760), (760, 390)):
        page = start(w, h, {'ster': [200, 0, 0, 0, 0], 'boek': [{'bg': 'bos', 'l': [{'n': 'kat', 'x': 300, 'y': 200, 's': 1, 'r': 0}]}]})
        page.evaluate('open(BOEK)')
        page.wait_for_timeout(400)
        page.locator('.blz div button').first.click()
        page.wait_for_timeout(400)
        r = [page.locator('.ptl button').nth(i).evaluate(REACH) for i in range(page.locator('.ptl button').count())]
        v = page.locator('.plak .sheet svg').bounding_box()
        check(f'sticker book fits {w}x{h}', len(r) == 11 and min(r) > .7 and v['height'] > 200 and v['y'] + v['height'] <= h, f'{r} {v}')
        page.context.close()

    # Third round
    page = start(1280, 800, {'ster': [400, 0, 0, 0, 0], 'eigen': [['Een?', 'a', 'b'], ['Twee?', 'a', 'b'], ['Drie?', 'a', 'b']], 'boek': [{'bg': 'bos', 'l': [{'n': 'kat', 'x': 150, 'y': 200, 's': 1, 'r': 0}, {'n': 'hond', 'x': 450, 'y': 200, 's': 1, 'r': 0}]}]})
    send, tap = finger(page)
    page.evaluate('open(BOEK)')
    page.wait_for_timeout(400)
    page.locator('.blz div button').first.click()
    page.wait_for_timeout(500)
    v = page.locator('.plak .sheet svg').bounding_box()
    at = lambda x, y: (v['x'] + x / 600 * v['width'], v['y'] + y / 400 * v['height'])
    send('touchStart', at(150, 200))
    send('touchStart', at(150, 200), at(440, 200))
    send('touchStart', at(150, 200), at(440, 200), at(465, 200))
    for k in range(1, 6):
        send('touchMove', at(150, 200), at(440 - 8 * k, 200), at(465 + 8 * k, 200))
    send('touchEnd')
    page.wait_for_timeout(200)
    r = [t['s'] for t in page.evaluate(BOOK)['l']]
    check('a pinch changes the sticker under those fingers', r[0] == 1 and r[1] > 1.5, str(r))
    page.get_by_label('Andere achtergrond').click()
    page.wait_for_timeout(400)
    page.locator('.blz button').nth(1).click()
    page.wait_for_timeout(400)
    a = page.evaluate(BOOK)['bg']
    page.get_by_label('Stap terug').click()
    b = page.evaluate(BOOK)['bg']
    page.get_by_label('Stap terug').click()
    check('a new background can be undone, and the steps before it too', [a, b] == ['zee', 'bos'] and page.evaluate(BOOK)['l'][1]['s'] < r[1], f'{a} {b}')
    n = len(page.evaluate(BOOK)['l'])
    box = page.locator('.sbak').bounding_box()
    x, y = box['x'] + 70, box['y'] + 500
    for _ in range(3):
        send('touchStart', (x, y))
        for k in range(1, 6):
            send('touchMove', (x, y - 70 * k))
        send('touchEnd')
        page.wait_for_timeout(60)
        send('touchStart', (x, y - 150))
        page.wait_for_timeout(50)
        send('touchEnd')
        page.wait_for_timeout(500)
    check('stopping a gliding list chooses nothing', len(page.evaluate(BOOK)['l']) == n)
    go(page, 'Quiz', 2, 0)
    page.locator('.keuze .ans').last.click()
    page.wait_for_timeout(450)
    tap(page.get_by_text('Weg', exact=True).first, 2, 110)
    check('double tap removes one own question', page.evaluate('S.eigen.length') == 2, str(page.evaluate('S.eigen')))
    go(page, 'Spiegeltekenen', 2, 0)
    page.evaluate(BRIDGE)
    box = page.locator('.sheet canvas').bounding_box()
    p1, p2 = (box['x'] + 100, box['y'] + 100), (box['x'] + 100, box['y'] + 400)
    send('touchStart', p1)
    send('touchStart', p1, p2)
    for k in range(1, 5):
        send('touchMove', (p1[0] + 40 * k, p1[1]), (p2[0] + 40 * k, p2[1]))
    send('touchEnd')
    page.get_by_label('Tekening bewaren').click()
    ds = re.findall(r' d="([^"]+)"', page.evaluate('SAVED.pop()[1]'))
    check('two fingers draw two lines', len(ds) == 2 and all(len({q.split(' ')[1] for q in d[1:].split('L')}) == 1 for d in ds), str(ds))
    page.evaluate("()=>{window.Android.bewaar=()=>{throw new Error('x')}}")
    go(page, 'Kleuren', 0, 0)
    page.locator('.pages button').first.click()
    page.wait_for_timeout(400)
    page.get_by_label('Tekening bewaren').click()
    check('says so when the Android part fails', 'niet gelukt' in page.locator('.melding').text_content())
    r = page.evaluate("(()=>{const W=new Set(woordenlijst());return ['dief soap tutu borst doof zakken klapte'.split(' ').filter(w=>!W.has(w)),'gekloot gegeild bilnaad topless tanga putgalg'.split(' ').filter(w=>W.has(w))]})()")
    check('word list: third round', r == [[], []], str(r))
    page.context.close()
    page = start(760, 390)
    for name, age in (('Tekenwiebel', 3), ('Raad het woord', 3), ('Geheimschrift', 4)):
        go(page, name, age, 2, 450)
        r = page.evaluate("(()=>{const l=[...document.querySelectorAll('.wknop button,.toets button')].map(b=>b.getBoundingClientRect());return [Math.min(...l.map(r=>r.left)),Math.max(...l.map(r=>r.bottom)),l.length]})()")
        check(f'{name}: buttons fit on a phone on its side', r[0] >= 0 and r[1] <= 390 and r[2] > 3, str(r))
    page.context.close()

    # Gazellesprong
    page = start(1280, 800, {'ster': [0, 0, 0, 0, 0], 'gaz': {'5-3': 2, '5-4': 99, 'x': 1}})
    send, tap = finger(page)
    r = page.evaluate("Object.keys(GAZELLEN).map(n=>{const L=GAZELLEN[n];return [+n,L.length,...[0,20,40,60,L.length-1].map(i=>{const b=gzLees(L[i][0]),t=performance.now(),o=gzOplossing(b,b.g,b.l);return o.length===L[i][1]&&performance.now()-t<3000})]})")
    check('the tip finds the shortest way, and fast', all(q[1] >= 60 and all(q[2:]) for q in r), str(r))
    for d, n in enumerate((5, 6, 7)):
        go(page, 'Gazellesprong', 3, d, 700)
        k = page.locator('.gzk button')
        check(f'gallery of {n} by {n}', k.count() >= 60 and page.locator('.gzk button>svg').count() == k.count() and ' zetten' in k.last.text_content() and f'{n} bij {n}' in page.locator('.gzg h2').text_content())
    go(page, 'Gazellesprong', 3, 0, 600)
    page.set_viewport_size({'width': 820, 'height': 1180})
    page.evaluate("for(let i=0;i<70;i++)S.gaz['7-'+i]=3")
    go(page, 'Gazellesprong', 3, 2, 900)
    r = page.locator('.gzk button').nth(70).evaluate('e=>[e.getBoundingClientRect().top,e.getBoundingClientRect().bottom,innerHeight]')
    check('the gallery opens at the first unsolved puzzle', r[0] > 60 and r[1] <= r[2] + 1, str(r))
    page.set_viewport_size({'width': 1280, 'height': 800})
    go(page, 'Gazellesprong', 3, 0, 600)
    check('solved puzzles are marked', page.locator('.gzk .op').count() == 1 and '1 van' in page.locator('.gzg p').text_content())
    page.locator('.gzk button').first.click()
    page.wait_for_timeout(450)

    def swipe(x, y, dx, dy):
        v = page.locator('.gz').bounding_box()
        s = v['width'] / round(page.locator('.gz>button').count() ** .5)
        x, y = v['x'] + (x + .5) * s, v['y'] + (y + .5) * s
        send('touchStart', (x, y))
        for k in range(1, 7):
            send('touchMove', (x + dx * s * k / 6, y + dy * s * k / 6))
        send('touchEnd')
        page.wait_for_timeout(350)
    KIJK = "document.querySelector('.stage').kijk()"
    # A board of our own, to try every kind of move: a lion in row 1, a gazelle beside it, a mound
    page.evaluate("GAZELLEN[5][0]=['.....g.AA......m....o....',3]")
    page.evaluate("gzStart=[5,0];S.lvl=3;S.dif[3]=0;open(MEER[3][0])")
    page.wait_for_timeout(450)
    swipe(0, 1, 1, 0)
    check('a gazelle does not walk', page.evaluate(KIJK)['g'] == [5] and page.evaluate(KIJK)['zetten'] == 0)
    swipe(2, 1, -1.1, 0)
    check('a lion slides with the finger', page.evaluate(KIJK)['l'] == [6] and page.evaluate(KIJK)['zetten'] == 1, str(page.evaluate(KIJK)))
    swipe(0, 1, 1, 0)
    check('a gazelle jumps over a lion', page.evaluate(KIJK)['g'] == [8] and page.evaluate(KIJK)['zetten'] == 2, str(page.evaluate(KIJK)))
    page.get_by_text('Stap terug', exact=True).click()
    page.get_by_text('Stap terug', exact=True).click()
    check('steps can be taken back', page.evaluate(KIJK)['g'] == [5] and page.evaluate(KIJK)['l'] == [7] and page.evaluate(KIJK)['zetten'] == 0)
    page.evaluate("GAZELLEN[5][0]=['g.........AA........o...m',3];gzStart=[5,0];open(MEER[3][0])")
    page.wait_for_timeout(450)
    swipe(0, 2, 2.1, 0)
    check('a lion that slides two squares counts one move', page.evaluate(KIJK)['l'] == [12] and page.evaluate(KIJK)['zetten'] == 1, str(page.evaluate(KIJK)))
    page.get_by_text('Stap terug', exact=True).click()
    check('taking back a long slide', page.evaluate(KIJK)['l'] == [10] and page.evaluate(KIJK)['zetten'] == 0, str(page.evaluate(KIJK)))
    page.reload()
    go(page, 'Gazellesprong', 3, 0, 600)
    page.locator('.gzk button').first.click()
    page.wait_for_timeout(450)
    page.get_by_text('Tip', exact=True).click()
    check('a tip points at one square', page.locator('.gz .wenk.mag').count() == 1)
    page.get_by_text('Alle puzzels', exact=True).click()
    page.wait_for_timeout(450)
    page.locator('.gzk button').first.click()
    page.wait_for_timeout(450)
    for _ in range(page.evaluate(KIJK)['min']):
        page.evaluate("(()=>{const v=document.querySelector('.stage').volg();v[0].click();v[1].click()})()")
        page.wait_for_timeout(60)
    page.wait_for_selector('.win', timeout=5_000)
    check('the shortest way gives three stars', page.evaluate("S.gaz['5-0']") == 3 and page.locator('.win .st i:not(.nt)').count() == 3)
    page.wait_for_timeout(900)
    page.get_by_text('Volgende puzzel', exact=True).click()
    page.wait_for_timeout(400)
    page.evaluate('terug()')
    page.wait_for_timeout(450)
    check('back leads to the gallery', page.locator('.gzk button').count() >= 60)
    page.evaluate("gzStart=[5,1];open(MEER[3][0])")
    page.wait_for_timeout(400)
    check('on to the next puzzle', 'Puzzel\xa02' in page.locator('.hint').text_content() and not page.errors, str(page.errors))
    for _ in range(page.evaluate(KIJK)['min']):
        page.evaluate("(()=>{const v=document.querySelector('.stage').volg();v[0].click();v[1].click()})()")
        page.wait_for_timeout(60)
    page.wait_for_selector('.win', timeout=5_000)
    page.wait_for_timeout(900)
    page.locator('.win').get_by_text('Opnieuw', exact=True).click()
    page.wait_for_timeout(450)
    check('after a puzzle, Opnieuw starts the same puzzle again', 'Puzzel\xa02' in page.locator('.hint').text_content() and page.evaluate(KIJK)['zetten'] == 0, page.locator('.hint').text_content())
    page.evaluate("gzStart=[5,0];open(MEER[3][0])")
    page.wait_for_timeout(400)
    page.evaluate("()=>{window.GEZEGD=[];const z=window.zeg;window.zeg=t=>{GEZEGD.push(t);}}")
    snd = page.locator('.bar [aria-label="Geluid en stem"]')
    snd.click()
    snd.click()
    said = page.evaluate("GEZEGD")
    check('turning the sound on again gives a short instruction', said and said[-1] in ('Help de gazelle naar het water.', 'Help alle gazellen naar het water.'), str(said))
    page.locator('.bar .herh').click()
    check('the speech button still gives the whole explanation', len(page.evaluate("GEZEGD[GEZEGD.length-1]")) > 60)
    page.context.close()
    for w, h in ((960, 540), (760, 390), (390, 760)):
        page = start(w, h)
        small = page.evaluate("""()=>{const r=[];for(let a=0;a<5;a++)GAMES[a].concat(MEER[a]).forEach(G=>{S.lvl=a;open(G);document.querySelector('.vr').click();const b=[...document.querySelectorAll('.hulp .big')].pop().getBoundingClientRect();if(b.bottom>innerHeight+1||b.height<30)r.push(G.name)});return r}""")
        check(f'Sluiten is always in view {w}x{h}', not small, str(small))
        page.context.close()
    for w, h in ((1280, 800), (800, 1280), (960, 540), (600, 960), (390, 760), (760, 390)):
        page = start(w, h)
        for lvl in (0, 1, 4):
            page.evaluate('a=>{S.lvl=a;S.blad=1;home()}', lvl)
            page.wait_for_timeout(100)
            r = page.evaluate("[...document.querySelectorAll('.tile')].map(t=>{const r=t.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&r.height>40})")
            check(f'all games of age {lvl} fit on the start screen {w}x{h}', len(r) == page.evaluate('a=>MEER[a].length+2', lvl) and all(r), str(r))
        go(page, 'Gazellesprong', 4, 2)
        page.locator('.gzk button').last.click()
        page.wait_for_timeout(450)
        r = page.evaluate("(()=>{const b=document.querySelector('.gz').getBoundingClientRect(),o=[...document.querySelectorAll('.onder button')].map(q=>q.getBoundingClientRect());return [b.left,b.top,b.right<=innerWidth,b.bottom<=innerHeight,b.width/7,o.every(q=>q.bottom<=innerHeight&&q.right<=innerWidth&&(q.top>=b.bottom-1||q.left>=b.right-1))]})()")
        check(f'Gazellesprong fits {w}x{h}', r[0] >= 0 and r[1] >= 0 and r[2] and r[3] and r[4] >= 36 and r[5], str(r))
        page.context.close()

    # Wiebelavontuur
    page = start(1280, 800, {'ster': [0, 0, 0, 0, 0], 'av': {'0': 3, '1': 99, 'x': 1, '40': 2}})
    send, tap = finger(page)
    AV = "document.querySelector('.stage').kijk()"
    go(page, 'Wiebelavontuur', 2, 1, 600)
    check('the map shows what was done, and repairs bad data', page.locator('.avw button').count() == 20 and page.locator('.avw .op').count() == 1 and page.evaluate('Object.keys(S.av).join()') == '0' and '1 van 20' in page.locator('.avkaart h2').text_content())
    check('levels open one by one, and each world starts open', page.locator('.avw .dicht').count() == 20 - 6, str(page.locator('.avw .dicht').count()))
    page.locator('.avw .dicht').first.click()
    check('a closed level says why', 'level ervoor' in page.locator('.melding').text_content())
    page.locator('.avw button').first.click()
    page.wait_for_timeout(500)
    pad, hup = page.locator('.avpad').bounding_box(), page.locator('.avhup').bounding_box()
    right, left = (pad['x'] + pad['width'] * .75, pad['y'] + pad['height'] / 2), (pad['x'] + pad['width'] * .25, pad['y'] + pad['height'] / 2)
    jump = (hup['x'] + hup['width'] / 2, hup['y'] + hup['height'] / 2)
    send('touchStart', right)
    page.wait_for_timeout(350)
    a = page.evaluate(AV + '.p.vx')
    send('touchStart', right, jump)
    page.wait_for_timeout(200)
    b = page.evaluate(f'[{AV}.p.vx,{AV}.p.y]')
    check('walking and jumping at the same time, with two thumbs', a > 2 and b[0] > 2 and b[1] > 3, f'{a} {b}')
    send('touchEnd', right)
    send('touchMove', left)
    page.wait_for_timeout(450)
    a = page.evaluate(AV + '.p.vx')
    send('touchEnd')
    page.wait_for_timeout(600)
    check('a thumb can slide from right to left', a < -1 and page.evaluate(AV + '.p.vx') == 0, str(a))
    page.locator('.vr').click()
    a = page.evaluate(AV + '.n')
    page.wait_for_timeout(400)
    b = page.evaluate(AV + '.n')
    page.wait_for_timeout(100)
    page.locator('.vr').click()
    page.wait_for_timeout(700)
    check('the game waits while the explanation is open', b - a <= 1 and page.evaluate(AV + '.n') > b + 10, f'{a} {b}')
    page.evaluate('terug()')
    page.wait_for_timeout(450)
    check('back leads to the map', page.locator('.avkaart').count() == 1)
    films = json.loads((ROOT / 'tests/avontuur.json').read_text())
    for nr in (1, 19):
        page.evaluate("n=>{avVolgend=n;S.dif[2]=1;open(MEER[2].find(g=>g.name==='Wiebelavontuur'))}", nr)
        page.wait_for_timeout(350)
        page.evaluate("f=>{const s=document.querySelector('.stage');s.film(f);s.snel=6}", [ord(a) - 97 for a, n in re.findall(r'([a-z])(\d+)', films[f'{nr}-1']) for _ in range(int(n))])
        page.wait_for_selector('.win', timeout=60_000)
        check(f'level {nr + 1}: the same as in the search, with three stars', page.locator('.win .st i:not(.nt)').count() == 3 and page.evaluate(f'S.av[{nr}]') == 8 and (page.get_by_text('Volgend level').count() == (nr < 19)))
    page.wait_for_timeout(900)
    page.get_by_text('Naar de kaart', exact=True).click()
    page.wait_for_timeout(400)
    check('back on the map after the last level', page.locator('.avw .op').count() == 3 and not page.errors, str(page.errors))
    OPEN = "([n,d])=>{avVolgend=n;S.dif[2]=d;open(MEER[2].find(g=>g.name==='Wiebelavontuur'))}"
    page.evaluate(OPEN, [5, 1])
    page.wait_for_timeout(400)
    page.get_by_role('button', name='Moeilijk').click()
    page.wait_for_timeout(500)
    check('another difficulty starts the same level', page.evaluate("document.querySelector('.stage').nr") == 5 and page.evaluate(AV + '.d') == 2)
    page.evaluate(f"()=>{{const W={AV};W.levens=1;W.p.weer=1;W.p.dood=1}}")
    page.wait_for_selector('.win')
    page.wait_for_timeout(1000)
    page.get_by_text('Nog een keer', exact=True).click()
    page.wait_for_timeout(500)
    check('after losing one can try the same level again', page.evaluate("document.querySelector('.stage').nr") == 5 and page.evaluate(AV + '.levens') == 3)
    page.evaluate(OPEN, [5, 0])
    page.wait_for_timeout(400)
    check('easy shows no number of tries', 'Pogingen' not in page.locator('.avst').text_content())
    page.evaluate(OPEN, [6, 1])
    page.wait_for_timeout(400)
    page.evaluate(f"()=>{{const W={AV};W.p.x=15;W.p.y=2}}")
    page.wait_for_timeout(500)
    check('the game tells how to climb', 'springknop' in page.locator('.avhint').text_content(), page.locator('.avhint').text_content())
    cdp = page.context.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 6})
    page.evaluate("()=>{avVolgend=12;open(MEER[2].find(g=>g.name==='Wiebelavontuur'))}")
    page.wait_for_timeout(1500)
    n = page.evaluate("new Promise(r=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})")
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
    check('smooth enough on a slow tablet (at least 15 pictures a second)', n >= 15, str(n))
    print('     pictures a second at a sixth of the speed:', n)
    page.context.close()
    for w, h in ((1280, 800), (800, 1280), (960, 540), (600, 960), (390, 760), (360, 640), (760, 390)):
        page = start(w, h)
        page.evaluate("()=>{avVolgend=0;S.lvl=2;open(MEER[2].find(g=>g.name==='Wiebelavontuur'));const s=document.querySelector('.stage');s.kijk().p.pw='den'}")
        page.wait_for_timeout(500)
        page.add_style_tag(content='.avin{display:block!important}')
        r = page.evaluate("(()=>{const l=[...document.querySelectorAll('.avk>div')].map(e=>e.getBoundingClientRect()),o=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;return [l.length,l.every(q=>q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight&&q.width>=60),l.some((a,i)=>l.some((b,j)=>j>i&&o(a,b)))]})()")
        check(f'adventure buttons fit and do not overlap {w}x{h}', r == [4, True, False], str(r))
        page.context.close()

    # 3.4: names, sound buttons and music
    page = start(1280, 800, {'naam': 'Lies ', 'namen': ['Lies ', '<img src=x onerror=alert(1)>', 'Anne--Marie', 'Noor', 'Noor']})
    check('stored names are tidied and checked', page.evaluate('[S.naam,S.namen]') == ['Lies', ['Lies', 'Noor']], str(page.evaluate('[S.naam,S.namen]')))
    r = page.evaluate("(()=>{const a=document.querySelector('.hkn').getBoundingClientRect(),b=document.querySelector('.hoi').getBoundingClientRect();return a.right<=b.left||a.bottom<=b.top})()")
    check('the sound buttons do not cover the name on the start screen', r)
    page.evaluate('open(WIE)')
    page.wait_for_timeout(400)
    page.get_by_text('Nieuwe naam').click()
    page.wait_for_timeout(400)
    for k in 'bob':
        page.keyboard.press(k)
    page.get_by_text('Terug', exact=True).click()
    page.wait_for_timeout(400)
    for k in ('x', 'y', 'Enter'):
        page.keyboard.press(k)
    page.wait_for_timeout(300)
    check('typing after leaving the keyboard does nothing', page.evaluate('S.namen.join()') == 'Lies,Noor', page.evaluate('S.namen.join()'))
    page.get_by_text('Nieuwe naam').click()
    page.wait_for_timeout(400)
    page.get_by_text('é ë ï').click()
    page.get_by_role('button', name='Œ', exact=True).click()
    page.get_by_text('a b c').click()
    for k in 'mer':
        page.get_by_role('button', name=k, exact=True).click()
    page.get_by_text('Klaar', exact=True).click()
    page.wait_for_timeout(500)
    check('every letter on the keyboard can be used in a name', page.evaluate('S.naam') == 'Œmer', page.evaluate('S.naam'))
    page.evaluate("open(GAMES[1].find(g=>g.name==='Vier op een rij')||GAMES[1][0])")
    page.wait_for_timeout(400)
    b = page.locator('.bar .rb').count()
    page.evaluate("S.snd=true;S.muz=true")
    check('the game bar has buttons for the instruction, sound and music', page.locator('.bar .herh').count() == 1 and page.locator('.bar [aria-label=Muziek]').count() == 1, str(b))
    page.locator('.bar [aria-label=Muziek]').click()
    check('the music note only turns music off', page.evaluate('[S.muz,S.snd]') == [False, True])
    n = page.evaluate("MUZIEK.every(m=>{const l=stukNoten(m[3]);return l.length>20&&l.every((q,i)=>q.p>=21&&q.p<=108&&(!i||q.t>=l[i-1].t))&&l[0].t===0})")
    check('every music piece decodes and starts at once', n)
    check('no page errors in 3.4 screens', not page.errors, str(page.errors))
    page.context.close()

    # 3.5: findings of the third test round
    page = start(390, 760)
    page.evaluate("()=>{S.lvl=0;S.dif[0]=1;open(MEER[0].find(g=>g.name==='Letterregen'))}")
    page.wait_for_timeout(400)
    r = page.evaluate("[...document.querySelectorAll('.rkb button')].map(b=>{const q=b.getBoundingClientRect();return [q.width,q.height]})")
    check('Letterregen for 4-5: few big keys', 0 < len(r) <= 12 and min(min(q) for q in r) >= 44, str(r[:3]))
    page.evaluate("open(OVER)")
    page.wait_for_timeout(300)
    check('no speech button on a screen with nothing to say', not page.locator('.bar .herh').is_visible())
    page.evaluate("()=>{S.lvl=2;open(GAMES[2].concat(MEER[2]).find(g=>g.name==='Tafels')||GAMES[2][0])}")
    page.wait_for_timeout(300)
    r = page.evaluate("[...document.querySelectorAll('.bar button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect().height)")
    check('top bar buttons are big enough on a phone', min(r) >= 44, str(r))
    page.evaluate("()=>{Storage.prototype.setItem=()=>{throw new Error('vol')};S.lvl=0;save()}")
    page.wait_for_timeout(700)
    check('a full storage is told once', page.locator('.melding.vol').count() == 1)
    page.evaluate("()=>{Storage.prototype.setItem=function(k,v){};S.lvl=1;S.dif[1]=1;open(MEER[1].find(g=>g.name==='Letterregen'))}")
    page.wait_for_timeout(300)
    r = page.evaluate("Math.max(...[...document.querySelectorAll('.rkb button')].map(b=>b.getBoundingClientRect().bottom))<=innerHeight")
    check('Letterregen with digits and letters: every key on the screen', r)
    page.evaluate("()=>{S.lvl=1;S.dif[1]=2;open([].concat(...GAMES,...MEER).find(g=>g.name==='Namaken'))}")
    page.wait_for_timeout(300)
    r = page.evaluate("Math.max(...[...document.querySelectorAll('.row')].map(r=>r.getBoundingClientRect().bottom))<=document.querySelector('.ward .big').getBoundingClientRect().top")
    check('Namaken: the Klaar button covers no choices on a phone', r)
    check('no page errors in the 3.5 checks', not page.errors, str(page.errors))
    page.context.close()

    # 3.6: Louis de ontsnapper
    def lint(page, q, naar):
        # sleep de gesp van lint q opzij, of terug naar het paaltje
        box = page.locator('canvas').bounding_box()
        van, tot = q['gesp'], q['b'] if naar == 'dicht' else [q['a'][n] * .6 + q['b'][n] * .4 for n in (0, 1)]
        page.mouse.move(box['x'] + van[0], box['y'] + van[1])
        page.mouse.down()
        for f in (.3, .7, 1):
            page.mouse.move(box['x'] + van[0] + (tot[0] - van[0]) * f, box['y'] + van[1] + (tot[1] - van[1]) * f)
        page.mouse.up()

    page = start(390, 760)
    page.evaluate("()=>{S.lvl=2;S.dif[2]=2;open(MEER[2].find(g=>g.name==='Louis de ontsnapper'))}")
    page.wait_for_timeout(300)
    K = "document.querySelector('.stage').kijk()"
    page.evaluate("document.querySelector('.stage').snel=4")
    page.wait_for_function(K + ".weg", timeout=30000, polling=50)
    check('Louis runs away from the queue', page.evaluate(K + ".s") == 'ren')
    page.wait_for_timeout(300)
    check('Louis is not caught while he runs past you', page.evaluate(K + ".weg"))
    page.wait_for_function("(k=>k.kwijt>0)(" + K + ")", timeout=60000, polling=100)
    check('someone goes ahead when you stay away too long', page.evaluate(K + ".kwijt") > 0)
    for i in range(400):
        k = page.evaluate(K)
        if not k['weg']:
            break
        box = page.locator('canvas').bounding_box()
        page.mouse.click(box['x'] + k['l'][0], box['y'] + k['l'][1])
        page.wait_for_timeout(80)
    page.wait_for_function("!" + K + ".weg", timeout=30000, polling=50)
    check('tapping Louis catches him', page.evaluate(K + ".s") in ('gedragen', 'mee'))
    page.evaluate("document.querySelector('.stage').snel=1")
    page.mouse.click(200, 400)
    check('tapping while Louis stands with you does not leave the queue', page.evaluate(K + ".s") in ('gedragen', 'mee'))
    page.evaluate("document.querySelector('.stage').snel=4")
    for i in range(1500):
        if page.locator('.win').count():
            break
        k = page.evaluate(K)
        if k['weg']:
            box = page.locator('canvas').bounding_box()
            page.mouse.click(box['x'] + k['l'][0], box['y'] + k['l'][1])
        page.wait_for_timeout(60)
    check('the suitcase gets dropped off and the game is won', page.locator('.win .st i:not(.nt)').count() > 0)
    page.evaluate("()=>{S.lvl=1;S.dif[1]=1;open(MEER[1].find(g=>g.name==='Louis de ontsnapper'))}")
    page.wait_for_timeout(200)
    page.evaluate("document.querySelector('.stage').snel=10")
    page.wait_for_selector('.win', timeout=60000)
    check('doing nothing does not win: Louis is only caught when you go after him', page.locator('.win .st i:not(.nt)').count() == 0)
    page.evaluate("()=>{S.lvl=0;S.dif[0]=0;open(MEER[0].find(g=>g.name==='Louis de ontsnapper'))}")
    page.wait_for_timeout(200)
    page.evaluate("document.querySelector('.stage').snel=4")
    page.wait_for_function(K + ".weg", timeout=30000, polling=30)
    page.evaluate("document.querySelector('.stage').snel=1")
    page.wait_for_timeout(500)
    t0 = page.evaluate(K + ".tijd")
    for i in range(80):
        k = page.evaluate(K)
        if not k['weg']:
            break
        box = page.locator('canvas').bounding_box()
        if k['tip'] >= 0:
            lint(page, k['linten'][k['tip']], 'open')
        page.mouse.click(box['x'] + k['l'][0], box['y'] + k['l'][1])
        page.wait_for_timeout(150)
    check('following Louis closely catches him quickly', not page.evaluate(K + ".weg") and page.evaluate(K + ".tijd") - t0 < 10, str(page.evaluate(K + ".tijd") - t0))
    # 3.11: linten houden je tegen en gaan open en dicht door te slepen
    for w, h in ((1180, 800), (390, 760), (740, 360)):
        page.set_viewport_size({'width': w, 'height': h})
        page.evaluate("()=>{S.snd=false;S.lvl=1;S.dif[1]=1;open(MEER[1].find(g=>g.name==='Louis de ontsnapper'))}")
        page.wait_for_timeout(500)
        ok = []
        for i in range(page.evaluate(K + ".linten.length")):
            lint(page, page.evaluate(K)['linten'][i], 'open')
            ok.append(page.evaluate(K)['linten'][i]['open'])
        check(f'Louis: every ribbon can be dragged open ({w}x{h})', all(ok), str(ok))
        page.wait_for_timeout(600)
        ok = []
        for i in range(page.evaluate(K + ".linten.length")):
            lint(page, page.evaluate(K)['linten'][i], 'dicht')
            ok.append(not page.evaluate(K)['linten'][i]['open'])
        check(f'Louis: every ribbon can be dragged shut again ({w}x{h})', all(ok), str(ok))
    page.set_viewport_size({'width': 1180, 'height': 800})
    page.evaluate("()=>{S.lvl=0;S.dif[0]=0;open(MEER[0].find(g=>g.name==='Louis de ontsnapper'))}")
    page.wait_for_timeout(500)
    r = page.evaluate('''async()=>{const st=document.querySelector('.stage'),c=st.querySelector('canvas');let fout=0,om=0;st.snel=4;const t0=Date.now();
        while(Date.now()-t0<12000&&!document.querySelector('.win')){await new Promise(r=>requestAnimationFrame(r));const k=st.kijk();if(k.weg){om=1;const b=c.getBoundingClientRect();
        c.dispatchEvent(new PointerEvent('pointerdown',{clientX:b.left+k.l[0],clientY:b.top+k.l[1],bubbles:true,pointerId:1}))}
        const v=LVAK[k.cel];if(v!==undefined&&!k.linten[v].open)fout++}return [fout,om]}''')
    check('Louis: you never walk through a closed ribbon', r == [0, 1], str(r))
    # tikken naast een lint, met een vinger die dx pixels schuift: [loopt de speler, aantal open linten]
    r = page.evaluate('''async()=>{const uit={},wacht=n=>new Promise(r=>setTimeout(r,n));for(const dx of [0,6,14,20]){S.snd=false;S.lvl=2;S.dif[2]=2;open(MEER[2].find(g=>g.name==='Louis de ontsnapper'));await wacht(500);
        const st=document.querySelector('.stage'),c=st.querySelector('canvas');st.snel=8;while(!st.kijk().weg||st.kijk().s!=='kijk')await wacht(20);st.snel=1;const k=st.kijk(),b=c.getBoundingClientRect(),q=k.linten[4],X=b.left+(q.a[0]+q.b[0])/2,Y=b.top+q.a[1]+18,
        pe=(t,x,y,i=1)=>c.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,pointerId:i}));const v=k.ik;pe('pointerdown',X,Y);if(dx)pe('pointermove',X+dx,Y);pe('pointerup',X+dx,Y);await wacht(500);const n=st.kijk();
        uit[dx]=[Math.hypot(n.ik[0]-v[0],n.ik[1]-v[1])>15,n.linten.filter(z=>z.open).length];
        if(dx===20){const L=st.kijk().linten,w=L[1],z=L[6];pe('pointerdown',b.left+w.gesp[0],b.top+w.gesp[1],7);pe('pointerdown',b.left+z.gesp[0],b.top+z.gesp[1],8);pe('pointermove',b.left+z.gesp[0]-90,b.top+z.gesp[1],8);pe('pointerup',b.left+z.gesp[0]-90,b.top+z.gesp[1],8);uit.rust=st.kijk().linten[6].open;pe('pointerup',b.left+w.gesp[0],b.top+w.gesp[1],7)}}return uit}''')
    check('Louis: a tap near a ribbon that slides a little still walks and opens nothing', all(r[k] == [True, 0] for k in ('0', '6', '14', '20')), str(r))
    check('Louis: a resting finger does not block dragging a ribbon', r['rust'], str(r))
    page.evaluate("()=>{S.lvl=0;S.dif[0]=0;open(MEER[0].find(g=>g.name==='Louis de ontsnapper'))}")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.stage').snel=0;document.querySelector('.bar button').focus()")
    page.keyboard.press('ArrowDown')
    page.keyboard.press('Enter')
    page.keyboard.press(' ')
    page.keyboard.press('Enter')
    page.wait_for_timeout(100)
    n = page.evaluate(K + ".linten.filter(q=>q.open).length")
    page.locator('.vr').click()
    page.wait_for_timeout(500)
    page.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}))")
    page.evaluate("document.querySelector('.hulp').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))")
    check('Louis: keys do not move a ribbon behind the help', page.evaluate(K + ".linten.filter(q=>q.open).length") == n)
    page.locator('.hulp .big').last.click()
    page.wait_for_timeout(500)
    # een vinger die rust terwijl een ander het lint opent, en een lint open en dicht in één beweging
    r = page.evaluate('''async()=>{const wacht=n=>new Promise(r=>setTimeout(r,n));S.lvl=2;S.dif[2]=2;open(MEER[2].find(g=>g.name==='Louis de ontsnapper'));await wacht(500);const st=document.querySelector('.stage'),c=st.querySelector('canvas');
        st.snel=8;while(!st.kijk().weg||st.kijk().s!=='kijk')await wacht(20);st.snel=1;const b=c.getBoundingClientRect(),pe=(t,x,y,i)=>c.dispatchEvent(new PointerEvent(t,{clientX:b.left+x,clientY:b.top+y,bubbles:true,pointerId:i})),q=st.kijk().linten[4],
        mx=(q.a[0]+q.b[0])/2,y=q.gesp[1],x=q.gesp[0],v=st.kijk().ik;pe('pointerdown',x,y,1);pe('pointermove',x-80,y,1);const open1=st.kijk().linten[4].open;pe('pointermove',x,y,1);pe('pointerup',x,y,1);await wacht(400);const n=st.kijk(),loopt=Math.hypot(n.ik[0]-v[0],n.ik[1]-v[1])>5,dicht=!n.linten[4].open;
        pe('pointerdown',mx,y,7);pe('pointerdown',x,y,8);pe('pointermove',x-80,y,8);pe('pointerup',x-80,y,8);for(const d of [12,25])pe('pointermove',mx+d,y,7);pe('pointerup',mx+25,y,7);return [open1,dicht,!loopt,st.kijk().linten[4].open]}''')
    check('Louis: open and shut in one movement does not walk, and a resting finger does not close a ribbon', r == [True] * 4, str(r))
    page.evaluate("()=>{S.lvl=0;S.dif[0]=0;open(MEER[0].find(g=>g.name==='Louis de ontsnapper'))}")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.stage').snel=0")
    page.keyboard.press('ArrowDown')
    page.keyboard.press('Enter')
    check('Louis: Enter and space open and close a ribbon and do not leave the game', page.locator('.stage canvas').count() == 1 and page.evaluate(K + ".linten.filter(q=>q.open).length") == 1)
    check('no page errors in Louis de ontsnapper (2)', not page.errors, str(page.errors))
    check('no page errors in Louis de ontsnapper', not page.errors, str(page.errors))
    page.context.close()

    # 3.8: donker scherm
    CONTRAST = (pathlib.Path(__file__).resolve().parent / 'contrast.js').read_text()
    page = start(1000, 700)
    page.wait_for_timeout(500)
    check('light by default when the tablet is light', page.evaluate("document.documentElement.classList.contains('ww-donker')") is False)
    knop = page.locator('.hkn button[aria-label="Donker scherm"]')
    check('the start screen has a button for the dark screen', knop.count() == 1)
    knop.click()
    page.wait_for_timeout(200)
    check('the button turns the dark screen on', page.evaluate("document.documentElement.classList.contains('ww-donker')"))
    check('the choice is saved on the tablet', page.evaluate("JSON.parse(localStorage.getItem('wiebelwoud1')).donker") is True)
    check('the button says it is pressed, with the same name', page.locator('.hkn button[aria-label="Donker scherm"][aria-pressed="true"]').count() == 1)
    check('the browser bar turns dark too', page.evaluate("document.querySelector('meta[name=theme-color]').content") == '#12232a')
    lum = "(s=>{const v=s.match(/[\\d.]+/g).map(Number);return (v[0]*.3+v[1]*.59+v[2]*.11)/255})(getComputedStyle(document.querySelector('.home')).backgroundColor)"
    check('the start screen is dark', page.evaluate(lum) < .3, str(page.evaluate(lum)))
    page.reload()
    page.wait_for_timeout(300)
    check('the dark screen stays on after starting again', page.evaluate("document.documentElement.classList.contains('ww-donker')"))
    laag = []
    for a in range(5):
        for b in (0, 1):
            page.evaluate(f"()=>{{S.snd=false;S.lvl={a};S.blad={b};home()}}")
            page.wait_for_timeout(120)
            laag += [f'home {a}/{b}: ' + x for x in page.evaluate(CONTRAST)]
    for scr in ('OVER', 'WIE', 'KLEED', 'STK'):
        page.evaluate(f"open({scr})")
        page.wait_for_timeout(150)
        laag += [scr + ': ' + x for x in page.evaluate(CONTRAST)]
    for a in range(5):
        for i in range(page.evaluate(f"GAMES[{a}].concat(MEER[{a}]).length")):
            for d in range(3):
                page.evaluate(f"()=>{{S.lvl={a};open(GAMES[{a}].concat(MEER[{a}])[{i}],{d})}}")
                page.wait_for_timeout(150)
                laag += [page.evaluate(f"GAMES[{a}].concat(MEER[{a}])[{i}].name") + f' ({d + 1}): ' + x for x in page.evaluate(CONTRAST)]
    check('in the dark every text on every screen and game start is easy to read', not laag, '; '.join(laag[:8]))
    page.evaluate("()=>{const G=GAMES[0].find(g=>g.name==='Bubbels');open(G)}")
    page.wait_for_timeout(300)
    sky = page.evaluate("(()=>{const c=document.querySelector('.stage canvas'),x=c.getContext('2d'),d=x.getImageData(c.width/2,c.height/3,1,1).data;return (d[0]*.3+d[1]*.59+d[2]*.11)/255})()")
    check('the big sky of a drawn game is darker in the dark', sky < .55, str(sky))
    page.evaluate("()=>{S.lvl=0;home()}")
    page.wait_for_timeout(400)
    page.locator('.hkn button[aria-label="Donker scherm"]').click()
    page.wait_for_timeout(200)
    check('the button turns the light screen back on', page.locator('.hkn button[aria-label="Donker scherm"][aria-pressed="false"]').count() == 1 and page.evaluate("document.documentElement.classList.contains('ww-donker')") is False and page.evaluate("JSON.parse(localStorage.getItem('wiebelwoud1')).donker") is False)
    # things that only show while playing keep their colours in the dark (found by a test agent in 3.8)
    page.evaluate("()=>{S.donker=true;donkerZet()}")
    kl = "s=>{const e=document.querySelector(s);return e?getComputedStyle(e).backgroundColor:null}"
    def spel(naam):
        page.evaluate("n=>{const g=[].concat(...GAMES,...MEER).find(x=>x.name===n);S.lvl=GAMES.findIndex((l,i)=>l.concat(MEER[i]).includes(g));S.dif[S.lvl]=0;open(g)}", naam)
        page.wait_for_timeout(400)
    spel('Japanse puzzel')
    page.locator('.jap button').nth(page.evaluate("document.querySelector('.stage').sol.indexOf(1)")).click()
    check('Japanse puzzel: a filled cell is pink in the dark', page.evaluate(kl, '.jap .vol') in ('rgb(194, 56, 107)',), str(page.evaluate(kl, '.jap .vol')))
    spel('Sommen')
    for b in page.locator('.ans').all():
        b.click()
        page.wait_for_timeout(60)
        if page.locator('.ans.yes').count():
            break
    groen = page.evaluate(kl, '.ans.yes')
    check('Sommen: the right answer turns green in the dark', groen is not None and (lambda v: v[1] > v[0] + 30 and v[1] > v[2] + 30)([int(x) for x in re.findall(r'\d+', groen)[:3]]), str(groen))
    spel('Schaduw')
    check('Schaduw: the shadow stays black in the dark', 'brightness(0)' in page.evaluate("getComputedStyle(document.querySelector('.zwart svg')).filter"))
    achter = page.evaluate("(s=>{const v=s.match(/[\\d.]+/g).map(Number);return (v[0]*.3+v[1]*.59+v[2]*.11)/255})(getComputedStyle(document.querySelector('.zwart')).backgroundColor)")
    check('Schaduw: the black shadow has a light card behind it in the dark', achter > .75, str(achter))
    spel('Schaken')
    vak = page.evaluate("(s=>{const v=s.match(/[\\d.]+/g).map(Number);return (v[0]*.3+v[1]*.59+v[2]*.11)/255})(getComputedStyle(document.querySelector('.schaak')).backgroundColor)")
    check('Schaken: the light squares stay light in the dark', vak > .7, str(vak))
    page.evaluate("()=>{delete S.donker;home()}")
    page.wait_for_timeout(300)
    page.evaluate("()=>{window._oud=document.querySelector('.home');nachtVeranderd()}")
    check('a change of the tablet that changes nothing does not draw the start screen again', page.evaluate("document.querySelector('.home')===window._oud"))
    page.evaluate("()=>{S.donker=true;donkerZet()}")
    spel('Dammen')
    p2 = page.evaluate("(()=>{const e=document.querySelector('.p2 i');return e?getComputedStyle(e).backgroundColor:null})()")
    check('Dammen: the other pieces stay green in the dark', p2 is not None and (lambda v: v[1] > v[0] and v[1] > v[2])([int(x) for x in re.findall(r'\d+', p2)[:3]]), str(p2))
    spel('Doolhof')
    vloer = page.evaluate("(()=>{const c=document.querySelector('.stage canvas'),x=c.getContext('2d'),w=c.width,h=c.height;let best=0;for(let i=1;i<40;i++){const d=x.getImageData(w*i/40,h/2,1,1).data;best=Math.max(best,(d[0]*.3+d[1]*.59+d[2]*.11)/255)}return best})()")
    check('Doolhof: the floor of the maze stays light, so the walls can be seen', vloer > .7, str(vloer))
    check('no page errors with the dark screen', not page.errors, str(page.errors))
    page.context.close()
    page = start(600, 900, scheme='dark')
    check('dark by itself when the tablet is set to dark', page.evaluate("document.documentElement.classList.contains('ww-donker')"))
    page.context.close()
    page = start(600, 900, saved={'donker': False}, scheme='dark')
    check('your own choice for light wins over a dark tablet', page.evaluate("document.documentElement.classList.contains('ww-donker')") is False)
    page.context.close()

    # 3.9: start screen without the label, chess for more ages, captured pieces, en passant explained
    page = start(390, 760)
    page.wait_for_timeout(400)
    check('the start screen has no "Kleed mij aan" label any more', page.locator('.me b').count() == 0 and 'Kleed mij aan' not in page.inner_text('body'))
    check('tapping the Wiebel still opens the dressing room', page.locator('.me[aria-label="Kleed jouw Wiebel aan"]').count() == 1)
    for a in range(5):
        for bl in (0, 1):
            page.evaluate(f"()=>{{S.lvl={a};S.blad={bl};home()}}")
            page.wait_for_timeout(120)
            r = page.evaluate("(()=>{const g=document.querySelector('.grid').getBoundingClientRect(),m=document.querySelector('.side').getBoundingClientRect(),t=[...document.querySelectorAll('.grid .tile')].map(e=>e.getBoundingClientRect().bottom);return [g.top-m.bottom, Math.max(...t), innerHeight]})()")
            check(f'phone {a}/{bl}: the games follow right under the top part and fit on the screen', r[0] < 30 and r[1] <= r[2] + 1, str(r))
    page.wait_for_timeout(500)
    page.locator('.me').click()
    page.wait_for_timeout(300)
    check('the dressing room opens from the Wiebel', page.evaluate("!!document.querySelector('.stage') && document.querySelector('.bar h1').textContent.includes('Aankleden')"))
    page.context.close()

    page = start(1000, 700)
    check('Schaken is there for 8-9, 10-11 and 12+', page.evaluate("[MEER[2],GAMES[3],MEER[4]].every(l=>l.includes(SCHAAK)) && ![0,1].some(a=>GAMES[a].concat(MEER[a]).includes(SCHAAK))"))
    for a, want in ((2, 'Makkelijk'), (3, 'Makkelijk'), (4, 'Gewoon')):
        page.evaluate(f"()=>{{S.snd=false;S.lvl={a};S.dif[{a}]=2;open(SCHAAK)}}")
        page.wait_for_timeout(200)
        check(f'Schaken starts on {want} for age group {a}', page.locator('.dif button.on').inner_text() == want)
    page.wait_for_timeout(500)
    page.locator('.dif button', has_text='Moeilijk').click()
    page.wait_for_timeout(200)
    check('a chosen difficulty for Schaken is kept for Schaken only', page.evaluate("S.gd['Schaken|4']===2 && S.dif[4]===2") and page.locator('.dif button.on').inner_text() == 'Moeilijk')
    page.evaluate("()=>{S.dif[4]=0;home();open(SCHAAK)}")
    page.wait_for_timeout(200)
    check('Schaken remembers its own difficulty', page.locator('.dif button.on').inner_text() == 'Moeilijk')
    page.evaluate("()=>{S.lvl=3;open(SCHAAK,0)}")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.stage').laad('1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 Nf6 5. Nf3 Bf5 6. Bc4 e6 7. Bd2 c6 8. Nd5 Qd8 9. Nxf6+ gxf6 10. Bxe6 fxe6 11. O-O Bxc2 12. Qxc2 Qxd4 13. Nxd4 Bc5')")
    page.wait_for_timeout(100)
    v = page.evaluate("(()=>{const [a,b]=[...document.querySelectorAll('.vang')],r=document.querySelector('.schaak').getBoundingClientRect(),A=a.getBoundingClientRect(),B=b.getBoundingClientRect();return [a.querySelectorAll('svg').length,b.querySelectorAll('svg').length,A.right<=r.left&&B.right<=r.left,A.top<B.top,b.getAttribute('aria-label'),Math.round(r.width/8)]})()")
    check('Schaken on a wide screen: the taken pieces stand left of a full-size board, the Wiebel\'s on top', v[:4] == [5, 5, True, True] and v[4] == 'Jij pakte 5 stukken' and v[5] >= 58, str(v))
    page.set_viewport_size({'width': 390, 'height': 760})
    page.wait_for_timeout(300)
    v = page.evaluate("(()=>{const [a,b]=[...document.querySelectorAll('.vang')],r=document.querySelector('.schaak').getBoundingClientRect();return [a.getBoundingClientRect().bottom<=r.top,b.getBoundingClientRect().top>=r.bottom]})()")
    check('Schaken standing up: the pieces the Wiebel took are above the board and yours below it', v == [True, True], str(v))
    page.set_viewport_size({'width': 1000, 'height': 700})
    page.wait_for_timeout(300)
    page.evaluate("document.querySelector('.stage').laad('rnbqkbnr/ppp1pppp/8/8/3p4/8/PPPPPPPP/RNBQKBNR w KQkq - 0 3')")
    page.evaluate("()=>{window._r=Math.random;Math.random=()=>0.01}")
    page.locator('.schaak [aria-label="e2"]').click()
    page.locator('.schaak [aria-label="e4"]').click()
    page.wait_for_timeout(2500)
    page.evaluate("()=>{Math.random=window._r}")
    ep = page.evaluate("[document.querySelector('.stage').ch.history().slice(-1)[0], document.querySelector('.hint').textContent, [...document.querySelectorAll('.schaak .net')].map(b=>b.getAttribute('aria-label')).sort().join(), document.querySelector('.schaak [aria-label=e4]').innerHTML, [...document.querySelectorAll('.schaak .weg')].map(b=>b.getAttribute('aria-label')).join()]")
    check('Schaken: when the Wiebel takes en passant, it says so and marks where your pawn was', ep[0] == 'dxe3' and 'En passant' in ep[1] and ep[2] == 'd4,e3' and ep[3] == '' and ep[4] == 'e4', str(ep))
    page.locator('.onder button', has_text='Zet terug').click()
    page.wait_for_timeout(100)
    check('Schaken: Zet terug after en passant brings both pawns back', page.evaluate("document.querySelector('.stage').ch.fen().split(' ')[0]") == 'rnbqkbnr/ppp1pppp/8/8/3p4/8/PPPPPPPP/RNBQKBNR')
    # Moeilijker! on the win screen raises the level of Schaken itself (found by the test agent)
    page.evaluate("()=>{S.lvl=2;delete S.gd['Schaken|2'];S.dif[2]=0;open(SCHAAK)}")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.stage').laad('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1')")
    page.locator('.schaak [aria-label="a1"]').click()
    page.locator('.schaak [aria-label="a8"]').click()
    page.wait_for_timeout(2600)
    page.locator('.win button', has_text='Moeilijker!').click()
    page.wait_for_timeout(300)
    check('Moeilijker! after a win in Schaken opens Schaken on Gewoon and leaves the other games alone', page.evaluate("S.gd['Schaken|2']===1 && S.dif[2]===0") and page.locator('.dif button.on').inner_text() == 'Gewoon')
    page.evaluate("()=>{S.lvl=3;open(SCHAAK,0)}")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.stage').laad('8/8/8/8/8/2k5/p7/6K1 b - - 0 1')")
    zet = page.evaluate("(()=>{const s=document.querySelector('.stage'),ch=s.ch,o=Math.random;let p=new Set();for(let i=0;i<40;i++){Math.random=()=>i/40;ch.load('8/8/8/8/8/2k5/p7/6K1 b - - 0 1');const z=ch.moves({verbose:true}).filter(m=>!m.promotion||m.promotion==='q');z.forEach(m=>m.promotion&&p.add(m.promotion))}Math.random=o;return [...p].join()})()")
    check('Schaken: the Wiebel only ever promotes a pawn to a queen', zet == 'q' and 'promotion === \'q\'' in open('src/open.js', encoding='utf-8').read(), zet)
    check('no page errors in the 3.9 checks', not page.errors, str(page.errors))
    page.context.close()
    page = start(640, 360)
    page.evaluate("()=>{S.snd=false;S.lvl=3;open(SCHAAK)}")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.stage').laad('1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5')")
    page.wait_for_timeout(100)
    z = page.evaluate("(()=>{const b=document.querySelector('.schaak').getBoundingClientRect(),v=[...document.querySelectorAll('.vang')].map(e=>e.getBoundingClientRect());return [Math.round(b.width/8), v.every(r=>r.right<=b.left), v[0].top<v[1].top]})()")
    check('Schaken on a phone on its side: full-size board, taken pieces on the left, the Wiebel\'s on top', z[0] >= 35 and z[1] and z[2], str(z))
    # other board games keep their side columns on a phone on its side (found by the test agent)
    page.set_viewport_size({'width': 700, 'height': 470})
    page.evaluate("()=>{S.lvl=0;open(GAMES[0].find(g=>g.name==='Kiekeboe'),1)}")
    page.wait_for_timeout(400)
    k = page.evaluate("(()=>{const s=document.querySelector('.stage'),h=document.querySelector('.hint span').getBoundingClientRect();return [parseFloat(s.style.getPropertyValue('--zij')), h.left>=0 && h.right<=innerWidth]})()")
    check('Kiekeboe on a phone on its side keeps its side column for the hint', k[0] >= 140 and k[1], str(k))
    # with 15 taken pieces a side the rows stay on the screen and off the board, also on a big tablet standing up
    LANG = '1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8 19. Bxb7 Rxb7 20. Qa4+ Kf8 21. Qxa6 Rb5 22. Qxh6+ Rxh6 23. cxb5 Rxh3 24. Rxh3 Ne7 25. Re3 Nf5 26. Kd1 Nxe3+ 27. Kd2 Nd5 28. Kc1 c6 29. bxc6 Nc3 30. e6 fxe6 31. e4 Nxe4 32. Kb1 Ke7 33. Kb2 Kf8 34. Ka2 Nf6 35. a4 Ne4 36. Rg1 Nd2 37. Rc1 Nf1 38. Rxf1+ Kg8 39. Kb1 Kh8 40. c7 Kg8 41. Kc2 Kg7 42. Rf3 Kg6 43. Rf7 Kxf7 44. Kc3 e5 45. a5 Kg6 46. c8=Q e4 47. Qb8 e3 48. Qc8 e2 49. Qd7 e1=Q+ 50. Kd3 Qxa5 51. Qg7+ Kxg7 52. Kc4 Qc3+ 53. Kxc3 *'
    for w, h in ((1024, 1366), (568, 320), (800, 560), (320, 568)):
        page.set_viewport_size({'width': w, 'height': h})
        page.evaluate("()=>{S.lvl=3;open(SCHAAK,0)}")
        page.wait_for_timeout(400)
        page.evaluate("p=>document.querySelector('.stage').laad(p)", LANG)
        page.wait_for_timeout(150)
        v = page.evaluate("(()=>{const R=e=>e.getBoundingClientRect(),bd=R(document.querySelector('.schaak')),hit=(a,b)=>a.left<b.right-.5&&b.left<a.right-.5&&a.top<b.bottom-.5&&b.top<a.bottom-.5;return [...document.querySelectorAll('.vang')].map(e=>{const a=R(e);return [e.querySelectorAll('svg').length,a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight,!hit(a,bd),[...e.querySelectorAll('svg')].every(q=>R(q).left>=a.left-.5&&R(q).right<=a.right+.5)]})})()")
        check(f'Schaken {w}x{h}: 15 taken pieces a side stay on the screen, inside their row and off the board', v == [[15, True, True, True], [15, True, True, True]], str(v))
    page.context.close()

    # 3.10: bigger chess pieces, the biggest board per screen, two rows instead of tiny pieces
    page = start(360, 640)
    page.evaluate("()=>{S.snd=false;S.lvl=3;open(SCHAAK,0)}")
    page.wait_for_timeout(500)
    st = page.evaluate("(()=>{const s=document.querySelector('.schaak [aria-label=e1] svg'),c=s.parentElement.getBoundingClientRect(),r=s.getBoundingClientRect();return [s.getAttribute('viewBox'), r.height/c.height]})()")
    check('Schaken: the pieces fill most of their square, with their shapes kept', st[0] == '13 3 74 90' and st[1] > .9, str(st))
    page.evaluate("p=>document.querySelector('.stage').laad(p)", LANG)
    page.wait_for_timeout(150)
    v = page.evaluate("(()=>{const b=document.querySelector('.schaak').getBoundingClientRect(),v=[...document.querySelectorAll('.vang')].map(e=>e.getBoundingClientRect());return [Math.round(b.width/8), v.every(r=>r.right<=b.left&&r.left>=0), v[0].top<v[1].top, v[1].bottom<=b.bottom+1]})()")
    check('Schaken on a small phone standing up: the board is about as big as in 3.8, the taken pieces in a column on the left', v[0] >= 37 and all(v[1:]), str(v))
    page.set_viewport_size({'width': 568, 'height': 320})
    page.wait_for_timeout(300)
    v = page.evaluate("(()=>{const R=e=>e.getBoundingClientRect(),h=R(document.querySelector('.hint span')),hit=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;const v=[...document.querySelectorAll('.vang')];return [v.every(e=>e.classList.contains('twee')), v.every(e=>!hit(R(e),h)), parseFloat(v[0].style.getPropertyValue('--z'))]})()")
    check('Schaken on a phone on its side with 15 taken pieces a side: two rows of readable pieces, clear of the hint', v[0] and v[1] and v[2] >= 20, str(v))
    page.context.close()

    # 3.10: every taken piece measured at phone sizes with many captures (found by the test agent)
    VANG = (pathlib.Path(__file__).resolve().parent / 'vang.js').read_text()
    PARTIJEN = {"12": "1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8 19. Bxb7 Rxb7 20. Qa4+ Kf8 21. Qxa6 Rb5 22. Qxh6+ Rxh6 23. cxb5 Rxh3 24. Rxh3 Ne7 25. Re3 Nf5 26. Kd1 Nxe3+ 27. Kd2 Nd5 28. Kc1 c6 29. bxc6 Nc3 30. e6 fxe6 31. e4 Nxe4 *", "14": "1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8 19. Bxb7 Rxb7 20. Qa4+ Kf8 21. Qxa6 Rb5 22. Qxh6+ Rxh6 23. cxb5 Rxh3 24. Rxh3 Ne7 25. Re3 Nf5 26. Kd1 Nxe3+ 27. Kd2 Nd5 28. Kc1 c6 29. bxc6 Nc3 30. e6 fxe6 31. e4 Nxe4 32. Kb1 Ke7 33. Kb2 Kf8 34. Ka2 Nf6 35. a4 Ne4 36. Rg1 Nd2 37. Rc1 Nf1 38. Rxf1+ Kg8 39. Kb1 Kh8 40. c7 Kg8 41. Kc2 Kg7 42. Rf3 Kg6 43. Rf7 Kxf7 44. Kc3 e5 45. a5 Kg6 46. c8=Q e4 47. Qb8 e3 48. Qc8 e2 49. Qd7 e1=Q+ 50. Kd3 Qxa5 *", "15": "1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8 19. Bxb7 Rxb7 20. Qa4+ Kf8 21. Qxa6 Rb5 22. Qxh6+ Rxh6 23. cxb5 Rxh3 24. Rxh3 Ne7 25. Re3 Nf5 26. Kd1 Nxe3+ 27. Kd2 Nd5 28. Kc1 c6 29. bxc6 Nc3 30. e6 fxe6 31. e4 Nxe4 32. Kb1 Ke7 33. Kb2 Kf8 34. Ka2 Nf6 35. a4 Ne4 36. Rg1 Nd2 37. Rc1 Nf1 38. Rxf1+ Kg8 39. Kb1 Kh8 40. c7 Kg8 41. Kc2 Kg7 42. Rf3 Kg6 43. Rf7 Kxf7 44. Kc3 e5 45. a5 Kg6 46. c8=Q e4 47. Qb8 e3 48. Qc8 e2 49. Qd7 e1=Q+ 50. Kd3 Qxa5 51. Qg7+ Kxg7 52. Kc4 Qc3+ 53. Kxc3 *", "ongelijk": "1. h3 e5 2. b4 Bxb4 3. a3 Bxd2+ 4. Qxd2 b5 5. Qe3 Qf6 6. Qd2 Qxf2+ 7. Kd1 Qxg2 8. Rh2 Qxf1+ 9. Qe1 Qxe2+ 10. Rxe2 Nc6 11. Qg3 h6 12. Rg2 Ba6 13. h4 d5 14. h5 Ke7 15. Re2 Rf8 16. c4 bxc4 17. Be3 Ra8 18. Bc5+ Kd8 19. Qf2 e4 20. Raa2 Ne5 21. Nf3 Nxf3 22. Re1 Nxe1 23. Nd2 Nf3 24. Bf8 Nxd2 25. Kc1 Rc8 26. Kc2 Nf1 27. Ra1 Ke8 28. Qh2 Nxh2 29. Be7 Nxe7"}
    page = start(375, 667)
    page.evaluate("()=>{S.snd=false;S.lvl=3;open(SCHAAK,0)}")
    page.wait_for_timeout(500)
    fout = []
    for w, h in ((320, 568), (360, 568), (360, 640), (375, 548), (375, 568), (375, 667), (390, 548), (414, 548), (568, 320), (750, 342), (768, 1024), (704, 560), (768, 700), (848, 700)):
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(150)
        for k, partij in PARTIJEN.items():
            page.evaluate("p=>document.querySelector('.stage').laad(p)", partij)
            page.wait_for_timeout(50)
            fout += [f'{w}x{h} {k}: {x}' for x in page.evaluate(VANG)]
    check('Schaken: with 12 to 15 taken pieces a side every piece fits its row, readable and clear of everything, on phones and tablets', not fout, '; '.join(fout[:6]))
    # 3.12: with room beside the board nothing overlaps, and a side with few pieces never overlaps because of the other side
    STAP = "(()=>[...document.querySelectorAll('.vang')].map(e=>{const s=[...e.querySelectorAll('svg')].map(q=>q.getBoundingClientRect());return s.every((a,i)=>s.every((b,j)=>j<=i||a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1))}))()"
    r = {}
    for w, h, k in ((848, 700, '15'), (768, 700, '15'), (768, 700, 'ongelijk'), (704, 560, 'ongelijk'), (320, 568, 'ongelijk')):
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(150)
        page.evaluate("p=>document.querySelector('.stage').laad(p)", PARTIJEN[k])
        r[f'{w}x{h} {k}'] = page.evaluate(STAP)
    check('Schaken: the taken pieces use the room beside the board and do not overlap', all(v[1] and (v[0] or k.endswith('ongelijk')) for k, v in r.items()), str(r))
    # the measuring itself notices a hidden, covered or wrong piece
    r = page.evaluate('''vang=>{const meet=eval(vang),uit=[],e=[...document.querySelectorAll('.vang')],q=()=>e[0].querySelectorAll('svg')[1],oud=e[0].innerHTML,doe=(f,w)=>{f();uit.push(meet().includes(w));e[0].innerHTML=oud;e[0].style.opacity=''};
        uit.push(meet().length===0);doe(()=>{q().style.visibility='hidden'},'hidden0');doe(()=>{e[0].style.opacity=0},'hidden0');doe(()=>{q().outerHTML=stuk('k',true,1)},'wrongpiece0');doe(()=>{q().outerHTML=stuk('r',false,1)},'wrongpiece0');
        const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99';doe(()=>document.body.appendChild(d),'covered0');d.remove();return uit}''', VANG)
    check('the check of the taken pieces notices a hidden, covered or wrong piece', all(r), str(r))
    # 3.12: every button of the top bar stays on the screen on small screens on their side, also with many stars, and the
    # bar stays one row, so that the games keep their height (a bar of two rows once made the boards tiny in a split screen)
    fout = []
    for w, h in ((360, 340), (412, 395), (430, 410), (479, 320), (480, 320), (500, 414), (560, 320), (561, 320), (561, 481), (568, 320), (600, 500), (640, 360), (641, 360), (660, 400), (661, 400), (667, 375), (740, 360), (780, 500), (781, 500), (1024, 768), (320, 568), (360, 640)):
        page.set_viewport_size({'width': w, 'height': h})
        fout += page.evaluate('''()=>[0,888,9999].flatMap(n=>GAMES.flatMap((L,a)=>L.concat(MEER[a]).filter(G=>{S.lvl=a;S.ster[a]=n;open(G);const v=[...document.querySelectorAll('.bar button,.bar .cnt')].map(e=>e.getBoundingClientRect()).filter(q=>q.width);
            return innerWidth>innerHeight&&document.querySelector('.stage').clientHeight<innerHeight-(innerHeight>480?76:60)||v.some((q,i)=>q.left<-.5||q.right>innerWidth+.5||q.width<33.5||v.some((z,j)=>j>i&&q.left<z.right-1&&z.left<q.right-1&&q.top<z.bottom-1&&z.top<q.bottom-1))}).map(G=>innerWidth+'x'+innerHeight+' '+n+' '+G.name)))''')
    check('every button of the top bar stays on the screen in every game, in one row on screens on their side', not fout, f'{len(fout)}: ' + '; '.join(fout[:200:25]))
    check('no page errors in the 3.12 checks', not page.errors, str(page.errors))
    page.context.close()

if bad:
    sys.exit(f'\n{len(bad)} problems: ' + '; '.join(bad))
print('All earlier bugs are still fixed.')
