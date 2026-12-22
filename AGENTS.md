# AGENTS.md — RTÖB Web Sitesi Ajan Talimatları

Bu dosya, **Rusya Türk Öğrenci Birliği (RTÖB)** web sitesi deposunda çalışan **tüm kodlama ajanları ve web tabanlı yapay zekâ asistanları** için tek yetkili teknik ve tasarım kılavuzudur.

> **AI'lar için çalışma kuralı:** Projeyi baştan sona tarama. Önce bu dosyayı oku, sonra yalnızca değiştireceğin ilgili dosyaları aç. Aşağıdaki kod şablonlarına, dosya yollarına ve yasaklara birebir uy. Tahmin yürütme.

---

## 1. Değiştirilemez Temel Kurallar (Non-Negotiables)

1. **Kurumsal Kimlik Kılavuzu (KKK) Sadakati:**
   - Tasarım, renk, tipografi, logo ve dil kuralları `RTOB_Kurumsal_Kimlik_Kilavuzu.md` ve `src/styles/tokens.css` dosyalarına bağlıdır. Kendi başına yeni renk paleti, font veya tema uydurma.
   - **Sadece Açık Mod (Light Mode Only):** Dark mode ekleme, `dark:` Tailwind sınıfları kullanma. Ana arka plan `#FFFFFF`, ikincil yüzey `#F4F6FA` / `#F6F8FB` kalmalıdır.
2. **Sıfır Dış CDN Bağımlılığı (Rusya Erişilebilirliği):**
   - Google Fonts, unpkg, jsDelivr, Cloudflare CDN gibi dış kaynaklardan CSS, JS, font veya ikon yükleme.
   - Fontlar `@fontsource/montserrat` ve `@fontsource/inter` üzerinden yerel `.woff2` olarak paketlenir (`src/styles/global.css`).
   - İkonlar inline `<svg>` olarak yazılır; görseller `public/images/` veya `public/logos/` altına yerel konur.
3. **GitHub Pages `base` Yolu Kuralı (ÇOK KRİTİK):**
   - `astro.config.mjs` içinde `base: '/rtob-web'` tanımlıdır ve `npm run build` aslında `astro build && node scripts/prefix-base.mjs` komutunu çalıştırır.
   - **Kod içinde `/rtob-web/` önekini ASLA elle yazma.** Tüm iç link ve görsel yollarını her zaman kök-göreli yaz: `href="/rehberler/moskova"`, `src="/images/guides/..."`, `src="/rtob-logo-seffaf.png"`.
   - `scripts/prefix-base.mjs`, build sırasında `dist/*.html` içindeki tüm kök-göreli `href="/..."` ve `src="/..."` niteliklerine otomatik olarak `/rtob-web` ekler.
   - `Header.astro` içinde `currentPath` hesaplanırken `import.meta.env.BASE_URL` zaten kırpılır.
4. **Gizlilik ve Kişisel Veri (PII) Koruması:**
   - Öğrenci CSV/Excel dosyalarını, öğrenci ad-soyadlarını, telefon numaralarını veya kişisel e-posta adreslerini **asla** depoya (`src/`, `public/`, `dist/`) koyma veya commit etme.
   - `src/data/team.json` içine telefon numarası veya kişisel e-posta ekleme.
   - `src/data/stats.json` ve `src/data/universities.json` yalnızca anonimleştirilmiş toplu istatistikler içerir.
5. **Editoryal Dil, Kurumsal Ton ve Kısaltmalar:**
   - RTÖB gönüllü, ticari olmayan bir öğrenci dayanışma ağıdır; resmi tüzel kişilik / dernek / vakıf iddiası taşıyan ifadeler kullanma.
   - `"beyan"` ve `"Tek Çatı"` ifadelerini kullanma.
   - Rus üniversitelerinin kısaltmaları Latin harfleriyle yazılırken Rusça transliterasyon (`MGTU`) yerine İngilizce kısaltma (`MSTU` / `BMSTU`) kullanılır; Kiril harfleriyle yazıldığında `МГТУ` korunur.
   - Resmi kurumlar (Büyükelçilik, Başkonsolosluklar, YEE, Rus Evi) ve RTİB ile ilgili metinlerde *"iş birliği içinde / paydaşlarla ortak proje"* dili yerine *"organizasyonlara davet edilir, davetlere icabet edilir; onların programlarına katılım sağlanır ve duyurular ağ üzerinden paylaşılır"* dili kullanılır.
6. **Logo Kullanım Kuralı:**
   - `public/rtob-logo-seffaf.png` logosunun etrafında yeterli boşluk bırak; gölge (`shadow`), parlama (`glow`) veya çerçeve (`border`) ekleme. `.rtob-logo-mark` sınıfını kullan.
   - `Header.astro` ve `Footer.astro` içinde logonun yanına veya altına ekstra metin ekleme (logo tek başına mühür olarak durur; `Footer.astro` altında yalnızca sabit imza yer alır).
