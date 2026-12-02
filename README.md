<!-- # Sweety – Blood Glucose Tracker

A full-stack web application for logging daily blood glucose readings and reviewing Daily, Month-to-Date, and Previous-Month summary reports.

## Features
- **Authentication:** User registration (Full Name, Email, Phone, Date of Birth, Gender, Password & Confirm Password) and login using `bcrypt` password hashing and JWT authentication.
- **User Isolation:** Authenticated users can only view, create, edit, and delete their own readings.
- **Readings Management:**
  - Allowed slots: `Morning`, `After breakfast`, `After lunch`, `After dinner`.
  - For today's date, available slots unlock by time of day (`Morning`: 12 AM+, `After breakfast`: 8 AM+, `After lunch`: 12 PM+, `After dinner`: 7 PM+). Past dates allow all 4 slots.
  - Whole-number values between `40` and `600` mg/dL.
  - Maximum 4 readings per day and at most 1 reading per slot per date per user.
  - No future dates allowed.
- **Reports:** Daily (with date picker), Month-to-Date, and Previous-Month summaries showing **Highest**, **Lowest**, **Average** (rounded to 1 decimal), and **Count**, plus clear empty states.

## Tech Stack
- **Frontend:** React, Vite, React Router, plain CSS
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (`pg`)
- **Security:** `bcrypt` + `jsonwebtoken`

## Folder Structure
```text
sweety-glucose-tracker/
├── backend/
│   ├── db/
│   │   ├── schema.sql
│   │   └── migrations/001_add_user_profile_fields.sql
│   └── src/
│       ├── config/        # PostgreSQL pool & connection test
│       ├── controllers/   # Auth, readings, and reports handlers
│       ├── middleware/    # JWT authentication middleware
│       ├── routes/        # Express route definitions
│       └── utils/         # Input validation & shared SQL helpers
└── frontend/
    └── src/
        ├── api/           # Fetch wrapper with JWT attachment
        ├── components/    # Navbar, ProtectedRoute, ReadingForm, ReadingList
        ├── context/       # AuthContext
        ├── pages/         # Login, Register, Dashboard, Reports
        └── utils/         # Slot rules, date formatting, form validation
```

## Setup & Running Locally

### 1. Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL running locally

### 2. Database Setup
Create the database in `psql` (or pgAdmin):
```sql
CREATE DATABASE sweety_db;
```

Run the schema (and migration if upgrading an earlier database):
```bash
psql -U postgres -d sweety_db -f backend/db/schema.sql
```

### 3. Environment Variables
Create local `.env` files from the examples:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `backend/.env` with your PostgreSQL `DATABASE_URL` and a strong random `JWT_SECRET`.

### 4. Backend
```bash
cd backend
npm install
npm run db:test
npm start
```
API runs at `http://localhost:5000` (health check: `GET /api/health`).

### 5. Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs at `http://localhost:5173`.

## API Endpoints
- `GET /api/health` — Health check
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Log in user
- `GET /api/auth/me` — Current user *(JWT required)*
- `GET /api/readings` — List user readings (optional `?date=YYYY-MM-DD`) *(JWT required)*
- `POST /api/readings` — Add reading *(JWT required)*
- `PUT /api/readings/:id` — Edit reading *(JWT required)*
- `DELETE /api/readings/:id` — Delete reading *(JWT required)*
- `GET /api/reports/daily?date=YYYY-MM-DD` — Daily summary *(JWT required)*
- `GET /api/reports/month-to-date` — Month-to-date summary *(JWT required)*
- `GET /api/reports/previous-month` — Previous-month summary *(JWT required)* -->



# 🩸 Sweety – Blood Glucose Tracker

A full-stack web application that helps users securely record, manage, and monitor their daily blood glucose readings. Sweety provides a simple dashboard, reading management, and analytical reports to help users review their glucose history.

---

## 📌 1. Project Overview

**Sweety – Blood Glucose Tracker** is developed using React, Node.js, Express, and PostgreSQL.

The application allows users to:
- 👤 Create an account and securely log in.
- 📝 Record daily blood glucose readings.
- ✏️ View, edit, and delete their readings.
- 📅 Filter readings by date.
- 📊 Monitor daily and monthly glucose statistics.
- 🔐 Access personalized information through authenticated accounts.

Each user's glucose readings are private and accessible only to the authenticated user who created them.

## ✨ 2. Key Features

### 🔐 User Authentication
- User registration with Full Name, Email, Phone, Date of Birth, Gender, Password, and Confirm Password.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- Authenticated user profile retrieval and management.

