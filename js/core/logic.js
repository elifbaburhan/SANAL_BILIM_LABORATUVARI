/* Saf hesap mantığı (DOM yok): Ohm, pH, nötrleşme, ünite ilerlemesi, Soru-Köprü durumları — tests/logic.test.js */
import { clamp } from "./utils.js";

export var BULB_LIMIT = 1.2;
export var Q_TOPICS = ["phys", "chem", "bio", "math", "career"];

/* =====================================================================
   SAF HESAP MANTIĞI — DOM'a dokunmaz; tests/logic.test.js ile Node'da test edilir
   ===================================================================== */
/* Soru-Köprü: yeni soru doğrulama + oluşturma. Durumlar: "open" (bekliyor) → "solved" (yanıtlandı) */

      // ampulün güvenli akım sınırı (A)
/* Ohm Kanunu: I = V / R, P = V × I. Anahtar açıksa ya da ampul patlamışsa akım akmaz. */
export function ohmCalc(V, R, closed, blown) {
  V = +V; R = +R;
  var flowing = !!closed && !blown && R > 0, I = flowing ? V / R : 0;
  return { V: V, R: R, I: I, P: V * I, flowing: flowing, over: flowing && I > BULB_LIMIT + 1e-9 };
}
/* Net H⁺ (mol) ve hacimden (mL) pH; suyun öziyonlaşması (Kw = 1e-14) dahil. Boş kapta null. */
export function phFromMoles(nH, volMl) {
  if (!(volMl > 0)) return null;
  var c = nH / (volMl / 1000), H = (c + Math.sqrt(c * c + 4e-14)) / 2;
  return clamp(-Math.log(H) / Math.LN10, 0, 14);
}
/* Kaba pH'ı (ph) olan addMl mL madde ekle → yeni durum + nötrleşen mol miktarı */
export function mixAdd(st, ph, addMl) {
  var L_ = addMl / 1000, delta = ph < 7 ? Math.pow(10, -ph) * L_ : ph > 7 ? -Math.pow(10, ph - 14) * L_ : 0;
  var neutral = (st.nH !== 0 && delta !== 0 && (st.nH > 0) !== (delta > 0)) ? Math.min(Math.abs(st.nH), Math.abs(delta)) : 0;
  return { nH: st.nH + delta, vol: st.vol + addMl, acid: !!st.acid || ph < 7, base: !!st.base || ph > 7, neutral: neutral };
}
/* pH sınıfı: strongAcid < 3 ≤ acid < 6.5 ≤ neutral ≤ 7.5 < base < 11 ≤ strongBase */
export function phClass(ph) { return ph == null ? "empty" : ph < 3 ? "strongAcid" : ph < 6.5 ? "acid" : ph <= 7.5 ? "neutral" : ph < 11 ? "base" : "strongBase"; }
/* Kimya görevi: asit + baz karıştırılıp pH tam 7.0'a getirildi mi? */
export function isNeutralized(st, ph) { return !!(st.acid && st.base && ph != null && ph.toFixed(1) === "7.0"); }
/* Ünite ilerlemesi: marks = { unitId: "ok" | "hard" } */
export function unitStats(units, marks) {
  marks = marks || {};
  var ok = units.filter(function (u) { return marks[u.id] === "ok"; }).length, hard = units.filter(function (u) { return marks[u.id] === "hard"; }).length;
  return { ok: ok, hard: hard, total: units.length, pct: units.length ? Math.round(ok / units.length * 100) : 0 };
}
export function makeQuestion(f, now) {
  var text = String(f && f.text || "").trim();
  if (!text) return { ok: false, error: "needQ" };
  if (text.length > 1200) return { ok: false, error: "tooLong" };
  if (Q_TOPICS.indexOf(f.topic) < 0) return { ok: false, error: "badTopic" };
  now = now || Date.now();
  return { ok: true, q: { id: "q" + now, topic: f.topic, text: text, photo: f.photo || null, by: f.by, byName: f.byName || null, status: "open", ts: now } };
}
export function solveQuestion(q, sol, now) {
  if (!q || q.status !== "open") return { ok: false, error: "notOpen" };
  if (!sol || (!sol.img && !String(sol.note || "").trim())) return { ok: false, error: "needSol" };
  q.status = "solved";
  q.sol = { img: sol.img || null, note: String(sol.note || "").trim(), mentorName: sol.mentorName || null, mentorCode: sol.mentorCode || null, ts: now || Date.now() };
  return { ok: true, q: q };
}

/* =====================================================================
   YENİ LABORATUVARLAR — saf hesaplar (tests/logic.test.js)
   ===================================================================== */
export var G_ACC = 9.8;   // yer çekimi ivmesi (m/s²)

