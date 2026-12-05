import { test, expect } from '@playwright/test';

async function fetchOtpFromInbox(inboxApiUrl: string, apiKey: string): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const res = await fetch(inboxApiUrl, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    if (res.ok) {
      const body = await res.text();
      const match = body.match(/\b\d{6}\b/);
      if (match) return match[0];
    }
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error('Timed out waiting for 6-digit OTP email');
}

test('API-First Login + Email OTP Verification', async ({ page, request }) => {
  // 1. Authenticate via API in <300ms instead of UI login
  const authRes = await request.post('https://api.example.com/auth/token', {
    data: { username: process.env.QA_USER, password: process.env.QA_PASSWORD }
  });
  expect(authRes.ok()).toBeTruthy();
  const { access_token } = await authRes.json();

  // 2. Inject session token before loading the app
  await page.addInitScript((token) => {
    window.localStorage.setItem('auth_token', token);
  }, access_token);

  await page.goto('https://app.example.com/mfa-verify');

  // 3. Poll test inbox API for 6-digit OTP & fill it into active app tab
  const otp = await fetchOtpFromInbox(
    'https://api.mail-inbox.example/messages/latest',
    process.env.INBOX_API_KEY || ''
  );
  await page.getByLabel('One-Time Passcode').fill(otp);
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.getByText('Dashboard')).toBeVisible();
});
