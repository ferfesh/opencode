import { test, expect } from '@playwright/test';
import { CFG } from '../../lib/config-loader';

// QA-01: Login smoke
test('QA-01: Admin login redirects to dashboard', async ({ page }) => {
  const email = process.env.ADMIN_EMAIL;
  const pass = process.env.ADMIN_PASSWORD;
  test.skip(!email || !pass, 'Set ADMIN_EMAIL + ADMIN_PASSWORD');
  await page.goto(CFG.login);
  await page.locator(CFG.emailInput).fill(email!);
  await page.locator(CFG.passwordInput).fill(pass!);
  await page.locator(CFG.formButton).click();
  await page.waitForURL(`**${CFG.admin}`, { timeout: 15000 });
  await expect(page).toHaveURL(new RegExp(CFG.admin));
});

// QA-02: RBAC
test('QA-02: Unauthenticated user blocked from /admin', async ({ page }) => {
  await page.goto(CFG.admin);
  await page.waitForLoadState('networkidle');
  await expect(page).not.toHaveURL(new RegExp(`^.*${CFG.admin}\\s*$`));
});

// QA-03: Home loads ok
test('QA-03: Home page loads without error', async ({ page }) => {
  const res = await page.goto(CFG.home);
  expect(res?.status()).toBeLessThan(400);
  await expect(page.locator('body')).toBeVisible();
});

// QA-04: 404 graceful
test('QA-04: Unknown route returns 404 not 500', async ({ page }) => {
  const res = await page.goto('/quick-smoke-404-test-xyz');
  expect(res?.status()).toBe(404);
  await expect(page.locator('body')).toBeVisible();
});

// QA-05: Register form renders
test('QA-05: Registration form has required fields', async ({ page }) => {
  await page.goto(CFG.register);
  await expect(page.locator('form')).toBeVisible();
  await expect(page.locator(CFG.emailInput)).toBeVisible();
  await expect(page.locator(CFG.passwordInput)).toBeVisible();
});

// QA-06: Wrong credentials blocked
test('QA-06: Invalid login stays on login page', async ({ page }) => {
  await page.goto(CFG.login);
  await page.locator(CFG.emailInput).fill('wrong@fake.io');
  await page.locator(CFG.passwordInput).fill('WrongPass1!');
  await page.locator(CFG.formButton).click();
  await page.waitForTimeout(3000);
  await expect(page).toHaveURL(new RegExp(CFG.login));
  await expect(page.locator('form')).toBeVisible();
});
