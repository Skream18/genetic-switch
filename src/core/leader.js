// The trp leader RNA: a chain folded by heading angles, so 2-3 and 3-4 pairing preserve its length and exclude each other.
import * as THREE from 'three';
import { DynTube, Actor } from './actor.js';
import { stick } from './geo.js';

const SEG = [['lead', 1.6, '#12cdea'], ['r1', 4.2, '#7ff0ff'], ['g12', 0.8, '#12cdea'], ['r2', 3.2, '#009fc9'], ['g23', 1.1, '#12cdea'], ['r3', 3.2, '#4ff5e0'], ['g34', 1.1, '#12cdea'], ['r4', 3.2, '#0b7fb5'], ['u', 1.8, '#c4f7ff'], ['down', 9, '#12cdea']];
export class Leader {
  constructor(k, exit) {
    this.k = k; this.exit = exit; this.L = 0.1; this.h23 = 0; this.h34 = 0; this.s = {}; let x = 0;
    for (const [id, l, c] of SEG) { this.s[id] = [x, x + l, new THREE.Color(c), id]; x += l; }
    this.U = this.s.u[1]; this.codon = this.s.r1[0] + 3.3; this.stop = this.s.r2[0] + 0.8;
    const white = new THREE.Color('#fff'), trp = new THREE.Color('#ff7a12'), seg = Object.values(this.s);
    this.tube = k.tube(new DynTube({ n: 200, rad: 7, r: 0.2, outline: 0.055, colorAt: (f, c) => { const s = f * this.L; const q = seg.find(a => s <= a[1]) || seg[9]; c.copy(s > this.codon - 0.1 && s < this.codon + 0.75 ? trp : q[2]); const g = this['_' + q[3]]?.glow; if (g) c.lerp(white, g * 0.6); } }));
    this.rungs = [['r2', 'r3', 'h23', '#b8fff2'], ['r3', 'r4', 'h34', '#cfe9ff']].map(([a, b, h, c]) => {
      const act = k.add(new Actor({ float: 0, outline: 0.03, color: '#fff' })), g = stick([0, -0.5, 0], [0, 0.5, 0], 0.09, c, 6);
      return { a, b, h, act, m: Array.from({ length: 7 }, () => act.add(g)) };
    });
    k.up(() => this.update()); this.update();
  }
  pos(s, v) { const P = this.tube.P, f = Math.max(0, Math.min(1, s / this.L)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)); return v.copy(P[i]).lerp(P[i + 1], f - i); }
  seg(id) { // target-like handle used by hotspots and labels
    const me = this, q = this.s[id]; return this['_' + id] ||= { u: { uEdge: { value: q[2] } }, glow: 0, hi: 0, dim: 0, get dissolve() { return me.L > q[0] + 1 ? me.tube.dissolve : 1; }, center: v => me.pos(Math.min(me.L, (q[0] + q[1]) / 2), v) };
  }
  update() {
    const { s, L, h23, h34 } = this, H = Math.PI / 2, n = this.tube.n, ds = L / (n - 1), T = this.k.t; let x = 0, y = 0; const X = [0], Y = [0];
    const pair = (a, g, b, h, d) => d < s[a][0] || d > s[b][1] ? 0 : d < s[a][1] ? H * h : d < s[b][0] ? H * h * (1 - 2 * (d - s[g][0]) / (s[g][1] - s[g][0])) : -H * h;
    for (let i = 1; i < n; i++) {
      const d = (i - 0.5) * ds; let a = pair('r2', 'g23', 'r3', h23, d) + pair('r3', 'g34', 'r4', h34, d);
      if (L - d < 2) a += -0.85 * (1 - Math.abs(a) / H); x += Math.cos(a) * ds; y += Math.sin(a) * ds; X.push(x); Y.push(y);
    }
    const e = this.exit(); this.tube.set((f, P, i) => { const d = f * L, w = Math.min(1, (L - d) * 0.5); P.set(e.x + X[i] - x, e.y + Y[i] - y + Math.sin(d * 0.9 + T * 0.8) * 0.12 * w, e.z + Math.sin(d * 0.7 + T * 0.6) * 0.22 * w); });
    const A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    for (const r of this.rungs) {
      const h = this[r.h]; r.act.dissolve = L < s[r.b][1] ? 1 : 1 - THREE.MathUtils.smoothstep(h, 0.75, 1);
      r.m.forEach((m, i) => { const f = (i + 0.5) / 7; this.pos(s[r.a][0] + f * 3.2, A); this.pos(s[r.b][1] - f * 3.2, B); m.position.lerpVectors(A, B, 0.5); B.sub(A); m.scale.set(1, Math.max(0.01, B.length()), 1); m.quaternion.setFromUnitVectors(up, B.normalize()); });
    }
  }
}
