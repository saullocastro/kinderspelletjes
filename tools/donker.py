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
# These keep their own colours: the coloured top bar, the game tiles, the hint pills on the game pictures,
# the paint toolbar and the dress-up items (dark drawings on them), the board of Bijenveld (fixed number colours),
# and the chess and draughts boards (the pattern of light and dark squares must stay)
LAAT = re.compile(r'\s*(\.bar|\.donker|\.rb|\.cnt|\.dif|\.tile|\.hint|\.hint2|\.stage\.zij>\.hint|\.paint|\.bijen|\.row|\.schaak|\.dam|\.kviz|\.pk\d?|\.gob)(?![\w-])')


def helder(v):
    """Lightness of the first colour in a value, or None."""
    c = HEX.search(v) or RGBA.search(v)
    if not c:
        return None
    t = rgb(c.group(0)) if c.group(0).startswith('#') else tuple(int(x) / 255 for x in c.groups()[:3])
    return colorsys.rgb_to_hls(*t)[1]


def ring(v):
    """A box-shadow that is really a line: inset, or with no offset and no blur."""
    return 'inset' in v or re.match(r'\s*0(px)?\s+0(px)?\s+0(px)?\s+\d', v) is not None


def blok(sel, decl):
    """The dark copy of one rule: every colour it sets, also the ones that stay the same, so that the copies beat
    each other in the same order as the light rules. Returns (copy, fallback); the fallback gives the element the
    text colour it used to inherit, but with the lowest priority, so any other rule for its text still wins."""
    laat = all(LAAT.match(x) for x in sel.split(','))   # copied with the same colours, to keep the order
    delen = [d for d in decl.split(';') if ':' in d]
    eigen = [(d.split(':', 1)[0].strip().lower(), d.split(':', 1)[1]) for d in delen]
    if not any(p in KLEUR and (HEX.search(v) or RGBA.search(v) or re.search(r'transparent|\bnone\b', v)) for p, v in eigen):
        return '', ''
    achter = [v for p, v in eigen if p in ('background', 'background-color')]
    achterOm = any(zet(v, False) != v for v in achter)
    vast = sel.strip() in VAST
    uit = []
    for p, v in eigen:
        if laat:
            if p in KLEUR and (HEX.search(v) or RGBA.search(v) or re.search(r'transparent|\bnone\b', v)):
                uit.append(f'{p}:{v.strip()}')
            continue
        if p not in KLEUR or not (HEX.search(v) or RGBA.search(v) or re.search(r'transparent|\bnone\b', v)):
            continue        # 'inherit' and the like are not copied: they would beat the fallbacks below
        if p == 'color':
            l = helder(v)
            if achter:
                n = zet(v) if achterOm else v          # text on its own background follows that background
            elif l is not None and l <= .7 and not vast:
                n = zet(v)                                # dark text on the page turns light
                if n == v:                                # coloured text is made lighter
                    n = HEX.sub(lambda m: hexs(colorsys.hls_to_rgb(*(lambda h, l, s: (h, max(l, .74), s))(*colorsys.rgb_to_hls(*rgb(m.group(0)))))), v)
            else:
                n = v
        elif p in ('box-shadow', 'text-shadow'):
            n = zet(v, p == 'box-shadow' and ring(v))
        else:
            n = zet(v, not p.startswith('background'))
        uit.append(f'{p}:{n.strip()}')
    keuze = [('html.ww-donker' if x.strip() in (':root', 'html') else 'html.ww-donker ' + x.strip()) for x in sel.split(',')]
    kies = ','.join(keuze)
    terug = ''
    if not laat and not any(p == 'color' for p, _ in eigen) and achter and not vast:
        l = helder(achter[-1])
        if achterOm:
            terug = zet('#173b42')        # the background turned dark: the inherited dark text turns light
        elif l is not None and l > .55:
            terug = '#173b42'             # the background stays bright: the text stays dark
    if terug:
        # specificity (0,2,1): beats a plain one-class rule such as .big, loses to a rule for the text such as .sud button
        terug = ','.join(('html.ww-donker.ww-donker :where(' + x.strip() + ')') for x in sel.split(',') if x.strip() not in (':root', 'html')) + '{color:' + terug + '}'
    return kies + '{' + ';'.join(uit) + '}', terug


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
                b, t = blok(kop, binnen)
                res += [x for x in (b, t) if x]
            i = k
        return res
    uit = lees(css)
    # Places where the same element gets its background and its text colour from different rules
    uit.append('html.ww-donker{color-scheme:dark}'
               'html.ww-donker .krw .in small,html.ww-donker .krw .sel small{color:#5a6f73}'
               'html.ww-donker .krw .in.v,html.ww-donker .krw .sel.v,html.ww-donker .krw .in .v,html.ww-donker .krw .sel .v{color:#2f6b1c}'
               'html.ww-donker .sud .gel.vast,html.ww-donker .sud .sel.vast{color:#173b42}'
               'html.ww-donker .sud .gel:not(.vast),html.ww-donker .sud .sel:not(.vast){color:#c2386b}'
               'html.ww-donker .sud .zelf{background:#2b4a52}'
               'html.ww-donker .toets.wkb .wis{color:#173b42}'
               # a black shadow needs a light card behind it to be seen
               'html.ww-donker .zwart{background:#efe6cf;border-radius:18px}'
               'html.ww-donker .ans.yes .zwart{background:#bfe3a2}'
               'html.ww-donker .vang:not(:empty){background:rgba(239,230,207,.9);border-radius:12px}'
               # a thin light edge keeps the game tiles apart from a dark sky
               'html.ww-donker .home .tile{outline:2px solid rgba(255,246,224,.28);outline-offset:-2px}'
               # the map: land must stay lighter than the sea, and the country that is asked must stand out
               'html.ww-donker .kaart svg{background:#17394a}'
               'html.ww-donker .kwater{fill:#17394a;stroke:#2f6076}'
               'html.ww-donker .kkader{fill:#17394a;stroke:#5c8b9e}'
               'html.ww-donker .kland,html.ww-donker .kander.ook{fill:#4d6b4c;stroke:#86a67c}'
               'html.ww-donker .kander:not(.ook){fill:#3a4a4c;stroke:#5a6d70}'
               'html.ww-donker .kdik{stroke:#c9deb9}'
               'html.ww-donker .kvlak{fill:#e8912b;stroke:#fff6e0}'
               'html.ww-donker .kvlak.goed{fill:#7fce55}'
               'html.ww-donker .kvlak.mis{fill:#8a4640;stroke:#ffb3a8}'
               'html.ww-donker .kring{stroke:#fff6e0}'
               'html.ww-donker .kring.mis,html.ww-donker .kkruis{stroke:#ffb3a8}'
               'html.ww-donker .kaart .kbord rect{fill:#0f2a31;stroke:#fff6e0;stroke-width:1}'
               'html.ww-donker .kaart .kbord text{fill:#fff6e0}'
               'html.ww-donker .kaart .kbord.st rect{fill:#fff6e0;stroke:#0f2a31}'
               'html.ww-donker .kaart .kbord.st text{fill:#173b42}'
               'html.ww-donker .kaart .kbord.mis rect{fill:#7d2a2a;stroke:#ffb3a8}'
               'html.ww-donker .kaart .kbord.mis text{fill:#fff}'
               'html.ww-donker .kaart .kdeel{fill:#e6efe0;stroke:#17394a}'
               # the block editor draws its own light areas
               'html.ww-donker .blocklyMainBackground{fill:#1d3035!important}'
               'html.ww-donker .blocklyFlyoutBackground{fill:#2b4046!important;fill-opacity:1!important}')
    return '\n/* donker */\n' + '\n'.join(uit) + '\n'


if __name__ == '__main__':
    import pathlib
    import sys
    t = maak(pathlib.Path(__file__).resolve().parent.parent.joinpath('src/style.css').read_text(encoding='utf-8'))
    print(t if '-v' in sys.argv else f'{t.count(chr(10))} dark rules, {len(t)} bytes')
