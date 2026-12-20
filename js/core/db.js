/* =====================================================================
   EngelsizLaboratuvarDB — IndexedDB için Promise tabanlı küçük sarmalayıcı
   - "kv"     : uygulama verisi (profiller, sorular, ayarlar…) anahtar → JSON değer
   - "errors" : telemetri kuyruğu (çevrimdışıyken son 50 hata)
   - İlk açılışta eski localStorage "lab.*" verisi otomatik KOPYALANIR (taşınır).
     localStorage silinmez: aynı anahtarları kullanan engelsiz-laboratuvar.html
     ve IndexedDB'nin kapalı olduğu tarayıcılar (gizli mod, file://) için yedek.
   ===================================================================== */
export const DB_NAME = "EngelsizLaboratuvarDB";
export const DB_VERSION = 1;
const KEY_PREFIX = "lab.";
const MIGRATED_FLAG = "__migratedFromLocalStorage";

function req2p(r) {
  return new Promise(function (res, rej) { r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; });
}

export class EngelsizLaboratuvarDB {
  constructor(idb) { try {this.idb = idb || globalThis.indexedDB || null;} catch(e){this.idb=null;} this._db = null; }

  /** Veritabanını açar (gerekirse şemayı oluşturur). IndexedDB yoksa reddeder. */
  open() {
    if (this._db) return Promise.resolve(this._db);
    if (!this.idb) return Promise.reject(new Error("IndexedDB desteklenmiyor"));
    var self = this;
    var r = this.idb.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = function () {
      var db = r.result;
      if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
      if (!db.objectStoreNames.contains("errors")) db.createObjectStore("errors", { keyPath: "id", autoIncrement: true });
    };
    return req2p(r).then(function (db) {
      db.onversionchange = function () { db.close(); self._db = null; };   // başka sekme şemayı yükseltirse
      self._db = db; return db;
    });
  }
  _tx(store, mode, fn) {
    return this.open().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(store, mode), out;
        Promise.resolve(fn(tx.objectStore(store))).then(function (v) { out = v; });
        tx.oncomplete = function () { res(out); };
        tx.onerror = tx.onabort = function () { rej(tx.error); };
      });
    });
  }
  get(key) { return this._tx("kv", "readonly", function (s) { return req2p(s.get(key)); }); }
  set(key, value) { return this._tx("kv", "readwrite", function (s) { s.put(value, key); }); }
  remove(key) { return this._tx("kv", "readwrite", function (s) { s.delete(key); }); }
  /** Tüm anahtar-değer çiftleri: { anahtar: değer } */
  all() {
    return this._tx("kv", "readonly", function (s) {
      return Promise.all([req2p(s.getAllKeys()), req2p(s.getAll())]).then(function (kv) {
        var o = {}; kv[0].forEach(function (k, i) { o[k] = kv[1][i]; }); return o;
      });
    });
  }
  /** Hata kuyruğuna ekle; yalnızca en yeni `keep` kayıt saklanır */
  addError(rec, keep) {
    keep = keep || 50;
    return this._tx("errors", "readwrite", function (s) {
      s.add(rec);
      return req2p(s.getAllKeys()).then(function (keys) {
        keys.slice(0, Math.max(0, keys.length - keep)).forEach(function (k) { s.delete(k); });
      });
    });
  }
  errors() { return this._tx("errors", "readonly", function (s) { return req2p(s.getAll()); }); }
  clearErrors() { return this._tx("errors", "readwrite", function (s) { s.clear(); }); }

  /** localStorage → IndexedDB tek seferlik taşıma. Dönüş: taşınan anahtar sayısı */
  migrateFromLocalStorage(ls) {
    var self = this;
    ls = ls || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!ls) return Promise.resolve(0);
    return this.get(MIGRATED_FLAG).then(function (done) {
      if (done) return 0;
      var items = {};
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (k && k.indexOf(KEY_PREFIX) === 0) { try { items[k] = JSON.parse(ls.getItem(k)); } catch (e) { items[k] = ls.getItem(k); } }
      }
      return self._tx("kv", "readwrite", function (s) {
        Object.keys(items).forEach(function (k) { s.put(items[k], k); });
        s.put(new Date().toISOString(), MIGRATED_FLAG);
      }).then(function () { return Object.keys(items).length; });
    });
  }
}

