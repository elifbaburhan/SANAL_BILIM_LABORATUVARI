/* Sekmeler: ana gruplar (Deney Labı · Ekosistem · Panelim), alt sekmeler ve showTab */
import { ST } from "./state.js";
import { t } from "./i18n.js";
import { stopSpeak } from "./tts.js";
import { $, $$, esc, store } from "./utils.js";
import { renderBugs } from "../modules/error-hunt.js";
import { renderBio } from "../modules/lab-biology.js";
import { showLabMissing } from "../modules/lab-links.js";
import { renderMath } from "../modules/lab-math.js";
import { renderParent } from "../modules/parent-guide.js";
import { renderMap } from "../modules/progress-map.js";
import { renderUnitStudy } from "../modules/resources.js";
import { renderBridge } from "../modules/soru-kopru.js";
import { renderHome } from "../modules/student-home.js";
import { renderTeacher } from "../modules/teacher-panel.js";
import { renderLabs } from "../modules/lab-list.js";
import { renderForce } from "../modules/lab-force.js";
import { renderSolution } from "../modules/lab-solution.js";
import { renderPhoto } from "../modules/lab-photo.js";

export var lastSub;
export var ALL_TABS = ["labs", "phys", "chem", "bio", "math", "force", "solution", "photo", "bugs", "bridge", "lib", "parent", "home", "map", "teacher", "mentor"];
export var GROUPS = { lab: ["labs", "phys", "chem", "bio", "math", "force", "solution", "photo", "bugs"], eco: ["bridge", "lib", "parent"], me: ["home", "map", "teacher", "mentor"] };
export var SUBKEY = { labs: "subLabs", phys: "subPhys", chem: "subChem", bio: "subBio", math: "subMath", force: "subForce", solution: "subSolution", photo: "subPhoto", bugs: "subBugs", bridge: "subBridge", lib: "subRes", parent: "subParent", home: "subHome", map: "subMap", teacher: "subTeacher", mentor: "subMentor" };
export var SUBICON = { labs: "🧭", phys: "⚡", chem: "🧪", bio: "🔬", math: "📐", force: "🚀", solution: "🧂", photo: "🌿", bugs: "🕵️", bridge: "🌉", lib: "📚", parent: "🏡", home: "🏠", map: "🗺️", teacher: "👩‍🏫", mentor: "🎓" };

/* =====================================================================
   ROL İZOLASYONU — her rol yalnızca kendi sekmelerini görür
   (null = giriş ekranı açık: hiçbir modül görünmez)
   ===================================================================== */
export var ROLE_TABS = {
  student: ["home", "lib", "labs", "phys", "chem", "bio", "math", "force", "solution", "photo", "bugs", "bridge", "map"],   // Derslerim & Müfredat · Deney Labı · Soru-Köprü · Haritam
  guest:   ["home", "lib", "labs", "phys", "chem", "bio", "math", "force", "solution", "photo", "bugs", "bridge", "map"],
  teacher: ["teacher"],
  mentor:  ["mentor"],                                  // Soru-Köprü YOK: yalnızca Mentör Paneli (gelen soruları yanıtlama)
  parent:  ["parent"]
};
var viewRole = null;
/* =====================================================================
   ÖĞRENCİ / MİSAFİR MENÜSÜ — tek sıra hap sekme: Derslerim · Deney Labı · Soru-Köprü · İlerlemem
   (her sekme bir "aile": ailedeki herhangi bir ekran açıkken o sekme seçili görünür)
   Öğretmen · mentör · veli: eski grup menüsü aynen kalır.
   ===================================================================== */
