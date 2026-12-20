/* Hata Avı & Dijital Güvenlik: 3 mini senaryo */
import { L, t } from "../core/i18n.js";
import { confetti, toast } from "../core/ui.js";
import { $, esc } from "../core/utils.js";
import { P, addXP, logAct, saveStudents } from "./profiles.js";

export var BUGS = [
  { id: "ai", icon: "🤖",
    title: ["1 · Yapay Zekâ Hatasını Yakala", "1 · Catch the AI's Mistake", "1 · اكتشف خطأ الذكاء الاصطناعي", "1 · Şaşiya Zekaya Çêkirî Bigire", "1 · Süni İntellektin Səhvini Tap", "1 · Emeli Aňyň Ýalňyşyny Tap"],
    story: ["🤖 YZ Asistanı: 'Ohm Kanunu çok kolay! (A) Akım I = V / R ile hesaplanır. (B) Direnç artarsa akım da artar. (C) Gerilim artarsa akım artar.'", "🤖 AI assistant: 'Ohm's Law is easy! (A) Current is calculated as I = V / R. (B) If resistance increases, current increases too. (C) If voltage increases, current increases.'", "🤖 مساعد ذكاء اصطناعي: «قانون أوم سهل! (A) يُحسب التيار بـ I = V / R. (B) إذا زادت المقاومة زاد التيار أيضًا. (C) إذا زاد الجهد زاد التيار.»", "🤖 Alîkarê ZÇ: 'Qanûna Ohm hêsan e! (A) Herikîn bi I = V / R tê hesabkirin. (B) Heke berxwedan zêde bibe, herikîn jî zêde dibe. (C) Heke voltaj zêde bibe, herikîn zêde dibe.'", "🤖 Sİ köməkçisi: 'Om qanunu çox asandır! (A) Cərəyan I = V / R ilə hesablanır. (B) Müqavimət artsa, cərəyan da artar. (C) Gərginlik artsa, cərəyan artar.'", "🤖 EA kömekçisi: 'Omuň kanuny örän aňsat! (A) Tok I = V / R bilen hasaplanýar. (B) Garşylyk artsa, tok hem artýar. (C) Naprýaženiýe artsa, tok artýar.'"],
    qs: [
      { id: "ai1", type: "single",
        q: ["Hangi ifade HATALI?", "Which statement is WRONG?", "أي عبارة خاطئة؟", "Kîjan gotin ŞAŞ e?", "Hansı ifadə SƏHVDİR?", "Haýsy jümle ÝALŇYŞ?"],
        opts: [{ t: "(A)" }, { t: "(B)", ok: true }, { t: "(C)" }],
        why: ["(B) hatalı: I = V / R formülünde R paydadadır; direnç büyüdükçe akım küçülür. Fizik labında direnç kaydırıcısıyla kendin dene!", "(B) is wrong: in I = V / R, R is in the denominator, so a bigger resistance means a smaller current. Try it with the resistance slider in the physics lab!", "(B) خاطئة: في I = V / R تكون R في المقام، فكلما زادت المقاومة قلّ التيار. جرّب ذلك بمنزلق المقاومة في مختبر الفيزياء!", "(B) şaş e: di I = V / R de R di paranoyê de ye; her ku berxwedan mezin dibe herikîn biçûk dibe. Di labora fîzîkê de bi slayderê berxwedanê biceribîne!", "(B) səhvdir: I = V / R düsturunda R məxrəcdədir; müqavimət böyüdükcə cərəyan kiçilir. Fizika laboratoriyasında müqavimət sürgüsü ilə özün yoxla!", "(B) ýalňyş: I = V / R formulada R maýdalawjyda; garşylyk ulaldygyça tok kiçelýär. Fizika barlaghanasynda garşylyk süýşgüji bilen synap gör!"] },
      { id: "ai2", type: "single",
        q: ["(B) ifadesinin doğrusu hangisi?", "What is the correct version of (B)?", "ما الصيغة الصحيحة للعبارة (B)؟", "Rastiya gotina (B) kîjan e?", "(B) ifadəsinin düzgün variantı hansıdır?", "(B) jümläniň dogrusy haýsy?"],
        opts: [
          { t: ["Direnç artarsa akım azalır.", "If resistance increases, current decreases.", "إذا زادت المقاومة قلّ التيار.", "Heke berxwedan zêde bibe, herikîn kêm dibe.", "Müqavimət artsa, cərəyan azalar.", "Garşylyk artsa, tok azalýar."], ok: true },
          { t: ["Direnç akımı hiç etkilemez.", "Resistance has no effect on current.", "المقاومة لا تؤثر في التيار أبدًا.", "Berxwedan qet bandorê li herikînê nake.", "Müqavimət cərəyana heç təsir etmir.", "Garşylyk toga asla täsir etmeýär."] },
          { t: ["Direnç artarsa gerilim sıfır olur.", "If resistance increases, voltage becomes zero.", "إذا زادت المقاومة يصبح الجهد صفرًا.", "Heke berxwedan zêde bibe, voltaj dibe sifir.", "Müqavimət artsa, gərginlik sıfır olar.", "Garşylyk artsa, naprýaženiýe nola deň bolýar."] }],
        why: ["Yapay zekâ çok emin bir dille yazsa bile hata yapabilir. Önemli bilgileri ders kitabı, öğretmen veya bir deneyle doğrula.", "Even when AI sounds very confident, it can make mistakes. Check important facts with a textbook, a teacher or an experiment.", "حتى عندما يبدو الذكاء الاصطناعي واثقًا جدًا، قد يخطئ. تحقّق من المعلومات المهمة عبر الكتاب المدرسي أو المعلم أو تجربة.", "Zekaya çêkirî çiqas bi bawerî binivîse jî dikare şaş bibe. Agahiyên girîng bi pirtûka dersê, mamoste an ceribandinekê kontrol bike.", "Süni intellekt çox əmin danışsa belə səhv edə bilər. Vacib məlumatları dərslik, müəllim və ya təcrübə ilə yoxla.", "Emeli aň gaty ynamly ýazsa-da ýalňyşyp biler. Möhüm maglumatlary okuw kitaby, mugallym ýa-da tejribe bilen barla."] }
    ] },
  { id: "news", icon: "📱",
    title: ["2 · Sahte Bilgi / Haber Avı", "2 · Fake News Hunt", "2 · صيد الأخبار الكاذبة", "2 · Nêçîra Nûçeyên Derew", "2 · Saxta Xəbər Ovu", "2 · Ýalan Habar Awy"],
    story: ["Telefonuna gelen mesajları ve haberleri incele: güvenilir mi, şüpheli mi?", "Examine the messages and news that reach your phone: trustworthy or suspicious?", "افحص الرسائل والأخبار التي تصل إلى هاتفك: موثوقة أم مشبوهة؟", "Peyam û nûçeyên ku digihîjin telefona te lêkolîn bike: pêbawer in an gumanbar?", "Telefonuna gələn mesajları və xəbərləri araşdır: etibarlıdır, yoxsa şübhəli?", "Telefonyňa gelen habarlary we täzelikleri barla: ygtybarlymy ýa-da şübheli?"],
    qs: [
      { id: "nw1", type: "single",
        q: ["📱 'TEBRİKLER! Bilim yarışmasında ÜCRETSİZ TABLET kazandın! 10 dakika içinde bit.ly/bedava-tablet linkine tıkla ve ailenin kart bilgilerini gir!'", "📱 'CONGRATS! You WON a FREE TABLET in a science contest! Click bit.ly/free-tablet within 10 minutes and enter your family's card details!'", "📱 «مبروك! ربحت جهازًا لوحيًا مجانيًا في مسابقة علمية! اضغط على الرابط bit.ly/free-tablet خلال 10 دقائق وأدخل بيانات بطاقة عائلتك!»", "📱 'PÎROZ BE! Te di pêşbirka zanistê de TABLETEKE BELAŞ qezenc kir! Di nav 10 deqeyan de li bit.ly/tablet-belas bitikîne û agahiyên karta malbata xwe binivîse!'", "📱 'TƏBRİKLƏR! Elm yarışmasında PULSUZ PLANŞET qazandın! 10 dəqiqə ərzində bit.ly/pulsuz-planset linkinə klik et və ailənin kart məlumatlarını yaz!'", "📱 'GUTLAÝARYS! Ylym bäsleşiginde MUGT PLANŞET gazandyň! 10 minudyň içinde bit.ly/mugt-planset salgysyna bas we maşgalaňyň kart maglumatlaryny gir!'"],
        opts: [{ key: "optTrusted" }, { key: "optSuspicious", ok: true }],
        why: ["Şüpheli! Acele ettirme ('10 dakika'), 'ücretsiz' ödül, kısaltılmış bilinmeyen link ve kart bilgisi istemek dolandırıcılık işaretleridir. Tıklama; bir yetişkine göster ve sil.", "Suspicious! Rushing you ('10 minutes'), a 'free' prize, an unknown shortened link and asking for card details are signs of a scam. Don't click; show an adult and delete it.", "مشبوه! الاستعجال («10 دقائق»)، والجائزة «المجانية»، والرابط المختصر المجهول، وطلب بيانات البطاقة كلها علامات احتيال. لا تضغط؛ أخبر شخصًا بالغًا واحذف الرسالة.", "Gumanbar! Lezandin ('10 deqe'), xelata 'belaş', girêdana kurtkirî ya nenas û xwestina agahiyên kartê nîşanên xapandinê ne. Netikîne; nîşanî mezinekî bide û jê bibe.", "Şübhəli! Tələsdirmək ('10 dəqiqə'), 'pulsuz' hədiyyə, naməlum qısaldılmış link və kart məlumatı istəmək fırıldaqçılıq əlamətləridir. Klik etmə; böyüyə göstər və sil.", "Şübheli! Howlukdyrmak ('10 minut'), 'mugt' sowgat, näbelli gysgaldylan salgy we kart maglumatyny soramak galplygyň alamatlarydyr. Basma; ulula görkez we poz."] },
      { id: "nw2", type: "single",
        q: ["📰 'Bilim insanları kanıtladı: Günde 1 limon yiyen HERKES HİÇ hastalanmıyor!' (kaynak yok, yazar yok)", "📰 'Scientists PROVED it: EVERYONE who eats 1 lemon a day NEVER gets sick!' (no source, no author)", "📰 «أثبت العلماء: كل من يأكل ليمونة يوميًا لا يمرض أبدًا!» (بلا مصدر وبلا كاتب)", "📰 'Zanyaran îspat kir: HER KESÊ ku rojê 1 lîmonê dixwe QET nexweş nabe!' (çavkanî tune, nivîskar tune)", "📰 'Alimlər sübut etdi: Gündə 1 limon yeyən HƏR KƏS HEÇ VAXT xəstələnmir!' (mənbə yox, müəllif yox)", "📰 'Alymlar subut etdi: Günde 1 limon iýýän HERKIM HIÇ HAÇAN kesel bolmaýar!' (çeşme ýok, awtor ýok)"],
        opts: [{ key: "optTrusted" }, { key: "optSuspicious", ok: true }],
        why: ["Abartılı! 'Herkes', 'hiç' gibi kesin kelimeler; kaynak, yazar ve araştırma adı olmaması şüphe işaretidir. Limon sağlıklıdır ama hiçbir yiyecek tüm hastalıkları önlemez.", "Exaggerated! Absolute words like 'everyone' and 'never', and no source, author or study name, are warning signs. Lemons are healthy, but no food prevents every illness.", "مبالغ فيه! الكلمات المطلقة مثل «كل» و«أبدًا»، وغياب المصدر والكاتب واسم الدراسة علامات تحذير. الليمون صحي، لكن لا يوجد طعام يمنع كل الأمراض.", "Zêdegotin e! Peyvên teqez ên wek 'her kes' û 'qet', û tunebûna çavkanî, nivîskar û navê lêkolînê nîşanên gumanê ne. Lîmon bi tendirustî ye, lê tu xwarin hemû nexweşiyan asteng nake.", "Şişirdilib! 'Hər kəs', 'heç vaxt' kimi qəti sözlər, mənbə, müəllif və tədqiqat adının olmaması şübhə əlamətidir. Limon faydalıdır, amma heç bir qida bütün xəstəliklərin qarşısını almır.", "Ulaldylan! 'Herkim', 'hiç haçan' ýaly kesgitli sözler, çeşmäniň, awtoryň we barlagyň adynyň ýoklugy şübhe alamatydyr. Limon peýdaly, ýöne hiç bir iýmit ähli keselleriň öňüni almaýar."] }
    ] },
  { id: "src", icon: "🔎",
    title: ["3 · Kaynak Kontrolü", "3 · Source Check", "3 · التحقق من المصدر", "3 · Kontrola Çavkaniyê", "3 · Mənbə Yoxlaması", "3 · Çeşme Barlagy"],
    story: ["🔎 Bir web sitesinde şu iddiayı gördün: 'Mor lahana suyu asitle karışınca pembe-kırmızıya döner.'", "🔎 You saw this claim on a website: 'Red-cabbage juice turns pink-red when mixed with an acid.'", "🔎 رأيت هذا الادعاء على موقع إلكتروني: «يتحول عصير الملفوف الأحمر إلى الوردي-الأحمر عند خلطه بحمض.»", "🔎 Te ev îdîa li malperekê dît: 'Ava kelemê sor dema bi asîdê re tevlî dibe pembe-sor dibe.'", "🔎 Bir veb saytda bu iddianı gördün: 'Qırmızı kələm suyu turşu ilə qarışanda çəhrayı-qırmızıya çevrilir.'", "🔎 Bir web sahypada şu tassyklamany gördüň: 'Gyzyl kelem suwy kislota bilen garyşanda gülgüne-gyzyla öwrülýär.'"],
    qs: [
      { id: "src1", type: "multi",
        q: ["Bu iddiayı kontrol etmek için hangi adımlar doğrudur?", "Which steps are right for checking this claim?", "ما الخطوات الصحيحة للتحقق من هذا الادعاء؟", "Ji bo kontrolkirina vê îdîayê kîjan gav rast in?", "Bu iddianı yoxlamaq üçün hansı addımlar düzgündür?", "Bu tassyklamany barlamak üçin haýsy ädimler dogry?"],
        opts: [
          { t: ["Yazarın kim olduğuna ve uzmanlığına bak", "Check who the author is and their expertise", "تحقّق من هوية الكاتب وخبرته", "Binêre ka nivîskar kî ye û pisporiya wî/wê çi ye", "Müəllifin kim olduğuna və ixtisasına bax", "Awtoryň kimdigine we hünärine seret"], ok: true },
          { t: ["Yayın tarihine bak", "Check the publication date", "تحقّق من تاريخ النشر", "Li dîroka weşanê binêre", "Dərc tarixinə bax", "Çap edilen senesine seret"], ok: true },
          { t: ["Ders kitabı, üniversite veya bilim kurumu gibi güvenilir bir kaynakla karşılaştır", "Compare with a reliable source such as a textbook, university or science institution", "قارن بمصدر موثوق مثل الكتاب المدرسي أو جامعة أو مؤسسة علمية", "Bi çavkaniyeke pêbawer wek pirtûka dersê, zanîngeh an saziyeke zanistî re berhev bike", "Dərslik, universitet və ya elmi qurum kimi etibarlı mənbə ilə müqayisə et", "Okuw kitaby, uniwersitet ýa-da ylmy edara ýaly ygtybarly çeşme bilen deňeşdir"], ok: true },
          { t: ["Çok beğeni aldıysa doğrudur diye kabul et", "Accept it as true if it has lots of likes", "اقبله صحيحًا إذا حصل على إعجابات كثيرة", "Heke gelek ecibandin girtibe, wek rast qebûl bike", "Çox bəyənmə alıbsa, doğrudur deyə qəbul et", "Köp halanan bolsa, dogry diýip kabul et"] },
          { t: ["Mümkünse güvenli bir deneyle kendin test et", "If possible, test it yourself with a safe experiment", "إن أمكن، اختبره بنفسك بتجربة آمنة", "Heke gengaz be, bi ceribandineke ewle bi xwe test bike", "Mümkünsə, təhlükəsiz təcrübə ilə özün yoxla", "Mümkin bolsa, howpsuz tejribe bilen özüň synag et"], ok: true }],
        why: ["Beğeni sayısı doğruluğu göstermez. Yazar, tarih, güvenilir kaynak ve deney: bilim insanlarının kullandığı kontrol adımları bunlardır. Bu iddia doğru — Kimya labında deneyebilirsin!", "The number of likes doesn't prove truth. Author, date, reliable source and experiment: these are the checks scientists use. This claim is true — try it in the chemistry lab!", "عدد الإعجابات لا يثبت الصحة. الكاتب والتاريخ والمصدر الموثوق والتجربة: هذه خطوات التحقق التي يستخدمها العلماء. هذا الادعاء صحيح — جرّبه في مختبر الكيمياء!", "Hejmara ecibandinan rastiyê nîşan nade. Nivîskar, dîrok, çavkaniya pêbawer û ceribandin: ev gavên kontrolê ne ku zanyar bi kar tînin. Ev îdîa rast e — di labora kîmyayê de biceribîne!", "Bəyənmə sayı doğruluğu göstərmir. Müəllif, tarix, etibarlı mənbə və təcrübə: alimlərin istifadə etdiyi yoxlama addımları bunlardır. Bu iddia doğrudur — Kimya laboratoriyasında sına!", "Halanmalaryň sany dogrulygy görkezmeýär. Awtor, sene, ygtybarly çeşme we tejribe: alymlaryň ulanýan barlag ädimleri şulardyr. Bu tassyklama dogry — Himiýa barlaghanasynda synap gör!"] }
    ] }
];
export var bugUI = {};

