# Modelling and moving

Units: the robot is 7 tall; a vertical frame shows about ±6 across at the centre; larger `z` is closer.

## Shapes (`clay.js`)

| Function | What it is |
|---|---|
| `ball(x,y,z,r)` · `egg(x,y,z,rx,ry,rz)` | sphere, ellipsoid |
| `box(x,y,z,width,height,depth,round)` | block with round edges |
| `puck(x,y,z,radius,thickness,'x'/'y'/'z')` | flattened ball: buttons, wheels, ear pads |
| `coil([[x,y,z],…], r)` | a roll through those points; `[r0,r1]` tapers it. Smiles, arms, cables |
| `blend(k, …)` | sticks shapes together; `k` is how far the joint is smeared |
| `carve(A,B,k)` · `intersect(A,B,k)` | press B into A · keep what they share |
| `tilt(F, angle, cx, cy)` | rotates in the plane of the screen |
| `cutout(w,h, g => …)` | inflates any white canvas drawing: icons, logos |

`piece(shape, color, {h, wobble, gloss, marble})` turns a shape into an object. `h` is the mesh cell size: 0.08 is normal, 0.05 for details, 0.1 or more for big things (half the `h` takes eight times longer). Anything thinner than `2h` disappears. `marble` is a second, badly kneaded colour.

`lettering('TEXT', {height, width, color, colors, font, weight})` makes one piece per letter, in `userData.letters`.

Bundled fonts: `'Archivo Black'` (weight 400) and `'Poppins'` (weight 800), Latin with accents. For another font, add its `@font-face` to `index.html` and wait for it with `document.fonts.load(...)` before creating the lettering.

## Cast (`cast.js`)

- `robot()`: an example articulated robot. It is a CostaCX character, so design your own for what you publish. `face('happy'|'open'|'closed'|'surprised')`, `assemble(K, t)`, and the joints `head`, `body`, `armL/R`, `elbowL/R`, `legL/R`. To wave: `armR.rotation.z = 2.5` and move the elbow. To point forward: `armR.rotation.x = -1.25`.
- `browser()`: a browser window with a face and feet. `state('asleep'|'awake')`, `hat`, `frame`.
- `snail()`. `COL`: the palette.

## The set (`set.js`)

```js
const K = createSet({ background: '#8c3a30', poses: 12, camera: { target: [0, 8.6, 0], dist: 52, pitch: 9 } });
K.floor(clay('#93402f', { gloss: 0.3, lumps: 0.45 }));
K.S.add(obj);
K.enter(obj, 1.2, { mode: 'ball', exit: 3 });   // 'ball' | 'drop' | 'grow'
K.animate((t) => { obj.rotation.z = 0.1 * Math.sin(t * 6); });
K.jitter(obj);             // the hand never leaves it quite the same
K.sound(2, 'thud');        // squish | pop | thud | roll
K.action(11);              // duration; always last
```

`CLAY` changes all the clay at once: `prints`, `thumb` (fingertip size), `lumps`, `skin` (light bleeding through).

## Mistakes already made

- Animating the scale of an object that uses `K.enter`: they fight. Put the object in a group and animate the group.
- A hat or lid with a ball inside pokes out underneath: flatten it with `egg`.
- A backdrop as lumpy as the pieces steals the attention.
- Thin fonts turn into wire: use weight 800 or Archivo Black.
- `Math.random` or wall-clock time makes every render different: use `seeded(seed)`.
