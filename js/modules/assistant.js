/* Hibrit Akıllı Asistan: çevrimdışı skorlu arama + isteğe bağlı API */
import { ST } from "../core/state.js";
import { gradeFull, gradeKey } from "../app.js";
import { LANGS, t, translations } from "../core/i18n.js";
import { speak, stopSpeak, tts } from "../core/tts.js";
import { toast } from "../core/ui.js";
import { $, $$, esc, store } from "../core/utils.js";
import { curData, langPick, renderCurBadge, syncCurriculum } from "./curriculum.js";
import { openLabById } from "./lab-links.js";
import { P } from "./profiles.js";
import { goAsk } from "./resources.js";
import { SUBJ_ICON } from "./student-home.js";

export var AI_STOP, AI_STOP_F, aiApi, loadCurriculum;
export var NEWK4 = {
  aiTitle: ["Akıllı Asistan", "Smart Assistant", "المساعد الذكي", "Alîkarê Jîr", "Ağıllı Köməkçi", "Akylly Kömekçi"],
  aiOnline: ["🟢 Çevrimiçi (Yapay Zekâ Destekli)", "🟢 Online (AI-powered)", "🟢 متصل (مدعوم بالذكاء الاصطناعي)", "🟢 Serhêl (Bi piştgiriya zekaya çêkirî)", "🟢 Onlayn (Süni intellekt dəstəkli)", "🟢 Onlaýn (Emeli aň goldawly)"],
  aiOffline: ["🟡 Çevrimdışı (Yerel Müfredat Motoru)", "🟡 Offline (Local Curriculum Engine)", "🟡 غير متصل (محرك المنهج المحلي)", "🟡 Derhêl (Motora Bernameya Herêmî)", "🟡 Oflayn (Yerli Kurikulum Mühərriki)", "🟡 Oflaýn (Ýerli Okuw Maksatnamasy Hereketlendirijisi)"],
  aiPh: ["Sorunu yaz…", "Type your question…", "اكتب سؤالك…", "Pirsa xwe binivîse…", "Sualını yaz…", "Soragyňy ýaz…"],
  aiSend: ["Sor", "Ask", "اسأل", "Bipirse", "Soruş", "Sora"],
  aiHello: ["Merhaba! Müfredattaki bir konuyu sor; sana kısa bir özet, bir hızlı soru ve ilgili deneyi göstereyim.", "Hi! Ask about a curriculum topic; I'll show you a short summary, a quick question and the related experiment.", "مرحبًا! اسأل عن موضوع من المنهج؛ سأعرض لك ملخصًا قصيرًا وسؤالًا سريعًا والتجربة المرتبطة.", "Silav! Li ser mijareke bernameyê bipirse; ez ê kurteyek, pirseke bilez û ceribandina têkildar nîşanî te bidim.", "Salam! Kurikulumdan bir mövzu soruş; sənə qısa xülasə, sürətli sual və əlaqəli təcrübəni göstərim.", "Salam! Okuw maksatnamasyndan bir mowzuk sora; saňa gysga mazmuny, çalt soragy we degişli tejribäni görkezeýin."],
  aiExLbl: ["Örnek:", "Try:", "مثال:", "Mînak:", "Nümunə:", "Mysal:"],
  aiEx1: ["Direnç artınca akım ne olur?", "What happens to current when resistance increases?", "ماذا يحدث للتيار عندما تزداد المقاومة؟", "Dema berxwedan zêde dibe herik çi dibe?", "Müqavimət artanda cərəyan necə dəyişir?", "Garşylyk artanda tok näme bolýar?"],
  aiEx2: ["Kloroplast nedir?", "What is a chloroplast?", "ما هي البلاستيدات الخضراء؟", "Kloroplast çi ye?", "Xloroplast nədir?", "Hloroplast näme?"],
  aiSettings: ["Asistan ayarları", "Assistant settings", "إعدادات المساعد", "Mîhengên alîkar", "Köməkçi ayarları", "Kömekçi sazlamalary"],
  aiApiLbl: ["Yapay zekâ API adresi (isteğe bağlı)", "AI API address (optional)", "عنوان واجهة الذكاء الاصطناعي (اختياري)", "Navnîşana API ya zekaya çêkirî (bijarte)", "Süni intellekt API ünvanı (istəyə bağlı)", "Emeli aň API salgysy (islege görä)"],
  aiApiHint: ["Ör. http://localhost:8000/api/ask — boş bırakırsan yalnızca yerel motor çalışır.", "E.g. http://localhost:8000/api/ask — leave empty to use only the local engine.", "مثال: http://localhost:8000/api/ask — اتركه فارغًا لاستخدام المحرك المحلي فقط.", "Mînak: http://localhost:8000/api/ask — vala bihêle da ku tenê motora herêmî bixebite.", "Məs. http://localhost:8000/api/ask — boş qoysan yalnız yerli mühərrik işləyər.", "Mysal: http://localhost:8000/api/ask — boş goýsaň diňe ýerli hereketlendiriji işlär."],
  aiListen: ["Dinle", "Listen", "استمع", "Guhdarî bike", "Dinlə", "Diňle"],
  aiSave: ["Kaydet", "Save", "حفظ", "Tomar bike", "Yadda saxla", "Ýatda sakla"],
  aiClear: ["Temizle", "Clear", "مسح", "Paqij bike", "Təmizlə", "Arassala"],
  aiSaved: ["Asistan ayarı kaydedildi.", "Assistant setting saved.", "تم حفظ إعداد المساعد.", "Mîhenga alîkar hate tomarkirin.", "Köməkçi ayarı yadda saxlandı.", "Kömekçi sazlamasy ýatda saklandy."],
  aiBadUrl: ["Geçerli bir http(s) adresi gir.", "Enter a valid http(s) address.", "أدخل عنوان http(s) صالحًا.", "Navnîşaneke http(s) ya derbasdar binivîse.", "Düzgün http(s) ünvanı yaz.", "Dogry http(s) salgysyny ýaz."],
  aiTopic: ["Müfredatta en yakın konu", "Closest curriculum topic", "أقرب موضوع في المنهج", "Mijara herî nêzîk a bernameyê", "Kurikulumda ən yaxın mövzu", "Okuw maksatnamasynda iň ýakyn mowzuk"],
  aiQuick: ["Hızlı soru", "Quick question", "سؤال سريع", "Pirsa bilez", "Sürətli sual", "Çalt sorag"],
  aiGoLab: ["İlgili Deneye Git", "Go to the related experiment", "انتقل إلى التجربة المرتبطة", "Biçe ceribandina têkildar", "Əlaqəli təcrübəyə keç", "Degişli tejribä geç"],
  aiAlso: ["Bunlar da ilgili olabilir:", "These may also be related:", "قد تكون هذه مرتبطة أيضًا:", "Dibe ku ev jî têkildar bin:", "Bunlar da əlaqəli ola bilər:", "Bular hem degişli bolup biler:"],
  aiNoMatch: ["Bu soru için çevrimdışı özet bulunamadı; internet geldiğinde yapay zekâya sorabilir veya Soru-Köprü'de mentöre iletebilirsin.", "No offline summary was found for this question; you can ask the AI when you're online or send it to a mentor in the Question Bridge.", "لم يُعثر على ملخص دون اتصال لهذا السؤال؛ يمكنك سؤال الذكاء الاصطناعي عند توفر الإنترنت أو إرساله إلى مرشد في جسر الأسئلة.", "Ji bo vê pirsê kurteya derhêl nehat dîtin; dema înternet hat tu dikarî ji zekaya çêkirî bipirsî an jî di Pira Pirsan de bişînî mentorekî.", "Bu sual üçün oflayn xülasə tapılmadı; internet gələndə süni intellektə soruşa və ya Sual Körpüsündə mentora göndərə bilərsən.", "Bu sorag üçin oflaýn mazmun tapylmady; internet bolanda emeli aňa sorap ýa-da Sorag Köprüsinde mentora iberip bilersiň."],
  aiToBridge: ["Soru-Köprü'ye ilet", "Send to Question Bridge", "أرسل إلى جسر الأسئلة", "Bişîne Pira Pirsan", "Sual Körpüsünə göndər", "Sorag Köprüsine iber"],
  aiFellBack: ["Yapay zekâya ulaşılamadı; yanıtı yerel müfredat motoru verdi.", "Couldn't reach the AI; the local curriculum engine answered instead.", "تعذّر الوصول إلى الذكاء الاصطناعي؛ أجاب محرك المنهج المحلي بدلًا منه.", "Negihişt zekaya çêkirî; li şûna wê motora bernameya herêmî bersiv da.", "Süni intellektə qoşulmaq olmadı; cavabı yerli kurikulum mühərriki verdi.", "Emeli aňa baglanyp bolmady; jogaby ýerli okuw maksatnamasy hereketlendirijisi berdi."],
  aiThinking: ["Düşünüyorum…", "Thinking…", "أفكّر…", "Difikirim…", "Düşünürəm…", "Pikirlenýärin…"],
  aiAiLbl: ["Yapay zekâ yanıtı", "AI answer", "إجابة الذكاء الاصطناعي", "Bersiva zekaya çêkirî", "Süni intellekt cavabı", "Emeli aň jogaby"],
  aiCaution: ["Yapay zekâ hata yapabilir; emin olmadığında öğretmenine danış.", "AI can make mistakes; check with your teacher when unsure.", "قد يخطئ الذكاء الاصطناعي؛ استشر معلمك عند الشك.", "Zekaya çêkirî dikare şaş bike; dema ne bawer î, ji mamosteyê xwe bipirse.", "Süni intellekt səhv edə bilər; əmin olmadıqda müəlliminə müraciət et.", "Emeli aň ýalňyşyp biler; ynamyň bolmasa mugallymyňa ýüz tut."],
  curVer: ["Müfredat v{v}", "Curriculum v{v}", "المنهج v{v}", "Bername v{v}", "Kurikulum v{v}", "Okuw maksatnamasy v{v}"],
  curOk: ["Güncel", "Up to date", "محدَّث", "Rojane ye", "Yenidir", "Täze"],
  curNew: ["Yeni sürüm yüklendi", "New version loaded", "تم تحميل إصدار جديد", "Guhertoya nû hate barkirin", "Yeni versiya yükləndi", "Täze wersiýa ýüklendi"],
  curCache: ["Önbellekten (çevrimdışı)", "From cache (offline)", "من الذاكرة المؤقتة (دون اتصال)", "Ji bîrbirê (derhêl)", "Keşdən (oflayn)", "Keşden (oflaýn)"],
  curEmbed: ["Gömülü varsayılan", "Built-in default", "الافتراضي المدمج", "Pêşdanasîna hundirîn", "Daxili standart", "Içerki adaty"],
  curUpdated: ["Müfredat v{v} sürümüne güncellendi.", "Curriculum updated to v{v}.", "تم تحديث المنهج إلى الإصدار v{v}.", "Bername bo v{v} hate nûkirin.", "Kurikulum v{v} versiyasına yeniləndi.", "Okuw maksatnamasy v{v} wersiýasyna täzelendi."]
};
export var aiLast = "";

