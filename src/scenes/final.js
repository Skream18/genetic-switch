// Scenes 11 to 14: comparison, mutations, quiz, and the journey back out.
import * as THREE from 'three';
import gsap from 'gsap';
import { G } from '../core/shaders.js';
import { Stage, Loop } from '../core/stage.js';
import { Leader } from '../core/leader.js';
import { LacI, TrpR, RNAP, CAP, CAMP, BetaGal, Allolactose, Trp, Ribosome, LAC_MINI, TRP_MINI, C } from '../core/molecules.js';
import { P } from '../data/panels.js';
import { QUIZ } from '../data/cards.js';
import { fmt } from '../ui/fmt.js';
import { appear, lacHots, lab, WIDE } from './lac1.js';

const V3 = THREE.Vector3, group = (arr, q) => ({ u: { uEdge: { value: new THREE.Color('#ffffff') } }, dissolve: 0, center: v => v.set(...q), get glow() { return arr()[0].glow; }, set glow(x) { arr().forEach(r => (r.glow = x)); }, get hi() { return arr()[0].hi; }, set hi(x) { arr().forEach(r => (r.hi = x)); }, get dim() { return arr()[0].dim; }, set dim(x) { arr().forEach(r => (r.dim = x)); } });

/* ------------------------------------------------ 11. lac vs trp */
const TABLE = [['Type', 'Inducible', 'Repressible'], ['Job', 'Breaks down lactose', 'Builds tryptophan'], ['Usual state', 'OFF', 'ON'], ['Small molecule', 'Allolactose, an inducer', 'Tryptophan, a corepressor'], ['Repressor alone', 'LacI binds the operator', 'TrpR cannot bind well'], ['With the molecule', 'LacI lets go', 'TrpR binds'], ['Extra control', 'CAP-cAMP', 'Attenuation']];
export const compare = {
  id: 'compare', name: '*lac* vs *trp*', title: '*lac* vs *trp*', accent: '#ffc07a', env: 'trp',
  build(k, { app }) {
    const ui = app.ui, { tl } = k, A = new Stage(k, { layout: LAC_MINI, at: [0, 2.4, 0], scale: 0.78 }), B = new Stage(k, { layout: TRP_MINI, at: [0, -5.2, 0], scale: 0.64 });
    for (const s of [A, B]) { s.dna.dissolve = 1; tl.to(s.dna, { dissolve: 0, duration: 1.8 }, 0.2); }
    const la = { st: A, rep: A.actor(LacI, { at: [A.x('op'), 0, 0], float: 0 }), pol: A.actor(RNAP).hide(), on: false }, tr = { st: B, rep: B.actor(TrpR, { at: [B.x('op') + 5, 3.4, 0], size: 1.2 }), pol: B.actor(RNAP).hide(), on: false };
    la.m = [0, 1].map(i => A.actor(Allolactose, { at: [4 + i * 2, 7, 2], size: 0.85 }).hide()); tr.m = [0, 1].map(i => B.actor(Trp, { at: [4 + i * 2, 7, 2], size: 1.1 }).hide()); la.loop = new Loop(A, { first: la.pol, K: 2, pool: 2, gap: 0.6, speed: 0.12 }); tr.loop = new Loop(B, { first: tr.pol, K: 2, pool: 2, gap: 0.6, speed: 0.12 });
    k.lacrep = la.rep; k.trprep = tr.rep; k.lacop = group(() => A.dna.regions, [0, 2.4, 0]); k.trpop = group(() => B.dna.regions, [0, -5.2, 0]);
    const gh = (st, set, pre) => { for (const r of st.dna.regions) if (r.id) k.hot({ id: pre + r.id, target: r, box: [r.len * 0.95, 2.9, 2.9], size: 8, ...set[r.id] }); }; gh(A, P.lac, 'a'); gh(B, P.trp, 'b'); k.hot({ id: 'r1', target: la.rep, r: 2.2, size: 9, pri: 2, ...P.rep }); k.hot({ id: 'r2', target: tr.rep, r: 1.9, size: 8, pri: 2, ...P.trpRep });
    const l1 = k.label({ html: '', color: C.off, at: v => v.set(-6.6, 2.4 - 1.3, 0), below: true, gap: 8, cls: 'cham' }), l2 = k.label({ html: '', color: C.high, at: v => v.set(-6.4, -5.2 - 1.1, 0), below: true, gap: 8, cls: 'cham' }), say = (l, n, on) => l.set(`${n} operon <b style="background:${on ? C.high : C.off}">${on ? 'ON' : 'OFF'}</b>`.replace(/\*(\w+)\*/, '<i>$1</i>'));
    lab(k, la.rep, 'LacI', C.rep, 2); lab(k, tr.rep, 'TrpR', C.rep, 1.5); lab(k, la.m[0], 'Allolactose', C.allo, 0.4); lab(k, tr.m[0], 'Tryptophan', C.trp, 0.4); say(l1, '*lac*', false); say(l2, '*trp*', true);
    const pol = (q, o, at) => { k.dock(q, at, o.pol, [o.st.x('prom'), 0, 0], { from: [o.st.x('prom') - 5, 6, 5], color: '#b27bff', dur: 1.4 }); q.call(() => o.loop.start(2, 0.12), null, at + 1.6); };
    const act = { // each switch replays its own logic
      lac: on => q => { if (on) { la.m.forEach((m, i) => k.grip(q, i * 0.3, m, la.rep.pockets[i], { color: C.allo, dur: 1.4 })); q.to(la.rep, { shape: 1, duration: 1 }, 1.7).to(la.rep.p, { x: A.x('op') + 5, y: 4.4, z: -1, duration: 1.6, ease: 'power2.inOut' }, 2.5).to(la.rep, { float: 0.8, duration: 1 }, 3); pol(q, la, 3.4); q.call(() => say(l1, '*lac*', true), null, 5); } else { la.loop.stop(); la.m.forEach((m, i) => { k.ungrip(q, 0, m, [4 + i * 2, 7, 2], { dur: 1 }); q.to(m, { dissolve: 1, duration: 0.6 }, 0.6); }); q.to(la.rep, { shape: 0, duration: 0.8 }, 0.8); k.dock(q, 1.4, la.rep, [A.x('op'), 0, 0], { color: C.rep, dur: 1.6 }); k.burst(q, 3, A.dna.r.op, C.rep, 34); q.call(() => say(l1, '*lac*', false), null, 3); } },
      trp: on => q => { if (on) { tr.m.forEach((m, i) => k.grip(q, i * 0.3, m, tr.rep.pockets[i], { color: C.trp, dur: 1.4 })); q.to(tr.rep, { shape: 1, duration: 1 }, 1.7).call(() => tr.loop.stop(), null, 2); k.dock(q, 2.6, tr.rep, [B.x('op'), 0, 0], { color: C.rep, dur: 1.6 }); k.burst(q, 4.2, B.dna.r.op, C.rep, 34); q.call(() => say(l2, '*trp*', false), null, 4.2); } else { tr.m.forEach((m, i) => { k.ungrip(q, 0, m, [4 + i * 2, 7, 2], { dur: 1 }); q.to(m, { dissolve: 1, duration: 0.6 }, 0.6); }); q.to(tr.rep, { shape: 0, duration: 0.8 }, 0.8).to(tr.rep.p, { x: B.x('op') + 5, y: 3.4, z: 0, duration: 1.5, ease: 'power2.inOut' }, 1.4).to(tr.rep, { float: 1, duration: 1 }, 1.8); pol(q, tr, 2.4); q.call(() => say(l2, '*trp*', true), null, 4); } } };
    const run = {}, st = { lac: false, trp: false }, names = id => ({ lac: `{allo|Lactose}: ${st.lac ? 'present' : 'absent'}`, trp: `{trp|Tryptophan}: ${st.trp ? 'abundant' : 'scarce'}` }[id]);
    ui.tray([{ id: 'lac', html: names('lac') }, { id: 'trp', html: names('trp') }], (id, b) => { st[id] = !st[id]; b.innerHTML = fmt(names(id)); b.setAttribute('aria-pressed', st[id]); run[id]?.kill(); const q = run[id] = k.run(gsap.timeline()); act[id](st[id])(q); });
    tl.call(() => { const q = run.trp = k.run(gsap.timeline()); pol(q, tr, 0); }, null, 1.6);
    ui.side(`<table class="cmp"><thead><tr><th></th><th class="L"><i>lac</i></th><th class="T"><i>trp</i></th></tr></thead><tbody>${TABLE.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`);
    return { view: { c: [0, -0.9, 0], w: 16, h: 15.6, az: 0.12, el: 0.1 } };
  },
};

