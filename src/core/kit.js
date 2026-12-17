// Kit: everything one scene owns (actors, DNA, hotspots, labels, timelines) with a clean teardown.
import * as THREE from 'three';
import gsap from 'gsap';

const V = new THREE.Vector3(), pgeo = { s: new THREE.IcosahedronGeometry(1, 1), b: new THREE.BoxGeometry(1, 1, 1) }, pmat = new THREE.MeshBasicMaterial();
export class Kit {
  constructor(app) {
    this.app = app; this.e = app.engine; this.fx = app.fx; this.ui = app.ui; this.root = new THREE.Group(); app.engine.scene.add(this.root);
    this.actors = []; this.dnas = []; this.tubes = []; this.ups = []; this.hots = []; this.labels = []; this.tls = []; this.trails = []; this.t = 0; this.paused = false; this.alive = true;
    this.tl = gsap.timeline({ paused: true });
  }
  track(a) { this.actors.push(a); return a; }
  add(a, parent = this.root) { parent.add(a.root); return this.track(a); }
  tube(t, parent = this.root) { parent.add(t.mesh); this.tubes.push(t); return t; }
  up(f) { this.ups.push(f); return f; }
  run(tl) { this.tls.push(tl); return tl; }

  /* hotspot: a clickable structure. target has glow/hi/dim and center() */
  hot(o) {
    const h = { pri: 0, size: 9, color: '#fff', ...o }, p = h.proxy = new THREE.Mesh(o.box ? pgeo.b : pgeo.s, pmat);
    if (o.box) p.scale.set(...o.box); else p.scale.setScalar(o.r ?? 1.6);
    const par = o.parent || (o.target.dna ? o.target.dna.group : o.target.body); par.add(p);
    if (o.pos) p.position.set(...o.pos); else if (o.target.dna) p.position.set(o.target.x, 0, 0); else if (o.target.anchor) p.position.copy(o.target.anchor);
    p.visible = false; p.userData.hot = h; h.k = this;
    h.live = () => this.alive && !h.off && (o.target.dna ? o.target.dna.dissolve : o.target.dissolve ?? 0) < 0.5 && (!o.when || o.when());
    h.center = v => o.at ? v.copy(o.at()) : h.target.center(v);
    this.hots.push(h); return h;
  }
  regionHots(dna, defs) { for (const [id, d] of Object.entries(defs)) { const r = dna.r[id]; this.hot({ id, target: r, box: [r.len * 0.96, 2.9, 2.9], size: Math.max(9, r.len * 2.1), ...d }); } }
  label(o) {
    const h = o.hot && this.hots.find(q => q.id === o.hot), t = o.target || h?.target;
    const l = this.ui.labels.add({ color: '#fff', ...o, at: o.at || (v => { t.center(v); if (o.dy) v.y += o.dy; return v; }), on: () => (t?.dna ? t.dna.dissolve : t?.dissolve ?? 0) < 0.5 && (!o.when || o.when()), click: h ? () => this.app.openHot(h) : null });
    this.labels.push(l); return l;
  }
  getHot(id) { return this.hots.find(h => h.id === id); }
  pulse(id) { // card-to-model link
    for (const q of [].concat(id || [])) {
      const t = (this.getHot(q) || {}).target || this[q]; if (!t) continue;
      gsap.killTweensOf(t, 'glow,hi'); gsap.timeline().to(t, { glow: 1, hi: 1, duration: 0.45, ease: 'sine.out' }).to(t, { glow: 0.25, hi: 0.3, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 3 }).to(t, { glow: 0, hi: 0, duration: 0.8 });
      const c = t.center(new THREE.Vector3()); this.fx.burst(c, h2(t), 26, 4, 0.28);
    }
  }
  focusOn(h) { for (const d of this.dnas) for (const q of d.regions) if (q !== h?.target && !this.hots.some(a => a.target === q)) gsap.to(q, { dim: h ? 0.5 : 0, duration: 0.6, overwrite: 'auto' });
    for (const q of this.hots) if (q.target !== h?.target) gsap.to(q.target, { dim: h ? 0.5 : 0, glow: 0, hi: 0, duration: 0.6, overwrite: 'auto' }); if (h) gsap.to(h.target, { dim: 0, glow: 0.75, hi: 1, duration: 0.6, overwrite: 'auto' }); }
  trail(a, color, dur) { this.trails.push({ a, color, end: this.t + dur, n: 0 }); }

