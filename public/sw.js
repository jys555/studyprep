// StudyPrep minimal pass-through Service Worker (PWA installability without stale-cache risk)
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
