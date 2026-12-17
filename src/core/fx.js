// CPU particle pool: trails, bursts, and swarms that assemble or scatter structures.
import * as THREE from 'three';
import { G } from './shaders.js';

const N = 1600, rnd = Math.random;
export class FX {
  constructor(scene) {
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(N * 3); this.col = new Float32Array(N * 3); this.sz = new Float32Array(N); this.al = new Float32Array(N);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('tint', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('sz', new THREE.BufferAttribute(this.sz, 1)); g.setAttribute('al', new THREE.BufferAttribute(this.al, 1));
    this.m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uPx: { value: 1 } },
      vertexShader: `attribute vec3 tint;attribute float sz,al;varying vec3 c;varying float a;uniform float uPx;
void main(){c=tint;a=al;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=sz*uPx/max(1.,-v.z);}`,
      fragmentShader: `varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.2,d);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.5,0.,d)*.65),k*a);
#include <colorspace_fragment>
}`,
    });
    this.pts = new THREE.Points(g, this.m); this.pts.frustumCulled = false; this.pts.renderOrder = 5; scene.add(this.pts);
    this.q = Array.from({ length: N }, () => ({ life: 0 })); this.i = 0; this.tc = new THREE.Color();
  }
  emit(x, y, z, vx, vy, vz, life, size, color, to) {
    const i = this.i = (this.i + 1) % N;
    Object.assign(this.q[i], { x, y, z, vx, vy, vz, life, max: life, size, to, sx: x, sy: y, sz: z });
    this.tc.set(color).toArray(this.col, i * 3);
  }
  burst(p, color, n = 40, sp = 5, size = 0.32) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, b = Math.acos(2 * rnd() - 1), s = sp * (0.3 + rnd());
      this.emit(p.x, p.y, p.z, s * Math.sin(b) * Math.cos(a), s * Math.cos(b), s * Math.sin(b) * Math.sin(a), 0.6 + rnd() * 0.8, size * (0.5 + rnd()), color);
    }
  }
  line(x0, x1, colors, mode = 'in', n = 420) { // swarm that forms (in) or leaves (out) a DNA-shaped line
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * rnd(), a = rnd() * 6.28, c = colors[i % colors.length], l = 0.9 + rnd() * 1.3, s = 0.3 + rnd() * 0.2;
      const far = [x + (rnd() - 0.5) * 16, (rnd() - 0.5) * 14, (rnd() - 0.5) * 14], on = [x, Math.cos(a) * 1.05, Math.sin(a) * 1.05];
      if (mode === 'in') this.emit(...far, 0, 0, 0, l, s, c, on); else this.emit(...on, 0, 0, 0, l, s, c, far);
    }
  }
  update(dt, h, dpr) {
    this.m.uniforms.uPx.value = h * dpr / (2 * G.uTan.value);
    for (let i = 0; i < N; i++) {
      const q = this.q[i]; if (q.life <= 0) { this.al[i] = 0; this.sz[i] = 0; continue; }
      q.life -= dt; const k = Math.max(0, q.life / q.max);
      if (q.to) { const e = 1 - k, s = e * e * (3 - 2 * e); q.x = q.sx + (q.to[0] - q.sx) * s; q.y = q.sy + (q.to[1] - q.sy) * s; q.z = q.sz + (q.to[2] - q.sz) * s; }
      else { const d = Math.exp(-2.2 * dt); q.vx *= d; q.vy *= d; q.vz *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
      this.pos[i * 3] = q.x; this.pos[i * 3 + 1] = q.y; this.pos[i * 3 + 2] = q.z;
      this.sz[i] = q.size * (0.4 + 0.6 * k); this.al[i] = Math.min(1, k * 3) * Math.min(1, (1 - k) * 8) * 0.9;
    }
    const a = this.pts.geometry.attributes; a.position.needsUpdate = a.tint.needsUpdate = a.sz.needsUpdate = a.al.needsUpdate = true;
  }
}
