// service-worker.js
const CACHE_NAME = "shikshaverse-cache-v1";

// sari important files jo offline kaam karein
const urlsToCache = [
  "/",
  "/index (5).html",
  "/login.html",
  "/signup.html",
  "/game.html",
  "/game (2).js",
  "/style (1).css",
  "/login.css",
  "/signup.css",
  "/studentDashboard.html",
  "/WhatsApp_Image_2025-09-15_at_10.07.11_PM-removebg-preview.png"
];

// Install event - cache files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
  console.log("✅ Service Worker Installed");
});

// Activate event - delete old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      )
    )
  );
  console.log("🚀 Service Worker Activated");
});

// Fetch event - cache-first strategy
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return (
        response ||
        fetch(event.request).catch(() =>
          caches.match("/index (5).html") // fallback agar offline ho
        )
      );
    })
  );
});