/* ------------------------------------------------ 12. Mutations */
const MUT = {
  wt: ['Normal', 'Normal operon', ['off', 'high'], 'LacI blocks the operator until allolactose arrives.'], I: ['*lacI*⁻', 'No working repressor', ['high', 'high'], 'LacI cannot hold the operator. The genes are always transcribed. This is constitutive expression.'],
  Oc: ['*lacO*ᶜ', 'Operator cannot bind LacI', ['high', 'high'], 'LacI is normal but its site is changed. Expression is constitutive, and only for genes on the same DNA.'], Is: ['*lacI*ˢ', 'Super-repressor', ['off', 'off'], 'LacI can no longer bind allolactose, so it never lets go.'],
  P: ['*lacP*⁻', 'Promoter damaged', ['off', 'off'], 'RNA polymerase cannot bind, with or without lactose.'], Z: ['*lacZ*⁻', 'Structural mutation', ['off', 'high'], 'Control is normal, but β-galactosidase does not work. The cell cannot split lactose.'] };
export const mut = {
  id: 'mut', name: 'Mutations', title: 'Mutations: what breaks?', accent: '#ff6f91', env: 'lac',
  build(k, { app }) {
    const ui = app.ui, st = new Stage(k), x = st.x('op'), xp = st.x('prom'), r = st.dna.r, { tl } = k; appear(k, st);
    const rep = st.actor(LacI, { at: [x, 0, 0], float: 0 }).hide(), pol = st.actor(RNAP).hide(), al = [0, 1].map(i => st.actor(Allolactose, { size: 0.85 }).hide()), gal = st.actor(BetaGal, { at: [st.x('lacA'), 5.2, 1], float: 0.4 }).hide(), loop = new Loop(st, { first: pol, K: 2, gap: 0.6, pool: 2, speed: 0.14 });
    lacHots(k, st, { rep, pol }); lab(k, pol, 'RNA polymerase', '#b27bff', 1.9); const ml = {}; for (const [id, g, t] of [['I', 'lacI', 'Mutation'], ['Is', 'lacI', 'Mutation'], ['Oc', 'op', 'Mutation'], ['P', 'prom', 'Mutation'], ['Z', 'lacZ', 'Mutation']]) k.label({ html: t, color: '#ff2f6d', cls: 'big', target: r[g], dy: 1.2, gap: 70, when: () => ml.now === id }); const gl = lab(k, gal, 'Faulty enzyme', C.lacZ, 1.4); lab(k, al[0], 'Allolactose', C.allo, 0.4);
    const base = q => q.call(() => { loop.stop(); loop.u.forEach(u => { u.run = false; }); ui.banner(null); al.forEach((a, i) => { a.fw = 0; a.follow = null; a.float = 1; a.p.set(x + 5 + i * 2, 8 - i, 4); }); }, null, 0.01).to([pol, gal, ...al], { dissolve: 1, duration: 0.4 }, 0.02).to(Object.values(r), { dim: 0, glow: 0, duration: 0.4 }, 0).to(rep, { shape: 0, float: 1, duration: 0.5 }, 0.02);
    const bind = (q, t) => { k.dock(q, t, rep, [x, 0, 0], { color: C.rep, dur: 1.6 }); k.burst(q, t + 1.6, r.op, C.rep, 34); }, go = (q, t, txt) => { k.dock(q, t, pol, [xp, 0, 0], { from: [xp - 7, 7, 6], color: '#b27bff', dur: 1.5 }); q.call(() => { loop.start(2, 0.13); ui.banner(...txt); }, null, t + 1.7); }, hit = (q, id) => q.to(r[id], { glow: 1, hi: 0.8, duration: 0.35, yoyo: true, repeat: 5 }, 0.6).call(() => k.fx.burst(r[id].center(new V3()), '#ff2f6d', 50), null, 0.8);
    const gripA = (q, t) => al.forEach((a, i) => k.grip(q, t + i * 0.3, a, rep.pockets[i], { color: C.allo, dur: 1.4 })), leave = (q, t) => q.to(rep, { shape: 1, duration: 0.9 }, t).to(rep.p, { x: x + 6, y: 5.4, z: -2, duration: 1.6, ease: 'power2.inOut' }, t + 0.8).to(rep, { float: 0.8, duration: 1 }, t + 1.2);
    const T = {
      wt: q => { bind(q, 0.6); st.blocked(q, 2.2, pol); q.call(() => ui.banner('OPERON: OFF', 'off', 'No lactose: normal repression'), null, 5); },
      I: q => { hit(q, 'lacI'); q.to(rep, { dissolve: 0, duration: 0.5 }, 0.6).to(rep, { shape: 1, duration: 0.8 }, 0.8).to(rep.p, { x: x + 2, y: 4.5, z: 2, duration: 1.4 }, 0.8).to(rep.p, { x: x + 7, y: 7, z: -1, duration: 1.4 }, 2.3).to(rep, { dissolve: 1, duration: 1.2 }, 3); k.burst(q, 3.2, rep, C.rep, 60); go(q, 3.6, ['ALWAYS ON', 'high', 'Even without lactose']); },
      Oc: q => { hit(q, 'op'); q.to(r.op, { dim: 0.75, duration: 1 }, 2.8); k.dock(q, 1, rep, [x, 1.5, 0.4], { color: C.rep, dur: 1.5, settle: 0.2 }); q.to(rep.p, { x: x + 0.5, y: 2.4, duration: 0.4, yoyo: true, repeat: 3 }, 2.5).to(rep.p, { x: x + 6, y: 5.8, z: -2, duration: 1.6, ease: 'power2.inOut' }, 4.2).to(rep, { float: 1, duration: 1 }, 4.4); go(q, 5, ['ALWAYS ON', 'high', 'LacI has nowhere to bind']); },
      Is: q => { hit(q, 'lacI'); bind(q, 1); al.forEach((a, i) => { q.to(a, { dissolve: 0, duration: 0.5 }, 2.6); for (let n = 0; n < 2; n++) q.to(a.p, { x: x + (i ? 1.8 : -1.6), y: 2.9, z: 2.1, duration: 0.9, ease: 'power2.in' }, 2.8 + i * 0.3 + n * 1.8).to(a.p, { x: x + (i ? 5 : -4), y: 6, z: 4, duration: 0.9, ease: 'power2.out' }, 3.7 + i * 0.3 + n * 1.8); }); q.call(() => ui.banner('ALWAYS OFF', 'off', 'Allolactose cannot bind LacI'), null, 5.6); },
      P: q => { hit(q, 'prom'); q.to(r.prom, { dim: 0.75, duration: 1 }, 2.8); bind(q, 0.4); gripA(q, 2.1); leave(q, 3.8); k.dock(q, 5.6, pol, [xp, 1.6, 0.6], { from: [xp - 7, 7, 6], color: '#b27bff', dur: 1.4, settle: 0.2 }); q.to(pol.p, { x: xp - 0.6, y: 2.6, duration: 0.4, yoyo: true, repeat: 3 }, 7).to(pol.p, { x: xp - 6, y: 5.5, z: 3, duration: 1.6 }, 8.6).to(pol, { float: 1, duration: 1 }, 8.8).call(() => ui.banner('ALWAYS OFF', 'off', 'RNA polymerase cannot bind'), null, 8.6); },
      Z: q => { hit(q, 'lacZ'); bind(q, 0.4); gripA(q, 2.1); leave(q, 3.8); go(q, 5.4, ['ON, BUT THE ENZYME IS FAULTY', 'low', 'Lactose present']); q.to(gal, { dissolve: 0, duration: 0.8 }, 9).to(gal, { dim: 0.45, duration: 1.4 }, 10); },
    };
    const pill = s => `<span class="pill ${s}">${s === 'off' ? 'OFF' : 'ON'}</span>`; let run;
    const pick = id => { ml.now = id; run?.kill(); ui.press(id); app.closeHot(); app.deck.hide(); const m = MUT[id]; ui.side(`<h3>${fmt(m[0])}</h3><p>${m[1]}</p><table class="geno"><tr><th>Without lactose</th><th>With lactose</th></tr><tr><td>${pill(m[2][0])}</td><td>${pill(m[2][1])}</td></tr></table><p>${m[3]}</p><p style="margin-top:10px;color:#f0cfc0">Glucose is absent in both cases.</p>`); run = k.run(gsap.timeline()); base(run); run.add(gsap.timeline()); T[id](run); };
    ui.tray(Object.entries(MUT).map(([id, m]) => ({ id, html: m[0] })), pick); tl.call(() => pick('wt'), null, 2.4); gl.gap = 14;
    return { view: { c: [-1.6, 2.6, 0], w: 28, h: 12.5, az: 0.16, el: 0.16 } };
  },
};

