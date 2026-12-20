/* Öğretmen paneli: eksik konu takibi ve 10 dakikalık sınıf etkinlikleri */
import { ST } from "../core/state.js";
import { ensureFields, gradeFull, normCode, seedDemo, teacherSession, teachers } from "../app.js";
import { L, t } from "../core/i18n.js";
import { toast } from "../core/ui.js";
import { $, esc, store } from "../core/utils.js";
import { UNIT_BY_ID } from "./curriculum.js";
import { findQ } from "./error-hunt.js";
import { GUEST, initials, levelOf, students } from "./profiles.js";
import { printDoc } from "./resources.js";

export var TEACH_ACT = {
  ohm: {
    t: ["Ohm Kanunu: Tahmin Et – Dene – Açıkla (10 dk)", "Ohm's Law: Predict – Test – Explain (10 min)", "قانون أوم: توقّع – جرّب – فسّر (10 دقائق)", "Qanûna Ohm: Texmîn bike – Biceribîne – Rave bike (10 deq)", "Om Qanunu: Təxmin et – Sına – İzah et (10 dəq)", "Omuň Kanuny: Çakla – Synap gör – Düşündir (10 min)"],
    b: ["1) (2 dk) Tahtaya 12 V ve 20 Ω yazın; öğrencilere akımı tahmin ettirin.\n2) (4 dk) Sanal Fizik Labında direnci yarıya indirin: Akım ne oldu? Ampul neden patladı?\n3) (3 dk) Çiftler hâlinde 'Direnç artarsa akım …' cümlesini tamamlatın.\n4) (1 dk) Çıkış kartı: 24 V'ta ampulü korumak için en az kaç Ω gerekir? (Cevap: 20 Ω)", "1) (2 min) Write 12 V and 20 Ω on the board; have students predict the current.\n2) (4 min) Halve the resistance in the virtual physics lab: what happened to the current? Why did the bulb blow?\n3) (3 min) In pairs, complete the sentence 'If resistance increases, current …'.\n4) (1 min) Exit ticket: at 24 V, how many Ω at least protect the bulb? (Answer: 20 Ω)", "1) (دقيقتان) اكتب 12 فولت و20 أوم على السبورة، واطلب من الطلاب توقّع التيار.\n2) (4 دقائق) خفّض المقاومة إلى النصف في مختبر الفيزياء الافتراضي: ماذا حدث للتيار؟ لماذا احترق المصباح؟\n3) (3 دقائق) في أزواج، أكملوا الجملة: «إذا زادت المقاومة فإن التيار …».\n4) (دقيقة) بطاقة خروج: كم أوم على الأقل تحمي المصباح عند 24 فولت؟ (الجواب: 20 أوم)", "1) (2 deq) Li ser textê 12 V û 20 Ω binivîsin; bila xwendekar herikînê texmîn bikin.\n2) (4 deq) Di labora fîzîkê ya virtual de berxwedanê nîv bikin: herikîn çi bû? Çima ampûl şewitî?\n3) (3 deq) Du bi du hevoka 'Heke berxwedan zêde bibe, herikîn …' temam bikin.\n4) (1 deq) Karta derketinê: Li 24 V herî kêm çend Ω ampûlê diparêze? (Bersiv: 20 Ω)", "1) (2 dəq) Lövhəyə 12 V və 20 Ω yazın; şagirdlərə cərəyanı təxmin etdirin.\n2) (4 dəq) Virtual fizika laboratoriyasında müqaviməti yarıya endirin: cərəyana nə oldu? Lampa niyə yandı?\n3) (3 dəq) Cütlərlə 'Müqavimət artsa, cərəyan …' cümləsini tamamlatdırın.\n4) (1 dəq) Çıxış kartı: 24 V-da lampanı qorumaq üçün ən azı neçə Ω lazımdır? (Cavab: 20 Ω)", "1) (2 min) Tagta 12 V we 20 Ω ýazyň; okuwçylara togy çaklatdyryň.\n2) (4 min) Wirtual fizika barlaghanasynda garşylygy iki esse azaldyň: tok näme boldy? Lampa näme üçin ýandy?\n3) (3 min) Jübütleýin 'Garşylyk artsa, tok …' sözlemini tamamlatdyryň.\n4) (1 min) Çykyş kartjygy: 24 V-da lampany goramak üçin iň az näçe Ω gerek? (Jogap: 20 Ω)"] },
  ph: {
    t: ["Nötrleşme Yarışı (10 dk)", "Neutralisation Race (10 min)", "سباق التعادل (10 دقائق)", "Pêşbirka Bêalîkirinê (10 deq)", "Neytrallaşma Yarışı (10 dəq)", "Neýtrallaşma Bäsleşigi (10 min)"],
    b: ["1) (2 dk) Limon, sirke, sabun: asit mi baz mı? Sınıfça tahmin listesi yapın.\n2) (5 dk) Gruplar sanal Kimya Labında pH'ı ilk 7.0'a getirmeye çalışsın; kaç ekleme gerektiğini not etsin.\n3) (3 dk) Tartışma: Asit + Baz → Tuz + Su. Çamaşır suyu neden asla asitle karıştırılmaz?", "1) (2 min) Lemon, vinegar, soap: acid or base? Make a class prediction list.\n2) (5 min) Groups race to bring the pH to 7.0 in the virtual chemistry lab and note how many additions it took.\n3) (3 min) Discussion: Acid + Base → Salt + Water. Why must bleach never be mixed with acids?", "1) (دقيقتان) الليمون والخل والصابون: حمض أم قاعدة؟ أعدّوا قائمة توقعات للصف.\n2) (5 دقائق) تتسابق المجموعات للوصول بـ pH إلى 7.0 في مختبر الكيمياء الافتراضي وتسجّل عدد الإضافات.\n3) (3 دقائق) نقاش: حمض + قاعدة ← ملح + ماء. لماذا لا يُخلط المبيّض مع الأحماض أبدًا؟", "1) (2 deq) Lîmon, sirke, sabûn: asît an baz? Ji bo polê lîsteya texmînan çêkin.\n2) (5 deq) Kom di labora kîmyayê ya virtual de pêşbazî bikin ku pH bigihînin 7.0 û binivîsin çend zêdekirin lazim bûn.\n3) (3 deq) Gotûbêj: Asît + Baz → Xwê + Av. Çima ava spîkirinê qet bi asîdê re nayê tevlîkirin?", "1) (2 dəq) Limon, sirkə, sabun: turşu, yoxsa əsas? Sinifcə təxmin siyahısı hazırlayın.\n2) (5 dəq) Qruplar virtual kimya laboratoriyasında pH-ı ilk 7.0-a çatdırmağa çalışsın; neçə əlavə lazım olduğunu qeyd etsin.\n3) (3 dəq) Müzakirə: Turşu + Əsas → Duz + Su. Ağardıcı niyə heç vaxt turşu ilə qarışdırılmır?", "1) (2 min) Limon, sirke, sabyn: kislotamy ýa-da esas? Synp bilen çaklama sanawyny düzüň.\n2) (5 min) Toparlar wirtual himiýa barlaghanasynda pH-y ilki 7.0-a ýetirmäge synanyşsyn we näçe goşmak gerek bolandygyny bellesin.\n3) (3 min) Ara alyp maslahatlaşmak: Kislota + Esas → Duz + Suw. Agardyjy näme üçin hiç haçan kislota bilen garylmaýar?"] },
  cell: {
    t: ["Hücre Karşılaştırma Tablosu (10 dk)", "Cell Comparison Table (10 min)", "جدول مقارنة الخلايا (10 دقائق)", "Tabloya Berhevkirina Şaneyan (10 deq)", "Hüceyrə Müqayisə Cədvəli (10 dəq)", "Öýjük Deňeşdirme Tablisasy (10 min)"],
    b: ["1) (2 dk) Tahtaya iki sütunlu tablo çizin: Bitki | Hayvan.\n2) (5 dk) Sanal mikroskopta soğan zarı, yaprak ve ağız epitelini 40x'te inceleyin; öğrenciler gördükleri yapıları tabloya yazsın.\n3) (3 dk) Soru: Bitkide olup hayvanda olmayan iki yapı hangisi? Soğan zarında neden kloroplast yok?", "1) (2 min) Draw a two-column table on the board: Plant | Animal.\n2) (5 min) Examine onion skin, leaf and cheek epithelium at 40x in the virtual microscope; students write the structures they see.\n3) (3 min) Question: which two structures do plants have but animals don't? Why does onion skin have no chloroplasts?", "1) (دقيقتان) ارسم على السبورة جدولًا من عمودين: نبات | حيوان.\n2) (5 دقائق) افحصوا قشرة البصل والورقة وظهارة الخد بتكبير 40x في المجهر الافتراضي، ويكتب الطلاب التراكيب التي يرونها.\n3) (3 دقائق) سؤال: ما التركيبان الموجودان في النبات دون الحيوان؟ لماذا لا توجد بلاستيدات خضراء في قشرة البصل؟", "1) (2 deq) Li ser textê tabloyeke du stûnî xêz bikin: Riwek | Heywan.\n2) (5 deq) Di mîkroskopa virtual de perdeya pîvazê, pel û epîtela devê bi 40x lêkolîn bikin; bila xwendekar avahiyên ku dibînin di tabloyê de binivîsin.\n3) (3 deq) Pirs: Kîjan du avahî di riwekan de hene lê di heywanan de tune? Çima di perdeya pîvazê de kloroplast tune?", "1) (2 dəq) Lövhəyə iki sütunlu cədvəl çəkin: Bitki | Heyvan.\n2) (5 dəq) Virtual mikroskopda soğan qişasını, yarpağı və ağız epitelini 40x-də incələyin; şagirdlər gördükləri strukturları cədvələ yazsın.\n3) (3 dəq) Sual: Bitkidə olub heyvanda olmayan iki struktur hansıdır? Soğan qişasında niyə xloroplast yoxdur?", "1) (2 min) Tagta iki sütünli tablisa çyzyň: Ösümlik | Haýwan.\n2) (5 min) Wirtual mikroskopda sogan perdesini, ýapragy we agyz epitelini 40x-de öwreniň; okuwçylar gören gurluşlaryny tablisa ýazsyn.\n3) (3 min) Sorag: Ösümlikde bolup, haýwanda bolmadyk iki gurluş haýsy? Sogan perdesinde näme üçin hloroplast ýok?"] },
  media: {
    t: ["Dijital Dedektif Turu (10 dk)", "Digital Detective Round (10 min)", "جولة المحقق الرقمي (10 دقائق)", "Gera Detektîfê Dîjîtal (10 deq)", "Rəqəmsal Detektiv Turu (10 dəq)", "Sanly Derňewçi Tapgyry (10 min)"],
    b: ["1) (3 dk) Sınıfa gerçekçi görünen bir 'ödül kazandın' mesajı okuyun.\n2) (4 dk) Gruplar şüphe işaretlerini listelesin: acele ettirme, ödül vaadi, kısaltılmış link, kişisel/kart bilgisi isteği.\n3) (3 dk) Hata Avı'ndaki kaynak kontrolü adımlarını (yazar, tarih, güvenilir kaynak, deney) birlikte tekrar edin.", "1) (3 min) Read the class a realistic-looking 'you've won a prize' message.\n2) (4 min) Groups list the warning signs: pressure to hurry, a promised prize, a shortened link, requests for personal or card details.\n3) (3 min) Review the Error Hunt source-check steps together (author, date, reliable source, experiment).", "1) (3 دقائق) اقرأ على الصف رسالة «لقد ربحت جائزة» تبدو حقيقية.\n2) (4 دقائق) تُعدّ المجموعات قائمة بعلامات الشك: الاستعجال، ووعد الجائزة، والرابط المختصر، وطلب البيانات الشخصية أو بيانات البطاقة.\n3) (3 دقائق) راجعوا معًا خطوات التحقق من المصدر في صيد الأخطاء (الكاتب، التاريخ، المصدر الموثوق، التجربة).", "1) (3 deq) Ji polê re peyameke 'te xelat qezenc kir' a ku rast xuya dike bixwînin.\n2) (4 deq) Bila kom nîşanên gumanê lîste bikin: lezandin, soza xelatê, girêdana kurtkirî, xwestina agahiyên kesane an yên kartê.\n3) (3 deq) Gavên kontrolkirina çavkaniyê yên Nêçîra Şaşiyan bi hev re dubare bikin (nivîskar, dîrok, çavkaniya pêbawer, ceribandin).", "1) (3 dəq) Sinfə real görünən 'hədiyyə qazandın' mesajı oxuyun.\n2) (4 dəq) Qruplar şübhə əlamətlərini siyahıya alsın: tələsdirmə, hədiyyə vədi, qısaldılmış link, şəxsi və ya kart məlumatı istəmək.\n3) (3 dəq) Səhv Ovundakı mənbə yoxlama addımlarını (müəllif, tarix, etibarlı mənbə, təcrübə) birlikdə təkrarlayın.", "1) (3 min) Synpa hakyky ýaly görünýän 'sowgat gazandyň' habaryny okaň.\n2) (4 min) Toparlar şübhe alamatlaryny sanawa goşsun: howlukdyrma, sowgat wadasy, gysgaldylan salgy, şahsy ýa-da kart maglumatyny soramak.\n3) (3 min) Ýalňyş Awyndaky çeşme barlag ädimlerini (awtor, sene, ygtybarly çeşme, tejribe) bilelikde gaýtalaň."] }
};
export var LAB_TOPIC = { phys: "ohm", chem: "ph", bio: "cell" };

