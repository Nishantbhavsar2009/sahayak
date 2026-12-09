import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('a KYC scam example shows "Likely scam", red flags, highlights and 1930', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sahayak');
  await page.getByRole('button', { name: /Bank KYC message/ }).click();
  const verdict = page.locator('#verdict');
  await expect(verdict).toHaveClass(/v-scam/);
  await expect(verdict).toContainText('Likely scam');
  await expect(page.locator('#reasons li')).not.toHaveCount(0);
  expect(await page.locator('#marked mark').count()).toBeGreaterThan(1);
  await expect(page.locator('a[href="tel:1930"]')).toBeVisible();
  await expect(page.locator('a[href="https://sancharsaathi.gov.in/sfc/"]')).toBeVisible();
  await expect(page.locator('#model-line')).toContainText(/HIGH|MEDIUM|LOW/);
});

test('a genuine bank OTP is green, and the help routes are still shown', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Bank OTP message/ }).click();
  await expect(page.locator('#verdict')).toHaveClass(/v-safe/);
  await expect(page.locator('#verdict')).toContainText('No clear scam signs');
  await expect(page.locator('a[href="tel:1930"]')).toBeVisible();
  await expect(page.locator('a[href="https://sancharsaathi.gov.in/sfc/"]')).toBeVisible();
});

test('editing the message hides the old result', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Bank KYC message/ }).click();
  await expect(page.locator('#result')).toBeVisible();
  await page.getByLabel('Paste or type the message here').press('End');
  await page.getByLabel('Paste or type the message here').type(' x');
  await expect(page.locator('#result')).toBeHidden();
});

test('typed Hinglish scam + Hindi toggle', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Paste or type the message here').fill('Sir galti se paise bhej diye, request accept karke apna UPI PIN daal do');
  await page.getByRole('button', { name: 'Check this message' }).click();
  await expect(page.locator('#verdict')).toHaveClass(/v-scam/);
  await page.getByRole('button', { name: 'Switch to Hindi' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expect(page.locator('#verdict')).toContainText('शायद ठगी है');
});

test('empty input shows an error, not a verdict', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Check this message' }).click();
  await expect(page.locator('#form-error')).toBeVisible();
  await expect(page.locator('#result')).toBeHidden();
});

test('accuracy page shows the headline numbers', async ({ page }) => {
  await page.goto('/accuracy.html');
  await expect(page.locator('#headline')).toContainText(/Caught \d+ of 30/);
  await expect(page.locator('#ablation tbody tr')).toHaveCount(6);
});

test('checking a message sends nothing over the network', async ({ page, baseURL }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const after = [];
  page.on('request', (r) => after.push(`${r.method()} ${r.url()}`));
  await page.getByLabel('Paste or type the message here').fill('Private test 98765 secret words');
  await page.getByRole('button', { name: 'Check this message' }).click();
  await expect(page.locator('#verdict')).toBeVisible();
  await page.getByRole('button', { name: /Electricity cut/ }).click();
  await expect(page.locator('#verdict')).toHaveClass(/v-scam/);
  // Checking messages makes no network request at all: the message never leaves the browser.
  expect(after).toEqual([]);
  void baseURL;
});

for (const path of ['/', '/accuracy.html']) {
  test(`axe finds no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    if (path === '/') await page.getByRole('button', { name: /Bank KYC message/ }).click();
    else await page.locator('details summary').click();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test('reads a screenshot with on-device OCR', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.locator('#shot').setInputFiles('e2e/fixtures/scam-screenshot.png');
  await expect(page.locator('#ocr-status')).toContainText('Done', { timeout: 90_000 });
  await expect(page.locator('#message')).toHaveValue(/disconnected/i);
  await page.getByRole('button', { name: 'Check this message' }).click();
  await expect(page.locator('#verdict')).toHaveClass(/v-scam/);
});

test('works offline after the first visit (service worker)', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload(); // let the service worker control the page
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: /Bank KYC message/ }).click();
  await expect(page.locator('#verdict')).toHaveClass(/v-scam/);
  await expect(page.locator('#model-line')).toContainText(/HIGH|MEDIUM|LOW/);
  await context.setOffline(false);
});

test('reflows at 320 px wide (WCAG 1.4.10, covers 200% zoom): no sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await page.getByRole('button', { name: /Bank KYC message/ }).click();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
