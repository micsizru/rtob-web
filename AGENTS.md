# AGENTS.md — RTÖB Web Sitesi Ajan Talimatları

Bu dosya, **Rusya Türk Öğrenci Birliği (RTÖB)** web sitesi deposunda çalışan tüm kodlama ajanları (Claude Code, Codex, Antigravity vb.) için tek yetkili teknik ve tasarım kılavuzudur. Kullanıcı teknik bilgiye sahip olmayabilir; tüm mimari kararları, görsel tutarlılığı ve güvenlik kurallarını bu belgeye göre otomatik uygula.

---

## 1. Değiştirilemez Temel Kurallar (Non-Negotiables)

1. **Kurumsal Kimlik Kılavuzu (KKK) Sadakati:**
   - Tasarım, renk, tipografi, logo ve dil kuralları `RTOB_Kurumsal_Kimlik_Kilavuzu.md` belgesine ve `src/styles/tokens.css` dosyasına sıkı sıkıya bağlıdır. Kendi başına yeni renk paleti, font veya tema uydurma.
   - **Sadece Açık Mod (Light Mode Only):** Dark mode ekleme, `dark:` Tailwind sınıfları kullanma. Arka plan `#FFFFFF`, ikincil yüzey `#F4F6FA` / `#F6F8FB` kalmalıdır.
2. **Sıfır Dış CDN Bağımlılığı (Rusya Erişilebilirliği):**
   - Google Fonts, unpkg, jsDelivr, Cloudflare CDN gibi dış kaynaklardan CSS/JS/font/ikon yükleme.
   - Fontlar `@fontsource/montserrat` ve `@fontsource/inter` üzerinden yerel `.woff2` olarak paketlenir (`src/styles/global.css`).
   - İkonlar inline `<svg>` olarak yazılır; görseller `public/images/` veya `public/logos/` altına yerel konur.
3. **Gizlilik ve Kişisel Veri (PII) Koruması:**
   - Öğrenci CSV/Excel dosyalarını, öğrenci ad-soyadlarını, telefon numaralarını veya kişisel e-posta adreslerini **asla** depoya (`src/`, `public/`, `dist/`) koyma veya commit etme.
   - `src/data/team.json` içine telefon numarası veya kişisel e-posta ekleme.
   - `src/data/stats.json` ve `src/data/universities.json` yalnızca anonimleştirilmiş toplu istatistikler içerir.
4. **Editoryal Dil ve Kurumsal Ton:**
   - RTÖB gönüllü, ticari olmayan bir öğrenci dayanışma ağıdır; resmi tüzel kişilik / dernek / vakıf iddiası taşıyan ifadeler kullanma.
   - `"beyan"` ve `"Tek Çatı"` ifadelerini kullanma.
5. **Logo Kullanım Kuralı:**
   - `public/rtob-logo-seffaf.png` logosunun etrafında yeterli boşluk bırak; gölge (`shadow`), parlama (`glow`) veya çerçeve (`border`) ekleme.
   - `Header.astro` ve `Footer.astro` içinde logonun yanına veya altına ekstra metin ekleme (logo tek başına mühür olarak durur; `Footer.astro` altında yalnızca sabit imza yer alır).
6. **Doğrulama Zorunluluğu:**
   - Her kod veya içerik değişikliğinden sonra mutlaka `npm run build` çalıştır ve tüm sayfaların hatasız derlendiğini doğrula.

---

## 2. Teknoloji Yığını ve Dizin Yapısı

- **Framework:** Astro 5 (`output: 'static'` — `astro.config.mjs`)
- **CSS:** Tailwind CSS v4 (`@tailwindcss/vite`) + CSS Custom Properties (`src/styles/tokens.css`, `src/styles/global.css`)
- **Fontlar:** `@fontsource/montserrat` (başlıklar / UI etiketleri) ve `@fontsource/inter` (gövde metni)
- **Komutlar:**
  - `npm run dev` → Yerel geliştirme (`http://localhost:4321`)
  - `npm run build` → Statik üretim çıktısı (`dist/`)
  - `npm run preview` → Derlenen `dist/` önizlemesi

