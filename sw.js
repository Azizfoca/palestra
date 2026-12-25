// Prima la rete, poi la copia salvata: l'app si apre anche senza campo. A ogni modifica aumenta il numero.
const CACHE = 'palestra-v2';
const BASE = ['./', 'index.html', 'app.js', 'benvenuto.js', 'dati.js', 'store.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Solo i vecchi file di questa app: sullo stesso sito può esserci anche l'Armadio, che ha la sua copia.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('palestra-') && k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
