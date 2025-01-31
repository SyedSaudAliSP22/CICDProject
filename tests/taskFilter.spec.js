import { test, expect } from '@playwright/test';

// <<<<<<< aliTest
test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:3001/login.html');
// =======
// test('test', async ({ page }) => {
//   await page.goto('http://localhost:3000/login.html');
//   await page.getByPlaceholder('Username').click();
// >>>>>>> main
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();
  console.log('Login successful');
  const filterBtn = page.locator('.dropBtn');
  await expect(filterBtn).toBeVisible();
  await filterBtn.click();
  console.log('Filter button found');
});

test('Filter By Status', async ({ page }) => {
  const dropdown = page.locator('#myDropdown');
  await expect(dropdown).toHaveClass(/.*show.*/);
  const statusOption = page.locator('#statusOption');
  await page.waitForSelector('#statusOption', { hasText: 'Status' });
  await expect(statusOption).toBeVisible();
  await statusOption.click();
  const taskStatusFilter = page.locator('#taskStatusFilter');
  await expect(taskStatusFilter).toBeVisible();
  const options = taskStatusFilter.locator('option');
  const expectedOptions = [
    { value: '1', text: 'PENDING' },
    { value: '2', text: 'IN PROGRESS' },
    { value: '3', text: 'COMPLETED' },
    { value: '4', text: 'ON HOLD' },
    { value: '5', text: 'OVERDUE' },
  ];
  for (let i = 0; i < expectedOptions.length; i++) {
    await expect(options.nth(i)).toHaveAttribute(
      'value',
      expectedOptions[i].value
    );
    await expect(options.nth(i)).toHaveText(expectedOptions[i].text);
  }
  await taskStatusFilter.selectOption('2'); // Select "In Progress"
  const submitFilter = page.locator('#btnFilter');
  await expect(submitFilter).toBeVisible();
  await submitFilter.click();
  const removeFilterButton = page.locator('button:has(.fa-ban)');
  await expect(removeFilterButton).toBeVisible();
  await removeFilterButton.click();
  await expect(taskStatusFilter).not.toBeVisible();
  await expect(submitFilter).not.toBeVisible();
});

test('Filter By Assignee', async ({ page }) => {
  const dropdown = page.locator('#myDropdown');
  await expect(dropdown).toHaveClass(/.*show.*/);
  const assigneeOption = page.locator('#assigneeOption');
  await page.waitForSelector('#assigneeOption', { hasText: 'Assignees' });
  await expect(assigneeOption).toBeVisible();
  await assigneeOption.click();
  const taskAssigneeFilter = page.locator('#taskAssigneeFilter');
  await expect(taskAssigneeFilter).toBeVisible();
  await taskAssigneeFilter.fill('CaRoL');
  const submitFilter = page.locator('#btnFilter');
  await expect(submitFilter).toBeVisible();
  await submitFilter.click();
  const removeFilterButton = page.locator('button:has(.fa-ban)');
  await expect(removeFilterButton).toBeVisible();
  await removeFilterButton.click();
  await expect(taskAssigneeFilter).not.toBeVisible();
  await expect(submitFilter).not.toBeVisible();
});

test('Filter By Created Date(Use 1 date input)', async ({ page }) => {
  const dropdown = page.locator('#myDropdown');
  await expect(dropdown).toHaveClass(/.*show.*/);
  const dateOption = page.locator('#dateOption', { hasText: 'Created Date' });
  await expect(dateOption).toBeVisible();
  await dateOption.click();
  const taskDateFilterMin = page.locator('#taskDateFilterMin');
  await expect(taskDateFilterMin).toBeVisible();
  await taskDateFilterMin.fill('2025-01-01');
  const submitFilter = page.locator('#btnFilter');
  await expect(submitFilter).toBeVisible();
  await submitFilter.click();
  const removeFilterButton = page.locator('button:has(.fa-ban)');
  await expect(removeFilterButton).toBeVisible();
  await removeFilterButton.click();
  await expect(taskDateFilterMin).not.toBeVisible();
  await expect(submitFilter).not.toBeVisible();
});

