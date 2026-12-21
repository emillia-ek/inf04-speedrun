// Plik tworzy build.js. Strona działa bez internetu po pierwszej wizycie, a PDF-y po pierwszym otwarciu.
const STRONA = 'inf04-strona-91bcf2e488', PLIKI = 'inf04-pliki', START = ['./', 'index.html', 'favicon.ico', 'favicon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(STRONA).then(c => c.addAll(START)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('inf04-strona-') && n !== STRONA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // sama strona: najpierw internet, żeby zawsze była najnowsza wersja, a bez internetu kopia
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(o => { const k = o.clone(); caches.open(STRONA).then(c => c.put('index.html', k)); return o; }).catch(() => caches.match('index.html', { cacheName: STRONA }))); return; }
  // PDF-y, ikony i czcionki: najpierw kopia, a gdy jej nie ma, internet
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(o => { if (o.ok || o.type === 'opaque') { const k = o.clone(); caches.open(u.pathname.endsWith('.pdf') || u.origin !== location.origin ? PLIKI : STRONA).then(c => c.put(r, k)); } return o; })));
});
