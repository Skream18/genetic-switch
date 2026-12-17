// Scenes 8 to 10: the trp operon, TrpR repression, and attenuation.
import * as THREE from 'three';
import gsap from 'gsap';
import { Stage, Loop } from '../core/stage.js';
import { Leader } from '../core/leader.js';
import { RNAP, TrpR, Trp, TrpTRNA, Ribosome, TRP, LAC, C } from '../core/molecules.js';
import { DynTube } from '../core/actor.js';
import { P } from '../data/panels.js';
import { appear, lab, WIDE } from './lac1.js';

const V3 = THREE.Vector3;
const OPT = [{ id: 'low', html: 'Low {trp|tryptophan}' }, { id: 'high', html: 'High {trp|tryptophan}' }];

/* ------------------------------------------------ 8. Introduction to the trp operon */
export const trp = {
  id: 'trp', name: 'The *trp* operon', title: 'The *trp* operon', accent: '#ff8a2a', env: 'trp', auto: true, follows: ['trpneg'],
  build(k, { keep, again }) {
    const st = new Stage(k, { layout: TRP }), d = st.dna, { tl } = k; let t = 0.4;
    if (!keep) { // the lac DNA unwinds, dissolves, and re-forms as trp
      t = again ? 0 : 2.6;
      if (!again) { const o = new Stage(k, { layout: LAC }).dna; o.dissolve = 1; tl.to(o, { dissolve: 0, duration: 0.8 }, 0).to(o, { coil: 0.45, tint: 0.2, duration: 1.7, ease: 'power2.in' }, 1).to(o, { dissolve: 1, duration: 1.2 }, 2.1).call(() => k.fx.line(-13, 13, ['#1f6bff', '#8db8ff', '#ffb27a'], 'out', 420), null, 2.2); }
      appear(k, st, t); t += 2.4;
    }
    const far = new Stage(k, { layout: [{ len: 1.4 }, { id: 'trpR', len: 4.4, color: C.trpR, gene: true }, { len: 1.4 }], at: [-9.5, 6.4, -4], scale: 0.85 }); far.g.rotation.z = 0.12; far.dna.dissolve = 1; tl.to(far.dna, { dissolve: 0, duration: 1.4 }, t);
    const defs = {}; for (const [id, q] of Object.entries(P.trp)) defs[id] = { ...q };
    const make = (id, n) => (tl2, add) => { const x = st.x(id), m = [0, 1, 2].map(i => add(Trp({ at: [x, 1.4, 1], size: 1.1 }).hide())); m.forEach((a, i) => { tl2.to(a, { dissolve: 0, duration: 0.5 }, 0.4 + i * 0.7).to(a.p, { x: x + (i - 1) * 2, y: 4 + (i % 2), duration: 1.8, ease: 'power2.out' }, 0.4 + i * 0.7); k.burst(tl2, 0.5 + i * 0.7, d.r[id], C.trp, 24); }); lab(k, m[1], n, C.trp, 0.6); };
    for (const id of ['trpB', 'trpA']) Object.assign(defs[id], { demo: make(id, 'Tryptophan'), lift: 1.6, size: 11 });
    k.regionHots(d, defs); const r = far.dna.r.trpR; k.hot({ id: 'trpR', target: r, box: [4.4, 2.8, 2.8], size: 11, ...P.trpR });
    for (const id in defs) k.label({ hot: id, html: { prom: 'Promoter', op: 'Operator', trpL: '*trpL* leader', term: 'Terminator' }[id] || defs[id].name, color: defs[id].color, dy: 1.1, cls: /trp[EDCBA]/.test(id) ? 'big' : '' });
    k.label({ hot: 'trpR', html: '*trpR* <small>elsewhere on the chromosome</small>', color: '#e06a86', dy: -0.9, gap: 10, below: true, when: () => !k.app.deck.open });
    ['trpE', 'trpD', 'trpC', 'trpB', 'trpA'].forEach((i, n) => tl.to(d.r[i], { glow: 1, hi: 0.7, duration: 0.4, yoyo: true, repeat: 1 }, t + 0.8 + n * 0.5)); tl.to({}, { duration: 0.8 });
    return { view: { ...WIDE, c: [0, 2.8, 0], h: 13.5, hd: 13 } };
  },
};

