import { test, expect } from '@playwright/test';

// Test: Create a comment
test('Create a comment', async ({ page }) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  const taskRow = page.locator('#tasksTableBody tr', { hasText: 'Seed 1' });
  await taskRow.locator('#viewCmtsBtn').click();
  await page.getByPlaceholder('Enter a message..').fill('test create comment functionality');

  page.once('dialog', async (dialog) => {
    console.log(`Dialog message: ${dialog.message()}`);
    await dialog.accept();
    console.log('OK button was clicked to post the new comment.');
  });
  await page.getByRole('button', { name: 'Add Comment' }).click();

  // Wait for the new comment to appear in the UI
  const newComment = await page.getByText('test');
  expect(newComment).toBeTruthy();
});

// Test: Create an anonymous comment
test('Create an anonymous comment', async ({ page }) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();
  const taskRow = page.locator('#tasksTableBody tr', { hasText: 'Seed 1' });
  await taskRow.locator('#viewCmtsBtn').click();
  await page.getByLabel('Anonymous').check();
  await page
    .getByPlaceholder('Enter a message..')
    .fill('test create anonymous comment functionality');
  page.once('dialog', async (dialog) => {
    console.log(`Dialog message: ${dialog.message()}`);
    await dialog.accept();
    console.log('OK button was clicked to post the new anonymous comment.');
  });
  await page.getByRole('button', { name: 'Add Comment' }).click();
  // Wait for the new comment to appear in the UI
  const newComment = await page.getByText('This is an anonymous comment');
  expect(newComment).toBeTruthy();
});

test('Retrieve Task ID and Click all comments Button for Seed 1', async ({
  page,
}) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  // Locate the row containing the task name "Seed 1"
  const taskRow = page.locator('#tasksTableBody tr', { hasText: 'Seed 1' });
  await taskRow.locator('#viewCmtsBtn').click();
  const commentModal = page.locator('#commentsModal')
  await expect(commentModal).toBeVisible()

  const cmtRows = commentModal.locator('#commentsList .comment')
  await cmtRows.first().waitFor()
  await expect(await cmtRows.count()).toBeGreaterThan(0);
});

// Test: Update a comment
test('Update a comment', async ({ page }) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  const taskRow = page.locator('#tasksTableBody tr', { hasText: 'Seed 1' });
  await taskRow.locator('#viewCmtsBtn').click();
  // Verify the comments modal is visible
  const commentsModal = page.locator('#commentsModal .modal-content');
  await expect(commentsModal).toBeVisible();

  // Verify the commentsList is available inside the modal
  const commentsList = page.locator('#commentsList');
  await expect(commentsList).toBeVisible();

  const specificCmt = commentsList.locator('.comment .comment-content', {
    hasText: 'test edit comment functionality',
  });

  // Locate the "Edit" button within the targeted comment
  const spcCmtEditBtn = specificCmt
    .locator('..')
    .locator('.comment-buttons .comment-btn', {
      hasText: 'Edit',
    });

  // Handle the prompt dialog
  page.once('dialog', async (dialog) => {
    // Verify the dialog type is a prompt
    expect(dialog.type()).toBe('prompt');
    // Enter the new comment text and accept the dialog
    await dialog.accept('tested edit comment functionality');
  });

  // Click the "Edit" button
  await spcCmtEditBtn.click();

  // Wait for the updated comment text to appear
  await page.waitForSelector('.comment-content p', { hasText: 'tested edit comment functionality' });

  // Assert that the updated comment is visible
  await expect(
    page.locator('.comment-content p', { hasText: 'tested edit comment functionality' })
  ).toBeVisible();
});

// Test: Delete a comment
test('Delete a comment', async ({ page }) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Login' }).click();

  const taskRow = page.locator('#tasksTableBody tr', { hasText: 'Seed 1' });
  await taskRow.locator('#viewCmtsBtn').click();

  // Verify the commentsList is visible
  const commentsList = page.locator('#commentsList');
  await expect(commentsList).toBeVisible();

  // Locate the specific comment with the text 'testing'
  const specificCmt = commentsList.locator('.comment', {
    hasText: 'test delete comment functionality',
  });

  // Verify the comment exists before attempting to delete
  await expect(specificCmt).toBeVisible();

  // Locate the "Delete" button within the targeted comment
  const spcCmtDelBtn = specificCmt.locator('.comment-buttons .comment-btn', {
    hasText: 'Delete',
  });

  // Trigger the delete confirmation dialog
  page.once('dialog', async (dialog) => {
    console.log(`Dialog message: ${dialog.message()}`);
    await dialog.accept(); // Accept the delete confirmation dialog
    console.log('OK button was clicked to delete the comment.');
  });

  // Click the "Delete" button
  await spcCmtDelBtn.click();

  // Wait for the specific comment to be removed from the DOM
  await expect(specificCmt).toBeHidden();

  // Verify the comment no longer exists in the commentsList
  const deletedCommentCount = await commentsList
    .locator('.comment', { hasText: 'test delete comment functionality' })
    .count();
  expect(deletedCommentCount).toBe(0);
});
