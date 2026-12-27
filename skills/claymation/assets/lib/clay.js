// claymation / lib/clay.js: modelling. Signed distance fields (SDF) that melt into each other like real clay, a material
// with fingerprints, chubby letters, and the ball -> piece morph.
import * as THREE from 'three';

// repeatable randomness and noise
export const seeded = (s = 1) => { let a = (s * 2654435761) >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; };
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; }

// shapes: each is f(x, y, z) -> distance, with its bounding box in f.b = [x0, y0, z0, x1, y1, z1]
const sdf = (f, b) => { f.b = b; return f; };
const H = Math.hypot;
export const ball = (x, y, z, r) => sdf((a, b, c) => H(a - x, b - y, c - z) - r, [x - r, y - r, z - r, x + r, y + r, z + r]);
export const egg = (x, y, z, rx, ry, rz) => sdf((a, b, c) => { a -= x; b -= y; c -= z; const k0 = H(a / rx, b / ry, c / rz), k1 = H(a / (rx * rx), b / (ry * ry), c / (rz * rz)); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; }, [x - rx, y - ry, z - rz, x + rx, y + ry, z + rz]);
export const box = (x, y, z, w, h, d, r = 0.3) => { r = Math.min(r, w / 2, h / 2, d / 2); return sdf((a, b, c) => { const p = Math.abs(a - x) - w / 2 + r, q = Math.abs(b - y) - h / 2 + r, s = Math.abs(c - z) - d / 2 + r; return H(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r; }, [x - w / 2, y - h / 2, z - d / 2, x + w / 2, y + h / 2, z + d / 2]); };
/** A flattened ball with a round edge. axis = 'x' | 'y' | 'z' */
export const puck = (x, y, z, R, g, axis = 'z', r = g * 0.45) => { const e = 'xyz'.indexOf(axis), m = [R, R, R]; m[e] = g / 2; return sdf((a, b, c) => { const p = [a - x, b - y, c - z], l = Math.abs(p[e]); p[e] = 0; const q = H(p[0], p[1], p[2]) - R + r, s = l - g / 2 + r; return H(Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(q, s), 0) - r; }, [x - m[0], y - m[1], z - m[2], x + m[0], y + m[1], z + m[2]]); };
/** A rolled coil through the points [[x, y, z], ...]. r: a number, or [start radius, end radius] */
export const coil = (P, r = 0.2) => { const [r0, r1] = Array.isArray(r) ? r : [r, r], n = P.length - 1, M = Math.max(r0, r1), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; P.forEach((p) => { for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p[i] - M); b[i + 3] = Math.max(b[i + 3], p[i] + M); } });
  return sdf((x, y, z) => { let m = 1e9; for (let i = 0; i < n; i++) { const A = P[i], B = P[i + 1], ux = B[0] - A[0], surprised = B[1] - A[1], uz = B[2] - A[2], t = Math.min(1, Math.max(0, ((x - A[0]) * ux + (y - A[1]) * surprised + (z - A[2]) * uz) / (ux * ux + surprised * surprised + uz * uz || 1))); const d = H(x - A[0] - ux * t, y - A[1] - surprised * t, z - A[2] - uz * t) - (r0 + (r1 - r0) * (i + t) / n); if (d < m) m = d; } return m; }, b); };
