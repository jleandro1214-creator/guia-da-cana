// Sons do Vida de Bicho: tudo gerado na hora, sem arquivo de áudio.
const Som = (() => {
  let ac, bus, mus, zum, zg, zf, ch, cg, passo = 0, prox = 0, ligado = true, comMusica = true;
  const PENTA = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
  const nota = (f, d = .2, at = 0, tp = 'triangle', g = .1, f2, saida) => {
    if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at;
    o.type = tp; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(v).connect(saida || bus); o.start(t); o.stop(t + d + .02);
  };
  const ruido = seg => { const b = ac.createBuffer(1, ac.sampleRate * seg, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b };
  const sopro = (d, f, g, f2) => { if (!ac) return; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = ruido(d); l.type = 'bandpass'; l.Q.value = .9; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(l).connect(v).connect(bus); s.start(t) };
  const S = {
    acorda() {
      if (ac) { if (ac.state !== 'running') ac.resume(); return }
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
      bus = ac.createGain(); bus.gain.value = ligado ? .9 : 0; bus.connect(ac.destination);
      mus = ac.createGain(); mus.gain.value = comMusica ? .55 : 0; mus.connect(bus);
      zum = ac.createOscillator(); zum.type = 'sawtooth'; zf = ac.createBiquadFilter(); zf.type = 'lowpass'; zf.frequency.value = 620; zg = ac.createGain(); zg.gain.value = 0;
      const tr = ac.createOscillator(), tg = ac.createGain(); tr.frequency.value = 23; tg.gain.value = 9; tr.connect(tg).connect(zum.frequency); tr.start(); zum.connect(zf).connect(zg).connect(bus); zum.start();
      ch = ac.createBufferSource(); ch.buffer = ruido(3); ch.loop = true; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1700; cg = ac.createGain(); cg.gain.value = 0; ch.connect(hp).connect(cg).connect(bus); ch.start();
    },
    liga(v) { ligado = v; if (bus) bus.gain.value = v ? .9 : 0 }, musica(v) { comMusica = v; if (mus) mus.gain.value = v ? .55 : 0 },
    pausa(v) { if (ac) v ? ac.suspend() : ac.resume() },
    // chamar a cada quadro: velocidade de 0 a 1, carga de 0 a 1, chuva de 0 a 1
    quadro(voando, vel, carga, chuva) {
      if (!ac || ac.state !== 'running') return; const t = ac.currentTime;
      zg.gain.setTargetAtTime(voando ? .022 + vel * .03 : 0, t, .08); zum.frequency.setTargetAtTime(205 + vel * 75 - carga * 38, t, .09); cg.gain.setTargetAtTime(chuva * .07, t, .2);
      if (comMusica) {
        if (prox < t) prox = t + .05;
        while (prox < t + .25) { // marimba tranquila, sorteada dentro da escala
          const at = prox - t, c = (passo >> 4) % 4, base = [131, 110, 175, 196][c], k = passo % 16;
          if (k % 8 === 0) nota(base, 1.5, at, 'sine', .11, 0, mus);
          if (k % 4 === 2) nota(base * 1.5, .5, at, 'sine', .05, 0, mus);
          if ([0, 3, 6, 8, 11, 14].includes(k) && Math.random() < .8) { const f = PENTA[(c * 2 + [0, 2, 4, 5, 3, 1][(k / 3) | 0] + (Math.random() * 3 | 0)) % PENTA.length]; nota(f, .5, at, 'sine', .07, 0, mus); nota(f * 4, .09, at, 'sine', .014, 0, mus) }
          passo++; prox += .2;
        }
      }
    },
    nectar(n) { const f = PENTA[Math.min(9, 3 + n)]; nota(f, .28, 0, 'sine', .2); nota(f * 2, .2, .05, 'sine', .08) },
    poliniza(n) { [0, 2, 4].forEach((k, i) => nota(PENTA[Math.min(9, k + n)] * 2, .3, i * .07, 'triangle', .1)) },
    entrega(i) { nota(392 * Math.pow(1.122, i), .18, 0, 'triangle', .16); nota(196, .1, 0, 'sine', .12) },
    golpe() { nota(220, .28, 0, 'sawtooth', .13, 70); sopro(.2, 900, .3, 200) },
    gruda() { nota(520, .35, 0, 'sine', .14, 160) },
    solta() { nota(300, .22, 0, 'triangle', .15, 900) },
    ave() { nota(1500, .14, 0, 'square', .03, 2100); nota(1900, .1, .2, 'square', .025, 1500); nota(1700, .32, .34, 'square', .035, 2500) },
    vespa() { nota(150, .4, 0, 'sawtooth', .07, 210) },
    sapo() { nota(130, .14, 0, 'square', .07, 95); nota(120, .2, .17, 'square', .07, 85) },
    lingua() { sopro(.16, 1800, .35, 500) },
    limpa() { sopro(.13, 2600, .16, 3800); nota(880, .22, .05, 'sine', .11); nota(1175, .25, .12, 'sine', .09) },
    erro() { nota(200, .18, 0, 'triangle', .16, 150); nota(150, .3, .15, 'triangle', .16, 110) },
    toque() { nota(620, .07, 0, 'triangle', .09) },
    estrela(i) { nota([523, 659, 784][i], .55, 0, 'triangle', .17); nota([1047, 1319, 1568][i], .4, .04, 'sine', .09) },
    ganhou() { [523, 659, 784, 1047].forEach((f, i) => nota(f, .4, i * .12, 'triangle', .14)) },
    perdeu() { [392, 349, 294, 262].forEach((f, i) => nota(f, .4, i * .18, 'triangle', .13)) },
  };
  return S;
})();
