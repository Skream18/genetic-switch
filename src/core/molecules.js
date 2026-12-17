// Conceptual molecular models. Colors follow the strict color code of the presentation.
import * as THREE from 'three';
import { Actor } from './actor.js';
import { blob, ball, stick, merge, tube, helix } from './geo.js';
import { sharedUniforms, molMat, outlineMat } from './shaders.js';

export const C = {
  dna: '#1f6bff', dnaLight: '#8db8ff', rna: '#12cdea', rnap: '#8b3df0', rep: '#f0283c', cap: '#17b84f', lac: '#fff06a', allo: '#ffc400', trp: '#ff7a12',
  lacZ: '#f0348f', lacY: '#12c4a6', lacA: '#a8dc14', lacI: '#a3324f', trpE: '#f0348f', trpD: '#12c4a6', trpC: '#a8dc14', trpB: '#cfa8ff', trpA: '#ff9d86', trpL: '#7fe3f2', trpR: '#a3324f',
  off: '#ff5a5f', low: '#ffb52e', high: '#3ee06a', glu: '#fff8ea', gal: '#e9d8b4', term: '#75808f',
};

/* LacI tetramer (dimer of dimers). shape 0 = DNA-binding form, 1 = inducer-bound form. */
export function LacI(o = {}) {
  const a = new Actor({ name: 'LacI', color: '#ff7b6b', halo: '#ff2d3f', haloSize: 11, center: [0, 3.2, 0], mass: 1.8, size: 0.82, ...o });
  const c1 = '#e0243a', c2 = '#ff4a4f', c3 = '#b5122b', pk = [];
  const core = blob([[-0.85, 4.1, 0, 1, c1], [0.85, 4.1, 0, 1, c1], [-0.75, 3.5, -0.35, 0.8, c1], [0.75, 3.5, -0.35, 0.8, c1], [0, 5.15, -0.25, 0.55, c3], [-1.05, 3.25, 0.95, -0.55], [1.05, 3.25, 0.95, -0.55]], { res: 0.19 });
  const lobe = s => blob([[s * 0.4, -0.75, 0, 0.95, c2], [s * 0.15, -0.35, 0.25, 0.7, c2], [s * 0.6, -0.2, -0.3, 0.6, c2], [s * 0.6, 0, 0.95, -0.5]], { res: 0.19 });
  const head = s => blob([[s * 0.12, 0, 0, 0.55, c3], [s * -0.1, -0.35, 0.42, 0.34, c3], [s * -0.1, -0.35, -0.42, 0.34, c3], [s * 0.2, 0.45, 0, 0.3, c3]], { res: 0.15 });
  const arms = [0, 1].flatMap(i => {
    const g = new THREE.Group(), q = new THREE.Group(); a.body.add(g); g.add(q);
    if (i) { g.position.set(0, 5.1, -0.4); g.rotation.x = -0.95; q.position.set(0, -5.1, 0.1); }
    a.add(core, { parent: q });
    return [-1, 1].map(s => {
      const n = new THREE.Group(); n.position.set(s * 0.5, 3, 0); q.add(n); a.add(lobe(s), { parent: n });
      const h = new THREE.Group(); q.add(h); a.add(head(s), { parent: h });
      const p = new THREE.Object3D(); p.position.set(s * 1.1, 3.15, 1.0); q.add(p); pk.push(p); return { s, n, h };
    });
  });
  a.pockets = pk;
  a.onShape = v => arms.forEach(({ s, n, h }) => {
    n.rotation.z = s * 0.34 * v; n.rotation.y = -s * 0.3 * v;
    h.position.set(s * (0.72 + 0.75 * v), 1.22 + 0.42 * v, 0.1 * v); h.rotation.set(0, s * 0.5 * v, s * 0.95 * v);
  });
  a.shape = 0; return a;
}

