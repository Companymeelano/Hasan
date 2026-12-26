import { describe, expect, it } from 'vitest';
import ExcelJS from 'exceljs';
import { importQuotes } from '../src/lib/excel';

async function file(rows: unknown[][]) {
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet('استعلام');
  rows.forEach((row) => sheet.addRow(row));
  const buffer = await book.xlsx.writeBuffer();
  return new File([buffer], 'quotes.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

describe('Excel import', () => {
  it('imports Persian headers, numbers and Jalali dates', async () => {
    const input = await file([['محصول', 'برند', 'تأمین‌کننده', 'قیمت (تومان)', 'واحد', 'بسته‌بندی', 'تاریخ'], ['عدس سبز', 'گلستان', 'پخش بهین', '۱٬۲۴۰٬۰۰۰', 'کیسه', '۱۰ کیلویی', '۱۴۰۵/۱۰/۰۵']]);
    const quotes = await importQuotes(input);
    expect(quotes).toHaveLength(1);
    expect(quotes[0]).toMatchObject({ productName: 'عدس سبز', brand: 'گلستان', supplier: 'پخش بهین', price: 1240000, date: '2026-12-26' });
  });
  it('rejects missing required columns', async () => {
    await expect(importQuotes(await file([['محصول', 'برند'], ['عدس', 'گلستان']]))).rejects.toThrow('الزامی');
  });
  it('rejects invalid prices', async () => {
    await expect(importQuotes(await file([['محصول', 'تأمین‌کننده', 'قیمت'], ['عدس', 'پخش', 0]]))).rejects.toThrow('قیمت معتبر');
  });
});