/* =====================================================================
   HATA AVI & DİJİTAL GÜVENLİK — 3 mini senaryo
   ===================================================================== */

   // soru id → { sel: [seçilen indeksler], res: "right" | "wrong", fresh: ilk doğru mu }
export function optText(o) { return o.key ? t(o.key) : L(o.t); }
export function findQ(id) { for (var i = 0; i < BUGS.length; i++) for (var j = 0; j < BUGS[i].qs.length; j++) if (BUGS[i].qs[j].id === id) return BUGS[i].qs[j]; return null; }
export function qHTML(q) {
  var u = bugUI[q.id] || { sel: [] }, answered = !!u.res;
  var h = '<div class="q"><div class="q-text">' + esc(L(q.q)) + (q.type === "multi" ? ' <span class="muted" style="font-weight:600">' + esc(t("multiHint")) + "</span>" : "") + "</div>";
  q.opts.forEach(function (o, i) {
    var sel = u.sel.indexOf(i) >= 0, cls = "opt", mark;
    if (answered) { if (o.ok) cls += " right"; else if (sel) cls += " wrong"; mark = o.ok ? "✓" : (sel ? "✗" : "•"); }
    else { if (sel) cls += " sel"; mark = q.type === "multi" ? (sel ? "☑" : "☐") : "○"; }
    h += '<button class="' + cls + '" type="button" data-q="' + q.id + '" data-i="' + i + '"' + (answered ? " disabled" : "") + '><span aria-hidden="true">' + mark + "</span> " + esc(optText(o)) + "</button>";
  });
  if (q.type === "multi" && !answered) h += '<button class="btn small pri" type="button" data-qcheck="' + q.id + '" style="justify-self:start">🔍 ' + esc(t("btnCheck")) + "</button>";
  if (answered) h += '<div class="fb ' + u.res + '"><b>' + esc(u.res === "right" ? (u.fresh ? t("fbRight") : t("fbRightAgain")) : t("fbWrong")) + "</b><p>" + esc(L(q.why)) + "</p></div>";
  return h + "</div>";
}
export function renderBugs() {
  $("#detScore").textContent = P().det.score;
  $("#bugsGrid").innerHTML = BUGS.map(function (sc) {
    var allRight = sc.qs.every(function (q) { return bugUI[q.id] && bugUI[q.id].res === "right"; });
    return '<article class="card"><h3>' + sc.icon + " " + esc(L(sc.title)) + '</h3><div class="bubble">' + esc(L(sc.story)) + "</div>" +
      sc.qs.map(qHTML).join("") +
      '<div class="btn-row" style="margin-top:14px">' + (allRight ? '<span class="pill ok">' + esc(t("scDone")) + "</span>" : "") +
      '<button class="btn small ghost" type="button" data-bretry="' + sc.id + '">↺ ' + esc(t("btnRetry")) + "</button></div></article>";
  }).join("");
}
export function answerQ(q) {
  var u = bugUI[q.id], p = P();
  var correct = q.opts.every(function (o, i) { return !!o.ok === (u.sel.indexOf(i) >= 0); });
  u.res = correct ? "right" : "wrong"; u.fresh = false;
  if (!correct) { p.det.wrong = p.det.wrong || {}; p.det.wrong[q.id] = (p.det.wrong[q.id] || 0) + 1; saveStudents(); }
  logAct("bugs");
  if (correct && !p.det.done[q.id]) {          // puan yalnızca ilk doğru cevapta
    p.det.done[q.id] = true; p.det.score += 10; u.fresh = true; saveStudents(); addXP(10);
    var all = BUGS.every(function (sc) { return sc.qs.every(function (x) { return p.det.done[x.id]; }); });
    if (all && !p.badges.det) {
      p.badges.det = true; saveStudents(); confetti();
      toast("<b>" + esc(t("badgeEarned", { b: t("badge_det") })) + "</b>", "ok", { icon: "🕵️", ms: 7000 });
    }
  }
  renderBugs();
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_22() {
$("#bugsGrid").addEventListener("click", function (e) {
  var b = e.target.closest("[data-q]");
  if (b) {
    var q = findQ(b.getAttribute("data-q")), i = +b.getAttribute("data-i"), u = bugUI[q.id] || { sel: [] };
    if (u.res) return;
    bugUI[q.id] = u;
    if (q.type === "single") { u.sel = [i]; answerQ(q); }
    else { var k = u.sel.indexOf(i); if (k >= 0) u.sel.splice(k, 1); else u.sel.push(i); renderBugs(); }
    return;
  }
  var c = e.target.closest("[data-qcheck]");
  if (c) { var qq = findQ(c.getAttribute("data-qcheck")); if (bugUI[qq.id] && bugUI[qq.id].sel.length) answerQ(qq); return; }
  var r = e.target.closest("[data-bretry]");
  if (r) { BUGS.forEach(function (sc) { if (sc.id === r.getAttribute("data-bretry")) sc.qs.forEach(function (q) { delete bugUI[q.id]; }); }); renderBugs(); }
});
}

/* Panel işaretlemesi: app.js, #panel-bugs kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="bugsTitle"></h1><p data-i18n="bugsIntro"></p></div>
    <div class="btn-row">
      <div class="score-card"><span aria-hidden="true">🕵️</span><span data-i18n="detScore"></span><b id="detScore">0</b></div>
      <button class="btn small" type="button" data-speak="bugs">🔊 <span data-i18n="btnRead"></span></button>
    </div>
  </div>
  <div class="bugs-grid" id="bugsGrid"></div>
`;