/* CAP dimer. shape 0 = no cAMP (poor DNA binding), 1 = cAMP-bound. */
export function CAP(o = {}) {
  const a = new Actor({ name: 'CAP', color: '#8dffb0', halo: '#19d65c', haloSize: 8, center: [0, 2.2, 0], size: 0.78, mass: 1.3, ...o });
  a.add(blob([[-0.85, 2.75, 0, 1.02, '#1cc257'], [0.85, 2.75, 0, 1.02, '#1cc257'], [-0.9, 3.2, 0.2, 0.75, '#2cd468'], [0.9, 3.2, 0.2, 0.75, '#2cd468'], [0, 2.4, -0.1, 0.65, '#0f9a41'], [-0.95, 2.85, 1.05, -0.48], [0.95, 2.85, 1.05, -0.48]], { res: 0.18 }));
  const foot = s => blob([[s * 0.1, 0, 0, 0.68, '#0f9a41'], [-s * 0.12, -0.42, 0.4, 0.32, '#0f9a41'], [-s * 0.12, -0.42, -0.4, 0.32, '#0f9a41'], [s * 0.35, 0.3, -0.2, 0.5, '#0f9a41']], { res: 0.16 });
  a.pockets = [];
  const ft = [-1, 1].map(s => { const g = new THREE.Group(); a.body.add(g); a.add(foot(s), { parent: g }); const p = new THREE.Object3D(); p.position.set(s * 0.95, 2.8, 1); a.body.add(p); a.pockets.push(p); return { s, g }; });
  a.onShape = v => ft.forEach(({ s, g }) => { g.position.set(s * (0.45 + 0.35 * v), 1.62 - 0.22 * v, 0.35 * (1 - v)); g.rotation.set(0.5 * (1 - v), 0, -s * 0.8 * (1 - v)); });
  a.shape = 0; return a;
}

/* RNA polymerase: a crab claw with a DNA channel along x. Sigma factor in lilac. */
export function RNAP(o = {}) {
  const a = new Actor({ name: 'RNA polymerase', color: '#d9b3ff', halo: '#8b3df0', haloSize: 11, center: [0, 0.2, 0], size: 0.76, mass: 1.8, ...o });
  const p = '#8636ea', q = '#9d55f5', r = '#6f22cf', B = [[0, 1.75, -0.1, 1.45, p], [-1.35, 1.35, -0.4, 1.2, q], [1.35, 1.4, -0.3, 1.15, p], [0.2, 2.5, 0.4, 0.9, q], [0, -1.6, -0.2, 1.3, r], [-1.2, -1.3, -0.4, 1.05, r], [1.2, -1.35, -0.1, 1.1, p], [0, 0, -1.75, 1.35, r], [1.7, 0.2, -1.1, 0.8, p], [-1.6, 1.0, 0.95, 0.66, '#c9a2ff'], [-1.9, -0.2, -1.2, 0.8, q]];
  for (let x = -3; x <= 3; x += 0.6) B.push([x, 0, 0.15, -1.06], [x, 0, 1.2, -0.95]);
  a.add(blob(B, { res: 0.21, k: 0.5 })); a.exit = new THREE.Object3D(); a.exit.position.set(-0.8, 2.2, 0.8); a.body.add(a.exit); return a;
}

/* TrpR dimer. shape 0 = aporepressor (inactive), 1 = tryptophan-bound active repressor. */
export function TrpR(o = {}) {
  const a = new Actor({ name: 'TrpR', color: '#ff9a80', halo: '#ff2d3f', haloSize: 8, center: [0, 2.1, 0], size: 0.95, mass: 1.3, ...o });
  a.add(blob([[-0.6, 2.45, 0, 0.85, '#e0243a'], [0.6, 2.45, 0, 0.85, '#e0243a'], [-0.35, 3.0, -0.2, 0.6, '#ff4a4f'], [0.35, 3.0, -0.2, 0.6, '#ff4a4f'], [0, 2.2, -0.4, 0.7, '#b5122b'], [-0.95, 2.15, 0.9, -0.44], [0.95, 2.15, 0.9, -0.44]], { res: 0.17 }));
  const head = s => blob([[s * 0.1, 0, 0, 0.58, '#c81b33'], [-s * 0.15, -0.35, 0.4, 0.32, '#c81b33'], [-s * 0.15, -0.35, -0.4, 0.32, '#c81b33'], [s * 0.1, 0.4, 0, 0.45, '#ff4a4f']], { res: 0.15 });
  a.pockets = []; const hs = [-1, 1].map(s => { const g = new THREE.Group(); a.body.add(g); a.add(head(s), { parent: g }); const p = new THREE.Object3D(); p.position.set(s * 0.95, 2.1, 0.85); a.body.add(p); a.pockets.push(p); return { s, g }; });
  a.onShape = v => hs.forEach(({ s, g }) => { g.position.set(s * (0.35 + 0.42 * v), 1.55 - 0.32 * v, -0.25 * (1 - v)); g.rotation.z = -s * 0.9 * (1 - v); });
  a.shape = 0; return a;
}

