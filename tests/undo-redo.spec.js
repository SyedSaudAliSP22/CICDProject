import { test, expect } from '@playwright/test';

test.beforeAll(async () => {
  const response = await fetch('http://localhost:3001/auditLog.html');
  if (!response.ok) {
    throw new Error('Server is not running or page is not accessible.');
  }
});

test('Undo and Redo functionality in correct order', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('http://localhost:3001/login.html');
  
  await page.getByPlaceholder('Email').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.goto('http://localhost:3001/auditLog.html');

  const confirmAndReload = async () => {
    page.once('dialog', async (dialog) => {
      console.log(`Dialog message: ${dialog.message()}`);
      await dialog.accept();
    });

    await page.waitForTimeout(500);
    await page.reload();
    await page.waitForTimeout(1000);
  };

  const rows = await page.locator('#auditLogTable tbody tr');
  let tasks = new Map();

  for (let i = 0; i < await rows.count(); i++) {
    const row = rows.nth(i);
    const taskId = await row.locator('td:nth-child(4)').innerText();
    const action = await row.locator('td:nth-child(5)').innerText();

    if (!tasks.has(taskId)) {
      tasks.set(taskId, []);
    }
    tasks.get(taskId).push({ row, action });
  }

  for (const [, actions] of tasks) {
    actions.sort((a, b) => {
      if (a.action === 'DELETE' && b.action === 'CREATE') return -1;
      if (a.action === 'CREATE' && b.action === 'DELETE') return 1;
      return 0;
    });

    for (const { row } of actions) {
      const undoButton = row.locator('button:has-text("Undo")');
      const redoButton = row.locator('button:has-text("Redo")');

      if (await undoButton.isVisible() && await undoButton.isEnabled()) {
        await undoButton.click();
        await confirmAndReload();

        await expect(undoButton).toBeDisabled();
        await expect(redoButton).toBeEnabled();
      }
    }
  }

  for (const [, actions] of tasks) {
    actions.reverse();

    for (const { row } of actions) {
      const redoButton = row.locator('button:has-text("Redo")');
      const undoButton = row.locator('button:has-text("Undo")');

      if (await redoButton.isVisible() && await redoButton.isEnabled()) {
        await redoButton.click();
        await confirmAndReload();

        await expect(redoButton).toBeDisabled();
        await expect(undoButton).toBeEnabled();
      }
    }
  }
});