/* =====================================================================
   SÜRÜM KONTROLLÜ MÜFREDAT + HİBRİT AKILLI ASİSTAN
   ---------------------------------------------------------------------
   1) Müfredat yükleyici
      - Açılışta ./version.json ve (gerekirse) ./mufredat.json çekilir.
      - Daha yeni sürüm varsa localStorage'a yazılır:
          sbl_curriculum_data · sbl_curriculum_version
      - fetch başarısızsa (internet yok / file://) önce önbellek,
        o da yoksa koda gömülü varsayılan müfredat kullanılır.
   2) Akıllı Asistan (sağ alt köşe)
      - Çevrimiçi + API adresi ayarlıysa: POST {question, grade, lang, context}
        → yanıt gösterilir; hata olursa sessizce yerel motora düşer.
      - Çevrimdışı: soru kelimelere ayrılır; keywords / unit / summary
        alanlarında skorlu arama (RAG simülasyonu) yapılır.
   ===================================================================== */

/* ---------- Metinler: [TR, EN, AR, KU, AZ, TK] ---------- */

export function aiFold(s) {
  return String(s || "").toLocaleLowerCase("tr")
    .replace(/[çğıöşüâîû]/g, function (m) { return { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" }[m]; })
    .normalize("NFD").replace(/[\u0300-\u036f\u064B-\u0652\u0670\u0640]/g, "")   // Latin aksanları + Arapça harekeler
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");                       // Arapça harf varyantları
}
/* Arapça önekler (و / ال / بال …) kelime köküne inmeyi engellemesin */
export function aiStripAr(w) {
  var m = /^(وال|بال|كال|فال|لل|ال)(.{3,})$/.exec(w) || /^(و)(.{4,})$/.exec(w);
  return m ? m[2] : w;
}
export function aiTokens(s) {
  return aiFold(s).split(/[^\p{L}\p{N}]+/u).filter(function (w) { return w.length >= 2 && AI_STOP_F.indexOf(w) < 0; }).map(aiStripAr);
}
/* İki kelime ne kadar eşleşiyor? (Türkçe ekler için önek eşleşmesi: "direnci" ~ "direnç") */
export function aiWordSim(a, b) {
  if (a === b) return 1;
  var s = a.length < b.length ? a : b, l = s === a ? b : a;
  if (s.length >= 3 && l.indexOf(s) === 0) return 0.8;
  var cp = 0; while (cp < s.length && s[cp] === l[cp]) cp++;           // ortak kök ("بلاستيده" ~ "بلاستيدات")
  return cp >= 5 && cp >= 0.75 * s.length ? 0.7 : 0;
}
export function aiBest(tok, words) { var m = 0; for (var i = 0; i < words.length && m < 1; i++) m = Math.max(m, aiWordSim(tok, words[i])); return m; }
export function aiIndex(u) {
  if (!u._ix || u._ixLang !== ST.lang) {
    u._ix = {
      k: aiTokens((u.keywords || []).join(" ")),
      t: aiTokens([u.unit, langPick(u.title), u.title && u.title.tr].join(" ")),
      s: aiTokens([langPick(u.summary), u.summary && u.summary.tr].join(" "))
    };
    u._ixLang = ST.lang;
  }
  return u._ix;
}
/* Puan = 3 × anahtar kelime + 2 × ünite adı + 1 × özet (+ öğrencinin sınıfına küçük bonus).
   Anahtar kelimeler TR+EN olduğundan diğer dillerde ad/özet ağırlığı artırılır. */
export function aiSearch(question) {
  var toks = aiTokens(question), g = gradeKey(P().grade);
  var wt = (ST.lang === "tr" || ST.lang === "en") ? 2 : 3, ws = (ST.lang === "tr" || ST.lang === "en") ? 1 : 1.5;
  if (!toks.length || !curData) return [];
  return curData.units.map(function (u) {
    var ix = aiIndex(u), sc = 0;
    toks.forEach(function (tk) { sc += 3 * aiBest(tk, ix.k) + wt * aiBest(tk, ix.t) + ws * aiBest(tk, ix.s); });
    if (sc > 0 && u.grade === g) sc += 0.5;
    return { u: u, score: sc };
  }).filter(function (r) { return r.score >= 2.4; })
    .sort(function (a, b) { return b.score - a.score; });
}
                                   // sesli okuma için son yanıt
export function aiOnlineMode() { return navigator.onLine !== false && !!aiApi; }
export function renderAiMode() {
  var on = aiOnlineMode(), m = $("#aiMode"); if (!m) return;
  m.textContent = t(on ? "aiOnline" : "aiOffline");
  m.classList.toggle("on", on);
}
export function renderAi() {
  renderAiMode(); renderCurBadge();
  $("#aiEx").innerHTML = "<span>" + esc(t("aiExLbl")) + "</span>" + ["aiEx1", "aiEx2"].map(function (k) {
    return '<button class="ai-chip" type="button" data-ai-ex="' + k + '">' + esc(t(k)) + "</button>";
  }).join("");
  $("#aiApi").value = aiApi;
  if (!$("#aiLog").children.length) aiBubble("bot", "<p>" + esc(t("aiHello")) + "</p>", t("aiHello"));
}
export function aiBubble(who, html, speakText) {
  var el = document.createElement("div");
  el.className = "ai-msg " + who;
  el.innerHTML = html + (who === "bot" && speakText ? '<button class="ai-say" type="button" aria-label="' + esc(t("aiListen") || "🔊") + '">🔊</button>' : "");
  if (speakText) { el._say = speakText; aiLast = speakText; }
  $("#aiLog").appendChild(el);
  $("#aiLog").scrollTop = $("#aiLog").scrollHeight;
  return el;
}
/* İlgili deneye git butonu (deney gerektirmeyen ünitelerde gösterilmez) */
export function aiGoBtn(u) {
  return u.labId ? '<div class="btn-row"><button class="btn small pri" type="button" data-ai-lab="' + esc(u.labId) + '" data-ai-lunit="' + esc(u.id) + '">' + (SUBJ_ICON[u.lab] || "🚧") + " " + esc(t("aiGoLab")) + "</button></div>" : "";
}
/* Bir ünite için yerel yanıt kartı (özet + hızlı soru + deney butonu) */
export function aiUnitCard(u, alts) {
  var title = langPick(u.title), sum = langPick(u.summary), q = langPick(u.quickQuestion);
  var h = '<small class="ai-k">' + esc(t("aiTopic")) + "</small>" +
    "<h4>" + SUBJ_ICON[u.subject] + " " + esc(title) + ' <span class="pill">' + esc(gradeFull(u.grade)) + "</span></h4>" +
    "<p>" + esc(sum) + "</p>" +
    (q ? '<div class="ai-q"><b>💡 ' + esc(t("aiQuick")) + ":</b> " + esc(q) + (langPick(u.quickAnswer) ? '<details><summary>' + esc(t("uAnswer")) + "</summary>" + esc(langPick(u.quickAnswer)) + "</details>" : "") + "</div>" : "") +
    aiGoBtn(u);
  if (alts && alts.length) h += '<small class="ai-k">' + esc(t("aiAlso")) + '</small><div class="ai-alts">' +
    alts.map(function (r) { return '<button class="ai-chip" type="button" data-ai-unit="' + esc(r.u.id) + '">' + SUBJ_ICON[r.u.subject] + " " + esc(langPick(r.u.title)) + "</button>"; }).join("") + "</div>";
  return { html: h, say: title + ". " + sum + (q ? " " + t("aiQuick") + ": " + q : "") };
}
export function aiLocalAnswer(question, note) {
  var hits = aiSearch(question);
  var pre = note ? '<p class="ai-note">ℹ️ ' + esc(note) + "</p>" : "";
  if (!hits.length) {
    aiBubble("bot", pre + "<p>" + esc(t("aiNoMatch")) + '</p><div class="btn-row"><button class="btn small pri" type="button" data-ai-bridge>🌉 ' + esc(t("aiToBridge")) + "</button></div>", t("aiNoMatch"));
    return;
  }
  var c = aiUnitCard(hits[0].u, hits.slice(1, 3));
  aiBubble("bot", pre + c.html, c.say);
}
/* Çevrimiçi: opsiyonel API'ye bağlam (en iyi 3 ünite) ile birlikte sor */
export function aiRemoteAnswer(question) {
  var hits = aiSearch(question).slice(0, 3);
  var ctx = hits.map(function (r) { return { id: r.u.id, grade: r.u.grade, subject: r.u.subject, title: langPick(r.u.title), summary: langPick(r.u.summary) }; });
  var wait = aiBubble("bot", '<p class="ai-wait">' + esc(t("aiThinking")) + "</p>");
  var ctrl = window.AbortController ? new AbortController() : null;
  var tm = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
  fetch(aiApi, {
    method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl ? ctrl.signal : undefined,
    body: JSON.stringify({ question: question, grade: gradeKey(P().grade), lang: ST.lang, curriculumVersion: curData && curData.version, context: ctx })
  }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) {
      if (tm) clearTimeout(tm);
      var ans = d && (d.answer || d.text || d.response);
      if (typeof ans !== "string" || !ans.trim()) throw new Error("boş yanıt");
      wait.remove();
      var isAi = d.source !== "server-local";          // sunucu Claude'a ulaşamadıysa kendi özetini döndürür
      var h = '<small class="ai-k">' + (isAi ? "🤖 " + esc(t("aiAiLbl")) : esc(t("aiTopic"))) + '</small><p class="ai-free">' + esc(ans.trim()) + "</p>" +
        (hits[0] ? aiGoBtn(hits[0].u) : "") +
        (isAi ? '<small class="muted">' + esc(t("aiCaution")) + "</small>" : "");
      aiBubble("bot", h, ans.trim());
    })
    .catch(function () {                              // hata penceresi yok: yerel motora düş
      if (tm) clearTimeout(tm);
      wait.remove();
      aiLocalAnswer(question, t("aiFellBack"));
    });
}
export function aiAsk(question) {
  question = String(question || "").trim(); if (!question) return;
  stopSpeak();
  aiBubble("me", "<p>" + esc(question) + "</p>");
  if (aiOnlineMode()) aiRemoteAnswer(question); else aiLocalAnswer(question);
}
/* Konum: sağ alttaki Görevler panelinin hemen üstünde dur */
export function aiPlace() {
  var m = $("#missions"), dock = $("#aiDock"); if (!dock) return;
  var h = m ? m.getBoundingClientRect().height : 0;           // fixed öğe: offsetParent hep null, ölçüyü kutudan al
  dock.style.bottom = (14 + h + (h ? 10 : 0)) + "px";
}
export function aiOpen(open) {
  var p = $("#aiPanel"); p.hidden = !open;
  $("#aiFab").setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    if (!$("#missionsBody").hidden) $("#missionsToggle").click();   // yer açmak için Görevler'i daralt
    renderAi(); setTimeout(function () { $("#aiQ").focus(); }, 30);
  } else { stopSpeak(); $("#aiFab").focus(); }
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_31() {
Object.keys(NEWK4).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK4[k][i] || NEWK4[k][0]; }); });
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_34() {
/* =====================================================================
   ÇEVRİMDIŞI MOTOR — skorlu anahtar kelime araması (RAG simülasyonu)
   ===================================================================== */
AI_STOP = ("nedir nasıl neden niçin olur oluyor olan için ile ama veya gibi kadar daha çok bir bu şu o ne mi mı mu mü ve de da ki " +
  "hangi hangisi ise eğer var yok what how why does the and for with that this are when from into " +
  "ما هي هو في من على عن ماذا كيف لماذا هل").split(" ");
AI_STOP_F = AI_STOP.map(aiFold);
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_35() {
/* =====================================================================
   AKILLI ASİSTAN — arayüz
   ===================================================================== */
aiApi = store.get("lab.aiApi", "");
$("#aiFab").addEventListener("click", function () { aiOpen($("#aiPanel").hidden); });
$("#aiClose").addEventListener("click", function () { aiOpen(false); });
$("#aiGear").addEventListener("click", function () {
  var s = $("#aiSet"); s.hidden = !s.hidden; this.setAttribute("aria-expanded", s.hidden ? "false" : "true");
  if (!s.hidden) $("#aiApi").focus();
});
$("#aiSet").addEventListener("submit", function (e) {
  e.preventDefault();
  var v = $("#aiApi").value.trim();
  if (v && !/^https?:\/\/\S+$/i.test(v)) { toast(t("aiBadUrl"), "warn"); return; }
  aiApi = v; store.set("lab.aiApi", v); renderAiMode(); toast("⚙️ " + esc(t("aiSaved")), "ok");
  this.hidden = true; $("#aiGear").setAttribute("aria-expanded", "false");
});
$("#aiApiClear").addEventListener("click", function () { $("#aiApi").value = ""; $("#aiSet").requestSubmit(); });
$("#aiForm").addEventListener("submit", function (e) { e.preventDefault(); var q = $("#aiQ").value; $("#aiQ").value = ""; aiAsk(q); });
$("#aiQ").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#aiForm").requestSubmit(); } });
$("#aiSpeak").addEventListener("click", function () { if (tts.speaking) stopSpeak(); else if (aiLast) speak(aiLast); });
$("#aiPanel").addEventListener("click", function (e) {
  var b;
  if ((b = e.target.closest(".ai-say"))) { if (tts.speaking) stopSpeak(); else speak(b.parentNode._say); return; }
  if ((b = e.target.closest("[data-ai-ex]"))) { aiAsk(t(b.getAttribute("data-ai-ex"))); return; }
  if ((b = e.target.closest("[data-ai-unit]"))) {
    var u = curData.units.filter(function (x) { return x.id === b.getAttribute("data-ai-unit"); })[0];
    if (u) { var c = aiUnitCard(u); aiBubble("bot", c.html, c.say); }
    return;
  }
  if ((b = e.target.closest("[data-ai-lab]"))) { aiOpen(false); openLabById(b.getAttribute("data-ai-lab"), b.getAttribute("data-ai-lunit")); return; }
  if (e.target.closest("[data-ai-bridge]")) {
    var mine = $$(".ai-msg.me p", $("#aiLog")), last = mine.length ? mine[mine.length - 1].textContent : "";
    aiOpen(false); goAsk(null); if (last) $("#qText").value = last;
  }
});
$("#aiPanel").addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); aiOpen(false); } });
window.addEventListener("online", renderAiMode);
window.addEventListener("offline", renderAiMode);
window.addEventListener("resize", aiPlace);
if (window.ResizeObserver) new ResizeObserver(aiPlace).observe($("#missions")); else setInterval(aiPlace, 1000);
loadCurriculum = syncCurriculum; // eski ad (geriye uyum)
syncCurriculum();
}
