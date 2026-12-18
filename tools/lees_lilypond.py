"""Reads the notes from a LilyPond file as plain text. Nothing in the file is ever run: Scheme code is skipped.

Supports what the chosen pieces need: relative and absolute pitches, chords, ties, tuplets, grace notes, repeats
with endings, several voices, transposing, variables and included files from the same folder.
read(path) returns (notes, length, tempo): a note is (start, duration, midi pitch), in whole notes as Fractions.
"""
import pathlib
import re
from fractions import Fraction as F

STEP = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
ORDER = 'cdefgab'
TOKEN = re.compile(r'''\\\\|\\[<>!()\[\]]|\\[A-Za-z]+(?:[-_][A-Za-z]+)*|"(?:\\.|[^"\\])*"|<<|>>|[{}<>~|()\[\]=]|\#|[-_^](?=[-_^.>+!|0-9"\\(\[<{])|[A-Za-z]+(?=['",.\s\d~<>(){}\[\]|^_!?*=/\\:-]|$)|['",]+|\d+|\.+|[!?*/:+^_-]|\S''')


def names(language):
    found = {}
    for n, s in STEP.items():
        if language == 'english':
            forms = {'': 0, 's': 1, 'f': -1, 'ss': 2, 'x': 2, 'ff': -2, 'sharp': 1, 'flat': -1}
        else:
            forms = {'': 0, 'is': 1, 'es': -1, 'isis': 2, 'eses': -2}
        for end, a in forms.items():
            found[n + end] = (n, a)
    if language != 'english':
        found.update({'as': ('a', -1), 'ases': ('a', -2), 'es': ('e', -1), 'eses': ('e', -2)})
    if language == 'deutsch':
        for end, a in {'': 0, 'is': 1, 'isis': 2}.items():
            found['h' + end] = ('b', a)
        found.update({'b': ('b', -1), 'heses': ('b', -2), 'bes': ('b', -2)})
    if language in ('italiano', 'espanol', 'français'):
        found = {}
        for word, n in {'do': 'c', 're': 'd', 'mi': 'e', 'fa': 'f', 'sol': 'g', 'la': 'a', 'si': 'b'}.items():
            for end, a in {'': 0, 'd': 1, 'b': -1, 's': 1, 'dd': 2, 'bb': -2}.items():
                found[word + end] = (n, a)
    return found


def strip(text):
    out, i, level = [], 0, 0
    text = re.sub(r'%\{.*?%\}', ' ', text, flags=re.S)
    for line in text.split('\n'):
        quote, cut = False, len(line)
        for k, c in enumerate(line):
            if c == '"' and (k == 0 or line[k - 1] != '\\'):
                quote = not quote
            if c == '%' and not quote:
                cut = k
                break
        out.append(line[:cut])
    return '\n'.join(out)


def no_scheme(text):                      # removes #(...), #'x, ##t, $(...)
    out, i = [], 0
    while i < len(text):
        c = text[i]
        if c == '"':
            k = i + 1
            while k < len(text) and text[k] != '"':
                k += 2 if text[k] == '\\' else 1
            out.append(text[i:k + 1])
            i = k + 1
        elif c in '#$' and i + 1 < len(text):
            k = i + 1
            while k < len(text) and text[k] in "#'`,":
                k += 1
            if k < len(text) and text[k] == '(':
                level = 0
                while k < len(text):
                    if text[k] == '"':
                        k += 1
                        while k < len(text) and text[k] != '"':
                            k += 2 if text[k] == '\\' else 1
                    level += {'(': 1, ')': -1}.get(text[k], 0)
                    k += 1
                    if not level:
                        break
            elif k < len(text) and text[k] == '"':
                k = text.index('"', k + 1) + 1
            elif k < len(text) and text[k] == '{':
                k = text.index('#}', k) + 2
            else:
                while k < len(text) and not text[k].isspace() and text[k] not in '{}':
                    k += 1
            out.append(' ~~S ')
            i = k
        else:
            out.append(c)
            i += 1
    return ''.join(out).replace('~~S', '\\schemevalue')


