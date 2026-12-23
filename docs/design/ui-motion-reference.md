# UI motion reference: what the clips show

Written notes on the animated examples in a series of articles about game interface animation, so people and agents who can't play video still get the point.

**Credit:** the articles and clips are by Takayu, with one companion design article by mennmi, at [gameanimation.info](https://gameanimation.info). They are in Japanese. These notes are our own words. Clip names are ours. The clips belong to their authors, so link to them and don't copy them into a public place.

**Main copy of the library:** [UI UX in Notion](https://app.notion.com/p/43d413d7852481849ebac69fce9c34ff). Private, so it needs Notion access.

**How the notes were made:** each clip was read as a sequence of still frames, next to the author's text. Times are measured or read from the clips and are approximate. Check the clip itself before copying a timing exactly.

## How to use this

1. Say in one sentence why something should move. If you can't, don't move it.
2. Find the closest clip below.
3. **Open that section's source article and read it.** It has the author's reasoning, which these notes only touch on. It is in Japanese, so translate as you go. Page readers drop the videos, so use the article for why and these notes for what is on screen.
4. In your proposal, name the clip, such as "like `health-loss`", link the article, and give the author's point in a sentence.
5. Say what you are taking from it and what you are changing.
6. Show a moving sample before describing it. If you can't make one, say what the sample needs to show and ask the Lead Producer to arrange it.

If you couldn't open the article, say so. Don't fill in what it probably says. If the article and these notes disagree, trust the article and report the difference.

This is inspiration, not a rulebook. Approved decisions in a project always win over it.

## The short version

- **React first, explain second.** The press answers at once. The bigger change follows in order: old leaves, background, content. See `full-order`.
- **Whatever moves last gets the eye.** See `main-button-last` and `all-at-once`.
- **Show the change before removing the evidence.** See `health-loss`.
- **Arrive in order, leave together and faster.** An approved staggered exit still wins. The author suggests 6 to 15 frames to appear and 4 to 8 to disappear. The article gives no frame rate. Its videos run at 60 a second, which would make that about 0.1 to 0.25 and 0.07 to 0.13 seconds.
- **Bigger things need more time.** See `size-small` and `size-large`.
- **Speed up briefly, slow down for longer.** See `fast-short-slow-long`.
- **Direction means something.** Same level goes sideways, deeper goes inward. See `sideways-vs-deeper`.
- **One star per screen.** See `one-hero` and `wrong-star`.
- **Save the big moment.** See `surprise` and `weed-grand`.
- **Make it move like what it is.** See `book-turn` and `scan-opens`.

## Find it by situation

- **Someone presses something:** `press`, `press-only`, `press-late`, `full-order`
- **Something travels to its home:** `coins-home`, `drag`, `stamp-then-dialog`
- **A value changes:** `health-loss`, `level-up`
- **Changing screen or mode:** `sideways-vs-deeper`, `full-order`, `right-order`, `page-as-object`
- **A panel opens or closes:** `out-dialog`, `in-dialog`, `size-small`, `size-large`, `exit-reversed`
- **A list appears:** `list-in`, `out-list`, `with-fade`
- **Pointing at one thing:** `main-button-last`, `one-hero`, `dim-and-point`, `blink-slow`
- **Waiting:** `with-loading`, `looping-progress`, `a-or-b`
- **Resting screen:** `alive-idle`
- **Making it feel like part of the world:** `book-turn`, `scroll-opens`, `scan-opens`
- **Moving in time with sound:** nothing here covers it, and these notes don't record whether the clips have sound. Use the project's own audio rules.

## What to be careful with (proposed, not yet approved)

Follow these until the user decides otherwise.

The articles are about mobile games that sell random prizes. Some of the advice exists to build anticipation and keep people coming back.

- **In tools people use all day:** take the feedback, state and navigation ideas. Leave out the reveals. A flourish seen 200 times a day is a delay.
- **In anything for children:** don't use prize-reveal suspense, daily-reward pressure or urgent flashing.
- **Everywhere:** no fast full-screen flashing or strong contrast flips. The author warns about photosensitive seizures too. Respect the reduced-motion setting.

## The five purposes, part 1: feedback, navigation, state

Source: https://gameanimation.info/archives/4578

- **`press`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/fe5ab8755e9f0991a47ac733a968d46a.mp4)): Button press. It shrinks and dims on touch, then pops back slightly bigger and brighter before settling. The dim says "held", the bright pop says "accepted". Pressing takes about 0.15 seconds and the pop and settle about 0.17.
- **`list-in`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/8898b061825d0de4b84e66c7c35f5810.mp4)): List rows slide in from the right, top row first, each a beat behind the one above. The stagger tells you to read from the top. They leave together, sliding off to the left in a quick fade.
- **`stamp-then-dialog`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/89795687e9b96ea1235aef773f95973f.mp4)): A tick lands big and shrinks onto today's box. Only after that does the dialog open and show the item. One event finishes before the next starts.
- **`drag`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/84e27b615b4c1810cd6571afb40539b7.mp4)): A dragged card lifts, tilts and leaves an empty outline where it came from. When it lands, a ring confirms the slot took it.
- **`sideways-vs-deeper`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/b416245a13d107f9c096f49407b50b72.mp4)): The author moves tabs on the same level sideways. Opening something goes inward: the chosen card stays while the rest fades, then the new screen fills the view. Direction tells you where you are.
- **`dim-and-point`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/d016dda813469e5e5cc429273a424804.mp4)): For teaching one step: everything dims except one button, which gets an outline and an arrow.
- **`coins-home`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/d846c58b88d123562876b7bd1f84e027.mp4)): Collected coins burst out of the button and fly to the counter, and the number climbs as they arrive. It shows where the thing went.
- **`main-button-last`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/aff724d039b5bd843c1bd7ec4f89d906-2.mp4)): Same screen as the next clip, but the footer sweeps in left to right and the big button arrives last. The eye follows it there. It settles only about 0.13 seconds later than the version without the delay.
- **`all-at-once`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/7191203b0b718b23587bafa53b0d681c-1.mp4)): The comparison: everything arrives together. It is faster, and nothing is more important than anything else.
- **`health-loss`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/44c6a657557797482c550dba0a64234c.mp4)): The bar jolts and the lost part flashes from dark to bright red, once. It holds for a moment, then drains away. The author describes this flash as a blink, so take care with it in anything for children. You see how much was lost before it is gone.
- **`level-up`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/Lv-up.mp4)): Title, then old number, then new number, then a flash of light that uncovers the stats with the new values in gold. One fact at a time.

