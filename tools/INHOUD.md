# The content of Wiebelwoud in every language

One file per language fills one object. Two writers can work at the same time, each in their own files:

| File | Fills | Writer |
|---|---|---|
| `src/inhoud_en.js` | `INHOUD['en-US']`, complete | English |
| `src/inhoud_engb.js` | `INHOUD['en-GB']`, only the differences | English |
| `src/inhoud_pt.js` | `INHOUD['pt-BR']`, complete | Brazilian Portuguese |

The Dutch content stays in the games. `tools/taal_nl.mjs` reads it from there in this same shape, so there is always a full example:

    node tools/taal_nl.mjs quiz                 the Dutch example of one part
    node tools/taalcheck.mjs pt-BR quiz         check one part
    node tools/taalcheck.mjs pt-BR              check a language
    node tools/taalcheck.mjs --brits            every British text that comes from the American file, to read
    node tests/inhoud_nl.mjs                    the proof of the shape and of the checker
    node tests/woordenlijst.mjs                 the word lists: nothing ordinary missing, nothing rude

`error` must be solved. `look` is a question for a person: read it, then change it or leave it. Parts can be written in any order; one that is not there yet is listed as "not written yet".
Already filled in as a start, to be read critically: `reken klok geld maat kleur letters`.

## Rules for writers

- **Write, do not translate.** Use what a child in that country knows. Do not copy from books, sites, lists or other apps. Everything must be your own wording, and facts must be right.
- **Names on the left stay Dutch.** `vis`, `Memory`, `Koningshuis`, `bos` are identifiers. Never change, translate or leave one out. Only write what is on the right.
- **One right answer.** The other answers must be clearly wrong for an adult as well, also in another region of the country.
- **No facts that change**: who is president or monarch, records, prices, "the newest". Money in `prijs` is only a rough range.
- **Children of 4 to 11.** No violence, weapons, alcohol, religion as truth, frightening things, or jokes about bodies, peoples or groups. Words that are harmless but have a rude second meaning in the country: leave them out (pt: pinto, pau, rola; en: ass, cock, tit).
- **We do not know if the child is a boy or a girl.** Portuguese: no *obrigado/a*, *bem-vindo/a*, *campeão*, *você está pronto*. Write *Muito bem!*, *Que bom ver você!*, *Tudo pronto!*
- **Brazilian**, not European Portuguese: *ônibus, trem, café da manhã, sorvete, você*. The spelling of the 1990 agreement: *ideia, voo, linguiça*.
- **Signs**: ’ and “ ”, never ' or ". No `< > &`. Accents as one character (NFC). Whole sentences end with a point.
- **Read it aloud.** Almost everything is spoken by the device. No abbreviations.
- **Source lines**: the build joins the files. Use `/* */` or a `//` comment on a line of its own. No newer syntax than in the start of the file. Long lists are best as template text: `` `line\nline` ``.
- **Keyboards in the games have a to z only.** The app removes accents when it compares: a child types `maca` for *maçã* and then sees *maçã*. So two words in one list may not differ by an accent alone.

## British on top of American

`inhoudSamen()` in `src/inhoud.js` puts them together:

- `anders: 'color>colour gray>grey'` changes every whole word taken over from American, with its capital. It does not touch what the British file writes itself. Do not put in words with two meanings (*fall, pants, chips, football, check, mad*). Write those texts again.
- A part with names (`plaat`, `spel`, `achter`, `soort` ...) is completed: give only the names that differ, such as `plaat: { … }`. A list (`lees`, `post`, `kruis`, `maak`, `begin` ...) is replaced as a whole.
- **Always given in full by the British file: `quiz geld regio klok maat`.** The checker says they are missing when only American has them. For the quiz, questions of `Algemeen` may be the same as the American ones.
- `anders` also works in a word that is split by a [gap]: *trave[l]ed* becomes *trave[ll]ed*, and *l* becomes a wrong choice. When the British word does not fit around the gap, `--brits` names the line.
- `vervang: { 'the whole American text or line': 'the British one' }` changes one thing in a list or in Boskrant, without repeating the list. `''` leaves it out. Use it for rules that are only true for American, and for the comma before *and* or *or*.
- After every change of the American file somebody British should read the list of `--brits`.

## The parts

