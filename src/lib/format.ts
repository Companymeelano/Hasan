import jalaali from 'jalaali-js';

export const fa = (value: number | string | null | undefined) => value === null || value === undefined ? '' : String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
export const en = (value: string) => value.replace(/[۰-۹٠-٩]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) >= 0 ? '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) : '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
export const money = (value: number) => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(Math.round(value));
export const number = (value: number) => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 }).format(value);
export const numeric = (value: string | number) => Number(en(String(value)).replace(/[^\d.\-]/g, '')) || 0;
export const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function isoDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function jalali(date: string | Date = new Date()) {
  const d = typeof date === 'string' ? new Date(`${date.slice(0, 10)}T12:00:00`) : date;
  if (Number.isNaN(d.getTime())) return '—';
  const j = jalaali.toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return `${j.jy}/${String(j.jm).padStart(2, '0')}/${String(j.jd).padStart(2, '0')}`;
}

export function jalaliInput(value: string) {
  const parts = en(value.trim()).replace(/-/g, '/').split('/').map(Number);
  if (parts.length !== 3 || !jalaali.isValidJalaaliDate(parts[0], parts[1], parts[2])) return null;
  const g = jalaali.toGregorian(parts[0], parts[1], parts[2]);
  return `${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
}

export function currentJalaliYear() { return jalaali.toJalaali(new Date()).jy; }

export function dateLabel(date: string, withYear = true) {
  if (!date) return '—';
  const parts = jalali(date).split('/');
  return parts.length === 3 ? fa(withYear ? parts.join('/') : parts.slice(1).join('/')) : '—';
}

export function todayLabel() {
  const now = new Date();
  const day = new Intl.DateTimeFormat('fa-IR', { weekday: 'long' }).format(now);
  const j = jalaali.toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  return `${day}، ${fa(j.jd)} ${months[j.jm - 1]} ${fa(j.jy)}`;
}

export function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return isoDate(date);
}

export function normalize(value: string) {
  return en(value).trim().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').replace(/\s+/g, ' ').toLowerCase();
}

export function matches(value: string, query: string) { return normalize(value).includes(normalize(query)); }

export function wordAmount(value: number) {
  if (!value) return 'صفر';
  const small = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
  const tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
  const hundreds = ['', 'یکصد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
  const scales = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];
  const group = (n: number): string => {
    if (n < 20) return small[n];
    if (n < 100) return `${tens[Math.floor(n / 10)]}${n % 10 ? ` و ${small[n % 10]}` : ''}`;
    return `${hundreds[Math.floor(n / 100)]}${n % 100 ? ` و ${group(n % 100)}` : ''}`;
  };
  const parts: string[] = [];
  let n = Math.round(Math.abs(value));
  let index = 0;
  while (n > 0 && index < scales.length) {
    const part = n % 1000;
    if (part) parts.unshift(`${group(part)}${scales[index] ? ` ${scales[index]}` : ''}`);
    n = Math.floor(n / 1000);
    index++;
  }
  return `${value < 0 ? 'منفی ' : ''}${parts.join(' و ')}`;
}
