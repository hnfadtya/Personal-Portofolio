// @ts-expect-error node typings are not installed; Playwright runs on Node
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const hasAsr = /^artifact:\s*\n\s+kind: asr-decoding/m.test(
  readFileSync('src/content/projects/javanese-asr.md', 'utf8'),
);

test('h1 has two tones', async ({ page }) => {
  await page.goto('/');
  const color = await page.locator('h1 span').first().evaluate((el) => getComputedStyle(el).color);
  expect(color).toBe('rgb(103, 112, 138)');
});

test('hero background extends behind the floating header', async ({ page }) => {
  await page.goto('/');
  const heroTop = await page.locator('#hero').evaluate((el) => el.getBoundingClientRect().top);
  const headerBottom = await page
    .locator('.site-header')
    .evaluate((el) => el.getBoundingClientRect().bottom);
  expect(heroTop).toBeLessThanOrEqual(0);
  // headline must still sit below the header
  const h1Top = await page.locator('#hero h1').evaluate((el) => el.getBoundingClientRect().top);
  expect(h1Top).toBeGreaterThan(headerBottom);
});

test('contours are static svg', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('#hero svg path').count()).toBeGreaterThan(10);
});

test.describe('asr artifact', () => {
  test.skip(!hasAsr, 'no asr artifact');

  test('reduced motion shows final stage', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('http://localhost:4321/');
    await expect(page.locator('.step[aria-pressed="true"]')).toContainText('32.6%');
    await ctx.close();
  });

  test('stage click', async ({ page }) => {
    await page.goto('/');
    const row = page.locator('.step', { hasText: '54.6%' });
    await row.click();
    await expect(row).toHaveAttribute('aria-pressed', 'true');
  });
});

test('hero text colours and mobile aurora', async ({ page }, info) => {
  await page.goto('/');
  const where = await page.locator('.where').evaluate((el) => getComputedStyle(el).color);
  expect(where).toBe('rgb(74, 82, 104)');
  const aurora = await page.locator('.aurora').evaluate((el) => {
    const s = getComputedStyle(el);
    return { w: parseFloat(s.width), o: parseFloat(s.opacity) };
  });
  if (info.project.name === 'mobile') {
    expect(aurora.w).toBe(620);
    expect(aurora.o).toBeCloseTo(0.7);
  } else {
    expect(aurora.w).toBe(1000);
    expect(aurora.o).toBe(1);
  }
});