const min2 = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** Stick pieces together and smear the joint: k = width of the smear (0 = just touching) */
export const blend = (k, ...F) => sdf((x, y, z) => { let d = F[0](x, y, z); for (let i = 1; i < F.length; i++) d = min2(d, F[i](x, y, z), k); return d; }, F.reduce((b, f) => b.map((v, i) => (i < 3 ? Math.min(v, f.b[i]) : Math.max(v, f.b[i]))), [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]));
/** Press B into A (a finger, a stick, a cutter) */
export const carve = (A, B, k = 0.1) => sdf((x, y, z) => -min2(-A(x, y, z), B(x, y, z), k), A.b);
/** Keep only what A and B share */
export const intersect = (A, B, k = 0.1) => sdf((x, y, z) => -min2(-A(x, y, z), -B(x, y, z), k), A.b.map((v, i) => (i < 3 ? Math.max(v, B.b[i]) : Math.min(v, B.b[i]))));
/** Rotate a shape about z, around the point (cx, cy) */
export const tilt = (F, ang, cx = 0, cy = 0) => { const c = Math.cos(ang), s = Math.sin(ang), b = F.b, X = [], Y = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) { X.push(cx + (x - cx) * c - (y - cy) * s); Y.push(cy + (x - cx) * s + (y - cy) * c); }
  return sdf((x, y, z) => { const a = x - cx, e = y - cy; return F(cx + a * c + e * s, cy - a * s + e * c, z); }, [Math.min(...X), Math.min(...Y), b[2], Math.max(...X), Math.max(...Y), b[5]]); };

// field -> mesh (surface nets: a smooth surface, no lookup tables)
export function mesh(F, h = 0.08) {
  const m = h * 2.2, o = [F.b[0] - m, F.b[1] - m, F.b[2] - m], N = [0, 1, 2].map((i) => Math.ceil((F.b[i + 3] - F.b[i] + 2 * m) / h) + 1), [nx, ny, nz] = N, xy = nx * ny, D = new Float32Array(xy * nz);
  for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[q++] = F(o[0] + i * h, o[1] + j * h, o[2] + k * h);
  const id = new Int32Array(xy * nz).fill(-1), V = [], I = [], C = [0, 1, nx, nx + 1, xy, xy + 1, xy + nx, xy + nx + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = i + j * nx + k * xy; let s = 0; for (let c = 0; c < 8; c++) if (D[q + C[c]] < 0) s++; if (!s || s === 8) continue; let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) { const u = D[q + C[a]], v = D[q + C[b]]; if ((u < 0) === (v < 0)) continue; const t = u / (u - v); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[q] = V.length / 3; V.push(o[0] + (i + x / n) * h, o[1] + (j + y / n) * h, o[2] + (k + z / n) * h); }
  const quad = (a, b, c, d, f) => (f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c));
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + j * nx + k * xy, s = D[q] < 0;
    if (s !== D[q + 1] < 0) quad(id[q - nx - xy], id[q - xy], id[q], id[q - nx], s);
    if (s !== D[q + nx] < 0) quad(id[q - 1 - xy], id[q - 1], id[q], id[q - xy], s);
    if (s !== D[q + xy] < 0) quad(id[q - 1 - nx], id[q - nx], id[q], id[q - 1], s); }
  const P = new Float32Array(V), S = new Float32Array(V.length), e = h * 0.7;
  for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], a = F(x + e, y, z) - F(x - e, y, z), b = F(x, y + e, z) - F(x, y - e, z), c = F(x, y, z + e) - F(x, y, z - e), l = H(a, b, c) || 1; S[i] = a / l; S[i + 1] = b / l; S[i + 2] = c / l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(S, 3)); g.setIndex(I); return g;
}
/** Store the ball each piece comes from (morph target 0) */
function towardBall(g) { g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), R = Math.cbrt(s.x * s.y * s.z) * 0.5, P = g.attributes.position.array, S = g.attributes.normal.array, B = new Float32Array(P.length), T = new Float32Array(P.length);
  const cy = b.min.y + R; for (let i = 0; i < P.length; i += 3) { const x = (P[i] - c.x) / s.x, y = (P[i + 1] - c.y) / s.y, z = (P[i + 2] - c.z) / s.z, l = H(x, y, z) || 1; T[i] = x / l; T[i + 1] = y / l; T[i + 2] = z / l; B[i] = c.x + T[i] * R; B[i + 1] = cy + T[i + 1] * R; B[i + 2] = c.z + T[i + 2] * R; }
  g.morphAttributes.position = [new THREE.BufferAttribute(B, 3)]; g.morphAttributes.normal = [new THREE.BufferAttribute(T, 3)]; g.userData.R = R; }

