/* Laboratuvar başlık illüstrasyonları — her labın üst alanına alanına özel, çevrimdışı çalışan SVG + hafif CSS animasyonu.
   - Harici görsel / CDN yok: SVG'ler satır içi. Animasyonlar styles/layout.css §25'teki @keyframes ile (yalnızca transform/opacity).
   - Dekoratif: aria-hidden; ekran okuyucu ve TTS (data-speak) metinleri değişmez.
   - prefers-reduced-motion, Disleksi (body.dys) ve Yüksek Kontrast (body.hc) modlarında animasyon durur (CSS).
   Lab modüllerine dokunmadan, panel işaretlemesi yerleştikten sonra .lab-head'e eklenir. */
import { $ } from "../core/utils.js";

/* Panel → alan (tema rengi ve illüstrasyon) */
export var LAB_FIELD = { phys: "phys", force: "phys", chem: "chem", solution: "chem", bio: "bio", photo: "bio", math: "math" };

var CHEM = '<svg viewBox="0 0 160 120" class="art art-chem" focusable="false">' +
  '<g class="sci">' +
    '<path d="M36 120 L42 86 Q62 74 82 86 L88 120 Z" fill="#fff" stroke="#9fb3b0" stroke-width="2"/>' +
    '<path d="M54 80 L62 92 L70 80" fill="none" stroke="#9fb3b0" stroke-width="2"/>' +
    '<rect x="56" y="70" width="12" height="9" rx="3" fill="#f3cfae"/>' +
    '<g class="hair" fill="#f4f4f4" stroke="#c9cfd2" stroke-width="1.5">' +
      '<circle cx="44" cy="58" r="7"/><circle cx="46" cy="47" r="8"/><circle cx="55" cy="39" r="8"/><circle cx="66" cy="37" r="8"/><circle cx="76" cy="42" r="8"/><circle cx="81" cy="52" r="7"/><circle cx="81" cy="62" r="5"/>' +
    '</g>' +
    '<circle cx="62" cy="58" r="15" fill="#f6d8bd"/>' +
    '<g class="glasses" fill="rgba(255,255,255,.55)" stroke="#3d4b52" stroke-width="1.8"><circle cx="56" cy="56" r="4.6"/><circle cx="68.5" cy="56" r="4.6"/><path d="M60.6 56 L63.9 56" fill="none"/></g>' +
    '<circle cx="56" cy="56.5" r="1.3" fill="#3d4b52"/><circle cx="68.5" cy="56.5" r="1.3" fill="#3d4b52"/>' +
    '<path d="M52 65 Q57 69 62 65 Q67 69 72 65 Q67 63 62 64 Q57 63 52 65 Z" fill="#e8e8e8" stroke="#c2c7c9" stroke-width="1"/>' +
    '<path d="M58 69.5 Q62 72 66 69.5" fill="none" stroke="#b5654f" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path class="spark" d="M73 47 l1.4 3 3 1.4 -3 1.4 -1.4 3 -1.4 -3 -3 -1.4 3 -1.4 Z" fill="#ffd54a"/>' +
    '<path d="M82 92 Q92 96 101 93" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M82 92 Q92 96 101 93" fill="none" stroke="#9fb3b0" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="0 9 30"/>' +
  '</g>' +
  '<g class="beaker">' +
    '<path d="M100 98 L128 98 L132 108 Q133 112 128 112 L100 112 Q95 112 96 108 Z" fill="#c86bd6"/>' +
    '<path d="M100 98 L128 98 L129.5 101.5 L98.5 101.5 Z" fill="#e7a4ef"/>' +
    '<circle class="bub b1" cx="108" cy="104" r="2.6" fill="#f5c9fb"/><circle class="bub b2" cx="116" cy="106" r="3.4" fill="#fbe3ff"/>' +
    '<circle class="bub b3" cx="122" cy="103" r="2.2" fill="#f5c9fb"/><circle class="bub b4" cx="112" cy="101" r="1.8" fill="#fff"/>' +
    '<path d="M104 72 L104 90 L96 107 Q94 113 100 113 L128 113 Q134 113 132 107 L124 90 L124 72" fill="rgba(255,255,255,.35)" stroke="#5b6d72" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M101 72 L127 72" stroke="#5b6d72" stroke-width="2.2" stroke-linecap="round"/>' +
  '</g></svg>';

