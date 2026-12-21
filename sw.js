// Service worker: guarda todo la primera vez para jugar sin internet. Sube VERSION cuando cambies archivos.
const VERSION = 'bloques-v8';
const FILES = [
  "./",
  "fotos/gy_cachamay.jpg",
  "fotos/gy_caroni.jpg",
  "fotos/gy_confluencia.jpg",
  "fotos/gy_llovizna.jpg",
  "fotos/gy_macagua.jpg",
  "fotos/gy_salto.jpg",
  "fotos/sa_alamo.jpg",
  "fotos/sa_mision.jpg",
  "fotos/sa_parque.jpg",
  "fotos/sa_plaza.jpg",
  "fotos/sa_riverwalk.jpg",
  "fotos/sa_torre.jpg",
  "fotos/scl_chin.jpg",
  "fotos/scl_costanera.jpg",
  "fotos/scl_entel.jpg",
  "fotos/scl_lastarria.jpg",
  "fotos/scl_mapocho.jpg",
  "fotos/scl_moneda.jpg",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "index.html",
  "lib/three.core.js",
  "lib/three.module.js",
  "manifest.webmanifest",
  "src/audio.js",
  "src/camera.js",
  "src/characters/dog.js",
  "src/characters/npc.js",
  "src/characters/voxel.js",
  "src/config.js",
  "src/content/en.js",
  "src/content/fotos.js",
  "src/fotos.js",
  "src/content/es.js",
  "src/content/museo.js",
  "src/content/stickers.js",
  "src/controls/keyboard.js",
  "src/controls/touch.js",
  "src/decor.js",
  "src/diploma.js",
  "src/santiagoMissions.js",
  "src/guayanaMissions.js",
  "src/learning/challenges.js",
  "src/learning/engine.js",
  "src/learning/generators.js",
  "src/main.js",
  "src/menus.js",
  "src/missions.js",
  "src/modal.js",
  "src/physics.js",
  "src/play.js",
  "src/player.js",
  "src/save.js",
  "src/speech.js",
  "src/ui.js",
  "src/world/batch.js",
  "src/world/sanantonio.js",
  "src/world/museo.js",
  "src/world/santiago.js",
  "src/world/guayana.js",
  "src/world/zones.js",
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero la red (así llegan las actualizaciones); si no hay internet, lo guardado.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
});
