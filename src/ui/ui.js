// All 2D interface: title, banner, deck of cards, panel, side slot, tray, notes, control bar.
import gsap from 'gsap';
import { Labels } from './labels.js';
import { fmt, plain } from './fmt.js';
import { ICON, UI as I } from './icons.js';

const $ = id => document.getElementById(id);

export class Interface {
  constructor(app) {
    this.app = app; this.labels = new Labels($('labels'), app.engine); this.narrow = false;
    const b = $('bar'); b.innerHTML = `<div id="dots"><b></b></div><div class="ctl"><div id="where"></div></div>`; const row = b.querySelector('.ctl');
    const mk = (id, icon, text, title, cls, fn) => { const e = document.createElement('button'); e.className = 'cb ' + cls; e.id = 'c-' + id; e.innerHTML = I[icon] + `<span>${text}</span>`; e.title = title; e.setAttribute('aria-label', text); e.onclick = ev => { fn(); if (ev.detail) e.blur(); }; row.append(e); return e; }, sep = () => { const e = document.createElement('div'); e.className = 'sep'; row.append(e); };
    const a = app;
    mk('prev', 'prev', 'Previous', 'Previous scene (Page Up)', 'main', () => a.go(a.i - 1)); mk('next', 'next', 'Next', 'Next scene (Page Down)', 'main', () => a.go(a.i + 1)); sep();
    mk('point', 'point', 'Next point', 'Next card (Space)', 'main keep', () => a.point()); mk('deck', 'deck', 'Key points', 'Open or close the cards (K)', 'main keep', () => a.deck.toggle()); sep();
    mk('replay', 'replay', 'Replay', 'Replay this scene (R)', 'ico', () => a.replay()); mk('pause', 'pause', 'Pause', 'Pause or resume (P)', 'ico', () => a.pause()); mk('reset', 'reset', 'Reset view', 'Reset the camera (0)', 'ico', () => a.resetView()); mk('notes', 'notes', 'Notes', 'Presenter notes (N)', 'ico', () => this.notes()); mk('full', 'full', 'Full screen', 'Full screen (F)', 'ico', () => a.full());
    this.dots = app.scenes.map((s, i) => { const d = document.createElement('button'); d.title = `${i + 1}. ${plain(s.name)}`; d.setAttribute('aria-label', d.title); d.onclick = ev => { a.go(i); if (ev.detail) d.blur(); }; $('dots').append(d); return d; });
    addEventListener('resize', () => this.layout());
  }
  scene(def, i) {
    document.documentElement.style.setProperty('--acc', def.accent);
    this.dots.forEach((d, j) => { d.className = j < i ? 'past' : j === i ? 'now' : ''; }); $('dots').querySelector('b').style.width = `${(i + 0.5) / this.dots.length * 100}%`;
    $('where').innerHTML = `<span>${i + 1} / ${this.dots.length}</span>${fmt(def.name)}`; $('c-prev').disabled = i === 0; $('c-next').disabled = i === this.dots.length - 1;
    this.closePanel(); this.side(null); this.tray(null); this.banner(null); this.gauges(null); $('finale').hidden = true; $('tag').style.opacity = def.noTag ? 0 : ''; if (!$('notes').hidden) this.fillNotes();
  }
  title(def, big = true, hold = 2.8) {
    this.tt?.kill(); const h = $('head'), t = $('title'); h.classList.remove('compact'); h.style.visibility = 'visible'; $('sub').innerHTML = fmt(def.sub || ''); $('sub').style.display = def.sub ? '' : 'none';
    t.innerHTML = fmt(def.title); this.tt = gsap.timeline(); this.tt.fromTo('#titlebox', { opacity: 0, scale: 0.94, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', clearProps: 'filter,transform' })
      .fromTo(t, { textShadow: `0 0 60px ${def.accent}, 0 0 24px #fff` }, { textShadow: `0 0 18px ${def.accent}00, 0 0 0px #fff0`, duration: 1.8, ease: 'power2.out' }, 0);
    if (hold) this.tt.call(() => { h.classList.add('compact'); setTimeout(() => this.layout(), this.app.reduced ? 20 : 820); }, null, hold);
  }
  hideTitle() { this.tt?.kill(); $('head').style.visibility = 'hidden'; }
  banner(text, state = 'info', small = '', mega = false) {
    const b = $('banner'); if (!text) { b.className = ''; this.layout(); return; } const same = b.dataset.t === text && b.classList.contains('on'); b.dataset.t = text;
    b.innerHTML = fmt(text) + (small ? `<small>${fmt(small)}</small>` : ''); b.className = `on ${state}${mega ? ' mega' : ''}`; if (!same) gsap.fromTo(b, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' }); this.layout();
  }
  panel(h) {
    const p = $('panel'), d = h.panel; p.style.setProperty('--c', h.color);
    p.innerHTML = `<header><h3>${fmt(h.name)}</h3>${d.sub ? `<p>${fmt(d.sub)}</p>` : ''}</header><ul>${d.b.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>${d.html || ''}<div class="row">${h.demo ? '<button class="btn" data-a="re">Replay animation</button>' : ''}<button class="btn pri" data-a="x">Back to full model</button></div>`;
    p.hidden = false; p.scrollTop = 0; p.querySelector('[data-a=x]').onclick = () => this.app.closeHot(); const r = p.querySelector('[data-a=re]'); if (r) r.onclick = () => this.app.runDemo(h);
    gsap.fromTo(p, { x: this.narrow ? 0 : 60, y: this.narrow ? 60 : 0, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }); this.layout();
  }
  closePanel() { $('panel').hidden = true; this.layout(); }
  side(html, cls = '') { const s = $('side'); s.hidden = !html; s.className = cls; if (html) { s.innerHTML = html; s.scrollTop = 0; } this.layout(); return s; }
  tray(items, on) { // [{id,html}] one pressed at a time unless on() handles state itself
    const t = $('tray'); this.hasTray = !!items; t.innerHTML = ''; this.trayBtns = {};
    (items || []).forEach(q => { const b = document.createElement('button'); b.className = 'btn'; b.innerHTML = fmt(q.html); b.setAttribute('aria-pressed', !!q.on); b.onclick = ev => { on(q.id, b); if (ev.detail) b.blur(); }; t.append(b); this.trayBtns[q.id] = b; }); this.layout();
  }
  press(id) { for (const [k, b] of Object.entries(this.trayBtns)) b.setAttribute('aria-pressed', k === id); }
  gauges(list) { const g = $('gauges'); g.hidden = !list; if (list) g.innerHTML = list.map(q => `<div class="ga" style="--c:${q.c}"><div><b></b></div>${q.name}<small></small></div>`).join(''); this.ga = list && [...g.querySelectorAll('.ga')]; this.layout(); }
  gauge(i, v) { const g = this.ga?.[i]; if (!g) return; g.querySelector('b').style.height = `${v * 100}%`; const t = v > 0.6 ? 'High' : v > 0.3 ? 'Medium' : 'Low', s = g.querySelector('small'); if (s.textContent !== t) s.textContent = t; }
  notes(force) { const n = $('notes'); n.hidden = force !== undefined ? !force : !n.hidden; document.body.classList.toggle('notes', !n.hidden); $('c-notes').setAttribute('aria-pressed', !n.hidden); if (!n.hidden) { if (this.narrow) { this.app.deck.hide(); this.app.closeHot(); } this.fillNotes(); } this.layout(); }
  fillNotes() { const d = this.app.def; if (d) $('notes').innerHTML = `<h3>Presenter notes</h3>${d.notes.map(p => `<p>${fmt(p)}</p>`).join('')}`; }
  finale(list) { const f = $('finale'); f.innerHTML = list.map(q => `<div style="--c:${q.c}"${q.w ? ' class="wide"' : ''}><h3>${q.h}</h3><p>${q.p}</p></div>`).join(''); f.hidden = false; gsap.fromTo(f.children, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.6, ease: 'power3.out' }); this.layout(); }
  tip(h, x, y) { const t = $('tip'); t.hidden = !h; if (h) { t.innerHTML = fmt(h.name); t.style.setProperty('--c', h.color); t.style.transform = `translate(${Math.min(innerWidth - t.offsetWidth - 10, x + 18)}px,${Math.max(8, y - 44)}px)`; } }
  hint() { if (this.hinted) return; this.hinted = true; if (matchMedia('(pointer: coarse)').matches) $('hint').textContent = 'Drag to rotate · Pinch to zoom · Tap a region'; gsap.timeline().to('#hint', { opacity: 1, duration: 0.6 }).to('#hint', { opacity: 0, duration: 1 }, 7); }

  /* measure what the UI covers and hand the free rectangle to the camera */
  layout() {
    const W = innerWidth, n = this.narrow = W <= 820, vis = e => !e.hidden, R = e => e.getBoundingClientRect(), deck = this.app.deck?.open, rs = document.documentElement.style; document.body.classList.toggle('narrow', W < 1250); document.body.classList.toggle('deck', !!deck); document.body.classList.toggle('crowded', !n && W < 1700 && this.hasTray && (vis($('side')) || vis($('panel'))));
    this.app.engine.tight = !!deck; const L = !n && vis($('notes')) ? 372 : 0, sideEl = vis($('panel')) ? $('panel') : vis($('side')) ? $('side') : null, r = !n && sideEl ? sideEl.offsetWidth + 22 : 0;
    rs.setProperty('--il', L + 'px'); rs.setProperty('--ir', r + 'px');
    $('tray').hidden = !this.hasTray || !!deck || (n && (sideEl || vis($('notes')))); $('side').style.visibility = vis($('panel')) ? 'hidden' : ''; if (!$('gauges').hidden) $('gauges').style.visibility = L || (n && (sideEl || deck || vis($('notes')))) ? 'hidden' : '';
    const bar = $('bar').offsetHeight; let b = bar + 10; if (!$('tray').hidden) b = bar + $('tray').offsetHeight + 24; if (deck) b = bar + $('deck').offsetHeight + 60; if (vis($('finale'))) b = bar + $('finale').offsetHeight + 24;
    if (n) { if (sideEl) b = bar + sideEl.offsetHeight + 14; if (vis($('notes'))) b = bar + $('notes').offsetHeight + 14; }
    rs.setProperty('--fb', b + 'px'); const hd = $('head'), t = hd.style.visibility === 'hidden' ? 10 : R($('banner')).height ? R($('banner')).bottom + 6 : R($('titlebox')).bottom + 6;
    this.app.engine.setInsets(L + (!n && !$('gauges').hidden && !L ? 200 : 0), r, hd.classList.contains('compact') ? t : Math.min(t, 190), b);
  }
}

/* ---- the deck: physical cards, one point each ---- */
export class Deck {
  constructor(app) {
    this.app = app; this.el = $('deck'); this.open = false; this.i = 0; this.cards = []; let x0 = null, moved = false;
    this.el.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; }); this.el.addEventListener('pointerup', e => { const d = e.clientX - (x0 ?? e.clientX); x0 = null; if (Math.abs(d) > 45) { moved = true; d < 0 ? app.point() : this.prev(); } });
    this.el.addEventListener('click', () => { if (!moved) app.point(); moved = false; });
  }
  load(cards) { this.kill(); this.data = cards; this.i = 0; this.done = false; this.open = false; this.el.hidden = true; this.el.innerHTML = cards.map((c, i) => `<article class="card${c.h.length > 38 ? ' long' : ''}">${ICON[c.icon] || ICON.dna}<div><h3>${fmt(c.h)}</h3><p>${fmt(c.s)}</p></div><em>${i + 1} / ${cards.length}</em></article>`).join(''); this.cards = [...this.el.children]; this.btn(); }
  kill() { gsap.killTweensOf(this.cards); this.tl?.kill(); }
  pose(j) { const r = j - this.i; return r < 0 ? { x: -innerWidth * 0.75, y: -60, z: 120, rotationZ: -14, rotationY: 24, scale: 1, opacity: 0, filter: 'brightness(1)' } : { x: Math.min(r, 3) * 13, y: -Math.min(r, 3) * 15, z: -Math.min(r, 3) * 46, rotationZ: r ? (r % 2 ? 1.4 : -1) : 0, rotationY: 0, scale: 1, opacity: r > 3 ? 0 : 1, filter: `brightness(${1 - Math.min(r, 3) * 0.18})` }; }
  settle(dur = 0.65) { this.cards.forEach((c, j) => { c.style.zIndex = 50 - j + (j < this.i ? 60 : 0); c.setAttribute('aria-hidden', j !== this.i); gsap.to(c, { ...this.pose(j), duration: dur, ease: 'power3.inOut', overwrite: true }); }); this.link(); this.btn(); }
  link() { const c = this.data[this.i]; if (c?.t) this.app.kit?.pulse(c.t); this.app.def?.onCard?.(this.i, this.app.kit); }
  show() {
    if (this.open || this.app.engine.free) return; if (this.done) { this.i = 0; this.done = false; } this.kill(); this.open = true; this.el.hidden = false; this.app.closeHot(); if (this.app.ui.narrow) this.app.ui.notes(false); this.app.ui.layout();
    this.cards.forEach((c, j) => { c.style.zIndex = 50 - j; const p = this.pose(j); if (j < this.i) return gsap.set(c, p); gsap.fromTo(c, { x: (j - this.i - 1.5) * 90, y: 420, z: 0, rotationZ: (j - this.i - 1.5) * 9, rotationY: 0, scale: 0.9, opacity: p.opacity, filter: 'brightness(1)' }, { ...p, duration: 0.75, delay: (this.cards.length - 1 - j) * 0.07, ease: 'power3.out' }); });
    this.spark(); this.link(); this.btn();
  }
  spark() { if (this.app.reduced) return; for (let i = 0; i < 16; i++) { const s = document.createElement('i'); s.style.cssText = `position:absolute;left:${10 + Math.random() * 80}%;top:20%;width:9px;height:9px;border-radius:50%;background:${i % 2 ? '#fff6dd' : 'var(--acc)'};pointer-events:none`; this.el.append(s); gsap.to(s, { x: (Math.random() - 0.5) * 320, y: -60 - Math.random() * 130, scale: 0, opacity: 0, duration: 1.1 + Math.random() * 0.5, delay: 0.25, ease: 'power2.out', onComplete: () => s.remove() }); } }
  next() { if (this.i < this.cards.length - 1) { this.i++; this.settle(); } else { this.done = true; this.hide(); } }
  prev() { if (this.i > 0) { this.i--; this.settle(); return true; } return false; }
  hide() { if (!this.open) return; this.open = false; this.kill(); const b = $('c-deck').getBoundingClientRect(), d = this.el.getBoundingClientRect(), dx = b.x + b.width / 2 - d.x - d.width / 2, dy = b.y + b.height / 2 - d.y - d.height / 2; gsap.to(this.cards, { x: dx, y: dy, z: 0, rotationZ: 0, rotationY: 0, scale: 0.08, opacity: 0, duration: 0.55, stagger: 0.03, ease: 'power3.in', overwrite: true, onComplete: () => { if (!this.open) this.el.hidden = true; } }); this.app.ui.layout(); this.btn(); }
  toggle() { this.open ? this.hide() : this.show(); }
  btn() { $('c-deck').setAttribute('aria-pressed', this.open); }
}
