"""Makes the dark-mode styles from src/style.css. build.py adds them to the page.

Every rule that sets a colour gets a copy under `html.ww-donker`, in the same order, so that rules keep beating each
other in the same way. Light, pale colours (backgrounds, cards, borders) become dark; dark text becomes light.
Bright colours (the tiles, buttons and pictures) stay as they are. Text colour changes only where its background
changed too, so white text on a coloured tile stays white.
"""
import colorsys
import re

HEX = re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b')
RGBA = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)')
KLEUR = ('color', 'background', 'background-color', 'border', 'border-color', 'border-top', 'border-bottom',
         'border-left', 'border-right', 'outline', 'box-shadow', 'fill', 'stroke', 'caret-color', 'text-shadow')


def rgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def hexs(c):
    return '#' + ''.join(f'{round(max(0, min(1, v)) * 255):02x}' for v in c)


def omdraai(c, tekst=True):
    """Light pale colour -> dark; dark colour -> light. Returns None when the colour should stay."""
    h, l, s = colorsys.rgb_to_hls(*c)
    if l >= .76 and (s < .75 or l > .9):          # white, cream, pale blue, tan
        return colorsys.hls_to_rgb(.53, .12 + (1 - l) * .7, .22)    # always the same cool dark blue-green
    if tekst and l <= .3 and s < .6:               # dark text and lines turn light; dark backgrounds and shadows stay
        return colorsys.hls_to_rgb(h, .9, s * .5)
    return None


def kleur(m, tekst=True):
    if m.group(0).startswith('#'):
        n = omdraai(rgb(m.group(0)), tekst)
        return hexs(n) if n else m.group(0)
    r, g, b, a = m.groups()
    n = omdraai(tuple(int(v) / 255 for v in (r, g, b)), tekst)
    if not n:
        return m.group(0)
    v = ','.join(str(round(x * 255)) for x in n)
    return f'rgba({v},{a})' if a is not None else f'rgb({v})'


def zet(waarde, tekst=True):
    return RGBA.sub(lambda m: kleur(m, tekst), HEX.sub(lambda m: kleur(m, tekst), waarde))


# dark text on a bright coloured tile or bar stays dark
VAST = {'.tile.dark', '.bar.donker'}


def blok(sel, decl):
    """The dark copy of one rule, or '' when it sets no colour that changes."""
    if all(re.match(r'\s*(\.bar|\.donker |\.rb|\.cnt|\.dif|\.tile|\.hint|\.stage\.zij>\.hint)', x) for x in sel.split(',')):
        return ''      # the coloured top bar and the game tiles keep their colours
    delen = [d for d in decl.split(';') if ':' in d]
    eigen = [(d.split(':', 1)[0].strip().lower(), d.split(':', 1)[1]) for d in delen]
    if not any(p in KLEUR for p, _ in eigen):
        return ''
    achter = [v for p, v in eigen if p in ('background', 'background-color')]
    achterOm = any(zet(v, False) != v for v in achter)
    uit, anders = [], False
    for p, v in eigen:
        if p not in KLEUR:
            continue
        if p == 'color':
            # text only turns light when it was dark, or when its own background turned dark
            c = HEX.search(v) or RGBA.search(v)
            licht = c and colorsys.rgb_to_hls(*(rgb(c.group(0)) if c.group(0).startswith('#') else tuple(int(x) / 255 for x in c.groups()[:3])))[1] > .7
            n = zet(v) if (achterOm or (not achter and not licht and sel.strip() not in VAST)) else v
            if n == v and not achter and not licht and sel.strip() not in VAST:
                n = HEX.sub(lambda m: hexs(colorsys.hls_to_rgb(*(lambda h, l, s: (h, max(l, .74), s))(*colorsys.rgb_to_hls(*rgb(m.group(0)))))), v)
        else:
            n = zet(v, not (p.startswith('background') or p in ('box-shadow', 'text-shadow')))
        anders |= n != v
        uit.append(f'{p}:{n.strip()}')
    # a bright background that stays bright keeps the dark text it had, also where the text colour is inherited
    if not any(p == 'color' for p, _ in eigen) and achterOm and sel.strip() not in VAST:
        uit.append('color:' + zet('#173b42'))    # the background turned dark, so the text turns light
        anders = True
    elif not any(p == 'color' for p, _ in eigen) and achter and not achterOm:
        c = HEX.search(achter[-1])
        if c and colorsys.rgb_to_hls(*rgb(c.group(0)))[1] > .55 and sel.strip() not in VAST:
            uit.append('color:#173b42')
            anders = True
    if not anders:
        return ''
    kies = ','.join('html.ww-donker' if s.strip() in (':root', 'html') else 'html.ww-donker ' + re.sub(r'^\s*(html|body)\b', r'\1', s.strip()) for s in sel.split(','))
    kies = kies.replace('html.ww-donker html', 'html.ww-donker')
    return kies + '{' + ';'.join(uit) + '}'


def maak(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    uit, i = [], 0

    def lees(tekst):
        res, i = [], 0
        while i < len(tekst):
            j = tekst.find('{', i)
            if j < 0:
                break
            kop = tekst[i:j].strip()
            d, k = 1, j + 1
            while d and k < len(tekst):
                d += {'{': 1, '}': -1}.get(tekst[k], 0)
                k += 1
            binnen = tekst[j + 1:k - 1]
            if kop.startswith('@media') or kop.startswith('@supports'):
                r = lees(binnen)
                if r:
                    res.append(kop + '{' + ''.join(r) + '}')
            elif not kop.startswith('@'):
                b = blok(kop, binnen)
                if b:
                    res.append(b)
            i = k
        return res
    uit = lees(css)
    # Pictures of the games stay as they are, only a little less bright
    uit.append('html.ww-donker .stage canvas{filter:brightness(.9)}html.ww-donker .stage svg{filter:brightness(.88)}'
               'html.ww-donker .stage button svg,html.ww-donker .bar svg{filter:none}'
               'html.ww-donker{color-scheme:dark}'
               'html.ww-donker .krw .in small,html.ww-donker .krw .sel small{color:#5a6f73}')
    return '\n/* donker */\n' + '\n'.join(uit) + '\n'


if __name__ == '__main__':
    import pathlib
    import sys
    t = maak(pathlib.Path(__file__).resolve().parent.parent.joinpath('src/style.css').read_text(encoding='utf-8'))
    print(t if '-v' in sys.argv else f'{t.count(chr(10))} dark rules, {len(t)} bytes')
