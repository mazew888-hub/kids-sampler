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

Notes are stored as `sounds/<instrument>/<midi>.mp3` (listed in `sounds/notes.json`); the app
pitch-shifts to the notes in between.
