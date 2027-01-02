'use strict';
const $ = i => document.getElementById(i), R = Math.random, TAU = Math.PI * 2;
const lim = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, dist = (a, b, x, y) => Math.hypot(a - x, b - y), um = l => l[R() * l.length | 0], entre = (a, b) => a + R() * (b - a);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// ---------- progresso guardado no celular
const S = { est: {}, mel: 0, up: { asa: 0, papo: 0, folego: 0 }, rec: {}, som: true, mus: true, visto: {} };
try { const v = JSON.parse(localStorage.getItem('vida-de-bicho') || '{}'); Object.assign(S, v); S.up = { asa: 0, papo: 0, folego: 0, ...v.up } } catch (e) { }
const salva = () => { try { localStorage.setItem('vida-de-bicho', JSON.stringify(S)) } catch (e) { } };

// ---------- imagens
const IM = {}, FUNDOS = ['campo', 'colmeia', 'dentro', 'pomar', 'cafezal', 'riacho'];
const LISTA = [...FUNDOS, 'abelha', 'asa', 'girassol', 'margarida', 'laranja', 'cafe', 'ipe', 'lavanda', 'ave', 'vespa', 'teia', 'sapo', 'rainha', 'zangao', 'guarda', 'larva', 'nectar', 'polen', 'agua', 'mel', 'favo', 'nuvem', 'f-margarida', 'f-ipe', 'f-lavanda', 'f-laranja', 'f-cafe', 'f-girassol'];
let prontas = 0;
const carrega = Promise.all(LISTA.map(n => new Promise(ok => { const i = new Image(), fim = () => { $('carga').style.width = ++prontas / LISTA.length * 100 + '%'; ok() }; i.onload = fim; i.onerror = fim; i.src = 'img/' + n + '.webp'; IM[n] = i })));

// ---------- tela: 1000 unidades de altura, sempre
const cv = $('c'), X = cv.getContext('2d'); let U = 1, VW = 460; const VH = 1000;
const tam = () => { const r = $('j').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); U = cv.height / VH; VW = cv.width / U };
addEventListener('resize', tam);

const COR = { girassol: '#e8920a', margarida: '#ffd84a', ipe: '#ffc400', lavanda: '#9b6be0', laranja: '#ffb347', cafe: '#fff1c4' };
const DA = { girassol: 'polen', margarida: 'polen', ipe: 'nectar', lavanda: 'nectar', laranja: 'nectar', cafe: 'nectar' };
const PORTA = { x: 526, y: 372 }, TW = 833, EMENDA = 190;

let G = null, B = null, cam = { x: 0, y: 0, tr: 0 }, rodando = false, T = null, teclas = {}, rel = 0;
const vmax = () => 430 + S.up.asa * 45, cabe = () => 5 + S.up.papo, energiaMax = () => 100 + S.up.folego * 20;

// ---------- dedo e teclado
const ponto = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH } };
cv.addEventListener('pointerdown', e => { Som.acorda(); const p = ponto(e); T = { ...p, id: e.pointerId, toque: e.pointerType !== 'mouse' }; try { cv.setPointerCapture(e.pointerId) } catch (_) { } if (G && G.danca) G.danca.ini = p });
cv.addEventListener('pointermove', e => { if (!T || T.id !== e.pointerId) return; const p = ponto(e); if (B && B.preso) B.luta += Math.hypot(p.x - T.x, p.y - T.y); T.x = p.x; T.y = p.y });
const solta = e => { if (!T || T.id !== e.pointerId) return; if (G && G.danca && rodando) riscou(T); T = null };
cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', () => { T = null });
addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { Som.acorda(); if (!teclas[e.key] && B && B.preso) B.luta += 130; teclas[e.key] = 1; e.preventDefault() } else if (e.key === 'Escape' && rodando) pausa() });
addEventListener('keyup', e => { delete teclas[e.key] });
addEventListener('contextmenu', e => e.preventDefault());

// ---------- efeitos
let fx = [];
const brilho = (x, y, cor, n = 8, f = 150) => { for (let i = 0; i < n; i++) { const a = R() * TAU, v = f * (.4 + R()); fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 160, d: .5 + R() * .4, t: 0, cor, r: 3 + R() * 5 }) } };
const texto = (x, y, s, cor = '#fff') => fx.push({ x, y, vx: 0, vy: -90, g: 0, d: 1.1, t: 0, s, cor });
const voa = (im, x, y, x2, y2) => fx.push({ im, x, y, x0: x, y0: y, x2, y2, d: .45, t: 0 });
let avT; const aviso = (s, seg = 2.2, c = '') => { const a = $('aviso'); a.hidden = true; void a.offsetWidth; a.textContent = s; a.className = c + (G && G.danca ? ' baixo' : ''); a.hidden = false; clearTimeout(avT); avT = setTimeout(() => a.hidden = true, seg * 1000) };
const umaVez = (k, s) => { if (S.visto[k]) return; S.visto[k] = 1; aviso(s, 3.4) };
const vibra = n => { try { navigator.vibrate && S.som && navigator.vibrate(n) } catch (e) { } };

// ---------- montar a fase
function monta(m) {
  const campo = m.tipo === 'campo'; fx = [];
  G = { m, t: 0, resta: m.tempo, golpes: 0, ok: Object.fromEntries(Object.keys(m.meta).map(k => [k, 0])), flores: [], aguas: [], teias: [], sapos: [], vespas: [], nuvens: [], ave: null, itens: [], pts: 0, chuva: 0, viagens: 0, frente: [] };
  if (campo) { G.W = TW + (m.fundo === 'riacho' ? 2 : 2) * TW - EMENDA; G.H = 1250 } else if (m.fundo === 'dentro') { G.W = 747; G.H = 1120 } else { G.W = TW; G.H = 1250 }
  B = { x: campo ? PORTA.x : G.W / 2, y: campo ? PORTA.y + 60 : G.H * .55, vx: 0, vy: 0, dir: 1, inc: 0, inv: 0, carga: [], energia: energiaMax(), polen: '', ult: null, combo: 0, anel: 0, alvo: null, preso: null, luta: 0, mel: 0, desc: 0 };
  cam.x = lim(B.x - VW / 2, 0, Math.max(0, G.W - VW)); cam.y = lim(B.y - VH * .5, 0, G.H - VH); cam.tr = 0;
  if (campo) montaCampo(m);
  if (m.tipo === 'limpar') { G.vagas = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) G.vagas.push({ x: 130 + i * 160 + (j % 2) * 40 - 20, y: 270 + j * 165 }); for (let i = 0; i < 4; i++) sujo(); G.zangoes = [zangao(), zangao()]; G.pingo = 2 }
  if (m.tipo === 'nutrir') { G.larvas = [[222, 290], [524, 290], [373, 470], [222, 650], [524, 650]].map(([x, y], i) => ({ x, y, fome: 1 - i * .11, com: 0, fecha: 0, ta: 0 })); G.pote = { x: 373, y: 905 }; B.y = 760; G.zangoes = [zangao()] }
  if (m.tipo === 'cera') { G.celas = []; [3, 4, 3].forEach((n, j) => { for (let i = 0; i < n; i++) G.celas.push({ x: 373 + (i - (n - 1) / 2) * 104, y: 470 + j * 90, cheia: 0 }) }); G.prox = 0; B.y = 800 }
  if (m.tipo === 'guarda') { G.prox = 1.2; B.y = 560; B.guarda = true }
  if (m.tipo === 'danca') { B = null; G.danca = { n: 0, fase: 'pede', t: 0, ini: null, publico: [[-190, 560], [190, 560], [-205, 780], [205, 780], [0, 905]] }; novaDanca() }
  // folhagem desfocada na frente, que passa mais depressa e dá profundidade
  if (m.tipo === 'campo' || m.tipo === 'guarda') { const fs = { pomar: ['f-laranja', 'f-margarida'], cafezal: ['f-cafe'], campo: ['f-margarida', 'f-ipe', 'f-girassol'], riacho: ['f-lavanda', 'f-margarida'], colmeia: ['f-lavanda', 'f-margarida'] }[m.fundo]; for (let x = 60; x < G.W * 1.4; x += entre(300, 520)) G.frente.push({ x, im: um(fs), s: entre(190, 280), r: entre(-.3, .3), h: entre(20, 60) }) }
  G.po = Array.from({ length: 22 }, () => ({ x: R(), y: R(), r: 1.5 + R() * 3, f: R() * 9 }));
}
function montaCampo(m) {
  const x0 = TW - 40, pos = [];
  const livre = (x, y, d) => pos.every(p => dist(p.x, p.y * 1.25, x, y * 1.25) > d);
  const lugar = f => { for (let d = 185; ; d -= 6) for (let k = 0; k < 14; k++) { const [x, y] = f(); if (livre(x, y, d) || d < 60) { pos.push({ x, y }); return { x, y } } } };
  const chao = () => { if (m.fundo !== 'riacho') return [entre(x0, G.W - 90), entre(560, 1110)]; const k = R() < .5 ? 0 : 1, fx0 = TW - EMENDA + k * TW, u = entre(.03, .33); return [lim(fx0 + (k ? 1 - u : u) * TW, x0 - 60, G.W - 80), entre(600, 1110)] };
  const faz = (esp, p) => ({ ...p, esp, s: mix(104, 172, (p.y - 560) / 550), cheia: 1, volta: 0, f: R() * 9, pulo: 0, fruto: 0 });
  if (m.aguas) for (let i = 0; i < m.aguas; i++) { const k = i % 2; G.aguas.push({ ...lugar(() => [TW - EMENDA + (k ? TW + (1 - entre(.42, .93)) * TW : entre(.42, .93) * TW), entre(660, 1000)]), cheia: 1, volta: 0, f: R() * 9 }) }
  for (const [e, n] of Object.entries(m.flores)) for (let i = 0; i < n; i++) G.flores.push(faz(e, lugar(chao)));
  G.flores.sort((a, b) => a.y - b.y);
  const h = m.haz;
  for (let i = 0; i < (h.teia || 0); i++) { const x = x0 + 130 + (i + .5) * (G.W - x0 - 200) / h.teia + entre(-70, 70); G.teias.push({ x, y: entre(470, 760), s: entre(210, 250), f: R() * 9 }) }
  for (let i = 0; i < (h.sapo || 0); i++) G.sapos.push({ x: i ? G.W - 330 : x0 + 260, y: 1075, e: 'quieto', t: 1, dir: 1 });
  for (let i = 0; i < (h.vespa || 0); i++) novaVespa();
  for (let i = 0; i < (h.nuvem || 0); i++) G.nuvens.push({ x: x0 + 300 + i * 640, y: 170, v: (i % 2 ? -1 : 1) * 48, f: i * 3 });
  G.proxAve = h.ave ? h.ave[0] : Infinity;
}
const novaVespa = () => G.vespas.push({ hx: entre(TW + 260, G.W - 200), hy: entre(480, 800), x: G.W + 100, y: 400, vx: 0, vy: 0, a: R() * 9, e: 'ronda', t: 0 });
const sujo = () => { const l = G.vagas.filter(v => !v.uso); if (!l.length) return; const v = um(l); v.uso = 1; G.itens.push({ x: v.x, y: v.y, v, p: 0, t: 0, f: R() * 9 }) };
const zangao = () => ({ x: entre(150, 600), y: entre(250, 800), vx: um([-1, 1]) * 85, vy: entre(-50, 50), f: R() * 9 });

