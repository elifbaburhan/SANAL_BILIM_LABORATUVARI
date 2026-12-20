/* Service Worker — Engelsiz Laboratuvar
   - Kurulumda tüm uygulama dosyalarını (ASSETS) önbelleğe alır → tamamen çevrimdışı çalışır.
   - Sayfalar ve JS/CSS: önce önbellek, arka planda güncelle (stale-while-revalidate).
   - mufredat.json / version.json: önce ağ (güncel müfredat), çevrimdışıysa önbellek.
   - Sürüm: engelsiz-lab-v4 — rol izolasyonu (applyRoleView), sınıf dizini, form erişilebilirliği.
     (v3: Işık Labı kaldırıldı, Soru-Köprü görünümü role bağlandı.)
     Yeni sürüm etkinleşince eski önbellekler (engelsiz-lab-v1, -v2 …) silinir. */
const CACHE_NAME = "engelsiz-lab-v16-meb37-full9";   // v16: üst bar kaydırınca kaybolur · v15: üst bar tek satır (arama + araçlar yan yana) · v14: Derslerim kartlarında alan animasyonları · v13: görünen ad "Sanal Laboratuvar" · v12: v12: lab illüstrasyonları, mentör branş filtresi, öğretmen paneli · v11: hedef tasarım (öğrenci hap menüsü, Derslerim akordeonu) · v10: güncellemede sayfa kendini bir kez yeniler · v9: Sanal Laboratuvar adı, Ana Sayfa'da Deney Laboratuvarı · v8: üst bar araması, İlerlemem (ders seviyeleri · Deneylerim), 3 sütunlu ünite detayı · v7: pastel tema
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./mufredat.json",
  "./version.json",
  "./styles/layout.css",
  "./styles/theme.css",
  "./js/app.js",
  "./js/core/db.js",
  "./js/core/i18n.js",
  "./js/core/logic.js",
  "./js/core/router.js",
  "./js/core/state.js",
  "./js/core/telemetry.js",
  "./js/core/tts.js",
  "./js/core/ui.js",
  "./js/core/utils.js",
  "./js/data/curriculum-embed.js",
  "./js/modules/assistant.js",
  "./js/modules/curriculum.js",
  "./js/modules/error-hunt.js",
  "./js/modules/inspiration.js",
  "./js/modules/lab-biology.js",
  "./js/modules/lab-chemistry.js",
  "./js/modules/lab-links.js",
  "./js/modules/lab-list.js",
  "./js/modules/models.js",
  "./js/modules/lab-force.js",
  "./js/modules/lab-solution.js",
  "./js/modules/lab-photo.js",
  "./js/modules/lab-math.js",
  "./js/modules/lab-physics.js",
  "./js/modules/missions.js",
  "./js/modules/parent-guide.js",
  "./js/modules/profile-modal.js",
  "./js/modules/profiles.js",
  "./js/modules/progress-map.js",
  "./js/modules/resources.js",
  "./js/modules/search.js",
  "./js/modules/lab-art.js",
  "./js/modules/soru-kopru.js",
  "./js/modules/student-home.js",
  "./js/modules/teacher-panel.js"
];
const NETWORK_FIRST = /\/(mufredat|version)\.json$/;

self.addEventListener("install", function (e) {
  // 404 koruması: dosyalar TEK TEK önbelleğe alınır; biri eksik (404) ya da ağ hatası olsa da kurulum bozulmaz
  e.waitUntil(caches.open(CACHE_NAME).then(function (c) {
    return Promise.all(ASSETS.map(function (u) {
      return fetch(new Request(u, { cache: "reload" }))
        .then(function (res) { if (res.ok) return c.put(u, res); console.warn("[sw] önbelleğe alınamadı (" + res.status + "):", u); })
        .catch(function (err) { console.warn("[sw] ağ hatası:", u, err); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;   // API / Sentry istekleri: dokunma
  if (NETWORK_FIRST.test(url.pathname)) {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res.ok && res.type === "basic") { var copy = res.clone(); caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error()); });
    return hit || net;
  }));
});
