import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/login.html');
  await page.getByPlaceholder('Username').click();
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').click();
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByPlaceholder('Password').press('Enter');
  await page.getByRole('button', { name: 'Filter Tasks' }).click();
  await page.getByRole('button', { name: 'Filter Tasks' }).click();
});
