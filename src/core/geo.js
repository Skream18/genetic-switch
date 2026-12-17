// Procedural geometry: painted primitives, double helices, and lumpy protein surfaces (metaballs + surface nets).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function paint(g, color) {
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv');
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
export const merge = l => mergeGeometries(l, false);
export const ball = (p, r, c, d = 2) => paint(new THREE.IcosahedronGeometry(r, d).translate(p[0], p[1], p[2]), c);
export function stick(a, b, r, c, seg = 7) {
  const A = v3(...a), B = v3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return paint(g, c);
}
export const tube = (pts, r, c, seg = 60, rad = 7, closed = false) =>
  paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : v3(...p)), closed), seg, r, rad, closed), c);

export function rng(seed = 1) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

/* ---- proteins: smooth union of spheres. ball = [x,y,z,radius,color]; a negative radius carves a pocket ---- */
const cache = new Map();
export function blob(balls, { res = 0.2, k = 0.45, bump = 0.07, key } = {}) {
  key = key || JSON.stringify([balls, res, k, bump]);
  if (cache.has(key)) return cache.get(key);
  const pos = balls.filter(b => b[3] > 0), neg = balls.filter(b => b[3] < 0);
  const smin = (a, b) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const f = (x, y, z) => {
    let d = 1e9;
    for (const b of pos) d = smin(d, Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]);
    for (const b of neg) d = -smin(-d, Math.hypot(x - b[0], y - b[1], z - b[2]) + b[3]);
    return d + bump * (Math.sin(x * 4.3 + 1) * Math.sin(y * 4.7) * Math.sin(z * 4.1 + 2) + 0.6 * Math.sin(x * 8.1) * Math.sin(y * 7.7 + 1) * Math.sin(z * 8.5));
  };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const b of pos) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], b[a] - b[3] - res * 2.5); hi[a] = Math.max(hi[a], b[a] + b[3] + res * 2.5); }
  const N = lo.map((l, a) => Math.ceil((hi[a] - l) / res) + 1), [nx, ny, nz] = N;
  const id = (i, j, l) => i + nx * (j + ny * l);
  const val = new Float32Array(nx * ny * nz), vid = new Int32Array(nx * ny * nz).fill(-1);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, l)] = f(lo[0] + i * res, lo[1] + j * res, lo[2] + l * res);
  const P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = []; let m = 0;
    for (let q = 0; q < 8; q++) { const v = val[id(i + (q & 1), j + ((q >> 1) & 1), l + (q >> 2))]; c.push(v); if (v < 0) m++; }
    if (m === 0 || m === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if ((c[a] < 0) !== (c[b] < 0)) {
      const t = c[a] / (c[a] - c[b]);
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++;
    }
    vid[id(i, j, l)] = P.length / 3;
    P.push(lo[0] + (i + sx / n) * res, lo[1] + (j + sy / n) * res, lo[2] + (l + sz / n) * res);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = val[id(i, j, l)] < 0;
    if (s !== val[id(i + 1, j, l)] < 0) quad(vid[id(i, j - 1, l - 1)], vid[id(i, j, l - 1)], vid[id(i, j, l)], vid[id(i, j - 1, l)], !s);
    if (s !== val[id(i, j + 1, l)] < 0) quad(vid[id(i - 1, j, l - 1)], vid[id(i - 1, j, l)], vid[id(i, j, l)], vid[id(i, j, l - 1)], !s);
    if (s !== val[id(i, j, l + 1)] < 0) quad(vid[id(i - 1, j - 1, l)], vid[id(i, j - 1, l)], vid[id(i, j, l)], vid[id(i - 1, j, l)], !s);
  }
  const C = new Float32Array(P.length), M = new Float32Array(P.length), cols = pos.map(b => new THREE.Color(b[4] || '#ffffff')), e = 0.03;
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2]; let w = 0, r = 0, g = 0, b = 0;
    pos.forEach((q, n) => { const u = Math.exp(-9 * (Math.hypot(x - q[0], y - q[1], z - q[2]) - q[3])); w += u; r += u * cols[n].r; g += u * cols[n].g; b += u * cols[n].b; });
    C[i] = r / w; C[i + 1] = g / w; C[i + 2] = b / w;
    const d = v3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
    M[i] = d.x; M[i + 1] = d.y; M[i + 2] = d.z;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(M, 3));
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setIndex(I); g.userData.shared = true;
  cache.set(key, g);
  return g;
}

/* ---- DNA double helix along x, with major and minor grooves ---- */
export const DNA_R = 1.05, PITCH = 3.5, BP = 0.35;
export function helix(x0, x1, backbone, rungA, rungB, R = DNA_R) {
  const key = ['h', x0.toFixed(3), x1.toFixed(3), backbone, rungA, rungB, R].join();
  if (cache.has(key)) return cache.get(key);
  const w = 2 * Math.PI / PITCH, off = 2.45, at = (x, o) => [x, Math.cos(x * w + o) * R, Math.sin(x * w + o) * R], L = [];
  for (const o of [0, off]) {
    const n = Math.max(2, Math.ceil((x1 - x0) / 0.14)), pts = [];
    for (let i = 0; i <= n; i++) pts.push(v3(...at(x0 + (x1 - x0) * i / n, o)));
    L.push(tube(pts, 0.2, backbone, n, 8));
  }
  for (let i = Math.ceil(x0 / BP - 0.01); i * BP < x1 - 0.01; i++) {
    const x = i * BP, a = at(x, 0), b = at(x, off), m = a.map((q, n) => (q + b[n]) / 2);
    const [c1, c2] = i % 2 ? [rungA, rungB] : [rungB, rungA];
    L.push(stick(a, m, 0.105, c1, 6), stick(m, b, 0.105, c2, 6));
    L.push(ball(a, 0.25, backbone, 1), ball(b, 0.25, backbone, 1));
  }
  const g = merge(L); g.userData.shared = true; cache.set(key, g); return g;
}
