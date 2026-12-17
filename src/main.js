// App: scene flow, keyboard, deck rules. Nothing ever advances by itself.
import gsap from 'gsap';
import { Vector3 } from 'three';
import { Engine } from './core/engine.js';
import { Env } from './core/env.js';
import { FX } from './core/fx.js';
import { G } from './core/shaders.js';
import { Kit } from './core/kit.js';
import { Interface, Deck } from './ui/ui.js';
import { UI as ICO } from './ui/icons.js';
import { CARDS, NOTES } from './data/cards.js';
import { SCENES } from './scenes/index.js';

const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
const hasGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

class App {
  constructor() {
    this.scenes = SCENES.map(s => ({ ...s, cards: CARDS[s.id], notes: NOTES[s.id] })); this.i = -1;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; if (this.reduced) G.uMotion.value = 0.12;
  }
  async boot() {
    const step = async (p, m) => { $('loadbar').firstElementChild.style.width = p + '%'; $('loadmsg').textContent = m; await wait(30); };
    await step(12, 'Filling the cytoplasm'); await document.fonts?.ready;
    const e = this.engine = new Engine($('gl')); e.reduced = this.reduced; this.ui = new Interface(this); this.deck = new Deck(this); this.ui.app = this;
    await step(35, 'Assembling ribosomes'); this.env = new Env(e); this.fx = new FX(e.scene);
    await step(70, 'Folding proteins'); this.warm(); await step(92, 'Coiling DNA');
    e.hots = () => this.kit?.hots || [];
    Object.assign(e.cb, {
      click: h => h ? this.openHot(h) : this.closeHot(), hover: (h, x, y) => this.hover(h, x, y), dbl: () => this.resetView(), resize: () => { this.ui.layout(); if (this.engine.view && !this.engine.user && !this.engine.free) this.engine.reset(0.4); },
      lowPower: () => this.env.lowPower(), lost: () => { $('nogl').hidden = false; $('nogl').querySelector('p').textContent = 'The graphics context was lost. Reload the page to continue.'; },
    });
    e.onTick.push(dt => { this.env.update(dt); this.kit?.update(dt); for (const k of this.old || []) if (!k.dead) k.actors.forEach(a => a.update(k.t)); this.fx.update(dt, e.h, e.dpr); });
    e.late.push(dt => this.ui.labels.update(dt));
    this.keys(); e.start(); await step(100, 'Ready');
    const b = $('begin'); b.hidden = false; b.focus();
    const n = parseInt(location.hash.slice(1)); b.onclick = () => { gsap.to('#load', { opacity: 0, duration: 1.1, onComplete: () => ($('load').hidden = true) }); this.go(n >= 1 && n <= this.scenes.length ? n - 1 : 0); b.blur(); };
  }
  warm() { const k = new Kit({ engine: this.engine, fx: this.fx, ui: this.ui }); SCENES.warm?.(k); this.engine.r.compile(this.engine.scene, this.engine.cam); k.root.removeFromParent(); }

  /* ---- scenes ---- */
  go(i, again) {
    if (i < 0 || i >= this.scenes.length || (i === this.i && !again)) return;
    const prev = this.def, def = this.def = this.scenes[i], keep = !again && !!prev && !!def.follows?.includes(prev.id); this.i = i;
    if (this.kit) { const o = this.kit; o.focusOn(null); o.leave(keep); this.old = [...(this.old || []).filter(k => !k.dead), o]; }
    const e = this.engine; e.focus = null; e.user = false; this.paused = false; this.hov = null; this.ui.tip(null); $('skip').hidden = true; this.setPause(false);
    this.ui.scene(def, i); this.deck.load(def.cards);
    if (!def.free) { e.free = false; e.ctl.enabled = true; this.env.setInside(true); gsap.killTweensOf(['#flash', '#ripple']); gsap.set('#flash,#ripple', { opacity: 0 }); }
    if (def.env) this.env.set(def.env, 2.2);
    const k = this.kit = new Kit(this), r = def.build(k, { keep, again, app: this }) || {};
    if (!def.ownTitle) { this.ui.title(def); this.ui.hint(); }
    if (r.view) { this.ui.layout(); e.setView(r.view, again ? 1.2 : keep ? 2 : 2.4); }
    k.tl.eventCallback('onComplete', () => { if (k !== this.kit) return; k.done = true; if (def.auto && !this.deck.done && !this.hotOpen) this.deck.show(); }); k.tl.play(0);
    history.replaceState(null, '', '#' + (i + 1));
  }
  replay() { this.go(this.i, true); }
  setPause(p) { this.paused = p; this.kit?.pause(p); const b = $('c-pause'); if (!b) return; b.setAttribute('aria-pressed', p); b.setAttribute('aria-label', p ? 'Resume' : 'Pause'); if (this.pLbl !== p) { this.pLbl = p; b.innerHTML = (p ? ICO.play : ICO.pause) + `<span>${p ? 'Resume' : 'Pause'}</span>`; } }
  pause() { this.setPause(!this.paused); }
  point() { if (this.engine.free) return; this.deck.open ? this.deck.next() : this.deck.show(); }
  fwd() { if (this.deck.open) return this.deck.next(); if (this.engine.free) return this.go(this.i + 1); if (!this.deck.done && this.def.auto) return this.deck.show(); this.go(this.i + 1); }
  back() { if (this.deck.open) { if (!this.deck.prev()) this.deck.hide(); } else if (this.deck.done && !this.engine.free) { this.deck.done = false; this.deck.show(); } else this.go(this.i - 1); }
  resetView() { if (this.engine.free) return; this.closeHot(); this.engine.reset(); }