```text
├── astro.config.mjs                 # Astro static config
├── package.json                     # Bağımlılıklar ve npm scriptleri
├── RTOB_Kurumsal_Kimlik_Kilavuzu.md # Resmi Kurumsal Kimlik Kılavuzu
├── public/
│   ├── rtob-logo-seffaf.png         # Resmi şeffaf RTÖB mührü
│   ├── images/
│   │   ├── team/                    # Yönetim portre fotoğrafları
│   │   └── guides/                  # Rehber görselleri (<rehber-slug>/ alt klasörlerinde)
│   └── logos/universities/          # Üniversite logoları (<slug>.svg | .png | .jpg)
├── scripts/
│   └── generate-stats.mjs           # Harici CSV -> anonim stats.json + universities.json üreticisi
└── src/
    ├── i18n/
    │   ├── tr.json                  # Aktif Türkçe marka, menü ve meta metinleri
    │   └── ru.json                  # Aktif Rusça (/ru) marka, menü ve meta metinleri
    ├── styles/
    │   ├── tokens.css               # KKK renk, boşluk, radius, tipografi tokenları
    │   └── global.css               # @theme tanımları, font importları, temel stiller (.rtob-container vb.)
    ├── layouts/
    │   └── BaseLayout.astro         # Ortak HTML iskeleti, favicon, OG meta, Header + <slot /> + Footer
    ├── components/
    │   ├── Header.astro             # Üst menü (masaüstü dropdownlar + mobil çekmece)
    │   ├── Footer.astro             # Alt bilgi, kurumsal linkler, iletişim kanalları, sabit imza
    │   ├── UniMarquee.astro         # Ana sayfa ok butonlu çift yönlü kayan üniversite şeridi
    │   ├── StatsStrip.astro         # Ana sayfa özet halka grafikleri
    │   ├── DonutChart.astro         # Etkileşimli SVG halka grafik + tıklanabilir alt-bölüm listesi
    │   ├── UniversityCatalog.astro  # Anlık aramalı + şehir filtreli üniversite kataloğu
    │   └── TeamCard.astro           # Yönetim ve temsilci portre kartı
    ├── data/
    │   ├── department-map.json      # Ham bölüm adları -> 7 ana akademik grup eşlemesi
    │   ├── stats.json               # Anonim istatistikler (generate-stats.mjs çıktısı)
    │   ├── universities.json        # Üniversite listesi + logo yolları (generate-stats.mjs çıktısı)
    │   ├── team.json                # Yönetim, koordinasyon, danışmanlar, konsey ve temsilciler
    │   └── rules.md                 # Topluluk İlkeleri ve Yaşam Kuralları metni
    └── pages/
        ├── index.astro              # / — Ana Sayfa
        ├── biz-kimiz.astro          # /biz-kimiz
        ├── kurallar.astro           # /kurallar
        ├── yonetim.astro            # /yonetim
        ├── veriler.astro            # /veriler
        ├── iletisim.astro           # /iletisim
        ├── ru/                      # Rusça sayfalar (/ru, /ru/biz-kimiz, /ru/kurallar, /ru/yonetim, /ru/veriler, /ru/iletisim)
        └── rehberler/               # Yalnızca Türkçe (i18n gerekmez)
            ├── index.astro          # /rehberler — Tüm rehberler grid sayfası
            ├── moskova.astro        # /rehberler/moskova
            ├── st-petersburg.astro  # /rehberler/st-petersburg
            ├── nijniy-novgorod.astro # /rehberler/nijniy-novgorod
            └── vize.astro           # /rehberler/vize
```

---

## 3. Görsel Sistem ve Sayfa Anatomisi (Design Tokens)

Yeni bir sayfa veya bileşen oluştururken mutlaka `src/styles/tokens.css` değişkenlerini kullan:

