// Scenes 1 to 5: the journey into the cell, the operon, and repression and induction of lac.
import * as THREE from 'three';
import gsap from 'gsap';
import { G } from '../core/shaders.js';
import { Stage, Loop } from '../core/stage.js';
import { LacI, CAP, RNAP, BetaGal, Permease, Lactose, Allolactose, Glucose, Galactose, CAMP, LAC, C } from '../core/molecules.js';
import { Actor } from '../core/actor.js';
import { merge, ball, stick } from '../core/geo.js';
import { P } from '../data/panels.js';

const v = () => new THREE.Vector3();
export const WIDE = { c: [0, 1.3, 0], w: 36, h: 10.5, az: 0.16, el: 0.2, pc: [-2, 1.3, 0] };
export function appear(k, st, at = 0, dur = 2.1) { // structures assemble from drifting particles
  const d = st.dna, s = st.g.scale.x, cols = d.regions.map(r => (r.gene ? r.color : '#4a8cff')); d.dissolve = 1;
  k.tl.call(() => { if (st.g.position.length() < 1) k.fx.line(-d.len / 2 * s, d.len / 2 * s, cols, 'in', 460); }, null, at).to(d, { dissolve: 0, duration: dur, ease: 'power1.inOut' }, at + 0.5);
}
const wave = (tl, at, rs, gap = 0.45) => rs.forEach((r, i) => tl.to(r, { glow: 0.9, hi: 0.6, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at + i * gap));

/* ------------------------------------------------ 1. The genetic switch */
export const intro = {
  id: 'intro', name: 'The genetic switch', title: 'THE GENETIC SWITCH', sub: 'How bacteria control gene expression according to their environment', accent: '#4aa3ff', auto: true, free: true, ownTitle: true,
  build(k, { app }) {
    const { tl, e } = k, env = app.env, st = new Stage(k), d = st.dna, cam = e.cam.position, tgt = e.ctl.target, U = env.patchU;
    const all = p => ({ get: () => d.regions[0][p], set: x => d.regions.forEach(r => (r[p] = x)) });
    k.dna = Object.defineProperties({ u: { uEdge: { value: new THREE.Color('#9cc4ff') } }, center: q => q.set(0, 0, 0), dissolve: 0 }, { glow: all('glow'), hi: all('hi'), dim: all('dim') });
    const skip = document.getElementById('skip'), $q = s => document.querySelector(s);
    e.free = true; e.ctl.enabled = false; e.tw?.kill(); env.setInside(false); env.set('out', 0.01); gsap.set(G.uDensity, { value: 0.0024 }); app.ui.hideTitle(); document.getElementById('tag').style.opacity = 0;
    d.dissolve = 1; d.tint = 0; d.coil = 1; gsap.killTweensOf(e.off); e.off.x = e.off.y = 0; U.uPart.value = 0;
    const o = { az: -0.95, el: 0.34, r: 330 }, orb = () => { cam.setFromSphericalCoords(o.r, Math.PI / 2 - o.el, o.az); }; tgt.set(0, 0, 0); orb();
    const finish = () => { // hand the camera to the presenter
      e.free = false; e.ctl.enabled = true; skip.hidden = true; app.skip = null; env.setInside(true); env.set('lac', 1); gsap.set('#flash,#ripple', { opacity: 0 }); document.getElementById('tag').style.opacity = ''; app.ui.title(intro, true, 5.2); app.ui.hint(); app.ui.layout(); e.setView(WIDE, 2.6);
    };
    tl.to(o, { az: 0.22, el: 0.16, r: 238, duration: 7.4, ease: 'sine.inOut', onUpdate: orb }, 0)
      .to(cam, { x: 2, y: 1, z: 96, duration: 3.6, ease: 'power2.inOut' }, 7.3)
      .to(U.uPart, { value: 9, duration: 2.6, ease: 'power2.inOut' }, 9.8)
      .to(cam, { x: 1, y: 0.5, z: 50, duration: 2.6, ease: 'sine.in' }, 10.7)
      .fromTo('#ripple', { scale: 0.35, opacity: 0 }, { scale: 1.6, opacity: 0.75, duration: 1.5, ease: 'power1.out', immediateRender: false }, 11.5).to('#ripple', { opacity: 0, duration: 0.7 }, 12.8)
      .to('#flash', { opacity: 0.9, duration: 0.6, ease: 'power2.in' }, 12.45)
      .call(() => { env.setInside(true); env.set('lac', 0.9); gsap.fromTo(G.uShow, { value: 0.2 }, { value: 1, duration: 1.2 }); }, null, 13.08).to('#flash', { opacity: 0, duration: 1.3 }, 13.15)
      .to(cam, { x: 11, y: 5, z: 25, duration: 3.2, ease: 'sine.out' }, 13.3).to(tgt, { x: -8, y: -1, z: -22, duration: 2.6, ease: 'sine.inOut' }, 13.1)
      .to(d, { dissolve: 0, duration: 1.8 }, 14.6)
      .to(tgt, { x: 0, y: 0, z: 0, duration: 2, ease: 'sine.inOut' }, 15.6).to(cam, { x: 4, y: 2, z: 10, duration: 2.1, ease: 'power2.inOut' }, 15.7)
      .to(d, { coil: 0, duration: 2.5, ease: 'power2.inOut' }, 16.3).addLabel('title', 18.1).call(finish, null, 18.1)
      .to(d.group.rotation, { x: Math.PI * 2, duration: 6.2, ease: 'sine.inOut' }, 17.2).to(d, { tint: 1, duration: 2.4 }, 21.2);
    skip.textContent = 'Skip intro'; skip.hidden = false; const go = app.skip = () => { if (k !== app.kit || !e.free) return; gsap.killTweensOf(['#flash', '#ripple', G.uShow]); G.uShow.value = 1; tl.time(18.09, true); }; skip.onclick = () => { go(); skip.blur(); };
    k.cleanup = () => { skip.hidden = true; app.skip = null; gsap.killTweensOf([cam, tgt, o, U.uPart, G.uShow]); G.uShow.value = 1; };
    k.label({ html: 'DNA', color: '#4aa3ff', at: q => q.set(0, 1.1, 0), when: () => !e.free && d.coil < 0.05 && d.tint < 0.6 });
  },
};

/* ------------------------------------------------ 2. What is an operon? */
export const operon = {
  id: 'operon', generic: true, name: 'What is an operon?', title: 'What is an operon?', accent: '#4aa3ff', env: 'lac', auto: true, follows: ['intro', 'lac'],
  build(k, { keep }) {
    const st = new Stage(k, { layout: LAC.map(q => (q.id === 'cap' ? { len: q.len } : q)) }), d = st.dna, M = { lacI: 'lacI', prom: 'prom', op: 'op', s1: 'lacZ', s2: 'lacY', s3: 'lacA', term: 'term' }, { tl } = k; let t0 = 0.3;
    if (!keep) { appear(k, st); t0 = 2.4; }
    for (const [id, r] of Object.entries(M)) { const q = d.r[r]; k.hot({ id, target: q, box: [q.len * 0.96, 2.9, 2.9], size: Math.max(9, q.len * 2.1), ...P.generic[id] }); k.label({ hot: id, html: P.generic[id].name, color: P.generic[id].color, dy: 1.1 }); }
    wave(tl, t0 + 0.8, [d.r.lacI, d.r.prom, d.r.op, d.r.lacZ, d.r.lacY, d.r.lacA, d.r.term], 0.6); tl.to({}, { duration: 0.8 });
    return { view: WIDE };
  },
};

/* ------------------------------------------------ 3. Introduction to the lac operon */
const demos = {
  lacZ: st => (tl, add) => {
    const k = st.k, x = st.x('lacZ'), b = add(BetaGal({ at: [x, 4.2, 0], float: 0.25 }).hide()), l = add(Lactose({ at: [x + 5, 7, 2] }).hide()), g = add(Glucose({ at: [x - 0.6, 4.2, 1.4] }).hide()), a = add(Galactose({ at: [x + 0.6, 4.2, 1.4] }).hide()), al = add(Allolactose({ at: [x, 4.2, 1.3] }).hide()), l2 = add(Lactose({ at: [x + 5, 6, 2] }).hide());
    tl.to(b, { dissolve: 0, duration: 1 }, 0); k.dock(tl, 0.6, l, [x, 4.2, 1.3], { dur: 1.8, color: C.lac }); k.burst(tl, 2.6, l, C.lac, 46);
    tl.to(l, { dissolve: 1, duration: 0.4 }, 2.6).to([g, a], { dissolve: 0, duration: 0.5 }, 2.7).to(g.p, { x: x - 2.8, y: 5.6, duration: 1.8, ease: 'power2.out' }, 2.8).to(a.p, { x: x + 2.8, y: 5.6, duration: 1.8, ease: 'power2.out' }, 2.8);
    k.dock(tl, 4.4, l2, [x, 4.2, 1.3], { dur: 1.6, color: C.lac }); tl.to(l2, { dissolve: 1, duration: 0.4 }, 6.2).to(al, { dissolve: 0, duration: 0.5 }, 6.3).to(al.p, { y: 7, x: x + 0.4, z: 1, duration: 1.8, ease: 'power2.out' }, 6.5); k.burst(tl, 6.3, l2, C.allo, 40);
    for (const [q, t, c] of [[b, 'β-galactosidase', C.lacZ], [l, 'Lactose', C.lac], [g, 'Glucose', C.glu], [a, 'Galactose', C.gal], [al, 'Allolactose', C.allo]]) lab(k, q, t, c, 0.5);
  },
  op: st => (tl, add) => {
    const k = st.k, x = st.x('op'), r = add(LacI().hide()), p = add(RNAP().hide()); k.dock(tl, 0.2, r, [x, 0, 0], { from: [x + 7, 8, 5], color: C.rep, dur: 2.2 }); k.burst(tl, 2.4, st.dna.r.op, C.rep, 36); st.blocked(tl, 2.8, p); lab(k, r, 'LacI repressor', C.rep, 2.4); lab(k, p, 'RNA polymerase: blocked', '#b27bff', 1.6);
  },
  cap: st => (tl, add) => {
    const k = st.k, x = st.x('cap'), c = add(CAP().hide()), m = [0, 1].map(i => add(CAMP().hide())); tl.call(() => c.p.set(x - 3, 6, 2), null, 0).to(c, { dissolve: 0, duration: 0.8 }, 0);
    m.forEach((q, i) => { tl.call(() => q.p.set(x + (i ? 3 : -5), 7, 5), null, 0.2); k.grip(tl, 0.4 + i * 0.3, q, c.pockets[i], { color: '#7df0ae', dur: 1.5 }); }); tl.to(c, { shape: 1, duration: 1, ease: 'power2.inOut' }, 2.2); k.dock(tl, 3, c, [x, 0, 0], { color: C.cap, dur: 1.8, show: false }); k.burst(tl, 4.8, st.dna.r.cap, C.cap, 36); lab(k, c, 'CAP-cAMP', C.cap, 2);
  },
  prom: st => (tl, add) => { const k = st.k, x = st.x('prom'), p = add(RNAP().hide()); k.dock(tl, 0.2, p, [x, 0, 0], { from: [x - 7, 7, 6], color: '#b27bff' }); k.burst(tl, 2.6, st.dna.r.prom, '#b27bff', 36); lab(k, p, 'RNA polymerase', '#b27bff', 1.8); },
  lacY: st => (tl, add) => {
    const k = st.k, x = st.x('lacY'), m = new Actor({ float: 0.1, outline: 0, color: '#fff', at: [x, 5, 0] }), L = [];
    for (let i = -6; i <= 6; i++) for (let j = -2; j <= 2; j++) { const a = i * 0.8 + (j & 1) * 0.4, z = j * 0.75; if (Math.hypot(a, z) < 1.75) continue; for (const s of [1, -1]) L.push(ball([a, s * 1.35, z], 0.38, s > 0 ? '#d0a85c' : '#d8b878', 1), stick([a + 0.12, s * 1.1, z], [a + 0.14, s * 0.15, z], 0.08, '#f1e3bf', 4), stick([a - 0.12, s * 1.1, z], [a - 0.14, s * 0.15, z], 0.08, '#f1e3bf', 4)); }
    m.add(merge(L)); add(m.hide()); const p = add(Permease({ at: [x, 5, 0], float: 0.1 }).hide()), l = [0, 1, 2].map(i => add(Lactose({ at: [x + (i - 1) * 2.2, 9, 0.6], size: 0.8 }).hide()));
    tl.to([m, p], { dissolve: 0, duration: 1 }, 0); l.forEach((q, i) => { const t = 0.9 + i * 1.5; tl.to(q, { dissolve: 0, duration: 0.5 }, t).to(q, { float: 0.1, duration: 0.6 }, t).to(q.p, { x, y: 6.8, z: 0.2, duration: 0.9, ease: 'power2.inOut' }, t + 0.3).to(q.p, { y: 3.2, duration: 1.2, ease: 'sine.inOut' }, t + 1.2).to(q.p, { x: x + (i - 1) * 2.4, y: 2.3, z: 2, duration: 1 }, t + 2.4); });
    lab(k, p, 'Lactose permease in the inner membrane', C.lacY, 2.4); lab(k, l[1], 'Lactose', C.lac, 0.4);
  },
};
export const lab = (k, a, html, color, dy = 1, o = {}) => k.label({ target: a, html, color, dy, gap: 18, ...o });

export const lacIntro = {
  id: 'lac', name: 'The *lac* operon', title: 'The *lac* operon', accent: '#4aa3ff', env: 'lac', auto: true, follows: ['operon', 'intro', 'off'],
  build(k, { keep }) {
    const st = new Stage(k), d = st.dna, { tl } = k; let t0 = 0.3; if (!keep) { appear(k, st); t0 = 2.4; }
    const defs = {}; for (const [id, q] of Object.entries(P.lac)) defs[id] = { ...q, demo: demos[id]?.(st), ...(demos[id] ? { lift: id === 'lacZ' || id === 'lacY' ? 3.2 : 1.8, size: 13.5 } : {}) }; k.regionHots(d, defs);
    for (const id in defs) k.label({ hot: id, html: { cap: 'CAP site', prom: 'Promoter', op: 'Operator', term: 'Terminator' }[id] || defs[id].name, color: defs[id].color, dy: 1.1, cls: /lac[ZYA]/.test(id) ? 'big' : '' });
    wave(tl, t0 + 0.6, [d.r.lacI, d.r.cap, d.r.prom, d.r.op], 0.5); tl.to([d.r.lacZ, d.r.lacY, d.r.lacA], { glow: 1, hi: 0.7, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, t0 + 2.9); tl.to({}, { duration: 0.6 });
    return { view: WIDE };
  },
};

/* ------------------------------------------------ shared lac hotspots */
export function lacHots(k, st, { rep, pol, cap, labels = true } = {}) {
  const names = { lacI: '*lacI*', cap: 'CAP site', prom: 'Promoter', op: 'Operator', lacZ: '*lacZ*', lacY: '*lacY*', lacA: '*lacA*' };
  const defs = {}; for (const id in names) if (st.dna.r[id]) defs[id] = P.lac[id]; k.regionHots(st.dna, defs); if (cap) { k.getHot('cap').id = 'capsite'; names.capsite = names.cap; }
  if (labels) for (const h of [...k.hots]) k.label({ hot: h.id, html: names[h.id], color: h.color, below: true, dy: -1.1, gap: 14 });
  if (rep) { k.rep = rep; k.hot({ id: 'rep', target: rep, r: 2.3, size: 12, pri: 2, ...P.rep }); lab(k, rep, 'LacI repressor', C.rep, 2.5); }
  if (pol) { k.pol = pol; k.hot({ id: 'pol', target: pol, r: 2.4, size: 12, pri: 1, ...P.pol }); }
}

/* ------------------------------------------------ 4. Negative control: lac OFF */
export const off = {
  id: 'off', name: 'Negative control: OFF', title: 'Negative control: *lac* OFF', accent: '#ff4d5a', env: 'lac', auto: true, follows: ['lac', 'operon', 'inducer'],
  build(k, { keep, app }) {
    const st = new Stage(k), { tl } = k; let t = 0.4; if (!keep) { appear(k, st); t = 2.4; }
    const rep = st.actor(LacI).hide(), pol = st.actor(RNAP).hide(), x = st.x('op'); lacHots(k, st, { rep, pol }); lab(k, pol, 'RNA polymerase', '#b27bff', 1.9, { when: () => pol.dissolve < 0.5 });
    tl.call(() => k.e.scripted({ c: [x - 1.5, 2.6, 0], w: 18, h: 11, az: 0.3, el: 0.14 }, 2.4), null, t + 0.4);
    k.dock(tl, t + 0.8, rep, [x, 0, 0], { from: [x + 9, 9, 7], color: C.rep, dur: 3 }); k.burst(tl, t + 3.8, st.dna.r.op, C.rep, 60);
    tl.to(st.dna.r.op, { glow: 1, duration: 0.4, yoyo: true, repeat: 3 }, t + 3.6).call(() => app.ui.banner('OPERON: OFF', 'off', 'Repression active'), null, t + 4.2);
    const e = st.blocked(tl, t + 5, pol); tl.to(['lacZ', 'lacY', 'lacA'].map(i => st.dna.r[i]), { dim: 0.45, duration: 1.4 }, t + 8).call(() => k.e.scripted({ ...WIDE, c: [0, 2.2, 0], h: 12 }, 2.4), null, e - 1).to({}, { duration: 2.2 }, e);
    return { view: { ...WIDE, c: [0, 2.2, 0], h: 12 } };
  },
};

/* ------------------------------------------------ 5. Inducer binding: lac ON */
export const inducer = {
  id: 'inducer', name: 'Inducer binding: ON', title: 'Inducer binding: *lac* ON', accent: '#ffc933', env: 'lac', auto: true, follows: ['off', 'lac'],
  build(k, { keep, app }) {
    const st = new Stage(k), { tl } = k, ui = app.ui, x = st.x('op'); let t = 0.2; if (!keep) { appear(k, st); t = 2.2; }
    const rep = st.actor(LacI, { at: [x, 0, 0], float: 0 }), pol = st.actor(RNAP).hide(), gal = st.actor(BetaGal, { at: [8, 6.6, 0.5], float: 0.3 }).hide(), lac = [0, 1, 2].map(i => st.actor(Lactose, { at: [13 - i * 1.4, 9 - i * 2.2, 2 + i] }).hide());
    const al = [0, 1, 2, 3].map(() => st.actor(Allolactose, { at: [8, 6.6, 1.5], size: 0.82 }).hide()); if (!keep) { rep.hide(); tl.to(rep, { dissolve: 0, duration: 1.2 }, 1.4); }
    lacHots(k, st, { rep, pol }); lab(k, pol, 'RNA polymerase', '#b27bff', 1.9); const loop = new Loop(st, { first: pol, K: 1, speed: 0.1, pool: 2 }); k.allo = al[0];
    k.hot({ id: 'allo', target: al[0], r: 1.2, size: 8, pri: 4, name: 'Allolactose', color: C.allo, panel: { sub: 'The true inducer', b: ['Made from lactose by β-galactosidase.', 'Its two sugar rings are joined differently (β-1,6 instead of β-1,4).', 'Binds LacI reversibly and lowers its affinity for the operator.'] } });
    k.hot({ id: 'lactose', target: lac[2], r: 1.2, size: 8, pri: 4, name: 'Lactose', color: C.lac, panel: { sub: 'The substrate', b: ['The sugar the operon is built to use.', 'It does not bind LacI as the main inducer.', 'β-galactosidase splits most of it and converts some to allolactose.'] } });
    lab(k, gal, 'β-galactosidase', C.lacZ, 1.6); lab(k, lac[2], 'Lactose <small>substrate</small>', C.lac, 0.5); lab(k, al[0], 'Allolactose <small>inducer</small>', C.allo, 0.5);
    tl.to([gal, ...lac], { dissolve: 0, duration: 1, stagger: 0.12 }, t + 0.2);
    for (const i of [0, 1]) { k.dock(tl, t + 1.4 + i * 1.1, lac[i], [8, 6.6, 1.5], { color: C.lac, dur: 1.5, show: false, settle: 0.05 }); tl.to(lac[i], { dissolve: 1, duration: 0.35 }, t + 3 + i * 1.1); k.burst(tl, t + 3 + i * 1.1, gal.site ? gal : lac[i], C.allo, 34); for (const j of [i * 2, i * 2 + 1]) tl.to(al[j], { dissolve: 0, duration: 0.4 }, t + 3.1 + i * 1.1 + (j % 2) * 0.25).to(al[j].p, { x: 4.5 + j * 1.1, y: 8.2 - (j % 2) * 1.9, z: 3, duration: 1.3, ease: 'power2.out' }, t + 3.2 + i * 1.1); }
    tl.call(() => k.e.scripted({ c: [x, 2.9, 0], w: 12, h: 8.2, az: 0.28, el: 0.12 }, 2.4), null, t + 5.4);
    al.forEach((a, i) => k.grip(tl, t + 6 + [0, 0.6, 1.1, 1.4][i], a, rep.pockets[i], { color: C.allo, dur: 2.3 })); for (const i of [0, 1]) k.burst(tl, t + 8.2 + i * 0.6, al[i], C.allo, 30);
    tl.call(() => ui.banner('LacI CHANGES SHAPE', 'info', '{allo|Allolactose} is bound'), null, t + 9.8).to(rep, { shape: 1, duration: 2.2, ease: 'power2.inOut' }, t + 9.6)
      .to(rep.p, { x: x + 1.6, y: 5.2, z: -1.5, duration: 2.8, ease: 'power2.inOut' }, t + 12).to(rep, { float: 0.55, duration: 2 }, t + 13).call(() => k.trail(rep, C.rep, 2), null, t + 12)
      .call(() => k.e.scripted({ ...WIDE, c: [0, 3.4, 0], h: 14 }, 2.6), null, t + 13).call(() => ui.banner(null), null, t + 12.2);
    k.dock(tl, t + 14, pol, [st.x('prom'), 0, 0], { from: [-10, 8, 6], color: '#b27bff', dur: 2.2 }); k.burst(tl, t + 16.2, st.dna.r.prom, '#b27bff', 40);
    tl.call(() => { loop.start(); ui.banner('OPERON: ON', 'high', 'Repression relieved. Transcription is possible.'); }, null, t + 16.5);
    k.ungrip(tl, t + 18.5, al[0], [x - 2.5, 10, 3], { dur: 1.5 }); k.grip(tl, t + 20.6, al[0], rep.pockets[0], { color: C.allo, dur: 1.6 }); tl.to({}, { duration: 0.8 }, t + 22);
    return { view: { ...WIDE, c: [0, 3.4, 0], h: 14 } };
  },
};