// ---------- pancadas, erros e fim
function golpe(e, s, kx = 0, ky = 0) {
  if (B.inv > 0 || !rodando) return false; G.golpes++; B.energia -= e; B.inv = 1.7; B.combo = 0; B.vx += kx; B.vy += ky; cam.tr = 1; B.anel = 0;
  const p = B.carga.pop(); if (p) { fx.push({ im: p, x: B.x, y: B.y, vx: entre(-90, 90), vy: -220, g: 900, d: 1.1, t: 0, cai: 1 }); papo() }
  brilho(B.x, B.y, '#fff3b0', 10, 220); Som.golpe(); vibra(60); aviso(s, 1.5, 'mal'); return true;
}
function erro(s, x, y) { G.golpes++; Som.erro(); vibra(50); cam.tr = .7; aviso(s, 1.5, 'mal'); if (x) brilho(x, y, '#ff6a4a', 10); if (G.golpes >= 6) fim(false, 'Foram erros demais. A colmeia precisa de mais cuidado.') }
function soma(k, n = 1) { if (!(k in G.ok)) return; G.ok[k] = Math.min(G.m.meta[k], G.ok[k] + n); chips(k); if (Object.keys(G.ok).every(c => G.ok[c] >= G.m.meta[c])) { const g = G; setTimeout(() => G === g && fim(true), 650) } }
const aindaPrecisa = k => G.m.livre || (k in G.ok && G.ok[k] + B.carga.filter(c => c === k).length < G.m.meta[k]);

