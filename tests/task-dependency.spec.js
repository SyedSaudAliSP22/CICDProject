const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3001/login.html');

    // Fill in the login form
    const emailInput = page.locator('#email');
    await emailInput.fill('bob@example.com');

    const passwordInput = page.locator('#password');
    await passwordInput.fill('password123');

    // Submit the login form
    const loginButton = page.locator('button[type="submit"]');
    await loginButton.click();
});


test.describe('New Task Dependencies', () => {
    test('Should allow me to add dependencies when creating a new task', async ({ page }) => {
        // Navigate to the task form and fill in the Task Name
        const taskNameInput = page.locator('#taskName');
        // await taskNameInput.fill('Task with Dependencies');
        const taskName = `Task with Dependencies ${Date.now()}`;
        await taskNameInput.fill(taskName);

        // Select Status from the dropdown
        const statusInput = page.locator('#taskStatus');
        await statusInput.selectOption({ label: 'Pending' });

        // Assign to multiple users
        const assigneesInput = page.locator('#assignees');
        await assigneesInput.selectOption([{ index: 0 }, { index: 1 }]); // Assign Alice and Bob

        // Add dependencies
        const dependenciesInput = page.locator('#dependencies');
        await dependenciesInput.selectOption([{ label: 'Seed 1' }]); // Add a dependency

        await page.getByRole('button', { name: 'Add Task' }).click();

        // Validate the new task with its dependency
        const rows = page.locator('#tasksTableBody').getByRole('row');
        const newTask = rows.filter({ hasText: 'Task with Dependencies' }).first();
        await expect(newTask).toContainText('Seed 1');

        // logout
        await page.getByRole('button', { name: 'Logout' }).click();
    });
});

test.describe('Check Task dependency', () => {
    test('Should display dependencies for existing tasks', async ({ page }) => {
        const rows = page.locator('#tasksTableBody').getByRole('row');


        const newTask = rows.filter({ hasText: 'Task with Dependencies' });
        await expect(newTask).toContainText('Seed 1'); // 'Task with Dependencies' depends on Seed 1

        // logout
        await page.getByRole('button', { name: 'Logout' }).click();
    });
});

test.describe('Update Task dependency', () => {
    test('Should allow me to update dependencies for a task', async ({ page }) => {
        const rows = page.locator('#tasksTableBody').getByRole('row');
        const taskToUpdate = rows.filter({ hasText: 'Task with Dependencies' });

        // Check the presence of the update button
        const updateDependencyButton = taskToUpdate.locator('.update-dependency-button');

        // Click the update button
        await updateDependencyButton.click();

        // Wait for the modal to appear
        const modal = page.locator('#updateDependencyModal');
        await expect(modal).toBeVisible();

        // Select new dependencies from the dropdown
        const dependencyInput = modal.locator('#newDependsOnTaskId');
        await dependencyInput.selectOption({ label: 'Seed 2' });

        // Submit the update
        const updateButton = modal.getByRole('button', { name: 'Update' });
        await updateButton.click();

        // Wait for the modal to disappear
        await expect(modal).toBeHidden();

        // Validate that the updated dependencies are displayed in the task row
        await expect(taskToUpdate).toContainText('Seed 2');

        // logout
        await page.getByRole('button', { name: 'Logout' }).click();
    });

});

test.describe('State Management Task dependency', () => {
    test('Should prevent task completion if dependencies are incomplete', async ({ page }) => {
        // Pre-existing task with dependency setup
        const rows = page.locator('#tasksTableBody').getByRole('row');
        const taskRow = rows.filter({ hasText: 'Task with Dependencies' });
        await expect(taskRow).toBeVisible(); // Ensure row is visible

        // Open the modal by clicking the "update-button" in the correct task row
        await taskRow.locator('.update-button').click();

        // Wait for the modal to appear (ensure modal content is visible)
        const modal = page.locator('#updateTaskModal');
        await expect(modal).toBeVisible();

        // Interact with form inputs in the modal
        const statusInput = page.locator('#newStatuses');
        await statusInput.selectOption({ label: 'Completed' });

        const taskNameInput = page.locator('#newTaskName');
        await taskNameInput.fill('Task with Dependencies');

        const AssigneesInput = page.locator('#newAssignees');
        await AssigneesInput.selectOption({ label: 'Peggy' });

        // Listen for the alert dialog and validate its message
        const alertPromise = page.waitForEvent('dialog');
        await modal.locator('button[type="submit"]').click(); // Trigger form submission
        const alertDialog = await alertPromise;

        // Validate the alert dialog message
        expect(alertDialog.message()).toBe('Cannot complete this task as dependencies are incomplete.');

        // Accept the alert dialog
        await alertDialog.accept();

        // logout
        await page.getByRole('button', { name: 'Logout' }).click();
    });
});

test.describe('Delete Task dependency', () => {
    test('Should allow me to remove dependencies from a task', async ({ page }) => {
        const rows = page.locator('#tasksTableBody').getByRole('row');
        const taskWithDependencies = rows.filter({ hasText: 'Task with Dependencies' });

        await taskWithDependencies.locator('.delete-dependency-button').click();

        // Validate dependency removal
        await expect(taskWithDependencies).not.toContainText('Depends On');

        // logout
        await page.getByRole('button', { name: 'Logout' }).click();
    });
});
