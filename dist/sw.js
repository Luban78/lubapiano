const APP_VERSION = "0.1.8.223";
const CACHE = "lubapiano-shell-" + APP_VERSION;
// Zachováme již stažených 48 klavírních vzorků nezávisle na verzi rozhraní.
const AUDIO_CACHE = "lubapiano-v0-1-8-119";
const CACHE_PREFIX = "lubapiano-";
const SHELL_FILES = ["./", "./index.html", "./style.css", "./ucitel.js", "./zaklady.js", "./statistiky.js", "./prstoklad.js", "./moonlight-data.js", "./tvorba.js", "./app.js", "./manifest.webmanifest", "./icons/lubapiano.svg", "./icons/lubapiano-192.png", "./icons/lubapiano-512.png"];
const ASSETS = SHELL_FILES.map(path => /\.(css|js)$/.test(path) ? `${path}?v=${APP_VERSION}` : path);
// 48 samostatných tónů od C2 (MIDI 36) do H5 (MIDI 83).
const NAZVY_VZORKU = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"];
const PIANO_ASSETS = Array.from({length: 48}, (_, i) => {
  const midi = 36 + i;
  return `./sounds/piano/INSPiano_Vel03_${NAZVY_VZORKU[midi % 12]}${Math.floor(midi / 12) - 1}_01.ogg`;
});
const AUDIO_PATHS = new Set(PIANO_ASSETS.map((path) => new URL(path, self.registration.scope).pathname));
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map(path => new Request(new URL(path, self.registration.scope), {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  // Nesahat na cache jiných aplikací, které sdílejí localhost a port.
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE && name !== AUDIO_CACHE).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (event) => {
  if (event.data?.type === "GET_APP_VERSION") {
    event.source?.postMessage({type:"APP_VERSION",version:APP_VERSION});
    return;
  }
  if (event.data?.type !== "PREFETCH_PIANO") return;
  event.waitUntil((async () => {
    const cache = await caches.open(AUDIO_CACHE);
    // Nahrávky se ukládají postupně a mimo instalaci PWA: chybějící
    // síť nikdy nezabrání aktualizaci samotné aplikace.
    let index = 0;
    await Promise.all(Array.from({length: 2}, async () => {
      while (index < PIANO_ASSETS.length) {
        const soubor = PIANO_ASSETS[index++];
        if (await cache.match(soubor)) continue;
        try { await cache.add(soubor); }
        catch { /* Načtené tóny zůstanou offline; ostatní mají fallback. */ }
      }
    }));
  })());
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  const assetPath = requestUrl.pathname;
  if (AUDIO_PATHS.has(assetPath)) {
    // Nahrané piano se pro rychlou reakci přehrává z cache, je-li dostupná.
    event.respondWith(caches.open(AUDIO_CACHE).then(async (cache) => {
      const ulozene = await cache.match(event.request);
      if (ulozene) return ulozene;
      const odpoved = await fetch(event.request);
      if (odpoved.ok) await cache.put(event.request, odpoved.clone());
      return odpoved;
    }));
    return;
  }
  const localPaths = SHELL_FILES.map((path) => new URL(path, self.registration.scope).pathname);
  if (!localPaths.includes(assetPath)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Jedna verze HTML požaduje přesně své CSS a JS. Nesmíme použít
    // ignoreSearch ani vracet jinou verzi při výpadku sítě.
    const verze = requestUrl.searchParams.get("v");
    const jeVerzovany = /\.(css|js)$/.test(assetPath);
    if (jeVerzovany && verze === APP_VERSION) {
      const ulozene = await cache.match(event.request);
      if (ulozene) return ulozene;
    }
    try {
      const response = await fetch(event.request, {cache: "no-store"});
      if (response.ok) return response;
      return (await cache.match(event.request)) || response;
    } catch (error) {
      const ulozene = await cache.match(event.request);
      if (ulozene) return ulozene;
      // Např. navigace s jiným query parametrem má používat vlastní
      // uložený dokument, nikdy cizí verzi skriptu.
      if (event.request.mode === "navigate") {
        const dokument = await cache.match(new URL("./index.html", self.registration.scope));
        if (dokument) return dokument;
      }
      throw error;
    }
  })());
});
