import { test, expect } from '@playwright/test';

const CFG = {
  registerPath: '/register',
  loginPath: '/login',
  afterLoginPath: '/',
  verifyLinkKeyword: 'verify',
  emailKeyword: 'verify',
};

interface MailSession { email: string; sid_token: string; }

async function createTempEmail(): Promise<MailSession> {
  const res = await fetch('https://api.guerrillamail.com/ajax.php?f=get_email_address');
  if (!res.ok) throw new Error(`Guerrilla Mail API error: ${res.status}`);
  const data = await res.json();
  return { email: data.email_addr, sid_token: data.sid_token };
}

async function waitForEmail(session: MailSession, keyword: string, timeoutMs = 60000): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const listRes = await fetch(
      `https://api.guerrillamail.com/ajax.php?f=get_email_list&offset=0&sid_token=${session.sid_token}`
    );
    const listData = await listRes.json();
    for (const mail of (listData.list || [])) {
      const bodyRes = await fetch(
        `https://api.guerrillamail.com/ajax.php?f=fetch_email&email_id=${mail.mail_id}&sid_token=${session.sid_token}`
      );
      const bodyData = await bodyRes.json();
      const body: string = bodyData.mail_body || '';
      if (body.toLowerCase().includes(keyword.toLowerCase())) return body;
    }
    await new Promise(r => setTimeout(r, 3000));
  }
  throw new Error(`Timeout: no email with keyword "${keyword}" after ${timeoutMs}ms`);
}

function extractLink(body: string, keyword: string): string {
  const stripped = body.replace(/<[^>]+>/g, ' ');
  const regex = /https?:\/\/[^\s"'<>\]\)]+/g;
  const all = [...new Set([...(body.match(regex) || []), ...(stripped.match(regex) || [])])];
  const match = all.find(l => l.toLowerCase().includes(keyword.toLowerCase()));
  if (!match) throw new Error(`No link with "${keyword}". Found: ${JSON.stringify(all.slice(0, 5))}`);
  return match;
}

test.describe('Email E2E — Full Verification Cycle', () => {
  test('EMAIL-01: Register -> verify email -> login', async ({ page }) => {
    const session = await createTempEmail();
    const testPass = 'TestPassword123!';

    await page.goto(CFG.registerPath);
    const nameInput = page.locator('input[type="text"]').first();
    if (await nameInput.isVisible()) await nameInput.fill('QA Test User');
    await page.locator('input[type="email"]').fill(session.email);
    await page.locator('input[type="password"]').fill(testPass);
    await page.locator('form button').click();
    await page.waitForLoadState('domcontentloaded');

    const emailBody = await waitForEmail(session, CFG.emailKeyword, 60000);
    const verifyLink = extractLink(emailBody, CFG.verifyLinkKeyword);
    await page.goto(verifyLink);
    await page.waitForLoadState('networkidle');

    await page.goto(CFG.loginPath);
    await page.locator('input[type="email"]').fill(session.email);
    await page.locator('input[type="password"]').fill(testPass);
    await page.locator('form button').click();
    await page.waitForURL(`**${CFG.afterLoginPath}`, { timeout: 15000 });
    await expect(page).toHaveURL(new RegExp(CFG.afterLoginPath));
  });
});