"nl" is where the Dutch content lives. Lengths are the most that fits. The numbers per level are the least; the Dutch amount is in brackets when it is higher.

### Names

| Part | Shape | Amount | Rules | nl |
|---|---|---|---|---|
| `spel` | `{ 'Raad het woord': 'Guess the word' }` | 79 | At most 23 characters, all different. A piece without space or hyphen at most 13; otherwise put a soft hyphen in: `'Bubble\u00ADmaker'`. Own names, no brand names (not Scrabble, Connect Four, Battleship, Simon, Jenga). Common names are fine: Memory, Chess, Checkers (US) / Draughts (UK), Tic-tac-toe / Noughts and crosses | `GAMES`, `MEER`, `uitleg.js` |
| `plaat` | `{ vis: 'fish' }` | 116 | Pictures and stickers. No article, small letters, at most 17, all different (*ballon* and *luchtballon*; *beer* and *knuffel* are different pictures). Must be what a child calls the drawing. Look at the drawing if in doubt | `PIC` art.js, `PIC2` stickers.js |
| `achter` | `{ bos: 'forest' }` | 8 | Backgrounds in Stickers, at most 16 | `ACHTER` |
| `kleding` | `{ kroon: 'crown' }` | 17 | Aankleden, at most 24: only spoken, not on the tile | `HAT FACE NECK HAND` |
| `wiebel` | `['Moss', …]` | 5 | Short names for the green, purple, yellow, coral and grey Wiebel, at most 10; no real first name that is only for boys or girls | `KIND` |
| `klank` | `{ bel: 'the bell' }` | 16 | What you hear in Geluidenmemory, at most 20 | `KLANK NAAM` meer.js |
| `japans` | `{ 'een hart': 'a heart' }` | 42 | With the article: "It is a heart!", at most 24 | `JAPPLAAT` open.js |
| `schaak` | `{ k: 'the king' }` | 6 | The official names, with article | Schaken |
| `muziek` | `{ 'Für Elise': 'Für Elise' }` | 105 | The usual title of the piece in the language, at most 48. *in cis* = *in C-sharp minor*, *in bes* = *in B-flat minor* / *em si bemol menor* (a small letter is minor) | `MUZIEK` |
| `louis` | `{ ijs: 'He wants to go to the ice creams.' }` | 7 | At most 40 | `LDOEL` |
| `avontuur` | `{ wereld: [5], baas: [5], vriend: [5], naam: [20] }` | 35 | `vriend[i]` belongs to `baas[i]`: he was not bad, only hungry or sleepy, and is now a friend. At most 16, 22, 96, 24 | avonturen.js, avontuur.js |

### Numbers, time, money, colours

| Part | Shape | Rules |
|---|---|---|
| `reken` | `{ plus, min, keer, deel, deelteken, komma, duizend, procent }` | How sums are spoken and written. `komma` is the decimal sign |
| `klok` | `vast: { '0:00': 'midnight', '12:00': 'noon' }` for times with a name of their own on the 24-hour clock (key `h:mm`), `t: { 0: '{u} o’clock', … 55 }`, `een`, `dag`, `digi`, `digidag`, `ap` | `{u}` is this hour (1-12), `{n}` the next. `een` replaces a time in which the hour is 1 (pt *1 hora*, *15 para a 1*). `dag`: `[from hour, '{t} in the morning']`. `digidag` is the digital clock on the hardest level, with `{HH}` (24 hours) or `{u}` and `{ap}` (a.m./p.m.). All 288 times of the day must sound different |
| `geld` | see the start in the files | Values in cents. `stuk`: `[munt, text, rim, middle]`, with a fifth `7` for seven sides (20p and 50p), or `[biljet, text, colour]`, our own drawings, colours close to the real ones. `prijs`: from-to for ten things. `niveau`: six levels, `g` the coins and notes, `st` the step, `max` the highest price. Every amount must be possible with at most 12 pieces. Levels 0-2 are for 8-9 years, 3-5 for 6-7 |
| `maat` | `tien: [['m','cm',100,[one, more],[one, more]]]`, `stap: [['ft','in',12,…]]` | `tien` for decimal sums (1.5 m = ? cm). `stap` only for the USA: 3 ft 4 in = ? in. The UK uses `tien` in school |
| `kleur` | `bubbel` 5 colours, `blok` 5 colours, `vorm` 6 shapes, sentences `alleen nu kort` | All 30 sentences must be right. Portuguese: `vorm: ['as bolhas', 1]`, `bubbel: ['vermelhos', 'vermelhas']` |
| `letters` | `vul` letters to fill the word search, a frequent letter more often; `erbij` extra letters in Woorden; `klank` extra tiles; `groep` letters that stay on one tile (sh, nh, ão); `een` letters that count as one (nl ij, others `''`); `zelfde` first letters that sound the same (`c/k`); `jong` letters for Letterregen at 4-5 years; `cadeau` two letters given in Geheimschrift | |

