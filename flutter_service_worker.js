// L'ancien portfolio (Flutter) installait un service worker qui gardait le site en cache chez les visiteurs.
// Ce fichier le remplace : il vide ses caches, se désinstalle et recharge la page, pour que tout le monde voie le nouveau site.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
  })());
});
