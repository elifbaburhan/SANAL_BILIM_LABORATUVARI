/* Matematik Labı: parabol, türev (teğet) ve integral (Riemann) — saf canvas */
import { ST } from "../core/state.js";
import { LANGS, t, translations } from "../core/i18n.js";
import { showTab } from "../core/router.js";
import { speak, stopSpeak, tts } from "../core/tts.js";
import { $, $$, esc, store } from "../core/utils.js";
import { UNIT_BY_ID } from "./curriculum.js";
import { logAct } from "./profiles.js";

export var math;
export var NEWK5 = {
  subMath: ["Matematik", "Maths", "الرياضيات", "Matematîk", "Riyaziyyat", "Matematika"],
  subj_sci: ["Fen Bilimleri", "Science", "العلوم", "Zanist", "Təbiət elmləri", "Tebigy ylymlar"],
  subj_math: ["Matematik", "Mathematics", "الرياضيات", "Matematîk", "Riyaziyyat", "Matematika"],
  mathTitle: ["Matematik Labı: Grafik Atölyesi", "Maths Lab: Graph Workshop", "مختبر الرياضيات: ورشة الرسوم البيانية", "Laboratuara Matematîkê: Atolyeya Grafîkan", "Riyaziyyat Laboratoriyası: Qrafik Emalatxanası", "Matematika Barlaghanasy: Grafik Ussahanasy"],
  mathGuide: ["Kaydırıcılarla katsayıları değiştir; grafik, denklem ve hesaplar anında güncellenir. Üstteki düğmelerle parabol, türev ve integral araçları arasında geç.", "Move the sliders to change the coefficients; the graph, equation and results update instantly. Use the buttons above to switch between the parabola, derivative and integral tools.", "حرّك المنزلقات لتغيير المعاملات؛ يتحدّث الرسم والمعادلة والنتائج فورًا. استخدم الأزرار في الأعلى للتنقل بين أدوات القطع المكافئ والمشتقة والتكامل.", "Bi şemitokan rêjeyan biguherîne; grafîk, hevkêşe û encam yekser nû dibin. Bi bişkokên jorîn di navbera amûrên parabol, derîvat û întegralê de derbas bibe.", "Sürgülərlə əmsalları dəyiş; qrafik, tənlik və nəticələr dərhal yenilənir. Yuxarıdakı düymələrlə parabola, törəmə və inteqral alətləri arasında keç.", "Süýşürgiçler bilen koeffisiýentleri üýtget; grafik, deňleme we netijeler derrew täzelenýär. Ýokardaky düwmeler bilen parabola, önüm we integral gurallarynyň arasynda geç."],
  mModeLbl: ["Grafik aracı", "Graph tool", "أداة الرسم", "Amûra grafîkê", "Qrafik aləti", "Grafik guraly"],
  mModeParabola: ["Doğrusal & Parabol", "Linear & Parabola", "خطي وقطع مكافئ", "Xêzikî û Parabol", "Xətti və Parabola", "Çyzykly we Parabola"],
  mModeDeriv: ["Türev (Teğet)", "Derivative (Tangent)", "المشتقة (المماس)", "Derîvat (Tanjant)", "Törəmə (Toxunan)", "Önüm (Galtaşýan)"],
  mModeInt: ["İntegral (Alan)", "Integral (Area)", "التكامل (المساحة)", "Întegral (Rûber)", "İnteqral (Sahə)", "Integral (Meýdan)"],
  mCanvasLbl: ["Koordinat düzleminde grafik", "Graph on the coordinate plane", "رسم بياني على المستوى الإحداثي", "Grafîk li ser rûberê koordînatan", "Koordinat müstəvisində qrafik", "Koordinat tekizliginde grafik"],
  mEq: ["Denklem", "Equation", "المعادلة", "Hevkêşe", "Tənlik", "Deňleme"],
  mVertex: ["Tepe noktası (r, k)", "Vertex (r, k)", "الرأس (r, k)", "Lûtke (r, k)", "Təpə nöqtəsi (r, k)", "Depe nokady (r, k)"],
  mDisc: ["Diskriminant (Δ)", "Discriminant (Δ)", "المميّز (Δ)", "Dîskrîmînant (Δ)", "Diskriminant (Δ)", "Diskriminant (Δ)"],
  mRoots: ["Kökler (x eksenini kestiği yer)", "Roots (x-intercepts)", "الجذور (التقاطع مع محور x)", "Kok (birîna tewreya x)", "Köklər (x oxunu kəsdiyi yer)", "Kökler (x okuny kesýän ýeri)"],
  mNoRoot: ["Gerçek kök yok", "No real roots", "لا جذور حقيقية", "Koka rastîn tune", "Həqiqi kök yoxdur", "Hakyky kök ýok"],
  mDouble: ["çift kök", "double root", "جذر مكرر", "koka ducar", "təkrar kök", "goşa kök"],
  mAllRoots: ["Her x bir köktür (y = 0)", "Every x is a root (y = 0)", "كل x جذر (y = 0)", "Her x kok e (y = 0)", "Hər x kökdür (y = 0)", "Her x kökdür (y = 0)"],
  mLinear: ["Doğrusal grafik (a = 0)", "Linear graph (a = 0)", "رسم خطي (a = 0)", "Grafîka xêzikî (a = 0)", "Xətti qrafik (a = 0)", "Çyzykly grafik (a = 0)"],
  mSlope: ["Eğim (m)", "Slope (m)", "الميل (m)", "Xwarbûn (m)", "Meyl (m)", "Ýapgytlyk (m)"],
  mYint: ["y eksenini kestiği nokta", "y-intercept", "نقطة التقاطع مع محور y", "Birîna tewreya y", "y oxunu kəsdiyi nöqtə", "y okuny kesýän nokat"],
  mPoint: ["Nokta (x₀)", "Point (x₀)", "النقطة (x₀)", "Xal (x₀)", "Nöqtə (x₀)", "Nokat (x₀)"],
  mFx0: ["Fonksiyon değeri f(x₀)", "Function value f(x₀)", "قيمة الدالة f(x₀)", "Nirxa fonksîyonê f(x₀)", "Funksiyanın qiyməti f(x₀)", "Funksiýanyň bahasy f(x₀)"],
  mDeriv: ["Anlık eğim f'(x₀) = 2a·x₀ + b", "Instantaneous slope f'(x₀) = 2a·x₀ + b", "الميل اللحظي f'(x₀) = 2a·x₀ + b", "Xwarbûna demî f'(x₀) = 2a·x₀ + b", "Ani meyl f'(x₀) = 2a·x₀ + b", "Pursatlaýyn ýapgytlyk f'(x₀) = 2a·x₀ + b"],
  mTangent: ["Teğet doğrusu", "Tangent line", "خط المماس", "Xeta tanjantê", "Toxunan xətt", "Galtaşýan çyzyk"],
  mLower: ["Alt sınır (x₁)", "Lower limit (x₁)", "الحد الأدنى (x₁)", "Sînorê jêrîn (x₁)", "Aşağı sərhəd (x₁)", "Aşaky çäk (x₁)"],
  mUpper: ["Üst sınır (x₂)", "Upper limit (x₂)", "الحد الأعلى (x₂)", "Sînorê jorîn (x₂)", "Yuxarı sərhəd (x₂)", "Ýokarky çäk (x₂)"],
  mRects: ["Dikdörtgen sayısı (n)", "Number of rectangles (n)", "عدد المستطيلات (n)", "Hejmara çargoşeyan (n)", "Düzbucaqlıların sayı (n)", "Gönüburçluklaryň sany (n)"],
  mRule: ["Yükseklik noktası", "Sample point", "نقطة الارتفاع", "Xala bilindiyê", "Hündürlük nöqtəsi", "Beýiklik nokady"],
  mLeft: ["Sol uç", "Left end", "الطرف الأيسر", "Dawiya çepê", "Sol uc", "Çep uç"],
  mMidR: ["Orta nokta", "Midpoint", "نقطة المنتصف", "Xala navîn", "Orta nöqtə", "Orta nokat"],
  mRight: ["Sağ uç", "Right end", "الطرف الأيمن", "Dawiya rastê", "Sağ uc", "Sag uç"],
  mRiemann: ["Riemann toplamı (yaklaşık)", "Riemann sum (approx.)", "مجموع ريمان (تقريبي)", "Komkirina Riemann (nêzîkî)", "Riman cəmi (təqribi)", "Riman jemi (takmynan)"],
  mExact: ["Kesin belirli integral", "Exact definite integral", "التكامل المحدد الدقيق", "Întegrala diyarkirî ya rast", "Dəqiq müəyyən inteqral", "Takyk kesgitli integral"],
  mDiff: ["Fark (hata)", "Difference (error)", "الفرق (الخطأ)", "Cudahî (çewtî)", "Fərq (xəta)", "Tapawut (ýalňyşlyk)"],
  mReset: ["Sıfırla", "Reset", "إعادة الضبط", "Ji nû ve", "Sıfırla", "Täzeden"],
  mDrag: ["İpucu: Türev modunda grafiğe dokunup sürükleyerek x₀ noktasını taşıyabilirsin.", "Tip: in derivative mode, touch and drag on the graph to move x₀.", "تلميح: في وضع المشتقة، المس الرسم واسحب لتحريك x₀.", "Şîret: Di moda derîvatê de, grafîkê bitikîne û bikişîne da ku x₀ bilivînî.", "İpucu: Törəmə rejimində qrafikə toxunub sürüşdürərək x₀-ı hərəkət etdirə bilərsən.", "Maslahat: Önüm režiminde x₀ nokadyny süýşürmek üçin grafige basyp çek."],
  mathWhatTitle: ["Bu grafikte ne oluyor?", "What is happening in this graph?", "ماذا يحدث في هذا الرسم؟", "Di vê grafîkê de çi diqewime?", "Bu qrafikdə nə baş verir?", "Bu grafikde näme bolýar?"],
  mathListen: ["Sesli Dinle", "Listen", "استمع", "Guhdarî bike", "Səsli dinlə", "Diňle"],
  mWhatUp: ["Bu bir parabol: a pozitif olduğu için kolları yukarı bakar ve en alçak noktası olan tepe noktası ({r}, {k}) olur.", "This is a parabola: because a is positive its arms open upwards and its lowest point, the vertex, is ({r}, {k}).", "هذا قطع مكافئ: لأن a موجب تتجه ذراعاه إلى الأعلى وأدنى نقطة فيه، أي الرأس، هي ({r}, {k}).", "Ev parabol e: ji ber ku a erênî ye milên wê ber bi jor ve ne û xala wê ya herî nizm, lûtke, ({r}, {k}) e.", "Bu parabola: a müsbət olduğu üçün qolları yuxarı baxır və ən aşağı nöqtəsi olan təpə nöqtəsi ({r}, {k}) olur.", "Bu parabola: a položitel bolany üçin şahalary ýokary seredýär we iň pes nokady bolan depe nokady ({r}, {k})."],
  mWhatDown: ["Bu bir parabol: a negatif olduğu için kolları aşağı bakar ve en yüksek noktası olan tepe noktası ({r}, {k}) olur.", "This is a parabola: because a is negative its arms open downwards and its highest point, the vertex, is ({r}, {k}).", "هذا قطع مكافئ: لأن a سالب تتجه ذراعاه إلى الأسفل وأعلى نقطة فيه، أي الرأس، هي ({r}, {k}).", "Ev parabol e: ji ber ku a neyînî ye milên wê ber bi jêr ve ne û xala wê ya herî bilind, lûtke, ({r}, {k}) e.", "Bu parabola: a mənfi olduğu üçün qolları aşağı baxır və ən yuxarı nöqtəsi olan təpə nöqtəsi ({r}, {k}) olur.", "Bu parabola: a otrisatel bolany üçin şahalary aşak seredýär we iň ýokary nokady bolan depe nokady ({r}, {k})."],
  mWhatD2: ["Δ = {d} pozitif olduğundan grafik x eksenini iki noktada keser; bunlar denklemin kökleridir.", "Δ = {d} is positive, so the graph crosses the x-axis at two points; these are the roots of the equation.", "Δ = {d} موجب، لذا يقطع الرسم محور x في نقطتين؛ وهما جذرا المعادلة.", "Δ = {d} erênî ye, loma grafîk tewreya x di du xalan de dibire; ev kokên hevkêşeyê ne.", "Δ = {d} müsbət olduğundan qrafik x oxunu iki nöqtədə kəsir; bunlar tənliyin kökləridir.", "Δ = {d} položitel bolany üçin grafik x okuny iki nokatda kesýär; bular deňlemäniň kökleridir."],
  mWhatD1: ["Δ = 0 olduğundan grafik x eksenine yalnızca tepe noktasında dokunur (çift kök).", "Δ = 0, so the graph only touches the x-axis at its vertex (a double root).", "Δ = 0، لذا يلمس الرسم محور x عند الرأس فقط (جذر مكرر).", "Δ = 0 e, loma grafîk tenê li lûtkeyê dest dide tewreya x (koka ducar).", "Δ = 0 olduğundan qrafik x oxuna yalnız təpə nöqtəsində toxunur (təkrar kök).", "Δ = 0 bolany üçin grafik x okuna diňe depe nokadynda degýär (goşa kök)."],
  mWhatD0: ["Δ = {d} negatif olduğundan grafik x eksenini hiç kesmez; denklemin gerçek kökü yoktur.", "Δ = {d} is negative, so the graph never crosses the x-axis; the equation has no real roots.", "Δ = {d} سالب، لذا لا يقطع الرسم محور x أبدًا؛ لا جذور حقيقية للمعادلة.", "Δ = {d} neyînî ye, loma grafîk qet tewreya x nabire; koka rastîn a hevkêşeyê tune.", "Δ = {d} mənfi olduğundan qrafik x oxunu heç kəsmir; tənliyin həqiqi kökü yoxdur.", "Δ = {d} otrisatel bolany üçin grafik x okuny hiç kesmeýär; deňlemäniň hakyky köki ýok."],
  mWhatLin: ["a = 0 olduğu için grafik bir doğrudur; eğimi m = {m}, yani x bir birim artınca y {m2} birim değişir.", "Because a = 0 the graph is a straight line; its slope is m = {m}, so when x increases by one, y changes by {m2}.", "لأن a = 0 فالرسم خط مستقيم؛ ميله m = {m}، أي عندما تزيد x بوحدة تتغير y بمقدار {m2}.", "Ji ber ku a = 0 grafîk xetek rast e; xwarbûna wê m = {m} e, yanî dema x yek zêde dibe y {m2} diguhere.", "a = 0 olduğu üçün qrafik düz xətdir; meyli m = {m}, yəni x bir vahid artanda y {m2} vahid dəyişir.", "a = 0 bolany üçin grafik göni çyzykdyr; ýapgytlygy m = {m}, ýagny x bir birlik artanda y {m2} birlik üýtgeýär."],
  mWhatLin2: ["Doğru y eksenini (0, {c}) noktasında keser; b büyüdükçe doğru dikleşir.", "The line crosses the y-axis at (0, {c}); the larger b is, the steeper the line.", "يقطع الخط محور y عند (0, {c})؛ وكلما كبر b ازداد ميل الخط.", "Xet tewreya y li (0, {c}) dibire; çiqas b mezin bibe, xet ewqas hiltir dibe.", "Xətt y oxunu (0, {c}) nöqtəsində kəsir; b böyüdükcə xətt dikləşir.", "Çyzyk y okuny (0, {c}) nokatda kesýär; b ulaldygyça çyzyk dikleşýär."],
  mWhatDer1: ["Teğet doğrusu eğriye x₀ = {x} noktasında yalnızca dokunur; eğimi o andaki değişim hızını gösterir: f'(x₀) = {m}.", "The tangent line just touches the curve at x₀ = {x}; its slope shows the rate of change at that instant: f'(x₀) = {m}.", "يلمس خط المماس المنحنى عند x₀ = {x} فقط؛ ويبيّن ميله معدل التغير في تلك اللحظة: f'(x₀) = {m}.", "Xeta tanjantê tenê li x₀ = {x} dest dide xêzê; xwarbûna wê leza guhertinê ya wê demê nîşan dide: f'(x₀) = {m}.", "Toxunan xətt əyriyə yalnız x₀ = {x} nöqtəsində toxunur; meyli həmin andakı dəyişmə sürətini göstərir: f'(x₀) = {m}.", "Galtaşýan çyzyk egrä diňe x₀ = {x} nokatda degýär; ýapgytlygy şol pursatdaky üýtgeýiş tizligini görkezýär: f'(x₀) = {m}."],
  mWhatDerP: ["Eğim pozitif olduğu için fonksiyon bu noktada artıyor (grafik yükseliyor).", "The slope is positive, so the function is increasing at this point (the graph is rising).", "الميل موجب، لذا الدالة متزايدة عند هذه النقطة (الرسم يصعد).", "Xwarbûn erênî ye, loma fonksîyon li vê xalê zêde dibe (grafîk bilind dibe).", "Meyl müsbət olduğu üçün funksiya bu nöqtədə artır (qrafik yüksəlir).", "Ýapgytlyk položitel bolany üçin funksiýa bu nokatda artýar (grafik ýokarlanýar)."],
  mWhatDerN: ["Eğim negatif olduğu için fonksiyon bu noktada azalıyor (grafik alçalıyor).", "The slope is negative, so the function is decreasing at this point (the graph is falling).", "الميل سالب، لذا الدالة متناقصة عند هذه النقطة (الرسم ينزل).", "Xwarbûn neyînî ye, loma fonksîyon li vê xalê kêm dibe (grafîk nizm dibe).", "Meyl mənfi olduğu üçün funksiya bu nöqtədə azalır (qrafik enir).", "Ýapgytlyk otrisatel bolany üçin funksiýa bu nokatda kemelýär (grafik aşaklaýar)."],
  mWhatDer0: ["Eğim sıfır: teğet yataydır; burası fonksiyonun tepe (ekstremum) noktasıdır.", "The slope is zero: the tangent is horizontal; this is the function's turning (extremum) point.", "الميل صفر: المماس أفقي؛ هذه نقطة القيمة القصوى للدالة.", "Xwarbûn sifir e: tanjant asoyî ye; ev xala zivirînê (ekstremum) ya fonksîyonê ye.", "Meyl sıfırdır: toxunan üfüqidir; bura funksiyanın ekstremum nöqtəsidir.", "Ýapgytlyk nol: galtaşýan keseligine; bu funksiýanyň ekstremum nokadydyr."],
  mWhatInt1: ["Eğri ile x ekseni arasındaki alan {n} dikdörtgenle yaklaşık {r} olarak bulundu; kesin belirli integral ise {e}.", "Using {n} rectangles, the area between the curve and the x-axis is about {r}; the exact definite integral is {e}.", "باستخدام {n} مستطيلات تقارب المساحة بين المنحنى ومحور x القيمة {r}؛ أما التكامل المحدد الدقيق فهو {e}.", "Bi {n} çargoşeyan rûbera di navbera xêz û tewreya x de nêzîkî {r} hat dîtin; întegrala diyarkirî ya rast {e} ye.", "{n} düzbucaqlı ilə əyri və x oxu arasındakı sahə təqribən {r} tapıldı; dəqiq müəyyən inteqral isə {e}-dir.", "{n} gönüburçluk bilen egri bilen x okunyň arasyndaky meýdan takmynan {r} tapyldy; takyk kesgitli integral bolsa {e}."],
  mWhatInt2: ["Dikdörtgen sayısını artırdıkça Riemann toplamı kesin değere yaklaşır; x ekseninin altında kalan alan negatif sayılır.", "As you increase the number of rectangles, the Riemann sum gets closer to the exact value; area below the x-axis counts as negative.", "كلما زاد عدد المستطيلات اقترب مجموع ريمان من القيمة الدقيقة؛ وتُحسب المساحة تحت محور x سالبة.", "Çiqas hejmara çargoşeyan zêde bibe, komkirina Riemann ewqas nêzîkî nirxa rast dibe; rûbera binê tewreya x neyînî tê hesibandin.", "Düzbucaqlıların sayını artırdıqca Riman cəmi dəqiq qiymətə yaxınlaşır; x oxunun altında qalan sahə mənfi sayılır.", "Gönüburçluklaryň sanyny artdyrdygyňça Riman jemi takyk baha ýakynlaşýar; x okunyň aşagyndaky meýdan otrisatel hasaplanýar."],
  /* Müfredat kartları ve Veli Köşesi */
  uQuick: ["Hızlı soru", "Quick question", "سؤال سريع", "Pirsa bilez", "Sürətli sual", "Çalt sorag"],
  uAnswer: ["Cevabı göster", "Show answer", "أظهر الإجابة", "Bersivê nîşan bide", "Cavabı göstər", "Jogaby görkez"],
  uSource: ["Kaynak", "Source", "المصدر", "Çavkanî", "Mənbə", "Çeşme"],
  uProgram: ["Öğretim programı", "Curriculum", "المنهج", "Bername", "Tədris proqramı", "Okuw maksatnamasy"],
  uNoLab: ["Bu ünite deney gerektirmiyor: özeti oku, hızlı soruyu çöz.", "This unit needs no experiment: read the summary and try the quick question.", "هذه الوحدة لا تحتاج إلى تجربة: اقرأ الملخص وحلّ السؤال السريع.", "Ev yekîne ceribandinê naxwaze: kurteyê bixwîne û pirsa bilez çareser bike.", "Bu bölmə təcrübə tələb etmir: xülasəni oxu, sürətli sualı həll et.", "Bu bölüm tejribe talap etmeýär: gysga mazmuny oka, çalt soragy çöz."],
  parentUnitsTitle: ["Çocuğunuzun sınıfındaki konular", "Topics in your child's grade", "مواضيع صف طفلك", "Mijarên pola zarokê we", "Uşağınızın sinfindəki mövzular", "Çagaňyzyň synpyndaky mowzuklar"],
  parentUnitsIntro: ["Bir ünite seçin: sade açıklamayı okuyun ve evdeki basit etkinliği birlikte deneyin.", "Choose a unit: read the plain explanation and try the simple home activity together.", "اختر وحدة: اقرأ الشرح المبسّط وجرّبا معًا النشاط المنزلي البسيط.", "Yekîneyekê hilbijêrin: ravekirina sade bixwînin û çalakiya malê ya hêsan bi hev re biceribînin.", "Bir bölmə seçin: sadə izahı oxuyun və evdəki sadə fəaliyyəti birlikdə sınayın.", "Bir bölüm saýlaň: ýönekeý düşündirişi okaň we öýdäki ýönekeý işi bilelikde synap görüň."],
  parentUnitSel: ["Ünite", "Unit", "الوحدة", "Yekîne", "Bölmə", "Bölüm"],
  parentAbout: ["Bu konu ne anlatıyor?", "What is this topic about?", "عمّ يتحدث هذا الموضوع؟", "Ev mijar li ser çi ye?", "Bu mövzu nədən bəhs edir?", "Bu mowzuk näme hakda?"],
  parentHome: ["Evde birlikte deneyin", "Try it together at home", "جرّباها معًا في المنزل", "Li malê bi hev re biceribînin", "Evdə birlikdə sınayın", "Öýde bilelikde synap görüň"]
};
export var MATH_MODES = ["parabola", "derivative", "integral"];
export var MATH_DEF = { a: 1, b: 0, c: -4, x0: 1, x1: -1, x2: 2, n: 8 };
export var MX = 10;

