# Open software and data by others

| What | Version | Made by | Licence | Used for |
|---|---|---|---|---|
| [Grandstander](https://www.npmjs.com/package/@fontsource/grandstander) | 5.3.1 | See the licence file | [SIL Open Font License 1.1](src/licenses/grandstander.txt) | The font |
| [chess.js](https://github.com/jhlywa/chess.js) | 1.4.0 | Jeff Hlywa | [BSD-2-Clause](src/licenses/chess.js.txt) | Rules of *Schaken* |
| [rapid-draughts](https://github.com/loks0n/rapid-draughts) | 1.0.6 | loks0n | [MIT](src/licenses/rapid-draughts.txt) | Rules and computer opponent of *Dammen* |
| [mancala.js](https://www.npmjs.com/package/mancala.js) | 0.0.2-beta.3 | Halit Aksoy | [MIT, see note](src/licenses/mancala.js.txt) | Rules of *Mancala* |
| [OpenTaal](https://github.com/OpenTaal/opentaal-hunspell), through [dictionary-nl](https://www.npmjs.com/package/dictionary-nl) 2.0.0 | 2020 | Stichting OpenTaal and others | [BSD-3-Clause or CC BY 3.0](src/licenses/opentaal.txt) | Words of *Woordenbos* |

**Note on mancala.js:** the package has no licence file, but its author declares the MIT licence in `package.json`.

The word list was changed: only words that fit the letter sets are kept, and words unsuitable for children were filtered out.

Drawings, boards, Dutch texts, screens and the computer opponents of *Schaken* and *Mancala* were made for Wiebelwoud.

## Updating

```
cd tools/vendor && npm install && npm run build
python3 tools/make_woorden.py path/to/dictionary-nl
python3 build.py
```
