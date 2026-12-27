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
# games in which each side took about 7, 12, 13 and 15 pieces (15 is the most there can be), and one where the Wiebel took
# many more than you
PARTIJEN = {
"s": "1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 Nf6 5. Nf3 Bf5 6. Bc4 e6 7. Bd2 c6 8. Nd5 Qd8 9. Nxf6+ gxf6 10. Bxe6 fxe6",
"12": "1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8 19. Bxb7 Rxb7 20. Qa4+ Kf8 21. Qxa6 Rb5 22. Qxh6+ Rxh6 23. cxb5 Rxh3 24. Rxh3 Ne7 25. Re3 Nf5 26. Kd1 Nxe3+ 27. Kd2 Nd5 28. Kc1 c6 29. bxc6 Nc3 30. e6 fxe6 31. e4 Nxe4 *",
"13": "1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8 19. Bxb7 Rxb7 20. Qa4+ Kf8 21. Qxa6 Rb5 22. Qxh6+ Rxh6 23. cxb5 Rxh3 24. Rxh3 Ne7 25. Re3 Nf5 26. Kd1 Nxe3+ 27. Kd2 Nd5 28. Kc1 c6 29. bxc6 Nc3 30. e6 fxe6 31. e4 Nxe4 32. Kb1 Ke7 33. Kb2 Kf8 34. Ka2 Nf6 35. a4 Ne4 36. Rg1 Nd2 37. Rc1 Nf1 38. Rxf1+ Kg8 39. Kb1 Kh8 40. c7 Kg8 41. Kc2 Kg7 42. Rf3 Kg6 43. Rf7 Kxf7 *",
"15": "1. a3 h6 2. d3 a6 3. Bxh6 gxh6 4. Nd2 d6 5. h3 Bxh3 6. Nxh3 e5 7. g3 Nd7 8. f4 exf4 9. gxf4 Rh7 10. Rh2 Ne5 11. fxe5 d5 12. c4 dxc4 13. dxc4 Qxd2+ 14. Kxd2 Bxa3 15. bxa3 Ke7 16. Rh1 Kd8 17. Kc1+ Ke8 18. Bg2 Rb8 19. Bxb7 Rxb7 20. Qa4+ Kf8 21. Qxa6 Rb5 22. Qxh6+ Rxh6 23. cxb5 Rxh3 24. Rxh3 Ne7 25. Re3 Nf5 26. Kd1 Nxe3+ 27. Kd2 Nd5 28. Kc1 c6 29. bxc6 Nc3 30. e6 fxe6 31. e4 Nxe4 32. Kb1 Ke7 33. Kb2 Kf8 34. Ka2 Nf6 35. a4 Ne4 36. Rg1 Nd2 37. Rc1 Nf1 38. Rxf1+ Kg8 39. Kb1 Kh8 40. c7 Kg8 41. Kc2 Kg7 42. Rf3 Kg6 43. Rf7 Kxf7 44. Kc3 e5 45. a5 Kg6 46. c8=Q e4 47. Qb8 e3 48. Qc8 e2 49. Qd7 e1=Q+ 50. Kd3 Qxa5 51. Qg7+ Kxg7 52. Kc4 Qc3+ 53. Kxc3 *",
"ongelijk": "1. h3 e5 2. b4 Bxb4 3. a3 Bxd2+ 4. Qxd2 b5 5. Qe3 Qf6 6. Qd2 Qxf2+ 7. Kd1 Qxg2 8. Rh2 Qxf1+ 9. Qe1 Qxe2+ 10. Rxe2 Nc6 11. Qg3 h6 12. Rg2 Ba6 13. h4 d5 14. h5 Ke7 15. Re2 Rf8 16. c4 bxc4 17. Be3 Ra8 18. Bc5+ Kd8 19. Qf2 e4 20. Raa2 Ne5 21. Nf3 Nxf3 22. Re1 Nxe1 23. Nd2 Nf3 24. Bf8 Nxd2 25. Kc1 Rc8 26. Kc2 Nf1 27. Ra1 Ke8 28. Qh2 Nxh2 29. Be7 Nxe7"
}
MEET = (ROOT / 'tests/vang.js').read_text()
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
    # The iPhone SE as an app on the home screen (no Safari bars) and inside Safari with its bars
    EXTRA = {'iPhone SE home screen': (375, 667), 'iPhone SE in Safari': (375, 548)}
    for d in devices + list(EXTRA):
        spec = dict(p.devices[d if d in p.devices else 'iPhone SE'])
        if d in EXTRA:
            spec['viewport'] = {'width': EXTRA[d][0], 'height': EXTRA[d][1]}
        if '--chromium' in sys.argv:
            spec.pop('default_browser_type', None)
        context = browser.new_context(**spec, locale='nl-NL')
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
            page.evaluate("()=>{S.lvl=3;delete S.bew;open(SCHAAK,0)}")
            page.wait_for_timeout(500)
            for k, partij in PARTIJEN.items():
                page.evaluate("p=>document.querySelector('.stage').laad(p)", partij)
                page.wait_for_timeout(80)
                r = page.evaluate(MEET)
                check(f'{d}: chess, game {k}: board and every taken piece fit, readable and clear of everything{" (dark)" if dark else ""}', not r, str(r))
            page.screenshot(path=str(SHOTS / f'{tag}-schaken{"-donker" if dark else ""}.png'))
        # every game opens without an error
        names = page.evaluate("[0,1,2,3,4].map(a=>GAMES[a].concat(MEER[a]).filter(g=>!g.blad&&g!==STK).map(g=>g.name))")
        for a, lst in enumerate(names):
            for n in lst:
                page.evaluate("([a,n])=>{S.lvl=a;open(GAMES[a].concat(MEER[a]).find(g=>g.name===n),0)}", [a, n])
                page.wait_for_timeout(120)
        check(f'{d}: all {sum(map(len, names))} games open without an error', not errors, '; '.join(errors[:3]))
        # turning the phone during a game gives the same layout as starting at that size
        if d == devices[0]:
            page.evaluate("()=>{S.lvl=3;delete S.bew;open(SCHAAK,0)}")
            page.wait_for_timeout(500)
            page.evaluate("p=>document.querySelector('.stage').laad(p)", PARTIJEN['15'])
            plek = "[...document.querySelectorAll('.schaak,.vang')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)].join()}).join(' ')"
            voor = page.evaluate(plek)
            page.set_viewport_size({'width': h, 'height': w})
            page.wait_for_timeout(300)
            page.set_viewport_size({'width': w, 'height': h})
            page.wait_for_timeout(300)
            check(f'{d}: turning the phone during chess and back gives the same layout', page.evaluate(plek) == voor)
        context.close()
    # Added to the home screen, the app must start without internet. The website is switched off after the first visit,
    # which is what being offline means for the app (the offline mode of the test browser does not work with WebKit).
    d = devices[0]
    spec = dict(p.devices[d])
    if '--chromium' in sys.argv:
        spec.pop('default_browser_type', None)
    context = browser.new_context(**spec, locale='nl-NL')
    page = context.new_page()
    page.goto(URL)
    klaar = page.evaluate("'serviceWorker' in navigator ? Promise.race([navigator.serviceWorker.ready.then(()=>1), new Promise(r=>setTimeout(()=>r(0),10000))]) : 0")
    check(f'{d}: the app gets ready to work offline', klaar == 1)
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
