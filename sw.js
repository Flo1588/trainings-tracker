// ============================================================
// Service Worker – Cache-First Strategie für Offline-Nutzung
// ============================================================
// Beim ersten Besuch werden alle App-Dateien in den Browser-Cache
// gelegt. Bei jedem weiteren Aufruf antwortet der Cache sofort,
// auch ohne Netzwerkverbindung.

const CACHE_NAME = 'training-tracker-v2'; // v2: CR1-CR4 Update

// Alle Dateien, die offline verfügbar sein sollen
const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './sw.js',
  './icon.svg'
];

// --- Install: Dateien in Cache schreiben ---
// Wird einmalig ausgeführt, wenn der SW zum ersten Mal registriert wird
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE))
  );
  // skipWaiting: SW übernimmt sofort, ohne auf Tab-Neustart zu warten
  self.skipWaiting();
});

// --- Activate: Alte Cache-Versionen aufräumen ---
// Läuft nach einem Update des SW – entfernt Caches mit altem Namen
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)  // nur fremde Caches löschen
          .map(name => caches.delete(name))
      )
    )
  );
  // clients.claim: SW kontrolliert sofort alle offenen Tabs
  self.clients.claim();
});

// --- Fetch: Jede Netzwerkanfrage abfangen ---
// Strategie: Cache zuerst → falls nicht im Cache, Netzwerk versuchen
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        // Cache-Treffer: direkt zurückgeben (kein Netzwerk nötig)
        if (cachedResponse) return cachedResponse;
        // Cache-Miss: Netzwerk als Fallback
        return fetch(event.request);
      })
  );
});
