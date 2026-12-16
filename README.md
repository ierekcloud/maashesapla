# 2026 Maaş ve Bordro Hesaplama Uygulaması (v2.9)

Modern, kapsamlı, yüksek performanslı ve mevzuata tam uyumlu 2026 yılı maaş, vergi ve bordro hesaplama platformu.

![Sürüm](https://img.shields.io/badge/Sürüm-v2.9-blue.svg)
![Yıl](https://img.shields.io/badge/Mevzuat-2026-emerald.svg)
![React](https://img.shields.io/badge/React-19-cyan.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-indigo.svg)

---

## 🌟 Sürüm 2.9 Yenilikleri
- **Güncel 2026 Bordro Kuralları:** Sendika aidatı Gelir Vergisi istisnası, günlük ₺550 net yemek kartı brütleştirme (₺330 GV/DV istisnası), vasıta (13 / 21 gün) ve isteğe bağlı **Ek Yan Hak / SSYV Kesintisi** desteği.
- **Sade ve Okunaklı Arayüz:** Göz yormayan temiz düz arka plan, net kenarlıklı kartlar, marka mavisi/indigo aktif durum hiyerarşisi ve tüm sayısal değerlerde `tabular-nums` + standart `₺` formatı.
- **Yenilenen Model Seçim Ekranı:** Her çalışma modeli için özet özellik listesi, dengeli kart yerleşimi ve tek tıkla geçiş.
- **Tek Tık Taşınabilir HTML (`Maas_Hesapla.html`):** Kurulum gerektirmeyen, doğrudan çift tıkla her cihazda çalışan derleme çıktısı.

---

## 🚀 Temel Özellikler

- **3 Farklı Çalışma Modeli:**
  - **Vardiyalı (Sendikalı):** Vardiya primi (₺98,67/saat), vardiya/bayram günleri, sendika aidatı (%80 brüt yevmiye + GV istisnası), ikramiye günleri (20-20-20-20-20-12), İstanbul tazminatı (%6) ve servis/vasıta hesaplamaları.
  - **Vardiyalı Mühendis:** Vardiya farkı & primi, yıllık vergi dilimi takibi ve detaylı kesinti dökümü.
  - **Vardiyasız (Normal Mesai):** Aylık sabit 21 gün net yemek kartı (₺550/gün), otomatik 13 günlük servis hakkı, ikramiye ve isteğe bağlı bayram parası.
- **2026 Vergi & SGK Mevzuatı:**
  - Güncel gelir vergisi dilimleri (%15, %20, %27, %35, %40) ve asgari ücret GV/DV istisnaları.
  - Yemek kartı SGK & Gelir/Damga Vergisi istisnası hesaplaması.
  - Sendika aidatı GV matrah indirimi ve kümülatif matrah takibi.
- **Şık ve Ergonomik Arayüz:**
  - Koyu (Dark) ve Açık (Light) tema desteği.
  - Anlık aylık detay grafikleri (Alan grafiği ve Gelir/Kesinti dağılımı donut grafiği).
- **Dışa Aktarma & Raporlama:**
  - Resmi formatta detaylı PDF bordro dökümü (Türkçe karakter destekli `jsPDF` + `autoTable`).
  - Tek tıkla bağımsız tek dosya HTML çıktısı (`Maas_Hesapla.html`).

---

## 🛠️ Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyebilirsiniz:

### 1. Depoyu Klonlayın
```bash
git clone <repo-url>
cd <repo-folder>
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```
Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışacaktır.

### 4. Canlı (Production) Derleme
```bash
npm run build
```
Derleme çıktısı `dist/` klasörüne ve kök dizindeki bağımsız `Maas_Hesapla.html` dosyasına aktarılır.

---

## 📤 GitHub'a Yükleme (Push) Adımları

Projeyi kendi GitHub deponuza göndermek için terminalden şu komutları uygulayabilirsiniz:

```bash
# 1. Kendi GitHub deponuzun linkini ekleyin:
git remote add origin https://github.com/KULLANICI_ADINIZ/REPO_ADINIZ.git

# 2. Ana dala geçin ve gönderin:
git branch -M main
git push -u origin main
```

---

## 📄 Tek Dosya Bağımsız Sürüm (Portable HTML)

İnternet bağlantısı veya Node.js ortamı gerekmeksizin doğrudan tarayıcıda çift tıklanarak çalışabilen tek dosya sürümüne kök dizindeki **`Maas_Hesapla.html`** dosyasından ulaşabilirsiniz.
