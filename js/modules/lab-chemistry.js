/* Kimya Labı: Asit-Baz & pH indikatör deneyi */
import { recErr } from "../app.js";
import { t } from "../core/i18n.js";
import { isNeutralized, mixAdd, phClass, phFromMoles } from "../core/logic.js";
import { toast } from "../core/ui.js";
import { $, $$, esc, mix } from "../core/utils.js";
import { completeMission } from "./missions.js";
import { P, logAct } from "./profiles.js";

export var chem, bw;
export var SUBS = [
  { id: "lemon",   ph: 2,  color: "#f3d73a" },
  { id: "vinegar", ph: 3,  color: "#efe3c2" },
  { id: "water",   ph: 7,  color: "#cfe9f6" },
  { id: "soda",    ph: 9,  color: "#e9f2f5" },
  { id: "bleach",  ph: 12, color: "#d7e7ff" }
];
export var ADD_ML = 25;
export var MAX_ML = 250;
export var ROOM_T = 22;
export var PH_STOPS = [[0, "#c81d25"], [2, "#e8453c"], [3, "#f37735"], [4, "#f6a623"], [5, "#f2d024"], [6, "#bcd535"], [7, "#3fb950"], [8, "#1fa187"], [9, "#1b8fb8"], [10, "#2f6fd6"], [11, "#4a4fd1"], [12, "#6a3fc9"], [14, "#7d2fa8"]];
export var neutralTimer = null;
export var bubbles = [];

/* =====================================================================
   2. KİMYA: ASİT-BAZ & pH İNDİKATÖR LABI
   ===================================================================== */
/* Evrensel indikatör renk durakları (kırmızı → turuncu → sarı → yeşil → mavi → mor) */
/* Kabarcıklar (rAF ile) */

