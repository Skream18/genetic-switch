// Actor: a foreground molecule. Tween .p (home position), .float (Brownian freedom), .dissolve, .glow, .shape, .fw (follow weight).
import * as THREE from 'three';
import { sharedUniforms, molMat, outlineMat } from './shaders.js';

let haloTex;
function halo() {
  if (haloTex) return haloTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(0.7, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); haloTex = new THREE.CanvasTexture(c); haloTex.colorSpace = THREE.SRGBColorSpace; return haloTex;
}
export function haloSprite(color, size, opacity = 0.5) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color, opacity, transparent: true, depthWrite: false }));
  s.scale.setScalar(size); s.userData.o = opacity; return s;
}
const tmp = new THREE.Vector3();
let seed = 0;
export class Actor {
  constructor(o = {}) {
    this.name = o.name; this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.u = sharedUniforms({ edge: o.edge || o.color, ...o }); this.o = o;
    this.p = new THREE.Vector3(...(o.at || [0, 0, 0])); this.float = o.float ?? 1; this.fw = 0; this.follow = null; this.size = o.size ?? 1; this.hi = 0;
    this.seed = ++seed * 7.31; this.mass = o.mass ?? 1; this.spin = new THREE.Euler(); this.anchor = new THREE.Vector3(...(o.center || [0, 0, 0]));
    if (o.halo) { this.halo = haloSprite(o.halo, o.haloSize || 6, o.haloO ?? 0.42); this.halo.position.copy(this.anchor); this.body.add(this.halo); }
    this._shape = 0;
  }
  add(geo, { parent = this.body, outline = this.o.outline ?? 0.06, opt } = {}) {
    const m = new THREE.Mesh(geo, molMat(this.u, opt)); parent.add(m);
    if (outline) m.add(new THREE.Mesh(geo, outlineMat(this.u, outline)));
    return m;
  }
  get dissolve() { return this.u.uDissolve.value; }
  set dissolve(v) { this.u.uDissolve.value = v; this.root.visible = v < 0.995; }
  get glow() { return this.u.uGlow.value; }
  set glow(v) { this.u.uGlow.value = v; }
  get dim() { return this.u.uDim.value; }
  set dim(v) { this.u.uDim.value = v; }
  get shape() { return this._shape; }
  set shape(v) { this._shape = v; this.onShape?.(v); }
  hide() { this.dissolve = 1; return this; }
  center(v) { this.root.updateWorldMatrix(true, true); return this.body.localToWorld(v.copy(this.anchor)); }
  update(t) {
    const f = this.float, s = this.seed, m = 1 / this.mass, r = this.root;
    r.position.set(
      this.p.x + f * (Math.sin(t * 0.7 * m + s) * 0.35 + Math.sin(t * 2.3 * m + s * 2) * 0.07),
      this.p.y + f * (Math.sin(t * 0.6 * m + s * 3) * 0.4 + Math.sin(t * 2.7 * m + s) * 0.07),
      this.p.z + f * Math.sin(t * 0.5 * m + s * 5) * 0.35);
    if (this.follow && this.fw > 0) { this.follow.getWorldPosition(tmp); r.parent.worldToLocal(tmp); r.position.lerp(tmp, this.fw); }
    const k = f * 0.32;
    r.rotation.set(this.spin.x + k * Math.sin(t * 0.43 * m + s), this.spin.y + k * 1.6 * Math.sin(t * 0.37 * m + s * 2), this.spin.z + k * Math.sin(t * 0.51 * m + s * 4));
    this.body.scale.setScalar(this.size * (1 + this.hi * 0.12));
    if (this.halo) this.halo.material.opacity = (this.halo.userData.o + this.glow * 0.35) * (1 - this.dissolve) * (1 - this.dim * 0.85);
  }
}

/* A tube whose path changes every frame (RNA, peptide, flagella). */
const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
export class DynTube {
  constructor({ n = 90, rad = 7, r = 0.17, color = '#12cdea', edge = '#c8fbff', outline = 0.05, colorAt, fog } = {}) {
    Object.assign(this, { n, rad, r, colorAt }); this.u = sharedUniforms({ edge, fog }); this.mesh = new THREE.Group();
    const g = this.g = new THREE.BufferGeometry(), V = n * (rad + 1), idx = [];
    for (const k of ['position', 'normal', 'color']) { const a = new THREE.BufferAttribute(new Float32Array(V * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setIndex(idx); const c = new THREE.Color(color), ca = g.attributes.color.array; for (let i = 0; i < V; i++) c.toArray(ca, i * 3);
    const m = new THREE.Mesh(g, molMat(this.u)); m.frustumCulled = false; this.mesh.add(m);
    if (outline) { const l = new THREE.Mesh(g, outlineMat(this.u, outline)); l.frustumCulled = false; this.mesh.add(l); }
    this.P = Array.from({ length: n }, () => new THREE.Vector3()); this.col = new THREE.Color();
  }
  get dissolve() { return this.u.uDissolve.value; }
  set dissolve(v) { this.u.uDissolve.value = v; this.mesh.visible = v < 0.995; }
  get glow() { return this.u.uGlow.value; } set glow(v) { this.u.uGlow.value = v; }
  get dim() { return this.u.uDim.value; } set dim(v) { this.u.uDim.value = v; }
  set(fn) {
    const { n, rad, r, P } = this, at = this.g.attributes, pa = at.position.array, na = at.normal.array, ca = at.color.array;
    for (let i = 0; i < n; i++) fn(i / (n - 1), P[i], i);
    N.set(0.13, 0.3, 1);
    for (let i = 0; i < n; i++) {
      T.copy(P[Math.min(n - 1, i + 1)]).sub(P[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-9) T.set(1, 0, 0); T.normalize();
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) { N.set(T.y, T.z, T.x); N.addScaledVector(T, -N.dot(T)); } N.normalize(); B.crossVectors(T, N);
      const rr = r * Math.min(1, Math.min(i, n - 1 - i) / 2 + 0.05); if (this.colorAt) this.colorAt(i / (n - 1), this.col);
      for (let j = 0; j <= rad; j++) {
        const a = j / rad * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (i * (rad + 1) + j) * 3;
        const x = N.x * c + B.x * s, y = N.y * c + B.y * s, z = N.z * c + B.z * s;
        pa[q] = P[i].x + x * rr; pa[q + 1] = P[i].y + y * rr; pa[q + 2] = P[i].z + z * rr; na[q] = x; na[q + 1] = y; na[q + 2] = z;
        if (this.colorAt) this.col.toArray(ca, q);
      }
    }
    at.position.needsUpdate = at.normal.needsUpdate = true; if (this.colorAt) at.color.needsUpdate = true;
  }
}
