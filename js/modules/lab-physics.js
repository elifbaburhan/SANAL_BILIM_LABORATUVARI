/* Fizik Labı: Elektrik devresi & Ohm Kanunu simülatörü (+ ortak animasyon döngüsü) */
import { ST } from "../core/state.js";
import { recErr } from "../app.js";
import { t } from "../core/i18n.js";
import { BULB_LIMIT, ohmCalc } from "../core/logic.js";
import { toast } from "../core/ui.js";
import { $, $$, esc, mix } from "../core/utils.js";
import { MAX_ML, ROOM_T, bubbles, chem, spawnBubble } from "./lab-chemistry.js";
import { completeMission } from "./missions.js";
import { logAct } from "./profiles.js";

export var LIMIT, flowPath, pathLen, dotsG, dotEls;
export var phys = { closed: false, blown: false, offset: 0 };
export var N_DOTS = 22;
export var lastT = 0;
export var coolAcc = 0;

/* =====================================================================
   ANİMASYON DÖNGÜSÜ (akım noktaları + kabarcıklar + soğuma)
   ===================================================================== */

export function physValues() {
  return ohmCalc($("#vSlider").value, $("#rSlider").value, phys.closed, phys.blown);
}
export function updatePhysics() {
  var V = +$("#vSlider").value, R = +$("#rSlider").value;
  // Aşırı akım kontrolü: anahtar kapalıyken I > 1.2 A olursa ampul patlar
  if (ohmCalc(V, R, phys.closed, phys.blown).over) { blowBulb(); return; }
  var s = physValues();
  var b = s.flowing ? Math.min(s.I / LIMIT, 1) : 0;      // parlaklık 0..1
  var bb = Math.pow(b, 0.8);
  $("#vOut").textContent = V + " V"; $("#rOut").textContent = R + " Ω";
  $("#battV").textContent = V + " V"; $("#resV").textContent = R + " Ω";
  $("#mV").textContent = V.toFixed(1) + " V"; $("#mR").textContent = R + " Ω";
  $("#mI").textContent = s.I.toFixed(2) + " A"; $("#mP").textContent = s.P.toFixed(2) + " W";
  $("#lcdI").classList.toggle("hot", s.flowing && s.I > 1.0);
  $("#lcdP").classList.toggle("hot", s.flowing && s.I > 1.0);
  $("#brightFill").style.width = Math.round(b * 100) + "%";
  $("#brightPct").textContent = Math.round(b * 100) + "%";
  // Ampul görseli: loş sarı → parlak beyaz
  if (phys.blown) {
    $("#bulbGlass").setAttribute("fill", "#9aa4ad"); $("#filament").setAttribute("stroke", "#3a3a3a"); $("#glow").setAttribute("opacity", "0");
    $("#bulbGlass").style.filter = "none";
  } else if (b > 0) {
    $("#bulbGlass").setAttribute("fill", mix("#f1b94a", "#fffdf3", bb));
    $("#filament").setAttribute("stroke", mix("#d9822b", "#fff8d6", bb));
    $("#glow").setAttribute("opacity", (0.25 + 0.75 * bb).toFixed(2));
    $("#glowStop").setAttribute("stop-color", mix("#ffd166", "#ffffff", bb));
    $("#bulbGlass").style.filter = "drop-shadow(0 0 " + Math.round(4 + 14 * bb) + "px rgba(255,214,102," + (0.4 + 0.5 * bb).toFixed(2) + "))";
  } else {
    $("#bulbGlass").setAttribute("fill", "#dfe7ec"); $("#filament").setAttribute("stroke", "#6b7280"); $("#glow").setAttribute("opacity", "0");
    $("#bulbGlass").style.filter = "none";
  }
  $("#wiresHot").setAttribute("opacity", s.flowing ? (0.08 + 0.35 * b).toFixed(2) : "0");
  $("#cracks").setAttribute("opacity", phys.blown ? "1" : "0");
  $("#bulb").classList.toggle("blown", phys.blown);
  $("#lever").style.transform = phys.closed ? "rotate(0deg)" : "rotate(-32deg)";
  $("#switchBtn").textContent = (phys.closed ? "⏻ " + t("btnOpen") : "⚡ " + t("btnClose"));
  $("#switchG").setAttribute("aria-label", phys.closed ? t("btnOpen") : t("btnClose"));
  $("#statusLine").classList.toggle("on", s.flowing);
  $("#statusTxt").textContent = phys.blown ? t("stBlown") : (phys.closed ? t("stClosed") : t("stOpen"));
  $("#blownAlert").hidden = !phys.blown;
  $("#nearAlert").hidden = !(s.flowing && s.I > 1.0);
  dotsG.style.opacity = s.flowing ? "1" : "0";
  // Fizik görevi: 1.1 A ≤ I ≤ 1.2 A (patlatmadan maksimum parlaklık)
  if (s.flowing && s.I >= 1.1 - 1e-9 && s.I <= LIMIT + 1e-9) completeMission("m1");
}
let burstFrame=0;
function clearBurst(){
  cancelAnimationFrame(burstFrame);
  $("#bulbBurst")?.remove();
  $("#circuit").classList.remove("shake");
}
function bulbBurst(){
  clearBurst();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  if(!ctx)return;
  canvas.id="bulbBurst";canvas.width=1200;canvas.height=700;
  canvas.setAttribute("aria-hidden","true");
  canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;background:transparent;pointer-events:none";
  $("#stage").append(canvas);
  const svg=$("#circuit");void svg.offsetWidth;svg.classList.add("shake");
  navigator.vibrate?.([45,35,75]);
  const rnd=Math.random, tau=2*Math.PI;
  const sparks=Array.from({length:115},(_,i)=>{
    const a=tau*(i+rnd())/115,v=120+540*rnd();
    return {x:v*Math.cos(a),y:v*Math.sin(a)-115,w:.65+rnd()*2.1,life:.35+.75*rnd(),delay:rnd()*.08};
  });
  const chips=Array.from({length:21},(_,i)=>{
    const a=i*tau/21,v=100+235*rnd();
    return {x:v*Math.cos(a),y:v*Math.sin(a)-165,spin:16*rnd()-8,a,size:3+7*rnd()};
  });
  const rays=Array.from({length:19},(_,i)=>[i*tau/19,60+120*rnd(),1+5*rnd()]);
  function halo(x,y,r,colors){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    colors.forEach(([at,color])=>g.addColorStop(at,color));
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  let start;
  function draw(now){
    start??=now;
    const t=(now-start)/1000;
    if(t>1.55||!phys.blown||ST.activeTab!=="phys"||document.hidden){clearBurst();return}
    ctx.setTransform(2,0,0,2,600,480);ctx.clearRect(-300,-240,600,350);
    const flash=Math.max(0,1-t/.52);
    ctx.globalAlpha=1;
    halo(0,0,210,[[0,"rgba(38,17,26,"+(.85*flash)+")"],[1,"#31132600"]]);
    if(t<.5){
      const q=1-(1-t/.5)**3;
      ctx.globalAlpha=flash*.8;ctx.lineWidth=1+4*flash;ctx.strokeStyle="#ff922d";
      ctx.beginPath();ctx.arc(0,0,22+q*137,0,tau);ctx.stroke();
      ctx.strokeStyle="#fff9bb";ctx.lineWidth=1.5;ctx.stroke();
      for(const [a,len,w] of rays){
        ctx.save();ctx.rotate(a);ctx.fillStyle="#ffac35";ctx.beginPath();ctx.moveTo(0,-w);ctx.lineTo(len*(.42+q*.58),0);ctx.lineTo(0,w);ctx.fill();ctx.restore();
      }
    }
    ctx.lineCap="round";
    for(const p of sparks){
      const u=t-p.delay;if(u<0||u>=p.life)continue;
      const d=(1-Math.exp(-2.3*u))/2.3,k=1-u/p.life;
      const x=p.x*d,y=p.y*d+235*u*u;
      const dx=p.x*(1-2.3*d)*.052,dy=(p.y*(1-2.3*d)+470*u)*.052;
      ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x,y);
      ctx.globalAlpha=k*.38;ctx.lineWidth=p.w*3;ctx.strokeStyle="#ff6a00";ctx.stroke();
      ctx.globalAlpha=Math.sqrt(k);ctx.lineWidth=p.w;ctx.strokeStyle="#ff9e13";ctx.stroke();
      ctx.lineWidth=p.w*.55;ctx.strokeStyle="#fffbd9";ctx.stroke();
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x,y,p.w*.72,0,tau);ctx.fill();
    }
    for(const p of chips){
      ctx.save();ctx.translate(26*Math.cos(p.a)+p.x*t,26*Math.sin(p.a)+p.y*t+320*t*t);
      ctx.rotate(p.a+t*p.spin);ctx.scale(p.size*(.65+.34*Math.cos(14*t+p.a)),p.size);
      ctx.globalAlpha=Math.min(1,(1.55-t)*2);
      ctx.beginPath();ctx.moveTo(-.6,-1);ctx.lineTo(.8,-.45);ctx.lineTo(.22,1.2);ctx.lineTo(-.5,.3);ctx.closePath();
      ctx.fillStyle="#92d5e6bc";ctx.fill();ctx.strokeStyle="#427c96";ctx.lineWidth=.13;ctx.stroke();
      ctx.fillStyle="#ffffffdd";ctx.beginPath();ctx.moveTo(-.6,-1);ctx.lineTo(.8,-.45);ctx.lineTo(.1,0);ctx.fill();ctx.restore();
    }
    if(flash){
      ctx.globalAlpha=Math.min(1,flash*1.65);
      halo(0,0,126*flash+20,[[0,"white"],[.24,"#fffde5"],[.39,"#ffdf70"],[.6,"#ff7b11aa"],[1,"#ff540000"]]);
      ctx.scale(1,.046);halo(0,0,267*flash,[[0,"white"],[.45,"#fff6ba"],[1,"#ffc54100"]]);
    }
    burstFrame=requestAnimationFrame(draw);
  }
  burstFrame=requestAnimationFrame(draw);
}

