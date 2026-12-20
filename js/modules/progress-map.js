/* Haritam: öğrenme yolculuğu (SVG durak haritası) */
import { ST } from "../core/state.js";
import { t } from "../core/i18n.js";
import { showTab } from "../core/router.js";
import { $, esc } from "../core/utils.js";
import { LEVELS, P, STOPS, badgesOf, initials, levelOf } from "./profiles.js";
import { unitStats } from "../core/logic.js";
import { L } from "../core/i18n.js";
import { SUBICON } from "../core/router.js";
import { SUBJ_ICON, subjLevel, unitsFor } from "./student-home.js";
import { copyText } from "./profiles.js";
import { gradeFull } from "../app.js";
import { LAB_BRANCH, labDone, labUnitsFor } from "./lab-list.js";
import { labSim } from "./curriculum.js";

/* Ders sırası: alt sınıflarda Fen Bilimleri + Matematik, lisede Fizik · Kimya · Biyoloji · Matematik */
export var SUBJ_ORDER = ["sci", "phys", "chem", "bio", "math"];
/* Genel ilerleme ve ders bazlı seviye: "Anladım" işaretli üniteler + tamamlanan deneyler (saf, DOM'suz) */
export function progressOf(units, marks, labUnits, isDone) {
  var us = unitStats(units, marks), ld = labUnits.filter(function (u) { return isDone(u.id); }).length;
  var total = units.length + labUnits.length;
  var subjects = SUBJ_ORDER.map(function (s) {
    var st = unitStats(units.filter(function (u) { return u.subj === s; }), marks);
    return { subj: s, ok: st.ok, total: st.total, pct: st.pct };
  }).filter(function (s) { return s.total > 0; });
  return { unitsOk: us.ok, units: units.length, labsDone: ld, labs: labUnits.length, pct: total ? Math.round((us.ok + ld) / total * 100) : 0, subjects: subjects };
}
function barHTML(pct, label) {
  return '<div class="lvl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="' + esc(label) + '"><i style="width:' + pct + '%"></i></div>';
}

export var NODE_POS = [[90, 175], [300, 80], [510, 180], [720, 80], [910, 170]];
export var selStop = null;

/* =====================================================================
   HARİTAM — ÖĞRENME YOLCULUĞUM (SVG düğüm tabanlı keşif rotası)
   ===================================================================== */