### Words with pictures

Words are the Dutch picture names; the child sees `plaat[name]`.

| Part | Shape | Amount per level | Rules |
|---|---|---|---|
| `lees` | three texts: `'vis zon bal …'` | 16 / 14 / 12 (22 / 20 / 14) | One word, no space or hyphen, that sounds the way it is written, as far as the language allows. 2-5, 4-7 and 4-10 letters. Level 1: no accents, no silent letters (6 years). Easy words first; the checker makes crosswords of them |
| `hoort` | `['bij', 'bloem', 'The bee flies to the flower.']` | 11 | Every picture once; no other pair may fit as well. A child of 5 must see why. At most 58 |
| `begin` | `[['boom bus bij', 'peer paard'], ['vis vos']]` | 8 groups (9) | Words that start with the **same sound**, two or more per text. Sounds that are alike (b/p, d/t, f/v) go in one group as two texts, so they never meet in one game. English: not *giraffe* with *goat*, not *ship* with *sun*. Portuguese: *casa* and *queijo* sound the same (`c/q` in `letters.zelfde`), *cenoura* does not |
| `geenbegin` | `'giraf cirkel'` | | Pictures whose first letter sounds different from what a child learns (en: *giraffe, knight, owl*; pt: *hipopótamo*, *girafa*). At least 12 first letters must be left |

### Word games

| Part | Shape | Amount | Rules | Games |
|---|---|---|---|---|
| `zoek` | `'word word …'` | 30 (33); 14 of at most 7 letters, 20 of at most 9 | 3-11 letters | Woordzoeker |
| `tegen` | `'big/small …'` | 20 | Every word once, at most 12 | Kaartjes |
| `raad` | `{ 1: [['volcano', 'Mountain that spits lava']], 2: … }` | 36 / 32 | One word, 5-13 letters. Clue at most 55, without the word or a part of it. List 1 for 8-9 years (12 words of at most 7 letters, 10 of 7 or more), list 2 for 10-11 | Raad het woord, Geheimschrift, Letterdoolhof |
| `kruis` | `[['anchor', 'Keeps a ship in its place']]` | 44; 20 of at most 6 letters, 16 of 6 or more | 3-8 letters, clue at most 46. The checker makes crosswords of 5, 7 and 9 words | Kruiswoord, Letterdoolhof |
| `post` | `['look under the third tree']` | 24 | Secret messages: small letters and spaces, at most 30; words at most 11; most should contain a gift letter | Geheimschrift |
| `maak` | three texts of base words | 12 per level | 6-11, 7-12, 7-17 letters. You must be able to make at least 10, 16 and 24 words (goal 5, 8, 12), better 25, 45, 60. Check with `--woorden` | Woordenbos |
| `woord` | `{ letters: 'abc…', weg, bij, stil }` | 10 letters | First letters with at least 200 words. Of the word list: `weg` words to take out, `bij` words to add, `stil` words that count when a child types them and are never suggested | Letterwoorden, Woordenbos |
| `soort` | `{ dieren: { naam, noem, hoort, w } }` | 150 animals, 150 food, 130 in the house, 100 clothes, 140 jobs, 110 countries (Dutch 174-290) | A child types a word and the app must know it, so put in every word a child may think of, also plurals that are the usual form. `_` for a space, capitals and accents as they should be shown. At most 20. `noem: 'Name {n} <em>animals</em> with an {l}'` should be right for every letter: *starting with {l}*. `hoort: 'Is {w} an animal?'`: choose a sentence that is right for every word, such as *Does {w} belong with animals?* Jobs in Portuguese: both forms (*professor professora*). Goal 5 needs a letter with 12 words. A country belongs once. `ook: 'Taiwan Bosnia=Bosnia_and_Herzegovina'`: what counts when a child names it, but is never suggested; before `=` what is typed (at most 26) | Letterwoorden, Draaifles |

