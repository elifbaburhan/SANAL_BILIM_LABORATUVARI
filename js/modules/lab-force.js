/* Fizik Labı: Kuvvet ve Hareket (Newton'un 2. yasası, sürtünme) — 4–11. sınıf kuvvet/hareket üniteleri */
import { ST } from "../core/state.js";
import { I18N_HOOKS, LANGS, t, translations } from "../core/i18n.js";
import { G_ACC, forceMotion, stepMotion } from "../core/logic.js";
import { $ } from "../core/utils.js";
import { ACT_NAME } from "./parent-guide.js";
import { logAct } from "./profiles.js";
import { SUBJ_ICON } from "./student-home.js";

export var NEWK9 = {
  subForce: ["Kuvvet ve Hareket", "Force & Motion", "القوة والحركة", "Hêz û Tevger", "Qüvvə və hərəkət", "Güýç we hereket"],
  forceTitle: ["Kuvvet ve Hareket Labı", "Force & Motion Lab", "مختبر القوة والحركة", "Laboratuvara Hêz û Tevgerê", "Qüvvə və hərəkət laboratoriyası", "Güýç we hereket barlaghanasy"],
  forceGuide: ["Kutuya bir kuvvet uygula, kütleyi ve yüzeyi değiştir. Net kuvvet sıfırsa kutu duruyor ya da sabit hızla gidiyordur; net kuvvet varsa ivmelenir: a = F_net ÷ m.",
    "Apply a force to the box and change its mass and surface. If the net force is zero the box stays still or moves at constant speed; otherwise it accelerates: a = F_net ÷ m.",
    "طبّق قوة على الصندوق وغيّر كتلته والسطح. إذا كانت القوة المحصلة صفرًا يبقى الصندوق ساكنًا أو يتحرك بسرعة ثابتة، وإلا فإنه يتسارع: ت = ق_محصلة ÷ ك.",
    "Hêzekê li qutiyê bike, girseyê û rûyê biguherîne. Heke hêza net sifir be qutî disekine an bi leza sabît diçe; wekî din lezgîn dibe: a = F_net ÷ m.",
    "Qutuya qüvvə tətbiq et, kütləni və səthi dəyiş. Xalis qüvvə sıfırdırsa qutu dayanır və ya sabit sürətlə gedir; əks halda təcil alır: a = F_xalis ÷ m.",
    "Gutujyga güýç ulan, massany we üsti üýtget. Netije güýç nol bolsa guty durýar ýa-da hemişelik tizlik bilen gidýär; bolmasa tizlenýär: a = F_net ÷ m."],
  fApplied: ["Uygulanan kuvvet", "Applied force", "القوة المؤثرة", "Hêza sepandî", "Tətbiq olunan qüvvə", "Ulanylýan güýç"],
  fMass: ["Kütle", "Mass", "الكتلة", "Girse", "Kütlə", "Massa"],
  fSurface: ["Yüzey", "Surface", "السطح", "Rû", "Səth", "Üst"],
  surfIce: ["Buz", "Ice", "جليد", "Qeşa", "Buz", "Buz"],
  surfWood: ["Tahta", "Wood", "خشب", "Dar", "Taxta", "Agaç"],
  surfCarpet: ["Halı", "Carpet", "سجّاد", "Xalî", "Xalça", "Haly"],
  surfSand: ["Kum", "Sand", "رمل", "Qûm", "Qum", "Çäge"],
  fFriction: ["Sürtünme", "Friction", "الاحتكاك", "Lihevxişandin", "Sürtünmə", "Sürtülme"],
  fNet: ["Net kuvvet", "Net force", "القوة المحصلة", "Hêza net", "Xalis qüvvə", "Netije güýç"],
  fAcc: ["İvme", "Acceleration", "التسارع", "Lezgînî", "Təcil", "Tizlenme"],
  fVel: ["Hız", "Speed", "السرعة", "Lez", "Sürət", "Tizlik"],
  fPos: ["Konum", "Position", "الموقع", "Cih", "Mövqe", "Ýerleşiş"],
  fWeight: ["Ağırlık", "Weight", "الوزن", "Giranî", "Çəki", "Agram"],
  btnRun: ["Başlat", "Start", "ابدأ", "Dest pê bike", "Başlat", "Başla"],
  btnPause: ["Durdur", "Pause", "إيقاف مؤقت", "Rawestîne", "Dayandır", "Togta"],
  btnReset: ["Sıfırla", "Reset", "إعادة", "Ji nû ve", "Sıfırla", "Täzeden"],
  fBalanced: ["Dengelenmiş kuvvetler: hız değişmiyor.", "Balanced forces: speed does not change.", "قوى متوازنة: السرعة لا تتغير.", "Hêzên hevseng: lez naguhere.", "Tarazlaşmış qüvvələr: sürət dəyişmir.", "Deňagramly güýçler: tizlik üýtgemeýär."],
  fUnbalanced: ["Dengelenmemiş kuvvetler: kutu ivmeleniyor.", "Unbalanced forces: the box is accelerating.", "قوى غير متوازنة: الصندوق يتسارع.", "Hêzên nehevseng: qutî lezgîn dibe.", "Tarazlaşmamış qüvvələr: qutu təcil alır.", "Deňagramsyz güýçler: guty tizlenýär."],
  fWall: ["Kutu yolun sonuna geldi. Sıfırla ve tekrar dene.", "The box reached the end of the track. Reset and try again.", "وصل الصندوق إلى نهاية المسار. أعد الضبط وحاول مجددًا.", "Qutî gihîşt dawiya rê. Ji nû ve dest pê bike.", "Qutu yolun sonuna çatdı. Sıfırla və yenidən sına.", "Guty ýoluň ahyryna ýetdi. Täzeden başla we gaýtadan synanyş."],
  forceCanvasLbl: ["Kuvvet ve hareket canlandırması: yüzeydeki kutu ve üzerine etki eden kuvvet okları", "Force and motion animation: a box on a surface with force arrows", "رسم متحرك للقوة والحركة: صندوق على سطح مع أسهم القوى", "Anîmasyona hêz û tevgerê: qutiyek li ser rûyekî û tîrên hêzê", "Qüvvə və hərəkət animasiyası: səthdəki qutu və qüvvə oxları", "Güýç we hereket animasiýasy: üstdäki guty we güýç oklary"]
};