  /* ---- hotspots ---- */
  hover(h, x, y) { if (h !== this.hov) { if (this.hov && this.hov !== this.hotOpen) gsap.to(this.hov.target, { glow: 0, hi: 0, duration: 0.3, overwrite: 'auto' }); this.hov = h; if (h && h !== this.hotOpen) gsap.to(h.target, { glow: 0.6, hi: 0.35, duration: 0.25, overwrite: 'auto' }); } this.ui.tip(h, x, y); }
  openHot(h) {
    if (this.engine.free || h.k !== this.kit) return; this.ui.tip(null); this.hov = null; if (h.action) return h.action(); this.deck.hide(); if (this.ui.narrow) this.ui.notes(false); this.kit.endDemo(); this.hotOpen = h; this.kit.focusOn(h); this.ui.panel(h);
    const c = h.center(new Vector3()); if (h.lift) c.y += h.lift; this.engine.zoomTo(c, h.size); if (h.demo) this.runDemo(h);
  }
  runDemo(h) { this.kit.demo((tl, add, s) => h.demo(tl, add, s)); }
  closeHot() { if (!this.hotOpen) return; this.hotOpen = null; this.kit.endDemo(); this.kit.focusOn(null); this.ui.closePanel(); this.engine.reset(); }

  full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }
  keys() {
    addEventListener('keydown', e => {
      if (!$('load').hidden && this.i < 0) return; if (e.ctrlKey || e.metaKey || e.altKey) return; const onBtn = document.activeElement?.tagName === 'BUTTON' && document.activeElement.matches(':focus-visible');
      const k = e.key; let hit = true;
      if ((k === ' ' || k === 'Enter') && onBtn) return;
      if (k === 'ArrowRight') this.fwd(); else if (k === 'ArrowLeft') this.back(); else if (k === 'PageDown') this.go(this.i + 1); else if (k === 'PageUp') this.go(this.i - 1);
      else if (k === ' ' && e.shiftKey || k === 'Backspace') this.deck.open && this.deck.prev(); else if (k === ' ' || k === 'Enter') { if (!e.repeat) this.engine.free ? this.skip?.() : this.point(); }
      else if (k === 'Escape') { if (this.hotOpen) this.closeHot(); else if (this.deck.open) this.deck.hide(); else this.resetView(); }
      else if (k === 'Home') this.go(0); else if (k === 'End') this.go(this.scenes.length - 1);
      else switch (k.toLowerCase()) { case 'k': this.deck.toggle(); break; case 'n': this.ui.notes(); break; case 'r': this.replay(); break; case 'p': this.pause(); break; case 'f': this.full(); break; case '0': this.resetView(); break; default: hit = !!this.def.key?.(k, this.kit); }
      if (hit) e.preventDefault();
    });
  }
}
gsap.ticker.lagSmoothing(200, 33); gsap.config({ nullTargetWarn: false });
if (!hasGL()) { $('load').hidden = true; $('nogl').hidden = false; } else { const a = new App(); window.__app = a; a.boot(); }
