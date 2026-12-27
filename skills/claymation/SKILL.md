---
name: claymation
description: >-
  Builds claymation videos, animations and 3D scenes in code: sculpted plasticine / modeling clay volumes with
  fingerprints, chubby clay letters, balls that morph into objects and 12-poses-per-second stop-motion, exported as MP4
  (vertical 9:16 or any size). Use when something should look like clay, plasticine, modeling clay, claymation or
  handmade stop-motion, or when the user asks for plastilina or arcilla. Not for paper or cardboard looks, nor for
  editing existing footage.
license: MIT
metadata:
  author: Ricardo Xalma (CostaCX)
  version: "1.0.0"
---

# Claymation

A clay model photographed pose by pose, drawn entirely in code (three.js). It needs no images, though they can serve as a model. The macro lens and soft shadows come from xikhar's papercraft skill (MIT); the modelling, material and motion are its own.

Answer, and write the lettering, in the user's language.

## The seven rules

1. **Volume, never sheets.** Everything comes from balls, coils, pucks and blocks with round edges. If something looks cut out, it is wrong.
2. **Pieces stuck together.** One colour, one piece. Smear the joint (`blend(0.3, …)`) within a colour; between colours, one piece visibly sits on another.
3. **A hand was here.** Slightly uneven edges, crooked letters, fingerprints. In moderation: if you notice the prints before the character, lower `CLAY.prints`.
4. **Twelve poses per second.** Nothing glides. All motion goes inside `K.animate`, which already receives stepped time.
5. **Squash and stretch.** What lands squashes, what jumps stretches, and the volume stays the same.
6. **Things are born from a ball.** No fades, no transparency. Faces are swapped whole, as in real stop-motion.
7. **Tabletop studio light.** One large warm light from the side, a broad soft highlight. Neither mirror nor dead matte.

## Steps

1. **Story** in three or four beats, each with an action that reads without sound. Ask for the brand, the closing card and the exact wording if the user has not given them.
2. **Copy** `assets/` to a working folder and write your own `template/scene.js`. The bundled one ("Your site is asleep") is a CostaCX example: change the story, colours, objects, character, name and website. Never leave "COSTACX" or its robot in someone else's video.
3. **Model** what is missing: `references/modelling.md`.
4. **Contact sheet:** `python3 scripts/capture.py FOLDER/template sheet 0.5 2 4 …` takes seconds. Look at one full-size frame too: `sheet 2 --size 1080x1920 --stills`.
5. **Fix things here,** using the list below.
6. **Video:** `python3 scripts/capture.py FOLDER/template video` writes `video.mp4` at 1080×1920 and 24 fps, with clay sounds. Without a graphics card, allow about 2 s per pose: a little over 4 minutes for 11 s of video.
7. **Deliver** after looking at a strip of frames from the finished file.

## If the user gives reference images

Use them for proportions, colours and features, not as a texture. Take the image apart into volumes (a head is an egg, an arm is a coil), write down the colours, and compare the two side by side. Model the user's own character or logo faithfully; do not copy third-party ones.

## Before rendering

- [ ] Every scene reads as a thumbnail, without sound.
- [ ] Lettering is large, within ±5.8 units of the centre, and something happens at least every second and a half.
- [ ] For vertical social video: nothing important in the bottom fifth or against the right edge, where the app puts its buttons.
- [ ] No character is cut off by the frame or covers another one's face.
- [ ] The backdrop is smoother than the characters (`lumps: 0.45`); otherwise it looks like stucco.
- [ ] Everything rests on the floor and casts a shadow.
- [ ] The console shows no errors.

## Using it inside another pipeline

`set.js` exposes `window.__claymation` with `restart()`, `advance(seconds)`, `paint()` and `flapEvents` (sounds and their times), and sets `window.__ready` when built. For a 30 fps video use `poses: 15` or `10`, so that poses land on whole frames.

## Requirements

`pip install -r scripts/requirements.txt`, Chrome or Chromium, and ffmpeg. three.js and the fonts are included, so it works offline.
