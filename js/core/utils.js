/* Yardımcılar: $ / $$ seçiciler, store (IndexedDB + localStorage yedekli anahtar-değer), esc, renk karışımı */
import { makeStore } from "./db.js";

export var $, $$, store;

export function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
export function hex2rgb(h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
export function mix(a, b, t) { var A = hex2rgb(a), B = hex2rgb(b); return "rgb(" + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t); }).join(",") + ")"; }
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_0() {
/* ---------- Yardımcılar ---------- */
$ = function (s, r) { return (r || document).querySelector(s); };
$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
// store.get/set senkron kalır: bellek önbelleği (IndexedDB'den hydrate edilir) + localStorage aynası
store = makeStore();
}
