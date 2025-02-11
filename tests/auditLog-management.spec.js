import { test, expect } from '@playwright/test';

let taskId;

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

  await page.waitForTimeout(1000);
  await page.waitForSelector('#tasksTableBody tr', { timeout: 5000 });

  const newTaskRow = await page.locator(`#tasksTableBody tr:has-text("${taskName}")`).first();
  taskId = await newTaskRow.locator('td:nth-child(1)').textContent();
  expect(taskId).toMatch(/^\d+$/); 

  await page.getByRole('link', { name: 'Audit Log' }).click();
  await page.waitForSelector(`#auditLogTable tbody tr:has-text("${taskId}")`, { timeout: 5000 });

  const auditLogEntries = await page.locator(`#auditLogTable tbody tr:has-text("${taskId}")`);
  const latestAuditLogEntry = auditLogEntries.first();

  const transactionId = await latestAuditLogEntry.locator('td:nth-child(2)').textContent();
  expect(transactionId).toMatch(/^task-\d+$/);

  const tableName = await latestAuditLogEntry.locator('td:nth-child(3)').textContent();
  expect(tableName).toBe('Task');

  const operation = await latestAuditLogEntry.locator('td:nth-child(5)').textContent();
  expect(operation).toBe('CREATE');

  const newData = await latestAuditLogEntry.locator('td:nth-child(7)').textContent();
  expect(newData).toContain(taskName);

  await page.getByRole('button', { name: 'Logout' }).click();
});

test('Audit log reflects task update and assignee addition', async ({ page }) => {
  await page.goto('http://localhost:3001/login.html');
  await page.getByPlaceholder('Email').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.waitForSelector(`#tasksTableBody tr:has-text("${taskId}")`, { timeout: 5000 });

  const taskRow = await page.locator(`#tasksTableBody tr:has-text("${taskId}")`).first();
  await taskRow.locator('button:has-text("Update")').click();

  const allAssigneeOptions = await page.locator('select[name="assignees"] option').evaluateAll(options =>
    options.map(option => option.value)
  );

  const assignedOptions = await page.locator('select[name="assignees"] option[selected]').evaluateAll(options =>
    options.map(option => option.value)
  );

  const availableAssignees = allAssigneeOptions.filter(id => !assignedOptions.includes(id));
  expect(availableAssignees.length).toBeGreaterThan(0);

  const newAssignee = availableAssignees[Math.floor(Math.random() * availableAssignees.length)];
  await page.getByLabel('Add Assignees:').selectOption(newAssignee);

  await page.locator('#updateTaskForm').getByRole('button', { name: 'Update' }).click();

  await page.waitForTimeout(3000);
  await page.goto('http://localhost:3001/auditLog.html');
  await page.waitForSelector(`#auditLogTable tbody tr:has-text("${taskId}")`, { timeout: 5000 });

  const updateLogEntry = await page.locator(`#auditLogTable tbody tr:has-text("${taskId}"):has-text("UPDATE")`).first();
  await expect(updateLogEntry).toBeVisible({ timeout: 5000 });

  const createAssigneeLogEntry = await updateLogEntry.locator('xpath=following-sibling::tr[1]');
  await expect(createAssigneeLogEntry.locator('td:nth-child(5)')).toHaveText('CREATE_ASSIGNEE', { timeout: 5000 });

  await page.getByRole('button', { name: 'Logout' }).click();
});

test('Audit log reflects assignment deletion', async ({ page }) => {
  await page.goto('http://localhost:3001/login.html');
  await page.getByPlaceholder('Email').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.waitForSelector(`#tasksTableBody tr:has-text("${taskId}")`, { timeout: 5000 });

  const taskRow = await page.locator(`#tasksTableBody tr:has-text("${taskId}")`).first();
  const deleteAssigneeButton = await taskRow.locator('button:has-text("❌")').first();
  await deleteAssigneeButton.click();

  await page.waitForTimeout(2000);
  await page.goto('http://localhost:3001/auditLog.html');
  await page.waitForSelector(`#auditLogTable tbody tr:has-text("${taskId}")`, { timeout: 5000 });

  const deleteAssignmentLogEntry = await page.locator(`#auditLogTable tbody tr:has-text("${taskId}") >> :has-text("DELETE_ASSIGNMENT")`).first();
  await expect(deleteAssignmentLogEntry).toBeVisible({ timeout: 5000 });

  await page.getByRole('button', { name: 'Logout' }).click();
});

test('Audit log reflects task deletion', async ({ page }) => {
  await page.goto('http://localhost:3001/login.html');
  await page.getByPlaceholder('Email').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.waitForSelector(`#tasksTableBody tr:has-text("${taskId}")`, { timeout: 5000 });

  const taskRow = await page.locator(`#tasksTableBody tr:has-text("${taskId}")`).first();
  await taskRow.locator('button:has-text("Delete")').click();

  await page.waitForTimeout(2000);
  await page.goto('http://localhost:3001/auditLog.html');

  await page.waitForSelector(`#auditLogTable tbody tr:has-text("${taskId}")`, { timeout: 5000 });

  const latestAuditLogEntry = await page.locator(`#auditLogTable tbody tr:has-text("${taskId}")`).first();

  const transactionId = await latestAuditLogEntry.locator('td:nth-child(2)').textContent();
  expect(transactionId).toMatch(/^task-\d+$/);

  const operation = await latestAuditLogEntry.locator('td:nth-child(5)').textContent();
  expect(operation).toBe('DELETE');

  const oldData = await latestAuditLogEntry.locator('td:nth-child(6)').textContent();
  expect(oldData).toContain(taskId);

  await page.getByRole('button', { name: 'Logout' }).click();
});
