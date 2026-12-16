// Replace the former Chirpy service worker and retire only its own caches.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('chirpy-')).map(key => caches.delete(key)));
    await self.registration.unregister();
  })());
});