7. **Doğrulama Zorunluluğu:**
   - Her kod veya içerik değişikliğinden sonra mutlaka `npm run build` çalıştır ve hatasız tamamlandığını doğrula.

---

## 2. Sık Yapılan Hatalar — BUNLARI YAPMA!

| ❌ Yanlış | ✅ Doğru |
|---|---|
| `href="/rtob-web/rehberler"` yazmak | `href="/rehberler"` yaz (`prefix-base.mjs` otomatik ekler) |
| `Header.astro` içinde **Rehberlerimiz**'i tekrar dropdown menü yapmak | **Rehberlerimiz** düz bir `<a>` bağlantısıdır; doğrudan `/rehberler` (ve `/ru/rehberler`) sayfasına gider |
| `/rehberler` sayfasında yeni rehberi `guides` dizisinin başına koymak | Yeni rehberi `guides` dizisinin **SONUNA** ekle; sayfa `[...guides].reverse()` ile en yeniyi otomatik **en üst solda** gösterir |
| Sadece `src/pages/rehberler/` güncelleyip `src/pages/ru/rehberler/`'i unutmak | Rehber eklerken veya sırasını değiştirirken **hem TR hem RU** indeksini (`src/pages/rehberler/index.astro` ve `src/pages/ru/rehberler/index.astro`) güncelle |
| `Header.astro`'da sadece masaüstü menüyü değiştirmek | Değişiklikleri **hem masaüstü `<nav>` hem mobil çekmece (`#rtob-mobile-drawer`)** içinde yap |
| `dark:` sınıfları veya Google Fonts `<link>` eklemek | Yalnızca açık mod ve `src/styles/global.css` içindeki yerel `@fontsource` fontlarını kullan |
| `team.json`'a `phone` / `email` alanı eklemek veya `approved: false` bırakmak | Yalnızca `name`, `role`, `university`, `city`, `photo`, `linkedin`, `approved` alanlarını kullan |
| Latin harfleriyle `MGTU` kısaltmasını yazmak | İngilizce kısaltma olan `MSTU` (veya Kiril `МГТУ`) kullan |

---

## 3. Teknoloji Yığını, Config ve Komutlar

- **Framework:** Astro `^5.5.0` (`output: 'static'`)
- **Site & Base:** `site: 'https://micsizru.github.io'`, `base: '/rtob-web'` (`astro.config.mjs`)
- **Entegrasyonlar:** `@astrojs/sitemap`, `@tailwindcss/vite` (Tailwind CSS `^4.1.0`)
- **Fontlar:** `@fontsource/montserrat` (400–800), `@fontsource/inter` (400–800)
- **npm Scriptleri (`package.json`):**
  - `npm run dev` → Yerel geliştirme (`http://localhost:4321/rtob-web/`)
  - `npm run build` → `astro build && node scripts/prefix-base.mjs` (çıktı: `dist/`)
  - `npm run preview` → Derlenen `dist/` önizlemesi

### `astro.config.mjs` (Özet)
```js
export default defineConfig({
  site: 'https://micsizru.github.io',
  base: '/rtob-web', // Özel domaine geçince bu satırı silin ve site'ı güncelleyin
  output: 'static',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
```

### `scripts/prefix-base.mjs` Nasıl Çalışır?
- `astro.config.mjs` içinden `base` değerini okur.
- `dist/` altındaki tüm `.html` dosyalarında `href="/..."` ve `src="/..."` (zaten `/rtob-web/` veya `//` ile başlamayan) yolların başına `/rtob-web` ekler.
- Başarılı çıktıda şu satır görünür:
  `Prefixed root-relative href/src attributes with "/rtob-web" in dist/*.html`

---

## 4. Güncel Proje Dizin Yapısı

