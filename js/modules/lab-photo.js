/* Biyoloji Labı: Fotosentez hızı — ışık, CO₂ ve sıcaklık (sınırlayıcı etken) — 8. sınıf enerji dönüşümleri, 10/12. sınıf biyoloji */
import { ST } from "../core/state.js";
import { I18N_HOOKS, LANGS, t, translations } from "../core/i18n.js";
import { photoRate } from "../core/logic.js";
import { $ } from "../core/utils.js";
import { ACT_NAME } from "./parent-guide.js";
import { logAct } from "./profiles.js";
import { SUBJ_ICON } from "./student-home.js";

export var NEWK11 = {
  subPhoto: ["Fotosentez", "Photosynthesis", "التمثيل الضوئي", "Fotosentez", "Fotosintez", "Fotosintez"],
  phoTitle: ["Fotosentez Labı", "Photosynthesis Lab", "مختبر التمثيل الضوئي", "Laboratuvara Fotosentezê", "Fotosintez laboratoriyası", "Fotosintez barlaghanasy"],
  phoGuide: ["Su bitkisi ışıkta fotosentez yapar ve oksijen kabarcıkları çıkarır. Işığı, karbondioksiti ve sıcaklığı değiştir; dakikadaki kabarcık sayısını ve hızı en çok sınırlayan etkeni izle.",
    "A water plant photosynthesises in light and releases oxygen bubbles. Change the light, carbon dioxide and temperature; watch the bubbles per minute and the factor that limits the rate most.",
    "يقوم النبات المائي بالتمثيل الضوئي في الضوء ويطلق فقاعات الأكسجين. غيّر الضوء وثاني أكسيد الكربون ودرجة الحرارة، وراقب عدد الفقاعات في الدقيقة والعامل الأكثر تحديدًا للسرعة.",
    "Riwekeke avê di ronahiyê de fotosentezê dike û bilbilên oksîjenê derdixe. Ronahî, karbondîoksît û germahiyê biguherîne; hejmara bilbilan di deqîqeyê de û faktora herî sînordar bişopîne.",
    "Su bitkisi işıqda fotosintez edir və oksigen qabarcıqları buraxır. İşığı, karbon qazını və temperaturu dəyiş; dəqiqədəki qabarcıq sayını və sürəti ən çox məhdudlaşdıran amili izlə.",
    "Suw ösümligi ýagtylykda fotosintez edýär we kislorod köpürjiklerini çykarýar. Ýagtylygy, kömürturşy gazyny we temperaturany üýtget; minutdaky köpürjik sanyny we tizligi iň köp çäklendirýän faktory yzarla."],
  pLight: ["Işık şiddeti", "Light intensity", "شدة الضوء", "Hêza ronahiyê", "İşıq şiddəti", "Ýagtylyk güýji"],
  pCO2: ["Karbondioksit (CO₂)", "Carbon dioxide (CO₂)", "ثاني أكسيد الكربون (CO₂)", "Karbondîoksît (CO₂)", "Karbon qazı (CO₂)", "Kömürturşy gazy (CO₂)"],
  pTemp: ["Sıcaklık", "Temperature", "درجة الحرارة", "Germahî", "Temperatur", "Temperatura"],
  pRate: ["Fotosentez hızı", "Photosynthesis rate", "سرعة التمثيل الضوئي", "Leza fotosentezê", "Fotosintez sürəti", "Fotosintez tizligi"],
  pBubbles: ["kabarcık/dk", "bubbles/min", "فقاعة/دقيقة", "bilbil/deq", "qabarcıq/dəq", "köpürjik/min"],
  pLimit: ["Sınırlayıcı etken", "Limiting factor", "العامل المحدِّد", "Faktora sînordar", "Məhdudlaşdırıcı amil", "Çäklendiriji faktor"],
  limLight: ["Işık", "Light", "الضوء", "Ronahî", "İşıq", "Ýagtylyk"],
  limCO2: ["CO₂", "CO₂", "CO₂", "CO₂", "CO₂", "CO₂"],
  limTemp: ["Sıcaklık", "Temperature", "درجة الحرارة", "Germahî", "Temperatur", "Temperatura"],
  pHintLight: ["Işık yetersiz: lambayı yaklaştır ya da şiddeti artır.", "Not enough light: bring the lamp closer or increase the intensity.", "الضوء غير كافٍ: قرّب المصباح أو زد الشدة.", "Ronahî têr nake: çirayê nêzîk bike an hêzê zêde bike.", "İşıq azdır: lampanı yaxınlaşdır və ya şiddəti artır.", "Ýagtylyk ýeterlik däl: çyrany ýakynlaşdyr ýa-da güýjüni artdyr."],
  pHintCO2: ["CO₂ yetersiz: suya karbondioksit (ör. karbonat) eklemek hızı artırır.", "Not enough CO₂: adding carbon dioxide (e.g. baking soda) to the water raises the rate.", "ثاني أكسيد الكربون غير كافٍ: إضافته إلى الماء (مثل بيكربونات الصوديوم) ترفع السرعة.", "CO₂ têr nake: zêdekirina karbondîoksîtê li avê (wek sodaya nanê) lezê zêde dike.", "CO₂ azdır: suya karbon qazı (məs. soda) əlavə etmək sürəti artırır.", "CO₂ ýeterlik däl: suwa kömürturşy gazyny (meselem, soda) goşmak tizligi artdyrýar."],
  pHintTemp: ["Sıcaklık uygun değil: enzimler en iyi 25 °C civarında çalışır.", "Temperature is not suitable: enzymes work best around 25 °C.", "درجة الحرارة غير مناسبة: تعمل الإنزيمات بشكل أفضل عند نحو 25 °م.", "Germahî ne guncan e: enzîm li dora 25 °C herî baş dixebitin.", "Temperatur uyğun deyil: fermentlər ən yaxşı 25 °C ətrafında işləyir.", "Temperatura amatly däl: fermentler 25 °C töweregi iň gowy işleýär."],
  pHintDead: ["Fotosentez durdu: ya ışık/CO₂ hiç yok ya da sıcaklık enzimleri bozdu (0 °C altı veya 45 °C üstü).", "Photosynthesis stopped: there is no light/CO₂, or the temperature damaged the enzymes (below 0 °C or above 45 °C).", "توقف التمثيل الضوئي: لا يوجد ضوء أو CO₂، أو أن الحرارة أتلفت الإنزيمات (تحت 0 °م أو فوق 45 °م).", "Fotosentez rawestiya: ronahî/CO₂ tune, an germahiyê enzîm xera kirin (di bin 0 °C an li ser 45 °C).", "Fotosintez dayandı: işıq/CO₂ yoxdur və ya temperatur fermentləri pozdu (0 °C-dən aşağı və ya 45 °C-dən yuxarı).", "Fotosintez togtady: ýagtylyk/CO₂ ýok ýa-da temperatura fermentleri bozdy (0 °C-den aşak ýa-da 45 °C-den ýokary)."],
  phoCanvasLbl: ["Fotosentez canlandırması: lamba, su bitkisi ve yükselen oksijen kabarcıkları", "Photosynthesis animation: lamp, water plant and rising oxygen bubbles", "رسم متحرك للتمثيل الضوئي: مصباح ونبات مائي وفقاعات أكسجين صاعدة", "Anîmasyona fotosentezê: çira, riwekeke avê û bilbilên oksîjenê yên ku hildikişin", "Fotosintez animasiyası: lampa, su bitkisi və qalxan oksigen qabarcıqları", "Fotosintez animasiýasy: çyra, suw ösümligi we göterilýän kislorod köpürjikleri"]
};

