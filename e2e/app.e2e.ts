import { expect, test } from '@playwright/test';

const open = async (page: import('@playwright/test').Page) => { await page.goto('/'); await expect(page.getByRole('heading', { name: 'نمای کلی کسب‌وکار' })).toBeVisible(); };

test('dashboard, Persian branding and A5 preview', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('button', { name: 'پیش‌فاکتور جدید' })).toBeVisible();
  await expect(page.getByText('پخش مواد غذایی آل ناصر', { exact: true }).first()).toBeVisible();
  await expect(page.locator('.paper').first()).toContainText('09161117699');
  await expect(page.locator('.paper').first()).toContainText('بنکدارن');
  await expect(page.locator('.documents-table tbody tr')).toHaveCount(6);
  await page.getByRole('button', { name: 'صفحهٔ بعدی' }).click();
  await expect(page.locator('.documents-table tbody tr')).toHaveCount(6);
  await page.getByRole('button', { name: 'نمایش کامل سند' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'بستن', exact: true }).click();
});

test('create a quote and persist it', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'پیش‌فاکتور جدید' }).click();
  await page.getByLabel('نام مشتری').fill('شرکت آزمایشی');
  await page.getByLabel('نام کالا').fill('عدس سبز آزمایشی');
  await page.getByLabel('برند کالا').fill('گلستان');
  await page.getByLabel('تعداد کالا').fill('2');
  await page.getByLabel('قیمت واحد کالا').fill('1250000');
  await page.getByRole('button', { name: 'ذخیرهٔ سند' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.documents-table')).toContainText('شرکت آزمایشی');
  await page.reload();
  await expect(page.locator('.documents-table')).toContainText('شرکت آزمایشی');
});

test('supplier comparison and navigation', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'استعلام قیمت', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'استعلام قیمت', exact: true })).toBeVisible();
  await expect(page.locator('.supplier-table')).toContainText('گلستان');
  await expect(page.locator('.supplier-table')).toContainText('سبزفام');
  await page.getByRole('button', { name: 'استعلام جدید' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'بستن', exact: true }).click();
});

test('inventory and receivables navigation', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'موجودی و انبار', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'موجودی و انبار', exact: true })).toBeVisible();
  await expect(page.locator('.management-table')).toContainText('عدس سبز');
  await page.getByRole('button', { name: 'ورود موجودی', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'بستن', exact: true }).click();
  await page.getByRole('button', { name: 'حساب مشتریان', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'حساب مشتریان و چک‌ها', exact: true })).toBeVisible();
  await expect(page.locator('.management-table')).toContainText('مانده');
  await page.getByRole('button', { name: 'ثبت دریافت', exact: true }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'بستن', exact: true }).click();
});

test('reports and change history', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'گزارش‌ها', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'گزارش‌های فروش و سود', exact: true })).toBeVisible();
  await expect(page.locator('.management-table')).toContainText('سود');
  await page.getByRole('button', { name: 'سود مشتریان', exact: true }).click();
  await expect(page.locator('.management-table')).toContainText('مشتری');
  await page.getByRole('button', { name: 'تاریخچهٔ تغییرات', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'تاریخچهٔ تغییرات', exact: true })).toBeVisible();
});

test('inventory entry and invoice stock reduction', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'موجودی و انبار', exact: true }).click();
  await page.getByRole('button', { name: 'ورود موجودی', exact: true }).click();
  await page.getByLabel('کالا', { exact: true }).selectOption('p3');
  await page.getByLabel('تعداد موجودی').fill('5');
  await page.getByLabel('شماره بچ').fill('E2E-BATCH');
  await page.getByRole('button', { name: 'ثبت موجودی', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const row = page.locator('.management-table tbody tr').filter({ hasText: 'گلستان' }).filter({ hasText: 'عدس سبز' });
  await expect(row).toContainText('۱۳');
  await page.getByRole('button', { name: 'فاکتورها', exact: true }).click();
  await page.getByRole('button', { name: 'فاکتور جدید', exact: true }).click();
  await page.getByLabel('نام مشتری').fill('مشتری انبار آزمایشی');
  await page.getByLabel('انتخاب کالا').selectOption('p3');
  await page.getByLabel('تعداد کالا').fill('2');
  await page.getByRole('button', { name: 'ذخیرهٔ سند' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'موجودی و انبار', exact: true }).click();
  await expect(page.locator('.management-table tbody tr').filter({ hasText: 'گلستان' }).filter({ hasText: 'عدس سبز' })).toContainText('۱۱');
});