### Quiz

`quiz: { Algemeen: { naam, v }, Geschiedenis: …, Koningshuis: …, Spreekwoorden: … }`. The four names stay; `naam` is what the child sees. `Koningshuis` becomes the country and how people live together (US *My country*, UK *King and country*, Brazil *Brasil e seu povo*).

    1|How many legs does a spider have?|eight|six|ten|four

Level, question (at most 80, ends with ? or …), the right answer, three wrong ones (at most 34). At least 14 / 12 / 14 questions per level and subject. The app shows ten questions, and keeps the last 40 away, so more is better. Level 1 is for 6-7 years (three answers are shown, the last one is left out), 2 for 8-9, 3 for 10-11.

- `Geschiedenis`: the history of the country and the world, with respect. Slavery, colonisation and war can be there, plain and honest: not as a joke, and never as a wrong answer that is funny. Indigenous peoples were there first: nobody "discovered" the country.
- `Spreekwoorden`: well-known proverbs with their end missing, or what a saying means. Brazil its own (*Água mole em pedra dura…*), American and British may partly be the same.
- The right answer must not always be the longest one.
- Do not repeat what is in `regio`.

`wijs`: the titles of the 12 melodies as the children there know them, at most 34 (*Vader Jacob* = *Are you sleeping?* / *Frère Jacques*; *Altijd is Kortjakje ziek* = *Twinkle, twinkle, little star* / *Brilha, brilha, estrelinha*). All titles different.

### Places

| Part | Shape | Rules |
|---|---|---|
| `regio` | `kies hoofd van om welk ligt waar` (sentences), `r: { ca: ['California', 'Sacramento', 'the Golden Gate Bridge'] }`, `plaats: [['Los Angeles', 'ca']]` | The child's own region (Mijn streek) and level 1 of Hoofdsteden. Codes of two or three small letters that never change: progress is kept on them. US 50 states, Brazil 26 states and the DF, UK 12: Scotland, Wales, Northern Ireland and nine parts of England (`''` when there is no capital; no entry for England as a whole, because its parts are in the list. With fewer than four capitals the wrong answers come from `plaats`). At least 30 towns in 8 regions, no capitals among them, and no name that exists in two regions (Springfield, Portland). Known for: at most 34, only true for that one region |
| `land` | `hoofd`, `van`, `waar`, `1: { fr: ['France', 'Paris'] }`, `2: { … }` | 38 countries of Europe and 48 of the world, the same codes in every language. All must be there |

Portuguese adds the form with *de*: `fr: ['França', 'Paris', 'da França']`, `ba: ['Bahia', 'Salvador', 'o Carnaval de Salvador', 'da Bahia']`. `{v}` in a sentence becomes that form if there is one, and the name if not: `hoofd: 'Qual é a capital {v}?'`. In `waar`, the question with the map (*Where is {v}?*), `{v}` is the name with its article: `da França` becomes `a França`. A name with *dos* or *das* gets the plural `waren` of `land`.

Every region and country has a shape on the map of *Hoofdsteden*, and every capital and town a dot. A new one needs a new `src/kaarten.js`: `tools/make_kaarten.py` stops with an error when it can't find a place.

### Learning a language

`leer: { en: { naam, stem, dit, naar, uit, plaat, gewoon, moeilijk } }` is the game that is called Engels in Dutch.

- `plaat`: `{ vis: 'fish' }`, at least 75 pictures; `gewoon`: `[own, foreign]`, 55 pairs or more; `moeilijk`: `[foreign, own, trap?]`, 50 or more, at least 12 with a trap (a false friend; pt/en: *pretend* is *fingir*, not *pretender*). At most 20 characters, no word twice in one list. `stem` is the voice: `en-US` for Brazil.
- `lid: { el: 'pez sol', la: 'luna' }`, inside the language that is learned: the article of every noun, so that a child learns *la luna*. `_` for a space. Not needed for English. The checker lists the words without one.
- `lid` at the top level, in Dutch and Portuguese: the articles of the own words, for English children who learn that language.
- **pt-BR** gives `en`. **en-US** gives `es` (Mexican Spanish); **en-GB** takes that over with its own `stem: 'es-ES'` and words if they differ (*jugo/zumo*).
- For English children there is a choice of three: Spanish first, because it is the first foreign language at most American schools and very common in the UK, and Dutch and Portuguese after that. Those two need no writer: the pictures come from `plaat` of the other language, and the pairs are the Dutch and Portuguese lists the other way round.

