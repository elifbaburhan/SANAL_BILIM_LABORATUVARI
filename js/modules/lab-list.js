/* Deney Listesi: sınıf seçici (#labGradeSelect, değerler = mufredat.json "grades" anahtarları)
   ve seçili sınıfın müfredatındaki ünitelere bağlı interaktif laboratuvarlar */
import {MODELS} from "./models.js";
import { ST } from "../core/state.js";
import { gradeFull } from "../app.js";
import { I18N_HOOKS, L, LANGS, t, translations } from "../core/i18n.js";
import { SUBICON, SUBKEY, renderBack } from "../core/router.js";
import { $, esc } from "../core/utils.js";
import { CURR, GRADE_IDS, gradeId, labSim } from "./curriculum.js";
import { P } from "./profiles.js";
import { SUBJ_ICON } from "./student-home.js";

export var NEWK8 = {
  subLabs: ["Deney Listesi", "Experiment List", "قائمة التجارب", "Lîsteya Ceribandinan", "Təcrübə siyahısı", "Tejribe sanawy"],
  labsTitle: ["Deney Laboratuvarı", "Experiment Laboratory", "مختبر التجارب", "Laboratuvara Ceribandinê", "Təcrübə Laboratoriyası", "Tejribe Barlaghanasy"],
  labsIntro: ["Sınıfını seç: o sınıfın müfredatındaki ünitelere bağlı interaktif laboratuvarlar listelenir. Bir deneyi açınca üstteki ← Geri düğmesiyle bu listeye dönersin.",
    "Choose your grade: interactive labs linked to that grade's curriculum units are listed. After opening an experiment, use the ← Back button at the top to return here.",
    "اختر صفّك: تُعرض المختبرات التفاعلية المرتبطة بوحدات منهج ذلك الصف. بعد فتح تجربة، استخدم زر ← رجوع في الأعلى للعودة إلى هذه القائمة.",
    "Pola xwe hilbijêre: laboratuvarên înteraktîf ên bi yekeyên mufredata wê polê ve girêdayî têne rêzkirin. Piştî vekirina ceribandinê, bi bişkoka ← Paş a jorîn vegere vê lîsteyê.",
    "Sinfini seç: həmin sinfin proqramındakı bölmələrə bağlı interaktiv laboratoriyalar göstərilir. Təcrübəni açandan sonra yuxarıdakı ← Geri düyməsi ilə bu siyahıya qayıdırsan.",
    "Synpyňy saýla: şol synpyň okuw maksatnamasyndaky bölümlere bagly interaktiw barlaghanalar görkezilýär. Tejribäni açandan soň ýokardaky ← Yza düwmesi bilen bu sanawa dolanarsyň."],
  labGradeLbl: ["Sınıf", "Grade", "الصف", "Pol", "Sinif", "Synp"],
  labsCount: ["{n} deney", "{n} experiments", "{n} تجارب", "{n} ceribandin", "{n} təcrübə", "{n} tejribe"],
  labsEmpty: ["Bu sınıfın müfredatında henüz interaktif deney yok. Başka bir sınıf seçebilir ya da aşağıdaki laboratuvarlardan birini açabilirsin.",
    "There is no interactive experiment in this grade's curriculum yet. Choose another grade or open one of the labs below.",
    "لا توجد تجربة تفاعلية في منهج هذا الصف بعد. اختر صفًا آخر أو افتح أحد المختبرات أدناه.",
    "Di mufredata vê polê de hîn ceribandineke înteraktîf tune. Poleke din hilbijêre an yek ji laboratuvarên li jêr veke.",
    "Bu sinfin proqramında hələ interaktiv təcrübə yoxdur. Başqa sinif seç və ya aşağıdakı laboratoriyalardan birini aç.",
    "Bu synpyň maksatnamasynda entek interaktiw tejribe ýok. Başga synp saýla ýa-da aşakdaky barlaghanalaryň birini aç."],
  btnOpenLab: ["Deneyi Aç", "Open experiment", "افتح التجربة", "Ceribandinê veke", "Təcrübəni aç", "Tejribäni aç"],
  btnBack: ["Geri", "Back", "رجوع", "Paş", "Geri", "Yza"],
  btnBackLabs: ["Geri (Deney Listesine Dön)", "Back (to the experiment list)", "رجوع (إلى قائمة التجارب)", "Paş (vegere lîsteya ceribandinan)", "Geri (təcrübə siyahısına qayıt)", "Yza (tejribe sanawyna dolan)"],
  btnStartLab: ["Deneyi Başlat", "Start the experiment", "ابدأ التجربة", "Ceribandinê dest pê bike", "Təcrübəyə başla", "Tejribä başla"],
  labsForGrade: ["Bu sınıfta yapılabilen deneyler", "Experiments you can do in this grade", "التجارب التي يمكن إجراؤها في هذا الصف", "Ceribandinên ku di vê polê de dikarin bên kirin", "Bu sinifdə edilə bilən təcrübələr", "Bu synpda edip bolýan tejribeler"],
  labStStart: ["Başla", "Start", "ابدأ", "Dest pê bike", "Başla", "Başla"],
  labStDone: ["Tamamlandı", "Completed", "مكتملة", "Temam bû", "Tamamlandı", "Tamamlandy"],
  aim_ohm_circuit: ["Gerilim ve direnci değiştirip akımın nasıl değiştiğini Ohm yasasıyla keşfet.", "Change voltage and resistance to discover how current changes with Ohm's law.", "غيّر الجهد والمقاومة لتكتشف كيف يتغير التيار وفق قانون أوم.", "Voltaj û berxwedanê biguherîne û bi qanûna Ohm keşf bike ka herik çawa diguhere.", "Gərginliyi və müqaviməti dəyişərək cərəyanın Om qanunu ilə necə dəyişdiyini kəşf et.", "Naprýaženiýäni we garşylygy üýtgedip, Om kanuny bilen tok güýjüniň nähili üýtgeýändigini aç."],
  aim_ph_indicator: ["Maddeleri karıştırıp indikatör rengine bakarak asit mi baz mı olduklarını bul.", "Mix substances and use the indicator colour to find out whether they are acids or bases.", "اخلط المواد وانظر إلى لون الكاشف لتعرف هل هي أحماض أم قواعد.", "Maddeyan tevlihev bike û bi rengê îndîkatorê bibîne ka asît in an baz in.", "Maddələri qarışdır və indikatorun rənginə baxaraq turşu və ya əsas olduqlarını tap.", "Maddalary garyşdyryp, indikatoryň reňkine görä olaryň kislotamy ýa-da esasmy bolandygyny tap."],
  aim_microscope_cell: ["Sanal mikroskopla hücreyi büyütüp temel kısımlarını tanı.", "Magnify a cell with the virtual microscope and identify its main parts.", "كبّر الخلية بالمجهر الافتراضي وتعرّف على أجزائها الرئيسة.", "Bi mîkroskopa virtual şaneyê mezin bike û beşên wê yên sereke nas bike.", "Virtual mikroskopla hüceyrəni böyüt və əsas hissələrini tanı.", "Wirtual mikroskop bilen öýjügi ulaldyp, onuň esasy böleklerini tanat."],
  aim_math_parabola: ["Katsayıları değiştirip doğrunun ve parabolün grafiğinin nasıl değiştiğini gör.", "Change the coefficients and see how the line and parabola graphs change.", "غيّر المعاملات وشاهد كيف يتغير الرسم البياني للمستقيم والقطع المكافئ.", "Hevrêjeyan biguherîne û bibîne ka grafîka xet û parabolê çawa diguhere.", "Əmsalları dəyiş və düz xəttin və parabolanın qrafikinin necə dəyişdiyini gör.", "Koeffisiýentleri üýtgedip, göni çyzygyň we parabolanyň grafiginiň nähili üýtgeýändigini gör."],
  aim_math_derivative: ["Eğri üzerinde bir nokta seçip teğet doğrunun eğimiyle türevi keşfet.", "Pick a point on a curve and discover the derivative as the slope of the tangent.", "اختر نقطة على المنحنى واكتشف المشتقة بوصفها ميل المماس.", "Li ser xêzikê xalek hilbijêre û jêderê wek xwarbûna tanjantê keşf bike.", "Əyri üzərində nöqtə seç və törəməni toxunanın meyli kimi kəşf et.", "Egriniň üstünde nokat saýlap, önümi galtaşýan çyzygyň ýapgytlygy hökmünde aç."],
  aim_math_integral: ["Dikdörtgen sayısını artırıp eğrinin altındaki alanın integrale nasıl yaklaştığını gör.", "Increase the number of rectangles and see how the area under the curve approaches the integral.", "زد عدد المستطيلات وشاهد كيف تقترب المساحة تحت المنحنى من التكامل.", "Hejmara çargoşeyan zêde bike û bibîne ka rûbera binê xêzikê çawa nêzîkî întegralê dibe.", "Düzbucaqlıların sayını artır və əyri altındakı sahənin inteqrala necə yaxınlaşdığını gör.", "Gönüburçluklaryň sanyny artdyryp, egriniň aşagyndaky meýdanyň integrala nähili ýakynlaşýandygyny gör."],
  aim_force_motion: ["Kutuya kuvvet uygulayıp kütle ve sürtünmenin hareketi nasıl etkilediğini incele.", "Push a box and examine how mass and friction affect its motion.", "طبّق قوة على صندوق وادرس كيف تؤثر الكتلة والاحتكاك في حركته.", "Hêzê li qutiyekê bike û lêkolîn bike ka girse û lihevxişandin çawa bandorê li tevgerê dikin.", "Qutuya qüvvə tətbiq et və kütlə ilə sürtünmənin hərəkətə necə təsir etdiyini araşdır.", "Gutujyga güýç ulanyp, massanyň we sürtülmäniň hereketine nähili täsir edýändigini öwren."],
  aim_solution_conc: ["Suya madde ekleyip çözünürlüğü, doymuşluğu ve derişimi ölç.", "Add a substance to water and measure solubility, saturation and concentration.", "أضف مادة إلى الماء وقِس الذوبانية والتشبع والتركيز.", "Maddeyekê li avê zêde bike û helbûnî, têrbûn û tîrbûnê bipîve.", "Suya maddə əlavə et və həll olmanı, doymanı və qatılığı ölç.", "Suwa madda goşup, ereýjiligi, doýgunlygy we dykyzlygy ölçe."],
  aim_photosynthesis: ["Işık, CO₂ ve sıcaklığı değiştirip fotosentez hızını sınırlayan etkeni bul.", "Change light, CO₂ and temperature to find the factor that limits photosynthesis.", "غيّر الضوء وثاني أكسيد الكربون ودرجة الحرارة لتجد العامل المحدِّد للتمثيل الضوئي.", "Ronahî, CO₂ û germahiyê biguherîne û faktora ku fotosentezê sînordar dike bibîne.", "İşığı, CO₂-ni və temperaturu dəyiş və fotosintezi məhdudlaşdıran amili tap.", "Ýagtylygy, CO₂-ni we temperaturany üýtgedip, fotosintezi çäklendirýän faktory tap."],
  subMentor: ["Mentör Paneli", "Mentor Desk", "لوحة المرشد", "Panela Mentor", "Mentor paneli", "Mentor paneli"],
  mentorDeskTitle: ["Gönüllü Mentör Paneli", "Volunteer Mentor Desk", "لوحة المرشد المتطوع", "Panela Mentorê Dilxwaz", "Könüllü mentor paneli", "Meýletin mentor paneli"],
  mentorDeskIntro: ["Öğrencilerin gönderdiği açık soruları buradan yanıtla: bir soru seç, çizim tahtasında çöz ve kısa açıklamanla gönder.",
    "Answer the open questions sent by students: pick a question, solve it on the drawing board and send it with a short explanation.",
    "أجب عن الأسئلة المفتوحة التي أرسلها الطلاب: اختر سؤالًا، وحلّه على لوحة الرسم، وأرسله مع شرح قصير.",
    "Pirsên vekirî yên xwendekaran li vir bersiv bide: pirsekê hilbijêre, li ser texteya xêzkirinê çareser bike û bi ravekirineke kurt bişîne.",
    "Şagirdlərin göndərdiyi açıq sualları burada cavabla: sual seç, rəsm lövhəsində həll et və qısa izahla göndər.",
    "Okuwçylaryň iberen açyk soraglaryna şu ýerde jogap ber: sorag saýla, çyzgy tagtasynda çöz we gysga düşündiriş bilen iber."]
};

