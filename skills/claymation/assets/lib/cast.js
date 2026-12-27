// claymation / lib/cast.js: ready-made characters and objects. In units: the robot is about 7 tall.
import * as THREE from 'three';
import { ball, egg, box, puck, coil, blend, carve, intersect, piece, clay, lettering } from './clay.js';
export const COL = { cream: '#ecd0a4', orange: '#ee6f1c', navy: '#1f3340', cyan: '#35d3e6', teal: '#2b8f94', red: '#bf3126', yellow: '#f2b632', bone: '#f6ead2', mauve: '#9a8794', pink: '#e88f86', green: '#6d9a4a' };
const group = (x, y, z, ...o) => { const g = new THREE.Group(); g.position.set(x, y, z); if (o.length) g.add(...o); return g; };
const arc = (x, y, r, a0, a1, z, n = 9) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; return [X, Y, typeof z === 'function' ? z(X, Y) : z]; });

/** The CostaCX robot (example character: see NOTICE.md). r.face('happy' | 'open' | 'closed' | 'surprised') swaps the whole face,
 *  as in real stop-motion. Joints: r.head, r.body, r.armL, r.armR, r.elbowL, r.elbowR, r.legL, r.legR */
export function robot({ color = COL.cream, accent = COL.orange } = {}) {
  const r = group(0, 0, 0), B = [2.05, 1.62, 1.6], zc = (x, y) => Math.sqrt(Math.max(0.02, 1 - (x / B[0]) ** 2 - ((y - 1.45) / B[1]) ** 2)) * B[2];
  const shell = blend(0.3, egg(0, 1.45, 0, ...B), box(0, 1.35, 0, 2.9, 2.2, 2.3, 0.9));
  const opening = box(0, 1.42, 1.6, 2.95, 1.95, 2.6, 0.85);
  const head = group(0, 3.75, 0, piece(carve(shell, intersect(opening, ball(0, 1.42, 9.05, 8), 0.05), 0.16), color, { wobble: 0.06 }),
    piece(intersect(intersect(egg(0, 1.45, -0.06, 2.06, 1.62, 1.62), box(0, 1.42, 1.6, 2.86, 1.86, 2.4, 0.8), 0.14), ball(0, 1.42, 0, 9), 0.05), COL.navy, { wobble: 0.03, gloss: 0.62 }),
    piece(blend(0, puck(-2.0, 1.35, 0, 0.72, 0.55, 'x'), puck(2.0, 1.35, 0, 0.72, 0.55, 'x')), accent), piece(coil(arc(0, 1.45, 1.66, 2.05, 1.09, -0.05), 0.24), accent, { wobble: 0.06 }));
  const zo = (x, y) => zc(x, y) + 0.04, cyan = clay(COL.cyan, { seed: 5, gloss: 0.6 }); cyan.emissive.set('#0b5c68'); const cr = (f) => piece(f, null, { mat: cyan, h: 0.05, wobble: 0.02 });
  const faces = { happy: cr(blend(0, coil(arc(-0.68, 1.25, 0.34, 2.9, 0.24, zo), 0.095), coil(arc(0.68, 1.25, 0.34, 2.9, 0.24, zo), 0.095))), open: cr(blend(0, egg(-0.68, 1.42, zo(-0.68, 1.42), 0.22, 0.33, 0.12), egg(0.68, 1.42, zo(0.68, 1.42), 0.22, 0.33, 0.12))), closed: cr(blend(0, coil([[-0.98, 1.4, zo(-0.98, 1.4)], [-0.4, 1.4, zo(-0.4, 1.4)]], 0.085), coil([[0.4, 1.4, zo(0.4, 1.4)], [0.98, 1.4, zo(0.98, 1.4)]], 0.085))), surprised: cr(blend(0, coil(arc(-0.68, 1.45, 0.24, 0, 6.28, zo, 14), 0.08), coil(arc(0.68, 1.45, 0.24, 0, 6.28, zo, 14), 0.08))) };
  Object.values(faces).forEach((c) => head.add(c)); r.face = (n) => { for (const k in faces) faces[k].visible = k === n; }; r.face('happy');
  const body = group(0, 1.35, 0, piece(blend(0.35, egg(0, 1.2, 0, 1.18, 1.3, 0.98), egg(0, 0.45, 0, 0.98, 0.72, 0.85)), color, { wobble: 0.06 }), piece(puck(0, 1.45, 0.95, 0.47, 0.26, 'z'), accent, { h: 0.06, wobble: 0.03 }), piece(puck(0, 2.42, 0, 0.55, 0.4, 'y'), COL.navy));
  const arm = (s) => { const hand = piece(blend(0.16, egg(0, -1.18, 0, 0.42, 0.5, 0.34), coil([[-0.24 * s, -0.98, 0.1], [-0.52 * s, -1.22, 0.16]], 0.15)), color, { h: 0.06, wobble: 0.04 }), forearm = piece(coil([[0, -0.1, 0], [0, -0.72, 0]], [0.3, 0.37]), color, { h: 0.06, wobble: 0.04 }), elbow = group(0, -1.05, 0, forearm, hand, piece(ball(0, 0.0, 0, 0.27), COL.navy, { h: 0.06, wobble: 0.02 })), shoulder = group(1.2 * s, 3.05, 0, piece(coil([[0, 0, 0], [0, -0.82, 0]], [0.44, 0.34]), color, { h: 0.06, wobble: 0.04 }), elbow); return [shoulder, elbow]; };
  const [bI, cI] = arm(-1), [bD, cD] = arm(1); const leg = (s) => group(0.58 * s, 1.5, 0, piece(blend(0.25, coil([[0, 0, 0], [0, -0.85, 0]], [0.46, 0.5]), box(0, -1.14, 0.2, 1.08, 0.72, 1.5, 0.34)), color, { wobble: 0.05 }), piece(puck(0, -1.16, 0.93, 0.27, 0.2, 'z'), accent, { h: 0.05, wobble: 0.02 }));
  const pI = leg(-1), pD = leg(1); r.add(pI, pD, body, bI, bD, head); Object.assign(r, { head: head, body, armL: bI, armR: bD, elbowL: cI, elbowR: cD, legL: pI, legR: pD }); bI.rotation.z = -0.22; bD.rotation.z = 0.22;
  /** Builds itself piece by piece out of balls, starting at t */
  r.assemble = (K, t, stagger = 0.12) => [pI, pD, body, bI, bD, head].forEach((p, i) => K.enter(p, t + i * stagger, { mode: i === 5 ? 'drop' : 'ball', height: 5, dur: 0.5 })); return r; }

