// Hors connexion. Ne met en cache que les fichiers de l'appli, jamais tes données.
// Le cache d'abord ; une nouvelle version remplace l'ancienne à l'ouverture suivante.
const PREFIXE = "mon-cycle-";
const NOM = PREFIXE + "1.0.0-8e536d2c";
const FICHIERS = ["./", "index.html", "styles.css", "app.js", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(NOM).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  // Seulement nos anciens caches : d'autres applis partagent la même adresse.
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n.startsWith(PREFIXE) && n !== NOM).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(NOM).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)),
  );
});
