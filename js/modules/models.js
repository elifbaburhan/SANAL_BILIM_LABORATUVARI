import {ST} from "../core/state.js";
import {$,$$,esc} from "../core/utils.js";
import {LANGS,t} from "../core/i18n.js";
import {speak,stopSpeak} from "../core/tts.js";
import {gradeFull} from "../app.js";
import {UNIT_BY_ID,CURR,labSim} from "./curriculum.js";
import {logAct,P} from "./profiles.js";
import {renderLabs} from "./lab-list.js";
import {renderMap} from "./progress-map.js";
let curLab,lang,simValues,marked;
function mark(){if(!marked){logAct(ST.labUnitTab);marked=true}}
export function openModel(key,id){
 if($("#modelBox"))return false;
 const choices=Object.values(CURR).flat().filter(u=>u.labId===key);
 const u=choices.find(u=>u.id===id)||choices.find(u=>u.grade===+(ST.labGrade||P().grade))||choices[0];
 if(!u)return false;
 lang=ST.lang;curLab=key;record=simValues=null;marked=false;
 ST.labUnit=u.id;ST.labUnitTab=labSim(key).tab;
 const dlg=document.createElement("dialog");dlg.id="modelBox";dlg.setAttribute("aria-label",t("lab_"+key));
 dlg.innerHTML='<button class="btn" type="button">← '+esc(t("btnBack"))+'</button><div class="modelRoot"></div>';
 document.body.append(dlg);const opener=document.activeElement;
 dlg.querySelector("button").onclick=()=>dlg.close();
 dlg.onclose=()=>{stopSpeak();dlg.remove();ST.labUnit=ST.labUnitTab=null;
 if(ST.activeTab==="labs")renderLabs();if(ST.activeTab==="map")renderMap();
 if(opener?.dataset?.lunit)Array.from(document.querySelectorAll("[data-lunit]")).find(b=>b.dataset.lunit===u.id&&b.offsetWidth)?.focus({preventScroll:true})};
 modelPanel({...u,code:""},MODELS[key],dlg.lastElementChild,'<button class="btn" id="modelRead">🔊 '+esc(t("btnRead"))+'</button>');
 dlg.showModal();return true;
}
export const MODELS={"div":{"names": ["Bölme ve kalan", "Remainder", "باقي القسمة", "Bermayî", "Qalıq", "Galyndy"], "controls": [["a", 1, 100, 37], ["b", 1, 10, 5]], "formula": "a mod b", "view": "bars", "hint": "Bölüneni değiştir. Kalansız bölünen sayılarda ne fark ediyorsun?",calc:(a,b)=>a%b},
"frac":{"names": ["Kesirler", "Fractions", "الكسور", "Kesir", "Kəsrlər", "Droblar"], "controls": [["Pay", 1, 12, 3], ["Payda", 1, 12, 4]], "formula": "a / b", "view": "fraction", "hint": "Payı sabit tutarak paydayı artır. Bir parçanın büyüklüğünü gözle.",calc:(a,b)=>a/b},
"clock":{"names": ["Saat ve dakika", "Clock", "الساعة", "Demjimêr", "Saat", "Sagat"], "controls": [["h", 0, 23, 3], ["min", 0, 59, 15]], "formula": "min = 60a + b", "view": "clock", "hint": "Akrep ve yelkovanın konumlarını dijital değerle karşılaştır.",calc:(a,b)=>60*a+b},
"sym":{"names": ["Yansıma", "Reflection", "الانعكاس", "Neynik", "İnikas", "Şöhlelenme"], "controls": [["x", -8, 8, 5], ["y", -4, 4, 3]], "formula": "x′ = −x", "view": "mirror", "hint": "Düşey eksende yansımada hangi koordinat değişmiyor?",calc:(a,b)=>-a},
"rect":{"names": ["Dikdörtgen alanı", "Rectangle", "المستطيل", "Çargoşe", "Düzbucaqlı", "Gönüburçluk"], "controls": [["a", 1, 12, 6], ["b", 1, 8, 4]], "formula": "A = a × b", "view": "rect", "hint": "Aynı alana sahip farklı dikdörtgenler oluştur.",calc:(a,b)=>a*b},
"tri":{"names": ["Üçgenin alanı", "Triangle area", "مساحة المثلث", "Rûbera sêgoşeyê", "Üçbucağın sahəsi", "Üçburçlugyň meýdany"], "controls": [["Taban", 1, 12, 6], ["Yükseklik", 1, 8, 4]], "formula": "A = bh / 2", "view": "tri", "hint": "Aynı taban ve yükseklikteki dikdörtgenin alanıyla karşılaştır.",calc:(a,b)=>a*b/2},
"angle":{"names": ["Üçgende açılar", "Angles", "الزوايا", "Goşe", "Bucaqlar", "Burçlar"], "controls": [["α°", 10, 85, 60], ["β°", 10, 85, 45]], "formula": "γ° = 180 − α − β", "view": "angles", "hint": "İki açıyı değiştir. Üçüncü açıyı önce kendin tahmin et.",calc:(a,b)=>180-a-b},
"sector":{"names": ["Daire dilimi", "Sector", "القطاع الدائري", "Parçeya çemberê", "Dairə sektoru", "Tegelek sektory"], "controls": [["r", 1, 8, 5], ["θ°", 0, 360, 90]], "formula": "A = πr²θ / 360", "view": "sector", "hint": "Açıyı 90° yap. Tam dairenin kaçta kaçını görüyorsun?",calc:(a,b)=>Math.PI*a*a*b/360},
"volume":{"names": ["Prizmanın hacmi", "Prism", "المنشور", "Prîzma", "Prizma", "Prizma"], "controls": [["a", 1, 8, 4], ["h", 1, 8, 5]], "formula": "V = a²h", "view": "prism", "hint": "Kare tabanlı prizmanın taban kenarını iki katına çıkar.",calc:(a,b)=>a*a*b},
"scale":{"names": ["Benzerlik", "Similarity", "التشابه", "Wekhevî", "Oxşarlıq", "Meňzeşlik"], "controls": [["a", 1, 5, 3], ["k", 1, 4, 2]], "formula": "A′ / A = k²", "view": "scale", "hint": "Kenarlar iki katına çıkınca alan kaç katına çıkar?",calc:(a,b)=>b*b},
"stats":{"names": ["Veri analizi", "Data", "البيانات", "Dane", "Məlumat", "Maglumat"], "controls": [["A", 1, 20, 4], ["B", 1, 20, 9]], "formula": "Σ = A + B", "view": "pair", "hint": "İki kategorideki gözlem sayısını karşılaştır. Eşit sütunlar oluştur.",calc:(a,b)=>a+b},
"avg":{"names": ["Aritmetik ortalama", "Mean", "المتوسط", "Navîn", "Ədədi orta", "Orta baha"], "controls": [["x", 0, 20, 4], ["y", 0, 20, 12]], "formula": "μ = (x + y) / 2", "view": "pair", "hint": "Ortalama iki değerin arasında nerede duruyor?",calc:(a,b)=>(a+b)/2},
"prob":{"names": ["Olasılık", "Probability", "الاحتمال", "Îhtîmal", "Ehtimal", "Ähtimallyk"], "controls": [["A", 1, 12, 3], ["B", 1, 12, 5]], "formula": "P(A) = A / (A+B)", "view": "prob", "hint": "Her top eşit olasılıkla çekiliyor. Deneme sayısını artır ve oranı izle.",calc:(a,b)=>a/(a+b)},
"gcd":{"names": ["Ortak bölen", "Common divisors", "القواسم المشتركة", "Dabeşkerên hevpar", "Ortaq bölənlər", "Umumy bölüjiler"], "controls": [["a", 1, 60, 24], ["b", 1, 60, 36]], "formula": "EBOB(a,b)", "view": "factors", "hint": "İki sayıyı da kalansız bölen en büyük sayıyı bul.",calc:(a,b)=>gcdLab(a,b)},
"pow":{"names": ["Üslü ifadeler", "Powers", "القوى", "Hêz", "Qüvvətlər", "Derejeler"], "controls": [["a", 1, 6, 2], ["n", 0, 6, 3]], "formula": "aⁿ", "view": "plot", "hint": "Üssü bir artırınca önceki değer hangi sayıyla çarpılır?",calc:(a,b)=>a**b},
"sqrt":{"names": ["Karekök", "Square root", "الجذر التربيعي", "Reha çargoşe", "Kvadrat kök", "Kwadrat kök"], "controls": [["x", 0, 64, 16], ["k", 1, 5, 1]], "formula": "k√x", "view": "plot", "hint": "Tam karelerin grafikteki konumlarını incele.",calc:(a,b)=>b*Math.sqrt(a)},
"identity":{"names": ["Tam kare özdeşliği", "Perfect square", "المربع الكامل", "Kareya tam", "Tam kvadrat", "Doly kwadrat"], "controls": [["a", 1, 6, 3], ["b", 1, 6, 2]], "formula": "(a+b)² = a² + 2ab + b²", "view": "identity", "hint": "İki farklı renkli dikdörtgenin alanları toplamını bul.",calc:(a,b)=>(a+b)**2},
"trig":{"names": ["Birim çember", "Unit circle", "دائرة الوحدة", "Çembera yekeyê", "Vahid çevrə", "Birlik töwerek"], "controls": [["α°", 0, 360, 30], ["β°", 0, 360, 15]], "formula": "sin(α+β)", "view": "trig", "hint": "Toplam açıyı 90°, 180° ve 270° yap. Düşey bileşeni izle.",calc:(a,b)=>Math.sin((a+b)*Math.PI/180)},
"log":{"names": ["Logaritma", "Logarithm", "اللوغاريتم", "Logarîtma", "Loqarifm", "Logarifm"], "controls": [["x", 1, 64, 8], ["b", 2, 10, 2]], "formula": "logᵦ(x)", "view": "plot", "hint": "Tabanı 2 seç. x iki katına çıkınca sonuç nasıl değişir?",calc:(a,b)=>Math.log(a)/Math.log(b)},
"compose":{"names": ["Fonksiyon bileşkesi", "Composite function", "تركيب الدوال", "Fonksiyona hevedudanî", "Mürəkkəb funksiya", "Çylşyrymly funksiýa"], "controls": [["x", -6, 6, 2], ["b", 1, 5, 3]], "formula": "g(f(x)) = (x+b)²", "view": "plot", "hint": "f(x)=x+b ve g(x)=x² için işlem sırasını düşün.",calc:(a,b)=>(a+b)**2},
"circle":{"names": ["Çember", "Circle", "الدائرة", "Çember", "Çevrə", "Töwerek"], "controls": [["r", 1, 5, 3], ["h", -4, 4, 1]], "formula": "(x−h)² + y² = r²", "view": "circle", "hint": "Merkezi yatay kaydırırken yarıçap sabit kalıyor mu?",calc:(a,b)=>a*a},
"count":{"names": ["Sayma", "Counting", "العد", "Jimartin", "Sayma", "Sanamak"], "controls": [["n", 1, 10, 4], ["m", 1, 10, 3]], "formula": "n × m", "view": "rect", "hint": "İki bağımsız seçim adımındaki tüm ikilileri say.",calc:(a,b)=>a*b},
"orbit":{"names": ["Dünya ve Ay", "Earth and Moon", "الأرض والقمر", "Erd û Heyv", "Yer və Ay", "Ýer we Aý"], "controls": [["Dünya • gün", 0, 365, 80], ["Ay • gün", 0, 29, 7]], "formula": "θ ☾ ≈ 360d / 29,53", "view": "orbit", "hint": "Ay’ın Güneş ile Dünya arasına geldiği konumu bul. Yörüngeler ve boyutlar ölçekli değildir.",calc:(a,b)=>360*b/29.53},
"season":{"names": ["Mevsimler", "Seasons", "الفصول", "Demsal", "Fəsillər", "Pasyl"], "controls": [["Gün", 1, 365, 172], ["Enlem °", -65, 65, 39]], "formula": "Öğle yüksekliği °", "view": "sun", "hint": "Aynı tarihte kuzey ve güney yarımküreyi karşılaştır. Basitleştirilmiş model atmosferi ihmal eder.",calc:(a,b)=>90-Math.abs(b-23.44*Math.sin((a-81)*2*Math.PI/365))},
"lever":{"names": ["Kaldıraç", "Lever", "الرافعة", "Leve", "Ling", "Richag"], "controls": [["F (N)", 1, 40, 10], ["d (m)", 1, 6, 3]], "formula": "τ (N·m) = Fd", "view": "lever", "hint": "Kuvvet çubuğa dik. Kuvvet kolu uzadığında döndürme etkisini karşılaştır.",calc:(a,b)=>a*b},
"work":{"names": ["Mekanik iş", "Work", "الشغل", "Kar", "İş", "Iş"], "controls": [["F (N)", 1, 40, 10], ["x (m)", 0, 10, 4]], "formula": "W (J) = Fx", "view": "motion", "hint": "Kuvvet hareketle aynı yönde. Yer değiştirme sıfırsa ne olur?",calc:(a,b)=>a*b},
"density":{"names": ["Yoğunluk", "Density", "الكثافة", "Tîrî", "Sıxlıq", "Dykyzlyk"], "controls": [["m (g)", 1, 100, 40], ["V (cm³)", 1, 100, 50]], "formula": "ρ (g/cm³) = m / V", "view": "tank", "hint": "Yoğunluğu 1 g/cm³ olan sıvıda homojen cismin batma ve yüzme durumunu incele.",calc:(a,b)=>a/b},
"fluid":{"names": ["Sıvı basıncı", "Fluid pressure", "ضغط السائل", "Zexta şilavê", "Maye təzyiqi", "Suwuklygyň basyşy"], "controls": [["h (m)", 0, 20, 4], ["ρ (kg/m³)", 800, 1300, 1000]], "formula": "ΔP (kPa) = ρgh / 1000", "view": "tank", "hint": "Yüzeye göre basınç farkını karşılaştır. Yer çekimi ivmesi 9,81 m/s² alınmıştır.",calc:(a,b)=>b*9.81*a/1000},
"heat":{"names": ["Isı alışverişi", "Heat exchange", "التبادل الحراري", "Danûstendina germê", "İstilik mübadiləsi", "Ýylylyk çalşygy"], "controls": [["T₁ (°C)", 0, 90, 20], ["T₂ (°C)", 0, 90, 60]], "formula": "T (°C) = (T₁ + T₂) / 2", "view": "heat", "hint": "Eşit kütleli iki su örneğini ısı kaybı olmadan karıştır. Denge sıcaklığını tahmin et.",calc:(a,b)=>(a+b)/2},
"phase":{"names": ["Suyun hâlleri", "States of water", "حالات الماء", "Rewşên avê", "Suyun halları", "Suwuň hallary"], "controls": [["T₀ (°C)", -30, 90, 15], ["ΔT (°C)", -20, 60, 10]], "formula": "T (°C) = T₀ + ΔT", "view": "phase", "hint": "Normal atmosfer basıncında saf suyu incele. 0 ve 100 °C’de iki hâl birlikte bulunabilir.",calc:(a,b)=>a+b},
"light":{"names": ["Işık ve uzaklık", "Illuminance", "الاستضاءة", "Ronahî", "İşıqlanma", "Ýagtylyk"], "controls": [["I (cd)", 1, 100, 50], ["r (m)", 1, 12, 3]], "formula": "E (lx) = I / r²", "view": "light", "hint": "Noktasal kaynağa dik yüzeyin uzaklığını iki katına çıkar.",calc:(a,b)=>a/b**2},
"mirror":{"names": ["Yansıma yasası", "Light reflection", "انعكاس الضوء", "Vegerîna ronahiyê", "İşığın əks olunması", "Ýagtylygyň serpikmegi"], "controls": [["θ°", 0, 85, 35], ["n°", 0, 40, 10]], "formula": "θᵣ = θᵢ", "view": "ray", "hint": "Aynayı ve ışını birlikte döndür. Normale göre gelme ve yansıma açıları eşittir.",calc:(a,b)=>a},
"snell":{"names": ["Kırılma", "Refraction", "الانكسار", "Şikestina ronahiyê", "Sınma", "Döwülme"], "controls": [["θ₁°", 0, 85, 50], ["100 × n₂", 100, 250, 150]], "formula": "θ₂° = asin(sin θ₁ / n₂)", "view": "ray", "hint": "Havadan daha yoğun optik ortama geçen ışının normale yaklaşmasını izle.",calc:(a,b)=>Math.asin(Math.sin(a*Math.PI/180)*100/b)*180/Math.PI},
"sound":{"names": ["Ses dalgası", "Sound", "الصوت", "Deng", "Səs", "Ses"], "controls": [["f (Hz)", 100, 1000, 440], ["A", 1, 10, 4]], "formula": "λ (m) ≈ 343 / f", "view": "sine", "hint": "Sesin havadaki hızını 343 m/s al. Frekans ve genliği ayrı ayrı değiştir.",calc:(a,b)=>343/a},
"charge":{"names": ["Elektrik yükleri", "Electric charges", "الشحنات", "Barên elektrîkê", "Elektrik yükləri", "Elektrik zarýadlary"], "controls": [["q₁ (µC)", -8, 8, 3], ["q₂ (µC)", -8, 8, -4]], "formula": "F (mN) ≈ 9q₁q₂", "view": "charge", "hint": "Aralık 1 m. Pozitif sonuç itme, negatif sonuç çekme gösterir.",calc:(a,b)=>9*a*b},
"rotation":{"names": ["Çembersel hareket", "Circular motion", "الحركة الدائرية", "Tevgera çemberî", "Dairəvi hərəkət", "Aýlaw hereketi"], "controls": [["r (m)", 1, 8, 3], ["ω (rad/s)", 1, 10, 4]], "formula": "v (m/s) = ωr", "view": "spin", "hint": "Yarıçap büyürken açısal hız sabitse çizgisel hız ne olur?",calc:(a,b)=>a*b},
"pend":{"names": ["Basit sarkaç", "Pendulum", "البندول", "Pendûl", "Rəqqas", "Maýatnik"], "controls": [["L (m)", 1, 10, 2], ["g (m/s²)", 1, 20, 10]], "formula": "T (s) = 2π√(L/g)", "view": "pend", "hint": "Küçük salınımlar için uzunluk dört katına çıktığında periyodu karşılaştır.",calc:(a,b)=>2*Math.PI*Math.sqrt(a/b)},
"doppler":{"names": ["Doppler etkisi", "Doppler effect", "تأثير دوبلر", "Bandora Doppler", "Dopler effekti", "Dopler hadysasy"], "controls": [["f (Hz)", 100, 900, 440], ["v (m/s)", -100, 100, 30]], "formula": "f′ (Hz) = 343f / (343−v)", "view": "sine", "hint": "Kaynak durgun gözlemciye yaklaşırken hız pozitif, uzaklaşırken negatiftir.",calc:(a,b)=>343*a/(343-b)},
"half":{"names": ["Yarı ömür", "Half-life", "عمر النصف", "Nîv jiyan", "Yarımparçalanma", "Ýarym dargama"], "controls": [["N₀", 10, 100, 80], ["t / T½", 0, 10, 2]], "formula": "N = N₀ × 2⁻ⁿ", "view": "decay", "hint": "Her yarı ömür sonunda başlangıç miktarının hangi kesri kalıyor?",calc:(a,b)=>a*2**(-b)},
"photon":{"names": ["Fotoelektrik olay", "Photoelectric effect", "التأثير الكهروضوئي", "Bandora fotoelektrîkê", "Fotoeffekt", "Fotoeffekt"], "controls": [["λ (nm)", 200, 800, 410], ["Φ (eV)", 1, 6, 2]], "formula": "Kₘₐₓ (eV) = max(0, 1240/λ − Φ)", "view": "photon", "hint": "Foton enerjisi iş fonksiyonundan küçükse elektron kopmaz. Eşik dalga boyunu bul.",calc:(a,b)=>Math.max(0,1240/a-b)},
"atom":{"names": ["Atom modeli", "Atom", "الذرة", "Atom", "Atom", "Atom"], "controls": [["Z", 1, 18, 8], ["e⁻", 1, 18, 8]], "formula": "q / e = Z − e⁻", "view": "atom", "hint": "İlk 18 element için basitleştirilmiş katman modeli. Nötr atomu ve iyonu karşılaştır.",calc:(a,b)=>a-b},
"gas":{"names": ["İdeal gaz", "Ideal gas", "الغاز المثالي", "Gaza îdeal", "İdeal qaz", "Ideal gaz"], "controls": [["T (K)", 200, 600, 300], ["V (L)", 1, 40, 20]], "formula": "P (atm) = RT / V", "view": "gas", "hint": "Bir mol ideal gazın sıcaklığını sabit tut. Hacmi yarıya indir.",calc:(a,b)=>0.082057*a/b},
"rate":{"names": ["Tepkime hızı", "Reaction rate", "سرعة التفاعل", "Leza reaksiyonê", "Reaksiya sürəti", "Reaksiýa tizligi"], "controls": [["Δn (mmol)", 1, 100, 20], ["Δt (s)", 1, 60, 5]], "formula": "r (mmol/s) = Δn / Δt", "view": "bars", "hint": "Ürün miktarındaki artışı ölçmek için geçen süreyi değiştir.",calc:(a,b)=>a/b},
"cellV":{"names": ["Elektrokimyasal pil", "Electrochemical cell", "الخلية الكهروكيميائية", "Pîla elektrîkê", "Qalvanik element", "Galwaniki element"], "controls": [["E° (+) mV", -900, 900, 340], ["E° (−) mV", -900, 900, -760]], "formula": "E° (mV) = E₁ − E₂", "view": "number", "hint": "İki indirgenme potansiyelini karşılaştır. Ters bağlantıda işaret nasıl değişir?",calc:(a,b)=>a-b},
"food":{"names": ["Enerji aktarımı", "Energy transfer", "انتقال الطاقة", "Veguhestina enerjiyê", "Enerji ötürülməsi", "Energiýa geçişi"], "controls": [["E (kJ)", 100, 1000, 500], ["%", 1, 30, 10]], "formula": "E₂ (kJ) = E₁ × p / 100", "view": "food", "hint": "Verim bir model parametresidir. Besin zincirinin her basamağında aynı aktarım oranını dene.",calc:(a,b)=>a*b/100},
"dna":{"names": ["DNA modeli", "DNA pairing", "اقتران القواعد", "Cotbûna DNA", "DNT cütləşməsi", "DNK jübütleri"], "controls": [["A–T", 1, 10, 5], ["G–C", 1, 10, 3]], "formula": "H = 2AT + 3GC", "view": "dna", "hint": "Tamamlayıcı baz çiftlerinde hidrojen bağı sayısını gözle. Model dizilim örneğidir.",calc:(a,b)=>2*a+3*b},
"shadow":{"names": ["Gölge boyu", "Shadows", "الظلال", "Sî", "Kölgə", "Kölege"], "controls": [["h (cm)", 1, 20, 8], ["d (cm)", 5, 90, 40]], "formula": "H (cm) = 100h / d", "view": "shadow", "hint": "Noktasal kaynakla perde arası 100 cm. Cismi kaynağa yaklaştırdığında gölgeyi izle.",calc:(a,b)=>100*a/b},
"super":{"names": ["Süper iletkenlik", "Superconductivity", "الموصلية الفائقة", "Gihîneriya bilind", "İfrat keçiricilik", "Aşa geçirijilik"], "controls": [["T (K)", 1, 130, 100], ["Tc (K)", 5, 120, 90]], "formula": "R / Rₙ", "view": "super", "hint": "İdeal geçiş modelinde sıcaklığı kritik sıcaklığın altına indir. Dış alan ve kritik akım etkileri hesaba katılmıyor.",calc:(a,b)=>a<b?0:1},
"geometry":{"names": ["Molekül geometrisi", "Molecular geometry", "هندسة الجزيئات", "Geometriya molekulê", "Molekul həndəsəsi", "Molekulalaryň geometriýasy"], "controls": [["Elektron bölgesi", 2, 4, 3], ["Dönüş °", 0, 360, 30]], "formula": "θ°", "view": "geometry", "hint": "Merkez atomda ortaklanmamış çift yokken iki, üç ve dört bağ bölgesinin oluşturduğu geometrileri döndür. Çizim iki boyutlu izdüşümdür.",calc:(a,b)=>[0,0,180,120,109.47][a]},
"pyth":{"names": ["Pisagor teoremi", "Pythagorean theorem", "نظرية فيثاغورس", "Teorema Pîtagor", "Pifaqor teoremi", "Pifagor teoremasy"], "controls": [["a", 1, 12, 3], ["b", 1, 8, 4]], "formula": "c = √(a²+b²)", "view": "pyth", "hint": "İki dik kenarı 3 ve 4 seç. Hipotenüs uzunluğunu bul, sonra tüm kenarları iki katına çıkar.",calc:(a,b)=>Math.hypot(a,b)},
"eclipse":{"names": ["Tutulmalar", "Eclipses", "الكسوف والخسوف", "Girtina roj û heyvê", "Tutulmalar", "Tutulmalar"], "controls": [["θ°", 0, 360, 0], ["Δy", 0, 30, 0]], "formula": "y = 60 sin θ + Δy", "view": "eclipse", "hint": "Güneş solda. Düşey kaymayı sıfırla, Ay’ı Dünya’nın iki yanına getir ve gölge konumlarını incele. Bu şematik kesitte ölçüler temsilidir.",calc:(a,b)=>60*Math.sin(a*Math.PI/180)+b}};
function gcdLab(a,b){while(b)[a,b]=[b,a%b];return a}
const local=(...v)=>v[LANGS.indexOf(lang)]||v[0];
const nf=n=>Number(n.toPrecision(8)).toLocaleString(lang,{maximumFractionDigits:8});
let record=null;
function modelPanel(u,m,root,read){
 const key=curLab, [x,y]=m.controls;
 simValues??=[x[3],y[3]];
 const labels=m.controls.map(([name],i)=>lang==='tr'||!/[a-zA-Zğüçöşİı]{3,}/.test(name)?name:['a','b'][i]);
 const instruction=local(m.hint,"Keep one input fixed and change the other. Compare both readings.","ثبّت أحد المتغيرين وغيّر الآخر ثم قارن القراءتين.","Guhêrekê sabît bihêle û ya din biguherîne. Her du encaman berawird bike.","Bir dəyişəni sabit saxla və digərini dəyiş. Nəticələri müqayisə et.","Bir bahany üýtgetmän, beýlekisini üýtget. Netijeleri deňeşdir.");
 root.innerHTML=`<section class="labx"><div class="desk"><div class="eyebrow">${esc(gradeFull(u.grade))} · ${esc(t("subj_"+u.subj))}</div>
 <h2>${esc(local(...m.names))}</h2><p>${esc(instruction)}</p>
 ${m.controls.map(([name,min,max],i)=>`<label class="dial"><span>${esc(labels[i])}<bdi id="dial${i}"></bdi></span><input type="range" min="${min}" max="${max}" value="${simValues[i]}" dir="ltr"></label>`).join("")}
 <div class="btn-row"><button class="btn pri" id="keepReading">${local("Ölçümü kaydet","Record","سجّل القياس","Tomar bike","Ölçünü saxla","Ölçegi ýatda sakla")}</button><button class="btn" id="labReset">↺ ${local("Sıfırla","Reset","إعادة ضبط","Ji nû ve","Sıfırla","Täzele")}</button>${read}</div></div>
 <div class="instrument"><div class="live"><span>● &nbsp;${local("CANLI MODEL","LIVE MODEL","نموذج حي","MODELA ZINDÎ","CANLI MODEL","JANLY MODEL")}</span><span>${esc(u.code)}</span></div>
 <svg id="scene" dir="ltr" viewBox="0 0 400 220" aria-hidden="true"></svg>
 <div id="equation" dir="ltr" aria-live="polite"></div><div id="history" dir="ltr"></div></div></section>`;
 const inputs=$$('input',root);root.querySelector('#modelRead').onclick=()=>speak(root.innerText);
 function draw(){
  const [a,b]=simValues,r=m.calc(a,b);
  inputs.forEach((el,i)=>{$('#dial'+i).textContent=nf(simValues[i]);el.value=simValues[i]});
  const f=lang==='tr'?m.formula:m.formula.replace(/Çevre|Öğle yüksekliği|EBOB/g,match=>match==='EBOB'?'GCD':'y');
  $('#equation').innerHTML=`<span>${esc(f)}</span><strong>${nf(r)}</strong>`;
  $('#history').textContent=record?`①  ${record[0]} · ${record[1]} → ${nf(record[2])}     Δ ${nf(r-record[2])}`:'';
  plotModel(m,a,b,r);
 }
 inputs.forEach((input,i)=>{
  input.oninput=()=>{stopSpeak();mark();simValues[i]=+input.value;draw()};
 });
 $('#keepReading').onclick=()=>{
   if(curLab!==key)return;
   const r=m.calc(...simValues);
   if(record){if(record[0]!==simValues[0]||record[1]!==simValues[1]){mark(); $("#history").textContent="✓  "+$("#history").textContent;}else inputs[0].focus();return}
   record=[...simValues,r];draw();
   $('#keepReading').textContent=local('Karşılaştır','Compare','قارن','Berawird bike','Müqayisə et','Deňeşdir');
 };
 $('#labReset').onclick=()=>{record=null;simValues=null;modelPanel(u,m,root,read);$('#labReset').focus()};
 if(record)$('#keepReading').textContent=local('Karşılaştır','Compare','قارن','Berawird bike','Müqayisə et','Deňeşdir');
 draw();
}
function plotModel(m,a,b,r){
 const mode=m.view,T=Math.PI*2,D=T/360,teal='#58efd6',gold='#ffd076',pink='#ff8f94',blue='#87afff',white='#edfcff',muted='#597485';
 const norm=(v,c)=>(v-c[1])/(c[2]-c[1]),p=norm(a,m.controls[0]),q=norm(b,m.controls[1]);
 let h='';
 function path(d,c=teal,w=2,fill='none'){h+=`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`}
 const line=(x,y,u,v,c,w)=>path(`M${x} ${y}L${u} ${v}`,c,w);
 function dot(x,y,r,c=teal,stroke='none'){h+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.6"/>`}
 function box(x,y,w,l,c=teal){h+=`<rect x="${x}" y="${y}" width="${w}" height="${l}" rx="3" fill="${c}"/>`}
 function txt(x,y,s,c=white,size=14){h+=`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}" font-weight="650">${esc(s)}</text>`}
 function axes(x=200,y=110){line(14,y,386,y,muted);line(x,8,x,212,muted);txt(384,y-6,'x');txt(x+10,16,'y')}
 function curve(fn,color=teal){let d='';for(let i=0;i<=360;i++){const [x,y]=fn(i/360);d+=(i?'L':'M')+x+' '+y}path(d,color,3)}
 const polar=(x,y,r,t)=>[x+r*Math.cos(t),y+r*Math.sin(t)];
 const arc=(x,y,rad,start,end)=>path('M'+polar(x,y,rad,start)+'A'+rad+' '+rad+' 0 '+(end-start>Math.PI?1:0)+' 1 '+polar(x,y,rad,end),gold);
 switch(mode){
 case 'pyth':{let x=200-a*10,y=110+b*10;path(`M${x} ${y}h${20*a}L${x} ${y-20*b}Z`,teal,3,'#1e5364');path(`M${x} ${y-11}h11v11`,gold);txt(200,y+19,a);txt(x-13,110,b);txt(228,97,nf(r),gold);break}
 case 'wire':box(32,110-b*4,6*a,8*b,'#d99058');dot(32+6*a,110,4*b,'#ffcd91');txt(200,189,a+' m · '+b+' mm²');break;
 case 'eclipse':dot(40,110,33,gold);box(240,94,142,32,'#050f1c');dot(240,110,16,blue);dot(240,110+b,60,'none',muted);let moon=240-60*Math.cos(a*D);if(moon<240)box(moon,103+r,240-moon,14,'#07111f');dot(moon,110+r,7,white);break;
 case 'super':axes(40,175);path(`M40 175H${40+b*2.5}V45H365`,teal,4);dot(40+a*2.5,r?45:175,7,gold);txt(40+b*2.5,200,'Tc',gold);break;
 case 'geometry':{
 const ro=b*D, points=a===2?[[1,0,0],[-1,0,0]]:a===3?[[1,0,0],[-.5,.866,0],[-.5,-.866,0]]:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
 const radius=a===4?54:88;
 const pos=points.map(([x,y,z])=>[200+radius*(x*Math.cos(ro)+z*Math.sin(ro)),110+radius*(y*.85+.32*(z*Math.cos(ro)-x*Math.sin(ro))),z*Math.cos(ro)-x*Math.sin(ro)]).sort((u,v)=>u[2]-v[2]);
 for(const [x,y,z] of pos){line(200,110,x,y,blue,4);dot(x,y,12+z*3,teal)}dot(200,110,16,gold);txt(65,32,['','','sp','sp²','sp³'][a]);break}
 case 'career':case 'industry':case 'biotech':case 'classify':{
 const sets={career:[['Teleskop','Ultrason','Termometre'],['Termodinamik','Optik','Akustik']],industry:[['Cam','Kâğıt','Çimento'],['Selüloz','Kalker','Silis kumu']],biotech:[['Yoğurt','Enzimli deterjan','Bitki fidesi'],['Endüstriyel enzim','Fermantasyon','Doku kültürü']],classify:[['CH₄','CO₂','C₂H₅OH','CaCO₃','CH₃COOH','NaCl'],['Anorganik','Organik']]};
 let [left,right]=sets[mode];txt(200,55,left[a-1],teal,23);txt(200,112,r?'✓':'×',r?teal:pink,36);txt(200,170,right[mode==='classify'?b:b-1],gold,22);break}
 case 'blocks':for(let i=0;i<a;i++){for(let j=0;j<10;j++)box(40+i*23,36+j*15,17,13)}for(let j=0;j<b;j++)dot(288+j%3*28,66+Math.floor(j/3)*33,10,gold);break;
 case 'fraction':for(let i=0;i<a;i++){let j=Math.floor(i/b),x=30+j%4*94,y=27+Math.floor(j/4)*64;for(let k=0;k<b;k++)box(x+78*k/b,y,78/b-1,45,j*b+k<a?teal:muted)}break;
 case 'clock':case 'trig':case 'sector':case 'spin':case 'kepler':case 'orbit':{
  const radius=mode==='sector'?11*a:mode==='spin'?11*a:mode==='kepler'?22+70*p:mode==='orbit'?73:87;
  const theta=mode==='clock'?b*6-90:mode==='trig'?-(a+b):mode==='orbit'?a*360/365:mode==='kepler'?360*b/r:mode==='sector'?b:b*30;
  const [x,y]=polar(200,110,radius,theta*D);
  dot(200,110,radius,'#122e43',blue);
  if(mode==='sector'){if(b===360)dot(200,110,radius,teal);else path(`M200 110H${200+radius}A${radius} ${radius} 0 ${b>180?1:0} 1 ${x} ${y}Z`,teal,2,'#1c7b79')}
  if(mode==='clock'){for(let j=1;j<=12;j++)txt(...polar(200,115,72,(j*30-90)*D),j);line(200,110,...polar(200,110,43,(a*30+b/2-90)*D),gold,5)}
  if(mode==='trig'){axes();line(x,110,x,y,gold,4);txt(322,45,'sin '+(a+b)+'°',gold)}
  if(mode==='spin')line(x,y,x-5*b*Math.sin(theta*D),y+5*b*Math.cos(theta*D),gold,4);
  line(200,110,x,y,teal,2);dot(200,110,['orbit','kepler'].includes(mode)?18:4,gold);dot(x,y,mode==='orbit'?10:4,blue);
  if(mode==='orbit'){dot(x,y,23,'none',muted);dot(...polar(x,y,23,theta*D+Math.PI+r*D),4,white)}break}
 case 'polygon':{let d='';for(let i=0;i<a;i++)d+=(i?'L':'M')+polar(200,110,35+6*b,i*T/a-T/4);path(d+'Z',teal,3,'#1d4c59');break}
 case 'mirror':case 'circle':case 'number':case 'ineq':axes();
 if(mode==='mirror'){line(200-a*20,110-b*20,200+a*20,110-b*20,muted);dot(200+a*20,110-b*20,6);dot(200-a*20,110-b*20,6,gold)}
 else if(mode==='circle'){dot(200+b*18,110,a*18,'none',teal);dot(200+b*18,110,4,gold)}
 else{const k=mode==='number'?Math.min(15,160/Math.max(1,Math.abs(r),Math.abs(a))):18;
 if(mode==='ineq'){line(20,110,200+b*k,110,gold,5);dot(200+b*k,110,6,'#0d2132',gold);dot(200+a*k,110,4,teal)}
 else{line(200,100,200+a*k,100,teal,4);line(200+a*k,120,200+r*k,120,gold,4);dot(200+r*k,120,5,gold)}
 txt(200,172,a+(mode==='ineq'?' < ':' + ')+b)}
 break;
 case 'rect':case 'tri':case 'scale':case 'identity':case 'prism':{
  let w=a*18,l=b*18,x=200-w/2,y=110-l/2;
  if(mode==='tri')path(`M${x} ${y+l}h${w}l${-w/2} ${-l}Z`,teal,3,'#225065');
  else if(mode==='prism'){w=18+a*(curLab==='nano'?1:14);l=14*b;x=176-w/2;y=124-l/2;box(x,y,w,l,blue);path(`M${x} ${y}l38 -25h${w}l-38 25Z`,teal,2,teal);path(`M${x+w} ${y}l38 -25v${l}l-38 25Z`,gold,2,'#966c45')}
  else if(mode==='scale'){box(44,170-8*a,8*a,8*a,gold);box(175,170-8*a*b,8*a*b,8*a*b,teal)}
  else if(mode==='identity'){let u=14*a,v=14*b;box(110,20,u,u);box(110+u,20,v,u,gold);box(110,20+u,u,v,gold);box(110+u,20+u,v,v,blue)}
  else for(let i=0;i<a;i++)for(let j=0;j<b;j++)box(x+18*i,y+18*j,16,16);
  break}
 case 'angles':{let height=290/(1/Math.tan(a*D)+1/Math.tan(b*D)),k=Math.min(1,145/height),x=200-145*k,y=184-height*k;path(`M${x} 184h${290*k}L${x+height*k/Math.tan(a*D)} ${y}Z`,teal,3,'#18424d');txt(x,205,a+'°');txt(400-x,205,b+'°');txt(200,22,r+'°',gold);break}
 case 'prob':for(let i=0;i<a+b;i++)dot(43+i%8*44,40+Math.floor(i/8)*44,14,i<a?teal:gold);
 box(30,170,340,12,gold);box(30,170,340*r,12);txt(200,210,a+' / '+(a+b));break;
 case 'factors':for(let i=1;i<=60;i++)txt(35+(i-1)%10*36,32+Math.floor((i-1)/10)*31,i,a%i===0&&b%i===0?gold:a%i===0?teal:b%i===0?blue:muted,i===r?20:13);break;
 case 'series':for(let i=0;i<10;i++){let v=a+i*b;box(25+36*i,180-140*v/r,26,140*v/r);txt(38+36*i,170-140*v/r,v)}break;
 case 'logic':for(let j=0;j<2;j++){box(36,44+86*j,50,42,[a,b][j]?teal:muted);line(86,65+86*j,170,105,[a,b][j]?teal:muted,4);txt(61,71+86*j,[a,b][j],'#101b30')}dot(190,105,32,blue);txt(190,111,'AND','#112033');line(222,105,310,105,gold);dot(326,105,21,r?gold:muted);break;
 case 'plot':case 'quad':case 'area':case 'tangent':case 'decay':{
  const lo=mode==='quad'?-5:mode==='area'?0:mode==='tangent'?-6:m.controls[0][1],hi=mode==='quad'?5:mode==='area'?6:mode==='tangent'?6:m.controls[0][2];
  const fn=x=>mode==='quad'?a*x*x+b:mode==='area'?b*x*x:mode==='tangent'?x*x+(curLab==='diff'?b*x:0):m.calc(x,b);
  const vals=Array.from({length:101},(_,i)=>fn(lo+(hi-lo)*i/100)),mn=Math.min(...vals,0),mx=Math.max(...vals,1);
  const X=x=>26+346*(x-lo)/(hi-lo),Y=y=>186-151*(y-mn)/(mx-mn);
  axes(X(0),Y(0));
  if(mode==='area')for(let j=0;j<100;j++){let x=a*j/100;line(X(x),Y(0),X(x),Y(fn(x)),'#22616a',4)}
  curve(t=>{let x=lo+(hi-lo)*t;return [X(x),Y(fn(x))]});
  let v=mode==='quad'?2:a;
  if(mode==='tangent')line(X(lo),Y(fn(a)+r*(lo-a)),X(hi),Y(fn(a)+r*(hi-a)),gold,2);
  dot(X(v),Y(fn(v)),5,gold);txt(196,211,'('+v+' , '+nf(fn(v))+')',gold);break}
 case 'atom':{dot(200,110,21,pink);txt(200,115,'+'+a,'#0b1826');[2,8,8].forEach((n,j)=>{let count=Math.max(0,Math.min(n,b-[0,2,10][j]));dot(200,110,40+j*26,'none',muted);for(let i=0;i<count;i++)dot(...polar(200,110,40+j*26,T*i/count),5,teal)});txt(60,116,'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar'.split(' ')[a-1],gold,25);break}
 case 'dna':for(let i=0;i<a+b;i++){const y=15+190*i/(a+b-1),x=200+83*Math.cos(3*i/(a+b)*Math.PI);for(let j=0;j<(i<a?2:3);j++)line(x,y+j*3,400-x,y+j*3,muted,1.5);dot(x,y+2,5,i<a?gold:teal);dot(400-x,y+2,5,i<a?blue:pink);txt(62,y+5,i<a?'A':'G',white,11);txt(338,y+5,i<a?'T':'C',white,11)}break;
 case 'gene':for(let i=0;i<4;i++){let x=61+i%2*142,y=20+Math.floor(i/2)*92;box(x,y,136,86,[teal,blue,blue,gold][i]);txt(x+68,y+34,['AA','Aa','aA','aa'][i],'#102334',19);txt(x+68,y+61,nf([a*b,(100-a)*b,a*(100-b),(100-a)*(100-b)][i]/100)+'%','#102334')}break;
 case 'chain':case 'organic':{
 const n=a,step=260/Math.max(n,2);for(let j=0;j<n;j++){let x=30+j*step,y=101+24*(j%2);if(j<n-1)for(let k=0;k<1+(j===0&&mode==='chain'?b:0);k++)line(x,y+k*5,x+step,226-y+k*5,muted,3);dot(x,y,10,teal);txt(x,y+4,'C','#102334',12)}
 if(mode==='organic')txt(330,115,['','–OH','–OCH₃','–CHO','–COCH₃','–COOH','–COOCH₃','–Cl'][b],gold,16);else txt(200,184,'C'+a+' H'+r,gold,19);break}
 case 'phase':case 'gas':case 'solution':case 'tank':case 'heat':{
 let y=mode==='gas'?172-144*q:mode==='solution'?176-140*q:mode==='tank'&&curLab==='fluid'?178-154*p:65;
 box(96,y,208,195-y,mode==='heat'?'hsl('+Math.round(220-2.3*r)+' 65% 53%)':mode==='solution'?'rgba(63,205,255,'+(.14+.8*Math.min(r/2,1))+')':'#185179');
 path('M95 23V196H305V23',blue,3);
 if(mode==='gas')box(92,y-5,216,9,gold);
 if(curLab==='density')box(177,r>1?149:r===1?108:y-46+46*r,46,46,gold);
 if(mode==='phase'||mode==='gas'||mode==='solution'){
 const solid=mode==='phase'&&r<0,vapor=mode==='gas'||mode==='phase'&&r>100;
 if(mode==='phase')txt(200,18,r===0?'H₂O (s + l)':r===100?'H₂O (l + g)':solid?'H₂O (s)':vapor?'H₂O (g)':'H₂O (l)',white);
 for(let i=0;i<(mode==='solution'?a*4:48);i++)dot(solid?119+23*(i%8):106+(i*67%188),solid?181-18*Math.floor(i/8):vapor&&mode==='phase'?28+i*43%154:y+9+(i*0.617%1)*(176-y),4,vapor?gold:teal)}
 if(mode==='gas')txt(340,112,a+' K',gold);
 if(curLab==='fluid')for(let i=0;i<4;i++)line(307,y+(190-y)*i/3,307+i*(190-y)*b/11000,y+(190-y)*i/3,gold,3);break}
 case 'ray':{box(20,110,360,98,'#234562');const rot=curLab==='mirror'?b*D:0;h+='<g transform="rotate('+rot/D+' 200 110)">';line(40,110,360,110,blue,4);line(200,10,200,210,muted);line(200,110,...polar(200,110,100,-T/4-a*D),gold,4);line(200,110,...polar(200,110,100,curLab==='mirror'?-T/4+r*D:T/4-r*D),teal,4);h+='</g>';break}
 case 'lens':{let k=155/Math.max(r,b);line(20,110,380,110,muted);line(200,18,200,202,teal,6);let height=Math.min(72,72*b/r);line(200-b*k,110,200-b*k,110-height,gold,5);line(200+r*k,110,200+r*k,110+height*r/b,blue,5);path(`M${200-b*k} ${110-height}H200L${200+r*k} ${110+height*r/b}Z`,gold,1.5);dot(200+a*k,110,4);dot(200-a*k,110,4);break}
 case 'light':case 'shadow':{let x=mode==='shadow'?26+3.4*b:80+280*q;let v=mode==='shadow'?Math.min(99,r):80;dot(26,110,12,gold);path(`M26 110L366 ${110-v}v${2*v}Z`,'#faca70',1,'#604f36');line(x,110-v*(x-26)/340,x,110+v*(x-26)/340,white,6);if(mode==='light')dot(x,110,Math.min(55,6+Math.sqrt(r)*6),gold);break}
 case 'sun':line(22,177,378,177,muted,4);line(180,177,...polar(180,177,151,-r*D),gold);dot(...polar(180,177,151,-r*D),14,gold);break;
 case 'magnet':case 'charge':for(let j=0;j<2;j++){const v=[a,b][j];dot(93+214*j,110,44,v>0?pink:blue);txt(93+214*j,118,mode==='magnet'?(v?'N':'S'):(v>0?'+':'')+v,'#112037',22)}txt(200,118,r>0?'←  →':r<0?'→  ←':'0',gold,24);break;
 case 'spring':{let y=92+r/6;line(148,20,252,20,white,5);curve(t=>[200+17*Math.sin(t*16*T),20+(y-20)*t]);box(172,y,56,26,gold);break}
 case 'lever':path('M177 158L200 124L223 158Z',blue,2,blue);line(45,120,355,120,teal,7);line(200-23*b,116,200-23*b,105-2*a,gold,6);txt(200-23*b,96-2*a,'F');break;
 case 'motion':{const x=50+288*Math.min(1,r/(curLab==='newton'?50:curLab==='work'?400:500));line(20,151,380,151,muted,3);box(x-24,105,48,34);dot(x-14,141,9,gold);dot(x+14,141,9,gold);line(30,81,x,81,gold,3);break}
 case 'pend':{const l=45+10*a;line(120,25,280,25,blue,5);arc(200,25,l,Math.PI/2-.3,Math.PI/2+.3);const v=polar(200,25,l,Math.PI/2+.15);line(200,25,...v);dot(...v,12,gold);txt(200,205,nf(r)+' s');break}
 case 'sine':case 'pulse':case 'photon':case 'pigment':{const cycles=curLab==='doppler'?r/140:curLab==='lambda'?a:mode==='photon'||mode==='pigment'?2400/a:2+p*6;
 const color=mode==='pigment'?'hsl('+(270-270*p)+' 90% '+(15+q*60)+'%)':teal;
 line(20,110,380,110,muted);curve(t=>[20+360*t,110-(curLab==='sound'?7*b:50)*Math.sin(T*cycles*t)],color);
 if(curLab==='photon'){box(20,175,360,10,gold);if(r>0)dot(305,171-r*22,7,gold)}break}
 case 'plant':box(158,171,84,31,'#a3654a');line(200,171,200,137-100*Math.min(r/100,1),teal,5);for(let i=0;i<2+Math.round(Math.min(8,r/13));i++){let x=i%2?1:-1,y=155-12*i;path(`M200 ${y}q${x*9} -33 ${x*54} -24q${-x*9} 32 ${-x*54} 24`,teal,1,i%2?'#319d82':'#73d796')}dot(315,43,9+17*p,gold);break;
 case 'layers':for(let i=0;i<5;i++)box(48,175-i*(8+r/45),304,7+r/45,[gold,'#936551','#c08d60','#bfab90',teal][i]);break;
 case 'food':for(let i=0;i<4;i++){let w=286-64*i;box(200-w/2,164-42*i,w,35,[teal,blue,gold,pink][i]);txt(200,186-42*i,nf(a*(b/100)**i)+' kJ','#102334')}break;
 case 'pair':{const k=140/Math.max(1,Math.abs(a),Math.abs(b));[a,b].forEach((v,i)=>{box(84+i*151,179-Math.abs(v)*k,80,Math.abs(v)*k,i?gold:teal);txt(124+i*151,166-Math.abs(v)*k,v)});if(curLab==='avg')line(40,179-r*k,360,179-r*k,pink,3);break}
 default:[p,q].forEach((v,i)=>{box(34,42+52*i,330,20,muted);box(34,42+52*i,1+329*v,20,i?gold:teal);txt(200,34+i*52,i?b:a)});txt(200,175,nf(r),white,26);
 }
 $('#scene').setAttribute('class',mode);$('#scene').style.setProperty('--period',(175000/Math.max(1,a))+'ms');
 $('#scene').innerHTML=h;
}