/** Settings shared by all clay; change them at any time */
export const CLAY = { boil: { value: 0 }, prints: { value: 1 }, thumb: { value: 0.8 }, lumps: { value: 1 }, skin: { value: 0.16 } };
const GLSL = /* glsl */`
varying vec3 vPos; varying vec3 vNor; uniform float uBoil, uPrints, uThumb, uLumps, uSkin, uSeed;
float h1( vec3 p ) { p = fract( p * vec3( .1031, .1030, .0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
float vn( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( h1( i ), h1( i + vec3( 1, 0, 0 ) ), f.x ), mix( h1( i + vec3( 0, 1, 0 ) ), h1( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( h1( i + vec3( 0, 0, 1 ) ), h1( i + vec3( 1, 0, 1 ) ), f.x ), mix( h1( i + vec3( 0, 1, 1 ) ), h1( i + vec3( 1 ) ), f.x ), f.y ), f.z ); }
// one print per cell: thumb dent (x) and ridges (y). Some move when uBoil advances: the animator touched it there again
vec2 thumb( vec2 p, float s, float width ) { vec2 c = floor( p ), f = fract( p ) - .5; float reroll = h1( vec3( c, s + 7. ) ) < .3 ? uBoil : 0.; vec3 q = vec3( c, s + reroll * 3.1 );
  if ( h1( q + 1.3 ) < .42 ) return vec2( 0. ); f -= ( vec2( h1( q + 2. ), h1( q + 5. ) ) - .5 ) * .16; float a = h1( q + 9. ) * 6.283; f = mat2( cos( a ), -sin( a ), sin( a ), cos( a ) ) * f; f.x *= 1.35;
  float l = length( f ), m = smoothstep( .42, .2, l ) * smoothstep( .25, .6, vn( vec3( f * 5., q.x + q.y * 7. ) ) + .15 ); vec2 g = f + vec2( .05 * sin( f.y * 9. + a ), .1 * f.x * f.x );
  float r = length( g * vec2( 1., .72 ) + vec2( 0., .06 ) ); return vec2( smoothstep( .42, .0, l ), sin( r * 118. ) * m * smoothstep( .5, .16, width ) ); }
vec3 relief( vec3 p, vec3 n, float width ) { vec3 a = abs( n ); vec2 u; float m; if ( a.x > a.y && a.x > a.z ) { u = p.zy; m = a.x - max( a.y, a.z ); } else if ( a.y > a.z ) { u = p.xz; m = a.y - max( a.x, a.z ); } else { u = p.xy; m = a.z - max( a.x, a.y ); }
  m = smoothstep( .02, .22, m ); u = u / uThumb + uSeed; vec2 d = thumb( mat2( .8, .6, -.6, .8 ) * u, 1., width ) + thumb( mat2( .3, -.954, .954, .3 ) * u * .87 + 4.7, 5., width );
  float b = vn( p * 1.7 + uSeed + uBoil * .11 ) + .5 * vn( p * 4.1 - uSeed ), g = vn( p * 21. + uSeed ) + .5 * vn( p * 47. );
  return vec3( b * .075 * uLumps + g * .0045 - d.x * m * .03 * uPrints + d.y * m * .0042 * uPrints, d.y * m, b ); }
`;
/** Clay: matte with a broad soft highlight, finger relief and unevenly kneaded colour */
export function clay(color = '#ee7420', { gloss = 0.5, seed = 0, marble = null, lumps = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1 - gloss * 0.85, metalness: 0, envMapIntensity: 0.55 }); m.userData.uSeed = { value: (seed * 1.37) % 50 }; const C2 = new THREE.Color(marble || color);
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uBoil: CLAY.boil, uPrints: CLAY.prints, uThumb: CLAY.thumb, uLumps: { get value() { return CLAY.lumps.value * lumps; } }, uSkin: CLAY.skin, uSeed: m.userData.uSeed, uMarble: { value: C2 }, uMarbleK: { value: marble ? 1 : 0 } });
    s.vertexShader = 'varying vec3 vPos; varying vec3 vNor;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPos = position; vNor = normal;');
    s.fragmentShader = GLSL + 'uniform vec3 uMarble; uniform float uMarbleK; vec3 gR;\n' + s.fragmentShader
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
        vec3 nn = normalize( vNor ), px = dFdx( vPos ), py = dFdy( vPos ); float width = max( length( px ), length( py ) ) / uThumb * 18.8; gR = relief( vPos, nn, width );
        float gx = relief( vPos + px, nn, width ).x - gR.x, gy = relief( vPos + py, nn, width ).x - gR.x;
        float ve = vn( vPos * vec3( 1.1, 2.6, 1.1 ) + 2.5 * vn( vPos * .9 + uSeed ) + uSeed ); diffuseColor.rgb = mix( diffuseColor.rgb, uMarble, uMarbleK * smoothstep( .5, .72, ve ) );
        diffuseColor.rgb *= .93 + .13 * ve + .045 * gR.y;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp( roughnessFactor + .16 * ( vn( vPos * 3. + uSeed ) - .5 ) - .07 * gR.y, .3, 1. );')
      .replace('#include <normal_fragment_maps>', /* glsl */`{ vec3 sx = dFdx( -vViewPosition ), sy = dFdy( -vViewPosition ), R1 = cross( sy, normal ), R2 = cross( normal, sx ); float dt = dot( sx, R1 ); normal = normalize( abs( dt ) * normal - sign( dt ) * ( gx * R1 + gy * R2 ) ); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float r = 1. - saturate( dot( normal, normalize( vViewPosition ) ) ); totalEmissiveRadiance += diffuseColor.rgb * uSkin * ( .25 + r * r ); }'); };
  m.customProgramCacheKey = () => 'clay'; return m;
}
let serial = 1;
/** One modelled piece. shape: SDF; h: mesh cell size; wobble: how handmade the outline is, in units */
export function piece(shape, color, { h = 0.08, wobble = 0.05, seed = serial++, mat = null, ...o } = {}) {
  const s = seed * 3.7, F = sdf((x, y, z) => { const d = shape(x, y, z); return d > 0.5 ? d : d + wobble * noise(x * 0.95 + s, y * 0.95, z * 0.95) + wobble * 0.35 * noise(x * 2.6, y * 2.6 + s, z * 2.6); }, shape.b);
  const g = mesh(F, h); towardBall(g); const m = new THREE.Mesh(g, mat || clay(color, { seed, ...o })); m.castShadow = m.receiveShadow = true; m.morphTargetInfluences = [0]; return m;
}

/** Canvas (white on black) -> 3D SDF with a round edge. ppu = pixels per unit */
export function inflate(cv, ppu, thickness = 0.7, round = 0.24, soft = 0.05) {
  const w = cv.width, h = cv.height, px = cv.getContext('2d').getImageData(0, 0, w, h).data, INF = 1e12;
  const edt = (inside) => { const f = new Float64Array(w * h); for (let i = 0; i < w * h; i++) f[i] = (px[i * 4] > 127) === inside ? INF : 0; const L = Math.max(w, h), v = new Int32Array(L), z = new Float64Array(L + 1), q = new Float64Array(L);
    const pass = (o, st, n) => { let k = 0; for (let i = 0; i < n; i++) q[i] = f[o + i * st]; v[0] = 0; z[0] = -INF; z[1] = INF; for (let i = 1; i < n; i++) { let s; do { const r = v[k]; s = (q[i] - q[r] + i * i - r * r) / (2 * (i - r)); } while (s <= z[k] && --k > -1); k++; v[k] = i; z[k] = s; z[k + 1] = INF; } k = 0; for (let i = 0; i < n; i++) { while (z[k + 1] < i) k++; const r = v[k]; f[o + i * st] = (i - r) * (i - r) + q[r]; } };
    for (let x = 0; x < w; x++) pass(x, w, h); for (let y = 0; y < h; y++) pass(y * w, 1, w); return f; };
  const A = edt(true), B = edt(false); let S = new Float32Array(w * h); for (let i = 0; i < w * h; i++) S[i] = (Math.sqrt(B[i]) - Math.sqrt(A[i])) / ppu;
  const n = Math.max(1, Math.round(soft * ppu)); for (let r = 0; r < 2; r++) { const T = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let d = -n; d <= n; d++) { const u = r ? x : x + d, t = r ? y + d : y; if (u >= 0 && t >= 0 && u < w && t < h) { s += S[u + t * w]; c++; } } T[x + y * w] = s / c; } S = T; }
  const W = w / ppu, A2 = h / ppu; return sdf((x, y, z) => { let u = Math.min(w - 1.001, Math.max(0, (x + W / 2) * ppu)), v = Math.min(h - 1.001, Math.max(0, (A2 - y) * ppu)); const i = u | 0, j = v | 0, a = u - i, b = v - j, q = i + j * w; const d = (S[q] * (1 - a) + S[q + 1] * a) * (1 - b) + (S[q + w] * (1 - a) + S[q + w + 1] * a) * b;
    const p = d + round, s = Math.abs(z) - thickness / 2 + round; return H(Math.max(p, 0), Math.max(s, 0)) + Math.min(Math.max(p, s), 0) - round; }, [-W / 2, 0, -thickness / 2, W / 2, A2, thickness / 2]);
}
/** Draw on a w x h unit canvas (white on black) and get the inflated shape: logos, icons, silhouettes */
export const cutout = (w, h, draw, { ppu = 40, ...o } = {}) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * ppu); c.height = Math.ceil(h * ppu); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(ppu, ppu); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; draw(g, w, h); return inflate(c, ppu, o.thickness, o.round, o.soft); };
/** A title: a group with one slightly crooked piece per letter (userData.letters). width: the most it may take up */
export function lettering(txt, { height = 2, width = 12, color = '#f3e2c6', colors = null, font = "'Archivo Black'", weight = 400, thickness = 0.75, crooked = 0.06, h = 0.07, seed = 1, spacing = 0.05 } = {}) {
  const G = new THREE.Group(), rn = seeded(seed * 91), k = document.createElement('canvas').getContext('2d'); k.font = `${weight} 100px ${font}`; let W = 0; const L = [...txt].map((c) => { const w = k.measureText(c).width / 100; const x = W; W += w + spacing; return { c, w, x }; });
  let e = height / 0.74; if (W * e > width) e = width / W; const cap = e * 0.74; G.userData = { letters: [], width: W * e, height: cap };
  L.forEach(({ c, w, x }, i) => { if (c === ' ') return; const m = 0.12 * e, F = cutout(w * e + 2 * m, e * 1.25, (g) => { g.font = `${weight} ${e}px ${font}`; g.textBaseline = 'alphabetic'; g.fillText(c, m, e * 0.98); }, { thickness: Math.min(thickness, cap * 0.55), round: Math.min(0.26, cap * 0.13), soft: cap * 0.03 });
    const p = piece(F, colors ? colors[i % colors.length] : color, { h: Math.min(h, cap * 0.045), wobble: 0.035 * Math.min(1, cap / 1.5), seed: seed * 40 + i }); p.position.set((x + w / 2 - (W - spacing) / 2) * e, -e * 0.27 + (rn() - 0.5) * cap * crooked, 0); p.rotation.set((rn() - 0.5) * 0.12, (rn() - 0.5) * 0.22, (rn() - 0.5) * 2 * crooked); G.add(p); G.userData.letters.push(p); });
  return G; }
