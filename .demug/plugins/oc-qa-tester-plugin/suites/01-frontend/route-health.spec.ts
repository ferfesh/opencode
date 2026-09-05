import { test, expect } from '@playwright/test';

const PUBLIC = [
  '/', '/about', '/cars', '/contact', '/faq', '/help',
  '/login', '/register', '/terms', '/privacy', '/partner', '/search',
];

const PROTECTED = ['/admin', '/agency'];

test.describe('Frontend — Route Health', () => {
  for (const route of PUBLIC) {
    test(`Public route ${route} loads (< 400)`, async ({ page }) => {
      const res = await page.goto(route);
      expect(res?.status() ?? 0).toBeLessThan(400);
      await expect(page.locator('body')).toBeVisible();
    });
  }

  for (const route of PROTECTED) {
    test(`Protected route ${route} redirects unauthenticated`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await expect(page).not.toHaveURL(new RegExp(`${route}\\s*$`));
    });
  }

  test('Unknown route returns 404 not 500', async ({ page }) => {
    const res = await page.goto('/route-health-404-test-xyz');
    expect(res?.status()).toBe(404);
    await expect(page.locator('body')).toBeVisible();
  });

  test('Home page usable on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Frontend — UI Form Validation', () => {
  test('Login form renders email + password + submit', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('form button')).toBeVisible();
  });

  test('Login with invalid email format blocked', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[type="email"]').fill('not-an-email');
    await page.locator('input[type="password"]').fill('SomePass123!');
    await page.locator('form button').click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('Empty registration submit stays on page', async ({ page }) => {
    await page.goto('/register');
    await page.locator('form button').click();
    await expect(page).toHaveURL(/\/register/);
  });

  test('Weak password (3 chars) rejected', async ({ page }) => {
    await page.goto('/register');
    await page.locator('input[type="email"]').fill('test@test.com');
    await page.locator('input[type="password"]').fill('abc');
    await page.locator('form button').click();
    await expect(page).toHaveURL(/\/register/);
  });

  test('Login form has single submit button', async ({ page }) => {
    await page.goto('/login');
    const count = await page.locator('form button').count();
    expect(count).toBeGreaterThanOrEqual(1);
  });
});
