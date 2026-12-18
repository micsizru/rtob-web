export const CITY_RU: Record<string, string> = {
  'Moskova': 'Москва',
  'St. Petersburg': 'Санкт-Петербург',
  'Yekaterinburg': 'Екатеринбург',
  'Kazan': 'Казань',
  'Nijniy Novgorod': 'Нижний Новгород',
  'Tomsk': 'Томск',
  'Saratov': 'Саратов',
  'Stavropol': 'Ставрополь',
  'Tümen': 'Тюмень',
  'Nalçik': 'Нальчик',
};

export const DEGREE_RU: Record<string, string> = {
  'Lisans': 'Бакалавриат',
  'Yüksek Lisans': 'Магистратура',
  'Doktora': 'Аспирантура',
};

export const DISCIPLINE_RU: Record<string, string> = {
  'Mühendislik ve Bilişim': 'Инженерия и ИТ',
  'İktisadi, İdari ve Siyasal Bilimler': 'Экономика, управление и политика',
  'Tıp ve Sağlık Bilimleri': 'Медицина и здравоохранение',
  'Dil ve Filoloji': 'Языки и филология',
  'İnsan ve Toplum Bilimleri': 'Гуманитарные и социальные науки',
  'Sanat ve Tasarım': 'Искусство и дизайн',
  'Temel Bilimler': 'Фундаментальные науки',
};

export const DEPT_RU: Record<string, string> = {
  'Bilgisayar ve Yazılım Mühendisliği': 'Программная инженерия и ИТ',
  'Uluslararası İlişkiler': 'Международные отношения',
  'Genel Tıp': 'Лечебное дело',
  'Elektrik ve Elektronik Mühendisliği': 'Электротехника и электроника',
  'Enerji Sistemleri Mühendisliği': 'Энергетические системы',
  'Nükleer Enerji Mühendisliği': 'Ядерная энергетика',
  'Diş Hekimliği': 'Стоматология',
  'Filoloji': 'Филология',
  'Havacılık ve Uzay Mühendisliği': 'Авиационная и космическая техника',
  'İşletme ve Yönetim': 'Менеджмент и управление',
  'Mimarlık': 'Архитектура',
  'İnşaat Mühendisliği': 'Строительство',
  'Makine Mühendisliği': 'Машиностроение',
  'Kimya Mühendisliği': 'Химическая технология',
  'Biyomedikal Mühendisliği': 'Биомедицинская инженерия',
  'Ekonomi': 'Экономика',
  'Hukuk': 'Юриспруденция',
  'Siyaset Bilimi': 'Политология',
  'Psikoloji': 'Психология',
  'Tarih': 'История',
  'Sosyoloji': 'Социология',
  'Gazetecilik ve Medya': 'Журналистика и медиа',
  'Eczacılık': 'Фармация',
  'Veterinerlik': 'Ветеринария',
  'Matematik': 'Математика',
  'Fizik': 'Физика',
  'Kimya': 'Химия',
  'Biyoloji': 'Биология',
  'Mütercim Tercümanlık': 'Перевод и переводоведение',
  'Rus Dili ve Edebiyatı': 'Русский язык и литература',
  'Tasarım': 'Дизайн',
  'Müzik': 'Музыка',
  'Güzel Sanatlar': 'Изобразительное искусство',
};

export const trCity = (name: string, lang: 'tr' | 'ru') =>
  lang === 'ru' ? CITY_RU[name] ?? name : name;

export const trDegree = (name: string, lang: 'tr' | 'ru') =>
  lang === 'ru' ? DEGREE_RU[name] ?? name : name;

export const trDiscipline = (name: string, lang: 'tr' | 'ru') =>
  lang === 'ru' ? DISCIPLINE_RU[name] ?? name : name;

export const trDept = (name: string, lang: 'tr' | 'ru') =>
  lang === 'ru' ? DEPT_RU[name] ?? name : name;