ONE_BLOCK = {'markup', 'markuplist', 'layout', 'midi', 'paper', 'header', 'with', 'lyricmode', 'lyrics', 'addlyrics', 'figuremode', 'figures', 'chordmode', 'chords', 'drummode', 'book-header', 'lyricsto'}


class Reader:
    def __init__(self, path, depth=0):
        self.path, self.vars, self.scores, self.top, self.tempo, self.language = pathlib.Path(path), {}, [], [], None, 'nederlands'
        self.load(self.path)

    def load(self, path, depth=0):
        text = strip(path.read_text(encoding='utf-8', errors='ignore'))
        text = no_scheme(re.sub(r"\\parallelMusic\s+#'\(([^)]*)\)", r'\\parallelMusic "\1"', text))
        for m in re.finditer(r'\\(?:include|language)\s+"([^"]+)"', text):
            word = m.group(1).replace('.ly', '').replace('.ily', '')
            if word in ('english', 'deutsch', 'nederlands', 'italiano', 'espanol', 'catalan', 'svenska', 'norsk', 'francais', 'français'):
                self.language = {'catalan': 'italiano', 'francais': 'italiano', 'norsk': 'deutsch', 'svenska': 'deutsch'}.get(word, word)
            elif depth < 6 and (path.parent / m.group(1)).is_file():
                self.load(path.parent / m.group(1), depth + 1)
        self.names = names(self.language)
        t = [q for q in TOKEN.findall(text)]
        made = re.findall(r'^([A-Za-z]+)\s*=', text, re.M)
        together = [n for m in re.findall(r'\\parallelMusic "([^"]*)"', text) for n in m.split()]
        twice = {m for m in made if made.count(m) > 1} | set(together)
        i = 0
        while i < len(t):
            if i + 1 < len(t) and t[i + 1] == '=' and (re.fullmatch(r'[A-Za-z]+', t[i]) or t[i][0] == '"'):
                j = self.value_end(t, i + 2)
                value = []                # names that get a new value later are filled in at once
                for q in t[i + 2:j]:
                    value += self.vars[q[1:]] if q[0] == '\\' and q[1:] in self.vars and q[1:] in twice and len(value) < 200_000 else [q]
                self.vars[t[i].strip('"')] = value
                i = j
            elif t[i] == '\\parallelMusic':         # the first bar is for the first name, the second for the second name, and so on
                j, level, n, who = self.close(t, i + 2), 0, 0, t[i + 1].strip('"').split()
                for name in who:
                    self.vars[name] = ['{']
                for q in t[i + 3:j]:
                    self.vars[who[n % len(who)]].append(q)
                    level += {'{': 1, '<<': 1, '}': -1, '>>': -1}.get(q, 0)
                    n += q == '|' and level == 0
                for name in who:
                    self.vars[name].append('}')
                i = j + 1
            elif t[i] == '\\score' and i + 1 < len(t) and t[i + 1] == '{':
                j = self.close(t, i + 1)
                self.scores.append(t[i + 2:j])
                i = j + 1
            elif t[i] == '\\book' or t[i] == '\\bookpart':
                i += 2
            elif t[i] in ('\\include', '\\language', '\\version'):
                i += 2
            elif t[i][0] == '\\' and t[i][1:] in ONE_BLOCK:
                i = self.close(t, i + 1) + 1 if i + 1 < len(t) and t[i + 1] == '{' else i + 1
            elif t[i] in ('{', '<<') or t[i] in ('\\new', '\\relative', '\\context'):
                j = self.value_end(t, i)
                self.top.append(t[i:j])
                i = max(j, i + 1)
            else:
                i += 1

    @staticmethod
    def close(t, i):
        pairs, stack = {'{': '}', '<<': '>>'}, []
        while i < len(t):
            if t[i] in pairs:
                stack.append(pairs[t[i]])
            elif stack and t[i] == stack[-1]:
                stack.pop()
                if not stack:
                    return i
            i += 1
        return len(t) - 1

    def value_end(self, t, i):            # the end of a value: prefix words, then one block or one word
        while i < len(t):
            q = t[i]
            if q in ('{', '<<'):
                return self.close(t, i) + 1
            if q in ('\\relative', '\\transpose', '\\new', '\\context', '\\times', '\\tuplet', '\\repeat', '\\with', '\\markup', '\\lyricmode', '\\voiceOne', '\\voiceTwo', '\\oneVoice', '\\score', '\\layout', '\\midi', '\\header', '\\paper', '\\notemode', '\\absolute', '\\unfoldRepeats', '\\keepWithTag', '\\removeWithTag', '\\tag', '\\chordmode', '\\figuremode', '\\drummode', '\\simultaneous', '\\sequential', '\\language', '\\fixed', '\\lyrics'):
                i += 1
                while i < len(t) and t[i] not in ('{', '<<') and t[i][0] != '\\':
                    i += 1
                if i < len(t) and t[i] == '\\with':
                    i = self.close(t, i + 1) + 1
                continue
            return i + 1
        return i