## The five purposes, part 2: emotion and world

Source: https://gameanimation.info/archives/4594

- **`reveal`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/09/3dcc3a29805db54bdc8cd51c620d4842.mp4)): A big character reveal: dark, a point of light, a beam, stars showing the rank, a white flash, then the character, then the stars counted out one by one. Most of the time goes on the build-up.
- **`max-level-glow`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/09/dc28f1f7324713f05eb67a2e1ca8b557.mp4)): In a grid of matching portraits, one at top level has a slowly changing coloured border. Quiet and constant, but easy to find.
- **`surprise`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/09/583360f0a37c2e892cf77e8be38814f6.mp4)): The same reveal, broken on purpose: a blurred close-up and a line of dialogue interrupt before the flash. It surprises because the normal version set the pattern.
- **`loss`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/09/GameOver.mp4)): Game over: the screen slowly darkens and the words fade in and drift down slightly. No shake, no red alarm. Loss is kept gentle so people don't quit.
- **`tension-release`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/09/d619cf139090df01237f5af7e864661f.mp4)): Low health pulses red around the edge of the screen. Healing clears it with green particles from above as the bar refills. The relief only works because of the pressure before it.
- **`ui-in-space`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/07/3849733805e70b94356a6f89c86bc1fe.mp4)): Panels sit in the 3D scene beside the character. The camera moves to each one, so changing page feels like looking somewhere else.
- **`page-as-object`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/09/a4fb8425cd19033f465cd47d09504b62.mp4)): The grid is a page in a physical book, and changing page folds it over.
- **`alive-idle`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/09/c9dc8a3cc42be398345b0bd3f8e24453.mp4)): A home screen at rest: drifting light, dust and a glint along the buttons. It is there so a still screen doesn't look frozen.