test('Filter By Created Date(Use 2 date input', async ({ page }) => {
  const dropdown = page.locator('#myDropdown');
  await expect(dropdown).toHaveClass(/.*show.*/);
  const dateOption = page.locator('#dateOption', { hasText: 'Created Date' });
  await expect(dateOption).toBeVisible();
  await dateOption.click();
  const taskDateFilterMin = page.locator('#taskDateFilterMin');
  await expect(taskDateFilterMin).toBeVisible();
  await taskDateFilterMin.fill('2025-01-01');
  const taskDateFilterMax = page.locator('#taskDateFilterMax');
  await expect(taskDateFilterMax).toBeVisible();
  await taskDateFilterMax.fill('2025-12-01');
  const submitFilter = page.locator('#btnFilter');
  await expect(submitFilter).toBeVisible();
  await submitFilter.click();
  const removeFilterButton = page.locator('button:has(.fa-ban)');
  await expect(removeFilterButton).toBeVisible();
  await removeFilterButton.click();
  await expect(taskDateFilterMin).not.toBeVisible();
  await expect(taskDateFilterMax).not.toBeVisible();
  await expect(submitFilter).not.toBeVisible();
});

test('Filter By Status And Assignee', async ({ page }) => {
  const dropdown = page.locator('#myDropdown');
  await expect(dropdown).toHaveClass(/.*show.*/);
  const statusOption = page.locator('#statusOption');
  await page.waitForSelector('#statusOption', { hasText: 'Status' });
  await expect(statusOption).toBeVisible();
  await statusOption.click();
  const taskStatusFilter = page.locator('#taskStatusFilter');
  await expect(taskStatusFilter).toBeVisible();
  const filterBtn = page.locator('.dropBtn');
  await expect(filterBtn).toBeVisible();
  await filterBtn.click();
  await expect(dropdown).toHaveClass(/.*show.*/);
  const assigneeOption = page.locator('#assigneeOption');
  await page.waitForSelector('#assigneeOption', { hasText: 'Assignees' });
  await expect(assigneeOption).toBeVisible();
  await assigneeOption.click();
  const taskAssigneeFilter = page.locator('#taskAssigneeFilter');
  await expect(taskAssigneeFilter).toBeVisible();
  const options = taskStatusFilter.locator('option');
  const expectedOptions = [
    { value: '1', text: 'PENDING' },
    { value: '2', text: 'IN PROGRESS' },
    { value: '3', text: 'COMPLETED' },
    { value: '4', text: 'ON HOLD' },
    { value: '5', text: 'OVERDUE' },
  ];
  for (let i = 0; i < expectedOptions.length; i++) {
    await expect(options.nth(i)).toHaveAttribute(
      'value',
      expectedOptions[i].value
    );
    await expect(options.nth(i)).toHaveText(expectedOptions[i].text);
  }
  await taskStatusFilter.selectOption('1'); // Select "Pending"
  await taskAssigneeFilter.fill('aLI');
  const submitFilter = page.locator('#btnFilter');
  await expect(submitFilter).toBeVisible();
  await submitFilter.click();
  console.log('Filter by Assignee and Status successful');
  const removeStatusFilterButton = page.locator('#removeStatusFilter');
  await expect(removeStatusFilterButton).toBeVisible();
  await removeStatusFilterButton.click();
  await expect(taskStatusFilter).not.toBeVisible();
  await expect(submitFilter).toBeVisible();
  await submitFilter.click();
  console.log('Filter by Assignee successful after removing Status filter');
  const removeAssigneeFilterButton = page.locator('#removeAssigneeFilter');
  await expect(removeAssigneeFilterButton).toBeVisible();
  await removeAssigneeFilterButton.click();
  await expect(taskAssigneeFilter).not.toBeVisible();
  await expect(submitFilter).not.toBeVisible();
});
