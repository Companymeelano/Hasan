import { expect, test } from '@playwright/test';

const dashboard = async (page: import('@playwright/test').Page) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'نمای کلی کسب‌وکار' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
};

const contrast = (foreground: string, background: string) => {
  const luminance = (rgb: string) => {
    const values = rgb.match(/[\d.]+/g)!.slice(0, 3).map((value) => {
      const channel = Number(value) / 255;
      return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    });
    return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
  };
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
};

test('default light screen uses readable Persian text and distinct panels', async ({ page }) => {
  await dashboard(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const style = await page.evaluate(() => {
    const get = (selector: string) => getComputedStyle(document.querySelector(selector)!);
    const panel = get('.documents-panel'); const heading = get('.panel-heading h2'); const muted = get('.panel-heading p'); const nav = get('.nav-item.active');
    return { heading: heading.fontSize, headingColor: heading.color, muted: muted.color, panel: panel.backgroundColor, border: panel.borderTopColor, nav: nav.fontSize, navColor: nav.color, navBackground: nav.backgroundColor, table: get('.data-table td').fontSize, name: get('.customer-name').fontSize, date: get('.date-cell').fontSize, status: get('.status-badge').fontSize, search: get('.table-search').flexDirection, direction: get('.app-shell').direction };
  });
  expect(style.direction).toBe('rtl');
  expect(style.search).toBe('row');
  expect(parseFloat(style.heading)).toBeGreaterThanOrEqual(17);
  expect(parseFloat(style.nav)).toBeGreaterThanOrEqual(15);
  expect(parseFloat(style.table)).toBeGreaterThanOrEqual(15);
  expect(parseFloat(style.name)).toBeGreaterThanOrEqual(15);
  expect(parseFloat(style.date)).toBeGreaterThanOrEqual(14);
  expect(parseFloat(style.status)).toBeGreaterThanOrEqual(13);
  expect(contrast(style.headingColor, style.panel)).toBeGreaterThan(4.5);
  expect(contrast(style.muted, style.panel)).toBeGreaterThan(4.5);
  expect(contrast(style.navColor, style.navBackground)).toBeGreaterThan(4.5);
  expect(style.border).not.toBe(style.panel);
  await page.getByRole('button', { name: 'استعلام قیمت', exact: true }).click();
  await expect(page.locator('.supplier-table small').first()).toBeVisible();
  expect(await page.locator('.supplier-table small').first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(13);
});

test('appearance changes apply immediately, persist and do not affect A5 print', async ({ page }) => {
  await dashboard(page);
  await page.getByRole('button', { name: 'تنظیمات', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ظاهر و اندازهٔ نوشته‌ها' })).toBeVisible();
  await page.getByLabel('نمای برنامه').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByLabel('اندازهٔ نوشته‌ها').selectOption('extra-large');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'extra-large');
  await page.getByRole('button', { name: 'ذخیرهٔ تنظیمات ظاهر' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('al-naser-erp-v1') || 'null')?.settings?.appearance)).toEqual({ theme: 'dark', textSize: 'extra-large' });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'extra-large');
  const style = await page.evaluate(() => { const get = (selector: string) => getComputedStyle(document.querySelector(selector)!); return { text: get('.data-table td').fontSize, heading: get('.panel-heading h2').fontSize, fg: get('.panel-heading p').color, bg: get('.documents-panel').backgroundColor, paper: get('.paper').fontSize }; });
  expect(parseFloat(style.text)).toBeGreaterThanOrEqual(19);
  expect(parseFloat(style.heading)).toBeGreaterThanOrEqual(21);
  expect(contrast(style.fg, style.bg)).toBeGreaterThan(4.5);
  expect(parseFloat(style.paper)).toBeCloseTo(10.6667, 2);
  await page.emulateMedia({ media: 'print' });
  const printed = await page.locator('.print-root .paper').first().evaluate((el) => { const style = getComputedStyle(el); return { width: el.getBoundingClientRect().width, color: style.color, bg: style.backgroundColor, font: style.fontSize }; });
  expect(printed.width).toBeGreaterThan(550);
  expect(printed.width).toBeLessThan(570);
  expect(printed.color).toBe('rgb(25, 25, 25)');
  expect(printed.bg).toBe('rgb(255, 255, 255)');
  expect(parseFloat(printed.font)).toBeCloseTo(10.6667, 2);
});

test('mobile preserves large text and scrolls tables without widening the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await dashboard(page);
  const layout = await page.evaluate(() => { const table = document.querySelector('.table-scroll')!; const nav = document.querySelector('.nav-item')!; return { viewport: innerWidth, page: document.documentElement.scrollWidth, scroll: table.scrollWidth > table.clientWidth, nav: getComputedStyle(nav).fontSize, title: getComputedStyle(document.querySelector('.page-heading h1')!).fontSize }; });
  expect(layout.page).toBe(layout.viewport);
  expect(layout.scroll).toBe(true);
  expect(parseFloat(layout.nav)).toBeGreaterThanOrEqual(15);
  expect(parseFloat(layout.title)).toBeGreaterThanOrEqual(26);
  await page.getByRole('button', { name: 'بازکردن منو' }).click();
  await page.getByRole('button', { name: 'تنظیمات', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ظاهر و اندازهٔ نوشته‌ها' })).toBeVisible();
  await page.getByLabel('اندازهٔ نوشته‌ها').selectOption('large');
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'large');
  await page.getByRole('button', { name: 'بازکردن منو' }).click();
  await page.getByRole('button', { name: 'داشبورد', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