export function Ribosome(o = {}) {
  const a = new Actor({ name: 'Ribosome', color: '#ffd9ec', halo: '#d48bb4', haloSize: 8, size: 0.8, mass: 2, haloO: 0.3, ...o });
  const m = '#d58ab0', l = '#b59ad6';
  a.add(blob([[0, 1.15, -0.2, 1.5, m], [-0.9, 1.0, 0, 1.05, '#c9769f'], [0.95, 1.0, -0.1, 1.05, m], [0, 2.3, 0, 0.75, '#e09cbe'], [1.35, 1.95, 0, 0.5, m], [-1.3, 1.9, 0, 0.5, m], [0, 0.15, 0.6, -0.5]], { res: 0.21 }));
  a.add(blob([[0, -0.85, 0, 0.95, l], [-1, -0.75, 0, 0.75, l], [0.95, -0.7, 0.05, 0.8, '#a587cb'], [-1.6, -0.35, 0.1, 0.45, l]], { res: 0.2 }));
  return a;
}
export function BetaGal(o = {}) {
  const a = new Actor({ name: 'β-galactosidase', color: '#ffc0e0', halo: C.lacZ, haloSize: 8, size: 0.8, ...o });
  const B = []; for (const [x, y] of [[-1, 0.8], [1, 0.8], [-1, -0.8], [1, -0.8]]) B.push([x, y, 0, 0.95, x * y > 0 ? '#f0348f' : '#ff66ad'], [x * 1.4, y * 1.2, 0.3, 0.6, '#d81f77']);
  B.push([0, 0, 1, -0.75]); a.add(blob(B, { res: 0.2 })); a.site = new THREE.Object3D(); a.site.position.set(0, 0, 1.1); a.body.add(a.site); return a;
}
export function Permease(o = {}) {
  const a = new Actor({ name: 'Lactose permease', color: '#b6fff0', size: 1, ...o }), B = [];
  for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; if (Math.sin(t) > 0.55) continue; for (const y of [-1.3, -0.4, 0.5, 1.4]) B.push([Math.cos(t) * 1.25, y, Math.sin(t) * 1.25, 0.5, i % 2 ? '#12c4a6' : '#33dcc0']); }
  a.add(blob(B, { res: 0.18, k: 0.3 })); return a;
}

