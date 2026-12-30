"""Does every game fit on the screen of a car (Android Auto)? Those screens are often wide and low.
Usage: python3 build.py; python3 tests/car_screens.py [WIDTHxHEIGHT ...]     (without a size: all six)"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SIZES = sys.argv[1:] or ['800x480', '1280x400', '1280x720', '1920x484', '1920x720', '1042x1080']
bad = []
# Buttons, boards and texts that run off the screen. What stands in a list that scrolls does not count.
LOOK = r"""()=>{const uit=new Set(),W=innerWidth,H=innerHeight,rolt=e=>{for(;e&&e.id!=='app';e=e.parentElement){const o=getComputedStyle(e);if(/auto|scroll/.test(o.overflowY+o.overflowX)&&(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1))return e}return null};
  const l=[...document.querySelectorAll('#app button,#app .hint,#app .hint2,#app canvas,#app h2,#app .bord')];if(l.length<3)uit.add('nothing on the screen');
  l.forEach(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||c.visibility==='hidden'||c.opacity==='0')return;const s=rolt(e);
    if(s){if(!/gzg|avkaart|wk|grid|kies/.test(s.className)&&s.scrollHeight>s.clientHeight+1)uit.add('scrolls: '+s.className);return}
    if(r.left<-2||r.top<-2||r.right>W+2||r.bottom>H+2)uit.add((e.className||e.tagName)+' '+(e.textContent||'').trim().slice(0,16)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))});return [...uit].slice(0,4)}"""


def check(name, ok, extra=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else str(extra)[:500], flush=True)
    if not ok:
        bad.append(name)


with sync_playwright() as p:
    browser = p.chromium.launch()
    for size in SIZES:
        w, h = map(int, size.split('x'))
        page = browser.new_page(viewport={'width': w, 'height': h}, locale='nl-NL')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto((ROOT / 'release/Wiebelwoud.html').as_uri())
        ev, wacht = page.evaluate, page.wait_for_timeout
        ev("()=>{S.snd=false;S.muz=false}")
        out, n = [], 0
        for age in range(5):
            for blad in (0, 1):
                ev("([a,b])=>{S.lvl=a;S.blad=b;home()}", [age, blad])
                wacht(150)
                r = ev(LOOK)
                if r:
                    out.append(('start screen', age, blad, r))
            for i in range(ev("a=>GAMES[a].concat(MEER[a]).length", age)):
                name = ev("([a,i])=>{delete S.bew;S.lvl=a;const G=GAMES[a].concat(MEER[a])[i];if(!G.vrij)zetMoeite(G,a,2);open(G);return G.name}", [age, i])
                wacht(230)
                if ev("()=>{const b=document.querySelector('.stage .keuze [data-k=wiebel],.stage .gzk button,.stage .pages button,.stage .avkaart button:not([disabled])');if(b)b.click();return !!b}"):
                    wacht(230)
                n += 1
                r = ev(LOOK)
                if r:
                    out.append((name, age, r))
        check(f'{size}: the start screens and all {n} games fit', out == [], out)
        # the word games with some words found, and with the suggestions below the word
        out = []
        for name in ('Letterwoorden', 'Draaifles'):
            ev("n=>{delete S.bew;S.lvl=3;const G=GAMES[3].concat(MEER[3]).find(g=>g.name===n);zetMoeite(G,3,1);open(G)}", name)
            if name == 'Draaifles':
                ev("()=>document.querySelector('.flesw .big').click()")
                page.wait_for_function("document.querySelector('.stage').lijst().length>0", timeout=9000)
            ev("()=>{const s=document.querySelector('.stage');for(let i=0;i<2;i++)s.typ(s.lijst()[i])}")
            wacht(200)
            r = ev(LOOK)
            if r:
                out.append((name, r))
        check(f'{size}: the word games fit while playing', out == [], out)
        # beside the road, nothing is larger than half the height of the screen
        ev("()=>{const o=CanvasRenderingContext2D.prototype.drawImage;window.HOOG=0;CanvasRenderingContext2D.prototype.drawImage=function(i,x,y,b,h){if(h>window.HOOG)window.HOOG=h;return o.apply(this,arguments)};S.lvl=1;open(GAMES[1].concat(MEER[1]).find(g=>g.name==='Notenrace'),0)}")
        wacht(500)
        check(f'{size}: the trees of Notenrace are not huge', 0 < ev('HOOG') < h / 2, ev('HOOG'))
        check(f'{size}: no script errors', errors == [], errors)
        page.close()
    browser.close()

print('all good' if not bad else 'failed: ' + ', '.join(bad))
sys.exit(bool(bad))
