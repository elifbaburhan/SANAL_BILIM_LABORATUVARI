/* Sürüm kontrollü müfredat (mufredat.json + version.json, önbellek, gömülü varsayılan) */
import { ST } from "../core/state.js";
import { LANGS, t } from "../core/i18n.js";
import { toast } from "../core/ui.js";
import { $, esc } from "../core/utils.js";
import { renderParent } from "./parent-guide.js";
import { renderUnitStudy } from "./resources.js";
import { SUBJ_ICON, renderHome } from "./student-home.js";
import CUR_EMBED_JSON from "../data/curriculum-embed.js";

export var CURRICULUM_EMBED, CURRICULUM_EMBED_VERSION;
export var CURR = {};
export var UNIT_BY_ID = {};
export var LAB_TAB = { physics: "phys", chemistry: "chem", biology: "bio", math: "math", phys: "phys", chem: "chem", bio: "bio" };
export var SUBJ_KEY = { "Fen Bilimleri": "sci", "Fizik": "phys", "Kimya": "chem", "Biyoloji": "bio", "Matematik": "math" };
export var LAB_SIMS = { ...{"phase": {"tab": "chem", "model": true}, "frac": {"tab": "math", "model": true}, "sym": {"tab": "math", "model": true}, "stats": {"tab": "math", "model": true}, "heat": {"tab": "phys", "model": true}, "light": {"tab": "phys", "model": true}, "div": {"tab": "math", "model": true}, "clock": {"tab": "math", "model": true}, "orbit": {"tab": "phys", "model": true}, "shadow": {"tab": "phys", "model": true}, "rect": {"tab": "math", "model": true}, "eclipse": {"tab": "phys", "model": true}, "mirror": {"tab": "phys", "model": true}, "density": {"tab": "phys", "model": true}, "gcd": {"tab": "math", "model": true}, "tri": {"tab": "math", "model": true}, "avg": {"tab": "math", "model": true}, "snell": {"tab": "phys", "model": true}, "charge": {"tab": "phys", "model": true}, "volume": {"tab": "math", "model": true}, "sector": {"tab": "math", "model": true}, "prob": {"tab": "math", "model": true}, "season": {"tab": "phys", "model": true}, "dna": {"tab": "bio", "model": true}, "fluid": {"tab": "phys", "model": true}, "lever": {"tab": "phys", "model": true}, "pow": {"tab": "math", "model": true}, "sqrt": {"tab": "math", "model": true}, "identity": {"tab": "math", "model": true}, "pyth": {"tab": "math", "model": true}, "scale": {"tab": "math", "model": true}, "atom": {"tab": "chem", "model": true}, "angle": {"tab": "math", "model": true}, "work": {"tab": "phys", "model": true}, "sound": {"tab": "phys", "model": true}, "gas": {"tab": "chem", "model": true}, "food": {"tab": "bio", "model": true}, "trig": {"tab": "math", "model": true}, "count": {"tab": "math", "model": true}, "rate": {"tab": "chem", "model": true}, "log": {"tab": "math", "model": true}, "compose": {"tab": "math", "model": true}, "rotation": {"tab": "phys", "model": true}, "pend": {"tab": "phys", "model": true}, "doppler": {"tab": "phys", "model": true}, "half": {"tab": "phys", "model": true}, "photon": {"tab": "phys", "model": true}, "super": {"tab": "phys", "model": true}, "cellV": {"tab": "chem", "model": true}, "geometry": {"tab": "chem", "model": true}, "circle": {"tab": "math", "model": true}},
  "ohm-circuit":      { tab: "phys" },                       // Elektrik Devresi & Ohm Kanunu
  "ph-indicator":     { tab: "chem" },                       // Asit-Baz & pH İndikatör
  "microscope-cell":  { tab: "bio" },                        // Sanal Mikroskop
  "math-parabola":    { tab: "math", mode: "parabola" },     // Doğrusal & Parabol
  "math-derivative":  { tab: "math", mode: "derivative" },   // Türev (teğet)
  "math-integral":    { tab: "math", mode: "integral" },     // İntegral (Riemann)
  "force-motion":     { tab: "force" },                      // Kuvvet ve Hareket (Newton, sürtünme)
  "solution-conc":    { tab: "solution" },                   // Çözeltiler: çözünürlük ve derişim
  "photosynthesis":   { tab: "photo" }                       // Fotosentez hızı ve sınırlayıcı etkenler
};
export var CUR_DATA_KEY = "sbl_curriculum_data";
export var CUR_VER_KEY = "sbl_curriculum_version";
export var curData = null;
export var curStatus = "embedded";

/* ---------- MEB müfredatı: sınıf → üniteler (lab: ilgili sanal deney) ---------- */
       // 3–12. sınıf üniteleri: müfredat yükleyici (mufredat.json / gömülü veri) doldurur
