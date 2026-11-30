# FinTrack – Personal Finance Manager

FinTrack is a full-stack personal finance application for tracking income and expenses, managing monthly budgets, and understanding spending patterns through dashboards and charts. All amounts are in INR (₹).

## 🚀 Live Demo

**Live Application:** [FinTrack](https://fintrack-727k.onrender.com/)

**Backend API:** [FinTrack API](https://fintrack-backend-95ei.onrender.com)

## 🛠️ Tech Stack

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MySQL (TiDB Cloud)
- **Deployment:** Render

## Screenshots

|               Dashboard               |              Dashboard – Monthly Overview              |
| :-----------------------------------: | :----------------------------------------------------: |
| ![Dashboard](docs/screenshots/s1.png) | ![Dashboard Monthly Overview](docs/screenshots/s2.png) |

|               Transactions               |               Add Transaction               |
| :--------------------------------------: | :-----------------------------------------: |
| ![Transactions](docs/screenshots/s3.png) | ![Add Transaction](docs/screenshots/s4.png) |

|               Budgets               |                                                       |
| :---------------------------------: | :---------------------------------------------------: |
| ![Budgets](docs/screenshots/s5.png) | ![Budgets Category Overview](docs/screenshots/s6.png) |

|              Analytics – Yearly              |              Analytics – Monthly              |
| :------------------------------------------: | :-------------------------------------------: |
| ![Yearly Analytics](docs/screenshots/s7.png) | ![Monthly Analytics](docs/screenshots/s8.png) |

## Features

- **Transaction management:** add, edit, delete and view income and expense transactions.
- **Filtering and search:** filter by category, type, month, date range and amount; search by description; sort results.
- **Dashboard:** total income, expenses, balance, monthly trends and recent transactions.
- **Budgets:** set monthly limits for expense categories and track usage (ok, warning, over budget).
- **Analytics:** monthly trends and category-wise spending charts.
- **Validation:** server-side checks on amounts, dates, categories and IDs, including blocking future-dated transactions.
- **Responsive dark UI** for desktop and mobile.

## Tech Stack

| Layer           | Technologies      |
| --------------- | ----------------- |
| Frontend        | React (Vite), CSS |
| Backend         | Node.js, Express  |
| Database        | MySQL             |
| Charts          | Recharts          |
| API testing     | Postman           |
| Version control | Git, GitHub       |

## Database Design

Three tables, linked by foreign keys. The full SQL is in [`database/schema.sql`](database/schema.sql).

**`categories`**: income and expense categories

| Column        | Type                      | Notes                       |
| ------------- | ------------------------- | --------------------------- |
| category_id   | INT                       | Primary key, auto increment |
| category_name | VARCHAR(50)               | Unique together with `type` |
| type          | ENUM('income', 'expense') |                             |
| created_at    | TIMESTAMP                 |                             |

**`transactions`**: every income and expense entry

| Column                 | Type          | Notes                                            |
| ---------------------- | ------------- | ------------------------------------------------ |
| transaction_id         | INT           | Primary key, auto increment                      |
| category_id            | INT           | Foreign key to `categories` (ON DELETE RESTRICT) |
| amount                 | DECIMAL(12,2) | Must be greater than 0                           |
| description            | VARCHAR(255)  | Optional                                         |
| transaction_date       | DATE          |                                                  |
| created_at, updated_at | TIMESTAMP     | `updated_at` refreshes automatically             |

**`budgets`**: monthly spending limit per expense category

| Column        | Type          | Notes                                            |
| ------------- | ------------- | ------------------------------------------------ |
| budget_id     | INT           | Primary key, auto increment                      |
| category_id   | INT           | Foreign key to `categories` (ON DELETE RESTRICT) |
| monthly_limit | DECIMAL(12,2) | Must be greater than 0                           |
| month         | TINYINT       | 1 to 12                                          |
| year          | SMALLINT      |                                                  |

`UNIQUE (category_id, month, year)` allows only one budget per category per month, so "set budget" works as an upsert.

**Design notes**

- Money uses `DECIMAL`, never `FLOAT`, to avoid rounding errors.
- A transaction's type (income or expense) comes from its category, so the two can never disagree.
- Totals, monthly summaries and budget usage are calculated in SQL with `SUM ... GROUP BY`, not in JavaScript.

## API Endpoints

| Method | Endpoint                              | Description                                      |
| ------ | ------------------------------------- | ------------------------------------------------ |
| GET    | `/api/transactions`                   | List all transactions                            |
| POST   | `/api/transactions`                   | Create a transaction                             |
| PUT    | `/api/transactions/:id`               | Update a transaction                             |
| DELETE | `/api/transactions/:id`               | Delete a transaction                             |
| GET    | `/api/categories?type=`               | List categories (optional `income` or `expense`) |
| GET    | `/api/dashboard/summary?month=&year=` | Totals, monthly breakdown, expenses by category  |
| GET    | `/api/budgets?month=&year=`           | Budgets with spent amount and status             |
| PUT    | `/api/budgets`                        | Create or update a budget                        |
| DELETE | `/api/budgets/:id`                    | Delete a budget                                  |

A Postman collection is in the [`postman/`](postman) folder.

## Project Structure

```text
FinTrack/
├── backend/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
├── database/
│   └── schema.sql
├── docs/
│   └── screenshots/
├── postman/
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MySQL Server
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Nandhini987/Fintrack.git
   cd Fintrack
   ```

2. **Create the database**

   ```bash
   mysql -u root -p < database/schema.sql
   ```

   Or open `database/schema.sql` in MySQL Workbench and run it. This creates the database, the three tables and the default categories.

3. **Set up the backend**

   ```bash
   cd backend
   npm install
   ```

   Create `backend/.env`:

   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=fintrack
   DB_PORT=3306
   ```

   Start the server:

   ```bash
   node server.js
   ```

4. **Set up the frontend** (in a new terminal)

   ```bash
   cd frontend
   npm install
   ```

   Create `frontend/.env`:

   ```env
   VITE_API_URL=http://localhost:5000
   ```

   Start the app:

   ```bash
   npm run dev
   ```

5. Open the local URL shown by Vite (usually `http://localhost:5173`).

## Future Improvements

- User authentication and individual finance dashboards
- CSV export of transaction reports
- Recurring transactions
- Deployment for public access

---

_Built as a full-stack project to practise REST API design, relational database modelling, frontend integration and financial data visualisation._
