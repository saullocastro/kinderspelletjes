# Open software and data by others

| What | Version | Made by | Licence | Used for |
|---|---|---|---|---|
| [Grandstander](https://www.npmjs.com/package/@fontsource/grandstander) | 5.3.1 | See the licence file | [SIL Open Font License 1.1](src/licenses/grandstander.txt) | The font |
| [chess.js](https://github.com/jhlywa/chess.js) | 1.4.0 | Jeff Hlywa | [BSD-2-Clause](src/licenses/chess.js.txt) | Rules of *Schaken* |
| [rapid-draughts](https://github.com/loks0n/rapid-draughts) | 1.0.6 | loks0n | [MIT](src/licenses/rapid-draughts.txt) | Rules and computer opponent of *Dammen* |
| [mancala.js](https://www.npmjs.com/package/mancala.js) | 0.0.2-beta.3 | Halit Aksoy | [MIT, see note](src/licenses/mancala.js.txt) | Rules of *Mancala* |
| [tobiishi](https://github.com/johnmorrisdotca/tobiishi) | 0.4.0 | John Morris | [MIT](src/licenses/tobiishi.txt) | Rules and puzzles of *Springstenen* |
| [monkey-nonogram](https://github.com/monkeyArms/nonogram) | 0.2.1 | monkeyArms | [MIT](src/licenses/monkey-nonogram.txt) | Checks that each *Japanse puzzel* can be solved |
| [cwg](https://www.npmjs.com/package/cwg) | 0.2.2 | gaoryrt | [MIT](src/licenses/cwg.txt) | Arranges the crosswords |
| [Blockly](https://github.com/google/blockly) | 13.5.1 | Google and others | [Apache-2.0](src/licenses/blockly.txt) | The code blocks of *Wiebelpad*, *Tekenwiebel* and *Bessenrobot*, with its Dutch translation |
| [OpenTaal](https://github.com/OpenTaal/opentaal-hunspell), through [dictionary-nl](https://www.npmjs.com/package/dictionary-nl) 2.0.0 | 2020 | Stichting OpenTaal and others | [BSD-3-Clause or CC BY 3.0](src/licenses/opentaal.txt) | Words of *Woordenbos* and *Letterwoorden* |
| [Mutopia Project](https://www.mutopiaproject.org) | 2026 | The typesetters named in [MUZIEK.md](manual/MUZIEK.md) | [CC0 1.0](src/licenses/muziek.txt) | Sheet music of most pieces of the music |
| [Chopin First Editions](https://github.com/pl-wnifc/humdrum-chopin-first-editions) | 2021 | The Fryderyk Chopin Institute (https://nifc.pl) | [CC BY 4.0](src/licenses/muziek.txt) | Sheet music of most Chopin pieces; only the notes are used, in a smaller form, and long pieces are shortened |

**Note on mancala.js:** the package has no licence file, but its author declares the MIT licence in `package.json`.

The word list was changed: only words that fit the letter sets are kept, and words unsuitable for children were filtered out.

**Note on Blockly:** the programming games and their levels are original. They are not a copy of the website Blockly Games.

The music is played from the notes alone, with a piano sound computed by the app. Kortjakje and the setting of Asturias were written for Wiebelwoud.

Drawings, boards, Dutch texts, screens and the computer opponents of *Schaken* and *Mancala* were made for Wiebelwoud.

## Updating

```
cd tools/vendor && npm install && npm run build
python3 tools/make_woorden.py path/to/dictionary-nl
python3 build.py
```
