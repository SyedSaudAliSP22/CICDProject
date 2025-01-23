import { test, expect } from '@playwright/test';

test.beforeAll(async () => {
  const response = await fetch('http://localhost:3000/auditLog.html');
  if (!response.ok) {
    throw new Error('Server is not running or page is not accessible.');
  }
});

test('Audit log is created when a task is added', async ({ page }) => {
  // Navigate to the task creation page
  await page.goto('http://localhost:3000/index.html');
  await expect(page).toHaveURL('http://localhost:3000/index.html');

  // Create a unique task name
  const taskName = `New Task ${Date.now()}`;
  const taskStatus = 'In Progress';

  // Fill out the form
  await page.fill('#taskName', taskName);
  await page.selectOption('#taskStatus', taskStatus);
  await page.selectOption('#assignees', { index: 1 });

  // Submit the form
  await page.click('button[type="submit"]');
  await page.waitForTimeout(7000); // Increased wait time to allow task to be logged

  // Navigate to the audit log page
  await page.goto('http://localhost:3000/auditLog.html');
  await expect(page).toHaveURL('http://localhost:3000/auditLog.html');

  // Retry logic for verifying the log entry
  const logRows = await page.locator('#auditLogTable tbody tr');
  const logRowCount = await logRows.count();

  let taskFound = false;
  for (let i = 0; i < logRowCount; i++) {
    // Look specifically in the 'newData' column (7th column) for the task name
    const newDataColumnText = await logRows.nth(i).locator('td:nth-child(7)').innerText();
    
    // Check if the newData column contains the task name
    if (newDataColumnText.includes(taskName)) {
      taskFound = true;
      break;
    }
  }

  expect(taskFound).toBe(true);

  // Extract relevant details from the log entry (if found)
  if (taskFound) {
    const logEntry = await page.locator(`#auditLogTable tbody tr:has-text("${taskName}")`);
    const transactionId = await logEntry.locator('td:nth-child(2)').textContent();
    const operation = await logEntry.locator('td:nth-child(5)').textContent();
    const tableName = await logEntry.locator('td:nth-child(3)').textContent();

    // Validate the log entry
    expect(transactionId).toContain('task-');
    expect(operation).toBe('CREATE');
    expect(tableName).toBe('Task');
  }
});
