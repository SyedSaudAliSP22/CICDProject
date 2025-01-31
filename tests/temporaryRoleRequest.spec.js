const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3001';

const loginCredentials = [
    { email: 'alice@example.com', role: 'Admin', redirectURL: `${BASE_URL}/admin/index.html` },
    { email: 'bob@example.com', role: 'User', redirectURL: `${BASE_URL}/index.html` },
];

async function login(page, email, password, expectedURL) {
    await page.goto(`${BASE_URL}/login.html`);

    const emailInput = page.getByPlaceholder('Email');
    await emailInput.fill(email);

    const passwordInput = page.getByPlaceholder('Password');
    await passwordInput.fill(password);

    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(expectedURL);
};

async function handleDialog(page) {
    page.once('dialog', dialog => {
        console.log(`Dialog message: ${dialog.message()}`);
        dialog.dismiss().catch(() => { });
    });
}

test('Create and Update Roles, then Submit Temporary Role Requests', async ({ page }) => {
    // Log in as Alice
    await login(page, loginCredentials[0].email, 'password123', loginCredentials[0].redirectURL);

    // Create a new role
    await page.getByLabel('Select Action:').selectOption('create');
    await page.getByLabel('New Role Name:').click();
    await page.getByLabel('New Role Name:').fill('Project Manager');
    await page.getByLabel('Permissions:').selectOption('1');
    await page.getByLabel('Permissions:').selectOption(['1', '2']);
    await page.getByLabel('Permissions:').selectOption(['1', '2', '3']);
    await page.getByLabel('Permissions:').selectOption(['1', '2', '3', '4']);
    await page.getByLabel('Permissions:').selectOption(['1', '2', '3', '4', '5']);

    await handleDialog(page); // Handle dialog
    await page.getByRole('button', { name: 'Save Role' }).click();

    // Update existing role
    await page.getByLabel('Select Action:').selectOption('update');
    await page.getByLabel('Select Existing Role:').selectOption('2');
    await page.getByLabel('Permissions:').selectOption('1');
    await handleDialog(page); // Handle dialog
    await page.getByRole('button', { name: 'Save Role' }).click();

    // Log out
    await page.getByRole('button', { name: 'Logout' }).click();
});

test('Submit Temporary Role Requests for Bob and Alice', async ({ page }) => {
    // Log in as Bob
    await login(page, loginCredentials[1].email, 'password123', loginCredentials[1].redirectURL);

    // Submit temporary role request
    await page.getByRole('link', { name: 'Temporary Role Request' }).click();
    await page.getByLabel('Select Existing Role:').selectOption('3');
    await page.getByLabel('Reason:').click();
    await page.getByLabel('Reason:').fill('I want to add new tasks.');
    await handleDialog(page); // Handle dialog
    await page.getByRole('button', { name: 'Submit Request' }).click();

    // Submit another request
    await page.goto('http://localhost:3000/temporaryRoleRequest.html');
    await page.getByLabel('Select Existing Role:').selectOption('1');
    await page.getByLabel('Reason:').click();
    await page.getByLabel('Reason:').fill('I want to manage users.');
    await handleDialog(page); // Handle dialog
    await page.getByRole('button', { name: 'Submit Request' }).click();

    // Log out
    await page.getByRole('button', { name: 'Logout' }).click();
});

test('Approve Temporary Role Requests and Logout as Alice', async ({ page }) => {
    // Log in as Alice
    await login(page, loginCredentials[0].email, 'password123', loginCredentials[0].redirectURL);

    // Approve temporary role request
    await page.getByRole('link', { name: 'Temporary Role Request' }).click();
    await handleDialog(page); // Handle dialog
    await page.getByRole('button', { name: 'Approve' }).first().click();
    await handleDialog(page); // Handle dialog

    // Log out
    await page.goto('http://localhost:3000/admin/TemporaryRoleRequest/temporaryRoleRequest.html');
    await page.getByRole('button', { name: 'Logout' }).click();
});
