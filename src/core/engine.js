// Renderer, camera rig (orbit + GSAP flights that never fight each other), picking, adaptive quality.
import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { G } from './shaders.js';

const tmp = new THREE.Vector3();
export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.maxDpr = Math.min(devicePixelRatio || 1, 1.75); this.dpr = this.maxDpr;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(40, 1, 0.3, 1200);
    this.ctl = new OrbitControls(this.cam, canvas);
    Object.assign(this.ctl, { enableDamping: true, dampingFactor: 0.07, rotateSpeed: 0.75, zoomSpeed: 0.8, panSpeed: 0.8, minDistance: 5, maxDistance: 60 });
    this.free = false; this.user = false; this.focus = null; this.view = null;
    this.ins = { l: 0, r: 0, t: 0, b: 0 }; this.off = { x: 0, y: 0 };
    this.baseDensity = 0.02; this.onTick = []; this.hots = () => []; this.ms = 16; this.slow = 0;
    this.cb = {}; this.bindPointer(); this.resize();
    addEventListener('resize', () => this.resize());
    let last = performance.now();
    const loop = now => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); this.adapt(now - last); last = now;
      G.uTime.value += dt;
      for (const f of this.onTick) f(dt);
      if (this.free) this.cam.lookAt(this.ctl.target); else this.ctl.update();
      const c = this.cam;
      c.setViewOffset(this.w, this.h, this.off.x, this.off.y, this.w, this.h);
      c.updateMatrixWorld();
      G.uFocus.value = c.position.distanceTo(this.ctl.target);
      for (const f of this.late || []) f(dt);
      this.r.render(this.scene, c);
    };
    this.start = () => requestAnimationFrame(loop);
  }
  adapt(ms) { // step the resolution, then the crowd, down on slow laptops
    if (ms > 400 || document.hidden) return;
    this.ms += (ms - this.ms) * 0.04;
    if (this.ms > 30) { if (++this.slow > 70) { this.slow = 0; this.ms = 18; if (this.dpr > 0.85) { this.dpr = Math.max(0.8, this.dpr - 0.25); this.resize(); } else this.cb.lowPower?.(); } } else this.slow = Math.max(0, this.slow - 1);
  }
  resize() {
    this.w = innerWidth; this.h = innerHeight;
    this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false);
    this.cam.aspect = this.w / this.h; this.cam.updateProjectionMatrix();
    G.uAspect.value = this.cam.aspect; G.uTan.value = Math.tan(this.cam.fov * Math.PI / 360);
    this.cb.resize?.();
  }
  get portrait() { return this.w / this.h < 0.8; }

  /* ---- camera ---- */
  fit(v) { // view {c:[x,y,z], w, h, az, el, pc, pw} -> distance that fits w x h inside the UI-free area
    const W = Math.max(160, this.w - this.ins.l - this.ins.r), H = Math.max(140, this.h - this.ins.t - this.ins.b);
    const w = this.portrait ? (v.pw ?? Math.min(v.w, 15)) : v.w;
    const vh = this.tight ? v.hd ?? v.h * 0.72 : v.h, drop = (v.h - vh) * 0.36; // with the deck open, spend the space on the DNA
    const d = Math.max(vh * this.h / H, w * this.h / W) / (2 * Math.tan(this.cam.fov * Math.PI / 360));
    const c = this.portrait && v.pc ? v.pc : v.c, az = v.az ?? 0.18, el = v.el ?? 0.16, t = new THREE.Vector3(c[0], c[1] - drop, c[2]);
    return { t, d, p: t.clone().add(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d)) };
  }
  setView(v, dur = 1.8, ease = 'power3.inOut') {
    this.view = v; this.user = false; this.focus = null;
    const f = this.fit(v); this.ctl.maxDistance = Math.max(40, f.d * 1.7); this.ctl.minDistance = v.min ?? 4;
    gsap.to(G.uDensity, { value: this.baseDensity > 0.01 ? this.baseDensity * 27 / Math.max(27, f.d) : this.baseDensity, duration: dur });
    this.fly(f.t, f.p, dur, ease);
  }
  scripted(v, dur) { if (!this.user && !this.focus) this.setView(v, dur); else this.view = v; } // scene-timeline moves yield to the presenter
  zoomTo(center, size, dur = 1.3) {
    this.focus = { center: center.clone(), size };
    const dir = tmp.copy(this.cam.position).sub(this.ctl.target).normalize(); dir.y = Math.min(0.45, Math.max(0.1, dir.y));
    if (dir.z < 0.5 && dir.z > -0.5) dir.z = 0.5 * (Math.sign(dir.z) || 1);
    const f = this.fit({ c: center.toArray(), w: size, h: size * 0.8, pw: size });
    this.fly(center, center.clone().add(dir.normalize().multiplyScalar(Math.max(7, f.d))), dur);
  }
  fly(t1, p1, dur, ease = 'power3.inOut') {
    this.tw?.kill();
    const t0 = this.ctl.target.clone(), s0 = new THREE.Spherical().setFromVector3(this.cam.position.clone().sub(t0)), s1 = new THREE.Spherical().setFromVector3(p1.clone().sub(t1));
    let dth = s1.theta - s0.theta; dth -= Math.round(dth / (2 * Math.PI)) * 2 * Math.PI;
    const o = { k: 0 }, s = new THREE.Spherical();
    this.tw = gsap.to(o, {
      k: 1, duration: this.reduced ? Math.min(dur, 0.35) : dur, ease,
      onUpdate: () => {
        s.set(s0.radius + (s1.radius - s0.radius) * o.k, s0.phi + (s1.phi - s0.phi) * o.k, s0.theta + dth * o.k).makeSafe();
        this.ctl.target.lerpVectors(t0, t1, o.k); this.cam.position.setFromSpherical(s).add(this.ctl.target);
      },
    });
  }
  reset(dur = 1.2) { if (this.view && !this.free) this.setView(this.view, dur); }
  setInsets(l, r, t, b) {
    const q = this.ins; if (Math.abs(q.l - l) + Math.abs(q.r - r) + Math.abs(q.t - t) + Math.abs(q.b - b) < 2) return;
    this.ins = { l, r, t, b };
    gsap.to(this.off, { x: (r - l) / 2, y: (b - t) / 2, duration: 0.8, ease: 'power3.inOut', overwrite: true });
    if (this.free || this.user) return;
    if (this.focus) this.zoomTo(this.focus.center, this.focus.size, 0.9);
    else if (this.view) this.setView(this.view, this.tw?.isActive() ? Math.max(0.9, this.tw.duration() - this.tw.time()) : 0.9);
  }

  /* ---- pointer: hover, click, and never confuse a drag with a click ---- */
  bindPointer() {
    const c = this.canvas, ray = new THREE.Raycaster(), m = new THREE.Vector2(), ptr = new Set();
    let down = null, moved = false, multi = false;
    const grab = () => { if (this.free) return; this.user = true; this.tw?.kill(); this.cb.grab?.(); };
    this.pick = (x, y) => {
      m.set(x / this.w * 2 - 1, 1 - y / this.h * 2); ray.setFromCamera(m, this.cam);
      const hots = this.hots().filter(h => h.live()); const hit = ray.intersectObjects(hots.map(h => h.proxy), false);
      let best = null; for (const q of hit) { const h = q.object.userData.hot; if (!best || h.pri > best.pri) best = h; } return best;
    };
    c.addEventListener('pointerdown', e => { ptr.add(e.pointerId); if (ptr.size > 1) multi = true; else multi = false; down = [e.clientX, e.clientY]; moved = false; this.cb.down?.(); });
    addEventListener('pointerup', e => {
      const was = ptr.delete(e.pointerId); c.style.cursor = '';
      if (was && down && !moved && !multi && e.target === c && e.button === 0 && !this.free) this.cb.click?.(this.pick(e.clientX, e.clientY));
      if (!ptr.size) down = null;
    });
    addEventListener('pointercancel', e => { ptr.delete(e.pointerId); down = null; });
    c.addEventListener('pointermove', e => {
      if (down) { if (!moved && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { moved = true; grab(); this.cb.hover?.(null); c.style.cursor = 'grabbing'; } return; }
      if (e.pointerType === 'touch' || this.free) return;
      const h = this.pick(e.clientX, e.clientY); c.style.cursor = h ? 'pointer' : 'grab'; this.cb.hover?.(h, e.clientX, e.clientY);
    });
    c.addEventListener('pointerleave', () => this.cb.hover?.(null));
    c.addEventListener('wheel', grab, { passive: true });
    c.addEventListener('dblclick', e => { if (!this.free && !this.pick(e.clientX, e.clientY)) this.cb.dbl?.(); });
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.cb.lost?.(); });
  }
}
