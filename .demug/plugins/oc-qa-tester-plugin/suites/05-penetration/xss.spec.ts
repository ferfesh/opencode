import { test, expect } from '@playwright/test';

const XSS_PAYLOADS = [
  `<script>alert('xss')</script>`,
  `<img src=x onerror=alert('xss')>`,
  `<svg onload=alert('xss')>`,
  `javascript:alert('xss')`,
  `"><script>alert('xss')</script>`,
];

const TEST_PAGES = [
  { path: '/login', inputSelector: 'input[type="email"]' },
  { path: '/register', inputSelector: 'input[type="text"]' },
  { path: '/contact', inputSelector: 'input[type="text"]' },
  { path: '/search', inputSelector: 'input[type="text"]' },
];

test.describe('Penetration — XSS Attack Vectors', () => {
  for (const { path, inputSelector } of TEST_PAGES) {
    XSS_PAYLOADS.forEach((payload, i) => {
      test(`XSS-${path.replace(/\//g, '_') || 'home'}-${i + 1}: ${payload.slice(0, 30)}...`, async ({ page }) => {
        // Track dialogs — if alert() fires, XSS succeeded
        let dialogCaught = false;
        page.on('dialog', () => { dialogCaught = true; });

        try {
          await page.goto(path, { waitUntil: 'domcontentloaded' });
          const input = page.locator(inputSelector).first();
          if (await input.isVisible()) {
            await input.fill(payload);

            // Try submitting if there's a form
            const submitBtn = page.locator('form button').first();
            if (await submitBtn.isVisible()) {
              await submitBtn.click();
              await page.waitForTimeout(1000);
            }
          }
        } catch {
          // Page navigation errors are ok — some XSS attempts crash the page
        }

        // If dialog was caught, XSS payload executed
        expect(dialogCaught,
          `XSS payload "${payload.slice(0, 50)}" on ${path} might have executed!`
        ).toBeFalsy();
      });
    });
  }
});