/* labId → gerçek simülasyon. Yeni bir deney yazıldığında YALNIZCA buraya ve mufredat.json'a eklenir. */
/* =====================================================================
   SÜRÜM KONTROLLÜ MÜFREDAT YÜKLEYİCİ
   ===================================================================== */

/* [6 dil dizisi] ↔ {tr, en, ...} dönüştürücüler */
export function langObj(arr) { var o = {}; LANGS.forEach(function (l, i) { o[l] = (arr && arr[i]) || (arr && arr[0]) || ""; }); return o; }
export function langArr(obj, fallback) { return LANGS.map(function (l, i) { return (obj && (obj[l] || obj.tr)) || (fallback && fallback[i]) || ""; }); }
export function langPick(obj) { return !obj ? "" : typeof obj === "string" ? obj : (obj[ST.lang] || obj.tr || obj.en || ""); }
export function asLang(v) { return v == null ? null : typeof v === "string" ? { tr: v } : v; }
export function labSim(labId) { return Object.prototype.hasOwnProperty.call(LAB_SIMS, labId) ? LAB_SIMS[labId] : null; }
/* mufredat.json ünitesini (şema 2: subject/labTab/quick_question… ya da eski şema 1) iç biçime çevirir */
export function normUnit(x) {
  var sk = x.subjectKey || SUBJ_KEY[x.subject] || (SUBJ_ICON[x.subject] ? x.subject : "sci");
  // labId birebir LAB_SIMS'te olmalı. labId'siz eski veride yalnızca matematik modu güvenle çıkarılabilir;
  // diğerlerinde deney butonu gösterilmez (ders adına göre tahmin YOK → yanlış deney açılmaz).
  var labId = !x.hasLab ? null : x.labId ? String(x.labId) : (LAB_TAB[x.labTab] === "math" && x.labMode ? "math-" + x.labMode : null);
  var sim = labSim(labId), lab = sim ? sim.tab : null;
  var qq = x.quick_question || {};
  return {
    id: String(x.id), grade: +x.grade, subject: sk, lab: lab, labId: labId, labMode: sim && sim.mode || null,
    content: x.content || [], unit: x.unit || "", title: asLang(x.title), summary: asLang(x.summary), keywords: x.keywords || [],
    quickQuestion: asLang(qq.question || x.quickQuestion), quickAnswer: asLang(qq.answer),
    parentSummary: asLang(x.parentSummary), homeExperiment: Array.isArray(x.homeExperiment) ? x.homeExperiment : x.homeExperiment ? [x.homeExperiment] : [],
    sourceLabel: x.sourceLabel || "", pdfUrl: /^https:\/\//.test(x.pdfUrl || "") ? x.pdfUrl : "", programUrl: /^https:\/\//.test(x.programUrl || "") ? x.programUrl : "",
    program: x.program || "", labPreset: x.labPreset && typeof x.labPreset === "object" ? x.labPreset : null
  };
}
      // embedded | cache | ok | new