var MATH_MODE_KEY = { parabola: "mModeParabola", derivative: "mModeDeriv", integral: "mModeInt" };

/* Varsayılan: giriş yapan öğrencinin sınıfı. Seçici değiştirilirse o oturum için korunur (← Geri ile kaybolmaz). */
export function labGrade() {
  var owner = ST.session || "guest";
  if (ST.labGrade && ST.labGradeFor === owner) return ST.labGrade;
  return gradeId(P().grade);
}
export function resetLabGrade() { ST.labGrade = null; }      // "Deney Laboratuvarı" sekmesi: her girişte öğrencinin kayıtlı sınıfı
export function setLabGrade(g) { ST.labGrade = gradeId(g); ST.labGradeFor = ST.session || "guest"; }
export function labTitle(labId) {
  if(MODELS[labId])return t("lab_"+labId);
  var sim = labSim(labId); if (!sim) return "";
  return t(sim.tab === "math" && MATH_MODE_KEY[sim.mode] ? MATH_MODE_KEY[sim.mode] : SUBKEY[sim.tab]);
}
/* Seçili sınıfta deneyi olan üniteler (yalnızca birebir eşleşen labId) */
export function labUnitsFor(g) {
  return (CURR[gradeId(g)] || []).filter(function (u) { return u.labId && labSim(u.labId); });
}
/* Deney kartı: yalnızca branş · ünite/deney adı · 1 cümlelik amaç · durum · büyük "Deneyi Başlat" */
export var LAB_BRANCH = { phys: "phys", force: "phys", chem: "chem", solution: "chem", bio: "bio", photo: "bio", math: "math" };
export function aimKey(labId) { return "aim_" + String(labId).replace(/-/g, "_"); }
export function labDone(unitId) { var p = P(); return !!(p.labs && p.labs[unitId]); }
/* Kartın altındaki küçük kaynak bağlantısı (MEB ↗ · ünite adı); bağlantı yoksa gösterilmez */
function srcHTML(u) {
  var x = u.x || {}, url = x.pdfUrl || x.programUrl; if (!url) return "";
  return '<a class="lab-src" href="' + esc(url) + '" target="_blank" rel="noopener">MEB ↗' + (x.unit ? " · " + esc(x.unit) : "") + "</a>";
}
export function labCardHTML(u) {
  var sim = labSim(u.labId), br = LAB_BRANCH[sim.tab] || "phys", done = labDone(u.id);
  return '<article class="lab-card br-' + br + (done ? " done" : "") + '"><div class="tags">' +
    '<span class="pill br-pill">' + SUBICON[br] + " " + esc(t("subj_" + br)) + "</span>" +
    '<span class="pill lab-status ' + (done ? "is-done" : "is-new") + '">' + (done ? "✅ " + esc(t("labStDone")) : "▶ " + esc(t("labStStart"))) + "</span></div>" +
    "<h4>" + esc(L(u.t)) + '</h4><p class="lab-aim">' + esc(t(aimKey(u.labId))) + "</p>" +
    '<button class="btn big pri lab-start" type="button" data-lab="' + esc(u.labId) + '" data-lunit="' + esc(u.id) + '" aria-label="' + esc(t("btnStartLab") + ": " + labTitle(u.labId)) + '"><span>◆ ' + esc(labTitle(u.labId)) + "</span></button>" + srcHTML(u) + "</article>";
}
export function renderLabs() {
  var box = $("#labsList"); if (!box) return;
  var g = labGrade(), sel = $("#labGradeSelect");
  sel.innerHTML = GRADE_IDS.map(function (o) { return '<option value="' + o + '"' + (o === g ? " selected" : "") + ">" + esc(gradeFull(o)) + "</option>"; }).join("");
  var units = labUnitsFor(g);
  $("#labsCount").textContent = t("labsCount", { n: units.length });
  box.innerHTML = units.length ? units.map(labCardHTML).join("") : '<p class="muted lab-empty">' + esc(t("labsEmpty")) + "</p>";
}