## Start with the purpose: grouping, order, and nine basic moves

Source: https://gameanimation.info/archives/4616

- **`groups`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/14e60040ea3e1f320e55b30774f27f92.gif)): The screen is numbered as four groups. Each group moves as one block from its own edge: header from the top, footer from the bottom, sides from the sides.
- **`top-to-bottom`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/640bc9fc29c29d50bd8a700371ee3219.gif)): Header and sides first, footer last, so the eye travels down.
- **`near-equal`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/0497a086d1456cbeee3ec21d323f38fb.gif)): When nothing on the screen matters more, header and footer move almost together and the sides fade in. The character in the middle keeps the attention.
- **`one-hero`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/8c677ea7ec814cedc5961497bb841b72.gif)): Everything else is quiet, and light runs around the edge of one main button.
- **`move-slide`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/ba7988e1b065b087a0cb719b9f8a0da6.gif)): Slide in: catches the eye. Add a fade to soften it.
- **`move-pop`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/22145fa5a6c7482d859aac28534c82e3.gif)): Pop up from small to full size. Starting near 0% feels bouncy. Starting near 60% feels calm.
- **`move-blink`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/34a802cb1beaba3044829bb1eb957f96.gif)): Blink: for attention. One or two blinks, then stop.
- **`move-delay`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/60c93decf0bbac17302eec26ad725f22.gif)): Delay: pieces follow each other and lead the eye. Watch the total length.
- **`move-colour`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/7981a7d41d4e2a14cea01a3be22013b4.gif)): Colour shift: pieces arrive tinted and settle to their real colour. Rich, but tiring on a screen seen often.
- **`move-fade`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/f3847547508b4fc4db04a180e52609cb.gif)): Fade in: for things that should not draw attention.
- **`move-glitch`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/00b50a29ddf3c626fc712c92c907e7ae.gif)): Glitch: a broken-signal look for electronics and science fiction.
- **`move-particles`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/1e7cc84b714f73b06b0e9a02f094156d.gif)): Particles rise from the footer and last much longer than the move itself. Keep them for special places.
- **`move-mask`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/11/87d7c4037b4e15bfd7a0a6aadd3d02bc.gif)): Mask: each piece is wiped open by a moving edge, which pulls the eye along.

## Easing

Source: https://gameanimation.info/archives/4744

