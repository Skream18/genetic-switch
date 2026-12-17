// The living cell: backdrop, crowded cytoplasm, nucleoid, and the whole bacterium with its three-layer envelope.
import * as THREE from 'three';
import gsap from 'gsap';
import { G, HAZE, sharedUniforms, molMat } from './shaders.js';
import { blob, merge, tube, ball, stick, rng, paint, v3 } from './geo.js';
import { tRNAgeo } from './molecules.js';
import { DynTube } from './actor.js';

export const ENV = { // haze colors per chapter
  out: { a: '#cfe6e2', b: '#eaf5ef', c: '#f6ecd2', d: 0.0024 },
  lac: { a: '#eac98f', b: '#f3dab2', c: '#8fcbb9', d: 0.0172 },
  trp: { a: '#f0bf86', b: '#f9dcb4', c: '#f3b69c', d: 0.0172 },
  att: { a: '#eec394', b: '#f7dcbd', c: '#e2b3b4', d: 0.0168 },
  quiz: { a: '#dcc5d6', b: '#eedfe8', c: '#c2b3e0', d: 0.0172 },
};
const CS = '\n#include <colorspace_fragment>\n}';
const inst = (a, n) => new THREE.InstancedBufferAttribute(new Float32Array(a), n);

export class Env {
  constructor(engine) {
    this.e = engine; const s = engine.scene;
    this.bg = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { ...G, uInv: { value: new THREE.Matrix4() } },
      vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `${HAZE} varying vec2 u;uniform mat4 uInv;void main(){vec4 p=uInv*vec4(u,1.,1.);vec3 d=normalize(p.xyz/p.w-cameraPosition);vec3 c=haze(d);
 vec3 q=d*5.;q+=vec3(vn(q+uTime*.05),vn(q+5.-uTime*.04),0.)*1.6;float k=1.-abs(vn(q*1.4)*2.-1.);c+=vec3(1.,.95,.8)*pow(k,9.)*.1; // drifting caustics
 c*=.93+.12*vn(d*9.+uTime*.03);gl_FragColor=vec4(c,1.);${CS}`,
    }));
    this.bg.frustumCulled = false; this.bg.renderOrder = -10; s.add(this.bg);
    this.inside = new THREE.Group(); s.add(this.inside); this.crowds = [];
    this.buildCrowd(); this.buildNucleoid(); this.buildCell();
    (engine.late ||= []).push(() => this.bg.material.uniforms.uInv.value.copy(engine.cam.projectionMatrix).invert().premultiply(engine.cam.matrixWorld));
  }

  /* ---- macromolecular crowding: GPU-animated instances ---- */
  crowd(geo, n, { scale = [1, 1], cols = ['#ffffff'], speed = 1, seed = 1, box = 42, cut = 0 }) {
    const g = new THREE.InstancedBufferGeometry(), r = rng(seed), c = new THREE.Color();
    g.index = geo.index; for (const k of ['position', 'normal', 'color']) g.setAttribute(k, geo.attributes[k]);
    const P = [], S = [], K = [], Z = [];
    for (let i = 0; i < n; i++) {
      P.push((r() - 0.5) * 2 * box, (r() - 0.5) * 2 * box, (r() - 0.5) * 2 * box); S.push(r(), r(), r(), r());
      c.set(cols[Math.floor(r() * cols.length)]).offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.08); K.push(c.r, c.g, c.b);
      Z.push(scale[0] + (scale[1] - scale[0]) * r() * r());
    }
    g.setAttribute('iPos', inst(P, 3)); g.setAttribute('iSeed', inst(S, 4)); g.setAttribute('iColor', inst(K, 3)); g.setAttribute('iScale', inst(Z, 1));
    g.instanceCount = n;
    const m = new THREE.Mesh(g, molMat(sharedUniforms({ fog: 1, spec: 0.12 }), { defines: { CROWD: '' }, uniforms: { uBox: { value: box }, uSpeed: { value: speed }, uCut: { value: cut } } }));
    m.frustumCulled = false; m.userData.n = n; this.inside.add(m); this.crowds.push(m); return m;
  }
  buildCrowd() {
    const rib = merge([
      blob([[0, 0.6, 0, 1.35, '#c9a0b0'], [-0.9, 0.5, 0.2, 0.95, '#c195a8'], [0.9, 0.6, -0.1, 0.95, '#c9a0b0'], [0, 1.7, 0, 0.6, '#d3adba'], [1.3, 1.35, 0, 0.4, '#c9a0b0']], { res: 0.52, bump: 0.1 }),
      blob([[0, -1, 0.1, 0.85, '#ac9dbb'], [-0.9, -0.85, 0, 0.7, '#ac9dbb'], [0.9, -0.8, 0.1, 0.7, '#b5a6c3']], { res: 0.52, bump: 0.1 })]);
    this.crowd(rib, 240, { scale: [1.0, 1.35], speed: 0.22, seed: 3 });
    // polysomes: several ribosomes along one mRNA
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(v3(i * 2.6 - 10.4, Math.sin(i * 1.3) * 1.5, Math.cos(i * 1.7) * 1.4));
    const cv = new THREE.CatmullRomCurve3(pts), poly = [tube(pts, 0.13, '#cfe3e2', 70, 5)];
    for (let i = 0; i < 6; i++) { const g = rib.toNonIndexed(), q = cv.getPoint((i + 0.6) / 6.4); poly.push(g.rotateX(i * 1.1).scale(0.85, 0.85, 0.85).translate(q.x, q.y, q.z)); }
    this.poly = this.crowd(merge(poly), 26, { scale: [0.9, 1.1], speed: 0.15, seed: 11, cut: 1 }); this.poly.geometry.instanceCount = 10;
    const tones = ['#c9b896', '#b9b9a0', '#a9bcb0', '#cdab98', '#bfa9b4', '#b3b7bf', '#d2c2a4', '#a8b7a2', '#c7b0a0'], r = rng(5);
    for (let i = 0; i < 5; i++) {
      const b = [], k = 3 + Math.floor(r() * 4); for (let j = 0; j < k; j++) b.push([(r() - 0.5) * 1.9, (r() - 0.5) * 1.5, (r() - 0.5) * 1.6, 0.55 + r() * 0.5, '#ffffff']);
      this.crowd(blob(b, { res: 0.47, bump: 0.12 }), 300, { scale: [0.65, 1.7], cols: tones, speed: 0.5 + i * 0.12, seed: 20 + i });
    }
    this.crowd(tRNAgeo('#ffffff', 0.24), 170, { scale: [0.55, 0.8], cols: ['#b9cfcb', '#c6c9b4', '#a9c4c4'], speed: 1.1, seed: 31 });
    const mr = []; for (let i = 0; i < 7; i++) mr.push(v3(i * 1.8 - 5.4, Math.sin(i * 2.1), Math.cos(i * 1.4) * 1.2));
    this.crowd(tube(mr, 0.12, '#d3e9e6', 44, 5), 40, { scale: [0.8, 1.5], speed: 0.6, seed: 41, cut: 1 });
    this.crowd(ball([0, 0, 0], 1, '#f3e9d2', 3), 14, { scale: [1.8, 3], speed: 0.12, seed: 51 }).material.uniforms.uSpec.value = 0.9; // glassy storage granules
    // ions, water, metabolites, micro-bubbles
    const n = 1900, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = (Math.random() - 0.5) * 84;
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...G, uPx: { value: 1 } },
      vertexShader: `${HAZE} uniform float uPx,uShow,uMotion;varying float a;varying vec3 c;void main(){vec3 p=position;float t=uTime*uMotion,s=h31(position);
 p+=vec3(sin(t*.5+s*40.),sin(t*.6+s*70.),cos(t*.4+s*90.))*1.6+vec3(t*(s-.5),t*.25*s,0.);p=mod(p+42.,84.)-42.;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
 gl_PointSize=min(26.,(.12+.2*s)*uPx/max(1.,-v.z));a=.5*uShow*smoothstep(2.,8.,-v.z)*smoothstep(62.,30.,-v.z);c=mix(vec3(1.,.96,.85),vec3(.55,.5,.42),step(.6,s));}`,
      fragmentShader: `varying float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.55,d)*(.45+.55*smoothstep(.3,.9,d));gl_FragColor=vec4(c,k*a);${CS}`,
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    this.specks = new THREE.Points(g, m); this.specks.frustumCulled = false; this.inside.add(this.specks);
  }
  buildNucleoid() { // membrane-free, looped, supercoiled DNA; desaturated so it stays background
    const r = rng(77), L = [], cols = ['#8d9db4', '#98a5b6', '#8497ae'], h = () => r() - 0.5;
    for (let j = 0; j < 7; j++) {
      const ax = []; let p = v3(h() * 34, h() * 12, -20 - r() * 9); const d = v3(h(), h(), h() * 0.4).normalize();
      for (let i = 0; i < 9; i++) { ax.push(p.clone()); d.add(v3(h(), h(), h() * 0.5).multiplyScalar(1.1)).normalize(); p = p.clone().addScaledVector(d, 4); p.z = Math.min(-14, Math.max(-32, p.z)); }
      const c = new THREE.CatmullRomCurve3(ax), A = [], B = [], n = 90;
      for (let i = 0; i <= n; i++) {
        const q = c.getPoint(i / n), a = i * 0.42, R = 0.95 * Math.sqrt(Math.max(0.05, Math.sin(Math.PI * Math.min(1, 0.05 + i / n * 0.92)))), o = v3(Math.cos(a) * R, Math.sin(a) * R, Math.cos(a * 0.5) * 0.4);
        A.push(q.clone().add(o)); B.push(q.clone().sub(o));
      }
      L.push(tube([...A, ...B.reverse()], 0.34, cols[j % 3], 420, 6, true));
    }
    this.nuc = new THREE.Mesh(merge(L), molMat(sharedUniforms({ fog: 1, spec: 0.1 }))); this.inside.add(this.nuc);
  }

  /* ---- the whole bacterium, seen from outside ---- */
  buildCell() {
    const cell = this.cell = new THREE.Group(); this.e.scene.add(cell); const R = 62, H = 130;
    const shell = (r, frag, o) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, H, 40, 90).rotateZ(Math.PI / 2), new THREE.ShaderMaterial({
        uniforms: { ...G }, ...o,
        vertexShader: 'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',
        fragmentShader: `${HAZE} varying vec3 p,n,v;void main(){vec3 N=normalize(n),V=normalize(v);float nv=max(dot(N,V),0.);${frag}${CS}`,
      })); cell.add(m); return m;
    };
    this.inner = shell(57, `float g=vn(p*.16)*.6+vn(p*.4)*.4;vec3 c=mix(vec3(.80,.55,.28),vec3(.95,.76,.46),g);
 float nu=smoothstep(.95,.45,length(p.xy*vec2(.5,1.))/52.+vn(p*.06)*.5-.12);float lp=1.-abs(vn(p*.13+3.)*2.-1.);c=mix(c,mix(vec3(.45,.55,.68),vec3(.75,.83,.92),pow(lp,5.)),nu*.75);
 float dt=vn(p*1.1);c=mix(c,vec3(.62,.34,.40),smoothstep(.68,.8,dt)*(1.-nu*.6)*.7);c*=.5+.65*nv;c=pow(c,vec3(1.9));c+=vec3(1.,.7,.35)*pow(1.-nv,3.)*.2;gl_FragColor=vec4(c,1.);`, {});
    this.outer = shell(R, `vec2 q=vec2(p.x,atan(p.z,p.y)*62.)*.9;q.x+=.5*step(1.,mod(q.y,2.));vec2 f=fract(q)-.5;float w2=fwidth(q.x)+fwidth(q.y);float head=smoothstep(.5,.2,length(f))*smoothstep(1.2,.2,w2);
 float sh=.5+.5*sin(p.x*.12+vn(p*.07+uTime*.1)*7.+uTime*.6);vec3 c=mix(vec3(.23,.60,.50),vec3(.62,.86,.62),sh);c=mix(c,vec3(.95,.9,.72),head*.5);c*=.6+.5*nv;c=pow(c,vec3(1.8));
 float spec=pow(max(dot(N,normalize(vec3(.3,.85,.6))),0.),18.);c+=spec*.55;float a=.16+.75*pow(1.-nv,1.7)+head*.12+spec*.4;gl_FragColor=vec4(c,min(a,.97));`, { transparent: true, depthWrite: false });
    // pili and flagellar basal bodies
    const r = rng(9), L = [], cap = x => Math.sign(x) * Math.min(Math.abs(x), H / 2);
    const surf = (x, t, rr) => { const hx = Math.max(0, Math.abs(x) - H / 2), k = Math.sqrt(Math.max(0, rr * rr - hx * hx)); return [x, Math.cos(t) * k, Math.sin(t) * k]; };
    for (let i = 0; i < 230; i++) {
      const x = (r() - 0.5) * 240, a = surf(x, r() * 6.28, R - 1), n = v3(a[0] - cap(x), a[1], a[2]).normalize(), l = 9 + r() * 13;
      if (Math.hypot(a[0], a[1]) > 26 || a[2] < 0) L.push(stick(a, [a[0] + n.x * l + (r() - 0.5) * 8, a[1] + n.y * l + (r() - 0.5) * 8, a[2] + n.z * l + (r() - 0.5) * 8], 0.28, '#9fb8a0', 5));
    }
    this.flag = [[-112, 1.2], [-95, 2.6], [-118, 4], [-70, 5.2], [100, 2.2]].map(([x, t], i) => {
      const a = v3(...surf(x, t, R)), n = v3(a.x - cap(x), a.y, a.z).normalize(), q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), n);
      for (const [h, w] of [[-1.5, 3.4], [0.4, 2.6], [2, 3]]) L.push(paint(new THREE.CylinderGeometry(w, w, 0.9, 18).applyQuaternion(q).translate(a.x + n.x * h, a.y + n.y * h, a.z + n.z * h), '#8a7f6a'));
      const dir = n.clone().multiplyScalar(0.35).add(v3(Math.sign(x), 0.12 * (i - 2), 0)).normalize(), U = v3(0, 1, 0).cross(dir).normalize(), W = dir.clone().cross(U);
      const tb = new DynTube({ n: 90, r: 0.75, color: '#8fa98c', outline: 0, rad: 6, fog: 1 }); cell.add(tb.mesh); return { a, n, dir, U, W, tb, i };
    });
    cell.add(new THREE.Mesh(merge(L), molMat(sharedUniforms({ fog: 1 }))));
    // neighbouring cells, out of focus
    for (const [x, y, z, s, rz, ry] of [[-230, 120, -260, 0.9, 0.5, 0.3], [260, -110, -330, 1.1, -0.7, 0.5], [190, 170, -420, 1, 1.1, 0], [-300, -150, -380, 1.2, 0.2, -0.6], [40, -210, -300, 0.7, -0.3, 0.8]]) {
      const m = new THREE.Mesh(paint(new THREE.CapsuleGeometry(50, 130, 12, 30).rotateZ(1.57), '#9fbfa6'), molMat(sharedUniforms({ fog: 1.1, soft: 0.95, spec: 0 })));
      m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(0, ry, rz); cell.add(m);
    }
    this.buildPatch(cell);
  }
  /* Detailed envelope where the camera crosses: outer membrane, peptidoglycan, inner membrane. */
  buildPatch(cell) {
    const g = this.patch = new THREE.Group(); cell.add(g); const u = this.patchU = { uPart: { value: 0 }, uGrow: { value: 0 } };
    const r = rng(4), q = new THREE.Quaternion(), e = new THREE.Euler(), one = v3(1, 1, 1), mat = (x, y, z) => new THREE.Matrix4().compose(v3(x, y, z), q.setFromEuler(e), one);
    const add = (geo, list) => { const m = new THREE.InstancedMesh(geo, molMat(sharedUniforms({ fog: 0.5 }), { defines: { LIPID: '' }, uniforms: u }), list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; g.add(m); };
    for (const [R, c1, c2] of [[62, '#6fae93', '#c8b070'], [58, '#d0a85c', '#d8b878']]) {
      const lip = c => merge([ball([0, 0, 0], 0.5, c, 1), stick([0.14, 0, -0.3], [0.2, 0.05, -1.5], 0.09, '#f1e3bf', 5), stick([-0.14, 0, -0.3], [-0.2, -0.05, -1.5], 0.09, '#f1e3bf', 5)]);
      const Z = y => Math.sqrt(R * R - y * y);
      for (const s of [1, -1]) {
        const L = []; for (let i = -19; i <= 19; i++) for (let j = -21; j <= 21; j++) {
          const x = (i + (j & 1) * 0.5) * 1.08, y = j * 0.95; if (x * x + y * y < 0.6 || x * x + y * y > 395) continue;
          e.set(s < 0 ? Math.PI : 0, 0, r() * 6); L.push(mat(x, y, Z(y) + (s > 0 ? 0 : -3.2)));
        } add(lip(s > 0 ? c1 : c2), L);
      }
      const P = [], k = R > 60 ? '#b59a8c' : '#a996b8';
      for (let i = 0; i < 11; i++) { const t = i * 2.4, d = 7 + (i * 3.1) % 9, y = Math.sin(t) * d; e.set(r() * 0.3, r() * 0.3, r() * 6); P.push(mat(Math.cos(t) * d, y, Z(y) - 1.6)); }
      add(blob([[-0.8, 0, 0, 1.1, k], [0.8, 0.2, 0, 1.1, k], [0, 0.7, 1.3, 0.9, '#c9b3a0'], [0, -0.6, -1.4, 1, k]], { res: 0.3 }), P);
    }
    const N = [], Y = y => Math.sqrt(3600 - y * y) - 0.2;
    for (let j = -10; j <= 10; j++) {
      const y = j * 1.6, p = [], mx = Math.floor(Math.sqrt(290 - y * y) / 1.7); for (let i = -mx; i <= mx; i++) p.push(v3(i * 1.7, y + Math.sin(i * 1.3 + j) * 0.2, Y(y)));
      N.push(tube(p, 0.17, '#c7935e', 50, 5)); for (let i = 1 - mx; i < mx; i++) if (((i + j) & 1) && Math.hypot(i * 1.7, y + 1.6) < 16) N.push(stick([i * 1.7, y, Y(y)], [i * 1.7, y + 1.6, Y(y + 1.6)], 0.11, '#dcb27e', 5));
    }
    this.net = new THREE.Mesh(merge(N), molMat(sharedUniforms({ fog: 0.5 }))); g.add(this.net);
  }

  set(name, dur = 2) {
    const v = ENV[name]; this.name = name;
    for (const [k, u] of [['a', 'uHA'], ['b', 'uHB'], ['c', 'uHC']]) { const c = new THREE.Color(v[k]); gsap.to(G[u].value, { r: c.r, g: c.g, b: c.b, duration: dur, ease: 'sine.inOut', overwrite: true }); }
    this.e.baseDensity = v.d; gsap.to(G.uDensity, { value: v.d, duration: dur, ease: 'sine.inOut', overwrite: true });
    this.poly.geometry.instanceCount = name === 'att' ? 26 : 10; // coupled transcription and translation becomes prominent
  }
  setInside(on) { this.inside.visible = on; this.cell.visible = !on; G.uShow.value = on ? 1 : 0; }
  lowPower() { // thin the crowd in steps, but never below 55%: the crowding is part of the story
    this.k = Math.max(0.55, (this.k || 1) - 0.15); for (const m of this.crowds) if (m !== this.poly) m.geometry.instanceCount = Math.round(m.userData.n * this.k);
  }
  update() {
    const t = G.uTime.value * G.uMotion.value; this.specks.material.uniforms.uPx.value = this.e.h * this.e.dpr / (2 * G.uTan.value);
    this.nuc.rotation.x = Math.sin(t * 0.07) * 0.05; this.nuc.position.y = Math.sin(t * 0.13) * 0.6;
    if (!this.cell.visible) return;
    const d = this.e.cam.position.z; this.patch.visible = d < 135 && d > 40; this.patchU.uGrow.value = THREE.MathUtils.smoothstep(130 - d, 0, 35); this.net.visible = d < 108;
    for (const f of this.flag) f.tb.set((s, p) => {
      const l = s * 150, r = Math.min(1, s * 6) * 8, a = s * 22 - t * 3 + f.i;
      p.copy(f.a).addScaledVector(f.n, Math.min(10, l * 0.4)).addScaledVector(f.dir, l).addScaledVector(f.U, Math.cos(a) * r).addScaledVector(f.W, Math.sin(a) * r);
    });
  }
}
