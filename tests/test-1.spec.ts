// import { test, expect } from '@playwright/test';

// test('test', async ({ page }) => {
//   await page.goto('about:blank');
//   await page.goto('chrome-error://chromewebdata/');

//   await page.goto('http://localhost:3000/');
//   await page.locator('.update-button').first().click();
//   await page.getByLabel('New State:').selectOption('2');
//   await page.locator('#updateTaskForm').getByRole('button', { name: 'Update' }).click();
//   await page.goto('http://localhost:3000/');
// });

// const NEW_TASKS = ['buy some cheese', 'feed the cat', 'delete me'];

// const ASSIGNEES = [
//   [0, 1],
//   [1, 2],
//   [1, 2],
// ];

// test.describe('Update Task', () => {
//   test('Should allow me to remove assignee', async ({ page }) => {
//     // await addTask(page, 1);

//     const rows = page.locator('#tasksTableBody').getByRole('row');
//     const newlyAddedRow = rows.filter({ hasText: NEW_TASKS[1] });
//     await newlyAddedRow.getByRole('button', { name: '❌' }).first().click();

//     await expect(newlyAddedRow.getByRole('button', { name: '❌' })).toHaveCount(
//       1,
//     );
//   });

//   // Feature suggestion: Should prevent removal if it is the last assignee
// });