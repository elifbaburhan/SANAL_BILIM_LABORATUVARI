/* Veli & Evde Destek Köşesi + sınıf konuları (sade özet, evde etkinlik) */
import { ST } from "../core/state.js";
import { gradeFull, gradeKey } from "../app.js";
import { L, t } from "../core/i18n.js";
import { speak, stopSpeak, tts } from "../core/tts.js";
import { $, esc } from "../core/utils.js";
import { CURR, UNIT_BY_ID, gradeId } from "./curriculum.js";
import { badgesOf, blankProfile, copyText, gradeLabel, initials, isToday, levelOf, students } from "./profiles.js";
import { SUBJ_ICON } from "./student-home.js";

export var PCARDS = [
  { id: "elec", icon: "⚡",
    title: ["Elektrik & Devreler", "Electricity & Circuits", "الكهرباء والدوائر", "Elektrîk û Çerx", "Elektrik və Dövrələr", "Elektrik we Zynjyrlar"],
    chat: [
      ["Evde elektrikle çalışan 5 eşya sayabilir misin?", "Can you name 5 things at home that run on electricity?", "هل يمكنك أن تذكر 5 أشياء في البيت تعمل بالكهرباء؟", "Tu dikarî 5 tiştên li malê yên ku bi elektrîkê dixebitin bijmêrî?", "Evdə elektriklə işləyən 5 əşya sadalaya bilərsən?", "Öýde elektrik bilen işleýän 5 zady sanap bilersiňmi?"],
      ["Lamba neden bazen yanar, bazen yanmaz?", "Why does a lamp sometimes turn on and sometimes not?", "لماذا يضيء المصباح أحيانًا ولا يضيء أحيانًا أخرى؟", "Çima lampe carinan vêdikeve û carinan venakeve?", "Lampa niyə bəzən yanır, bəzən yanmır?", "Lampa näme üçin käte ýanýar, käte ýanmaýar?"],
      ["Prizlere neden hiç dokunmamalıyız?", "Why should we never touch wall sockets?", "لماذا يجب ألّا نلمس مقابس الكهرباء أبدًا؟", "Çima divê em qet dest nedin prîzan?", "Nə üçün rozetkalara heç vaxt toxunmamalıyıq?", "Näme üçin rozetkalara hiç haçan elleşmeli däl?"]],
    act: ["Bir el fenerinin pillerini birlikte çıkarıp ters takın: Fener yanıyor mu? Pilin + ve − uçlarının neden önemli olduğunu konuşun.", "Take the batteries out of a torch together and put them back the wrong way: does it light? Talk about why the battery's + and − ends matter.", "أخرجا معًا بطاريات مصباح يدوي وأعيدا تركيبها بالعكس: هل يضيء؟ تحدّثا عن أهمية طرفي البطارية + و −.", "Bi hev re pîlên çirayeke destan derxînin û berevajî bi cih bikin: ma vêdikeve? Li ser girîngiya serên + û − yên pîlê biaxivin.", "Birlikdə fənərin batareyalarını çıxarıb tərs taxın: fənər yanır? Batareyanın + və − uclarının niyə vacib olduğunu danışın.", "Bilelikde çyranyň batareýalaryny çykaryp, ters goýuň: çyra ýanýarmy? Batareýanyň + we − uçlarynyň näme üçin möhümdigi barada gürrüňleşiň."] },
  { id: "ph", icon: "🧪",
    title: ["Asit-Baz & pH Dengesi", "Acids, Bases & pH Balance", "الأحماض والقواعد وتوازن pH", "Asît-Baz û Hevsengiya pH", "Turşu-Əsas və pH Tarazlığı", "Kislota-Esas we pH Deňagramlylygy"],
    chat: [
      ["Mutfakta ekşi tadı olan hangi yiyecekler var?", "Which foods in the kitchen taste sour?", "ما الأطعمة الحامضة الطعم في المطبخ؟", "Li metbexê kîjan xwarin tama tirş didin?", "Mətbəxdə hansı qidaların dadı turşdur?", "Aşhanada haýsy iýmitleriň tagamy turşy?"],
      ["Sabun neden ele kaygan gelir?", "Why does soap feel slippery?", "لماذا نشعر أن الصابون زلق؟", "Çima sabûn li dest şemitok tê?", "Sabun niyə əldə sürüşkən hiss olunur?", "Sabyn näme üçin elde typgaç duýulýar?"],
      ["Temizlik malzemelerini neden asla karıştırmamalıyız?", "Why must we never mix cleaning products?", "لماذا يجب ألّا نخلط مواد التنظيف أبدًا؟", "Çima divê em qet materyalên paqijkirinê tevlî hev nekin?", "Təmizlik vasitələrini niyə heç vaxt qarışdırmamalıyıq?", "Arassaçylyk serişdelerini näme üçin hiç haçan garmaly däl?"]],
    act: ["Bir bardak suya bir kaşık mor lahana suyu ekleyin, sonra birkaç damla limon damlatın: Renk nasıl değişti? (Çamaşır suyu ve deterjan kullanmayın.)", "Add a spoon of red-cabbage juice to a glass of water, then a few drops of lemon: how did the colour change? (Don't use bleach or detergent.)", "أضيفا ملعقة من عصير الملفوف الأحمر إلى كوب ماء، ثم بضع قطرات ليمون: كيف تغيّر اللون؟ (لا تستخدما المُبيّض أو المنظفات.)", "Kevçiyek ava kelemê sor têxin qedehek avê, paşê çend dilopên lîmonê: reng çawa guherî? (Ava spîkirinê û deterjanê bi kar neynin.)", "Bir stəkan suya bir qaşıq qırmızı kələm suyu, sonra bir neçə damcı limon əlavə edin: rəng necə dəyişdi? (Ağardıcı və yuyucu vasitə istifadə etməyin.)", "Bir stakan suwa bir çemçe gyzyl kelem suwuny, soňra birnäçe damja limon goşuň: reňk nähili üýtgedi? (Agardyjy we ýuwujy serişde ulanmaň.)"] },
  { id: "motiv", icon: "💪",
    title: ["Çalışma Motivasyonu & Pes Etmeme", "Study Motivation & Not Giving Up", "دافعية الدراسة وعدم الاستسلام", "Motîvasyona Xwendinê û Dev Jê Bernedan", "Dərs Motivasiyası və Təslim Olmamaq", "Okuw Höwesi we Ruhdan Düşmezlik"],
    chat: [
      ["Bugün öğrendiğin en ilginç şey neydi?", "What was the most interesting thing you learned today?", "ما أكثر شيء مثير تعلّمته اليوم؟", "Tişta herî balkêş a ku te îro hîn bû çi bû?", "Bu gün öyrəndiyin ən maraqlı şey nə idi?", "Şu gün öwrenen iň gyzykly zadyň näme boldy?"],
      ["Zorlandığın bir anda ne yaptın?", "What did you do when something felt hard?", "ماذا فعلت عندما واجهت صعوبة؟", "Dema tu zorê dîtî te çi kir?", "Çətinlik çəkəndə nə etdin?", "Kynçylyk çekeniňde näme etdiň?"],
      ["Büyüyünce hangi sorunu çözmek isterdin?", "Which problem would you like to solve when you grow up?", "ما المشكلة التي تودّ حلّها عندما تكبر؟", "Dema tu mezin bibî, tu dixwazî kîjan pirsgirêkê çareser bikî?", "Böyüyəndə hansı problemi həll etmək istərdin?", "Ulalanyňda haýsy meseläni çözmek isleýärdiň?"]],
    act: ["Bir kağıda 'Henüz bilmiyorum ama öğreniyorum' yazıp çalışma köşesine asın. Her gün küçük bir başarıyı birlikte not edin ve tebrik edin.", "Write 'I don't know it yet, but I'm learning' on paper and hang it by the study corner. Note and celebrate one small success together every day.", "اكتبا «لا أعرف بعد، لكنني أتعلّم» على ورقة وعلّقاها في ركن الدراسة. سجّلا معًا نجاحًا صغيرًا كل يوم واحتفلا به.", "Li ser kaxezekê binivîsin 'Ez hêj nizanim, lê hîn dibim' û li goşeya xwendinê daleqînin. Her roj bi hev re serkeftineke biçûk binivîsin û pîroz bikin.", "Bir kağıza 'Hələ bilmirəm, amma öyrənirəm' yazıb dərs guşəsinə asın. Hər gün birlikdə kiçik bir uğuru qeyd edib təbrik edin.", "Bir kagyza 'Entek bilemok, ýöne öwrenýärin' diýip ýazyp, okuw burçuna asyň. Her gün bilelikde kiçijik bir üstünligi belläp, gutlaň."] }
];
export var ACT_NAME = { phys: "tabPhys", chem: "tabChem", bio: "subBio", math: "subMath", bugs: "subBugs", lib: "subRes", bridge: "subBridge" };
export var parentUnitSel = "";

