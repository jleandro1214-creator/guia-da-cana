// Cidade do Corre Serrana: tudo é desenhado por código, em blocos de cor.
import * as T from './three.min.js';

import { P as PT, RUA, CAL, nos, arestas, corrego, perto } from './mapa.js';
let semente = 11;
export const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const um = a => a[Math.floor(rnd() * a.length)];
const cor = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255].map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
const mist = (h, f) => { const m = c => Math.max(0, Math.min(255, Math.round(c * f))); return m(h >> 16 & 255) << 16 | m(h >> 8 & 255) << 8 | m(h & 255) };

export class Obra { // junta muitas peças numa malha só
  constructor() { this.p = []; this.n = []; this.c = []; this.vai(0, 0, 0) }
  vai(x, z, r = 0, y = 0) { this.x = x; this.z = z; this.y = y; this.co = Math.cos(r); this.si = Math.sin(r); return this }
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

const PAREDE = [0xfff0cf, 0xffd36b, 0x9fdcc4, 0xffb59a, 0xb9d7ff, 0xffffff, 0xf59f8a, 0xd8c6f2, 0xc7e59a, 0xffe3ea], TELHA = [0xd9562f, 0xc4452a, 0xe37a3c, 0xb24a34];
const VIDRO = 0x8fd4f2, MADEIRA = 0x8a5228;
const janela = (g, x, y, z, w = 1.3, h = 1.1, lado = 1) => { g.cx(x, y, z, w + .24, h + .24, .1, 0xffffff); g.cx(x, y + .12, z + lado * .06, w, h, .08, VIDRO); g.cx(x, y + .12, z + lado * .1, .07, h, .06, 0xffffff); g.cx(x, y - .08, z + lado * .14, w + .4, .12, .28, 0xe9e2d2) };
const porta = (g, x, z, k = MADEIRA, lado = 1) => { g.cx(x, 0, z, 1.25, 2.2, .1, 0xffffff); g.cx(x, 0, z + lado * .06, 1, 2.05, .1, k); g.cx(x + .33, 1, z + lado * .13, .1, .1, .06, 0xf2c230); g.cx(x, 0, z + lado * .6, 1.5, .12, .9, 0xc9c2b4) };
const caixaDagua = (g, x, y, z) => { g.cil(x, y, z, .75, .9, 0x2f86d6, 10, .85, 0x5aa9ea) };
export const arvore = (g, x, z, e = 1, tipo = 0, y = 0) => {
  const v = um([0x3f9b3a, 0x58ad3c, 0x2f8a45, 0x6dbb46]);
  if (tipo === 1) { g.cil(x, y, z, .22 * e, 4.6 * e, 0x9c7445, 6, .15 * e); for (let i = 0; i < 8; i++) { const a = i * .785, c = Math.cos(a), s = Math.sin(a), h = y + 4.6 * e, q = i % 2 ? 0x4aa53c : 0x3a9136; g.quad([x + s * .3, h, z - c * .3], [x + c * 1.4 * e + s * .35, h + .4 * e, z + s * 1.4 * e - c * .35], [x + c * 2.4 * e, h - .7 * e, z + s * 2.4 * e], [x - s * .3, h + .05, z + c * .3], q); g.quad([x - s * .3, h + .05, z + c * .3], [x + c * 2.4 * e, h - .7 * e, z + s * 2.4 * e], [x + c * 1.4 * e + s * .35, h + .4 * e, z + s * 1.4 * e - c * .35], [x + s * .3, h, z - c * .3], q) } return }
  g.cil(x, y, z, .24 * e, 1.7 * e, 0x7d5230, 6, .17 * e);
  g.bola(x, y + 2.6 * e, z, 1.35 * e, v); g.bola(x + .8 * e, y + 2.2 * e, z + .3 * e, .9 * e, mist(v, .92)); g.bola(x - .7 * e, y + 2.3 * e, z - .35 * e, .95 * e, mist(v, 1.08));
  if (tipo === 2) for (let i = 0; i < 9; i++) { const a = rnd() * 6.28; g.bola(x + Math.cos(a) * 1.2 * e, y + (2.1 + rnd() * 1.4) * e, z + Math.sin(a) * 1.2 * e, .2, um([0xffd21f, 0xff6fae, 0xffd21f]), 5, 3) }
};
const varal = (g, x, z) => { for (const s of [-1.8, 1.8]) g.cx(x + s, 0, z, .1, 1.7, .1, 0x8b8b8b); g.cx(x, 1.62, z, 3.6, .03, .03, 0xffffff); for (let i = 0; i < 5; i++) { const k = um([0xe5483b, 0x3f7fe0, 0xffffff, 0xf2c230, 0x2fae6b, 0xff8ac0]); g.cx(x - 1.4 + i * .7, .95, z, .5, .66, .05, k) } };
export const carroPeca = (g, k, tipo = 0) => { // frente em +z
  const v = 0x2a3b4a; if (tipo === 2) { g.cx(0, .35, 0, 1.75, 1.55, 3.9, k); g.cx(0, 1.1, 1.93, 1.5, .62, .08, v); for (const s of [-.89, .89]) g.cx(s, 1.1, 1.1, .05, .55, 1, v); g.cx(0, .4, 1.98, 1.7, .2, .1, 0xdddddd) }
  else { g.cx(0, .32, 0, 1.75, .62, 3.9, k); g.cx(0, .94, -.25, 1.5, .55, 2.05, v); g.cx(0, 1.47, -.25, 1.42, .1, 1.75, k); g.cx(0, .3, 1.95, 1.7, .2, .14, 0xd9d9d9); g.cx(0, .3, -1.95, 1.7, .2, .14, 0xd9d9d9); if (tipo === 1) { g.cx(0, .94, -1.2, 1.76, .3, 1.5, k); g.cx(0, 1, -1.2, 1.5, .26, 1.3, 0x333333) } }
  for (const s of [-.6, .6]) { g.cx(s, .62, 1.97, .34, .2, .06, 0xfff6c9); g.cx(s, .62, -1.97, .34, .18, .06, 0xd8281e) }
  for (const x of [-.82, .82]) for (const z of [-1.2, 1.2]) { g.cx(x, 0, z, .24, .66, .66, 0x1c1c1c); g.cx(x * 1.13, .18, z, .06, .3, .3, 0xcfcfcf) }
};

const muro = (g, w, z, k) => { const v = 1.9; for (const s of [-1, 1]) { const L = (w - v) / 2; g.cx(s * (v / 2 + L / 2), 0, z, L, .85, .2, k, 0xffffff) } for (const s of [-1, 1]) g.cx(s * v / 2, 0, z, .3, 1.15, .3, 0xffffff) };
function casa(g, W, P, caixas) { // lote W x P, frente em +z
  const k = um(PAREDE), t = um(TELHA), w = 7 + rnd() * 1.2, d = 6.6, h = 3, z = -.6, tipo = rnd(), f = z + d / 2, b = z - d / 2, L = rnd() < .5 ? 1 : -1;
  g.chao(0, .13, 0, W - .1, P, 0x7cc35a); g.chao(0, .15, P / 2 - 1.3, 1.7, 3.2, 0xd8cfbd);
  muro(g, W - .3, P / 2 - .15, mist(k, .93));
  const alt = tipo > .8 ? 5.8 : h; g.cx(0, .12, z, w, alt, d, k); g.cx(0, .12, z, w + .08, .4, d + .08, mist(k, .78));
  g.y = .12; porta(g, L * 1.1, f + .03, um([MADEIRA, 0x2c6e9e, 0xb5392a, 0x2f7d4f])); janela(g, -L * 1.6, 1.05, f + .03, 1.7);
  if (w > 7.6) janela(g, L * 2.9, 1.05, f + .03, .9);
  janela(g, -1.8, 1.05, b - .03, 1.3, 1.1, -1); janela(g, 1.8, 1.05, b - .03, 1.1, 1, -1);
  if (tipo > .8) { janela(g, -1.9, 3.8, f + .03, 1.5); g.cx(1.6, 2.95, f + .6, 3, .16, 1.3, 0xf4f0e6); for (let i = 0; i < 7; i++) g.cx(.2 + i * .47, 3.1, f + 1.2, .07, .75, .07, 0xffffff); g.cx(1.6, 3.85, f + 1.2, 3, .08, .1, 0xffffff); g.cx(1.6, 3.1, f + .05, 1.4, 1.95, .1, VIDRO); janela(g, 0, 3.8, b - .03, 1.6, 1.1, -1) }
  if (tipo < .22) { g.cx(0, h, z, w + .3, .55, d + .3, mist(k, .9), 0xcfc8b8); caixaDagua(g, -w / 4, h + .55, z - 1.2); if (rnd() < .6) { g.y = h + .67; varal(g, 1.2, z + .8); g.y = .12 } }
  else { g.telhado(0, alt, z, w, d, 1.7, t, k); if (rnd() < .4) { g.cx(w * .28, alt + .9, z - 1.3, .6, 1.3, .6, 0xb9674a); } }
  if (rnd() < .45) { g.cx(-L * 1.6, 2.5, f + .75, 2.8, .1, 1.5, um([0xe5483b, 0x2f86d6, 0xf2c230, 0x2fae6b])); }
  g.y = 0;
  for (let i = 0; i < 4; i++) { const x = (rnd() - .5) * (W - 2); if (Math.abs(x) > 1.4) { g.cil(x, .13, P / 2 - .9, .2, .3, 0xb5623b, 6, .26); g.bola(x, .62, P / 2 - .9, .3, um([0xff5d8f, 0xffd21f, 0xffffff, 0xff7b39, 0x4aa53c]), 6, 3) } }
  const r = rnd(); if (r < .3) varal(g, 0, b - 1.4); else if (r < .5) { g.cx(-1, .13, b - 1.5, 3.8, .12, 2, 0xe8e2d4); g.chao(-1, .27, b - 1.5, 3.3, 1.5, 0x37b6ea) } else if (r < .8) arvore(g, um([-2.8, 2.6]), b - 1.3, .72, um([0, 0, 2]));
  return [0, z, w, d]
}
function predio(g, W, P) {
  const n = 3 + Math.floor(rnd() * 2), k = um([0xf3e2c4, 0xd9e6f2, 0xf0c3a8, 0xcfe5d3, 0xffffff]), k2 = um([0x2f86d6, 0xd9562f, 0x2fae6b, 0x7b5bd0]), w = 8.6, d = 7.4, h = 2.9, f = d / 2 - .2;
  g.chao(0, .13, 0, W - .1, P, 0xcfc8b8); g.cx(0, .1, -.2, w, n * h + .4, d, k); g.y = .12;
  for (let i = 0; i < n; i++) { const y = i * h; g.cx(0, y + h - .1, -.2, w + .16, .22, d + .16, k2); if (i) for (const x of [-2.6, 2.6]) { g.cx(x, y + .25, f + .45, 2.9, .14, 1.1, 0xf6f2ea); g.cx(x, y + .35, f + .98, 2.9, .7, .07, k2); g.cx(x, y + .4, f + .02, 1.9, 1.95, .1, VIDRO); if (rnd() < .5) g.bola(x + 1, y + .75, f + .55, .35, 0x4aa53c, 6, 3) } if (i) janela(g, 0, y + 1.1, f + .03, .9, 1); for (const x of [-2.6, 0, 2.6]) janela(g, x, y + 1.1, -.2 - d / 2 - .03, 1.2, 1, -1) }
  g.cx(0, 0, f + .05, 2.6, 2.3, .12, VIDRO); g.cx(0, 2.35, f + .7, 3.6, .16, 1.5, k2); for (const x of [-3, 3]) { g.cx(x, 0, f + .7, 1.6, .5, .7, 0xa86a3c); g.bola(x, .75, f + .7, .5, 0x4aa53c, 6, 3) }
  g.cx(0, n * h + .3, -.2, w + .2, .5, d + .2, k, 0xbdb6a6); g.cx(-1.8, n * h + .5, -1.4, 3, 1.5, 2.6, mist(k, .92)); caixaDagua(g, 2.2, n * h + .6, -1); g.y = 0; return [0, -.2, w, d]
}
const letreiro = (txt, fundo, fg = '#fff') => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = fundo; x.fillRect(0, 0, 512, 96); x.strokeStyle = '#ffffffcc'; x.lineWidth = 6; x.strokeRect(7, 7, 498, 82); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 60; do { x.font = '900 ' + s + 'px system-ui,Arial,sans-serif'; s -= 2 } while (x.measureText(txt).width > 470); x.fillText(txt, 256, 51); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t }) };
export const LOJAS = [
  { n: 'Pizzaria do Zé', i: '🍕', k: 0xd8281e, m: [625, 640] }, { n: 'Padaria Pão Quente', i: '🥖', k: 0xe08a1e, m: [775, 520] }, { n: 'Farmácia', i: '💊', k: 0x1f9d55, m: [545, 590] }, { n: 'Mercado Bom Preço', i: '🛒', k: 0x2367c9, m: [705, 705] },
  { n: 'Açaí da Praça', i: '🍧', k: 0x7a34b5, m: [700, 625] }, { n: 'Floricultura', i: '💐', k: 0xe0498a, m: [880, 585] }, { n: 'Lanches da Cida', i: '🍔', k: 0xc2410c, m: [585, 500] }, { n: 'Papelaria', i: '🎁', k: 0x0e8a93, m: [455, 535] }];
