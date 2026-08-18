// NexCart - Service Worker for Offline Caching & PWA Support
const CACHE_NAME = "nexcart-v5-cache";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./products.html",
  "./product-details.html",
  "./cart.html",
  "./checkout.html",
  "./wishlist.html",
  "./dashboard.html",
  "./about.html",
  "./contact.html",
  "./faq.html",
  "./privacy.html",
  "./terms.html",
  "./404.html",
  "./Css/style.css",
  "./Css/components.css",
  "./Css/navbar.css",
  "./Css/pages.css",
  "./Css/responsive.css",
  "./assets/logo.svg",
  "./assets/favicon.svg",
  "./manifest.json"
];

// Install Event
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] Caching core app shell");
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("[Service Worker] Removing old cache", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event (Stale-While-Revalidate Strategy)
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Fallback offline
        return cachedResponse;
      });

      return cachedResponse || fetchPromise;
    })
  );
});