### Boskrant

    krant: {
      soort: { ie: { naam: 'ie or ei', keuze: 'ie ei', tip: 'Do you hear ee? …', regel: { ie: '{W} has {g}: i before e.', na_c: '…' } } },
      niveau: [ { ie: `The th[ie]f took the cheese.\n…`, … }, … six levels … ]
    }

A line is `sentence with [gap]|wrong choices|help|which rule|own name`; everything after the sentence can be left out.

- **Sentence**: one gap, at most 50 characters, a piece of forest news that is fun to read; 60 lines per level or more (61-91), two kinds per level or more. Levels 1-3 for 8-9 years, 4-6 for 10-11.
- **Wrong choices**, with spaces between. Leave empty when the kind has `keuze`. Two to four choices in all, at most 8 letters each and 26 together. `_` is a space, in a choice and in the gap: `[por_que]`. A capital in the gap only when all choices have one. The wrong word must be *wrong in this sentence*. For homophones that is the whole point (*their/there*).
- **Help**: values for `{a}` to `{f}`, with `;` between. The rule can also use `{w}` the word, `{W}` with a capital, `{g}` the missing letters.
- **Which rule**: `regel` and `tip` are one sentence, or several with a name. Without a name in the line, the right letters are the name, and otherwise `anders`.
- **Own name**: only when a word comes twice in one kind and level (`rose:flower`). Progress is kept on `kind:word`, so do not change it later.
- **tip** (at most 125; the Dutch ones at most 150): how do you find out, without the answer. **regel** (at most 150): one short, true sentence after a mistake, with this word as the example. No rule that has too many exceptions; then say honestly that it is a word to remember.

Kinds for **English**: silent e (*hop/hope*), doubling (*hopping*), ie/ei, plurals (-s, -es, -ies, -ves), homophones (their/there/they’re, to/two/too, its/it’s), -ed and -ing, silent letters (kn, wr, mb), long sounds (ai/ay, oa/ow, ee/ea). For **Portuguese**: s/ss/ç/c, x/ch, g/j, m before p and b, r/rr, ã/ão/am, accents (*avó/avô, e/é*), lh/li, u/l at the end (*mau/mal*), mas/mais, por que/porque, plural of -ão.

## Every game and what it needs

Ages are groups: 4-5, 6-7, 8-9, 10-11 and older. "Interface" is only the sentences around the game: those come later, in the source itself, not in these files. Every game also needs its name in `spel`.

