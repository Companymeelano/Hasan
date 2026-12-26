import type { Data, SupplierQuote } from '../types';
import { downloadBlob } from './storage';
import { dateLabel, en, isoDate, jalaliInput, normalize, uid } from './format';
import { totals } from './calculations';
import { pricePerBase, quoteBase, quoteDuplicateKey } from './pricing';
import { ledgerEntries } from './finance';
import { inRange, profitReport } from './reports';
import type { ReportFilters } from './reports';

const headers = ['محصول', 'برند', 'تأمین‌کننده', 'قیمت (تومان)', 'واحد', 'بسته‌بندی', 'تاریخ', 'توضیحات', 'تلفن', 'کرایه (تومان)', 'حداقل سفارش', 'واحد پایه', 'مقدار هر واحد پایه'];
const aliases: Record<number, string[]> = {
  0: ['محصول', 'نام محصول', 'کالا', 'product', 'product name'], 1: ['برند', 'brand'], 2: ['تامین کننده', 'تامین‌کننده', 'تأمین کننده', 'تأمین‌کننده', 'پخش', 'supplier'],
  3: ['قیمت', 'قیمت (تومان)', 'قیمت تومان', 'price'], 4: ['واحد', 'unit'], 5: ['بسته بندی', 'بسته‌بندی', 'packaging'], 6: ['تاریخ', 'date'], 7: ['توضیحات', 'notes'], 8: ['تلفن', 'phone'], 9: ['کرایه', 'کرایه (تومان)', 'حمل', 'shipping'], 10: ['حداقل سفارش', 'minimum order'], 11: ['واحد پایه', 'base unit'], 12: ['مقدار هر واحد پایه', 'مقدار پایه', 'unit size'],
};

