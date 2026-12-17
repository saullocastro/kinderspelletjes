# Childsplay compared with Wiebelwoud

This document describes what each part of the Python program [Childsplay](https://sourceforge.net/projects/childsplay/) 3.3 does, and where Wiebelwoud offers the same function.

## How this was done

- The descriptions below were written for this project, by reading the Childsplay 3.3 source and its built-in help.
- Childsplay is licensed under the GPL. **None of its code, texts, questions, pictures or sounds are used in Wiebelwoud.** The games in Wiebelwoud are original games that practise the same skills.
- Three parts of Childsplay follow well-known arcade games: *Packid*, *Pong* and *Blockbreaker*. Wiebelwoud has different games of its own for the same skills, not versions of those games.
- Childsplay has up to six levels per game. Wiebelwoud has three levels per game and age. Games that appear for several ages cover up to six steps.

## The games

| Childsplay part | What it does | Wiebelwoud | Same functions | Different |
|---|---|---|---|---|
| `memory_sp` | Look at the cards, press start, then find pairs. 6 to 24 cards | Memory | Looking first, start button, 6 to 24 cards | No choice of card set |
| `soundmemory` | Find pairs of cards that make the same sound. Up to 28 cards | Geluidenmemory | Up to 28 cards, picture shown after a match | Sounds are made by the app itself |
| `simon_sp` | Repeat a growing series of colours and sounds | Zing na | Light and sound together, growing series | Four Wiebels instead of colour blocks, and it starts by itself |
| `ichanger` | Remember pictures, press start, then find the one that changed. A button shows the old pictures | Wat is er anders? | Start button, five rounds, button to look again | Looking again costs stars |
| `electro_sp` | Touch two pictures that belong together. Up to 12 pairs | Wat hoort bij elkaar? | Up to 12 pairs | Kind of pair depends on the level: picture, shadow, letter, word, English or sum |
| `numbers_sp` | Remember where numbers are, then touch them from low to high. 4 to 9 numbers | Getallen onthouden | 4 to 9 numbers, start button | |
| `findit_sp` | Find the differences between two pictures, with a hint button | Verschillen | Hint button, several differences | No button back to the previous picture. Every game has new pictures |
| `findsound` | Hear a sound and touch the picture it belongs to | Wie hoor je? | Sound can be repeated, more pictures at higher levels | |
| `puzzle` | Place one piece at a time, with a small example. 4 to 16 pieces | Legpuzzel | Example, one piece at a time, 4 to 16 pieces | Also 30 pieces, and pieces can be dragged |
| `fishtank` | Touch fish to remove them. Higher levels have more and faster fish. Afterwards it becomes a calm aquarium | Vissenvijver | More and faster fish, mixed speeds, calm mode | The calm mode is chosen at the start and has no music |
| `billiard` | Aim and hit a ball into a hole. Longer pressing means a harder hit. Later levels have more balls. Fewer hits give a better score | Eikelgolf | Aiming, strength, more balls, fewer hits is better | Strength comes from pulling back. There are trees and ponds |
| `fallingletters` | Type falling letters before they land. Digits first, later capitals and small letters mixed | Letterregen | Digits, small letters, capitals, mixed, real keyboard | |
| `packid` | Collect the letters of a word in the right order. With few mistakes there is an extra maze with fruit | Letterdoolhof | Three words, letters in order, extra maze with fruit after few mistakes | An original maze game, moved by finger |
| `pong` | Bat and ball: against a wall, against the computer or with two players. First to 11 points | Bessenveld | Wall, computer and two players, first to 11 | An original table game with round discs that move freely |
| `BlockBreaker` | Clear all blocks with a bouncing ball. Six layouts, faster each level. Its help text describes another game by mistake | Kastanjeboom | Clearing everything with a bouncing ball, six steps | An original aiming game with a limited number of chestnuts |
| `fourrow` | Four in a row against the computer | Vier bessen | Against the computer, rising strength | |
| `TicTacToe` | Three in a row against the computer, which blocks and tries to win | Boter-kaas-en-eieren | Computer blocks and wins when it can | Also for two players, and three strengths |
| `synonyms` | Type words that start with a given letter. Only dictionary words count. Suggestions appear after 2 to 5 letters | Letterwoorden | Dictionary check, list of found words, suggestions after 2 to 5 letters | |
| `spinbottle` | The bottle picks a letter. Name things from a category that start with it | Draaifles | Spinning bottle, category, letter, word list, suggestions | Word lists are smaller and made for this project |
| `wipe` | Choose a set of pictures, then wipe the screen to uncover one. Button for a new picture. No score | Krasplaat | Choice of set, wiping, new picture, no score | |
| `photoalbum` | Albums with small previews, forward and back, slideshow, buttons that can be hidden | Fotoalbum | Albums, previews, forward and back, slideshow, hiding buttons | Photos are added in the app. No text with photos |
| `dltr` | Daily training: a series of games, a result for each, and a level that goes up or down with the result | Dagtraining | Series, results, level adapts | Five exercises, results in stars |

## The quizzes

In Childsplay a quiz shows a question with possible answers, and questions can be read aloud. Wiebelwoud puts all quizzes in one game, *Quiz*, and reads questions aloud with the voice of the device. All questions were written for this project.

| Childsplay part | Subject | Wiebelwoud |
|---|---|---|
| `quiz`, `quiz_general`, `quiz_text` | General knowledge | Algemeen |
| `quiz_history` | History, by period | Geschiedenis. Periods cannot be chosen |
| `quiz_royal` | Royal family | Koningshuis |
| `quiz_sayings` | Sayings | Spreekwoorden |
| `quiz_picture` | Pictures | Plaatjes: recognise something from very close |
| `quiz_melody` | Recognise a tune | Melodie: twelve old tunes that are free to use |
| `quiz_math` | Sums, with the order of operations | Rekenen |
| `quiz_regional` | Questions about where you live | Mijn streek: choose one of the twelve provinces |
| `quiz_personal` | Questions about yourself | Eigen vragen: the family writes the questions, which stay on the device |

## Parts without a game

| Childsplay part | What it does | Wiebelwoud |
|---|---|---|
| `flashcards` | Nothing yet. It is an empty template that only shows its own name | Kaartjes: cards with a question and an answer, made for this project |
| `math_test` | Nothing yet. The same empty template | Not needed: see Sommen, Tafels, Breuken and Hersenkrakers |
| `test_act` | An experiment by the makers with a camera and a video | Not included. Wiebelwoud does not use the camera |
| `quizengine` | Shared code behind the quizzes, not a game | Not applicable |

## Not included

These belong to the Childsplay program itself and not to a game:

- Separate users with a login, birthday messages and a database of results
- Management of questions and results by a supervisor
- Scores from 1 to 10 based on time. Wiebelwoud gives one to three stars, based mostly on mistakes
- The themes for older people
