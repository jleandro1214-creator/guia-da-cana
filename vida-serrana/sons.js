// Sons dos jogos (Pé na Estrada, Corre Serrana, Vida em Serrana, Rota da Vinhaça): tudo gerado na hora, sem arquivo de áudio.
// O mesmo arquivo fica nas quatro pastas. Sons.toca(nome) = som único; Sons.laco(nome, volume, ritmo) = chamar a cada quadro;
// Sons.musica(nome) = escolhe a música; Sons.quadro(ligado) = chamar no fim de cada quadro.
{
let ac, bus, cx, geral, vivo = false, quer = '', ritmo = 1, tocando = null, previaAte = 0, ligadoAntes = false;
const T = (f, d = .12, at = 0, tp = 'triangle', g = .09, f2) => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = tp; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v).connect(bus); o.start(t); o.stop(t + d) };
const H = (f, d, at = 0, tp = 'sawtooth', g = .06, cut = 1800) => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; o.type = tp; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = cut; v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + .03); v.gain.setValueAtTime(g, t + d - .06); v.gain.linearRampToValueAtTime(.0001, t + d); o.connect(l).connect(v).connect(bus); o.start(t); o.stop(t + d + .02) };
const N = (d, at = 0, tipo = 'lowpass', f = 800, q = .7, g = .2, f2, ent = .005, sai) => { const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; s.buffer = b; l.type = tipo; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + ent); if (sai) v.gain.setValueAtTime(g, t + d - sai); v.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(l).connect(v).connect(bus); s.start(t) };

