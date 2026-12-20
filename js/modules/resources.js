/* Kaynaklar: açık eğitim kütüphanesi, föyler, PDF & konu çalışma */
import { ST } from "../core/state.js";
import { gradeFull, gradeOptions } from "../app.js";
import { L, t } from "../core/i18n.js";
import { showTab } from "../core/router.js";
import { toast } from "../core/ui.js";
import { $, esc, store } from "../core/utils.js";
import { UNIT_BY_ID, gradeId } from "./curriculum.js";
import { DEFAULT_SHEETS, openModal } from "./inspiration.js";
import { openLabById } from "./lab-links.js";
import { completeMission } from "./missions.js";
import { P, addXP, completeStop, logAct, saveStudents } from "./profiles.js";
import { SUBJ_ICON, renderHome, unitCardHTML, unitsFor } from "./student-home.js";

export var userSheets;
export var pdfURL = null;
export var pdfName = "";

/* ---------- PDF & Konu Çalışma alanı (Kaynaklar sekmesi) ---------- */

export function allSheets() {
  var d = DEFAULT_SHEETS.map(function (s) { return { id: s.id, subject: s.subject, title: L(s.title), level: L(s.level), body: L(s.body), mine: false }; });
  return d.concat(userSheets.map(function (s) {
    return { id: s.id, subject: s.subject, title: s.title, level: s.level, mine: true,
      body: (s.materials ? t("fMaterials") + ": " + s.materials + "\n\n" : "") + s.steps };
  }));
}
export function renderLibrary() {
  $("#sheetList").innerHTML = allSheets().map(function (s) {
    return '<article class="sheet ' + s.subject + '"><div class="tags"><span class="pill">' + esc(t("subj_" + s.subject)) + '</span><span class="pill">' + esc(s.mine ? t("tagMine") : t("tagDefault")) + "</span>" + (s.level ? '<span class="pill">' + esc(s.level) + "</span>" : "") + "</div>" +
      "<h4>" + esc(s.title) + "</h4><p>" + esc(s.body) + '</p><div class="btn-row">' +
      '<button class="btn small" type="button" data-act="view" data-id="' + s.id + '">👁 ' + esc(t("btnView")) + "</button>" +
      '<button class="btn small pri" type="button" data-act="txt" data-id="' + s.id + '">⬇ ' + esc(t("btnDlTxt")) + "</button>" +
      '<button class="btn small" type="button" data-act="json" data-id="' + s.id + '">⬇ ' + esc(t("btnDlJson")) + "</button>" +
      (s.mine ? '<button class="btn small ghost" type="button" data-act="del" data-id="' + s.id + '">🗑 ' + esc(t("btnDelete")) + "</button>" : "") +
      "</div></article>";
  }).join("");
}
export function findSheet(id) { return allSheets().filter(function (s) { return s.id === id; })[0]; }
export function sheetText(s) {
  return s.title + "\n" + new Array(Math.min(s.title.length, 60) + 1).join("=") + "\n" +
    t("fSubject") + ": " + t("subj_" + s.subject) + "\n" + t("fLevel") + ": " + (s.level || "-") + "\n\n" + s.body + "\n\n— " + t("appTitle") + "\n" + t("licenseLine") + "\n";
}
export function download(name, content, mime) {
  var blob = new Blob([content], { type: mime + ";charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
export function slug(s) { return (s.toLowerCase().replace(/[çÇ]/g, "c").replace(/[ğĞ]/g, "g").replace(/[ıİ]/g, "i").replace(/[öÖ]/g, "o").replace(/[şŞ]/g, "s").replace(/[üÜ]/g, "u").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "foy").slice(0, 50); }
export function renderUnitStudy() {
  if (!$("#unitGrid")) return;
  var p = P(), units = unitsFor(p);
  $("#studyGrade").innerHTML = gradeOptions(p.grade);
  $("#unitGrid").innerHTML = units.map(function (u) { return unitCardHTML(u, p, true); }).join("");
  var sel = $("#pdfUnitSel"), cur = sel.value;
  sel.innerHTML = units.map(function (u) { return '<option value="' + u.id + '">' + SUBJ_ICON[u.subj] + " " + esc(L(u.t)) + "</option>"; }).join("");
  if (cur && units.some(function (u) { return u.id === cur; })) sel.value = cur;
  renderPdfView();
}
export function renderPdfView() {
  var v = $("#pdfView");
  if (!pdfURL) { v.hidden = true; v.innerHTML = ""; return; }
  var u = UNIT_BY_ID[$("#pdfUnitSel").value], st = u ? P().units[u.id] : null;
  v.hidden = false;
  v.innerHTML = '<div class="btn-row" style="justify-content:space-between;margin-bottom:8px"><b>📄 ' + esc(pdfName) + "</b>" +
    (u ? '<div class="btn-row"><span class="muted" style="font-weight:700">' + esc(L(u.t)) + ':</span><button class="btn small" type="button" data-umark="ok" data-u="' + u.id + '" aria-pressed="' + (st === "ok") + '" style="' + (st === "ok" ? "background:var(--ok);color:#fff" : "") + '">✅ ' + esc(t("unitOk")) + '</button><button class="btn small" type="button" data-umark="hard" data-u="' + u.id + '" aria-pressed="' + (st === "hard") + '" style="' + (st === "hard" ? "background:var(--bad);color:#fff" : "") + '">🔁 ' + esc(t("unitHard")) + "</button></div>" : "") +
    '<button class="btn small ghost" type="button" id="pdfClose">✕ ' + esc(t("close")) + "</button></div>" +
    '<iframe class="pdf-frame" src="' + pdfURL + '" title="' + esc(pdfName) + '"></iframe>' +
    '<p class="muted" style="font-size:.85rem;margin:6px 0 0">' + esc(t("pdfNoView")) + ' <a href="' + pdfURL + '" target="_blank" rel="noopener">' + esc(t("pdfOpenTab")) + "</a></p>";
}
export function markUnit(id, val) {
  var p = P(), u = UNIT_BY_ID[id]; if (!u) return;
  var first = !p.units[id];
  if (p.units[id] === val) delete p.units[id]; else p.units[id] = val;
  saveStudents(); logAct("lib");
  if (p.units[id]) toast((val === "ok" ? "✅ " : "🔁 ") + esc(t(val === "ok" ? "unitMarkedOk" : "unitMarkedHard", { u: L(u.t) })), val === "ok" ? "ok" : "warn");
  if (first && p.units[id]) addXP(5);
  renderHome(); renderUnitStudy();
}
export function printDoc(title, bodyHTML) {
  $("#printArea").innerHTML = "<h1>" + esc(title) + "</h1>" + bodyHTML + '<p style="margin-top:24pt;font-size:9pt">— ' + esc(t("appTitle")) + " · " + esc(t("licenseLine")) + "</p>";
  window.print();
}
export function goAsk(u) {
  showTab("bridge");
  if (u) {
    $("#qTopic").value = u.subj === "sci" ? ({ phys: "phys", chem: "chem", bio: "bio" }[u.lab] || "phys") : u.subj;
    if (!$("#qText").value.trim()) $("#qText").value = "[" + t("unitWord") + ": " + L(u.t) + "] ";
  }
  $("#qText").focus();
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_17() {
/* =====================================================================
   3. AÇIK EĞİTİM KAYNAKLARI KÜTÜPHANESİ (localStorage)
   ===================================================================== */
userSheets = store.get("lab.userSheets", []);
$("#sheetList").addEventListener("click", function (e) {
  var b = e.target.closest("button[data-act]"); if (!b) return;
  var s = findSheet(b.getAttribute("data-id")); if (!s) return;
  var act = b.getAttribute("data-act");
  if (act === "view") openModal({ type: "sheet", id: s.id });
  if (act === "txt" || act === "json") { logAct("lib"); completeStop("s4"); }   // Haritam: Açık Kaynak Destekçisi
  if (act === "txt") download(slug(s.title) + ".txt", sheetText(s), "text/plain");
  if (act === "json") download(slug(s.title) + ".json", JSON.stringify({ title: s.title, subject: s.subject, level: s.level, language: ST.lang, body: s.body, license: "CC BY-SA 4.0", source: t("appTitle") }, null, 2), "application/json");
  if (act === "del" && confirm(t("confirmDel"))) {
    userSheets = userSheets.filter(function (x) { return x.id !== s.id; });
    store.set("lab.userSheets", userSheets); renderLibrary(); toast(t("deleted"));
  }
});
$("#addForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var title = $("#fTitle").value.trim(), steps = $("#fSteps").value.trim();
  if (!title || !steps) { toast(t("needTitle"), "warn"); return; }
  userSheets.push({ id: "u" + Date.now(), subject: $("#fSubject").value, title: title, level: $("#fLevel").value.trim(), materials: $("#fMaterials").value.trim(), steps: steps, created: new Date().toISOString() });
  store.set("lab.userSheets", userSheets);
  this.reset(); renderLibrary(); toast("✅ " + esc(t("saved")), "ok");
  completeMission("m3");
});
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_28() {
$("#pdfInput").addEventListener("change", function () {
  var f = this.files && this.files[0]; if (!f) return;
  if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { toast(t("notPdf"), "warn"); this.value = ""; return; }
  if (pdfURL) URL.revokeObjectURL(pdfURL);
  pdfURL = URL.createObjectURL(f); pdfName = f.name;          // sunucusuz: dosya yalnızca bu tarayıcıda açılır
  logAct("lib"); renderPdfView();
  $("#pdfView").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#pdfUnitSel").addEventListener("change", renderPdfView);
$("#pdfView").addEventListener("click", function (e) {
  if (e.target.closest("#pdfClose")) { URL.revokeObjectURL(pdfURL); pdfURL = null; $("#pdfInput").value = ""; renderPdfView(); }
});
$("#studyGrade").addEventListener("change", function () { P().grade = gradeId(this.value); saveStudents(); renderUnitStudy(); renderHome(); if (ST.activeTab) showTab(ST.activeTab); });   // değer = mufredat.json "grades" anahtarı
document.addEventListener("change", function (e) {
  if (e.target.matches && e.target.matches("[data-gradesel]")) {   // sınıf değişti → anahtar "3".."12", tüm sınıfa bağlı ekranlar yeniden çizilir
    P().grade = gradeId(e.target.value); saveStudents();
    renderHome(); renderUnitStudy(); if (ST.activeTab) showTab(ST.activeTab);
  }
});
document.addEventListener("click", function (e) {
  var m = e.target.closest("[data-umark]");
  if (m) { markUnit(m.getAttribute("data-u"), m.getAttribute("data-umark")); return; }
  var pr = e.target.closest("[data-uprint]");
  if (pr) {
    var u = UNIT_BY_ID[pr.getAttribute("data-uprint")]; logAct("lib"); completeStop("s4");
    printDoc(L(u.t), "<p><b>" + esc(gradeFull(u.grade)) + " · " + esc(t("subj_" + u.subj)) + "</b></p><p>" + esc(L(u.s)) + "</p>");
    return;
  }
  var ua = e.target.closest("[data-uask]");
  if (ua) { goAsk(UNIT_BY_ID[ua.getAttribute("data-uask")]); return; }
  var ha = e.target.closest("[data-hact]");
  if (ha) {
    if (ha.getAttribute("data-hact") === "study") { showTab("lib"); $("#unitStudy").scrollIntoView({ behavior: "smooth" }); }
    else goAsk(null);
    return;
  }
  var lb = e.target.closest("[data-lab]");
  if (lb) { openLabById(lb.getAttribute("data-lab"), lb.getAttribute("data-lunit")); return; }   // ünite → birebir deney
  var go = e.target.closest("[data-go]");
  if (go && !go.closest("#stopDetail")) showTab(go.getAttribute("data-go"));
});
}

/* Panel işaretlemesi: app.js, #panel-lib kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="libTitle"></h1><p data-i18n="libIntro"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="lib">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="card" id="unitStudy" style="margin-bottom:16px">
    <div class="lab-head" style="margin-bottom:10px">
      <div><h3>🎓 <span data-i18n="studyTitle"></span></h3><p class="muted" data-i18n="studyIntro"></p></div>
      <label class="field" style="min-width:180px" for="studyGrade"><span data-i18n="fGrade"></span><select id="studyGrade" name="studyGrade"></select></label>
    </div>
    <div class="unit-grid" id="unitGrid"></div>
  </div>
  <div class="card" id="pdfCard" style="margin-bottom:16px">
    <h3>📄 <span data-i18n="pdfTitle"></span></h3>
    <p class="muted" style="margin-top:0" data-i18n="pdfIntro"></p>
    <div class="btn-row" style="align-items:flex-end">
      <label class="btn pri" for="pdfInput">📂 <span data-i18n="pdfPick"></span></label>
      <input id="pdfInput" name="pdfInput" type="file" accept="application/pdf,.pdf" class="sr">
      <label class="field" style="min-width:240px;flex:1" for="pdfUnitSel"><span data-i18n="pdfUnit"></span><select id="pdfUnitSel" name="pdfUnitSel"></select></label>
    </div>
    <div id="pdfView" hidden style="margin-top:12px"></div>
  </div>
  <div class="lib-grid">
    <div class="sheets" id="sheetList"></div>
    <div class="card">
      <h3 data-i18n="formTitle"></h3>
      <form class="add" id="addForm" autocomplete="off">
        <label for="fTitle"><span data-i18n="fTitle"></span><input id="fTitle" name="fTitle" maxlength="90" data-i18n-ph="fTitlePh"></label>
        <label for="fSubject"><span data-i18n="fSubject"></span>
          <select id="fSubject" name="fSubject">
            <option value="phys" data-i18n="subj_phys"></option><option value="chem" data-i18n="subj_chem"></option>
            <option value="bio" data-i18n="subj_bio"></option><option value="other" data-i18n="subj_other"></option>
          </select></label>
        <label for="fLevel"><span data-i18n="fLevel"></span><input id="fLevel" name="fLevel" maxlength="40" data-i18n-ph="fLevelPh"></label>
        <label for="fMaterials"><span data-i18n="fMaterials"></span><input id="fMaterials" name="fMaterials" maxlength="200" data-i18n-ph="fMaterialsPh"></label>
        <label for="fSteps"><span data-i18n="fSteps"></span><textarea id="fSteps" name="fSteps" maxlength="3000" data-i18n-ph="fStepsPh"></textarea></label>
        <button class="btn pri" type="submit">💾 <span data-i18n="btnSave"></span></button>
        <p class="muted" style="font-size:.8rem;margin:0" data-i18n="licenseLine"></p>
      </form>
    </div>
  </div>
`;