function loja(g, W, P, L, cena, px, pz, r) {
  const w = 9.2, d = 8, h = 4, z = -.6, f = z + d / 2; g.chao(0, .13, 0, W - .1, P, 0xd9d2c4);
  g.cx(0, .1, z, w, h, d, 0xfff4de); g.cx(0, h, z, w + .3, .5, d + .3, L.k, 0xc9c2b4); g.cx(-2.3, h + .5, z - 1.5, 1.7, .8, 1.4, 0xdedede); caixaDagua(g, 2.4, h + .5, z - 1.6);
  g.y = .12; g.cx(-1.7, .35, f + .04, 4.6, 2, .1, 0xffffff); g.cx(-1.7, .5, f + .1, 4.3, 1.7, .1, VIDRO); for (let i = 0; i < 6; i++) g.cx(-3.4 + i * .68, .5, f + .17, .42, .35 + rnd() * .5, .06, um([0xffd21f, 0xe5483b, 0x2fae6b, 0xff8ac0, 0xffffff])); g.cx(2.3, 0, f + .04, 1.9, 2.4, .12, 0xffffff); g.cx(2.3, .05, f + .1, 1.6, 2.2, .1, 0x5fb9de);
  for (let i = 0; i < 10; i++) { const x = -w / 2 + (i + .5) * w / 10, k = i % 2 ? 0xffffff : L.k; g.quad([x - w / 20, 2.62, f + 1.5], [x + w / 20, 2.62, f + 1.5], [x + w / 20, 3.05, f], [x - w / 20, 3.05, f], k); g.cx(x, 2.4, f + 1.5, w / 10, .24, .05, k) }
  for (const x of [-3.4, -.6]) { g.cil(x, 0, f + 2.6, .1, .75, 0x777777, 5); g.cil(x, .75, f + 2.6, .55, .07, 0xffffff, 8); for (const s of [-.85, .85]) g.cx(x + s, 0, f + 2.6, .4, .45, .4, L.k) }
  g.y = 0; const m = new T.Mesh(new T.PlaneGeometry(w * .94, 1.55), letreiro(L.n, '#' + L.k.toString(16).padStart(6, '0'))); const G = new T.Group(); G.position.set(px, 0, pz); G.rotation.y = r; cena.add(G); m.position.set(0, 4.1, f + .45); m.rotation.x = -.35; G.add(m); const v = new T.Mesh(new T.BoxGeometry(w * .96, 1.6, .12), new T.MeshLambertMaterial({ color: 0xffffff })); v.position.set(0, 4.08, f + .36); v.rotation.x = -.35; G.add(v);
  return [0, z, w, d]
}


