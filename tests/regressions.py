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

    def start(w=1280, h=800, saved=None):
        context = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True)
        page = context.new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        if saved is not None:
            page.add_init_script(f"localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(saved))})")
        page.goto(URL)
        return page

    def go(page, name, age, level=2, wait=350):
        page.evaluate('([n,a,d])=>{S.lvl=a;S.dif[a]=d;open(GAMES[a].concat(MEER[a]).find(g=>g.name===n))}', [name, age, level])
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
    wrong = sorted({w for w in words if re.search(r'shit|shemale|bitch|^beff|^rukk|^piss|^zeik|^mongool|^hufter|^temeier|^sodom|^orgie|^pedo|^vulva|neuk|^hoer|^slet|^kut|^lul|fuck', w)})
    check('word list is suitable for children', not wrong, str(wrong[:20]))
    sets = page.evaluate("[2,3,4].map(a=>MEER[a].find(g=>g.name==='Quiz').L)")
    check('Quiz: every level is different', all(len(set(s)) == 3 for s in sets))
    ponds = page.evaluate("""()=>{let n=0;const a=CanvasRenderingContext2D.prototype,o=a.ellipse;S.lvl=4;const G=MEER[4].find(g=>g.name==='Eikelgolf');return new Promise(async ja=>{for(let k=0;k<30;k++){let h=0;a.ellipse=function(){h=1;return o.apply(this,arguments)};S.dif[4]=2;open(G);await new Promise(r=>setTimeout(r,70));n+=h}a.ellipse=o;home();ja(n)})}""")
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

if bad:
    sys.exit(f'\n{len(bad)} problems: ' + '; '.join(bad))
print('All earlier bugs are still fixed.')