/* ------------------------------------------------ 9. Negative control by tryptophan */
export const trpneg = {
  id: 'trpneg', name: '*trp* repression', title: '{trp|Tryptophan} switches *trp* off', accent: '#ff8a2a', env: 'trp', auto: true, follows: ['trp'],
  build(k, { keep, app }) {
    const st = new Stage(k, { layout: TRP }), { tl } = k, ui = app.ui, x = st.x('op'), xp = st.x('prom'), V = { c: [-0.6, 2.9, 0], w: 33, h: 13, az: 0.2, el: 0.15, pc: [-9, 3, 0] }; let t = 0.4; if (!keep) { appear(k, st); t = 2.4; }
    const rep = st.actor(TrpR, { at: [x + 3, 4.9, 0], size: 1.15 }), pol = st.actor(RNAP).hide(), m = [0, 1, 2, 3, 4, 5, 6].map(i => st.actor(Trp, { at: [x + 5 + (i * 2.9) % 9, 3.6 + (i * 1.7) % 4.6, 2.4 - (i % 3) * 1.5] }).hide()), loop = new Loop(st, { first: pol, K: 2, speed: 0.13, gap: 0.62, pool: 2 });
    const names = { prom: 'Promoter', op: 'Operator', trpL: '*trpL*', trpE: '*trpE*', trpD: '*trpD*', trpC: '*trpC*', trpB: '*trpB*', trpA: '*trpA*' }, defs = {}; for (const i in names) defs[i] = P.trp[i]; k.regionHots(st.dna, defs); for (const i in names) k.label({ hot: i, html: names[i], color: defs[i].color, below: true, dy: -1.1, gap: 14 });
    k.rep = rep; k.trpm = m[0]; k.hot({ id: 'rep', target: rep, r: 2, size: 10, pri: 2, ...P.trpRep }); const rl = lab(k, rep, 'TrpR <small>inactive aporepressor</small>', C.rep, 2); lab(k, pol, 'RNA polymerase', '#b27bff', 1.9); lab(k, m[2], 'Tryptophan', C.trp, 0.6);
    k.hot({ id: 'trpm', target: m[0], r: 1.1, size: 8, pri: 4, name: 'Tryptophan', color: C.trp, panel: { sub: 'The corepressor', b: ['End product of the pathway.', 'Binds TrpR and lets it hold the operator.'] } });
    const low = (q, s) => {
      q.call(() => { ui.press('low'); rl.set('TrpR <small>inactive aporepressor</small>'); ui.banner(null); }, null, s); k.ungrip(q, s, m[0], [x + 5, 8, 2], { dur: 1.2 }); k.ungrip(q, s, m[1], [x + 7, 7, 2], { dur: 1.2 });
      q.to(rep, { shape: 0, duration: 1, ease: 'power2.inOut' }, s + 0.8).to(rep.p, { x: x + 3, y: 4.9, z: 0, duration: 1.8, ease: 'power2.inOut' }, s + 1.2).to(rep, { float: 1, duration: 1 }, s + 1.6).to(m, { dissolve: 1, duration: 0.6, stagger: 0.08 }, s + 1.2);
      k.dock(q, s + 2.2, pol, [xp, 0, 0], { from: [xp - 6, 7, 6], color: '#b27bff', dur: 1.8 }); q.call(() => { loop.start(2, 0.12); ui.banner('OPERON: ON', 'high', '{trp|Tryptophan} is scarce'); }, null, s + 4.2); return s + 7.5;
    };
    const high = (q, s) => {
      q.call(() => { ui.press('high'); ui.banner('TRYPTOPHAN RISES', 'info'); }, null, s).to(m, { dissolve: 0, duration: 0.7, stagger: 0.12 }, s); k.grip(q, s + 1.4, m[0], rep.pockets[0], { color: C.trp, dur: 1.7 }); k.grip(q, s + 1.8, m[1], rep.pockets[1], { color: C.trp, dur: 1.7 }); k.burst(q, s + 3.4, m[0], C.trp, 30);
      q.to(rep, { shape: 1, duration: 1.3, ease: 'power2.inOut' }, s + 3.5).call(() => { rl.set('TrpR + tryptophan <small>active repressor</small>'); loop.stop(); }, null, s + 4); k.dock(q, s + 5, rep, [x, 0, 0], { color: C.rep, dur: 2 }); k.burst(q, s + 7, st.dna.r.op, C.rep, 56);
      q.call(() => { ui.banner('OPERON: OFF', 'off', 'Repression active. {trp|Tryptophan} is abundant.'); pol.p.set(xp - 7, 7, 6); pol.float = 1; loop.u[0].run = false; loop.t = 0; }, null, s + 7.2); return st.blocked(q, s + 7.4, pol) - 1;
    };
    let run; const pick = id => { tl.pause(); tl.kill(); run?.kill(); app.engine.user || app.engine.setView(V, 1); run = k.run(gsap.timeline()); (id === 'low' ? low : high)(run, 0); }; ui.tray(OPT, pick);
    const e = low(tl, t); const f = high(tl, e); tl.to({}, { duration: 0.6 }, f); return { view: V };
  },
};

