import { test, expect } from '@playwright/test';

test('Thumbs up for a comment', async ({ page }) => {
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
    hasText: 'test comment votes functionality',
  });
  await expect(specificCmt).toBeVisible();

  // Locate the like button for the specific comment
  const likeButton = specificCmt.locator('..').locator('.votes .likeIcon');
  await expect(likeButton).toBeVisible();

  // Verify the like count has increased
  const likeCount = specificCmt.locator('..').locator('.votes .likeCounts');
  await expect(likeCount).toHaveText('0');

  // Click the like button
  await likeButton.click();

  // Verify the like count has increased
  await expect(likeCount).toHaveText('1'); // Assumes the count starts from 0
});

test('Thumbs up for a same comment as another user', async ({ page }) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').fill('eve@example.com');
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
    hasText: 'test comment votes functionality',
  });
  await expect(specificCmt).toBeVisible();

  // Locate the like button for the specific comment
  const likeButton = specificCmt.locator('..').locator('.votes .likeIcon');
  await expect(likeButton).toBeVisible();

  // Verify the like count has increased
  const likeCount = specificCmt.locator('..').locator('.votes .likeCounts');
  await expect(likeCount).toHaveText('1');

  // Click the like button
  await likeButton.click();

  // Verify the like count has increased
  await expect(likeCount).toHaveText('2'); // Assumes the count starts from 0
});

test('Change thumbs up to thumbs down', async ({ page }) => {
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
    hasText: 'test change of thumhs up to thumbs down functionality',
  });
  await expect(specificCmt).toBeVisible();

  // Locate the like button for the specific comment
  const likeButton = specificCmt.locator('..').locator('.votes .likeIcon');
  await expect(likeButton).toBeVisible();

  // Verify the like count has increased
  const likeCount = specificCmt.locator('..').locator('.votes .likeCounts');
  await expect(likeCount).toHaveText('2');

  // Locate the like button for the specific comment
  const dislikeBtn = specificCmt.locator('..').locator('.votes .dislikeIcon');
  await expect(dislikeBtn).toBeVisible();

  // Verify the like count has increased
  const dislikeCount = specificCmt
    .locator('..')
    .locator('.votes .dislikeCounts');
  // Click the like button
  await dislikeBtn.click();
  await expect(dislikeCount).toHaveText('1');
  // Verify the like count has decreased as the same user changed his like to dislike
  await expect(likeCount).toHaveText('1');
});

test('Change thumbs up to thumbs down for the same comment, logged in as eve', async ({
  page,
}) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').fill('eve@example.com');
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
    hasText: 'test change of thumbs up to thumbs down functionality as eve',
  });
  await expect(specificCmt).toBeVisible();

  // Locate the like button for the specific comment
  const likeButton = specificCmt.locator('..').locator('.votes .likeIcon');
  await expect(likeButton).toBeVisible();

  // Verify the like count has increased
  const likeCount = specificCmt.locator('..').locator('.votes .likeCounts');
  await expect(likeCount).toHaveText('1');

  // Locate the dislike button for the specific comment
  const dislikeBtn = specificCmt.locator('..').locator('.votes .dislikeIcon');
  await expect(dislikeBtn).toBeVisible();

  // Verify the like count has increased
  const dislikeCount = specificCmt
    .locator('..')
    .locator('.votes .dislikeCounts');
  // Click the like button
  await dislikeBtn.click();
  await expect(dislikeCount).toHaveText('2');
  // Verify the like count has decreased as the same user changed his like to dislike
  await expect(likeCount).toHaveText('0');
});

test('test remove vote functionality', async ({ page }) => {
  await page.goto('http://localhost:3002/login.html');
  await page.getByPlaceholder('Username').click();
  await page.getByPlaceholder('Username').fill('bob@example.com');
  await page.getByPlaceholder('Password').click();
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
    hasText: 'test remove vote functionality',
  });
  await expect(specificCmt).toBeVisible();
  // Locate the like button for the specific comment
  const dislikeBtn = specificCmt.locator('..').locator('.votes .dislikeIcon');
  await expect(dislikeBtn).toBeVisible();

  // Verify the like count has increased
  const dislikeCount = specificCmt
    .locator('..')
    .locator('.votes .dislikeCounts');
  await expect(dislikeCount).toHaveText('2');
  // Click the dislike button
  await dislikeBtn.click();
  await expect(dislikeCount).toHaveText('1');
});
