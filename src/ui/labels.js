// HTML labels pinned to 3D structures: always readable, never overlapping, joined by leader lines.
import * as THREE from 'three';
import { fmt } from './fmt.js';
const V = new THREE.Vector3();
export class Labels {
  constructor(el, engine) { this.el = el; this.e = engine; this.l = []; addEventListener('resize', () => this.l.forEach(q => (q.w = 0))); }
  add(o) {
    const d = document.createElement(o.click ? 'button' : 'div'), line = document.createElement('i'); d.className = 'lab' + (o.cls ? ' ' + o.cls : ''); d.innerHTML = fmt(o.html || o.text || ''); d.style.setProperty('--c', o.color); line.className = 'lab-line'; line.style.setProperty('--c', o.color);
    if (o.click) { d.tabIndex = -1; d.addEventListener('click', o.click); } this.el.append(line, d);
    const q = { ...o, d, line, w: 0, y: null, a: 0, set: h => { if (q.h0 !== h) { q.h0 = h; d.innerHTML = fmt(h); q.w = 0; } }, remove: () => { this.l.splice(this.l.indexOf(q), 1); d.remove(); line.remove(); } }; this.l.push(q); return q;
  }
  update(dt) {
    const { w, h, cam, ins } = this.e, top = ins.t + 4, bot = h - ins.b - 6, up = [], dn = [];
    for (const q of this.l) {
      q.at(V); V.applyMatrix4(cam.matrixWorldInverse); const z = V.z; V.applyMatrix4(cam.projectionMatrix);
      q.sx = (V.x + 1) / 2 * w; q.sy = (1 - V.y) / 2 * h; if (!q.w) { q.w = q.d.offsetWidth; q.hh = q.d.offsetHeight; }
      q.vis = !this.hidden && z < -0.5 && q.on() && q.sx > ins.l - 20 && q.sx < w - ins.r + 20 && q.sy > top - 60 && q.sy < bot + 60; if (q.vis) (q.below ? dn : up).push(q);
    }
    const placed = []; for (const [list, dir] of [[dn, 1], [up, -1]]) {
      list.sort((a, b) => (b.pri || 0) - (a.pri || 0) || a.sx - b.sx);
      for (const q of list) {
        const gap = q.gap ?? 34, x = Math.max(ins.l + 8, Math.min(w - ins.r - q.w - 8, q.sx - q.w / 2)); let y = q.sy + dir * gap - (dir < 0 ? q.hh : 0), n = 0;
        const hits = y => placed.some(p => x < p.x + p.w + 8 && x + q.w + 8 > p.x && y < p.y + p.h + 5 && y + q.hh + 5 > p.y); while (n++ < 7 && hits(y)) y += dir * (q.hh + 6);
        const cl = Math.max(top, Math.min(bot - q.hh, y)); if (cl !== y) { y = cl; n = 0; while (n++ < 6 && hits(y)) y -= dir * (q.hh + 6); } placed.push({ x, y, w: q.w, h: q.hh }); q.tx = x; q.ty = y;
      }
    }
    for (const q of this.l) {
      q.a += ((q.vis ? 1 : 0) - q.a) * Math.min(1, dt * 8); if (q.a < 0.02) { q.d.style.visibility = q.line.style.visibility = 'hidden'; q.y = null; continue; }
      if (q.vis) { const dy = q.ty - q.sy; q.y = q.y == null ? dy : q.y + (dy - q.y) * Math.min(1, dt * 10); q.x = q.tx; }
      const y = q.sy + (q.y || 0), yl = q.below ? q.sy : y + q.hh, len = Math.max(0, q.below ? y - q.sy : q.sy - y - q.hh);
      q.d.style.cssText += `;visibility:visible;opacity:${q.a};transform:translate(${(q.x || 0).toFixed(1)}px,${y.toFixed(1)}px)`;
      q.line.style.cssText += `;visibility:visible;opacity:${q.a * 0.9};height:${len.toFixed(1)}px;transform:translate(${q.sx.toFixed(1)}px,${yl.toFixed(1)}px)`;
    }
  }
}
