import { test, expect } from '@playwright/test';

test.describe('NexusQA Resilient Starter', () => {
  test('verifies checkout with resilient ARIA + data-test locators', async ({ page }) => {
    await page.goto('https://www.saucedemo.com');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
    await page.locator('.inventory_item button').first().click();
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
  });
});
