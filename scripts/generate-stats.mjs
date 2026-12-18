import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const siteRoot = path.resolve(__dirname, '..');

const csvPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : process.env.STUDENTS_CSV_PATH
    ? path.resolve(process.env.STUDENTS_CSV_PATH)
    : path.join(siteRoot, 'data-raw', 'students.csv');
const deptMapPath = path.join(siteRoot, 'src', 'data', 'department-map.json');
const statsOutPath = path.join(siteRoot, 'src', 'data', 'stats.json');
const universitiesOutPath = path.join(siteRoot, 'src', 'data', 'universities.json');
const logosDir = path.join(siteRoot, 'public', 'logos', 'universities');

/**
 * Convert Turkish/Latin text to a URL-safe slug.
 */
function slugify(text) {
  const trMap = {
    ç: 'c', Ç: 'c',
    ğ: 'g', Ğ: 'g',
    ı: 'i', İ: 'i',
    ö: 'o', Ö: 'o',
    ş: 's', Ş: 's',
    ü: 'u', Ü: 'u',
  };
  return text
    .split('')
    .map((ch) => trMap[ch] || ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Parse RFC-4180 CSV text, stripping UTF-8 BOM if present.
 */
function parseCSV(text) {
  const clean = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
  const rows = [];
  let row = [];
  let val = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        val += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        val += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(val.trim());
      val = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(val.trim());
      rows.push(row);
      row = [];
      val = '';
      i++;
    } else if (ch === '\n') {
      row.push(val.trim());
      rows.push(row);
      row = [];
      val = '';
    } else {
      val += ch;
    }
  }

  if (val.length > 0 || row.length > 0) {
    row.push(val.trim());
    rows.push(row);
  }
  return rows;
}

/**
 * Format display-friendly approximate count for cities.
 */
function formatDisplayCount(count) {
  if (count >= 100) return `${Math.floor(count / 10) * 10}+`;
  if (count >= 20) return `${Math.floor(count / 5) * 5}+`;
  return `${count}`;
}

/**
 * Extract shortCode from university name (e.g. "(RUDN)" -> "RUDN") or generate initials.
 */
function extractShortCode(name) {
  const match = name.match(/\(([^)]+)\)\s*$/);
  if (match) return match[1].trim();
  const words = name
    .replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !['ve', 'ile', 'devlet', 'üniversitesi', 'ulusal', 'araştırma'].includes(w.toLowerCase()));
  return words.slice(0, 4).map((w) => w[0].toUpperCase()).join('') || 'UNİ';
}

/**
 * Check if a logo file exists for a university slug.
 */
function findUniversityLogo(slug) {
  if (!fs.existsSync(logosDir)) {
    return { hasLogo: false, logoPath: null };
  }
  const exts = ['.svg', '.png', '.webp', '.jpg', '.jpeg'];
  for (const ext of exts) {
    const candidate = path.join(logosDir, `${slug}${ext}`);
    if (fs.existsSync(candidate)) {
      return { hasLogo: true, logoPath: `/logos/universities/${slug}${ext}` };
    }
  }
  return { hasLogo: false, logoPath: null };
}

