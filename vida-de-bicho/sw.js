const CACHE = 'vida-de-bicho-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './sons.js', './missoes.js', './jogo.js', './titulo.woff2', './texto.woff2', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './img/abelha.webp', './img/agua.webp', './img/asa.webp', './img/ave.webp', './img/cafe.webp', './img/cafezal.webp', './img/campo.webp', './img/colmeia.webp', './img/dentro.webp', './img/f-cafe.webp', './img/f-girassol.webp', './img/f-ipe.webp', './img/f-laranja.webp', './img/f-lavanda.webp', './img/f-margarida.webp', './img/favo.webp', './img/girassol.webp', './img/guarda.webp', './img/ipe.webp', './img/laranja.webp', './img/larva.webp', './img/lavanda.webp', './img/m-cafezal.webp', './img/m-campo.webp', './img/m-colmeia.webp', './img/m-dentro.webp', './img/m-pomar.webp', './img/m-riacho.webp', './img/margarida.webp', './img/mel.webp', './img/nectar.webp', './img/nuvem.webp', './img/polen.webp', './img/pomar.webp', './img/rainha.webp', './img/riacho.webp', './img/sapo.webp', './img/teia.webp', './img/vespa.webp', './img/zangao.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('vida-de-bicho-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    }))
  );
});
