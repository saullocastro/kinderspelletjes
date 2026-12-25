"""Opens the web version once, stops the server, and checks that it still works."""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT / 'docs')))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    page = p.chromium.launch().new_page(locale='nl-NL')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    server.shutdown()
    server.server_close()
    page.reload()
    tiles = page.locator('.tile').count()
    expected = page.evaluate('GAMES[S.lvl].length + 2')      # the games plus the party and the button to more games
if tiles != expected:
    sys.exit(f'Offline version shows {tiles} tiles instead of {expected}')
print('The web version works offline.')
