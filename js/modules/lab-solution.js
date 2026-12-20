/* Kimya Labı: Çözeltiler — çözünürlük, doymuşluk, derişim (molarite, kütlece %) — 3, 7, 10. sınıf madde/çözelti üniteleri */
import { I18N_HOOKS, LANGS, t, translations } from "../core/i18n.js";
import { SOLUTES, solutionState } from "../core/logic.js";
import { $ } from "../core/utils.js";
import { ACT_NAME } from "./parent-guide.js";
import { logAct } from "./profiles.js";
import { SUBJ_ICON } from "./student-home.js";

export var NEWK10 = {
  subSolution: ["Çözeltiler", "Solutions", "المحاليل", "Çareserî", "Məhlullar", "Erginler"],
  solTitle: ["Çözelti ve Derişim Labı", "Solutions & Concentration Lab", "مختبر المحاليل والتركيز", "Laboratuvara Çareserî û Tîrbûnê", "Məhlul və qatılıq laboratoriyası", "Ergin we dykyzlyk barlaghanasy"],
  solGuide: ["Bir madde seç, suya ekle; su miktarını ve sıcaklığı değiştir. Su daha fazla çözemeyince çözelti doymuş olur ve fazlası dibe çöker.",
    "Choose a substance and add it to water; change the amount of water and the temperature. When water cannot dissolve any more, the solution is saturated and the excess settles at the bottom.",
    "اختر مادة وأضفها إلى الماء، وغيّر كمية الماء ودرجة الحرارة. عندما لا يستطيع الماء إذابة المزيد يصبح المحلول مشبعًا ويترسب الفائض في القاع.",
    "Maddeyekê hilbijêre û li avê zêde bike; mîqdara avê û germahiyê biguherîne. Dema av êdî nikare bihelîne, çareserî têr dibe û zêdeyî li binî datîne.",
    "Bir maddə seç və suya əlavə et; suyun miqdarını və temperaturu dəyiş. Su daha çox həll edə bilməyəndə məhlul doymuş olur və artığı dibə çökür.",
    "Bir madda saýla we suwa goş; suwuň mukdaryny we temperaturany üýtget. Suw mundan artyk eredip bilmese, ergin doýgun bolýar we artygy düýbüne çökýär."],
  sSolute: ["Çözünen madde", "Solute", "المذاب", "Madeya helyayî", "Həll olunan maddə", "Ereýän madda"],
  sNaCl: ["Sofra tuzu (NaCl)", "Table salt (NaCl)", "ملح الطعام (NaCl)", "Xwê (NaCl)", "Xörək duzu (NaCl)", "Nahar duzy (NaCl)"],
  sSugar: ["Şeker (sakkaroz)", "Sugar (sucrose)", "السكر (سكروز)", "Şekir (sakaroz)", "Şəkər (saxaroza)", "Şeker (saharoza)"],
  sCuSO4: ["Bakır(II) sülfat (CuSO₄)", "Copper(II) sulfate (CuSO₄)", "كبريتات النحاس الثنائي (CuSO₄)", "Sulfata sifir(II) (CuSO₄)", "Mis(II) sulfat (CuSO₄)", "Mis(II) sulfat (CuSO₄)"],
  sMass: ["Eklenen madde", "Amount added", "الكمية المضافة", "Mîqdara zêdekirî", "Əlavə olunan miqdar", "Goşulan mukdar"],
  sWater: ["Su", "Water", "الماء", "Av", "Su", "Suw"],
  sTemp: ["Sıcaklık", "Temperature", "درجة الحرارة", "Germahî", "Temperatur", "Temperatura"],
  sSolub: ["Çözünürlük", "Solubility", "الذوبانية", "Helbûnî", "Həll olma", "Ereýjilik"],
  sDissolved: ["Çözünen", "Dissolved", "المذاب فعليًا", "Helyayî", "Həll olunan", "Ereýän"],
  sExcess: ["Çöken (fazla)", "Settled (excess)", "المترسب (الفائض)", "Niştî (zêde)", "Çökən (artıq)", "Çöken (artyk)"],
  sMolarity: ["Molarite", "Molarity", "المولارية", "Molarîte", "Molyarlıq", "Molýarlyk"],
  sPct: ["Kütlece yüzde", "Mass percent", "النسبة الكتلية", "Sedî ya girseyî", "Kütlə payı", "Massa göterimi"],
  stPure: ["Saf su: henüz madde eklenmedi.", "Pure water: nothing added yet.", "ماء نقي: لم تتم إضافة أي مادة بعد.", "Ava paqij: hîn tiştek nehatiye zêdekirin.", "Təmiz su: hələ maddə əlavə olunmayıb.", "Arassa suw: entek madda goşulmady."],
  stUnsat: ["Doymamış çözelti: su biraz daha madde çözebilir.", "Unsaturated: the water can still dissolve more.", "محلول غير مشبع: يمكن للماء إذابة المزيد.", "Çareseriya netêr: av hîn dikare zêdetir bihelîne.", "Doymamış məhlul: su hələ daha çox həll edə bilər.", "Doýgun däl ergin: suw ýene-de eredip biler."],
  stSat: ["Doymuş çözelti: su bu sıcaklıkta daha fazlasını çözemez.", "Saturated: the water cannot dissolve more at this temperature.", "محلول مشبع: لا يستطيع الماء إذابة المزيد عند هذه الحرارة.", "Çareseriya têr: av di vê germahiyê de nikare zêdetir bihelîne.", "Doymuş məhlul: su bu temperaturda daha çox həll edə bilməz.", "Doýgun ergin: suw bu temperaturada mundan artyk eredip bilmeýär."],
  stSolid: ["Dibe çökme var: fazla madde çözünmedi. Su ekle ya da ısıt.", "Some solid settled: the excess did not dissolve. Add water or heat it.", "يوجد راسب: الفائض لم يذب. أضف ماءً أو سخّن.", "Niştin heye: zêdeyî nehelya. Av zêde bike an germ bike.", "Dibə çökmə var: artıq maddə həll olmadı. Su əlavə et və ya qızdır.", "Çökündi bar: artyk madda eremedi. Suw goş ýa-da gyzdyr."],
  solCanvasLbl: ["Çözelti beheri: su, çözünen madde ve dipteki çökelti", "Solution beaker: water, dissolved substance and settled solid", "كأس المحلول: الماء والمادة المذابة والراسب", "Beherê çareseriyê: av, madeya helyayî û niştî", "Məhlul stəkanı: su, həll olunan maddə və çöküntü", "Ergin bulgury: suw, ereýän madda we çökündi"]
};

