/*
 * Offline copy of the web test version.
 * Internet first, so a new upload shows at once; the saved copy is used only
 * when there is no connection.
 */
const CACHE = "sehail-test-2";
/** Photos of a trip. Filled and emptied only by the app: lib/photo-store.web.ts. */
const TRIP_PHOTOS = "sehail-trip-photos";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      const page = await fetch("/", { cache: "no-store" });
      const html = await page.clone().text();
      await cache.put("/", page);
      // Save the scripts and styles the page names, so the first visit is enough.
      const files = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
      // The packed test version also lists its small files: icons, fonts, tiny pictures.
      const list = await fetch("/offline-files.json").then((r) => r.json()).catch(() => []);
      await Promise.allSettled([...new Set([...files, ...list])].map((file) => cache.add(file)));
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE && n !== TRIP_PHOTOS).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const address = new URL(request.url);
  if (request.method !== "GET" || address.origin !== location.origin) return;
  if (address.pathname.startsWith("/photos/")) {
    // The saved copy, or the internet. A photo that was only looked at is not kept.
    event.respondWith(
      caches
        .open(TRIP_PHOTOS)
        .then((store) => store.match(request))
        .then((saved) => saved ?? fetch(request)),
    );
    return;
  }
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
