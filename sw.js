// La página se pide primero a la red (así llegan las versiones nuevas) y queda una copia para usar sin señal.
const CACHE = 'instrumentos-v1', BASE = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/figtree.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); self.skipWaiting(); });
// Solo borra cachés propias: en este dominio también viven Notes, Voces y Motores.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('instrumentos-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Cada pantalla de proceso se guarda aparte, para no reemplazar la copia de la app.
    const raiz = new URL('./', location.href).pathname, app = u.pathname === raiz || u.pathname === raiz + 'index.html', clave = app ? './' : u.pathname;
    if (u.pathname.startsWith(raiz + 'prueba')) return;
    e.respondWith(Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 4000))]).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(clave, c))); } return r; }).catch(() => caches.match(clave).then(r => r || fetch(e.request))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => { if (x.ok) { const c = x.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(e.request, c))); } return x; })));
});