export function phColor(ph) {
  for (var i = 0; i < PH_STOPS.length - 1; i++) {
    var a = PH_STOPS[i], b = PH_STOPS[i + 1];
    if (ph <= b[0]) return mix(a[1], b[1], (ph - a[0]) / (b[0] - a[0]));
  }
  return PH_STOPS[PH_STOPS.length - 1][1];
}
/* pH hesabı: net H⁺ (mol) / hacim, suyun öziyonlaşması (Kw) dahil */
export function currentPH() {
  return phFromMoles(chem.nH, chem.vol);
}
export function bottleSVG(color) {
  return '<svg width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><rect x="11" y="1" width="8" height="7" rx="2" fill="#7b8f9c"/><path d="M9 8h12v5l4 5v15a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V18l4-5z" fill="#fff" stroke="#7b8f9c" stroke-width="1.5"/><path d="M6 22h18v11a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="' + color + '"/></svg>';
}
export function renderSubstances() {
  $("#substGrid").innerHTML = SUBS.map(function (s) {
    return '<button class="subst" type="button" draggable="true" data-id="' + s.id + '">' + bottleSVG(s.id === "lemon" ? s.color : phColorSoft(s)) +
      "<span>" + esc(t("s_" + s.id)) + "<small>pH ≈ " + s.ph + "</small></span></button>";
  }).join("");
  $$(".subst").forEach(function (b) {
    b.addEventListener("click", function () { addSubstance(b.getAttribute("data-id")); });
    b.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", b.getAttribute("data-id")); e.dataTransfer.effectAllowed = "copy"; });
  });
}
export function phColorSoft(s) { return mix("#ffffff", phColor(s.ph), 0.55); }
export function addSubstance(id) {
  var s = SUBS.filter(function (x) { return x.id === id; })[0];
  if (!s) return;
  if (chem.vol + ADD_ML > MAX_ML) { toast(t("full"), "warn"); return; }
  var m = mixAdd(chem, s.ph, ADD_ML), neutral = m.neutral;   // eklenen H⁺/OH⁻ ve nötrleşen mol
  chem.nH = m.nH; chem.vol = m.vol; chem.acid = m.acid; chem.base = m.base;
  // Karışım sıcaklığı: eklenen 22 °C'lik sıvıyla dengelenir
  chem.temp = (chem.temp * (chem.vol - ADD_ML) + ROOM_T * ADD_ML) / chem.vol;
  // Ekzotermik nötrleşme ısısı: ~57 kJ/mol, su ısı kapasitesi 4.184 J/g°C
  chem.temp += neutral * 57000 / (chem.vol * 4.184);
  pourAnim(s.color);
  if (neutral > 1e-5) neutralizeFx(neutral);
  logAct("chem");
  updateChem();
}
export function pourAnim(color) {
  var p = $("#pour");
  p.setAttribute("fill", color);
  p.classList.remove("go"); void p.getBoundingClientRect(); p.classList.add("go");
}
export function neutralizeFx(mol) {
  var n = Math.min(60, 18 + Math.round(mol * 1e5));
  for (var i = 0; i < n; i++) spawnBubble(true);
  var a = $("#neutralAlert"); a.hidden = true; void a.offsetWidth; a.hidden = false;
  clearTimeout(neutralTimer); neutralTimer = setTimeout(function () { a.hidden = true; }, 4500);
  toast("🫧 " + esc(t("neutralizing")), "ok", { ms: 3500 });
}
export function updateChem() {
  var ph = currentPH();
  var surface = 308 - (chem.vol / MAX_ML) * 240;
  $("#liq").style.transform = "translateY(" + (chem.vol > 0 ? surface : 340) + "px)";
  $("#volV").textContent = chem.vol + " mL";
  $("#tempV").textContent = chem.temp.toFixed(1) + " °C";
  $("#dropHint").textContent = chem.vol > 0 ? "" : t("dropHere");
  if (ph === null) {
    $("#phBig").textContent = "—"; $("#phBig").style.color = "";
    $("#stateV").textContent = t("stEmpty");
    $("#phPtr").style.opacity = "0";
    $("#phInfo").textContent = t("infoEmpty");
    return;
  }
  var col = phColor(ph);
  $("#wave1").style.fill = col;
  $("#wave2").style.fill = col;
  $("#phBig").textContent = ph.toFixed(1);
  $("#phBig").style.color = document.body.classList.contains("hc") ? "" : col;
  var pc = phClass(ph), state = t({ strongAcid: "stStrongAcid", acid: "stAcid", neutral: "stNeutral", base: "stBase", strongBase: "stStrongBase" }[pc]);
  if (chem.temp > ROOM_T + 0.05) state += " · " + t("warmNote");
  $("#stateV").textContent = state;
  $("#phPtr").style.opacity = "1";
  $("#phPtr").style.left = (ph / 14 * 100) + "%";
  $("#phPtrVal").textContent = ph.toFixed(1);
  $("#phInfo").textContent = pc === "neutral" ? t("infoNeutral") : pc.indexOf("cid") > 0 ? t("infoAcid") : t("infoBase");
  // Kimya görevi: asit + baz karışımıyla tam 7.0
  if (isNeutralized(chem, ph)) completeMission("m2");
}
/* Dalga yolları ve ölçek çizgileri */
export function wavePath(amp) {
  var d = "M-300,0", s = 1;
  for (var x = -300; x < 600; x += 75) { d += " q37.5," + (amp * s) + " 75,0"; s = -s; }
  return d + " L600,400 L-300,400 Z";
}
export function spawnBubble(fast) {
  var el = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  var r = fast ? 2 + Math.random() * 4 : 1.5 + Math.random() * 2.5;
  el.setAttribute("r", r.toFixed(1)); el.setAttribute("fill", "rgba(255,255,255,.75)"); el.setAttribute("stroke", "rgba(255,255,255,.95)");
  $("#bubbles").appendChild(el);
  bubbles.push({ el: el, x: 85 + Math.random() * 130, y: 300 - Math.random() * (fast ? 60 : 10), v: fast ? 70 + Math.random() * 110 : 18 + Math.random() * 22, w: Math.random() * 6, fast: fast });
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_15() {
chem = { vol: 0, nH: 0, temp: ROOM_T, acid: false, base: false };
$("#emptyBtn").addEventListener("click", function () {
  if (chem.acid && chem.base && !P().missions.m2) recErr("chemMiss");   // nötre getirilemeden boşaltıldı
  chem = { vol: 0, nH: 0, temp: ROOM_T, acid: false, base: false };
  bubbles.length = 0; $("#bubbles").innerHTML = ""; $("#neutralAlert").hidden = true;
  updateChem();
});
/* Sürükle-bırak */
bw = $("#beakerWrap");
bw.addEventListener("dragover", function (e) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; bw.classList.add("drag"); });
bw.addEventListener("dragleave", function () { bw.classList.remove("drag"); });
bw.addEventListener("drop", function (e) { e.preventDefault(); bw.classList.remove("drag"); addSubstance(e.dataTransfer.getData("text/plain")); });
$("#wave1").setAttribute("d", wavePath(7));
$("#wave2").setAttribute("d", wavePath(-5));
$("#wave2").setAttribute("transform", "translate(0,-4)");
(function () {
  var g = "";
  for (var i = 1; i <= 5; i++) {
    var y = 308 - i * 48;
    g += '<line x1="204" y1="' + y + '" x2="226" y2="' + y + '" stroke="#6f8593" stroke-width="2"/><text x="200" y="' + (y + 4) + '" text-anchor="end" style="font:700 11px var(--mono);fill:#5f7180">' + (i * 50) + " mL</text>";
  }
  $("#marks").innerHTML = g;
  $("#phBar").style.background = "linear-gradient(90deg," + PH_STOPS.map(function (s) { return s[1] + " " + (s[0] / 14 * 100).toFixed(1) + "%"; }).join(",") + ")";
  var nums = ""; for (var n = 0; n <= 14; n++) nums += "<span>" + n + "</span>";
  $("#phNums").innerHTML = nums;
})();
}

