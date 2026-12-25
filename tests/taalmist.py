"""Which sentences are asked for in another language and have no translation? Opens every game, every help page and every menu
of release/Wiebelwoud-talen.html, taps around, and lists them with the place where they came up first. Dutch on the screen
that never goes through vt() is found by regressions_language.py --rest.

Usage: python3 build.py; python3 tests/taalmist.py pt-BR [AGE ...]      (all ages: about 5 minutes)
"""
import json, pathlib, re, sys
from playwright.sync_api import sync_playwright
from zelfde import COPIES, RICH, ROOT, SAVED

LANG, AGES = sys.argv[1], [int(a) for a in sys.argv[2:]] or range(5)
FILE = (ROOT.parent / 'release/Wiebelwoud-talen.html').as_uri()   # python3 build.py always makes it
TAPS = re.search(r'window\.AAP = \(\) => \{.*?\n  \};', (ROOT / 'zelfde.js').read_text(), re.S)[0]
MENUS = ['home', 'FST', 'STK', 'KLEED', 'BOEK'] + COPIES
OPEN = """([n, age, l, lang]) => {
    Object.assign(S, JSON.parse(BEGIN), { lvl: age, taal: lang }); if (n === 'home') return home();
    const G = /^[A-Z]+(\\('\\w+'\\))?$/.test(n) ? eval(n) : GAMES[age].concat(MEER[age]).find(g => g.name === n);
    if (!G.vrij) zetMoeite(G, age, l); open(G); if (UITLEG[n] && l < 2) hulp(G, () => 0); }"""


def main():
    found, errors = {}, []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for age in AGES:
            page = browser.new_page(viewport={'width': 1180, 'height': 800}, locale=LANG)
            page.on('pageerror', lambda e: errors.append(str(e)[:200]))
            page.clock.install(time='2026-03-02T10:00:05')
            copy = json.dumps(json.dumps(dict(SAVED, namen=['Noor', 'Sam'])))
            page.add_init_script(f"localStorage.wiebelwoud1={json.dumps(json.dumps(dict(RICH, lvl=age, taal=LANG)))};['voor','na'].forEach(k=>localStorage.setItem('wiebelwoud1-'+k+'-profiel',{copy}))")
            page.goto(FILE)
            page.evaluate(TAPS)
            page.evaluate('()=>{window.BEGIN=JSON.stringify(S);window.taalKies=()=>{}}')     # a random tap on a flag must not change the language
            games = page.evaluate('a=>GAMES[a].concat(MEER[a]).map(g=>g.name)', age)
            for name in games + MENUS:
                for level in range(3):
                    page.evaluate(OPEN, [name, age, level, LANG])
                    for _ in range(10):
                        page.clock.run_for(900)
                        page.evaluate('AAP()')
                    for k in page.evaluate('[...GEMIST]'):
                        found.setdefault(k, f'age {age}, {name}, level {level}')
            page.context.close()
        browser.close()
    for k, where in found.items():
        print(f'{k!r}  ({where})')
    print(f'{LANG}: {len(found)} missing, {len(errors)} errors {errors[:3]}')
    sys.exit(1 if found or errors else 0)


main()
