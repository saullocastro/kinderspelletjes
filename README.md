# Wiebelwoud

Wiebelwoud ("Wobble Wood") is a set of original Dutch-language games for children aged 4 to 12 and up. It has no ads and no tracking, and it needs no internet once it is installed.

- 5 age groups, each with its own 8 games (40 in total)
- 3 difficulty levels in every game: *Makkelijk*, *Gewoon* and *Moeilijk*
- Stars and a sticker collection for each age group
- A character, the *Wiebel*, that each child can dress up
- Spoken instructions in Dutch, if the device has a Dutch voice
- Works in portrait and landscape

## Authors

| Who | Role |
|---|---|
| **Claude** (Anthropic) | Author: game design, code, drawings, sounds, texts and documentation |
| **Saullo G. P. Castro** | Contributor: conceptualisation and querying |

See also [AUTHORS.md](AUTHORS.md) and [CITATION.cff](CITATION.cff).

## Install

### Android tablet

1. Open [`release/Wiebelwoud.apk`](release/Wiebelwoud.apk) on the tablet.
2. Allow installing from this source if Android asks. Android may warn about an unknown developer, because the app is not in the Play Store.
3. Turn that permission off again afterwards.

The app is built for Android 5.0 and later and asks for no permissions.

### iPad

iPads cannot install an APK, so the web version has to be hosted once:

1. Host the [`docs/`](docs) folder. With GitHub Pages: *Settings > Pages > Deploy from a branch*, then choose `main` and `/docs`.
2. Open the address in Safari and choose *Share > Add to Home Screen*.
3. Open it once while online. After that it should work offline.

### Computer

Download [`release/Wiebelwoud.html`](release/Wiebelwoud.html) and open it in a browser. Everything is inside that one file.

## Playing

1. Choose an age under *Hoe oud ben je?* on the start screen. The games and colours change with it.
2. Tap a game. Choose the difficulty at the top of the screen.
3. Finishing a game earns up to three stars. Every four stars give a new sticker.
4. Tap the Wiebel on the start screen to dress it up.

The loudspeaker button repeats the instruction. The music-note button turns all sound on or off.

All games and their difficulty levels are described in [GAMES.md](GAMES.md).

## Privacy

The app sends nothing anywhere. Age choice, difficulty, stars and outfit are stored only on the device. Removing the app or clearing the browser data erases them.

## Development

| Path | Contents |
|---|---|
| `src/art.js` | All drawings, as SVG made in code |
| `src/app.js` | Start screen, sound, saving and all games |
| `src/style.css` | Layout and colours |
| `src/font.woff2` | The font |
| `android/` | Android wrapper: one screen that shows the games, plus the link to the Dutch voice |
| `docs/` | Web version for GitHub Pages, with offline support |
| `release/` | Ready-to-use files |
| `build.py`, `build_apk.sh` | Build scripts |

There is no framework and there are no runtime dependencies.

### Build the web version

```
python3 build.py
```

This needs Python 3 only.

### Build the Android app

On Ubuntu, with a JDK installed:

```
sudo apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java
KEYSTORE=path/to/key.jks KEYPASS=your-password ./build_apk.sh
```

**Never commit the signing key.** Android only accepts an update that is signed with the same key as the installed app.

### Releasing a change

1. Edit the files in `src/`.
2. Raise the cache name in `docs/sw.js`, otherwise iPads keep the old version.
3. Raise `versionCode` and `versionName` in `android/AndroidManifest.xml`.
4. Run the build scripts and add the change to [CHANGELOG.md](CHANGELOG.md).

## Testing

For version 2.0, a script tapped through every age group, game and difficulty in desktop Chromium. The hardest sliding puzzle was not played to the end. The app has not yet been tested by its author on a physical tablet.

## Licence and credits

- The project is released under the [3-clause BSD licence](LICENSE).
- The font, Grandstander, is not covered by that licence. It has its own, the SIL Open Font License. See [`src/font-license.txt`](src/font-license.txt).
- The characters, drawings, texts and sounds were made for this project.
- The repository name is the Dutch word for "children's games". This project is not connected to the website kinderspelletjes.nl and contains none of its material.
