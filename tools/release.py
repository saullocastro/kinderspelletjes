"""Makes the files of a release on GitHub. Used by .github/workflows/release.yml.

    python3 tools/release.py list                 every version on main, with its last commit
    python3 tools/release.py make VERSION COMMIT OUT   makes the files in the folder OUT

The Android app is built here. Android accepts an update only when it is signed with the same key as the
installed app, so there are two ways:
- with the secrets KEYSTORE_BASE64 and KEYPASS the app is signed here;
- without them, the app signed by the maker (release/Wiebelwoud.apk) is used, but only when it has the right
  certificate and exactly the same contents as the app that was built here.
"""
import base64
import hashlib
import io
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CERTIFICATE = '8e13f126514c6a3bfa0487b6227a08da3056967a8c996e155f3e12d98ab210fc'      # SHA-256 of the maker's certificate (public)


GIDS = """Wiebelwoud op een iPhone of iPad / on an iPhone or iPad

Nederlands
1. Open https://saullocastro.github.io/kinderspelletjes/ in Safari.
2. Tik op Deel (het vierkantje met het pijltje; op nieuwere iPhones en iPads tik je eerst op •••) en kies Zet op beginscherm.
3. Open Wiebelwoud één keer met internet. Daarna werkt het ook zonder internet.
Zie je een foutpagina (404), dan staat de website nog niet aan: vraag het aan wie de app beheert.
Een iPhone of iPad kan dit zip-bestand zelf niet installeren: de map moet eerst op een website staan.
Wil je hem op een andere website zetten, zet dan alle bestanden uit deze map daar neer.

English
1. Open https://saullocastro.github.io/kinderspelletjes/ in Safari.
2. Tap Share (the square with the arrow; on newer iPhones and iPads, tap ••• first) and choose Add to Home Screen.
3. Open Wiebelwoud once while online. After that it also works offline.
If you see an error page (404), the website is not switched on yet: ask whoever looks after the app.
An iPhone or iPad cannot install this zip file itself: the folder has to be on a website first.
To put it on another website, upload all files of this folder there.
"""


def run(*args, cwd=ROOT, **kw):
    return subprocess.run(args, cwd=cwd, check=True, text=True, capture_output=True, **kw).stdout


def versions():
    """Newest first: the last commit on main of every version."""
    found = {}
    for commit in run('git', 'log', '--first-parent', '--format=%H').split():
        try:
            manifest = run('git', 'show', f'{commit}:android/AndroidManifest.xml')
            run('git', 'cat-file', '-e', f'{commit}:release/Wiebelwoud.apk')
        except subprocess.CalledProcessError:
            continue
        found.setdefault(re.search(r'versionName="([^"]+)"', manifest).group(1), commit)
    return found


def contents(apk):
    # Pictures are compared by their pixels, because every version of aapt packs them a little differently.
    # Versions 2.1 to 3.0 held a second copy of the font licence. The licence itself is in the HTML file.
    from PIL import Image
    found = {}
    with zipfile.ZipFile(apk) as z:
        for name in z.namelist():
            if name.startswith('META-INF/') or name == 'assets/font-license.txt':
                continue
            data = z.read(name)
            if name.endswith('.png'):
                picture = Image.open(io.BytesIO(data)).convert('RGBA')
                data = repr(picture.size).encode() + picture.tobytes()
            found[name] = hashlib.sha256(data).hexdigest()
    return found


def certificate(apk):
    return re.search(r'SHA-256 digest: ([0-9a-f]{64})', run('apksigner', 'verify', '--print-certs', str(apk))).group(1)


