/* Sesli okuma: window.speechSynthesis yöneticisi (başlat/durdur, dil sesi seçimi, eksik ses fallback'i) */
import { ST } from "./state.js";
import { t } from "./i18n.js";
import { toast } from "./ui.js";
import { $, $$ } from "./utils.js";
import { modalState, modalText } from "../modules/inspiration.js";
import { chem } from "../modules/lab-chemistry.js";
import { phys } from "../modules/lab-physics.js";
import { allSheets } from "../modules/resources.js";

export var tts = { speaking: false, warned: {} };
export var LANG_CODE = { tr: "tr-TR", en: "en-US", ar: "ar-SA", ku: "ku", az: "az-AZ", tk: "tk-TM" };

/* =====================================================================
   SESLİ OKUMA (Text-to-Speech) — window.speechSynthesis
   ===================================================================== */

export function pickVoice() {
  var voices = window.speechSynthesis.getVoices() || [];
  var want = (LANG_CODE[ST.lang] || ST.lang).toLowerCase().replace("_", "-");
  var norm = function (x) { return (x.lang || "").toLowerCase().replace("_", "-"); };
  // 1) tam bölge eşleşmesi (ar-SA)  2) aynı dil, başka bölge (ar-EG)
  var v = voices.filter(function (x) { return norm(x) === want; })[0] || voices.filter(function (x) { return norm(x).indexOf(ST.lang) === 0; })[0];
  // Kürtçe / Azerbaycanca / Türkmence ses yüklü değilse en yakın okunuşa sahip Türkçe sese geç
  if (!v && (ST.lang === "ku" || ST.lang === "az" || ST.lang === "tk")) v = voices.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf("tr") === 0; })[0];
  if (!v && voices.length && !tts.warned[ST.lang]) { tts.warned[ST.lang] = true; toast(t("noVoice"), "warn"); }
  return v || null;
}
export function speak(text) {
  if (!("speechSynthesis" in window)) { toast(t("noTTS"), "warn"); return; }
  window.speechSynthesis.cancel();
  var chunks = (text.replace(/\s+/g, " ").match(/[^.!?؟]+[.!?؟]*/g) || [text]).map(function (s) { return s.trim(); }).filter(Boolean);
  var voice = pickVoice();
  chunks.forEach(function (c, i) {
    var u = new SpeechSynthesisUtterance(c);
    u.lang = voice ? voice.lang : LANG_CODE[ST.lang];
    if (voice) u.voice = voice;
    u.rate = 0.95;
    if (i === chunks.length - 1) { u.onend = function () { setSpeaking(false); }; u.onerror = function () { setSpeaking(false); }; }
    window.speechSynthesis.speak(u);
  });
  setSpeaking(true);
}
export function stopSpeak() { try {window.speechSynthesis?.cancel();}catch(e){} setSpeaking(false); }
export function setSpeaking(on) {
  tts.speaking = on;
  $("#ttsBtn").setAttribute("aria-pressed", on ? "true" : "false");
  $("#ttsLbl").textContent = on ? t("a11yStop") : t("a11yTTS");
}
/* Aktif sekmenin tüm yönergelerini/uyarılarını/açıklamalarını toplar */
export function pageText() {
  if (!$("#landing").hidden) {   // giriş ekranı
    return $$("h1,.land-main > p,.role-card b,.role-card span:not(.ri),.land-form h2,.field > span,.alert span,.code-box b", $("#landing")).map(function (el) { return el.textContent.trim(); }).filter(Boolean).join(". ");
  }
  if (modalState) return modalText();
  var parts = [];
  if (ST.activeTab === "phys") {
    parts.push(t("physTitle") + ".", t("physGuide"), $("#statusTxt").textContent + ".");
    if (phys.blown) parts.push(t("blownMsg"));
    parts.push(t("curLbl") + ": " + $("#mI").textContent + ". " + t("powLbl") + ": " + $("#mP").textContent + ".");
    parts.push(t("whatTitle"), t("physWhat"));
  } else if (ST.activeTab === "chem") {
    parts.push(t("chemTitle") + ".", t("chemGuide"));
    if (chem.vol > 0) parts.push(t("phLbl") + ": " + $("#phBig").textContent + ". " + t("stateLbl") + ": " + $("#stateV").textContent + ".");
    if (!$("#neutralAlert").hidden) parts.push(t("neutralizing"));
    parts.push($("#phInfo").textContent, t("whatTitle"), t("chemWhat"));
  } else if (ST.activeTab === "lib") {
    parts.push(t("libTitle") + ".", t("libIntro"));
    allSheets().forEach(function (s) { parts.push(s.title + "."); });
  } else {
    // Yeni modüller: görünür başlık, paragraf, liste ve geri bildirim metinlerini sırayla oku
    $$("h1,h3,h4,p,li,.bubble,.q-text,.fb b,.stat,.lcd,.lab-status",$("#panel-" + ST.activeTab)).forEach(function (el) {   // .lcd: deney ölçümleri de okunur
      if (el.offsetParent !== null) { var s = (el.classList.contains("lcd") ? el.innerText : el.textContent).replace(/\s+/g, " ").trim(); if (s) parts.push(/[.!?؟:]$/.test(s) ? s : s + "."); }
    });
  }
  return parts.join(" ");
}

/* ---------------------------------------------------------------------
   TTS yöneticisi: diğer modüller için sade arayüz
   - start(metin) / stop() / speaking / supported
   - Ses listesi bazı tarayıcılarda geç yüklenir (voiceschanged): hazır olunca yeniden seçilir.
   - Fallback: tam dil → aynı dil başka bölge → (ku/az/tk için) Türkçe → tarayıcının varsayılan sesi + bir kez uyarı
   --------------------------------------------------------------------- */
export const TTS = {
  get supported() { return typeof window !== "undefined" && "speechSynthesis" in window; },
  get speaking() { return !!(tts && tts.speaking); },
  start: function (text) { speak(String(text || "")); },
  stop: function () { stopSpeak(); },
  toggle: function (text) { if (TTS.speaking) stopSpeak(); else speak(String(text || "")); },
  voice: function () { return TTS.supported ? pickVoice() : null; }
};
export function initVoices() {
  if (!TTS.supported) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", function () { tts.warned = {}; });
  window.addEventListener("pagehide", function () { window.speechSynthesis.cancel(); });   // sayfa kapanırken okumayı kes
}