var SOL_KEY = { nacl: "sNaCl", sugar: "sSugar", cuso4: "sCuSO4" };
var ST_KEY = { pure: "stPure", unsaturated: "stUnsat", saturated: "stSat", solid: "stSolid" };
export var sol = { id: "nacl", g: 20, w: 100, T: 20 };
var f1 = function (n, d) { return (+n).toFixed(d); };
function lcd(k, v) { return '<div class="lcd"><small>' + t(k) + "</small><b>" + v + "</b></div>"; }

export function renderSolution() {
  if (!$("#solCanvas")) return;
  sol.id = $("#sId").value; sol.g = +$("#sG").value; sol.w = +$("#sW").value; sol.T = +$("#sT").value;
  $("#sGOut").textContent = sol.g + " g"; $("#sWOut").textContent = sol.w + " mL"; $("#sTOut").textContent = sol.T + " °C";
  var r = solutionState(sol.id, sol.g, sol.w, sol.T);
  $("#sRead").innerHTML =
    lcd("sSolub", f1(r.per100, 1) + " g/100 g") + lcd("sDissolved", f1(r.dissolved, 1) + " g") + lcd("sExcess", f1(r.excess, 1) + " g") +
    lcd("sMolarity", f1(r.molarity, 2) + " M") + lcd("sPct", "%" + f1(r.pctMass, 1));
  $("#sState").className = "info " + (r.state === "solid" ? "warn" : "ok");
  $("#sState").textContent = t(ST_KEY[r.state]);
  drawBeaker(r);
}
export function drawBeaker(r) {
  var c = $("#solCanvas"), g = c.getContext("2d"), W = c.width, H = c.height, s = SOLUTES[sol.id];
  g.clearRect(0, 0, W, H);
  var bx = W / 2 - 110, bw = 220, top = 30, bot = H - 30, cap = 500;      // beher en çok 500 mL
  var level = bot - (bot - top) * Math.min(1, sol.w / cap);
  // su + çözünen: rengin yoğunluğu doymuşluk oranıyla artar
  g.fillStyle = "#cfe9f6"; g.fillRect(bx, level, bw, bot - level);
  g.globalAlpha = Math.min(.85, .15 + r.fill * .7); g.fillStyle = s.color === "#ffffff" ? "#9fb9c9" : s.color; g.fillRect(bx, level, bw, bot - level); g.globalAlpha = 1;
  // çöken fazla madde: dipte kristal yığını
  if (r.excess > 0) {
    var hh = Math.min(70, 6 + Math.sqrt(r.excess) * 6);
    g.fillStyle = s.color === "#ffffff" ? "#f4f4f4" : s.color; g.strokeStyle = "#7a8a99"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(bx + 6, bot); g.quadraticCurveTo(bx + bw / 2, bot - hh * 2, bx + bw - 6, bot); g.closePath(); g.fill(); g.stroke();
  }
  // erimiş parçacıklar
  var n = Math.round(r.dissolved / 4), seed = 7;
  g.fillStyle = s.color === "#ffffff" ? "#5d7d93" : "#0d47a1";
  for (var i = 0; i < Math.min(n, 120); i++) { seed = (seed * 9301 + 49297) % 233280; var px = bx + 8 + (seed / 233280) * (bw - 16); seed = (seed * 9301 + 49297) % 233280; var py = level + 6 + (seed / 233280) * (bot - level - 12); g.fillRect(px, py, 3, 3); }
  // beher camı + çizgiler
  g.strokeStyle = "#5b6b7a"; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, top - 10); g.lineTo(bx, bot); g.lineTo(bx + bw, bot); g.lineTo(bx + bw, top - 10); g.stroke();
  g.fillStyle = "#5b6b7a"; g.font = "12px system-ui, sans-serif"; g.textAlign = "left";
  for (var ml = 100; ml <= cap; ml += 100) { var y = bot - (bot - top) * ml / cap; g.fillRect(bx + bw - 18, y, 18, 2); g.fillText(ml + " mL", bx + bw + 8, y + 4); }
  // termometre
  var tx = bx - 50, tTop = top + 10, tBot = bot - 10, tLvl = tBot - (tBot - tTop) * sol.T / 100;
  g.fillStyle = "#e8edf2"; g.fillRect(tx, tTop, 12, tBot - tTop); g.fillStyle = "#c0392b"; g.fillRect(tx, tLvl, 12, tBot - tLvl);
  g.beginPath(); g.arc(tx + 6, tBot + 8, 11, 0, 7); g.fill();
  g.fillStyle = "#5b6b7a"; g.textAlign = "right"; g.fillText(sol.T + " °C", tx - 6, tLvl + 4);
}

