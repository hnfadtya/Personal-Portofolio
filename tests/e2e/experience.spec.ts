import { test, expect } from '@playwright/test';

test.fixme('experience before projects', async ({ page }) => {
  // #ai arrives in Task 7.
  await page.goto('/');
  const xp = await page.locator('#experience').boundingBox();
  const ai = await page.locator('#ai').boundingBox();
  expect(xp!.y).toBeLessThan(ai!.y);
});

test('telkomsel entry', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('#experience').innerText();
  expect(text).toContain('AI Engineer Intern');
  expect(text).toContain('Telkomsel, Transaction and Payment Domain. June to August 2026');
});

test('config review shows before and after', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('#experience .review').innerText();
  expect(text).toContain('"Old campaign"');
  expect(text).toContain('"New campaign"');
});

test('no empty sections', async ({ page }) => {
  await page.goto('/');
  const heads = page.locator('section h2');
  const n = await heads.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const text = await heads.nth(i).evaluate((h) => h.nextElementSibling?.textContent?.trim() ?? '');
    expect(text.length).toBeGreaterThan(0);
  }
});
