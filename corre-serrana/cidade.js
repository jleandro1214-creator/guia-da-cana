// Cidade do Corre Serrana: tudo é desenhado por código, em blocos de cor.
import * as T from './three.min.js';

import { P as PT, RUA, CAL, nos, arestas, corrego, perto, vizinhas, PARQUE, LAGO, PISTA, TRILHAS, dentroDe } from './mapa.js';
let semente = 11;
export const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const um = a => a[Math.floor(rnd() * a.length)];
const cor = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255].map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
const mist = (h, f) => { const m = c => Math.max(0, Math.min(255, Math.round(c * f))); return m(h >> 16 & 255) << 16 | m(h >> 8 & 255) << 8 | m(h & 255) };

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
const cacheL = {};
const letreiro = (txt, fundo, fg = '#fff', H = 96) => cacheL[txt + fundo + H] ??= (() => { const c = document.createElement('canvas'); c.width = 512; c.height = H; const x = c.getContext('2d'); x.fillStyle = fundo; x.fillRect(0, 0, 512, H); x.strokeStyle = '#ffffffcc'; x.lineWidth = 6; x.strokeRect(7, 7, 498, H - 14); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 60; do { x.font = '900 ' + s + 'px system-ui,Arial,sans-serif'; s -= 2 } while (x.measureText(txt).width > 470); x.fillText(txt, 256, H / 2 + 3); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t }) })();
const BRANCO = new T.MeshLambertMaterial({ color: 0xffffff });
const hex = k => '#' + k.toString(16).padStart(6, '0');
const placa = (S, txt, k, x, y, z, w, h = 1.6, rx = -.3, fg) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), letreiro(txt, hex(k), fg)); m.position.set(x, y, z); m.rotation.x = rx; S.add(m); const v = new T.Mesh(new T.BoxGeometry(w + .2, h + .1, .12), BRANCO); v.position.set(x, y - .02, z - .09); v.rotation.x = rx; S.add(v) };
// ---------- comércio onde se retira pedido. real: está no mapa de Serrana; os outros são de mentirinha
export const LOJAS = [
  { n: 'Açaí da Praça', i: '🍧', k: 0x7a34b5, m: [2222, 1345] },
  { n: 'Padaria do Osmar', i: '🥖', k: 0xe08a1e, m: [2406, 1356], real: 1 }, { n: 'Panificadora Empório Amália', i: '🥐', k: 0xb4622a, m: [1909, 1191], real: 1 }, { n: 'Panificadora Central', i: '🍞', k: 0xd97706, m: [2650, 1960], real: 1 }, { n: 'Lojas Americanas', i: '🎁', k: 0xd6001c, m: [2246, 1319], real: 1 }, { n: 'Correios', i: '📦', k: 0x0a4da2, m: [2157, 1091], real: 1, fg: '#ffdd00' },
  { n: 'Pizzaria do Zé', i: '🍕', k: 0xd8281e, m: [2320, 1180] }, { n: 'Farmácia da Vila', i: '💊', k: 0x1f9d55, m: [1470, 960] }, { n: 'Mercado Bom Preço', i: '🛒', k: 0x2367c9, m: [2090, 1230] }, { n: 'Floricultura', i: '💐', k: 0xe0498a, m: [2040, 1420] }, { n: 'Lanches da Cida', i: '🍔', k: 0xc2410c, m: [1720, 1080] }, { n: 'Papelaria Estrela', i: '✏️', k: 0x0e8a93, m: [1510, 1290] },
  { n: 'Sorveteria Gelada', i: '🍦', k: 0xe85fa8, m: [1050, 900] }, { n: 'Pastel do Paço', i: '🥟', k: 0xb45309, m: [1330, 560] }, { n: 'Hortifruti das Rosas', i: '🥬', k: 0x2f8f3c, m: [1960, 440] }, { n: 'Espetinho do Zito', i: '🍢', k: 0x9f1f1f, m: [2560, 1010] }, { n: 'Marmitaria da Neide', i: '🍱', k: 0xc2571a, m: [1540, 330] }, { n: 'Bazar da Lurdes', i: '🧸', k: 0x6d4bd0, m: [990, 640] }, { n: 'Cantinho do Café', i: '☕', k: 0x7a4a24, m: [1330, 1500] }];
// ---------- lugares de verdade (nome e posição do OpenStreetMap; a fachada é inventada)
export const LUGARES = [
  { n: 'Prefeitura de Serrana', i: '🏛️', t: 'pub', p: 'PREFEITURA', m: [1367, 643], k: 0xfdf6e3, c: 0x1c6b45, e: 'col', a: 2 },
  { n: 'Fórum de Serrana', i: '⚖️', t: 'pub', p: 'FÓRUM', m: [1467, 621], k: 0xe9e4da, c: 0x5b4636, e: 'col', a: 2 },
  { n: 'Câmara Municipal', i: '🏛️', t: 'pub', p: 'CÂMARA MUNICIPAL', m: [1608, 560], k: 0xf3ead2, c: 0x2367c9, e: 'band', a: 1 },
  { n: 'Hospital Estadual', i: '🏥', t: 'pub', p: 'HOSPITAL ESTADUAL', m: [2247, 954], k: 0xffffff, c: 0xd8281e, e: 'amb', a: 2 },
  { n: 'Santa Casa', i: '🏥', t: 'pub', p: 'SANTA CASA', m: [2289, 1025], k: 0xfff3dc, c: 0x1f8a70, e: 'amb', a: 1, w: 20 },
  { n: 'UPA', i: '🚑', t: 'pub', p: 'UPA 24H', m: [1735, 585], k: 0xffffff, c: 0x1f7fc9, e: 'amb', a: 1, w: 24 },
  { n: 'Escola Dep. José Costa', i: '🏫', t: 'pub', p: 'E.E. DEP. JOSÉ COSTA', m: [2490, 1075], k: 0xffd36b, c: 0x2367c9, e: 'quadra', a: 2 },
  { n: 'Escola Dalzira', i: '🏫', t: 'pub', p: 'ESCOLA DALZIRA', m: [2379, 1062], k: 0xffe0b8, c: 0xd9562f, e: 'quadra', a: 1 },
  { n: 'Escola Maria Celina', i: '🏫', t: 'pub', p: 'ESCOLA MARIA CELINA', m: [1632, 913], k: 0xcfe8ff, c: 0x2367c9, e: 'quadra', a: 1 },
  { n: 'Escola Dom Pedro I', i: '🏫', t: 'pub', p: 'ESCOLA DOM PEDRO I', m: [2470, 1633], k: 0xd8f0c8, c: 0x2c8a4b, e: 'quadra', a: 1 },
  { n: 'Escola Paulo Betarello', i: '🏫', t: 'pub', p: 'ESCOLA PAULO BETARELLO', m: [1040, 1307], k: 0xffe0b8, c: 0x8a3fb5, e: 'quadra', a: 1 },
  { n: 'Escola Edésio Monteiro', i: '🏫', t: 'loj', m: [1025, 655], k: 0xc2410c },
  { n: 'Rodoviária', i: '🚌', t: 'rod', m: [2553, 1712] },
  { n: 'Estádio Luiz Antônio de Mattos', i: '⚽', t: 'est', m: [902, 430] },
  { n: 'Praça N. S. Aparecida', i: '⛪', t: 'pca', p: 'N. S. APARECIDA', m: [1906, 1228], igr: 1 }, { n: 'Praça dos Velhinhos', i: '🌳', t: 'pca', p: 'CAPELA DE FÁTIMA', m: [1532, 1146], igr: 1 }, { n: 'Praça Sagrado Coração', i: '⛪', t: 'pca', p: 'SAGRADO CORAÇÃO', m: [1080, 1046], igr: 1 }, { n: 'Praça do Cruzeiro', i: '✝️', t: 'cru', m: [1003, 990] }, { n: 'Praça dos Trabalhadores', i: '🌳', t: 'pca', m: [1402, 696] }, { n: 'Praça São Camilo', i: '⛪', t: 'pca', p: 'SÃO CAMILO', m: [2656, 936], igr: 1 },
  { n: 'Posto BR do Centro', i: '⛽', t: 'pos', p: 'POSTO BR', m: [1994, 1261], c: 0x1f8a4c }, { n: 'Posto BR do Boa Vista', i: '⛽', t: 'pos', p: 'POSTO BR', m: [1289, 720], c: 0x1f8a4c }, { n: 'Posto Iguatemi', i: '⛽', t: 'pos', p: 'POSTO IGUATEMI', m: [1281, 1151], c: 0x2367c9 },
  { n: 'Igreja Presbiteriana', i: '⛪', t: 'cap', p: 'PRESBITERIANA', m: [1844, 1059] },
  { n: 'Delegacia', i: '🚓', t: 'pub', p: 'POLÍCIA CIVIL', m: [1902, 1385], k: 0xdedede, c: 0x2b3440, e: 'pol', a: 1, w: 18 }, { n: 'Guarda Civil', i: '🚓', t: 'pub', p: 'GUARDA CIVIL', m: [1200, 683], k: 0xd5e4f7, c: 0x1d3f8a, e: 'pol', a: 1, w: 18 },
  { n: 'Posto de Saúde Dr. Sidionir', i: '🩺', t: 'pub', p: 'POSTO DE SAÚDE', m: [1526, 294], k: 0xffffff, c: 0x2f9d6a, a: 1, w: 18 }, { n: 'Posto de Saúde Dário Rodrigues', i: '🩺', t: 'pub', p: 'POSTO DE SAÚDE', m: [2617, 1791], k: 0xffffff, c: 0x2f9d6a, a: 1, w: 18 },
  { n: 'Fundação Cultural', i: '🎭', t: 'loj', m: [2262, 1380], k: 0x8a3fb5 }, { n: 'Banco do Brasil', i: '🏦', t: 'loj', m: [2160, 1271], k: 0x1d4fa3, fg: '#ffe14d' }, { n: 'Bradesco', i: '🏦', t: 'loj', m: [2245, 1263], k: 0xcc092f }, { n: 'Santander', i: '🏦', t: 'loj', m: [2270, 1272], k: 0xe01a1a }, { n: 'Caixa', i: '🏦', t: 'loj', m: [1429, 724], k: 0x1c60ab }, { n: 'Sicoob', i: '🏦', t: 'loj', m: [1593, 1183], k: 0x0b5e63 },
  { n: 'Igreja Matriz', i: '⛪', t: 'fixo' }, { n: 'Parque Bela Fonte', i: '🦆', t: 'fixo' }, { n: 'Chafariz da Rotatória', i: '⛲', t: 'fixo' }];

