"""Checks that bugs found earlier stay fixed. Usage: python3 tests/regressions.py"""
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

if bad:
    sys.exit(f'\n{len(bad)} problems: ' + '; '.join(bad))
print('All earlier bugs are still fixed.')
