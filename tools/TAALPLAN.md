# From one language to four

The ground is ready (steps 1 to 3 below, December 2026). **Now: the translations.** Until they are complete the languages are hidden: `TALENKLAAR = false` in `src/taal.js`. The app and the web version then hold no other language at all, only the same Dutch texts as before, so they can be released at any moment.

    python3 build.py                          also makes release/Wiebelwoud-talen.html: the app with all languages, for writers and tests
    node tools/taalzinnen.mjs                 how far is every file
    node tools/taalzinnen.mjs open.js         all sentences of a file: line, spoken or on a button, which game, what {0} is
    node tools/taalzinnen.mjs --mens open.js  what needs extra care: a value that is a word or a piece of a sentence, and loose words
    node tools/taalzinnen.mjs --mal en-US open.js   src/zinnen/en-US/open.js to fill in; earlier translations stay
    node tools/taalzinnen.mjs --sleutels      are all translations there, with the same {0} and tags
    node tools/taalzinnen.mjs --kaal          a new Dutch sentence without vt(); must say "all good"
    python3 tests/regressions_language.py     changing language, language per child, voices, skills, every game in every language
    python3 tests/regressions_language.py --rest pt-BR    Dutch that is left outside vt() and the content, per game
    python3 tests/taalmist.py pt-BR           every sentence that is asked for and has no translation yet, with the place
    python3 tests/zelfde.py OLD.html NEW.html [AGE [GAME]]   proof that the Dutch app stays word for word the same

`taalzinnen.mjs` needs Acorn once: `npm install --no-save acorn@8 acorn-walk@8`.

## How it works

    zeg(vt('Hoeveel zie je er?'));
    zeg(vt`Nog ${n} stukken te gaan`);                      // key: 'Nog {0} stukken te gaan'
    vt('Stop#on the button')                                // after # only for the translator; Dutch shows Stop
    n === 1 ? vt('Nog één stuk') : vt`Nog ${n} stukken`     // two whole sentences, never a loose ending

- **The Dutch sentence is the key.** In Dutch `vt` gives back the sentence itself, so nothing can change for the children who play now. A missing translation shows Dutch and is caught by `--sleutels`.
- **No restart when the language changes.** Every child has a language, so it changes each time a brother or sister takes over. In the prototype, restarting from a file (as the Android app does) sometimes opened with old data. So: draw again, do not reload.
- That gives one rule: **no `vt()` in something that is made at the start** (`GAMES`, `UITLEG`, `DIF`, the skills in `leerstof.js`, `gaz()`, `avont()`). It would keep the first language for ever. The list stays Dutch, and `zinnenIn(LIST, 'names')` at the end of `lijst2.js` makes every text in it look for its translation at the moment it is read. The name of the list goes into `tools/zinnen_lijst.txt`. `TEVROEG` holds every `vt()` that came too early; the test wants it empty.
- **What a game remembers** and is different per language: `const words = perTaal(() => …)`, or `bijTaal(() => { cache = null; })`. `taalZet` then empties it.
- **One way to ask for content:** `inh('klok', KLOKNL)`. In Dutch that is the constant next to the game, elsewhere the part of `INHOUD`. What a game needs besides is in `src/taalspel.js`.
- **Skills that belong to a language** (reading, spelling, places, foreign words) are apart: `vaardig('readnl')` is `readen` or `readpt` in another language. The Dutch keys in the saved data did not change, and a diploma stays visible in every language.
- **Glued sentences are written out.** `'Je hebt ' + n + ' bessen'` becomes one sentence. The word order differs per language. The check finds these too.
- **Names of games and pictures stay Dutch as identifiers.** Only where they are shown: `spelNaam(g.name)` and `plaatNaam(k)`, which read `INHOUD`. The top bar keeps the Dutch name in `data-n`; the tests look there.
- **British** is American with the list `anders` of `inhoud_engb.js` over it, and then the few sentences in `src/zinnen/en-GB`.

## The steps

### 1 to 3. The ground, the sentences and the content: done

`tests/zelfde.py` played every Dutch game before and after with the same chance and the same clock. Everything that comes on the screen or is said is the same. There is one difference with 3.15, made on purpose: harmless secret messages in Geheimschrift, and more countries in Draaifles.

### 4. The translations (now)

1. **en-US and pt-BR at the same time**, each divided over four writers by file, as in the table. Nobody works in the file of someone else. A sentence that is in more files belongs to one of them only.
2. **en-GB after en-US is ready**, by one writer. British takes the American sentence with the words of `anders` in `inhoud_engb.js` (color, colour). Read all American sentences, and write in `src/zinnen/en-GB/` only those that are still not right (*recess*, *math*, *store*). First see if a word in `anders` solves it everywhere.