export var FLAT_ROLES = ["student", "guest"];
export var FLAT_NAV = [
  { id: "home", key: "navCourses", icon: "📚", family: ["home", "lib"] },
  { id: "labs", key: "grpLab", icon: "🔬", family: ["labs", "phys", "chem", "bio", "math", "force", "solution", "photo", "bugs"] },
  { id: "bridge", key: "navBridge", icon: "🌉", family: ["bridge"] },
  { id: "map", key: "navProgress", icon: "📈", family: ["map"] }
];
export function flatNav() { return FLAT_ROLES.indexOf(viewRole) >= 0; }
export function flatOf(id) { for (var i = 0; i < FLAT_NAV.length; i++) if (FLAT_NAV[i].family.indexOf(id) >= 0) return FLAT_NAV[i].id; return null; }
/* Alt sekme çubuğundaki düğmeler (klavye ←/→ gezinmesi de bunu kullanır) */
export function navSubs() {
  if (flatNav()) return FLAT_NAV.map(function (n) { return n.id; }).filter(id=>id!=="map" && isAllowed(id));
  return visibleSubs(groupOf(ST.activeTab));
}
export function allowedTabs() { return ROLE_TABS[viewRole] || []; }
export function isAllowed(id) { return allowedTabs().indexOf(id) >= 0; }
export function visibleSubs(g) { return (GROUPS[g] || []).filter(isAllowed); }
/* Önce HER ŞEYİ gizle, sonra yalnızca rolün sekmelerini göster. Açılışta (kv okunduktan sonra) ve her giriş/çıkışta çağrılır. */
export function applyRoleView(r) {
  viewRole = ROLE_TABS[r] ? r : null;
  document.body.setAttribute("data-view-role", viewRole || "none");   // (data-role değil: o ad "rol model" düğmelerine ayrılmış)
  ALL_TABS.forEach(function (id) {
    var p = $("#panel-" + id); if (!p) return;
    p.classList.remove("active", "show"); p.style.removeProperty("display");   // statik kalıntıları temizle
    p.hidden = true; p.classList.toggle("role-off", !isAllowed(id));
  });
  $$(".grp").forEach(function (b) {
    b.classList.remove("active", "show"); b.style.removeProperty("display");
    var on = visibleSubs(b.getAttribute("data-grp")).length > 0;
    b.hidden = !on; b.classList.toggle("role-off", !on);
  });
  if (!viewRole) { navStack.length = 0; renderBack(); $("#subbar").hidden = true; $("#subtabs").innerHTML = ""; return; }
  showTab(isAllowed(ST.activeTab) ? ST.activeTab : allowedTabs()[0], { nav: true });
}

/* =====================================================================
   GERİ GEZİNME (← Geri): konu / PDF çalışma / deney ekranından, sayfa
   yenilenmeden geldiği ekrana döner. Sınıf ve filtreler bellekte kaldığı
   için kaybolmaz; kaydırma konumu da geri yüklenir.
   - Üst menü (grup / alt sekme) ile gezinme yığını sıfırlar.
   - Ekran içi bağlantılar (Deneyi Aç, Konu Çalışma, Haritam durakları…) yığına ekler.
   ===================================================================== */
export var navStack = [];
/* Yığın boşken (üst menüden ya da doğrudan açılan ekran) geri hedefi: deney → Deney Listesi, PDF/ünite → Ana Sayfa */
/* Laboratuvar ekranları: ← Geri her zaman öğrencinin (seçili sınıftaki) Deney Listesi'ne döner */
export var LAB_SCREENS = ["phys", "chem", "bio", "math", "force", "solution", "photo", "bugs"];
/* Yığın boşken (üst menüden ya da doğrudan açılan ekran) geri hedefi: PDF/ünite → Ana Sayfa */
export var BACK_HOME = { labs: "home", lib: "home", map: "home" };
export function backTarget() {
  if (LAB_SCREENS.indexOf(ST.activeTab) >= 0 && isAllowed("labs")) return { tab: "labs", y: ST.labsY || 0, toLabs: true };
  var p = navStack[navStack.length - 1]; if (p) return p;
  if (flatNav() && FLAT_NAV.some(function (n) { return n.id === ST.activeTab; })) return null;   // üst sekme: geri yok
  var f = BACK_HOME[ST.activeTab];
  return f && isAllowed(f) && f !== ST.activeTab ? { tab: f, y: 0 } : null;
}
export function goBack() {
  var p = backTarget(); if (!p) return;
  if (p.toLabs) {                                             // yığındaki son Deney Listesi'ne kadar geri sar
    var i = navStack.map(function (x) { return x.tab; }).lastIndexOf("labs");
    navStack.length = i >= 0 ? i : 0;
  } else if (navStack.length) navStack.pop();
  showTab(p.tab, { back: true, y: p.y });
}
export function renderBack() {
  var bar = $("#backBar"); if (!bar) return;
  var p = viewRole ? backTarget() : null;
  bar.hidden = !p;
  if (!p) return;
  var lbl = p.toLabs ? t("btnBackLabs") : t("btnBack");
  $("#backLbl").textContent = lbl;
  $("#backTo").textContent = p.toLabs ? "" : SUBICON[p.tab] + " " + t(SUBKEY[p.tab]);
  $("#backBtn").setAttribute("aria-label", p.toLabs ? lbl : lbl + ": " + t(SUBKEY[p.tab]));
}

/* =====================================================================
   SEKMELER
   ===================================================================== */
/* 3 ana grup: Deney Labı (Fizik, Kimya, Hata Avı) · Ekosistem (Soru-Köprü, Kaynaklar, Veli Köşesi) · Haritam */