export function verCmp(a, b) {                           // "2026.1.10" > "2026.1.9"
  var x = String(a || "0").split("."), y = String(b || "0").split(".");
  for (var i = 0; i < Math.max(x.length, y.length); i++) {
    var d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}
export var GRADE_IDS = ["3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];   // sınıf seçici değerleri = mufredat.json "grades" anahtarları
export function validCurriculum(d) {
  if (!(d && typeof d.version === "string" && Array.isArray(d.units) && d.units.length &&
    d.units.every(function (u) { return u && u.id && u.title && u.summary && +u.grade >= 3 && +u.grade <= 12; }))) return false;
  if (d.grades === undefined) return true;                                    // eski şema: dizin üniteden türetilir
  if (!d.grades || typeof d.grades !== "object" || Object.keys(d.grades).some(function (k) { return GRADE_IDS.indexOf(k) < 0; })) return false;
  var byId = {}; d.units.forEach(function (u) { byId[u.id] = String(+u.grade); });
  return Object.keys(d.grades).every(function (k) {                          // dizindeki her ünite gerçekten o sınıfta olmalı
    return Array.isArray(d.grades[k]) && d.grades[k].every(function (id) { return byId[id] === k; });
  });
}
/* Herhangi bir sınıf değerini ("8", 8, "8. Sınıf") müfredat anahtarına çevirir: "3".."12" */
export function gradeId(g) { var n = parseInt(g, 10); return String(!n ? 8 : Math.min(12, Math.max(3, n))); }
export function readCachedCurriculum() {
  try { var d = JSON.parse(localStorage.getItem(CUR_DATA_KEY)); return validCurriculum(d) ? d : null; } catch (e) { return null; }
}
/* Yüklenen müfredatı uygulamanın ünite listesine (CURR) işler. Ünite kimlikleri sabit olduğundan
   öğrencinin “Anladım / Tekrar” işaretleri (P().units[id]) sürüm değişince de korunur. */
export function applyCurriculum(d) {
  var units = d.units.map(normUnit).filter(function (n) { return n.grade >= 3 && n.grade <= 12; });
  Object.keys(CURR).forEach(function (g) { delete CURR[g]; });
  Object.keys(UNIT_BY_ID).forEach(function (k) { delete UNIT_BY_ID[k]; });
  GRADE_IDS.forEach(function (g) { CURR[g] = []; });
  units.forEach(function (n) {
    var u = { id: n.id, grade: n.grade, subj: n.subject, lab: n.lab, labId: n.labId, mode: n.labMode, t: langArr(n.title), s: langArr(n.summary), x: n };
    CURR[gradeId(n.grade)].push(u); UNIT_BY_ID[n.id] = u;
  });
  if (d.grades) GRADE_IDS.forEach(function (g) {                              // dizin sırası (mufredat.json "grades") esas alınır
    var order = d.grades[g] || []; CURR[g].sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
  });
  curData = { version: d.version, updatedAt: d.updatedAt, units: units };
}
/* Güvenli JSON okuma: 404, ağ hatası, zaman aşımı ya da bozuk JSON → null (asla fırlatmaz) */
export async function fetchJSON(url) {
  var ctrl = window.AbortController ? new AbortController() : null;
  var tm = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
  try {
    var r = await fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined });
    if (!r.ok) return null;                       // 404 / 500: sessizce önbelleğe / gömülü veriye düş
    return await r.json();
  } catch (e) {
    return null;                                  // çevrimdışı, file://, zaman aşımı, bozuk JSON
  } finally {
    if (tm) clearTimeout(tm);
  }
}
export function syncCurriculum() {
  // 1) Senkron başlangıç: önbellek gömülüden yeni/eşitse onu, değilse gömülüyü kullan
  var embedded = CURRICULUM_EMBED, cached = readCachedCurriculum();
  if (cached && (!embedded || verCmp(cached.version, embedded.version) >= 0)) { applyCurriculum(cached); curStatus = "cache"; }
  else if (embedded) { applyCurriculum(embedded); curStatus = "embedded"; }
  renderCurBadge();
  // 2) Asenkron: sunucudaki sürümü kontrol et (file:// veya çevrimdışıysa sessizce başarısız olur)
  return checkRemoteCurriculum();
}
async function checkRemoteCurriculum() {
  try {
    var v = await fetchJSON("./version.json");
    var remoteVer = v && v.version;
    if (!remoteVer) { renderCurBadge(); return; }                                  // 404 / çevrimdışı: önbellek ya da gömülü veriyle devam
    if (curData && verCmp(remoteVer, curData.version) <= 0) { curStatus = "ok"; renderCurBadge(); return; }
    var d = await fetchJSON("./mufredat.json");
    if (!validCurriculum(d) || (curData && verCmp(d.version, curData.version) <= 0)) { curStatus = "ok"; renderCurBadge(); return; }
    try { localStorage.setItem(CUR_DATA_KEY, JSON.stringify(d)); localStorage.setItem(CUR_VER_KEY, d.version); } catch (e) { /* kota */ }
    applyCurriculum(d); curStatus = "new";
    renderHome(); renderUnitStudy(); renderCurBadge(); if (ST.activeTab === "parent") renderParent();
    toast("📚 " + esc(t("curUpdated", { v: d.version })), "ok");
  } catch (e) {
    renderCurBadge();                                                             // beklenmeyen hata: uygulama açık kalır
  }
}
export function curBadgeText() {
  return t("curVer", { v: curData ? curData.version : CURRICULUM_EMBED_VERSION }) + " • " +
    t({ ok: "curOk", "new": "curNew", cache: "curCache", embedded: "curEmbed" }[curStatus]);
}
export function renderCurBadge() {
  var s = curBadgeText();
  if ($("#curText")) $("#curText").textContent = s;
  if ($("#curBadge")) { $("#curBadge").title = s; $("#curBadge").setAttribute("aria-label", s); $("#curBadge").classList.toggle("fresh", curStatus === "ok" || curStatus === "new"); }
  if ($("#aiFoot")) $("#aiFoot").textContent = "📚 " + s;
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_32() {
/* =====================================================================
   GÖMÜLÜ MÜFREDAT EKLERİ — her ünite için arama anahtar kelimeleri (TR+EN)
   ve 6 dilde bir "hızlı soru". Ünite adı ve özeti CURR'dan gelir.
   ===================================================================== */
/* Gömülü varsayılan müfredat: mufredat.json'un sayfaya gömülü kopyası (js/data/curriculum-embed.js).
   file:// ile açıldığında ya da internet yokken ilk açılışta bu veri kullanılır. */
CURRICULUM_EMBED = (function () {
  try { return JSON.parse(JSON.stringify(CUR_EMBED_JSON)); } catch (e) { return null; }   // kopya: önbellek nesnesi bozulmasın
})();
CURRICULUM_EMBED_VERSION = CURRICULUM_EMBED ? CURRICULUM_EMBED.version : "0";
}
