"""Checks the web version on iPhones, with the browser engine of Safari (WebKit).

Usage: python3 tests/iphone.py [--chromium]
WebKit is what Safari uses on an iPhone and an iPad. GitHub runs this with WebKit; where WebKit cannot be installed, --chromium
runs the same checks with Chromium and the same screen sizes, which checks the layout but not Safari itself.
Pictures of every start screen and of chess are saved in tests/iphone-shots/, so that they can be looked at.
"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / 'tests/iphone-shots'
LANG = ('1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 '
        '11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8')
# iPhones from small to big; each one standing up and on its side
WANT = ['iPhone SE', 'iPhone 12 Mini', 'iPhone 13', 'iPhone 15 Pro Max']

problems = []


def check(name, ok, info=''):
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + info))
    if not ok:
        problems.append(name)


SHOTS.mkdir(exist_ok=True)
# The web version is served from a small web server, as from a website: an iPhone needs that for the app to work offline
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('Stil', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=str(ROOT / 'docs')))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_address[1]}/'
with sync_playwright() as p:
    engine = p.chromium if '--chromium' in sys.argv else p.webkit
    browser = engine.launch()
    devices = []
    for name in WANT:
        for d in (name, name + ' landscape'):
            if d in p.devices:
                devices.append(d)
    check('there are iPhones to test with', len(devices) >= 6, str(devices))
    for d in devices:
        spec = dict(p.devices[d])
        if '--chromium' in sys.argv:
            spec.pop('default_browser_type', None)
        context = browser.new_context(**spec)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(URL)
        page.wait_for_timeout(600)
        w, h = spec['viewport']['width'], spec['viewport']['height']
        tag = d.replace(' ', '_')
        for dark in (False, True):
            page.evaluate(f"()=>{{S.snd=false;S.naam='Noor';S.donker={'true' if dark else 'false'};donkerZet()}}")
            for a in range(5):
                for blad in (0, 1):
                    page.evaluate(f"()=>{{S.lvl={a};S.blad={blad};home()}}")
                    page.wait_for_timeout(150)
                    r = page.evaluate("""(()=>{const t=[...document.querySelectorAll('.grid .tile')].map(e=>e.getBoundingClientRect());
                        return [t.length, t.every(q=>q.left>=-1&&q.right<=innerWidth+1&&q.top>=-1&&q.bottom<=innerHeight+1), Math.round(Math.min(...t.map(q=>q.height)))]})()""")
                    check(f'{d}: start screen {a}/{blad}{" dark" if dark else ""} fits on the screen', r[1] and r[2] >= 30, str(r))
                    if a in (0, 2) and not dark:
                        page.screenshot(path=str(SHOTS / f'{tag}-start-{a}-{blad}.png'))
            page.evaluate("()=>{S.lvl=3;open(SCHAAK,0)}")
            page.wait_for_timeout(500)
            page.evaluate("p=>document.querySelector('.stage').laad(p)", LANG)
            page.wait_for_timeout(200)
            v = page.evaluate("""(()=>{const R=e=>e.getBoundingClientRect(),bd=R(document.querySelector('.schaak')),hit=(a,b)=>a.left<b.right-.5&&b.left<a.right-.5&&a.top<b.bottom-.5&&b.top<a.bottom-.5;
                const other=[...document.querySelectorAll('.hint span,.onder button,.bar')].map(R);
                return [bd.left>=0&&bd.right<=innerWidth&&bd.bottom<=innerHeight, ...[...document.querySelectorAll('.vang')].map(e=>{const a=R(e);
                return a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight&&!hit(a,bd)&&other.every(o=>!hit(a,o))})]})()""")
            check(f'{d}: chess board and taken pieces fit and do not overlap{" (dark)" if dark else ""}', all(v), str(v))
            page.screenshot(path=str(SHOTS / f'{tag}-schaken{"-donker" if dark else ""}.png'))
        # every game opens without an error
        names = page.evaluate("[0,1,2,3,4].map(a=>GAMES[a].concat(MEER[a]).filter(g=>!g.blad&&g!==STK).map(g=>g.name))")
        for a, lst in enumerate(names):
            for n in lst:
                page.evaluate("([a,n])=>{S.lvl=a;open(GAMES[a].concat(MEER[a]).find(g=>g.name===n),0)}", [a, n])
                page.wait_for_timeout(120)
        check(f'{d}: all {sum(map(len, names))} games open without an error', not errors, '; '.join(errors[:3]))
        context.close()
    # Added to the home screen, the app must start without internet. The website is switched off after the first visit,
    # which is what being offline means for the app (the offline mode of the test browser does not work with WebKit).
    d = devices[0]
    spec = dict(p.devices[d])
    if '--chromium' in sys.argv:
        spec.pop('default_browser_type', None)
    context = browser.new_context(**spec)
    page = context.new_page()
    page.goto(URL)
    page.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    page.reload()
    page.wait_for_timeout(1000)
    server.shutdown()
    server.server_close()
    try:
        page.reload()
        page.wait_for_timeout(1000)
        ok = page.evaluate("!!document.querySelector('.grid .tile')")
    except Exception as e:
        ok, info = False, str(e)[:200]
    check(f'{d}: the app starts without internet after the first visit', ok, locals().get('info', ''))
    context.close()
    browser.close()

print()
print(f'{len(problems)} problems' + (': ' + '; '.join(problems[:10]) if problems else '. Everything works on the iPhones.'))
sys.exit(1 if problems else 0)
