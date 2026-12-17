// Stage: an operon with its regulatory cast, plus the continuous transcription loop.
import * as THREE from 'three';
import { DNA, RNAP, Ribosome, LAC, C } from './molecules.js';
import { DynTube } from './actor.js';

export class Stage {
  constructor(k, { layout = LAC, at = [0, 0, 0], scale = 1 } = {}) {
    this.k = k; this.g = new THREE.Group(); this.g.position.set(...at); this.g.scale.setScalar(scale); k.root.add(this.g);
    this.dna = new DNA(layout); this.g.add(this.dna.group); k.dnas.push(this.dna);
  }
  x(id) { return this.dna.r[id].x; }
  actor(make, o) { return this.k.add(make(o), this.g); }
  /* RNA polymerase tries to start but the repressor is in the way */
  blocked(tl, at, pol) {
    const x = this.x('prom'); this.k.dock(tl, at, pol, [x - 0.8, 0.5, 0.2], { from: [x - 7, 7, 6], color: '#b27bff', dur: 2.4, settle: 0.08 });
    tl.to(pol.p, { x: x - 0.35, y: 0.15, duration: 0.35, ease: 'power2.in' }, at + 2.5).to(pol.p, { x: x - 1.1, y: 0.6, duration: 0.4, ease: 'power2.out' }, at + 2.85)
      .to(pol.p, { x: x - 0.35, y: 0.15, duration: 0.35, ease: 'power2.in' }, at + 3.4).call(() => this.k.fx.burst(this.dna.r.op.center(new THREE.Vector3()), '#ff6a72', 30, 4), null, at + 3.75)
      .to(pol.p, { x: x - 1.2, y: 0.8, duration: 0.45, ease: 'power2.out' }, at + 3.75).to(pol.p, { x: x - 5.5, y: 4.6, z: 3, duration: 2.2, ease: 'power2.inOut' }, at + 4.4).to(pol, { float: 1, duration: 1.4 }, at + 4.8);
    return at + 6.6;
  }
}

/* Polymerases travelling from promoter to terminator, each with a growing mRNA (and a translating ribosome). */
export class Loop {
  constructor(st, { first, K = 1, speed = 0.1, gap = 0.45, ribo = true, from = 'prom', to = 'term', pool = 3 } = {}) {
    Object.assign(this, { st, K, speed, gap, t: 0, on: false }); this.x0 = st.x(from); this.x1 = st.x(to); this.len = Math.min(10, (this.x1 - this.x0) * 0.62); const k = st.k;
    this.u = Array.from({ length: pool }, (_, j) => {
      const pol = j === 0 && first ? first : st.actor(RNAP, { float: 0 }).hide(), rna = k.tube(new DynTube({ n: 64, rad: 6, r: 0.16, color: C.rna }), st.g); rna.dissolve = 1;
      const rb = ribo ? st.actor(Ribosome, { size: 0.42, float: 0, halo: null }).hide() : null; return { pol, rna, rb, j };
    });
    k.up(dt => this.update(dt));
  }
  start(K = this.K, speed = this.speed) { this.K = K; this.speed = speed; this.on = true; this.t = 0; }
  stop() { this.on = false; }
  update(dt) {
    if (!this.on) { for (const u of this.u) { if (u.rna.dissolve < 1) u.rna.dissolve = Math.min(1, u.rna.dissolve + dt * 1.2); if (this.t && u.pol.dissolve < 1 && u.run) u.pol.dissolve = Math.min(1, u.pol.dissolve + dt * 1.2); if (u.rb) u.rb.dissolve = Math.max(u.rb.dissolve, u.rna.dissolve); } return; }
    this.t += dt * this.speed; const per = Math.max(1.25, this.K * this.gap), T = this.st.k.t;
    for (const u of this.u) {
      const raw = this.t - u.j * this.gap; if (u.j >= this.K || raw < 0) { if (u.j) { u.pol.dissolve = 1; u.rna.dissolve = 1; if (u.rb) u.rb.dissolve = 1; } continue; }
      const p = raw % per, q = Math.min(1, p), first = raw < per && u.j === 0, e = q < 0.08 ? q * q / 0.16 : q - 0.04; u.run = true;
      u.pol.p.set(this.x0 + (this.x1 - this.x0) * e / 0.96, q > 0.96 ? (q - 0.96) * 50 + Math.max(0, p - 1) * 14 : Math.sin(T * 5 + u.j) * 0.03, 0); u.pol.float = 0;
      u.pol.dissolve = Math.max(first ? 0 : 1 - Math.min(1, p / 0.06), THREE.MathUtils.smoothstep(p, 0.97, 1.08));
      const L = Math.max(0.05, this.len * q), off = Math.max(0, p - 0.97) * 9, hx = u.pol.p.x - 0.5, hy = Math.min(u.pol.p.y, 2) + 1.75 + off, z0 = 0.7;
      u.rna.set((s, P) => { const d = s * L, m = Math.min(1, d * 0.5); P.set(hx - d * 0.66 + Math.sin(d * 1.3 + T * 0.6) * 0.2 * m, hy + 2.4 * (1 - Math.exp(-d * 0.45)) + Math.sin(d * 1.15 + T * 0.9 + u.j) * 0.4 * m, z0 + Math.sin(d * 0.8 + T * 0.5 + u.j * 2) * 0.6 * m); });
      u.rna.dissolve = p < 0.05 ? 1 : THREE.MathUtils.smoothstep(p, 1.0, 1.2);
      if (u.rb) { const i = Math.floor(0.55 * (u.rna.n - 1)); u.rb.p.copy(u.rna.P[i]); u.rb.dissolve = Math.max(1 - THREE.MathUtils.smoothstep(q, 0.4, 0.5), u.rna.dissolve); }
    }
  }
}
