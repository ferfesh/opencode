import { test, expect } from '@playwright/test';

const CFG = {
  loginPath: '/login', adminPath: '/admin', agencyPath: '/agency',
};

test.describe('Backend — Authentication', () => {
  test('AUTH-01: Admin login -> redirect to admin dashboard', async ({ page }) => {
    const email = process.env.ADMIN_EMAIL;
    const pass = process.env.ADMIN_PASSWORD;
    test.skip(!email || !pass, 'Set ADMIN_EMAIL + ADMIN_PASSWORD');
    await page.goto(CFG.loginPath);
    await page.locator('input[type="email"]').fill(email!);
    await page.locator('input[type="password"]').fill(pass!);
    await page.locator('form button').click();
    await page.waitForURL(`**${CFG.adminPath}`, { timeout: 15000 });
    await expect(page).toHaveURL(new RegExp(CFG.adminPath));
  });

  test('AUTH-02: Agency login -> redirect to agency dashboard', async ({ page }) => {
    const email = process.env.AGENCY_EMAIL;
    const pass = process.env.AGENCY_PASSWORD;
    test.skip(!email || !pass, 'Set AGENCY_EMAIL + AGENCY_PASSWORD');
    await page.goto(CFG.loginPath);
    await page.locator('input[type="email"]').fill(email!);
    await page.locator('input[type="password"]').fill(pass!);
    await page.locator('form button').click();
    await page.waitForURL(`**${CFG.agencyPath}`, { timeout: 15000 });
    await expect(page).toHaveURL(new RegExp(CFG.agencyPath));
  });

  test('AUTH-03: Wrong credentials stay on login page', async ({ page }) => {
    await page.goto(CFG.loginPath);
    await page.locator('input[type="email"]').fill('wrong@no-domain-xyz.com');
    await page.locator('input[type="password"]').fill('WrongPass999!');
    await page.locator('form button').click();
    await page.waitForTimeout(3000);
    await expect(page).toHaveURL(new RegExp(CFG.loginPath));
    await expect(page.locator('form')).toBeVisible();
  });

  test('AUTH-04: Brute-force simulation (3 rapid failures)', async ({ page }) => {
    for (let i = 0; i < 3; i++) {
      await page.goto(CFG.loginPath);
      await page.locator('input[type="email"]').fill(`brute${i}@attacker.io`);
      await page.locator('input[type="password"]').fill(`WrongPass${i}!`);
      await page.locator('form button').click();
      await page.waitForTimeout(1000);
    }
    await expect(page).toHaveURL(new RegExp(CFG.loginPath));
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Backend — RBAC', () => {
  test('RBAC-01: Unauthenticated blocked from /admin', async ({ page }) => {
    await page.goto(CFG.adminPath);
    await page.waitForLoadState('networkidle');
    await expect(page).not.toHaveURL(new RegExp(`^.*${CFG.adminPath}\\s*$`));
  });

  test('RBAC-02: Unauthenticated blocked from /agency', async ({ page }) => {
    await page.goto(CFG.agencyPath);
    await page.waitForLoadState('networkidle');
    await expect(page).not.toHaveURL(new RegExp(`^.*${CFG.agencyPath}\\s*$`));
  });

  test('RBAC-03: Blocked /admin redirect lands on login', async ({ page }) => {
    await page.goto(CFG.adminPath);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/login/);
  });
});
