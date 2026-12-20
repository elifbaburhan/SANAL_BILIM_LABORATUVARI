/* Üst bar araması: "Ders, ünite, deney veya soru ara..." (#topSearch)
   - Üniteler: Akıllı Asistan'ın çevrimdışı skorlu araması (aiSearch) — internet gerekmez
   - Deneyler: deney adı + amaç cümlesi (LAB_SIMS)
   - Son satır: "Asistana sor" → soru Akıllı Asistan'a gider
   Rol izolasyonu: yalnızca rolün açabildiği sekmelere (isAllowed) götürür; öğrenci/misafir dışında kutu gizlidir. */
import { L, LANGS, I18N_HOOKS, t, translations } from "../core/i18n.js";
import { isAllowed, showTab, SUBICON } from "../core/router.js";
import { $, $$, esc } from "../core/utils.js";
import { gradeFull } from "../app.js";
import { aiAsk, aiBest, aiOpen, aiSearch, aiTokens } from "./assistant.js";
import { LAB_SIMS, UNIT_BY_ID, gradeId, labSim } from "./curriculum.js";
import { openLabById } from "./lab-links.js";
import { LAB_BRANCH, aimKey, labTitle } from "./lab-list.js";
import { P } from "./profiles.js";
import { SUBJ_ICON } from "./student-home.js";

