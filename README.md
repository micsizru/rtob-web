# RTÖB Web Sitesi

Rusya Türk Öğrenci Birliği (RTÖB) resmi web sitesi — Astro ve Tailwind CSS v4 ile geliştirilmiş, tamamen statik, dış CDN bağımlılığı olmayan kurumsal vitrin ve öğrenci rehberi.

> **Kurumsal Standart:** Tüm renk, font, logo ve imza kuralları [`RTOB_Kurumsal_Kimlik_Kilavuzu.md`](./RTOB_Kurumsal_Kimlik_Kilavuzu.md) belgesine bağlıdır.

---

## 1. Hızlı Komutlar

| Komut | Ne İşe Yarar? |
| :--- | :--- |
| `npm install` | Bağımlılıkları kurar (ilk kurulum veya yeni paket sonrası). |
| `npm run dev` | Yerel geliştirme sunucusunu başlatır (`http://localhost:4321`). |
| `npm run build` | Saf statik üretim çıktısını `dist/` klasörüne derler (sıfır dış CDN isteği, tüm fontlar yerel `.woff2`). |
| `npm run preview` | Derlenen `dist/` çıktısını yerelde önizler. |

> **Gizlilik & Deploy Notu:** Ham öğrenci CSV dosyaları kesinlikle bu depoya (`public/`, `src/` veya `dist/` içine) eklenmez. Sunucuya yalnızca `npm run build` sonrası oluşan `dist/` klasörünün içeriği yüklenir.

---

## 2. Proje Yapısı

```text
rtob-web/
├── astro.config.mjs                 # Astro static output + Tailwind v4 (@tailwindcss/vite)
├── package.json                     # astro, tailwindcss, @fontsource/montserrat, @fontsource/inter
├── README.md                        # Bu dosya
├── RTOB_Kurumsal_Kimlik_Kilavuzu.md # Kurumsal kimlik ve tasarım standartları
├── public/
│   ├── rtob-logo-seffaf.png         # Resmi şeffaf RTÖB mührü
│   ├── images/
│   │   ├── team/                    # Onaylı yönetim fotoğrafları
│   │   └── guides/                  # Şehir ve vize rehberleri görselleri
│   └── logos/universities/          # Üniversite logoları (<slug>.svg / .png / .jpg)
├── scripts/
│   └── generate-stats.mjs           # CSV -> anonim stats.json + universities.json üreticisi
└── src/
    ├── i18n/
    │   ├── tr.json                  # Aktif Türkçe metinler ve menü etiketleri
    │   └── ru.json                  # Rusça (/ru) sürümü için şema taslağı
    ├── styles/
    │   ├── tokens.css               # Kurumsal Kimlik Kılavuzu renk ve stil tokenları
    │   └── global.css               # Self-hosted Montserrat & Inter importları + temel tipografi
    ├── layouts/
    │   └── BaseLayout.astro         # Ortak HTML iskeleti, favicon, Header + Footer
    ├── components/
    │   ├── Header.astro             # Üst menü (Ana Sayfa, RTÖB ▾, Rehberlerimiz ▾, Sayılarla RTÖB, Aramıza Katıl)
    │   ├── Footer.astro             # Alt bilgi + sabit imza
    │   ├── UniMarquee.astro         # Ana sayfa ok butonlu çift yönlü kayan üniversite şeridi
    │   ├── StatsStrip.astro         # Ana sayfa özet halka grafikleri (Şehirler & Eğitim Düzeyi)
    │   ├── DonutChart.astro         # Etkileşimli SVG halka grafik + tıklanabilir alt-bölüm listesi
    │   ├── UniversityCatalog.astro  # Anlık aramalı + şehir filtreli üniversite kataloğu
    │   └── TeamCard.astro           # Yönetim ve temsilci portre kartı
    ├── data/
    │   ├── department-map.json      # Ham bölüm adları -> 7 ana akademik grup eşlemesi
    │   ├── stats.json               # Anonim istatistikler + çatı alt bölümler
    │   ├── universities.json        # Üniversite listesi + logo yolları
    │   ├── team.json                # Yönetim ve temsilcilik kadrosu
    │   └── rules.md                 # Topluluk İlkeleri ve Yaşam Kuralları metni
    └── pages/
        ├── index.astro              # / — Ana Sayfa
        ├── biz-kimiz.astro          # /biz-kimiz — Tanıtım, misyon, dayanışma & deneyim aktarımı
        ├── kurallar.astro           # /kurallar — Topluluk kuralları sayfası
        ├── yonetim.astro            # /yonetim — Yönetim & temsilcilik ağacı
        ├── veriler.astro            # /veriler — Sayılarla RTÖB grafikleri & üniversite kataloğu
        ├── iletisim.astro           # /iletisim — Katılım adımları & iletişim kanalları
        └── rehberler/
            ├── index.astro          # /rehberler — Rehberler ana sayfası
            ├── moskova.astro        # /rehberler/moskova — Moskova varış rehberi
            ├── st-petersburg.astro  # /rehberler/st-petersburg — St. Petersburg varış rehberi
            ├── nijniy-novgorod.astro # /rehberler/nijniy-novgorod — Nijniy Novgorod varış rehberi
            └── vize.astro           # /rehberler/vize — Vize rehberi
```

---

## 3. İçerik ve Veri Güncelleme Rehberi

| Değişiklik İhtiyacı | Düzenlenecek Dosya / Klasör |
| :--- | :--- |
| **Kurallar metnini düzenlemek** | `src/data/rules.md` |
| **Yönetim / Konsey / Temsilci eklemek-çıkarmak** | `src/data/team.json` *(fotoğraflar `public/images/team/` içine konur; `approved: true` olanlar gösterilir)* |
| **Üniversite logosu eklemek veya değiştirmek** | `public/logos/universities/<slug>.(svg\|png\|jpg)` içine koyup `node scripts/generate-stats.mjs` çalıştırın |
| **Öğrenci CSV verisi güncellendiğinde grafikleri yenilemek** | CSV dosyası `data-raw/students.csv` konumuna konur (veya yol parametre olarak verilir) → `node scripts/generate-stats.mjs` çalıştırılır *(yeni bir bölüm adı çıkarsa `src/data/department-map.json` içine eklenir)* |
| **Bölüm birleştirme / Türkiye karşılığı düzenleme** | `scripts/generate-stats.mjs` içindeki `subgroupMergeMap` + `src/data/department-map.json` |
| **Üst menü / dropdown linkleri ve CTA yazısı** | `src/components/Header.astro` ve `src/i18n/tr.json` |
| **Renk, radius ve kurumsal stiller** | `src/styles/tokens.css` |