// ---------- sons únicos
const UM = {
  buzina: () => [0, .3].forEach(a => { H(400, .2, a, 'sawtooth', .07, 2200); H(505, .2, a, 'sawtooth', .07, 2200) }),
  caminhao: () => [147, 185, 220].forEach(f => H(f, 1.1, 0, 'sawtooth', .07, 1300)),
  transito: () => { H(400, .2, 0, 'sawtooth', .035, 1600); H(505, .2, 0, 'sawtooth', .035, 1600) },
  trim: () => [0, .09, .18].forEach(a => { T(2100, .35, a, 'sine', .07); T(3150, .22, a, 'sine', .035) }),
  re: () => H(1150, .4, 0, 'square', .03, 2600),
  chave: () => [0, .8].forEach(a => { for (let i = 0; i < 16; i++) N(.03, a + i * .035, 'bandpass', 1500, 2, .4); H(190, .56, a, 'sawtooth', .05, 1500) }),
  esvazia: () => { N(.12, 0, 'lowpass', 2200, .7, .6); N(1.7, .1, 'bandpass', 4200, 2, .28, 1300, .02) },
  trovao: () => { N(.35, 0, 'lowpass', 900, .7, .3, 200); N(3, .1, 'lowpass', 260, .7, .75, 60, .15) },
  sino: () => [0, 1.6, 3.2].forEach(a => [[262, 2.2, .1], [524, 1.7, .07], [629, 1.3, .05], [786, 1, .04], [1100, .6, .03]].forEach(([f, d, g]) => T(f, d, a, 'sine', g))),
  passo: () => { N(.07, 0, 'bandpass', 780 + Math.random() * 260, 1, .16); T(110, .06, 0, 'sine', .06, 60) },
  bomba: () => { H(58, 2.2, 0, 'sawtooth', .09, 300); for (let i = 0; i < 16; i++) T(300 + Math.random() * 260, .07, i * .125 + .1, 'sine', .05, 700); T(1200, .07, 2.25, 'square', .05) },
};
// ---------- sons contínuos: [segundos, desenho do som]
const LACOS = {
  vento: [4, d => N(d, 0, 'bandpass', 620, .8, .32)],
  chuva: [4, d => { N(d, 0, 'highpass', 1800, .5, .09); for (let i = 0; i < d * 12; i++) N(.02, Math.random() * (d - .1), 'bandpass', 2500 + Math.random() * 3000, 5, .22) }],
  agua: [3, d => { N(d, 0, 'bandpass', 2600, .6, .16); for (let i = 0; i < d * 7; i++) T(500 + Math.random() * 500, .05, Math.random() * (d - .1), 'sine', .035, 1200) }],
  bomba: [2, d => { H(58, d + .2, 0, 'sawtooth', .09, 300); for (let i = 0; i * .125 < d - .1; i++) T(300 + (i * 97) % 260, .07, i * .125, 'sine', .05, 700) }],
  corrente: [1.02, d => { for (let i = 0; i * .085 < d; i++) N(.02, i * .085, 'bandpass', 3600, 3, .5) }],
  vassoura: [1.1, d => { for (let i = 0; i * .55 < d; i++) N(.4, i * .55, 'bandpass', 2400, .8, .2, i % 2 ? 1700 : 3400, .13) }],
};
// ---------- músicas: [segundos exatos da volta, desenho da música]
const MUS = {
  viola: [12.8, () => { const A = [[196, 247, 294, 392], [262, 330, 392, 523], [294, 370, 440, 587], [196, 247, 294, 392]]; for (let c = 0; c < 8; c++) { const x = A[c % 4]; T(x[0] / 2, 1.2, c * 1.6, 'triangle', .12); [0, 1, 2, 3, 2, 1, 2, 3].forEach((n, i) => { T(x[n], .55, c * 1.6 + i * .2, 'triangle', .07); T(x[n] * 2, .3, c * 1.6 + i * .2 + .012, 'sawtooth', .012) }) } }],
  forro: [12.96, () => { const L = [659, 0, 784, 659, 587, 0, 523, 587, 659, 659, 587, 523, 440, 0, 0, 0, 523, 0, 659, 523, 494, 0, 440, 494, 523, 494, 440, 392, 440, 0, 0, 0]; for (let k = 0; k < 96; k++) { const a = k * .135, i = k % 8; if (i === 0 || i === 3) T(95, .22, a, 'sine', .28, 48); if (i === 6) N(.05, a, 'bandpass', 1500, 1, .2); T(4300, i % 4 === 2 ? .16 : .04, a, 'sine', .02); const f = L[k % 32]; if (f && k > 15) H(f, .13, a, 'sawtooth', .035, 2200) } }],
  eletro: [14.976, () => { const B = [55, 55, 65, 73]; for (let k = 0; k < 128; k++) { const a = k * .117, c = B[(k / 16 | 0) % 4]; if (k % 4 === 0) T(130, .2, a, 'sine', .32, 42); if (k % 8 === 4) N(.13, a, 'bandpass', 1900, .8, .25); if (k % 2) N(.03, a, 'highpass', 7000, .7, .1); if (k % 4) H(c, .1, a, 'sawtooth', .12, 500); if (k > 31 && [0, 3, 6, 10, 13].includes(k % 16)) T(c * 8, .16, a, 'square', .025) } }],
  noite: [13.6, () => { [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]].forEach((x, c) => { x.forEach(f => H(f, 3.4, c * 3.4, 'triangle', .045, 900)); [2, 1, 0, 1].forEach((n, i) => T(x[n] * 2, 1.1, c * 3.4 + i * .8, 'sine', .06)) }) }],
};
const VOL = { viola: .5, forro: .34, eletro: .26, noite: .5 }, NOMES = { viola: 'moda de viola', forro: 'forró', eletro: 'eletrônica', noite: 'noite calma', nada: 'desligada', orig: 'a de sempre', auto: 'automática' };

