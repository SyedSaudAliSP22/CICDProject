# project-management-board

Starter project for ST0526 CICD

## Getting Started

1. Procure 2 Postgres Database (e.g. from Neon DB), one would be used for development and the other for test environment
2. Create 2 `.env` file named `.env.development` and `.env.test` both with the following content:

   ```
   DATABASE_URL=
   PORT=
   ```

   2.1 `DATABASE_URL`: Paste the connection string for development and test environment into the `.env` files respectively.
   2.2 Set PORT to `3000` for `.env.development` and `3001` for `.env.test`

3. Install dependencies: `npm install`
4. Setup database: `npm run migrate:reset`
5. Start server: `npm start`
6. Run end-2-end test: `npm test`

# Instructions

Open the page, `http://localhost:3000`

1. click the logout button
2. login using:
   - email: alice@example.com
   - password: password123
3. go back to page, `http://localhost:3000`

This is to ensure that:
   - Audit log is able to log the user's ID for each activity
   - CRUD operations of Task management works

Note: the time recorded in audit log, its in YYYY/MM.DD HH:mm:ss:ms format
      then the Z is Zulu time so its just in the UTC timezone.