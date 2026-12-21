import { expect, test } from '@playwright/test';

test('javanese-asr case study', async ({ page }) => {
  await page.goto('/projects/javanese-asr');
  await expect(page.locator('h1')).toHaveText('Javanese speech recognition with little data');
  await expect(page.locator('main')).toContainText('32.6%');
  await expect(page.locator('table').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to all work' })).toHaveAttribute('href', '/');
});

test('ball-possession has no My role heading', async ({ page }) => {
  await page.goto('/projects/ball-possession');
  await expect(page.getByRole('heading', { name: 'My role' })).toHaveCount(0);
});

test('chess-rag has no table, report, or architecture', async ({ page }) => {
  await page.goto('/projects/chess-rag');
  await expect(page.locator('table')).toHaveCount(0);
  await expect(page.locator('a[href^="/reports/"]')).toHaveCount(0);
  await expect(page.locator('figure.arch')).toHaveCount(0);
});

test('og:title equals the project title', async ({ page }) => {
  await page.goto('/projects/javanese-asr');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Javanese speech recognition with little data',
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
});

test('unknown project shows 404', async ({ page }) => {
  await page.goto('/projects/does-not-exist');
  await expect(page.getByText("This page doesn't exist.")).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the homepage' })).toHaveAttribute('href', '/');
});

test('no horizontal overflow on mobile', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('/projects/javanese-asr');
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(w).toBeLessThanOrEqual(360);
});

test('no placeholder links or empty images', async ({ page }) => {
  for (const slug of ['javanese-asr', 'ball-possession', 'complaint-classifier', 'chess-rag']) {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('a[href="#"]')).toHaveCount(0);
    await expect(page.locator('img:not([src])')).toHaveCount(0);
    await expect(page.locator('img[src=""]')).toHaveCount(0);
  }
});
