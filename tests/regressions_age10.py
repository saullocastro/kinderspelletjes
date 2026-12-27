"""Checks for the word games, puzzles and programming games of version 3.13. Usage: python3 tests/regressions_age10.py"""
import functools
import itertools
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


# Nonogram solver that knows nothing about the game: counts the solutions, but stops at two
def groups(line):
    return tuple(len(list(g)) for v, g in itertools.groupby(line) if v)


@functools.lru_cache(None)
def fits(clue, n):
    free = n - sum(clue) - len(clue) + 1
    out = []
    for gaps in itertools.combinations(range(free + len(clue)), len(clue)):
        cells = [0] * n
        for i, (g, k) in enumerate(zip(gaps, clue)):
            at = g + sum(clue[:i])
            cells[at:at + k] = [1] * k
        out.append(tuple(cells))
    return out


def solutions(rows):
    n = len(rows)

    def go(a, b):
        a, b = [list(x) for x in a], [list(x) for x in b]
        changed = True
        while changed:
            changed = False
            for x, y in ((a, b), (b, a)):
                for i in range(n):
                    for j in range(n):
                        seen = {line[j] for line in x[i]}
                        keep = [line for line in y[j] if line[i] in seen]
                        if len(keep) < len(y[j]):
                            y[j], changed = keep, True
        if any(not x for x in a + b):
            return 0
        i = max(range(n), key=lambda i: len(a[i]))
        if len(a[i]) == 1:
            return 1
        total = 0
        for line in a[i]:
            total += go(a[:i] + [[line]] + a[i + 1:], b)
            if total > 1:
                break
        return total
    return go([fits(groups(r), n) for r in rows], [fits(groups(c), n) for c in zip(*rows)])


