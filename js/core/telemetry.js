/* =====================================================================
   Telemetri: yakalanmamış hatalar (window.onerror) ve reddedilmiş Promise'ler
   (unhandledrejection).
   - Çevrimiçi + Sentry DSN tanımlıysa: Sentry "envelope" uç noktasına gönderir
     (SDK yok; tek bir fetch). DSN: <meta name="sentry-dsn" content="https://KEY@oXXX.ingest.sentry.io/PROJE">
   - Çevrimdışıysa (ya da gönderim başarısızsa): son 50 hata IndexedDB'de saklanır,
     bağlantı gelince otomatik gönderilir.
   - Kişisel veri GÖNDERİLMEZ: ad, kod, soru metni yok; yalnızca hata iletisi,
     yığın izi, sayfa yolu, dil ve sürüm.
   ===================================================================== */
import { db } from "./db.js";

export const MAX_STORED = 50;
const memQueue = [];          // IndexedDB kullanılamazsa bellek içi kuyruk
let cfg = { dsn: null, release: "", env: "production", getContext: null };
let installed = false;

/** DSN çözümleme: https://<key>@<host>/<projectId> → envelope URL */
export function parseDsn(dsn) {
  var m = /^(https?):\/\/([^@\/]+)@([^\/]+)\/(?:(.*)\/)?(\d+)$/.exec(String(dsn || "").trim());
  if (!m) return null;
  var base = m[1] + "://" + m[3] + "/" + (m[4] ? m[4] + "/" : "");
  return { key: m[2], projectId: m[5], url: base + "api/" + m[5] + "/envelope/?sentry_version=7&sentry_key=" + encodeURIComponent(m[2]) };
}
function uuid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "");
  return "xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); });
}

/** Hata → sade kayıt (kişisel veri içermez) */
export function toRecord(err, extra) {
  var e = err || {};
  var rec = {
    ts: Date.now(),
    kind: (extra && extra.kind) || "error",
    message: String(e.message || e.reason || e || "Bilinmeyen hata").slice(0, 500),
    name: e.name || "Error",
    stack: String(e.stack || "").split("\n").slice(0, 25).join("\n"),
    source: extra && extra.source ? String(extra.source).replace(location.origin, "") : "",
    line: extra && extra.line || 0, col: extra && extra.col || 0,
    path: typeof location !== "undefined" ? location.pathname : "",
    release: cfg.release
  };
  if (cfg.getContext) { try { rec.ctx = cfg.getContext(); } catch (x) { /* yoksay */ } }
  return rec;
}

function toSentryEvent(rec) {
  return {
    event_id: uuid(), timestamp: rec.ts / 1000, platform: "javascript", level: "error",
    release: rec.release || undefined, environment: cfg.env,
    request: { url: location.origin + rec.path },
    tags: rec.ctx || {},
    exception: { values: [{ type: rec.name, value: rec.message, stacktrace: rec.stack ? { frames: rec.stack.split("\n").reverse().map(function (l) { return { function: l.trim().slice(0, 200) }; }) } : undefined }] },
    extra: { source: rec.source, line: rec.line, col: rec.col, kind: rec.kind, queuedAt: rec.ts }
  };
}

/** Sentry'ye gönder; başarısızsa false döner (çağıran kuyruğa alır) */
export function sendToSentry(rec) {
  var d = parseDsn(cfg.dsn);
  if (!d || typeof fetch === "undefined") return Promise.resolve(false);
  var ev = toSentryEvent(rec);
  var body = JSON.stringify({ event_id: ev.event_id, sent_at: new Date().toISOString() }) + "\n" + JSON.stringify({ type: "event" }) + "\n" + JSON.stringify(ev);
  // text/plain → CORS ön uçuş (preflight) isteği gerekmez
  return fetch(d.url, { method: "POST", body: body, headers: { "Content-Type": "text/plain;charset=UTF-8" }, keepalive: true })
    .then(function (r) { return r.ok; }).catch(function () { return false; });
}

function store(rec) {
  return db.addError(rec, MAX_STORED).catch(function () {
    memQueue.push(rec); if (memQueue.length > MAX_STORED) memQueue.splice(0, memQueue.length - MAX_STORED);
  });
}

/** Bir hatayı yakala: çevrimiçi + DSN → gönder, yoksa sakla */
export function captureError(err, extra) {
  var rec = toRecord(err, extra);
  if (typeof console !== "undefined") console.error("[telemetri]", rec.message);
  var online = typeof navigator === "undefined" || navigator.onLine !== false;
  if (online && cfg.dsn) return sendToSentry(rec).then(function (ok) { return ok ? "sent" : store(rec).then(function () { return "stored"; }); });
  return store(rec).then(function () { return "stored"; });
}

/** Saklanan hataları getir (en eskiden en yeniye) */
export function storedErrors() {
  return db.errors().catch(function () { return memQueue.slice(); });
}

/** Bağlantı geldiğinde kuyruğu boşalt */
export function flush() {
  if (!cfg.dsn || (typeof navigator !== "undefined" && navigator.onLine === false)) return Promise.resolve(0);
  return storedErrors().then(function (list) {
    if (!list.length) return 0;
    return list.reduce(function (p, rec) { return p.then(function (n) { return sendToSentry(rec).then(function (ok) { if (!ok) throw n; return n + 1; }); }); }, Promise.resolve(0))
      .then(function (n) { return db.clearErrors().catch(function () { memQueue.length = 0; }).then(function () { return n; }); }, function (n) { return n; });
  });
}

/** Kur: global dinleyiciler. Uygulamanın en başında çağrılmalı. */
export function initTelemetry(options) {
  options = options || {};
  var meta = typeof document !== "undefined" && document.querySelector('meta[name="sentry-dsn"]');
  // Yeniden çağrıda yalnızca verilen alanlar değişir
  if ("dsn" in options || !installed) cfg.dsn = options.dsn || (meta && meta.content.trim()) || null;
  if (options.release || !installed) cfg.release = options.release || "";
  if (options.env || !installed) cfg.env = options.env || (typeof location !== "undefined" && /^(localhost|127\.)/.test(location.hostname) ? "development" : "production");
  if (options.getContext) cfg.getContext = options.getContext;
  if (installed) return;
  installed = true;
  var prev = window.onerror;
  window.onerror = function (msg, source, line, col, error) {
    captureError(error || { message: String(msg) }, { kind: "error", source: source, line: line, col: col });
    return typeof prev === "function" ? prev.apply(this, arguments) : false;   // false → tarayıcı konsolu da gösterir
  };
  window.addEventListener("unhandledrejection", function (e) {
    var r = e.reason;
    captureError(r instanceof Error ? r : { message: "Unhandled rejection: " + (typeof r === "string" ? r : JSON.stringify(r)) }, { kind: "unhandledrejection" });
  });
  window.addEventListener("online", function () { flush(); });
  flush();
}
