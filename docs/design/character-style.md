# Echo Pop character style (approved Dec 13)

Look: retro print stickers on the cream retro screen (refs in docs/retro-stripe-refs and docs/character-style-refs).

1. One body colour per character. Mic: deep violet #4B3A8C, flat dark handle #2E2357 with the rainbow tape band.
2. Inside a character: only body colour + white. Eyes are plain white shapes, no pupils. Mouths white; tongues white with a body-colour line, or cut out in body colour.
3. Looking to the side: eyes AND mouth slide together.
4. Halftone, "Softer" strength, lit from top-left, running edge to edge (light dots top-left, dark dots bottom-right). Not on the handle.
5. Cream die-cut sticker edge + paper grain.
6. Emotion lives in floating symbols. Every symbol is its own sticker (solid fill + cream edge, no black outlines), floating clear of the head. Emphasis marks are orange wedges, never thin black lines.
7. Library: 39 faces, see expression-library-page-1/2.png. Generators: charstyle.py, faces2.py.

## Buddy faces: eyes, mouths and tongues (Asher, 23 Dec 2026)
- RULE: the mouth never crashes into the eyes, in any expression. If a face moves, check every frame, not just the held pose.
- RULE: a buddy's tongue is the same colour as the buddy, never pink. Asher on the samples: "I think that works excellent." Pink felt strange on a CRT or WALL-E sort of character. The tongue must still read as a tongue.
- RULE: a buddy's body and face both move at 12 pictures a second, on the same frame. The face squashes and tilts with the box. Asher picked this (A) on the body test, over a smooth body with a choppy face (B) and a solid body with a TV for a face (C). It covers the regular buddies only: the mic, and effects around the buddies, weren't part of it.
- DIRECTION: the regular buddies get the mic's full expressive range and share an identity with him, each with their own little spin. They are more core to the app than he is, and more persistent.
- DIRECTION: place a face a little lower or a little higher than dead centre. Asher finds it reads better and is more appealing. This carries over the mic's 15 Dec placement rule below. That rule also keeps faces that engage the viewer (rest, tap me, blink) centred; Asher didn't say whether the buddies keep that exception.
- OPEN: whether the mic appears on other pages (popping in, staying, or only as Record's mascot).
- OPEN: the mic buddy's own tongue. It stays pink until Asher decides.
- These are newer than the 15 Dec mic notes below ("pink tongue", mouths pulled up towards the eyes). A mouth can sit close to the eyes, but it can't touch them. Asher hasn't said whether the mic's locked faces should be redrawn.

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

## Mic expression set (15 Dec, CRT direction)
Language (from user refs): solid glowing shapes on his dark head (red sheet), big mouth with cream teeth + pink tongue (green sheet). Picks rounds 1+2 -> expression-set-v2 (24 faces, /tmp/cute/s7.html).
Review notes, 15 Dec call:
- TAP ME = T1 (hopeful soft smile + sparkle) LOCKED.
- Old RESTING (crescents + blush) reads shy/embarrassed -> becomes SHY. New resting: options A-F (beans), pending.
- LISTENING: wide beans + o reads shocked; L1 (eyes shut) reads sleeping. Exploring LX1-LX9, pending.
- Keep as is: Singing, Giggle, Happy laugh, Love, Grumpy, Looking, Shock, Blink, Curious (move ? further outside head).
- YAY and HUGE both read as big laugh -> differentiate (YAY = cheer).
- SLEEPY reads annoyed -> droopier.
- DIZZY: keep, rework with bigger shapes (small swirls too fiddly); needs a reason.
- THINKING reads bewildered; dots go nowhere -> proper thought trail.
- PROUD: maybe. READY: good face, remove the lines on his head.
- CUT: Flinch, Sad, Crying (as drawn), Wink + tongue (tongues keep landing badly).
- Wink: plain wink (no tongue) instead of Wink + tongue.
- GOAL (user, 15 Dec call): a library big enough for a REACTION SYSTEM. Many sounds and rhythms play, so he must not cycle the same two faces: engaged while things play, reacts when they stop, answers everything you do in the app.
- Beatbox mouths (user, 15 Dec call): sounds are mostly beats, so he should 'beep and bop' along with mouth shapes per sound (E, B, M, K, ...). First mouth chart: /tmp/cute/s11.html (REST, M hum, B pop, EE, AH, OH, OO, K, TS, F/V, L/D, BOP!).
- Beatbox mouth idea APPROVED in principle (15 Dec): mouth picked from the sound, eyes from the mood family. Still to gather: phoneme / lip-sync mouth refs that suit his style (Preston Blair chart, simple 2D mouth charts, beatboxer mouth clips for B/K/P pops).
- LISTENING family LOCKED (15 Dec): LX2 (eyes shut curving up), LX6 (tilted beans, head-tilt), LX7 (soft lids, awake). He cycles between them while listening.
- Mouth chart v2 (15 Dec) from user's 11 mouth refs: tiny stylized mouths between the eyes (u, ω, smooch 3, small D, o, ▽, line, ~, tongue drop). /tmp/cute/s12.html. Refs kept locally in docs/expression-refs/mic-2026-12-15 (never committed) for a deep expression library.
- Mouth chart v2 APPROVED direction (15 Dec): 'way better'. Small stylized mouths between the eyes.
- RESTING (15 Dec call, user + Tulip): torn between D (dots + tiny smile, soft default) and E (beans + tiny D, a little more excited but still core). Proposed: D = default rest, E = perked-up rest. Pending confirm.
- RESTING LOCKED (15 Dec): D (dots + tiny smile) = default rest; E (beans + tiny D, lower) = 'resting but ready', perked up before something happens. He drifts between them.
- Redraw sheet v1 notes (15 Dec call): KEEP Yay, Dizzy, Wink, Curious, Ready.
  WOW: no black inside eyes; too close to Curious; should be a GASP (big open mouth).
  SLEEPY: adorable; second z eaten by the head (put z's outside); face a bit lower, head at rest.
  SHY: the tiny u mouth sits too low: closer to eye level (not fully), eyes further apart, cheeks closer to the bottom edges of the eyes.
  THINKING: reads as a blank stare; another pass.
- Redraw v2 APPROVED (15 Dec): Wow (gasp), Sleepy (lower, z's outside), Shy (u mouth near eye level, eyes apart, cheeks under eyes), Thinking (hmm). /tmp/cute/s14.html
- Kawaii-ref round (new-from-refs-20, /tmp/cute/s16.html) notes, 15 Dec call:
  RULE: kaomoji-style faces read better in the LOWER THIRD of the head; mouth flattened up toward the eye line (not centred).
  RULE: tongues keep landing disconnected from the mouth; a tongue must come out of its mouth.
  1 Yum: cut (tongue disconnected). 2 Cool: interesting; glasses too high and squished; lower + taller.
  3 Side-eye: pupils don't work (first time drawing pupils); cut/rethink. 4 Nervous: cute; give it directionality (look/lean to a side).
  5 Worried: reads concerned; unsure it has a place. 6 Flustered: works.
  7 Kiss: too much going on, too many red things; hard to read. 8 Content: flatten mouth to eyes, lower in the head.
  9 Laugh-cry: mouth too small, tears too high.
  10 X_X: interesting, not right yet; try bigger + higher. 11 O_O: cut. 12 Adore: kind of working.
  13 Touched: cut (black dots in eyes again). 14 Determined: reads worried, cut. 15 Mischief: cut. 16 Pout: cut (cheek lines don't work on him). 17 Drool: cut.
  18 Eee!: really cool, KEEP. 19 Sparkle: cut. 20 Speechless: great, KEEP.
  RULE: never put black dots/pupils/shine cut-outs inside his eyes. RULE: no extra lines on his cheeks/head.
- Reworks (15 Dec call): KEEP Cool (lowering helped), Laugh-cry (perfect), X_X (great; user calls it "dead"). Content: cut (not legible).
  Nervous: love the down-and-away angle, but the short wavy mouth reads as a moustache (go back to the longer squiggle); FLIP so he looks down-RIGHT.
  RULE: the mic sits upper-left on Record, so looking low-left makes him look off screen; glances should go INTO the screen (right / down-right).
- RULE (user, 15 Dec call): faces read far more appealing OFF dead centre. Default to the LOWER third; the rare face can go to the UPPER third (big surprise, looking up). Never park every face in the middle, or the set reads stale. Apply to every future pass, including revisiting the locked faces.
- Nervous v3 APPROVED (looks down-right, longer squiggle). Added from kawaii round: Eee!, Speechless, Flustered, Cool, Laugh-cry, X_X ('dead'), Nervous; Adore = maybe.
- PLACEMENT PASS decisions (15 Dec call):
  CENTRED (they engage you directly; lower reads daydreamy): Rest, Rest ready, Tap me, Blink.
  LOWER THIRD: Listening 1, 2, 3, Yay, Shy, Ready, Wink, Grumpy, Dizzy.
  UPPER THIRD: Wow, Curious, Thinking.
  Listening 2 tilt feels a bit broken; straighten it a little.
  RULE refined: faces that engage the viewer stay centred; dreamy/inward/mood faces drop low; surprise/looking-up go high.
- WHILE-SOUND-PLAYS v1 notes (15 Dec call, /tmp/cute/s21.html):
  Hum: pretty good, another pass. Dreamy: the circular mouth isn't reading. Low note: expression good, mouth not.
  High note: needs a wider OPEN mouth (current pulled-back E only suits E sounds). Bop (kick): riff again.
  Tick: go wider (now as wide as tall). Big finish: PERFECT; could go even higher on the face (like he's getting taller).
  Sing-along: egg mouth weird; eyes are boomerangs, not arcs. Fast: triangle mouth too open for speed.
  Belt: good but higher on the face. Groove: eyes slightly further apart, keep low. Tss: like it, riff; reads slightly annoyed.
- WHILE-SOUND-PLAYS pass 2 (15 Dec call): APPROVED Hum, Dreamy, Low note, High note, Big finish (higher was right), Sing-along, Fast!, Groove, Tss.
  Bop: looks old, the pop marks read as wrinkles; not reading. Tick: not reading; try another, smaller eye shape with the wide mouth.
  Belt: go even higher, and pull the mouth up toward the eyes.
- Pass 3 (15 Dec call): Belt = B (as high as possible, mouth tucked up) APPROVED; Tick = C (flat-top half moons + wide flat mouth) APPROVED. Bop: still not found.
- BOP (15 Dec call): Bop = compression + expansion. Bop 3 (kiss-pop) and 5 (head nod) work as the COMPRESSION. Expansion not found yet.
- BOP press (compression) = Bop 5 (head nod, everything drops). Expansion NOT chosen yet (options: /tmp/cute/s26.html). Note: Expand 5 was NOT picked; that was a mix-up.
- BOP LOCKED (15 Dec call): press = Bop 5 (head nod, face drops low), pop = Expand 2 (^ ^ + big D, face high). On each kick: snap low/closed -> high/open.
- BOP pop = Expand 2 RAISED higher (locked). While-sound-plays family LOCKED: docs/design/sound-faces-v1.html