var PHYS = '<svg viewBox="0 0 160 120" class="art art-phys" focusable="false">' +
  '<g class="bulb"><circle class="glow" cx="34" cy="50" r="24" fill="#ffe680"/>' +
    '<circle cx="34" cy="50" r="14" fill="#fff6c4" stroke="#c9a400" stroke-width="2"/>' +
    '<path d="M29 52 Q31 46 34 52 Q37 46 39 52" fill="none" stroke="#e08a00" stroke-width="1.8"/>' +
    '<rect x="28" y="63" width="12" height="10" rx="2" fill="#8d99a6"/><path d="M28 67 h12 M28 70 h12" stroke="#6b7682" stroke-width="1"/></g>' +
  '<path class="bolt" d="M58 34 L48 62 L57 62 L51 86 L70 52 L60 52 L67 34 Z" fill="#ffc928" stroke="#d39a00" stroke-width="1.5" stroke-linejoin="round"/>' +
  '<g class="atom"><g class="orbits" fill="none" stroke="#3b6fd1" stroke-width="2" opacity=".75">' +
      '<ellipse cx="112" cy="60" rx="36" ry="13"/><ellipse cx="112" cy="60" rx="36" ry="13" transform="rotate(60 112 60)"/><ellipse cx="112" cy="60" rx="36" ry="13" transform="rotate(120 112 60)"/>' +
      '<circle class="e" cx="148" cy="60" r="4" fill="#3b6fd1" stroke="none"/>' +
      '<circle class="e" cx="148" cy="60" r="4" fill="#e0457b" stroke="none" transform="rotate(60 112 60)"/>' +
      '<circle class="e" cx="76" cy="60" r="4" fill="#2f9e6f" stroke="none" transform="rotate(120 112 60)"/>' +
    '</g><circle class="nuc" cx="112" cy="60" r="8" fill="#ff8a3d"/><circle cx="109" cy="57" r="2.5" fill="#ffd3b0"/></g></svg>';

var BIO = (function () {
  var rungs = "";
  for (var i = 0; i < 9; i++) {
    rungs += '<g transform="translate(116 ' + (16 + i * 11) + ')"><g class="rung" style="animation-delay:' + (-i * 0.28).toFixed(2) + 's">' +
      '<line x1="-22" y1="0" x2="22" y2="0" stroke="#b9a6e3" stroke-width="2.4"/>' +
      '<circle cx="-22" cy="0" r="4.6" fill="#7b4fc9"/><circle cx="22" cy="0" r="4.6" fill="#2fb3a0"/></g></g>';
  }
  return '<svg viewBox="0 0 160 120" class="art art-bio" focusable="false">' +
    '<g class="cell"><circle cx="40" cy="60" r="28" fill="#e9ffe9" stroke="#55b87c" stroke-width="2.5"/>' +
      '<circle cx="45" cy="55" r="10" fill="#c7a8f2" stroke="#7b4fc9" stroke-width="2"/><circle cx="47" cy="53" r="3" fill="#7b4fc9"/>' +
      '<ellipse cx="28" cy="70" rx="6" ry="3.4" fill="#9bd98a" transform="rotate(-25 28 70)"/><ellipse cx="50" cy="74" rx="5" ry="3" fill="#9bd98a" transform="rotate(20 50 74)"/>' +
      '<circle cx="27" cy="51" r="2.4" fill="#ffb36b"/></g>' +
    rungs + "</svg>";
})();

var MATH = '<svg viewBox="0 0 160 120" class="art art-math" focusable="false">' +
  '<g stroke="#e7d6c2" stroke-width="1">' +
    '<path d="M20 20 H150 M20 38 H150 M20 56 H150 M20 74 H150 M40 10 V106 M62 10 V106 M108 10 V106 M130 10 V106"/></g>' +
  '<g stroke="#7a6a5a" stroke-width="2" fill="#7a6a5a"><path d="M14 92 H152"/><path d="M85 108 V8"/><path d="M152 92 l-6 -3 v6 Z" stroke="none"/><path d="M85 8 l-3 6 h6 Z" stroke="none"/></g>' +
  '<path class="wave" d="M20 70 Q36 52 52 70 T84 70 T116 70 T148 70" fill="none" stroke="#3b9ad1" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>' +
  '<path class="para" d="M44 12 Q85 128 126 12" fill="none" stroke="#e0662b" stroke-width="3.2" stroke-linecap="round"/>' +
  '<circle class="vx" cx="85" cy="70" r="4.5" fill="#e0662b" stroke="#fff" stroke-width="1.5"/>' +
  '<text x="100" y="110" font-size="13" font-weight="700" fill="#b4531f" font-family="Georgia,serif">y=x²</text></svg>';

export var LAB_ART = { phys: PHYS, chem: CHEM, bio: BIO, math: MATH };

/* Başlatma: panel işaretlemesi yerleştikten sonra (app.js INIT_ORDER) */
export function init_labArt() {
  Object.keys(LAB_FIELD).forEach(function (id) {
    var panel = document.getElementById("panel-" + id), head = panel && $(".lab-head", panel);
    if (!head || head.querySelector(".lab-art")) return;
    var f = LAB_FIELD[id];
    panel.classList.add("lab-theme", "lt-" + f);
    head.classList.add("lab-banner");
    var art = document.createElement("div");
    art.className = "lab-art";
    art.setAttribute("aria-hidden", "true");
    art.innerHTML = LAB_ART[f];
    head.insertBefore(art, head.children[1] || null);   // metin | illüstrasyon | düğmeler
  });
}
