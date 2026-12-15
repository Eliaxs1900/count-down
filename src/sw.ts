/*!
 * Pleno · sw.ts (service worker)
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Guarda la app para que funcione sin conexión. scripts/build.ts rellena
 * la versión y la lista de ficheros al compilar.
 */
/// <reference lib="webworker" />

const sw = self as unknown as ServiceWorkerGlobalScope;
const VERSION = '__VERSION__';
const ASSETS: string[] = ['__ASSETS__'];
const CACHE = `pleno-${VERSION}`;

sw.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => sw.skipWaiting()),
  );
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pleno-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => sw.clients.claim()),
  );
});

sw.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== sw.location.origin) return;

  // Páginas: primero la red (para recibir versiones nuevas); sin red, la copia.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(async () => (await caches.match('./index.html')) ?? (await caches.match('./')) ?? Response.error()),
    );
    return;
  }

  // Lo demás: primero la copia versionada.
  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ??
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            void caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});

// Tocar el aviso de «¡Tiempo!» vuelve a la app.
sw.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    sw.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => 'focus' in c);
      return open ? open.focus() : sw.clients.openWindow('./');
    }),
  );
});
