/* Öğrenci ana sayfası: sınıf bazlı MEB üniteleri ve ünite kartları */
import { ST } from "../core/state.js";
import { firstName, gradeFull, gradeKey, gradeOptions } from "../app.js";
import { L, LANGS, t, translations } from "../core/i18n.js";
import { unitStats } from "../core/logic.js";
import { $, esc } from "../core/utils.js";
import { CURR, gradeId } from "./curriculum.js";
import { P, initials, levelOf } from "./profiles.js";
import { LAB_ART } from "./lab-art.js";
/* Derslerim kartındaki alan çizimi (Fen Bilimleri → bilim insanı + behir) */
export var COURSE_ART = { sci: "chem", phys: "phys", chem: "chem", bio: "bio", math: "math" };

export var SUBJ_ICON = { sci: "🌱", phys: "⚡", chem: "🧪", bio: "🔬", math: "📐" };

/* =====================================================================
   ÖĞRENCİ ANA SAYFASI — Sınıf bazlı MEB müfredatı & akıllı yönlendirme
   ===================================================================== */

export function unitsFor(p) { return CURR[gradeId(p.grade)] || []; }
export function unitStatusPill(st) {
  return st === "ok" ? '<span class="pill ok">✅ ' + esc(t("unitOk")) + "</span>" : st === "hard" ? '<span class="pill bad">🔁 ' + esc(t("unitHard")) + "</span>" : '<span class="pill wait">' + esc(t("unitNone")) + "</span>";
}
/* Ünite detay kartı (Konu Çalışma): başlık + açıklama altında 3 eşit sütun — Çalışma Kaynağı · Laboratuvar · Durumum */
export function unitDetailHTML(u, p, course) {
  var st = p.units[u.id], x = u.x || {}, q = L(x.quickQuestion), a = L(x.quickAnswer);
  var src = (x.pdfUrl ? '<a href="' + esc(x.pdfUrl) + '" target="_blank" rel="noopener">📎 ' + esc(x.sourceLabel || t("uSource")) + "</a>" : "") +
    (x.programUrl ? '<a href="' + esc(x.programUrl) + '" target="_blank" rel="noopener">📘 ' + esc(t("uProgram")) + (x.program ? " (" + esc(x.program) + ")" : "") + "</a>" : "");
  return '<article class="unit unit-detail ' + u.subj + (st ? " st-" + st : "") + '" data-unit="' + esc(u.id) + '">' + (course ? '<button class="btn back-btn unit-back" type="button" data-course-close="' + esc(course) + '"><span class="back-arr" aria-hidden="true">←</span> ' + esc(t("btnBack")) + "</button>" : "") + '<div class="tags"><span class="pill">' + SUBJ_ICON[u.subj] + " " + esc(t("subj_" + u.subj)) + "</span>" + unitStatusPill(st) + "</div>" +
    "<h4>" + esc(L(u.t)) + "</h4><p>" + esc(L(u.s)) + "</p>" +
    (x.content || []).map(function(part){
      const long = part.topic.length > 105;
      const heading = {tr:"Konu başlıkları",en:"Topics",ar:"الموضوعات",ku:"Mijar",az:"Mövzular",tk:"Temalar"};
      return '<details class="uq meb-topic"><summary>'+esc(long ? (heading[ST.lang] || heading.tr) : part.topic)+'</summary>'+
      (long ? '<ul>'+part.topic.split(' · ').map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>' : '')+
      (x.content.length>1 || L(u.s)!==part.lesson ? '<p>'+esc(part.lesson)+'</p>' : '')+
      '<p><a target="_blank" rel="noopener" href="'+esc(part.url)+'">MEB ↗</a> · '+esc(part.codes.join(' · '))+'</p></details>';
    }).join("") +
    (q ? '<details class="uq"><summary>💡 ' + esc(t("uQuick")) + ": " + esc(q) + "</summary>" + (a ? "<p>✅ <b>" + esc(t("uAnswer")) + ":</b> " + esc(a) + "</p>" : "") + "</details>" : "") +
    '<div class="unit-cols" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))">' +
      '<section class="ucol"><h5>📄 ' + esc(t("colSource")) + "</h5>" + (src ? '<p class="usrc">' + src + "</p>" : '<p class="muted uno">' + esc(t("uNoSrc")) + "</p>") +
        '<button class="btn small" type="button" data-uprint="' + u.id + '">🖨 ' + esc(t("btnPrintPdf")) + "</button></section>" +
      '<section class="ucol"><h5>📌 ' + esc(t("colStatus")) + '</h5><div class="btn-row">' +
        '<button class="btn small" type="button" data-umark="ok" data-u="' + u.id + '" aria-pressed="' + (st === "ok") + '">✅ ' + esc(t("unitOk")) + "</button>" +
        '<button class="btn small" type="button" data-umark="hard" data-u="' + u.id + '" aria-pressed="' + (st === "hard") + '">🔁 ' + esc(t("unitHard")) + "</button></div>" +
        '<button class="btn small ghost" type="button" data-uask="' + u.id + '">🙋 ' + esc(t("askAbout")) + "</button></section>" +
    "</div></article>";
}
export function unitCardHTML(u, p, full) {
  if (full) return unitDetailHTML(u, p);
  var st = p.units[u.id], x = u.x || {}, q = L(x.quickQuestion), a = L(x.quickAnswer);
  return '<article class="unit ' + u.subj + (st ? " st-" + st : "") + '" data-unit="' + esc(u.id) + '"><div class="tags"><span class="pill">' + SUBJ_ICON[u.subj] + " " + esc(t("subj_" + u.subj)) + "</span>" + unitStatusPill(st) + "</div>" +
    "<h4>" + esc(L(u.t)) + "</h4>" + (full ? "<p>" + esc(L(u.s)) + "</p>" +
      (q ? '<details class="uq"><summary>💡 ' + esc(t("uQuick")) + ": " + esc(q) + "</summary>" + (a ? "<p>✅ <b>" + esc(t("uAnswer")) + ":</b> " + esc(a) + "</p>" : "") + "</details>" : "") +
      (x.pdfUrl || x.programUrl ? '<p class="usrc">📎 ' + (x.pdfUrl ? '<a href="' + esc(x.pdfUrl) + '" target="_blank" rel="noopener">' + esc(x.sourceLabel || t("uSource")) + "</a>" : "") +
        (x.programUrl ? (x.pdfUrl ? " · " : "") + '<a href="' + esc(x.programUrl) + '" target="_blank" rel="noopener">' + esc(t("uProgram")) + (x.program ? " (" + esc(x.program) + ")" : "") + "</a>" : "") + "</p>" : "") : "") +
    '<div class="btn-row"><button class="btn small" type="button" data-umark="ok" data-u="' + u.id + '" aria-pressed="' + (st === "ok") + '">✅ ' + esc(t("unitOk")) + '</button>' +
    '<button class="btn small" type="button" data-umark="hard" data-u="' + u.id + '" aria-pressed="' + (st === "hard") + '">🔁 ' + esc(t("unitHard")) + "</button></div>" +
    '<div class="btn-row">' + (full ? '<button class="btn small" type="button" data-uprint="' + u.id + '">🖨 ' + esc(t("btnPrintPdf")) + "</button>" : "") +
    (u.labId ? '<button class="btn small pri" type="button" data-lab="' + esc(u.labId) + '" data-lunit="' + u.id + '">' + (SUBJ_ICON[u.lab] || "🚧") + " " + esc(t("goLab")) + "</button>" : "") +
    '<button class="btn small ghost" type="button" data-uask="' + u.id + '">🙋 ' + esc(t("askAbout")) + "</button></div>" +
    (full && !u.labId ? '<p class="muted uno">' + esc(t("uNoLab")) + "</p>" : "") + "</article>";
}
/* Ders seviyesi (1–5): "Anladım" yüzdesinden — Derslerim ve İlerlemem aynı kuralı kullanır */
export function subjLevel(pct) { return Math.min(5, 1 + Math.floor((+pct || 0) / 25)); }
export var COURSE_ORDER = ["sci", "phys", "chem", "bio", "math"];
var openCourses = {};   // açık dersler: işaretleme sonrası yeniden çizimde kapanmasın
/* DERSLERİM — derse dokun, üniteleri açılsın (her ünite: ← Geri + 3 sütunlu detay kartı) */
export function renderHome() {
  if (!$("#panel-home")) return;
  var p = P(), units = unitsFor(p);
  $("#homeGradeBox").innerHTML = '<span aria-hidden="true">🎓</span><span>' + esc(t("changeGradeLbl")) + '</span><select id="homeGrade" name="homeGrade" data-gradesel aria-label="' + esc(t("changeGradeLbl")) + '">' + gradeOptions(p.grade) + "</select>";
  var html = COURSE_ORDER.map(function (s) {
    var list = units.filter(function (u) { return u.subj === s; }); if (!list.length) return "";
    var st = unitStats(list, p.units), name = t("subj_" + s), open = !!openCourses[s];
    return '<details class="course s-' + s + '" data-course="' + s + '"' + (open ? " open" : "") + "><summary>" +
      '<span class="subj-ic" aria-hidden="true">' + SUBJ_ICON[s] + '</span><span class="course-main"><b>' + esc(name) + "</b>" +
      '<span class="lvl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + st.pct + '" aria-label="' + esc(name) + '"><i style="width:' + st.pct + '%"></i></span>' +
      '<small class="muted">' + esc(t("courseMeta", { l: subjLevel(st.pct), p: st.pct, ok: st.ok, n: st.total })) + '</small></span><span class="lab-art course-art" aria-hidden="true">' + (LAB_ART[COURSE_ART[s]] || "") + '</span><span class="chev" aria-hidden="true">▾</span></summary>' +
      '<div class="course-units">' + list.map(function (u) { return unitDetailHTML(u, p, s); }).join("") + "</div></details>";
  }).join("");
  $("#homeUnits").innerHTML = html || '<p class="muted">' + esc(t("labsEmpty")) + "</p>";
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_27() {
translations.tr.changeGradeLbl = "Sınıf";
 LANGS.forEach(function (l) { translations[l].changeGradeLbl = translations[l].fGrade; });
var box = $("#homeUnits"); if (!box) return;
box.addEventListener("toggle", function (e) {                       // açık/kapalı durumu hatırla
  var d = e.target; if (d.matches && d.matches("details.course")) openCourses[d.getAttribute("data-course")] = d.open;
}, true);
box.addEventListener("click", function (e) {                        // ünite kartındaki ← Geri: dersi kapat, başlığına dön
  var b = e.target.closest("[data-course-close]"); if (!b) return;
  var d = b.closest("details.course"); if (!d) return;
  d.open = false; openCourses[d.getAttribute("data-course")] = false;
  var sm = d.querySelector("summary"); sm.scrollIntoView({ behavior: "smooth", block: "center" }); sm.focus({ preventScroll: true });
});
}

/* Panel işaretlemesi: app.js, #panel-home kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1>📚 <span data-i18n="navCourses"></span></h1><p class="muted" data-i18n="coursesHint"></p></div>
    <div class="btn-row">
      <label class="chip grade-chip" id="homeGradeBox" for="homeGrade"></label>
      <button class="btn small" type="button" data-go="lib">📄 <span data-i18n="act1"></span></button>
      <button class="btn small" type="button" data-speak="home">🔊 <span data-i18n="btnRead"></span></button>
    </div>
  </div>
  <div class="courses" id="homeUnits"></div>
`;