### 🩸 Glucose Reading Management
- ➕ Add new glucose readings.
- 📋 View previously recorded readings.
- ✏️ Edit existing readings.
- 🗑️ Delete readings with confirmation.
- 📅 Filter readings by date.
- Display readings in an organized list.

### ⏰ Reading Categories

The application supports four reading slots:

| Reading Slot | Availability |
|---|---|
| 🌅 Morning | 12:00 AM onwards |
| 🍳 After breakfast | 8:00 AM onwards |
| 🍱 After lunch | 12:00 PM onwards |
| 🌙 After dinner | 7:00 PM onwards |

For the current date, slots become available according to their configured unlock times. For past dates, all four slots are available.

### ✅ Reading Validation Rules

- Glucose values must be whole numbers.
- Minimum allowed value: **40 mg/dL**.
- Maximum allowed value: **600 mg/dL**.
- 🚫 Future dates are not allowed.
- Maximum four readings per user per day.
- Only one reading is allowed per slot per date for each user.
- Invalid or duplicate entries are rejected.

### 📊 Reports and Analytics

Sweety provides three report categories:

1. **📅 Daily Report**
   - Select a date to view its glucose statistics.
   - Displays highest, lowest, average, and total reading count.

2. **📈 Month-to-Date Report**
   - Displays statistics from the beginning of the current month through the selected report date, where applicable.

3. **🗓️ Previous Month Report**
   - Displays statistics for the complete previous calendar month.

Each report includes:
- 🔺 Highest glucose reading.
- 🔻 Lowest glucose reading.
- 📉 Average glucose reading, rounded to one decimal place.
- 🔢 Total number of readings.
- Appropriate empty states when no readings are available.

### 👤 User Profile
- View registered profile information.
- Edit supported profile details.
- Retain updated information after refreshing the application.

## 🛠️ 3. Technology Stack

| Layer | Technologies |
|---|---|
| 🎨 Frontend | React, JavaScript, Vite |
| 🧭 Routing | React Router |
| 💅 Styling | CSS |
| ⚙️ Backend | Node.js, Express.js |
| 🗄️ Database | PostgreSQL |
| 🔌 Database Integration | node-postgres (`pg`) |
| 🔑 Authentication | JSON Web Token (JWT) |
| 🔒 Password Security | bcrypt |
| 🌐 API Communication | REST APIs |

## 🏗️ 4. Application Architecture

The application follows a frontend-backend-database architecture.

```text
                 👤 USER
                    |
                    v
           🎨 REACT FRONTEND
              (React + Vite)
                    |
                    | REST API Requests
                    | JWT Authentication
                    v
           ⚙️ NODE.JS BACKEND
                (Express)
                    |
          ---------------------
          |         |         |
          v         v         v
        🔐 Auth   🩸 Readings  📊 Reports
        Routes     Routes     Routes
          |         |         |
          ---------------------
                    |
                    v
             🗄️ POSTGRESQL
                DATABASE
```

### Architecture Description

- **Frontend:** Provides the user interface, forms, navigation, validation, and report displays.
- **Backend:** Handles authentication, business logic, validation, and REST API requests.
- **Database:** Stores user profiles and glucose readings.
- **Authentication:** JWT tokens are used to authenticate protected API requests.
- **Data Isolation:** Backend authorization ensures that users can access only their own reading records.

## 📂 5. Project Folder Structure

```text
sweety-glucose-tracker/
│
├── backend/
│   ├── db/
│   │   ├── schema.sql
│   │   └── migrations/
│   │       └── 001_add_user_profile_fields.sql
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

*Note: The folder structure above describes the main application organization. Refer to the repository for the complete file list.*

## 💻 6. Prerequisites

Install the following software before running the application:

- 🟢 Node.js and npm.
- 🐘 PostgreSQL.
- 🌿 Git.
- A code editor or IDE.
- A modern web browser.

Check the installed versions:

```powershell
node --version
npm --version
psql --version
```

## 🚀 7. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd sweety-glucose-tracker
```

### Step 2: Create the PostgreSQL Database

Open PostgreSQL or pgAdmin and create a database named:

```sql
CREATE DATABASE sweety_db;
```

### Step 3: Initialize the Database Schema

From the project root, execute:

```bash
psql -U postgres -d sweety_db -f backend/db/schema.sql
```

This creates the database tables and constraints defined in the schema.

**For an existing database:** If the database was created before the additional user profile fields were introduced, execute the migration:

```bash
psql -U postgres -d sweety_db -f backend/db/migrations/001_add_user_profile_fields.sql
```

The migration uses conditional column creation to avoid adding existing columns again.

### Step 4: Configure Environment Variables

Create local environment files using the supplied examples.

In PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Update the local environment files according to the variable names and instructions in the respective `.env.example` files.

