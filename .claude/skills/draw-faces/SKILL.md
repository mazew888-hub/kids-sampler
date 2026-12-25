---
name: draw-faces
description: Draw or judge a buddy's face with an illustrator's eye. Use before drawing any face, and for every face check before Asher sees it.
---

# Drawing faces on model

**Appeal first. Don't overthink it.** Asher, 24 Dec 2026, on all eight buddies with the wide mouths: "They look good no overthinking this part appeal first". If a face is appealing and reads at a glance, it's done. The rules below serve that and never outrank it. Don't send a face back over a measurement alone.

Open all five pages in `sheet/` first. They are blue's model sheet: the face, the eyes, the mouth, draw-overs, and six feelings. Asher on the six feelings, 24 Dec 2026: "on a great track!" That is encouragement, not final approval. Later that evening Asher picked the mouths: set B, "big and wide".

Asher on why this exists: "the first thing day one is you get model sheets. So that you understand what's on model and what's off model." And: "a model sheet isn't just these are the expressions. It's also the this is what it is and why. And this is where it breaks down and why."

## The order. Don't skip a step
1. **Who is it?** One line on who the character is. Every rule comes from that. Keep it light. No buddy has a set personality yet, and that's fine: don't invent one, and don't hold up drawing or ask Asher again for it.
2. **Read the references.** Draw construction lines over the pictures themselves: the line the eyes sit on, eye size and spacing, the drop to the mouth, line weights, angles. Write down what every reference shares and how much it varies. Measure, don't remember.
3. **Write the sheet.** Each rule gets a reason, and the same pose twice: right, and wrong by one small change, with a guide line on top.
4. **Asher sees the sheet** before a set of faces is drawn from it.
5. **Draw from the sheet, on a blank page.** Never patch an old face. Asher: "Stop patching."
6. **Somebody else checks it,** as draw-overs (below).

## The rules
The eye gap is from the middle of one eye to the middle of the other.
1. **Two eyes and one mouth do all the acting.** One flat colour. Nothing else moves the feeling.
2. **Every mouth is one solid shape or one line.** No lips, no dark inside, no tongue, no teeth. Asher: "every single one of them treats the mouth as a singular shape."
3. **The eyes are twins until the head turns.** Then "the eye that is turned away is smaller."
4. **Eyes wide apart:** almost half the box.
5. **The mouth hangs from the eye line, close.** Its distance is set by the feeling. Across the references it varies by only one hundredth of the eye gap, so don't adjust it by feel. Tilt the head and the mouth swings with the eyes.
6. **Height carries the mood.** Cheering rides up, sad sinks well below the middle, calm sits in it.
7. **Only one thing is big.** Big open eyes with a small mouth, or small folded eyes with a big laugh. Wow is the exception.
8. **Squeezed eyes are a tight angle,** about 45 degrees, pointing in. Round ends, sharp only where the lines meet.
9. **Laughs are big and wide.** Two thirds of the eye gap, a round belly, and a top edge that sags a little between raised ends. Narrower is a polite ha, a flat top is a slice of melon.
10. **The mouth line is lighter than the eyes.** How light is open: the references run about half our weight, and Asher said ours needn't be lighter.
11. **Keep the box.** It can warp with the mood, one edge at a time. Rounder bodies look "like a water droplet".

| Feeling | Eye gap (of box width) | Eyes | Eye line (from top) | Drop to mouth (of gap) | Mouth, wide x tall (of gap) |
|---|---|---|---|---|---|
| Calm | .46 | round, .13 of box | .51 | .32 | smile, .51 x .24, one end lifted |
| Cheering | .47 | dome with a shallow bite | .44 | .43 | solid wide bowl, sagging top, .68 x .39 |
| Laughing hard | .43 | tight points | .41 | .42 | solid wide bowl, sagging top, .68 x .37 |
| Wow | .42 | tall ovals, .18 of box | .41 | .47 | solid egg, fat end down, .44 x .60 |
| Cross | .46 | round, top shaved at a gentle slant | .43 | .14 | arch, .40 x .15 |
| Sad | .47 | dome, flat underneath | .62 | .26 | small wobble, .33 x .09 |

`buddy.py` draws these. `turn.py` draws the turned head.

## Turning the head
The face wraps round the box. The centre line curves, and the lines across open like a fan towards the far side. The far side of the box gets a little shorter. Both eyes lean the same way and the smile follows the eye line. Straight, even guide lines mean you slid a sticker sideways.

## On the dots
The smooth drawing is the model. On a box 36 dots wide, tight squeezes, domes and wobbles break into blocks; 56 is better, 72 is clean. How many dots we use is Asher's choice. Draw parts upright on the grid and show a tilt by where they sit. No lone dots, no zigzags, matching steps left and right.

## To check a face: draw over it
Ask for the faces without their names, and don't read what the drawer says about them. If the request tells you what to look for, look at everything else too.

1. **One face at a time, enlarged.** Write the feeling you see, in a word, before anything else. If you can't, send it back.
2. **Lay the guides on it:** eye line, centre line, the drop, the middle of the box. Compare each with the table and the sheet.
3. **Look for near misses.** Asher: "it's not massive swings... The slight bow, it's the slight extension past something else." Go through: eye size against its twin, spacing, eye line height, drop, mouth centring, mouth size, line weight, which end is fat, angles, corners.
4. **Hold it against a reference** acting the same feeling. `compare.py` straightens both and matches the eye spacing.
5. **Draw the right line over the real drawing,** with short notes on the exact spot: "round this corner", "flatter on top", "lift this end". Three notes at most.
6. **Then the line-up** at real size, and moving if it moves. One hand drew them all?
7. Now compare your words with the intended feelings. A mismatch is a fail.

Report each face as: number, feeling you saw, pass or send back, notes. A pass means a professional would put their name to it. Don't invent faults: a good face passes without a note, and a matter of taste is listed apart. Nobody passes their own drawing.

## Asher's other verdicts
- Sunglasses look "cheap", even the simple ones: "we might not make them at all." Don't add them unless Asher asks.
- Closed eyes with a small round mouth read as asleep.
- Mixing feelings is allowed when there is a purpose: "We can combine."

## References
Asher's taste is the measure. Never put these pictures in this public repository.
- The nine character sheets the rules were measured from: `/mnt/project-files/buddy-expressions/blue-from-nine/references/`
- Full recipe, open points and code: `/mnt/project-files/art-director-lessons/model-sheet/`
- Asher's Design board and its Cartoon section, not studied yet: https://www.pinterest.com/mazew888/design/cartoon/
- The method (reason first, same pose twice, guides on top, draw-overs) comes from six studio sheets Asher sent on 24 Dec 2026. Take the method, never their look.