/* ------------------------------------------------ 13. Quiz */
export const quiz = {
  id: 'quiz', name: 'Quiz', title: 'Test yourself', accent: '#b48cff', env: 'quiz', key: (c, k) => { const n = +c; if (n >= 1 && n <= 4) { k.answer?.(n - 1); return true; } },
  build(k, { app }) {
    const ui = app.ui, A = new Stage(k, { layout: LAC_MINI, scale: 0.95 }), B = new Stage(k, { layout: TRP_MINI, scale: 0.8 }), polL = k.add(RNAP({ at: [6, -4, 0], float: 0 })).hide(), L = new Leader(k, () => new V3(polL.p.x - 0.4, polL.p.y + 1.75, 0.75)); A.dna.dissolve = B.dna.dissolve = L.tube.dissolve = 1;
    const loop = new Loop(A, { first: A.actor(RNAP).hide(), K: 2, gap: 0.6, pool: 2, speed: 0.15 }), x = A.x('op'); let i = 0, score = 0, done = false; k.up(() => { if (L.tube.dissolve > 0.5) L.rungs.forEach(r => (r.act.dissolve = 1)); });
    const V = { c: [0, 1.6, 0], w: 18.5, h: 11.5, az: 0.16, el: 0.14 };
    const show = w => { for (const [o, v] of [[A.dna, w === 'A'], [B.dna, w === 'B'], [L.tube, w === 'L'], [polL, w === 'L']]) gsap.to(o, { dissolve: v ? 0 : 1, duration: 0.9, overwrite: true }); loop.stop(); gsap.to(loop.u.map(u => u.pol), { dissolve: 1, duration: 0.4 }); if (w === 'A') gsap.to(A.dna.r.op, { dim: 0, glow: 0, duration: 0.4 }); app.engine.user = false; app.engine.setView(w === 'L' ? { c: [0.5, -0.6, 0], w: 20, h: 11.5, az: 0.1, el: 0.1 } : V, 1.2); };
    let cast = {}; const M = { // setup shows the question, solve plays the explanation
      allo: { set: (tl, add) => { show('A'); const r = cast.r = add(LacI({ at: [x, 0, 0], float: 0 }), A.g); r.hide(); tl.to(r, { dissolve: 0, duration: 0.8 }, 0.5); cast.a = [0, 1].map(j => add(Allolactose({ size: 0.9, at: [x - 4 + j * 8, 7, 3] }).hide(), A.g)); lab(k, r, 'LacI', C.rep, 2.4); }, solve: tl => { cast.a.forEach((a, j) => k.grip(tl, j * 0.3, a, cast.r.pockets[j], { color: C.allo, dur: 1.4 })); tl.to(cast.r, { shape: 1, duration: 1 }, 1.8).to(cast.r.p, { x: x + 5, y: 4.6, duration: 1.8, ease: 'power2.inOut' }, 2.8).to(cast.r, { float: 0.7, duration: 1 }, 3.4).call(() => loop.start(2, 0.15), null, 4.6); lab(k, cast.a[0], 'Allolactose', C.allo, 0.5); } },
      condB: { set: (tl, add) => { show('A'); const r = cast.r = add(LacI({ at: [x, 0, 0], float: 0 }).hide(), A.g), c = add(CAP({ at: [A.x('cap'), 0, 0], float: 0 }).hide(), A.g); c.shape = 1; const m = [0, 1].map(j => { const q = add(CAMP({ float: 0.1 }).hide(), A.g); q.follow = c.pockets[j]; q.fw = 1; return q; }); cast.p = add(RNAP().hide(), A.g); tl.to([r, c, ...m], { dissolve: 0, duration: 0.8 }, 0.5); lab(k, r, 'LacI', C.rep, 2.4); lab(k, c, 'CAP-cAMP', C.cap, 1.7); }, solve: tl => { A.blocked(tl, 0.2, cast.p); lab(k, cast.p, 'Blocked', '#b27bff', 1.8); } },
      trpr: { set: (tl, add) => { show('B'); const r = cast.r = add(TrpR({ at: [B.x('op') + 2, 4.6, 0], size: 1.3, float: 0.6 }).hide(), B.g); cast.m = [0, 1].map(j => add(Trp({ at: [B.x('op') - 2 + j * 8, 8, 3], size: 1.2 }).hide(), B.g)); tl.to([r, ...cast.m], { dissolve: 0, duration: 0.8 }, 0.5); lab(k, r, 'TrpR', C.rep, 1.8); lab(k, cast.m[1], 'Tryptophan', C.trp, 0.5); }, solve: tl => { cast.m.forEach((a, j) => k.grip(tl, j * 0.3, a, cast.r.pockets[j], { color: C.trp, dur: 1.4 })); tl.to(cast.r, { shape: 1, duration: 1 }, 1.8); k.dock(tl, 2.8, cast.r, [B.x('op'), 0, 0], { color: C.rep, dur: 1.6 }); k.burst(tl, 4.4, B.dna.r.op, C.rep, 50); } },
      leader: { set: (tl, add) => { show('L'); L.L = 20.2; L.h23 = L.h34 = 0; const r = cast.r = add(Ribosome({ size: 0.82, float: 0 }).hide()); cast.up = true; k.ribQ = r; tl.to(r, { dissolve: 0, duration: 0.8 }, 0.5); lab(k, r, 'Ribosome stalled at Trp codons', '#e6a6c8', 2); }, solve: tl => { tl.to(L, { h23: 1, duration: 2, ease: 'power2.inOut' }, 0.2); } },
      oc: { set: (tl, add) => { show('A'); const r = cast.r = add(LacI({ at: [x + 2, 4.6, 1], float: 0.6 }).hide(), A.g); tl.to(r, { dissolve: 0, duration: 0.8 }, 0.5).to(A.dna.r.op, { dim: 0.75, duration: 0.8 }, 0.9); lab(k, r, 'LacI', C.rep, 2.4); }, solve: tl => { const r = cast.r; tl.to(r.p, { x, y: 1.5, duration: 1, ease: 'power2.in' }, 0.2).to(r.p, { x: x + 6, y: 5, z: -2, duration: 1.5, ease: 'power2.out' }, 1.4).call(() => loop.start(2, 0.16), null, 2.6); } } };
    const pv = new V3(); k.up(() => { if (k.ribQ && k.ribQ.dissolve < 1) { L.pos(L.codon, pv); k.ribQ.p.copy(pv); } });
    for (const [n, id] of ['r1', 'r2', 'r3', 'r4'].entries()) k.label({ html: String(n + 1), color: '#' + L.s[id][2].getHexString(), cls: 'big', gap: 14, at: v => L.seg(id).center(v), when: () => L.tube.dissolve < 0.5 });
    const ask = () => {
      done = false; const q = QUIZ[i]; cast = {}; k.demo((tl, add) => M[q.m].set(tl, add)); ui.side(`<p class="prog">Question ${i + 1} of ${QUIZ.length} · Score ${score}</p><h3>${fmt(q.q)}</h3>${q.a.map((a, n) => `<button class="ans" data-n="${n}">${n + 1}. ${a}</button>`).join('')}<div class="why" aria-live="polite"></div>`, 'quiz').querySelectorAll('.ans').forEach(b => (b.onclick = () => k.answer(+b.dataset.n)));
    };
    k.answer = n => {
      const el = document.getElementById('side'), bs = [...el.querySelectorAll('.ans')]; if (done || !bs[n]) return; done = true; const q = QUIZ[i], ok = n === q.ok; if (ok) score++; bs.forEach((b, j) => { b.disabled = true; if (j === q.ok) b.classList.add('ok'); else if (j === n) b.classList.add('no'); }); el.querySelector('.prog').textContent = `Question ${i + 1} of ${QUIZ.length} · Score ${score}`;
      el.querySelector('.why').innerHTML = `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${fmt(q.why)}<div class="row"><button class="btn pri">${i < QUIZ.length - 1 ? 'Next question' : 'See result'}</button></div>`; el.querySelector('.why .btn').onclick = () => { i++; i < QUIZ.length ? ask() : end(); }; ui.layout(); el.scrollTop = 9999;
      if (ok) for (let j = 0; j < 3; j++) gsap.delayedCall(j * 0.2, () => k.alive && k.fx.burst({ x: -4 + j * 4, y: 3, z: 1 }, C.high, 60, 6)); const s = k.demoS; if (s) { s.tl.progress(1); M[q.m].solve(s.tl2 = k.run(gsap.timeline())); s.end = () => s.tl2.kill(); }
    };
    const end = () => { k.endDemo(); show('A'); gsap.delayedCall(1, () => k.alive && loop.start(2, 0.16)); ui.side(`<p class="prog">Result</p><p class="score">${score} / ${QUIZ.length}</p><h3>${score === 5 ? 'Every switch set correctly.' : score >= 3 ? 'Good. Review the ones you missed.' : 'Replay scenes 4 to 10, then try again.'}</h3><div class="row"><button class="btn pri" data-a="t">Try again</button><button class="btn" data-a="n">Go to the recap</button></div>`, 'quiz'); const el = document.getElementById('side'); el.querySelector('[data-a=t]').onclick = () => { i = score = 0; ask(); }; el.querySelector('[data-a=n]').onclick = () => app.go(app.i + 1); };
    ask(); return { view: V };
  },
};

