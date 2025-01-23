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

test.describe('Login', () => {
    for (const user of loginCredentials) {
        test(`${user.role} can login successfully`, async ({
            page,
        }) => {
            await login(page, user.email, 'password123', user.redirectURL);
        });
    };
});