export function stopState(p, i) {
  if (p.stops[STOPS[i].id]) return "done";
  for (var j = 0; j < STOPS.length; j++) if (!p.stops[STOPS[j].id]) return j === i ? "active" : "locked";
  return "locked";
}
export function renderSummary(target) {
  var p = P(), lv = levelOf(p.xp), done = STOPS.filter(function (s) { return p.stops[s.id]; }).length;
  var units = unitsFor(p), labUnits = labUnitsFor(p.grade);
  var pr = progressOf(units, p.units, labUnits, labDone);
  /* Profil + geniş "Genel ilerleme" çubuğu */
  target.innerHTML =
    '<div class="prof-row"><div class="prof-id"><div class="avatar">' + (ST.session ? esc(initials(p.name)) : "🧭") + '</div><div class="sum-main"><b class="prof-name">' + esc(ST.session ? p.name : t("guestBadge")) + "</b>" +
    '<span class="muted">' + esc(gradeFull(p.grade)) + (ST.session ? " · " + esc(t("codeLbl")) + ": " + esc(p.code) + ' <button class="btn small ghost copy-code" type="button" data-copy-code="' + esc(p.code) + '" aria-label="' + esc(t("btnCopyCode")) + '">📋</button>' : "") + "</span></div></div>" +
    '<div class="overall"><div class="overall-top"><b>' + esc(t("overallProg")) + '</b><b class="overall-pct">%' + pr.pct + "</b></div>" + barHTML(pr.pct, t("overallProg")) +
    '<small class="muted">' + esc(t("levelLbl", { n: lv, t: t("lv" + lv) })) + " · " + esc(lv >= 5 ? t("maxLevel") : t("nextLevel", { n: LEVELS[lv] - p.xp })) + "</small>" +
    '<small class="muted">' + esc(t("overallSub", { u: pr.unitsOk, un: pr.units, l: pr.labsDone, ln: pr.labs })) + " · " + p.xp + " XP · 🗺️ " + esc(t("stopsLbl", { n: done })) + "</small></div></div>" +
    (ST.session ? "" : '<div class="alert warn" style="margin-top:12px">ℹ️ <div>' + esc(t("guestNote")) + ' <button class="btn small" type="button" data-open-profile="student">👤 ' + esc(t("btnProfile")) + "</button></div></div>");
  return {p,pr,labUnits};
}
export function renderMap(){
  const {p,pr,labUnits}=renderSummary($("#mapSummary"));
  /* Derslere Göre Seviyem: öğrencinin sınıfındaki dersler (yüzde = "Anladım" işaretli üniteler) */
  $("#mapSubjects").innerHTML = pr.subjects.map(function (s) {
    var name = t("subj_" + s.subj);
    return '<article class="subj-card s-' + s.subj + '"><div class="subj-top"><span class="subj-ic" aria-hidden="true">' + SUBJ_ICON[s.subj] + "</span><h3>" + esc(name) + '</h3><b class="subj-pct">%' + s.pct + "</b></div>" +
      barHTML(s.pct, name) + '<small class="muted">' + esc(t("subjMeta", { l: subjLevel(s.pct), ok: s.ok, n: s.total })) + "</small></article>";
  }).join("");
  /* Deneylerim: sınıfın müfredatına bağlı deneyler · "Deney bekliyor" / "Tamamlandı" · ▶ Deneyi Aç */
  $("#mapLabs").innerHTML = labUnits.length ? labUnits.map(function (u) {
    var sim = labSim(u.labId), br = LAB_BRANCH[sim.tab] || "phys", ok = labDone(u.id);
    return '<article class="mylab-card br-' + br + '"><div class="mylab-top"><span class="subj-ic" aria-hidden="true">' + SUBICON[br] + "</span><h3>" + esc(L(u.t)) + "</h3></div>" +
      (ok ? '<span class="pill ok">✅ ' + esc(t("labStDone")) + "</span>" : '<span class="pill wait">⏳ ' + esc(t("labWaiting")) + "</span>") +
      '<button class="btn pri mylab-go" type="button" data-lab="' + esc(u.labId) + '" data-lunit="' + esc(u.id) + '" aria-label="' + esc(t("btnOpenLab") + ": " + L(u.t)) + '">▶ ' + esc(t("btnOpenLab")) + "</button></article>";
  }).join("") : '<p class="muted lab-empty">' + esc(t("labsEmpty")) + "</p>";
  if (selStop === null) { selStop = 0; for (var s = 0; s < STOPS.length; s++) if (!p.stops[STOPS[s].id]) { selStop = s; break; } }
  // SVG rota: gri taban yol + açılan duraklar arasında aydınlanan (akan) yol
  var svg = '<defs><linearGradient id="litGrad" x1="0" x2="1"><stop offset="0" stop-color="#2f9e6f"/><stop offset="1" stop-color="#e0a526"/></linearGradient></defs>';
  for (var i = 0; i < NODE_POS.length - 1; i++) {
    var a = NODE_POS[i], b = NODE_POS[i + 1];
    var d = "M" + a[0] + "," + a[1] + " C" + (a[0] + 110) + "," + a[1] + " " + (b[0] - 110) + "," + b[1] + " " + b[0] + "," + b[1];
    svg += '<path d="' + d + '" fill="none" stroke="#cfdae1" stroke-width="16" stroke-linecap="round"/>';
    if (p.stops[STOPS[i].id] && p.stops[STOPS[i + 1].id]) svg += '<path d="' + d + '" fill="none" stroke="url(#litGrad)" stroke-width="14" stroke-linecap="round"/><path class="lit" d="' + d + '" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"/>';
  }
  STOPS.forEach(function (st, i) {
    var x = NODE_POS[i][0], y = NODE_POS[i][1], state = stopState(p, i);
    var col = state === "done" ? "#23805a" : state === "active" ? "#d98b2b" : "#9fb1bd";
    var name = t("st" + (i + 1)), stTxt = t(state === "done" ? "stDone" : state === "active" ? "stActive" : "stLocked");
    svg += '<g class="node ' + state + (i === selStop ? " sel" : "") + '" data-stop="' + i + '" tabindex="0" role="button" aria-label="' + esc(name + " — " + stTxt) + '">' +
      (state === "active" ? '<circle class="ring" cx="' + x + '" cy="' + y + '" r="42"/>' : "") +
      '<circle class="core" cx="' + x + '" cy="' + y + '" r="38" fill="' + col + '" stroke="#fff" stroke-width="4"/>' +
      '<text x="' + x + '" y="' + (y + 11) + '" text-anchor="middle" font-size="30">' + st.icon + "</text>" +
      (state === "done" ? '<circle cx="' + (x + 28) + '" cy="' + (y - 28) + '" r="13" fill="#fff" stroke="#23805a" stroke-width="3"/><text x="' + (x + 28) + '" y="' + (y - 23) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#23805a">✓</text>' : "") +
      '<text x="' + x + '" y="' + (y + 64) + '" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor">' + esc(name) + "</text></g>";
  });
  $("#mapSvg").innerHTML = svg;
  $("#mapSvg").setAttribute("aria-label", t("mapTitle"));
  $("#stopList").innerHTML = STOPS.map(function (st, i) {
    var state = stopState(p, i);
    return '<button class="stop-chip ' + state + '" type="button" data-stopi="' + i + '" aria-pressed="' + (i === selStop) + '"><span style="font-size:1.3rem">' + st.icon + "</span><span>" + esc(t("st" + (i + 1))) + '<br><small class="muted">' + esc(t(state === "done" ? "stDone" : state === "active" ? "stActive" : "stLocked")) + "</small></span></button>";
  }).join("");
  var ss = STOPS[selStop], sState = stopState(p, selStop);
  $("#stopDetail").innerHTML = '<div class="summary"><span class="big-icon">' + ss.icon + '</span><div><h3 style="margin:0">' + esc(t("st" + (selStop + 1))) + '</h3><span class="pill ' + (sState === "done" ? "ok" : "wait") + '">' + esc(t(sState === "done" ? "stDone" : sState === "active" ? "stActive" : "stLocked")) + "</span></div></div>" +
    '<h4 style="margin:14px 0 4px">💡 ' + esc(t("howTo")) + "</h4><p>" + esc(t("h" + (selStop + 1))) + '</p><button class="btn pri" type="button" data-go="' + ss.tab + '">' + esc(t("btnGo")) + "</button>";
  var bl = badgesOf(p);
  $("#mapBadges").innerHTML = "<h3>🏅 " + esc(t("myBadges")) + "</h3>" + (bl.length ? '<div class="tags">' + bl.map(function (x) { return '<span class="pill" style="font-size:.85rem;padding:5px 12px">' + esc(x) + "</span>"; }).join("") + "</div>" : '<p class="muted">' + esc(t("noBadges")) + "</p>");
}
export function pickStop(i) { selStop = i; renderMap(); }

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_25() {
[$("#mapSummary"),$("#drawerSummary")].forEach(el=>el.addEventListener("click", function (e) { var c = e.target.closest("[data-copy-code]"); if (c) copyText(c.getAttribute("data-copy-code")); }));
$("#mapSvg").addEventListener("click", function (e) { var n = e.target.closest("[data-stop]"); if (n) pickStop(+n.getAttribute("data-stop")); });
$("#mapSvg").addEventListener("keydown", function (e) { var n = e.target.closest("[data-stop]"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickStop(+n.getAttribute("data-stop")); } });
$("#stopList").addEventListener("click", function (e) { var n = e.target.closest("[data-stopi]"); if (n) pickStop(+n.getAttribute("data-stopi")); });
$("#stopDetail").addEventListener("click", function (e) { var g = e.target.closest("[data-go]"); if (g) showTab(g.getAttribute("data-go")); });
}

/* Panel işaretlemesi: app.js, #panel-map kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1>📈 <span data-i18n="navProgress"></span></h1><p class="muted" data-i18n="mapIntro"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="map">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="card" id="mapSummary" style="margin-bottom:16px"></div>
  <section class="prog-sec" aria-labelledby="subjLvlH"><h2 class="sec-h" id="subjLvlH">📊 <span data-i18n="subjLevels"></span></h2><div class="subj-grid" id="mapSubjects"></div></section>
  <section class="prog-sec" aria-labelledby="myLabsH"><h2 class="sec-h" id="myLabsH">🔬 <span data-i18n="myLabs"></span></h2><div class="mylab-grid" id="mapLabs"></div></section>
  <div class="card" style="margin-bottom:16px">
    <div class="map-wrap"><svg id="mapSvg" viewBox="0 0 1000 290" role="group"></svg></div>
    <div class="stop-list" id="stopList"></div>
  </div>
  <div class="two-col"><div class="card" id="stopDetail" aria-live="polite"></div><div class="card" id="mapBadges"></div></div>
`;
