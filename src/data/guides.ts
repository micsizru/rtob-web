export type GuideSlug =
  | 'moskova'
  | 'st-petersburg'
  | 'nijniy-novgorod'
  | 'vize'
  | 'bolum-kodlari'
  | 'yok-denkligi';

export type GuideDatePrecision = 'day' | 'month' | 'year';

export interface GuideDates {
  /** ISO string: 'YYYY-MM-DD' | 'YYYY-MM' | 'YYYY' */
  publishedAt: string;
  /** Optional ISO string: 'YYYY-MM-DD' | 'YYYY-MM' | 'YYYY' */
  updatedAt?: string;
  /**
   * Optional override for display and equality comparison granularity.
   * When omitted, precision is inferred from `publishedAt`:
   * - 'YYYY' -> 'year'
   * - 'YYYY-MM' -> 'month'
   * - 'YYYY-MM-DD' -> 'day'
   */
  displayPrecision?: GuideDatePrecision;
}

export const guideDates: Record<GuideSlug, GuideDates> = {
  moskova: {
    publishedAt: '2026-08',
  },
  'st-petersburg': {
    publishedAt: '2026-08',
  },
  'nijniy-novgorod': {
    publishedAt: '2026-08',
  },
  vize: {
    publishedAt: '2026-12-12',
  },
  'bolum-kodlari': {
    publishedAt: '2026-12-14',
  },
  'yok-denkligi': {
    publishedAt: '2026-12-17',
  },
};

const TR_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const RU_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const RU_MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export function inferDatePrecision(isoDate: string): GuideDatePrecision {
  const parts = isoDate.trim().split('-');
  if (parts.length === 1) return 'year';
  if (parts.length === 2) return 'month';
  return 'day';
}

export function normalizeDateKey(isoDate: string, precision: GuideDatePrecision): string {
  const [year = '', month = '', day = ''] = isoDate.trim().split('-');
  if (precision === 'year') return year;
  if (precision === 'month') return month ? `${year}-${month.padStart(2, '0')}` : year;
  if (month && day) return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  if (month) return `${year}-${month.padStart(2, '0')}`;
  return year;
}

export function shouldShowUpdatedDate(dates: GuideDates): boolean {
  if (!dates.updatedAt) return false;
  const precision = dates.displayPrecision ?? inferDatePrecision(dates.publishedAt);
  return (
    normalizeDateKey(dates.publishedAt, precision) !==
    normalizeDateKey(dates.updatedAt, precision)
  );
}

export function formatGuideDate(
  isoDate: string,
  lang: 'tr' | 'ru' = 'tr',
  precision?: GuideDatePrecision,
): string {
  const parts = isoDate.trim().split('-');
  const year = parts[0];
  const monthIdx = parts[1] ? Number(parts[1]) - 1 : -1;
  const day = parts[2] ? Number(parts[2]) : NaN;
  const effectivePrecision = precision ?? inferDatePrecision(isoDate);

  if (!year) return isoDate;

  if (effectivePrecision === 'year' || monthIdx < 0 || monthIdx > 11) {
    return year;
  }

  if (effectivePrecision === 'month' || Number.isNaN(day)) {
    return lang === 'ru'
      ? `${RU_MONTHS_NOMINATIVE[monthIdx]} ${year}`
      : `${TR_MONTHS[monthIdx]} ${year}`;
  }

  return lang === 'ru'
    ? `${day} ${RU_MONTHS_GENITIVE[monthIdx]} ${year}`
    : `${day} ${TR_MONTHS[monthIdx]} ${year}`;
}