def make(version, commit, out):
    out.mkdir(parents=True, exist_ok=True)
    tree = pathlib.Path(tempfile.mkdtemp()) / 'tree'
    run('git', 'worktree', 'add', '--detach', str(tree), commit)
    try:
        signed = tree / 'release/Wiebelwoud.apk'
        kept = out.parent / f'signed-{version}.apk'
        shutil.copy(signed, kept)
        env = dict(os.environ)
        own = env.get('KEYSTORE_BASE64') and env.get('KEYPASS')
        key = tree.parent / 'key.jks'
        if own:
            key.write_bytes(base64.b64decode(env['KEYSTORE_BASE64']))
        else:
            env['KEYPASS'] = 'only-to-compare'
            run('keytool', '-genkeypair', '-keystore', str(key), '-storepass', env['KEYPASS'], '-alias', 'x', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '2', '-dname', 'CN=Compare')
        env['KEYSTORE'] = str(key)
        try:
            run('bash', './build_apk.sh', cwd=tree, env=env)              # also runs build.py
        finally:
            key.unlink(missing_ok=True)                                  # never leave the signing key behind
        if run('git', 'status', '--porcelain', '--', 'docs', 'release/Wiebelwoud.html', cwd=tree).strip():
            sys.exit(f'{version}: docs/ or release/Wiebelwoud.html was not built from src/.')
        if not own:
            new, old = contents(signed), contents(kept)
            different = sorted(n for n in new.keys() | old.keys() if new.get(n) != old.get(n))
            if different:
                sys.exit(f'{version}: release/Wiebelwoud.apk differs from the app built here: {", ".join(different)}. Build it again with the signing key.')
            shutil.copy(kept, signed)
        if certificate(signed) != CERTIFICATE:
            sys.exit(f'{version}: the app is signed with another key, so tablets would refuse it as an update.')
        badging = run('aapt', 'dump', 'badging', str(signed)).splitlines()[0]
        if f"versionName='{version}'" not in badging:
            sys.exit(f'{version}: wrong version in the app: {badging}')
        shutil.copy(signed, out / f'Wiebelwoud-{version}-Android.apk')
        shutil.copy(tree / 'release/Wiebelwoud.html', out / f'Wiebelwoud-{version}.html')
        # The web version for iPhone and iPad, with a short guide; an iPhone or iPad gets it from a website
        web = out.parent / f'web-{version}'
        shutil.rmtree(web, ignore_errors=True)
        shutil.copytree(tree / 'docs', web / 'Wiebelwoud')
        (web / 'Wiebelwoud/INSTALLEREN.txt').write_text(GIDS, encoding='utf-8')
        for toestel in ('iPhone', 'iPad'):   # one folder in the zip, so unzipping does not spread the files around
            shutil.make_archive(str(out / f'Wiebelwoud-{version}-{toestel}-web'), 'zip', web, 'Wiebelwoud')
        log = (tree / 'CHANGELOG.md').read_text(encoding='utf-8') if (tree / 'CHANGELOG.md').exists() else ''
        part = re.search(rf'^## {re.escape(version)}\b[^\n]*\n(.*?)(?=^## |\Z)', log, re.S | re.M)
        (out.parent / f'notes-{version}.md').write_text((part.group(1).strip() + '\n\n' if part else '') + f'''| File | For |
|---|---|
| `Wiebelwoud-{version}-Android.apk` | Android tablets and phones. Install it over the old version. |
| `Wiebelwoud-{version}.html` | Computers. Open it in a browser; everything is in this one file. |
| `Wiebelwoud-{version}-iPhone-web.zip` | iPhone. Open https://saullocastro.github.io/kinderspelletjes/ in Safari and choose Share > Add to Home Screen (on newer iPhones Share is in the ••• menu). The zip is the same web version, for another website. |
| `Wiebelwoud-{version}-iPad-web.zip` | iPad, in the same way as the iPhone. |
''', encoding='utf-8')
    finally:
        run('git', 'worktree', 'remove', '--force', str(tree))
        shutil.rmtree(tree.parent, ignore_errors=True)   # the empty temporary folder around it
    for f in sorted(out.iterdir()):
        print(f.name, f.stat().st_size // 1024, 'kB')


if __name__ == '__main__':
    if sys.argv[1:] == ['list']:
        for v, c in versions().items():
            print(v, c)
    elif len(sys.argv) == 5 and sys.argv[1] == 'make':
        try:
            make(sys.argv[2], sys.argv[3], pathlib.Path(sys.argv[4]).resolve())
        except subprocess.CalledProcessError as e:
            sys.exit(f'{e.cmd}\n{e.stdout}\n{e.stderr}')
    else:
        sys.exit(__doc__)
