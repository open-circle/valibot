/**
 * Replaces the service worker that older versions of our website registered
 * to prefetch bundles. Browsers of returning visitors still check this URL
 * for updates, so this version removes itself and the caches it created.
 */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.registration.unregister();

      // Only delete the caches of the former Qwik service workers, whose
      // names start with "QwikBuild" and "QwikBundles"
      for (const key of await caches.keys()) {
        if (key.startsWith('QwikBuild') || key.startsWith('QwikBundles')) {
          await caches.delete(key);
        }
      }
    })()
  );
});
