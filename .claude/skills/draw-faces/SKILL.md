---
name: draw-faces
description: Draw or judge a buddy's face with an illustrator's eye. Use before drawing any face, and for every face check before Asher sees it.
---

# Drawing faces with appeal

Open `lessons.png` in this folder first. It shows eight lessons, each a real mistake Asher caught beside a better drawing. The "yes" drawings teach the principle. They are not approved buddy art, and the approved model sheet wins once there is one.

A line can be unbroken and the face still badly drawn. "Is anything broken?" is the smallest question here, never the only one. If you were asked a narrow question, answer it, then judge the drawing anyway and count what you find.

## The lessons
1. **Name the feeling.** Say it in one word before drawing. Eyes, mouth, tilt and height on the head all say that word.
2. **Eyes are cousins, not twins.** A small egg shape, one eye a little bigger (about a tenth to a sixth) whenever the eyes are doing something. Same kind of shape, unless it is a clear wink. One slit with one huge eye reads as drunk.
3. **Happy eyes are soft arcs,** fat in the middle with round ends. Never sharp tents.
4. **Squeezed eyes point in,** `> <`. Never out.
5. **A mouth is an egg or a bean.** Round corners, the top lip bows. No half circle with a hard flat cut, no little square.
6. **A tongue is a soft bump** in the buddy's own colour. It grows from the mouth, bows on top and has a round tip. No flat top, no side lines, never floating.
7. **Glasses are one object.** The eyes simply turn into sunglasses: one flat, solid shape in the eye colour, lenses and bridge on one level line. No two-tone lenses inside a frame. See also "Sunglasses may be dropped" below. Asher on those, 24 Dec 2026: "really bad... just turn the eyes into sunglasses or something, make it simple."
8. **Mixing feelings is fine, on purpose.** Give the mix a name and a reason. If the parts tell different stories, take one away.

And for the whole face:
- Eyes and mouth sit close together as one group, a little high or a little low, lined up on one centre. Clear space between every part, and between the parts and the rim.
- One weight of line across a face. The same part is drawn the same way on every buddy.
- On the dots: a curve's steps grow, then shrink evenly. No kinks, no lone dots. Draw parts upright and show a tilt by where they sit.
- Symmetry is right only when stillness is the point.

## Turn the face
Open `turn.png`. Asher, 24 Dec 2026: "we have asymmetry in the eyes, but it still looks like the face is very flat on." One big eye with the face left in the middle is uneven, not turned. Every face looks somewhere.
1. **Slide the whole face** toward where it looks: eyes, mouth and blush together, about a tenth of the head's width. Leave a clear strip of the buddy's colour outside the far eye.
2. **The far eye gets smaller.** Asher: "the eye that is turned away is smaller." We draw it about three quarters to four fifths as wide, and a touch shorter.
3. **The mouth travels a little further** than the eyes, because it is at the front of the face.
4. **Tilt the head with it,** 5 to 9 degrees. The far eye ends up lower or higher, and the mouth follows.
5. **Keep it gentle.** A hard turn reads as a sticker slid sideways.

`turn.py` draws this: `head(yaw, pitch, roll, eye, mouth)`. Stay within 0.6 of yaw.

## Making them cute, without overdoing it
Open `range.png`: not enough, right, too far. These come from Asher's verdicts on 24 Dec 2026, measured on the exact faces. "The eye gap" is from the middle of one eye to the middle of the other.
1. **Keep the box, and warp it.** Asher: "as long as we are warping a box, we're good." The box can bend with the mood while it still reads as a box, with only one edge bending at a time. Rounder bodies look "like a water droplet". Found in our own checks: a top edge that sags reads as cat ears, and one that puffs up more than about 4 dots on a 36-dot box reads as a tombstone.
2. **Eyes and mouth come together, but never on one line.** With an open mouth, its middle sits 0.35 to 0.5 of the eye gap below the eyes' middle. 0.63 was "not enough", 0.21 "too far"; "No way!", at 0.44, was "feeling pretty good". A small smile can sit a little higher.
3. **Height carries the mood.** Asher agreed on 24 Dec 2026: cheering pushes the face up, sad or squirmy lets it sink, so there is no single right spot. Eyes and mouth still move as one group. Calm faces stay near the middle: "Unbothered" sat two thirds of the way down and was "pushing too low", our reading being that nothing in its mood asked for it.
4. **Big feelings live in the eyes. The mouth stays small and simple.** Asher: "The mouth is simple." Open mouths are one plain egg or bean. Heart shapes, square corners and little ears end up "breaking the face".
5. **Closed eyes need a clue.** Closed eyes with a small round mouth read as asleep, even when the buddy is humming.
6. **Sunglasses may be dropped.** Even the simple ones look "cheap" to Asher so far. Don't add them unless Asher asks.