class Player:
    def __init__(self, reader, unfold=True):
        self.unfold = unfold
        self.r, self.names, self.notes, self.tempos, self.dur, self.depth = reader, reader.names, [], [], (F(1, 4)), 0
        self.ties, self.last_chord, self.unknown, self.uneven, self.bars = {}, None, set(), [], set()

    # state: dict(at, ref (step index, octave) for relative or None, shift semitones, scale)
    def pitch(self, t, i, st):
        name, a = self.names[t[i]]
        i += 1
        octave = 0
        while i < len(t) and re.fullmatch(r"[',]+", t[i]):
            octave += t[i].count("'") - t[i].count(',')
            i += 1
        while i < len(t) and t[i] in '!?':
            i += 1
        if i < len(t) and t[i] == '=' and i + 1 < len(t) and re.fullmatch(r"[',]+", t[i + 1]):
            i += 2
        k = ORDER.index(name)
        if st['ref'] is not None:
            rk, ro = st['ref']
            best = min((-1, 0, 1), key=lambda d: abs((ro + d) * 7 + k - (ro * 7 + rk)))
            o = ro + best + octave
            st['ref'] = (k, o)
        else:
            o = 3 + octave + st.get('base', 0)
        return i, (o + 1) * 12 + STEP[name] + a + st['shift'], (k, o)

    def duration(self, t, i):
        m = t[i] if i < len(t) else ''
        if m in ('\\breve', '\\longa'):
            d, i = F(2 if m == '\\breve' else 4), i + 1
        elif m.isdigit() and int(m) in (1, 2, 4, 8, 16, 32, 64, 128):
            d, i = F(1, int(m)), i + 1
        else:
            return i, self.dur
        if i < len(t) and re.fullmatch(r'\.+', t[i]):
            d = d * (2 - F(1, 2 ** len(t[i])))
            i += 1
        while i + 1 < len(t) and t[i] == '*' and t[i + 1].isdigit():
            q = F(int(t[i + 1]))
            i += 2
            if i + 1 < len(t) and t[i] == '/' and t[i + 1].isdigit():
                q /= int(t[i + 1])
                i += 2
            d *= q
        self.dur = d
        return i, d

    def add(self, st, ps, d):
        at, real = st['at'], d * st['scale']
        if not st.get('mute'):
            for p in ps:
                key = (st['voice'], p)
                if key in self.ties and self.ties[key][0] == at:
                    n = self.ties.pop(key)[1]
                    self.notes[n][1] += real
                    st.setdefault('open', {})[p] = n
                else:
                    self.notes.append([at, real, p])
                    st.setdefault('open', {})[p] = len(self.notes) - 1
        st['now'] = list(ps)
        st['at'] = at + real

    def tie(self, st):
        for p in st.get('now', []):
            n = st.get('open', {}).get(p)
            if n is not None:
                self.ties[(st['voice'], p)] = (st['at'], n)

    def grace(self, t, i, st):            # short notes just before the next one
        j = self.one(t, i)
        sub = dict(st, at=F(0), scale=F(1), open={}, now=[])
        keep, self.notes = self.notes, []
        dur = self.dur
        self.run(t[i:j], sub)
        got, self.notes = self.notes, keep
        self.dur = dur
        st['ref'] = sub['ref']
        if got and not st.get('mute'):
            step = F(1, 40)
            starts = sorted({n[0] for n in got})
            for n in got:
                at = st['at'] - step * (len(starts) - starts.index(n[0]))
                if at >= 0:
                    self.notes.append([at, step, n[2]])
        return j

    def one(self, t, i):                  # where one music expression ends
        if i >= len(t):
            return i
        if t[i] in ('{', '<<'):
            return self.r.close(t, i) + 1
        if t[i] == '<':
            while t[i] != '>':
                i += 1
            i += 1
        elif t[i] in ('\\relative', '\\transpose', '\\times', '\\tuplet', '\\repeat', '\\new', '\\context'):
            return self.r.value_end(t, i)
        else:
            i += 1
        while i < len(t) and (re.fullmatch(r"[',]+|\d+|\.+|[!?*/]", t[i])):
            i += 1
        return i

    def run(self, t, st):
        i = 0
        while i < len(t):
            q = t[i]
            if q in self.names and not (i + 1 < len(t) and t[i + 1] == '='and not (i + 2 < len(t) and re.fullmatch(r"[',]+", t[i + 2]))):
                i, p, _ = self.pitch(t, i, st)
                i, d = self.duration(t, i)
                rest = i < len(t) and t[i] == '\\rest'
                i = self.tremolo(t, i + 1 if rest else i, st, [] if rest else [p], d)
                self.last_chord = None if rest else self.last_chord
            elif q in ('r', 's', 'R'):
                i, d = self.duration(t, i + 1)
                self.add(st, [], d)
            elif q == 'q' and self.last_chord:
                i, d = self.duration(t, i + 1)
                i = self.tremolo(t, i, st, self.last_chord, d)
            elif q == '<':
                i += 1
                ps, first = [], None
                while t[i] != '>':
                    if t[i] in self.names:
                        i, p, ref = self.pitch(t, i, st)
                        ps.append(p)
                        first = first or ref
                    else:
                        i += 1
                if st['ref'] is not None and first:
                    st['ref'] = first
                i, d = self.duration(t, i + 1)
                self.last_chord = ps
                i = self.tremolo(t, i, st, ps, d)
            elif q == '|':
                if st['scale'] == 1:
                    self.bars.add(st['at'])
                i += 1
            elif q == '~':
                self.tie(st)
                i += 1
            elif q == '{':
                j = self.r.close(t, i)
                self.run(t[i + 1:j], st)
                i = j + 1
            elif q == '<<':
                j = self.r.close(t, i)
                self.parallel(t[i + 1:j], st)
                i = j + 1
            elif q[0] == '\\' and len(q) > 1 and (q[1].isalpha()):
                i = self.command(q[1:], t, i + 1, st)
            elif q in ('-', '^', '_'):
                i += 1
                if i < len(t) and t[i] == '\\markup':
                    i = self.markup(t, i + 1)
                elif i < len(t) and (t[i] in '-.>+!|^_()[]<' or t[i][0] == '"' or t[i].isdigit() or re.fullmatch(r"[.']+", t[i]) or t[i] in ('\\(', '\\)')):
                    i += 1
            else:
                i += 1
        return st

    def tremolo(self, t, i, st, ps, d):
        if i + 1 < len(t) and t[i] == ':' and t[i + 1].isdigit():
            n = max(1, int(d * int(t[i + 1])))
            for _ in range(n):
                self.add(st, ps, d / n)
            return i + 2
        self.add(st, ps, d)
        return i

    def markup(self, t, i):
        while i < len(t):
            if t[i] == '{':
                return self.r.close(t, i) + 1
            if t[i][0] == '\\' and len(t[i]) > 1:
                i += 1
                continue
            return i + 1
        return i

    def parallel(self, t, st):
        parts, cur, i = [], [], 0
        if '\\\\' in t:
            level = 0
            for q in t:
                level += {'{': 1, '<<': 1, '}': -1, '>>': -1}.get(q, 0)
                if q == '\\\\' and level == 0:
                    parts.append(cur)
                    cur = []
                else:
                    cur.append(q)
            parts.append(cur)
        else:
            while i < len(t):
                j = i
                while j < len(t) and t[j][0] == '\\' and t[j] not in ('\\new', '\\context', '\\relative', '\\transpose', '\\repeat', '\\times', '\\tuplet', '\\addlyrics', '\\lyricsto', '\\tag', '\\keepWithTag', '\\removeWithTag', '\\unfoldRepeats') and t[j][1:] not in self.r.vars and t[j][1:] not in ONE_BLOCK:
                    j += 1
                if j < len(t) and t[j] in ('\\addlyrics', '\\lyricsto', '\\with'):
                    i = self.after_lyrics(t, j)
                    continue
                k = self.part_end(t, j)
                parts.append(t[i:k])
                i = max(k, i + 1)
        start, end, ends = st['at'], st['at'], []
        for n, p in enumerate(parts):
            sub = dict(st, at=start, voice=st['voice'] + (n,), open={}, now=[])
            if st['ref'] is not None:
                sub['ref'] = st['ref']
            self.run(p, sub)
            if '\\\\' in t or st['ref'] is not None:
                st['ref'] = sub['ref']
            end = max(end, sub['at'])
            ends.append(sub['at'])
        real = [e for e in ends if e > start]
        if real and max(real) != min(real):           # parts that should end together do not
            self.uneven.append((float(start), [float(e) for e in real]))
        st['at'] = end

    def after_lyrics(self, t, j):
        k = j + 1
        while k < len(t) and t[k] != '{' and not (t[k][0] == '\\' and t[k][1:] in self.r.vars):
            k += 1
        return self.r.close(t, k) + 1 if k < len(t) and t[k] == '{' else k + 1

    def part_end(self, t, i):
        if i >= len(t):
            return i
        if t[i] in ('\\new', '\\context', '\\relative', '\\transpose', '\\repeat', '\\times', '\\tuplet', '\\unfoldRepeats'):
            k = i + 1
            while k < len(t):
                if t[k] == '\\with':
                    k = self.r.close(t, k + 1) + 1
                    continue
                if t[k] in ('{', '<<'):
                    e = self.r.close(t, k) + 1
                    while e < len(t) and t[e] in ('\\addlyrics', '\\alternative'):
                        e = self.r.close(t, e + 1) + 1
                    return e
                if t[k][0] == '\\' and t[k][1:] in self.r.vars:
                    return k + 1
                k += 1
            return k
        return self.one(t, i)

    def command(self, c, t, i, st):
        v = self.r.vars
        if c in ('simultaneous', 'sequential') and i < len(t) and t[i] == '{':
            j = self.r.close(t, i)
            self.run(['<<'] + t[i + 1:j] + ['>>'], st) if c == 'simultaneous' else self.run(t[i:j + 1], st)
            return j + 1
        if c == 'skip':
            j, d = self.duration(t, i)
            self.add(st, [], d)
            return j
        if c == 'relative':
            base = (0, 3)
            if i < len(t) and t[i] in self.names:
                i, _, base = self.pitch(t, i, dict(st, ref=None, shift=0, base=0))
            elif i < len(t) and t[i] in ('{', '<<'):
                base = (3, 3)
            sub = dict(st, ref=base)
            j = self.part_end(t, i)
            self.run(t[i:j], sub)
            st.update(at=sub['at'], now=sub.get('now', []), open=sub.get('open', {}))
            return j
        if c == 'fixed':
            i, _, base = self.pitch(t, i, dict(st, ref=None, shift=0, base=0))
            j = self.part_end(t, i)
            sub = dict(st, ref=None, base=base[1] - 3)
            self.run(t[i:j], sub)
            st['at'] = sub['at']
            return j
        if c == 'transpose':
            i, a, _ = self.pitch(t, i, dict(st, ref=None, shift=0, base=0))
            i, b, _ = self.pitch(t, i, dict(st, ref=None, shift=0, base=0))
            j = self.part_end(t, i)
            sub = dict(st, shift=st['shift'] + b - a)
            self.run(t[i:j], sub)
            st['at'] = sub['at']
            return j
        if c in ('times', 'tuplet'):
            a, b = int(t[i]), int(t[i + 2])
            i += 3
            while i < len(t) and t[i].isdigit():          # the length of a group
                i += 1
            q = F(a, b) if c == 'times' else F(b, a)
            j = self.one(t, i) if t[i] != '\\repeat' else self.part_end(t, i)
            old = st['scale']
            st['scale'] = old * q
            self.run(t[i:j], st)
            st['scale'] = old
            return j
        if c in ('grace', 'acciaccatura', 'appoggiatura', 'slashedGrace'):
            return self.grace(t, i, st)
        if c == 'afterGrace':
            if t[i].isdigit():
                i += 3
            j = self.one(t, i)
            self.run(t[i:j], st)
            return self.grace(t, j, st)
        if c == 'repeat':
            kind, n = t[i].strip('"'), int(t[i + 1])
            i += 2
            j = self.one(t, i) if t[i] != '\\relative' else self.part_end(t, i)
            body, alt = t[i:j], []
            while j < len(t) and t[j] in ('\\bar',):
                j += 2
            if j < len(t) and t[j] == '\\alternative':
                k = self.r.close(t, j + 1)
                inner, a = t[j + 2:k], 0
                while a < len(inner):
                    if inner[a] in ('{', '<<'):
                        e = self.r.close(inner, a) + 1
                        alt.append(inner[a:e])
                        a = e
                    else:
                        a += 1
                j = k + 1
            if not self.unfold and kind not in ('unfold', 'percent', 'tremolo'):      # as printed: once, with every ending
                self.run(body, st)
                for a in alt:
                    self.run(a, st)
                return j
            ref = st['ref']
            for k in range(n):
                if k and st['ref'] is not None:
                    st['ref'] = ref if kind != 'unfold' else ref
                self.run(body, st)
                if alt:
                    mid = st['ref']
                    which = alt[max(0, k - (n - len(alt)))]
                    if kind != 'unfold' and k and len(alt) > 1 and self_ref is not None:
                        st['ref'] = self_ref
                    self.run(which, st)
                    self_ref = st['ref']
            return j
        if c in ('new', 'context'):
            kind = t[i].strip('"')
            i += 1
            if i + 1 < len(t) and t[i] == '=':
                i += 2
            if i < len(t) and t[i] == '\\with':
                i = self.r.close(t, i + 1) + 1
            if kind in ('Lyrics', 'FiguredBass', 'ChordNames', 'Dynamics', 'TabStaff', 'DrumStaff'):
                return self.part_end(t, i) if i < len(t) and t[i] != '\\lyricsto' else self.after_lyrics(t, i)
            j = self.part_end(t, i)
            sub = dict(st, voice=st['voice'] + (kind, i), open={}, now=[])
            self.run(t[i:j], sub)
            st['at'] = max(st['at'], sub['at'])
            return j
        if c == 'tempo':
            while i < len(t) and (t[i][0] == '"' or t[i] == '\\markup'):
                i = self.markup(t, i + 1) if t[i] == '\\markup' else i + 1
            if i + 2 < len(t) and t[i].isdigit():
                keep = self.dur
                j, d = self.duration(t, i)
                self.dur = keep
                if j + 1 < len(t) and t[j] == '=':
                    self.tempos.append((st['at'], d * int(t[j + 1])))
                    return j + 2
            return i
        if c in ('clef', 'bar', 'include', 'language', 'mark', 'label', 'pageBreak', 'bookOutputName'):
            if c == 'mark' and t[i] == '\\markup':
                return self.markup(t, i + 1)
            return i + (1 if c not in ('pageBreak',) else 0)
        if c == 'key':
            return i + (2 if i + 1 < len(t) and t[i + 1][0] == '\\' else 1)
        if c == 'time':
            return i + 3
        if c == 'partial':
            keep = self.dur
            j, _ = self.duration(t, i)
            self.dur = keep
            return j
        if c in ('change',):
            return i + 3
        if c in ('set', 'override', 'overrideProperty', 'tweak'):
            while i < len(t) and t[i] != '=' and not (c == 'tweak' and t[i] == '\\schemevalue'):
                if t[i] == '\\schemevalue' and c != 'tweak' and i + 1 < len(t) and t[i + 1] != '=':
                    break
                i += 1
            i += 1
            if i < len(t) and t[i] == '\\markup':
                return self.markup(t, i + 1)
            if i < len(t) and (t[i] in ('\\schemevalue', '-') or t[i][0] == '"' or t[i].isdigit()):
                i += 2 if t[i] == '-' else 1
                while i + 1 < len(t) and re.fullmatch(r'\.+', t[i]) and t[i + 1].isdigit():
                    i += 2
                if i < len(t) and t[i] == '\\schemevalue':
                    i += 1
            return i
        if c in ('revert', 'unset', 'once', 'omit', 'hide', 'undo'):
            if c in ('once', 'undo'):
                return i
            while i < len(t) and (re.fullmatch(r'[A-Z][A-Za-z]*|\.+|-|[a-z]+(?=)|\\schemevalue', t[i]) and t[i] not in self.names):
                i += 1
            return i
        if c == 'markup':
            return self.markup(t, i)
        if c in ONE_BLOCK or c in ('lyricsto',):
            return self.after_lyrics(t, i - 1)
        if c in ('tag', 'keepWithTag', 'removeWithTag'):
            return i + 1
        if c in v and self.depth < 12:
            self.depth += 1
            self.run(v[c], st)
            self.depth -= 1
            return i
        self.unknown.add(c)
        return i


def read(path, only=None, unfold=True):
    r = Reader(path)
    best = None
    for tokens in ([r.scores[only]] if only is not None else r.scores) or r.top:
        p = Player(r, unfold)
        st = p.run(tokens, dict(at=F(0), ref=None, shift=0, scale=F(1), voice=(), base=0))
        if p.notes and (best is None or len(p.notes) > len(best[0])):
            best = (p.notes, st['at'], p.tempos, p.unknown, p.uneven, sorted(p.bars))
    if not best:
        raise ValueError('no notes found')
    notes = sorted({(a, d, q) for a, d, q in best[0] if d > 0})
    return notes, best[1], best[2], best[3], best[4], best[5]


if __name__ == '__main__':
    import sys
    notes, length, tempos, unknown, uneven, bars = read(sys.argv[1])
    print(len(notes), 'notes,', float(length), 'whole notes, tempo', [(float(a), float(b)) for a, b in tempos[:4]], 'range', min(n[2] for n in notes), max(n[2] for n in notes))
    print('first:', [(str(a), str(d), q) for a, d, q in notes[:12]])
    print('parts that do not end together:', uneven[:6])
    print('unknown words:', sorted(unknown)[:40])