Each file goes like this:

    node tools/taalzinnen.mjs --mal pt-BR naam.js     makes src/zinnen/pt-BR/naam.js: 'Dutch': '' on every line
    node tools/taalzinnen.mjs naam.js                 where each sentence is shown or said, and what {0} is
    node tools/taalzinnen.mjs --mens naam.js          where to take care
    node tools/taalzinnen.mjs --sleutels pt-BR naam.js   must say "all good"

Leave the left side alone, keep every `{0}`, `{n}` and tag, use ’ “ ” and never ' or ". `--mal` again adds new sentences and keeps what is there. The rules for the language are in `INHOUD.md`; names of games and pictures must be the same as in `inhoud_pt.js` and `inhoud_en.js`.

When all files of a language are there: `python3 build.py`, `python3 tests/taalmist.py pt-BR` (a sentence without translation), `python3 tests/regressions_language.py --rest pt-BR` (Dutch that is left), and look at the screens at 390x760.

| Writer | Files (sentences) | Sentences | Words |
|---|---|---|---|
| 1 | `app.js` 315, `naam.js` 100, `profiel.js` 42, `stickers.js` 31, `lijst2.js` 13, `taal.js` 3, `louis.js` 30 | 534 | 3383 |
| 2 | `uitleg.js` 385 | 385 | 4056 |
| 3 | `leerstof.js` 354, `leren.js` 87, `rekenen.js` 57, `quiz.js` 32 | 530 | 3552 |
| 4 | `open.js` 140, `blokken.js` 108, `meer.js` 69, `meer2.js` 54, `taalspel.js` 54, `avontuur.js` 38, `gazelle.js` 22, `boskrant.js` 13, `muziek.js` 3 | 501 | 3475 |
| **Together** | each sentence once | **1950** | **14466** |

Take care, per file (`--mens` gives the lines):

- `leren.js`: `{0}` is the name of a diploma, which keeps its capital in the other languages. Write it so that every diploma fits: *Oefenen: {0}*.
- `naam.js`, `profiel.js`: the name of a child. Never a word that says boy or girl: *Que bom ver você, {0}!*, not *Bem-vindo*. `persoonlijk()` puts the name into Dutch sentences only.
- `rekenen.js`: `{0}` can be an amount or a measure (*3 metros*); `een` and `veel` of a measure come from the content.
- `avontuur.js`: `{0}` is *the Mole King*, with its article. Portuguese *Cuidado com {0}!* works for both.
- `meer.js` line of Draaifles: `{0}, met een {1}` is *animais, com {1}*: a kind and a letter.
- `louis.js`: `{0}` is a whole cry (*Hebbes!*).
- `blokken.js`: loose words such as *rechts*, *anders* stand on a block between other blocks. The rest of the text on blocks (delete, copy) is Blockly's own, in `src/blokwoorden.js`.
- Plurals are always two whole sentences (`n === 1 ? vt('Nog één stuk') : vt`Nog ${n} stukken``).

### 5. Visible

`TALENKLAAR = true`. That is all: the flag on the start screen, the language screen, a flag next to each name in "Wie speelt er nu?" and the first question on a new device are ready. Then the tests need `locale='nl-NL'`, otherwise they start in English.

### 6. Proof, then release

- The bot plays every game in all four languages at every level, with the same tests: about four times as long, so in four jobs next to each other.
- `window.WWPROEFTAAL = 1` before the app starts puts ⟦ ⟧ around every translated sentence and makes it a third longer. So at 390x760, 740x360 and 1180x800: no text outside a button, no Dutch left. Then look at the screenshots of the real languages.
- `--kaal` and `--sleutels` without mistakes in the tests that run on every change.
- On a real tablet: a voice in each language, one that is missing, and changing between two children 50 times.
- The reading lists for parents and the list of `node tools/taalcheck.mjs --brits` read by people who grew up with the language.

## Still open, small

- At 740x360 the Portuguese *Hora de arrumar* fills its tile up to the round corners: give long names two lines there, or a shorter name.
- The tiles of Kruiswoord and Kruiswoordjes have Dutch letters in the drawing (*bal*, *man*).
- Boskrant: choices of eight letters or with a space (*por quê*) at 390 wide: look at it when the sentences are there.
- The album in Fotoalbum has the name Wiebelwoud, as has the app: one name in every language, or not (*Wobblekin* was an idea).

## What can go wrong

- **A changed Dutch sentence loses its translation.** `--sleutels` says so. Small corrections of Dutch texts are best done before step 4.
- **Longer texts.** Portuguese and English help is up to a third longer; the buttons at 390 wide are the tightest.
- **Size.** Content 255 kB and word lists 125 kB as text, 162 kB packed (measured). The sentences of three languages come on top, about 60 kB packed (estimate).