export function blowBulb() {
  phys.blown = true; recErr("blown");   // öğretmen paneli: Ohm Kanunu zorluk göstergesi
  updatePhysics();
  bulbBurst();
  toast("💥 " + esc(t("blownMsg")), "bad");
}
export function toggleSwitch() { phys.closed = !phys.closed; logAct("phys"); updatePhysics(); }
export function loop(ts) {
  var dt = Math.min(0.05, (ts - lastT) / 1000 || 0); lastT = ts;
  if (ST.activeTab === "phys" && !document.hidden) {
    var s = physValues();
    if (s.flowing) {
      var speed = 30 + s.I * 230;                 // akım arttıkça hızlanır
      phys.offset = (phys.offset + speed * dt) % pathLen;
      for (var i = 0; i < N_DOTS; i++) {
        var p = flowPath.getPointAtLength((phys.offset + i * pathLen / N_DOTS) % pathLen);
        dotEls[i].setAttribute("cx", p.x.toFixed(1)); dotEls[i].setAttribute("cy", p.y.toFixed(1));
      }
    }
  }
  if (ST.activeTab === "chem" && !document.hidden) {
    var surface = 308 - (chem.vol / MAX_ML) * 240;
    if (chem.vol > 0 && bubbles.filter(function (b) { return !b.fast; }).length < 6 && Math.random() < 0.04) spawnBubble(false);
    for (var j = bubbles.length - 1; j >= 0; j--) {
      var b = bubbles[j];
      b.y -= b.v * dt; b.w += dt * 4;
      if (b.y < surface + 4 || chem.vol <= 0) { b.el.remove(); bubbles.splice(j, 1); continue; }
      b.el.setAttribute("cx", (b.x + Math.sin(b.w) * 2.5).toFixed(1)); b.el.setAttribute("cy", b.y.toFixed(1));
    }
    // Sıcaklık yavaşça oda sıcaklığına döner
    coolAcc += dt;
    if (coolAcc > 1 && chem.temp > ROOM_T + 0.01) { chem.temp += (ROOM_T - chem.temp) * 0.04; coolAcc = 0; $("#tempV").textContent = chem.temp.toFixed(1) + " °C"; }
  }
  requestAnimationFrame(loop);
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_14() {
/* =====================================================================
   1. FİZİK: OHM KANUNU SİMÜLATÖRÜ
   ===================================================================== */
LIMIT = BULB_LIMIT; // Ampulün güvenli akım sınırı (A) — saf mantıkta tanımlı
flowPath = $("#flowPath");
pathLen = flowPath.getTotalLength();
dotsG = $("#dots");
for (var di = 0; di < N_DOTS; di++) {
  var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("r", "5"); c.setAttribute("class", "dot"); dotsG.appendChild(c);
}
dotEls = $$("circle", dotsG);
$("#switchBtn").addEventListener("click", toggleSwitch);
$("#switchG").addEventListener("click", toggleSwitch);
$("#switchG").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleSwitch(); } });
$("#vSlider").addEventListener("input", updatePhysics);
$("#rSlider").addEventListener("input", updatePhysics);
$("#replaceBtn").addEventListener("click", function () { clearBurst(); phys.blown = false; phys.closed = false; updatePhysics(); });
}