/* ---- small molecules ---- */
function ring(cx, cy, color, oColor, flip = 1, R = 0.42) {
  const L = [], P = []; for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + Math.PI / 6; P.push([cx + Math.cos(t) * R * 1.1, cy + Math.sin(t) * R, (i % 2 ? 0.09 : -0.09) * flip]); }
  P.forEach((p, i) => { L.push(ball(p, 0.15, i === 0 ? oColor : color, 1), stick(p, P[(i + 1) % 6], 0.085, color, 6)); });
  for (const i of [1, 4]) { const e = [cx + (P[i][0] - cx) * 1.6, cy + (P[i][1] - cy) * 1.7, P[i][2]]; L.push(stick(P[i], e, 0.06, color, 5), ball(e, 0.1, oColor, 1)); }
  return { L, P };
}
const small = (name, L, o) => { const a = new Actor({ name, outline: 0.04, mass: 0.6, spec: 0.8, ...o }); a.add(merge(L)); return a; };
export const Lactose = (o = {}) => { // beta-1,4 linkage: short and straight
  const A = ring(-0.62, 0, C.lac, '#fffbd0'), B = ring(0.62, 0, C.lac, '#fffbd0', -1);
  return small('Lactose', [...A.L, ...B.L, stick(A.P[0], B.P[2], 0.085, C.lac), ball([0, 0.22, 0], 0.15, '#fffbd0', 1)], { color: '#fffbd0', halo: C.lac, haloSize: 3.2, ...o });
};
export const Allolactose = (o = {}) => { // beta-1,6 linkage: longer and kinked
  const A = ring(-0.75, -0.3, C.allo, '#fff'), B = ring(0.72, 0.42, C.allo, '#fff', -1), k = [-0.12, 0.28, 0.25];
  return small('Allolactose', [...A.L, ...B.L, stick(A.P[0], k, 0.1, '#ffdf57'), stick(k, B.P[3], 0.1, '#ffdf57'), ball(k, 0.2, '#fff', 1)], { color: '#fff3b0', halo: '#ffb300', haloSize: 4, haloO: 0.6, ...o });
};
export const Glucose = (o = {}) => small('Glucose', ring(0, 0, C.glu, '#ffffff').L, { color: '#fff', halo: '#fff3d6', haloSize: 2.4, ...o });
export const Galactose = (o = {}) => small('Galactose', ring(0, 0, C.gal, '#fff5dc').L, { color: '#fff', halo: '#e8d2a0', haloSize: 2.4, ...o });
const P5 = '#f2fff7', NUC = '#a9efc8';
function nucleotide(nP) {
  const L = [...ring(0, 0, NUC, '#e8fff2', 1, 0.36).L, stick([0.4, 0, 0], [0.85, 0.1, 0], 0.08, NUC)]; let x = 0.85;
  for (let i = 0; i < nP; i++) { L.push(ball([x, 0.1 + (i % 2) * 0.12, 0], 0.2, i ? '#ffd9a8' : P5, 1)); if (i < nP - 1) L.push(stick([x, 0.1, 0], [x + 0.42, 0.15, 0], 0.08, P5)); x += 0.42; } return L;
}
export const CAMP = (o = {}) => small('cAMP', [...nucleotide(1), stick([0.85, 0.1, 0], [0.3, -0.45, 0.1], 0.08, NUC), ball([0.3, -0.45, 0.1], 0.13, P5, 1)], { color: '#e8fff2', halo: '#7df0ae', haloSize: 3, ...o });
export const ATP = (o = {}) => small('ATP', nucleotide(3), { color: '#e8fff2', halo: '#d8ffe6', haloSize: 3, ...o });
export const Trp = (o = {}) => { // indole double ring + side chain
  const c = C.trp, A = ring(-0.35, 0, c, c, 1, 0.38), L = A.L.slice(0, 12), p = [[-0.02, 0.24, 0], [0.42, 0.34, 0], [0.64, 0, 0], [0.42, -0.34, 0], [-0.02, -0.24, 0]];
  p.forEach((q, i) => { L.push(ball(q, 0.15, i === 3 ? '#ffe0c2' : c, 1)); if (i < 4) L.push(stick(q, p[i + 1], 0.085, c)); });
  L.push(stick(p[1], [0.75, 0.75, 0.1], 0.085, c), ball([0.75, 0.75, 0.1], 0.15, c, 1), stick([0.75, 0.75, 0.1], [1.2, 0.7, 0], 0.085, c), ball([1.2, 0.7, 0], 0.17, '#ffe0c2', 1));
  return small('Tryptophan', L, { color: '#ffd0a0', halo: '#ff7a12', haloSize: 3.4, haloO: 0.5, ...o });
};
export function tRNAgeo(c = '#ffffff', r = 0.2) {
  return merge([tube([[0, 2, 0], [0.1, 1.2, 0.1], [-0.05, 0.4, 0], [0.3, -0.2, 0], [1, -0.35, 0.1], [1.7, -0.25, 0], [1.9, 0.05, 0], [1.4, 0.2, 0], [0.8, 0.1, -0.1], [0.45, 0.6, 0], [0.4, 1.3, 0], [0.35, 1.8, 0]], r, c, 26, 5), ball([0, 2.1, 0], r * 1.2, c, 1)]);
}
export const TrpTRNA = (o = {}) => small('Trp-tRNA', [tRNAgeo('#5fdcf0', 0.16), ball([1.95, 0, 0], 0.34, C.trp, 2)], { color: '#fff', halo: '#ff7a12', haloSize: 2.6, size: 0.75, ...o });

