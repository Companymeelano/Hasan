import type { Document, DocumentItem, Status } from '../types';

export const statuses: Record<Status, { label: string; tone: string }> = {
  draft: { label: 'پیش‌نویس', tone: 'muted' },
  sent: { label: 'ارسال‌شده', tone: 'blue' },
  approved: { label: 'تأییدشده', tone: 'green' },
  unpaid: { label: 'پرداخت‌نشده', tone: 'amber' },
  partial: { label: 'پرداخت جزئی', tone: 'amber' },
  paid: { label: 'پرداخت‌شده', tone: 'green' },
  overdue: { label: 'سررسید گذشته', tone: 'red' },
  returned: { label: 'مرجوعی', tone: 'blue' },
  cancelled: { label: 'لغوشده', tone: 'red' },
};

export const docTypes = { quote: 'پیش‌فاکتور', invoice: 'فاکتور' };

export function lineTotal(item: DocumentItem) { return Math.round(item.quantity * item.price); }

export function totals(doc: Pick<Document, 'items' | 'discount' | 'tax'>) {
  const subtotal = doc.items.reduce((sum, item) => sum + lineTotal(item), 0);
  const discount = Math.min(subtotal, Math.max(0, Math.round(doc.discount || 0)));
  const afterDiscount = subtotal - discount;
  const tax = Math.round(afterDiscount * Math.max(0, doc.tax || 0) / 100);
  return { subtotal, discount, tax, total: afterDiscount + tax };
}

export function documentNumber(type: 'quote' | 'invoice', year: number, counter: number) {
  return `${type === 'quote' ? 'PF' : 'INV'}-${year}-${String(counter).padStart(4, '0')}`;
}

export function compareQuotes<T extends { price: number }>(quotes: T[]) {
  if (!quotes.length) return { min: 0, max: 0, spread: 0 };
  const prices = quotes.map((quote) => quote.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return { min, max, spread: min ? Math.round((max - min) / min * 100) : 0 };
}
