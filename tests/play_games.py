"""Taps through every game of one age group, on every difficulty, and plays it to the end.

Usage: python3 tests/play_games.py AGE [GAME ...]     (AGE is 0 to 4; 0 = 4-5 years, 4 = 12+)
       python3 tests/play_games.py --donker AGE [GAME ...]
       python3 tests/play_games.py --taal pt-BR AGE [GAME ...]     in another language: en-US, en-GB or pt-BR
With --donker the games are played on the easiest level with the dark screen on, and twice a second every text on the
screen is checked: it must be easy to read on its background (tests/contrast.js).
"""
import json
import pathlib
import sys
import time

from playwright.sync_api import TimeoutError as Timeout, sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FREE_PLAY = ('Kleuren', 'Spiegeltekenen')       # no end, so only checked for errors
TRIES, LIMIT = 2, 150_000                       # chance plays a part in some games
REST = 350                                      # taps straight after a change of screen are ignored
# The script plays these at random, so it may lose. Everything else has to be won.
MAY_LOSE = ('Dammen', 'Mancala', 'Vier bessen', 'Omdraaien', 'Boter-kaas-en-eieren', 'Bessenveld', 'Kastanjeboom', 'Springstenen', 'Letterregen')
DONKER = '--donker' in sys.argv
ARGS = [a for a in sys.argv[1:] if a != '--donker']
TAAL = 'nl-NL'
if '--taal' in ARGS:
    TAAL = ARGS.pop(ARGS.index('--taal') + 1)
    ARGS.remove('--taal')
age = int(ARGS[0])
ONLY = ARGS[1:]                             # optional: names of the games to play
size = {'width': 800, 'height': 1180} if age % 2 else {'width': 1180, 'height': 800}
problems = []


def play(page, tap, index, level):
    """Plays one game. Returns its name and what went wrong, or None."""
    page.evaluate("window.GN='';window.WQ=''")
    name, sheet, position, free = page.evaluate("""i=>{const a=GAMES[S.lvl].length,b=i>=a;S.blad=b?1:0;home();
        const l=b?MEER[S.lvl]:GAMES[S.lvl],k=b?i-a:i;return [l[k].name,S.blad,k,!!l[k].vrij]}""", index)
    page.wait_for_timeout(REST)
    tap('.tile', position)
    page.wait_for_timeout(REST)
    if page.locator('.vr').count():              # the explanation opens and closes
        tap('.vr')
        page.wait_for_timeout(REST)
        if page.locator('.hulp h2').text_content() != page.evaluate('n=>spelNaam(n)', name):
            return name, 'explanation does not open'
        tap('.hulp .big', 1)
        page.wait_for_timeout(REST)
    else:
        return name, 'has no explanation'
    if free:
        return name, free_play(page, tap, name) if level == 0 else None
    tap('.dif button', level)
    page.wait_for_timeout(REST)
    # a game with its own difficulty memory (Schaken) keeps it apart from the age group's choice
    if page.evaluate('n=>[S.lvl,moeite(GAMES[S.lvl].concat(MEER[S.lvl]).find(g=>g.name===n),S.lvl)]', name) != [age, level]:
        return name, 'age or difficulty button did not work'
    if name == 'Kleuren':
        tap('.pages button')
        page.wait_for_timeout(REST)
        tap('.sheet')
        return name, None if page.locator('.sheet [fill="#e6483d"]').count() else 'nothing was coloured'
    if name == 'Spiegeltekenen':
        box = page.locator('.sheet canvas').bounding_box()
        page.mouse.move(box['x'] + box['width'] * .6, box['y'] + box['height'] * .3)
        page.mouse.down()
        page.mouse.move(box['x'] + box['width'] * .8, box['y'] + box['height'] * .4, steps=6)
        page.mouse.up()
        return name, None
    page.evaluate('([n,d,q])=>{window.H=[];window.ME=0;window.GD=d;window.QK=q;window.GN=n}', [name, level, (age - 2) * 3 + level])
    try:
        page.wait_for_selector('.win', timeout=LIMIT)
    except Timeout:
        return name, 'was not finished in time'
    if name not in MAY_LOSE and not page.locator('.win .st').count():
        return name, 'was lost'
    return name, None


