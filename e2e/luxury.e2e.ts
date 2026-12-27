import { expect, test } from '@playwright/test';

const open = async (page: import('@playwright/test').Page) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'نمای کلی کسب‌وکار' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
};

const paperFooter = async (page: import('@playwright/test').Page, address: string) => {
  const paper = page.locator('.preview-panel .paper');
  await expect(paper.locator('.paper-header')).not.toContainText(address);
  await expect(paper.locator('.paper-footer-contact')).toContainText(address);
  await expect(paper.locator('.paper-footer-contact')).toContainText('09161117699');
  const position = await paper.evaluate((element) => {
    const paper = element.getBoundingClientRect(); const footer = element.querySelector('.paper-footer')!.getBoundingClientRect(); const table = element.querySelector('.paper-table')!.getBoundingClientRect();
    return { ratio: (footer.bottom - paper.top) / paper.height, afterTable: footer.top > table.top, fromBottom: paper.bottom - footer.bottom };
  });
  expect(position.ratio).toBeGreaterThan(.91);
  expect(position.ratio).toBeLessThan(1.01);
  expect(position.afterTable).toBe(true);
  expect(position.fromBottom).toBeGreaterThan(0);
};

test('premium icons render offline with unique gradients and shadows', async ({ page }) => {
  await open(page);
  await expect(page.locator('.sidebar nav .luxury-icon')).toHaveCount(13);
  await expect(page.locator('.metrics .luxury-icon')).toHaveCount(4);
  const icons = await page.locator('.sidebar .luxury-icon, .metrics .luxury-icon').evaluateAll((elements) => elements.map((element) => ({ gradients: element.querySelectorAll('linearGradient').length, shadows: element.querySelectorAll('feDropShadow').length, ids: Array.from(element.querySelectorAll('[id]')).map((item) => item.id), external: Array.from(element.querySelectorAll('[href], [src]')).map((item) => item.getAttribute('href') || item.getAttribute('src')) })));
  expect(icons.every((icon) => icon.gradients === 3 && icon.shadows === 1 && icon.external.length === 0)).toBe(true);
  const ids = icons.flatMap((icon) => icon.ids);
  expect(new Set(ids).size).toBe(ids.length);
  await page.getByRole('button', { name: 'دستیار هوشمند', exact: true }).click();
  await expect(page.locator('.assistant-welcome .luxury-icon')).toBeVisible();
});

test('quote and invoice put the business address at the bottom, not in the header', async ({ page }) => {
  await open(page);
  const address = 'اهواز، بنکدارن خیابان فردوسی فاز دوم';
  await paperFooter(page, address);
  await expect(page.locator('.preview-panel .paper-customer')).toContainText('اهواز، کیانپارس');
  await page.getByRole('button', { name: 'فاکتورها', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'فاکتورها', exact: true })).toBeVisible();
  await paperFooter(page, address);
  await page.getByRole('button', { name: 'نمایش کامل سند' }).click();
  await expect(page.getByRole('dialog').locator('.paper-footer-contact')).toContainText(address);
  await expect(page.getByRole('dialog').locator('.paper-header')).not.toContainText(address);
});

test('multi-page invoice keeps the footer and totals on the correct A5 pages', async ({ page }) => {
  await open(page);
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('al-naser-erp-v1'))).toBe(true);
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('al-naser-erp-v1')!);
    const doc = data.documents.find((item: { type: string }) => item.type === 'invoice');
    const template = doc.items[0];
    doc.items = Array.from({ length: 10 }, (_, index) => ({ ...template, id: `formal-${index}`, name: `کالای آزمایشی ${index + 1}`, quantity: 1, price: 100000 }));
    data.documents = [doc, ...data.documents.filter((item: { id: string }) => item.id !== doc.id)];
    data.settings.address = 'آدرس جدید مجموعه برای آزمون چاپ';
    localStorage.setItem('al-naser-erp-v1', JSON.stringify(data));
  });
  await page.reload();
  await expect(page.locator('.preview-panel .paper')).toContainText('آدرس جدید مجموعه برای آزمون چاپ');
  await page.getByRole('button', { name: 'نمایش کامل سند' }).click();
  const papers = page.getByRole('dialog').locator('.paper');
  await expect(papers).toHaveCount(2);
  await expect(papers.nth(0).locator('tbody tr')).toHaveCount(8);
  await expect(papers.nth(1).locator('tbody tr')).toHaveCount(2);
  await expect(papers.nth(0).locator('.paper-totals')).toHaveCount(0);
  await expect(papers.nth(1).locator('.paper-totals')).toContainText('۱٬۰۰۰٬۰۰۰');
  await expect(papers.nth(0).locator('.paper-footer-contact')).toContainText('آدرس جدید مجموعه برای آزمون چاپ');
  await expect(papers.nth(1).locator('.paper-footer-contact')).toContainText('آدرس جدید مجموعه برای آزمون چاپ');
  await expect(papers.nth(0).locator('.paper-document-meta')).toContainText('۱ از ۲');
  await expect(papers.nth(1).locator('.paper-document-meta')).toContainText('۲ از ۲');
  await page.getByRole('button', { name: 'بستن', exact: true }).click();
  await page.emulateMedia({ media: 'print' });
  const printed = page.locator('.print-root .paper');
  await expect(printed).toHaveCount(2);
  await expect(printed.nth(1).locator('.paper-footer-contact')).toContainText('آدرس جدید مجموعه برای آزمون چاپ');
  expect(await printed.nth(1).evaluate((element) => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }))).toEqual({ width: 559.359375, height: 793.6875 });
});
