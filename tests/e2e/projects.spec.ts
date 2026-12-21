import { test, expect } from '@playwright/test';

test('default order', async ({ page }) => {
  await page.goto('/');
  const ai = await page.locator('#ai').boundingBox();
  const sw = await page.locator('#software').boundingBox();
  expect(ai!.y).toBeLessThan(sw!.y);
});

test('focus swaps order', async ({ page }) => {
  await page.goto('/?focus=software');
  const ai = await page.locator('#ai').boundingBox();
  const sw = await page.locator('#software').boundingBox();
  expect(sw!.y).toBeLessThan(ai!.y);
});

test('no flash', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      (window as any).__focusAtDcl = document.documentElement.dataset.focus;
    });
  });
  await page.goto('/?focus=software');
  expect(await page.evaluate(() => (window as any).__focusAtDcl)).toBe('software');
});

test('featured counts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ai .panel')).toHaveCount(4);
  await expect(page.locator('#software .panel')).toHaveCount(4);
});

test('no duplicates', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-project="image-music-retrieval"]')).toHaveCount(1);
  const all = await page.locator('[data-project]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.project));
  expect(new Set(all).size).toBe(all.length);
});

test('show all works without js', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://localhost:4321' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#software .title', { hasText: 'Little Alchemy' })).toBeHidden();
  await page.locator('#software summary').click();
  await expect(page.locator('#software .title', { hasText: 'Little Alchemy' })).toBeVisible();
  await context.close();
});

test('no broken placeholders', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('img:not([src])')).toHaveCount(0);
  await expect(page.locator('img[src=""]')).toHaveCount(0);
  await expect(page.locator('a[href="#"]')).toHaveCount(0);
});

test('banned patterns', async ({ page }) => {
  await page.goto('/');
  const texts = await page.locator('h1, h2, h3').allTextContents();
  for (const t of texts) {
    expect(t.trim().startsWith('//')).toBe(false);
    if (/[a-z]/i.test(t)) expect(t.trim()).not.toBe(t.trim().toUpperCase());
  }
});

test('dialog opens, closes with Escape, and returns focus', async ({ page }) => {
  await page.goto('/');
  const opener = page.locator('#software [data-project="trast"] button[data-open]');
  await opener.focus();
  await opener.press('Enter');
  const dlg = page.locator('#dlg-trast');
  await expect(dlg).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(opener).toBeFocused();
});

test('complaint normaliser marks only differing tokens', async ({ page }) => {
  await page.goto('/');
  const marks = await page.locator('#ai [data-project="complaint-classifier"] mark').allTextContents();
  expect(marks).toContain('qnfne');
  expect(marks).toContain('dasar');
  expect(marks).not.toContain('dapat');
});

test('dialog images have alt text and body renders', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('dialog img[alt=""]')).toHaveCount(0);
  const body = page.locator('#dlg-us-stock-dashboard .body');
  await expect(body).toContainText('Dashboard analytics');
});

test('og image and favicon', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://hanifaditya.netlify.app/og.png');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /AI\/ML.*software/);
});
