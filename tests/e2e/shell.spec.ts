import { expect, test } from '@playwright/test';

test('cv link defaults to ai', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-cv-link]').first()).toHaveAttribute('href', '/cv/ai-ml.pdf');
});

test('cv link follows focus', async ({ page }) => {
  await page.goto('/?focus=software');
  await expect(page.locator('html')).toHaveAttribute('data-focus', 'software');
  for (const link of await page.locator('[data-cv-link]').all()) {
    await expect(link).toHaveAttribute('href', '/cv/software.pdf');
  }
});

test('no phone number', async ({ page }) => {
  await page.goto('/');
  const html = await page.content();
  expect(html).not.toMatch(/82329634931|823-2963/);
});

test('email is correct', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[href="mailto:hanifaditya2304@gmail.com"]').first()).toBeAttached();
});

test('nav stays visible on scroll', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const box = await page.locator('.nav').boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeLessThanOrEqual(20);
});

test('mobile menu works', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('/');
  const link = page.locator('.nav a[href="#experience"]');
  await expect(link).toBeHidden();
  const button = page.getByRole('banner').getByRole('button', { name: 'Menu' });
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(link).toBeVisible();
});

test('no horizontal overflow', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