```text
├── astro.config.mjs                 # Astro static config (site + base: '/rtob-web' + sitemap)
├── package.json                     # Bağımlılıklar ve npm scriptleri
├── AGENTS.md                        # Bu dosya (AI talimat kılavuzu)
├── RTOB_Kurumsal_Kimlik_Kilavuzu.md # Resmi Kurumsal Kimlik Kılavuzu
├── public/
│   ├── rtob-logo-seffaf.png         # Resmi şeffaf RTÖB mührü
│   ├── images/
│   │   ├── team/                    # Yönetim portre fotoğrafları (ör. meric-doruk-kaymakcioglu.jpg)
│   │   └── guides/
│   │       ├── moskova/             # sayfa-*.png / .jpg
│   │       ├── nijniy-novgorod/     # sayfa-*.jpg
│   │       ├── st-petersburg/       # sayfa-*.png
│   │       └── vize/                # telex-ornek.png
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
    │   ├── tokens.css               # KKK renk, boşluk, radius, tipografi tokenları ve Rejim A/B sınıfları
    │   └── global.css               # @import tailwindcss, @fontsource, @theme, .rtob-container, .rtob-grid
    ├── layouts/
    │   └── BaseLayout.astro         # Ortak HTML iskeleti: Props { title?, description?, lang?: 'tr' | 'ru' }
    ├── utils/
    │   └── slug.ts                  # Türkçe karakter uyumlu profil slug üreticisi (toProfileSlug)
    ├── components/
    │   ├── Header.astro             # Üst menü (statik büyük logo + scroll'da ortalanan menü & kompakt logo + mobil çekmece)
    │   ├── Footer.astro             # Alt bilgi, Son Rehberlerimiz (tarihe göre azalan, maks 6 satır), yasal linkler, iletişim kanalları, sabit imza
    │   ├── ScrollToTop.astro        # Sağ alt sabit kırmızı (#C8102E) animasyonlu yukarı çık butonu (TR/RU)
    │   ├── UniMarquee.astro         # Ana sayfa ok butonlu çift yönlü kayan üniversite şeridi
    │   ├── StatsStrip.astro         # Ana sayfa özet halka grafikleri
    │   ├── DonutChart.astro         # Etkileşimli SVG halka grafik + tıklanabilir alt-bölüm listesi (lang?: 'tr' | 'ru')
    │   ├── UniversityCatalog.astro  # Anlık aramalı + şehir dropdown filtreli (sayısız) üniversite kataloğu (showHeader?: boolean, profil varsa tıklanabilir)
    │   ├── UniversityProfileView.astro # /universiteler/<slug> detay görünümü (TR/RU ortak, bölümler opsiyonel)
    │   ├── TeamCard.astro           # Yönetim ve temsilci portre kartı (photo: null ise silüet, profil varsa buton)
    │   ├── TeamProfileView.astro    # /yonetim/<slug> detay görünümü (TR/RU ortak, 3. şahıs bio & opsiyonel iletişim)
    │   ├── GuideMetaDates.astro     # Rehber detay sayfalarında yayınlanma / son güncellenme tarihi bileşeni
    │   ├── GuideDisclaimer.astro    # Rehber detay sayfalarının altında küçük puntolu bilgilendirme/sorumluluk reddi şerhi (TR/RU)
    │   ├── BolumKodlariGuide.astro  # /rehberler/bolum-kodlari etkileşimli rehber bileşeni (TR/RU ortak)
    │   └── YokDenkligiGuide.astro   # /rehberler/yok-denkligi rehber bileşeni (TR/RU ortak)
    ├── data/
    │   ├── department-map.json      # Ham bölüm adları -> 7 ana akademik grup eşlemesi
    │   ├── education-codes.ts       # 6 haneli ОКСО bölüm kodları ve eğitim dereceleri veri seti
    │   ├── guides.ts                # Rehber yayınlanma/güncellenme tarihleri ve hassasiyet (day/month/year) yardımcıları
    │   ├── stats.json               # Anonim istatistikler (generate-stats.mjs çıktısı)
    │   ├── universities.json        # Üniversite listesi + logo yolları (generate-stats.mjs çıktısı)
    │   ├── university-profiles.json # İsteğe bağlı üniversite detay verileri (slug -> profil; tüm bölümler opsiyonel)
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
        ├── iletisim.astro           # /iletisim
        ├── kunye.astro              # /kunye — Künye, Sorumluluk Reddi & İçerik Kaldırma
        ├── kvkk.astro               # /kvkk — KVKK Aydınlatma Metni (2026/347 uyumlu, rızadan ayrı)
        ├── gizlilik.astro           # /gizlilik — Gizlilik & Çerez Politikası
        ├── 404.astro                # /404.html — TR/RU özel bulunamadı sayfası (noindex)
        ├── universiteler/
        │   ├── index.astro          # /universiteler — Hero + aramalı & şehir dropdown filtreli katalog
        │   └── [slug].astro         # /universiteler/<slug> (university-profiles.json'dan otomatik üretilir)
        ├── yonetim/
        │   └── [slug].astro         # /yonetim/<slug> (team-profiles.json'dan otomatik üretilir)
        ├── rehberler/
        │   ├── index.astro          # /rehberler — Tüm rehberler grid (ters kronolojik: en yeni üst solda)
        │   ├── moskova.astro        # /rehberler/moskova
        │   ├── st-petersburg.astro  # /rehberler/st-petersburg
        │   ├── nijniy-novgorod.astro # /rehberler/nijniy-novgorod
        │   ├── vize.astro           # /rehberler/vize
        │   ├── bolum-kodlari.astro  # /rehberler/bolum-kodlari
        │   └── yok-denkligi.astro   # /rehberler/yok-denkligi
        └── ru/                      # Rusça ayna sayfalar
            ├── index.astro          # /ru
            ├── hakkimizda.astro     # /ru/hakkimizda
            ├── kurallar.astro       # /ru/kurallar
            ├── yonetim.astro        # /ru/yonetim (SHOW_COUNCIL = false ile Совет gizli)
            ├── veriler.astro        # /ru/veriler
            ├── resmi-kurumlar.astro # /ru/resmi-kurumlar
            ├── iletisim.astro       # /ru/iletisim
            ├── kunye.astro          # /ru/kunye
            ├── kvkk.astro           # /ru/kvkk
            ├── gizlilik.astro       # /ru/gizlilik
            ├── universiteler/
            │   ├── index.astro      # /ru/universiteler
            │   └── [slug].astro     # /ru/universiteler/<slug>
            ├── yonetim/
            │   └── [slug].astro     # /ru/yonetim/<slug>
            └── rehberler/
                ├── index.astro      # /ru/rehberler (ters kronolojik: en yeni üst solda)
                ├── moskova.astro
                ├── st-petersburg.astro
                ├── nijniy-novgorod.astro
                ├── vize.astro
                ├── bolum-kodlari.astro
                └── yok-denkligi.astro
```

