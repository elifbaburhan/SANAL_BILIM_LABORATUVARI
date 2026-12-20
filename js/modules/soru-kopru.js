/* Soru-Köprü: öğrenci soru sorar, gönüllü mentor çizim tahtasıyla yanıtlar (görünüm role göre) */
import { ST } from "../core/state.js";
import { role } from "../app.js";
import { L, t } from "../core/i18n.js";
import { makeQuestion, mentorQueue, solveQuestion } from "../core/logic.js";
import { confetti, toast } from "../core/ui.js";
import { $, $$, esc, store } from "../core/utils.js";
import { branchPills, mentorStatsHTML } from "./profile-modal.js";
import { GUEST, P, addXP, completeStop, initials, logAct, mentors, saveMentors, students } from "./profiles.js";

export var questions, board, bctx;
export var pendingPhoto = null;
export var solveId = null;
export var boardDirty = false;
export var pen = { color: "#1d3557", size: 4, erase: false, down: false, last: null };

export function saveQ() { return store.set("lab.questions", questions); }
/* Görünüm yalnızca giriş yapılan role göre belirlenir: mentor → gelen sorular + çizim tahtası; diğer herkes → soru sor + kendi soruların */
var showAllBranches = false;   // mentör "tüm branşlar" görünümü (yalnızca bu oturum; varsayılan: kendi branşı)
/* Mentörün kayıtlı branşları (misafir mentör → [] = filtre yok) */
export function mentorBranches() { var m = ST.mentorSession ? mentors[ST.mentorSession] : null; return m && m.branches ? m.branches : []; }
export function bridgeMode() { return role === "mentor" ? "mentor" : "student"; }
export function safeImg(src) { return typeof src === "string" && src.indexOf("data:image/") === 0 ? src : ""; }
export function qCardHTML(q, mode) {
  var me = q.by === (ST.session || GUEST);
  var h = '<article class="qcard"><div class="tags"><span class="pill">' + esc(t("br_" + q.topic)) + '</span><span class="pill ' + (q.status === "solved" ? "ok" : "wait") + '">' + esc(q.status === "solved" ? "✅ " + t("stSolved") : "⏳ " + t("stWaiting")) + "</span>" + (me ? '<span class="pill">⭐ ' + esc(t("mine")) + "</span>" : "") + "</div>" +
    '<div style="white-space:pre-line">' + esc(L(q.text)) + "</div>" + (safeImg(q.photo) ? '<img class="thumb" src="' + safeImg(q.photo) + '" alt="' + esc(t("fPhoto")) + '">' : "") +
    '<small class="muted">' + esc(t("askedBy", { n: q.byName || t("anon") })) + "</small>";
  if (mode === "open") h += '<button class="btn small pri" type="button" data-solve="' + q.id + '" style="justify-self:start">✏️ ' + esc(t("btnSolve")) + "</button>";
  if (mode === "pool" && q.sol) h += '<div class="sol"><b>✅ ' + esc(t("mentorNote")) + "</b>" + (safeImg(q.sol.img) ? '<img src="' + safeImg(q.sol.img) + '" alt="' + esc(t("boardTitle")) + '">' : "") + (q.sol.note ? '<div style="white-space:pre-line">' + esc(L(q.sol.note)) + "</div>" : "") + '<small class="muted">' + esc(t("solvedBy", { n: q.sol.mentorName || t("guestMentorName") })) + "</small></div>";
  return h + "</article>";
}
export function renderBridge() {
  var view = bridgeMode();
  $("#bridgeStudent").hidden = view !== "student";
  $("#bridgeMentor").hidden = view !== "mentor";
  // Öğrenci görünümü: yalnızca kendi soruları (yeni → eski) ve mentor yanıtları
  var me = ST.session || GUEST, pool = questions.filter(function (q) { return q.by === me; }).sort(function (a, b) { return b.ts - a.ts; });
  $("#poolList").innerHTML = pool.length ? pool.map(function (q) { return qCardHTML(q, "pool"); }).join("") : '<p class="muted">' + esc(t("myQsEmpty")) + "</p>";
  // Mentor görünümü
  var m = ST.mentorSession ? mentors[ST.mentorSession] : null;
  $("#mentorStatus").innerHTML = m
    ? '<div class="summary"><div class="avatar" style="background:var(--acc)">' + esc(initials(m.name)) + '</div><div style="flex:1;min-width:180px"><b>' + esc(m.name) + "</b> " + (m.verified ? '<span class="vbadge">🎓 ' + esc(t("verified")) + "</span>" : '<span class="vbadge no">⏳ ' + esc(t("notVerified")) + "</span>") +
      '<div class="muted" style="margin-top:4px">' + esc(m.code) + " · " + branchPills(m) + '</div></div><div class="stats" style="flex:2;min-width:260px">' + mentorStatsHTML(m) + "</div></div>"
    : '<div class="alert warn" style="margin:0">🎓 <div>' + esc(t("mentorGuest")) + ' <button class="btn small" type="button" data-open-profile="mentor">👤 ' + esc(t("pTabMentor")) + "</button></div></div>";
  var br = mentorBranches(), filtered = br.length && !showAllBranches;
  var open = mentorQueue(questions, filtered ? br : null), total = mentorQueue(questions, null).length;
  $("#mentorFilter").hidden = !br.length;
  if (br.length) {
    $("#mentorFilterLbl").textContent = filtered ? t("mfOnly", { b: br.map(function (b) { return t("br_" + b); }).join(", ") }) : t("mfAll");
    $("#mentorFilterBtn").textContent = filtered ? t("mfShowAll", { n: total }) : t("mfShowMine");
    $("#mentorFilterBtn").setAttribute("aria-pressed", String(!filtered));
  }
  $("#openList").innerHTML = open.length ? open.map(function (q) { return qCardHTML(q, "open"); }).join("")
    : filtered ? '<div class="empty-state"><span aria-hidden="true">📭</span><b>' + esc(t("mfEmpty")) + "</b>" + (total ? '<small class="muted">' + esc(t("mfEmptyHint", { n: total })) + "</small>" : "") + "</div>"
    : '<p class="muted">' + esc(t("noOpen")) + "</p>";
  var sq = solveId && questions.filter(function (q) { return q.id === solveId && q.status === "open"; })[0];
  if (!sq) solveId = null;
  $("#solvePanel").hidden = !sq;
  if (sq) $("#solveQ").innerHTML = qCardHTML(sq, "solve");
}
export function openSolve(id) {
  solveId = id; clearBoard(); $("#solNote").value = ""; renderBridge();
  $("#solvePanel").scrollIntoView({ behavior: "smooth", block: "start" });
}
export function clearBoard() { bctx.fillStyle = "#ffffff"; bctx.fillRect(0, 0, board.width, board.height); boardDirty = false; }
export function bpos(e) { var r = board.getBoundingClientRect(); return { x: (e.clientX - r.left) * board.width / r.width, y: (e.clientY - r.top) * board.height / r.height }; }
export function strokeTo(p) {
  bctx.strokeStyle = pen.erase ? "#ffffff" : pen.color;
  bctx.lineWidth = pen.erase ? pen.size * 4 : pen.size;
  bctx.lineCap = "round"; bctx.lineJoin = "round";
  bctx.beginPath(); bctx.moveTo(pen.last.x, pen.last.y); bctx.lineTo(p.x + 0.01, p.y + 0.01); bctx.stroke();
  pen.last = p; if (!pen.erase) boardDirty = true;
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_23() {
/* =====================================================================
   SORU-KÖPRÜ — akran dayanışma ağı (soru havuzu localStorage'da)
   ===================================================================== */
questions = store.get("lab.questions", null);
if (!questions) {
  var now0 = Date.now();
  questions = [
    { id: "q1", topic: "phys", by: "SEED", byName: "Ayşe", status: "open", ts: now0 - 3 * 3600000,
      text: ["12 V'luk bir pile 4 Ω'luk direnç bağlarsam devreden kaç amper akım geçer? Formülü nasıl kullanacağımı anlamadım.", "If I connect a 4 Ω resistor to a 12 V battery, how many amperes flow? I don't understand how to use the formula.", "إذا وصلت مقاومة 4 أوم ببطارية 12 فولت، فكم أمبير يمر في الدائرة؟ لم أفهم كيف أستخدم القانون.", "Heke ez berxwedaneke 4 Ω bi pîleke 12 V ve girê bidim, çend amper diherike? Min fêm nekir ka ez formûlê çawa bi kar bînim.", "12 V-luq batareyaya 4 Ω-luq müqavimət qoşsam, dövrədən neçə amper cərəyan keçər? Düsturdan necə istifadə edəcəyimi başa düşmədim.", "12 V batareýa 4 Ω garşylyk birikdirsem, zynjyrdan näçe amper tok geçer? Formulany nädip ulanmalydygyna düşünmedim."] },
    { id: "q2", topic: "chem", by: "SEED", byName: "Rojda", status: "solved", ts: now0 - 26 * 3600000,
      text: ["Sirke ile karbonatı karıştırınca neden köpürüyor? Bu bir nötrleşme mi?", "Why does vinegar fizz when mixed with baking soda? Is it neutralisation?", "لماذا يحدث فوران عند خلط الخل مع بيكربونات الصوديوم؟ هل هذا تعادل؟", "Çima dema sirke û soda tevlî hev dibin kef dide? Ev bêalîkirin e?", "Sirkə ilə sodanı qarışdıranda niyə köpüklənir? Bu neytrallaşmadır?", "Sirke bilen sodany garyşdyranyňda näme üçin köpürýär? Bu neýtrallaşmamy?"],
      sol: { img: null, mentorName: "Zeynep K. (MNT-107)", ts: now0 - 20 * 3600000,
        note: ["Evet! Sirke (asit) ile karbonat (baz) tepkimeye girer; tuz, su ve karbondioksit gazı oluşur. Köpükler o gazdır. Kimya labında limon + çamaşır suyuyla nötrleşmeyi deneyebilirsin (sadece sanal olarak!).", "Yes! Vinegar (acid) reacts with baking soda (base) to form salt, water and carbon-dioxide gas. The bubbles are that gas. Try neutralisation in the chemistry lab with lemon + bleach (only virtually!).", "نعم! يتفاعل الخل (حمض) مع البيكربونات (قاعدة) فيتكوّن ملح وماء وغاز ثاني أكسيد الكربون. الفقاعات هي هذا الغاز. جرّب التعادل في مختبر الكيمياء بالليمون + المُبيّض (افتراضيًا فقط!).", "Erê! Sirke (asît) bi sodayê (baz) re reaksiyonê dide; xwê, av û gaza karbondîoksîtê çêdibin. Kef ew gaz e. Di labora kîmyayê de bêalîkirinê bi lîmon + ava spîkirinê biceribîne (tenê virtual!).", "Bəli! Sirkə (turşu) soda (əsas) ilə reaksiyaya girir; duz, su və karbon qazı əmələ gəlir. Köpüklər o qazdır. Kimya laboratoriyasında limon + ağardıcı ilə neytrallaşmanı sına (yalnız virtual!).", "Hawa! Sirke (kislota) soda (esas) bilen reaksiýa girýär; duz, suw we kömürturşy gazy emele gelýär. Köpürjikler şol gaz. Himiýa barlaghanasynda limon + agardyjy bilen neýtrallaşmany synap gör (diňe wirtual!)."] } },
    { id: "q3", topic: "math", by: "SEED", byName: "Mehmet", status: "open", ts: now0 - 3600000,
      text: ["Kesirlerde payda eşitlemeyi anlamıyorum: 1/3 + 1/4 nasıl toplanır?", "I don't get common denominators: how do you add 1/3 + 1/4?", "لا أفهم توحيد المقامات: كيف نجمع 1/3 + 1/4؟", "Ez wekhevkirina paranoyan fêm nakim: 1/3 + 1/4 çawa tên komkirin?", "Kəsrlərdə məxrəcləri bərabərləşdirməyi başa düşmürəm: 1/3 + 1/4 necə toplanır?", "Droblarda maýdalawjylary deňleşdirmegi düşünmeýärin: 1/3 + 1/4 nädip goşulýar?"] }
  ];
  store.set("lab.questions", questions);
}
$("#mentorFilterBtn").addEventListener("click", function () { showAllBranches = !showAllBranches; renderBridge(); });
$("#openList").addEventListener("click", function (e) { var b = e.target.closest("[data-solve]"); if (b) openSolve(b.getAttribute("data-solve")); });
$("#pullBtn").addEventListener("click", function () {
  var br = mentorBranches(), open = mentorQueue(questions, br);   // yalnızca mentörün branş(lar)ı — en eski soru önce
  if (!open.length) { toast(br.length ? t("mfEmpty") : t("noOpen"), "ok"); return; }
  openSolve(open[0].id);
});
/* Fotoğraf: FileReader ile yerel önizleme + küçültme (sunucu yok) */
$("#qPhoto").addEventListener("change", function () {
  var f = this.files && this.files[0]; if (!f) return;
  var rd = new FileReader();
  rd.onload = function () {
    var img = new Image();
    img.onload = function () {
      var k = Math.min(1, 900 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
      pendingPhoto = cv.toDataURL("image/jpeg", 0.72);
      $("#photoImg").src = pendingPhoto; $("#photoPrev").hidden = false;
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(f);
});
$("#photoDel").addEventListener("click", function () { pendingPhoto = null; $("#qPhoto").value = ""; $("#photoPrev").hidden = true; });
$("#askForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var r = makeQuestion({ text: $("#qText").value, topic: $("#qTopic").value, photo: pendingPhoto, by: ST.session || GUEST, byName: ST.session ? students[ST.session].name : null });
  if (!r.ok) { toast(t("needQ"), "warn"); return; }
  var q = r.q;
  questions.push(q);
  if (!saveQ()) { q.photo = null; saveQ(); toast(t("storageFull"), "warn"); }
  P().asked = (P().asked || 0) + 1;
  logAct("bridge"); completeStop("s5"); addXP(10);
  toast("📤 " + esc(t("qSent")), "ok");
  this.reset(); pendingPhoto = null; $("#photoPrev").hidden = true;
  renderBridge();
});
/* HTML5 Canvas çizim tahtası (fare + dokunmatik, Pointer Events) */
board = $("#board");
bctx = board.getContext("2d");
board.addEventListener("pointerdown", function (e) { e.preventDefault(); pen.down = true; pen.last = bpos(e); try { board.setPointerCapture(e.pointerId); } catch (x) {} strokeTo(bpos(e)); });
board.addEventListener("pointermove", function (e) { if (pen.down) strokeTo(bpos(e)); });
["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { board.addEventListener(ev, function () { pen.down = false; }); });
$$(".swatch").forEach(function (s) {
  s.addEventListener("click", function () {
    pen.color = s.getAttribute("data-color"); pen.erase = false;
    $$(".swatch").forEach(function (x) { x.setAttribute("aria-pressed", x === s ? "true" : "false"); });
    $("#penBtn").setAttribute("aria-pressed", "true"); $("#eraseBtn").setAttribute("aria-pressed", "false");
  });
});
$("#penBtn").addEventListener("click", function () { pen.erase = false; this.setAttribute("aria-pressed", "true"); $("#eraseBtn").setAttribute("aria-pressed", "false"); });
$("#eraseBtn").addEventListener("click", function () { pen.erase = true; this.setAttribute("aria-pressed", "true"); $("#penBtn").setAttribute("aria-pressed", "false"); });
$("#penSize").addEventListener("input", function () { pen.size = +this.value; });
$("#clearBtn").addEventListener("click", clearBoard);
$("#cancelSol").addEventListener("click", function () { solveId = null; renderBridge(); });
$("#sendSol").addEventListener("click", function () {
  var q = questions.filter(function (x) { return x.id === solveId; })[0]; if (!q) return;
  var m = ST.mentorSession ? mentors[ST.mentorSession] : null;
  var r = solveQuestion(q, { img: boardDirty ? board.toDataURL("image/jpeg", 0.8) : null, note: $("#solNote").value, mentorName: m ? m.name + " (" + m.code + ")" : null, mentorCode: m ? m.code : null });
  if (!r.ok) { toast(t("needSol"), "warn"); return; }
  if (!saveQ()) { q.sol.img = null; saveQ(); toast(t("storageFull"), "warn"); }
  if (m) {   // Gönüllülük süresi (+10 dk) ve sertifika sayacı
    m.solved++; m.minutes += 10; saveMentors();
    if (m.solved === 3) { confetti(); toast("<b>" + esc(t("certToast")) + "</b>", "ok", { icon: "📜", ms: 8000 }); }
  }
  logAct("bridge"); completeStop("s5");
  toast("✅ " + esc(t("solSent")), "ok");
  solveId = null; renderBridge();
});
clearBoard();
}

/* Panel işaretlemesi: app.js, #panel-bridge kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="bridgeTitle"></h1><p data-i18n="bridgeIntro"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="bridge">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <!-- Öğrenci görünümü -->
  <div id="bridgeStudent" class="two-col">
    <div class="card">
      <h3>❓ <span data-i18n="askTitle"></span></h3>
      <form class="form" id="askForm" autocomplete="off">
        <label class="field" for="qTopic"><span data-i18n="fTopic"></span>
          <select id="qTopic" name="qTopic"><option value="phys" data-i18n="br_phys"></option><option value="chem" data-i18n="br_chem"></option><option value="bio" data-i18n="br_bio"></option><option value="math" data-i18n="br_math"></option><option value="career" data-i18n="br_career"></option></select></label>
        <label class="field" for="qText"><span data-i18n="fQuestion"></span><textarea id="qText" name="qText" maxlength="1200" data-i18n-ph="fQuestionPh"></textarea></label>
        <label class="field" for="qPhoto"><span data-i18n="fPhoto"></span><input id="qPhoto" name="qPhoto" type="file" accept="image/*"></label>
        <div class="photo-prev" id="photoPrev" hidden><img id="photoImg" alt=""><button class="btn small ghost" type="button" id="photoDel">✕ <span data-i18n="removePhoto"></span></button></div>
        <button class="btn pri" type="submit">📤 <span data-i18n="btnSendQ"></span></button>
      </form>
    </div>
    <div class="card"><h3>📥 <span data-i18n="myQsTitle"></span></h3><div class="qlist" id="poolList"></div></div>
  </div>
`;

/* Mentör Paneli işaretlemesi: app.js, #panel-mentor kapsayıcısına yerleştirir.
   Mentor rolü Soru-Köprü sekmesini GÖRMEZ; gelen soruları burada yanıtlar. */
export const MENTOR_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="mentorDeskTitle"></h1><p data-i18n="mentorDeskIntro"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="mentor">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div id="bridgeMentor" hidden>
    <div class="card" id="mentorStatus" style="margin-bottom:16px"></div>
    <button class="btn warn big" type="button" id="pullBtn" style="width:100%;margin-bottom:16px">⏱️ <span data-i18n="btnPull"></span></button>
    <div class="two-col">
      <div class="card"><h3>📋 <span data-i18n="openQs"></span></h3>
        <div class="mentor-filter" id="mentorFilter" hidden><span class="pill" id="mentorFilterLbl"></span><button class="btn small ghost" type="button" id="mentorFilterBtn" aria-pressed="false"></button></div>
        <div class="qlist" id="openList" aria-live="polite"></div></div>
      <div class="card" id="solvePanel" hidden>
        <h3>✏️ <span data-i18n="boardTitle"></span></h3>
        <div id="solveQ" style="margin-bottom:12px"></div>
        <div class="board-tools">
          <span class="muted" style="font-weight:700;font-size:.85rem" data-i18n="penColor"></span>
          <button class="swatch" type="button" data-color="#1d3557" style="background:#1d3557" aria-pressed="true" title="#1d3557"></button>
          <button class="swatch" type="button" data-color="#c0392b" style="background:#c0392b" aria-pressed="false" title="#c0392b"></button>
          <button class="swatch" type="button" data-color="#23805a" style="background:#23805a" aria-pressed="false" title="#23805a"></button>
          <button class="swatch" type="button" data-color="#d98b2b" style="background:#d98b2b" aria-pressed="false" title="#d98b2b"></button>
          <button class="btn small" type="button" id="penBtn" aria-pressed="true">✏️ <span data-i18n="pen"></span></button>
          <button class="btn small" type="button" id="eraseBtn" aria-pressed="false">🧽 <span data-i18n="eraser"></span></button>
          <label class="chk" for="penSize"><span data-i18n="penSize"></span><input id="penSize" name="penSize" type="range" min="2" max="18" value="4" style="width:90px;height:auto"></label>
          <button class="btn small ghost" type="button" id="clearBtn">🗑 <span data-i18n="clear"></span></button>
        </div>
        <canvas id="board" width="800" height="460"></canvas>
        <label class="field" style="margin-top:10px" for="solNote"><span data-i18n="explain"></span><textarea id="solNote" name="solNote" maxlength="1500" data-i18n-ph="explainPh"></textarea></label>
        <div class="btn-row" style="margin-top:10px">
          <button class="btn pri" type="button" id="sendSol">✅ <span data-i18n="btnSendSol"></span></button>
          <button class="btn ghost" type="button" id="cancelSol" data-i18n="cancel"></button>
        </div>
      </div>
    </div>
  </div>
`;
