/* Profiller, XP, seviyeler ve duraklar (öğrenci / mentor kayıtları) */
import { ST } from "../core/state.js";
import { parentSession, parents, role, teacherSession, teachers } from "../app.js";
import { t } from "../core/i18n.js";
import { showTab } from "../core/router.js";
import { toast } from "../core/ui.js";
import { $, esc, store } from "../core/utils.js";
import { renderBugs } from "./error-hunt.js";
import { renderBio } from "./lab-biology.js";
import { renderMissions } from "./missions.js";
import { renderParent } from "./parent-guide.js";
import { renderMap } from "./progress-map.js";
import { renderUnitStudy } from "./resources.js";
import { renderBridge } from "./soru-kopru.js";
import { renderHome } from "./student-home.js";
import { renderTeacher } from "./teacher-panel.js";

export var students, mentors;
export var GUEST = "GUEST";
export var LEVELS = [0, 40, 100, 180, 280];
export var STOPS = [
  { id: "s1", icon: "🧭", tab: "phys" }, { id: "s2", icon: "⚡", tab: "phys" }, { id: "s3", icon: "🧪", tab: "chem" },
  { id: "s4", icon: "📚", tab: "lib" }, { id: "s5", icon: "🤝", tab: "bridge" }
];
export var lastLog = {};

/* =====================================================================
   PROFİLLER, XP & DURAKLAR (sunucusuz — tamamı localStorage)
   - lab.students   : { KOD: profil }  ("GUEST" = giriş yapmamış misafir)
   - lab.session    : aktif öğrenci kodu
   - lab.mentors    : { MNT-XXX: eğitmen }   lab.mentorSession
   - lab.parentLink : velinin bağlandığı öğrenci kodu
   - lab.questions  : Soru-Köprü havuzu
   ===================================================================== */
/* Etkinlik günlüğü: Veli Köşesi'nde "Bugün Bunu Çalıştı" için */

export function blankProfile(code, name, grade) {
  return { code: code, name: name || "", grade: grade || "", created: Date.now(), xp: 0,
    missions: { m1: false, m2: false, m3: false, m4: false }, stops: {}, det: { score: 0, done: {}, wrong: {} }, badges: {}, log: [], asked: 0,
    units: {}, err: {}, bio: {} };
}
export function P() { return students[ST.session || GUEST]; }
export function saveStudents() { store.set("lab.students", students); }
export function saveMentors() { store.set("lab.mentors", mentors); }
export function initials(n) { return (n || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("") || "?"; }
/* Benzersiz kod: öğrenci "ELZ-482", eğitmen "MNT-317" */
export function genCode(prefix, taken) {
  var A = "ABCDEFGHJKLMNPRSTUVYZ", c;
  do {
    var p = prefix || "";
    if (!prefix) for (var i = 0; i < 3; i++) p += A.charAt(Math.floor(Math.random() * A.length));
    c = p + "-" + (100 + Math.floor(Math.random() * 900));
  } while (taken[c]);
  return c;
}
                     // seviye eşikleri (XP)
export function levelOf(xp) { var l = 1; for (var i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i]) l = i + 1; return l; }
export function addXP(n) {
  var p = P(), before = levelOf(p.xp);
  p.xp += n; saveStudents();
  var after = levelOf(p.xp);
  if (after > before) toast("🚀 " + esc(t("levelUp", { t: t("lv" + after) })), "ok");
  refreshProgressViews();
}
export function completeStop(id) {
  var p = P(); if (!id || p.stops[id]) return;
  p.stops[id] = Date.now(); saveStudents();
  toast("🗺️ " + esc(t("stopUnlocked", { s: t("st" + id.slice(1)), x: 20 })), "ok", { action: { label: "🗺️ " + t("grpMap"), fn: function () { showTab("map"); } } });
  addXP(20);
}
export function logAct(k) {
  var p = P(), now = Date.now();
  completeStop("s1");                                       // Çırak Kaşif: ilk etkileşim
  if (ST.labUnit && ST.labUnitTab === k) {                  // Deney Listesi'nden açılan deneyde ilk etkileşim → "Tamamlandı"
    p.labs = p.labs || {};
    if (!p.labs[ST.labUnit]) { p.labs[ST.labUnit] = now; saveStudents(); }
  }
  if (lastLog[k] && now - lastLog[k] < 60000) return;       // aynı konuyu dakikada bir kaydet
  lastLog[k] = now;
  p.log.push({ k: k, ts: now }); if (p.log.length > 80) p.log.shift();
  saveStudents();
}
export function refreshProgressViews() {
  renderMissions(); updateProfileBtn();
  if (ST.activeTab === "map") renderMap();
  if (ST.activeTab === "parent") renderParent();
  if (ST.activeTab === "home") renderHome();
  if (ST.activeTab === "teacher") renderTeacher();
  if (ST.activeTab === "bugs") $("#detScore").textContent = P().det.score;
}
export function afterAccountChange() {
  lastLog = {};
  renderMissions(); updateProfileBtn(); renderBugs(); renderBridge(); renderParent(); renderMap();
  renderHome(); renderUnitStudy(); renderBio(); renderTeacher();
}
export function badgesOf(p) {
  var b = [];
  ["m1", "m2", "m3"].forEach(function (m) { if (p.missions[m]) b.push("🏅 " + t("badge_" + m)); });
  if (p.badges.det) b.push("🕵️ " + t("badge_det"));
  if (p.stops.s5) b.push("🤝 " + t("st5"));
  return b;
}
export function gradeLabel(g) { return !g ? "—" : g === "other" ? t("gradeOther") : t("gradeN", { n: g }); }
export function updateProfileBtn() {
  const [icon,key,account] = {
    student:["🎒","roleStudent",students?.[ST.session]],
    teacher:["👩‍🏫","roleTeacher",teachers?.[teacherSession]],
    parent:["🏡","roleParent",parents?.[parentSession]],
    mentor:["🎓","roleMentor",mentors?.[ST.mentorSession]]
  }[role] || ["👤","guestBadge",null];
  const label=t(key), name=account?.name || "";
  $("#profileIcon").textContent=icon;
  $("#profileLbl").textContent=name || label;
  $("#profileRole").textContent=name ? label : "";
  const btn=$("#profileBtn");
  btn.title=[name,label].filter(Boolean).join(" · ");
  btn.setAttribute("aria-label",btn.title);
}
export function copyText(s) {
  function done() { toast("📋 " + esc(t("copied")), "ok", { ms: 2000 }); }
  function fallback() {
    var ta = document.createElement("textarea"); ta.value = s; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done();
  }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(s).then(done, fallback); else fallback();
}
export function isToday(ts) { return new Date(ts).toDateString() === new Date().toDateString(); }

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_20() {
students = store.get("lab.students", {});
ST.session = store.get("lab.session", null);
mentors = store.get("lab.mentors", {});
ST.mentorSession = store.get("lab.mentorSession", null);
ST.parentLink = store.get("lab.parentLink", null);
if (!students[GUEST]) {
  students[GUEST] = blankProfile(GUEST);
  var oldMissions = store.get("lab.missions", null);       // önceki sürümden kalan görev durumu
  if (oldMissions) students[GUEST].missions = oldMissions;
}
if (ST.session && !students[ST.session]) ST.session = null;
if (ST.mentorSession && !mentors[ST.mentorSession]) ST.mentorSession = null;
}