/* ---------- Öğretmen için 10 dakikalık sınıf etkinlikleri ---------- */

/* =====================================================================
   ÖĞRETMEN PANELİ — Eksik konu takibi & sınıf çalışma planı
   ===================================================================== */
export function bugQ(id) { var q = findQ(id); return q ? L(q.q) : id; }
export function analyse(p) {
  var items = [];
  Object.keys(p.units).forEach(function (id) {
    var u = UNIT_BY_ID[id]; if (!u) return;
    items.push(p.units[id] === "hard"
      ? { lv: "red", icon: "🔁", text: t("gUnitHard", { u: L(u.t) + " (" + gradeFull(u.grade) + ")" }), topic: LAB_TOPIC[u.lab] }
      : { lv: "green", icon: "✅", text: t("gUnitOk", { u: L(u.t) }), topic: null });
  });
  var bl = p.err.blown || 0;
  if (bl) items.push({ lv: bl >= 3 ? "red" : "yellow", icon: "💡", text: t("gBlown", { n: bl }), topic: "ohm" });
  else if (p.missions.m1) items.push({ lv: "green", icon: "⚡", text: t("gPhysOk"), topic: null });
  var cm = p.err.chemMiss || 0;
  if (cm) items.push({ lv: cm >= 3 ? "red" : "yellow", icon: "🧪", text: t("gChemMiss", { n: cm }), topic: "ph" });
  else if (p.missions.m2) items.push({ lv: "green", icon: "🧪", text: t("gChemOk"), topic: null });
  var bz = p.err.bioZoom || 0;
  if (bz && !p.missions.m4) items.push({ lv: bz >= 4 ? "red" : "yellow", icon: "🔬", text: t("gBioZoom", { n: bz }), topic: "cell" });
  else if (p.missions.m4) items.push({ lv: "green", icon: "🔬", text: t("gBioOk"), topic: null });
  Object.keys(p.det.wrong).forEach(function (id) {
    var n = p.det.wrong[id], q = bugQ(id);
    items.push({ lv: n >= 2 ? "red" : "yellow", icon: "🕵️", text: t("gBug", { q: q.length > 70 ? q.slice(0, 68) + "…" : q, n: n }), topic: "media" });
  });
  if (p.badges.det) items.push({ lv: "green", icon: "🕵️", text: t("gBugOk"), topic: null });
  var order = { red: 0, yellow: 1, green: 2 };
  return items.sort(function (a, b) { return order[a.lv] - order[b.lv]; });
}
export function renderTeacher() {
  if (!$("#teachOut")) return;
  var me = teacherSession && teachers[teacherSession];
  var code = ST.teacherView && students[ST.teacherView] && ST.teacherView !== GUEST ? ST.teacherView : null;
  if (code && document.activeElement !== $("#teachCode")) $("#teachCode").value = code;
  var head = me ? '<p class="muted" style="margin:0 0 12px">👩‍🏫 <b>' + esc(me.name) + "</b> · " + esc(t("teacherCode")) + ": <code>" + esc(me.code) + "</code>" + (me.school ? " · " + esc(me.school) : "") + "</p>" : "";
  if (!code) { $("#teachOut").innerHTML = head + '<div class="alert warn">ℹ️ <span>' + esc(t("teachEmpty")) + "</span></div>"; return; }
  var p = ensureFields(students[code]), lv = levelOf(p.xp), items = analyse(p);
  var cnt = { red: 0, yellow: 0, green: 0 }; items.forEach(function (i) { cnt[i.lv]++; });
  var focus = items.filter(function (i) { return i.topic && i.lv !== "green"; })[0], act = focus && TEACH_ACT[focus.topic];
  var html = head +
    '<div class="card" style="margin-bottom:16px"><div class="summary"><div class="avatar">' + esc(initials(p.name)) + '</div><div style="flex:1;min-width:200px"><small class="muted" style="font-weight:700">' + esc(t("teachStudent")) + " · " + esc(p.code) + '</small><h3 style="margin:0">' + esc(p.name) + '</h3><span class="muted">' + esc(gradeFull(p.grade)) + " · " + esc(t("levelLbl", { n: lv, t: t("lv" + lv) })) + " · " + p.xp + " XP</span></div>" +
    '<div class="stats" style="flex:1;min-width:260px"><div class="stat"><small>🔴 ' + esc(t("lvRed")) + "</small><b>" + cnt.red + '</b></div><div class="stat"><small>🟡 ' + esc(t("lvYellow")) + "</small><b>" + cnt.yellow + '</b></div><div class="stat"><small>🟢 ' + esc(t("lvGreen")) + "</small><b>" + cnt.green + "</b></div></div></div></div>" +
    '<div class="two-col"><div class="card"><h3>📋 ' + esc(t("gapsTitle")) + '</h3><div class="gap-list">' +
    (items.length ? items.map(function (i) {
      return '<div class="gap ' + i.lv + '"><span class="gi" aria-hidden="true">' + i.icon + "</span><div><small>" + (i.lv === "red" ? "🔴 " + esc(t("lvRed")) : i.lv === "yellow" ? "🟡 " + esc(t("lvYellow")) : "🟢 " + esc(t("lvGreen"))) + "</small><p>" + esc(i.text) + "</p></div></div>";
    }).join("") : '<p class="muted">' + esc(t("gNoData")) + "</p>") + "</div></div>" +
    '<div class="plan"><h3>🧑‍🏫 ' + esc(t("actionTitle")) + "</h3>" +
    (act ? '<p style="margin:0 0 8px;font-weight:600">' + esc(t("actionLead")) + '</p><h4 style="margin:0 0 6px;color:var(--pri)">' + esc(L(act.t)) + "</h4><p>" + esc(L(act.b)) + '</p><div class="btn-row"><button class="btn" type="button" id="teachPrint">🖨 ' + esc(t("printPlan")) + "</button></div>"
      : '<p>' + esc(t("actionNone")) + "</p>") + "</div></div>";
  $("#teachOut").innerHTML = html;
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_30() {
$("#teachForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var c = normCode($("#teachCode").value);
  if (c && c !== GUEST && students[c]) { ST.teacherView = c; store.set("lab.teacherView", c); renderTeacher(); }
  else toast(t("codeNotFound"), "bad");
});
$("#teachDemo").addEventListener("click", function () { ST.teacherView = seedDemo(); store.set("lab.teacherView", ST.teacherView); $("#teachCode").value = ST.teacherView; renderTeacher(); });
$("#teachOut").addEventListener("click", function (e) {
  if (!e.target.closest("#teachPrint")) return;
  var p = students[ST.teacherView], items = analyse(p), focus = items.filter(function (i) { return i.topic && i.lv !== "green"; })[0], act = focus && TEACH_ACT[focus.topic];
  printDoc(t("teachTitle"), "<p><b>" + esc(p.name) + " · " + esc(p.code) + " · " + esc(gradeFull(p.grade)) + "</b></p><h2>" + esc(t("gapsTitle")) + "</h2><ul>" +
    items.map(function (i) { return "<li>" + (i.lv === "red" ? "🔴 " : i.lv === "yellow" ? "🟡 " : "🟢 ") + esc(i.text) + "</li>"; }).join("") + "</ul>" +
    (act ? "<h2>" + esc(t("actionTitle")) + ": " + esc(L(act.t)) + '</h2><p style="white-space:pre-line">' + esc(L(act.b)) + "</p>" : ""));
});
}

/* Panel işaretlemesi: app.js, #panel-teacher kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="teachTitle"></h1><p data-i18n="teachIntro"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="teacher">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="card" style="margin-bottom:16px">
    <form id="teachForm" class="btn-row" style="align-items:flex-end" autocomplete="off">
      <label class="field" style="flex:1;min-width:200px" for="teachCode"><span data-i18n="stuCode"></span><input id="teachCode" name="teachCode" class="code-in" maxlength="8" placeholder="ELZ-482"></label>
      <button class="btn pri" type="submit">🔍 <span data-i18n="btnInspect"></span></button>
      <button class="btn" type="button" id="teachDemo">✨ <span data-i18n="btnDemoTeacher"></span></button>
    </form>
  </div>
  <div id="teachOut"></div>
`;
