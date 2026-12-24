# From one language to four: the work after 3.15

Counted in 3.15 as it stood on 24 December (branch v315-l) with `tools/taalzinnen.mjs`: about 1,910 places with a Dutch sentence, 12,700 words, and 226 single words to look at. The content (words, quiz, spelling, money) is ready in `src/inhoud_*.js` and does not count here.

Two tools do the watching. They need Acorn once: `npm install --no-save acorn@8 acorn-walk@8`.

    node tools/taalzinnen.mjs                 how far is every file
    node tools/taalzinnen.mjs open.js         all sentences of a file: line, spoken or on a button, which game, what {0} is
    node tools/taalzinnen.mjs --kaal open.js  what is not ready yet; must say "all good" at the end of step 2
    node tools/taalzinnen.mjs --mal en-US open.js   src/zinnen/en-US/open.js to fill in; earlier translations stay
    node tools/taalzinnen.mjs --sleutels      are all translations there, with the same {0} and tags

## How it works

    zeg(vt('Hoeveel zie je er?'));
    zeg(vt`Nog ${n} stukken te gaan`);                      // key: 'Nog {0} stukken te gaan'
    vt('Stop#on the button')                                // after # only for the translator; Dutch shows Stop
    n === 1 ? vt('Nog één stuk') : vt`Nog ${n} stukken`     // two whole sentences, never a loose ending

- **The Dutch sentence is the key.** In Dutch `vt` gives back the sentence itself, so nothing can change for the children who play now. A missing translation shows Dutch and is caught by `--sleutels`.
- **No restart when the language changes.** Every child has a language, so it changes each time a brother or sister takes over. In the prototype, restarting from a file (as the Android app does) sometimes opened with old data. So: draw again, do not reload.
- That gives one rule: **no `vt()` in a list that is made at the start** (`GAMES`, `UITLEG`, `DIF`, the skills in `leerstof.js`). It would keep the first language for ever. The list stays Dutch, `vt(list[i])` stands where it is shown, and the name of the list goes into `tools/zinnen_lijst.txt`. The check knows this rule.
- **Glued sentences are written out.** `'Je hebt ' + n + ' bessen'` becomes one sentence. The word order differs per language. The check finds these too.
- **Names of games and pictures stay Dutch as identifiers.** Only where they are shown: `spelNaam(g.name)` and `plaatNaam(k)`, which read `INHOUD`. The top bar keeps the Dutch name in `data-n`; the tests look there.
- **British** is American with the list `anders` of `inhoud_engb.js` over it, and then the few sentences in `src/zinnen/en-GB`.

## The steps

Each step can be merged and released on its own; until step 5 nobody sees a difference.

### 1. The ground (one person, before the others start; about 200 lines)

- `src/taal.js`, first in `build.py`: `vt`, `ZINNEN`, `TAAL`, `taalZet(language)`, `spelNaam`, `plaatNaam`. `build.py` also takes `inhoud*.js`, `woorden_en.js`, `woorden_pt.js`, everything in `src/zinnen/`, and the licences of SCOWL and VERO in `LICENSES`.
- `taalZet` also empties what games remember: `TIPS`, `MOOI`, the unpacked word lists, `KLANKX`, `Blockly.setLocale`.
- The language is kept with the child: a new key `taal` in `S`, also in `EIGEN` of `profiel.js`. Without that key: Dutch if there are saved data, otherwise the language of the device.
- `zeg` gives the language to the voice; the new `Android.taal('pt-BR')` in the Java wrapper. No voice in that language: silence and one message for the parent, not a wrong voice. `zegIn(text, language)` for the foreign words in Engels.
- `src/inhoud_nl.js`: made once from the games by `tools/taal_nl.mjs`, so that all four languages have the same shape. `tests/inhoud_nl.mjs` already proves that nothing gets lost.
- `?proeftaal` puts ⟦ ⟧ around every translated sentence and makes it a third longer. What has no ⟦ ⟧ on the screen or in speech was forgotten.
- All present tests get `locale='nl-NL'`; otherwise they start in English.

### 2. The sentences (seven people at the same time, each only their own files)