// grava um trecho fora do som ao vivo e emenda o fim no começo, para repetir sem estalo
const feitos = {}, grava = (nome, seg, f, musica) => feitos[nome] ??= (async () => { const sr = 44100, extra = musica ? 1.5 : .25, n = Math.round(seg * sr), e = Math.round(extra * sr), of = new OfflineAudioContext(1, n + e, sr), a0 = ac, b0 = bus; ac = of; bus = of.createGain(); bus.connect(of.destination); f(seg + extra); ac = a0; bus = b0; const x = (await of.startRendering()).getChannelData(0), b = cx.createBuffer(1, n, sr), y = b.getChannelData(0); y.set(x.subarray(0, n)); for (let i = 0; i < e; i++) { const k = i / e; y[i] = musica ? y[i] + x[n + i] : y[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k) } return b })();
const fonte = (b, nome) => { const s = cx.createBufferSource(), g = cx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(geral); s.start(); return { s, g, nome, visto: 0 } };
const abre = () => { if (cx) return true; try { cx = new (window.AudioContext || window.webkitAudioContext)(); geral = cx.createGain(); const c = cx.createDynamicsCompressor(); geral.connect(c).connect(cx.destination); ac = cx; bus = geral; if (!vivo) cx.suspend(); return true } catch (e) { cx = null; return false } };
// o celular só libera som depois de um toque na tela
for (const n of ['pointerup', 'keydown']) addEventListener(n, () => { if (vivo) abre() && cx.state !== 'running' && cx.resume() }, true);
const LA = {}; let q = 0;
const pegaMusica = () => { const m = MUS[quer] ? quer : ''; if (tocando && tocando.nome !== m) { const t = tocando; tocando = null; t.g.gain.setTargetAtTime(0, cx.currentTime, .12); setTimeout(() => { try { t.s.stop() } catch (e) { } t.g.disconnect() }, 700) } if (m && !tocando) grava('m_' + m, MUS[m][0], MUS[m][1], true).then(b => { if (quer !== m || tocando) return; tocando = fonte(b, m); tocando.s.playbackRate.value = ritmo; tocando.g.gain.setTargetAtTime(VOL[m], cx.currentTime, .25) }).catch(() => { }) };
const Sons = window.Sons = {
  NOMES,
  toca(n) { if (!vivo || !abre()) return; try { ac = cx; bus = geral; UM[n]() } catch (e) { } },
  laco(n, v = 1, r = 1) { if (!vivo || !cx) return; const l = LA[n]; if (!l) { LA[n] = { nome: n }; grava(n, LACOS[n][0], LACOS[n][1]).then(b => { LA[n] = fonte(b, n) }).catch(() => { }); return } if (!l.s) return; l.visto = q; l.g.gain.setTargetAtTime(v, cx.currentTime, .09); l.s.playbackRate.value = r },
  musica(n, r = 1) { quer = n; ritmo = r; if (vivo && cx) { if (tocando?.nome !== (MUS[n] ? n : '') || !tocando) pegaMusica(); if (tocando) tocando.s.playbackRate.value = r } },
  quadro(sim) { ligadoAntes = sim; q++; const v = (sim || performance.now() < previaAte) && !document.hidden; if (v !== vivo) { vivo = v; if (v) { if (abre()) { cx.resume(); this.musica(quer, ritmo) } } else if (cx) cx.suspend() } if (cx) for (const k in LA) { const l = LA[k]; if (l.s && l.visto && l.visto < q - 1) { l.visto = 0; l.g.gain.setTargetAtTime(0, cx.currentTime, .09) } } },
  // toca uns segundos da música escolhida mesmo com o jogo parado
  previa(n) { previaAte = performance.now() + 7000; const l = ligadoAntes; vivo = false; this.quadro(l); this.musica(n); setTimeout(() => this.quadro(ligadoAntes), 7100) },
  cala() { previaAte = 0; this.quadro(false) },
  est: () => ({ vivo, quer, estado: cx?.state, tocando: tocando?.nome, lacos: Object.keys(LA).filter(k => LA[k].visto), cx, geral }),
};
document.addEventListener('visibilitychange', () => { if (document.hidden) Sons.quadro(false) });
}
