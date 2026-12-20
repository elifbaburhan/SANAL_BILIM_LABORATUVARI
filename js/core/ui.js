/* Toast bildirimleri, konfeti, erişilebilirlik anahtarları (disleksi, yüksek kontrast), çevrimdışı rozeti */
import { t } from "./i18n.js";
import { $, esc, store } from "./utils.js";

/* =====================================================================
   TOAST BİLDİRİMLERİ + KONFETİ
   ===================================================================== */
export function toast(html, type, opts) {
  opts = opts || {};
  var el = document.createElement("div");
  el.className = "toast " + (type || "");
  el.setAttribute("role", type === "bad" ? "alert" : "status");
  el.innerHTML = (opts.icon ? '<span class="badge-medal" aria-hidden="true">' + opts.icon + "</span>" : "") + '<div class="t-body">' + html + '</div><button class="x" aria-label="' + esc(t("close")) + '">×</button>';
  if (opts.action) {
    var b = document.createElement("button");
    b.className = "btn small pri"; b.type = "button"; b.textContent = opts.action.label;
    b.onclick = function () { opts.action.fn(); el.remove(); };
    $(".t-body", el).appendChild(document.createElement("br"));
    $(".t-body", el).appendChild(b);
  }
  $(".x", el).onclick = function () { el.remove(); };
  var box = $("#toasts"); box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(function () { if (el.parentNode) el.remove(); }, opts.ms || 5000);
}
export function confetti() {
  var colors = ["#2f6f73", "#d98b2b", "#7d3fbf", "#23805a", "#e8453c", "#2f6fd6"];
  for (var i = 0; i < 36; i++) {
    var c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = (1.8 + Math.random() * 1.6) + "s";
    c.style.animationDelay = (Math.random() * .4) + "s";
    document.body.appendChild(c);
    setTimeout(function (n) { return function () { n.remove(); }; }(c), 4000);
  }
}
/* =====================================================================
   ERİŞİLEBİLİRLİK ANAHTARLARI
   ===================================================================== */
export function setMode(cls, btn, on) {
  document.body.classList.toggle(cls, on);
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  store.set("lab." + cls, on);
}
/* =====================================================================
   ÇEVRİMDIŞI DURUM ROZETİ (navigator.onLine)
   ===================================================================== */
export function updateNet() {
  var on = navigator.onLine !== false;
  $("#netBadge").classList.toggle("offline", !on);
  $("#netText").textContent = on ? t("offShort") : t("offShortNo");
  $("#netBadge").title = on ? t("offReady") : t("offNow");
  $("#netBadge").setAttribute("aria-label", $("#netBadge").title);
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_12() {
window.addEventListener("online", function () { updateNet(); toast(t("onlineBack"), "ok"); });
window.addEventListener("offline", function () { updateNet(); toast(t("offNow"), "warn"); });
}
