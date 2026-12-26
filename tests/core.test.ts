import { describe, expect, it } from 'vitest';
import { compareQuotes, documentNumber, lineTotal, totals } from '../src/lib/calculations';
import { dateLabel, en, fa, jalali, jalaliInput, money, normalize, wordAmount } from '../src/lib/format';
import { emptyData, seedData } from '../src/lib/seed';
import { validateData } from '../src/lib/storage';

const item = { id: '1', name: 'عدس سبز', brand: 'گلستان', unit: 'کیسه', quantity: 2, price: 1250000 };

describe('invoice calculations', () => {
  it('calculates subtotal, discount, tax and total', () => {
    expect(lineTotal(item)).toBe(2500000);
    expect(totals({ items: [item], discount: 100000, tax: 10 })).toEqual({ subtotal: 2500000, discount: 100000, tax: 240000, total: 2640000 });
  });
  it('caps discounts and handles empty documents', () => {
    expect(totals({ items: [item], discount: 5000000, tax: 0 }).total).toBe(0);
    expect(totals({ items: [], discount: 0, tax: 0 }).total).toBe(0);
  });
  it('generates separate sequential document numbers', () => {
    expect(documentNumber('quote', 1405, 12)).toBe('PF-1405-0012');
    expect(documentNumber('invoice', 1405, 3)).toBe('INV-1405-0003');
  });
});

describe('Persian formatting', () => {
  it('converts and validates Jalali dates', () => {
    expect(jalali('2026-12-26')).toBe('1405/10/05');
    expect(jalaliInput('۱۴۰۵/۱۰/۰۵')).toBe('2026-12-26');
    expect(jalaliInput('1405/13/01')).toBeNull();
    expect(dateLabel('2026-12-26')).toBe('۱۴۰۵/۱۰/۰۵');
  });
  it('formats Persian money and words', () => {
    expect(money(1250000)).toBe('۱٬۲۵۰٬۰۰۰');
    expect(fa('09161117699')).toBe('۰۹۱۶۱۱۱۷۶۹۹');
    expect(en('۱۲۳')).toBe('123');
    expect(wordAmount(1250000)).toBe('یک میلیون و دویست و پنجاه هزار');
    expect(normalize('  عدس‌سبز  ')).toBe('عدس سبز');
  });
});

describe('supplier comparisons and data', () => {
  it('finds minimum, maximum and spread', () => {
    expect(compareQuotes([{ price: 1190000 }, { price: 1275000 }])).toEqual({ min: 1190000, max: 1275000, spread: 7 });
    expect(compareQuotes([])).toEqual({ min: 0, max: 0, spread: 0 });
  });
  it('starts with valid clearly marked demo data', () => {
    const data = seedData();
    expect(validateData(data)).toBe(true);
    expect(data.demo).toBe(true);
    expect(data.settings.phone).toBe('09161117699');
    expect(data.settings.address).toContain('بنکدارن');
    expect(data.documents).toHaveLength(12);
    expect(data.supplierQuotes.some((quote) => quote.brand === 'سبزفام')).toBe(true);
  });
  it('can clear demo data without losing company settings', () => {
    const data = emptyData();
    expect(validateData(data)).toBe(true);
    expect(data.demo).toBe(false);
    expect(data.documents).toEqual([]);
    expect(data.settings.name).toBe('پخش مواد غذایی آل ناصر');
  });
  it('rejects malformed backups', () => {
    expect(validateData({ version: 1 })).toBe(false);
    const data = seedData();
    data.documents[0].items[0].price = Number.NaN;
    expect(validateData(data)).toBe(false);
  });
});
