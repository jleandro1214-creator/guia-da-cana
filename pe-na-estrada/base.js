// Peças básicas de desenho
import * as T from './three.min.js';
let semente = 11; export const semear = s => { semente = s; for (let i = 0; i < 3; i++) rnd() };
export const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
export const um = a => a[Math.floor(rnd() * a.length)];
const cor = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255].map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
export const mist = (h, f) => { const m = c => Math.max(0, Math.min(255, Math.round(c * f))); return m(h >> 16 & 255) << 16 | m(h >> 8 & 255) << 8 | m(h & 255) };

export class Obra { // junta muitas peças numa malha só
  constructor() { this.p = []; this.n = []; this.c = []; this.vai(0, 0, 0) }
  vai(x, z, r = 0, y = 0) { this.x = x; this.z = z; this.y = y; this.co = Math.cos(r); this.si = Math.sin(r); return this }
  sob(x, z, r, f) { const s = [this.x, this.z, this.y, this.co, this.si], p = this.pt([x, 0, z]); this.vai(p[0], p[2], Math.atan2(this.si, this.co) + r, this.y); f(); [this.x, this.z, this.y, this.co, this.si] = s }
  pt(a) { return [this.x + a[0] * this.co + a[2] * this.si, this.y + a[1], this.z - a[0] * this.si + a[2] * this.co] }
  tri(a, b, c, h) {
    a = this.pt(a); b = this.pt(b); c = this.pt(c);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l);
    const k = cor(h); for (const q of [a, b, c]) { this.p.push(...q); this.n.push(...n); this.c.push(...k) }
  }
  quad(a, b, c, d, h) { this.tri(a, b, c, h); this.tri(a, c, d, h) }
  // caixa: centro x,z; base y; largura, altura, profundidade
  cx(x, y, z, w, h, d, k, topo) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], k); this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], k);
    this.quad([b, y, f], [b, y, e], [b, t, e], [b, t, f], k); this.quad([a, y, e], [a, y, f], [a, t, f], [a, t, e], k);
    this.quad([a, t, f], [b, t, f], [b, t, e], [a, t, e], topo ?? k);
  }
  chao(x, y, z, w, d, k) { const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2; this.quad([a, y, f], [b, y, f], [b, y, e], [a, y, e], k) }
  cil(x, y, z, r, h, k, s = 8, r2 = r, topo) {
    for (let i = 0; i < s; i++) { const a = i / s * 6.2832, b = (i + 1) / s * 6.2832, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)];
      this.quad([x + B[0] * r, y, z + B[1] * r], [x + A[0] * r, y, z + A[1] * r], [x + A[0] * r2, y + h, z + A[1] * r2], [x + B[0] * r2, y + h, z + B[1] * r2], k);
      if (r2 > .01) this.tri([x, y + h, z], [x + B[0] * r2, y + h, z + B[1] * r2], [x + A[0] * r2, y + h, z + A[1] * r2], topo ?? k) }
  }
  bola(x, y, z, r, k, s = 7, m = 4, e = 1) {
    for (let j = 0; j < m; j++) { const a = -Math.PI / 2 + Math.PI * j / m, b = -Math.PI / 2 + Math.PI * (j + 1) / m;
      for (let i = 0; i < s; i++) { const u = i / s * 6.2832, v = (i + 1) / s * 6.2832, q = (t, w) => [x + Math.cos(t) * Math.cos(w) * r, y + Math.sin(t) * r * e, z + Math.cos(t) * Math.sin(w) * r];
        if (j) this.tri(q(a, v), q(a, u), q(b, u), k); if (j < m - 1) this.tri(q(a, v), q(b, u), q(b, v), k); if (!j) this.tri(q(a, u), q(b, u), q(b, v), k) } }
  }
  telhado(x, y, z, w, d, h, k, parede) { // duas águas com fileiras de telha
    const F = 6, o = .55, a = x - w / 2 - o, b = x + w / 2 + o, D = d / 2 + o, k2 = mist(k, .86);
    for (let i = 0; i < F; i++) { const t = i / F, u = (i + 1) / F, q = i % 2 ? k : k2, r = .06;
      this.quad([a, y + h * t - .12 + r, z + D * (1 - t)], [b, y + h * t - .12 + r, z + D * (1 - t)], [b, y + h * u - .12, z + D * (1 - u)], [a, y + h * u - .12, z + D * (1 - u)], q);
      this.quad([b, y + h * t - .12 + r, z - D * (1 - t)], [a, y + h * t - .12 + r, z - D * (1 - t)], [a, y + h * u - .12, z - D * (1 - u)], [b, y + h * u - .12, z - D * (1 - u)], q) }
    this.quad([a, y - .16, z + D], [b, y - .16, z + D], [b, y + h - .16, z], [a, y + h - .16, z], k2); this.quad([b, y - .16, z - D], [a, y - .16, z - D], [a, y + h - .16, z], [b, y + h - .16, z], k2);
    this.cx(x, y + h - .2, z, w + 2 * o, .22, .4, mist(k, 1.1));
    for (const s of [-1, 1]) { const X = x + s * w / 2, p = [[X, y, z + d / 2], [X, y, z - d / 2], [X, y + h * .9, z]]; s > 0 ? this.tri(p[0], p[1], p[2], parede) : this.tri(p[1], p[0], p[2], parede) }
  }
  malha(mat) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m
  }
}

export const arvore = (g, x, z, e = 1, tipo = 0, y = 0) => {
  const v = um([0x3f9b3a, 0x58ad3c, 0x2f8a45, 0x6dbb46]);
  if (tipo === 1) { g.cil(x, y, z, .22 * e, 4.6 * e, 0x9c7445, 6, .15 * e); for (let i = 0; i < 8; i++) { const a = i * .785, c = Math.cos(a), s = Math.sin(a), h = y + 4.6 * e, q = i % 2 ? 0x4aa53c : 0x3a9136; g.quad([x + s * .3, h, z - c * .3], [x + c * 1.4 * e + s * .35, h + .4 * e, z + s * 1.4 * e - c * .35], [x + c * 2.4 * e, h - .7 * e, z + s * 2.4 * e], [x - s * .3, h + .05, z + c * .3], q); g.quad([x - s * .3, h + .05, z + c * .3], [x + c * 2.4 * e, h - .7 * e, z + s * 2.4 * e], [x + c * 1.4 * e + s * .35, h + .4 * e, z + s * 1.4 * e - c * .35], [x + s * .3, h, z - c * .3], q) } return }
  g.cil(x, y, z, .24 * e, 1.7 * e, 0x7d5230, 6, .17 * e);
  g.bola(x, y + 2.6 * e, z, 1.35 * e, v); g.bola(x + .8 * e, y + 2.2 * e, z + .3 * e, .9 * e, mist(v, .92)); g.bola(x - .7 * e, y + 2.3 * e, z - .35 * e, .95 * e, mist(v, 1.08));
  if (tipo === 2) for (let i = 0; i < 9; i++) { const a = rnd() * 6.28; g.bola(x + Math.cos(a) * 1.2 * e, y + (2.1 + rnd() * 1.4) * e, z + Math.sin(a) * 1.2 * e, .2, um([0xffd21f, 0xff6fae, 0xffd21f]), 5, 3) }
};
export { T };
