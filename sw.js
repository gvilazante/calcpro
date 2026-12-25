/* CalcPro: service worker mínimo.
   Estratégia: stale-while-revalidate. O app abre do cache na hora, com ou sem rede,
   e a versão nova, baixada em segundo plano, aparece na abertura seguinte. */
'use strict';

const PREFIX = 'calcpro-';
const CACHE = PREFIX + 'v1';
const SHELL = './';
const ASSETS = [SHELL, './manifest.json'];

const scopePath = new URL(self.registration.scope).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  // Apaga só caches antigos do CalcPro: a origem github.io é compartilhada com outros projetos.
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  let key = null;
  if (url.pathname === scopePath || url.pathname === scopePath + 'index.html') key = SHELL;
  else if (url.pathname === scopePath + 'manifest.json') key = './manifest.json';
  if (!key) return;

  const fresh = fetch(key, { cache: 'no-cache' }).then(async (response) => {
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(key, response.clone());
    }
    return response;
  });

  event.waitUntil(fresh.catch(() => {}));
  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(key)).then((cached) => cached || fresh)
  );
});