// ---------- cada quadro
function atualiza(dt) {
  const m = G.m; G.t += dt; if (G.resta < Infinity) G.resta -= dt;
  if (G.resta <= 0) return fim(false, m.tipo === 'campo' ? 'Anoiteceu antes de você terminar o serviço.' : 'O tempo acabou.');
  cam.tr = Math.max(0, cam.tr - dt * 3.5);
  if (m.tipo === 'danca') return atualizaDanca(dt);
  move(dt);
  if (m.tipo === 'campo') campoJoga(dt); else if (m.tipo === 'limpar') limparJoga(dt); else if (m.tipo === 'nutrir') nutrirJoga(dt); else if (m.tipo === 'cera') ceraJoga(dt); else guardaJoga(dt);
}
function move(dt) {
  let qx = 0, qy = 0; const peso = m => 1 - .05 * B.carga.length * (5 / cabe()), vm = vmax() * peso() * (1 - G.chuva * .42) * (B.mel > 0 ? .5 : 1);
  B.mel = Math.max(0, B.mel - dt); B.inv = Math.max(0, B.inv - dt);
  const tx = (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0), ty = (teclas.ArrowDown ? 1 : 0) - (teclas.ArrowUp ? 1 : 0);
  if (tx || ty) { const n = Math.hypot(tx, ty); qx = tx / n * vm; qy = ty / n * vm }
  else if (T) { const ax = cam.x + T.x - B.x, ay = cam.y + T.y - (T.toque ? 85 : 0) - B.y, d = Math.hypot(ax, ay); if (d > 6) { const v = Math.min(vm, d * 4.6); qx = ax / d * v; qy = ay / d * v } }
  if (B.preso) {
    qx = qy = 0; B.vx = B.vy = 0; B.x = mix(B.x, B.preso.x, .2); B.y = mix(B.y, B.preso.y + 20, .2); B.energia -= 6 * dt;
    if (B.luta > 1000) { B.preso.solta = 3; B.preso = null; B.inv = 1.2; B.vy = -260; Som.solta(); texto(B.x, B.y - 60, 'Livre!', '#fff') }
  }
  const k = 1 - Math.exp(-dt * 7.5); B.vx += (qx - B.vx) * k; B.vy += (qy - B.vy) * k;
  B.x = lim(B.x + B.vx * dt, 40, G.W - 40); B.y = lim(B.y + B.vy * dt + Math.sin(G.t * 5) * 14 * dt, 60, G.H - 50);
  if (Math.abs(B.vx) > 35) B.dir = B.vx > 0 ? 1 : -1; B.inc += (lim(B.vx * B.dir / 430 * .28 + B.vy / 430 * .4, -.5, .6) - B.inc) * k;
  const lx = B.vx * .28, ly = B.vy * .12, kc = 1 - Math.exp(-dt * 4.2);
  cam.x += (lim(B.x + lx - VW / 2, 0, Math.max(0, G.W - VW)) - cam.x) * kc; cam.y += (lim(B.y + ly - VH * .52, 0, G.H - VH) - cam.y) * kc;
  if (G.W < VW) cam.x = (G.W - VW) / 2;
  const v = Math.hypot(B.vx, B.vy); if (B.polen && R() < v / 430 * .35) fx.push({ x: B.x - B.dir * 20, y: B.y + 24, vx: entre(-12, 12), vy: 30, g: 30, d: .8, t: 0, cor: COR[B.polen], r: 2 + R() * 3 });
}
function campoJoga(dt) {
  const m = G.m, apert = m.livre ? 1 + Math.min(3.5, G.t / 75) : 1;
  B.energia -= (1.55 + B.carga.length * .16) * apert * dt;
  // na porta da colmeia: descarrega e recupera o fôlego
  const naPorta = dist(B.x, B.y, PORTA.x, PORTA.y) < 105;
  if (naPorta) {
    B.energia = Math.min(energiaMax(), B.energia + (m.livre ? 15 : 42) * dt); B.desc -= dt;
    if (B.carga.length && B.desc <= 0) { const c = B.carga.shift(); B.desc = .17; Som.entrega(G.leva = (G.leva || 0) + 1); voa(c, B.x, B.y, PORTA.x, PORTA.y); papo(); soma(c); G.pts += c === 'polen' ? 12 : 10; if (m.livre) { B.energia = Math.min(energiaMax(), B.energia + 5); chips('pts') } if (!B.carga.length) { G.viagens++; G.leva = 0; brilho(PORTA.x, PORTA.y, '#ffd24a', 14, 200); if (!m.livre && G.viagens === 1) aviso('Muito bem! Busque mais', 1.8, 'bom') } }
  }
  // flores e água
  let perto = null, md = 1e9;
  for (const f of G.flores) { f.pulo = Math.max(0, f.pulo - dt * 3); if (!f.cheia && (f.volta -= dt) <= 0) { f.cheia = 1; f.fruto = 0; f.pulo = 1 } const d = dist(B.x, B.y, f.x, f.y - 12); if (d < f.s * .5 + 20 && d < md && f.cheia) { md = d; perto = f } }
  for (const a of G.aguas) { if (!a.cheia && (a.volta -= dt) <= 0) a.cheia = 1; const d = dist(B.x, B.y, a.x, a.y); if (d < 68 && d < md && a.cheia) { md = d; perto = a } }
  const cheio = B.carga.length >= cabe(), vel = Math.hypot(B.vx, B.vy);
  if (perto && !B.preso) {
    const poliza = perto.esp && B.polen === perto.esp && B.ult !== perto;
    if (cheio && !poliza) { if (!G.avisou || G.t - G.avisou > 5) { G.avisou = G.t; aviso('Papo cheio! Leve para a colmeia', 1.8) } B.anel = 0 }
    else { if (B.alvo !== perto) { B.alvo = perto; B.anel = 0 } B.anel += dt / .62 * (vel > 240 ? .45 : 1); if (B.anel >= 1) colhe(perto, poliza, cheio) }
  } else { B.anel = Math.max(0, B.anel - dt * 4); if (!B.anel) B.alvo = null }
  if (B.energia < 28 && !G.fraca) { G.fraca = 1; aviso('Energia baixa! Volte à colmeia', 2, 'mal') } if (B.energia > 45) G.fraca = 0;
  // teias
  for (const w of G.teias) { w.solta = Math.max(0, (w.solta || 0) - dt); if (!B.preso && !w.solta && B.inv <= 0 && dist(B.x, B.y, w.x, w.y) < w.s * .36) { B.preso = w; B.luta = 0; B.anel = 0; G.golpes++; B.combo = 0; Som.gruda(); vibra(40); aviso('Presa na teia! Balance o dedo para soltar', 2.4, 'mal') } }
  // sapos
  for (const s of G.sapos) { s.t -= dt; const bx = s.x + s.dir * -62, by = s.y - 52, d = dist(B.x, B.y, bx, by);
    if (s.e === 'quieto') { s.dir = B.x < s.x ? 1 : -1; if (s.t <= 0 && d < 400 && B.inv <= 0) { s.e = 'mira'; s.t = .75; Som.sapo(); umaVez('sapo', 'Sapo! Saia da frente antes da língua') } }
    else if (s.e === 'mira') { if (s.t > .28) { s.ax = B.x; s.ay = B.y } if (s.t <= 0) { s.e = 'lingua'; s.t = .34; Som.lingua(); const c = Math.min(1, 430 / Math.max(1, dist(s.ax, s.ay, bx, by))); s.ax = mix(bx, s.ax, c); s.ay = mix(by, s.ay, c) } }
    else if (s.e === 'lingua') { const k = Math.sin(Math.PI * (1 - lim(s.t / .34, 0, 1))); s.lx = mix(bx, s.ax, k); s.ly = mix(by, s.ay, k); if (dist(B.x, B.y, s.lx, s.ly) < 50) golpe(26, 'Linguada do sapo!', 0, -380); if (s.t <= 0) { s.e = 'quieto'; s.t = 2.6 } } }
  // vespas
  if (m.livre && G.vespas.length < Math.min(5, m.haz.vespa + (G.t / 45 | 0)) && m.haz.vespa) novaVespa();
  for (const v of G.vespas) { v.a += dt; v.t -= dt; const d = dist(B.x, B.y, v.x, v.y), casa = dist(v.x, v.y, v.hx, v.hy); let ax = v.hx + Math.cos(v.a * .9) * 130, ay = v.hy + Math.sin(v.a * 1.7) * 60, q = 130;
    if (v.e === 'caca') { ax = B.x; ay = B.y; q = 265; if (casa > 560 || B.preso || B.inv > 0 || B.x < TW - 60) { v.e = 'ronda'; v.t = 2 } else if (d < 52 && golpe(18, 'Ferroada da vespa!', (B.x - v.x) * 7, (B.y - v.y) * 7)) { v.e = 'ronda'; v.t = 3 } }
    else if (v.t <= 0 && d < 290 && B.inv <= 0 && B.x > TW) { v.e = 'caca'; Som.vespa(); umaVez('vespa', 'Vespa! Fuja voando para longe') }
    const n = Math.max(1, dist(ax, ay, v.x, v.y)), k = 1 - Math.exp(-dt * 3.2); v.vx += ((ax - v.x) / n * q - v.vx) * k; v.vy += ((ay - v.y) / n * q - v.vy) * k; v.x += v.vx * dt; v.y += v.vy * dt + Math.sin(v.a * 9) * 20 * dt }
  // bem-te-vi
  if (!G.ave && G.t > G.proxAve) { const d = R() < .5 ? 1 : -1; G.ave = { d, t: 1.05, y: B.y, x: 0 }; Som.ave(); umaVez('ave', 'Bem-te-vi! Mude de altura') }
  if (G.ave) { const a = G.ave; a.t -= dt; if (a.t > 0) { if (a.t > .5) a.y = mix(a.y, B.y, .12); a.x = a.d > 0 ? cam.x - 190 : cam.x + VW + 190 } else { a.x += a.d * 820 * dt; const y = a.y + Math.sin(a.t * 5) * 22; a.yy = y; if (dist(B.x, (B.y - y) * 1.25, a.x + a.d * 45, 0) < 84 && !B.preso && !naPorta) golpe(24, 'O bem-te-vi te acertou!', a.d * 420, 160); if (a.d > 0 ? a.x > cam.x + VW + 300 : a.x < cam.x - 300) { G.ave = null; G.proxAve = G.t + m.haz.ave[1] / apert * entre(.8, 1.2) } } }
  // chuva
  let na = 0; for (const n of G.nuvens) { n.x += n.v * dt; if (n.x < TW + 40 || n.x > G.W - 120) n.v *= -1, n.x = lim(n.x, TW + 40, G.W - 120); n.liga = Math.sin(G.t * .55 + n.f) > -.45; n.k = lim((n.k ?? 1) + (n.liga ? dt : -dt) * 1.6, 0, 1); if (n.k > .5 && Math.abs(B.x - n.x) < 125 && B.y > n.y + 30) na = 1 }
  G.chuva += (na - G.chuva) * Math.min(1, dt * 5); if (na) { B.energia -= 8.5 * dt; umaVez('chuva', 'A chuva pesa nas asas. Espere a nuvem parar ou dê a volta') }
  if (B.energia <= 0) { B.energia = 0; fim(!!m.livre, 'A energia acabou no meio do voo. Passe na colmeia para recuperar.') }
}
function colhe(f, poliza, cheio) {
  B.anel = 0; f.cheia = 0; f.pulo = 1;
  if (!f.esp) { f.volta = 9; B.carga.push('agua'); voa('agua', f.x, f.y, B.x, B.y); brilho(f.x, f.y, '#bfe9ff', 9); Som.nectar(B.carga.length); B.ult = f; papo(); return }
  f.volta = 13; const c = DA[f.esp]; if (!cheio) { B.carga.push(c); Som.nectar(B.carga.length) }
  brilho(f.x, f.y - 10, COR[f.esp], 12); B.energia = Math.min(energiaMax(), B.energia + 4);
  if (poliza) { B.combo++; f.fruto = 1; const n = Math.min(5, B.combo); Som.poliniza(n); texto(f.x, f.y - 70, n > 1 ? 'Polinizou! x' + n : 'Polinizou!', '#fff'); G.pts += 4 * n; if (!G.m.cultura || G.m.cultura === f.esp || G.m.livre) soma('poli'); if (G.m.livre) chips('pts') } else B.combo = 0;
  B.polen = f.esp; B.ult = f; papo();
}
function zangoesMovem(dt, bate) { for (const z of G.zangoes) { z.f += dt; z.x += z.vx * dt; z.y += z.vy * dt + Math.sin(z.f * 4) * 22 * dt; if (z.x < 90 || z.x > G.W - 90) { z.vx *= -1; z.x = lim(z.x, 90, G.W - 90) } if (z.y < 220 || z.y > 860) { z.vy *= -1; z.y = lim(z.y, 220, 860) } if (B.inv <= 0 && dist(B.x, B.y, z.x, z.y) < 66) { const n = Math.max(1, dist(B.x, B.y, z.x, z.y)); B.vx += (B.x - z.x) / n * 520; B.vy += (B.y - z.y) / n * 520; B.inv = .9; bate(z) } } }
function pingos(dt, im, cada) { G.pingo = (G.pingo ?? 2) - dt; if (G.pingo <= 0) { G.pingo = cada; (G.pings ??= []).push({ x: R() < .6 ? lim(B.x + entre(-90, 90), 60, G.W - 60) : entre(80, G.W - 80), y: 90, v: 0, t: .7, im }) } }
function pingosCaem(dt, acerta) { for (const p of G.pings || []) { if ((p.t -= dt) > 0) continue; p.v += 620 * dt; p.y += p.v * dt; if (!p.fora && B.inv <= 0 && dist(p.x, p.y, B.x, B.y) < 46) { p.fora = 1; acerta(p) } if (p.y > G.H + 40) p.fora = 1 } G.pings = (G.pings || []).filter(p => !p.fora) }
function limparJoga(dt) {
  let c = null; for (const s of G.itens) { s.t += dt; if (dist(B.x, B.y, s.x, s.y) < 62) c = s }
  if (c) { c.p += dt / .8; if (R() < .4) fx.push({ x: c.x + entre(-30, 30), y: c.y + entre(-30, 30), vx: entre(-60, 60), vy: 60, g: 300, d: .5, t: 0, cor: '#5a3312', r: 4 }); if (c.p >= 1) { G.itens.splice(G.itens.indexOf(c), 1); (G.ovos ??= []).push({ x: c.x, y: c.y, t: 0, v: c.v }); Som.limpa(); brilho(c.x, c.y, '#fff3b0', 14); texto(c.x, c.y - 50, 'Limpinho!'); soma('limpas'); sujo(); if (G.ok.limpas === 9) { sujo(); aviso('Metade já foi!', 1.5, 'bom') } } } B.anel = c ? c.p : 0;
  G.ovos = (G.ovos || []).filter(o => { o.t += dt; if (o.t > 7) o.v.uso = 0; return o.t <= 7 });
  zangoesMovem(dt, () => { Som.erro(); umaVez('zangao', 'O zangão é grandão e distraído. Desvie dele') }); pingos(dt, 'mel', 2.3); pingosCaem(dt, () => { B.mel = 2.2; B.inv = .8; G.golpes++; Som.gruda(); aviso('Mel nas asas! Ficou lenta', 1.5, 'mal') });
}
function nutrirJoga(dt) {
  if (dist(B.x, B.y, G.pote.x, G.pote.y) < 95 && B.carga.length < 3) { B.anel += dt / .32; if (B.anel >= 1) { B.anel = 0; B.carga.push('polen'); Som.nectar(B.carga.length); papo(); if (B.carga.length === 3) umaVez('larva', 'Agora leve às larvas com menos fome na barra') } } else B.anel = 0;
  for (const l of G.larvas) { l.ta = Math.max(0, l.ta - dt); if (l.com >= 3) { l.fecha = Math.min(1, l.fecha + dt * 1.6); continue } l.fome -= dt * (.042 + G.t * .0002); if (l.fome <= 0) { l.fome = .5; erro('Uma larva passou fome!', l.x, l.y) } if (B.carga.length && !l.ta && l.fome < .93 && dist(B.x, B.y, l.x, l.y) < 88) { l.ta = .8; l.com++; l.fome = 1; B.carga.pop(); papo(); Som.entrega(l.com * 2); brilho(l.x, l.y, '#ffd24a', 10); if (l.com >= 3) { texto(l.x, l.y - 70, 'Cresceu!'); Som.poliniza(2); soma('criadas') } } }
  zangoesMovem(dt, () => { if (B.carga.length) { B.carga.pop(); papo(); G.golpes++; Som.erro(); aviso('O zangão comeu a comida!', 1.5, 'mal') } });
}
function ceraJoga(dt) {
  if ((G.prox -= dt) <= 0 && G.itens.length < 6) { G.prox = .95; G.itens.push({ x: entre(90, G.W - 90), y: 60, f: R() * 9, v: entre(95, 150) }) }
  for (const c of G.itens) { c.f += dt; c.y += c.v * dt; c.x += Math.sin(c.f * 2) * 45 * dt; if (B.carga.length < 3 && dist(B.x, B.y, c.x, c.y) < 66) { c.fora = 1; B.carga.push('cera'); Som.nectar(B.carga.length); brilho(c.x, c.y, '#fff0a8', 7); papo() } if (c.y > G.H + 30) c.fora = 1 } G.itens = G.itens.filter(c => !c.fora);
  const l = G.celas.filter(c => !c.cheia).sort((a, b) => dist(a.x, a.y, B.x, B.y) - dist(b.x, b.y, B.x, B.y))[0]; G.celas.forEach(c => { if (c.cheia) c.cheia = Math.min(1, c.cheia + dt * 3) });
  if (l && B.carga.length && dist(l.x, l.y, B.x, B.y) < 72) { B.anel += dt / .42; if (B.anel >= 1) { B.anel = 0; B.carga.pop(); l.cheia = .05; papo(); Som.entrega(G.ok.favos); brilho(l.x, l.y, '#ffd24a', 12); soma('favos') } } else B.anel = 0;
  pingos(dt, 'agua', 1.25); pingosCaem(dt, () => { if (B.carga.length) { B.carga.pop(); papo() } B.inv = 1.2; G.golpes++; Som.golpe(); vibra(40); aviso('Pingo d\'água! A cera caiu', 1.4, 'mal') });
}
function guardaJoga(dt) {
  if ((G.prox -= dt) <= 0) { const ir = R() < .3, d = um([-1, 1]), r = 1 + G.t / 75; G.prox = entre(1.5, 2.3) / r; G.itens.push({ ir, x: d < 0 ? -80 : G.W + 80, y: entre(260, 900), v: (ir ? 120 : entre(105, 150)) * Math.sqrt(r), f: R() * 9, px: d }) }
  for (const v of G.itens) { v.f += dt; if (v.sai) { v.x += v.sx * dt; v.y += v.sy * dt; v.g = (v.g || 0) + dt * 14; if ((v.sai -= dt) <= 0) v.fora = 1; continue }
    const n = Math.max(1, dist(PORTA.x, PORTA.y, v.x, v.y)); v.dx = (PORTA.x - v.x) / n; v.x += v.dx * v.v * dt + Math.cos(v.f * 2.3) * 30 * dt; v.y += (PORTA.y - v.y) / n * v.v * dt + Math.sin(v.f * 3) * 60 * dt;
    if (n < 46) { v.fora = 1; if (v.ir) { Som.entrega(3); texto(PORTA.x, PORTA.y - 60, 'Irmã em casa!'); brilho(PORTA.x, PORTA.y, '#ffd24a', 8) } else erro('Uma vespa entrou e roubou mel!', PORTA.x, PORTA.y); continue }
    const d = dist(B.x, B.y, v.x, v.y); if (d < 78 && !(v.cd > G.t)) { const k = Math.max(1, d); if (v.ir) { v.cd = G.t + 1.5; erro('Essa era nossa irmã!'); B.vx -= (v.x - B.x) / k * 300 } else { v.sai = 1; v.sx = (v.x - B.x) / k * 640; v.sy = (v.y - B.y) / k * 640 - 120; cam.tr = .5; Som.golpe(); vibra(25); brilho(v.x, v.y, '#fff3b0', 12, 240); texto(v.x, v.y - 50, um(['Fora!', 'Xô!', 'Aqui não!'])); soma('vespas') } } }
  G.itens = G.itens.filter(v => !v.fora);
}
// ---------- a dança: ângulo em relação ao sol vira ângulo em relação a "para cima"
function novaDanca() { const d = G.danca, n = d.n, a8 = Math.PI / 4; d.sol = n < 2 ? 0 : um([1, 2, -1, -2, 3, -3]) * a8; let r; do r = um(n < 1 ? [1, -1] : [1, 2, 3, -1, -2, -3, 4]) * a8; while (r === d.rel); d.rel = r; d.flor = d.sol + r; d.esp = um(['ipe', 'lavanda', 'girassol', 'laranja']); d.gira = 0; d.fase = 'pede'; d.t = 0; if (n === 2) aviso('Agora o sol mudou de lugar! Conte o ângulo a partir dele', 3.6) }
const difA = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function riscou(p) { const d = G.danca; if (!d.ini || d.fase !== 'pede') return; const dx = p.x - d.ini.x, dy = p.y - d.ini.y; d.ini = null; if (Math.hypot(dx, dy) < 70) return; d.ang = Math.atan2(dx, -dy); d.certo = difA(d.ang, d.rel) < .46; d.fase = 'danca'; d.t = 0 }
function atualizaDanca(dt) {
  const d = G.danca; d.t += dt; if (d.fase !== 'danca') { G.rem = 0; return } d.gira = lim((d.t - .2) / 1, 0, 1);
  if (d.t > 1.5 && !d.disse) { d.disse = 1; if (d.certo) { Som.poliniza(Math.min(5, d.n + 1)); brilho(VW / 2, 680, '#ffd24a', 22, 260); aviso(um(['Elas entenderam!', 'Dança perfeita!', 'Já foram buscar!']), 1.4, 'bom') } else erro('Foram para o lado errado. Veja a linha certa') }
  if (d.t > (d.certo ? 2.7 : 3.4) && rodando) { d.disse = 0; if (d.certo) { d.n++; soma('dancas') } if (G.ok.dancas < 6) novaDanca() }
}