/* Yeni metinler: [TR, EN, AR, KU, AZ, TK] — arama, İlerlemem ve ünite detay kartı */
export var NEWK9 = {
  searchPh: ["Ders, ünite, deney veya soru ara...", "Search lessons, units, experiments or questions...", "ابحث عن درس أو وحدة أو تجربة أو سؤال...", "Li ders, yeke, ceribandin an pirsê bigere...", "Dərs, bölmə, təcrübə və ya sual axtar...", "Sapak, bölüm, tejribe ýa-da sorag gözle..."],
  searchUnits: ["Üniteler", "Units", "الوحدات", "Yeke", "Bölmələr", "Bölümler"],
  searchLabs: ["Deneyler", "Experiments", "التجارب", "Ceribandin", "Təcrübələr", "Tejribeler"],
  searchAsk: ["Asistana sor: “{q}”", "Ask the assistant: “{q}”", "اسأل المساعد: «{q}»", "Ji alîkar bipirse: “{q}”", "Köməkçidən soruş: “{q}”", "Kömekçiden sora: “{q}”"],
  searchNone: ["Eşleşen ünite veya deney yok.", "No matching unit or experiment.", "لا توجد وحدة أو تجربة مطابقة.", "Yeke an ceribandineke lihevhatî tune.", "Uyğun bölmə və ya təcrübə yoxdur.", "Gabat gelýän bölüm ýa-da tejribe ýok."],
  searchCount: ["{n} sonuç", "{n} results", "{n} نتائج", "{n} encam", "{n} nəticə", "{n} netije"],
  subjLevels: ["Derslere Göre Seviyem", "My Level by Subject", "مستواي حسب المادة", "Asta min li gorî dersan", "Fənlər üzrə səviyyəm", "Sapaklar boýunça derejäm"],
  myLabs: ["Deneylerim", "My Experiments", "تجاربي", "Ceribandinên min", "Təcrübələrim", "Tejribelerim"],
  overallProg: ["Genel ilerleme", "Overall progress", "التقدم العام", "Pêşveçûna giştî", "Ümumi irəliləyiş", "Umumy öňegidiş"],
  overallSub: ["{u}/{un} ünite anlaşıldı · {l}/{ln} deney tamamlandı", "{u}/{un} units understood · {l}/{ln} experiments completed", "فُهمت {u}/{un} وحدة · اكتملت {l}/{ln} تجربة", "{u}/{un} yeke hatin fêmkirin · {l}/{ln} ceribandin temam bûn", "{u}/{un} bölmə anlaşıldı · {l}/{ln} təcrübə tamamlandı", "{u}/{un} bölüm düşünildi · {l}/{ln} tejribe tamamlandy"],
  subjUnits: ["{ok}/{n} ünite anlaşıldı", "{ok}/{n} units understood", "فُهمت {ok}/{n} وحدة", "{ok}/{n} yeke hatin fêmkirin", "{ok}/{n} bölmə anlaşıldı", "{ok}/{n} bölüm düşünildi"],
  labWaiting: ["Deney bekliyor", "Experiment waiting", "تجربة بانتظارك", "Ceribandin li bendê ye", "Təcrübə gözləyir", "Tejribe garaşýar"],
  colSource: ["Çalışma Kaynağı", "Study Resource", "مصدر الدراسة", "Çavkaniya xwendinê", "Dərs mənbəyi", "Okuw çeşmesi"],
  colLab: ["Laboratuvar", "Laboratory", "المختبر", "Laboratuvar", "Laboratoriya", "Barlaghana"],
  colStatus: ["Durumum", "My Status", "حالتي", "Rewşa min", "Vəziyyətim", "Ýagdaýym"],
  homeLabsSub: ["{g} müfredatındaki {n} deney — birini seç ve hemen başla.", "{n} experiments from the {g} curriculum — pick one and start.", "{n} تجارب من منهج {g} — اختر واحدة وابدأ.", "{n} ceribandin ji mufredata {g} — yekê hilbijêre û dest pê bike.", "{g} proqramından {n} təcrübə — birini seç və başla.", "{g} maksatnamasyndan {n} tejribe — birini saýla we başla."],
  seeAllLabs: ["Tüm deneyler", "All experiments", "كل التجارب", "Hemû ceribandin", "Bütün təcrübələr", "Ähli tejribeler"],
  navCourses: ["Derslerim", "My Courses", "دروسي", "Dersên min", "Dərslərim", "Sapaklarym"],
  navBridge: ["Soru-Köprü", "Q-Bridge", "جسر الأسئلة", "Pira Pirsan", "Sual-Körpü", "Sorag-Köpri"],
  navProgress: ["İlerlemem", "My Progress", "تقدّمي", "Pêşketina min", "İrəliləyişim", "Ösüşim"],
  coursesHint: ["Derse dokun, üniteleri açılsın.", "Tap a course to open its units.", "اضغط على الدرس لتظهر وحداته.", "Li dersê bitikîne, yekîneyên wê vebin.", "Dərsə toxun, bölmələri açılsın.", "Sapaga basyň, bölümleri açylsyn."],
  courseMeta: ["Seviye {l} · %{p} · {ok}/{n} ünite", "Level {l} · {p}% · {ok}/{n} units", "المستوى {l} · {p}% · {ok}/{n} وحدات", "Asta {l} · %{p} · {ok}/{n} yeke", "Səviyyə {l} · %{p} · {ok}/{n} bölmə", "Dereje {l} · %{p} · {ok}/{n} bölüm"],
  subjMeta: ["Seviye {l} · {ok}/{n} ünite", "Level {l} · {ok}/{n} units", "المستوى {l} · {ok}/{n} وحدات", "Asta {l} · {ok}/{n} yeke", "Səviyyə {l} · {ok}/{n} bölmə", "Dereje {l} · {ok}/{n} bölüm"],
  codeLbl: ["Kod", "Code", "الرمز", "Kod", "Kod", "Kod"],
  mfOnly: ["Branşın: {b}", "Your subjects: {b}", "تخصصك: {b}", "Branşa te: {b}", "Sahən: {b}", "Ugruňyz: {b}"],
  mfAll: ["Tüm branşlar", "All subjects", "كل التخصصات", "Hemû branş", "Bütün sahələr", "Ähli ugurlar"],
  mfShowAll: ["Tümünü göster ({n})", "Show all ({n})", "عرض الكل ({n})", "Hemûyan nîşan bide ({n})", "Hamısını göstər ({n})", "Hemmesini görkez ({n})"],
  mfShowMine: ["Yalnızca branşım", "Only my subjects", "تخصصي فقط", "Tenê branşa min", "Yalnız sahəm", "Diňe öz ugrum"],
  mfEmpty: ["Şu an seçtiğiniz branşta bekleyen soru yok.", "No questions are waiting in your subjects right now.", "لا توجد أسئلة بانتظار الإجابة في تخصصك الآن.", "Niha di branşa we de pirsek li bendê tune.", "Hazırda seçdiyiniz sahədə gözləyən sual yoxdur.", "Häzir saýlan ugruňyzda garaşýan sorag ýok."],
  mfEmptyHint: ["Diğer branşlarda {n} açık soru var.", "{n} open question(s) in other subjects.", "يوجد {n} سؤال مفتوح في تخصصات أخرى.", "Di branşên din de {n} pirsên vekirî hene.", "Digər sahələrdə {n} açıq sual var.", "Beýleki ugurlarda {n} açyk sorag bar."],
  mBrEdit: ["Branşlarımı düzenle", "Edit my subjects", "تعديل تخصصاتي", "Branşên min biguherîne", "Sahələrimi redaktə et", "Ugurlarymy üýtget"],
  mBrHint: ["Gelen sorular ve “Havuzdan Soru Çek” yalnızca bu branşlardan gelir.", "Incoming questions and “Pull a question” only use these subjects.", "الأسئلة الواردة و«اسحب سؤالًا» تأتي من هذه التخصصات فقط.", "Pirsên tên û “Pirsekê bikişîne” tenê ji van branşan tên.", "Gələn suallar və “Sual çək” yalnız bu sahələrdən gəlir.", "Gelýän soraglar we “Sorag çek” diňe şu ugurlardan gelýär."],
  mBrSave: ["Branşları kaydet", "Save subjects", "حفظ التخصصات", "Branşan tomar bike", "Sahələri yadda saxla", "Ugurlary ýatda sakla"],
  mBrSaved: ["Branşların güncellendi.", "Your subjects were updated.", "تم تحديث تخصصاتك.", "Branşên te hatin nûkirin.", "Sahələrin yeniləndi.", "Ugurlaryňyz täzelendi."],
  uNoSrc: ["Bu ünite için bağlantı yok; özeti yazdırabilirsin.", "No link for this unit; you can print the summary.", "لا يوجد رابط لهذه الوحدة؛ يمكنك طباعة الملخص.", "Ji bo vê yekeyê girêdan tune; tu dikarî kurteyê çap bikî.", "Bu bölmə üçün keçid yoxdur; xülasəni çap edə bilərsən.", "Bu bölüm üçin baglanyşyk ýok; gysgaça mazmuny çap edip bilersiň."]
};

