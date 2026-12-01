const CACHE = "le-boulier";
const FICHIERS = ["./", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./icone-masquable-512.png", "./apple-touch-icon.png", "./favicon-32.png"];
const DELAI_RESEAU = 4000;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(self.clients.claim());
});

async function depuisLeReseau(requete) {
  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), DELAI_RESEAU);
  try {
    const reponse = await fetch(requete, { signal: controleur.signal });
    if (reponse.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(requete.mode === "navigate" ? "./" : requete, reponse.clone());
    }
    return reponse;
  } finally {
    clearTimeout(minuteur);
  }
}

self.addEventListener("fetch", (e) => {
  const requete = e.request;
  if (requete.method !== "GET" || new URL(requete.url).origin !== location.origin) return;
  e.respondWith(
    depuisLeReseau(requete).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(requete.mode === "navigate" ? "./" : requete, { ignoreSearch: true })) ?? Response.error();
    }),
  );
});