export var SURFACES = { ice: { mu: 0.03, color: "#cfeaf7" }, wood: { mu: 0.25, color: "#c89b6d" }, carpet: { mu: 0.45, color: "#b5536b" }, sand: { mu: 0.6, color: "#e2c78a" } };
var SURF_KEY = { ice: "surfIce", wood: "surfWood", carpet: "surfCarpet", sand: "surfSand" };
var TRACK = 20;                                    // yol uzunluğu (m)
export var force = { F: 40, m: 10, surf: "wood", x: 0, v: 0, a: 0, running: false, wall: false, last: 0 };
var fmt = function (n, d) { return (Math.abs(n) < 5e-4 ? 0 : n).toFixed(d); };

function readInputs() {
  force.F = +$("#fF").value; force.m = +$("#fM").value; force.surf = $("#fSurf").value;
  $("#fFOut").textContent = force.F + " N"; $("#fMOut").textContent = force.m + " kg";
}
export function renderForce() {
  if (!$("#forceCanvas")) return;
  readInputs();
  var mu = SURFACES[force.surf].mu, r = forceMotion(force.F, force.m, mu, force.v);
  if (force.running || force.v) r.a = force.a;     // çalışırken son adımın ivmesi gösterilir
  $("#fRead").innerHTML =
    lcd("fNet", fmt(r.net, 1) + " N") + lcd("fFriction", fmt(Math.abs(r.friction), 1) + " N") +
    lcd("fAcc", fmt(force.running || force.v ? force.a : r.a, 2) + " m/s²") + lcd("fVel", fmt(force.v, 2) + " m/s") +
    lcd("fPos", fmt(force.x, 1) + " m") + lcd("fWeight", fmt(r.weight, 0) + " N");
  var bal = Math.abs(r.net) < 1e-6;
  $("#fState").className = "info " + (bal ? "ok" : "warn");
  $("#fState").textContent = force.wall ? t("fWall") : t(bal ? "fBalanced" : "fUnbalanced") + " (μ = " + mu + ", F_max = " + fmt(mu * force.m * G_ACC, 1) + " N)";
  $("#fRun").querySelector("span").textContent = t(force.running ? "btnPause" : "btnRun");
  drawForce(r);
}
function lcd(k, v) { return '<div class="lcd"><small>' + t(k) + "</small><b>" + v + "</b></div>"; }