| Game | Needs |
|---|---|
| Woorden | `lees` (level = list), `plaat`, `letters.erbij klank groep` |
| Kruiswoordjes | `lees`, `plaat`; 4, 5 or 7 words |
| Kruiswoord | `kruis`; words of at most 6, 7, 8 letters |
| Woordzoeker | `zoek`, `letters.vul`; 4, 6 or 8 words in 7, 9 or 11 squares |
| Letterdoolhof | `lees`, `raad`, `kruis`. The easiest level takes the eight shortest words of `lees` |
| Letterregen | `letters.jong`; the rest is a to z and digits |
| Raad het woord | `raad`; list 1, list 2, both |
| Geheimschrift | `post`, `raad`, `letters.cadeau` |
| Woordenbos | `maak`, `woord.weg` and the word list |
| Letterwoorden | `woord`, `soort` and the word list (3-7 letters) |
| Draaifles | `soort` |
| Boskrant | `krant` |
| Wat hoort bij elkaar? | `hoort`, `begin`, `geenbegin`, `plaat` (words under 10 letters), `leer` |
| Kaartjes | `plaat`, `tegen`, `leer`, `land`, `regio`; own cards are the child's |
| Engels | `leer`; the tile has another name and flag per language |
| Quiz | `quiz`, `wijs`, `regio`, `plaat`; Rekenen makes its own sums, Eigen vragen are the child's |
| Hoofdsteden | `regio` (level 1), `land` 1 and 2 |
| Klokkijken | `klok` |
| Winkeltje | `geld`, `plaat` |
| Sommen | `reken`; from level 4 also `geld` and `maat`. The USA needs one new kind of sum with `maat.stap` |
| Tafels, Hersenkrakers, Breuken, Getallenreeks, Tafelbubbels, Priembubbels | `reken` |
| Bubbels | `kleur` |
| Wiebelpad, Bessenrobot | `kleur.blok`; the block texts are interface, and Blockly has its own translations |
| Schaken | `schaak`; the six lessons are interface |
| Wiebelavontuur | `avontuur` |
| Louis de ontsnapper | `louis` |
| Notenrace, Nachtrace | `muziek`; the note names do re mi in Portuguese, C D E in English: interface |
| Geluidenmemory | `klank` |
| Japanse puzzel | `japans` |
| Aankleden | `kleding`, `wiebel` |
| Stickers, Stickerboek | `plaat`, `achter` |
| Wie hoor je?, Vissenvijver, Memory, Schaduw, Opruimen, Kiekeboe, Tellen, Wat is er anders?, Krasplaat, Legpuzzel, Puzzel | `plaat`, for what is said and for the names of the buttons |
| Kleuren, Tekenwiebel, Vuurvliegjes | Interface, with the colour words |
| Zing na | No words in the content: interface and `wiebel` |
| Dagtraining | Nothing of its own: it plays Tafels, Getallen onthouden, Woorden and others and adds only interface |
| Pijlenpad, Doolhof, Donker doolhof, Verschillen, Namaken, Mancala, Schuifpuzzel, Hongerige rups, Wiebelsprong, Spiegeltekenen, Dammen, Springstenen, Vier bessen, Bijenveld, Sudoku, Code kraken, Omdraaien, Gazellesprong, Boter-kaas-en-eieren, Eikelgolf, Getallen onthouden, Bessenveld, Kastanjeboom, Fotoalbum | Interface only. Dammen plays the English and American rules on 64 squares, so it is at home in English; in Brazil a crowned piece may move further, and the help must say so, as it does in Dutch |

No game has to be hidden: each one has a counterpart. Diplomas and badges (3.15) are interface, but the skills *places in the Netherlands*, *spelling* and *English words* need their own skill per language (`places` with the codes of `regio`, `spell`, `words`), so that progress in one language does not count for another.

## Not in these files

Sentences of the interface, the help (`uitleg.js`), praise, chess lessons, tips of the block games, diplomas and licences. They follow after 3.15.

## The word lists

`src/woorden_en.js` (SCOWL, with the British differences) and `src/woorden_pt.js` (VERO) are made by `tools/make_woorden_talen.mjs`; the first lines of that file say how. Words of 3 to 7 letters, and of 8 or 9 when they can be made from `maak`. Leaving out goes by whole word, never by beginning: `tools/woorden/en-weg.txt` and `pt-weg.txt`, where `word*` also takes the other forms. `*-bij.txt` adds words, `*-kind.txt` are the ordinary words that must be there. Every word of the content is always in the list. The licences are in THIRD_PARTY.md.

## Two decisions of the owner

**Which language, for whom.** Every child has a language, kept with that child's own progress. The first start follows the device (Dutch, Portuguese, English; anything else British English), and tablets with existing data stay Dutch. A new child gets the language that is on the screen at that moment. The flag on the start screen changes only the child who is playing, at any time, and nothing is lost: stars, stickers and drawings belong to the child, not to the language. Only progress that depends on a language (spelling, words, quiz, regions) is kept per language. The screen where you choose who is playing shows each name with a small flag, and greets the child in their own language. For brothers and sisters who speak different languages this means: tap your name, and the app speaks your language. A choice per tablet would make them switch every time.

**The Wiebel in English.** "Wiebel" sounds like *Weeble*, a toy brand of Hasbro. *Wibble* is not free either: there is a British application from January 2026 for "The Wibbles", for toys and children's books. For now the name is **Wobblekin** (plural Wobblekins): it has the wobble of *wiebelen* and the *-kin* of something small. A search on the web found no toy, book or game with that name; that is not a trademark search. The app can stay Wiebelwoud everywhere, with "the wood of the Wobblekins" as explanation. In Portuguese *Wiebel* can stay, pronounced "Uíbel"; it means nothing there.
