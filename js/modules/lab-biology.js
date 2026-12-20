/* Biyoloji Labı: Sanal mikroskop (hücre ve organeller) */
import { recErr } from "../app.js";
import { L, t } from "../core/i18n.js";
import { speak, stopSpeak, tts } from "../core/tts.js";
import { toast } from "../core/ui.js";
import { $, $$, esc, store } from "../core/utils.js";
import { completeMission } from "./missions.js";
import { P, logAct, saveStudents } from "./profiles.js";

export var bioUI;
export var ORG = {
  wall: { plantOnly: true,
    n: ["Hücre Duvarı", "Cell Wall", "الجدار الخلوي", "Dîwarê Şaneyê", "Hüceyrə Divarı", "Öýjük Diwary"],
    f: ["Selülozdan yapılmış sağlam dış katman. Bitki hücresine şekil ve destek verir, fazla su alınca patlamasını önler. Hayvan hücresinde yoktur.", "A sturdy outer layer made of cellulose. It gives the plant cell shape and support and stops it bursting when it takes in too much water. Animal cells don't have one.", "طبقة خارجية متينة مصنوعة من السليلوز. تمنح الخلية النباتية الشكل والدعم وتمنعها من الانفجار عند امتصاص الكثير من الماء. لا توجد في الخلية الحيوانية.", "Çînek derve ya xurt a ji selulozê. Şikl û piştgirî dide şaneya riwekan û nahêle dema zêde av digire biteqe. Di şaneya heywanan de tune.", "Sellülozdan ibarət möhkəm xarici təbəqə. Bitki hüceyrəsinə forma və dayaq verir, çox su qəbul edəndə partlamasının qarşısını alır. Heyvan hüceyrəsində yoxdur.", "Sellýulozadan ybarat berk daşky gat. Ösümlik öýjügine görnüş we daýanç berýär, köp suw alanda ýarylmagynyň öňüni alýar. Haýwan öýjüginde ýok."] },
  membrane: {
    n: ["Hücre Zarı", "Cell Membrane", "الغشاء الخلوي", "Perdeya Şaneyê", "Hüceyrə Membranı", "Öýjük Membranasy"],
    f: ["Hücreyi saran ince, esnek zar. Hangi maddelerin girip çıkacağını seçer (seçici geçirgen). Bitki hücresinde de vardır, hücre duvarının hemen içindedir.", "A thin, flexible layer around the cell. It chooses which substances go in and out (selectively permeable). Plant cells have one too, just inside the cell wall.", "غشاء رقيق مرن يحيط بالخلية، يختار المواد التي تدخل وتخرج (نفاذية اختيارية). يوجد أيضًا في الخلية النباتية داخل الجدار الخلوي مباشرة.", "Perdeyeke zirav û nerm a ku şaneyê dorpêç dike. Hildibijêre ka kîjan madde têkevin û derkevin (bi hilbijartinî derbasker). Di şaneya riwekan de jî heye, rasterast di hundirê dîwarê şaneyê de.", "Hüceyrəni əhatə edən nazik, elastik pərdə. Hansı maddələrin girib-çıxacağını seçir (seçici keçiricilik). Bitki hüceyrəsində də var, hüceyrə divarının dərhal içindədir.", "Öýjügi gurşap alýan inçe, çeýe perde. Haýsy maddalaryň girip-çykjakdygyny saýlaýar (saýlap geçiriji). Ösümlik öýjüginde hem bar, öýjük diwarynyň edil içinde ýerleşýär."] },
  nucleus: {
    n: ["Çekirdek", "Nucleus", "النواة", "Navik", "Nüvə", "Ýadro"],
    f: ["Hücrenin yönetim merkezi. Kalıtım bilgisini taşıyan DNA burada bulunur; hücrenin büyümesini ve bölünmesini yönetir.", "The cell's control centre. DNA, which carries hereditary information, is found here; it directs the cell's growth and division.", "مركز التحكم في الخلية. يوجد فيها الحمض النووي الذي يحمل المعلومات الوراثية، وتوجّه نمو الخلية وانقسامها.", "Navenda rêveberiya şaneyê. DNA ya ku agahiyên mîrasî hildigire li vir e; mezinbûn û dabeşbûna şaneyê birêve dibe.", "Hüceyrənin idarəetmə mərkəzi. İrsi məlumatı daşıyan DNT burada yerləşir; hüceyrənin böyüməsini və bölünməsini idarə edir.", "Öýjügiň dolandyryş merkezi. Nesil maglumatyny göterýän DNK şu ýerde ýerleşýär; öýjügiň ösüşini we bölünişini dolandyrýar."] },
  chloroplast: { plantOnly: true,
    n: ["Kloroplast", "Chloroplast", "البلاستيدة الخضراء", "Kloroplast", "Xloroplast", "Hloroplast"],
    f: ["Yeşil renkli klorofil içerir. Güneş ışığını kullanarak fotosentez yapar; su ve karbondioksitten besin (glikoz) ve oksijen üretir. Yalnızca bitki ve alg hücrelerinde bulunur.", "Contains green chlorophyll. It uses sunlight for photosynthesis, making food (glucose) and oxygen from water and carbon dioxide. Found only in plant and algae cells.", "تحتوي على الكلوروفيل الأخضر، وتستخدم ضوء الشمس في البناء الضوئي لتصنع الغذاء (الغلوكوز) والأكسجين من الماء وثاني أكسيد الكربون. توجد في الخلايا النباتية والطحالب فقط.", "Klorofîla kesk dihewîne. Bi ronahiya rojê fotosentezê dike; ji av û karbondîoksîtê xwarin (glukoz) û oksîjen çêdike. Tenê di şaneyên riwek û alganan de heye.", "Yaşıl xlorofil saxlayır. Günəş işığından istifadə edərək fotosintez edir; su və karbon qazından qida (qlükoza) və oksigen hazırlayır. Yalnız bitki və yosun hüceyrələrində olur.", "Ýaşyl hlorofil saklaýar. Gün şöhlesini ulanyp fotosintez edýär; suwdan we kömürturşy gazyndan iýmit (glýukoza) we kislorod öndürýär. Diňe ösümlik we suwotu öýjüklerinde bolýar."] },
  mito: {
    n: ["Mitokondri", "Mitochondrion", "الميتوكوندريا", "Mîtokondrî", "Mitoxondri", "Mitohondriýa"],
    f: ["Hücrenin enerji santrali. Besinleri oksijenle parçalayarak hücrenin kullandığı enerjiyi (ATP) üretir. Hem bitki hem hayvan hücresinde bulunur.", "The cell's power station. It breaks down food with oxygen to produce the energy (ATP) the cell uses. Found in both plant and animal cells.", "محطة الطاقة في الخلية. تحلّل الغذاء بالأكسجين لإنتاج الطاقة (ATP) التي تستخدمها الخلية. توجد في الخلايا النباتية والحيوانية.", "Santrala enerjiyê ya şaneyê. Xwarinê bi oksîjenê perçe dike û enerjiya (ATP) ku şane bi kar tîne çêdike. Hem di şaneya riwekan û hem jî ya heywanan de heye.", "Hüceyrənin enerji stansiyası. Qidanı oksigenlə parçalayaraq hüceyrənin istifadə etdiyi enerjini (ATF) hasil edir. Həm bitki, həm də heyvan hüceyrəsində olur.", "Öýjügiň energiýa merkezi. Iýmiti kislorod bilen dargadyp, öýjügiň ulanýan energiýasyny (ATF) öndürýär. Ösümlik we haýwan öýjüginde bar."] },
  vacuole: {
    n: ["Koful", "Vacuole", "الفجوة العصارية", "Vakuol", "Vakuol", "Wakuola"],
    f: ["Su, besin ve atık depolayan kese. Bitki hücrelerinde çok büyüktür ve hücreyi su ile dolgun tutar; hayvan hücrelerinde varsa küçük ve çok sayıdadır.", "A sac that stores water, food and waste. In plant cells it is very large and keeps the cell plump with water; in animal cells, if present, vacuoles are small and numerous.", "كيس يخزّن الماء والغذاء والفضلات. يكون كبيرًا جدًا في الخلايا النباتية ويحافظ على امتلائها بالماء، أما في الخلايا الحيوانية فإن وُجد فهو صغير ومتعدد.", "Kîsikek ku av, xwarin û bermayiyan hiltîne. Di şaneyên riwekan de pir mezin e û şaneyê bi avê tijî digire; di şaneyên heywanan de heke hebe biçûk û pir in.", "Su, qida və tullantı saxlayan kisə. Bitki hüceyrələrində çox böyükdür və hüceyrəni su ilə dolğun saxlayır; heyvan hüceyrələrində varsa, kiçik və çoxsaylıdır.", "Suw, iýmit we galyndy saklaýan haltajyk. Ösümlik öýjüklerinde örän uly bolup, öýjügi suw bilen dolgun saklaýar; haýwan öýjüklerinde bar bolsa, kiçi we köp sanly bolýar."] },
  cytoplasm: {
    n: ["Sitoplazma", "Cytoplasm", "السيتوبلازم", "Sîtoplazma", "Sitoplazma", "Sitoplazma"],
    f: ["Hücre zarı ile çekirdek arasını dolduran jöle kıvamlı sıvı. Organeller burada bulunur ve birçok kimyasal tepkime burada gerçekleşir.", "The jelly-like fluid between the cell membrane and the nucleus. Organelles sit in it and many chemical reactions happen here.", "سائل هلامي يملأ المسافة بين الغشاء الخلوي والنواة، توجد فيه العضيّات وتحدث فيه تفاعلات كيميائية كثيرة.", "Şileya wek jeleyê ku navbera perdeya şaneyê û navikê tijî dike. Organel li vir in û gelek reaksiyonên kîmyayî li vir çêdibin.", "Hüceyrə membranı ilə nüvə arasını dolduran jele kimi maye. Orqanoidlər burada yerləşir və bir çox kimyəvi reaksiya burada baş verir.", "Öýjük membranasy bilen ýadronyň arasyny dolduryp duran ýelim ýaly suwuklyk. Organoidler şu ýerde ýerleşýär we köp himiki reaksiýalar şu ýerde bolup geçýär."] }
};
export var BIO_MAG = [4, 10, 40, 100];
export var BIO_SCALE = [0.42, 1, 2.3, 4.6];
export var BIO_BLUR = [2.6, 1.3, 0.35, 0];
export var ORG_MIN = { wall: 1, membrane: 1, cytoplasm: 1, nucleus: 1, vacuole: 2, chloroplast: 2, mito: 3 };
export var selOrg = null;
export var bioCache = {};