The backend requires the database connection configuration and a strong JWT secret.

**🔒 Important security practices:**
- Never commit `.env` files.
- Never expose database passwords or JWT secrets.
- Keep `.env.example` files free of real credentials.

### Step 5: Install Backend Dependencies

```powershell
cd backend
npm install
```

Test the database connection:

```powershell
npm run db:test
```

Start the backend:

```powershell
npm start
```

The backend runs at:

```text
http://localhost:5000
```

Health check endpoint:

```text
GET http://localhost:5000/api/health
```

### Step 6: Install Frontend Dependencies

Open another terminal:

```powershell
cd frontend
npm install
```

Start the frontend:

```powershell
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

Open the URL in your browser to access Sweety.

## 🌐 8. REST API Documentation

The backend exposes REST APIs for authentication, glucose reading management, and reporting.

### 🔐 Authentication APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Authenticate a user | No |
| GET | `/api/auth/me` | Retrieve authenticated user details | Yes |

### 🩸 Glucose Reading APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/readings` | Retrieve user readings | Yes |
| POST | `/api/readings` | Create a glucose reading | Yes |
| PUT | `/api/readings/:id` | Update a glucose reading | Yes |
| DELETE | `/api/readings/:id` | Delete a glucose reading | Yes |

Optional date filtering:

```text
GET /api/readings?date=YYYY-MM-DD
```

### 📊 Reports APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily glucose report | Yes |
| GET | `/api/reports/month-to-date` | Month-to-date report | Yes |
| GET | `/api/reports/previous-month` | Previous-month report | Yes |

### ❤️ Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |

Protected endpoints require a valid JWT access token in the authorization header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🗄️ 9. Database Design

The application uses PostgreSQL for persistent data storage.

### Main Database Tables

**👤 users**

Stores registered user information, including:
- User ID.
- Full name.
- Email address.
- Phone number.
- Date of birth.
- Gender.
- Hashed password.
- Account timestamps, where defined in the schema.

**🩸 glucose_readings**

Stores user glucose readings, including:
- Reading ID.
- User ID.
- Reading date.
- Reading slot.
- Glucose value in mg/dL.
- Timestamps, where defined in the schema.

### Database Constraints

The database schema includes integrity rules such as:
- Unique email addresses.
- Foreign key relationship between users and readings.
- Valid glucose value constraints.
- Prevention of duplicate user/date/slot combinations.
- Indexing to support reading retrieval.

Deleting a user is configured to cascade to their associated reading records, as defined by the database schema.

## 🔐 10. Authentication and Data Security

Security is an important part of Sweety.

- Passwords are hashed using bcrypt before being stored.
- JWT is used for authenticated API access.
- Protected routes prevent unauthorized access.
- Backend middleware verifies authentication tokens.
- Reading operations are scoped to the authenticated user.
- Database constraints help prevent invalid and duplicate records.
- Environment variables are used for sensitive configuration.

**User Data Isolation:** A user cannot access another user's readings through the normal authenticated API operations.

## 📈 11. Reports and Calculation Logic

Sweety calculates glucose statistics using stored reading records.

| Metric | Description |
|---|---|
| 🔺 Highest | Maximum glucose value in the report period |
| 🔻 Lowest | Minimum glucose value in the report period |
| 📊 Average | Sum of glucose readings divided by reading count |
| 🔢 Count | Total number of readings in the report period |

Average values are rounded to one decimal place.

When no readings exist for the selected period, the application displays an appropriate empty state rather than misleading statistics.

## 🧪 12. Manual Testing Checklist

The following checklist can be used to verify the application's main requirements.

### 🔐 Authentication
- [ ] Register a new user.
- [ ] Log in with valid credentials.
- [ ] Reject incorrect login credentials.
- [ ] Reject duplicate email registration.
- [ ] Validate required registration fields.
- [ ] Verify logout.
- [ ] Verify protected routes.

### 🩸 Reading Management
- [ ] Add a glucose reading.
- [ ] View saved readings.
- [ ] Edit an existing reading.
- [ ] Delete a reading.
- [ ] Filter readings by date.
- [ ] Prevent duplicate readings for the same slot and date.
- [ ] Reject values below 40 mg/dL.
- [ ] Reject values above 600 mg/dL.
- [ ] Reject decimal values.
- [ ] Reject future dates.
- [ ] Verify the maximum four readings per day.
- [ ] Verify time-based slot availability.

### 📊 Reports
- [ ] Verify the Daily Report.
- [ ] Verify the Month-to-Date Report.
- [ ] Verify the Previous Month Report.
- [ ] Verify highest and lowest values.
- [ ] Verify average calculation.
- [ ] Verify reading count.
- [ ] Verify empty states.

