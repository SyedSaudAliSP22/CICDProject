// import { test, expect } from '@playwright/test';

// test('Audit log reflects assignment deletion', async ({ page }) => {
//   await page.goto('http://localhost:3001/login.html');
//   await page.getByPlaceholder('Email').fill('bob@example.com');
//   await page.getByPlaceholder('Password').fill('password123');
//   await page.getByRole('button', { name: 'Login' }).click();

//   await page.waitForSelector('#tasksTableBody tr', { timeout: 5000 });

//   const taskRow = await page.locator('#tasksTableBody tr').filter({
//     has: page.locator('td:has-text("❌")')
//   }).first();
//   expect(await taskRow.count()).toBeGreaterThan(0);

//   const taskId = (await taskRow.locator('td:nth-child(1)').textContent())?.trim();
//   expect(taskId).not.toBeNull();

//   const deleteAssigneeButton = await taskRow.locator('button:has-text("❌")').first();
//   await deleteAssigneeButton.click();

//   await page.waitForTimeout(2000);

//   await page.goto('http://localhost:3001/auditLog.html');
//   await page.waitForSelector('#auditLogTable tbody tr', { timeout: 5000 });

//   const deleteAssignmentLogEntry = await page.locator(`#auditLogTable tbody tr:has-text("${taskId}") >> :has-text("DELETE_ASSIGNMENT")`).first();
//   await expect(deleteAssignmentLogEntry).toBeVisible({ timeout: 5000 });
// });
