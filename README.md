# Expense Tracker with Dashboard

A full-stack personal finance app. Users register, log in with JWT, record income and expenses by category, filter their history, set a monthly budget with **80% and 100% alerts**, and see a dashboard with a monthly summary and an expense pie chart.

Built as a simple project with a layered Spring Boot backend and a React frontend.

## Screenshots

### Login
![Login page](docs/screenshots/login.png)

### Dashboard (summary, expense pie)
![Dashboard](docs/screenshots/dashboard.png)

### Dashboard (budget usage warning)
![Transactions page](docs/screenshots/dashboard-warning.png)

### Transactions (filters, add / edit / delete)
![Transactions page](docs/screenshots/transaction.png)

### API documentation (Swagger UI)
![Swagger UI](docs/screenshots/swaggerUI.png)

## Features

- **Authentication:** register and login with JWT (stateless), passwords hashed with BCrypt
- **Transactions:** add, edit, delete and list income and expenses
- **Categories:** default categories created on registration, plus create / rename / delete through the API
- **Filters:** by date range, category and type (income or expense)
- **Monthly summary:** total income, total expense, balance and spending per category
- **Budget alerts:** set a monthly budget; the app warns at **80%** and flags **100%** (exceeded)
- **Dashboard:** summary cards, pie chart and a budget progress bar
- **Data isolation:** every user can only see and change their own data
- **API docs:** interactive Swagger UI with a JWT "Authorize" button

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java, Spring Boot 4, Spring Security, JWT (jjwt), Spring Data JPA (Hibernate), Bean Validation, Maven |
| Database | MySQL |
| Frontend | React (Vite), React Router, Axios, Recharts, Tailwind CSS |
| API docs | springdoc-openapi (Swagger UI) |
| Testing | JUnit 5, Mockito, AssertJ, Postman |

## Architecture

The backend follows a layered design:

```
Controller  ->  Service  ->  Repository  ->  MySQL
    |             |
   DTOs      Business rules, ownership checks, transactions
```

- **Controllers** handle HTTP and validation only.
- **Services** contain the business logic and run inside transactions.
- **Repositories** are Spring Data JPA interfaces (derived queries, JPQL aggregates and Specifications for dynamic filters).
- **DTOs** are Java records; entities are never returned from the API.
- A global exception handler returns consistent JSON errors.

### Project structure

```
expense-tracker/
├── src/main/java/com/anash/expense_tracker/
│   ├── config/         # Security, password encoder, OpenAPI
│   ├── controller/     # REST controllers
│   ├── dto/            # Request and response records
│   ├── entity/         # JPA entities
│   ├── exception/      # Custom exceptions and global handler
│   ├── repository/     # Spring Data repositories, Specifications
│   ├── security/       # JWT filter, UserDetailsService
│   ├── service/        # Business logic
│   └── util/
├── src/test/           # Unit tests (JUnit 5, Mockito)
├── frontend/           # React app (Vite)
│   └── src/
│       ├── api/        # Axios instance with token interceptor
│       ├── components/
│       ├── context/    # Auth context
│       ├── pages/
│       └── utils/
└── docs/screenshots/
```

## API Overview

All endpoints except `/api/auth/**` require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account, returns a JWT |
| POST | `/api/auth/login` | Log in, returns a JWT |
| GET | `/api/categories` | List my categories |
| POST | `/api/categories` | Create a category |
| PUT / DELETE | `/api/categories/{id}` | Rename / delete a category |
| GET | `/api/transactions` | List my transactions. Optional filters: `from`, `to`, `categoryId`, `type` |
| GET | `/api/transactions/{id}` | Get one transaction |
| POST | `/api/transactions` | Add a transaction |
| PUT / DELETE | `/api/transactions/{id}` | Update / delete a transaction |
| GET | `/api/summary?month=&year=` | Monthly income, expense, balance and expense by category |
| PUT | `/api/budgets` | Set or update the budget for a month |
| GET | `/api/budgets/status?month=&year=` | Spent, remaining, percentage used and alert level |

Full interactive documentation is available at `http://localhost:8080/swagger-ui.html` when the backend is running.

## Getting Started

### Prerequisites

- JDK 17 or newer
- Node.js (current LTS)
- MySQL 8

### 1. Create the database

```sql
CREATE DATABASE expense_tracker_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Tables are created automatically on first run (Hibernate `ddl-auto=update`).

### 2. Configure environment variables

| Variable | Purpose | Default |
|---|---|---|
| `DB_USERNAME` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | `changeme` |
| `JWT_SECRET` | Signing key for tokens (at least 32 characters) | a development-only value |

Always set a real `JWT_SECRET` outside local development.

### 3. Run the backend

```bash
# Windows PowerShell
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run

# macOS / Linux
DB_PASSWORD=your_mysql_password ./mvnw spring-boot:run
```

The API starts on `http://localhost:8080`.

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` requests to the backend, so no CORS setup is needed in development.

### 5. Run the tests

```bash
# Windows
.\mvnw.cmd test

# macOS / Linux
./mvnw test
```

## Design Decisions

- **BigDecimal for money** (never floating point) with `decimal(12,2)` columns.
- **Ownership checks everywhere:** lookups use `findByIdAndUserId`, so other users' records return 404 and cannot be guessed by ID.
- **DTO mapping inside transactional services,** because lazy associations are used and open-in-view is disabled.
- **N+1 avoidance:** categories are fetched together with transactions (entity graph and fetch join).
- **Dynamic filtering** with JPA Specifications, so only the filters that are provided are applied.
- **Aggregation in the database** (`SUM` and `GROUP BY`) for the summary and budget status.
- **Stateless security:** no sessions; a JWT filter rebuilds the security context on every request.
- **Secrets from environment variables,** not committed to the repository.

## What I Would Add Next

- Refresh tokens and token revocation
- Pagination for long transaction lists
- A categories management screen in the UI
- Integration tests with Testcontainers and a CI pipeline
- Docker Compose for one-command setup
- Deployment (backend, managed MySQL, static frontend hosting)

## Author

**Mohamed Anash A**

- GitHub: [Mohamed Anash A](https://github.com/Mdanash)
- LinkedIn: [Mohamed Anash A](https://www.linkedin.com/in/mohamed-anash)