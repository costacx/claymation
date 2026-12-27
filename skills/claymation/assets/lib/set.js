// claymation / lib/set.js: the film set. Backdrop, lights, camera, lens and the stop-motion clock.
import * as THREE from 'three';
import { enableSoftShadows, PaperPost } from './lens.js';
import { CLAY, seeded, noise } from './clay.js';

export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const ramp = (t, a, d) => Math.min(1, Math.max(0, (t - a) / d));

/** poses: pictures per second the animator takes (12 is classic; 15 or 10 for a 30 fps video). size: [width, height] */
export function createSet({ background = '#235564', poses = 12, size = null, camera = {}, light = {}, lens = {} } = {}) {
  const Q = new URLSearchParams(location.search), [W, A] = Q.get('size') ? Q.get('size').split('x').map(Number) : size || [1080, 1920];
  const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, A, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap; document.body.appendChild(R.domElement);
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(26, W / A, 5, 160);
  // light tent: broad soft reflections, like a tabletop shoot
  const E = new THREE.Scene(); E.background = new THREE.Color('#5a554f'); const panel = (x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i * 0.96, i * 0.9), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); }; panel(-6, 6, 4, 6, 5, 5); panel(7, 3, 5, 3, 7, 1.6); panel(0, 8, -4, 8, 3, 2);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(E, 0.05).texture;
  const L = { keyColor: '#fff0dc', kc: 2.9, dir: [-0.75, 1.05, 0.85], fillColor: '#dfe8ff', kr: 0.6, sky: '#fff4e6', floor: background, kh: 0.65, softness: 0.22, box: 20, ...light };
  const key = new THREE.DirectionalLight(L.keyColor, L.kc), T0 = new THREE.Vector3(0, 7, 0); key.position.copy(T0).addScaledVector(new THREE.Vector3(...L.dir).normalize(), 60); key.target.position.copy(T0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -L.box, right: L.box, top: L.box, bottom: -L.box, near: 20, far: 100 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.06;
  const fill = new THREE.DirectionalLight(L.fillColor, L.kr); fill.position.set(8, 6, 14); const hemi = new THREE.HemisphereLight(L.sky, L.floor, L.kh); S.add(key, key.target, fill, hemi); enableSoftShadows(key, { softness: L.softness, maxPenumbra: 1.6, sheet: 0.1 });
  // curved backdrop (cyclorama) with the waves of having been spread by hand
  const cic = new THREE.PlaneGeometry(90, 90, 180, 180), P = cic.attributes.position; const zf = -11, r = 7; for (let i = 0; i < P.count; i++) { const x = P.getX(i), s = P.getY(i) + 45; let y, z; const L1 = 45 + zf * -1 - r, a = (s - L1) / r; if (s < L1) { y = 0; z = 45 - s; } else if (a < Math.PI / 2) { y = r - Math.cos(a) * r; z = 45 - L1 - Math.sin(a) * r; } else { y = r + s - L1 - r * Math.PI / 2; z = 45 - L1 - r; }
    const o = 0.16 * noise(x * 0.35, y * 0.35, z * 0.35 + 9); P.setXYZ(i, x, y - 0.12 + (s < L1 ? o : 0), z + (s < L1 ? 0 : o * 2)); } cic.computeVertexNormals();
  const post = new PaperPost(R, S, C, { focusBand: 0.3, ramp: 0.5, maxBlur: 11, depthWeight: 1, highlightBoost: 0.2, edgeLine: 0, ao: 1.0, aoRadius: 1.1, aoTint: '#4a2c24', exposure: 0.8, tint: [1.01, 1, 0.985], saturation: 1.06, contrast: 1.05, greenDesat: 0, shadowTint: '#241018', shadowLift: 0.02, hazeAmount: 0, falloff: 0.08, falloffTint: 0.03, vignette: 0.16, vignetteColor: '#1a0f14', grain: 0.014, sharpen: 0.22, ...lens }); post.setSize(W, A);
  const cam = { target: [0, 8, 0], dist: 50, pitch: 10, yaw: 0, focus: null, ...camera };
  const K = { THREE, S, C, R, post, cam, W, A, poses, lights: { key, fill, hemi }, events: [], t: 0, pose: -1 }, hooks = [];
  K.floor = (mat) => { const m = new THREE.Mesh(cic, mat); m.receiveShadow = true; S.add(m); K.background = m; return m; };
  /** fn(t, n): called once per pose, with time already stepped */
  K.animate = (fn) => { hooks.push(fn); return K; };
  K.sound = (t, type, gain = 1) => { K.animate((tp) => { if (tp >= t && tp < t + 1 / poses - 1e-6) K.events.push({ t, kind: 'clay', type, gain }); }); };
  /** Entrance of a piece or group. mode: 'ball' (ball to shape), 'drop' (falls and squashes), 'grow' (rises from the floor) */
  K.enter = (o, t, { mode = 'ball', dur = 0.55, height = 9, audible = true, exit = null } = {}) => { const M = []; o.traverse((x) => { if (x.morphTargetInfluences) M.push(x); }); const y0 = o.position.y, s0 = o.scale.clone(), rn = seeded(Math.round(t * 97) + 3), gi = (rn() - 0.5) * 1.2, rz = o.rotation.z; if (audible) K.sound(t + (mode === 'drop' ? dur * 0.45 : 0), mode === 'drop' ? 'thud' : 'squish', Math.min(1, 0.45 + s0.x * 0.3)); if (exit !== null) K.sound(exit, 'pop', 0.7);
    K.animate((tp) => { let v = tp >= t - 1e-6; const k = ramp(tp, t, dur); let sy = 1, m = 0, dy = 0; if (mode === 'ball') { m = 1 - ease(k / 0.75); sy = k < 1 ? 1 + 0.28 * Math.sin(k * 9.5) * (1 - k) : 1; if (k === 0) sy *= 0.6; } if (mode === 'drop') { const c = Math.min(1, k / 0.45); dy = height * (1 - c * c); sy = c < 1 ? 1.15 : 1 - 0.42 * Math.exp(-(k - 0.45) * 7) * Math.cos((k - 0.45) * 15); } if (mode === 'grow') { sy = Math.max(0.05, ease(k * 1.2) + 0.16 * Math.sin(k * 11) * (1 - k)); }
      if (exit !== null && tp >= exit) { const q = ramp(tp, exit, 0.3); sy = 1 - q * 0.8; m = q; v = v && q < 1; } o.visible = v; M.forEach((x) => { x.morphTargetInfluences[0] = m; }); const xz = 1 / Math.sqrt(Math.max(0.12, sy)); o.scale.set(s0.x * Math.min(1.7, xz), s0.y * sy, s0.z * Math.min(1.7, xz)); o.position.y = y0 + dy; if (mode === 'ball') o.rotation.z = rz + (exit !== null && tp >= exit ? 0 : gi * m); }); return o; };
  /** Hand jitter: every pose sits a hair off the last one */
  K.jitter = (o, g = 0.008, p = 0.012) => { let r = [0, 0, 0, 0, 0]; const b = { p: null }; K.after = K.after || []; K.after.push((n) => { const q = seeded(n * 131 + o.id * 7 % 997 + 1); r = [q() - 0.5, q() - 0.5, q() - 0.5]; o.rotation.z += r[0] * 2 * g; o.rotation.x += r[1] * 2 * g; o.position.x += r[2] * 2 * p; b.d = r; }); K.before = K.before || []; K.before.push(() => { if (b.d) { o.rotation.z -= b.d[0] * 2 * g; o.rotation.x -= b.d[1] * 2 * g; o.position.x -= b.d[2] * 2 * p; b.d = null; } }); return o; };
  const strike = () => { const n = Math.floor(K.t * poses + 1e-4); if (n === K.pose) return 0; (K.before || []).forEach((f) => f()); K.pose = n; const tp = n / poses; CLAY.boil.value = Math.floor(n / 2) % 40; for (const f of hooks) f(tp, n); (K.after || []).forEach((f) => f(n)); return 1; };
  let drawn = -2; K.paint = () => { if (K.pose === drawn) return; drawn = K.pose; const c = cam, M = new THREE.Vector3(...c.target), a = THREE.MathUtils.degToRad(c.pitch), g = THREE.MathUtils.degToRad(c.yaw); C.position.set(M.x + Math.sin(g) * Math.cos(a) * c.dist, M.y + Math.sin(a) * c.dist, M.z + Math.cos(g) * Math.cos(a) * c.dist); C.lookAt(M); post.focus.set(...(c.focus || c.target)); post.render(K.pose / 60); };
  K.advance = (s) => { K.t += s; return strike(); }; K.restart = () => { K.t = 0; K.pose = -1; K.events.length = 0; drawn = -2; strike(); };
  /** Call last. Exposes the capture hook (papercraft uses the same idea); without ?capture it plays by itself */
  K.action = (dur = 10) => { K.restart(); K.paint(); window.__claymation = window.__papercraft = { restart: K.restart, advance: K.advance, paint: K.paint, step: (s) => { K.advance(s); K.paint(); }, get flapEvents() { return K.events; }, dur, poses }; window.__jitter = window.__ready = 1;
    if (!Q.has('capture')) { let u = 0; const f = (n) => { const d = Math.min(0.1, (n - (u || n)) / 1000); u = n; if (K.t > dur) K.restart(); if (K.advance(d)) K.paint(); requestAnimationFrame(f); }; requestAnimationFrame(f); } };
  return K;
}
