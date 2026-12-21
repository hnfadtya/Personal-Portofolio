import { test, expect } from '@playwright/test';

test('achievements list ranks and titles', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('#achievements').innerText();
  expect(text).toContain('42nd of 700');
  expect(text).toContain('AstraTech');
});

test('achievement links to its project', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('#achievements a[href="/projects/ball-possession"]');
  await expect(link).toHaveCount(1);
});

test('about shows education', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('#about').innerText();
  expect(text).toContain('Institut Teknologi Bandung');
  expect(text).toContain('2027');
});

test('about lists 5 organizations', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about .org-row')).toHaveCount(5);
});

test('nav About link scrolls to #about', async ({ page }, info) => {
  await page.goto('/');
  if (info.project.name === 'mobile') await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('.nav a[href="#about"]').first().click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator('#about')).toBeInViewport();
});