- **`linear`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2026/01/ec03fc68666e15ba51aa69b5126a01a2.gif)): A square crosses at constant speed. The marks are evenly spaced.
- **`eased`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2026/01/e52e9eca40635e09fe8c05f960a179c9.gif)): Same distance, same time, but the marks bunch up at both ends: slow, fast, slow.
- **`four-curves`** ([clip](https://gameanimation.info/wp-content/uploads/2026/01/23422d36fa48a3db95a8a881e12ca210.mp4)): Linear, ease in-out, ease in and ease out, side by side, each driving position, size, rotation and opacity. Best single clip for comparing them.
- **`out-dialog`** ([clip](https://gameanimation.info/wp-content/uploads/2026/01/b1fd2b177d6409eb47617aacba6a2596.mp4)): Ease out on arrival: the button reacts first, then the panel arrives fast and slows to a stop.
- **`out-list`** ([clip](https://gameanimation.info/wp-content/uploads/2026/01/292fcd84f49d5af31e44666d2d41cd53.mp4)): Ease out on a list: rows shoot in one after another and settle softly.
- **`in-dialog`** ([clip](https://gameanimation.info/wp-content/uploads/2026/01/a7879002f6bf7542e41f13a88708964f.mp4)): Ease in on leaving: the panel shrinks away in about 0.1 seconds, much shorter than its arrival.
- **`in-list`** ([clip](https://gameanimation.info/wp-content/uploads/2026/01/5e193bc89a6cbddd834c3b09410efab6.mp4)): Ease in on leaving: all rows go together, with no stagger. Arrive in order, leave as one.
- **`inout-levelup`** ([clip](https://gameanimation.info/wp-content/uploads/2026/01/be9a5bdc1f6213876360f5e6f42c44a9.mp4)): Ease in-out for something already on screen: the title glides up to make room for the number.
- **`inout-dialog`** ([clip](https://gameanimation.info/wp-content/uploads/2026/01/a56988eac4d2714e77cd00be8654e0f7.mp4)): Ease out to arrive slightly too big, then ease in-out to settle back to size.

## Timing, amount of change, and speed

Source: https://gameanimation.info/archives/4623

- **`keys-even`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/d1616bf7791b152512fedccb8d234556.mp4)): Keys evenly spaced. Compare with the next two: same start, same end, only the middle keys move.
- **`keys-widening`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/5e910f3f74afabe774542c28b8ff0535.mp4)): Gaps get longer: quick start, slow settle. The author finds this the most natural of the three.
- **`keys-tightening`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/afb4039e03929ad43d1edf17c4dfa5aa.mp4)): Gaps get shorter: it overshoots late and then snaps back. The author finds this the most wrong.
- **`exit-reversed`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/67907ae09ad32f6cb08854b531d0924c.mp4)): Leaving by playing the arrival backwards. It says the wrong thing.
- **`exit-windup`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/96bc1943848ba1b5028b9dfb4bd4d5c1.mp4)): Leaving with a wind-up. It draws attention to something that should just go.
- **`amount-big`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/b50ab91147e397aacd17452f6110ce64.mp4)): Size runs 0% to 120% and back. Loud, cute, almost a burst.
- **`amount-medium`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/63a24ebb29fd68ced4a4f913ba1a1b4a.mp4)): The same move with a smaller range.
- **`amount-small`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/bf1d205e2506d3145a4d306403dfe85c.mp4)): A small range. Calm and elegant.
- **`no-fade`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/cd1adb9d16e914ce7a8f9c1403a26cb5.mp4)): Rows slide in from off screen at full strength. Abrupt.
- **`with-fade`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/28414ed88de38c5b8bb582ebecb0d3a8.mp4)): The same slide with a fade. The long travel feels gentler.
- **`curve-good`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/b1c03f86766328a41b34947369c5d132.mp4)): Smooth, wave-like curve. The normal choice.
- **`curve-spiky`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/369e65a3bfd70343d5ebe9c7e060b7b5.mp4)): Sharp point at the top of the curve. Feels jerky. Only for startling someone.
- **`curve-strong`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/521ddffdd6862cdc6c86029567232c5f.mp4)): The good curve pushed further: hangs, then moves fast. More playful.
- **`fast-short-slow-long`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/1147b6fb58df3f36efdfa32899ed7511.mp4)): The speeding-up part is short and the slowing-down part is long. That ratio is what feels good.
- **`tight-keys-small-change`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/3bc72f1a01e243672bce643217917faa.mp4)): Little time between keys, so the change is kept small.
- **`even-keys-balanced`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/c8aae786e15952dd2091671919860cd0.mp4)): Even keys, balanced curve.
- **`wide-keys-big-change`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/e525e7481862e3d3ed947a1d3117dee5.mp4)): A long first gap leaves room for a big change.
- **`size-small`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/2cdce9c27332261376e238f888d55be2.gif)): Small menu: up in about 0.13 seconds, settled by about 0.2.
- **`size-medium`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/91df7d004eef7ba7b95bf77559e8e29d.gif)): Half-width panel: settled by about 0.3 seconds.
- **`size-large`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/12/f32ab4271b0f14a84dbbe95859a174dd.gif)): Full-screen panel: settled by about 0.45 seconds. Mouse and giant: bigger things need more time.

