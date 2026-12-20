/* Giriş noktası: modülleri içe aktarır, rol izolasyonu (Öğrenci · Öğretmen · Mentor · Veli), hızlı arama ve başlatma */
import { ST } from "./core/state.js";
import { applyI18n, t } from "./core/i18n.js";
import { ALL_TABS, GROUPS, groupOf, lastSub, showTab, applyRoleView, visibleSubs, goBack, navSubs, flatNav, flatOf } from "./core/router.js";
import { pageText, speak, stopSpeak, tts } from "./core/tts.js";
import { setMode, toast } from "./core/ui.js";
import { $, $$, esc, store } from "./core/utils.js";
import { GRADE_IDS } from "./modules/curriculum.js";
import { closeModal, modalState, openModal } from "./modules/inspiration.js";
import { updateChem } from "./modules/lab-chemistry.js";
import { loop } from "./modules/lab-physics.js";
import { __set_ensureDemoCode, ensureDemoCode } from "./modules/profile-modal.js";
import { GUEST, P, afterAccountChange, blankProfile, copyText, genCode, mentors, saveMentors, saveStudents, students } from "./modules/profiles.js";
import { questions, saveQ } from "./modules/soru-kopru.js";
import { initTelemetry, captureError } from "./core/telemetry.js";
import { hydrate, storageBackend } from "./core/db.js";
import { initVoices } from "./core/tts.js";
import { aiOpen } from "./modules/assistant.js";
import * as M_utils from "./core/utils.js";
import * as M_i18n from "./core/i18n.js";
import * as M_inspiration from "./modules/inspiration.js";
import * as M_ui from "./core/ui.js";
import * as M_router from "./core/router.js";
import * as M_lab_physics from "./modules/lab-physics.js";
import * as M_lab_chemistry from "./modules/lab-chemistry.js";
import * as M_resources from "./modules/resources.js";
import * as M_missions from "./modules/missions.js";
import * as M_profiles from "./modules/profiles.js";
import * as M_error_hunt from "./modules/error-hunt.js";
import * as M_soru_kopru from "./modules/soru-kopru.js";
import * as M_parent_guide from "./modules/parent-guide.js";
import * as M_progress_map from "./modules/progress-map.js";
import * as M_student_home from "./modules/student-home.js";
import * as M_lab_biology from "./modules/lab-biology.js";
import * as M_teacher_panel from "./modules/teacher-panel.js";
import * as M_assistant from "./modules/assistant.js";
import * as M_curriculum from "./modules/curriculum.js";
import * as M_lab_math from "./modules/lab-math.js";
import * as M_lab_links from "./modules/lab-links.js";
import { PANEL_HTML as HTML_phys } from "./modules/lab-physics.js";
import { PANEL_HTML as HTML_chem } from "./modules/lab-chemistry.js";
import { PANEL_HTML as HTML_lib } from "./modules/resources.js";
import { PANEL_HTML as HTML_bugs } from "./modules/error-hunt.js";
import { PANEL_HTML as HTML_bridge } from "./modules/soru-kopru.js";
import { PANEL_HTML as HTML_parent } from "./modules/parent-guide.js";
import { PANEL_HTML as HTML_map } from "./modules/progress-map.js";
import { PANEL_HTML as HTML_bio } from "./modules/lab-biology.js";
import { PANEL_HTML as HTML_home } from "./modules/student-home.js";
import { PANEL_HTML as HTML_math } from "./modules/lab-math.js";
import { PANEL_HTML as HTML_teacher } from "./modules/teacher-panel.js";
import { PANEL_HTML as HTML_labs, init_labs, resetLabGrade } from "./modules/lab-list.js";
import { PANEL_HTML as HTML_force, init_force } from "./modules/lab-force.js";
import { PANEL_HTML as HTML_solution, init_solution } from "./modules/lab-solution.js";
import { PANEL_HTML as HTML_photo, init_photo } from "./modules/lab-photo.js";
import { MENTOR_HTML as HTML_mentor } from "./modules/soru-kopru.js";
import { init_search } from "./modules/search.js";
import { init_labArt } from "./modules/lab-art.js";

