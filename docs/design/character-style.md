# Echo Pop character style (approved Dec 13)

Look: retro print stickers on the cream retro screen (refs in docs/retro-stripe-refs and docs/character-style-refs).

1. One body colour per character. Mic: deep violet #4B3A8C, flat dark handle #2E2357 with the rainbow tape band.
2. Inside a character: only body colour + white. Eyes are plain white shapes, no pupils. Mouths white; tongues white with a body-colour line, or cut out in body colour.
3. Looking to the side: eyes AND mouth slide together.
4. Halftone, "Softer" strength, lit from top-left, running edge to edge (light dots top-left, dark dots bottom-right). Not on the handle.
5. Cream die-cut sticker edge + paper grain.
6. Emotion lives in floating symbols. Every symbol is its own sticker (solid fill + cream edge, no black outlines), floating clear of the head. Emphasis marks are orange wedges, never thin black lines.
7. Library: 39 faces, see expression-library-page-1/2.png. Generators: charstyle.py, faces2.py.

## Logo (approved Dec 14)
C + D: three stripes (blue #3BA7D3, yellow #F6B41C, orange #E5571F) slide in to a slanted rounded "Echo" (League Spartan 900, skewX -12) with "POP!" in a slanted tag. Cream on dark, ink on cream. Icon: stripes + slanted E. See logo-options-c-vs-d.png (row 4).

## Startup
CRT power-on: dot, line, screen opens (no white flood), then two beats only: stripes+word glow on together, then POP! lands. See crt-startup.html.

## Startup v3 (approved Dec 14)
No TV power-on. Signature warm toy-synth loop (loop2.wav, 4.1 s): kick (soft) -> bass -> call (1.0) -> answer straight after (2.0, same synth, softer/further) -> POP! at 3.0, short ring-out.
Layout A (sideways + iPad upright): neon-outline mic on the left, stripes stream out from behind his head on their own sounds, answer = light pulses along the stripes + small soft cream rings; last pulse runs through Echo and POP! bursts on at the hit. Mic:logo size 0.64.
Layout B (iPhone upright): logo centred over mic; stripes slide in from left edge; full rings in stripe colours; last ripple carries POP! up.
Glow layers sit ABOVE the crisp art so POP! letters glow like the rest. Mic: dark fill, cream neon outline, faces in cream; listening during call, singing answer, cheering hop (lands upright).
Source: scene4.py, final5.py, clip5.py (iPad sideways), clip6.py (iPhone upright).
