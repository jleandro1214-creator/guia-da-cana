const CACHE = "minha-estante-v1", CAPAS = "minha-estante-capas-v1";
const FILES = ["./", "index.html", "livros.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
const FOTOS = ["capas/agulha.webp", "capas/alienista.webp", "capas/amaro.webp", "capas/angustia.webp", "capas/auschwitz.webp", "capas/babilonia.webp", "capas/basilio.webp", "capas/baskerville.webp", "capas/bezos.webp", "capas/bichodaseda.webp", "capas/borgias.webp", "capas/brascubas.webp", "capas/bryson.webp", "capas/cafeesfrie.webp", "capas/caixa.webp", "capas/casmurro.webp", "capas/contosmachado.webp", "capas/crime.webp", "capas/ctc.webp", "capas/dracula.webp", "capas/duque.webp", "capas/esau.webp", "capas/estrategia.webp", "capas/faulkner.webp", "capas/frankenstein.webp", "capas/freud.webp", "capas/fundacao.webp", "capas/gentepobre.webp", "capas/goggins.webp", "capas/guerramundos.webp", "capas/hamlet.webp", "capas/hobbit.webp", "capas/hugo.webp", "capas/ilhatesouro.webp", "capas/ilitch.webp", "capas/impacto.webp", "capas/imperio.webp", "capas/inverno.webp", "capas/jackdaws.webp", "capas/lewis.webp", "capas/lideranca.webp", "capas/lusiadas.webp", "capas/madmen.webp", "capas/maxwell.webp", "capas/medico.webp", "capas/meditacoes.webp", "capas/metamorfose.webp", "capas/mochileiro.webp", "capas/noites.webp", "capas/orwell.webp", "capas/pequenoprincipe.webp", "capas/pinker.webp", "capas/poesiabrasil.webp", "capas/precisoamor.webp", "capas/principe.webp", "capas/processo.webp", "capas/queda.webp", "capas/quincas.webp", "capas/raizes.webp", "capas/rebelmoon.webp", "capas/reliquia.webp", "capas/republica.webp", "capas/rosa.webp", "capas/sagan.webp", "capas/segundafundacao.webp", "capas/semfim.webp", "capas/seneca.webp", "capas/shakespearebox.webp", "capas/shapiro.webp", "capas/sherlock.webp", "capas/simic.webp", "capas/solparatodos.webp", "capas/sonetos.webp", "capas/tecnologia.webp", "capas/terralua.webp", "capas/trescorpos.webp", "capas/tronos.webp", "capas/ventos.webp", "capas/vermelho.webp", "capas/vespa.webp", "capas/vieira.webp", "capas/vintemil.webp", "capas/viola.webp", "capas/vocacao.webp"];
self.addEventListener("install", e => { e.waitUntil(Promise.all([
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))),
  caches.open(CAPAS).then(async c => { const tem = new Set((await c.keys()).map(r => r.url)); return c.addAll(FOTOS.filter(f => !tem.has(new URL(f, self.registration.scope).href))); })
]).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("minha-estante-") && k !== CACHE && k !== CAPAS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, {cache: "no-store"}).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put("./", cp)); } return r; })
      .catch(() => caches.match("./").then(r => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