function cell(value: unknown): string { if (value === null || value === undefined) return ''; if (value instanceof Date) return isoDate(value); if (typeof value === 'object' && 'result' in value) return cell(value.result); return String(value).trim(); }
function amount(value: string) { return Number(en(value).replace(/[,،٬\s]/g, '').replace(/٫/g, '.')); }
async function workbook() { const ExcelJS = await import('exceljs'); return new ExcelJS.Workbook(); }
async function saveWorkbook(book: Awaited<ReturnType<typeof workbook>>, name: string) { const data = await book.xlsx.writeBuffer(); if (window.desktop) return window.desktop.excel(name, Array.from(new Uint8Array(data))); downloadBlob(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${name}.xlsx`); return 'download'; }
function style(sheet: import('exceljs').Worksheet) { sheet.views = [{ rightToLeft: true }]; sheet.getRow(1).height = 29; sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Tahoma' }; sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF172236' } }; sheet.getRow(1).alignment = { horizontal: 'center', vertical: 'middle' }; sheet.columns.forEach((column) => { column.width = column.number === 1 || column.number === 3 ? 30 : 22; }); sheet.eachRow((row, index) => { if (index > 1) { row.height = 24; row.font = { name: 'Tahoma', size: 10 }; row.alignment = { vertical: 'middle' }; } }); }

export async function templateExcel() { const book = await workbook(); const sheet = book.addWorksheet('استعلام قیمت'); sheet.addRow(headers); sheet.addRow(['عدس سبز', 'گلستان', 'نام پخش', 1240000, 'کیسه', '۱۰ کیلویی', dateLabel(isoDate()), 'موجود', '', 0, 1, 'کیلوگرم', 10]); style(sheet); return saveWorkbook(book, 'al-naser-quote-template'); }
export async function exportQuotes(quotes: SupplierQuote[]) { const book = await workbook(); const sheet = book.addWorksheet('استعلام قیمت'); sheet.addRow([...headers, 'قیمت به ازای واحد پایه']); quotes.forEach((quote) => sheet.addRow([quote.productName, quote.brand, quote.supplier, quote.price, quote.unit, quote.packaging, dateLabel(quote.date), quote.notes, quote.phone, quote.shippingCost || 0, quote.minimumOrder || 1, quoteBase(quote)?.baseUnit || '', quoteBase(quote)?.unitSize || '', pricePerBase(quote) ?? ''])); style(sheet); return saveWorkbook(book, 'al-naser-supplier-quotes'); }
export async function exportDocuments(data: Data) { const book = await workbook(); const sheet = book.addWorksheet('اسناد'); sheet.addRow(['شماره', 'نوع', 'مشتری', 'تاریخ', 'مبلغ (تومان)', 'وضعیت']); data.documents.forEach((doc) => sheet.addRow([doc.number, doc.type === 'quote' ? 'پیش‌فاکتور' : 'فاکتور', doc.customerName, dateLabel(doc.date), totals(doc).total, doc.status])); style(sheet); return saveWorkbook(book, 'al-naser-documents'); }

export async function exportReports(data: Data, filters: ReportFilters = {}) {
  const book = await workbook(); const report = profitReport(data, filters);
  const products = book.addWorksheet('سود محصولات'); products.addRow(['محصول', 'برند', 'تعداد', 'فروش', 'خرید', 'سود']); report.products.forEach((entry) => products.addRow([entry.name, entry.brand, entry.quantity, entry.sales, entry.cost, entry.profit])); style(products);
  const customers = book.addWorksheet('سود مشتریان'); customers.addRow(['مشتری', 'فروش', 'خرید', 'سود']); report.customers.forEach((entry) => customers.addRow([entry.name, entry.sales, entry.cost, entry.profit])); style(customers);
  const trends = book.addWorksheet('روند قیمت'); trends.addRow(['تاریخ', 'محصول', 'برند', 'تأمین‌کننده', 'قیمت', 'قیمت به ازای واحد پایه']); [...data.supplierQuotes].filter((quote) => inRange(quote.date, filters)).sort((a, b) => a.date.localeCompare(b.date)).forEach((quote) => trends.addRow([dateLabel(quote.date), quote.productName, quote.brand, quote.supplier, quote.price, pricePerBase(quote) ?? ''])); style(trends);
  return saveWorkbook(book, 'al-naser-profit-report');
}

export function statementRows(data: Data, customerId?: string, filters: ReportFilters = {}) { return ledgerEntries(data, customerId, filters).map((entry) => [entry.customerName, entry.label, dateLabel(entry.date), dateLabel(entry.dueDate), entry.debit, entry.credit, entry.balance]); }
export async function exportStatement(data: Data, customerId?: string, filters: ReportFilters = {}) { const book = await workbook(); const sheet = book.addWorksheet('صورت حساب مشتری'); sheet.addRow(['مشتری', 'شماره / نوع', 'تاریخ', 'سررسید', 'بدهکار', 'بستانکار', 'مانده']); statementRows(data, customerId, filters).forEach((row) => sheet.addRow(row)); style(sheet); return saveWorkbook(book, 'al-naser-customer-statement'); }
export async function exportTable(name: string, title: string, headers: string[], rows: unknown[][]) { const book = await workbook(); const sheet = book.addWorksheet(title); sheet.addRow(headers); rows.forEach((row) => sheet.addRow(row)); style(sheet); return saveWorkbook(book, name); }

export function deduplicateQuotes(existing: SupplierQuote[], incoming: SupplierQuote[]) { const seen = new Set(existing.map(quoteDuplicateKey)); const unique: SupplierQuote[] = []; let duplicates = 0; for (const quote of incoming) { const key = quoteDuplicateKey(quote); if (seen.has(key)) { duplicates++; continue; } seen.add(key); unique.push(quote); } return { unique, duplicates }; }

export async function importQuotes(file: File): Promise<SupplierQuote[]> { const book = await workbook(); if (file.name.toLowerCase().endsWith('.csv')) { const text = await file.text(); const rows = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((row) => row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((value) => value.replace(/^"|"$/g, ''))); return parseRows(rows); } await book.xlsx.load(await file.arrayBuffer()); const sheet = book.worksheets[0]; if (!sheet) throw new Error('فایل Excel برگه‌ای ندارد.'); const rows: unknown[][] = []; sheet.eachRow((row) => { rows.push(Array.isArray(row.values) ? row.values.slice(1) : []); }); return parseRows(rows); }

function parseRows(rows: unknown[][]): SupplierQuote[] {
  if (!rows.length) throw new Error('فایل خالی است.');
  const header = rows[0].map((value) => normalize(cell(value))); const index = (position: number) => header.findIndex((value) => aliases[position].some((alias) => normalize(alias) === value)); const columns = headers.map((_, position) => index(position));
  if ([0, 2, 3].some((position) => columns[position] < 0)) throw new Error('ستون‌های «محصول»، «تأمین‌کننده» و «قیمت (تومان)» الزامی هستند. از فایل نمونه استفاده کنید.');
  const get = (row: unknown[], position: number) => columns[position] >= 0 ? cell(row[columns[position]]) : ''; const result: SupplierQuote[] = [];
  for (const [i, row] of rows.slice(1).entries()) {
    if (!row.some((value) => cell(value))) continue;
    const price = amount(get(row, 3)); const shipping = get(row, 9) ? amount(get(row, 9)) : 0; const minimum = get(row, 10) ? amount(get(row, 10)) : 1; const size = get(row, 12) ? amount(get(row, 12)) : undefined;
    if (!get(row, 0) || !get(row, 2) || !Number.isFinite(price) || price <= 0) throw new Error(`ردیف ${i + 2}: نام محصول، تأمین‌کننده و قیمت معتبر لازم است.`);
    if (!Number.isFinite(shipping) || shipping < 0 || !Number.isFinite(minimum) || minimum < 1 || (size !== undefined && (!Number.isFinite(size) || size <= 0))) throw new Error(`ردیف ${i + 2}: کرایه، حداقل سفارش یا مقدار پایه معتبر نیست.`);
    const date = en(get(row, 6)); const converted = date && (date.includes('/') || date.includes('-') && !/^\d{4}-\d{2}-\d{2}$/.test(date)) ? jalaliInput(date) : date;
    if (date && !converted) throw new Error(`ردیف ${i + 2}: تاریخ شمسی معتبر نیست.`);
    const base = normalize(get(row, 11)); const baseUnit = ['kg', 'کیلوگرم', 'کیلو'].includes(base) ? 'kg' as const : ['liter', 'لیتر'].includes(base) ? 'liter' as const : ['unit', 'عدد'].includes(base) ? 'unit' as const : undefined;
    if (base && !baseUnit) throw new Error(`ردیف ${i + 2}: واحد پایه باید کیلوگرم، لیتر یا عدد باشد.`);
    if (baseUnit && !size) throw new Error(`ردیف ${i + 2}: برای واحد پایه، مقدار هر واحد را وارد کنید.`);
    result.push({ id: uid(), productName: get(row, 0), brand: get(row, 1), supplier: get(row, 2), price, unit: get(row, 4) || 'عدد', packaging: get(row, 5), date: converted || isoDate(), notes: get(row, 7), phone: get(row, 8), shippingCost: shipping, minimumOrder: minimum, baseUnit, unitSize: size });
  }
  if (!result.length) throw new Error('هیچ ردیف داده‌ای در فایل پیدا نشد.'); return result;
}
