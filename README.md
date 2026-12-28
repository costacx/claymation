# Claymation

**A claymation skill for AI agents.** Ask for a scene and get a stop-motion video that looks sculpted by hand out of plasticine, fingerprints included. All in code: no image generator, no 3D software, no footage.

<p align="center"><a href="https://skillshubmcp.com/en/skill/videos/"><img src="https://raw.githubusercontent.com/costacx/claymation/main/media/skillshub-videos-en.jpg" width="800" alt="SkillsHub MCP: Claude skills for making videos. Styles, skills and tools to create, animate and edit"></a></p>

<p align="center"><b>Looking for many more styles?</b> Visit <a href="https://skillshubmcp.com/en/skill/videos/">SkillsHub MCP</a>: visual styles, skills and tools to create, animate and edit videos with Claude, each one with its own page.</p>

<p align="center"><img src="media/demo.webp" width="300" alt="A clay browser window sleeps in a nightcap while a snail overtakes it; a clay robot knocks and wakes it up"></p>

<p align="center"><a href="media/demo.mp4">Watch the full video with sound</a></p>

<p align="center"><img src="media/storyboard.jpg" width="800" alt="Ten frames of the example video, from the sleeping website to the closing card"></p>

## Install

```bash
npx skills add costacx/claymation
```

Or copy `skills/claymation/` into your agent's skills folder. In the Claude app, zip that folder and upload it as a skill.

## Ask for it

- "Make a 10-second vertical video in claymation: a coffee cup that is too tired to get up."
- "Turn my logo into modeling clay and have it roll in as a ball."
- "Same script as my last video, but in plasticine."

## What it does

- **Sculpted volume.** Shapes melt into each other like clay when you smear a joint with your thumb.
- **A clay material.** Fingerprints, dents, uneven colour and a soft studio highlight.
- **Stop-motion timing.** 12 poses per second, squash and stretch, and prints that shift as if someone had just touched them.
- **Balls that become things.** Every piece can grow out of a ball and be squashed away again.
- **Chubby lettering** from any bold font, and any drawing or icon inflated into clay.
- **MP4 export** with synthesised squish, pop and thud sounds.

## Try it without an agent

You need Python, Chrome and ffmpeg.

```bash
pip install -r skills/claymation/scripts/requirements.txt
python3 skills/claymation/scripts/capture.py skills/claymation/assets/template sheet   # contact sheet
python3 skills/claymation/scripts/capture.py skills/claymation/assets/template video   # 1080x1920 MP4
```

The example took about 4.5 minutes to render on two CPU cores with no graphics card.

To play it live, run `python3 -m http.server -d skills/claymation/assets` and open `http://localhost:8000/template/`.

## A taste of the code

Save this as `scene.js` in a copy of the `template` folder:

```js
import { createSet } from 'clay/set.js';
import { clay, piece, blend, carve, box, egg, coil } from 'clay/clay.js';

const K = createSet({ background: '#235564', camera: { target: [0, 2.6, 0], dist: 24, pitch: 30 } });
K.floor(clay('#1f5b66', { lumps: 0.45 }));

const body = carve(box(0, 1.6, 0, 3.2, 3.2, 3.2, 0.7), egg(0, 3.4, 0, 1.2, 1.5, 1.2));
const handle = coil([[1.4, 2.4, 0], [2.4, 2.3, 0], [2.4, 1.1, 0], [1.4, 1, 0]], 0.28);
const cup = piece(blend(0.3, body, handle), '#ee6f1c');
K.S.add(cup);

K.enter(cup, 0.3);   // from a ball to a cup
K.action(4);         // 4 seconds
```

More in [`SKILL.md`](skills/claymation/SKILL.md) and the [modelling reference](skills/claymation/references/modelling.md).

## Credits

Made by Ricardo Xalma, [CostaCX](https://costacx.com). Inspired by [papercraft](https://github.com/xikhar/papercraft) by xikhar, whose soft shadows and macro lens it uses.

MIT licensed. See [NOTICE](NOTICE.md) for third-party parts and the CostaCX brand.

## ¿Hablas español?

<p align="center"><a href="https://skillshubmcp.com/skill/videos/"><img src="https://raw.githubusercontent.com/costacx/claymation/main/media/skillshub-videos-es.jpg" width="800" alt="SkillsHub MCP: skills de Claude para hacer vídeos. Estilos, skills y herramientas para crear, animar y editar"></a></p>

<p align="center"><b>¿Buscas muchos más estilos?</b> Entra en <a href="https://skillshubmcp.com/skill/videos/">SkillsHub MCP</a>: estilos visuales, skills y herramientas para crear, animar y editar vídeos con Claude, cada uno con su ficha.</p>