export function groupOf(id) { for (var g in GROUPS) if (GROUPS[g].indexOf(id) >= 0) return g; return "lab"; }
export function renderNav() {
  const hasProgress=isAllowed("map"),status=$("#labStatus");
  $("#progressLink").hidden=!hasProgress;
  status.hidden=hasProgress;
  const holder=hasProgress?$("#drawerFoot"):status;
  const badges=$(".statusBody");
  if(badges.parentNode!==holder)holder.append(badges);
  $("#progressLink").setAttribute("aria-current",ST.activeTab==="map"?"page":"false");
  var nb = document.querySelector(".navbar");
  if (flatNav()) {                                              // öğrenci / misafir: 4 hap sekme, grup menüsü gizli
    if (nb) nb.hidden = true;
    var cur = flatOf(ST.activeTab);
    $("#subbar").hidden = false;
    $("#subtabs").innerHTML = navSubs().map(function (s) {
      var n = FLAT_NAV.filter(function (x) { return x.id === s; })[0];
      return '<button class="sub" type="button" role="tab" data-sub="' + s + '" aria-controls="panel-' + s + '" aria-selected="' + (s === cur) + '">' + n.icon + " " + esc(t(n.key)) + "</button>";
    }).join("");
    return;
  }
  if (nb) nb.hidden = false;
  var g = groupOf(ST.activeTab), subs = visibleSubs(g);
  $$(".grp").forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-grp") === g ? "true" : "false"); });
  var noSub = subs.length < 2 || (g === "lab" && subs.indexOf("labs") >= 0);   // Deney Labı: karmaşık alt menü yok, doğrudan deney listesi
  $("#subbar").hidden = noSub;
  $("#subtabs").innerHTML = noSub ? "" : subs.map(function (s) {
    return '<button class="sub" type="button" role="tab" data-sub="' + s + '" aria-controls="panel-' + s + '" aria-selected="' + (s === ST.activeTab) + '">' + SUBICON[s] + " " + esc(t(SUBKEY[s])) + "</button>";
  }).join("");
}
export function showTab(id, opts) {
  opts = opts || {};
  if (ALL_TABS.indexOf(id) < 0) {                          // bilinmeyen sekme: başka bir deneye DÜŞME
    if (ST.activeTab) { showLabMissing(); return; }
    id = "lib";                                              // yalnızca açılışta bozuk kayıt için güvenli sayfa
  }
  if (!viewRole) return;                                     // giriş ekranı: modül açılmaz
  if (!isAllowed(id)) id = visibleSubs(groupOf(id))[0] || allowedTabs()[0];   // rolün dışındaki sekme açılmaz
  if (opts.nav) navStack.length = 0;                         // üst menüden gezinme: geri yığını sıfırlanır
  else if (!opts.back && ST.activeTab && ST.activeTab !== id && isAllowed(ST.activeTab)) {
    if (navStack.length && navStack[navStack.length - 1].tab === id) navStack.pop();   // A→B→A döngüsü birikmesin
    else navStack.push({ tab: ST.activeTab, y: window.scrollY || 0 });
    if (navStack.length > 20) navStack.shift();
  }
  if (ST.labUnitTab && id !== ST.labUnitTab) ST.labUnit = ST.labUnitTab = null;   // başka ekrana geçildi: deney ünitesi bağı biter
  if (ST.activeTab === "labs" && id !== "labs") ST.labsY = window.scrollY || 0;    // Deney Listesi kaydırma konumu
  ST.activeTab = id; store.set("lab.tab", id);
  var g = groupOf(id);
  lastSub[g] = id; store.set("lab.lastSub", lastSub);
  ALL_TABS.forEach(function (p) { $("#panel-" + p).hidden = p !== id || !isAllowed(p); });   // yalnızca seçili ve izinli modül
  renderNav();
  if (id === "bugs") renderBugs();
  if (id === "bridge") renderBridge();
  if (id === "parent") renderParent();
  if (id === "map") renderMap();
  if (id === "home") renderHome();
  if (id === "bio") renderBio();
  if (id === "teacher") renderTeacher();
  if (id === "lib") renderUnitStudy();
  if (id === "math") renderMath();
  if (id === "labs") renderLabs();
  if (id === "force") renderForce();
  if (id === "solution") renderSolution();
  if (id === "photo") renderPhoto();
  if (id === "mentor") renderBridge();                       // Mentör Paneli: gelen sorular + çizim tahtası
  renderBack();
  stopSpeak();
  if (opts.back) { var y = opts.y || 0; requestAnimationFrame(function () { window.scrollTo(0, y); }); }
  else window.scrollTo(0, 0);
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_13() {
lastSub = store.get("lab.lastSub", { lab: "phys", eco: "bridge", me: "home" });
Object.keys(lastSub).forEach(function (g) { if (!GROUPS[g] || GROUPS[g].indexOf(lastSub[g]) < 0) delete lastSub[g]; }); // kaldırılan sekmeler (ör. eski Işık Labı)
ST.activeTab = store.get("lab.tab", "phys");
}