function main() {
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV not found: ${csvPath}`);
    process.exit(1);
  }
  if (!fs.existsSync(deptMapPath)) {
    console.error(`Department map not found: ${deptMapPath}`);
    process.exit(1);
  }

  const deptMap = JSON.parse(fs.readFileSync(deptMapPath, 'utf8'));
  const rawCsv = fs.readFileSync(csvPath, 'utf8');
  const parsedRows = parseCSV(rawCsv).filter((r) => r.length >= 5);

  // Header: Ad Soyad, Şehir, Üniversite, Eğitim Derecesi, Bölüm
  const dataRows = parsedRows.slice(1);
  const totalRecords = dataRows.length;

  const cityCounts = new Map();
  const degreeCounts = new Map();
  const disciplineCounts = new Map();
  const disciplineSubgroups = new Map();
  const deptCounts = new Map();
  const uniMap = new Map();
  const unmappedDepts = new Set();

  const subgroupMergeMap = {
    'Yazılım Mühendisliği': 'Bilgisayar ve Yazılım Mühendisliği',
    'Uygulamalı Bilişim': 'Bilgisayar ve Yazılım Mühendisliği',
    'Bilişim ve Bilgisayar Mühendisliği': 'Bilgisayar ve Yazılım Mühendisliği',
    'Bilişim Sistemleri ve Teknolojileri': 'Bilgisayar ve Yazılım Mühendisliği',
    'Termal Enerji Mühendisliği': 'Enerji Sistemleri Mühendisliği',
    'Termal Enerji ve Isı Tekniği': 'Enerji Sistemleri Mühendisliği',
    'Enerjide Su ve Yakıt Teknolojisi': 'Enerji Sistemleri Mühendisliği',
    'Elektrik Enerjisi ve Elektrik Mühendisliği': 'Elektrik ve Elektronik Mühendisliği',
    'Elektrik Mühendisliği': 'Elektrik ve Elektronik Mühendisliği',
    'Elektrikli Tahrik ve Otomasyon': 'Elektrik ve Elektronik Mühendisliği',
    'Elektrik Santralleri ve Trafo Merkezleri': 'Elektrik ve Elektronik Mühendisliği',
    'Yüksek Gerilim Elektroteknolojileri': 'Elektrik ve Elektronik Mühendisliği',
    'Nükleer Enerji ve Termal Fizik': 'Nükleer Enerji Mühendisliği',
    'Nükleer Fizik ve Teknolojiler': 'Nükleer Enerji Mühendisliği',
    'Nükleer Fizik ve Termal Fizik': 'Nükleer Enerji Mühendisliği',
    'Uçak ve Havacılık Mühendisliği': 'Havacılık ve Uzay Mühendisliği',
    'Roket ve Uzay Araçları Mühendisliği': 'Havacılık ve Uzay Mühendisliği',
    'Roket Kompleksleri ve Kozmonotik': 'Havacılık ve Uzay Mühendisliği',
    'Hava Araçları ve Uçak Motorlarının Teknik İşletimi ve Bakımı': 'Havacılık ve Uzay Mühendisliği',
    'Havaalanı İşletmeciliği ve Uçuş Emniyeti': 'Havacılık ve Uzay Mühendisliği',
    'Pilotaj': 'Havacılık ve Uzay Mühendisliği',
    'Kimya Teknolojisi': 'Kimya Mühendisliği',
    'İnce Kimya Teknolojileri': 'Kimya Mühendisliği',
    'Deniz Ulaştırma İşletme Mühendisliği (Gemi Kaptanlığı)': 'Gemi ve Deniz Mühendisliği',
    'Gemi İnşaatı ve Deniz Mühendisliği': 'Gemi ve Deniz Mühendisliği',
    'Su Taşımacılığı Yönetimi ve Hidrografi': 'Gemi ve Deniz Mühendisliği',
    'Teknolojik Süreç Otomasyon Sistemleri': 'Mekatronik ve Robotik',
    'Soğutma, Kriyojenik Teknik ve Yaşam Destek Sistemleri': 'Makine Mühendisliği',
    'Makine Mühendisliği Teknolojileri': 'Makine Mühendisliği',
    'Endüstriyel Teknolojiler ve Tasarım': 'Endüstri Mühendisliği',
    'Ulaştırma Teknolojileri ve İşletimi': 'Endüstri Mühendisliği',
    'Mühendislik': 'Endüstri Mühendisliği',
    'Uluslararası İlişkiler (Avrupa ve Asya Çalışmaları)': 'Uluslararası İlişkiler',
    'Uluslararası İlişkiler, Küresel ve Bölgesel Çalışmalar': 'Uluslararası İlişkiler',
    'Yönetim': 'İşletme ve Yönetim',
    'Stratejik Yönetim': 'İşletme ve Yönetim',
    'Yönetim Teknolojileri ve Organizasyon Geliştirme': 'İşletme ve Yönetim',
    'İşletme Yönetimi (MBA)': 'İşletme ve Yönetim',
    'Uluslararası Pazarlama': 'İşletme ve Yönetim',
    'Reklamcılık ve Halkla İlişkiler': 'İşletme ve Yönetim',
    'Turizm Rehberliği': 'Turizm',
    'Temel Tıp Bilimleri': 'Genel Tıp',
    'Yabancı Dil Olarak Rusça (Filoloji)': 'Rus Dili ve Edebiyatı',
    'Yabancı Dil Olarak Rusça': 'Rus Dili ve Edebiyatı',
    'Rus Dili ve Rusya Halklarının Dilleri': 'Rus Dili ve Edebiyatı',
    'Rus Dili': 'Rus Dili ve Edebiyatı',
    'Rus Edebiyatı': 'Rus Dili ve Edebiyatı',
    'Çok Dilli Dünyada Rus Edebiyatı': 'Rus Dili ve Edebiyatı',
    'Yabancı Ülke Halklarının Dilleri': 'Filoloji',
    'Pedagoji Eğitimi': 'Pedagoji',
    'Genel Tarih': 'Tarih',
    'Dilbilim ve Çeviri': 'Dilbilim',
    'Veteriner Patoloji, Morfoloji, Fizyoloji, Farmakoloji ve Toksikoloji': 'Veteriner Hekimlik',
    'Veterinerlik Bulaşıcı Hastalıkları ve İmmünoloji': 'Veteriner Hekimlik',
    'Veterinerlik ve Gıda Güvenliği': 'Veteriner Hekimlik',
    'Klinik Psikoloji': 'Psikoloji',
    'Çocuk ve Aile Klinik Psikolojisi': 'Psikoloji',
    'Psikolojik ve Pedagojik Eğitim': 'Psikoloji',
    'Edebiyat ve Medya İletişimi': 'Medya ve İletişim',
    'Grafik Tasarım': 'Görsel Sanatlar ve Tasarım',
    'Tasarım': 'Görsel Sanatlar ve Tasarım',
    'Güzel Sanatlar': 'Görsel Sanatlar ve Tasarım',
    'Resim': 'Görsel Sanatlar ve Tasarım',
    'Sanat Tarihi': 'Görsel Sanatlar ve Tasarım',
    'Konser Performans Sanatı': 'Sahne Sanatları ve Müzik',
    'Tiyatro Çalışmaları': 'Sahne Sanatları ve Müzik',
    'Matematik ve Bilgisayar Bilimleri': 'Matematik ve Fizik',
    'Uygulamalı Fizik ve Matematik': 'Matematik ve Fizik',
    'Ekoloji ve Doğa Yönetimi': 'Ekoloji',
  };

  let profiledDegreeCount = 0;
  let profiledDeptCount = 0;
  const mergedDeptDiscipline = new Map();

  for (const row of dataRows) {
    // PII Stripping: index 0 (Ad Soyad) is intentionally never read or stored.
    const city = row[1];
    const university = row[2];
    const degree = row[3];
    const department = row[4];

    if (city) {
      cityCounts.set(city, (cityCounts.get(city) || 0) + 1);
    }

    if (university) {
      if (!uniMap.has(university)) {
        uniMap.set(university, { name: university, city, count: 0 });
      }
      uniMap.get(university).count += 1;
    }

    if (degree && degree !== '-') {
      profiledDegreeCount += 1;
      degreeCounts.set(degree, (degreeCounts.get(degree) || 0) + 1);
    }

    if (department && department !== '-' && department !== 'Belirtilmemiş') {
      const discipline = deptMap[department];
      if (!discipline) {
        unmappedDepts.add(department);
      } else {
        profiledDeptCount += 1;
        disciplineCounts.set(discipline, (disciplineCounts.get(discipline) || 0) + 1);

        const mergedSub = subgroupMergeMap[department] || department;
        deptCounts.set(mergedSub, (deptCounts.get(mergedSub) || 0) + 1);
        mergedDeptDiscipline.set(mergedSub, discipline);

        if (!disciplineSubgroups.has(discipline)) {
          disciplineSubgroups.set(discipline, new Map());
        }
        const subMap = disciplineSubgroups.get(discipline);
        subMap.set(mergedSub, (subMap.get(mergedSub) || 0) + 1);
      }
    }
  }

  if (unmappedDepts.size > 0) {
    console.error('ERROR: Unmapped departments found in CSV:');
    for (const d of [...unmappedDepts].sort()) {
      console.error(`  - ${d}`);
    }
    process.exit(1);
  }

  const roundPct = (count, total) => Number(((count / total) * 100).toFixed(1));

  const cities = [...cityCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      slug: slugify(name),
      count,
      percentage: roundPct(count, totalRecords),
      displayCount: formatDisplayCount(count),
    }));

  const degreeOrder = ['Lisans', 'Yüksek Lisans', 'Doktora'];
  const degrees = [...degreeCounts.entries()]
    .sort((a, b) => {
      const ia = degreeOrder.indexOf(a[0]);
      const ib = degreeOrder.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map(([name, count]) => ({
      name,
      count,
      percentage: roundPct(count, profiledDegreeCount),
    }));

  const disciplines = [...disciplineCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => {
      const subMap = disciplineSubgroups.get(name) || new Map();
      const subgroups = [...subMap.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
        .map(([subName, subCount]) => ({
          name: subName,
          percentage: roundPct(subCount, profiledDeptCount),
        }));
      return {
        name,
        count,
        percentage: roundPct(count, profiledDeptCount),
        subgroups,
      };
    });

  const topDepartments = [...deptCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
    .slice(0, 10)
    .map(([name, count]) => ({
      name,
      discipline: mergedDeptDiscipline.get(name),
      count,
      percentage: roundPct(count, profiledDeptCount),
    }));

  const universities = [...uniMap.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'))
    .map(({ name, city, count }) => {
      const slug = slugify(name);
      const { hasLogo, logoPath } = findUniversityLogo(slug);
      return {
        name,
        shortCode: extractShortCode(name),
        slug,
        city,
        citySlug: slugify(city),
        percentage: roundPct(count, totalRecords),
        hasLogo,
        logoPath,
      };
    });

  // Grid sıralaması: MAI'yi üst sıralara, MPEI'yi orta-alt sıralara taşı
  const moveUniToIndex = (slug, targetIdx) => {
    const idx = universities.findIndex((u) => u.slug === slug);
    if (idx !== -1 && targetIdx >= 0 && targetIdx < universities.length) {
      const [item] = universities.splice(idx, 1);
      universities.splice(targetIdx, 0, item);
    }
  };
  moveUniToIndex('moskova-havacilik-enstitusu-mai', 2);
  moveUniToIndex('moskova-enerji-enstitusu-mpei', 35);

  const stats = {
    studentCountDisplay: '700+',
    universityCount: universities.length,
    cityCount: cities.length,
    totalRecords,
    profiledDegreeCount,
    profiledDepartmentCount: profiledDeptCount,
    cities,
    degrees,
    disciplines,
    topDepartments,
  };

  fs.mkdirSync(path.dirname(statsOutPath), { recursive: true });
  fs.writeFileSync(statsOutPath, `${JSON.stringify(stats, null, 2)}\n`, 'utf8');
  fs.writeFileSync(universitiesOutPath, `${JSON.stringify(universities, null, 2)}\n`, 'utf8');

  console.log(`Generated stats.json (${totalRecords} records, ${cities.length} cities, ${disciplines.length} disciplines, 0 unmapped)`);
  console.log(`Generated universities.json (${universities.length} universities)`);
}

main();