/** A website with a face: a browser window with feet. b.state('asleep' | 'awake'), b.hat, b.frame */
export function browser({ color = COL.mauve } = {}) {
  const g = group(0, 0, 0), z = 0.62, frame = piece(box(0, 3.75, 0, 8.2, 6, 1.1, 0.5), color, { h: 0.1, wobble: 0.09 }), page = piece(box(0, 3.2, 0.5, 7.2, 4.1, 0.5, 0.24), COL.bone, { h: 0.09, wobble: 0.05 }), url = piece(coil([[-1.3, 6.0, z], [3.1, 6.0, z]], 0.26), COL.bone, { h: 0.07, wobble: 0.03 }); g.add(frame, page, url);
  [COL.red, COL.yellow, COL.green].forEach((c, i) => g.add(piece(ball(-3.45 + i * 0.68, 6.0, z, 0.27), c, { h: 0.06, wobble: 0.03 }))); [-1, 1].forEach((s) => g.add(piece(box(1.9 * s, 0.4, 0.5, 1.5, 0.9, 2, 0.4), COL.navy)));
  const f = (F, c, h = 0.055) => piece(F, c, { h, wobble: 0.02 }), y = 3.5, zz = 0.8, D = group(0, 0, 0, f(blend(0, coil(arc(-1.55, y + 0.3, 0.62, 3.5, 5.92, zz), 0.12), coil(arc(1.55, y + 0.3, 0.62, 3.5, 5.92, zz), 0.12)), COL.navy), f(carve(egg(0, 2.35, zz, 0.42, 0.34, 0.2), egg(0, 2.35, zz + 0.25, 0.24, 0.18, 0.2), 0.08), COL.navy)), E = group(0, 0, 0, f(blend(0, egg(-1.55, y, zz, 0.78, 0.86, 0.36), egg(1.55, y, zz, 0.78, 0.86, 0.36)), '#fffaf0'), f(blend(0, egg(-1.42, y - 0.02, zz + 0.32, 0.38, 0.44, 0.16), egg(1.42, y - 0.02, zz + 0.32, 0.38, 0.44, 0.16)), COL.navy), f(blend(0, ball(-1.28, y + 0.16, zz + 0.47, 0.11), ball(1.56, y + 0.16, zz + 0.47, 0.11)), '#ffffff'), f(intersect(puck(0, 2.62, zz, 1.0, 0.3, 'z'), box(0, 1.9, zz, 4, 1.44, 2, 0.05), 0.12), COL.navy), f(egg(0, 1.95, zz + 0.12, 0.5, 0.22, 0.14), COL.red)), col = f(blend(0, egg(-2.75, 2.5, zz, 0.42, 0.28, 0.14), egg(2.75, 2.5, zz, 0.42, 0.28, 0.14)), COL.pink); g.add(D, E, col);
  const go = group(-1.6, 6.55, 0, piece(blend(0.35, coil([[0, 0.75, 0], [0.1, 1.4, 0], [-0.7, 2.2, 0], [-1.9, 2.0, 0.1]], [0.98, 0.25]), egg(0, 0.5, 0, 1.12, 0.6, 1.0)), COL.teal), piece(puck(0, 0.15, 0, 1.42, 0.62, 'y', 0.3), COL.bone), piece(ball(-2.1, 1.75, 0.15, 0.48), COL.bone, { wobble: 0.1 })); go.rotation.z = 0.14; g.add(go);
  g.hat = go; g.frame = frame; g.state = (e) => { D.visible = e === 'asleep'; E.visible = e !== 'asleep'; }; g.state('asleep'); return g; }