export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="solTitle"></h1><p data-i18n="solGuide"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="solution">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="lab-grid">
    <div class="stack">
      <div class="card stage"><canvas id="solCanvas" width="520" height="320" role="img" data-i18n-aria="solCanvasLbl"></canvas></div>
      <div class="lcd-grid" id="sRead" aria-live="polite"></div>
      <p class="info" id="sState" aria-live="polite"></p>
    </div>
    <div class="card stack">
      <label class="field" for="sId"><span data-i18n="sSolute"></span><select id="sId" name="sId"></select></label>
      <div class="slider-row">
        <label for="sG"><span data-i18n="sMass"></span><output id="sGOut" for="sG">20 g</output></label>
        <input id="sG" name="sG" type="range" min="0" max="300" step="5" value="20">
        <div class="scale-hint"><span>0 g</span><span>300 g</span></div>
      </div>
      <div class="slider-row">
        <label for="sW"><span data-i18n="sWater"></span><output id="sWOut" for="sW">100 mL</output></label>
        <input id="sW" name="sW" type="range" min="50" max="500" step="25" value="100">
        <div class="scale-hint"><span>50 mL</span><span>500 mL</span></div>
      </div>
      <div class="slider-row">
        <label for="sT"><span data-i18n="sTemp"></span><output id="sTOut" for="sT">20 °C</output></label>
        <input id="sT" name="sT" type="range" min="0" max="100" step="5" value="20">
        <div class="scale-hint"><span>0 °C</span><span>100 °C</span></div>
      </div>
    </div>
  </div>
`;

function fillSolutes() {
  $("#sId").innerHTML = Object.keys(SOLUTES).map(function (k) { return '<option value="' + k + '"' + (k === sol.id ? " selected" : "") + ">" + t(SOL_KEY[k]) + "</option>"; }).join("");
}
export function init_solution() {
  Object.keys(NEWK10).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK10[k][i] || NEWK10[k][0]; }); });
  SUBJ_ICON.solution = "🧂"; ACT_NAME.solution = "subSolution";
  fillSolutes();
  ["#sId", "#sG", "#sW", "#sT"].forEach(function (s) {
    $(s).addEventListener("input", function () { logAct("solution"); renderSolution(); });
  });
  I18N_HOOKS.push(function () { fillSolutes(); renderSolution(); });
}