var LIM_KEY = { light: "limLight", co2: "limCO2", temp: "limTemp" };
var HINT_KEY = { light: "pHintLight", co2: "pHintCO2", temp: "pHintTemp" };
export var photo = { L: 60, C: 40, T: 25, bubbles: [], acc: 0, last: 0, raf: 0 };
function lcd(k, v) { return '<div class="lcd"><small>' + t(k) + "</small><b>" + v + "</b></div>"; }
function cur() { return photoRate(photo.L, photo.C, photo.T); }

export function renderPhoto() {
  if (!$("#phoCanvas")) return;
  photo.L = +$("#pL").value; photo.C = +$("#pC").value; photo.T = +$("#pT").value;
  $("#pLOut").textContent = "%" + photo.L; $("#pCOut").textContent = "%" + photo.C; $("#pTOut").textContent = photo.T + " °C";
  var r = cur(), dead = r.rate < 0.05;
  $("#pRead").innerHTML = lcd("pRate", r.rate.toFixed(1) + " " + t("pBubbles")) + lcd("pLimit", dead ? "—" : t(LIM_KEY[r.limiting]));
  $("#pState").className = "info " + (dead ? "warn" : "ok");
  $("#pState").textContent = dead ? t("pHintDead") : t(HINT_KEY[r.limiting]);
  $("#pBar").style.width = Math.round(r.rate / 60 * 100) + "%";
  if (!photo.raf) photo.raf = requestAnimationFrame(loop);
  drawPhoto(r);
}
export function drawPhoto(r) {
  var c = $("#phoCanvas"), g = c.getContext("2d"), W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  // lamba + ışık konisi
  var lx = 70, ly = 70;
  g.globalAlpha = photo.L / 100 * .45; g.fillStyle = "#ffd54f";
  g.beginPath(); g.moveTo(lx + 20, ly - 10); g.lineTo(W / 2 + 40, 60); g.lineTo(W / 2 + 40, H - 30); g.lineTo(lx + 20, ly + 10); g.closePath(); g.fill(); g.globalAlpha = 1;
  g.fillStyle = photo.L > 0 ? "#ffca28" : "#9e9e9e"; g.beginPath(); g.arc(lx, ly, 20, 0, 7); g.fill();
  g.fillStyle = "#546e7a"; g.fillRect(lx - 8, ly + 18, 16, 40);
  // tank (CO₂ arttıkça su biraz daha yeşil-mavi)
  var tx = W / 2 - 110, tw = 260, top = 40, bot = H - 20;
  g.fillStyle = "hsl(" + (200 - photo.C * .4) + ",60%," + (85 - photo.C * .1) + "%)"; g.fillRect(tx, top, tw, bot - top);
  g.strokeStyle = "#5b6b7a"; g.lineWidth = 3; g.strokeRect(tx, top, tw, bot - top);
  // su bitkisi (sıcaklık bozarsa kahverengileşir)
  var leaf = photo.T >= 45 || photo.T <= 0 ? "#8d6e63" : "#2e7d32", cx = tx + tw / 2;
  g.strokeStyle = leaf; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, bot); g.quadraticCurveTo(cx - 20, (top + bot) / 2, cx, top + 50); g.stroke();
  g.fillStyle = leaf;
  for (var i = 0; i < 8; i++) { var y = bot - 25 - i * 26, s = i % 2 ? 1 : -1; g.beginPath(); g.ellipse(cx + s * 20 - (i < 4 ? 8 : 4), y, 20, 7, s * .5, 0, 7); g.fill(); }
  // oksijen kabarcıkları
  g.strokeStyle = "#0277bd"; g.fillStyle = "rgba(255,255,255,.7)"; g.lineWidth = 1.5;
  photo.bubbles.forEach(function (b) { g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.stroke(); });
  // termometre
  var mx = tx + tw + 30, mTop = top + 10, mBot = bot - 20, mLvl = mBot - (mBot - mTop) * Math.max(0, Math.min(1, photo.T / 50));
  g.fillStyle = "#e8edf2"; g.fillRect(mx, mTop, 10, mBot - mTop); g.fillStyle = "#c0392b"; g.fillRect(mx, mLvl, 10, mBot - mLvl);
  g.beginPath(); g.arc(mx + 5, mBot + 7, 9, 0, 7); g.fill();
  g.fillStyle = "#5b6b7a"; g.font = "12px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(photo.T + " °C", mx + 16, mLvl + 4);
}
function loop(ts) {
  photo.raf = 0;
  if (ST.activeTab !== "photo" || document.hidden || !$("#phoCanvas")) { photo.last = 0; return; }   // sekme görünmüyorsa çizim durur
  var dt = photo.last ? Math.min(.1, (ts - photo.last) / 1000) : 0; photo.last = ts;
  var r = cur(), c = $("#phoCanvas"), cx = c.width / 2 + 20, top = 40;
  photo.acc += r.rate / 60 * dt * 4;                 // ekranda 4 kat hızlı (1 dk ≈ 15 sn)
  while (photo.acc >= 1) { photo.acc -= 1; photo.bubbles.push({ x: cx + (Math.random() * 30 - 15), y: c.height - 60 - Math.random() * 150, r: 3 + Math.random() * 3 }); }
  photo.bubbles.forEach(function (b) { b.y -= 60 * dt; b.x += Math.sin(b.y / 12) * .3; });
  photo.bubbles = photo.bubbles.filter(function (b) { return b.y > top + 4; }).slice(-80);
  drawPhoto(r);
  photo.raf = requestAnimationFrame(loop);
}