/* =====================================================================
   VELİ & EVDE DESTEK KÖŞESİ
   ===================================================================== */
/* =====================================================================
   VELİ KÖŞESİ — sınıf konuları: sade özet + evde etkinlik (mufredat.json)
   ===================================================================== */

export function demoParentProfile() {
  var now = Date.now(), d = blankProfile("DEMO", "Elif Yılmaz (Demo)", "8");
  d.xp = 130; d.missions.m1 = true; d.stops = { s1: 1, s2: 1 }; d.badges = { det: true };
  d.log = [{ k: "bugs", ts: now - 5400000 }, { k: "phys", ts: now - 1800000 }];
  return d;
}
export function pcardText(c) { return L(c.title) + ".\n" + t("chatQs") + ":\n" + c.chat.map(function (q) { return "• " + L(q); }).join("\n") + "\n" + t("homeAct") + ":\n" + L(c.act); }
export function renderParent() {
  var demo = !(ST.parentLink && students[ST.parentLink]);
  var p = demo ? demoParentProfile() : students[ST.parentLink], lv = levelOf(p.xp), badges = badgesOf(p), today = [];
  p.log.forEach(function (l) { if (isToday(l.ts) && today.indexOf(l.k) < 0) today.push(l.k); });
  $("#parentSummary").innerHTML =
    '<div class="summary"><div class="avatar">' + esc(initials(p.name)) + '</div><div style="flex:1;min-width:200px"><small class="muted" style="font-weight:700">' + esc(t("linkedStudent")) + (demo ? "" : " · " + esc(p.code)) + '</small><h3 style="margin:0">' + esc(p.name) + '</h3><span class="muted">' + esc(gradeLabel(p.grade)) + " · " + esc(t("levelLbl", { n: lv, t: t("lv" + lv) })) + "</span></div>" +
    '<div class="stats" style="flex:1;min-width:220px"><div class="stat"><small>' + esc(t("totalXP")) + "</small><b>" + p.xp + '</b></div><div class="stat"><small>' + esc(t("grpMap")) + "</small><b>" + Object.keys(p.stops).length + "/5</b></div></div></div>" +
    '<p style="margin:12px 0 0"><b>' + esc(t("badgesLbl")) + ":</b> " + (badges.length ? badges.map(function (b) { return '<span class="pill">' + esc(b) + "</span>"; }).join(" ") : '<span class="muted">' + esc(t("noBadges")) + "</span>") + "</p>" +
    '<div class="alert ok" style="margin-top:12px">📅 <div><b>' + esc(t("todayStudied")) + "</b><br>" + (today.length ? today.map(function (k) { return esc(t(ACT_NAME[k])); }).join(" · ") : esc(t("todayNone"))) + "</div></div>" +
    (demo ? '<p class="muted" style="margin:12px 0 0;font-size:.88rem">ℹ️ ' + esc(t("demoStudent")) + ' <button class="btn small" type="button" data-open-profile="parent">🔗 ' + esc(t("btnConnect")) + "</button></p>" : "");
  // Akıllı öne çıkarma: en son çalışılan konu (Fizik → Elektrik, Kimya → pH, diğerleri → Motivasyon)
  var hl = null, hlTs = 0;
  for (var i = p.log.length - 1; i >= 0; i--) { var k = p.log[i].k; if (k === "phys" || k === "chem") { hl = k === "phys" ? "elec" : "ph"; hlTs = p.log[i].ts; break; } }
  if (!hl && p.log.length) { hl = "motiv"; hlTs = p.log[p.log.length - 1].ts; }
  var cards = PCARDS.slice().sort(function (a, b) { return (b.id === hl) - (a.id === hl); });
  $("#parentCards").innerHTML = cards.map(function (c) {
    return '<article class="card pcard' + (c.id === hl ? " hl" : "") + '">' + (c.id === hl ? '<div class="hl-badge">⭐ ' + esc(isToday(hlTs) ? t("childToday") : t("childLast")) + "</div>" : "") +
      "<h3>" + c.icon + " " + esc(L(c.title)) + "</h3><h4>💬 " + esc(t("chatQs")) + "</h4><ul>" + c.chat.map(function (q) { return "<li>" + esc(L(q)) + "</li>"; }).join("") + "</ul>" +
      "<h4>🏠 " + esc(t("homeAct")) + "</h4><p>" + esc(L(c.act)) + '</p><div class="btn-row"><button class="btn pri" type="button" data-pspeak="' + c.id + '">🔊 ' + esc(t("btnListen")) + '</button><button class="btn" type="button" data-pcopy="' + c.id + '">📋 ' + esc(t("btnCopyText")) + "</button></div></article>";
  }).join("");
  renderParentUnits(p);                                     // sınıf konuları: sade özet + evde etkinlik
}
export function renderParentUnits(p) {
  var box = $("#parentUnits"); if (!box) return;
  var units = CURR[gradeId(p.grade)] || [];
  if (!units.length) { box.hidden = true; return; }
  box.hidden = false;
  if (!units.some(function (u) { return u.id === parentUnitSel; })) parentUnitSel = units[0].id;
  var u = UNIT_BY_ID[parentUnitSel], x = u.x || {};
  box.innerHTML = "<h3>👪 " + esc(t("parentUnitsTitle")) + ' <span class="pill">' + esc(gradeFull(u.grade)) + "</span></h3>" +
    '<p class="muted" style="margin:0 0 10px">' + esc(t("parentUnitsIntro")) + "</p>" +
    '<label class="field" for="parentUnitSel"><span>' + esc(t("parentUnitSel")) + '</span><select id="parentUnitSel" name="parentUnitSel">' +
    units.map(function (v) { return '<option value="' + v.id + '"' + (v.id === u.id ? " selected" : "") + ">" + SUBJ_ICON[v.subj] + " " + esc(t("subj_" + v.subj)) + " · " + esc(L(v.t)) + "</option>"; }).join("") + "</select></label>" +
    '<div class="pu-body"><h4>💬 ' + esc(t("parentAbout")) + "</h4><p>" + esc(L(x.parentSummary)) + "</p>" +
    "<h4>🏠 " + esc(t("parentHome")) + "</h4><ol>" + (x.homeExperiment || []).map(function (s) { return "<li>" + esc(L(s)) + "</li>"; }).join("") + "</ol>" +
    '<div class="btn-row"><button class="btn pri" type="button" id="parentUnitSpeak">🔊 ' + esc(t("btnListen")) + '</button><button class="btn" type="button" id="parentUnitCopy">📋 ' + esc(t("btnCopyText")) + "</button></div></div>";
}
export function parentUnitText() {
  var u = UNIT_BY_ID[parentUnitSel]; if (!u) return "";
  var x = u.x || {};
  return L(u.t) + ". " + t("parentAbout") + " " + L(x.parentSummary) + " " + t("parentHome") + ": " +
    (x.homeExperiment || []).map(function (s, i) { return (i + 1) + ") " + L(s); }).join(" ");
}
export function demoOrLinked() { return (ST.parentLink && students[ST.parentLink]) ? students[ST.parentLink] : demoParentProfile(); }

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_24() {
$("#parentCards").addEventListener("click", function (e) {
  var b = e.target.closest("[data-pspeak],[data-pcopy]"); if (!b) return;
  var id = b.getAttribute("data-pspeak") || b.getAttribute("data-pcopy"), c = PCARDS.filter(function (x) { return x.id === id; })[0];
  if (b.hasAttribute("data-pspeak")) { if (tts.speaking) stopSpeak(); else speak(pcardText(c)); }
  else copyText(pcardText(c) + "\n\n— " + t("appTitle"));
});
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_37() {
$("#panel-parent").addEventListener("change", function (e) {
  if (e.target.id === "parentUnitSel") { parentUnitSel = e.target.value; stopSpeak(); renderParentUnits(demoOrLinked()); }
});
$("#panel-parent").addEventListener("click", function (e) {
  if (e.target.closest("#parentUnitSpeak")) { if (tts.speaking) stopSpeak(); else speak(parentUnitText()); }
  else if (e.target.closest("#parentUnitCopy")) copyText(parentUnitText() + "\n\n— " + t("appTitle"));
});
}

/* Panel işaretlemesi: app.js, #panel-parent kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="parentTitle"></h1><p data-i18n="parentIntro"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="parent">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="card" id="parentSummary" style="margin-bottom:16px"></div>
  <div class="card pu-card" id="parentUnits" style="margin-bottom:16px" hidden></div>
  <div class="pcards" id="parentCards"></div>
`;