/* Panel işaretlemesi: app.js, #panel-phys kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="physTitle"></h1><p data-i18n="physGuide"></p></div>
    <div class="btn-row">
      <button class="btn small" type="button" data-speak="phys">🔊 <span data-i18n="btnRead"></span></button>
      <button class="btn small pri" type="button" data-role="phys">👩‍🔬 <span data-i18n="roleBtn"></span></button>
    </div>
  </div>
  <div class="lab-grid">
    <div class="stack">
      <div class="card" style="padding:10px">
        <div class="stage" id="stage">
          <svg id="circuit" viewBox="0 0 600 350" role="img" aria-labelledby="circTitle">
            <title id="circTitle" data-i18n="physTitle"></title>
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#c6d3db"/></pattern>
              <radialGradient id="glowGrad">
                <stop id="glowStop" offset="0" stop-color="#fff3b0" stop-opacity="1"/>
                <stop offset=".45" stop-color="#ffd166" stop-opacity=".45"/>
                <stop offset="1" stop-color="#ffd166" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="600" height="350" fill="url(#grid)"/>
            <!-- Kablolar -->
            <g stroke="#34434e" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round">
              <path d="M80,165 L80,60 L230,60"/><path d="M310,60 L520,60 L520,130"/>
              <path d="M520,226 L520,300 L316,300"/><path d="M284,300 L80,300 L80,185"/>
            </g>
            <!-- Akım varken kabloların hafif ısınma parıltısı -->
            <g id="wiresHot" stroke="#ff9f43" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0">
              <path d="M80,165 L80,60 L230,60"/><path d="M310,60 L520,60 L520,130"/>
              <path d="M520,226 L520,300 L316,300"/><path d="M284,300 L80,300 L80,185"/>
            </g>
            <!-- Akım yolu (animasyon için görünmez) -->
            <path id="flowPath" d="M80,165 L80,60 L520,60 L520,300 L80,300 L80,185" fill="none" stroke="none"/>
            <!-- Pil / Güç kaynağı -->
            <g id="battery">
              <rect x="44" y="150" width="72" height="50" rx="8" fill="#e6edf1" stroke="#a7b8c3"/>
              <line x1="52" y1="165" x2="108" y2="165" stroke="#b83227" stroke-width="4" stroke-linecap="round"/>
              <line x1="66" y1="185" x2="94" y2="185" stroke="#1d3557" stroke-width="9" stroke-linecap="round"/>
              <text x="113" y="161" class="sv-sign" fill="#b83227">+</text>
              <text x="100" y="199" class="sv-sign" fill="#1d3557">−</text>
              <text x="132" y="170" class="sv-lbl" data-i18n="cBattery"></text>
              <text x="132" y="191" class="sv-val" id="battV">6 V</text>
            </g>
            <!-- Anahtar -->
            <g id="switchG" tabindex="0" role="button">
              <rect x="212" y="26" width="116" height="62" fill="transparent"/>
              <circle cx="230" cy="60" r="7" fill="#34434e"/>
              <circle cx="310" cy="60" r="7" fill="#fff" stroke="#34434e" stroke-width="4"/>
              <line id="lever" x1="230" y1="60" x2="312" y2="60" stroke="#d98b2b" stroke-width="7" stroke-linecap="round"/>
              <text x="270" y="104" text-anchor="middle" class="sv-lbl" data-i18n="switchLbl"></text>
            </g>
            <!-- Direnç -->
            <path d="M520,130 l-14,8 l28,16 l-28,16 l28,16 l-28,16 l28,16 l-14,8" stroke="#8d5a2b" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
            <text x="498" y="170" text-anchor="end" class="sv-lbl" data-i18n="resLbl"></text>
            <text x="498" y="192" text-anchor="end" class="sv-val" id="resV">47 Ω</text>
            <!-- Akım noktaları -->
            <g id="dots"></g>
            <!-- Ampul -->
            <g id="bulb">
              <circle id="glow" cx="300" cy="238" r="125" fill="url(#glowGrad)" opacity="0"/>
              <path id="bulbGlass" d="M300,196 A42,42 0 0 1 324,272 L318,284 L282,284 L276,272 A42,42 0 0 1 300,196 Z" fill="#dfe7ec" stroke="#7b8f9c" stroke-width="3"/>
              <path id="filament" d="M291,284 L292,252 l3,-7 l3,7 l3,-7 l3,7 l3,-7 l1,7 L309,284" fill="none" stroke="#6b7280" stroke-width="2.5" stroke-linejoin="round"/>
              <g id="cracks" stroke="#2b2b2b" stroke-width="2" fill="none" opacity="0" stroke-linecap="round">
                <path d="M300,198 l-6,18 l10,10 l-8,16"/><path d="M320,214 l-12,14 l6,12"/><path d="M280,222 l10,8 l-4,14"/>
              </g>
              <rect x="283" y="284" width="34" height="16" rx="3" fill="#8e9aa4"/>
              <path d="M283,289 h34 M283,294 h34" stroke="#6c7882" stroke-width="2"/>
              <g id="smoke"><circle class="puff" cx="300" cy="200" r="10"/><circle class="puff" cx="292" cy="206" r="8"/><circle class="puff" cx="308" cy="204" r="9"/></g>
              <text x="300" y="330" text-anchor="middle" class="sv-lbl" data-i18n="cBulb"></text>
            </g>
          </svg>
        </div>
        <div class="legend"><i></i><span data-i18n="legendFlow"></span></div>
      </div>
      <div class="alert bad" id="blownAlert" hidden role="alert">
        <span aria-hidden="true" style="font-size:1.3rem">💥</span>
        <div><div data-i18n="blownMsg"></div>
          <button class="btn small pri" type="button" id="replaceBtn">💡 <span data-i18n="btnReplace"></span></button></div>
      </div>
      <div class="alert warn" id="nearAlert" hidden><span aria-hidden="true">⚠️</span><span data-i18n="warnNear"></span></div>
      <div class="card info">
        <h3 data-i18n="whatTitle"></h3>
        <p data-i18n="physWhat"></p>
        <button class="btn small" type="button" data-speak="physWhat">🔊 <span data-i18n="btnRead"></span></button>
      </div>
    </div>

    <div class="stack">
      <div class="meter" aria-live="polite">
        <div class="meter-top"><span data-i18n="meterTitle"></span><span class="knob" aria-hidden="true"></span></div>
        <div class="lcd-grid">
          <div class="lcd"><small><span data-i18n="voltLbl"></span> (V)</small><b id="mV">6.0 V</b></div>
          <div class="lcd"><small><span data-i18n="resLbl"></span> (R)</small><b id="mR">47 Ω</b></div>
          <div class="lcd" id="lcdI"><small><span data-i18n="curLbl"></span> (I)</small><b id="mI">0.00 A</b></div>
          <div class="lcd" id="lcdP"><small><span data-i18n="powLbl"></span> (P)</small><b id="mP">0.00 W</b></div>
        </div>
        <div class="bright">
          <div class="lbl"><span data-i18n="brightLbl"></span><span id="brightPct">0%</span></div>
          <div class="track"><div class="fill" id="brightFill"></div></div>
          <div class="lbl" style="margin-top:4px"><span>I = V / R · P = V × I</span><span data-i18n="safeLimit"></span></div>
        </div>
      </div>
      <div class="card ctrls">
        <div class="status-line" id="statusLine"><i></i><span id="statusTxt"></span></div>
        <button class="btn pri big" type="button" id="switchBtn"></button>
        <div class="slider-row">
          <label for="vSlider"><span data-i18n="voltLbl"></span><output id="vOut" for="vSlider">6 V</output></label>
          <input id="vSlider" name="vSlider" type="range" min="1" max="24" step="1" value="6">
          <div class="scale-hint"><span>1 V</span><span>24 V</span></div>
        </div>
        <div class="slider-row">
          <label for="rSlider"><span data-i18n="resLbl"></span><output id="rOut" for="rSlider">47 Ω</output></label>
          <input id="rSlider" name="rSlider" type="range" min="10" max="100" step="1" value="47">
          <div class="scale-hint"><span>10 Ω</span><span>100 Ω</span></div>
        </div>
      </div>
    </div>
  </div>
`;
