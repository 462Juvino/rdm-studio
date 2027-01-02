/* RDM Studio — service worker do app instalável.
   Rede primeiro, sempre: página, propaganda e login nunca vêm de cache velho.
   O cache guarda só o mínimo pra abrir sem internet (home + ícones). */
const CACHE = 'rdm-studio-v1';
const MINIMO = ['./index.html', './manifest.json', './imagens/icon.svg'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(MINIMO)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok && (req.mode === 'navigate' || /\.(?:png|jpg|jpeg|svg|css)$/.test(url.pathname))) {
      const copia = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copia)).catch(() => {});
    }
    return res;
  }).catch(async () => {
    const guardado = await caches.match(req, { ignoreSearch: true });
    if (guardado) return guardado;
    if (req.mode === 'navigate') { const home = await caches.match('./index.html'); if (home) return home; }
    throw new Error('sem rede e sem cache');
  }));
});