def free_play(page, tap, name):
    if name == 'Krasplaat':
        page.wait_for_timeout(REST)
        tap('.keuze .ans')
        page.wait_for_timeout(REST)
        box = page.locator('.kras').bounding_box()
        page.mouse.move(box['x'] + 5, box['y'] + 5)
        page.mouse.down()
        for k in range(16):
            y = box['y'] + box['height'] * (k + .5) / 16
            page.mouse.move(box['x'] + (5 if k % 2 else box['width'] - 5), y, steps=8)
            page.mouse.move(box['x'] + (5 if k % 2 else box['width'] - 5), y + box['height'] / 16)
        page.mouse.up()
        return None if page.evaluate("document.querySelector('.stage').open2()") else 'picture was not uncovered'
    if name == 'Fotoalbum':
        before = page.locator('.albk').count()
        page.fill('.foto .veldt', 'Test')
        page.set_input_files('.foto input[type=file]', [str(ROOT / 'docs/icon192.png'), str(ROOT / 'docs/icon512.png')])
        page.wait_for_function('n=>document.querySelectorAll(".albk").length>n', arg=before, timeout=10_000)
        page.evaluate("home()")
        page.wait_for_timeout(REST)
        tap('.tile', page.evaluate("MEER[S.lvl].findIndex(g=>g.name==='Fotoalbum')"))
        page.wait_for_function('n=>document.querySelectorAll(".albk").length>n', arg=before, timeout=10_000)   # photos are kept
        page.wait_for_timeout(REST)
        tap('.albk', before)
        page.wait_for_timeout(100)
        if page.locator('.fk span').text_content() != '1 / 2':
            return 'album does not hold both photos'
        page.get_by_text(page.evaluate("vt('Afspelen')")).click()
        page.wait_for_function("document.querySelector('.fk span').textContent==='2 / 2'", timeout=10_000)
        return None
    if name == 'Dagtraining':
        page.wait_for_timeout(REST)
        page.locator('.stage .big').click()
        page.evaluate('window.GD=0;window.AUTO=1;window.H=[];window.ME=0')
        try:
            page.wait_for_selector('.dtl', timeout=LIMIT * 2)
        except Timeout:
            return 'was not finished: ' + page.locator('.bar').text_content()
        finally:
            page.evaluate("window.AUTO=0;window.GN=''")
        return None if page.locator('.dtl div').count() == 5 else 'result is not complete'
    return None


with sync_playwright() as p:
    page = p.chromium.launch().new_context(viewport=size, has_touch=True, locale=TAAL).new_page()
    page.on('pageerror', lambda e: problems.append(f'script error: {e}'))
    page.on('request', lambda r: r.url.startswith('http') and problems.append(f'internet request: {r.url}'))
    if DONKER:
        page.add_init_script("localStorage.setItem('wiebelwoud1', JSON.stringify({donker: true}))")
    page.goto((ROOT / 'release/Wiebelwoud.html').as_uri())
    if DONKER:
        page.evaluate("""c=>{const f=eval(c);window.LAAG=new Set();setInterval(()=>{const g=document.querySelector('.bar h1,.bar b');
            f().forEach(x=>LAAG.add((g?g.textContent:'')+': '+x.replace(/ [0-9.]+$/,'')))},500)}""", (ROOT / 'tests/contrast.js').read_text())
    if page.evaluate('TAAL') != TAAL:
        sys.exit(f'The app did not start in {TAAL}')
    if TAAL != 'nl-NL':         # writes down every picture that is still called by its Dutch name aloud
        page.evaluate("""()=>{const was=zeg,p=inh('plaat'),goed=new Set(Object.keys(p).map(k=>String(p[k]).toLowerCase()));window.ZEGNL=new Set();GEMIST.clear();
            zeg=(t,taal)=>{if(t&&!taal&&p.hasOwnProperty(t)&&!goed.has(t))ZEGNL.add(GN+': '+t);return was(t,taal)}}""")
    page.evaluate("window.GN=''")
    page.evaluate('a=>{window.AVFILM=a}', json.loads((ROOT / 'tests/avontuur.json').read_text()))
    page.add_script_tag(path=str(ROOT / 'tests/bot.js'))

    def tap(selector, index=0):
        b = page.locator(selector).nth(index).bounding_box()
        page.touchscreen.tap(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)

    page.wait_for_timeout(REST)
    tap('.lv button', age)
    page.wait_for_timeout(700)
    for index in range(page.evaluate('GAMES[S.lvl].length+MEER[S.lvl].length')):
        if ONLY and page.evaluate('i=>GAMES[S.lvl].concat(MEER[S.lvl])[i].name', index) not in ONLY:
            continue
        for level in (range(1) if DONKER else range(3)):
            start = time.time()
            for _ in range(TRIES):
                name, wrong = play(page, tap, index, level)
                if not wrong:
                    break
            print(f"{'FAIL' if wrong else 'ok  '} {name}, level {level + 1} ({time.time() - start:.0f} s) {wrong or ''}", flush=True)
            if wrong:
                problems.append(f'{name}, level {level + 1}: {wrong}')
    problems += page.evaluate('window.FOUT||[]')
    if TAAL != 'nl-NL':
        problems += ['said in Dutch: ' + x for x in page.evaluate('[...ZEGNL]')] + ['not translated: ' + x for x in page.evaluate('[...GEMIST]')]
    if DONKER:
        problems += ['hard to read in the dark: ' + x for x in sorted(page.evaluate('[...LAAG]'))]

if problems:
    sys.exit('\n'.join(['', 'Problems:'] + problems))
print('All games work.')
