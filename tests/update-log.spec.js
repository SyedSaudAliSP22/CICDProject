// import { test, expect } from '@playwright/test';

// test('Audit log reflects task update and assignee addition', async ({ page }) => {
//   await page.goto('http://localhost:3001/login.html');
//   await page.getByPlaceholder('Email').fill('bob@example.com');
//   await page.getByPlaceholder('Password').fill('password123');
//   await page.getByRole('button', { name: 'Login' }).click();

//   await page.waitForSelector('#tasksTableBody tr', { timeout: 5000 });

//   const taskRow = await page.locator('#tasksTableBody tr').nth(1);
//   const taskName = (await taskRow.locator('td:nth-child(2)').textContent())?.trim();
//   expect(taskName).not.toBeNull();

//   await taskRow.locator('button:has-text("Update")').click();

//   const allAssigneeOptions = await page.locator('select[name="assignees"] option').evaluateAll(options =>
//     options.map(option => option.value)
//   );

//   const assignedOptions = await page.locator('select[name="assignees"] option[selected]').evaluateAll(options =>
//     options.map(option => option.value)
//   );

//   const availableAssignees = allAssigneeOptions.filter(id => !assignedOptions.includes(id));
//   expect(availableAssignees.length).toBeGreaterThan(0);

//   const newAssignee = availableAssignees[Math.floor(Math.random() * availableAssignees.length)];
//   await page.getByLabel('Add Assignees:').selectOption(newAssignee);

//   await page.locator('#updateTaskForm').getByRole('button', { name: 'Update' }).click();

//   await page.waitForTimeout(3000); 

//   await page.goto('http://localhost:3001/auditLog.html');

//   await page.waitForSelector('#auditLogTable tbody tr', { timeout: 5000 });

//   const updateLogEntry = await page.locator(`#auditLogTable tbody tr:has-text("${taskName}"):has-text("UPDATE")`).first();
//   await expect(updateLogEntry).toBeVisible({ timeout: 5000 });

//   const createAssigneeLogEntry = await updateLogEntry.locator('xpath=following-sibling::tr[1]');
//   await expect(createAssigneeLogEntry.locator('td:nth-child(5)')).toHaveText('CREATE_ASSIGNEE', { timeout: 5000 });
// });
