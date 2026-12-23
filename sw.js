// Garde l'appli sur le téléphone pour qu'elle s'ouvre sans réseau.
const PREFIXE = 'releve-gtb-cache-', CACHE = PREFIXE + '16';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith(PREFIXE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const garde = await c.match(e.request, { ignoreSearch: true });
    // Mise à jour en arrière-plan : la nouvelle version apparaît à l'ouverture suivante.
    const reseau = fetch(u.href, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(u.origin + u.pathname, r.clone()); return r; });
    if (garde) { e.waitUntil(reseau.catch(() => {})); return garde; }
    return reseau;
  }));
});