var MAX_UNITS = 6, MAX_LABS = 3;
var lastQ = "", timer = null;

/* Deney araması: deney adı (2×) + amaç cümlesi (1×); rolün açamadığı deneyler listelenmez */
export function searchLabs(q) {
  var toks = aiTokens(q); if (!toks.length) return [];
  return Object.keys(LAB_SIMS).map(function (id) {
    var tw = aiTokens(labTitle(id)), aw = aiTokens(t(aimKey(id))), sc = 0;
    toks.forEach(function (tk) { sc += 2 * aiBest(tk, tw) + aiBest(tk, aw); });
    return { id: id, score: sc };
  }).filter(function (r) { return r.score >= Math.max(1.4, toks.length * 0.9) && isAllowed(labSim(r.id).tab); })
    .sort(function (a, b) { return b.score - a.score; }).slice(0, MAX_LABS);
}
export function searchUnits(q) {
  if (!isAllowed("lib") && !isAllowed("home")) return [];
  return aiSearch(q).map(function (r) { return UNIT_BY_ID[r.u.id]; }).filter(Boolean).slice(0, MAX_UNITS);
}

function pop() { return $("#topSearchPop"); }
function items() { return $$(".sr-item", pop()); }
export function closeSearch() {
  var p = pop(); if (!p) return;
  p.hidden = true; $("#topSearch").setAttribute("aria-expanded", "false"); $("#topSearch").removeAttribute("aria-activedescendant");
}
export function renderSearch() {
  var inp = $("#topSearch"), p = pop(); if (!inp || !p) return;
  var q = inp.value.trim(); lastQ = q;
  if (q.length < 2) { closeSearch(); return; }
  var units = searchUnits(q), labs = searchLabs(q), myG = gradeId(P().grade), n = 0, h = "";
  if (units.length) h += '<div class="sr-group" role="presentation">' + esc(t("searchUnits")) + "</div>" + units.map(function (u) {
    return '<button class="sr-item" type="button" role="option" id="sr' + (n++) + '" data-sr="unit" data-id="' + esc(u.id) + '"><span class="sr-ic" aria-hidden="true">' + SUBJ_ICON[u.subj] + '</span><span class="sr-t">' + esc(L(u.t)) +
      '<small>' + esc(t("subj_" + u.subj)) + (gradeId(u.grade) === myG ? "" : " · " + esc(gradeFull(u.grade))) + "</small></span></button>";
  }).join("");
  if (labs.length) h += '<div class="sr-group" role="presentation">' + esc(t("searchLabs")) + "</div>" + labs.map(function (r) {
    var br = LAB_BRANCH[labSim(r.id).tab] || "phys";
    return '<button class="sr-item" type="button" role="option" id="sr' + (n++) + '" data-sr="lab" data-id="' + esc(r.id) + '"><span class="sr-ic" aria-hidden="true">' + SUBICON[br] + '</span><span class="sr-t">' + esc(labTitle(r.id)) +
      "<small>" + esc(t(aimKey(r.id))) + "</small></span></button>";
  }).join("");
  if (!units.length && !labs.length) h += '<p class="sr-none">' + esc(t("searchNone")) + "</p>";
  h += '<button class="sr-item sr-ask" type="button" role="option" id="sr' + (n++) + '" data-sr="ask"><span class="sr-ic" aria-hidden="true">✨</span><span class="sr-t">' + esc(t("searchAsk", { q: q })) + "</span></button>";
  h += '<span class="sr" role="status" aria-live="polite">' + esc(t("searchCount", { n: units.length + labs.length })) + "</span>";
  p.innerHTML = h; p.hidden = false; inp.setAttribute("aria-expanded", "true");
}
/* Seçilen sonuca git */
export function pickResult(b) {
  var kind = b.getAttribute("data-sr"), id = b.getAttribute("data-id"), q = lastQ;
  closeSearch(); $("#topSearch").value = "";
  if (kind === "lab") { openLabById(id, null); return; }
  if (kind === "unit") {
    var u = UNIT_BY_ID[id];
    if (u && gradeId(u.grade) === gradeId(P().grade) && isAllowed("lib")) {   // kendi sınıfı: Konu Çalışma'daki ünite kartına git
      showTab("lib");
      var card = $('#unitGrid [data-unit="' + id + '"]');
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.remove("sr-hit"); void card.offsetWidth; card.classList.add("sr-hit");
        var f = card.querySelector("button"); if (f) f.focus({ preventScroll: true });
      }
      return;
    }
    q = u ? L(u.t) : q;                                       // başka sınıfın ünitesi: sınıfı değiştirmeden asistanda göster
  }
  aiOpen(true); aiAsk(q);
}
function move(d) {
  var list = items(); if (!list.length) return;
  var i = list.indexOf(document.activeElement) + d;
  if (i < 0) { $("#topSearch").focus(); $("#topSearch").removeAttribute("aria-activedescendant"); return; }
  i = Math.min(i, list.length - 1); list[i].focus(); $("#topSearch").setAttribute("aria-activedescendant", list[i].id);
}