Still ours, not Asher's: eyes about 2 to 2.7 eye widths apart, a small mouth about one eye wide, fat lines for closed eyes, blush as a dim round puff. Eye size is open.

Learn from the reference, not only from numbers. Asher: "I don't think we're extracting enough from our reference." Before drawing, name one thing the pin does that ours doesn't, then draw that.

## To draw
1. Put the approved art and one of Asher's own references beside your work (see below).
2. Draw the true shape first, large, then set it on the dots. `facekit.py` here has eggs, beans, bowed tongues, arcs and one-piece glasses.
3. Draw three versions of the face. Keep the one whose feeling reads fastest.
4. Hand it to somebody else to check. Nobody passes their own drawing.

## To judge
Ask for the faces without their names, and don't read what the drawer says about them. If the request tells you what to look for, look at everything else too.

1. **One face at a time,** enlarged, never only the whole sheet. For each, write the first feeling you see, in one word, before anything else. "Unsure" or "two things" is a fail.
2. **Go round the face:** left eye, right eye, the pair, mouth, tongue, extras, spacing, line weight. Say what you see, not what it was probably meant to be. "Maybe it's deliberate" is not a pass: if it needs an excuse, send it back.
3. **Hold it up** to a great face from Asher's references. Would a professional put their name to ours beside it? If not, say which shape lets it down.
4. **Then the line-up** at real size, and moving if it moves. Do the faces belong to one hand? Does each feeling still read when small?
5. Now compare your words with the intended feelings. A mismatch is a fail.

Report each face as: number, feeling you saw, pass or send back, and for a send back the one change that would fix it. Point to the lesson, or sketch the fix. A pass means "a professional would be proud of this", not "nothing is broken". Don't invent faults: a good face passes without a note. A matter of taste is a suggestion, listed apart, and never a reason to send a face back.

## Asher's references
Asher's taste is the measure, not a textbook. Never put these pictures in this public repository.
- Face pins, 60: `/mnt/project-files/references-ep-faces.zip`. A mix, not all approved.
- Asher's Design board and its Cartoon section, named by Asher on 24 Dec 2026 as good places to draw appeal rules from: https://www.pinterest.com/mazew888/design/cartoon/. Not studied yet.
- Asher's verdicts are in project memory: `look-verdicts.md` and `buddy-expressions.md`.

## Where the lessons come from
Asher's notes of 24 Dec 2026 come first: all eight lessons start from them. Supporting reading:
- Mirrored poses go stiff: https://escapestudiosanimation.blogspot.com/2025/08/why-animators-avoid-symmetrical-poses.html
- A tongue is a clear, simple curve: https://blog.animschool.edu/tag/posing-the-mouth/
- Curves say soft, sharp lines say harsh: https://design.tutsplus.com/tutorials/how-to-draw-cartoon-eyes--cms-31861
- Pixel curves need steps that change evenly: https://opengameart.org/content/chapter-2-lines-and-curves
- Babyish faces rated cuter in a study of altered baby photos: wider face, bigger forehead and eyes, smaller nose and mouth: https://pmc.ncbi.nlm.nih.gov/articles/PMC3260535
- Eyes low and far apart, small mouth not too far from the eyes, round soft outlines: https://design.tutsplus.com/articles/the-elements-of-cute-character-design--vector-3533
- Ovals and eggs, not perfect circles; tiny moves of a feature change everything: https://www.creativebloq.com/character-design/10-tips-kawaii-character-design-514833
- Spacing and height: measured on Asher's face pins and on the blues Asher judged on 24 Dec 2026.
- Turning: the cat Asher called "a real target for look and feel" (face pushed a sixth of the head sideways, far eye three quarters as wide), and three tilted or turned face pins. The five turning rules are our reading of them.
