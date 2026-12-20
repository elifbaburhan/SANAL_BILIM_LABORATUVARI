/* Deney eşleştirme: labId → gerçek simülasyon; eşleşme yoksa 'yapım aşamasında' kartı */
import {openModel} from "./models.js";
import { ST } from "../core/state.js";
import { LANGS, t, translations } from "../core/i18n.js";
import { showTab } from "../core/router.js";
import { $, esc } from "../core/utils.js";
import { labSim } from "./curriculum.js";
import { openLab } from "./lab-math.js";

export var NEWK6 = {
  labMissingTitle: ["Simülasyon hazırlanıyor", "Simulation in progress", "المحاكاة قيد الإعداد", "Sîmulasyon tê amadekirin", "Simulyasiya hazırlanır", "Simulýasiýa taýýarlanýar"],
  labMissing: ["Bu deneyin simülasyonu şu an yapım aşamasında.", "The simulation for this experiment is under construction.", "محاكاة هذه التجربة قيد الإنشاء حاليًا.", "Sîmulasyona vê ceribandinê niha di qonaxa çêkirinê de ye.", "Bu təcrübənin simulyasiyası hazırda hazırlanır.", "Bu tejribäniň simulýasiýasy häzir taýýarlanýar."],
  labMissingHint: ["Bu arada ünite özetini okuyup hızlı soruyu çözebilirsin.", "Meanwhile, read the unit summary and try the quick question.", "في الأثناء، اقرأ ملخص الوحدة وحاول حل السؤال السريع.", "Di vê navê de kurteya yekeyê bixwîne û pirsa bilez biceribîne.", "Bu arada ünitənin xülasəsini oxu və sürətli sualı həll et.", "Şol aralykda bölümiň gysgaça mazmunyny oka we çalt soragy çöz."],
  btnOk: ["Tamam", "OK", "حسنًا", "Baş e", "Oldu", "Bolýar"]
};

/* =====================================================================
   DENEY EŞLEŞTİRME (labId → gerçek simülasyon) & YAPIM AŞAMASI UYARISI
   ===================================================================== */

/* Eşleşme yoksa hiçbir deney açılmaz: sade uyarı kartı */
export function showLabMissing() {
  var box = $("#labMissing");
  if (!box) {
    box = document.createElement("div"); box.id = "labMissing"; box.className = "lab-missing";
    box.setAttribute("role", "alertdialog"); box.setAttribute("aria-modal", "false"); box.setAttribute("aria-labelledby", "labMissingH");
    document.body.appendChild(box);
    box.addEventListener("click", function (e) { if (e.target.closest("[data-lm-close]")) box.hidden = true; });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape") box.hidden = true; });
  }
  box.innerHTML = '<div class="card"><h3 id="labMissingH">🚧 ' + esc(t("labMissingTitle")) + "</h3><p><b>" + esc(t("labMissing")) + "</b></p><p class=\"muted\">" + esc(t("labMissingHint")) +
    '</p><div class="btn-row"><button class="btn small pri" type="button" data-lm-close>' + esc(t("btnOk")) + "</button></div></div>";
  box.hidden = false; box.querySelector("[data-lm-close]").focus();
}
/* Üniteden / asistandan deney aç: yalnızca labId'nin birebir karşılığı açılır */
export function openLabById(labId, unitId) {
  var sim = labSim(labId);
  if (sim) { ST.labUnit = unitId || null; ST.labUnitTab = sim.tab; }   // tamamlanma takibi (profiles.logAct)
  if(sim && sim.model)return openModel(labId,unitId);
  switch (labId) {
    case "ohm-circuit":
    case "ph-indicator":
    case "microscope-cell":
    case "force-motion":
    case "solution-conc":
    case "photosynthesis":
      showTab(sim.tab); return true;
    case "math-parabola":
    case "math-derivative":
    case "math-integral":
      openLab("math", sim.mode, unitId); return true;
    default:
      showLabMissing(); return false;                        // ASLA başka bir deneye düşme
  }
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_38() {
Object.keys(NEWK6).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK6[k][i] || NEWK6[k][0]; }); });
}