/* =====================================================================
   MATEMATİK LABI — saf HTML5 <canvas> grafik aracı (harici kütüphane yok)
   Modlar: Doğrusal & Parabol (y = ax² + bx + c) · Türev (teğet) · İntegral (Riemann)
   ===================================================================== */

                                              // görünür x aralığı [-10, 10]
export function mVal(id) { return +$("#m_" + id).value; }
export function mathState() {
  return { a: mVal("a"), b: mVal("b"), c: mVal("c"), x0: mVal("x0"), x1: mVal("x1"), x2: mVal("x2"), n: Math.round(mVal("n")) };
}
export function fxOf(s, x) { return s.a * x * x + s.b * x + s.c; }
export function FxOf(s, x) { return s.a * x * x * x / 3 + s.b * x * x / 2 + s.c * x; } // ters türev
/* Sayı biçimi: Türkçe/Azerice/Türkmence/Kürtçede ondalık virgül, eksi işareti “−” */
export function mNum(v, d) {
  if (!isFinite(v)) return "—";
  var r = Math.round(v * Math.pow(10, d === undefined ? 2 : d)) / Math.pow(10, d === undefined ? 2 : d);
  if (Object.is(r, -0)) r = 0;
  var s = String(Math.abs(r));
  if (["tr", "az", "tk", "ku"].indexOf(ST.lang) >= 0) s = s.replace(".", ",");
  return (r < 0 ? "−" : "") + s;
}
/* y = ax² + bx + c → okunaklı denklem metni (katsayı 1 yazılmaz, 0 terimler atlanır) */
export function mEquation(s) {
  var parts = [];
  [[s.a, "x²"], [s.b, "x"], [s.c, ""]].forEach(function (p) {
    var k = p[0]; if (!k) return;
    var abs = Math.abs(k), body = (abs === 1 && p[1] ? "" : mNum(abs)) + p[1];
    parts.push(parts.length ? (k < 0 ? " − " : " + ") + body : (k < 0 ? "−" : "") + body);
  });
  return "y = " + (parts.join("") || "0");
}
export function mathColors() {
  var cs = getComputedStyle(document.body), hc = document.body.classList.contains("hc");
  var v = function (n, d) { return (cs.getPropertyValue(n) || "").trim() || d; };
  return hc ? { bg: "#000", grid: "#3d3d3d", axis: "#fff", text: "#fff", curve: "#ffd400", tan: "#5cff9d", pt: "#ff6b6b",
      pos: "rgba(92,255,157,.35)", neg: "rgba(255,107,107,.40)", rect: "#fff", rectFill: "rgba(255,255,255,.12)", font: cs.fontFamily }
    : { bg: v("--card", "#f6f9fa"), grid: "rgba(95,113,128,.20)", axis: v("--ink2", "#3c4d5a"), text: v("--muted", "#5f7180"), curve: "#2f6fd6", tan: "#d9472b", pt: "#b83227",
      pos: "rgba(47,158,111,.26)", neg: "rgba(184,50,39,.20)", rect: "rgba(37,89,92,.85)", rectFill: "rgba(47,111,115,.10)", font: cs.fontFamily };
}
/* Canvas boyutu kapsayıcıya göre (yüksek DPI ekranlarda keskin çizim) */
export function mathSize() {
  var cv = $("#mathCanvas"), box = cv.parentNode, w = Math.max(260, Math.floor(box.clientWidth)), h = Math.round(Math.min(560, Math.max(260, w * 0.8)));
  var dpr = window.devicePixelRatio || 1;
  if (w !== math.w || h !== math.h || cv.width !== Math.round(w * dpr)) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + "px";
    math.w = w; math.h = h;
  }
  return dpr;
}
export function drawMath() {
  var cv = $("#mathCanvas"); if (!cv || $("#panel-math").hidden) return;
  var dpr = mathSize(), W = math.w, H = math.h, ctx = cv.getContext("2d"), col = mathColors(), s = mathState();
  var MY = MX * H / W, sx = W / (2 * MX), sy = H / (2 * MY);
  var X = function (x) { return (x + MX) * sx; }, Y = function (y) { return (MY - y) * sy; };
  var dys = document.body.classList.contains("dys");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = col.bg; ctx.fillRect(0, 0, W, H);
  // Izgara
  ctx.lineWidth = 1; ctx.strokeStyle = col.grid; ctx.beginPath();
  for (var gx = -MX; gx <= MX; gx++) { ctx.moveTo(Math.round(X(gx)) + .5, 0); ctx.lineTo(Math.round(X(gx)) + .5, H); }
  for (var gy = Math.ceil(-MY); gy <= MY; gy++) { ctx.moveTo(0, Math.round(Y(gy)) + .5); ctx.lineTo(W, Math.round(Y(gy)) + .5); }
  ctx.stroke();
  // İntegral: eğri ile x ekseni arasındaki alan (üstü yeşil, altı kırmızı tonlu)
  if (math.mode === "integral") {
    var lo = Math.max(-MX, Math.min(s.x1, s.x2)), hi = Math.min(MX, Math.max(s.x1, s.x2));
    for (var px = Math.floor(X(lo)); px < X(hi); px++) {
      var yv = fxOf(s, (px + .5) / sx - MX), y0 = Y(0), y1 = Math.max(-2, Math.min(H + 2, Y(yv)));
      ctx.fillStyle = yv >= 0 ? col.pos : col.neg;
      ctx.fillRect(px, Math.min(y0, y1), 1, Math.abs(y1 - y0));
    }
    // Riemann dikdörtgenleri
    var dx = (s.x2 - s.x1) / s.n, off = { left: 0, mid: .5, right: 1 }[math.rule];
    ctx.lineWidth = 1.2; ctx.strokeStyle = col.rect; ctx.fillStyle = col.rectFill;
    for (var i = 0; i < s.n; i++) {
      var xa = s.x1 + i * dx, hgt = fxOf(s, xa + off * dx);
      var rx = X(Math.min(xa, xa + dx)), rw = Math.abs(dx) * sx, ry = Y(Math.max(0, hgt)), rh = Math.abs(hgt) * sy;
      ctx.fillRect(rx, ry, rw, rh); ctx.strokeRect(rx + .5, ry + .5, Math.max(0, rw - 1), Math.max(0, rh - 1));
    }
  }
  // Eksenler ve sayı etiketleri
  ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6; ctx.beginPath();
  ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.stroke();
  ctx.fillStyle = col.text; ctx.font = (dys ? "13px " : "12px ") + col.font; ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (var lx = -MX + 2; lx < MX; lx += 2) if (lx) ctx.fillText(mNum(lx, 0), X(lx), Y(0) + 4);
  ctx.textAlign = "right"; ctx.textBaseline = "middle";
  for (var ly = -Math.floor(MY / 2) * 2; ly < MY; ly += 2) if (ly) ctx.fillText(mNum(ly, 0), X(0) - 5, Y(ly));
  ctx.font = "bold " + (dys ? "15px " : "14px ") + col.font; ctx.fillStyle = col.axis;
  ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText("x", W - 6, Y(0) - 4);
  ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText("y", X(0) + 6, 4);
  // Eğri
  ctx.strokeStyle = col.curve; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.beginPath();
  var pen = false;
  for (var p = 0; p <= W; p += 2) {
    var yy = Y(fxOf(s, p / sx - MX));
    if (yy < -H || yy > 2 * H) { pen = false; continue; }
    if (pen) ctx.lineTo(p, yy); else { ctx.moveTo(p, yy); pen = true; }
  }
  ctx.stroke();
  var dot = function (x, y, c, r) { if (Math.abs(x) > MX || Math.abs(y) > MY) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(x), Y(y), r || 5, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = col.bg; ctx.stroke(); };
  if (math.mode === "parabola") {
    if (s.a) {
      var r = -s.b / (2 * s.a), dl = s.b * s.b - 4 * s.a * s.c;
      if (dl >= 0) [(-s.b - Math.sqrt(dl)) / (2 * s.a), (-s.b + Math.sqrt(dl)) / (2 * s.a)].forEach(function (x) { dot(x, 0, col.pt, 5); });
      dot(r, fxOf(s, r), col.tan, 6);
    } else if (s.b) dot(-s.c / s.b, 0, col.pt, 5);
    dot(0, s.c, col.curve, 4);
  } else if (math.mode === "derivative") {
    var m = 2 * s.a * s.x0 + s.b, f0 = fxOf(s, s.x0);
    ctx.strokeStyle = col.tan; ctx.lineWidth = 2.4; ctx.beginPath();
    ctx.moveTo(X(-MX), Y(f0 + m * (-MX - s.x0))); ctx.lineTo(X(MX), Y(f0 + m * (MX - s.x0))); ctx.stroke();
    // Eğim üçgeni: 1 birim sağa, m birim yukarı/aşağı
    ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(X(s.x0), Y(f0)); ctx.lineTo(X(s.x0 + 1), Y(f0)); ctx.lineTo(X(s.x0 + 1), Y(f0 + m)); ctx.stroke(); ctx.setLineDash([]);
    dot(s.x0, f0, col.pt, 6);
  }
}
/* Sağ paneldeki anlık değerler + “Bu grafikte ne oluyor?” açıklaması */
export function mathReadout() {
  var s = mathState(), rows = [], what = [];
  rows.push([t("mEq"), mEquation(s)]);
  if (math.mode === "parabola") {
    if (s.a) {
      var r = -s.b / (2 * s.a), k = fxOf(s, r), d = s.b * s.b - 4 * s.a * s.c, roots;
      if (d > 1e-12) roots = "x₁ = " + mNum((-s.b - Math.sqrt(d)) / (2 * s.a)) + " · x₂ = " + mNum((-s.b + Math.sqrt(d)) / (2 * s.a));
      else if (Math.abs(d) <= 1e-12) roots = "x = " + mNum(r) + " (" + t("mDouble") + ")";
      else roots = t("mNoRoot");
      rows.push([t("mVertex"), "(" + mNum(r) + "; " + mNum(k) + ")"], [t("mDisc"), "Δ = b² − 4ac = " + mNum(d)], [t("mRoots"), roots]);
      what.push(t(s.a > 0 ? "mWhatUp" : "mWhatDown", { r: mNum(r), k: mNum(k) }));
      what.push(t(d > 1e-12 ? "mWhatD2" : Math.abs(d) <= 1e-12 ? "mWhatD1" : "mWhatD0", { d: mNum(d) }));
    } else {
      rows.push([t("mLinear"), t("mSlope") + " = " + mNum(s.b)], [t("mYint"), "(0; " + mNum(s.c) + ")"],
        [t("mRoots"), s.b ? "x = " + mNum(-s.c / s.b) : s.c ? t("mNoRoot") : t("mAllRoots")]);
      what.push(t("mWhatLin", { m: mNum(s.b), m2: mNum(s.b) }), t("mWhatLin2", { c: mNum(s.c) }));
    }
  } else if (math.mode === "derivative") {
    var m = 2 * s.a * s.x0 + s.b, f0 = fxOf(s, s.x0), q = f0 - m * s.x0;
    rows.push([t("mPoint"), "x₀ = " + mNum(s.x0)], [t("mFx0"), mNum(f0)], [t("mDeriv"), "f'(" + mNum(s.x0) + ") = " + mNum(m)],
      [t("mTangent"), mEquation({ a: 0, b: Math.round(m * 100) / 100, c: Math.round(q * 100) / 100 })]);
    what.push(t("mWhatDer1", { x: mNum(s.x0), m: mNum(m) }), t(Math.abs(m) < 1e-9 ? "mWhatDer0" : m > 0 ? "mWhatDerP" : "mWhatDerN"));
  } else {
    var dx = (s.x2 - s.x1) / s.n, off = { left: 0, mid: .5, right: 1 }[math.rule], sum = 0;
    for (var i = 0; i < s.n; i++) sum += fxOf(s, s.x1 + (i + off) * dx) * dx;
    var ex = FxOf(s, s.x2) - FxOf(s, s.x1);
    rows.push(["∫", "∫ " + mNum(s.x1) + " → " + mNum(s.x2) + " (" + mEquation(s).slice(4) + ") dx"],
      [t("mRiemann") + " (n = " + s.n + ")", "≈ " + mNum(sum, 3)], [t("mExact"), mNum(ex, 3)], [t("mDiff"), mNum(Math.abs(sum - ex), 3)]);
    what.push(t("mWhatInt1", { n: s.n, r: mNum(sum, 2), e: mNum(ex, 2) }), t("mWhatInt2"));
  }
  $("#mathRead").innerHTML = rows.map(function (r) { return "<div><small>" + esc(r[0]) + '</small><b dir="ltr">' + esc(r[1]) + "</b></div>"; }).join("");
  $("#mathWhat").textContent = what.join(" ");
  $("#mathCanvas").setAttribute("aria-label", t("mCanvasLbl") + ": " + rows.map(function (r) { return r[0] + " " + r[1]; }).join(". "));
}
export function renderMath() {
  if (!$("#panel-math")) return;
  $$("[data-mmode]").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-mmode") === math.mode ? "true" : "false"); });
  $$("[data-mfor]").forEach(function (g) { g.hidden = g.getAttribute("data-mfor").split(" ").indexOf(math.mode) < 0; });
  $("#m_rule").value = math.rule;
  ["a", "b", "c", "x0", "x1", "x2", "n"].forEach(function (k) { $("#mo_" + k).textContent = k === "n" ? mVal(k) : mNum(mVal(k), 1); });
  $("#mathHint").hidden = math.mode !== "derivative";
  mathReadout(); drawMath();
}
export function setMathMode(m) {
  if (MATH_MODES.indexOf(m) < 0) m = "parabola";
  math.mode = m; store.set("lab.mathMode", m); renderMath();
}
export function mathTouched() { if (!math.used) { math.used = true; logAct("math"); } }
/* Müfredattaki bir üniteden gelince ilgili moda geç (labMode: parabola | derivative | integral)
   ve ünitenin açılış değerlerini (labPreset: a, b, c, x0, x1, x2, n) kaydırıcılara yükle */
