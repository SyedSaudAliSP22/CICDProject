// import { test, expect } from '@playwright/test';

// test('Audit log reflects task deletion', async ({ page }) => {
//   await page.goto('http://localhost:3001/login.html');
//   await page.getByPlaceholder('Email').fill('bob@example.com');
//   await page.getByPlaceholder('Password').fill('password123');
//   await page.getByRole('button', { name: 'Login' }).click();

//   await page.waitForSelector('#tasksTableBody tr', { timeout: 5000 });

//   const taskRow = await page.locator('#tasksTableBody tr').first();
//   const taskName = await taskRow.locator('td:nth-child(2)').textContent();
//   expect(taskName).not.toBeNull();

//   await taskRow.locator('button:has-text("Delete")').click();

//   await page.waitForTimeout(2000);

//   await page.goto('http://localhost:3001/auditLog.html');

//   await page.waitForSelector('#auditLogTable tbody tr', { timeout: 5000 });

//   const latestAuditLogEntry = await page.locator(`#auditLogTable tbody tr:has-text("${taskName}")`).first();

//   const transactionId = await latestAuditLogEntry.locator('td:nth-child(2)').textContent();
//   expect(transactionId).toMatch(/^task-\d+$/);

//   const operation = await latestAuditLogEntry.locator('td:nth-child(5)').textContent();
//   expect(operation).toBe('DELETE');

//   const oldData = await latestAuditLogEntry.locator('td:nth-child(6)').textContent();
//   expect(oldData).toContain(taskName);
// });