/* Panel işaretlemesi: app.js, #panel-labs kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="labsTitle"></h1><p data-i18n="labsIntro"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="labs">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="grade-bar">
    <h3 data-i18n="labsForGrade"></h3>
    <label class="grade-pick" for="labGradeSelect"><span data-i18n="labGradeLbl"></span><select id="labGradeSelect" name="labGradeSelect"></select></label>
    <span class="pill" id="labsCount" aria-live="polite"></span>
  </div>
  <div class="lab-cards" id="labsList" aria-live="polite"></div>
`;

/* Başlatma (app.js çağırır) */
export function init_labs() {
  Object.entries(MODELS).forEach(([k,m])=>LANGS.forEach((l,i)=>{
    translations[l]["lab_"+k]=m.names[i];
    translations[l][aimKey(k)]=[m.hint,"Change one input and compare the results.","غيّر قيمة واحدة وقارن النتائج.","Nirxekê biguherîne û encaman berawird bike.","Bir dəyəri dəyiş və nəticələri müqayisə et.","Bir bahany üýtget we netijeleri deňeşdir."][i];
  }));
  Object.keys(NEWK8).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK8[k][i] || NEWK8[k][0]; }); });
  $("#labGradeSelect").addEventListener("change", function () { setLabGrade(this.value); renderLabs(); });   // anında yeniden çiz
  I18N_HOOKS.push(renderLabs, renderBack);
}