### 🔒 Security and Persistence
- [ ] Verify user-specific reading access.
- [ ] Verify that one user cannot access another user's readings.
- [ ] Verify data persistence after refreshing.
- [ ] Verify data persistence after logout and login.

### ⚙️ Build and Dependencies
- [ ] Verify backend database connectivity.
- [ ] Verify backend dependencies.
- [ ] Verify frontend production build.

*This is a manual verification checklist. Mark each item only after testing it successfully.*

## 🖼️ 13. Application Screenshots

Add actual screenshots of the running application to this section before final submission.

Recommended screenshots:

1. Registration Page
2. Login Page
3. Dashboard
4. Add Glucose Reading Form
5. Reading History
6. Edit Reading
7. Daily Report
8. Month-to-Date Report
9. Previous Month Report
10. User Profile

Example repository organization:

```text
screenshots/
├── register.png
├── login.png
├── dashboard.png
├── add-reading.png
├── reading-history.png
├── daily-report.png
├── monthly-report.png
└── profile.png
```

After adding these images, embed them using Markdown. For example:

```markdown
![Sweety Dashboard](screenshots/dashboard.png)
```

## 🔮 14. Future Enhancements

Potential improvements for future versions include:

- 📉 Interactive glucose trend charts.
- 📄 Exportable PDF reports.
- 🔎 Additional report filters.
- 📱 Improved mobile responsiveness.
- 🧪 Automated backend and frontend tests.
- ☁️ Deployment to a cloud hosting platform.
- ♿ Enhanced accessibility.

These are potential future enhancements and should not be considered implemented features unless added to the application.

## 📌 15. Project Status

| Detail | Information |
|---|---|
| Project | Sweety – Blood Glucose Tracker |
| Type | Full-Stack Web Application |
| Frontend | React + Vite |
| Backend | Node.js + Express.js |
| Database | PostgreSQL |
| Purpose | Secure glucose reading management and reporting |
| Development Status | Core application features implemented |

Refer to the manual testing checklist and the latest repository version for verification status.

## 👨‍💻 16. Author and Repository

**Project Name:** Sweety – Blood Glucose Tracker

**GitHub Repository:** [Sweety – Blood Glucose Tracker](https://github.com/kalyanramps/Sweety-Blood-Glucose-Tracker)

**Developed as:** Kenpath Junior Full Stack Developer – JavaScript & AI Assignment

---

⭐ Thank you for reviewing Sweety – Blood Glucose Tracker!

**Built with ❤️ using React, Node.js, Express, and PostgreSQL.**


## Phase 3 additions

### Reading pagination

The authenticated `GET /api/readings` endpoint supports optional pagination query parameters:

- `page`: 1-based page number (default: `1`)
- `limit`: page size from `1` to `100` (default: `20`)
- `date`: optional `YYYY-MM-DD` filter; pagination is applied after this filter

Example: `GET /api/readings?page=1&limit=20`

The response keeps the existing `readings` array and adds a `pagination` object containing `page`, `limit`, `total`, and `totalPages`. Existing clients that only read `readings` remain compatible.

### Monthly glucose trend

The Month-to-Date report includes a daily-average line chart. The optional `date` query parameter sets the report's end date, and the report begins on the first day of that same month. If omitted, the end date defaults to today.

Example: `GET /api/reports/month-to-date?date=2026-12-03`

## Phase 4: Docker Compose and frontend tests

### Run the full application with Docker

Prerequisites: Docker Desktop (or Docker Engine) with the Compose plugin.

1. From the project root, optionally create a root `.env` file with `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, and a strong `JWT_SECRET`.
2. Build and start all services:

```bash
docker compose up --build
```

3. Open the frontend at `http://localhost:5173`. The backend health endpoint is `http://localhost:5000/api/health`.
4. Stop services with `Ctrl+C`, then run `docker compose down`. To also delete the local database volume, use `docker compose down -v` (this permanently deletes its data).

The PostgreSQL schema is initialized automatically on the first database-volume creation. If you change `backend/db/schema.sql` after the volume already exists, apply the schema/migrations manually or recreate the volume for a disposable development database.

**Important:** The default Compose credentials are for local development only. Set a strong `JWT_SECRET` and database password before sharing or deploying the application. Do not commit `.env` files.

### Run frontend tests

```bash
cd frontend
npm install
npm test
```

Run tests in watch mode during development:

```bash
npm run test:watch
```

The Vitest + React Testing Library suite currently checks login form rendering and invalid-email validation, plus glucose-reading form rendering and rejection of an out-of-range value. These are component-level tests; they do not replace end-to-end testing against a live backend/database.
