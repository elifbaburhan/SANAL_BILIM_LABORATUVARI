/* Giriş / profil modalı (Öğrenci · Veli · Gönüllü Eğitmen) */
import { ST } from "../core/state.js";
import { gradeOptions, registerStudent, setRole } from "../app.js";
import { t } from "../core/i18n.js";
import { showTab } from "../core/router.js";
import { stopSpeak } from "../core/tts.js";
import { toast } from "../core/ui.js";
import { $, $$, esc, store } from "../core/utils.js";
import { closeModal, modalState, renderModal } from "./inspiration.js";
import { renderParent } from "./parent-guide.js";
import { GUEST, afterAccountChange, badgesOf, blankProfile, copyText, genCode, gradeLabel, initials, levelOf, mentors, saveMentors, saveStudents, students, updateProfileBtn } from "./profiles.js";
import { renderBridge } from "./soru-kopru.js";

/* =====================================================================
   GİRİŞ / PROFİL MODALI (3 sekme: Öğrenci · Veli · Gönüllü Eğitmen)
   ===================================================================== */
export function accountList(map, exclude, act) {
  var codes = Object.keys(map).filter(function (c) { return c !== exclude; });
  if (!codes.length) return "";
  return '<div class="acc-list">' + codes.map(function (c) {
    return '<div class="acc"><span><b>' + esc(map[c].name) + "</b> · <code>" + esc(c) + '</code></span><button class="btn small" type="button" data-pact="' + act + '" data-v="' + esc(c) + '">' + esc(t("btnUse")) + "</button></div>";
  }).join("") + "</div>";
}
export function studentTabHTML() {
  var p = ST.session ? students[ST.session] : null;
  if (p) {
    var lv = levelOf(p.xp);
    return '<div class="summary"><div class="avatar">' + esc(initials(p.name)) + '</div><div><h3 style="margin:0">' + esc(p.name) + '</h3><span class="muted">' + esc(gradeLabel(p.grade)) + " · " + esc(t("levelLbl", { n: lv, t: t("lv" + lv) })) + " · " + p.xp + " XP</span></div></div>" +
      '<p class="muted" style="margin:16px 0 6px;font-weight:700">' + esc(t("stuCode")) + '</p><div class="code-box"><b>' + esc(p.code) + '</b><button class="btn small pri" type="button" data-pact="copy" data-v="' + esc(p.code) + '">📋 ' + esc(t("btnCopyCode")) + "</button></div>" +
      '<div class="stats" style="margin-top:12px"><div class="stat"><small>XP</small><b>' + p.xp + '</b></div><div class="stat"><small>' + esc(t("grpMap")) + "</small><b>" + Object.keys(p.stops).length + "/5</b></div><div class=\"stat\"><small>" + esc(t("badgesLbl")) + "</small><b>" + badgesOf(p).length + "</b></div></div>" +
      '<div class="btn-row" style="margin-top:14px"><button class="btn small pri" type="button" data-pact="gomap">🗺️ ' + esc(t("grpMap")) + '</button><button class="btn small ghost" type="button" data-pact="logout">↩ ' + esc(t("btnLogout")) + "</button></div>" +
      (Object.keys(students).length > 2 ? '<h4 style="margin-top:18px">' + esc(t("savedAccounts")) + "</h4>" + accountList(students, GUEST, "use") : "");
  }
  var opts = gradeOptions(8);
  return '<p class="muted">' + esc(t("pStuIntro")) + '</p><div class="form">' +
    '<label class="field" for="pName">' + esc(t("fName")) + '<input id="pName" name="pName" maxlength="60" autocomplete="off"></label>' +
    '<label class="field" for="pGrade">' + esc(t("fGrade")) + '<select id="pGrade" name="pGrade">' + opts + "</select></label>" +
    '<button class="btn pri" type="button" data-pact="register">✅ ' + esc(t("btnRegister")) + "</button></div>" +
    '<div class="alert warn" style="margin-top:14px">ℹ️ <span>' + esc(t("guestNote")) + "</span></div>" +
    (Object.keys(students).length > 1 ? '<h4 style="margin-top:18px">' + esc(t("savedAccounts")) + "</h4>" + accountList(students, GUEST, "use") : "");
}
export function parentTabHTML() {
  var linked = ST.parentLink && students[ST.parentLink] ? students[ST.parentLink] : null;
  return '<p class="muted">' + esc(t("parIntro")) + "</p>" +
    (linked ? '<div class="alert ok" style="margin-bottom:12px">✅ <span>' + esc(t("parConnectedTo", { n: linked.name, c: linked.code })) + '</span></div><div class="btn-row" style="margin-bottom:16px"><button class="btn pri small" type="button" data-pact="goparent">🏡 ' + esc(t("btnGoParent")) + '</button><button class="btn small ghost" type="button" data-pact="unlink">✕ ' + esc(t("btnDisconnect")) + "</button></div>" : "") +
    '<div class="form"><label class="field" for="parCode">' + esc(t("stuCode")) + '<input id="parCode" name="parCode" maxlength="7" placeholder="ELZ-482" dir="ltr" autocomplete="off" style="text-transform:uppercase;font-family:var(--mono);font-size:1.25rem;letter-spacing:.1em"></label>' +
    '<button class="btn pri" type="button" data-pact="link">🔗 ' + esc(t("btnConnect")) + "</button>" +
    '<button class="btn small ghost" type="button" data-pact="demo" style="justify-self:start">✨ ' + esc(t("useDemo")) + "</button></div>";
}
export function mentorStatsHTML(m) {
  var left = Math.max(0, 3 - m.solved);
  return '<div class="stat"><small>' + esc(t("volTime")) + "</small><b>" + esc(t("minutes", { n: m.minutes })) + '</b></div><div class="stat"><small>' + esc(t("solvedCount")) + "</small><b>" + m.solved + '</b></div><div class="stat"><small>' + esc(t("certBadge")) + '</small><b style="font-size:.95rem;font-family:var(--font)">' + esc(left ? t("certLeft", { n: left }) : t("certEarned")) + "</b></div>";
}
export var MENTOR_BRANCHES = ["phys", "chem", "bio", "math", "career"];
/* Branş onay kutuları (kayıt formu ve profil düzenleme aynı işaretlemeyi kullanır) */
export function branchChecks(sel) {
  return '<fieldset class="field" style="border:1px solid var(--line);border-radius:10px;padding:8px 12px"><legend>' + esc(t("fBranches")) + "</legend>" +
    MENTOR_BRANCHES.map(function (b) { return '<label class="chk" for="mbr_' + b + '"><input type="checkbox" id="mbr_' + b + '" name="mbr" value="' + b + '"' + (sel && sel.indexOf(b) >= 0 ? " checked" : "") + "> " + esc(t("br_" + b)) + "</label>"; }).join("") + "</fieldset>";
}
export function branchPills(m) { return m.branches.map(function (b) { return '<span class="pill">' + esc(t("br_" + b)) + "</span>"; }).join(" "); }
export function mentorTabHTML() {
  var m = ST.mentorSession ? mentors[ST.mentorSession] : null;
  if (m) {
    return '<div class="summary"><div class="avatar" style="background:var(--acc)">' + esc(initials(m.name)) + '</div><div><h3 style="margin:0">' + esc(m.name) + '</h3><span class="muted">' + esc(m.uni || "—") + '</span><div class="tags" style="margin-top:6px">' + branchPills(m) + "</div></div></div>" +
      '<div style="margin:14px 0">' + (m.verified ? '<span class="vbadge">🎓 ' + esc(t("verified")) + " ✓</span>" : '<span class="vbadge no">⏳ ' + esc(t("notVerified")) + '</span> <button class="btn small" type="button" data-pact="verify">' + esc(t("btnVerify")) + "</button>") + "</div>" +
      '<p class="muted" style="margin:0 0 6px;font-weight:700">' + esc(t("mentorCode")) + '</p><div class="code-box"><b>' + esc(m.code) + '</b><button class="btn small pri" type="button" data-pact="copy" data-v="' + esc(m.code) + '">📋 ' + esc(t("btnCopyCode")) + "</button></div>" +
      '<div class="stats" style="margin-top:12px">' + mentorStatsHTML(m) + "</div>" +
      '<details class="mbr-edit" style="margin-top:12px"><summary>🏷️ ' + esc(t("mBrEdit")) + '</summary><p class="muted" style="margin:6px 0">' + esc(t("mBrHint")) + "</p>" + branchChecks(m.branches) +
      '<button class="btn small pri" type="button" data-pact="mbranches" style="margin-top:8px">💾 ' + esc(t("mBrSave")) + "</button></details>" +
      '<div class="btn-row" style="margin-top:14px"><button class="btn pri small" type="button" data-pact="gobridge">🌉 ' + esc(t("subBridge")) + '</button><button class="btn small ghost" type="button" data-pact="mlogout">↩ ' + esc(t("btnLogoutShort")) + "</button></div>";
  }
  return '<p class="muted">' + esc(t("menIntro")) + '</p><div class="form">' +
    '<label class="field" for="mName">' + esc(t("fName")) + '<input id="mName" name="mName" maxlength="60" autocomplete="off"></label>' +
    '<label class="field" for="mUni">' + esc(t("fUni")) + '<input id="mUni" name="mUni" maxlength="80" autocomplete="off" placeholder="ODTÜ Fizik / ad@ogr.edu.tr"></label>' +
    branchChecks(null) +
    '<label class="chk" for="mVerify"><input id="mVerify" name="mVerify" type="checkbox"> ' + esc(t("verifyChk")) + "</label>" +
    '<button class="btn pri" type="button" data-pact="mreg">🎓 ' + esc(t("btnMentorReg")) + "</button></div>" +
    (Object.keys(mentors).length ? '<h4 style="margin-top:18px">' + esc(t("savedMentors")) + "</h4>" + accountList(mentors, null, "muse") : "");
}
export function renderProfileModal(body) {
  var tab = modalState.ptab || "student";
  $("#modalTitle").textContent = "👤 " + t("btnProfile");
  var tabs = [["student", "🎒", "pTabStudent"], ["parent", "🏡", "pTabParent"], ["mentor", "🎓", "pTabMentor"]];
  body.innerHTML = '<div class="seg" style="margin-bottom:16px">' + tabs.map(function (x) {
    return '<button type="button" data-ptab="' + x[0] + '" aria-pressed="' + (x[0] === tab) + '">' + x[1] + " " + esc(t(x[2])) + "</button>";
  }).join("") + "</div>" + (tab === "student" ? studentTabHTML() : tab === "parent" ? parentTabHTML() : mentorTabHTML());
  body.onclick = profileAction;
}
export function goMentorBridge() { closeModal(); showTab("mentor"); } // görünüm role göre (mentor girişi role = "mentor" yapar)
/* Demo kolaylığı: kayıtlı bir öğrenci kodu yoksa örnek bir öğrenci oluştur */
export function ensureDemoCode() {
  if (ST.session) return ST.session;
  var codes = Object.keys(students).filter(function (c) { return c !== GUEST; });
  if (codes.length) return codes[codes.length - 1];
  var now = Date.now(), d = blankProfile("ELZ-482", "Elif Yılmaz", "8");
  d.xp = 130; d.missions.m1 = true; d.stops = { s1: now - 7200000, s2: now - 3600000 };
  d.det = { score: 20, done: { ai1: true, ai2: true } }; d.log = [{ k: "bugs", ts: now - 5400000 }, { k: "phys", ts: now - 1800000 }];
  students["ELZ-482"] = d; saveStudents();
  return "ELZ-482";
}
export function profileAction(e) {
  var pt = e.target.closest("[data-ptab]");
  if (pt) { modalState.ptab = pt.getAttribute("data-ptab"); stopSpeak(); renderModal(); return; }
  var b = e.target.closest("[data-pact]"); if (!b) return;
  var a = b.getAttribute("data-pact"), v = b.getAttribute("data-v");
  if (a === "copy") copyText(v);
  else if (a === "register") {
    var name = $("#pName").value.trim();
    if (!name) { toast(t("needName"), "warn"); $("#pName").focus(); return; }
    var code = registerStudent(name, $("#pGrade").value); setRole("student");   // misafir ilerlemesi koda aktarılır
    toast("👋 " + esc(t("welcome", { n: name, c: code })), "ok", { ms: 7000 });
    afterAccountChange(); renderModal();
  } else if (a === "use") {
    ST.session = v; store.set("lab.session", ST.session); setRole("student");
    toast("👋 " + esc(t("welcome", { n: students[v].name, c: v })), "ok");
    afterAccountChange(); renderModal();
  } else if (a === "logout") {
    ST.session = null; store.set("lab.session", null); afterAccountChange(); renderModal();
  } else if (a === "gomap") { closeModal(); showTab("map"); }
  else if (a === "link") {
    var c = $("#parCode").value.toUpperCase().replace(/\s/g, "");
    if (/^[A-Z]{3}\d{3}$/.test(c)) c = c.slice(0, 3) + "-" + c.slice(3);
    if (c && c !== GUEST && students[c]) {
      ST.parentLink = c; store.set("lab.parentLink", c); setRole("parent");
      toast("✅ " + esc(t("parLinked")), "ok");
      closeModal(); showTab("parent");
    } else toast(t("codeNotFound"), "bad");
  } else if (a === "demo") { $("#parCode").value = ensureDemoCode(); }
  else if (a === "unlink") { ST.parentLink = null; store.set("lab.parentLink", null); renderParent(); renderModal(); }
  else if (a === "goparent") { closeModal(); showTab("parent"); }
  else if (a === "mreg") {
    var mn = $("#mName").value.trim(), uni = $("#mUni").value.trim();
    var br = $$('input[name="mbr"]:checked', $("#modalBody")).map(function (x) { return x.value; });
    if (!mn) { toast(t("needName"), "warn"); return; }
    if (!br.length) { toast(t("needBranch"), "warn"); return; }
    var mc = genCode("MNT", mentors);
    mentors[mc] = { code: mc, name: mn, uni: uni, branches: br, verified: $("#mVerify").checked || /\.edu(\.[a-z]{2})?\b/i.test(uni), solved: 0, minutes: 0, created: Date.now() };
    ST.mentorSession = mc; store.set("lab.mentorSession", mc); saveMentors(); setRole("mentor"); updateProfileBtn();
    toast("🎓 " + esc(t("mentorWelcome", { n: mn, c: mc })), "ok", { ms: 7000 });
    goMentorBridge();
  } else if (a === "muse") {
    ST.mentorSession = v; store.set("lab.mentorSession", v); setRole("mentor"); updateProfileBtn();
    toast("🎓 " + esc(t("mentorWelcome", { n: mentors[v].name, c: v })), "ok");
    goMentorBridge();
  } else if (a === "mbranches") {                                   // mentör branşlarını güncelle → gelen sorular yeniden süzülür
    var nb = $$('input[name="mbr"]:checked', $("#modalBody")).map(function (x) { return x.value; });
    if (!nb.length) { toast(t("needBranch"), "warn"); return; }
    mentors[ST.mentorSession].branches = nb; saveMentors(); renderModal(); renderBridge();
    toast("✅ " + esc(t("mBrSaved")), "ok");
  } else if (a === "verify") { mentors[ST.mentorSession].verified = true; saveMentors(); renderModal(); renderBridge(); }
  else if (a === "mlogout") { ST.mentorSession = null; store.set("lab.mentorSession", null); updateProfileBtn(); renderBridge(); renderModal(); }
  else if (a === "gobridge") goMentorBridge();
}
/* ensureDemoCode başka modülde yeniden tanımlanır (ES modül içe aktarmaları salt okunurdur) */
export function __set_ensureDemoCode(f) { ensureDemoCode = f; }