with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1280, h=800, saved=None, fast=1):
        context = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='nl-NL')
        page = context.new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        if fast > 1:
            page.add_init_script(f"(()=>{{const s=window.setTimeout.bind(window);window.setTimeout=(f,t,...a)=>s(f,(t||0)/{fast},...a);const d=Date.now.bind(Date),o=d();Date.now=()=>o+(d()-o)*{fast}}})()")
        if saved is not None:
            page.add_init_script(f"localStorage.getItem('wiebelwoud1')||localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(saved))})")
        page.goto(URL)
        return page

    def go(page, name, age, level=2, wait=150):
        page.evaluate('([n,a,d])=>{S.lvl=a;S.dif[a]=d;delete S.bew;const g=GAMES[a].concat(MEER[a]).find(g=>g.name===n);S.gd[n+"|"+a]=d;open(g)}', [name, age, level])
        page.wait_for_timeout(wait)

    def done(page, name):
        check(name + ': no errors', not page.errors, str(page.errors))
        page.context.close()

    page = start(fast=20)
    # Lists of words and facts
    r = page.evaluate("""()=>{const L=new Set(woordenlijst()),dub=l=>l.filter((x,i)=>l.indexOf(x)!==i);return {
      mist:'niks heksje klapbes marsje vloekt zaadje hoera jodium behang tyfoon pikdonker wipkip'.split(' ').filter(w=>!L.has(w)&&w.length<8),
      fout:'hoer hoeren klit pijpen ruk kut gekloot'.split(' ').filter(w=>L.has(w)),
      steden:STAD.concat([PLAATS]).map(s=>dub(s.map(x=>x[0]))).flat(),hoofd:STAD.map(s=>dub(s.map(x=>x[1]))).flat(),n:STAD.map(s=>s.length),
      prov:PLAATS.filter(x=>!STAD[0].some(s=>s[0]===x[1])&&['Utrecht','Groningen'].indexOf(x[1])<0),
      eng:ENG2.concat([Object.keys(ENG).concat(Object.keys(ENGP)).map(k=>[k])]).map(s=>dub(s.map(x=>x[0]))).flat(),en:ENG2.map(s=>s.length),
      eng2:ENG2.map(s=>dub(s.map(x=>x[1]))).flat(),val:ENG2[1].filter(x=>x[2]&&x[1]===x[2]),plaat:Object.keys(ENGP).filter(k=>!stSvg(k)||!/<svg/.test(stSvg(k))),
      clue:dub(CLUE[0].concat(CLUE[1]).map(x=>x[0])),verklapt:CLUE[0].concat(CLUE[1]).filter(x=>x[1].toLowerCase().indexOf(x[0])>=0||!/^[a-z]+$/.test(x[0])),geheim:CLUE[0].concat(CLUE[1]).filter(x=>x[0].length<8).length,
      soort:Object.keys(SOORTEN).map(k=>dub(SOORTEN[k].split(' '))).flat()}}""")
    check('good words are in the word list', not r['mist'], str(r['mist']))
    check('unsuitable words are not in the word list', not r['fout'], str(r['fout']))
    check('Hoofdsteden: many places, nothing twice', min(r['n'][1:]) >= 36 and not r['steden'] and not r['hoofd'], str(r))
    check('Hoofdsteden: every place lies in a province', not r['prov'], str(r['prov']))
    check('Engels: many words, nothing twice', min(r['en']) >= 55 and not r['eng'] and not r['eng2'], str(r))
    check('Engels: a trap is never the right answer', not r['val'], str(r['val']))
    check('Engels: every picture exists', not r['plaat'], str(r['plaat']))
    check('clues: nothing twice, and the clue does not give the word away', not r['clue'] and not r['verklapt'], str(r))
    check('Geheimschrift: enough short words', r['geheim'] >= 18, str(r['geheim']))
    check('Draaifles: no word twice in a list', not r['soort'], str(r['soort']))
    r = page.evaluate("""()=>{const L=range(30),a=vers('Proef0',L,8),b=vers('Proef0',L,8),c=vers('Proef0',L,8);const alle=new Set(a.concat(b,c)),d=vers('Proef0',L,8);
      return [alle.size,new Set(d).size,JSON.stringify(S.vers.Proef0).length<200,JSON.parse(localStorage.getItem('wiebelwoud1')).vers.Proef0.length]}""")
    check('questions only come back when all of them have been asked', r[:3] == [24, 8, True] and r[3] == 30, str(r))
    for name, level in (('Engels', 2), ('Hoofdsteden', 0), ('Hoofdsteden', 2)):
        seen = []
        for _ in range(3):
            go(page, name, 3, level, 60)
            for _ in range(page.locator('.prog i').count()):
                n = page.locator('.prog .on').count()
                if page.locator('.ans[data-goed]').count():
                    seen.append(page.locator('.stage h2').first.text_content())
                    page.locator('.ans[data-goed]').evaluate('e=>e.click()')
                else:                       # a place to find on the map: tests/regressions_map.py
                    page.evaluate("()=>{const [x,y]=document.querySelector('.stage').kaart.doel();document.querySelector('.kaart').dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y,bubbles:true}))}")
                page.wait_for_function("n=>document.querySelector('.win')||document.querySelectorAll('.prog .on').length>n", arg=n)
                page.wait_for_timeout(30)
        many = 24 if name == 'Engels' else 21
        check(f'{name} level {level}: {many} different questions in three games', len(set(seen)) == len(seen) == many, f'{len(set(seen))} of {len(seen)}')
    go(page, 'Engels', 3, 2, 60)
    check('Engels: the trap is one of the answers', page.evaluate("""()=>{const o=[];for(let i=0;i<40;i++){delete S.leer;shuf(ENG2[1]).forEach((x,k)=>{ENG2[1][k]=x});open(GAMES[3].find(g=>g.name==='Engels'));const w=document.querySelector('.stage h2 em').textContent,e=ENG2[1].find(x=>x[0]===w);if(e[2])o.push([...document.querySelectorAll('.ans')].some(a=>a.textContent===e[2]))}return o.length>3&&o.every(Boolean)}"""))
    done(page, 'words and facts')

    # Japanse puzzel
    page = start(fast=20)
    pics = page.evaluate('JAPPLAAT.map(l=>l.map(p=>[p[0],p[1].split(" ")]))')
    wrong = []
    for size, group in zip((5, 8, 10), pics):
        for name, rows in group:
            cells = [[int(c != '.') for c in r] for r in rows]
            if len(rows) != size or any(len(r) != size for r in rows) or solutions(cells) != 1 or not all(map(any, cells)) or not all(map(any, zip(*cells))):
                wrong.append(name)
    check('Japanse puzzel: every picture has exactly one solution', not wrong and solutions([[1, 0], [0, 1]]) == 2, str(wrong))
    check('Japanse puzzel: at least 12 pictures per size, with different names', all(len({n for n, _ in g}) == len(g) >= 12 for g in pics))
    check('Japanse puzzel: every colour exists', page.evaluate("JAPPLAAT.every(l=>l.every(p=>[...p[1].replace(/[. ]/g,'')].every(c=>JAPKL[c])))"))
    names = set()
    for k in range(len(pics[0])):
        go(page, 'Japanse puzzel', 4, 0, 80)
        page.evaluate("()=>{const s=document.querySelector('.stage');document.querySelectorAll('.jap button').forEach((e,i)=>{if(s.sol[i])e.click()})}")
        names.add(page.locator('.hint').text_content())
        colours = page.evaluate("new Set([...document.querySelectorAll('.jap .vol')].map(e=>e.style.background)).size")
        page.wait_for_selector('.win')
    check('Japanse puzzel: every picture comes by once and gets a name', len(names) == len(pics[0]) and all(n.startswith('Het is ') for n in names), str(names))
    check('Japanse puzzel: the album is full', 'alle 15 plaatjes' in page.locator('.win .slot').text_content() and page.evaluate("S.jap[0]") == 2 ** 15 - 1 and colours, page.locator('.win').text_content())
    go(page, 'Japanse puzzel', 4, 0, 80)
    check('Japanse puzzel: goes on after the last picture', page.locator('.jap button').count() == 25)
    done(page, 'Japanse puzzel')

    # Data from outside is cleaned
    page = start(saved={'vers': {'Engels0': [1, 1, 'x', -3, 2.5, 7], '<b>': [1], 'Raad0': 'nee'}, 'jap': [3, 'x', 1e99]})
    check('saved progress is cleaned', page.evaluate('JSON.stringify([S.vers,S.jap])') == '[{"Engels0":[1,7]},[3,0,0]]', page.evaluate('JSON.stringify([S.vers,S.jap])'))
    done(page, 'old data')
    page = start(saved={'stars': 5})
    check('data of an older version works', page.evaluate('JSON.stringify([S.vers,S.jap])') == '[{},[0,0,0]]')

    # Letterwoorden and Draaifles
    go(page, 'Letterwoorden', 3, 0, 450)
    word = page.evaluate("()=>{const l=document.querySelector('.stage').lijst(),t=tipwoorden().filter(w=>l.indexOf(w)>=0&&w.length>5);return t[0]}")
    for c in word[1:2]:
        page.keyboard.press(c)
    hints = page.locator('.sug button').all_text_contents()
    check('Letterwoorden: a hint is only the start of a word', hints and all('·' in h and len(h.split('·')[0]) <= (len(h) + 1) // 2 for h in hints), str(hints))
    before = page.locator('.onder2 span').count()
    page.locator('.sug button').first.click()
    check('Letterwoorden: a hint does not give a word', page.locator('.onder2 span').count() == before and page.locator('.invoer').text_content() == hints[0].split('·')[0])
    page.evaluate("document.querySelector('.stage').typ('xqzv')")
    check('Letterwoorden: friendly answer to an unknown word', 'ken ik niet' in page.locator('.vraag').text_content())
    page.context.close()
    page = start(390, 760, fast=8)
    go(page, 'Draaifles', 3, 0, 450)
    page.locator('.flesw .big').click()
    page.wait_for_selector('.flesw', state='detached')
    letter = page.evaluate("document.querySelector('.stage').lijst()[0][0]")
    page.evaluate("w=>document.querySelector('.stage').typ(w)", letter + 'aloba')
    check('Draaifles: asks about a word that is not in the list', page.locator('.sug p').text_content().startswith(f'Hoort {letter}aloba bij'))
    page.wait_for_timeout(200)
    page.locator('.sug button', has_text='Nee').click()
    check('Draaifles: Nee takes the word back', page.locator('.onder2 span').count() == 0 and page.locator('.sug p').count() == 0)
    page.evaluate("w=>document.querySelector('.stage').typ(w)", letter + 'aloba')
    page.wait_for_timeout(200)
    page.locator('.sug button', has_text='Ja').click()
    check('Draaifles: Ja counts the word', page.locator('.onder2 span').all_text_contents() == [letter + 'aloba'])
    page.evaluate("w=>document.querySelector('.stage').typ(w)", letter + 'xxxx')
    check('Draaifles: a handful of letters is refused', page.locator('.sug p').count() == 0 and 'geen woord' in page.locator('.vraag').text_content())
    done(page, 'Draaifles')

    # Bessenrobot
    page = start()
    r = page.evaluate("""()=>{const a=range(60).map(()=>bessenhof({g:[7,5]})).concat(range(60).map(()=>bessenhof({g:[9,7]}))),b=range(60).map(()=>bessenhof({g:[11,7],hand:1})),c=range(60).map(()=>maakWei(11,9)),g=(l,o)=>l.filter(k=>loopt2(k,o).goed).length;
      return [g(a,LINKS),g(b,RECHTS),g(b,LINKS),g(c,WEGWIJS),g(c,LINKS)+g(c,RECHTS)]}""")
    check('Bessenrobot: the hard mazes need different programs', r == [120, 60, 0, 60, 0], str(r))
    go(page, 'Bessenrobot', 4, 2, 500)
    page.evaluate("document.querySelector('.stage').los()")
    page.wait_for_function("document.querySelector('.stage').q()===1", timeout=30000)
    page.wait_for_timeout(300)
    check('Bessenrobot: the program stays for the next maze', page.locator('.wkop span').text_content() == 'Blokken: 7 van 7' and 'programma staat er nog' in page.locator('.wtip').text_content())
    page.get_by_text('Start!', exact=True).click()
    page.wait_for_function("document.querySelector('.stage').q()===2", timeout=60000)
    page.wait_for_timeout(500)
    page.get_by_text('Tip', exact=True).click()
    first = page.locator('.wtip').text_content()
    page.wait_for_timeout(400)
    page.get_by_text('Tip', exact=True).click()
    check('Bessenrobot: the first tip is a question, the second one helps more', '?' in first and page.locator('.wtip').text_content() != first)
    page.wait_for_timeout(400)
    page.get_by_text('Wis', exact=True).click()
    check('Bessenrobot: Wis removes the program', page.locator('.wkop span').text_content() == 'Blokken: 0 van 7')
    done(page, 'Bessenrobot')

    # Bijenveld
    page = start()
    for _ in range(20):  # the first tap may open nearly the whole field; then take a new one
        go(page, 'Bijenveld', 3, 0, 500)
        page.locator('.bijen button').nth(0).click()
        free = page.evaluate("()=>{const s=document.querySelector('.stage');return [...document.querySelectorAll('.bijen button')].map((e,i)=>i).filter(i=>!s.bij.has(i)&&!document.querySelectorAll('.bijen button')[i].classList.contains('open'))}")
        if len(free) >= 6:
            break
    flag = page.locator('.wis')
    flag.click()
    for i in free[:6]:
        page.locator('.bijen button').nth(i).click()
        page.wait_for_timeout(30)
    check('Bijenveld: not more flowers than bees', page.locator('.bijen svg').count() <= 5 and 'bloemen zijn op' in page.locator('.hint').text_content(), page.locator('.hint').text_content())
    page.wait_for_timeout(400)
    flag.click()
    page.evaluate("()=>{const s=document.querySelector('.stage'),c=document.querySelectorAll('.bijen button');[...s.bij].slice(0,3).forEach(i=>c[i].click())}")
    check('Bijenveld: shows the bees after three stings', page.evaluate("()=>{const s=document.querySelector('.stage'),c=document.querySelectorAll('.bijen button');return [...s.bij].every(i=>c[i].classList.contains('open')&&c[i].innerHTML)}") and 'Hier zaten de bijen' in page.locator('.hint').text_content())
    page.wait_for_timeout(300)

    # Sudoku
    go(page, 'Sudoku', 4, 0, 500)
    i, k, row = page.evaluate("()=>{const c=[...document.querySelectorAll('.sud button')],s=document.querySelector('.stage'),i=c.findIndex((e,i)=>!e.textContent&&c.some((q,j)=>j!==i&&!q.textContent&&Math.floor(i/6)===Math.floor(j/6)));return [i,s.op[i],c.findIndex((q,j)=>j>i&&!q.textContent&&Math.floor(i/6)===Math.floor(j/6))]}")
    cells, keys, pencil = page.locator('.sud button'), page.locator('.cijfers button'), page.locator('.potl')
    pencil.click()
    cells.nth(row).click()
    keys.nth(k - 1).click()
    keys.nth(k % 6).click()
    check('Sudoku: the pencil writes small numbers', sorted(cells.nth(row).text_content()) == sorted(str(v) for v in (k, k % 6 + 1)) and pencil.get_attribute('aria-pressed') == 'true', str([i, k, row, cells.nth(row).text_content()]))
    page.wait_for_timeout(200)
    keys.nth(k % 6).click()
    check('Sudoku: a second tap removes the note', cells.nth(row).text_content() == str(k))
    page.evaluate("document.documentElement.classList.add('ww-donker')")
    check('Sudoku: notes can be read in the chosen cell in the dark', page.evaluate("getComputedStyle(document.querySelector('.sud .sel .klad')).color") == 'rgb(23, 59, 66)')
    page.evaluate("document.documentElement.classList.remove('ww-donker')")
    pencil.click()
    cells.nth(i).click()
    keys.nth(k - 1).click()
    check('Sudoku: a filled number leaves the notes in its row', cells.nth(i).text_content() == str(k) and cells.nth(row).text_content() == '')
    for w, h in ((390, 760), (740, 360), (360, 640)):
        page.set_viewport_size({'width': w, 'height': h})
        go(page, 'Sudoku', 4, 1, 250)
        r = page.evaluate("()=>{const a=document.querySelector('.sud').getBoundingClientRect(),s=document.querySelector('.stage').getBoundingClientRect(),b=[...document.querySelectorAll('.cijfers button')].map(e=>e.getBoundingClientRect());return [b.every(q=>q.left>=0&&q.right<=innerWidth+1&&q.bottom<=innerHeight+1&&q.width>30&&q.height>30&&(q.top>=a.bottom-1||q.left>=a.right-1)),a.top>=s.top-1&&a.width>150]}")
        check(f'Sudoku: board and keys fit at {w}x{h}', all(r), str(r))

    # Hersenkrakers and the others with sums
    page.set_viewport_size({'width': 360, 'height': 640})
    r = page.evaluate("""()=>{const o=[];[['Hersenkrakers',4],['Getallenreeks',4]].forEach(([n,a])=>{S.lvl=a;const g=GAMES[a].find(g=>g.name===n);for(let i=0;i<60;i++){open(g,i%3);const e=document.querySelector('.sum'),r=e.getBoundingClientRect(),q=document.createRange();q.selectNodeContents(e);const t=q.getBoundingClientRect();if(t.left<0||t.right>innerWidth)o.push(n+': '+e.textContent)}});return o}""")
    check('sums fit on a narrow screen', not r, str(r[:3]))
    page.set_viewport_size({'width': 1280, 'height': 800})
    go(page, 'Getallenreeks', 4, 2, 300)
    page.evaluate("()=>[...document.querySelectorAll('.stage .ans')].forEach(b=>b.click())")
    check('Getallenreeks: tells the rule after the answer', len(page.locator('.stage .tip').text_content()) > 12, page.locator('.stage .tip').text_content())

    # Donker doolhof: outside the light nothing of the maze can be seen
    go(page, 'Donker doolhof', 4, 2, 400)
    r = page.evaluate("()=>{const c=document.querySelector('.stage canvas'),d=c.getContext('2d').getImageData(Math.floor(c.width*.55),0,Math.floor(c.width*.2),c.height).data,s=new Set();for(let i=0;i<d.length;i+=4)s.add(d[i]+','+d[i+1]+','+d[i+2]);return [...s].slice(0,5)}")
    check('Donker doolhof is really dark', len(r) == 1, str(r))
    done(page, 'puzzles')
    # Geheimschrift: messages. Tekenwiebel: free drawing. Nachtrace: the lamp
    page = start(fast=8)
    HELP = """()=>{const h=document.querySelector('.stage').hulp();if(!h)return;const b=document.querySelector(`.toets [data-l="${h}"]`)||[...document.querySelectorAll('.stage button')].find(b=>b.textContent===h);b.click()}"""
    check('Geheimschrift: messages fit and use plain letters', page.evaluate("POST.length>=20&&new Set(POST).size===POST.length&&POST.every(t=>/^[a-z ]+$/.test(t)&&t.replace(/ /g,'').length<=24&&t.indexOf('n')>=0&&t.indexOf('e')>=0)"))
    for level, part in ((0, '.dubbel'), (1, '.schijf'), (2, '.big.klein')):
        go(page, 'Geheimschrift', 4, level, 100)
        for _ in range(60):
            if page.locator('.post').count():
                break
            page.evaluate(HELP)
            page.wait_for_timeout(40)
        check(f'Geheimschrift level {level}: ends with a message', page.locator('.stage ' + part).count() == 1)
        for w, h in ((390, 760), (740, 360), (1280, 800)):
            page.set_viewport_size({'width': w, 'height': h})
            page.wait_for_timeout(80)
            r = page.evaluate("()=>{const s=document.querySelector('.stage').getBoundingClientRect();return [...document.querySelectorAll('.stage button,.post span,.stage h2')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<s.top-1||r.bottom>s.bottom+1}).map(e=>e.textContent)}")
            check(f'Geheimschrift level {level}: message fits at {w}x{h}', not r, str(r[:4]))
        if level == 1:
            page.locator('.schijf .big', has_text='Ik kan').click()
            check('Geheimschrift: a message that cannot be read yet is not accepted', page.locator('.post .v').count() == 0)
        for _ in range(120):
            if page.locator('.win').count():
                break
            page.evaluate(HELP)
            page.wait_for_timeout(40)
        check(f'Geheimschrift level {level}: can be solved', page.locator('.win').count() == 1)
    page.context.close()
    page = start()
    go(page, 'Tekenwiebel', 3, 0, 500)
    page.locator('.vrijk').click()
    r = page.evaluate("()=>{const w=BLK.default.getMainWorkspace();return [document.querySelectorAll('.blocklyFlyout .blocklyDraggable').length,document.querySelector('.wtip').textContent]}")
    check('Tekenwiebel: free drawing has all the blocks', r[0] >= 5 and 'Teken wat je wilt' in r[1], str(r))
    page.evaluate("()=>{const w=BLK.default.getMainWorkspace().getTargetWorkspace?BLK.default.common.getMainWorkspace():0,a=[w,...(BLK.default.Workspace.getAll())].find(x=>x&&!x.isFlyout&&x.getTopBlocks().some(b=>b.type==='w_start'));bouw(a,a.getTopBlocks().find(b=>b.type==='w_start'),'h5(k2 v100 r144)',1)}")
    page.get_by_text('Start!', exact=True).click()
    page.wait_for_function("document.querySelector('.wtip').textContent.startsWith('Mooi!')", timeout=20000)
    check('Tekenwiebel: free drawing does not end the task', page.evaluate("document.querySelector('.stage').q()") == 0 and not page.locator('.win').count())
    page.locator('.vrijk').click()
    page.wait_for_timeout(400)
    check('Tekenwiebel: back to the task', page.locator('.wkop span').text_content() == 'Tekening 1 van 4')
    page.locator('.vrijk').click()
    page.wait_for_timeout(300)
    check('Tekenwiebel: the free program is still there', page.evaluate("BLK.default.Workspace.getAll().some(w=>!w.isFlyout&&w.getAllBlocks(false).length===5)"))
    check('programs can be written down and read again', page.evaluate("""()=>{const w=BLK.default.Workspace.getAll().find(w=>!w.isFlyout&&w.getTopBlocks().some(b=>b.type==='w_start')),s=w.getTopBlocks().find(b=>b.type==='w_start');return [LINKS,RECHTS,WEGWIJS,'h4(h3(v) r) al(l v)'].filter(o=>{if(s.getNextBlock())s.getNextBlock().dispose(false);bouw(w,s,o);return JSON.stringify(lees(schrijfwijze(s.getNextBlock())))!==JSON.stringify(lees(o))})}""") == [])
    page.context.close()
    page = start()
    r = []
    for name, age in (('Nachtrace', 3), ('Notenrace', 1)):
        go(page, name, age, 0, 700)
        r.append(page.evaluate("()=>{const c=document.querySelector('.stage canvas'),x=c.getContext('2d'),d=x.getImageData(Math.floor(c.width*.02),Math.floor(c.height*.5),1,1).data;return d[0]+d[1]+d[2]}"))
    check('Nachtrace is dark beside the light, Notenrace is not', r[0] < 110 and r[1] > 200, str(r))
    done(page, 'Nachtrace')
    # Vier bessen: two players, and the Wiebel
    page = start(fast=8)
    go(page, 'Vier bessen', 3, 0, 450)
    page.locator('.keuze .ans[data-k=samen]').click()
    page.wait_for_timeout(100)
    for i in (0, 1, 0, 1, 0, 1):
        page.evaluate("i=>document.querySelectorAll('.vier button')[i].click()", i)
    check('Vier bessen: two players take turns', page.evaluate("document.querySelectorAll('.vier .p1').length===3&&document.querySelectorAll('.vier .p2').length===3") and 'Rood is aan de beurt' in page.locator('.hint').text_content())
    page.evaluate("document.querySelectorAll('.vier button')[0].click()")
    page.wait_for_selector('.win')
    r = page.locator('.win').text_content()
    check('Vier bessen: the end screen names the winner', page.locator('.win h2').text_content() == 'Rood wint!', r)
    go(page, 'Vier bessen', 3, 0, 450)
    page.locator('.keuze .ans[data-k=wiebel]').click()
    page.wait_for_timeout(100)
    page.evaluate("document.querySelectorAll('.vier button')[0].click()")
    page.wait_for_selector('.vier .p2')
    check('Vier bessen: the Wiebel answers', page.locator('.vier .p2').count() == 1)
    page.set_viewport_size({'width': 390, 'height': 760})
    page.wait_for_timeout(100)
    check('Vier bessen: the board follows the screen', page.evaluate("document.querySelector('.vier').getBoundingClientRect().right<=390"))
    done(page, 'Vier bessen')
    browser.close()

print('Done:', 'all good' if not bad else f'{len(bad)} failed')
sys.exit(1 if bad else 0)