export var role, teachers, teacherSession, parents, parentSession;
export var ROLE_UI = {
  student: { icon: "🎒", col: "#d9ebe9", k: "roleStudent", d: "roleStudentD" },
  mentor: { icon: "🎓", col: "#fde6c8", k: "roleMentor", d: "roleMentorD" },
  parent: { icon: "🏡", col: "#e4dcf5", k: "roleParent", d: "roleParentD" },
  teacher: { icon: "👩‍🏫", col: "#dbe8fb", k: "roleTeacher", d: "roleTeacherD" }
};
export var landState = { step: "roles" };

export function ensureFields(p) {
  p.units = p.units || {}; p.err = p.err || {}; p.bio = p.bio || {};
  p.det = p.det || { score: 0, done: {} }; p.det.wrong = p.det.wrong || {};
  return p;
}
export function setRole(r, quiet) { role = r; store.set("lab.role", r); if (!quiet) applyRoleView(r); }   // profil penceresinden rol değişince de görünüm anında güncellenir
export function recErr(k) { var p = P(); p.err[k] = (p.err[k] || 0) + 1; saveStudents(); }
export function normCode(v) {
  var c = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z]{3}\d{3}$/.test(c) ? c.slice(0, 3) + "-" + c.slice(3) : c;
}
export function firstName(n) { return String(n || "").trim().split(/\s+/)[0]; }
export function gradeKey(g) { var n = parseInt(g, 10); return !n ? 8 : Math.min(12, Math.max(3, n)); } // 3–12. sınıf
export function gradeFull(g) { var n = gradeKey(g); return t("gradeN", { n: n }) + (n === 8 ? " · LGS" : n === 12 ? " · YKS" : ""); }
export function gradeOptions(sel) {
  var s = "", k = gradeKey(sel);
  GRADE_IDS.forEach(function (g) { s += '<option value="' + g + '"' + (+g === k ? " selected" : "") + ">" + esc(gradeFull(g)) + "</option>"; });   // değer = mufredat.json "grades" anahtarı
  return s;
}
/* Yeni öğrenci kaydı (misafir ilerlemesi koda aktarılır) */
export function registerStudent(name, grade) {
  var code = genCode("", students), np = blankProfile(code, name, grade), g = students[GUEST];
  ["xp", "missions", "stops", "det", "badges", "log", "asked", "units", "err", "bio"].forEach(function (k) { if (g[k] !== undefined) np[k] = JSON.parse(JSON.stringify(g[k])); });
  ensureFields(np);
  students[GUEST] = ensureFields(blankProfile(GUEST)); students[GUEST].grade = np.grade;
  questions.forEach(function (q) { if (q.by === GUEST) { q.by = code; q.byName = name; } }); saveQ();
  students[code] = np; ST.session = code; store.set("lab.session", ST.session); saveStudents();
  return code;
}
export function fld(label, inner) {   // kapsayan etiket, içindeki alanın id'sine for ile bağlanır
  var m = /\bid="([^"]+)"/.exec(inner);
  return '<label class="field"' + (m ? ' for="' + m[1] + '"' : '') + '><span>' + esc(label) + "</span>" + inner + "</label>";
}
export function codeInput(ph) { return '<input id="lCode" name="lCode" class="code-in" maxlength="8" placeholder="' + ph + '" autocomplete="off" dir="ltr">'; }
export function renderLanding() {
  var box = $("#landBody"); if (!box) return;
  $("#landLang").value = ST.lang;
  $("#landDys").setAttribute("aria-pressed", document.body.classList.contains("dys") ? "true" : "false");
  $("#landHc").setAttribute("aria-pressed", document.body.classList.contains("hc") ? "true" : "false");
  if (landState.step === "roles") {
    box.innerHTML = '<div class="roles">' + ["student", "mentor", "parent", "teacher"].map(function (r) {
      var u = ROLE_UI[r];
      return '<button class="role-card" type="button" data-lrole="' + r + '" style="--rc:' + u.col + '"><span class="ri" aria-hidden="true">' + u.icon + "</span><b>" + esc(t(u.k)) + "</b><span>" + esc(t(u.d)) + "</span></button>";
    }).join("") + '</div><p style="margin-top:16px"><button class="linkbtn" type="button" data-lact="guest">🧭 ' + esc(t("guestGo")) + " →</button></p>";
    return;
  }
  var r = landState.role, u = ROLE_UI[r], mode = landState.mode || "have", h = "";
  h += '<div class="head"><button class="btn small ghost" type="button" data-lact="back">' + (ST.lang === "ar" ? "→ " : "← ") + esc(t("btnBack")) + '</button><span class="ri" style="--rc:' + u.col + '" aria-hidden="true">' + u.icon + '</span><h2 style="margin:0;font-size:1.25rem">' + esc(t(u.k)) + "</h2></div>";
  if (landState.created) {   // Yeni kod üretildi → göster + kopyala
    h += '<div class="alert ok">🎉 <span>' + esc(t("yourNewCode")) + '</span></div><div class="code-box"><b>' + esc(landState.created) + '</b><button class="btn small pri" type="button" data-lact="copy">📋 ' + esc(t("btnCopyCode")) + '</button></div><button class="btn pri big" type="button" data-lact="go">' + esc(t("btnContinue")) + " →</button>";
    $("#landBody").innerHTML = '<div class="land-form">' + h + "</div>";
    return;
  }
  h += '<div class="seg" style="display:flex"><button type="button" data-lmode="have" aria-pressed="' + (mode === "have") + '">🔑 ' + esc(t(r === "teacher" ? "haveCode" : "haveCode")) + '</button><button type="button" data-lmode="new" aria-pressed="' + (mode === "new") + '">✨ ' + esc(t("newCode")) + "</button></div>";
  h += '<form class="form" id="landForm" autocomplete="off">';
  if (mode === "have") {
    var ph = { student: "ELZ-482", mentor: "MNT-104", parent: "VEL-318", teacher: "OGR-215" }[r];
    h += fld(t(r === "student" ? "stuCode" : r === "mentor" ? "mentorCode" : r === "parent" ? "parentCode" : "teacherCode"), codeInput(ph));
    if (r === "parent") h += '<p class="muted" style="margin:0;font-size:.88rem">' + esc(t("parCodeHint")) + "</p>";
    h += '<button class="btn pri big" type="submit">' + esc(t("btnContinue")) + " →</button>";
    if (r === "parent") h += '<button class="linkbtn" type="button" data-lact="pdemo" style="justify-self:start">✨ ' + esc(t("useDemo")) + "</button>";
  } else {
    h += fld(t("fName"), '<input id="lName" name="lName" maxlength="60" autocomplete="off">');
    if (r === "student") h += fld(t("fGrade"), '<select id="lGrade" name="lGrade">' + gradeOptions(8) + "</select>");
    if (r === "mentor") {
      h += fld(t("fUni"), '<input id="lUni" name="lUni" maxlength="80" placeholder="ODTÜ Fizik / ad@ogr.edu.tr">');
      h += '<fieldset class="field" style="border:1px solid var(--line);border-radius:10px;padding:8px 12px"><legend>' + esc(t("fBranches")) + "</legend>" +
        ["phys", "chem", "bio", "math", "career"].map(function (b) { return '<label class="chk" for="lbr_' + b + '"><input type="checkbox" id="lbr_' + b + '" name="lbr" value="' + b + '"> ' + esc(t("br_" + b)) + "</label>"; }).join("") + "</fieldset>";
      h += '<label class="chk" for="lVerify"><input id="lVerify" name="lVerify" type="checkbox"> ' + esc(t("verifyChk")) + "</label>";
    }
    if (r === "parent") h += fld(t("fChildCode"), '<input id="lChild" name="lChild" class="code-in" maxlength="8" placeholder="ELZ-482" dir="ltr">');
    if (r === "teacher") h += fld(t("fSchool"), '<input id="lSchool" name="lSchool" maxlength="80" placeholder="Atatürk Ortaokulu / Fen Bilimleri">');
    h += '<button class="btn pri big" type="submit">✨ ' + esc(t("btnCreateCode")) + "</button>";
  }
  h += "</form>";
  if (r === "teacher") h += '<button class="btn" type="button" data-lact="tdemo">✨ ' + esc(t("btnDemoTeacher")) + "</button>";
  box.innerHTML = '<div class="land-form">' + h + "</div>";
}
export function showLanding() {
  landState = { step: "roles" };
  document.body.classList.add("land-on"); $("#landing").hidden = false;
  if(modalState)closeModal(); renderLanding(); $("#landing").scrollTop = 0;
}
export async function enterAs(r) {
  setRole(r, true);
  $("#landing").hidden = true; document.body.classList.remove("land-on");
  landState = { step: "roles" };
  ST.activeTab = { student: "home", mentor: "mentor", parent: "parent", teacher: "teacher", guest: "home" }[r] || "home";
  store.set("lab.tab", ST.activeTab);
  try {afterAccountChange();} catch(e){captureError(e,{kind:"refresh",source:"account"});}
  applyRoleView(r);                 // önce tüm rol sekmelerini gizle, sonra yalnızca bu rolünkileri göster
  await store.flush();              // lab.role / lab.session / lab.tab IndexedDB'ye yazılmadan devam etme
}
export async function signOut() {
  stopSpeak(); if (modalState) closeModal();
  ST.session = null; ST.mentorSession = null; teacherSession = null; parentSession = null; ST.parentLink = null; ST.teacherView = null; role = null;
  ["lab.mentorSession", "lab.teacherSession", "lab.parentSession", "lab.parentLink", "lab.teacherView"].forEach(function (k) { store.set(k, null); });
  await Promise.all(["lab.role", "lab.session", "lab.tab"].map(function (k) { return store.del(k); }));   // kv'den tamamen sil
  ST.activeTab = null;
  afterAccountChange();
  applyRoleView(null);              // hiçbir modül görünmez
  showLanding();                    // yalnızca giriş ekranı
}
/* Demo öğrenci: öğretmen/veli paneli için örnek veriyle ELZ-482 */
export function seedDemo() {
  var c = "ELZ-482", now = Date.now(), d = students[c];
  if (!d) { d = blankProfile(c, "Elif Yılmaz", "8"); students[c] = d; }
  ensureFields(d);
  if (!Object.keys(d.units).length && !Object.keys(d.err).length) {
    d.xp = Math.max(d.xp, 130); d.missions.m1 = true;
    d.stops.s1 = d.stops.s1 || now - 7200000; d.stops.s2 = d.stops.s2 || now - 3600000;
    d.units = { u8c: "hard", u8p: "ok" }; d.err = { blown: 3, chemMiss: 1, bioZoom: 2 };
    d.det.score = Math.max(d.det.score, 20); d.det.done.ai1 = true; d.det.done.ai2 = true; d.det.wrong = { nw1: 1, src1: 2 };
    if (!d.log.length) d.log = [{ k: "bugs", ts: now - 5400000 }, { k: "phys", ts: now - 1800000 }];
  }
  saveStudents(); return c;
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_26() {
/* =====================================================================
   ROLLER & ROL SEÇİMLİ GİRİŞ EKRANI
   - lab.role: "student" | "mentor" | "parent" | "teacher" | "guest"
   - lab.teachers / lab.teacherSession (OGR-XXX) · lab.parents / lab.parentSession (VEL-XXX)
   ===================================================================== */
role = store.get("lab.role", null);
teachers = store.get("lab.teachers", {});
teacherSession = store.get("lab.teacherSession", null);
parents = store.get("lab.parents", {});
parentSession = store.get("lab.parentSession", null);
ST.teacherView = store.get("lab.teacherView", null);
if (teacherSession && !teachers[teacherSession]) teacherSession = null;
if (parentSession && !parents[parentSession]) parentSession = null;
role = null; ST.session = ST.mentorSession = teacherSession = parentSession = ST.parentLink = ST.teacherView = null; // önceki sürümden gelen oturumlar
Object.keys(students).forEach(function (c) { ensureFields(students[c]); });
__set_ensureDemoCode(function () {   // profil modalındaki "Demo kodu kullan" da aynı demo öğrenciyi kullanır
  if (ST.session) return ST.session;
  return seedDemo();
});
$("#landBody").addEventListener("click", function (e) {
  var rc = e.target.closest("[data-lrole]");
  if (rc) { landState = { step: "form", role: rc.getAttribute("data-lrole"), mode: "have" }; renderLanding(); var f = $("#lCode"); if (f) f.focus(); return; }
  var md = e.target.closest("[data-lmode]");
  if (md) { landState.mode = md.getAttribute("data-lmode"); renderLanding(); var ff = $("#lCode") || $("#lName"); if (ff) ff.focus(); return; }
  var a = e.target.closest("[data-lact]"); if (!a) return;
  var act = a.getAttribute("data-lact");
  if (act === "back") { landState = { step: "roles" }; renderLanding(); }
  else if (act === "guest") { ST.session = null; store.set("lab.session", null); enterAs("guest"); }
  else if (act === "copy") copyText(landState.created);
  else if (act === "go") {
    var r = landState.role;
    if (r === "parent" && parents[parentSession] && parents[parentSession].child) { ST.parentLink = parents[parentSession].child; store.set("lab.parentLink", ST.parentLink); }
    enterAs(r);
  }
  else if (act === "pdemo") { $("#lCode").value = seedDemo(); }
  else if (act === "tdemo") { ST.teacherView = seedDemo(); store.set("lab.teacherView", ST.teacherView); enterAs("teacher"); }
});
$("#landBody").addEventListener("submit", function (e) {
  e.preventDefault();
  var r = landState.role, mode = landState.mode || "have";
  if (mode === "have") {
    var c = normCode($("#lCode").value);
    if (r === "student" && students[c] && c !== GUEST) { ST.session = c; store.set("lab.session", c); toast("👋 " + esc(t("welcome", { n: students[c].name, c: c })), "ok"); enterAs("student"); }
    else if (r === "mentor" && mentors[c]) { ST.mentorSession = c; store.set("lab.mentorSession", c); toast("🎓 " + esc(t("mentorWelcome", { n: mentors[c].name, c: c })), "ok"); enterAs("mentor"); }
    else if (r === "teacher" && teachers[c]) { teacherSession = c; store.set("lab.teacherSession", c); enterAs("teacher"); }
    else if (r === "parent" && parents[c]) {
      parentSession = c; store.set("lab.parentSession", c);
      if (parents[c].child && students[parents[c].child]) { ST.parentLink = parents[c].child; store.set("lab.parentLink", ST.parentLink); }
      enterAs("parent");
    }
    else if (r === "parent" && students[c] && c !== GUEST) { ST.parentLink = c; store.set("lab.parentLink", c); toast("✅ " + esc(t("parLinked")), "ok"); enterAs("parent"); }
    else if (students[c] || mentors[c] || teachers[c] || parents[c]) toast(t("wrongRoleCode"), "warn");
    else toast(t("codeNotFound"), "bad");
    return;
  }
  var name = $("#lName").value.trim();
  if (!name) { toast(t("needName"), "warn"); $("#lName").focus(); return; }
  if (r === "student") landState.created = registerStudent(name, $("#lGrade").value);
  else if (r === "mentor") {
    var br = $$('input[name="lbr"]:checked', $("#landBody")).map(function (x) { return x.value; });
    if (!br.length) { toast(t("needBranch"), "warn"); return; }
    var uni = $("#lUni").value.trim(), mc = genCode("MNT", mentors);
    mentors[mc] = { code: mc, name: name, uni: uni, branches: br, verified: $("#lVerify").checked || /\.edu(\.[a-z]{2})?\b/i.test(uni), solved: 0, minutes: 0, created: Date.now() };
    saveMentors(); ST.mentorSession = mc; store.set("lab.mentorSession", mc); landState.created = mc;
  } else if (r === "parent") {
    var ch = normCode($("#lChild").value);
    if (ch && !students[ch]) { toast(t("codeNotFound"), "bad"); return; }
    var vc = genCode("VEL", parents);
    parents[vc] = { code: vc, name: name, child: ch || null, created: Date.now() };
    store.set("lab.parents", parents); parentSession = vc; store.set("lab.parentSession", vc); landState.created = vc;
  } else if (r === "teacher") {
    var oc = genCode("OGR", teachers);
    teachers[oc] = { code: oc, name: name, school: $("#lSchool").value.trim(), created: Date.now() };
    store.set("lab.teachers", teachers); teacherSession = oc; store.set("lab.teacherSession", oc); landState.created = oc;
  }
  renderLanding();
});
$("#landLang").addEventListener("change", function () { stopSpeak(); ST.lang = this.value; store.set("lab.lang", ST.lang); applyI18n(); });
$("#landSpeak").addEventListener("click", function () { if (tts.speaking) stopSpeak(); else speak(pageText()); });
$("#landDys").addEventListener("click", function () { $("#dysBtn").click(); renderLanding(); });
$("#landHc").addEventListener("click", function () { $("#hcBtn").click(); renderLanding(); });
const account=$("#accountMenu"),profile=$("#profileBtn"),options=$("#accountOptions");
function setAccountOpen(open){
  options.hidden=!open;
  profile.setAttribute("aria-expanded",String(open));
}
profile.addEventListener("click",()=>setAccountOpen(options.hidden));
$("#logoutAction").addEventListener("click",()=>{setAccountOpen(false);signOut()});
document.addEventListener("click",e=>{if(!account.contains(e.target))setAccountOpen(false)});
account.addEventListener("focusout",e=>{if(e.relatedTarget&&!account.contains(e.relatedTarget))setAccountOpen(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!options.hidden){setAccountOpen(false);profile.focus()}});
const trigger=$("#progressLink"),drawer=$("#progressDrawer"),brand=trigger.parentElement;
let closeDelay, suppressHover=false;
function closeDrawer(){
 if(drawer.hidden)return;
 suppressHover=trigger.matches(":hover")||drawer.matches(":hover");
 clearTimeout(closeDelay);drawer.hidden=true;trigger.setAttribute("aria-expanded","false");
 $("#drawerSummary").replaceChildren();
}
function openDrawer(){
 clearTimeout(closeDelay);
 if(!M_router.isAllowed("map")||!drawer.hidden||document.body.classList.contains("land-on"))return;
 setAccountOpen(false);$("#labStatus").open=false;
 M_progress_map.renderSummary($("#drawerSummary"));

 drawer.hidden=false;trigger.setAttribute("aria-expanded","true");
}
document.addEventListener("pointermove",e=>{if(!trigger.contains(e.target))suppressHover=false});
trigger.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!suppressHover)openDrawer()});
trigger.addEventListener("click",e=>{
 if(!drawer.hidden&&e.pointerType==="touch"){closeDrawer();return}
 openDrawer();if(!e.detail)$("#drawerClose").focus();
});
for(const el of [brand,drawer]){
 el.addEventListener("pointerenter",()=>clearTimeout(closeDelay));
 el.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")closeDelay=setTimeout(()=>{if(!drawer.contains(document.activeElement))closeDrawer()},260)});
}
function dismiss(){closeDrawer();trigger.focus({preventScroll:true})}
$("#drawerClose").onclick=dismiss;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!drawer.hidden)dismiss()});
for(const event of ["click","focusin"])document.addEventListener(event,e=>{
 if(!drawer.hidden&&!drawer.contains(e.target)&&!trigger.contains(e.target))closeDrawer();
});
window.addEventListener("resize",closeDrawer);
$("#allProgress").addEventListener("click",()=>{
 closeDrawer();
 if(!M_router.isAllowed("map"))return;
 showTab("map");window.scrollTo(0,0);
 const title=$("#panel-map h1");if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
});
const info=$("#labStatus");
document.addEventListener("click",e=>{if(!info.contains(e.target))info.open=false});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&info.open){info.open=false;info.querySelector("summary").focus()}});
showLanding();
$("#landBody").removeAttribute("inert");
$("#bootNotice").hidden=true;
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_39() {
/* =====================================================================
   GENEL OLAY BAĞLAMA & BAŞLATMA
   ===================================================================== */
document.addEventListener("click", function (e) {
  var r = e.target.closest("[data-role]");
  if (r) { openModal({ type: "role", field: r.getAttribute("data-role") }); return; }
  var op = e.target.closest("[data-open-profile]");
  if (op) { openModal({ type: "profile", ptab: op.getAttribute("data-open-profile") }); return; }
  var sp = e.target.closest("[data-speak]");
  if (sp) {
    var k = sp.getAttribute("data-speak");
    if (tts.speaking) { stopSpeak(); return; }
    if (ALL_TABS.indexOf(k) >= 0) speak(pageText());
    else if (k === "phInfo") speak($("#phInfo").textContent);
    else speak(t("whatTitle") + " " + t(k));
  }
  // Erişilebilirlik menüsü dışına tıklanınca kapat
  if (!e.target.closest(".dd")) { $("#a11yMenu").hidden = true; $("#a11yBtn").setAttribute("aria-expanded", "false"); }
});
/* Ana gruplar ve alt sekmeler */
$$(".grp").forEach(function (b) {
  b.addEventListener("click", function () {
    var g = b.getAttribute("data-grp");
    var subs = visibleSubs(g);
    if (g === "lab") resetLabGrade();                                      // her girişte öğrencinin kayıtlı sınıfı seçili gelir
    showTab(g === "lab" && subs.indexOf("labs") >= 0 ? "labs" : subs.indexOf(lastSub[g]) >= 0 ? lastSub[g] : subs[0], { nav: true });   // Deney Labı → sınıf seçicili deney listesi
  });
});
$("#subtabs").addEventListener("click", function (e) {
  var b = e.target.closest("[data-sub]"); if (!b) return;
  var s = b.getAttribute("data-sub");
  if (s === "labs") resetLabGrade();                                       // Deney Labı: öğrencinin kayıtlı sınıfı seçili gelir
  showTab(s, { nav: true });
});
$("#backBtn").addEventListener("click", goBack);
$("#subtabs").addEventListener("keydown", function (e) {
  var subs = navSubs(), i = subs.indexOf(flatNav() ? flatOf(ST.activeTab) : ST.activeTab);
  var fwd = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight", back = fwd === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
  if (e.key === fwd) i = (i + 1) % subs.length; else if (e.key === back) i = (i + subs.length - 1) % subs.length; else return;
  showTab(subs[i], { nav: true }); var nb = $('[data-sub="' + subs[i] + '"]'); if (nb) nb.focus();
});
/* Erişilebilirlik açılır menüsü */
$("#a11yBtn").addEventListener("click", function () {
  var m = $("#a11yMenu"); m.hidden = !m.hidden; this.setAttribute("aria-expanded", m.hidden ? "false" : "true");
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape") { $("#a11yMenu").hidden = true; $("#a11yBtn").setAttribute("aria-expanded", "false"); } });

$("#ttsBtn").addEventListener("click", function () { if (tts.speaking) stopSpeak(); else speak(pageText()); });
$("#dysBtn").addEventListener("click", function () { setMode("dys", this, !document.body.classList.contains("dys")); });
$("#hcBtn").addEventListener("click", function () { setMode("hc", this, !document.body.classList.contains("hc")); updateChem(); });
$("#langSel").addEventListener("change", function () { stopSpeak(); ST.lang = this.value; store.set("lab.lang", ST.lang); applyI18n(); });

// Kayıtlı tercihleri uygula
setMode("dys", $("#dysBtn"), !!store.get("lab.dys", false));
setMode("hc", $("#hcBtn"), !!store.get("lab.hc", false));
if (ALL_TABS.indexOf(ST.activeTab) < 0) ST.activeTab = null;
applyRoleView(role);   // kv (IndexedDB) okunduktan sonra: yalnızca rolün sekmeleri
try { applyI18n(); } catch(e) { captureError(e,{kind:"init",source:"i18n"}); }
requestAnimationFrame(loop);
}

/* =====================================================================
   AÇILIŞ (bootstrap)
   1) Telemetri en önce kurulur (açılış hataları da yakalansın)
   2) IndexedDB açılır, eski localStorage verisi taşınır ve belleğe alınır
   3) Panel şablonları kapsayıcılara yerleştirilir
   4) Modül başlatıcıları, tek dosyalık sürümdeki sırayla çalışır
   5) Hızlı arama kısayolu + Service Worker
   ===================================================================== */
export const APP_VERSION = "3.0.0";
const PANELS = { phys: HTML_phys, chem: HTML_chem, lib: HTML_lib, bugs: HTML_bugs, bridge: HTML_bridge, parent: HTML_parent, map: HTML_map, bio: HTML_bio, home: HTML_home, math: HTML_math, teacher: HTML_teacher,
  labs: HTML_labs, force: HTML_force, solution: HTML_solution, photo: HTML_photo, mentor: HTML_mentor };
const INIT_ORDER = [
  ["core/utils.js#init_0", M_utils.init_0],
  ["core/i18n.js#init_4", M_i18n.init_4],
  ["modules/inspiration.js#init_8", M_inspiration.init_8],
  ["core/i18n.js#init_9", M_i18n.init_9],
  ["core/ui.js#init_12", M_ui.init_12],
  ["core/router.js#init_13", M_router.init_13],
  ["modules/lab-physics.js#init_14", M_lab_physics.init_14],
  ["modules/lab-chemistry.js#init_15", M_lab_chemistry.init_15],
  ["modules/resources.js#init_17", M_resources.init_17],
  ["modules/missions.js#init_18", M_missions.init_18],
  ["modules/inspiration.js#init_19", M_inspiration.init_19],
  ["modules/profiles.js#init_20", M_profiles.init_20],
  ["modules/error-hunt.js#init_22", M_error_hunt.init_22],
  ["modules/soru-kopru.js#init_23", M_soru_kopru.init_23],
  ["modules/parent-guide.js#init_24", M_parent_guide.init_24],
  ["modules/progress-map.js#init_25", M_progress_map.init_25],
  ["app.js#init_26", init_26],
  ["modules/student-home.js#init_27", M_student_home.init_27],
  ["modules/resources.js#init_28", M_resources.init_28],
  ["modules/lab-biology.js#init_29", M_lab_biology.init_29],
  ["modules/teacher-panel.js#init_30", M_teacher_panel.init_30],
  ["modules/assistant.js#init_31", M_assistant.init_31],
  ["modules/curriculum.js#init_32", M_curriculum.init_32],
  ["modules/assistant.js#init_34", M_assistant.init_34],
  ["modules/assistant.js#init_35", M_assistant.init_35],
  ["modules/lab-math.js#init_36", M_lab_math.init_36],
  ["modules/parent-guide.js#init_37", M_parent_guide.init_37],
  ["modules/lab-links.js#init_38", M_lab_links.init_38],
  ["modules/lab-list.js#init_labs", init_labs],
  ["modules/lab-force.js#init_force", init_force],
  ["modules/lab-solution.js#init_solution", init_solution],
  ["modules/lab-photo.js#init_photo", init_photo],
  ["modules/search.js#init_search", init_search],
  ["modules/lab-art.js#init_labArt", init_labArt],
  ["app.js#init_39", init_39]
];

function mountPanels() {
  Object.keys(PANELS).forEach(function (id) {
    var el = document.getElementById("panel-" + id);
    if (el && !el.childElementCount) el.innerHTML = PANELS[id];
  });
}

/* Hızlı arama: Ctrl/⌘ + K ya da "/" → Akıllı Asistan (müfredat + deney araması) açılır ve odaklanır */
function initQuickSearch() {
  var fab = document.getElementById("aiFab");
  if (fab) fab.setAttribute("aria-keyshortcuts", "Control+K /");
  document.addEventListener("keydown", function (e) {
    var tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
    var combo = (e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey) && !e.altKey;
    if (!combo && !(e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) return;
    if (!$("#landing").hidden || !$("#overlay").hidden) return;   // giriş ekranı / modal açıkken değil
    e.preventDefault();
    aiOpen(true);
  });
}

async function registerSW() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  try {
    /* Yeni sürüm (yeni CACHE_NAME) etkinleşip sayfayı devralınca bir kez yenile: aksi hâlde
       "önce önbellek" stratejisi yüzünden güncelleme ancak ikinci açılışta görünür. İlk kurulumda yenilemez. */
    if (navigator.serviceWorker.controller) {
      var reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (reloaded) return; reloaded = true; location.reload();
      });
    }
    var reg = await navigator.serviceWorker.register("./sw.js");
    reg.update().catch(function () { /* çevrimdışı: sonra denenir */ });   // yeni CACHE_NAME hemen fark edilsin
  } catch (e) {
    captureError(e, { kind: "sw" });                                        // sw.js 404 olsa da uygulama çalışır
  }
}

export async function boot() {
  initTelemetry({ release: "engelsiz-lab@" + APP_VERSION, getContext: function () { return { lang: ST.lang || "", tab: ST.activeTab || "", role: role || "none", store: storageBackend() }; } });
  await hydrate();
  mountPanels();
  INIT_ORDER.forEach(function (p) {
    try { p[1](); }
    catch (e) { captureError(e, { kind: "init", source: p[0] }); }   // bir modül çökse de diğerleri açılır
  });
  try {initVoices();} catch(e){captureError(e,{kind:"init",source:"voices"});}
  initQuickSearch();
  registerSW();
  document.documentElement.removeAttribute("data-booting");
}
// Yalnızca tarayıcıda başlat (Node testleri modülleri yan etkisiz içe aktarır)
if (typeof window !== "undefined" && typeof document !== "undefined") boot();
