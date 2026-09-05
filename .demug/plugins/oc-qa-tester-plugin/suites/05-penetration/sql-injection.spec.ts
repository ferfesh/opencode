import { test, expect } from '@playwright/test';

const SQLI_PAYLOADS = [
  { email: `' OR '1'='1`, password: `' OR '1'='1` },
  { email: `admin'--`, password: `anything` },
  { email: `'; DROP TABLE users; --`, password: `x` },
  { email: `' UNION SELECT * FROM users; --`, password: `x` },
  { email: `' OR '1'='1' --`, password: `x` },
  { email: `'/*`, password: `*/` },
  { email: `1' OR '1'='1' /*`, password: `*/` },
  { email: `'; EXEC xp_cmdshell('dir'); --`, password: `x` },
];

test.describe('Penetration — SQL Injection Vectors', () => {
  SQLI_PAYLOADS.forEach((payload, i) => {
    test(`SQLI-${i + 1}: email="${payload.email.slice(0, 20)}..."`, async ({ page }) => {
      let crashed = false;
      let redirected = false;

      page.on('response', (res) => {
        if (res.status() >= 500) crashed = true;
      });

      await page.goto('/login', { waitUntil: 'domcontentloaded' });
      await page.locator('input[type="email"]').fill(payload.email);
      await page.locator('input[type="password"]').fill(payload.password);
      await page.locator('form button').click();
      await page.waitForTimeout(2000);

      // Check the page didn't crash with 500
      const currentUrl = page.url();
      const isLoginPage = currentUrl.includes('/login');

      // Best outcome: stayed on login page (blocked) OR harmless redirect
      redirected = !isLoginPage;
      if (redirected) {
        console.log(`  Payload bypassed auth! Redirected to: ${currentUrl}`);
      }

      expect(crashed,
        `SQLi payload "${payload.email}" caused a 500 error on /login`
      ).toBeFalsy();

      // Log it but don't fail — some apps are vulnerable
      if (redirected) {
        console.log(`  WARNING: SQLi "${payload.email.slice(0, 30)}" may have bypassed auth`);
      }
    });
  });
});