---

## 5. Kritik Bileşenlerin Gerçek Sözleşmeleri (API)

### `src/layouts/BaseLayout.astro`
```astro
interface Props {
  title?: string;
  description?: string;
  lang?: 'tr' | 'ru'; // varsayılan: 'tr'
  image?: string;     // varsayılan: '/rtob-logo-seffaf.png'
  noindex?: boolean;  // varsayılan: false (404.astro için true)
}
```
- `<slot name="head" />` ekstra `<head>` etiketleri için kullanılabilir.
- Varsayılan `title` ve `description` değerlerini `src/i18n/tr.json` veya `ru.json` içindeki `meta` objesinden alır.
- `canonical`, `hreflang` (`tr`, `ru`, `x-default`), `og:*` (`site_name`, `locale`, `url`, `image`, `image:alt`) ve `twitter:*` etiketlerini `BASE_URL` farkında olarak otomatik üretir (`noindex: true` iken `canonical` ve `hreflang` yerine `noindex, nofollow` yazar).
- `<Header currentPath={Astro.url.pathname} lang={lang} />` ve `<Footer lang={lang} />` otomatik eklenir.

### `src/components/Header.astro` — Mevcut Menü Yapısı
Masaüstü `<nav>` ve mobil `#rtob-mobile-drawer` sırası birebir şöyledir:
1. **Ana Sayfa** (`/` veya `/ru`) — düz link
2. **RTÖB** — dropdown (`rtobDropdownLinks`):
   - `Hakkımızda` (`/hakkimizda`)
   - `Yönetim` (`/yonetim`)
   - `Kurallar` (`/kurallar`)
   - `Resmi Kurumlar` (`/resmi-kurumlar`)
   *(Yasal/şeffaflık bağlantıları olan `Künye & İçerik Kaldırma`, `KVKK Aydınlatma Metni` ve `Gizlilik & Çerez Politikası` yalnızca `Footer.astro` içinde yer alır; `Aramıza Katıl` ise sağdaki kırmızı CTA butonudur.)*
