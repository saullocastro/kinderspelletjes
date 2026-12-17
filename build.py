"""Bouwt docs/ (webversie) en release/Wiebelwoud.html uit src/."""
import base64, pathlib, shutil
B = pathlib.Path(__file__).resolve().parent
r = lambda f: (B / 'src' / f).read_text(encoding='utf-8')
font = base64.b64encode((B / 'src/font.woff2').read_bytes()).decode()
css = "@font-face{font-family:Grandstander;font-weight:700;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % font + r('style.css')
def page(head='', tail=''):
    return ('<!DOCTYPE html>\n<html lang="nl"><head><meta charset="utf-8"><title>Wiebelwoud</title>'
            '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'
            '<meta name="theme-color" content="#bfe8ee">' + head + '<style>' + css + '</style></head><body><div id="app"></div><script>'
            + r('art.js') + r('app.js') + '</script>' + tail + '</body></html>')
for d in ('docs', 'release', 'android/assets'): (B / d).mkdir(parents=True, exist_ok=True)
for f in ('release/Wiebelwoud.html', 'android/assets/index.html'): (B / f).write_text(page(), encoding='utf-8')
(B / 'docs/index.html').write_text(page(
    '<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Wiebelwoud">',
    '<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js")</script>'), encoding='utf-8')
for d in ('docs', 'android/assets'): shutil.copy(B / 'src/font-license.txt', B / d / 'font-license.txt')