  /* fly a molecule to a docking point with a particle trail */
  dock(tl, at, a, to, { from, dur = 2.4, color = '#fff', settle = 0, ease = 'power3.inOut', show = true } = {}) {
    if (from) tl.call(() => a.p.set(...from), null, at);
    if (show) tl.to(a, { dissolve: 0, duration: 0.9 }, at);
    tl.call(() => this.trail(a, color, dur), null, at).to(a.p, { x: to[0], y: to[1], z: to[2], duration: dur, ease }, at).to(a, { float: settle, duration: dur * 0.6, ease: 'power2.in' }, at + dur * 0.4);
    return tl;
  }
  grip(tl, at, a, pocket, { dur = 2.2, color = '#fff' } = {}) { // ligand homes onto a moving pocket
    return tl.call(() => { a.follow = pocket; this.trail(a, color, dur); }, null, at).to(a, { dissolve: 0, duration: 0.6 }, at).to(a, { fw: 1, float: 0.12, duration: dur, ease: 'power2.inOut' }, at);
  }
  ungrip(tl, at, a, to, { dur = 2 } = {}) { return tl.call(() => a.p.set(...to), null, at).to(a, { fw: 0, float: 1, duration: dur, ease: 'power2.inOut' }, at); }
  burst(tl, at, a, color, n = 40) { return tl.call(() => this.fx.burst(a.center ? a.center(new THREE.Vector3()) : a, color, n), null, at); }

  /* short demonstration started from a hotspot; its actors vanish when the panel closes */
  demo(fn) {
    this.endDemo(); const s = { actors: [], tl: gsap.timeline() }; this.demoS = s;
    const add = (a, p = this.root) => { p.add(a.root); this.actors.push(a); s.actors.push(a); a.update(this.t); return a; }; fn(s.tl, add, s); this.run(s.tl);
  }
  endDemo() {
    const s = this.demoS; this.demoS = null; if (!s) return; s.tl.kill(); s.end?.(); gsap.killTweensOf(s.actors); s.actors.forEach(a => gsap.killTweensOf(a.p));
    gsap.to(s.actors, { dissolve: 1, duration: 0.6, onComplete: () => s.actors.forEach(a => { a.root.removeFromParent(); this.actors.splice(this.actors.indexOf(a), 1); kill(a.root); }) });
    [...this.labels].forEach(l => { if (s.actors.includes(l.target)) { l.remove(); this.labels.splice(this.labels.indexOf(l), 1); } });
  }
  pause(p) { this.paused = p; this.tl.paused(p); this.tls.forEach(t => t.paused(p)); }
  update(dt) {
    if (!this.paused) {
      this.t += dt; for (const f of this.ups) f(dt, this.t);
      this.trails = this.trails.filter(q => { q.n += dt; if (q.n > 0.035 && q.a.dissolve < 0.6) { q.n = 0; q.a.center(V); this.fx.emit(V.x + rr(), V.y + rr(), V.z + rr(), rr(), rr(), rr(), 0.9, 0.34, q.color); } return this.t < q.end; });
    }
    for (const a of this.actors) a.update(this.t);
  }
  leave(keepDna) { // dissolve out, then free GPU memory
    this.alive = false; this.tl.kill(); this.tls.forEach(t => t.kill()); this.labels.forEach(l => l.remove()); this.ups = this.ups.filter(f => f.keep); this.cleanup?.();
    const all = [...this.actors, ...this.tubes]; all.forEach(a => { gsap.killTweensOf(a); if (a.p) gsap.killTweensOf(a.p); });
    this.dnas.forEach(d => { gsap.killTweensOf(d); d.regions.forEach(r => gsap.killTweensOf(r)); });
    gsap.to(all.filter(a => a.dissolve < 0.99), { dissolve: 1, duration: 0.9, ease: 'power1.in' });
    if (keepDna) this.dnas.forEach(d => (d.group.visible = false));
    else this.dnas.forEach(d => { if (d.dissolve > 0.9) return; const p = d.group.getWorldPosition(new THREE.Vector3()), s = d.group.getWorldScale(new THREE.Vector3()).x; if (p.length() < 1) this.fx.line(-d.len / 2 * s, d.len / 2 * s, ['#1f6bff', '#8db8ff', '#ffffff'], 'out', 380); gsap.to(d, { dissolve: 1, duration: 1.2, ease: 'power1.in' }); });
    setTimeout(() => { this.dead = true; this.root.removeFromParent(); kill(this.root); }, 1500);
  }
}
const rr = () => (Math.random() - 0.5) * 0.9, h2 = t => '#' + t.u.uEdge.value.getHexString();
const kill = r => r.traverse(o => { if (o.geometry && !o.geometry.userData.shared && !Object.values(pgeo).includes(o.geometry) && !o.isSprite) o.geometry.dispose(); });