- **Renkler:**
  - Ana arka plan: `var(--color-bg)` (`#FFFFFF`)
  - İkincil yüzey / Hero / Kart zemini: `var(--color-surface)` (`#F4F6FA`) veya `var(--color-surface-alt)` (`#F6F8FB`)
  - Ana Lacivert (başlıklar, birincil butonlar): `var(--color-navy)` (`#0D2B6B`), koyu hover: `var(--color-navy-deep)` (`#071638`), yumuşak dolgu: `var(--color-navy-soft)` (`#EEF2F9`)
  - Vurgu Kırmızısı (aksan çizgileri, ikincil vurgu/CTA): `var(--color-crimson)` (`#C8102E`), yumuşak dolgu: `var(--color-crimson-soft)` (`#FDECEF`)
  - Gövde metni: `var(--color-text)` (`#161B26`), ikincil metin: `var(--color-text-muted)` (`#5A6578`)
  - Kenarlık: `var(--color-border)` (`#DCE2EC`)
- **Ölçüler & Köşe Yuvarlaklıkları:**
  - Ana kapsayıcı sınıfı: `.rtob-container` (max 1200px, yatay padding'li)
  - Kart köşesi: `rounded-[var(--radius-card)]` (`22px`) veya rehber/liste kartlarında `rounded-xl`
  - Buton köşesi: `rounded-[var(--radius-button)]` (`12px`) veya tam yuvarlak `rounded-full`
- **Tipografi:**
  - Başlıklar & nav etiketleri: `font-[family-name:var(--font-display)]` (`Montserrat`)
  - Gövde metni: `font-[family-name:var(--font-body)]` (`Inter`)
- **Etiket / Pill Kısıtlaması:**
  - `.rtob-pill` (`rtob-pill-navy`, `rtob-pill-crimson`) yalnızca `/iletisim` gibi adım göstergelerinde veya gelecek `/haberler` kartlarında kullanılır; diğer sayfalara gereksiz oval etiketler doldurma.

---

## 4. Görev Bazlı Uygulama Rehberi (Playbooks)

### A. Yönetim, Konsey veya Temsilci Değiştirmek
1. `src/data/team.json` ve `src/pages/yonetim.astro` dosyalarını oku (mevcut grup anahtarlarını gör).
2. İlgili kategoriye (`president`, `coordination`, `advisors`, `council` vb.) nesne ekle/düzenle/sil:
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
3. Fotoğraf varsa `public/images/team/<slug>.(jpg|png|webp)` konumuna koy ve `photo` alanını `/images/team/...` yap; yoksa `photo: null` bırak (`TeamCard.astro` otomatik silüet gösterir).
4. Sadece `approved: true` olan kayıtlar sayfada listelenir. Telefon veya e-posta alanı ekleme.

### B. Linkleri, İletişim Kanallarını veya Mevcut Metinleri Güncellemek
- **WhatsApp grubu, Taplink formu, resmi e-posta, sosyal medya:** `src/pages/iletisim.astro` ve `src/components/Footer.astro` içindeki ilgili `<a href="...">` bağlantılarını güncelle (dış linklerde `target="_blank" rel="noopener noreferrer"` koru).
- **Menü etiketleri, marka imzası, footer metinleri:** `src/i18n/tr.json` dosyasını düzenle.
- **Topluluk kuralları:** `src/data/rules.md` dosyasını düzenle (`src/pages/kurallar.astro` buradan okur).

### C. Yeni Bir Rehber Sayfası Eklemek (`/rehberler/<slug>`)
1. Varsa görselleri `public/images/guides/<slug>/` altına koy.
2. Mevcut bir rehberi (ör. `src/pages/rehberler/moskova.astro` veya `vize.astro`) referans alarak `src/pages/rehberler/<slug>.astro` oluştur (`BaseLayout` ile sar, aynı sayfa başlığı ve bölüm hiyerarşisini kullan).
3. `src/pages/rehberler/index.astro` içindeki `guides` dizisine yeni kartı ekle (`href`, `city`, `title`, `description`).
4. `src/i18n/tr.json` içindeki `nav` objesine yeni etiket ekle (ör. `"guideKazan": "Kazan Rehberi"`).
5. `src/components/Header.astro` içinde `guidesDropdownLinks` dizisine (ve mobil menüdeki rehberler listesine) yeni linki ekle.

### D. Sitede Olmayan Yepyeni Bir Sayfa Oluşturup Navbar'a Eklemek
Sitenin görsel bütünlüğünü bozmamak için şu şablonu izle:
1. **Sayfa Dosyası:** `src/pages/<slug>.astro` oluştur ve `BaseLayout` ile sar:
   ```astro
   ---
   import BaseLayout from '../layouts/BaseLayout.astro';
   ---
   <BaseLayout title="Sayfa Başlığı — Rusya Türk Öğrenci Birliği (RTÖB)" description="Kısa sayfa açıklaması.">
     <!-- 1. Standart İç Sayfa Başlık Bandı -->
     <section class="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-8 sm:py-12">
       <div class="rtob-container text-center">
         <h1>Sayfa Başlığı</h1>
         <div class="mx-auto mt-2 h-0.5 w-16 bg-[#C8102E]" aria-hidden="true" />
         <p class="mx-auto mt-3 max-w-2xl text-sm text-[var(--color-text-muted)] sm:text-base">
           Kısa ve net giriş açıklaması.
         </p>
       </div>
     </section>

     <!-- 2. İçerik Bölümleri -->
     <section class="rtob-container space-y-10 py-10 sm:py-12">
       <div class="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-white p-6 sm:p-8">
         <!-- İçerik -->
       </div>
     </section>
   </BaseLayout>
   ```
   *(Not: Eğer `/haberler` gibi duyuru/gönderi kartları yapılacaksa `src/styles/tokens.css` içinde hazır tanımlı `.rtob-post-rejim-a`, `.rtob-post-rejim-b-navy`, `.rtob-post-rejim-b-amber`, `.rtob-post-rejim-b-mono` sınıflarını kullan.)*
2. **Çeviri / Etiket:** `src/i18n/tr.json` içinde `nav` altına kısa menü başlığını ekle.
3. **Navbar Entegrasyonu (`src/components/Header.astro`):**
   - Üst menü tek satırda kalmalı ve `lg` kırılımında taşmamalıdır.
   - Kurumsal/toplulukla ilgili bir sayfaysa öncelikle `rtobDropdownLinks` içine ekle.
   - Doğrudan üst barda görünmesi gerekiyorsa mevcut linklerin `rounded-[var(--radius-button)] px-4 py-2 font-[family-name:var(--font-display)] text-[14px] font-semibold` sınıflarını ve `isActive(...)` mantığını birebir uygula.
   - **Önemli:** `Header.astro` dosyasının tamamını oku ve **hem masaüstü `<nav>` hem de mobil çekmece menüsü** içine yeni linki ekle.
4. **Footer (İsteğe Bağlı):** Kurumsal ana sayfalardansa `src/components/Footer.astro` içindeki hızlı linklere de ekle.

### E. Üniversite Logoları ve İstatistik Verileri
- Eksik veya yeni üniversite logosu eklemek için `public/logos/universities/<slug>.(svg|png|jpg)` dosyasını ekle ve `src/data/universities.json` içindeki ilgili kaydın `hasLogo` / `logoPath` alanını güncelle (veya harici bir CSV varsa `node scripts/generate-stats.mjs <csv-yolu>` çalıştır; CSV'yi asla depoya kaydetme).
- Yeni bölüm eşlemeleri için `src/data/department-map.json` dosyasını güncelle.

---

## 5. Teslim Öncesi Kontrol Listesi

Her değişiklikten sonra şu kontrolleri yapmadan görevi tamamlandı sayma:
1. `npm run build` hatasız tamamlandı mı?
2. `src/` veya `public/` içine dış CDN URL'si, ham CSV/Excel veya kişisel iletişim bilgisi (telefon/kişisel e-posta) eklendi mi? (Eklendiyse temizle.)
3. `Header.astro` değiştiyse hem masaüstü hem mobil menü güncellendi mi?
4. Açık mod ve KKK renk/tipografi tokenları korundu mu?
