// Example: "Your site is asleep". 11 seconds, vertical. Copy it and tell your own story, with your own character and name.
import { createSet, ease, ramp } from 'clay/set.js';
import { clay, lettering, piece, ball, box, coil } from 'clay/clay.js';
import { robot, browser, snail, COL, group } from 'clay/cast.js';
await Promise.all([document.fonts.load("40px 'Archivo Black'"), document.fonts.load("800 40px Poppins")]);
const K = createSet({ background: '#8c3a30', camera: { target: [0, 8.6, 0], dist: 52, pitch: 9 } }), { S, cam } = K;
const floor = K.floor(clay('#93402f', { gloss: 0.3, lumps: 0.45 })), T1 = 3.5, T2 = 7.3, END = 11;
const put = (o, x, y, z, e = 1) => { o.position.set(x, y, z); o.scale.setScalar(e); S.add(o); return o; };
const letters = (r, t, o = {}) => r.userData.letters.forEach((l, i) => { K.enter(l, t + i * 0.07, { dur: 0.5, audible: i % 2 === 0, ...o }); K.jitter(l, 0.01, 0.01); });


// 1. asleep (and a snail overtakes it)
const w = put(browser(), 1.15, 0, 0, 1.1), r1 = put(lettering('YOUR SITE', { height: 2.9, width: 11.2, seed: 2 }), 0, 15.9, 0), r2 = put(lettering('IS ASLEEP', { height: 2.6, width: 11.4, color: COL.yellow, seed: 3 }), 0, 12.9, 0.4);
letters(r1, 0.0, { exit: T1 }); letters(r2, 0.6, { exit: T1 + 0.1 });
const zs = [0.9, 1.2, 1.6].map((e, i) => { const z = put(lettering('Z', { height: e, seed: 9 + i, color: COL.bone }), 0, 0, 0); K.animate((t) => { const k = ((t * 0.45 + i / 3) % 1); z.visible = t < T1 + 0.4; z.position.set(3.0 + k * 1.9 + Math.sin(k * 7) * 0.3, 8.2 + k * 2.9, 1.2); z.scale.setScalar(0.35 + k * 0.7); z.rotation.z = -0.25 + 0.3 * Math.sin(k * 6 + i); }); return z; });
const ca = put(snail(), -8, 0, 6.2, 0.95); K.animate((t) => { const p = t * 2.1, e = 0.5 + 0.5 * Math.sin(p * 4.2); ca.position.x = -5.6 + p + 0.12 * Math.sin(p * 4.2); ca.scale.set(0.95 * (1 + 0.1 * e), 0.95 * (1 - 0.06 * e), 0.95); ca.visible = t < T2 && ca.position.x < 9; });


// 2. the robot arrives, knocks and wakes it up
const KNOCK = T1 + 1.75, rb = put(robot(), -3.35, 0, 4.6, 0.92); rb.rotation.y = 0.55; rb.assemble(K, T1 + 0.05); const mauve = K.THREE && new K.THREE.Color(COL.mauve), awakeCol = new K.THREE.Color(COL.teal);
K.animate((t) => { const d = ramp(t, KNOCK, 0.4), poke = ease(ramp(t, KNOCK - 0.55, 0.3)) * (1 - ease(ramp(t, KNOCK + 0.25, 0.5))), g = ease(ramp(t, KNOCK + 0.55, 0.4)); rb.visible = t >= T1 && t < T2;
  rb.armR.rotation.set(-1.25 * poke, 0, 0.22 + 0.75 * poke + 2.35 * g); rb.elbowR.rotation.z = 0.35 * g + 0.4 * g * Math.sin(t * 11); rb.head.rotation.z = -0.1 * poke + 0.09 * g * Math.sin(t * 8); rb.face(t < KNOCK - 0.4 ? 'open' : t < KNOCK + 0.45 ? 'closed' : 'happy');
  const thud = t >= KNOCK ? Math.exp(-(t - KNOCK) * 4.5) * Math.sin((t - KNOCK) * 19) : 0, res = 0.022 * Math.sin(t * 2.6); w.state(t < KNOCK + 0.08 ? 'asleep' : 'awake'); w.scale.set(1.1 * (1 - 0.16 * thud - res / 2), 1.1 * (1 + 0.24 * thud + (d ? 0 : res)), 1.1); w.rotation.z = t < KNOCK ? 0.025 * Math.sin(t * 1.3) : 0.03 * Math.sin(t * 9) * ease(ramp(t, KNOCK + 0.6, 0.3)); w.visible = t < T2; w.frame.material.color.lerpColors(mauve, awakeCol, ease(d));
  const v = Math.max(0, t - KNOCK); w.hat.position.set(-1.6 + v * 5.5, 6.55 + v * 13 - v * v * 15, v * 2); w.hat.rotation.z = 0.14 - v * 5; w.hat.visible = v < 1.4; });