const placasRua = {};
const placaRua = n => placasRua[n] ??= (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 80; const x = c.getContext('2d'); x.fillStyle = '#1546a0'; x.fillRect(0, 0, 512, 80); x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(6, 6, 500, 68); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 46; do { x.font = '800 ' + s + 'px system-ui,Arial,sans-serif'; s -= 2 } while (x.measureText(n).width > 480); x.fillText(n, 256, 43); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }) })();

export function cidade(cena) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true }), caixas = [], lotes = [], postes = [], ocup = [], areas = [];
  const cel = {}, em = (x, z) => cel[Math.floor(x / 64) + ',' + Math.floor(z / 64)] ??= new Obra();
  const caixa = (g, r) => { const p = g.pt([r[0], 0, r[1]]); caixas.push({ x: p[0], z: p[2], c: g.co, s: g.si, w: r[2] / 2, d: r[3] / 2 }) };
  const cantos = o => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [o.x + a * o.w * o.c + b * o.d * o.s, o.z - a * o.w * o.s + b * o.d * o.c]);
  const bate = (a, b) => { if (Math.hypot(a.x - b.x, a.z - b.z) > Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) return false; const A = cantos(a), B = cantos(b); for (const o of [a, b]) for (const e of [[o.c, -o.s], [o.s, o.c]]) { const pr = q => q.map(p => p[0] * e[0] + p[1] * e[1]), u = pr(A), v = pr(B); if (Math.max(...u) <= Math.min(...v) + .05 || Math.max(...v) <= Math.min(...u) + .05) return false } return true };
  const longeRua = (o, m) => { const c = cantos(o); for (let i = 0; i < 4; i++) for (let t = 0; t < 1; t += .2) { const p = c[i], q = c[(i + 1) % 4]; if (perto(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)[0] < m) return false } return perto(o.x, o.z)[0] > m };
  const agua = (x, z) => { let m = 1e9; for (let i = 1; i < corrego.length; i++) { const a = corrego[i - 1], b = corrego[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)) } return m };
  const fita = (g, a, b, w, y, k) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * w / 2, nz = (b[0] - a[0]) / d * w / 2; g.quad([a[0] + nx, y, a[1] + nz], [b[0] + nx, y, b[1] + nz], [b[0] - nx, y, b[1] - nz], [a[0] - nx, y, a[1] - nz], k) };
  const disco = (g, x, z, r, y, k) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, b = (i + 1) / 14 * 6.2832; g.tri([x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], k) } };
  // ruas
  for (const e of arestas) { const a = nos[e.a], b = nos[e.b], g = em((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); fita(g, a, b, RUA + 2 * CAL, .05, 0xdcd5c7); fita(g, a, b, RUA + .5, .07, 0xf2eee4); fita(g, a, b, RUA, .09, 0x5c6168);
    const at = (t, l = 0) => [a[0] + e.dx * t - e.dz * l, a[1] + e.dz * t + e.dx * l]; for (let t = 9; t < e.d - 9; t += 3.6) fita(g, at(t), at(Math.min(t + 1.8, e.d - 8.5)), .2, .105, 0xffd84a);
    for (let t = 7; t < e.d - 6; t += 1.6) for (const s of [-1, 1]) fita(g, at(t, s * (RUA / 2 + .3)), at(t, s * (RUA / 2 + CAL - .1)), .05, .055, 0xc2bbad);
    for (const [t, n] of [[6.3, e.a], [e.d - 6.3, e.b]]) if (nos[n][2].length > 2 && e.d > 20) for (let k = -3; k <= 3; k++) fita(g, at(t - .95, k * 1.2), at(t + .95, k * 1.2), .62, .11, 0xffffff) }
  for (const v of nos) { const g = em(v[0], v[1]); disco(g, v[0], v[1], RUA / 2 + CAL, .05, 0xdcd5c7); disco(g, v[0], v[1], RUA / 2 + .25, .07, 0xf2eee4); disco(g, v[0], v[1], RUA / 2, .0905, 0x5c6168) }
  // lugares de verdade: praça da matriz, parque, campo, hospital, escola, posto
  const area = (f, x, z, w, d, ...r) => { const [X, Z] = PT(x, z), o = { x: X, z: Z, c: 1, s: 0, w: w / 2, d: d / 2 }; areas.push(o); ocup.push(o); f(em(X, Z), X, Z, w, d, ...r) };
  area(praca, 784, 603, 46, 23, caixa, cena); area(parque, 340, 497, 92, 50); area(campo, 372, 806, 56, 36); area(predioGrande, 459, 671, 27, 20, caixa, cena, 'HOSPITAL', 0xffffff, 0xd8281e); area(predioGrande, 534, 752, 28, 22, caixa, cena, 'ESCOLA', 0xffd36b, 0x2367c9); area(posto, 660, 453, 30, 26, caixa, cena);
  // lotes dos dois lados de cada rua, com a frente virada para ela
  const W = 10.3, D = 13.2, L = []; for (const e of arestas) for (const s of [-1, 1]) { const fx = e.dz * s, fz = -e.dx * s, a = nos[e.a], n = Math.floor((e.d - 13.5) / W), so = (e.d - n * W) / 2; for (let i = 0; i < n; i++) { const t = so + (i + .5) * W, of = RUA / 2 + CAL + D / 2 + .05, px = a[0] + e.dx * t, pz = a[1] + e.dz * t; L.push({ x: px - fx * of, z: pz - fz * of, r: Math.atan2(fx, fz), fz, e, ex: px - fx * (RUA / 2 - .9), ez: pz - fz * (RUA / 2 - .9), o: { x: px - fx * of, z: pz - fz * of, c: fz, s: fx, w: W / 2 - .02, d: D / 2 - .02 } }) } }
  L.sort((a, b) => b.fz - a.fz); const bons = []; for (const l of L) if (agua(l.x, l.z) > 13 && longeRua(l.o, RUA / 2 + CAL - .15) && !ocup.some(o => bate(o, l.o))) { ocup.push(l.o); bons.push(l) }
  for (const o of LOJAS) { const [X, Z] = PT(...o.m); const l = bons.filter(l => l.fz > .85 && !l.loja).sort((a, b) => Math.hypot(a.x - X, a.z - Z) - Math.hypot(b.x - X, b.z - Z))[0]; l.loja = o; o.x = l.ex; o.z = l.ez; o.rua = l.e.n }
  let num = 0; for (const l of bons) { const g = em(l.x, l.z); g.vai(l.x, l.z, l.r); let r; if (l.loja) r = loja(g, W, D, l.loja, cena, l.x, l.z, l.r); else { if (l.fz > .85 && rnd() < .2 && longeRua({ ...l.o, x: l.x, z: l.z - 9 }, 8)) r = predio(g, W, D); else r = casa(g, W, D); lotes.push({ x: l.ex, z: l.ez, rua: l.e.n, num: 20 + (num++ * 37) % 880 }) } caixa(g, r); g.vai(0, 0) }
  // árvores, postes, bancos, lixeiras e placas com o nome das ruas
  for (const e of arestas) for (const s of [-1, 1]) { const a = nos[e.a], X = (t, l) => [a[0] + e.dx * t - e.dz * l, a[1] + e.dz * t + e.dx * l], l = s * (RUA / 2 + .75); for (let t = 11; t < e.d - 10; t += 7 + rnd() * 6) { const [x, z] = X(t, l), g = em(x, z); if (LOJAS.some(o => Math.hypot(o.x - x, o.z - z) < 7) || perto(x, z, q => q !== e)[0] < 7) continue; const r = rnd(); if (r < .5) { g.chao(x, .06, z, 1, 1, 0x7a5533); arvore(g, x, z, .74 + rnd() * .2, um([0, 0, 2, 1]), .06) } else if (r < .62) g.cil(x, .06, z, .28, .75, 0x2f8f57, 7, .34, 0x1d5d38); else if (r < .85) { const y = 6; g.vai(x, z, Math.atan2(e.dz * s, -e.dx * s)); g.cil(0, .06, 0, .13, y, 0x9aa0a6, 6, .09); g.cx(0, y - .05, .9, .12, .1, 1.9, 0x9aa0a6); g.cx(0, y - .18, 1.7, .4, .14, .8, 0xfff2b0); g.vai(0, 0); postes.push([x, y, z]) } } }
  for (const v of nos) { const E = v[2].slice().sort((a, b) => Math.abs(b.dx) - Math.abs(a.dx)); const n1 = E[0].n, o = E.find(e => e.n !== n1); const x = v[0] + 6.1, z = v[1] - 6.1, g = em(x, z); if (perto(x, z)[0] < 5) continue; g.cil(x, .05, z, .07, 3.6, 0xb8bec4, 6); const f = (n, y, r) => { const m = new T.Mesh(new T.PlaneGeometry(3.5, .55), placaRua(n)); m.position.set(x, y, z + .1); m.rotation.set(-.35, r, 0, 'YXZ'); cena.add(m) }; f(n1, 3.45, 0); if (o) f(o.n, 2.8, 0) }
  // chão, córrego e canavial em volta
  const b = new Obra(); b.chao(0, -.05, 0, 900, 800, 0x7dbd56); for (let i = 1; i < corrego.length; i++) { const p = corrego[i - 1], q = corrego[i]; fita(b, p, q, 11, -.02, 0xb98a55); fita(b, p, q, 7.5, .01, 0x37a9e0); disco(b, q[0], q[1], 5.5, -.02, 0xb98a55); disco(b, q[0], q[1], 3.75, .01, 0x37a9e0) } const mb = b.malha(mat); mb.castShadow = false; cena.add(mb);
  const pe = new Obra(); for (let i = 0; i < 3; i++) { const a = i * 2.1, x = Math.cos(a) * .3, z = Math.sin(a) * .3, h = 2 + i * .25; pe.cil(x, 0, z, .07, h, 0xa3bf45, 4); for (const q of [0, 2.1, 4.2]) { const c = Math.cos(a + q), s = Math.sin(a + q), A = [x, h - .3, z], B = [x + c * .65 - s * .09, h + .5, z + s * .65 + c * .09], C = [x + c * 1.3, h - .15, z + s * 1.3]; pe.tri(A, B, C, 0x74c23f); pe.tri(A, C, B, 0x5cab33) } }
  const pg = pe.malha(mat).geometry, grp = {}; for (let x = -290; x < 290; x += 2.1) for (let z = -260; z < 240; z += 2) { const X = x + rnd() * .7, Z = z + rnd() * .6; let cruz = 0; for (const k of [0, 1.57, 3.14, 4.71]) { const c = Math.cos(k), s = Math.sin(k); if (!nos.some(v => { const u = v[0] - X, w = v[1] - Z; return u * c + w * s > 2 && Math.abs(-u * s + w * c) < 55 })) cruz++ } if (!cruz) continue; const d = perto(X, Z)[0]; if (d < 22 || d > 46 || agua(X, Z) < 7 || areas.some(o => Math.abs(o.x - X) < o.w + 3 && Math.abs(o.z - Z) < o.d + 3)) continue; (grp[Math.floor(X / 50) + ',' + Math.floor(Z / 50)] ??= []).push([X, Z]) }
  const M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0); for (const k in grp) { const p = grp[k], m = new T.InstancedMesh(pg, mat, p.length); p.forEach((v, i) => m.setMatrixAt(i, M.compose(new T.Vector3(v[0], 0, v[1]), Q.setFromAxisAngle(Y, rnd() * 6), new T.Vector3(1, .85 + rnd() * .35, 1)))); m.computeBoundingSphere(); cena.add(m) }
  // árvores nos quintais e no miolo das quadras
  for (let i = 0; i < 900; i++) { const x = (rnd() - .5) * 560, z = (rnd() - .5) * 440, d = perto(x, z)[0]; if (d < 9 || d > 24 || agua(x, z) < 6) continue; const o = { x, z, c: 1, s: 0, w: 1.3, d: 1.3 }; if (ocup.some(q => bate(q, o))) continue; ocup.push(o); arvore(em(x, z), x, z, 1 + rnd() * .35, um([0, 0, 0, 2, 1])) }
  for (const k in cel) cena.add(cel[k].malha(mat));
  return { caixas, lotes, postes, mat, areas }
}
const placaGrande = (cena, txt, cor, x, y, z, w, h = 1.6, rx = -.3) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), letreiro(txt, cor)); m.position.set(x, y, z); m.rotation.x = rx; cena.add(m) };
function banco(g, x, z, r = 0) { g.vai(x, z, r); g.cx(0, .13, 0, 1.9, .42, .5, MADEIRA); g.cx(0, .5, -.26, 1.9, .5, .09, MADEIRA); g.vai(0, 0) }
function praca(g, x, z, w, d, caixa, cena) { // igreja matriz de um lado, fonte do outro
  g.chao(x, .12, z, w, d, 0x74c052); g.chao(x, .13, z + 7, w, 3, 0xe6d3b0); g.chao(x - 11, .131, z, 3, d, 0xe6d3b0); g.chao(x + 11, .131, z + 6, 5, 12, 0xe6d3b0);
  g.vai(x + 11, z - 4); g.cx(0, .1, -.5, 10, 6.4, 11, 0xfff6e2); g.telhado(0, 6.4, -.5, 10, 11, 3.2, 0xc4452a, 0xfff6e2); for (const s of [-3.4, 3.4]) { g.cx(s, .1, 5.5, 2.8, 9.6, 2.6, 0xffffff); g.cx(s, 6.6, 6.83, 1.1, 1.7, .1, 0x2f86d6); g.cx(s, 9.7, 5.5, 3.1, .3, 2.9, 0xe8dcc0); g.cil(s, 10, 5.5, 2, 2.8, 0xc4452a, 4, .02); g.cx(s, 12.6, 5.5, .14, 1.4, .14, 0xf2c230); g.cx(s, 13.3, 5.5, .75, .14, .14, 0xf2c230) }
  g.cx(0, .1, 5.2, 4.2, 7.6, .5, 0xfff6e2); g.cx(0, .1, 5.5, 2.1, 3.3, .1, 0x7a4423); g.cil(0, 5.2, 5.5, .02, .02, 0x2f86d6, 3); g.cx(0, 4.6, 5.5, 1.5, 1.5, .1, 0x5fb9de); g.cx(0, .1, 7, 9.6, .3, 1.6, 0xd8cfbd); g.cx(0, .1, 7.9, 9.6, .16, 1, 0xe5dece); caixa(g, [0, 1, 10, 13.2]); g.vai(0, 0);
  const F = x - 11, H = z - 1; g.cil(F, .1, H, 3, .6, 0xd9d2c4, 16, 3, 0x37b6ea); g.cil(F, .7, H, .35, 1.1, 0xe9e2d2, 8); g.cil(F, 1.7, H, .5, .25, 0xe9e2d2, 10, 1.3, 0x8fd8f5); caixa(g, [F, H, 4.2, 4.2]); for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283; g.bola(F + Math.cos(a) * 3.8, .3, H + Math.sin(a) * 3.8, .25, [0xff5d8f, 0xffd21f, 0xffffff][k % 3], 5, 3) }
  for (const [a, b, t] of [[-20.5, -9, 1], [-20, 1, 2], [-17, 9.6, 1], [-15.5, -8, 0], [-4, -9, 2], [-2.5, 2, 1], [3.5, 9.8, 1], [19.5, 9.8, 1], [20, -2, 0], [-6, 10, 2], [20, -9, 2]]) arvore(g, x + a, z + b, 1, t); banco(g, F - 5.4, H + 1, Math.PI / 2); banco(g, F + 5.4, H + 1, -Math.PI / 2); banco(g, x - 3, z + 4.7); banco(g, x + 4, z + 4.7)
}
function campo(g, x, z, w, d) {
  for (let k = 0; k < 8; k++) g.chao(x - w / 2 + (k + .5) * w / 8, .13, z, w / 8, d, k % 2 ? 0x55b04a : 0x64bf55); const L = 0xffffff, a = w - 3, b = d - 3;
  for (const s of [-1, 1]) { g.chao(x, .15, z + s * b / 2, a, .18, L); g.chao(x + s * a / 2, .15, z, .18, b, L); g.chao(x + s * (a / 2 - 3.5), .15, z, .18, 10, L); g.chao(x + s * (a / 2 - 1.75), .15, z - 5, 3.5, .18, L); g.chao(x + s * (a / 2 - 1.75), .15, z + 5, 3.5, .18, L); const X = x + s * a / 2; for (const q of [-2.4, 2.4]) g.cx(X, .13, z + q, .14, 2.1, .14, L); g.cx(X, 2.15, z, .14, .14, 4.9, L); for (let k = -4; k <= 4; k++) g.cx(X + s * .7, .13, z + k * .55, .04, 1.9, .04, 0xdddddd) }
  g.chao(x, .15, z, .18, b, L); for (let k = 0; k < 20; k++) { const t = k / 20 * 6.283; g.vai(x + Math.cos(t) * 3, z + Math.sin(t) * 3, -t); g.chao(0, .15, 0, .16, 1, L) } g.vai(0, 0); g.bola(x + 4, .45, z + 2, .32, 0xffffff, 8, 5)
}
function parque(g, x, z, w, d) { // Parque Bela Fonte
  g.chao(x, .1, z, w, d, 0x6cbb4d); for (const [a, b, c, e] of [[0, d / 2 - 4, w - 6, 2], [0, -d / 2 + 4, w - 6, 2], [-w / 2 + 4, 0, 2, d - 8], [w / 2 - 4, 0, 2, d - 8], [-16, 0, 2, d - 8]]) g.chao(x + a, .11, z + b, c, e, 0xe6d3b0);
  for (const [a, b, r] of [[8, -2, 11], [20, 1, 9.5], [13, 5, 8]]) g.cil(x + a, .05, z + b, r, .07, 0xe8dcb8, 20); for (const [a, b, r] of [[8, -2, 10], [20, 1, 8.5], [13, 5, 7]]) g.cil(x + a, .06, z + b, r, .1, 0x37b6ea, 20);
  for (const [a, b] of [[6, -4], [9, 1], [18, 3], [21, -3]]) { g.bola(x + a, .35, z + b, .38, 0xffffff, 6, 3, .7); g.bola(x + a + .3, .72, z + b, .18, 0xffffff, 5, 3); g.cx(x + a + .5, .66, z + b, .16, .07, .1, 0xff8a1e) }
  const q = x - 32, r = z + 4; g.chao(q, .115, r, 17, 13, 0xf0d9a0); g.cx(q - 4, .1, r, 1.8, 1.9, 1.8, 0x2f86d6, 0xffd21f); g.quad([q - 3.1, 2, r + .7], [q + 1, .2, r + .7], [q + 1, .2, r - .7], [q - 3.1, 2, r - .7], 0xe5483b); g.telhado(q - 4, 3.2, r, 2, 2, .9, 0xe5483b, 0xffd21f); for (const a of [-.8, .8]) for (const b of [-.8, .8]) g.cx(q - 4 + a, 1.9, r + b, .12, 1.4, .12, 0xffffff);
  for (const s of [3, 7]) g.cx(q + s, .1, r - 3, .15, 2.6, .15, 0xe5483b); g.cx(q + 5, 2.65, r - 3, 4.2, .15, .15, 0xe5483b); for (const s of [4, 6]) { g.cx(q + s, .75, r - 3, .7, .08, .45, 0x2fae6b); g.cx(q + s, .8, r - 3, .05, 1.85, .05, 0x888888) } g.cil(q + 5, .1, r + 3, .2, .7, 0x888888, 6); g.vai(q + 5, r + 3, .5); g.cx(0, .75, 0, 4.4, .14, .5, 0xffd21f); g.vai(0, 0);
  for (let k = 0; k < 46; k++) { const a = (rnd() - .5) * (w - 3), b = (rnd() - .5) * (d - 3); if (a > -6 && a < 33 && b > -16 && b < 16) continue; if (a < -22 && a > -42 && b > -4 && b < 12) continue; if (Math.abs(Math.abs(b) - d / 2 + 4) < 2 || Math.abs(Math.abs(a) - w / 2 + 4) < 2 || Math.abs(a + 16) < 2) continue; arvore(g, x + a, z + b, 1 + rnd() * .4, um([0, 0, 2, 1])) }
  for (const a of [-26, -8, 4, 16, 28]) { banco(g, x + a, z + d / 2 - 6); banco(g, x + a, z - d / 2 + 6) }
}
function posto(g, x, z, w, d, caixa, cena) {
  g.chao(x, .13, z, w, d, 0x9aa0a6); g.cx(x, .12, z - 8, 14, 3.6, 7, 0xffffff); g.cx(x, 3.7, z - 8, 14.4, .6, 7.4, 0x2c8a4b, 0xc9c2b4); caixa(g, [x, z - 8, 14, 7]); g.y = .12; for (const a of [-4.5, 0, 4.5]) g.cx(x + a, .3, z - 4.45, 3, 2.2, .1, VIDRO); g.y = 0;
  g.cx(x, 4.6, z + 3, 17, .8, 7, 0xf2c230, 0xfff4c9); g.cx(x, 4.75, z + 6.55, 17.1, .4, .1, 0x2c8a4b); for (const a of [-6, 6]) { g.cx(x + a, .12, z + 3, .5, 4.6, .5, 0xdddddd); caixa(g, [x + a, z + 3, 1.6, 2.4]); g.cx(x + a, .12, z + 3, 1.4, .25, 3, 0xd9d2c4); for (const s of [-.8, .8]) { g.cx(x + a, .35, z + 3 + s, .8, 1.5, .6, 0xe5483b); g.cx(x + a, 1.2, z + 3 + s + .32, .55, .4, .05, 0xffffff) } }
  placaGrande(cena, 'POSTO SERRANA', '#2c8a4b', x, 5.05, z + 6.7, 9, 1.3); for (const a of [-13, 13]) arvore(g, x + a, z - 10, 1, 1)
}
function predioGrande(g, x, z, w, d, caixa, cena, nome, k, k2) {
  g.chao(x, .13, z, w, d, 0x7cc35a); g.chao(x, .15, z + 7.5, 5, 11, 0xe6d3b0); g.cx(x, .12, z - 5, 25, 6.4, 9, k); g.cx(x, 6.4, z - 5, 25.6, .5, 9.6, k2, 0xc9c2b4); caixa(g, [x, z - 5, 25, 9]); g.y = .12;
  for (let i = 0; i < 2; i++) for (let j = -4; j <= 4; j++) if (i || Math.abs(j) > 0) janela(g, x + j * 2.7, 1 + i * 3, z - .47, 1.6, 1.3); g.cx(x, 0, z - .45, 3, 2.7, .12, VIDRO); g.cx(x, 2.8, z + .5, 5, .2, 2.2, k2); for (const s of [-2.2, 2.2]) g.cx(x + s, 0, z + 1.4, .22, 2.8, .22, 0xffffff); g.cx(x, 3.05, z - 5 + 4.54, 25.1, .16, .1, k2); caixaDagua(g, x + 8, 6.9, z - 6); caixaDagua(g, x + 10, 6.9, z - 6); g.y = 0;
  placaGrande(cena, nome, '#' + k2.toString(16).padStart(6, '0'), x, 7.3, z - .3, 10, 1.7);
  g.cil(x - 7, .1, z + 5, .09, 6, 0xdddddd, 6); g.cx(x - 6.2, 4.9, z + 5, 1.6, 1.1, .06, 0x1f9d4a); g.cx(x - 6.2, 5.2, z + 5.02, .8, .5, .06, 0xffd21f); g.bola(x - 6.2, 5.45, z + 5.05, .18, 0x2367c9, 6, 4);
  if (nome === 'ESCOLA') { g.chao(x + 8.5, .15, z + 7, 11, 8, 0xd9703f); g.chao(x + 8.5, .17, z + 7, .14, 8, 0xffffff); for (const s of [-1, 1]) { g.cil(x + 8.5 + s * 5, .13, z + 7, .1, 3, 0x777777, 6); g.cx(x + 8.5 + s * 4.8, 2.7, z + 7, .1, 1, 1.6, 0xffffff) } } else { g.chao(x + 9, .15, z + 7, 9, 7, 0x8a9096); g.vai(x + 9, z + 7, .3); g.y = .13; carroPeca(g, 0xffffff, 2); g.cx(0, 1.9, .3, 1, .2, .4, 0xd8281e); g.cx(.9, 1, -.6, .05, .5, .16, 0xd8281e); g.cx(.9, 1.17, -.6, .05, .16, .5, 0xd8281e); g.vai(0, 0) }
  for (const [a, b, t] of [[-12.5, 4, 2], [-12.5, 10, 0], [-4, 10.5, 1], [3.6, 10.8, 1]]) arvore(g, x + a, z + b, 1, t)
}