/* Panel işaretlemesi: app.js, #panel-chem kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="chemTitle"></h1><p data-i18n="chemGuide"></p></div>
    <div class="btn-row">
      <button class="btn small" type="button" data-speak="chem">🔊 <span data-i18n="btnRead"></span></button>
      <button class="btn small pri" type="button" data-role="chem">👩‍🔬 <span data-i18n="roleBtn"></span></button>
    </div>
  </div>
  <div class="lab-grid">
    <div class="stack">
      <div class="card">
        <div class="beaker-wrap" id="beakerWrap">
          <svg id="beaker" viewBox="0 0 300 330" role="img" data-i18n-aria="chemTitle">
            <defs>
              <clipPath id="beakerClip"><path d="M72,30 L72,290 Q72,308 90,308 L210,308 Q228,308 228,290 L228,30 Z"/></clipPath>
            </defs>
            <ellipse cx="150" cy="318" rx="100" ry="8" fill="rgba(20,33,43,.12)"/>
            <path d="M72,30 L72,290 Q72,308 90,308 L210,308 Q228,308 228,290 L228,30 Z" fill="rgba(255,255,255,.45)"/>
            <g clip-path="url(#beakerClip)">
              <rect id="pour" x="146" y="0" width="8" height="300" rx="4" fill="#fff"/>
              <g id="liq" style="transform:translateY(340px)">
                <path class="wave w2" id="wave2"/>
                <path class="wave w1" id="wave1"/>
              </g>
              <g id="bubbles"></g>
            </g>
            <path d="M56,22 L68,32 L68,291 Q68,312 90,312 L210,312 Q232,312 232,291 L232,32 L244,22" fill="none" stroke="#6f8593" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
            <rect x="82" y="50" width="9" height="226" rx="4.5" fill="#fff" opacity=".45"/>
            <g id="marks"></g>
          </svg>
          <div class="drop-hint" id="dropHint"></div>
        </div>
        <div class="alert ok neutral-banner" id="neutralAlert" hidden role="status"><span aria-hidden="true">🫧</span><span data-i18n="neutralizing"></span></div>
        <div class="readouts" style="margin-top:12px">
          <div class="ro"><small data-i18n="phLbl"></small><b id="phBig">—</b></div>
          <div class="ro"><small data-i18n="tempLbl"></small><b id="tempV">22.0 °C</b></div>
          <div class="ro"><small data-i18n="volLbl"></small><b id="volV">0 mL</b></div>
          <div class="ro"><small data-i18n="stateLbl"></small><b id="stateV" style="font-family:var(--font);font-size:1rem"></b></div>
        </div>
        <div class="card" style="margin-top:12px;padding:12px;background:var(--card2);box-shadow:none">
          <h3 data-i18n="scaleTitle" style="font-size:.95rem"></h3>
          <div class="phscale">
            <div class="phptr" id="phPtr" style="opacity:0"><span id="phPtrVal">7.0</span></div>
            <div class="phbar" id="phBar"></div>
            <div class="phnums" id="phNums"></div>
            <div class="phzones"><span data-i18n="stAcid"></span><span data-i18n="stNeutral"></span><span data-i18n="stBase"></span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="stack">
      <div class="card">
        <h3 data-i18n="subsTitle"></h3>
        <div class="subst-grid" id="substGrid"></div>
        <div class="btn-row" style="margin-top:12px">
          <button class="btn" type="button" id="emptyBtn">🧽 <span data-i18n="btnEmpty"></span></button>
        </div>
      </div>
      <div class="card info" id="phInfoCard">
        <h3 data-i18n="infoTitle"></h3>
        <p id="phInfo"></p>
        <button class="btn small" type="button" data-speak="phInfo">🔊 <span data-i18n="btnRead"></span></button>
      </div>
      <div class="card info">
        <h3 data-i18n="whatTitle"></h3>
        <p data-i18n="chemWhat"></p>
        <button class="btn small" type="button" data-speak="chemWhat">🔊 <span data-i18n="btnRead"></span></button>
      </div>
    </div>
  </div>
`;
