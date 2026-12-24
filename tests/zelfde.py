"""Does a change leave the Dutch app exactly as it was? Plays every game of two builds with the same chance and the same
clock, writes down everything that is put on the screen or said, and compares the two word for word.

Usage: python3 tests/zelfde.py OLD.html NEW.html [AGE [GAME ...]]
"""
import gzip, hashlib, json, os, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent
OLD, NEW = (pathlib.Path(a).resolve().as_uri() for a in sys.argv[1:3])
AGES = [int(sys.argv[3])] if len(sys.argv) > 3 else range(5)
ONLY = sys.argv[4:]
SAVED = {'lvl': 0, 'naam': 'Noor', 'snd': True, 'muz': False, 'ster': [9, 30, 60, 90, 120], 'me': {'k': 1, 'hat': 'kroon', 'bg': 2}}
EXTRA = ['STK', 'KLEED', 'BOEK', 'WIE', 'OVER', 'DIPLOMAS', 'KANAL', 'OUDERS', 'SLES0']
seen = {}


def play(browser, url, age, name, how, level, saved=SAVED):
    """One game in a fresh page. Returns the lines of the log."""
    ctx = browser.new_context(viewport={'width': 1180, 'height': 800}, locale='nl-NL')
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append('E ' + str(e)[:200]))
    page.clock.install(time='2026-03-02T10:00:00')
    page.clock.pause_at('2026-03-02T10:00:05')
    page.add_init_script(f"try{{if(!localStorage.getItem('wiebelwoud1'))localStorage.setItem('wiebelwoud1',{json.dumps(json.dumps(dict(saved, lvl=age)))})}}catch(e){{}}")
    page.add_init_script(path=str(ROOT / 'zelfde.js'))
    page.goto(url)
    page.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important}')  # these follow the real clock
    page.wait_for_function('document.fonts.status==="loaded"')
    page.clock.run_for(1000)
    if how == 'bot':
        page.evaluate('a=>{window.AVFILM=a}', json.loads((ROOT / 'avontuur.json').read_text()))
        page.add_script_tag(path=str(ROOT / 'bot.js'))
    page.evaluate("""([n, l, age, how, z]) => { ZAAD(z); window.GD = l; window.GN = n; window.AUTO = 0;
        const G = /^[A-Z0-9]+$/.test(n) ? eval(n) : GAMES[age].concat(MEER[age]).find(g => g.name === n); if (!G) return; if (l >= 0 && !G.vrij) zetMoeite(G, age, l); open(G); if (how === 'help' && UITLEG[n]) hulp(G, () => 0);
        if (how === 'aap') setInterval(AAP, 700); }""", [name, level, age, how, 1000 * age + 10 * level + len(name)])
    for _ in range(1 if how == 'help' else 12 if how == 'bot' else 8):
        try:
            page.clock.run_for(6000)
        except Exception as e:                       # a tap that finds nothing: both builds should do the same
            errors.append('E ' + str(e).split('\n')[0][:200])
            continue
        if how == 'bot' and page.evaluate("!!document.querySelector('.win')"):
            page.clock.run_for(1500)
            break
    out = page.evaluate('LOG') + errors
    ctx.close()
    return out


def logged(browser, url, *what):
    """The same, but a build that was played before is read from the folder next to it."""
    html = pathlib.Path(url[7:])
    mark = hashlib.md5(html.read_bytes() + (ROOT / 'zelfde.js').read_bytes() + (ROOT / 'bot.js').read_bytes()).hexdigest()[:10]
    file = html.parent / f'{html.stem}-{mark}' / (hashlib.md5(repr(what).encode()).hexdigest() + '.gz')
    if file.exists():
        return json.loads(gzip.decompress(file.read_bytes()))
    out = play(browser, url, *what)
    file.parent.mkdir(exist_ok=True)
    new = file.with_suffix(f'.{os.getpid()}')
    new.write_bytes(gzip.compress(json.dumps(out).encode()))
    new.rename(file)
    return out


def main():
    bad = lines = plays = 0
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(OLD)
        games = page.evaluate('[0,1,2,3,4].map(a=>GAMES[a].concat(MEER[a]).map(g=>[g.name,!!g.vrij]))')
        page.close()
        for age in AGES:
            todo = [(n, h, l) for n, free in games[age] for l in ((0,) if free else (0, 1, 2)) for h in (('aap', 'help') if free else ('bot', 'aap') if l else ('bot', 'aap', 'help'))]
            todo += [(n, 'aap', l) for n in EXTRA if age in (0, 3) for l in (0, 1)]
            for name, how, level in todo:
                if ONLY and name not in ONLY:
                    continue
                a, b = logged(browser, OLD, age, name, how, level), logged(browser, NEW, age, name, how, level)
                plays += 1
                lines += len(a)
                for t in a:
                    seen[hashlib.md5(t.encode()).digest()] = 1
                old, new = [a], [b]
                while not any(x in new for x in old) and len(old) < 5:   # a picture that is ready a moment later can change what a random tap meets
                    old.append(play(browser, OLD, age, name, how, level))
                    new.append(play(browser, NEW, age, name, how, level))
                b = a if any(x in new for x in old) else b
                if a != b:
                    i = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
                    bad += 1
                    print(f'DIFF {age} {name} {how} {level}: line {i} of {len(a)}/{len(b)}\n  old {a[i][:300] if i < len(a) else "-"}\n  new {b[i][:300] if i < len(b) else "-"}', flush=True)
        browser.close()
    print(f'{plays} plays, {lines} lines, {len(seen)} different: ' + ('exactly the same' if not bad else f'{bad} different'))
    sys.exit(1 if bad else 0)


main()