export const db = new EngelsizLaboratuvarDB();

/* ---------------------------------------------------------------------
   Eşzamanlı (senkron) store: uygulama kodu store.get/set'i senkron çağırır.
   Açılışta hydrate() IndexedDB'yi belleğe okur; set() belleğe + localStorage
   aynasına anında, IndexedDB'ye arka planda yazar.
   --------------------------------------------------------------------- */
const cache = new Map();
let idbOk = false;

/** Açılışta bir kez: taşıma + belleğe yükleme. IndexedDB yoksa sessizce localStorage'a düşer. */
export async function hydrate() {
  try {
    await db.open();
    await db.migrateFromLocalStorage();
    var all = await db.all(), fix = [];
    Object.keys(all).forEach(function (k) {
      if (k.indexOf(KEY_PREFIX) !== 0) return;
      // localStorage her yazımda EŞZAMANLI güncellenir → varsa en taze kopya odur
      // (IndexedDB yazımı sekme kapanırken yarım kalmış ya da engelsiz-laboratuvar.html yalnızca localStorage'a yazmış olabilir)
      var raw = null; try { raw = localStorage.getItem(k); } catch (e) { /* gizli mod */ }
      if (raw !== null) {
        var v; try { v = JSON.parse(raw); } catch (e) { v = all[k]; }
        cache.set(k, v);
        if (JSON.stringify(v) !== JSON.stringify(all[k])) fix.push([k, v]);
      } else if (all[k] !== null && all[k] !== undefined) cache.set(k, all[k]);   // localStorage kotası dolmuştu → IndexedDB
    });
    await Promise.all(fix.map(function (kv) { return db.set(kv[0], kv[1]); }));   // IndexedDB'yi tazele
    idbOk = true; return { backend: "indexeddb", keys: cache.size, refreshed: fix.length };
  } catch (e) {
    idbOk = false; return { backend: "localStorage", error: String(e && e.message || e) };
  }
}
export function storageBackend() { return idbOk ? "indexeddb" : "localStorage"; }

const pending = new Set();   // henüz tamamlanmamış IndexedDB yazımları
function track(pr) {
  var t = pr.catch(function (e) { console.warn("IndexedDB yazılamadı:", e); }).then(function () { pending.delete(t); });
  pending.add(t); return t;
}

export function makeStore() {
  return {
    /* Okuma eşzamanlı: veri açılışta `await hydrate()` ile belleğe alınmıştır */
    get: function (k, d) {
      if (cache.has(k)) { var c = cache.get(k); return c === undefined || c === null ? d : JSON.parse(JSON.stringify(c)); }
      try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    /* Yazma: bellek + localStorage anında; IndexedDB arka planda (await store.flush() ile beklenir) */
    set: function (k, v) {
      var lsOk = true;
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {
        lsOk = false;
        try { localStorage.removeItem(k); } catch (x) { /* yoksay */ }   // eski kopya açılışta IndexedDB'yi ezmesin
      }
      if (!idbOk) return lsOk;
      var copy = v === undefined ? null : JSON.parse(JSON.stringify(v));
      cache.set(k, copy);
      track(db.set(k, copy));
      return true;   // IndexedDB kotası localStorage'dan çok büyük (fotoğraflı sorular sığar)
    },
    /* Anahtarı her iki depodan da tamamen siler */
    del: async function (k) {
      cache.delete(k);
      try { localStorage.removeItem(k); } catch (e) { /* yoksay */ }
      if (idbOk) await track(db.remove(k));
    },
    /* Bekleyen tüm IndexedDB yazımları bitene kadar bekle */
    flush: async function () { while (pending.size) await Promise.all(Array.from(pending)); }
  };
}
