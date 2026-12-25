"""Makes the pictures of the gallery in README.md. Usage: python3 tools/make_gallery.py

Needs: pip install playwright pillow, and: playwright install chromium
"""
import io
import json
import pathlib
import re

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'manual/img'
OUT.mkdir(exist_ok=True)
COLOUR = """()=>{const B=[...document.querySelectorAll('.paint button')],N=[2,5,0,3,8,1,7,4,9];document.querySelectorAll('.sheet [data-f]').forEach((e,i)=>{B[i?N[i%9]:5].click();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))})}"""
SEED = "(()=>{let s=%d;Math.random=()=>{s=(s*16807)%%2147483647;return s/2147483647}})()"

with sync_playwright() as p:
    browser = p.chromium.launch()

    def start(w=1280, h=800, seed=11):
        page = browser.new_page(viewport={'width': w, 'height': h}, locale='nl-NL')
        page.add_init_script(SEED % seed)
        page.goto((ROOT / 'release/Wiebelwoud.html').as_uri())
        page.evaluate("S.snd=false;S.ster=[46,62,38,30,52]")
        return page

    def shot(page, name, width=640):
        im = Image.open(io.BytesIO(page.screenshot())).convert('RGB')
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.quantize(256, dither=Image.Dither.NONE).save(OUT / f'{name}.png')

    def go(page, name, age, level):
        page.evaluate('([n,a,d])=>{S.lvl=a;S.dif[a]=d;open(GAMES[a].concat(MEER[a]).find(g=>g.name===n))}', [name, age, level])
        page.wait_for_timeout(500)

    def home(page, age, extra=0):
        page.evaluate('([a,b])=>{S.lvl=a;S.blad=b;home()}', [age, extra])
        page.wait_for_timeout(900)

    page = start()
    page.evaluate("S.me={k:1,hat:Object.keys(HAT)[2],neck:Object.keys(NECK)[1]}")
    home(page, 0)
    shot(page, 'start-4-5')
    home(page, 4)
    shot(page, 'start-12')

    go(page, 'Memory', 0, 1)
    page.locator('.onder .big').click()
    page.wait_for_timeout(900)
    page.evaluate("()=>{const c=[...document.querySelectorAll('.card')];c[0].click();c.find(x=>x!==c[0]&&x.p===c[0].p).click()}")
    page.wait_for_timeout(1100)
    page.evaluate("document.querySelector('.card:not(.op)').click()")
    page.wait_for_timeout(700)
    shot(page, 'memory')

    go(page, 'Kleuren', 0, 2)
    page.locator('.pages button').nth(0).click()
    page.wait_for_timeout(400)
    page.evaluate(COLOUR)
    shot(page, 'kleuren')

    go(page, 'Spiegeltekenen', 2, 2)
    box = page.locator('.sheet canvas').bounding_box()
    x, y, r = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2, box['height'] / 2
    for ink, path in ((6, ((.1, -.9), (.25, -.62), (.02, -.5))), (0, ((.0, -.42), (.12, -.3), (.0, -.16))), (2, ((.2, -.86), (.29, -.86))), (8, ((.12, -.56), (.17, -.42))), (5, ((.0, -.08), (.03, -.06)))):
        page.locator('.paint button').nth(ink).click()
        page.mouse.move(x + path[0][0] * r, y + path[0][1] * r)
        page.mouse.down()
        for a, b in path[1:]:
            page.mouse.move(x + a * r, y + b * r, steps=12)
        page.mouse.up()
    shot(page, 'spiegeltekenen')

    go(page, 'Bubbels', 0, 2)
    page.wait_for_timeout(5000)
    shot(page, 'bubbels')

    go(page, 'Wiebelpad', 2, 2)
    for i in (1, 2):                             # on to the third level, which has a real path
        page.evaluate("document.querySelector('.stage').los()")
        page.wait_for_function("i=>document.querySelector('.stage').q()===i", arg=i, timeout=30_000)
        page.wait_for_timeout(300)
    page.evaluate("(()=>{const w=BLK.default.getMainWorkspace();bouw(w,w.getTopBlocks()[0],PAD[2][2].o)})()")
    page.wait_for_timeout(500)
    shot(page, 'wiebelpad')

    for name, age, level, file in (('Schaken', 3, 1, 'schaken'), ('Sudoku', 4, 0, 'sudoku'), ('Letterdoolhof', 1, 2, 'letterdoolhof'), ('Klokkijken', 1, 1, 'klokkijken'), ('Vissenvijver', 0, 1, 'vissenvijver'), ('Winkeltje', 2, 1, 'winkeltje'), ('Mancala', 1, 1, 'mancala'), ('Wiebelsprong', 2, 1, 'wiebelsprong')):
        go(page, name, age, level)
        if page.locator('.keuze .ans').count():
            page.locator('.keuze .ans').first.click()
            page.wait_for_timeout(2500)
        if file == 'schaken':   # a game under way, with taken pieces next to the board
            page.evaluate("document.querySelector('.stage').laad('1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 Nf6 5. Nf3 Bf5 6. Bc4 e6 7. Bd2 c6 8. Nd5 Qd8 9. Nxf6+ gxf6 10. Bxe6 fxe6 11. O-O Bxc2 12. Qxc2 Qxd4 13. Nxd4 Bc5')")
            page.wait_for_timeout(200)
        shot(page, file)
    page.evaluate("S.lvl=0;S.ster=[140,62,38,30,52];open(STK)")
    page.wait_for_timeout(500)
    shot(page, 'stickers')
    page.evaluate('''()=>{S.boek=[{bg:'kasteel',l:[{n:'wiebel',w:S.me,x:300,y:290,s:1.5,r:0},{n:'eenhoorn',x:470,y:262,s:1.25,r:0},{n:'draak',x:96,y:214,s:1.3,r:0,f:-1},{n:'regenboog',x:150,y:78,s:1.6,r:0},{n:'vlinder',x:420,y:120,s:.6,r:20},{n:'taart',x:190,y:338,s:.9,r:0},{n:'cadeau',x:400,y:348,s:.7,r:-6},{n:'kat',x:530,y:350,s:.9,r:0}]}];open(BOEK)}''')
    page.wait_for_timeout(500)
    page.locator('.blz div button').first.click()
    page.wait_for_timeout(600)
    shot(page, 'stickerboek')
    go(page, 'Gazellesprong', 2, 1)
    page.wait_for_timeout(400)
    shot(page, 'gazellen-galerij')
    page.locator('.gzk button').nth(40).click()
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.stage').volg()[0].click()")
    page.wait_for_timeout(300)
    shot(page, 'gazellesprong')
    page.evaluate("S.lvl=2;pkStart=[6,40];const P=MEER[2].find(g=>g.name==='Uitparkeren');zetMoeite(P,2,1);open(P)")
    page.wait_for_timeout(500)
    shot(page, 'uitparkeren')
    page.evaluate('''()=>{S.lvl=2;const P=MEER[2].find(g=>g.name==='Go');zetMoeite(P,2,1);open(P);document.querySelector('[data-k="wiebel"]').click();
        document.querySelector('.stage').laad('.........'+'..xo.o...'+'.xxo.....'+'..xo..o..'+'..xxoo...'+'.x..xo.o.'+'....xx.o.'+'..x...x..'+'.........',{net:52})}''')
    page.wait_for_timeout(500)
    shot(page, 'go')
    page.evaluate("S.lvl=2;S.dif[2]=0;S.av={0:8,1:8,2:4,4:3};open(MEER[2].find(g=>g.name==='Wiebelavontuur'))")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('.avkaart').scrollTop=0")
    shot(page, 'avontuur-kaart')
    film = json.loads((ROOT / 'tests/avontuur.json').read_text())['0-0']
    keys = [ord(a) - 97 for a, n in re.findall(r'([a-z])(\d+)', film) for _ in range(int(n))]
    page.locator('.avw button').first.click()
    page.wait_for_timeout(400)
    page.evaluate("f=>document.querySelector('.stage').film(f)", keys)
    page.wait_for_function("document.querySelector('.stage').kijk().n>150")
    page.evaluate("document.querySelector('.stage').snel=.001")
    page.wait_for_timeout(300)
    shot(page, 'wiebelavontuur')
    page.evaluate("()=>{S.lvl=1;S.dif[1]=1;open(MEER[1].find(g=>g.name==='Louis de ontsnapper'))}")
    page.wait_for_timeout(300)
    page.evaluate("document.querySelector('.stage').snel=4")
    page.wait_for_function("(k=>k.weg&&k.s==='kijk')(document.querySelector('.stage').kijk())", timeout=60000, polling=50)
    page.evaluate("document.querySelector('.stage').snel=0")
    page.wait_for_timeout(300)
    shot(page, 'louis')
    # a diploma, with a fixed date and an invented name
    page.evaluate("()=>{const i='times1';S.naam='Noor';leerWees();S.leer.d[i]=357;open(DIPLOMA(i))}")
    page.wait_for_timeout(300)
    shot(page, 'diploma')
    page.evaluate("S.naam=''")
    # the dark screen
    page.evaluate("S.donker=true;donkerZet()")
    home(page, 1)
    shot(page, 'donker')
    page.evaluate("S.donker=false;donkerZet()")
    # the same games in other languages
    page.evaluate("taalKies('pt-BR')")
    home(page, 0)
    shot(page, 'start-pt')
    page.evaluate("taalKies('en-US')")
    go(page, 'Boskrant', 2, 0)
    shot(page, 'boskrant-en')
    page.evaluate("open(TAALK)")
    page.wait_for_timeout(500)
    shot(page, 'talen')
    # the party: two invented children helped, and the map with the capitals
    page.evaluate("taalKies('nl')")
    page.evaluate("""()=>{const F=Object.assign(feestLeeg(),{z:12345,v:31,w:{1:{k:1,hat:Object.keys(HAT)[2]},2:{k:2}}}),l=feestRij(F);[[0,[1]],[1,[1,2]],[2,[2]],[3,[1]],[4,[2]]].forEach(q=>{F.h[2*l[q[0]>>1]+q[0]%2]=q[1]});S.lvl=1;S.fst=F;home();open(FST)}""")
    page.wait_for_timeout(500)
    shot(page, 'wiebelfeest')
    page.evaluate("()=>{S.fst.h=S.fst.h.map((l,i)=>l.length?l:[1+i%2]);S.fst.d=1;open(FST);document.querySelector('.wfboom').click()}")
    page.wait_for_timeout(900)
    shot(page, 'feest')
    page.evaluate("()=>{delete S.fst;delete S.fid}")
    for _ in range(40):                          # until the first question is about the whole of Europe, with a coloured country
        go(page, 'Hoofdsteden', 3, 1)
        if page.evaluate("(k=>!k.zoek&&['it','fr','es','pl'].includes(k.m.kaart.c))(document.querySelector('.stage').kaart)"):
            break
    shot(page, 'hoofdsteden')
print(len(list(OUT.glob('*.png'))), 'pictures,', sum(f.stat().st_size for f in OUT.glob('*.png')) // 1024, 'kB')