function arrow(g, x, y, len, color, label) {
  if (Math.abs(len) < 2) return;
  var dir = Math.sign(len), end = x + len;
  g.strokeStyle = g.fillStyle = color; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(end - dir * 10, y); g.stroke();
  g.beginPath(); g.moveTo(end, y); g.lineTo(end - dir * 14, y - 9); g.lineTo(end - dir * 14, y + 9); g.closePath(); g.fill();
  g.font = "700 13px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(label, x + len / 2, y - 12);
}
export function drawForce(r) {
  var c = $("#forceCanvas"), g = c.getContext("2d"), W = c.width, H = c.height;
  var css = getComputedStyle(document.body), ink = css.getPropertyValue("--ink").trim() || "#1d3557";
  g.clearRect(0, 0, W, H);
  var groundY = H - 60, pad = 40, px = pad + (W - 2 * pad - 90) * Math.min(1, force.x / TRACK);
  g.fillStyle = SURFACES[force.surf].color; g.fillRect(0, groundY, W, 22);
  g.fillStyle = ink; g.globalAlpha = .55; g.font = "12px system-ui, sans-serif"; g.textAlign = "center";
  for (var m = 0; m <= TRACK; m += 5) { var tx = pad + 45 + (W - 2 * pad - 90) * m / TRACK; g.fillRect(tx, groundY + 22, 1, 8); g.fillText(m + " m", tx, groundY + 44); }
  g.globalAlpha = 1;
  var bw = 60 + force.m * 1.2, bh = 40 + force.m * 0.8, bx = px + 45 - bw / 2, by = groundY - bh;
  g.fillStyle = "#e6a23c"; g.fillRect(bx, by, bw, bh); g.strokeStyle = "#8a5a12"; g.lineWidth = 2; g.strokeRect(bx, by, bw, bh);
  g.fillStyle = "#3b2a10"; g.font = "700 14px system-ui, sans-serif"; g.fillText(force.m + " kg", bx + bw / 2, by + bh / 2 + 5);
  var k = 1.4, cy = by + bh / 2;
  arrow(g, bx + bw, cy - 8, force.F * k, "#1e6fd9", "F = " + force.F + " N");
  arrow(g, bx, cy + 10, r.friction * k, "#c0392b", t("fFriction"));
  if (Math.abs(r.net) > 1e-6) arrow(g, bx + bw / 2, by - 26, r.net * k, "#23805a", t("fNet"));
}

function loop(ts) {
  if (force.running && ST.activeTab === "force" && !document.hidden) {
    var dt = Math.min(0.05, (ts - (force.last || ts)) / 1000), s = stepMotion(force, force.F, force.m, SURFACES[force.surf].mu, dt);
    force.x = s.x; force.v = s.v; force.a = s.a;
    if (force.x >= TRACK || force.x < 0) { force.x = Math.max(0, Math.min(TRACK, force.x)); force.v = 0; force.a = 0; force.running = false; force.wall = true; }
    renderForce();
  }
  force.last = ts;
  if (force.running) requestAnimationFrame(loop);
}
function resetForce() { force.x = 0; force.v = 0; force.a = 0; force.running = false; force.wall = false; renderForce(); }

export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="forceTitle"></h1><p data-i18n="forceGuide"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="force">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="lab-grid">
    <div class="stack">
      <div class="card stage"><canvas id="forceCanvas" width="720" height="300" role="img" data-i18n-aria="forceCanvasLbl"></canvas></div>
      <div class="lcd-grid" id="fRead" aria-live="polite"></div>
      <p class="info" id="fState" aria-live="polite"></p>
    </div>
    <div class="card stack">
      <div class="slider-row">
        <label for="fF"><span data-i18n="fApplied"></span><output id="fFOut" for="fF">40 N</output></label>
        <input id="fF" name="fF" type="range" min="-100" max="100" step="5" value="40">
        <div class="scale-hint"><span>−100 N</span><span>100 N</span></div>
      </div>
      <div class="slider-row">
        <label for="fM"><span data-i18n="fMass"></span><output id="fMOut" for="fM">10 kg</output></label>
        <input id="fM" name="fM" type="range" min="1" max="40" step="1" value="10">
        <div class="scale-hint"><span>1 kg</span><span>40 kg</span></div>
      </div>
      <label class="field" for="fSurf"><span data-i18n="fSurface"></span><select id="fSurf" name="fSurf"></select></label>
      <div class="btn-row">
        <button class="btn pri" type="button" id="fRun">▶ <span data-i18n="btnRun"></span></button>
        <button class="btn" type="button" id="fReset">↺ <span data-i18n="btnReset"></span></button>
      </div>
    </div>
  </div>
`;

function fillSurfaces() {
  $("#fSurf").innerHTML = Object.keys(SURFACES).map(function (k) { return '<option value="' + k + '"' + (k === force.surf ? " selected" : "") + ">" + t(SURF_KEY[k]) + " (μ = " + SURFACES[k].mu + ")</option>"; }).join("");
}
export function init_force() {
  Object.keys(NEWK9).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK9[k][i] || NEWK9[k][0]; }); });
  SUBJ_ICON.force = "🚀"; ACT_NAME.force = "subForce";
  fillSurfaces();
  ["#fF", "#fM", "#fSurf"].forEach(function (s) { $(s).addEventListener("input", function () { force.wall = false; renderForce(); }); });
  $("#fRun").addEventListener("click", function () {
    if (force.wall) resetForce();
    force.running = !force.running; force.last = 0; logAct("force");
    if (force.running) requestAnimationFrame(loop);
    renderForce();
  });
  $("#fReset").addEventListener("click", resetForce);
  I18N_HOOKS.push(function () { fillSurfaces(); renderForce(); });
}