## Patterns to avoid

Source: https://gameanimation.info/archives/1870

- **`looping-progress`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/63efcc37f8d6190f1c3392d40e11b354.gif)): A progress bar fills, empties and starts again. You learn nothing about how long is left.
- **`nagging-arrow`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/069ce0acbe7779fb6ecb3610abbceeb9.gif)): The "next" arrow bounces hard while you are trying to read.
- **`wrong-star`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/c90552ee68795fad8af5b41086db7d34.gif)): A badge blinks and a banner slides while the START button, the thing that matters, sits still.
- **`shouting-button`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/5db99c40ae2cb10ce6cdea1e2e9c97d6.gif)): START is already the biggest thing there and also sends out rings. Twice the emphasis, no extra information.
- **`jelly-panel`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/b66a4d63b7514ff3470785aac19a798e.gif)): The panel bends like jelly on the way in. You watch the bend and not the content.
- **`wrong-order`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/8a4f344c9fe696bcf503edb5bea6330b.gif)): The panel arrives first and the background dims after. You can't tell what happened.
- **`right-order`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/1a9216a6251744584870b4a51bba0fac.gif)): The fix: dim first, then bring in the panel.
- **`mismatched`** ([clip](https://gameanimation.info/wp-content/uploads/2020/06/8a2863fb4a4c31552e849329b96cc8b0.gif)): Side items and the top item arrive with different timing on one screen. It looks careless.

## The interface as part of the world

Source: https://gameanimation.info/archives/2126

- **`book-blink`** ([clip](https://gameanimation.info/wp-content/uploads/2020/07/d7d380f8819ce78643b278a82e2defb0.gif)): A book-style menu where the icons just vanish and reappear. It breaks the book.
- **`book-turn`** ([clip](https://gameanimation.info/wp-content/uploads/2020/07/707cf929f4afa0b85e855cca629dc331.gif)): The same menu, but the page turns.
- **`scroll-opens`** ([clip](https://gameanimation.info/wp-content/uploads/2020/07/f9d9001fff10bfc42a96b239651fbc5a.gif)): A panel drawn as a scroll unrolls, overshoots a little, and settles.
- **`scan-opens`** ([clip](https://gameanimation.info/wp-content/uploads/2020/07/ebc68865881c098f7a4b6ecbc909b0f1.gif)): A plain panel in a digital world: a line of light draws the frame, then it fills. No bounce.

## Directing attention

Source: https://gameanimation.info/archives/1539

- **`blink-fast`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/22_flashing_01.gif)): A small badge pulses quickly. Reads as "look now".
- **`blink-slow`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/22_flashing_02.gif)): A main button breathes slowly. Reads as "something good here".
- **`boss-warning`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/22_flashing_04-1.gif)): The whole screen pulses red under a warning banner before the enemy lands. Pressure, used once.
- **`notice-side`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/22_flashing_03.gif)): A notice slides in from the side and goes away by itself.
- **`notice-top`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/22_flashing_05.gif)): The same from the top. Eyes are good at noticing movement at the edges.

## Reaction and understanding

Source: https://gameanimation.info/archives/1696

- **`nothing`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/7d81a6cfa4aa626ca32e0e2e01ed6871.gif)): Tap. Nothing happens for over half a second, then the screen swaps. People tap again.
- **`press-only`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/07a46287b58d2e05b101acc5e63a106a.gif)): The button reacts at once, then the screens cross-fade.
- **`press-late`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/ec9eb086f613cfdd942d88cd5321ae4b.gif)): The button reacts late. The reaction no longer feels like yours.
- **`next-in-order`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/7114d4b82b1f1bc4377a42c135fab5f3.gif)): After the press, the new background comes first and the content second.
- **`old-leaves`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/b606be22fb011ff579b4b9316c2af92b.gif)): After the press, the old content clears out, then the new screen appears.
- **`full-order`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/c49b7b620c56bb0379fd00961ebb9a9b.gif)): Both together: press, old content leaves, new background, new content. The clearest version.
- **`with-loading`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/5967c520ed306a18e4854a7a3d5fad61.gif)): The gap between leaving and arriving is a natural place for a loading spinner.
- **`instant`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/15ac08e7e784f77ebba24d83820a8431.gif)): The fastest version: instant swap, no press reaction. The author's point is that fastest is not clearest.

