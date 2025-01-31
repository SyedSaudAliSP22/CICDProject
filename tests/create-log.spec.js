import { test, expect } from '@playwright/test';

test('Audit log reflects task creation', async ({ page }) => {
  await page.goto('http://localhost:3001/login.html');
  
  await page.getByPlaceholder('Email').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  const taskName = 'New Task'; 
  await page.getByLabel('Task Name:').fill(taskName);
  await page.getByLabel('Status:').selectOption('2');
  await page.getByLabel('Assign To:').selectOption('1');
  await page.getByRole('button', { name: 'Add Task' }).click();

  await page.getByRole('link', { name: 'Audit Log' }).click();

  const auditLogEntry = await page.locator('#auditLogTable tbody tr:has-text("New Task")');

  const transactionId = await auditLogEntry.locator('td:nth-child(2)').textContent();
  expect(transactionId).toMatch(/^task-\d+$/); // Matches a transaction ID like 'task-123'

  const tableName = await auditLogEntry.locator('td:nth-child(3)').textContent();
  expect(tableName).toBe('Task');

  const operation = await auditLogEntry.locator('td:nth-child(5)').textContent();
  expect(operation).toBe('CREATE');

  const newData = await auditLogEntry.locator('td:nth-child(7)').textContent();
  expect(newData).toContain(taskName);
});