// ---------- desenho
const DIM = (im, w) => w * im.height / im.width;
const poe = (n, x, y, w, rot = 0, sx = 1, sy = 1, al = 1) => { const im = IM[n]; if (!im.width) return; const h = DIM(im, w); X.save(); X.translate(x, y); if (rot) X.rotate(rot); X.scale(sx, sy); if (al < 1) X.globalAlpha *= al; X.drawImage(im, -w / 2, -h / 2, w, h); X.restore() };
const hexa = (x, y, r) => { X.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; X[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r) } X.closePath() };
const sombra = (x, y, w) => { X.fillStyle = '#1d2f0a38'; X.beginPath(); X.ellipse(x, y, w, w * .24, 0, 0, TAU); X.fill() };
const anel = (x, y, r, k, cor = '#ffb81c') => { X.lineWidth = 9; X.strokeStyle = '#2b140599'; X.beginPath(); X.arc(x, y, r, 0, TAU); X.stroke(); X.strokeStyle = cor; X.lineCap = 'round'; X.lineWidth = 7; X.beginPath(); X.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * lim(k, 0, 1)); X.stroke() };
const escreve = (s, x, y, t, cor) => { X.font = t + 'px Titulo, sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = t * .28; X.strokeStyle = '#43210a'; X.strokeText(s, x, y); X.fillStyle = cor; X.fillText(s, x, y) };
function asa(ang, al, w) { const im = IM.asa, h = DIM(im, w); X.save(); X.rotate(ang); X.globalAlpha *= al; X.scale(-1, 1); X.drawImage(im, -w * .05, -h * .97, w, h); X.restore() }
let tq = 0;
function abelha(x, y, w, dir, inc, o = {}) {
  const im = IM.abelha, h = DIM(im, w); X.save(); X.translate(x, y); X.scale(dir, 1); X.rotate(inc); const al = o.al ?? 1; X.globalAlpha *= al;
  const f = Math.sin(tq * 62 + (o.f || 0)), g = Math.sin(tq * 62 + 1.9 + (o.f || 0));
  X.save(); X.translate(-w * .02, -h * .22); asa(-.55 + f * .5, .45, w * .44); asa(-.55 + g * .5, .3, w * .44); X.restore();
  X.drawImage(im, -w / 2, -h / 2, w, h);
  if (o.polen) { X.fillStyle = COR[o.polen]; X.strokeStyle = '#7a4a0c'; X.lineWidth = 1.5; X.beginPath(); X.ellipse(-w * .17, h * .2, w * .07, w * .09, .5, 0, TAU); X.fill(); X.stroke(); X.fillStyle = '#ffffff80'; X.beginPath(); X.arc(-w * .19, h * .17, w * .022, 0, TAU); X.fill() }
  X.save(); X.translate(-w * .06, -h * .2); asa(-.2 + f * .55, .75, w * .5); asa(-.2 + g * .55, .42, w * .5); X.restore(); X.restore();
}
function fundo() {
  const m = G.m, W = G.H * 2 / 3;
  if (m.tipo !== 'campo') { const im = IM[m.fundo]; X.drawImage(im, G.W < VW ? cam.x : 0, 0, Math.max(G.W, VW), G.H); return }
  const ini = TW - EMENDA, im = IM[m.fundo];
  for (let k = 0; k < 3; k++) { const x = ini + k * TW; if (x > cam.x + VW || x + TW < cam.x) continue; X.save(); if (k % 2) { X.translate(x + TW, 0); X.scale(-1, 1) } else X.translate(x, 0); X.drawImage(im, 0, 0, TW + 1, G.H); X.restore() }
  if (cam.x < TW) X.drawImage(G.arv ??= arvore(m.fundo), 0, 0, TW, G.H); void W;
}
// a árvore da colmeia se dissolve no ambiente ao lado
function arvore(f) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 1536; x.drawImage(IM.colmeia, 0, 0); if (f === 'cafezal') { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ffc48a'; x.fillRect(0, 0, 1024, 1536) } x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(1024 - EMENDA * 1.23, 0, 1024, 0); g.addColorStop(.3, '#000'); g.addColorStop(.72, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1536); return c }
const naTela = (x, w) => x + w > cam.x && x - w < cam.x + VW;
function flor(f) {
  if (!naTela(f.x, 130)) return; const v = Math.sin(G.t * 1.3 + f.f) * .05, by = f.y + f.s * .95, e = f.pulo ? Math.sin(f.pulo * Math.PI * 2) * .1 : 0, lenha = f.esp === 'laranja' || f.esp === 'cafe' || f.esp === 'ipe';
  sombra(f.x + 8, by, f.s * .42); X.lineCap = 'round'; const cx = f.x + Math.sin(f.f) * 14;
  for (const [c, l, o] of lenha ? [['#3e2410', .085, 0], ['#8a5a30', .035, -2]] : [['#1f5216', .07, 0], ['#6fb13a', .03, -2]]) { X.strokeStyle = c; X.lineWidth = f.s * l; X.beginPath(); X.moveTo(f.x + o, f.y + f.s * .2); X.quadraticCurveTo(cx + o, f.y + f.s * .6, cx + o, by); X.stroke() }
  for (let i = -3; i < 4; i++) { X.strokeStyle = i % 2 ? '#2f7a1e' : '#5fa82f'; X.lineWidth = f.s * .045; X.beginPath(); X.moveTo(cx + i * 5, by + 3); X.quadraticCurveTo(cx + i * 9, by - f.s * .2, cx + i * f.s * .1 + v * 60, by - f.s * (.2 + .09 * ((i * i) % 3))); X.stroke() }
  poe(f.esp, f.x, f.y, f.s, v, 1 + e, 1 - e, f.cheia ? 1 : .8);
  if (f.fruto && (f.esp === 'laranja' || f.esp === 'cafe')) { const p = f.esp === 'laranja' ? [[0, 6, .2]] : [[-.12, .06, .085], [.1, .1, .085], [0, -.06, .085], [.16, -.04, .08]], k = Math.min(1, (13 - f.volta) * 2.5); for (const [a, b, r0] of p) { const px = f.x + (f.esp === 'laranja' ? 0 : a * f.s), py = f.y + (f.esp === 'laranja' ? b : b * f.s), r = r0 * f.s * k, g = X.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, Math.max(.1, r)); f.esp === 'laranja' ? (g.addColorStop(0, '#ffd27a'), g.addColorStop(.5, '#ff9a1a'), g.addColorStop(1, '#d96200')) : (g.addColorStop(0, '#ff9a86'), g.addColorStop(.5, '#d8281c'), g.addColorStop(1, '#8c0f0c')); X.fillStyle = g; X.beginPath(); X.arc(px, py, r, 0, TAU); X.fill() } }
  if (f.cheia) { const y = f.y - f.s * .62 + Math.sin(G.t * 3 + f.f) * 6, d = DA[f.esp]; if (B.polen === f.esp && B.ult !== f) { X.strokeStyle = '#fff'; X.lineWidth = 4; X.setLineDash([9, 9]); X.lineDashOffset = -G.t * 30; X.beginPath(); X.arc(f.x, f.y, f.s * .6, 0, TAU); X.stroke(); X.setLineDash([]) } if (aindaPrecisa(d) || G.m.livre) poe(d, f.x, y, d === 'nectar' ? 24 : 34) }
}
function desenha() {
  X.setTransform(U, 0, 0, U, 0, 0); if (!G) return menuVivo();
  if (G.danca) return desenhaDanca();
  const tr = cam.tr * 9; X.translate(-cam.x + entre(-tr, tr), -cam.y + entre(-tr, tr)); fundo(); const m = G.m;
  if (m.tipo === 'campo' || m.tipo === 'guarda') {
    // brilho da porta da colmeia
    const pulsa = .5 + Math.sin(G.t * 4) * .5, quer = m.tipo === 'guarda' || (B.carga.length && (B.carga.length >= cabe() || B.energia < 40)); X.strokeStyle = quer ? '#ffe27a' : '#ffe27a66'; X.lineWidth = 5; X.beginPath(); X.ellipse(PORTA.x, PORTA.y, 66 + (quer ? pulsa * 14 : 0), 86 + (quer ? pulsa * 14 : 0), 0, 0, TAU); X.stroke();
    for (let i = 0; i < 3; i++) { const a = G.t * (1 + i * .3) + i * 2; abelha(PORTA.x + Math.cos(a) * (46 + i * 16), PORTA.y + Math.sin(a * 1.6) * 30, 30, Math.sin(a) > 0 ? -1 : 1, 0, { f: i }) }
  }
  if (m.tipo === 'campo') {
    for (const a of G.aguas) if (naTela(a.x, 80)) { X.strokeStyle = '#ffffffb0'; X.lineWidth = 2.5; for (let i = 0; i < 2; i++) { const k = (G.t * .5 + a.f + i * .5) % 1; X.globalAlpha = (1 - k) * (a.cheia ? .9 : .25); X.beginPath(); X.ellipse(a.x, a.y + 26, 20 + k * 46, 6 + k * 14, 0, 0, TAU); X.stroke() } X.globalAlpha = 1; if (a.cheia) poe('agua', a.x, a.y - 8 + Math.sin(G.t * 2.6 + a.f) * 7, 38) }
    for (const f of G.flores) flor(f);
    for (const w of G.teias) if (naTela(w.x, 160)) poe('teia', w.x, w.y, w.s * 1.25, Math.sin(G.t * 1.1 + w.f) * .03 + (B.preso === w ? Math.sin(G.t * 40) * .04 : 0), 1, 1, w.solta ? .45 : 1);
    for (const s of G.sapos) if (naTela(s.x, 500)) { const mi = s.e === 'mira'; sombra(s.x, s.y + 72, 100); poe('sapo', s.x + (mi ? entre(-3, 3) : 0), s.y, 190, 0, s.dir, mi ? .93 : 1 + Math.sin(G.t * 2) * .015); if (s.e === 'lingua') { X.strokeStyle = '#d9496a'; X.lineWidth = 15; X.lineCap = 'round'; X.beginPath(); X.moveTo(s.x - s.dir * 62, s.y - 33); X.lineTo(s.lx, s.ly); X.stroke(); X.fillStyle = '#f0708c'; X.beginPath(); X.arc(s.lx, s.ly, 17, 0, TAU); X.fill() } if (mi) escreve('!', s.x, s.y - 130, 60, '#ff5a3c') }
  }
  if (m.tipo === 'limpar') {
    for (const o of G.ovos || []) { const k = Math.min(1, o.t * 4) * Math.min(1, (7 - o.t) * 2); cela(o.x, o.y, 58, '#ffe08a', '#e79a1c', k); X.globalAlpha = k; X.fillStyle = '#fffdf2'; X.strokeStyle = '#d9b76a'; X.lineWidth = 2; X.beginPath(); X.ellipse(o.x, o.y, 7, 19, .5, 0, TAU); X.fill(); X.stroke(); X.globalAlpha = 1 }
    for (const s of G.itens) { const k = Math.min(1, s.t * 3); cela(s.x, s.y, 58, '#7a4a1c', '#3a1d08', k); X.globalAlpha = (1 - s.p) * k; for (let i = 0; i < 7; i++) { X.fillStyle = ['#2a1405', '#573312', '#6e6a2c'][i % 3]; X.beginPath(); X.ellipse(s.x + Math.cos(i * 2.4 + s.f) * 25, s.y + Math.sin(i * 2.4 + s.f) * 25, 11 - i % 3 * 2, 8, i, 0, TAU); X.fill() } X.globalAlpha = 1; X.strokeStyle = '#fff'; X.lineWidth = 3; X.globalAlpha = .4 + Math.sin(G.t * 5) * .3; hexa(s.x, s.y, 66); X.stroke(); X.globalAlpha = 1 }
  }
  if (m.tipo === 'nutrir') {
    poe('mel', G.pote.x - 50, G.pote.y, 125); poe('polen', G.pote.x + 52, G.pote.y + 28, 105); if (!B.carga.length) { X.strokeStyle = '#fff'; X.lineWidth = 4; X.setLineDash([12, 10]); X.lineDashOffset = -G.t * 30; X.beginPath(); X.ellipse(G.pote.x, G.pote.y, 135, 100, 0, 0, TAU); X.stroke(); X.setLineDash([]) }
    for (const l of G.larvas) { const fraca = l.com < 3 && l.fome < .3; poe('larva', l.x, l.y, 128 + l.com * 7, fraca ? Math.sin(G.t * 30) * .04 : 0); if (l.fecha) { cela(l.x, l.y, 68, '#ffe7a6', '#d98e22', l.fecha) } else { X.fillStyle = '#2b1405'; X.beginPath(); X.roundRect(l.x - 52, l.y + 74, 104, 18, 9); X.fill(); X.fillStyle = fraca ? '#ff5a3c' : l.fome < .6 ? '#ffb81c' : '#7ccf3c'; X.beginPath(); X.roundRect(l.x - 49, l.y + 77, Math.max(8, 98 * l.fome), 12, 6); X.fill(); for (let i = 0; i < 3; i++) { X.fillStyle = i < l.com ? '#ffe27a' : '#2b140599'; X.beginPath(); X.arc(l.x - 22 + i * 22, l.y + 106, 8, 0, TAU); X.fill() } } }
  }
  if (m.tipo === 'cera') {
    for (const c of G.celas) { if (c.cheia) cela(c.x, c.y, 58, '#ffe08a', '#e79a1c', 1, 1 - c.cheia); else { X.fillStyle = '#2b140559'; hexa(c.x, c.y, 54); X.fill(); X.setLineDash([12, 9]); X.strokeStyle = B.carga.length ? '#fff' : '#ffffff99'; X.lineWidth = 4; X.stroke(); X.setLineDash([]) } }
    for (const c of G.itens) cera(c.x, c.y, 26, c.f * 1.5);
  }
  for (const p of G.pings || []) p.im === 'mel' ? poe('nectar', p.x, p.y, 34 * Math.min(1, 1.2 - Math.max(0, p.t))) : poe('agua', p.x, p.y, 36 * Math.min(1, 1.2 - Math.max(0, p.t)));
  for (const z of G.zangoes || []) poe('zangao', z.x, z.y, 150, Math.sin(z.f * 5) * .05, z.vx > 0 ? -1 : 1, 1 + Math.sin(tq * 50) * .012);
  if (m.tipo === 'guarda') for (const v of G.itens) { if (v.ir) { abelha(v.x, v.y, 92, v.dx > 0 ? 1 : -1, 0, { f: v.f, polen: 'margarida' }); poe('nectar', v.x, v.y - 58, 18) } else poe('vespa', v.x, v.y, 138, (v.g || 0) + Math.sin(v.f * 9) * .05, v.dx > 0 ? -1 : 1, 1 + Math.sin(tq * 55) * .03) }
  // a jogadora
  const pisca = B.inv > 0 && Math.sin(tq * 32) > 0 ? .45 : 1;
  if (B.guarda) poe('guarda', B.x, B.y, 165, B.inc, B.dir, 1 + Math.sin(tq * 55) * .025, pisca); else abelha(B.x, B.y, 122, B.dir, B.inc, { polen: B.polen, al: pisca });
  if (B.mel > 0) poe('nectar', B.x, B.y - 50, 26); if (B.carga[0] === 'cera') cera(B.x, B.y + 42, 18, 0);
  if (B.anel > .02) anel(B.x, B.y - 74, 19, B.anel); if (B.preso) { anel(B.x, B.y - 95, 30, B.luta / 1000, '#fff'); escreve('Balance!', B.x, B.y - 150, 34, '#fff') }
  for (const v of G.vespas) if (naTela(v.x, 100)) { poe('vespa', v.x, v.y, 128, v.e === 'caca' ? -.12 * Math.sign(-v.vx || 1) : 0, v.vx > 0 ? -1 : 1, 1 + Math.sin(tq * 55) * .03); if (v.e === 'caca') escreve('!', v.x, v.y - 74, 42, '#ff5a3c') }
  if (G.ave && G.ave.t <= 0) poe('ave', G.ave.x, G.ave.yy || G.ave.y, 275, Math.sin(G.ave.t * 9) * .05, -G.ave.d, 1 + Math.sin(G.ave.t * 22) * .09);
  for (const f of fx) { const k = f.t / f.d; if (f.s) { X.globalAlpha = Math.min(1, (1 - k) * 2.5); escreve(f.s, f.x, f.y, 34 + Math.sin(Math.min(1, k * 5) * Math.PI) * 10, f.cor) } else if (f.im) f.im === 'cera' ? cera(f.x, f.y, 18, f.t * 6) : poe(f.im, f.x, f.y, 30, f.cai ? f.t * 6 : 0); else { X.globalAlpha = 1 - k; X.fillStyle = f.cor; X.beginPath(); X.arc(f.x, f.y, f.r * (1 - k * .5), 0, TAU); X.fill() } X.globalAlpha = 1 }
  for (const n of G.nuvens) if (naTela(n.x, 260)) { const k = n.k ?? 1; if (k > .05) { X.globalAlpha = k * .16; X.fillStyle = '#5b7f9c'; X.fillRect(n.x - 125, n.y + 50, 250, G.H); X.globalAlpha = k * .7; X.strokeStyle = '#d8efff'; X.lineWidth = 2.5; X.beginPath(); for (let i = 0; i < 34; i++) { const x = n.x - 122 + (i * 71) % 244, y = n.y + 60 + ((i * 197 + G.t * 1050) % (G.H - n.y - 60)); X.moveTo(x, y); X.lineTo(x - 5, y + 32) } X.stroke(); X.globalAlpha = 1 } X.save(); X.beginPath(); X.rect(n.x - 220, n.y - 170, 440, k > .5 ? 400 : 255); X.clip(); poe('nuvem', n.x, n.y + 40, 330); X.restore() }
  // poeira dourada no ar e folhagem da frente
  X.fillStyle = '#fff6c0'; for (const p of G.po) { const x = cam.x + ((p.x * VW * 1.3 + G.t * 9 - cam.x * .25) % (VW + 20) + VW + 20) % (VW + 20) - 10, y = cam.y + (p.y * VH + Math.sin(G.t * .7 + p.f) * 24 + VH) % VH; X.globalAlpha = .35 + Math.sin(G.t * 2 + p.f) * .25; X.beginPath(); X.arc(x, y, p.r, 0, TAU); X.fill() } X.globalAlpha = 1;
  for (const f of G.frente) { const x = f.x - cam.x * .38; if (x > cam.x - 200 && x < cam.x + VW + 200) poe(f.im, x, G.H + f.h + (cam.y - (G.H - VH)) * -.3, f.s, f.r + Math.sin(G.t + f.x) * .03, 1, 1, .92) }
  // daqui para baixo, preso na tela
  X.setTransform(U, 0, 0, U, 0, 0);
  if (G.resta < Infinity && m.fundo !== 'dentro') { const k = lim(1 - G.resta / m.tempo, 0, 1), n = Math.max(0, k - .6) / .4; if (n) { X.fillStyle = `rgba(${mix(255, 40, n) | 0},${mix(120, 30, n) | 0},${mix(40, 90, n) | 0},${n * .32})`; X.fillRect(0, 0, VW, VH) } }
  if (G.chuva > .03) { X.fillStyle = `rgba(30,55,85,${G.chuva * .2})`; X.fillRect(0, 0, VW, VH) }
  if (m.tipo === 'campo' && B.energia < 28) { const a = .25 + Math.sin(G.t * 7) * .15, g = X.createRadialGradient(VW / 2, VH / 2, VH * .3, VW / 2, VH / 2, VH * .62); g.addColorStop(0, '#c8321f00'); g.addColorStop(1, `rgba(200,50,31,${a})`); X.fillStyle = g; X.fillRect(0, 0, VW, VH) }
  if (G.ave && G.ave.t > 0) { const x = G.ave.d > 0 ? 46 : VW - 46, y = lim(G.ave.y - cam.y, 120, VH - 80), k = 1 + Math.sin(tq * 22) * .12; X.fillStyle = '#c8321fdd'; X.beginPath(); X.arc(x, y, 40 * k, 0, TAU); X.fill(); poe('ave', x, y, 66, 0, -G.ave.d); escreve('!', x, y - 62, 44, '#fff') }
  setas(); if (rodando && G.t < 6 && !G.mexeu) dedo();
}
const cera = (x, y, r, a) => { X.save(); X.translate(x, y); X.rotate(a); const g = X.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fffdf0'); g.addColorStop(1, '#f3cf6e'); X.fillStyle = g; X.strokeStyle = '#b98324'; X.lineWidth = 2.5; X.beginPath(); X.ellipse(0, 0, r, r * .62, 0, 0, TAU); X.fill(); X.stroke(); X.restore() };
function cela(x, y, r, c1, c2, k = 1, luz = 0) { if (k <= 0) return; X.globalAlpha = Math.min(1, k); const q = r * (.7 + .3 * k), g = X.createLinearGradient(x - q, y - q, x + q, y + q); g.addColorStop(0, c1); g.addColorStop(1, c2); X.fillStyle = '#6b3a0c'; hexa(x, y + 5, q); X.fill(); X.fillStyle = '#ffc94d'; hexa(x, y, q); X.fill(); X.fillStyle = g; hexa(x, y, q * .82); X.fill(); X.strokeStyle = '#ffffff66'; X.lineWidth = 3; X.beginPath(); X.moveTo(x - q * .55, y - q * .2); X.lineTo(x - q * .55, y - q * .36); X.lineTo(x - q * .12, y - q * .6); X.stroke(); if (luz > 0) { X.globalAlpha = luz; X.fillStyle = '#fff'; hexa(x, y, q); X.fill() } X.globalAlpha = 1 }
// setas na borda apontando o que interessa
function seta(x, y, im) { const sx = x - cam.x, sy = y - cam.y; if (sx > 20 && sx < VW - 20 && sy > 130 && sy < VH - 40) return; const cx = VW / 2, cy = VH / 2, a = Math.atan2(sy - cy, sx - cx), px = lim(cx + Math.cos(a) * 900, 52, VW - 52), k = Math.abs(Math.cos(a)) > .01 ? (px - cx) / Math.cos(a) : 400, py = lim(cy + Math.sin(a) * Math.min(Math.abs(k), 420), 190, VH - 130); X.save(); X.translate(px, py); X.fillStyle = '#2b1405d0'; X.beginPath(); X.arc(0, 0, 33, 0, TAU); X.fill(); X.rotate(a); X.fillStyle = '#ffb81c'; X.beginPath(); X.moveTo(49 + Math.sin(tq * 6) * 3, 0); X.lineTo(31, -14); X.lineTo(31, 14); X.fill(); X.restore(); poe(im, px, py, im === 'nectar' || im === 'agua' ? 28 : 44) }
function setas() {
  const m = G.m; if (m.tipo === 'campo') { if (B.carga.length >= cabe() || B.energia < 35 || (B.carga.length && !m.livre && !Object.keys(G.ok).some(k => k !== 'poli' && aindaPrecisa(k)))) return seta(PORTA.x, PORTA.y, 'favo'); const q = [...G.flores.filter(f => f.cheia && (aindaPrecisa(DA[f.esp]) || ('poli' in G.ok && G.ok.poli < m.meta.poli && f.esp === m.cultura))), ...G.aguas.filter(a => a.cheia && aindaPrecisa('agua'))].sort((a, b) => dist(a.x, a.y, B.x, B.y) - dist(b.x, b.y, B.x, B.y))[0]; if (q) seta(q.x, q.y, q.esp || 'agua') }
  if (m.tipo === 'nutrir') { if (!B.carga.length) return seta(G.pote.x, G.pote.y, 'polen'); const l = G.larvas.filter(l => l.com < 3).sort((a, b) => a.fome - b.fome)[0]; if (l) seta(l.x, l.y, 'larva') }
  if (m.tipo === 'limpar' && G.itens[0]) { const c = [...G.itens].sort((a, b) => dist(a.x, a.y, B.x, B.y) - dist(b.x, b.y, B.x, B.y))[0]; seta(c.x, c.y, 'favo') }
  if (m.tipo === 'guarda') for (const v of G.itens) if (!v.ir && !v.sai) seta(v.x, v.y, 'vespa');
}
function dedo() { if (T || Object.keys(teclas).length) { G.mexeu = 1; return } const k = (G.t * .7) % 1, x = VW / 2 + Math.sin(k * TAU) * 90, y = VH * .74; X.fillStyle = '#ffffffd8'; X.strokeStyle = '#43210a'; X.lineWidth = 5; X.beginPath(); X.arc(x, y, 30, 0, TAU); X.fill(); X.stroke(); escreve('Arraste o dedo', VW / 2, y + 70, 36, '#fff') }
function desenhaDanca() {
  const d = G.danca, cx = VW / 2, k = d.gira * d.gira * (3 - 2 * d.gira), W = Math.max(VW, VH * 2 / 3); X.drawImage(IM.dentro, (VW - W) / 2, 0, W, W * 1.5);
  // mapa visto de cima; depois da dança ele gira até o sol ficar para cima
  const my = 285, r = Math.min(130, VW * .29), gira = -Math.atan2(Math.sin(d.sol), Math.cos(d.sol)) * k; X.save(); X.translate(cx, my); X.fillStyle = '#43210a'; X.beginPath(); X.arc(0, 0, r + 9, 0, TAU); X.fill(); const g = X.createRadialGradient(-30, -40, 10, 0, 0, r); g.addColorStop(0, '#b5dc5c'); g.addColorStop(1, '#5d9a2e'); X.fillStyle = g; X.beginPath(); X.arc(0, 0, r, 0, TAU); X.fill();
  X.strokeStyle = '#ffffff40'; X.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + gira; X.beginPath(); X.moveTo(Math.sin(a) * 34, -Math.cos(a) * 34); X.lineTo(Math.sin(a) * (r - 6), -Math.cos(a) * (r - 6)); X.stroke() }
  const p = (a, q) => [Math.sin(a + gira) * q, -Math.cos(a + gira) * q], [sx, sy] = p(d.sol, r + 2), [fx0, fy0] = p(d.flor, r * .8); X.setLineDash([8, 7]); X.lineWidth = 5; X.strokeStyle = '#ffe27a'; X.beginPath(); X.moveTo(0, 0); X.lineTo(sx, sy); X.stroke(); X.strokeStyle = '#fff'; X.beginPath(); X.moveTo(0, 0); X.lineTo(fx0, fy0); X.stroke(); X.setLineDash([]);
  X.fillStyle = '#ffb81c'; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + tq * .4; X.beginPath(); X.moveTo(sx + Math.cos(a) * 40, sy + Math.sin(a) * 40); X.lineTo(sx + Math.cos(a + .2) * 26, sy + Math.sin(a + .2) * 26); X.lineTo(sx + Math.cos(a - .2) * 26, sy + Math.sin(a - .2) * 26); X.fill() } X.fillStyle = '#ffe27a'; X.strokeStyle = '#e28600'; X.lineWidth = 4; X.beginPath(); X.arc(sx, sy, 25, 0, TAU); X.fill(); X.stroke(); poe(d.esp, fx0, fy0, 64); poe('favo', 0, 0, 54); X.restore();
  // pista de dança
  const py = 705; for (const [i, [x, y]] of d.publico.entries()) { const pu = d.fase === 'danca' && d.certo && d.t > 1.4 ? Math.abs(Math.sin(tq * 11 + i)) * 26 : Math.sin(tq * 2 + i) * 4, ax = cx + lim(x, -VW / 2 + 48, VW / 2 - 48); abelha(ax, y + 30 - pu, 92, x > 0 || i === 4 ? -1 : 1, 0, { f: i }) }
  const linha = (a, q, cor, tr) => { X.save(); X.translate(cx, py); X.rotate(a); X.strokeStyle = cor; X.lineWidth = 9; X.lineCap = 'round'; if (tr) X.setLineDash([2, 18]); X.beginPath(); X.moveTo(0, q * .8); X.lineTo(0, -q); X.stroke(); X.setLineDash([]); X.fillStyle = cor; X.beginPath(); X.moveTo(0, -q - 26); X.lineTo(-17, -q + 4); X.lineTo(17, -q + 4); X.fill(); X.restore() };
  if (d.fase === 'pede') { if (d.n === 0 || G.golpes > 1) linha(d.rel, 105, '#ffffffb0', 1); else { X.globalAlpha = .5; linha(0, 105, '#ffe27a', 1); X.globalAlpha = 1 } let a = 0, x = cx, y = py; if (T && d.ini) { const dx = T.x - d.ini.x, dy = T.y - d.ini.y; if (Math.hypot(dx, dy) > 24) { a = Math.atan2(dx, -dy); linha(a, 110, '#ffb81c') } } X.save(); X.translate(x, y); X.rotate(a - Math.PI / 2 + .25); abelha(0, 0, 120, 1, 0); X.restore(); escreve(d.n === 0 ? 'Risque seguindo a linha' : 'Risque para onde fica a flor', cx, 480, 31, '#fff') }
  else { const c = (d.t * 1.5) % 1.5, reta = c < .8; let lx, ly, a = d.ang; if (reta) { const q = mix(70, -90, c / .8); lx = Math.sin(a) * -q + Math.cos(a) * Math.sin(tq * 45) * 9; ly = Math.cos(a) * q + Math.sin(a) * Math.sin(tq * 45) * 9 } else { const q = (c - .8) / .7, l = (d.t * 1.5 / 1.5 | 0) % 2 ? 1 : -1, u = Math.sin(q * Math.PI) * 62 * l, v = mix(-90, 70, q); lx = -Math.sin(a) * v + Math.cos(a) * u; ly = Math.cos(a) * v + Math.sin(a) * u } linha(a, 105, d.certo || d.t < 1.5 ? '#ffb81c' : '#ff6a4a'); if (!d.certo && d.t > 1.5) linha(d.rel, 110, '#fff', 1); X.save(); X.translate(cx + lx, py + ly); X.rotate(a - Math.PI / 2 + .25 + Math.sin(tq * 45) * .1); abelha(0, 0, 120, 1, 0); X.restore() }
  for (const f of fx) if (!f.s && !f.im) { X.globalAlpha = 1 - f.t / f.d; X.fillStyle = f.cor; X.beginPath(); X.arc(f.x, f.y, f.r, 0, TAU); X.fill(); X.globalAlpha = 1 }
}
function menuVivo() { const H = 1100, W = Math.max(VW, H * 2 / 3), px = Math.sin(tq * .25) * .5 + .5, x0 = -(W - VW) * mix(.45, .95, px); X.drawImage(IM.colmeia, x0, -40, W, Math.max(H, W * 1.5)); const hx = x0 + W * .632, hy = -40 + H * .3; for (let i = 0; i < 4; i++) { const a = tq * (.7 + i * .2) + i * 1.9; abelha(hx + Math.cos(a) * (80 + i * 30), hy + 50 + Math.sin(a * 1.7) * 60, 42 + i * 5, Math.sin(a) > 0 ? -1 : 1, 0, { f: i }) } const a = tq * .8, c = Math.cos(a); abelha(VW / 2 + Math.sin(a) * VW * .22, 560 + Math.sin(a * 2) * 46, 215, c > 0 ? 1 : -1, Math.cos(a * 2) * .13, { polen: 'margarida' }) }

