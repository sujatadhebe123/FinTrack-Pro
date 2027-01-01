# FinTrack Pro — MERN Personal Finance Manager

FinTrack is a personal finance application built with React, Express, MongoDB and JWT authentication. This upgrade keeps the existing `credit` / `debit` transaction model compatible while adding subcategories and planning features.

## Included features

- Register, login, persistent JWT session, profile name and password update
- Dashboard with balance, income, expense, recent activity and six-month cash-flow bars
- Add, edit, delete, search and filter transactions
- Income and expense subcategories, dates, notes and payment methods
- Reports with monthly cash flow, category spending, savings-rate insights and CSV export
- Budget planner with category/month limits and 80% / 100% warning notifications
- Savings goals with contributions and progress
- Recurring transaction templates (weekly/monthly/yearly), pause/resume and explicit due-item processing
- Notifications for budget thresholds and upcoming recurring items
- Built-in Money Assistant with rule-based answers from your saved transaction data (no external AI API required)
- Light/dark theme stored in browser preferences
- Responsive desktop and mobile layout

## Requirements

- Node.js 20 or 22 LTS recommended
- MongoDB Atlas or a local MongoDB instance
- npm

## Setup

1. Extract the project.
2. In `backend`, copy `.env.example` to `.env` and set your own `MONGO_URI` and a random `JWT_SECRET` (at least 32 characters). Do not share or commit `.env`.
3. Install and run the backend:

   ```bash
   cd backend
   npm install
   npm start
   ```

4. Open a second terminal and install/run the frontend:

   ```bash
   cd frontend
   npm install
   npm start
   ```

5. Open http://localhost:3000. The backend health check is http://localhost:5000/api/health.

The frontend defaults to `http://localhost:5000`. For a different backend URL, create `frontend/.env` with `REACT_APP_API_URL=https://your-api-host` and restart the frontend.

For a deployed frontend, set `CLIENT_ORIGIN` in the backend `.env` to the exact frontend origin. Multiple origins can be comma-separated.

## Existing data compatibility

- Existing transaction `category` values (`credit` / `debit`, including legacy capitalized values) are retained.
- New `subcategory`, `paymentMethod` and `notes` fields are optional/defaulted, so old transaction documents remain readable.
- Existing user documents and password hashes are preserved.
- New Budget, SavingsGoal and RecurringTransaction collections are created automatically when first used.
- After changing `JWT_SECRET`, existing sessions expire and users must log in again. This does not delete user or transaction records.

## API overview

All routes below except register/login require `Authorization: Bearer <token>`.

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `PUT /api/auth/profile`, `PUT /api/auth/password`
- `GET /api/expenses`, `POST /api/expenses`, `PUT /api/expenses/:id`, `DELETE /api/expenses/:id`, `GET /api/expenses/summary`
- `GET /api/budgets`, `POST /api/budgets`, `DELETE /api/budgets/:id`
- `GET /api/goals`, `POST /api/goals`, `PUT /api/goals/:id`, `DELETE /api/goals/:id`
- `GET /api/recurring`, `POST /api/recurring`, `PATCH /api/recurring/:id`, `DELETE /api/recurring/:id`, `POST /api/recurring/process-due`
- `GET /api/notifications`, `GET /api/reports/overview`

Recurring items are not silently posted in the background. The user explicitly presses **Process due items**. The server uses an occurrence key and a unique index to prevent duplicate entries on repeated processing.

## Exporting PDF

Reports has a **Save PDF** action that opens the browser print dialog. Choose **Save as PDF** as the destination. Transactions and Reports also support CSV export.

## Security notes

- Never commit `.env`, database credentials or API keys.
- JWT signing has no hardcoded fallback secret.
- Protected database operations are scoped to the authenticated user.
- Validate production deployment origins using `CLIENT_ORIGIN`.
