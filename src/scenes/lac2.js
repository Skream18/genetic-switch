// Scenes 6 and 7: CAP-cAMP activation and the four environmental conditions.
import * as THREE from 'three';
import gsap from 'gsap';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Stage, Loop } from '../core/stage.js';
import { LacI, CAP, RNAP, Lactose, Allolactose, Glucose, CAMP, ATP, LAC_MINI, C } from '../core/molecules.js';
import { Actor } from '../core/actor.js';
import { blob, paint, tube } from '../core/geo.js';
import { sharedUniforms, molMat } from '../core/shaders.js';
import { appear, lacHots, lab } from './lac1.js';

/* ------------------------------------------------ 6. Positive control */
export const capScene = {
  id: 'cap', name: 'Positive control: CAP-cAMP', title: 'Positive control: CAP-cAMP', accent: '#2fd868', env: 'lac', auto: true, follows: ['inducer', 'off', 'lac'],
  build(k, { keep, app }) {
    const st = new Stage(k), { tl } = k, ui = app.ui, xc = st.x('cap'), xp = st.x('prom'), V = { c: [1.6, 3.2, 0], w: 25, h: 13.5, az: 0.2, el: 0.16, pc: [-3, 3, 0] }; let t = 0.4; if (!keep) { appear(k, st); t = 2.4; }
    const rep = st.actor(LacI, { at: [8.5, 4.2, -3.5], float: 0.8, shape: 1 }), al = [0, 1].map(() => st.actor(Allolactose, { size: 0.82, float: 0.1 })); rep.shape = 1; rep.dim = 0.25; al.forEach((a, i) => { a.follow = rep.pockets[i]; a.fw = 1; });
    const cap = st.actor(CAP, { at: [-8.5, 5.4, 1], float: 0.9 }), pol = st.actor(RNAP).hide(), loop = new Loop(st, { first: pol, K: 3, speed: 0.2, gap: 0.4, pool: 3 });
    const cyc = st.actor(() => { const a = new Actor({ name: 'Adenylate cyclase', color: '#fff', at: [0, 8.6, 0], float: 0.3, halo: '#e6d6b8', haloSize: 6 }); a.add(blob([[0, 0, 0, 1.1, '#cdb89a'], [1, 0.3, 0, 0.9, '#dac8ac'], [-1, 0.2, 0.2, 0.85, '#bfa988'], [0, -0.2, 1.1, -0.6]], { res: 0.2 })); return a; });
    const glu = Array.from({ length: 9 }, (_, i) => st.actor(Glucose, { at: [-5 + (i * 4.7) % 15, 4.4 + (i * 2.3) % 4.6, 2.6 - (i % 3) * 2] })), atp = [0, 1, 2, 3].map(i => st.actor(ATP, { at: [4.5 + i * 1.5, 8 + (i % 2) * 1.3, 1], size: 0.8 })), camp = [0, 1, 2, 3].map(() => st.actor(CAMP, { at: [0, 8.6, 1] }).hide());
    lacHots(k, st, { rep, pol, cap: true }); k.cap = cap; k.camp = camp[2]; lab(k, pol, 'RNA polymerase', '#b27bff', 1.9); lab(k, cyc, 'Adenylate cyclase', '#dac8ac', 1.1, { gap: 6 }); lab(k, atp[3], 'ATP', '#ffd9a8', 0.4); lab(k, camp[2], 'cAMP', '#7df0ae', 0.4); lab(k, glu[4], 'Glucose', C.glu, 0.4);
    k.hot({ id: 'cap', target: cap, r: 2, size: 10, pri: 3, name: 'CAP-cAMP complex', color: C.cap, panel: { sub: 'The activator', b: ['CAP is the catabolite activator protein, also called CRP.', 'It binds its DNA site well only when cAMP is bound.', 'On the DNA it touches RNA polymerase and helps it bind the promoter.', 'Positive control means an activator increases transcription.'] } });
    const cl = lab(k, cap, 'CAP', C.cap, 1.6), g = { glu: 0.95, camp: 0.1 }; ui.gauges([{ name: 'Glucose', c: '#fff3d6' }, { name: 'cAMP', c: '#4fe28c' }]); const G = () => { ui.gauge(0, g.glu); ui.gauge(1, g.camp); }; G();
    // glucose high: RNA polymerase binds poorly on its own
    tl.call(() => ui.banner('TRANSCRIPTION: LOW', 'low', 'Glucose is high, so cAMP is low'), null, t + 0.5); k.dock(tl, t + 0.8, pol, [xp, 0.1, 0], { from: [-9, 8, 6], color: '#b27bff', dur: 2 });
    tl.to(pol.p, { x: xp - 0.3, y: 0.7, duration: 0.5, yoyo: true, repeat: 1 }, t + 3).to(pol.p, { x: xp - 1, y: 5.5, z: 3.5, duration: 1.8, ease: 'power2.inOut' }, t + 4).to(pol, { float: 0.8, duration: 1 }, t + 4.4);
    // glucose falls, cAMP rises
    tl.to(g, { glu: 0.08, duration: 3, ease: 'power1.inOut', onUpdate: G }, t + 5.4).to(glu, { dissolve: 1, duration: 0.7, stagger: 0.25 }, t + 5.4).call(() => ui.banner('GLUCOSE FALLS, cAMP RISES', 'info'), null, t + 5.6).to(g, { camp: 0.95, duration: 3.4, ease: 'power1.inOut', onUpdate: G }, t + 6.6);
    atp.forEach((a, i) => { const s = t + 6.4 + i * 0.8; tl.to(a.p, { x: 0, y: 8.6, z: 1.1, duration: 0.9, ease: 'power2.in' }, s).to(a, { dissolve: 1, duration: 0.3 }, s + 0.85).to(camp[i], { dissolve: 0, duration: 0.3 }, s + 0.9).to(camp[i].p, { x: -4.6 + i * 2, y: 6.2 + (i % 2) * 1.4, z: 2, duration: 1.1, ease: 'power2.out' }, s + 1); k.burst(tl, s + 0.9, a, '#ffd9a8', 14); });
    k.grip(tl, t + 9.4, camp[0], cap.pockets[0], { color: '#7df0ae', dur: 1.7 }); k.grip(tl, t + 9.9, camp[1], cap.pockets[1], { color: '#7df0ae', dur: 1.7 });
    tl.to(cap, { shape: 1, duration: 1.1, ease: 'power2.inOut' }, t + 11.3).call(() => cl.set('CAP-cAMP'), null, t + 11.4).call(() => k.e.scripted({ c: [-3.5, 2.6, 0], w: 15, h: 9, az: 0.3, el: 0.14 }, 2), null, t + 10.4);
    k.dock(tl, t + 12.4, cap, [xc, 0, 0], { color: C.cap, dur: 2.2 }); k.burst(tl, t + 14.6, st.dna.r.cap, C.cap, 56); k.dock(tl, t + 14.9, pol, [xp, 0, 0], { color: '#b27bff', dur: 1.3 }); k.burst(tl, t + 16.2, st.dna.r.prom, '#b27bff', 50);
    tl.call(() => { loop.start(3, 0.17); ui.banner('TRANSCRIPTION: HIGH', 'high', 'CAP-cAMP is bound <b>and</b> LacI repression is relieved'); k.e.scripted(V, 2.2); }, null, t + 16.5).to({}, { duration: 4.5 }, t + 16.5);
    return { view: V };
  },
};