export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="phoTitle"></h1><p data-i18n="phoGuide"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="photo">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="lab-grid">
    <div class="stack">
      <div class="card stage"><canvas id="phoCanvas" width="560" height="320" role="img" data-i18n-aria="phoCanvasLbl"></canvas></div>
      <div class="lcd-grid" id="pRead" aria-live="polite"></div>
      <div class="rate-bar" aria-hidden="true"><span id="pBar"></span></div>
      <p class="info" id="pState" aria-live="polite"></p>
    </div>
    <div class="card stack">
      <div class="slider-row">
        <label for="pL"><span data-i18n="pLight"></span><output id="pLOut" for="pL">%60</output></label>
        <input id="pL" name="pL" type="range" min="0" max="100" step="5" value="60">
        <div class="scale-hint"><span>%0</span><span>%100</span></div>
      </div>
      <div class="slider-row">
        <label for="pC"><span data-i18n="pCO2"></span><output id="pCOut" for="pC">%40</output></label>
        <input id="pC" name="pC" type="range" min="0" max="100" step="5" value="40">
        <div class="scale-hint"><span>%0</span><span>%100</span></div>
      </div>
      <div class="slider-row">
        <label for="pT"><span data-i18n="pTemp"></span><output id="pTOut" for="pT">25 °C</output></label>
        <input id="pT" name="pT" type="range" min="0" max="50" step="1" value="25">
        <div class="scale-hint"><span>0 °C</span><span>50 °C</span></div>
      </div>
    </div>
  </div>
`;

export function init_photo() {
  Object.keys(NEWK11).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK11[k][i] || NEWK11[k][0]; }); });
  SUBJ_ICON.photo = "🌿"; ACT_NAME.photo = "subPhoto";
  ["#pL", "#pC", "#pT"].forEach(function (s) {
    $(s).addEventListener("input", function () { logAct("photo"); renderPhoto(); });
  });
  I18N_HOOKS.push(renderPhoto);
}
