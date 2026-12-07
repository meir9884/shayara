// Offline support: app shell + data are cached as they are used; map tiles are cached cache-first
// (the page's "save area" button fills the same tile cache ahead of a trip).
const SHELL = "sn-shell-v7", TILES = "sn-tiles", DATA = "sn-data";   // DATA and TILES survive app updates
const PRECACHE = ["./", "index.html", "planner.js?v=7", "apple.css?v=7", "home.js?v=7", "data/meet.js", "data/parking.js", "manifest.webmanifest", "icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sn-shell") && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const TILE_HOSTS = ["tiles.openfreemap.org", "s3.amazonaws.com", "israelhiking.osm.org.il", "tile.opentopomap.org"];
const LIVE_HOSTS = ["router.project-osrm.org", "valhalla1.openstreetmap.de", "nominatim.openstreetmap.org"];   // routes and search: always live

async function cacheFirst(req, name) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) (await caches.open(name)).put(req, res.clone());
  return res;
}
async function networkFirst(req, name, ms = 0, fresh = false) {
  // fresh copy when online; the saved copy when offline, or when a weak signal takes longer than `ms`
  const saved = () => caches.match(req, { ignoreSearch: true });
  // fresh: skip the browser's HTTP cache (GitHub Pages says max-age=600), so a new page never mixes with old files
  const net = fetch(req, fresh ? { cache: "no-cache" } : undefined).then(async res => { if (res.ok) (await caches.open(name)).put(req, res.clone()); return res; });
  try {
    const first = ms ? await Promise.race([net, new Promise(r => setTimeout(r, ms, "slow"))]) : await net;
    if (first !== "slow") return first;
    return (await saved()) || await net;
  } catch {
    const hit = await saved();
    if (hit) return hit;
    throw new Error("offline");
  }
}
async function staleWhileRevalidate(req, name) {
  const hit = await caches.match(req);
  const net = fetch(req).then(async res => { if (res.ok) (await caches.open(name)).put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (LIVE_HOSTS.some(h => u.hostname.endsWith(h))) return;                       // forecasts & radar: always live (page keeps its own copy)
  // the big map layers (streams, trails, points of interest, zones) are read from the hiking map's site
  if (u.origin === location.origin && u.pathname.includes("/hiking-map/data/")) return e.respondWith(networkFirst(req, DATA, 5000));
  if (u.origin === location.origin) {
    return e.respondWith(networkFirst(req, u.pathname.includes("/data/") ? DATA : SHELL, 5000, true));   // page, data, IMS: fresh when online, saved copy offline
  }
  if (TILE_HOSTS.some(h => u.hostname.endsWith(h))) {
    // style/tilejson documents change: network first. Tiles, fonts and sprites: cache first.
    if (/\.(pbf|png|jpg|jpeg|webp|mvt)$/.test(u.pathname) || u.pathname.includes("/sprites/")) return e.respondWith(cacheFirst(req, TILES));
    return e.respondWith(networkFirst(req, DATA));
  }
  if (u.hostname === "unpkg.com" || u.hostname.endsWith("googleapis.com") || u.hostname.endsWith("gstatic.com")) return e.respondWith(staleWhileRevalidate(req, DATA));
});