function loja(g, W, P, L, S) {
  const w = 9.2, d = 8, h = 4, z = -.6, f = z + d / 2; g.chao(0, .13, 0, W - .1, P, 0xd9d2c4);
  g.cx(0, .1, z, w, h, d, 0xfff4de); g.cx(0, h, z, w + .3, .5, d + .3, L.k, 0xc9c2b4); g.cx(-2.3, h + .5, z - 1.5, 1.7, .8, 1.4, 0xdedede); caixaDagua(g, 2.4, h + .5, z - 1.6);
  g.y = .12; g.cx(-1.7, .35, f + .04, 4.6, 2, .1, 0xffffff); g.cx(-1.7, .5, f + .1, 4.3, 1.7, .1, VIDRO); g.cx(2.3, 0, f + .04, 1.9, 2.4, .12, 0xffffff); g.cx(2.3, .05, f + .1, 1.6, 2.2, .1, 0x5fb9de);
  if (L.t) { g.cx(-3.2, 0, f + .5, .9, 1.7, .6, L.k); g.cx(-3.2, 1, f + .82, .6, .4, .05, 0xbfe6ff); for (const x of [-4, 4]) { g.cx(x, 0, f + 2, .8, .5, .8, 0xa86a3c); g.bola(x, .75, f + 2, .5, 0x4aa53c, 6, 3) } } else for (let i = 0; i < 6; i++) g.cx(-3.4 + i * .68, .5, f + .17, .42, .35 + rnd() * .5, .06, um([0xffd21f, 0xe5483b, 0x2fae6b, 0xff8ac0, 0xffffff]));
  for (let i = 0; i < 10; i++) { const x = -w / 2 + (i + .5) * w / 10, k = i % 2 ? 0xffffff : L.k; g.quad([x - w / 20, 2.62, f + 1.5], [x + w / 20, 2.62, f + 1.5], [x + w / 20, 3.05, f], [x - w / 20, 3.05, f], k); g.cx(x, 2.4, f + 1.5, w / 10, .24, .05, k) }
  if (!L.t) for (const x of [-3.4, -.6]) { g.cil(x, 0, f + 2.6, .1, .75, 0x777777, 5); g.cil(x, .75, f + 2.6, .55, .07, 0xffffff, 8); for (const s of [-.85, .85]) g.cx(x + s, 0, f + 2.6, .4, .45, .4, L.k) }
  g.y = 0; placa(S, L.n, L.k, 0, 4.1, f + .45, w * .96, 1.6, -.35, L.fg); return [0, z, w, d]
}
const banco = (g, x, z, r = 0) => g.sob(x, z, r, () => { g.cx(0, .13, 0, 1.9, .42, .5, MADEIRA); g.cx(0, .5, -.26, 1.9, .5, .09, MADEIRA) });
const canteiro = (g, x, z, r, n) => { for (let k = 0; k < n; k++) { const a = k / n * 6.283; g.bola(x + Math.cos(a) * r, .3, z + Math.sin(a) * r, .26, [0xff5d8f, 0xffd21f, 0xffffff][k % 3], 5, 3) } };
const fonte = (g, x, z, e = 1) => { g.cil(x, .1, z, 3 * e, .6, 0xd9d2c4, 16, 3 * e, 0x37b6ea); g.cil(x, .7, z, .35 * e, 1.1 * e, 0xe9e2d2, 8); g.cil(x, .6 + 1.1 * e, z, .5 * e, .25, 0xe9e2d2, 10, 1.3 * e, 0x8fd8f5); if (e > 1.2) for (let k = 0; k < 8; k++) { const a = k * .785, c = Math.cos(a), s = Math.sin(a), R = 1.9 * e; g.quad([x + c * .3, 1 + 1.4 * e, z + s * .3], [x + c * R * .6 - s * .18, 1.4 + 1.5 * e, z + s * R * .6 + c * .18], [x + c * R, .7, z + s * R], [x + c * R * .6 + s * .18, 1.4 + 1.5 * e, z + s * R * .6 - c * .18], 0xc8f0ff); g.quad([x + c * R * .6 + s * .18, 1.4 + 1.5 * e, z + s * R * .6 - c * .18], [x + c * R, .7, z + s * R], [x + c * R * .6 - s * .18, 1.4 + 1.5 * e, z + s * R * .6 + c * .18], [x + c * .3, 1 + 1.4 * e, z + s * .3], 0xc8f0ff) } };
const cruz = (g, x, y, z, e = 1, k = 0xf2c230) => { g.cx(x, y, z, .16 * e, 1.5 * e, .16 * e, k); g.cx(x, y + .85 * e, z, .85 * e, .16 * e, .16 * e, k) };
function matriz(g, S, cx) { // igreja de um lado, fonte do outro, como na praça de verdade
  const w = 50, d = 25; g.chao(0, .12, 0, w, d, 0x74c052); g.chao(0, .13, 8, w, 3, 0xe6d3b0); g.chao(-12, .131, 0, 3, d, 0xe6d3b0); g.chao(12, .131, 6, 5, 13, 0xe6d3b0);
  g.sob(12, -4, 0, () => { g.cx(0, .1, -.5, 10, 6.4, 11, 0xfff6e2); g.telhado(0, 6.4, -.5, 10, 11, 3.2, 0xc4452a, 0xfff6e2); for (const s of [-3.4, 3.4]) { g.cx(s, .1, 5.5, 2.8, 9.6, 2.6, 0xffffff); g.cx(s, 6.6, 6.83, 1.1, 1.7, .1, 0x2f86d6); g.cx(s, 9.7, 5.5, 3.1, .3, 2.9, 0xe8dcc0); g.cil(s, 10, 5.5, 2, 2.8, 0xc4452a, 4, .02); cruz(g, s, 12.6, 5.5) }
    g.cx(0, .1, 5.2, 4.2, 7.6, .5, 0xfff6e2); g.cx(0, .1, 5.5, 2.1, 3.3, .1, 0x7a4423); g.cx(0, 4.6, 5.5, 1.5, 1.5, .1, 0x5fb9de); g.cx(0, .1, 7, 9.6, .3, 1.6, 0xd8cfbd); g.cx(0, .1, 7.9, 9.6, .16, 1, 0xe5dece); cx([0, 1, 10, 13.2]) });
  placa(S, 'IGREJA MATRIZ', 0x7a4423, 12, 3.95, 1.75, 4, .7, 0); fonte(g, -12, -1); cx([-12, -1, 4.2, 4.2]); canteiro(g, -12, -1, 3.8, 28);
  g.sob(-1, -4.5, 0, () => { g.cil(0, .12, 0, 2.6, .6, 0xe9e2d2, 8); for (let k = 0; k < 8; k++) { const a = (k + .5) * .785; g.cx(Math.cos(a) * 2.2, .7, Math.sin(a) * 2.2, .16, 2.5, .16, 0xffffff) } g.cil(0, 3.2, 0, 2.9, 1.3, 0x2c8a4b, 8, .1); cx([0, 0, 4.4, 4.4]) });
  for (const [a, b, t] of [[-22.5, -10, 1], [-22, 1, 2], [-18, 10.8, 1], [-17, -9, 0], [-6, -10, 2], [3.5, 10.8, 1], [21.5, 10.8, 1], [22, -2, 0], [-6, 10.8, 2], [22, -10, 2], [4, -10, 0]]) arvore(g, a, b, 1, t);
  banco(g, -17.5, 0, Math.PI / 2); banco(g, -6.8, 0, -Math.PI / 2); banco(g, -3, 5.6); banco(g, 4, 5.6); banco(g, -20, 5.6)
}
function capela(g, S, cx, L, x, z) { g.sob(x, z, 0, () => { g.cx(0, .1, 0, 7, 4.8, 8, 0xfff6e2); g.telhado(0, 4.8, 0, 7, 8, 2.4, 0xc4452a, 0xfff6e2); g.cx(0, .1, 4.6, 2.6, 8, 2.2, 0xffffff); g.cx(0, 5.8, 5.73, 1, 1.4, .08, 0x2f86d6); g.cx(0, 8.1, 4.6, 2.9, .25, 2.5, 0xe8dcc0); g.cil(0, 8.3, 4.6, 1.8, 2.3, 0xc4452a, 4, .02); cruz(g, 0, 10.4, 4.6, .8); g.cx(0, .1, 5.75, 1.5, 2.6, .1, 0x7a4423); for (const s of [-2.4, 2.4]) { g.cx(s, 1.4, 4.05, 1, 1.9, .1, 0xffffff); g.cx(s, 1.5, 4.1, .8, 1.7, .1, 0x5fb9de) } cx([0, .8, 7, 9.8]) }); placa(S, L.p, 0x7a4423, x, 3.7, z + 5.85, 4.6, .8, -.1) }
function pracinha(g, S, cx, L) {
  g.chao(0, .12, 0, 27.8, 17.8, 0x74c052); g.chao(0, .13, 5.6, 27.8, 2.4, 0xe6d3b0); g.chao(-4, .131, 0, 2.4, 17.8, 0xe6d3b0);
  if (L.igr) { capela(g, S, cx, L, 6.5, -3.2); g.chao(6.5, .132, 4, 2.4, 4, 0xe6d3b0) } else if (L.i === '✝️') { g.cil(6, .1, -2, 2.6, .5, 0xd9d2c4, 10); g.cil(6, .6, -2, 1.6, .5, 0xe9e2d2, 10); cruz(g, 6, 1.1, -2, 3.6, 0x8a5228); cx([6, -2, 3.6, 3.6]); canteiro(g, 6, -2, 3.4, 20) } else { fonte(g, 6, -2, .8); cx([6, -2, 3.6, 3.6]); canteiro(g, 6, -2, 3.2, 20) }
  for (const [a, b, t] of [[-12, -7, 0], [-11.5, 1, 2], [-8, -6, 1], [-12, 7.8, 1], [0, 7.9, 2], [0, -7, 0], [12.5, 7.8, 1], [12.8, -7, 2]]) arvore(g, a, b, .95, t); banco(g, -7.5, 3.4); banco(g, -1, 3.4); banco(g, -8.5, 7.6, Math.PI); if (!L.igr) placa(S, L.n.toUpperCase(), 0x2c7a3f, -8, 1.5, 7.9, 5, .8, -.15)
}
function estadio(g, S, cx) {
  const w = 56, d = 34, L = 0xffffff, a = w - 3, b = d - 3; for (let k = 0; k < 8; k++) g.chao(-w / 2 + (k + .5) * w / 8, .13, 2, w / 8, d, k % 2 ? 0x55b04a : 0x64bf55);
  for (const s of [-1, 1]) { g.chao(0, .15, 2 + s * b / 2, a, .18, L); g.chao(s * a / 2, .15, 2, .18, b, L); g.chao(s * (a / 2 - 3.5), .15, 2, .18, 10, L); g.chao(s * (a / 2 - 1.75), .15, -3, 3.5, .18, L); g.chao(s * (a / 2 - 1.75), .15, 7, 3.5, .18, L); const X = s * a / 2; for (const q of [-2.4, 2.4]) g.cx(X, .13, 2 + q, .14, 2.1, .14, L); g.cx(X, 2.15, 2, .14, .14, 4.9, L); for (let k = -4; k <= 4; k++) g.cx(X + s * .7, .13, 2 + k * .55, .04, 1.9, .04, 0xdddddd) }
  g.chao(0, .15, 2, .18, b, L); for (let k = 0; k < 20; k++) { const t = k / 20 * 6.283; g.sob(Math.cos(t) * 3, 2 + Math.sin(t) * 3, -t, () => g.chao(0, .15, 0, .16, 1, L)) } g.bola(4, .45, 4, .32, 0xffffff, 8, 5);
  for (let k = 0; k < 5; k++) { g.cx(0, .12, -16.3 - k * .95, 40, .6 + k * .55, .95, [0xffffff, 0x2f86d6][k % 2]) } g.cx(0, 6.2, -18.6, 42, .25, 6, 0x2c8a4b); for (const x of [-20, -10, 0, 10, 20]) g.cx(x, .1, -21, .3, 6.1, .3, 0xdddddd); cx([0, -18.3, 40, 5]); for (let k = 0; k < 40; k++) { const f = Math.floor(rnd() * 5); g.cx(-19 + rnd() * 38, .7 + f * .55, -16.3 - f * .95, .45, .8, .4, um([0xe5483b, 0xffd21f, 0x2fae6b, 0xffffff, 0x7b4bd0])) }
  for (const s of [-1, 1]) { g.cil(s * 26.5, .1, -15.5, .2, 11, 0x9aa0a6, 6, .14); g.cx(s * 26.5, 11, -15.3, 2.6, 1.4, .4, 0xfff6c9) } placa(S, 'ESTÁDIO MUNICIPAL', 0x2c8a4b, 0, 7.4, -15.5, 13, 1.8)
}
function posto(g, S, cx, L) {
  g.chao(0, .13, 0, 27.8, 21.8, 0x9aa0a6); g.cx(0, .12, -6.6, 14, 3.6, 6, 0xffffff); g.cx(0, 3.7, -6.6, 14.4, .6, 6.4, L.c, 0xc9c2b4); cx([0, -6.6, 14, 6]); g.y = .12; for (const a of [-4.5, 0, 4.5]) g.cx(a, .3, -3.55, 3, 2.2, .1, VIDRO); g.y = 0;
  g.cx(0, 4.6, 3, 17, .8, 7, 0xf2c230, 0xfff4c9); g.cx(0, 4.75, 6.55, 17.1, .4, .1, L.c); for (const a of [-6, 6]) { g.cx(a, .12, 3, .5, 4.6, .5, 0xdddddd); cx([a, 3, 1.6, 2.4]); g.cx(a, .12, 3, 1.4, .25, 3, 0xd9d2c4); for (const s of [-.8, .8]) { g.cx(a, .35, 3 + s, .8, 1.5, .6, 0xe5483b); g.cx(a, 1.2, 3 + s + .32, .55, .4, .05, 0xffffff) } }
  g.sob(-1.5, 3.2, Math.PI / 2, () => { g.y = .13; carroPeca(g, um([0xe5483b, 0x3f7fe0, 0xf4f4f4]), 1); cx([0, 0, 1.8, 4]) }); g.y = 0; placa(S, L.p, L.c, 0, 5.05, 6.75, 10, 1.4); for (const a of [-12, 12]) arvore(g, a, -8, 1, 1)
}
const onibus = (g, k) => { g.cx(0, .4, 0, 2.3, 2.3, 8, k); g.cx(0, 1.35, 0, 2.34, .85, 7, 0x2a3b4a); g.cx(0, 1.3, 4.02, 2, 1, .06, 0x2a3b4a); g.cx(0, .5, 4.03, 2.1, .25, .08, 0xffffff); g.cx(0, 2.72, -.5, 1.6, .2, 3, 0xeeeeee); for (const x of [-1.1, 1.1]) for (const z of [-2.6, 2.6]) g.cx(x, 0, z, .3, .9, .9, 0x1c1c1c) };
function rodoviaria(g, S, cx) {
  g.chao(0, .13, 0, 33.8, 21.8, 0x8f959b); g.cx(0, .12, -7.5, 28, 4, 5, 0xfff4de); g.cx(0, 4.1, -7.5, 28.5, .5, 5.5, 0x2367c9, 0xc9c2b4); cx([0, -7.5, 28, 5]); g.y = .12; for (let j = -4; j <= 4; j++) g.cx(j * 2.9, .3, -4.95, 2.2, 2.3, .1, j % 3 ? VIDRO : 0xffd21f); g.y = 0;
  g.cx(0, 5, .5, 32, .35, 8.5, 0xf4f0e6); g.cx(0, 5, 4.8, 32.2, .6, .2, 0x2367c9); for (const x of [-15, -5, 5, 15]) { g.cil(x, .1, 3.6, .25, 5, 0xdddddd, 7); cx([x, 3.6, .8, .8]) }
  for (const [x, k] of [[-10, 0xe5483b], [0, 0xf4f4f4], [10, 0x2fae6b]]) g.sob(x, 1, .16, () => { g.y = .13; onibus(g, k); cx([0, 0, 2.4, 8]) }); g.y = 0; placa(S, 'TERMINAL RODOVIÁRIO', 0x2367c9, 0, 5.6, 5.1, 14, 1.8); for (const s of [-1, 1]) arvore(g, s * 15.5, 8.5, 1, 1)
}
function publico(g, S, cx, L) {
  const W = L.w || 28, w = W - 3, h = L.a * 3.1 + .4, k = L.k, k2 = L.c; g.chao(0, .13, 0, W - .2, 19.8, 0x7cc35a); g.chao(0, .15, 5, 5, 9.8, 0xe6d3b0); g.cx(0, .12, -5, w, h, 9, k); g.cx(0, h, -5, w + .6, .5, 9.6, k2, 0xc9c2b4); cx([0, -5, w, 9]); g.y = .12;
  const n = Math.floor((w - 2) / 5.4); for (let i = 0; i < L.a; i++) for (let j = -n; j <= n; j++) if (i || Math.abs(j) > 0) janela(g, j * 2.7, 1 + i * 3, -.47, 1.6, 1.3); g.cx(0, 0, -.45, 3, 2.5, .12, VIDRO); g.cx(0, 2.65, .5, 5, .2, 2.2, k2); for (const s of [-2.2, 2.2]) g.cx(s, 0, 1.4, .22, 2.65, .22, 0xffffff); caixaDagua(g, w / 2 - 2, h + .4, -6.5);
  if (L.e === 'col') { for (let j = -4; j <= 4; j++) if (Math.abs(j) > 1) g.cil(j * w / 9.4, 0, .9, .32, h - .2, 0xffffff, 8); g.cx(0, h - .1, .2, w + .8, .5, 2.4, 0xffffff) }
  g.y = 0; placa(S, L.p, k2, 0, h + 1.35, -.2, Math.min(w - 3, 13), 1.7);
  const bd = (x, a, b) => { g.cil(x, .1, 4.5, .09, 6, 0xdddddd, 6); g.cx(x + .8, 4.9, 4.5, 1.6, 1.1, .06, a); if (b) { g.cx(x + .8, 5.2, 4.52, .8, .5, .06, 0xffd21f); g.bola(x + .8, 5.45, 4.55, .18, 0x2367c9, 6, 4) } }; bd(-W / 4 - 1, 0x1f9d4a, 1); if (L.e === 'col' || L.e === 'band') { bd(-W / 4 - 3.4, 0xffffff); bd(-W / 4 + 1.4, 0x1d63b5) }
  const q = W / 2 - 5.6; if (L.e === 'quadra') { g.chao(q, .15, 5, 10, 8, 0xd9703f); g.chao(q, .17, 5, .14, 8, 0xffffff); for (const s of [-1, 1]) { g.cil(q + s * 4.6, .13, 5, .1, 3, 0x777777, 6); g.cx(q + s * 4.4, 2.7, 5, .1, 1, 1.6, 0xffffff) } } else if (L.e === 'amb' || L.e === 'pol') { g.chao(q + .6, .15, 4.5, 8, 7, 0x8a9096); g.sob(q + .6, 4.5, .3, () => { g.y = .13; if (L.e === 'amb') { carroPeca(g, 0xffffff, 2); g.cx(0, 1.9, .3, 1, .2, .4, 0xd8281e); for (const s of [-.9, .9]) { g.cx(s, 1, -.6, .05, .5, .16, 0xd8281e); g.cx(s, 1.17, -.6, .05, .16, .5, 0xd8281e) } } else { carroPeca(g, 0x2b3440, 0); g.cx(0, .94, .3, 1.78, .3, .9, 0xffffff); g.cx(-.35, 1.57, -.2, .6, .2, .35, 0xe5231b); g.cx(.35, 1.57, -.2, .6, .2, .35, 0x2f6fe0) } cx([0, 0, 1.8, 4]) }); g.y = 0 } else { fonte(g, q + 1, 4.8, .7); cx([q + 1, 4.8, 3.2, 3.2]) }
  for (const [a, t] of [[-W / 2 + 1.4, 2], [-3.8, 1], [3.8, 1]]) arvore(g, a, 8.6, .9, t)
}
// ---------- Parque Bela Fonte: contorno, lago e pista são os do mapa
const fita = (g, a, b, w, y, k) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w / 2, nz = (b[0] - a[0]) / d * w / 2; g.quad([a[0] + nx, y, a[1] + nz], [b[0] + nx, y, b[1] + nz], [b[0] - nx, y, b[1] - nz], [a[0] - nx, y, a[1] - nz], k) };
const disco = (g, x, z, r, y, k, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; g.tri([x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], k) } };
const poli = (g, p, y, k) => { const v = p.map(q => new T.Vector2(q[0], q[1])); for (const t of T.ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = t.map(i => [p[i][0], y, p[i][1]]); (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0 ? g.tri(a, c, b, k) : g.tri(a, b, c, k) } };
const distL = (p, x, z, fecha) => { let m = [1e9]; for (let i = fecha ? 0 : 1; i < p.length; i++) { const a = p[(i || p.length) - 1], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), X = a[0] + dx * t, Z = a[1] + dz * t, d = Math.hypot(X - x, Z - z); if (d < m[0]) m = [d, X, Z] } return m };
export const foraDoLago = (x, z, r) => { if (Math.hypot(x - CL[0], z - CL[1]) > 45) return null; const d = distL(LAGO, x, z, 1), dn = dentroDe(LAGO, x, z); if (!dn && d[0] > r) return null; const nx = (dn ? d[1] - x : x - d[1]) / (d[0] || 1), nz = (dn ? d[2] - z : z - d[2]) / (d[0] || 1); return [d[1] + nx * r, d[2] + nz * r, nx, nz] };
const CL = [0, 1].map(i => LAGO.reduce((s, p) => s + p[i], 0) / LAGO.length);
const noParque = (x, z, f) => dentroDe(PARQUE, x, z) && distL(PARQUE, x, z, 1)[0] > f;
export const patos = Array.from({ length: 7 }, (_, i) => ({ a: i * .9, r: 6 + i % 3 * 2.6 }));
const parque = job => {
  const [X, Z] = CL; job(X, Z, 0, g => { g.vai(0, 0); poli(g, PARQUE, .035, 0x62b548); for (const l of [PISTA, ...TRILHAS]) for (let i = 1; i < l.length; i++) { fita(g, l[i - 1], l[i], 3, .075, 0xe6cf9f); disco(g, l[i][0], l[i][1], 1.5, .076, 0xe6cf9f, 10) }
    const m = LAGO.map(p => { const d = Math.hypot(p[0] - X, p[1] - Z); return [X + (p[0] - X) * (d + 1.3) / d, Z + (p[1] - Z) * (d + 1.3) / d] }); poli(g, m, .09, 0xd8c79a); poli(g, LAGO, .11, 0x2fa8e0); poli(g, LAGO.map(p => [X + (p[0] - X) * .72, Z + (p[1] - Z) * .72]), .12, 0x49bdf0);
    for (let i = 0; i < LAGO.length; i++) { const p = LAGO[i], q = LAGO[(i + 1) % LAGO.length]; for (const t of [.1, .6]) g.bola(p[0] + (q[0] - p[0]) * t, .1, p[1] + (q[1] - p[1]) * t, .4 + rnd() * .35, um([0x9b9a94, 0x84837d, 0xb4b2a9]), 5, 3, .7) } });
  // cachoeirinha de pedra na ponta do lago
  const c = LAGO[9], e = Math.atan2(X - c[0], Z - c[1]); job(c[0], c[1], e, g => { for (let i = 0; i < 4; i++) { g.cx(0, .1, -1.2 - i * 1.3, 6.4 - i * .5, .7 + i * .75, 1.4, i % 2 ? 0x8d8b84 : 0x9f9d95); g.cx(0, .16 + i * .75, -1.2 - i * 1.3 + .1, 2.6, .7, 1.42, 0x9fe2fb) } for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.bola(s * (2 + rnd() * 1.6), .3 + i * .55, -i * 1.2, .8 + rnd() * .5, um([0x84837d, 0xa3a199]), 6, 4, .8); g.bola(0, .15, .3, 1.5, 0xe8faff, 8, 4, .2) }, [0, -2.6, 6.6, 5]);
  const b = PT(2058, 795); job(b[0], b[1], .15, g => { g.chao(0, .08, 0, 17, 13, 0xf0d9a0); g.cx(-4, .1, 0, 1.8, 1.9, 1.8, 0x2f86d6, 0xffd21f); g.quad([-3.1, 2, .7], [1, .2, .7], [1, .2, -.7], [-3.1, 2, -.7], 0xe5483b); g.telhado(-4, 3.2, 0, 2, 2, .9, 0xe5483b, 0xffd21f); for (const a of [-.8, .8]) for (const d of [-.8, .8]) g.cx(-4 + a, 1.9, d, .12, 1.4, .12, 0xffffff); for (const s of [3, 7]) g.cx(s, .1, -3, .15, 2.6, .15, 0xe5483b); g.cx(5, 2.65, -3, 4.2, .15, .15, 0xe5483b); for (const s of [4, 6]) { g.cx(s, .75, -3, .7, .08, .45, 0x2fae6b); g.cx(s, .8, -3, .05, 1.85, .05, 0x888888) } g.cil(5, .1, 3, .2, .7, 0x888888, 6); g.sob(5, 3, .5, () => g.cx(0, .75, 0, 4.4, .14, .5, 0xffd21f)) }, [-4, 0, 2, 2]);
  const ac = PT(2030, 815); job(ac[0], ac[1], 0, g => { g.chao(0, .08, 0, 10, 6, 0xc9ccd1); for (const [x, k] of [[-3.4, 0xffd21f], [0, 0x2f86d6], [3.4, 0xffd21f]]) { g.cx(x - .7, .1, 0, .14, 1.9, .14, k); g.cx(x + .7, .1, 0, .14, 1.9, .14, k); g.cx(x, 1.9, 0, 1.6, .14, .14, k); g.cx(x, .5, .5, 1, .1, .6, 0x333333); g.cx(x, .1, .5, .12, .5, .12, k) } });
  for (const [m, r] of [[[2163, 773], 0], [[2061, 962], 1.45]]) { const p = PT(...m); job(p[0], p[1], r, (g, S) => { for (const s of [-1, 1]) { g.cx(s * 4.4, .05, 0, 1.1, 5, 1.1, 0xb9713f); g.cx(s * 4.4, 5, 0, 1.4, .3, 1.4, 0xffffff) } g.cx(0, 4.5, 0, 9.6, .4, .8, 0x6b4423); if (!r) placa(S, 'PARQUE BELA FONTE', 0x1f7a3d, 0, 5.7, .2, 9.4, 1.6, -.2); else { placa(S, 'PARQUE BELA FONTE', 0x1f7a3d, 0, 5.7, .2, 9.4, 1.6, 0) } }) }
  // árvores, bancos e lixeiras
  const x0 = Math.min(...PARQUE.map(p => p[0])), x1 = Math.max(...PARQUE.map(p => p[0])), z0 = Math.min(...PARQUE.map(p => p[1])), z1 = Math.max(...PARQUE.map(p => p[1])), po = []; semente = 77;
  for (let k = 0; k < 900 && po.length < 120; k++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (!noParque(x, z, 1.5) || dentroDe(LAGO, x, z) || distL(LAGO, x, z, 1)[0] < 3 || distL(PISTA, x, z)[0] < 3 || TRILHAS.some(t => distL(t, x, z)[0] < 3.2) || perto(x, z)[0] < 9 || Math.hypot(x - b[0], z - b[1]) < 11 || Math.hypot(x - ac[0], z - ac[1]) < 7 || po.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.4)) continue; po.push([x, z]); const t = um([0, 0, 0, 2, 1]), e = 1 + rnd() * .55; job(x, z, 0, g => arvore(g, 0, 0, e, t)) }
  for (let i = 1; i < PISTA.length; i += 2) { const p = PISTA[i], q = PISTA[(i + 1) % PISTA.length], s = Math.hypot(p[0] - X, p[1] - Z), k = (s + 2.4) / s, x = X + (p[0] - X) * k, z = Z + (p[1] - Z) * k; void q; job(x, z, Math.atan2(X - x, Z - z), g => { banco(g, 0, 0); g.cil(1.7, .06, 0, .28, .75, 0x2f8f57, 7, .34, 0x1d5d38); g.cil(-2, .06, 0, .1, 3.4, 0x3a3f45, 6, .07); g.bola(-2, 3.6, 0, .3, 0xfff2b0, 7, 4) }) }
};

