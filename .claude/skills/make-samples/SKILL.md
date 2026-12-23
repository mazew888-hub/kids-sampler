---
name: make-samples
description: Make an Echo Pop sample to look at or listen to, such as a mock-up, a moving clip or a short sound, without touching the app. Use when a design, motion or sound idea needs showing before it is described or built.
---

# Make a sample

A sample is something the user can see or hear before anything is built. It is always Proposed until the user approves it.

## Where it goes
- Make samples outside this repository, in a folder such as `/tmp/echo-pop-samples/<page>/`. This repository is public, and samples can include other artists' reference images.
- Never edit `index.html`, the other app pages, `sounds/` or `docs/` to make a sample. To try something on the real page, copy the files into the sample folder and change the copy.
- Never commit, push, merge or deploy.
- Hand the Producer the full path of each file, and the source files that made it. The Producer shows it to the user and saves it in the Design archive.

## Get the tools
Run `PY=$(bash tools/setup_tools.sh)`. It prints a Python with Playwright, Pillow, NumPy, OpenCV and SciPy. `ffmpeg` makes clips and GIFs. Check it exists before relying on it.

- **Today's screen:** serve the app with `python3 -m http.server 8765`, then `"$PY" tools/page_shot.py <page> <out.png>`.
- **A clip of today's app:** `"$PY" tools/film_clip.py <out.mp4>`.

## Start from what was approved
1. Read `docs/design/approved-register.md` for the page.
2. Open the page's folder in the Design archive on the user's PC (see "Archive every stage" in `CLAUDE.md`). If you can't reach it, ask the Producer for the files. Never redraw an approved design from its description.
3. The recovered mock-up scripts expect `/home/claude/nb`, `/home/claude/epboard` and some files in `/tmp` that were not recovered. `pixkit.py` is missing too, so `nb_pages.py`, and `real_piano.py` which uses it, will not run as they are. Use their pictures and settings as the reference, and say so if you had to rebuild something.

## Make it
- **One sample, one moment.** Not a whole page.
- **Pictures:** put today's screen beside the new one. Use iPhone and iPad sizes.
- **Motion:** make a playing GIF as well as the source. Never offer a still as proof of motion.
- **Sound:** make a short WAV and say what it was made from. No agent can hear it, so report only what was measured, and leave how it sounds to the user.
- Build from a reference the user gave. Name it. Do not invent a generic effect.

## Before handing it over
Open every picture, and several frames of every clip, and compare them with the reference. List what is wrong with it, not only what works. Name anything you could not check, such as speed on a real iPad.