| Who | Files | Places | Words | Take care |
|---|---|---|---|---|
| A | `app.js` | 336 | 1,776 | Top bar, start and win screen first: the others see them in every test |
| B | `leerstof.js`, `leren.js` | 331 | 2,190 | Nearly all in lists that are made at the start. Names of skills are saved: identifiers |
| C | `open.js`, `rekenen.js` | 263 | 1,486 | `rkS` gets a written and a spoken sum: the words come from `reken` |
| D | `meer.js`, `meer2.js`, `lijst2.js`, `quiz.js` | 208 | 969 | `Hoort <em>x</em> bij …` is in the content (`soort.hoort`) |
| E | `blokken.js`, `louis.js`, `avontuur.js`, `gazelle.js` | 200 | 1,320 | The block texts of Blockly itself come from its own en and pt-br files |
| F | `naam.js`, `profiel.js`, `stickers.js` | 174 | 970 | `persoonlijk()` rewrites Dutch sentences with patterns: keep it for Dutch only. In the other languages the name goes at the end: `{0}, {n}!` |
| G | `uitleg.js` | 399 | 4,031 | One list, shown in one place. Then straight on to the translation, it is a third of all words |

Nobody touches another file, `build.py` or `src/zinnen` of someone else. Ready is:
1. `node tools/taalzinnen.mjs --kaal FILE` says "all good"; the single words marked UNSURE have been read;
2. the Dutch app is the same: the list of `node tools/taalzinnen.mjs FILE` before and after differs only where a glued sentence was written out;
3. the existing tests of these games are green.

A text that is really not a sentence goes into `tools/zinnen_niet.txt`, at the end of the list, with the file name in front, so that merging is easy.

### 3. The content into the games (the same people, the same files, after their own step 2)

Every game reads `INHOUD` through `inh('lees')` instead of its own constant. Per game the table "Every game and what it needs" in `INHOUD.md` says which parts. Not a copy, but these need new code:

- **Klokkijken** `inhoudTijd`, **Winkeltje** `inhoudGeld`, `inhoudMunt` (seven sides), **Boskrant** `inhoudKrant`.
- **Boskrant** choices of eight letters or with a space (*por quê*): smaller letters or two rows at 390 wide.
- **Woordenbos, Letterwoorden** `uitpak`, `woord.bij`, `woord.stil`. The word may be typed up to 16 letters now; *Papua New Guinea* fits, *Bosnia and Herzegovina* only under its short name.
- **Letterwoorden, Draaifles** `soort.ook`: known when typed, never suggested or counted.
- **Sommen** one new kind for the USA (feet and inches), **Hoofdsteden** wrong answers from towns where a region has no capital, **Letterdoolhof** the eight shortest words.
- **Engels** foreign words with their article (`inhoudLid`), and the voice of that language.
- Progress that belongs to a language (spelling, words, quiz, regions) gets the language in its key; the Dutch keys stay as they are.

### 4. The translations (three writers, per file; may start for each file as soon as step 2 is merged)

`--mal` makes the file, the writer fills it in, `--sleutels` checks it. The rules for writers are in `INHOUD.md`. American, Brazilian and the British differences can go at the same time: they are different folders. Order: `app.js`, `uitleg.js`, then the rest.

### 5. Visible

The flag on the start screen, the language when a child is added, a small flag next to each name in "Wie speelt er?", `<html lang>`, and the name Wobblekin.

### 6. Proof, then release

- The bot plays every game in all four languages at every level, with the same tests: about four times as long, so in four jobs next to each other.
- `?proeftaal` at 390x760, 740x360 and 1180x800: no text outside a button, no Dutch left. Then look at the screenshots of the real languages.
- `--kaal` and `--sleutels` without mistakes in the tests that run on every change.
- On a real tablet: a voice in each language, one that is missing, and changing between two children 50 times.
- The reading lists for parents and the list of `node tools/taalcheck.mjs --brits` read by people who grew up with the language.

## What can go wrong

- **A changed Dutch sentence loses its translation.** `--sleutels` says so. Small corrections of Dutch texts are best done before step 4.
- **Longer texts.** Portuguese and English help is up to a third longer; the buttons at 390 wide are the tightest.
- **Two people in one file.** The files of step 2 and 3 belong to one person until both are merged.
- **Size.** Content 255 kB and word lists 125 kB as text, 162 kB packed (measured). The sentences of three languages come on top, about 60 kB packed (estimate).