## Making waits feel shorter

Source: https://gameanimation.info/archives/1727

- **`a-or-b`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/sample3.gif)): Two bounces of equal length. A is one slow bounce, B is many quick ones. The author expected B to feel longer, but most people polled said A, because it looks like being made to wait.
- **`bigger-feels-slower`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/Tile-2_1.gif)): A square grows across the screen. Large shapes seem to move more slowly.
- **`stutter`** ([clip](https://gameanimation.info/wp-content/uploads/2020/04/sample5_1.gif)): A ball with an uneven, sticking rhythm. Irritation makes time feel longer.

## Raising or lowering value

Source: https://gameanimation.info/archives/1767

- **`rare-plain`** ([clip](https://gameanimation.info/wp-content/uploads/2020/03/sample_1.gif)): The rarest prize with a plain reveal. It feels worth less.
- **`rare-grand`** ([clip](https://gameanimation.info/wp-content/uploads/2020/03/sample2.gif)): The rarest prize with light, rings and colour. It feels right.
- **`weed-grand`** ([clip](https://gameanimation.info/wp-content/uploads/2020/03/sample3_1.gif)): The same grand reveal, for a weed. It feels like a joke at your expense.
- **`too-long`** ([clip](https://gameanimation.info/wp-content/uploads/2020/05/141392ed17c83849f5ff54a39d2324c5.gif)): More than 20 seconds of spectacle that ends in a common prize.

## Case study: home screen

Source: https://gameanimation.info/archives/4611

- **`rough`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/10/GlowUIGuild_01_home_AE_1.mp4)): The rough pass: only position, size and rotation. Judge the direction here, before effects.
- **`full`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/10/16566c3d63ac66fa1ba5fce696f71ae0.mp4)): The full version: coloured wipe, blurred character coming into focus, button effects, sticky notes, a moving character.
- **`simple`** ([clip](https://grow-ui-guild.gameanimation.info/wp-content/uploads/2025/10/90f80471d9f2632a5d72253a10468423.mp4)): The simpler version. The author chose this one for the screen on its own, because the character should be the star.

## Case study: login bonus

Source: https://gameanimation.info/archives/4932

- **`pass-0`** ([clip](https://gameanimation.info/wp-content/uploads/2026/02/GlowUIGuild_02_login-bouns_0_1.mp4)): Pass 1: the row slides in flat, right to left. Movement idea only.
- **`pass-1`** ([clip](https://gameanimation.info/wp-content/uploads/2026/02/GlowUIGuild_02_login-bouns_1_1.mp4)): Pass 2: it comes in at an angle and turns to face you.
- **`pass-2`** ([clip](https://gameanimation.info/wp-content/uploads/2026/02/GlowUIGuild_02_login-bouns_2.mp4)): Pass 3: cards spin as they travel, past days are dimmed, and a CLAIM stamp marks the moment.
- **`pass-3`** ([clip](https://gameanimation.info/wp-content/uploads/2026/02/GlowUIGuild_02_login-bouns_3.mp4)): Pass 4: today's card starts blank and switches on like a monitor.
- **`final`** ([clip](https://gameanimation.info/wp-content/uploads/2026/02/2552c47f880fbc03ac4384de1096e705.mp4)): Final: only today's card is fully bright. Stamp lands, card flashes and tilts, then dims. The row slides along and the marker changes from TODAY to NEXT. The OK button stays away until the reward is finished.
- **`camera`** ([clip](https://gameanimation.info/wp-content/uploads/2026/02/SS-2026-02-13-0.28.17.mov)): A bonus: the camera flying around the finished set in 3D.