/* ------------------------------------------------ 14. Recap: back out through the envelope */
export const recap = {
  id: 'recap', name: 'Recap', title: 'One cell, three ways to control its genes', accent: '#7fe0b0', free: true, ownTitle: true,
  build(k, { app }) {
    const { tl, e } = k, env = app.env, st = new Stage(k), cam = e.cam.position, tgt = e.ctl.target, U = env.patchU, skip = document.getElementById('skip'); appear(k, st, 0, 1.4);
    e.free = true; e.ctl.enabled = false; e.tw?.kill(); env.setInside(true); env.set('lac', 1); app.ui.hideTitle(); document.getElementById('tag').style.opacity = 0; gsap.to(e.off, { x: 0, y: 0, duration: 1, overwrite: true }); U.uPart.value = 9;
    const VIEW = { c: [0, -8, 0], w: 330, h: 150, az: 0.3, el: 0.16, min: 120, pw: 190 };
    const finish = () => { skip.hidden = true; app.skip = null; env.setInside(false); env.set('out', 0.3); gsap.set('#flash,#ripple', { opacity: 0 }); e.free = false; e.ctl.enabled = true; app.ui.title(recap, true, 4.5); app.ui.finale([{ c: C.rep, h: 'Negative control', p: 'Repressors regulate transcription.' }, { c: C.cap, h: 'Positive control', p: 'Activators increase transcription.' }, { c: C.rna, h: 'Attenuation', p: 'Translation influences transcription termination.' }, { c: '#ffd58a', w: 1, h: 'Bacteria do not express every gene continuously.', p: 'They regulate expression according to environmental and metabolic conditions.' }]); e.setView(VIEW, 3.2); };
    tl.to(cam, { x: 3, y: 4, z: 22, duration: 2.4, ease: 'power2.inOut' }, 0).to(tgt, { x: 0, y: 0, z: 0, duration: 2, ease: 'power2.inOut' }, 0).to(st.dna, { coil: 0.8, duration: 2.6, ease: 'power2.inOut' }, 2.2).to(cam, { x: 1, y: 1, z: 50, duration: 3.4, ease: 'power2.in' }, 2.8).to(st.dna, { dissolve: 1, duration: 1.6 }, 3.6)
      .to('#flash', { opacity: 0.9, duration: 0.6, ease: 'power2.in' }, 5.6).call(() => { env.setInside(false); env.set('out', 1.2); }, null, 6.22).to('#flash', { opacity: 0, duration: 1.4 }, 6.3).fromTo('#ripple', { scale: 1.6, opacity: 0 }, { scale: 0.4, opacity: 0.7, duration: 1.4, immediateRender: false }, 5.9).to('#ripple', { opacity: 0, duration: 0.8 }, 7.2)
      .to(cam, { x: 4, y: 4, z: 104, duration: 3.2, ease: 'sine.out' }, 6.2).to(U.uPart, { value: 0, duration: 2.6, ease: 'power2.inOut' }, 6.8).to(cam, { x: 50, y: 34, z: 250, duration: 3.6, ease: 'sine.inOut' }, 9).call(finish, null, 12.4).to({}, { duration: 4 }, 12.4);
    skip.textContent = 'Skip'; skip.hidden = false; const go = app.skip = () => { if (k === app.kit && e.free) { gsap.killTweensOf(['#flash', '#ripple']); st.dna.dissolve = 1; tl.time(12.39, true); } }; skip.onclick = () => { go(); skip.blur(); };
    k.cleanup = () => { skip.hidden = true; app.skip = null; gsap.killTweensOf([cam, tgt, U.uPart]); U.uPart.value = 0; };
  },
};