test('partial payment persists and updates balance', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'حساب مشتریان', exact: true }).click();
  await page.getByRole('button', { name: 'ثبت دریافت', exact: true }).first().click();
  await page.getByLabel('مبلغ دریافت (تومان)').fill('100000');
  await page.getByRole('dialog').getByRole('button', { name: 'ثبت دریافت', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.management-table tbody tr').first()).toContainText('۱۰۰٬۰۰۰');
  await page.reload();
  await page.getByRole('button', { name: 'حساب مشتریان', exact: true }).click();
  await expect(page.locator('.management-table tbody tr').first()).toContainText('۱۰۰٬۰۰۰');
});

test('PIN encrypts data and unlocks after reload', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'تنظیمات', exact: true }).click();
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('al-naser-erp-v1'))).toBe(true);
  await page.evaluate(() => { const data = JSON.parse(localStorage.getItem('al-naser-erp-v1') || 'null'); localStorage.setItem('al-naser-auto-backups-v1', JSON.stringify([{ date: '2020-01-01', data }])); });
  await page.getByLabel('رمز جدید برنامه').fill('secure-123');
  await page.getByRole('button', { name: 'فعال‌کردن رمز و رمزگذاری', exact: true }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('al-naser-erp-v1') || 'null')?.encrypted)).toBe(true);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('al-naser-auto-backups-v1') || '[]').every((snapshot: { data: { encrypted?: boolean } }) => snapshot.data.encrypted))).toBe(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'اطلاعات شما قفل است' })).toBeVisible();
  await page.getByLabel('رمز برنامه', { exact: true }).fill('wrong');
  await page.getByRole('button', { name: 'بازکردن برنامه', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('رمز');
  await page.getByLabel('رمز برنامه', { exact: true }).fill('secure-123');
  await page.getByRole('button', { name: 'بازکردن برنامه', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'نمای کلی کسب‌وکار' })).toBeVisible();
  await page.getByRole('button', { name: 'تنظیمات', exact: true }).click();
  await page.getByLabel('رمز فعلی برای غیرفعال‌سازی').fill('secure-123');
  await page.getByRole('button', { name: 'غیرفعال‌کردن رمز', exact: true }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('al-naser-erp-v1') || 'null')?.encrypted)).not.toBe(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'نمای کلی کسب‌وکار' })).toBeVisible();
});

test('Excel import ignores duplicate supplier rows', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'استعلام قیمت', exact: true }).click();
  const date = new Date().toISOString().slice(0, 10);
  const csv = `محصول,برند,تأمین‌کننده,قیمت (تومان),واحد,بسته‌بندی,تاریخ,توضیحات,تلفن,کرایه (تومان),حداقل سفارش\nعدس سبز,گلستان,پخش بهین,1240000,کیسه,۱۰ کیلویی,${date},موجود,,0,1\nعدس سبز,گلستان,پخش آزمایشی,1230000,کیسه,۱۰ کیلویی,${date},جدید,,0,1`;
  await page.locator('input[type=file]').setInputFiles({ name: 'quotes.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await expect(page.getByRole('status')).toContainText('۱ استعلام جدید وارد شد');
  await expect(page.getByRole('status')).toContainText('۱ ردیف تکراری');
  await expect(page.locator('.supplier-table')).toContainText('پخش آزمایشی');
});

test('reports print without hiding the profit column', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'گزارش‌ها', exact: true }).click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.app-shell')).toBeVisible();
  await expect(page.locator('.report-print-marker')).toBeVisible();
  await expect(page.locator('.management-table th').last()).toHaveText('سود');
  await expect(page.locator('.management-table th').last()).toBeVisible();
  await expect(page.locator('.print-root')).toHaveCount(0);
});

test('A5 monochrome print stylesheet', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.app-shell')).toBeHidden();
  await expect(page.locator('.print-root')).toBeVisible();
  const size = await page.locator('.print-root .paper').first().evaluate((element) => ({ width: getComputedStyle(element).width, height: getComputedStyle(element).height, color: getComputedStyle(element).color, background: getComputedStyle(element).backgroundColor }));
  expect(parseFloat(size.width)).toBeCloseTo(559.37, 1);
  expect(parseFloat(size.height)).toBeCloseTo(793.7, 1);
  expect(size.background).toBe('rgb(255, 255, 255)');
  expect(size.color).toBe('rgb(25, 25, 25)');
});