const placasRua = {};
const placaRua = n => placasRua[n] ??= (() => { const c = document.createElement('canvas'); c.width = 384; c.height = 60; const x = c.getContext('2d'); x.fillStyle = '#1546a0'; x.fillRect(0, 0, 384, 60); x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(4, 4, 376, 52); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 35; do { x.font = '800 ' + s + 'px system-ui,Arial,sans-serif'; s -= 1.5 } while (x.measureText(n).width > 360); x.fillText(n, 192, 32); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }) })();
const PLACA = new T.PlaneGeometry(3.5, .55);

// ---------- a cidade: primeiro decide onde fica cada coisa; o desenho é feito por quadrados, só em volta do jogador
export function cidade(cena) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true }), lotes = [], areas = [], CEL = 64, cel = {}; let caixasAgora = null, ns = 1;
  const chave = (x, z) => Math.floor(x / CEL) + ',' + Math.floor(z / CEL), pega = (x, z) => cel[chave(x, z)] ??= { x: Math.floor(x / CEL) * CEL, z: Math.floor(z / CEL) * CEL, jobs: [], cx: [], ok: 0 };
  const job = (x, z, r, f, cxs) => pega(x, z).jobs.push({ x, z, r, f, cxs, s: 1 + (ns++ * 7919) % 2147483000 });
  const caixa = (g, r) => { const p = g.pt([r[0], 0, r[1]]); caixasAgora.push({ x: p[0], z: p[2], c: g.co, s: g.si, w: r[2] / 2, d: r[3] / 2 }) };
  const cantos = o => o.q ??= [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [o.x + a * o.w * o.c + b * o.d * o.s, o.z - a * o.w * o.s + b * o.d * o.c]);
  const bate = (a, b) => { if (Math.hypot(a.x - b.x, a.z - b.z) > Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) return false; const A = cantos(a), B = cantos(b); for (const o of [a, b]) for (const e of [[o.c, -o.s], [o.s, o.c]]) { const pr = q => q.map(p => p[0] * e[0] + p[1] * e[1]), u = pr(A), v = pr(B); if (Math.max(...u) <= Math.min(...v) + .05 || Math.max(...v) <= Math.min(...u) + .05) return false } return true };
  const oc = {}, OC = 40, ocupa = o => { const r = Math.hypot(o.w, o.d); for (let i = Math.floor((o.x - r) / OC); i <= Math.floor((o.x + r) / OC); i++) for (let j = Math.floor((o.z - r) / OC); j <= Math.floor((o.z + r) / OC); j++) (oc[i + ',' + j] ??= []).push(o) };
  const livre = o => { const r = Math.hypot(o.w, o.d); for (let i = Math.floor((o.x - r) / OC); i <= Math.floor((o.x + r) / OC); i++) for (let j = Math.floor((o.z - r) / OC); j <= Math.floor((o.z + r) / OC); j++) for (const q of oc[i + ',' + j] || []) if (bate(q, o)) return false; return true };
  const longeRua = (o, m) => { const c = cantos(o); for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], n = Math.max(3, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4)); for (let t = 0; t < n; t++) if (perto(p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n)[0] < m) return false } return perto(o.x, o.z)[0] > m };
  const agua = (x, z) => distL(corrego, x, z)[0], semParque = o => !cantos(o).some(p => dentroDe(PARQUE, p[0], p[1])) && !dentroDe(PARQUE, o.x, o.z);
  const lote = (e, s, t, W, D) => { const fx = e.dz * s, fz = -e.dx * s, a = nos[e.a], of = RUA / 2 + CAL + D / 2 + .05, px = a[0] + e.dx * t, pz = a[1] + e.dz * t, x = px - fx * of, z = pz - fz * of; return { x, z, r: Math.atan2(fx, fz), fz, e, ex: px - fx * (RUA / 2 - .9), ez: pz - fz * (RUA / 2 - .9), o: { x, z, c: fz, s: fx, w: W / 2 - .02, d: D / 2 - .02 } } };
  const serve = l => agua(l.x, l.z) > 7 + l.o.d && longeRua(l.o, RUA / 2 + CAL - .15) && livre(l.o) && semParque(l.o);
  const poe = (W, D, m, larga = 90) => { const [X, Z] = PT(...m), L = []; for (const e of arestas) { const a = nos[e.a], u = Math.max(0, Math.min(e.d, (X - a[0]) * e.dx + (Z - a[1]) * e.dz)); if (Math.hypot(a[0] + e.dx * u - X, a[1] + e.dz * u - Z) > larga) continue; for (const s of [-1, 1]) for (let t = 2; t < e.d; t += 2.5) { const l = lote(e, s, t, W, D); l.k = Math.hypot(l.x - X, l.z - Z) + (l.fz < -.3 ? 26 : l.fz < .3 ? 14 : 0); L.push(l) } } L.sort((a, b) => a.k - b.k); const l = L.find(serve); if (l) ocupa(l.o); return l };
  const beira = (x, z, L) => { const q = perto(x, z), d = q[0] || 1; L.x = q[3] + (x - q[3]) / d * (RUA / 2 - 1); L.z = q[4] + (z - q[4]) / d * (RUA / 2 - 1); L.rua = q[1].n };
  // lugares fixos: praça da matriz, rotatórias, parque
  const lug = n => LUGARES.find(l => l.n === n);
  { const [X, Z] = PT(2196, 1377), o = { x: X, z: Z, c: 1, s: 0, w: 25, d: 12.5 }; ocupa(o); areas.push({ ...o, v: 1 }); job(X, Z, 0, (g, S) => matriz(g, S, r => caixa(g, r))); beira(X + 12, Z + 14, lug('Igreja Matriz')) }
  { const [X, Z] = PT(1737, 471); ocupa({ x: X, z: Z, c: 1, s: 0, w: 15, d: 15 }); areas.push({ x: X, z: Z, w: 12, d: 12, v: 1 }); job(X, Z, 0, g => { disco(g, 0, 0, 15.6, .06, 0x74c052, 20); fonte(g, 0, 0, 2.2); caixa(g, [0, 0, 12, 12]); canteiro(g, 0, 0, 8.4, 40); for (let k = 0; k < 6; k++) arvore(g, Math.cos(k * 1.047) * 11.6, Math.sin(k * 1.047) * 11.6, 1, 1) }); beira(X, Z + 9, lug('Chafariz da Rotatória')) }
  { const [X, Z] = PT(1440, 518); ocupa({ x: X, z: Z, c: 1, s: 0, w: 24, d: 24 }); areas.push({ x: X, z: Z, w: 20, d: 20, v: 1 }); job(X, Z, 0, g => { disco(g, 0, 0, 25, .04, 0x74c052, 24); canteiro(g, 0, 0, 7, 34); arvore(g, 0, 0, 2, 2); for (let k = 0; k < 9; k++) arvore(g, Math.cos(k * .698) * 13, Math.sin(k * .698) * 13, 1.15, k % 3) }) }
  parque((x, z, r, f, c) => { job(x, z, r, c ? (g, S) => { f(g, S); caixa(g, c) } : f) }); beira(...PT(2172, 773), lug('Parque Bela Fonte'));
  // lugares e lojas: o ponto livre mais perto da posição do mapa
  const TIPO = { est: [58, 46, estadio], rod: [34, 22, rodoviaria], pca: [28, 18, pracinha], pos: [28, 22, posto], cap: [12, 16, (g, S, cx, L) => { g.chao(0, .13, 0, 11.9, 15.9, 0x7cc35a); g.chao(0, .15, 6, 2, 4, 0xe6d3b0); capela(g, S, cx, L, 0, -2.4) }], pub: [28, 20, publico], loj: [10.3, 13.2, (g, S, cx, L) => cx(loja(g, 10.3, 13.2, L, S))] };
  TIPO.cru = [11, 12, (g, S, cx) => { g.chao(0, .12, 0, 10.8, 11.8, 0x74c052); g.chao(0, .13, 3.5, 2.4, 4.8, 0xe6d3b0); g.cil(0, .1, -1, 2.4, .5, 0xd9d2c4, 10); g.cil(0, .6, -1, 1.5, .5, 0xe9e2d2, 10); cruz(g, 0, 1.1, -1, 3.2, 0x8a5228); cx([0, -1, 3.4, 3.4]); canteiro(g, 0, -1, 3.2, 20); banco(g, -3.6, 4); banco(g, 3.6, 4); arvore(g, -4, -4.5, .8, 1); arvore(g, 4, -4.5, .8, 1) }];
  const ord = ['est', 'rod', 'cru', 'pca', 'pub', 'pos', 'cap', 'loj'], erros = []; for (const t of ord) for (const L of LUGARES.filter(l => l.t === t)) { const [W, D, f] = TIPO[t], l = poe(L.w || W, D, L.m); if (!l) { erros.push(L.n); L.x = null; continue } L.x = l.ex; L.z = l.ez; L.rua = l.e.n; L.erro = l.k; if (t === 'pca' || t === 'est') areas.push({ x: l.x, z: l.z, w: W / 2 + 2, d: D / 2 + 2, v: 1 }); job(l.x, l.z, l.r, (g, S) => f(g, S, r => caixa(g, r), L)) }
  for (const L of LOJAS) { const l = poe(10.3, 13.2, L.m); if (!l) { erros.push(L.n); continue } L.x = l.ex; L.z = l.ez; L.rua = l.e.n; job(l.x, l.z, l.r, (g, S) => caixa(g, loja(g, 10.3, 13.2, L, S))) }
  for (const l of [LUGARES, LOJAS]) for (let i = l.length; i--;) if (l[i].x == null) l.splice(i, 1);
  // casas e prédios nos lotes que sobraram
  const W = 10.3, D = 13.2, L = []; for (const e of arestas) for (const s of [-1, 1]) { const m0 = nos[e.a][2].length > 2 ? 6.75 : .5, m1 = nos[e.b][2].length > 2 ? 6.75 : .5, n = Math.floor((e.d - m0 - m1) / W), so = m0 + (e.d - m0 - m1 - n * W) / 2; for (let i = 0; i < n; i++) L.push(lote(e, s, so + (i + .5) * W, W, D)) }
  L.sort((a, b) => b.fz - a.fz); let num = 0; semente = 11; for (const l of L) { if (!serve(l)) continue; ocupa(l.o); lotes.push({ x: l.ex, z: l.ez, rua: l.e.n, num: 20 + (num++ * 37) % 880 }); const pr = l.fz > .85 && rnd() < .17 && longeRua({ x: l.x, z: l.z - 9, c: l.o.c, s: l.o.s, w: l.o.w, d: l.o.d }, 8); job(l.x, l.z, l.r, g => caixa(g, (pr ? predio : casa)(g, W, D))) }
  // ruas, calçadas, faixas, árvores e postes
  for (const e of arestas) { const a = nos[e.a], b = nos[e.b]; job((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, (g, S, G) => { g.vai(0, 0); fita(g, a, b, RUA + 2 * CAL, .05, 0xdcd5c7); fita(g, a, b, RUA + .5, .07, 0xf2eee4); fita(g, a, b, RUA, .09, 0x5c6168);
    const at = (t, l = 0) => [a[0] + e.dx * t - e.dz * l, a[1] + e.dz * t + e.dx * l], ma = nos[e.a][2].length > 2 ? 9 : 1, mb = nos[e.b][2].length > 2 ? 9 : 1; for (let t = ma; t < e.d - mb; t += 3.6) fita(g, at(t), at(Math.min(t + 1.8, e.d - mb + .5)), .2, .105, 0xffd84a);
    for (let t = ma - 2 > 0 ? 7 : 1; t < e.d - (mb > 1 ? 6 : 1); t += 1.6) for (const s of [-1, 1]) fita(g, at(t, s * (RUA / 2 + .3)), at(t, s * (RUA / 2 + CAL - .1)), .05, .055, 0xc2bbad);
    for (const [t, n] of [[6.3, e.a], [e.d - 6.3, e.b]]) if (nos[n][2].length > 2 && e.d > 20) for (let k = -3; k <= 3; k++) fita(g, at(t - .95, k * 1.2), at(t + .95, k * 1.2), .62, .11, 0xffffff);
    for (const s of [-1, 1]) for (let t = ma > 1 ? 11 : 3; t < e.d - (mb > 1 ? 10 : 2); t += 7 + rnd() * 6) { const [x, z] = at(t, s * (RUA / 2 + .75)); if (LOJAS.some(o => Math.hypot(o.x - x, o.z - z) < 7) || LUGARES.some(o => Math.hypot(o.x - x, o.z - z) < 8) || perto(x, z, q => q !== e && q.a !== e.a && q.b !== e.b && q.a !== e.b && q.b !== e.a)[0] < 7 || perto(x, z, q => q !== e)[0] < 5) continue; const r = rnd(); if (r < .5) { g.chao(x, .06, z, 1, 1, 0x7a5533); arvore(g, x, z, .74 + rnd() * .2, um([0, 0, 2, 1]), .06) } else if (r < .62) g.cil(x, .06, z, .28, .75, 0x2f8f57, 7, .34, 0x1d5d38); else if (r < .85) { const y = 6; g.sob(x, z, Math.atan2(e.dz * s, -e.dx * s), () => { g.cil(0, .06, 0, .13, y, 0x9aa0a6, 6, .09); g.cx(0, y - .05, .9, .12, .1, 1.9, 0x9aa0a6); g.cx(0, y - .18, 1.7, .4, .14, .8, 0xfff2b0) }) } } }) }
  for (const v of nos) job(v[0], v[1], 0, (g, S) => { disco(g, 0, 0, RUA / 2 + CAL, .05, 0xdcd5c7); disco(g, 0, 0, RUA / 2 + .25, .07, 0xf2eee4); disco(g, 0, 0, RUA / 2, .0905, 0x5c6168); if (v[2].length < 3) return;
    const E = v[2].slice().sort((a, b) => Math.abs(b.dx) - Math.abs(a.dx)), n1 = E[0].n, o = E.find(e => e.n !== n1); let q; for (const c of [[6.1, -6.1], [-6.1, -6.1], [6.1, 6.1], [-6.1, 6.1], [7.4, 0], [-7.4, 0], [0, -7.4]]) if (perto(v[0] + c[0], v[1] + c[1])[0] > 5) { q = c; break } if (!q) return; g.cil(q[0], .05, q[1], .07, 3.6, 0xb8bec4, 6); const f = (n, y) => { const m = new T.Mesh(PLACA, placaRua(n)); m.position.set(q[0], y, q[1] + .1); m.rotation.x = -.35; S.add(m) }; f(n1, 3.45); if (o) f(o.n, 2.8) });
  // chão e córrego
  const xs = nos.map(n => n[0]), zs = nos.map(n => n[1]), B = [Math.min(...xs) - 70, Math.max(...xs) + 70, Math.min(...zs) - 70, Math.max(...zs) + 70], b = new Obra(); b.chao((B[0] + B[1]) / 2, -.05, (B[2] + B[3]) / 2, B[1] - B[0] + 200, B[3] - B[2] + 200, 0x7dbd56); for (let i = 1; i < corrego.length; i++) { const p = corrego[i - 1], q = corrego[i]; fita(b, p, q, 11, -.02, 0xb98a55); fita(b, p, q, 7.5, .01, 0x37a9e0); disco(b, q[0], q[1], 5.5, -.02, 0xb98a55); disco(b, q[0], q[1], 3.75, .01, 0x37a9e0) } const mb = b.malha(mat); mb.castShadow = false; cena.add(mb);
  // lado de fora da cidade (onde entra o canavial)
  const GF = 10, gw = Math.ceil((B[1] - B[0]) / GF), gh = Math.ceil((B[3] - B[2]) / GF), fora = new Uint8Array(gw * gh), fi = [0]; fora[0] = 1; while (fi.length) { const k = fi.pop(), i = k % gw, j = k / gw | 0; for (const [a, c] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (a < 0 || c < 0 || a >= gw || c >= gh || fora[c * gw + a]) continue; if (perto(B[0] + (a + .5) * GF, B[2] + (c + .5) * GF)[0] < 17) continue; fora[c * gw + a] = 1; fi.push(c * gw + a) } }
  const ehFora = (x, z) => fora[Math.floor((z - B[2]) / GF) * gw + Math.floor((x - B[0]) / GF)] === 1;
  const pe = new Obra(); for (let i = 0; i < 3; i++) { const a = i * 2.1, x = Math.cos(a) * .3, z = Math.sin(a) * .3, h = 2 + i * .25; pe.cil(x, 0, z, .07, h, 0xa3bf45, 4); for (const q of [0, 2.1, 4.2]) { const c = Math.cos(a + q), s = Math.sin(a + q), A = [x, h - .3, z], Bq = [x + c * .65 - s * .09, h + .5, z + s * .65 + c * .09], C = [x + c * 1.3, h - .15, z + s * 1.3]; pe.tri(A, Bq, C, 0x74c23f); pe.tri(A, C, Bq, 0x5cab33) } } const pg = pe.malha(mat).geometry, M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  for (let X = Math.floor(B[0] / CEL) * CEL; X < B[1]; X += CEL) for (let Z = Math.floor(B[2] / CEL) * CEL; Z < B[3]; Z += CEL) job(X + CEL / 2, Z + CEL / 2, 0, (g, S, G) => { g.vai(0, 0);
    const p = []; for (let x = X; x < X + CEL; x += 2.1) for (let z = Z; z < Z + CEL; z += 2) { const u = x + rnd() * .7, v = z + rnd() * .6; if (!ehFora(u, v)) continue; const d = perto(u, v)[0]; if (d < 22 || d > 46 || agua(u, v) < 7 || areas.some(o => Math.abs(o.x - u) < Math.max(o.w, o.d) + 3 && Math.abs(o.z - v) < Math.max(o.w, o.d) + 3)) continue; p.push([u, v]) }
    if (p.length) { const m = new T.InstancedMesh(pg, mat, p.length); p.forEach((v, i) => m.setMatrixAt(i, M.compose(new T.Vector3(v[0], 0, v[1]), Q.setFromAxisAngle(Y, rnd() * 6), new T.Vector3(1, .85 + rnd() * .35, 1)))); m.computeBoundingSphere(); G.add(m) }
    const pos = []; for (let i = 0; i < 26; i++) { const x = X + rnd() * CEL, z = Z + rnd() * CEL, d = perto(x, z)[0]; if (d < 9 || d > (ehFora(x, z) ? 21 : 70) || agua(x, z) < 6 || dentroDe(PARQUE, x, z)) continue; const o = { x, z, c: 1, s: 0, w: 1.3, d: 1.3 }; if (!livre(o) || pos.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.5)) continue; pos.push([x, z]); arvore(g, x, z, 1 + rnd() * .35, um([0, 0, 0, 2, 1])) } });
  // ---------- carrega e descarrega os quadrados
  const PERTO = 78, LONGE = 130, dist = (c, x, z) => Math.hypot(Math.max(c.x - x, 0, x - c.x - CEL), Math.max(c.z - z, 0, z - c.z - CEL)); let obra = null;
  const comecaCel = c => { c.ok = 1; c.cx = []; obra = { c, g: new Obra(), G: new T.Group(), i: 0 } };
  const passo = lim => { const o = obra, t0 = performance.now(); while (o.i < o.c.jobs.length) { const j = o.c.jobs[o.i++]; semente = j.s; for (let k = 0; k < 3; k++) rnd(); caixasAgora = o.c.cx; const S = new T.Group(); S.position.set(j.x, 0, j.z); S.rotation.y = j.r; o.g.vai(j.x, j.z, j.r); j.f(o.g, S, o.G); if (S.children.length) o.G.add(S); if (performance.now() - t0 > lim) return false } const m = o.g.malha(mat); o.G.add(m); o.G.updateMatrixWorld(true); cena.add(o.G); o.c.G = o.G; o.c.ok = 2; obra = null; return true };
  const solta = c => { cena.remove(c.G); c.G.traverse(m => { if (m.isInstancedMesh) m.dispose(); else if (m.isMesh && m.geometry !== PLACA && m.geometry !== pg) m.geometry.dispose() }); c.G = null; c.ok = 0; c.cx = [] };
  const todas = Object.values(cel); const atualiza = (x, z, ja) => { if (!ja && obra) { passo(4); return } if (ja && obra) passo(1e9); let m = null, d = 1e9; for (const c of todas) { const k = dist(c, x, z); if (c.ok === 2 && k > LONGE) solta(c); if (!c.ok && k < PERTO) { if (ja) { comecaCel(c); passo(1e9) } else if (k < d) { d = k; m = c } } } if (m) comecaCel(m) };
  const caixas = (x, z, f) => { const i = Math.floor(x / CEL), j = Math.floor(z / CEL); for (let a = i - 1; a <= i + 1; a++) for (let c = j - 1; c <= j + 1; c++) { const q = cel[a + ',' + c]; if (q) for (const b of q.cx) f(b) } };
  return { caixas, lotes, mat, areas, atualiza, limites: B, erros }
}
