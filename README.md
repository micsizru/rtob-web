# RTÖB Web Sitesi

Rusya Türk Öğrenci Birliği (RTÖB) resmi web sitesi — Astro `^5.5.0` ve Tailwind CSS `^4.1.0` ile geliştirilmiş, tamamen statik, açık mod (light mode only) ve sıfır dış CDN bağımlılığı olan çift dilli (`TR` / `RU`) kurumsal vitrin ve öğrenci rehberi.

> **Kılavuzlar:**
> - Tüm renk, font, logo ve dil kuralları [`RTOB_Kurumsal_Kimlik_Kilavuzu.md`](./RTOB_Kurumsal_Kimlik_Kilavuzu.md) belgesine bağlıdır.
> - Kodlama ajanları ve teknik/mimari kurallar için tek yetkili rehber [`AGENTS.md`](./AGENTS.md) dosyasıdır.

---

## 1. Hızlı Komutlar

| Komut | Ne İşe Yarar? |
| :--- | :--- |
| `npm install` | Bağımlılıkları kurar (ilk kurulum veya yeni paket sonrası). |
| `npm run dev` | Yerel geliştirme sunucusunu başlatır (`http://localhost:4321/rtob-web/`). |
| `npm run build` | `astro build && node scripts/prefix-base.mjs` çalıştırır; saf statik çıktıyı `dist/` klasörüne derler ve kök-göreli `href`/`src` yollarına `/rtob-web` önekini ekler (**41 sayfa**). |
| `npm run preview` | Derlenen `dist/` çıktısını yerelde önizler. |

> **Önemli Notlar:**
> - **Sıfır Dış CDN:** Fontlar `@fontsource/montserrat` ve `@fontsource/inter` üzerinden yerel `.woff2` olarak paketlenir; ikonlar inline `<svg>` olarak yazılır.
> - **`base` Yolu:** `astro.config.mjs` içinde `base: '/rtob-web'` tanımlıdır. Kod içinde `/rtob-web/` öneki **elle yazılmaz**; tüm iç link ve görsel yolları kök-göreli (`/rehberler`, `/images/...`) bırakılır.
> - **Gizlilik & PII:** Ham öğrenci CSV/Excel dosyaları, öğrenci ad-soyadları, telefon numaraları ve kişisel e-posta adresleri kesinlikle depoya (`src/`, `public/`, `dist/`) eklenmez.

---

## 2. Güncel Navigasyon Yapısı

Masaüstü ve mobil menü sırası:

1. **Ana Sayfa** (`/` veya `/ru`)
2. **RTÖB ▾** (dropdown):
   - Hakkımızda (`/hakkimizda`)
   - Yönetim (`/yonetim`)
   - Kurallar (`/kurallar`)
   - Resmi Kurumlar (`/resmi-kurumlar`)
3. **Rehberlerimiz** (`/rehberler` — düz bağlantı)
4. **Sayılarla RTÖB** (`/veriler`)
5. **Üniversitelerimiz** (`/universiteler`)
6. **Aramıza Katıl** (`/iletisim` — birincil kırmızı CTA)
7. **TR / RU** dil seçici

Yasal ve şeffaflık sayfaları (**Künye & İçerik Kaldırma**, **KVKK Aydınlatma Metni**, **Gizlilik & Çerez Politikası**) yalnızca `Footer` içinde yer alır.

---

## 3. Proje Yapısı