K.sound(KNOCK, 'thud', 1); const r3 = put(lettering('WAKE UP!', { height: 2.6, width: 11.6, color: COL.yellow, seed: 5 }), 0, 14.6, 0.4); letters(r3, KNOCK + 0.25);
const r5 = put(lettering('KNOCK KNOCK', { height: 2.4, width: 11.4, seed: 11 }), 0, 14.4, 0.4); letters(r5, T1 + 0.75, { exit: KNOCK + 0.05 }); K.sound(KNOCK - 0.18, 'thud', 0.6);


// scene change: a huge ball rolls up until it covers the lens
const wipe = put(piece(ball(0, 0, 0, 5), COL.orange, { h: 0.3, wobble: 0.16 }), 0, 0, 0); K.animate((t) => { const k = ramp(t, T2 - 0.45, 0.45), s = ramp(t, T2, 0.42); wipe.visible = k > 0 && s < 1; wipe.position.set(s * 26 - (1 - ease(k)) * 13, 7.4 - (1 - k) * 2.5, 6 + k * 22); wipe.rotation.set(k * 2, s * 2, -k * 3 - s * 3); }); K.sound(T2 - 0.4, 'roll', 1);


// 3. closing card
const c1 = put(lettering('MADE BY', { height: 1.8, width: 10, seed: 6 }), 0, 16.4, 0), c2 = put(lettering('COSTACX', { height: 2.7, width: 11.4, color: COL.orange, seed: 7 }), 0, 12.6, 0.5), c3 = put(lettering('costacx.com', { height: 1.6, width: 10.4, color: COL.yellow, font: "'Poppins'", weight: 800, seed: 8 }), 0, 9.6, 0.8), r4 = put(robot(), 0, 0, 2.4, 1.2);
letters(c1, T2 + 0.3); letters(c2, T2 + 0.75, { mode: 'drop', height: 12 }); letters(c3, T2 + 1.6);
K.animate((t) => { const f = t >= T2; floor.material.color.set(f ? '#1f5b66' : '#93402f'); [c1, c2, c3, r4].forEach((o) => { o.visible = f; }); [r1, r2, r3, r5].forEach((o) => { o.visible = !f; }); const u = t - T2, g = ease(ramp(u, 0.4, 0.4)), b = Math.abs(Math.sin(u * 5)) * 0.35 * ramp(u, 2.3, 0.3); r4.position.y = b; r4.scale.set(1.2 * (1 - b * 0.1), 1.2 * (1 + b * 0.16), 1.2); r4.armR.rotation.z = 0.22 + 2.35 * g; r4.elbowR.rotation.z = 0.35 + 0.5 * Math.sin(u * 10) * g; r4.armL.rotation.z = -0.22 - 0.35 * g; r4.head.rotation.z = 0.07 * Math.sin(u * 5); r4.face(u % 1.7 > 1.55 ? 'closed' : 'happy'); });
[w, rb, r4].forEach((o) => K.jitter(o, 0.004, 0.012));
K.animate((t) => { cam.dist = t < T2 ? 52 - 2 * ease(t / T2) : 52 - 2 * ease((t - T2) / 3.5); });
K.action(END);