/* ---------- Organeller (Biyoloji labı) ---------- */
/* =====================================================================
   BİYOLOJİ LABI — Sanal Mikroskop (SVG, tamamen çevrimdışı)
   ===================================================================== */

export function seeded(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
export function f1(n) { return Math.round(n * 10) / 10; }
/* Dokuyu üret: dünya koordinatları ~(-450…950); merkezde (250,250) tam bir hücre */
export function buildTissue(slide) {
  var R = seeded(slide === "onion" ? 7 : slide === "leaf" ? 11 : 23), h = "";
  if (slide === "onion" || slide === "leaf") {
    var onion = slide === "onion", H = onion ? 70 : 56, W0 = onion ? 170 : 116;
    var wallC = onion ? "#b48d4a" : "#5f7d33", vacC = onion ? "#f4e6bf" : "#e3efcf";
    for (var r = -12; r <= 12; r++) {
      var y = 250 - H / 2 + r * H, x = (r === 0 ? 250 - W0 / 2 : 250 - W0 / 2 - R() * W0) - W0 * 7;
      while (x < 980) {
        var w = r === 0 ? W0 : W0 * (0.8 + R() * 0.45);
        h += '<rect data-org="wall" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + H + '" fill="' + wallC + '"/>';
        h += '<rect data-org="vacuole" x="' + f1(x + 4) + '" y="' + f1(y + 4) + '" width="' + f1(w - 8) + '" height="' + (H - 8) + '" rx="5" fill="' + vacC + '"/>';
        var nx = x + w * (0.25 + R() * 0.5), ny = y + H / 2 + (R() - 0.5) * H * 0.35;
        if (!onion) {   // Elodea: kenarlarda dizili kloroplastlar
          for (var k = 0; k < 16; k++) {
            var side = R(), cx, cy;
            if (side < 0.5) { cx = x + 9 + R() * (w - 18); cy = side < 0.25 ? y + 10 : y + H - 10; }
            else { cx = side < 0.75 ? x + 10 : x + w - 10; cy = y + 10 + R() * (H - 20); }
            h += '<ellipse data-org="chloroplast" cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="5.2" ry="3.6" transform="rotate(' + Math.round(R() * 180) + " " + f1(cx) + " " + f1(cy) + ')" fill="#2f8f3a" stroke="#1d6427" stroke-width=".8"/>';
          }
        }
        h += '<ellipse data-org="nucleus" cx="' + f1(nx) + '" cy="' + f1(ny) + '" rx="' + (onion ? 12 : 9) + '" ry="' + (onion ? 9 : 7) + '" fill="' + (onion ? "#8a5a2b" : "#a9b78a") + '" stroke="' + (onion ? "#5e3a17" : "#6f8350") + '" stroke-width="1"/>';
        h += '<circle cx="' + f1(nx + 2) + '" cy="' + f1(ny - 1) + '" r="2.6" fill="' + (onion ? "#4a2c10" : "#5d6f40") + '" pointer-events="none"/>';
        for (var m = 0; m < 5; m++) h += '<ellipse class="o-mito" data-org="mito" cx="' + f1(x + 8 + R() * (w - 16)) + '" cy="' + f1(y + 8 + R() * (H - 16)) + '" rx="2.4" ry="1.2" fill="' + (onion ? "#6e3f16" : "#7a4a20") + '"/>';
        x += w;
      }
    }
  } else {   // Ağız içi epitel: yassı, düzensiz, birbirine binen hücreler (metilen mavisi boyalı)
    var pts = [[250, 250]];
    for (var gy = -500; gy <= 1000; gy += 140) for (var gx = -500; gx <= 1000; gx += 150) {
      var px = gx + (R() - 0.5) * 80, py = gy + (R() - 0.5) * 80;
      if (Math.abs(px - 250) + Math.abs(py - 250) > 120) pts.push([px, py]);
    }
    pts.reverse();   // merkez hücre en üstte çizilsin
    pts.forEach(function (c, i) {
      var n = 8, rad = 58 + R() * 14, rot = R() * Math.PI, poly = [];
      for (var j = 0; j < n; j++) { var a = rot + j / n * Math.PI * 2, rr = rad * (0.78 + R() * 0.3); poly.push(f1(c[0] + Math.cos(a) * rr) + "," + f1(c[1] + Math.sin(a) * rr * 0.86)); }
      var pp = poly.join(" ");
      h += '<polygon data-org="cytoplasm" points="' + pp + '" fill="#d7e4f6" fill-opacity=".93"/>';
      h += '<polygon data-org="membrane" points="' + pp + '" fill="none" stroke="#5b7fc0" stroke-width="3" pointer-events="stroke"/>';
      for (var q = 0; q < 6; q++) h += '<ellipse class="o-mito" data-org="mito" cx="' + f1(c[0] + (R() - 0.5) * rad) + '" cy="' + f1(c[1] + (R() - 0.5) * rad * 0.8) + '" rx="2.4" ry="1.2" fill="#3d5fa8"/>';
      h += '<ellipse data-org="nucleus" cx="' + f1(c[0] + (R() - 0.5) * 12) + '" cy="' + f1(c[1] + (R() - 0.5) * 10) + '" rx="10" ry="8.5" fill="#2b4c9b" stroke="#1b3373" stroke-width="1"/>';
    });
  }
  return h;
}
export function renderBio() {
  if (!$("#microSvg")) return;
  var s = bioUI.slide, z = bioUI.z;
  if (!bioCache[s]) bioCache[s] = buildTissue(s);
  var bg = { onion: "#fbf5e2", leaf: "#f1f8e8", cheek: "#eef3fb" }[s];
  var svg = $("#microSvg");
  if (svg.getAttribute("data-slide") !== s) {
    svg.innerHTML = '<defs><clipPath id="microClip"><circle cx="250" cy="250" r="228"/></clipPath>' +
      '<filter id="bioBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur id="bioBlurF" stdDeviation="0"/></filter>' +
      '<radialGradient id="vign" cx="50%" cy="50%" r="50%"><stop offset="70%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>' +
      '<circle cx="250" cy="250" r="240" fill="#0d1317"/>' +
      '<g clip-path="url(#microClip)"><rect width="500" height="500" fill="' + bg + '"/><g id="bioWorld" filter="url(#bioBlur)">' + bioCache[s] + "</g>" +
      '<circle cx="250" cy="250" r="228" fill="url(#vign)" pointer-events="none"/></g>' +
      '<circle cx="250" cy="250" r="232" fill="none" stroke="#2a3640" stroke-width="12" pointer-events="none"/>' +
      '<g pointer-events="none"><rect x="196" y="452" width="108" height="30" rx="15" fill="rgba(13,19,23,.8)"/><text id="magTxt" x="250" y="473" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="Consolas,monospace"></text></g>';
    svg.setAttribute("data-slide", s);
  }
  $("#bioWorld").style.transform = "scale(" + BIO_SCALE[z] + ")";
  $("#bioBlurF").setAttribute("stdDeviation", BIO_BLUR[z]);
  $$(".o-mito", svg).forEach(function (el) { el.style.opacity = z >= 3 ? "1" : "0"; });
  $$("[data-org]", svg).forEach(function (el) { el.classList.toggle("hl", el.getAttribute("data-org") === selOrg); });
  $("#magTxt").textContent = BIO_MAG[z] * 10 + "x";
  $$("[data-slide]", $("#slideSeg")).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-slide") === s ? "true" : "false"); });
  $("#zoomRange").value = z;
  $("#zoomRange").setAttribute("aria-valuetext", BIO_MAG[z] + "x");
  $("#zoomVal").textContent = BIO_MAG[z] + "x · " + t("magNow", { n: BIO_MAG[z] * 10 });
  $("#zoomHint").textContent = "🔭 " + t("zoomHint" + z);
  $("#zoomHint").className = "alert " + (z >= 2 ? "ok" : "warn");
  $("#onionNote").hidden = s !== "onion";
  // Organel bilgi kartı
  var o = selOrg && ORG[selOrg];
  $("#orgCard").innerHTML = "<h3>❓ " + esc(t("orgQ")) + "</h3>" + (o
    ? '<h4 style="margin:4px 0;font-size:1.15rem">' + esc(L(o.n)) + '</h4><div class="tags"><span class="pill ' + (o.plantOnly ? "wait" : "ok") + '">' + esc(o.plantOnly ? "🌿 " + t("onlyPlant") : "🌿🐾 " + t("inBoth")) + "</span></div><p>" + esc(L(o.f)) + '</p><button class="btn small" type="button" id="orgSpeak">🔊 ' + esc(t("btnListen")) + "</button>"
    : '<p class="muted">' + esc(t("orgPick")) + "</p>");
  // Mini görev
  var p = P(), b = p.bio, done = !!p.missions.m4;
  var items = [["cheek", "bt1"], ["wall", "bt2"], ["chloro", "bt3"]];
  $("#bioTask").innerHTML = "<h3>🎯 " + esc(t("bioTaskTitle")) + '</h3><p style="margin:0">' + esc(t("task_m4")) + '</p><ul class="task-list">' + items.map(function (it) {
    var ok = done || b[it[0]];
    return '<li class="' + (ok ? "done" : "") + '"><span aria-hidden="true">' + (ok ? "✅" : "⬜") + "</span>" + esc(t(it[1])) + "</li>";
  }).join("") + "</ul>" + (done ? '<div class="btn-row" style="margin-top:10px"><span class="pill ok">🏅 ' + esc(t("badge_m4")) + '</span><button class="btn small pri" type="button" data-role="bio">✨ ' + esc(t("openRole")) + "</button></div>" : "");
}
export function bioProgress(key) {
  var p = P(); if (p.bio[key]) return;
  p.bio[key] = true; saveStudents();
  if (p.bio.cheek && p.bio.wall && p.bio.chloro) completeMission("m4");
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_29() {
bioUI = store.get("lab.bioUI", { slide: "onion", z: 1 });
$("#slideSeg").addEventListener("click", function (e) {
  var b = e.target.closest("[data-slide]"); if (!b) return;
  bioUI.slide = b.getAttribute("data-slide"); selOrg = null; store.set("lab.bioUI", bioUI);
  logAct("bio"); renderBio();
  if (bioUI.slide === "cheek" && bioUI.z >= 1) bioProgress("cheek");
  renderBio();
});
$("#zoomRange").addEventListener("input", function () {
  bioUI.z = +this.value; store.set("lab.bioUI", bioUI); logAct("bio");
  if (bioUI.slide === "cheek" && bioUI.z >= 1) bioProgress("cheek");
  renderBio();
});
$("#microSvg").addEventListener("click", function (e) {
  var el = e.target.closest("[data-org]"); if (!el) return;
  var org = el.getAttribute("data-org");
  if (org === "mito" && bioUI.z < 3) return;                  // gizli mitokondriler tıklanamaz
  logAct("bio");
  if (bioUI.z < ORG_MIN[org]) { recErr("bioZoom"); toast("🔭 " + esc(t("tooSmall")), "warn", { ms: 3000 }); return; }
  selOrg = org;
  var plant = bioUI.slide !== "cheek";
  if (plant && org === "wall") { bioProgress("wall"); toast("✅ " + esc(t("bioFound", { o: L(ORG.wall.n) })), "ok", { ms: 3000 }); }
  if (plant && org === "chloroplast") { bioProgress("chloro"); toast("✅ " + esc(t("bioFound", { o: L(ORG.chloroplast.n) })), "ok", { ms: 3000 }); }
  renderBio();
});
$("#orgCard").addEventListener("click", function (e) {
  if (e.target.closest("#orgSpeak") && selOrg) { if (tts.speaking) stopSpeak(); else speak(L(ORG[selOrg].n) + ". " + t("orgQ") + " " + L(ORG[selOrg].f)); }
});
}

/* Panel işaretlemesi: app.js, #panel-bio kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="bioTitle"></h1><p data-i18n="bioGuide"></p></div>
    <div class="btn-row">
      <button class="btn small" type="button" data-speak="bio">🔊 <span data-i18n="btnRead"></span></button>
      <button class="btn small pri" type="button" data-role="bio">✨ <span data-i18n="roleBtn"></span></button>
    </div>
  </div>
  <div class="lab-grid">
    <div class="stack">
      <div class="micro-wrap"><svg id="microSvg" viewBox="0 0 500 500" role="img" data-i18n-aria="bioTitle"></svg></div>
      <div class="card info"><h3 data-i18n="whatTitle"></h3><p data-i18n="bioWhat"></p></div>
    </div>
    <div class="stack">
      <div class="card">
        <h3>🧫 <span data-i18n="slideLbl"></span></h3>
        <div class="seg" id="slideSeg" style="display:flex">
          <button type="button" data-slide="onion">🧅 <span data-i18n="sl_onion"></span></button>
          <button type="button" data-slide="leaf">🌿 <span data-i18n="sl_leaf"></span></button>
          <button type="button" data-slide="cheek">👄 <span data-i18n="sl_cheek"></span></button>
        </div>
        <label class="field" style="margin-top:14px" for="zoomRange"><span>🔭 <span data-i18n="zoomLbl"></span>: <b id="zoomVal" dir="ltr"></b></span>
          <input id="zoomRange" name="zoomRange" type="range" min="0" max="3" step="1" value="1"></label>
        <div class="zoom-ticks" aria-hidden="true"><span>4x</span><span>10x</span><span>40x</span><span>100x</span></div>
        <div class="alert warn" id="zoomHint" style="margin-top:10px"></div>
        <div class="alert ok" id="onionNote" style="margin-top:8px" hidden>🧅 <span data-i18n="onionNote"></span></div>
      </div>
      <div class="card org-card" id="orgCard" aria-live="polite"></div>
      <div class="card" id="bioTask"></div>
    </div>
  </div>
`;
