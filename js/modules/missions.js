/* Görevler & rozetler */
import { t } from "../core/i18n.js";
import { confetti, toast } from "../core/ui.js";
import { $, esc } from "../core/utils.js";
import { openModal } from "./inspiration.js";
import { renderBio } from "./lab-biology.js";
import { P, addXP, completeStop, saveStudents } from "./profiles.js";

export var MISSION_FIELD = { m1: "phys", m2: "chem", m3: null, m4: "bio" };
export var MISSION_ICON = { m1: "⚡", m2: "🧪", m3: "📚", m4: "🔬" };
export var MISSION_IDS = ["m1", "m2", "m3", "m4"];
export var MISSION_STOP = { m1: "s2", m2: "s3", m3: "s4" };

/* =====================================================================
   GÖREVLER & ROZETLER
   ===================================================================== */
/* Görev durumu artık aktif öğrenci profiline (veya misafire) bağlı: P().missions */

export function renderMissions() {
  var done = 0, missions = P().missions;
  $("#missionList").innerHTML = MISSION_IDS.map(function (id) {
    if (missions[id]) done++;
    var f = MISSION_FIELD[id];
    return '<div class="mission' + (missions[id] ? " done" : "") + '"><span class="ck" aria-hidden="true">' + (missions[id] ? "✓" : MISSION_ICON[id]) + '</span><div><div class="mt">' + esc(t("task_" + id)) + "</div>" +
      (missions[id] ? '<div style="margin-top:4px"><span class="pill">🏅 ' + esc(t("badge_" + id)) + "</span> " + (f ? '<button class="btn small" type="button" data-role="' + f + '">✨ ' + esc(t("openRole")) + "</button>" : "") + "</div>" : "") + "</div></div>";
  }).join("");
  $("#mProg").textContent = done + "/" + MISSION_IDS.length;
}
export function completeMission(id) {
  var p = P();
  if (p.missions[id]) return;
  p.missions[id] = true; saveStudents(); renderMissions();
  confetti();
  var f = MISSION_FIELD[id];
  toast("<b>" + esc(t("taskDone")) + "</b><br>" + esc(t("badgeEarned", { b: t("badge_" + id) })), "ok",
    { icon: "🏅", ms: 9000, action: f ? { label: "✨ " + t("openRole"), fn: function () { openModal({ type: "role", field: f }); } } : null });
  completeStop(MISSION_STOP[id]);   // Haritam durağı
  addXP(30);
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_18() {
$("#missionsToggle").addEventListener("click", function () {
  var body = $("#missionsBody"), open = body.hidden;
  body.hidden = !open; this.setAttribute("aria-expanded", open ? "true" : "false");
});
$("#resetMissions").addEventListener("click", function () { P().missions = { m1: false, m2: false, m3: false, m4: false }; P().bio = {}; saveStudents(); renderMissions(); renderBio(); });
}
