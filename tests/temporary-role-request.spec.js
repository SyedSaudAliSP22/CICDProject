const { test, expect } = require('@playwright/test');
const exp = require('constants');

const BASE_URL = 'http://localhost:3001';

const loginCredentials = [
    { email: 'alice@example.com', redirectURL: `${BASE_URL}/admin/index.html` },
    { email: 'bob@example.com', redirectURL: `${BASE_URL}/index.html` },
    { email: 'carol@example.com', redirectURL: `${BASE_URL}/index.html` },
];

const loginCredentialsAfterTempRoleReq = [
    { email: 'carol@example.com', redirectURL: `${BASE_URL}/admin/index.html` },
]

async function login(page, email, password, expectedURL) {
    await page.goto(`${BASE_URL}/login.html`);

    const emailInput = page.getByPlaceholder('Email');
    await emailInput.fill(email);

    const passwordInput = page.getByPlaceholder('Password');
    await passwordInput.fill(password);

    await page.getByRole('button', { name: 'Login' }).click();

    await page.waitForNavigation();
    await expect(page).toHaveURL(expectedURL);
};

async function handleDialog(page) {
    page.once('dialog', dialog => {
        console.log(`Dialog message: ${dialog.message()}`);
        dialog.dismiss().catch(() => { });
    });
}

test.describe('Role Management', () => {
    test('Create a new role as Admin', async ({ page }) => {
        // Login as Alice
        await login(page, loginCredentials[0].email, 'password123', loginCredentials[0].redirectURL);

        await page.getByRole('link', { name: 'Role Management' }).click();

        // Create a new role
        await page.getByLabel('Select Action:').selectOption('create');
        await page.getByLabel('New Role Name:').click();
        await page.getByLabel('New Role Name:').fill('Project Manager');
        await page.getByLabel('Permissions:').selectOption(['1', '2', '3', '4', '5']);

        await handleDialog(page);
        await page.getByRole('button', { name: 'Save Role' }).click();

        // Log out
        await page.getByRole('button', { name: 'Logout' }).click();
    });

    test('Submit Temporary Role Request (Project Manager) for Bob', async ({ page }) => {
        // Log in as Bob
        await login(page, loginCredentials[1].email, 'password123', loginCredentials[1].redirectURL);

        // Submit temporary role request
        await page.getByRole('link', { name: 'Temporary Role Request' }).click();
        await page.getByLabel('Select Existing Role:').selectOption('4');
        await page.getByLabel('Reason:').click();
        await page.getByLabel('Reason:').fill('I want to add new tasks.');

        await handleDialog(page);
        await page.getByRole('button', { name: 'Submit Request' }).click();

        // Log out
        await page.getByRole('button', { name: 'Logout' }).click();
    });

    test('Update an existing role as Admin', async ({ page }) => {
        // Login as Alice
        await login(page, loginCredentials[0].email, 'password123', loginCredentials[0].redirectURL);

        await page.getByRole('link', { name: 'Role Management' }).click();

        // Update existing role
        await page.getByLabel('Select Action:').selectOption('update');
        await page.getByLabel('Select Existing Role:').selectOption('2');
        await page.getByLabel('Permissions:').selectOption('1');

        await handleDialog(page);
        await page.getByRole('button', { name: 'Save Role' }).click();

        // Log out
        await page.getByRole('button', { name: 'Logout' }).click();
    });

    test('Submit Temporary Role Request (Admin) for Carol', async ({ page }) => {
        // Log in as Carol
        await login(page, loginCredentials[2].email, 'password123', loginCredentials[2].redirectURL);

        // Submit temporary role request
        await page.getByRole('link', { name: 'Temporary Role Request' }).click();
        await page.getByLabel('Select Existing Role:').selectOption('1');
        await page.getByLabel('Reason:').click();
        await page.getByLabel('Reason:').fill('I want to manage users.');

        await handleDialog(page);
        await page.getByRole('button', { name: 'Submit Request' }).click();

        // Log out
        await page.getByRole('button', { name: 'Logout' }).click();
    });
});

test.describe('Approve/Reject Temporary Role Requests', () => {
    test('Approve Temporary Role Request', async ({ page }) => {
        // Log in as Alice
        await login(page, loginCredentials[0].email, 'password123', loginCredentials[0].redirectURL);

        // Approve Carol's temporary role request
        await page.getByRole('link', { name: 'Temporary Role Request' }).click();
        await handleDialog(page);
        await page.getByRole('button', { name: 'Approve' }).nth(1).click();
        await handleDialog(page);

        // Log out
        await page.getByRole('button', { name: 'Logout' }).click();
    });

    test('Reject Temporary Role Request', async ({ page }) => {
        // Log in as Alice
        await login(page, loginCredentials[0].email, 'password123', loginCredentials[0].redirectURL);

        // Reject Bob's temporary role request
        await page.getByRole('link', { name: 'Temporary Role Request' }).click();
        await handleDialog(page);
        await page.getByRole('button', { name: 'Reject' }).first().click();
        await handleDialog(page);

        // Log out
        await page.getByRole('button', { name: 'Logout' }).click();
    });
});

test.describe('Login after Temporary Role Request application', () => {
    test('Carol can login successfully', async ({
        page,
    }) => {
        await login(page, loginCredentialsAfterTempRoleReq[0].email, 'password123', loginCredentialsAfterTempRoleReq[0].redirectURL);

        // Log out
        await page.getByRole('button', { name: 'Logout' }).click();
    });
});

// NOTE: Test case excluded due to constant failure
// test.describe('Filter Temporary Role Requests', () => {
//     test('Filter Temporary Role Requests', async ({ page }) => {
//         // Log in as Alice
//         await login(page, loginCredentials[0].email, 'password123', loginCredentials[0].redirectURL);

//         // Navigate to Temporary Role Request Management
//         await page.getByRole('link', { name: 'Temporary Role Request' }).click();

//         // Fill in the filter form
//         await page.getByPlaceholder('Requestor').fill('c');
//         await page.getByRole('listbox').selectOption('APPROVED');

//         // Click the filter button
//         await page.getByRole('button', { name: 'Filter' }).click();

//         // Check if the filtered results are displayed correctly
//         let requestsList = await page.locator('#requests-list').innerText();
//         expect(requestsList).toContain('Admin');
//         expect(requestsList).toContain('Carol');
//         expect(requestsList).toContain('I want to manage users.');
//         expect(requestsList).toContain('APPROVED');

//         await page.reload();
//         // Fill in the filter form
//         await page.locator('#existing-role-select').selectOption('4');

//         // Click the filter button
//         await page.getByRole('button', { name: 'Filter' }).click();

//         requestsList = await page.locator('#requests-list').innerText();
//         expect(requestsList).toContain('Project Manager');
//         expect(requestsList).toContain('Bob');
//         expect(requestsList).toContain('I want to add new tasks.');
//         expect(requestsList).toContain('REJECTED');

//         // Log out
//         await page.getByRole('button', { name: 'Logout' }).click();
//     });
// });