/* ------------------------------------------------ 10. Attenuation */
const ATT = [{ len: 2 }, { id: 'prom', len: 3, color: '#b48cff' }, { id: 'op', len: 2.4, color: '#ff6a72' }, { id: 'trpL', len: 12.2, color: C.trpL, gene: true }, { id: 'trpE', len: 12.4, color: C.trpE, gene: true }];
export const atten = {
  id: 'atten', name: 'Attenuation', title: 'Attenuation', accent: '#5ee6ff', env: 'att', auto: true,
  onCard: (i, k) => { if (k.done && i === 1) k.pick('low', true); if (k.done && i === 2) k.pick('high', true); },
  build(k, { app }) {
    const st = new Stage(k, { layout: ATT, at: [0, -4, 0] }), { tl } = k, ui = app.ui, V = { c: [0.2, -0.3, 0], w: 30, h: 13.6, hd: 12.4, az: 0.1, el: 0.1, pc: [-2, -0.9, 0], pw: 17 }; appear(k, st);
    const pol = st.actor(RNAP, { at: [-8.6, 0, 0], float: 0 }).hide(), ex = new V3(), free = { on: false, v: new V3() }, L = new Leader(k, () => (free.on ? free.v : ex.set(pol.p.x - 0.4, pol.p.y - 4 + 1.75, 0.75)));
    const rib = k.add(Ribosome({ size: 0.82, float: 0 })).hide(), R = { s: 1, on: 0, n: 0 }, pv = new V3(); k.ribo = rib; k.pol = pol;
    const pep = k.tube(new DynTube({ n: 44, rad: 7, r: 0.22, outline: 0.05, colorAt: (f, c) => c.set(f < 0.12 + 0.2 * (R.s > L.codon + 0.6 ? 1 : 0) && f > 0.02 && R.n > 2 ? '#ff7a12' : '#f0dfbe') })); pep.dissolve = 1;
    k.up((dt, T) => { L.pos(Math.min(L.L, R.s), pv); if (!R.off) rib.p.set(pv.x, pv.y + 0.05, pv.z); pep.dissolve = R.n < 0.3 ? 1 : rib.dissolve; const b = rib.p; pep.set((s, p) => p.set(b.x - 0.7 - s * R.n * 0.5 + Math.sin(s * R.n * 2 + T) * 0.16, b.y + 1.9 + s * R.n * 0.42 + Math.sin(s * R.n * 1.7 + T * 0.8) * 0.2, b.z + 0.4 + Math.sin(s * 5) * 0.4)); for (const h of k.hots) if (h.seg) h.target.center(h.proxy.position); });
    const trpM = Array.from({ length: 8 }, (_, i) => k.add(Trp({ at: [-11 + i * 3, 4.2 + (i % 3) * 0.8, -1.5] })).hide()), rna = [0, 1, 2].map(i => k.add(TrpTRNA({ at: [-13 + i * 2.2, 4.5, 2] })).hide());
    const info = { r1: ['Region 1', ['Contains two adjacent Trp codons.', 'A ribosome short of charged tRNA-Trp stalls here.']], r2: ['Region 2', ['Pairs with region 3 when the ribosome stalls early.', 'Covered by the ribosome when tryptophan is abundant.']], r3: ['Region 3', ['Can pair with region 2 or region 4, never both.', 'Its partner decides the outcome.']], r4: ['Region 4', ['Pairs with region 3 to build the terminator hairpin.', 'Followed by a run of U that helps release the RNA.']] };
    for (const [id, [n, b]] of Object.entries(info)) { const s = L.seg(id); k.hot({ id, seg: 1, target: s, parent: k.root, r: 1.1, size: 12, pri: 3, name: n, color: '#' + L.s[id][2].getHexString(), panel: { sub: '*trpL* leader RNA', b } }); k.label({ hot: id, html: id[1], color: '#' + L.s[id][2].getHexString(), cls: 'big', gap: 16, dy: 0.3 }); }
    k.regionHots(st.dna, { prom: P.trp.prom, op: P.trp.op, trpL: P.trp.trpL, trpE: P.trp.trpE }); for (const [i, n] of [['trpL', '*trpL* leader DNA'], ['trpE', '*trpE*'], ['op', 'Operator']]) k.label({ hot: i, html: n, color: P.trp[i].color, below: true, dy: -1.1, gap: 10, when: () => !app.deck.open });
    k.hot({ id: 'ribo', target: rib, r: 1.9, size: 11, pri: 2, name: 'Ribosome', color: '#e6a6c8', panel: { sub: 'Translating the leader peptide', b: ['Follows right behind RNA polymerase.', 'Its position decides which hairpin can form.'] } }); k.hot({ id: 'pol', target: pol, r: 2.3, size: 12, pri: 1, ...P.pol });
    const rl = lab(k, rib, 'Ribosome', '#e6a6c8', 2), hp = (key, html, c) => k.label({ html, color: c, at: q => L.pos(L.s[key === 'h23' ? 'g23' : 'g34'][0] + 0.55, q), gap: 46, pri: 2, when: () => L[key] > 0.85 && L.tube.dissolve < 0.5 }); lab(k, pol, 'RNA polymerase', '#b27bff', 1.9);
    hp('h23', '2–3 antiterminator', '#4ff5e0'); hp('h34', '3–4 terminator', C.off); k.label({ html: 'Trp codons', color: C.trp, below: true, gap: 34, at: q => L.pos(L.codon + 0.3, q), when: () => L.L > L.codon + 1 && L.tube.dissolve < 0.5 }); k.label({ html: 'U-rich tail', color: '#c4f7ff', below: true, gap: 16, at: q => L.pos(19.3, q), when: () => L.h34 > 0.9 && L.tube.dissolve < 0.5 }); lab(k, rna[1], 'tRNA with Trp', C.trp, 1.4);
    const reset = (q, s) => { q.to([L.tube, pol, rib, ...rna, ...trpM], { dissolve: 1, duration: 0.5 }, s).call(() => { L.L = 0.1; L.h23 = L.h34 = 0; R.s = 1; R.n = 0; R.off = false; free.on = false; pol.p.set(-8.6, 0, 0); pol.float = 0; rib.float = 0; rna.forEach((a, i) => { a.p.set(-13 + i * 2.2, 4.5, 2); a.float = 1; }); ui.banner(null); rl.set('Ribosome'); }, null, s + 0.55); return s + 0.6; };
    const move = (q, at, dur, len, x, ease = 'none') => q.to(L, { L: len, duration: dur, ease }, at).to(pol.p, { x, duration: dur, ease }, at);
    const low = (q, s) => {
      q.call(() => ui.press('low'), null, s); s = reset(q, s); q.to([L.tube, pol], { dissolve: 0, duration: 0.6 }, s).to(trpM[3], { dissolve: 0, duration: 0.6 }, s); move(q, s + 0.4, 3, 7.4, -4.6); q.to(rib, { dissolve: 0, duration: 0.7 }, s + 1.8).to(R, { s: L.codon, duration: 2.6, ease: 'power1.out' }, s + 2.6).to(R, { n: 3.2, duration: 2.6 }, s + 2.6);
      move(q, s + 3.4, 3, 14.2, -1.4); q.call(() => { rl.set('Ribosome: stalled'); ui.banner('RIBOSOME STALLS', 'low', 'Little tRNA carries {trp|Trp}'); k.fx.burst(rib.center(new V3()), C.trp, 30); }, null, s + 5.2).to(rib, { glow: 0.8, duration: 0.4, yoyo: true, repeat: 3 }, s + 5.2);
      q.to(L, { h23: 1, duration: 1.9, ease: 'power2.inOut' }, s + 6).call(() => ui.banner('ANTITERMINATOR', 'high', 'Regions 2 and 3 pair. Transcription continues.'), null, s + 7.9); move(q, s + 6.8, 2.6, 20.2, 3.2); move(q, s + 9.4, 3.2, 28, 11.6, 'power1.out'); return s + 13;
    };
    const high = (q, s) => {
      q.call(() => ui.press('high'), null, s); s = reset(q, s); q.to([L.tube, pol], { dissolve: 0, duration: 0.6 }, s).to(trpM, { dissolve: 0, duration: 0.6, stagger: 0.06 }, s).to(rna, { dissolve: 0, duration: 0.6 }, s); move(q, s + 0.4, 3, 8.4, -4.2); q.to(rib, { dissolve: 0, duration: 0.7 }, s + 1.8).to(R, { s: L.stop, duration: 3.4, ease: 'none' }, s + 2.6).to(R, { n: 6, duration: 3.4 }, s + 2.6);
      rna.slice(0, 2).forEach((a, i) => q.call(() => { a.follow = rib.body; k.trail(a, C.trp, 1); }, null, s + 3.2 + i * 0.8).to(a, { fw: 0.82, duration: 0.8, ease: 'power2.in' }, s + 3.2 + i * 0.8).to(a, { dissolve: 1, duration: 0.3 }, s + 3.95 + i * 0.8).set(a, { fw: 0 }, s + 4.4 + i * 0.8));
      move(q, s + 3.4, 2.4, 13.4, -1.2); q.call(() => { rl.set('Ribosome: covers region 2'); ui.banner('RIBOSOME MOVES ON', 'info', 'Plenty of tRNA carries {trp|Trp}'); }, null, s + 5.4); move(q, s + 5.8, 2.4, 18.6, 1.6); q.to(L, { h34: 1, duration: 1.8, ease: 'power2.inOut' }, s + 7.8); move(q, s + 8.2, 1.4, 20.2, 2.8);
      q.call(() => { ui.banner('TERMINATOR', 'off', 'Regions 3 and 4 pair. Transcription stops early.'); free.v.copy(ex); free.on = true; k.fx.burst(pol.center(new V3()), C.off, 60); }, null, s + 10).to(pol.p, { x: 3.2, duration: 0.07, yoyo: true, repeat: 7 }, s + 9.6).to(pol.p, { x: 8, y: 6.4, z: 3, duration: 2.4, ease: 'power2.inOut' }, s + 10.4).to(pol, { float: 0.8, duration: 1.4 }, s + 10.8).to(free.v, { y: '+=0.9', duration: 2.4, ease: 'sine.inOut' }, s + 10.4); return s + 13.2;
    };
    let run; k.pick = id => { tl.kill(); k.done = true; run?.kill(); gsap.killTweensOf([L, R, free.v]); if (!app.engine.user && !app.engine.focus) app.engine.setView(V, 1); run = k.run(gsap.timeline()); (id === 'low' ? low : high)(run, 0); }; ui.tray(OPT, k.pick);
    const e = low(tl, 1.8); high(tl, e + 0.8); tl.to({}, { duration: 0.4 }); return { view: V };
  },
};
