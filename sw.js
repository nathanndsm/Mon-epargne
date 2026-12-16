// Service worker : garde l'app dans le téléphone pour qu'elle s'ouvre même sans réseau.
// Quand tu modifies un fichier de l'app, augmente CACHE_VERSION (ex. "v2") pour forcer la mise à jour.
// Si tu ajoutes un fichier JS, ajoute-le aussi dans la liste ASSETS.

const CACHE_VERSION = "v1";
const CACHE_NAME = "mon-budget-" + CACHE_VERSION;

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./styles.css",
  "./inter.css",
  "./fonts/inter-latin.woff2",
  "./js/app.js",
  "./js/db.js",
  "./js/migrate.js",
  "./js/ui.js",
  "./js/util.js",
  "./js/screens/accueil.js",
  "./js/screens/mois.js",
  "./js/screens/epargne.js",
  "./js/screens/avenir.js",
  "./js/screens/reglages.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("mon-budget-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Réponse immédiate depuis le cache, puis mise à jour en arrière-plan.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      return cached || (await network) || new Response("Hors ligne", { status: 503 });
    })
  );
});