/* Kuvvet ve Hareket: uygulanan kuvvet F (N), kütle m (kg), sürtünme katsayısı mu, anlık hız v (m/s).
   Duran cisimde sürtünme, kuvvet en büyük sürtünmeyi (mu·m·g) aşana kadar kuvveti dengeler. */
export function forceMotion(F, m, mu, v) {
  F = +F; m = +m; mu = +mu; v = +v || 0;
  var N = m * G_ACC, fmax = mu * N, fr, net;
  if (Math.abs(v) < 1e-9) {
    if (Math.abs(F) <= fmax + 1e-9) { fr = -F; net = 0; }
    else { fr = -Math.sign(F) * fmax; net = F + fr; }
  } else { fr = -Math.sign(v) * fmax; net = F + fr; }
  return { weight: N, fmax: fmax, friction: fr, net: net, a: m > 0 ? net / m : 0, balanced: Math.abs(net) < 1e-9 };
}
/* Bir zaman adımı (dt s): yeni konum, hız, ivme. Sürtünme hareketi tersine çeviremez, yalnızca durdurur. */
export function stepMotion(st, F, m, mu, dt) {
  var r = forceMotion(F, m, mu, st.v), v2 = st.v + r.a * dt;
  if (st.v !== 0 && Math.sign(v2) !== Math.sign(st.v) && Math.abs(F) <= mu * m * G_ACC + 1e-9) v2 = 0;
  return { x: st.x + (st.v + v2) / 2 * dt, v: v2, a: r.a, friction: r.friction, net: r.net };
}

/* Çözeltiler: çözünürlük (g / 100 g su) sıcaklıkla doğrusal yaklaşık değişir: s = s20 + k·(T − 20) */
export var SOLUTES = {
  nacl:  { M: 58.44, s20: 35.9,  k: 0.05, color: "#ffffff" },   // sofra tuzu
  sugar: { M: 342.3, s20: 203.9, k: 3.6,  color: "#fff6d6" },   // şeker (sakkaroz)
  cuso4: { M: 159.6, s20: 20.7,  k: 0.68, color: "#1e88e5" }    // bakır(II) sülfat
};
export function solutionState(id, massG, waterMl, T) {
  var s = SOLUTES[id]; massG = Math.max(0, +massG); waterMl = Math.max(0, +waterMl); T = +T;
  if (!s) return null;
  var per100 = Math.max(0, s.s20 + s.k * (T - 20)), solub = per100 * waterMl / 100;   // su yoğunluğu ≈ 1 g/mL
  var dissolved = Math.min(massG, solub), excess = massG - dissolved;
  var molarity = waterMl > 0 ? (dissolved / s.M) / (waterMl / 1000) : 0;              // hacim ≈ su hacmi
  var pctMass = dissolved + waterMl > 0 ? dissolved / (dissolved + waterMl) * 100 : 0;
  var state = massG <= 1e-9 ? "pure" : excess > 1e-6 ? "solid" : Math.abs(dissolved - solub) < 1e-6 ? "saturated" : "unsaturated";
  return { per100: per100, solubility: solub, dissolved: dissolved, excess: excess, molarity: molarity, pctMass: pctMass, fill: solub > 0 ? dissolved / solub : 0, state: state };
}

/* Fotosentez: ışık şiddeti L (0–100 %), CO₂ düzeyi C (0–100 %), sıcaklık T (°C).
   Hız = en çok 60 kabarcık/dk × en kısıtlayıcı (ışık, CO₂) × sıcaklık etkisi (enzimler ~25 °C'de en iyi, 45 °C'de bozulur). */
export function photoRate(L, C, T) {
  L = clamp(+L, 0, 100); C = clamp(+C, 0, 100); T = +T;
  var sat = function (x, K) { return x / (x + K) * (100 + K) / 100; };
  var fL = sat(L, 30), fC = sat(C, 20);
  var fT = T <= 0 || T >= 45 ? 0 : Math.exp(-Math.pow((T - 25) / 11, 2)) * (T > 40 ? (45 - T) / 5 : 1);
  var rate = 60 * Math.min(fL, fC) * fT;
  var limiting = fT < Math.min(fL, fC) ? "temp" : fL <= fC ? "light" : "co2";
  return { rate: rate, fL: fL, fC: fC, fT: fT, limiting: rate < 1e-9 && fT === 0 ? "temp" : limiting };
}

/* Mentör kuyruğu: açık sorular (eski → yeni); branches verilirse yalnızca o branş(lar)dakiler.
   branches boş/yoksa (misafir mentör) tüm açık sorular döner. */
export function mentorQueue(questions, branches) {
  var open = (questions || []).filter(function (q) { return q && q.status === "open"; }).sort(function (a, b) { return a.ts - b.ts; });
  if (!branches || !branches.length) return open;
  return open.filter(function (q) { return branches.indexOf(q.topic) >= 0; });
}
