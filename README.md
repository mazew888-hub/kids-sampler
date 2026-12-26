# Echo Pop

A sampler, sequencer and piano for kids, made as a home-screen web app for iPad.

## Credits

All instrument sounds are used under [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/).

- **Piano:** Salamander Grand Piano by Alexander Holm, via [Tonejs/audio](https://github.com/Tonejs/audio).
- **Violin, cello, flute, trumpet, harp, xylophone:** samples from VSCO2 Community Edition and Freesound
  (cello: "real cello notes" by flcellogrl), edited and collected in
  [nbrosowsky/tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments).
- **Church organ, marimba, vibraphone, glockenspiel, tubular bells, choir, steel drums, dreamy synth, video game:**
  FluidR3 GM soundfont by Frank Wen, as pre-rendered in
  [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts).
- **Cat:** "Meow" by IgnasD (CC0), [OpenGameArt](https://opengameart.org/content/meow).
- **Dog:** "Dog barking mono" by haeldb (CC0), [OpenGameArt](https://opengameart.org/content/dog-barking-mono).
- **Duck:** Mudchute farm recordings by Secretlondon, posted by qubodup (CC BY-SA 3.0),
  [OpenGameArt](https://opengameart.org/content/farm-animals). The cut duck quack in `sounds/duck/` is shared under the same licence.
- **Djembe (Hand Drums level):** recordings by Jim Harney, [circAfrique](http://www.circafrique.com), from the circAfrique v4 drumkit
  for Hydrogen (CC BY-SA 3.0), trimmed. `levels/play/sounds/h10` to `h32` are shared under the same licence.

Notes are stored as `sounds/<instrument>/<midi>.mp3` (listed in `sounds/notes.json`); the app
pitch-shifts to the notes in between.

`toys/planet.html` is Beats (hills and a planet); `beats.html` is the older Beats, kept for iPads without WebGL 2.
Taken off the menu 26 Dec 2026 as repeats, kept here: `toys/marble.html`, `toys/beats.html`. The other repeats are in git history (v71).
Tunes is `toys/tunes.html` (fly a comet, 26 Dec 2026; menu id `comet`). The old Tunes grid, Song Maker and Bend a Buddy are off the menu too; their code and anything saved with them stay. The other levels cut that day are in git history (v72).

`levels/` holds the play-test levels: rough, self-contained pages, each with its own ear guard, listed in `levels/list.js`
(which also holds the one word the menu is called by). Their sounds and licences are in `levels/CREDITS.txt`.

`toys/` holds Beat Rings, Piano, Paint, Marble Run, Bounce, Build a Song and Bend a Buddy. Each runs as its own page over the app and
reaches it only through `toys/host.js` (shared sound engine, ear guard, the kid's own buddies). `toys/sounds/` are notes
from the FluidR3 GM soundfont by Frank Wen (CC BY 3.0), trimmed and re-encoded.