export function snail() { const g = group(0, 0, 0), P = []; for (let i = 0; i <= 44; i++) { const a = i * 0.36, r = 1.05 * Math.exp(-a * 0.115); P.push([Math.cos(a - 1.4) * r, 1.5 + Math.sin(a - 1.4) * r, 0.25 + a * 0.012]); }
  g.add(piece(blend(0.3, coil([[-1.9, 0.26, 0], [0.8, 0.32, 0], [1.75, 0.5, 0], [2.0, 1.35, 0]], [0.2, 0.42]), ball(2.05, 1.5, 0, 0.5)), COL.yellow), piece(puck(0, 1.5, 0, 1.12, 0.7, 'z'), COL.red), piece(coil(P, [0.3, 0.13]), COL.orange, { h: 0.06, wobble: 0.03 }));
  [0, 0.42].forEach((d) => g.add(piece(coil([[1.95 + d, 1.8, 0.1 - d * 0.4], [2.05 + d * 1.5, 2.5, 0.15 - d * 0.4]], 0.09), COL.yellow, { h: 0.05, wobble: 0.01 }), piece(ball(2.05 + d * 1.5, 2.6, 0.2 - d * 0.4, 0.21), '#fffaf0', { h: 0.05, wobble: 0.01 }), piece(ball(2.12 + d * 1.5, 2.62, 0.38 - d * 0.4, 0.1), COL.navy, { h: 0.04, wobble: 0 }))); g.add(piece(coil(arc(2.18, 1.5, 0.2, 3.6, 5.8, 0.46), 0.05), COL.navy, { h: 0.035, wobble: 0 })); return g; }
export { group, arc };