// ---------- painel do alto
function chips(pula) { if (G.m.livre) { $('chips').innerHTML = `<span class="chip ${pula ? 'pula' : ''}"><img src="img/mel.webp" alt="">${G.pts}</span><span class="chip"><img src="img/favo.webp" alt="">recorde ${S.rec[G.m.fundo] || 0}</span>`; return } $('chips').innerHTML = Object.keys(G.ok).map(k => { const n = k === 'poli' && G.m.cultura ? G.m.cultura : ICONE[k]; return `<span class="chip ${G.ok[k] >= G.m.meta[k] ? 'ok' : ''} ${pula === k ? 'pula' : ''}"><img src="img/${n}.webp" alt="">${G.ok[k]}/${G.m.meta[k]}</span>` }).join('') }
const temPapo = () => ['campo', 'nutrir', 'cera'].includes(G.m.tipo), espaco = () => G.m.tipo === 'campo' ? cabe() : 3;
function papo() { $('papo').hidden = !temPapo(); if (!temPapo()) return; const n = espaco(); $('papo').className = B.carga.length >= n ? 'cheio' : ''; $('papo').innerHTML = Array.from({ length: n }, (_, i) => `<span>${B.carga[i] ? `<img src="img/${B.carga[i] === 'cera' ? 'favo' : B.carga[i]}.webp" alt="">` : ''}</span>`).join('') }
function barras() { const e = $('ene'), campo = G.m.tipo === 'campo'; if (campo) { const k = Math.max(0, B.energia / energiaMax()); e.firstElementChild.style.transform = `scaleX(${k})`; e.classList.toggle('baixa', k < .28) } else { const k = Math.max(0, G.resta / G.m.tempo); e.firstElementChild.style.transform = `scaleX(${k})`; e.classList.toggle('baixa', k < .2) } if (campo && !G.m.livre) $('dia').firstElementChild.style.transform = `scaleX(${Math.max(0, G.resta / G.m.tempo)})` }

