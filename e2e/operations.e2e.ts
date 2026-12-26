import { expect, test } from '@playwright/test';

const open = async (page: import('@playwright/test').Page) => { await page.goto('/'); await expect(page.getByRole('heading', { name: 'نمای کلی کسب‌وکار' })).toBeVisible(); };
const nav = (page: import('@playwright/test').Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const stockRow = (page: import('@playwright/test').Page, name: string, brand: string) => page.locator('.management-table tbody tr').filter({ hasText: name }).filter({ hasText: brand });

test('manual invoice customer is registered and available in statement and Excel', async ({ page }) => {
  await open(page); await nav(page, 'فاکتورها'); await nav(page, 'فاکتور جدید');
  await page.getByLabel('نام مشتری').fill('مشتری دستی آزمایشی'); await page.getByLabel('نام کالا').fill('کالای دستی'); await page.getByLabel('قیمت واحد کالا').fill('1000'); await nav(page, 'ذخیرهٔ سند');
  await expect(page.getByRole('dialog')).toHaveCount(0); await nav(page, 'مشتریان'); await expect(page.locator('.management-table')).toContainText('مشتری دستی آزمایشی');
  await nav(page, 'حساب مشتریان'); await page.getByLabel('فیلتر مشتری').selectOption({ label: 'مشتری دستی آزمایشی' }); await nav(page, 'صورت‌حساب'); await expect(page.getByRole('heading', { name: 'دفتر حساب مشتری' })).toBeVisible(); await expect(page.locator('.report-details')).toContainText('مشتری دستی آزمایشی');
  const download = page.waitForEvent('download'); await nav(page, 'صورت‌حساب Excel'); expect((await download).suggestedFilename()).toBe('al-naser-customer-statement.xlsx');
});

test('legacy invoice quantity edits reconcile stock by delta', async ({ page }) => {
  await open(page); await nav(page, 'فاکتورها'); const row = page.locator('.documents-table tbody tr').filter({ hasText: 'رستوران و تالار نخل' }); await row.locator('.row-action button').click(); await row.getByRole('button', { name: 'ویرایش', exact: true }).click(); await page.getByLabel('تعداد کالا').first().fill('16'); await nav(page, 'ذخیرهٔ سند'); await expect(page.getByRole('dialog')).toHaveCount(0); await nav(page, 'موجودی و انبار'); await expect(stockRow(page, 'رب گوجه‌فرنگی', 'چین‌چین')).toContainText('۱۱۹');
});

test('purchase records freight and batch cost and updates inventory', async ({ page }) => {
  await open(page); await nav(page, 'خرید و تأمین'); await nav(page, 'خرید جدید'); await page.getByLabel('تأمین‌کننده', { exact: true }).fill('تأمین‌کننده آزمایشی'); await page.getByLabel('کالای خرید').selectOption('p3'); await page.getByLabel('تعداد خرید').fill('2'); await page.getByLabel('قیمت خرید واحد').fill('1000000'); await page.getByLabel('کرایه کل (تومان)').fill('100000'); await page.getByLabel('شماره بچ خرید').fill('BATCH-E2E'); await nav(page, 'ثبت خرید'); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(page.locator('.management-table')).toContainText('تأمین‌کننده آزمایشی'); await expect(page.locator('.management-table')).toContainText('۱٬۰۵۰٬۰۰۰'); await nav(page, 'موجودی و انبار'); await expect(stockRow(page, 'عدس سبز', 'گلستان')).toContainText('۱۰'); await expect(stockRow(page, 'عدس سبز', 'گلستان')).toContainText('BATCH-E2E');
});

test('orders reserve stock and produce a route loading list and invoice', async ({ page }) => {
  await open(page); await nav(page, 'سفارش و پخش'); await nav(page, 'سفارش جدید'); await page.getByLabel('نام مشتری سفارش').fill('مشتری مسیر'); await page.getByLabel('مسیر پخش').fill('مسیر آزمایشی'); await page.getByLabel('راننده', { exact: true }).fill('راننده آزمایشی'); await page.getByLabel('خودرو', { exact: true }).fill('خودرو آزمایشی'); await page.getByLabel('کالای سفارش', { exact: true }).selectOption('p3'); await page.getByLabel('تعداد سفارش').fill('2'); await nav(page, 'ثبت سفارش'); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(page.getByRole('heading', { name: 'لیست بارگیری مسیر' })).toBeVisible(); await expect(page.locator('.report-details')).toContainText('مسیر آزمایشی'); await nav(page, 'موجودی و انبار'); await expect(stockRow(page, 'عدس سبز', 'گلستان')).toContainText('آزاد: ۶'); await nav(page, 'سفارش و پخش'); await nav(page, 'بارگیری'); await nav(page, 'صدور فاکتور'); await expect(page.getByRole('dialog')).toBeVisible(); await nav(page, 'ذخیرهٔ سند'); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(page.locator('.management-table')).toContainText('تحویل‌شده'); await nav(page, 'موجودی و انبار'); await expect(stockRow(page, 'عدس سبز', 'گلستان')).toContainText('۶'); await expect(stockRow(page, 'عدس سبز', 'گلستان')).toContainText('آزاد: ۶');
});

test('returns restore legacy stock and cancellation preserves invoice history', async ({ page }) => {
  await open(page); await nav(page, 'مرجوعی کالا'); await nav(page, 'مرجوعی جدید'); await page.getByLabel('فاکتور مرجوعی').selectOption('d9'); await page.getByLabel('تعداد مرجوعی رب گوجه‌فرنگی').fill('1'); await page.getByLabel('دلیل مرجوعی').fill('آزمایش مرجوعی'); await nav(page, 'ثبت مرجوعی'); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(page.locator('.management-table')).toContainText('آزمایش مرجوعی'); await nav(page, 'موجودی و انبار'); await expect(stockRow(page, 'رب گوجه‌فرنگی', 'چین‌چین')).toContainText('۱۲۱'); await nav(page, 'فاکتورها'); const row = page.locator('.documents-table tbody tr').filter({ hasText: 'رستوران و تالار نخل' }); await row.locator('.row-action button').click(); await row.getByRole('button', { name: 'ابطال فاکتور', exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'ابطال فاکتور', exact: true }).click(); await expect(row).toContainText('لغوشده'); await nav(page, 'موجودی و انبار'); await expect(stockRow(page, 'رب گوجه‌فرنگی', 'چین‌چین')).toContainText('۱۳۵');
});

test('reports accept date and customer filters', async ({ page }) => {
  await open(page); await nav(page, 'گزارش‌ها'); await page.getByLabel('از تاریخ گزارش').fill('2020-01-01'); await page.getByLabel('تا تاریخ گزارش').fill('2020-01-02'); await expect(page.locator('.supplier-summary').first()).toContainText('۰'); await page.getByRole('button', { name: 'پاک‌کردن فیلترها' }).click(); await page.getByLabel('مشتری گزارش').selectOption('c1'); await expect(page.locator('.supplier-summary').first()).toContainText('۱');
});
