import { test, expect } from '@playwright/test';

test.beforeAll(async () => {
  const response = await fetch('http://localhost:3001/auditLog.html');
  if (!response.ok) {
    throw new Error('Server is not running or page is not accessible.');
  }
});

test('Undo functionality when available from last to first', async ({ page }) => {
  await page.goto('http://localhost:3001/login.html');
  
  await page.getByPlaceholder('Email').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.goto('http://localhost:3001/auditLog.html');

  page.once('dialog', dialog => {
    console.log(`Dialog message: ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });

  const rows = await page.locator('#auditLogTable tbody tr');

  for (let i = (await rows.count()) - 1; i >= 0; i--) {
    const row = rows.nth(i);
    const undoButton = await row.locator('button:has-text("Undo")');

    if (await undoButton.isVisible() && await undoButton.isEnabled()) {
      await undoButton.click();
      await page.waitForTimeout(500);

      const confirmationMessage = await page.locator('.alert-success');
      await expect(confirmationMessage).toHaveText(/Undo successful!/i);

      await expect(undoButton).toBeDisabled();
      const redoButton = await row.locator('button:has-text("Redo")');
      await expect(redoButton).toBeEnabled();
    }
  }
});
