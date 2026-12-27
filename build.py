"""Bouwt docs/ (webversie) en release/Wiebelwoud.html uit src/."""
import base64, hashlib, json, pathlib, re, sys
B = pathlib.Path(__file__).resolve().parent
r = lambda f: (B / 'src' / f).read_text(encoding='utf-8')
font = base64.b64encode((B / 'src/font.woff2').read_bytes()).decode()
css = "@font-face{font-family:Grandstander;font-weight:700;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % font + r('style.css')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent / 'tools'))
import donker  # noqa: E402
css += donker.maak(r('style.css'))  # the dark mode
# What each part is for, is in src/open.js (LICWAT)
LICENSES = [
    ('Wiebelwoud', 'LICENSE'),
    ('Grandstander', 'src/licenses/grandstander.txt'),
    ('chess.js', 'src/licenses/chess.js.txt'),
    ('rapid-draughts', 'src/licenses/rapid-draughts.txt'),
    ('mancala.js', 'src/licenses/mancala.js.txt'),
    ('tobiishi', 'src/licenses/tobiishi.txt'),
    ('monkey-nonogram', 'src/licenses/monkey-nonogram.txt'),
    ('cwg', 'src/licenses/cwg.txt'),
    ('Blockly', 'src/licenses/blockly.txt'),
    ('Muziek', 'src/licenses/muziek.txt'),
    ('OpenTaal', 'src/licenses/opentaal.txt'),
    ('Natural Earth', 'src/licenses/natural-earth.txt'),
]
LICENSES_TALEN = [('SCOWL', 'src/licenses/scowl.txt'), ('VERO', 'src/licenses/vero.txt')]
licenses = lambda met: 'const LICENTIES = ' + json.dumps([[n, (B / f).read_text(encoding='utf-8')] for n, f in LICENSES + (LICENSES_TALEN if met else [])], ensure_ascii=False).replace('</', '<\\/') + ';\n'
# The other languages (tools/TAALPLAN.md). The translated sentences are in src/zinnen/, one file per language and source file.
# With TALENKLAAR = true in src/taal.js they are in the app. With false the app has Dutch only, and they are in release/Wiebelwoud-talen.html, for translators and tests
KLAAR = 'const TALENKLAAR = true' in r('taal.js')
TALEN = ''.join(r(f'{f}.js') for f in 'inhoud_en inhoud_engb inhoud_pt woorden_en woorden_pt blokwoorden'.split()) + ''.join(f.read_text(encoding='utf-8') for f in sorted((B / 'src/zinnen').glob('*/*.js')))
script = lambda met: ('window.WWTALEN = 1;\n' if met and not KLAAR else '') + r('taal.js') + r('inhoud.js') + (TALEN if met else '') + r('art.js') + r('stickers.js') + r('vendor.js') + licenses(met) + r('woorden.js') + r('app.js') + r('rekenen.js') + r('boskrant.js') + r('leerstof.js') + r('leren.js') + r('muziek-noten.js') + r('muziek.js') + r('naam.js') + r('profiel.js') + r('bewaar.js') + r('louis.js') + r('open.js') + r('blokken.js') + r('meer.js') + r('meer2.js') + r('quiz.js') + r('gazellen.js') + r('gazelle.js') + r('parkeerplaatsen.js') + r('parkeren.js') + r('go-regels.js') + r('go.js') + r('avontuur-regels.js') + r('avonturen.js') + r('avontuur.js') + r('feest.js') + r('uitleg.js') + r('taalspel.js') + r('kaarten.js') + r('kaart.js') + r('lijst2.js')
# Zet het donkere scherm al voordat er iets getekend wordt, zodat het niet eerst licht flitst
# Een eigen keuze wint; anders zegt de Android-app of de browser hoe de tablet staat.
VROEG = ("<script>try{var d=localStorage.getItem('wiebelwoud-donker');if(d==='1'||(d!=='0'&&(window.Android&&Android.nacht?Android.nacht():"
         "matchMedia('(prefers-color-scheme: dark)').matches)))document.documentElement.className='ww-donker'}catch(e){}</script>")
def page(head='', tail='', met=KLAAR):
    return ('<!DOCTYPE html>\n<html lang="nl"><head><meta charset="utf-8"><title>Wiebelwoud</title>'
            '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'
            '<meta name="theme-color" content="#bfe8ee">' + head + VROEG + '<style>' + css + '</style></head><body><div id="app"></div><script>' + r('vendor-blockly.js').replace('</script', '<\\/script') + '</script><script>'
            + script(met) + '</script>' + tail + '</body></html>')
for d in ('docs', 'release', 'android/assets'): (B / d).mkdir(parents=True, exist_ok=True)
for f in ('release/Wiebelwoud.html', 'android/assets/index.html'): (B / f).write_text(page(), encoding='utf-8')
(B / 'release/Wiebelwoud-talen.html').write_text(page(met=True), encoding='utf-8')
(B / 'docs/index.html').write_text(page(
    '<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Wiebelwoud">',
    '<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js")</script>'), encoding='utf-8')
# Een nieuwe naam voor de cache zodra er iets verandert, anders houden iPads de oude versie
sw = B / 'docs/sw.js'
h = hashlib.sha256(b''.join((B / 'docs' / f).read_bytes() for f in ('index.html', 'manifest.json', 'icon180.png', 'icon192.png', 'icon512.png'))).hexdigest()[:12]
sw.write_text(re.sub(r'const C="[^"]*"', 'const C="wiebelwoud-%s"' % h, sw.read_text(encoding='utf-8')), encoding='utf-8')