```text
rtob-web/
├── astro.config.mjs                 # Astro static output + base: '/rtob-web' + sitemap + Tailwind v4
├── package.json                     # astro, @astrojs/sitemap, tailwindcss, @fontsource/*
├── AGENTS.md                        # AI ve geliştirici teknik talimat kılavuzu
├── README.md                        # Bu dosya
├── RTOB_Kurumsal_Kimlik_Kilavuzu.md # Resmi Kurumsal Kimlik Kılavuzu
├── public/
│   ├── rtob-logo-seffaf.png         # Resmi şeffaf RTÖB mührü
│   ├── images/
│   │   ├── team/                    # Onaylı yönetim portre fotoğrafları
│   │   └── guides/                  # Şehir ve vize rehberleri görselleri
│   └── logos/universities/          # Üniversite logoları (<slug>.svg | .png | .jpg)
├── scripts/
│   ├── generate-stats.mjs           # Harici CSV -> anonim stats.json + universities.json üreticisi
│   └── prefix-base.mjs              # Build sonrası dist/*.html içindeki kök-göreli yollara base ekler
└── src/
    ├── i18n/
    │   ├── tr.json                  # Türkçe marka, nav, footer ve meta metinleri
    │   ├── ru.json                  # Rusça (/ru) marka, nav, footer ve meta metinleri
    │   └── ru-data.ts               # Rusça sayfalar için veri/metin çeviri yardımcıları
    ├── styles/
    │   ├── tokens.css               # KKK renk, boşluk, radius, tipografi tokenları ve yardımcı sınıflar
    │   └── global.css               # Tailwind, yerel @fontsource importları ve temel düzen
    ├── layouts/
    │   └── BaseLayout.astro         # Ortak HTML iskeleti (canonical, hreflang, OG/Twitter, Header, Footer, ScrollToTop)
    ├── utils/
    │   └── slug.ts                  # Türkçe karakter uyumlu profil slug üreticisi (toProfileSlug)
    ├── components/
    │   ├── Header.astro             # Üst menü (scroll'da ortalanan menü & kompakt logo + mobil çekmece)
    │   ├── Footer.astro             # Alt bilgi, Son Rehberlerimiz (maks 6), yasal linkler, iletişim, sabit imza
    │   ├── ScrollToTop.astro        # Sağ alt sabit yukarı çık butonu (TR/RU)
    │   ├── UniMarquee.astro         # Ana sayfa ok butonlu çift yönlü kayan üniversite şeridi
    │   ├── StatsStrip.astro         # Ana sayfa özet halka grafikleri
    │   ├── DonutChart.astro         # Etkileşimli SVG halka grafik + alt-bölüm listesi (TR/RU)
    │   ├── UniversityCatalog.astro  # Anlık aramalı + şehir dropdown filtreli (sayısız) üniversite kataloğu
    │   ├── UniversityProfileView.astro # /universiteler/<slug> detay görünümü (TR/RU ortak)
    │   ├── TeamCard.astro           # Yönetim ve temsilci portre kartı
    │   ├── TeamProfileView.astro    # /yonetim/<slug> detay görünümü (TR/RU ortak)
    │   ├── GuideMetaDates.astro     # Rehber yayınlanma / güncellenme tarihi bileşeni
    │   ├── GuideDisclaimer.astro    # Rehber sorumluluk reddi ve düzeltme şerhi (TR/RU)
    │   ├── BolumKodlariGuide.astro  # /rehberler/bolum-kodlari etkileşimli rehber (TR/RU ortak)
    │   └── YokDenkligiGuide.astro   # /rehberler/yok-denkligi rehber (TR/RU ortak)
    ├── data/
    │   ├── department-map.json      # Ham bölüm adları -> 7 ana akademik grup eşlemesi
    │   ├── education-codes.ts       # 6 haneli ОКСО bölüm kodları ve eğitim dereceleri veri seti
    │   ├── guides.ts                # Rehber tarihleri ve hassasiyet (day/month/year) yardımcıları
    │   ├── stats.json               # Anonim istatistikler (generate-stats.mjs çıktısı)
    │   ├── universities.json        # Üniversite listesi + logo yolları (generate-stats.mjs çıktısı)
    │   ├── university-profiles.json # İsteğe bağlı üniversite detay verileri (slug -> profil)
    │   ├── team.json                # Yönetim, koordinasyon, danışmanlar, konsey ve temsilciler
    │   ├── team-profiles.json       # İsteğe bağlı yönetici/temsilci detay profilleri (3. şahıs, PII içermez)
    │   └── rules.md                 # Topluluk İlkeleri ve Yaşam Kuralları metni
    └── pages/
        ├── index.astro              # / — Ana Sayfa
        ├── hakkimizda.astro         # /hakkimizda
        ├── kurallar.astro           # /kurallar
        ├── yonetim.astro            # /yonetim (SHOW_COUNCIL = false ile Konsey gizli)
        ├── veriler.astro            # /veriler — İstatistikler & grafikler
        ├── resmi-kurumlar.astro     # /resmi-kurumlar — Sadece resmî dış yönlendirmeler
        ├── iletisim.astro           # /iletisim — 2 adımlı katılım akışı & kanallar
        ├── kunye.astro              # /kunye — Künye, Sorumluluk Reddi & İçerik Kaldırma
        ├── kvkk.astro               # /kvkk — KVKK Aydınlatma Metni
        ├── gizlilik.astro           # /gizlilik — Gizlilik & Çerez Politikası
        ├── 404.astro                # /404.html — TR/RU özel bulunamadı sayfası (noindex)
        ├── universiteler/
        │   ├── index.astro          # /universiteler — Hero + aramalı & şehir dropdown filtreli katalog
        │   └── [slug].astro         # /universiteler/<slug> (otomatik üretilir)
        ├── yonetim/
        │   └── [slug].astro         # /yonetim/<slug> (otomatik üretilir)
        ├── rehberler/
        │   ├── index.astro          # /rehberler — Tüm rehberler grid (ters kronolojik)
        │   ├── moskova.astro        # /rehberler/moskova
        │   ├── st-petersburg.astro  # /rehberler/st-petersburg
        │   ├── nijniy-novgorod.astro # /rehberler/nijniy-novgorod
        │   ├── vize.astro           # /rehberler/vize
        │   ├── bolum-kodlari.astro  # /rehberler/bolum-kodlari
        │   └── yok-denkligi.astro   # /rehberler/yok-denkligi
        └── ru/                      # Tüm sayfaların Rusça (/ru) aynası
            ├── index.astro
            ├── hakkimizda.astro
            ├── kurallar.astro
            ├── yonetim.astro
            ├── veriler.astro
            ├── resmi-kurumlar.astro
            ├── iletisim.astro
            ├── kunye.astro
            ├── kvkk.astro
            ├── gizlilik.astro
            ├── universiteler/
            │   ├── index.astro
            │   └── [slug].astro
            ├── yonetim/
            │   └── [slug].astro
            └── rehberler/
                ├── index.astro
                ├── moskova.astro
                ├── st-petersburg.astro
                ├── nijniy-novgorod.astro
                ├── vize.astro
                ├── bolum-kodlari.astro
                └── yok-denkligi.astro
```

---

## 4. Katkı ve Doğrulama

Değişiklik yaptıktan sonra:

1. [`AGENTS.md`](./AGENTS.md) içindeki kuralları (özellikle `/rtob-web/` önek yasağı, açık mod, TR/RU eşitliği ve PII koruması) kontrol edin.
2. `npm run build` çalıştırıp hatasız tamamlandığını ve `Prefixed root-relative href/src attributes with "/rtob-web" in dist/*.html` çıktısını doğrulayın.