/* ------------------------------------------------ 7. The four environmental conditions */
const COND = {
  A: { glu: 1, lac: 0, out: 'OFF', s: 'off', at: [-7.1, 4, 0], why: 'LacI is bound. cAMP is low.' }, B: { glu: 0, lac: 0, out: 'OFF', s: 'off', at: [7.1, 4, 0], why: 'CAP-cAMP is bound, but LacI still blocks.' },
  C: { glu: 1, lac: 1, out: 'LOW', s: 'low', at: [-7.1, -4, 0], why: 'LacI is off, but there is no CAP-cAMP help.' }, D: { glu: 0, lac: 1, out: 'HIGH', s: 'high', at: [7.1, -4, 0], why: 'LacI is off and CAP-cAMP is bound.' } };
const yes = (n, y) => `${n} ${y ? 'present' : 'absent'}`;
export class Cell4 { // one operon under one condition; also reused by the quiz
  constructor(k, q, { at, scale = 0.6, glass = true } = {}) {
    const st = this.st = new Stage(k, { layout: LAC_MINI, at: [at[0], at[1] - 1.5, at[2]], scale }); this.k = k; this.q = q; this.all = [];
    const A = (m, o) => { const a = st.actor(m, o); this.all.push(a); return a; }; this.rep = A(LacI); this.cap = A(CAP); this.pol = A(RNAP); this.loop = new Loop(st, { first: this.pol, K: 1, pool: q.out === 'HIGH' ? 3 : 1, gap: 0.36 });
    this.camp = q.glu ? [] : [0, 1].map(() => A(CAMP)); this.al = q.lac ? [0, 1].map(() => A(Allolactose, { size: 0.85 })) : []; this.glu = q.glu ? [0, 1, 2, 3].map(i => A(Glucose, { at: [-0.4 + i * 2.6, 6.6 + (i % 2) * 0.7, 1.5], size: 1.25 })) : []; this.lac = q.lac ? [0, 1].map(i => A(Lactose, { at: [0.5 + i * 2.4, 5.6 + i * 0.6, 2], size: 1.1 })) : [];
    if (glass) {
      const g = this.glass = new THREE.Group(); g.position.set(...at); k.root.add(g); const u = this.gu = sharedUniforms({ fog: 0.2, spec: 0.7 }); u.uOpacity.value = 0.13;
      g.add(new THREE.Mesh(paint(new RoundedBoxGeometry(13, 7.2, 5, 4, 0.7), '#fff7e8'), molMat(u, { transparent: true, depthWrite: false, side: THREE.BackSide })));
      const r = [], cr = (x, y, a) => { for (let i = 0; i <= 4; i++) { const t = a + i / 4 * Math.PI / 2; r.push([x + Math.cos(t) * 0.7, y + Math.sin(t) * 0.7, 2.5]); } }; cr(5.8, 2.9, 0); cr(-5.8, 2.9, Math.PI / 2); cr(-5.8, -2.9, Math.PI); cr(5.8, -2.9, Math.PI * 1.5);
      this.fu = sharedUniforms({ fog: 0.2, edge: { HIGH: C.high, LOW: C.low, OFF: C.off }[q.out] }); g.add(new THREE.Mesh(tube(r, 0.11, '#fff3dc', 120, 7, true), molMat(this.fu)));
    }
    this.final();
  }
  final() { // end state, shown on the dashboard
    const { st, q, rep, cap, pol } = this, x = id => st.x(id); pol.hide(); rep.dissolve = cap.dissolve = 0; this.loop.stop();
    if (q.lac) { rep.p.set(6.9, 2.6, -2.4); rep.float = 0.7; rep.shape = 1; this.al.forEach((a, i) => { a.dissolve = 0; a.follow = rep.pockets[i]; a.fw = 1; a.float = 0.1; }); } else { rep.p.set(x('op'), 0, 0); rep.float = 0; rep.shape = 0; }
    if (!q.glu) { cap.p.set(x('cap'), 0, 0); cap.float = 0; cap.shape = 1; this.camp.forEach((a, i) => { a.dissolve = 0; a.follow = cap.pockets[i]; a.fw = 1; a.float = 0.1; }); } else { cap.p.set(2.4, 2.9, -2); cap.float = 0.7; cap.shape = 0; }
    if (q.lac) this.go();
  }
  go() { this.q.out === 'HIGH' ? this.loop.start(3, 0.2) : this.loop.start(1, 0.075); }
  play(tl, at = 0) { // the full molecular demonstration
    const { st, q, k, rep, cap, pol } = this, x = id => st.x(id); let t = at + 0.5;
    tl.call(() => { this.loop.stop(); this.loop.u.forEach(u => { u.run = false; u.pol.dissolve = 1; u.rna.dissolve = 1; if (u.rb) u.rb.dissolve = 1; }); rep.p.set(x('op') + 6, 8, 4); rep.float = 1; rep.shape = 0; rep.dissolve = 1; cap.p.set(-7.6, 4.4, 0); cap.float = 1; cap.shape = 0; cap.dissolve = 0; [...this.al, ...this.camp].forEach((a, i) => { a.fw = 0; a.follow = null; a.dissolve = 1; a.float = 1; a.p.set(-2 + i * 2.4, 8.2, 3); }); pol.p.set(x('prom') - 5, 6, 4); }, null, at + 0.01);
    k.dock(tl, t, rep, [x('op'), 0, 0], { color: C.rep, dur: 1.6 }); k.burst(tl, t + 1.6, st.dna.r.op, C.rep, 26); t += 2;
    if (!q.glu) { this.camp.forEach((a, i) => k.grip(tl, t + i * 0.3, a, cap.pockets[i], { color: '#7df0ae', dur: 1.2 })); tl.to(cap, { shape: 1, duration: 0.7 }, t + 1.4); k.dock(tl, t + 2, cap, [x('cap'), 0, 0], { color: C.cap, dur: 1.3 }); k.burst(tl, t + 3.3, st.dna.r.cap, C.cap, 30); t += 3.6; }
    if (q.lac) { this.al.forEach((a, i) => k.grip(tl, t + i * 0.3, a, rep.pockets[i], { color: C.allo, dur: 1.3 })); tl.to(rep, { shape: 1, duration: 1 }, t + 1.6).to(rep.p, { x: 6.9, y: 2.6, z: -2.4, duration: 1.6, ease: 'power2.inOut' }, t + 2.4).to(rep, { float: 0.7, duration: 1 }, t + 3); t += 3.6; k.dock(tl, t, pol, [x('prom'), 0, 0], { color: '#b27bff', dur: 1.4 }); k.burst(tl, t + 1.4, st.dna.r.prom, '#b27bff', 34); tl.call(() => this.go(), null, t + 1.6); t += 1.7; } else t = st.blocked(tl, t, pol) - 1.4;
    return t;
  }
}
export const four = {
  id: 'four', name: 'The four conditions', title: 'The four environmental conditions', accent: '#57f07f', env: 'lac',
  key: (c, k) => { const u = c.toUpperCase(); if (COND[u]) { k.sel(u); return true; } },
  build(k, { app }) {
    const ui = app.ui, ch = {}, ALL = { c: [0, 0, 0], w: 28, h: 16.2, az: 0.06, el: 0.06, pc: [-7.1, 0, 0], pw: 14 }; let run, shown = 'all'; k.root.scale.setScalar(1);
    for (const [id, q] of Object.entries(COND)) {
      const c = ch[id] = new Cell4(k, q, { at: q.at }), all = { u: c.fu, _g: 0, _d: 0, _h: 0, dissolve: 0, center: o => o.set(...q.at), get glow() { return this._g; }, set glow(v) { this._g = c.fu.uGlow.value = v; }, get hi() { return this._h; }, set hi(v) { this._h = v; c.glass.scale.setScalar(1 + v * 0.03); }, get dim() { return this._d; }, set dim(v) { this._d = v; c.all.forEach(a => (a.dim = v)); c.st.dna.regions.forEach(r => (r.dim = v)); c.loop.u.forEach(u => (u.rna.dim = v)); } };
      c.t = all; k.hot({ id, target: all, parent: k.root, box: [13, 7.2, 5], pos: q.at, name: `${id}: ${yes('Glucose', q.glu)}, ${yes('lactose', q.lac)}`, color: C[q.s], action: () => k.sel(id) });
      k.label({ html: `${id} · ${yes('Glucose', q.glu)}<br>${yes('Lactose', q.lac)} <b style="background:${C[q.s]}">${q.out}</b>`, color: C[q.s], cls: 'cham', gap: 0, at: o => o.set(q.at[0] - 3.2, q.at[1] + 1.75, 2.5), when: () => shown === 'all' || shown === id, on0: 1 });
    }
    k.sel = id => {
      run?.kill(); for (const c of Object.values(ch)) if (c.busy) { c.busy = false; [...c.all].forEach(a => gsap.killTweensOf([a, a.p])); c.final(); } shown = id; ui.press(id); app.deck.hide(); ui.side(null); ui.trayBtns.cmp.setAttribute('aria-pressed', false); app.engine.user = false;
      for (const [i, c] of Object.entries(ch)) gsap.to(c.t, { dim: id === 'all' || i === id ? 0 : 0.75, duration: 0.7, overwrite: true });
      if (id === 'all') { ui.banner(null); app.engine.setView(ALL, 1.8); return; }
      const c = ch[id], q = c.q; c.busy = true; ui.banner(null); app.engine.setView({ c: [q.at[0], q.at[1] + 0.2, 0], w: 14, h: 7.8, az: 0.16, el: 0.1 }, 1.7); run = k.run(gsap.timeline()); const e = c.play(run, 0.9);
      run.call(() => { ui.banner(id === 'D' ? 'HIGH *lac* OPERON EXPRESSION' : `${q.out === 'LOW' ? 'LOW *lac* EXPRESSION' : 'OPERON: OFF'}`, q.s, q.why, id === 'D'); if (id === 'D') for (let i = 0; i < 5; i++) gsap.delayedCall(i * 0.28, () => k.alive && k.fx.burst({ x: q.at[0] - 4 + i * 2.2, y: q.at[1] + (i % 2) * 1.4, z: 1 }, ['#57f07f', '#fff', '#12cdea'][i % 3], 60, 5, 0.3)); }, null, e);
    };
    const chart = () => { const on = document.getElementById('side').hidden; if (on && shown !== 'all') k.sel('all'); ui.side(on ? `<h3>Expression of the *lac* genes</h3><div class="chart">${Object.values(COND).map((q, i) => `<div><strong style="--c:${C[q.s]}">${q.out}</strong><b style="--c:${C[q.s]};height:${{ OFF: 3, LOW: 24, HIGH: 84 }[q.out]}%;animation-delay:${i * 0.12}s"></b></div>`).join('')}</div><div class="axis">${Object.entries(COND).map(([i, q]) => `<span><b>${i}</b><br>Glucose ${q.glu ? '+' : '−'}<br>Lactose ${q.lac ? '+' : '−'}</span>`).join('')}</div><p style="margin-top:16px">Conceptual relative levels. + means present, − means absent.</p>`.replace(/\*lac\*/g, '<i>lac</i>') : null); ui.trayBtns.cmp.setAttribute('aria-pressed', on); };
    ui.tray([{ id: 'all', html: 'All four', on: true }, ...Object.keys(COND).map(i => ({ id: i, html: `Play ${i}` })), { id: 'cmp', html: 'Compare levels' }], id => (id === 'cmp' ? chart() : k.sel(id)));
    k.tl.from(Object.values(ch).map(c => c.st.dna), { dissolve: 1, duration: 1.6, stagger: 0.25 }, 0); return { view: ALL };
  },
};
