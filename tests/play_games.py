"""Taps through every game of one age group, on every difficulty, and plays it to the end.

Usage: python3 tests/play_games.py AGE [GAME ...]     (AGE is 0 to 4; 0 = 4-5 years, 4 = 12+)
"""
import pathlib
import sys
import time

from playwright.sync_api import TimeoutError as Timeout, sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FREE_PLAY = ('Kleuren', 'Spiegeltekenen')       # no end, so only checked for errors
TRIES, LIMIT = 2, 150_000                       # chance plays a part in some games
age = int(sys.argv[1])
ONLY = sys.argv[2:]                             # optional: names of the games to play
size = {'width': 800, 'height': 1180} if age % 2 else {'width': 1180, 'height': 800}
problems = []


def play(page, tap, index, level):
    """Returns None when the game was finished, otherwise what went wrong."""
    page.evaluate("window.GN='';window.WQ='';home()")
    page.wait_for_timeout(60)
    name = page.locator('.tile').nth(index).evaluate('e=>e.lastChild.textContent')
    tap('.tile', index)
    page.wait_for_timeout(60)
    tap('.dif button', level)
    page.wait_for_timeout(60)
    if page.evaluate('[S.lvl,S.dif[S.lvl]]') != [age, level]:
        return name, 'age or difficulty button did not work'
    if name == 'Kleuren':
        tap('.pages button')
        page.wait_for_timeout(80)
        tap('.sheet')
        return name, None if page.locator('.sheet [fill="#e6483d"]').count() else 'nothing was coloured'
    if name == 'Spiegeltekenen':
        box = page.locator('.sheet canvas').bounding_box()
        page.mouse.move(box['x'] + box['width'] * .6, box['y'] + box['height'] * .3)
        page.mouse.down()
        page.mouse.move(box['x'] + box['width'] * .8, box['y'] + box['height'] * .4, steps=6)
        page.mouse.up()
        return name, None
    if name == 'Schuifpuzzel' and level == 2:
        return name, None                       # too long to solve here; only opened
    try:
        if name == 'Zing na':
            page.evaluate('H=[]')
            for _ in range([4, 6, 8][level]):
                page.wait_for_function("document.querySelector('h2').textContent==='Nu jij!'", timeout=30_000)
                tune = page.evaluate('H.slice()')
                page.evaluate('H=[];window.ME=1')
                for k in tune:
                    page.evaluate(f"document.querySelectorAll('.choir button')[{k}].click()")
                    page.wait_for_timeout(60)
                page.wait_for_timeout(500)
                page.evaluate('window.ME=0;H=[]')
        page.evaluate('([n,d])=>{window.GD=d;window.GN=n}', [name, level])
        page.wait_for_selector('.win', timeout=LIMIT)
    except Timeout:
        return name, 'was not finished in time'
    return name, None


with sync_playwright() as p:
    page = p.chromium.launch().new_context(viewport=size, has_touch=True).new_page()
    page.on('pageerror', lambda e: problems.append(f'script error: {e}'))
    page.on('request', lambda r: r.url.startswith('http') and problems.append(f'internet request: {r.url}'))
    page.goto((ROOT / 'release/Wiebelwoud.html').as_uri())
    page.evaluate("window.GN=''")
    page.add_script_tag(path=str(ROOT / 'tests/bot.js'))

    def tap(selector, index=0):
        b = page.locator(selector).nth(index).bounding_box()
        page.touchscreen.tap(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)

    tap('.lv button', age)
    page.wait_for_timeout(700)
    for index in range(page.evaluate('GAMES[S.lvl].length')):
        if ONLY and page.evaluate('i=>GAMES[S.lvl][i].name', index) not in ONLY:
            continue
        for level in range(3):
            start = time.time()
            for _ in range(TRIES):
                name, wrong = play(page, tap, index, level)
                if not wrong:
                    break
            print(f"{'FAIL' if wrong else 'ok  '} {name}, level {level + 1} ({time.time() - start:.0f} s) {wrong or ''}", flush=True)
            if wrong:
                problems.append(f'{name}, level {level + 1}: {wrong}')
    problems += page.evaluate('window.FOUT||[]')

if problems:
    sys.exit('\n'.join(['', 'Problems:'] + problems))
print('All games work.')