// ---------- laço principal
let ant = 0;
function laco(t) {
  requestAnimationFrame(laco); const dt = Math.min(.034, (t - ant) / 1000 || .016); ant = t; tq += dt; passo(dt); desenha();
  Som.quadro(rodando && !!B && !B.preso, rodando && B ? Math.min(1, Math.hypot(B.vx, B.vy) / 430) : 0, rodando && B ? B.carga.length / 8 : 0, rodando && G ? G.chuva : 0);
}
function passo(dt) { if (G && rodando) { atualiza(dt); if (G && rodando) barras() } for (const f of fx) { f.t += dt; if (f.x2 != null) { const k = f.t / f.d; f.x = mix(f.x0, f.x2, k); f.y = mix(f.y0, f.y2, k) - Math.sin(k * Math.PI) * 50 } else { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt } } fx = fx.filter(f => f.t < f.d) }

// ---------- telas
const tela = (h, c) => { const e = $('tela'); e.hidden = !h; e.className = c || ''; e.innerHTML = h || ''; e.scrollTop = 0; if (h) { $('aviso').hidden = true; $('papo').hidden = true } };
const ESTRELA = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.800 9.200l7.100-.9z" fill="${on ? '#ffb81c' : '#b89a68'}" stroke="#43210a" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const MEL = () => `<span class="mel"><img src="img/mel.webp" alt="mel">${S.mel}</span>`, aberta = i => !i || !!S.est[MISSOES[i - 1].id], atual = () => { const i = MISSOES.findIndex(m => !S.est[m.id]); return i < 0 ? MISSOES.length - 1 : i };
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function menu() {
  G = B = null; rodando = false; $('hud').hidden = true; const novo = !Object.keys(S.est).length, i = atual();
  tela(`<div class="cx"><h1 class="tit"><small>Vida de</small>Bicho</h1><div class="sub">Hoje você é a abelha</div></div><div class="cx"><button class="gr" data-a="fase" data-i="${i}">${novo ? 'Nascer abelha' : S.est.cafezal ? 'Jogar de novo' : 'Continuar: dia ' + MISSOES[i].dia}</button><div class="par"><button data-a="mapa">Fases</button><button data-a="livre">Voo livre</button><button data-a="up">Melhorias</button></div><div class="par"><button data-a="mus">Música: ${S.mus ? 'sim' : 'não'}</button><button data-a="som">Som: ${S.som ? 'sim' : 'não'}</button></div>${instalado() ? '' : '<button data-a="inst" id="inst">Instalar no celular</button>'}</div>`, 'menu');
}
function mapa() { G = B = null; rodando = false; $('hud').hidden = true; const at = atual(); tela(`<div class="cx" style="width:min(520px,100%)"><div class="cab"><button data-a="menu">Voltar</button><h2>Fases</h2>${MEL()}</div><div class="favo">${MISSOES.map((m, i) => { const ab = aberta(i), e = S.est[m.id] || 0; return `<button class="fv ${ab ? '' : 'x'} ${i === at && !e ? 'atual' : ''}" data-a="fase" data-i="${i}" ${ab ? '' : 'disabled'} aria-label="${esc(m.nome)}, dia ${m.dia}"><i style="background-image:url(img/m-${m.fundo}.webp)"></i>${ab ? '' : '<svg class="cad" viewBox="0 0 24 24" fill="#fff3d1"><path d="M7 10V7a5 5 0 0110 0v3h1.500v11h-13V10zm2.500 0h5V7a2.500 2.500 0 00-5 0z"/></svg>'}<b>${esc(m.nome)}<u>${ab ? [0, 1, 2].map(k => ESTRELA(k < e)).join('') : 'dia ' + m.dia}</u></b></button>` }).join('')}</div></div>`, 'topo') }
function livre() { tela(`<div class="cx"><div class="cab"><button data-a="menu">Voltar</button><h2>Voo livre</h2>${MEL()}</div><p style="color:#fff">Sem hora para acabar: junte mel, desvie dos perigos e bata seu recorde.</p><div class="amb">${LIVRE.map((l, i) => { const ab = !!S.est[l.pede]; return `<button data-a="voa" data-i="${i}" class="${ab ? '' : 'x'}" ${ab ? '' : 'disabled'} style="background-image:url(img/m-${l.fundo}.webp)"><b>${esc(l.nome)}<small>${ab ? 'recorde ' + (S.rec[l.fundo] || 0) : 'vença a fase para abrir'}</small></b></button>` }).join('')}</div></div>`, 'topo') }
function melhorias() { tela(`<div class="cx"><div class="cab"><button data-a="menu">Voltar</button><h2>Melhorias</h2>${MEL()}</div>${MELHORIAS.map(u => { const n = S.up[u.id], p = PRECO[n]; return `<div class="up"><img src="img/${u.img}.webp" alt=""><div><b>${u.nome}</b><small>${u.txt}</small><div class="niv">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div></div><button data-a="compra" data-i="${u.id}" ${p && S.mel >= p ? '' : 'disabled'}>${p ? p + ' mel' : 'Máximo'}</button></div>` }).join('')}<p style="color:#fff">Você ganha mel vencendo fases e no voo livre.</p></div>`, 'topo') }
let sel = null;
function briefing(m) { sel = m; monta(m); rodando = false; $('hud').hidden = true; tela(`<div class="cx carta"><div class="quem"><img src="img/${m.quem}.webp" alt=""><div><small>Dia ${m.dia} de vida</small><h2>${esc(m.nome)}</h2></div></div><p>${esc(m.fala)}</p><div class="metas">${Object.keys(m.meta).map(k => `<span><img src="img/${k === 'poli' ? m.cultura : ICONE[k]}.webp" alt="">${m.meta[k]} ${NOMEMETA[k]}</span>`).join('')}</div><button class="gr" data-a="vai">Voar!</button><button data-a="mapa">Voltar</button></div>`, 'fundo') }
function comeca(m) { Som.acorda(); sel = m; monta(m); tela(''); $('hud').hidden = false; $('dia').hidden = m.tipo !== 'campo' || !!m.livre; $('ene').lastElementChild.textContent = m.tipo === 'campo' ? 'energia' : 'tempo'; chips(); papo(); rodando = true; barras(); aviso(m.dica, 3.2) }
function pausa() { if (!rodando) return; rodando = false; T = null; tela(`<div class="cx carta"><h2>Pausa</h2><button class="gr" data-a="segue">Continuar</button><button data-a="denovo">Recomeçar a fase</button><div class="par"><button data-a="mus">Música: ${S.mus ? 'sim' : 'não'}</button><button data-a="som">Som: ${S.som ? 'sim' : 'não'}</button></div><button data-a="menu">Sair para o menu</button></div>`, 'fundo') }
function fim(venceu, porque) {
  if (!rodando) return; rodando = false; T = null; $('hud').hidden = true; const m = G.m; clearTimeout(avT);
  if (m.livre) { const rec = G.pts > (S.rec[m.fundo] || 0), g = Math.round(G.pts / 8); if (rec) S.rec[m.fundo] = G.pts; S.mel += g; salva(); rec && G.pts ? Som.ganhou() : Som.perdeu(); tela(`<div class="cx carta"><h2>${rec && G.pts ? 'Novo recorde!' : 'Fim do voo'}</h2><div class="metas"><span><img src="img/mel.webp" alt="">${G.pts} pontos</span><span>recorde ${S.rec[m.fundo] || 0}</span><span>+${g} de mel</span></div><button class="gr" data-a="denovo">Voar de novo</button><button data-a="livre">Escolher outro lugar</button></div>`, 'fundo'); return }
  if (!venceu) { Som.perdeu(); tela(`<div class="cx carta"><div class="quem"><img src="img/${m.quem}.webp" alt=""><h2>Quase lá!</h2></div><p>${esc(porque || '')}</p><div class="metas">${Object.keys(G.ok).map(k => `<span>${G.ok[k]}/${m.meta[k]} ${NOMEMETA[k]}</span>`).join('')}</div><button class="gr" data-a="denovo">Tentar de novo</button><button data-a="mapa">Fases</button></div>`, 'fundo'); return }
  const t = G.resta >= m.tempo * .3, l = G.golpes <= 1, n = 1 + t + l, antes = S.est[m.id] || 0, g = n * 8 + (antes ? 0 : 10); S.est[m.id] = Math.max(antes, n); S.mel += g; salva(); Som.ganhou(); const i = MISSOES.indexOf(m), ult = i === MISSOES.length - 1;
  tela(`<div class="cx carta"><h2 style="text-align:center">${ult ? 'Você viveu a vida da abelha!' : 'Missão cumprida!'}</h2><div class="est">${[0, 1, 2].map(() => ESTRELA(false)).join('')}</div><div class="lis"><div class="s"><span>Missão cumprida</span><b>feito</b></div><div class="${t ? 's' : 'n'}"><span>Sobrou 30% do tempo</span><b>${t ? 'feito' : 'não deu'}</b></div><div class="${l ? 's' : 'n'}"><span>No máximo 1 tropeço</span><b>${l ? 'feito' : G.golpes + ' tropeços'}</b></div></div><div class="fato"><b>Na vida real:</b> ${esc(m.fato)}${ult ? ' Uma operária vive cerca de seis semanas na época de muito trabalho.' : ''}</div><div class="metas"><span><img src="img/mel.webp" alt="">+${g} de mel</span></div>${ult ? '<button class="gr" data-a="livre">Voo livre</button>' : `<button class="gr" data-a="fase" data-i="${i + 1}">Próximo: ${esc(MISSOES[i + 1].nome)}</button>`}<div class="par"><button data-a="denovo">Repetir</button><button data-a="mapa">Fases</button></div></div>`, 'fundo');
  for (let k = 0; k < n; k++) setTimeout(() => { const e = document.querySelectorAll('.est svg')[k]; if (e) { e.outerHTML = ESTRELA(true); Som.estrela(k) } }, 450 + k * 380);
}
let convite = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e });
$('tela').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Som.acorda(); Som.toque(); const { a, i } = b.dataset;
  if (a === 'menu') menu(); else if (a === 'mapa') mapa(); else if (a === 'fase') briefing(MISSOES[+i]); else if (a === 'vai' || a === 'denovo') comeca(sel); else if (a === 'livre') { G = B = null; $('hud').hidden = true; livre() } else if (a === 'voa') comeca(LIVRE[+i]); else if (a === 'up') melhorias();
  else if (a === 'compra') { S.mel -= PRECO[S.up[i]]; S.up[i]++; salva(); Som.ganhou(); melhorias() } else if (a === 'segue') { tela(''); papo(); rodando = true }
  else if (a === 'mus') { S.mus = !S.mus; Som.musica(S.mus); salva(); b.textContent = 'Música: ' + (S.mus ? 'sim' : 'não') } else if (a === 'som') { S.som = !S.som; Som.liga(S.som); salva(); b.textContent = 'Som: ' + (S.som ? 'sim' : 'não') }
  else if (a === 'inst') { if (convite) { convite.prompt(); convite = null } else b.textContent = 'No Chrome: menu ⋮ e "Instalar app"' }
});
$('pau').addEventListener('click', () => { Som.toque(); pausa() });
document.addEventListener('visibilitychange', () => { if (document.hidden) { salva(); pausa() } Som.pausa(document.hidden) });
Som.liga(S.som); Som.musica(S.mus); tam();
carrega.then(() => { menu(); requestAnimationFrame(laco); setTimeout(() => { $('splash').classList.add('fim'); setTimeout(() => $('splash').remove(), 450) }, 500) });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
if (location.hash === '#teste') window.__v = { S, M: MISSOES, L: LIVRE, G: () => G, B: () => B, cam, comeca, briefing, passo, desenha, mapa, menu, livre, melhorias, fim, riscou, PORTA, cabe, DA, aindaPrecisa, mira: (x, y) => { T = { x: x - cam.x, y: y - cam.y, toque: false, id: -1 } }, risca: a => { G.danca.ini = { x: 200, y: 700 }; riscou({ x: 200 + Math.sin(a) * 120, y: 700 - Math.cos(a) * 120 }) }, get rodando() { return rodando }, VW: () => VW };