/* Başlatma (app.js çağırır; applyI18n'den önce) */
export function init_search() {
  Object.keys(NEWK9).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK9[k][i] || NEWK9[k][0]; }); });
  var inp = $("#topSearch"); if (!inp) return;
  var p = document.createElement("div");
  p.id = "topSearchPop"; p.className = "search-pop"; p.setAttribute("role", "listbox"); p.hidden = true;
  inp.parentNode.appendChild(p);
  p.setAttribute("aria-label", t("searchPh"));
  inp.setAttribute("role", "combobox"); inp.setAttribute("aria-autocomplete", "list");
  inp.setAttribute("aria-controls", "topSearchPop"); inp.setAttribute("aria-expanded", "false");
  inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(renderSearch, 120); });
  inp.addEventListener("focus", function () { if (inp.value.trim().length >= 2) renderSearch(); });
  inp.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); if (p.hidden) renderSearch(); move(1); }
    else if (e.key === "Escape") { closeSearch(); }
    else if (e.key === "Enter") { e.preventDefault(); clearTimeout(timer); renderSearch(); var first = items()[0]; if (first) pickResult(first); }
  });
  p.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Escape") { closeSearch(); inp.focus(); }
  });
  p.addEventListener("click", function (e) { var b = e.target.closest(".sr-item"); if (b) pickResult(b); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".top-search")) closeSearch(); });
  I18N_HOOKS.push(function () { p.setAttribute("aria-label", t("searchPh")); if (!p.hidden) renderSearch(); });
}
