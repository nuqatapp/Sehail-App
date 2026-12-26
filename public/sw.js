/*
 * Offline copy of the web test version.
 * Internet first, so a new upload shows at once; the saved copy is used only
 * when there is no connection.
 */
const CACHE = "sehail-test-1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      const page = await fetch("/", { cache: "no-store" });
      const html = await page.clone().text();
      await cache.put("/", page);
      // Save the scripts and styles the page names, so the first visit is enough.
      const files = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
      await Promise.allSettled(files.map((file) => cache.add(file)));
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const saved = await caches.match(request);
        if (saved) return saved;
        // Any screen address opens the same single page.
        if (request.mode === "navigate") return caches.match("/");
        return Response.error();
      }),
  );
});