3. **Rehberlerimiz** (`/rehberler` veya `/ru/rehberler`) — **DÜZ LİNK (dropdown DEĞİLDİR; dropdown'a çevirme!)**
4. **Sayılarla RTÖB** (`/veriler` veya `/ru/veriler`) — düz link
5. **Üniversitelerimiz** (`/universiteler` veya `/ru/universiteler`) — düz link
6. **Aramıza Katıl** (`/iletisim` veya `/ru/iletisim`) — kırmızı birincil CTA butonu
7. **TR / RU** — dil seçici dropdown (masaüstü) / yan yana iki buton (mobil)

> `Header.astro` içinde `setupDropdown` şu ID'ler için çalışır: `rtob-nav-dropdown` ve `lang-nav-dropdown`.
>
> **Masaüstü scroll davranışı (`lg` / ≥1024px):** Büyük `120px` logo (`#rtob-desktop-logo-layer`) `sticky` header dışında statik olarak sayfanın üstünde durur ve aşağı kaydırırken sayfayla birlikte kaybolur. Logonun alt kenarı üstten `20px` seviyesine geldiğinde `#rtob-header[data-centered="true"]` devreye girer: menü grubu `350ms` geçişle ortalanır ve sol ucunda `48px` kompakt logo (`#rtob-compact-logo`) belirir. `1024px–1279px` (`lg`) aralığında tek satıra taşmadan sığması için linkler `whitespace-nowrap px-2 py-2 text-[13px] xl:px-3 xl:text-[14px]`, menü içi `gap-0.5 xl:gap-1`, menü–CTA arası `lg:gap-3.5 xl:gap-5` kullanır; `.rtob-compact-logo` negatif `margin-right` değerleri (`-0.875rem` / `-1.25rem`) bu gap değerleriyle eşleştirilir. Mobilde (`<1024px`) `64px` logo yapışkan üst barda sabit kalır.
>
> **Yukarı çık butonu (`ScrollToTop.astro`):** `BaseLayout.astro` üzerinden tüm TR/RU sayfalara eklenir. Sağ alt köşede sabit (`fixed`), kırmızı (`#C8102E`), `cursor-pointer`, `scrollY > 300` olunca belirir ve `420ms` `easeOutCubic` (`behavior: 'instant'`) ile akıcı kaydırır.

### `src/i18n/tr.json` & `src/i18n/ru.json` — Anahtar Şeması
Her iki dosyada aynı anahtar yapısı bulunur:
- `brand`: `name`, `shortName`, `handle`, `signature`, `contactEmail` *(geliştirme aşamasında geçici olarak `abdullahdemil97@gmail.com`; canlı domain alındığında tek buradan güncellenir)*
- `nav`: `home`, `rtob`, `whoWeAre`, `rules`, `team`, `officialInstitutions`, `universities`, `imprint`, `kvkk`, `privacy`, `guides`, `allGuides`, `guideMoskova`, `guideStPetersburg`, `guideNijniyNovgorod`, `guideVize`, `guideBolumKodlari`, `guideYokDenkligi`, `stats`, `join`, `menuOpen`, `menuClose`
- `footer`: `description`, `quickLinksTitle`, `latestGuidesTitle`, `contactTitle`, `legalNote`
- `meta`: `defaultTitle`, `defaultDescription`

---

## 6. Görsel Sistem ve Design Tokens (`src/styles/tokens.css` & `global.css`)

### Renkler
- `--color-bg`: `#FFFFFF` (ana arka plan)
- `--color-surface`: `#F4F6FA` (hero / kart zemini)
- `--color-surface-alt`: `#F6F8FB` (alternatif yüzey)
- `--color-navy`: `#0D2B6B` (ana lacivert, başlıklar, aktif durum)
- `--color-navy-deep`: `#071638` (koyu lacivert)
- `--color-navy-soft`: `#EEF2F9` (aktif menü / yumuşak dolgu)
- `--color-crimson`: `#C8102E` (vurgu kırmızısı, aksan çizgisi, CTA)
- `--color-crimson-soft`: `#FDECEF` (yumuşak kırmızı dolgu)
- `--color-text`: `#161B26` (Tailwind `@theme`'de `--color-ink`)
- `--color-text-muted`: `#5A6578` (Tailwind `@theme`'de `--color-muted`)
- `--color-border`: `#DCE2EC` (Tailwind `@theme`'de `--color-line`)

### Tipografi ve Düzen
- Başlık / UI etiketleri: `font-[family-name:var(--font-display)]` (`Montserrat`)
- Gövde metni: `font-[family-name:var(--font-body)]` (`Inter`)
- Kapsayıcı: `.rtob-container` (`max-width: 1200px`, `padding-inline: 24px`)
- Köşe yuvarlaklıkları: `--radius-card` (`22px`), `--radius-card-sm` (`20px`), `--radius-card-lg` (`24px`), `--radius-button` (`12px`), `--radius-pill` (`9999px`)

### Hazır Yardımcı Sınıflar (`tokens.css`)
- Haber / duyuru kartları (gelecek `/haberler` için): `.rtob-post-rejim-a`, `.rtob-post-rejim-b-navy`, `.rtob-post-rejim-b-amber`, `.rtob-post-rejim-b-mono`, `.rtob-post-rejim-b-crimson`
- Bülten ve acil banner: `.rtob-bulletin` (`--compact`, `--strong`), `.rtob-emergency-banner`
- Liste ve CTA: `.rtob-listing`, `.rtob-listing-row`, `.rtob-accent-bar`, `.rtob-listing-cta`
- Etiket / pill: `.rtob-pill`, `.rtob-pill-navy`, `.rtob-pill-crimson` *(gereksiz yere her sayfaya doldurma)*
- Logo koruması: `.rtob-logo-mark`

---

## 7. Görev Bazlı Uygulama Rehberi (Playbooks)

### A. Yeni Bir Rehber Sayfası Eklemek (`/rehberler/<slug>`)
1. Varsa görselleri `public/images/guides/<slug>/` altına koy.
2. Referans olarak mevcut bir rehberi (ör. `src/pages/rehberler/moskova.astro` veya `vize.astro`) oku ve `src/pages/rehberler/<slug>.astro` dosyasını oluştur (`BaseLayout` ile sar).
3. `src/pages/rehberler/index.astro` dosyasındaki `guides` dizisinin **SONUNA** yeni kartı ekle:
   ```ts
   {
     href: '/rehberler/<slug>',
     city: 'Kategori veya Şehir',
     title: 'Rehber Başlığı',
     description: 'Kısa açıklama (1-2 cümle).',
   },
   ```
   > **Önemli:** Sayfa `[...guides].reverse().map(...)` kullandığı için dizinin **sonuna** eklenen rehber otomatik olarak **en üst solda** görünür.
4. Rusça ayna sayfa için `src/pages/ru/rehberler/<slug>.astro` oluştur ve `src/pages/ru/rehberler/index.astro` içindeki `guides` dizisinin **SONUNA** aynı kartın Rusça karşılığını ekle (`href: '/ru/rehberler/<slug>'`).
5. **`Header.astro` içine rehber ekleme!** Navbar'daki **Rehberlerimiz** bağlantısı dropdown değildir, doğrudan `/rehberler` sayfasına gider.
6. **Rehber tarihleri (`src/data/guides.ts` & `GuideMetaDates.astro`):**
   - Her rehberin `publishedAt` ve opsiyonel `updatedAt` tarihleri `src/data/guides.ts` içindeki `guideDates` objesinde tutulur (`YYYY-MM-DD`, `YYYY-MM` veya `YYYY`).
   - İsteğe bağlı `displayPrecision: 'day' | 'month' | 'year'` alanı ile gösterim ve karşılaştırma hassasiyeti belirlenebilir (verilmezse `publishedAt` formatından otomatik çıkarılır).
   - **Sadece detay sayfalarında** (`<GuideMetaDates slug="<slug>" lang="tr" />`) gösterilir; **`/rehberler` ve `/ru/rehberler` indeks kartlarında tarih gösterilmez.**
   - Gösterim hassasiyetine göre normalize edildiğinde `updatedAt` ile `publishedAt` aynıysa güncelleme tarihi otomatik olarak **gizlenir** (ör. `displayPrecision: 'month'` iken `10 Aralık` yayın ve `15 Aralık` güncelleme varsa yalnızca `Aralık 2026` yayınlanma tarihi görünür).
7. **Rehber sorumluluk reddi (`GuideDisclaimer.astro`):** Her yeni rehber detay sayfasının (TR ve RU) en altına `<GuideDisclaimer lang="tr" />` / `<GuideDisclaimer lang="ru" />` ekle; küçük puntolarla bilgilendirme amaçlı olduğunu ve `/kunye` düzeltme bağlantısını gösterir.
8. **Footer & `guideDates` eşlemesi:** `Footer.astro` içinde `"Tüm Rehberler"` yoktur; **`Son Rehberlerimiz`** / **`Последние гиды`** başlığı (tıklanınca `/rehberler`'e gider) altında `guideDates` tarihine göre **en yeni en üstte** olmak üzere **maksimum 6 satır** otomatik listelenir. Yeni rehber eklerken `src/data/guides.ts`, `tr.json`/`ru.json` (`guide<Slug>`) ve `Footer.astro` içindeki `guideLabels` (`Record<GuideSlug, string>`) birlikte güncellenir.
9. **Rusça rehber üst kabuk ve iç linkleri:** Rehber gövdeleri geçici olarak Türkçe kalsa bile `src/pages/ru/rehberler/*.astro` içindeki `<GuideMetaDates ... lang="ru" />`, breadcrumb (`Главная / Гиды / ...`) ve tüm iç `href` bağlantıları `/ru` ve `/ru/rehberler` altında ve Rusça olmalıdır.

### B. Yönetim, Konsey veya Temsilci Değiştirmek
1. `src/data/team.json` dosyasını aç. Gerçek grup anahtarları şunlardır:
   - `president` (Başkan)
   - `coordination` (Merkez Koordinasyon)
   - `advisors` (Danışmanlar)
   - `council` (Konsey Üyeleri)
   - `cityCoordinators` (Bölge / Şehir Temsilcileri)
   - `universityReps` (Üniversite Temsilcileri)
   - `universityRepsSummary` (`{ activeCountDisplay, note }`)
2. İlgili diziye şu şemayla kayıt ekle/düzenle:
   ```json
   {
     "name": "Ad Soyad",
     "role": "Görev Unvanı",
     "university": "Üniversite Adı",
     "city": "Şehir",
     "photo": "/images/team/ad-soyad.jpg",
     "linkedin": null,
     "approved": true
   }
   ```
3. Fotoğraf varsa `public/images/team/<slug>.(jpg|png|webp)` altına koy ve `photo` alanına `/images/team/...` yaz. Yoksa `photo: null` bırak (`TeamCard.astro` otomatik silüet gösterir).
4. Sadece `approved: true` olan kayıtlar listelenir. **Telefon veya e-posta ekleme.**
5. Konsey bölümünü geçici olarak gizlemek/açmak için `src/pages/yonetim.astro` ve `src/pages/ru/yonetim.astro` içindeki `SHOW_COUNCIL` sabitini (`false` / `true`) değiştir (`team.json` verisine dokunma).

### C. Linkleri, İletişim Kanallarını veya Mevcut Metinleri Güncellemek
- **WhatsApp grubu, Taplink formu, resmi e-posta, sosyal medya:** `src/pages/iletisim.astro`, `src/pages/ru/iletisim.astro` ve `src/components/Footer.astro` içindeki `<a href="...">` linklerini güncelle (dış linklerde `target="_blank" rel="noopener noreferrer"` koru).
- **Menü etiketleri, marka imzası, footer metinleri:** `src/i18n/tr.json` ve `src/i18n/ru.json` dosyalarını güncelle.
- **Topluluk kuralları:** `src/data/rules.md` dosyasını düzenle (`kurallar.astro` buradan okur).

### D. Sitede Olmayan Yepyeni Bir Sayfa Oluşturup Navbar'a Eklemek
1. `src/pages/<slug>.astro` oluştur ve şu şablonu kullan:
   ```astro
   ---
   import BaseLayout from '../layouts/BaseLayout.astro';
   ---
   <BaseLayout title="Sayfa Başlığı — Rusya Türk Öğrenci Birliği (RTÖB)" description="Kısa sayfa açıklaması.">
     <section class="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-8 sm:py-12">
       <div class="rtob-container text-center">
         <h1>Sayfa Başlığı</h1>
         <div class="mx-auto mt-2 h-0.5 w-16 bg-[#C8102E]" aria-hidden="true" />
         <p class="mx-auto mt-3 max-w-2xl text-sm text-[var(--color-text-muted)] sm:text-base">
           Kısa ve net giriş açıklaması.
         </p>
       </div>
     </section>

     <section class="rtob-container space-y-10 py-10 sm:py-12">
       <div class="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-white p-6 sm:p-8">
         <!-- İçerik -->
       </div>
     </section>
   </BaseLayout>
   ```
2. Rusça sürüm gerekiyorsa `src/pages/ru/<slug>.astro` oluşturup `<BaseLayout lang="ru" ...>` kullan.
3. `src/i18n/tr.json` ve `src/i18n/ru.json` içinde `nav` altına yeni etiketi ekle.
4. `src/components/Header.astro` dosyasının **tamamını** oku:
   - Kurumsal alt sayfaysa `rtobDropdownLinks` içine ekle.
   - Doğrudan üst barda olacaksa hem masaüstü `<nav>` hem mobil `#rtob-mobile-drawer` içine `whitespace-nowrap rounded-[var(--radius-button)] px-2 py-2 font-[family-name:var(--font-display)] text-[13px] font-semibold xl:px-3 xl:text-[14px]` (mobilde `px-4 py-3 text-[15px]`) sınıflarıyla ekle.
   - Üst menü `lg` kırılımında tek satırda kalmalı, taşmamalıdır.
5. Gerekirse `src/components/Footer.astro` hızlı linklerine de ekle.

### E. Üniversite Logoları ve İstatistik Verileri
- Yeni logo için dosyayı `public/logos/universities/<slug>.(svg|png|jpg)` konumuna koy ve `src/data/universities.json` içindeki ilgili kaydın `hasLogo` / `logoPath` alanlarını güncelle (kök-göreli `/logos/universities/...` yaz, `/rtob-web/` ekleme).
- Harici CSV varsa `node scripts/generate-stats.mjs <csv-yolu>` çalıştır; CSV'yi **asla** depoya koyma.
- Yeni bölüm eşlemeleri için `src/data/department-map.json` dosyasını güncelle.

### F. Üniversite veya Yönetici Detay Sayfası Eklemek
- **Üniversite detay (`/universiteler/<slug>` ve `/ru/universiteler/<slug>`):**
  1. `src/data/university-profiles.json` içine `universities.json`'daki `slug` anahtarıyla yeni obje ekle; sayfalar (`getStaticPaths`) ve katalog kartındaki `İncele →` / `Подробнее →` linki otomatik oluşur.
  2. Tüm bölümler opsiyoneldir (`null` veya `[]` bırakılan bölüm otomatik gizlenir): `officialUrl` (hep `.ru` adresi, header'da gösterilir), `todayTitle`, `todayParagraphs` (düz paragraf — madde listesi yapma), `history`, `prepFaculty` (hazırlık fakültesi / podfak), `faculties` (*"Türk Öğrenciler Arasında Popüler Olan Fakülteler"*), `dorms` (*"Yurtlar Hakkında"*), `map` (API anahtarı gerektirmeyen `yandex.ru/map-widget/v1/` embed), `campuses` (ek bina, şube ve hazırlık yerleşkeleri + Yandex linki), `repSlug`.
  3. Üst başlık altında renkli rozet/etiket koyma; yalnızca sade arka plansız şehir adı ve varsa `.ru` bağlantısı bulunur.
- **Yönetici / temsilci detay (`/yonetim/<slug>` ve `/ru/yonetim/<slug>`):**
  1. `src/data/team-profiles.json` içine `toProfileSlug(name)` ile eşleşen anahtarla obje ekle; sayfalar ve `TeamCard.astro` üzerindeki `Profili Gör →` / `Открыть профиль →` butonu otomatik açılır.
  2. `roles` dizisi **alt alta** ve üst rütbe en üstte olacak şekilde dizilir.
  3. `bio` **3. şahıs ağzından**, CV/teknik araç detayı içermeyen sade ve itibarlı bir anlatımla yazılır (lise, üniversite, stajlar, diller ve RTÖB görevi).
  4. `contacts` alanı `linkedin`, `instagram`, `github`, `whatsapp`, `email` anahtarlarını destekler (yalnızca dolu olanlar görünür). Kişisel telefon veya e-posta adresini açık onay olmadan depoya yazma.

### G. Yasal / Şeffaflık Sayfaları, İletişim E-postası ve Yayın İlkeleri
- Sitede TR ve RU olarak üç şeffaflık sayfası bulunur: `/kunye` (5651 içerik sağlayıcı künyesi, sorumluluk reddi, dış bağlantı ilkeleri, uyar-kaldır prosedürü), `/kvkk` (KVKK md. 10 aydınlatma metni — `2026/347` sayılı İlke Kararı gereği **açık rıza metninden ayrı**, yalnızca bilgilendirme amaçlıdır) ve `/gizlilik` (genel gizlilik & çerez bilgilendirmesi).
- **Tasarım ve dil standardı:** Bu 3 yasal sayfa (TR ve RU) parçalı kartlar hâlinde değil, **tek bir beyaz konteyner** içinde tekdüze paragraflar ve ince çizgili başlık ayrımlarıyla sunulur. Metinler **zamansız ve kapsayıcı** tutulur: spesifik rehber/kurum/araç isimleri (ör. vize, YÖK denkliği, analitik markaları) veya **barındırma sağlayıcısı adı (GitHub / GitHub Pages vb.)** bu sayfalara **yazılmaz**.
- **Tek kaynak iletişim e-postası:** `src/i18n/tr.json` ve `ru.json` içindeki `brand.contactEmail` alanında tutulur (geçici olarak `abdullahdemil97@gmail.com`). Canlı domain ve kurumsal e-postaya geçildiğinde yalnızca bu iki alan güncellenir.
- **Formlar ve onay kayıtları:** `iletisim.astro` ve `ru/iletisim.astro` içindeki Google Form butonunun altında kısa aydınlatma notu + `/kvkk` bağlantısı korunur. Ekip/temsilci rıza formlarının yanıtları **asla** depoya eklenmez.
- **Haber / etkinlik ve fotoğraf kuralı:** Haber/duyuru içerikleri yalnızca RTÖB etkinlik ve paylaşımlarıyla sınırlıdır. Kendi çekilen veya hak sahibinden izin alınan fotoğraflar kullanılır; 18 yaş altı yakın plan görseller veli izni olmadan yayımlanmaz.

---

## 8. Teslim Öncesi Kontrol Listesi

Her değişiklikten sonra aşağıdakilerin tamamını kontrol etmeden görevi bitmiş sayma:
1. `npm run build` çalıştırıldı ve hatasız bitti mi? (Çıktıda `Prefixed root-relative href/src attributes with "/rtob-web" in dist/*.html` ve tüm sayfaların derlendiği görünmeli; şu an **41 sayfa**.)
2. Kod içinde elle yazılmış `/rtob-web/` önekli `href`/`src` var mı? (Varsa kaldır, kök-göreli `/` bırak.)
3. `src/` veya `public/` içine dış CDN URL'si, ham CSV/Excel veya kişisel iletişim bilgisi (telefon/kişisel e-posta) eklendi mi? (Varsa temizle.)
4. `Header.astro` değiştiyse hem masaüstü hem mobil menü güncellendi mi ve **Rehberlerimiz** hâlâ düz link mi?
5. Rehber eklendiyse hem `src/pages/rehberler/index.astro` hem `src/pages/ru/rehberler/index.astro` içinde `guides` dizisinin **sonuna** eklendi mi?
6. Açık mod ve KKK renk/tipografi tokenları korundu mu?
