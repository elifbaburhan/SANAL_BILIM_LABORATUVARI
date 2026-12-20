# Sanal Bilim Labı (Engelsiz Laboratuvar)

> **İnternet yoksa, laboratuvar yoksa bilim de yok klişesini kırmak için tasarlanmış; çevrimdışı (offline-first), çok dilli ve herkes için erişilebilir etkileşimli sanal bilim laboratuvarı.**

**Canlı Demo:** `https://elifbaburhan.github.io/sanal-bilim-labi/`

---

## Projenin Amacı
Birçok devlet okulunda, köy okulunda veya afet bölgesinde öğrenciler Fizik, Kimya ve Biyoloji deneylerini laboratuvar eksikliği nedeniyle yalnızca kitaptan okuyarak öğrenmeye çalışıyor. **Sanal Bilim Labı**, kurulum gerektirmeden eski cihazlarda ve internet bağlantısı olmayan ortamlarda bile çalışarak öğrencilere etkileşimli deney yapma imkânı sunar.

---

## Öne Çıkan Özellikler

* **Etkileşimli Laboratuvar Deneyleri**
  * **Fizik Labı:** Ohm Kanunu ve elektrik devresi simülasyonu (voltaj/direnç ayarı, aşırı akım/ampul patlatma uyarısı)
  * **Kimya Labı:** Asit-Baz ve pH dengesi simülasyonu
  * **Biyoloji Labı:** Sanal mikroskop ile Bitki ve Hayvan hücresi incelemesi, tıklanabilir organeller
  * **Matematik & Grafik Labı:** Parabol, türev ve integral alan görselleştirmesi
* **Çevrimdışı Öncelikli (Offline-First) & PWA:** Service Worker (`sw.js`), `manifest.json` ve `IndexedDB` altyapısı sayesinde uçak modunda bile kesintisiz çalışır.
* **Erişilebilirlik & 6 Dil Desteği:**
  * Türkçe (`TR`), İngilizce (`EN`), Arapça (`AR` - RTL desteğiyle), Kürtçe (`KU`), Azerbaycan Türkçesi (`AZ`), Türkmence (`TK`)
  * Tek tıkla **Disleksi Dostu Mod**, **Yüksek Kontrast** ve **Sesli Okuma (TTS)**
* **4 Rol Tek Kodla Bağlı (Rol İzolasyonu):**
  * **Öğrenci:** Kendi sınıfına uygun deneyleri yapar, görevleri tamamlar ve rozet/XP kazanır.
  * **Öğretmen:** Öğrencinin 6 haneli koduyla tamamlanan deneyleri ve zorlanılan noktaları takip eder.
  * **Veli:** Evdeki basit ve güvenli malzemelerle yapılabilecek 2 dakikalık deney rehberlerine ve sesli özetlere ulaşır.
  * **Gönüllü Mentör:** *Soru-Köprü* üzerinden HTML5 `<canvas>` çizim tahtasıyla öğrencilerin sorularını çözer.
* **Sürüm Kontrollü Müfredat:** Müfredat verileri koddan ayrı olarak `mufredat.json` ve `version.json` üzerinden yönetilir; uygulama internete bağlandığında eski ilerlemeyi silmeden kendini günceller.

---

## Kullanılan Teknolojiler

* **Ön Yüz:** HTML5, CSS3 (CSS Variables), Vanilla JavaScript (ES6 Modülleri)
* **Grafik & Simülasyon:** SVG, CSS Animasyonları, HTML5 `<canvas>`
* **Depolama & Çevrimdışı Çalışma:** IndexedDB (`SanalBilimLabiDB`), Service Worker (`sw.js`), Web App Manifest
* **Erişilebilirlik & Medya:** Web Speech API (`window.speechSynthesis`), `FileReader`
* **Arka Yüz / Senkronizasyon Mimarisi:** FastAPI + SQLite (`main.py`), `syncQueue` (`sync-engine.js`)

---

## Yerel Ortamda Çalıştırma

1. Repoyu klonlayın:
   ```bash
   git clone [https://github.com/elifbaburhan/sanal-bilim-labi.git](https://github.com/elifbaburhan/sanal-bilim-labi.git)
   cd sanal-bilim-labi
