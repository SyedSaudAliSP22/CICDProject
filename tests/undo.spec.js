import { test, expect } from '@playwright/test';

test.beforeAll(async () => {
  const response = await fetch('http://localhost:3000/auditLog.html');
  if (!response.ok) {
    throw new Error('Server is not running or page is not accessible.');
  }
})

test('Undo functionality for all tasks', async ({ page }) => {
  await page.goto('http://localhost:3000/auditLog.html');

  page.once('dialog', dialog => {
    console.log(`Dialog message: ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });

  const rows = await page.locator('#auditLogTable tbody tr'); 

  for (let i = 0; i < await rows.count(); i++) {
    const row = rows.nth(i); 
    const undoButton = await row.locator('button:has-text("Undo")'); 

    if (await undoButton.isVisible()) {
      await undoButton.click();

      const confirmationMessage = await page.locator('.alert-success'); 
      await expect(confirmationMessage).toHaveText(/Undo successful!/i); 

    }
  }
});