/* ---- DNA built from named, clickable regions ---- */
export class Region {
  constructor(dna, d, x0) {
    Object.assign(this, d); this.x0 = x0; this.x1 = x0 + d.len; this.x = x0 + d.len / 2; this.dna = dna;
    this.u = { ...dna.u, uGlow: { value: 0 }, uDim: { value: 0 }, uEdge: { value: new THREE.Color(d.gene ? d.color : '#bcd6ff').lerp(new THREE.Color('#fff'), 0.45) } };
    const bb = d.gene ? d.color : C.dna, A = d.gene ? '#ffffff' : d.color || C.dnaLight, B = d.gene ? d.color : d.color || '#dbe8ff';
    this.mesh = new THREE.Mesh(helix(this.x0, this.x1, bb, A, B), molMat(this.u)); this.mesh.add(new THREE.Mesh(this.mesh.geometry, outlineMat(this.u, 0.05, '#101a3c')));
    dna.group.add(this.mesh); this._hi = 0;
  }
  get glow() { return this.u.uGlow.value; } set glow(v) { this.u.uGlow.value = v; }
  get dim() { return this.u.uDim.value; } set dim(v) { this.u.uDim.value = v; }
  get hi() { return this._hi; } set hi(v) { this._hi = v; this.mesh.scale.set(1, 1 + v * 0.22, 1 + v * 0.22); }
  center(v) { this.dna.group.updateWorldMatrix(true, false); return this.dna.group.localToWorld(v.set(this.x, 0, 0)); }
}
export class DNA {
  constructor(layout) {
    const len = layout.reduce((s, r) => s + r.len, 0); let x = -len / 2; this.len = len;
    this.group = new THREE.Group(); this.u = sharedUniforms({ sweep: 1, x0: x, x1: -x, base: C.dna }); this.r = {};
    this.regions = layout.map(d => { const r = new Region(this, d, x); x += d.len; if (d.id) this.r[d.id] = r; return r; });
  }
  get dissolve() { return this.u.uDissolve.value; } set dissolve(v) { this.u.uDissolve.value = v; this.group.visible = v < 0.995; }
  get tint() { return this.u.uTint.value; } set tint(v) { this.u.uTint.value = v; }
  get coil() { return this.u.uCoil.value; } set coil(v) { this.u.uCoil.value = v; }
}
const cCap = '#35c96a', cProm = '#b48cff', cOp = '#ff6a72';
export const LAC = [
  { len: 1.4 }, { id: 'pI', len: 1.4, color: cProm }, { id: 'lacI', len: 4, color: C.lacI, gene: true }, { len: 1.8 },
  { id: 'cap', len: 2.6, color: cCap }, { id: 'prom', len: 3.4, color: cProm }, { id: 'op', len: 2.8, color: cOp },
  { id: 'lacZ', len: 5, color: C.lacZ, gene: true }, { id: 'lacY', len: 3.6, color: C.lacY, gene: true }, { id: 'lacA', len: 2.8, color: C.lacA, gene: true }, { id: 'term', len: 1.6, color: C.term }, { len: 1.4 }];
export const LAC_MINI = [{ len: 0.6 }, { id: 'cap', len: 2.6, color: cCap }, { id: 'prom', len: 3.4, color: cProm }, { id: 'op', len: 2.8, color: cOp },
  { id: 'lacZ', len: 3.4, color: C.lacZ, gene: true }, { id: 'lacY', len: 2.6, color: C.lacY, gene: true }, { id: 'lacA', len: 2.2, color: C.lacA, gene: true }, { id: 'term', len: 0.9, color: C.term }];
export const TRP = [{ len: 1.4 }, { id: 'prom', len: 3.2, color: cProm }, { id: 'op', len: 2.6, color: cOp }, { id: 'trpL', len: 2.4, color: C.trpL, gene: true },
  { id: 'trpE', len: 4.6, color: C.trpE, gene: true }, { id: 'trpD', len: 4.4, color: C.trpD, gene: true }, { id: 'trpC', len: 4, color: C.trpC, gene: true }, { id: 'trpB', len: 3.6, color: C.trpB, gene: true }, { id: 'trpA', len: 2.8, color: C.trpA, gene: true }, { id: 'term', len: 1.6, color: C.term }, { len: 1.4 }];
export const TRP_MINI = [{ len: 0.6 }, { id: 'prom', len: 3.4, color: cProm }, { id: 'op', len: 2.8, color: cOp }, { id: 'trpE', len: 2.6, color: C.trpE, gene: true }, { id: 'trpD', len: 2.4, color: C.trpD, gene: true }, { id: 'trpC', len: 2.2, color: C.trpC, gene: true }, { id: 'trpB', len: 2, color: C.trpB, gene: true }, { id: 'trpA', len: 1.8, color: C.trpA, gene: true }, { id: 'term', len: 0.9, color: C.term }];
