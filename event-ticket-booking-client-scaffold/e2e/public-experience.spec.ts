import { expect, test } from '@playwright/test';

test.describe('public experience', () => {
  test('home page exposes clear event discovery navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /make room for memorable moments/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /explore events/i }).first()).toHaveAttribute('href', '/events');
    await expect(page.getByRole('link', { name: /create an account/i })).toHaveAttribute('href', '/register');
  });

  test('login and registration forms expose labelled controls', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: /sign in to your account/i })).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();

    await page.goto('/register');
    await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible();
    await expect(page.getByLabel(/full name/i)).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  });

  test('keyboard users can reach the primary home navigation', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /evently/i })).toBeFocused();
    await page.keyboard.press('Tab');
    if (testInfo.project.name === 'chromium-mobile') {
      await expect(page.getByRole('button', { name: /toggle light and dark theme/i })).toBeFocused();
    } else {
      await expect(page.getByRole('link', { name: /explore events/i }).first()).toBeFocused();
    }
  });


  test('private route reload requires a restored server session', async ({ page }) => {
    await page.route('**/api/v1/auth/refresh', (route) =>
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, message: 'Refresh session is not available' }),
      }),
    );

    await page.goto('/attendee/dashboard');
    await expect(page).toHaveURL(/\\/login\\?returnTo=/);
    await expect(page.getByRole('heading', { name: /sign in to your account/i })).toBeVisible();
  });

  test('mobile layout does not create horizontal page overflow', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium-mobile', 'Mobile viewport check runs in the mobile project');
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
    await expect(page.getByRole('link', { name: /create an account/i })).toBeVisible();
  });
});
