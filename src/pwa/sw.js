// Service worker : garde tout le jeu sur le téléphone, pour jouer sans internet.
// `FICHIERS` et `VERSION` sont remplis à la construction (voir vite.config.ts).
const CACHE = 'coloreve-' + VERSION;

self.addEventListener('install', (e) => {
  // « reload » évite de garder une vieille copie venue du cache du navigateur.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const nom of await caches.keys()) if (nom.startsWith('coloreve-') && nom !== CACHE) await caches.delete(nom);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'prendre-la-suite') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const garde = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return garde ?? fetch(e.request);
  })());
});