export function openLab(tab, mode, unitId) {
  if (tab === "math" && mode) {
    math.mode = MATH_MODES.indexOf(mode) >= 0 ? mode : "parabola"; store.set("lab.mathMode", math.mode);
    var u = UNIT_BY_ID[unitId], pre = u && u.x && u.x.labPreset;
    if (pre) Object.keys(MATH_DEF).forEach(function (k) { if (typeof pre[k] === "number") { var el = $("#m_" + k); el.value = Math.max(+el.min, Math.min(+el.max, pre[k])); } });
  }
  showTab(tab || "lib");
}

/* Başlatma (orijinal sırayla app.js çağırır) */
export function init_36() {
Object.keys(NEWK5).forEach(function (k) { LANGS.forEach(function (l, i) { translations[l][k] = NEWK5[k][i] || NEWK5[k][0]; }); });
math = { mode: MATH_MODES.indexOf(store.get("lab.mathMode", "parabola")) >= 0 ? store.get("lab.mathMode", "parabola") : "parabola", rule: "mid", w: 0, h: 0, used: false };
$("#panel-math").addEventListener("input", function (e) { if (e.target.id && e.target.id.indexOf("m_") === 0) { if (e.target.id === "m_rule") math.rule = e.target.value; mathTouched(); renderMath(); } });
$("#panel-math").addEventListener("change", function (e) { if (e.target.id === "m_rule") { math.rule = e.target.value; renderMath(); } });
$("#panel-math").addEventListener("click", function (e) {
  var mb = e.target.closest("[data-mmode]");
  if (mb) { setMathMode(mb.getAttribute("data-mmode")); mathTouched(); return; }
  if (e.target.closest("#mathReset")) {
    Object.keys(MATH_DEF).forEach(function (k) { $("#m_" + k).value = MATH_DEF[k]; }); math.rule = "mid"; renderMath(); return;
  }
  if (e.target.closest("#mathSpeak")) { if (tts.speaking) stopSpeak(); else speak(t("mathWhatTitle") + " " + $("#mathWhat").textContent); }
});
/* Mod seçicide ok tuşlarıyla gezinme (erişilebilir sekme listesi) */
$(".math-modes").addEventListener("keydown", function (e) {
  var i = MATH_MODES.indexOf(math.mode), fwd = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight", back = fwd === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
  if (e.key === fwd) i = (i + 1) % 3; else if (e.key === back) i = (i + 2) % 3; else return;
  e.preventDefault(); setMathMode(MATH_MODES[i]); $('[data-mmode="' + MATH_MODES[i] + '"]').focus();
});
/* Türev modunda grafiğe dokunup sürükleyerek x₀ noktasını taşı */
(function () {
  var cv = $("#mathCanvas"), drag = false;
  function moveTo(e) {
    var rc = cv.getBoundingClientRect(), x = ((e.clientX - rc.left) / rc.width) * 2 * MX - MX;
    var sl = $("#m_x0"); sl.value = Math.max(+sl.min, Math.min(+sl.max, Math.round(x * 10) / 10)); mathTouched(); renderMath();
  }
  cv.addEventListener("pointerdown", function (e) { if (math.mode !== "derivative") return; drag = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); moveTo(e); });
  cv.addEventListener("pointermove", function (e) { if (drag) moveTo(e); });
  ["pointerup", "pointercancel"].forEach(function (ev) { cv.addEventListener(ev, function () { drag = false; }); });
})();
/* Pencere boyutu, yüksek kontrast ve disleksi modu değişince yeniden çiz */
if (window.ResizeObserver) new ResizeObserver(function () { drawMath(); }).observe($("#mathStage"));
else window.addEventListener("resize", drawMath);
new MutationObserver(function () { drawMath(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

/* Panel işaretlemesi: app.js, #panel-math kapsayıcısına yerleştirir */
export const PANEL_HTML = `
  <div class="lab-head">
    <div><h1 data-i18n="mathTitle"></h1><p data-i18n="mathGuide"></p></div>
    <div class="btn-row"><button class="btn small" type="button" data-speak="math">🔊 <span data-i18n="btnRead"></span></button></div>
  </div>
  <div class="math-modes" role="tablist" data-i18n-aria="mModeLbl">
    <button class="mm" type="button" role="tab" data-mmode="parabola">📈 <span data-i18n="mModeParabola"></span></button>
    <button class="mm" type="button" role="tab" data-mmode="derivative">📐 <span data-i18n="mModeDeriv"></span></button>
    <button class="mm" type="button" role="tab" data-mmode="integral">∫ <span data-i18n="mModeInt"></span></button>
  </div>
  <div class="lab-grid">
    <div class="stack">
      <div class="card math-stage" id="mathStage"><canvas id="mathCanvas" role="img" data-i18n-aria="mCanvasLbl"></canvas>
        <p class="math-hint" id="mathHint" data-i18n="mDrag" hidden></p></div>
      <div class="card info" aria-live="polite">
        <h3 data-i18n="mathWhatTitle"></h3>
        <p id="mathWhat"></p>
        <button class="btn small pri" type="button" id="mathSpeak">🔊 <span data-i18n="mathListen"></span></button>
      </div>
    </div>
    <div class="stack">
      <div class="math-read" id="mathRead" aria-live="polite"></div>
      <div class="card ctrls">
        <div class="slider-row">
          <label for="m_a"><span>a</span><output id="mo_a" for="m_a"></output></label>
          <input id="m_a" name="m_a" type="range" min="-3" max="3" step="0.1" value="1">
          <div class="scale-hint"><span>−3</span><span>3</span></div>
        </div>
        <div class="slider-row">
          <label for="m_b"><span>b</span><output id="mo_b" for="m_b"></output></label>
          <input id="m_b" name="m_b" type="range" min="-10" max="10" step="0.5" value="0">
          <div class="scale-hint"><span>−10</span><span>10</span></div>
        </div>
        <div class="slider-row">
          <label for="m_c"><span>c</span><output id="mo_c" for="m_c"></output></label>
          <input id="m_c" name="m_c" type="range" min="-10" max="10" step="0.5" value="-4">
          <div class="scale-hint"><span>−10</span><span>10</span></div>
        </div>
        <div class="slider-row" data-mfor="derivative">
          <label for="m_x0"><span><span data-i18n="mPoint"></span></span><output id="mo_x0" for="m_x0"></output></label>
          <input id="m_x0" name="m_x0" type="range" min="-8" max="8" step="0.1" value="1">
          <div class="scale-hint"><span>−8</span><span>8</span></div>
        </div>
        <div class="slider-row" data-mfor="integral">
          <label for="m_x1"><span><span data-i18n="mLower"></span></span><output id="mo_x1" for="m_x1"></output></label>
          <input id="m_x1" name="m_x1" type="range" min="-8" max="8" step="0.5" value="-1">
          <div class="scale-hint"><span>−8</span><span>8</span></div>
        </div>
        <div class="slider-row" data-mfor="integral">
          <label for="m_x2"><span><span data-i18n="mUpper"></span></span><output id="mo_x2" for="m_x2"></output></label>
          <input id="m_x2" name="m_x2" type="range" min="-8" max="8" step="0.5" value="2">
          <div class="scale-hint"><span>−8</span><span>8</span></div>
        </div>
        <div class="slider-row" data-mfor="integral">
          <label for="m_n"><span><span data-i18n="mRects"></span></span><output id="mo_n" for="m_n"></output></label>
          <input id="m_n" name="m_n" type="range" min="1" max="60" step="1" value="8">
          <div class="scale-hint"><span>1</span><span>60</span></div>
        </div>
        <div class="slider-row" data-mfor="integral">
          <label for="m_rule"><span data-i18n="mRule"></span></label>
          <select id="m_rule" name="m_rule" class="m-sel"><option value="left" data-i18n="mLeft"></option><option value="mid" data-i18n="mMidR"></option><option value="right" data-i18n="mRight"></option></select>
        </div>
        <button class="btn small ghost" type="button" id="mathReset">↺ <span data-i18n="mReset"></span></button>
      </div>
    </div>
  </div>
`;
