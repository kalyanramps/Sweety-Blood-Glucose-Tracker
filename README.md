# 🩸 Sweety – Blood Glucose Tracker

A full-stack web application for securely recording, managing, and monitoring daily blood glucose readings. Sweety provides user authentication, glucose reading management, time-based reading validation, reports, pagination, and monthly glucose trend visualization.

## 1. Project Overview

**Sweety – Blood Glucose Tracker** is built using React, Node.js, Express.js, and PostgreSQL.

Users can:

- Create an account and securely log in.
- Record daily blood glucose readings.
- View, edit, and delete their readings.
- Filter readings by date.
- View daily, month-to-date, and previous-month reports.
- Monitor glucose statistics and monthly trends.
- Manage their profile information.

Each user's readings are isolated and accessible only through their authenticated account.

## 2. Key Features

### Authentication and User Management

- User registration with full name, email, phone, date of birth, gender, password, and password confirmation.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- Authenticated user profile retrieval and supported profile updates.

### Glucose Reading Management

- Add, view, edit, and delete glucose readings.
- Filter readings by date.
- Display readings in an organized dashboard.
- Pagination on the readings API and reading interface.

### Reading Categories and Time-Based Availability

Sweety supports four reading slots:

| Reading Slot | Available From |
|---|---|
| Morning | 12:00 AM |
| After breakfast | 8:00 AM |
| After lunch | 12:00 PM |
| After dinner | 7:00 PM |

For the current date, slots become available according to their configured unlock times. For past dates, all four slots are available.

### Reading Validation Rules

- Glucose values must be whole numbers.
- Minimum allowed value: **40 mg/dL**.
- Maximum allowed value: **600 mg/dL**.
- Future dates are not allowed.
- Maximum of four readings per user per day.
- Only one reading per slot per date per user.
- Invalid and duplicate entries are rejected.

### Reports and Analytics

Sweety provides three report categories:

**Daily Report**
- Select a date to view glucose statistics.
- Displays highest, lowest, average, and total reading count.

**Month-to-Date Report**
- Displays statistics from the first day of the current month through the report's selected end date.
- Includes a daily-average glucose trend chart.

**Previous-Month Report**
- Displays statistics for the complete previous calendar month.

Each report includes:
- Highest glucose reading.
- Lowest glucose reading.
- Average glucose reading, rounded to one decimal place.
- Total number of readings.
- Appropriate empty states when no readings are available.

### Pagination

The authenticated readings endpoint supports pagination:

- `page`: 1-based page number (default: `1`).
- `limit`: Number of records per page (default: `20`, maximum: `100`).
- Optional date filtering.
- Pagination metadata includes page, limit, total records, and total pages.

The frontend provides pagination controls for navigating reading history.

### User Interface

- Responsive dashboard and navigation.
- Light and dark themes.
- Loading and empty states.
- Toast notifications and form validation feedback.
- Monthly glucose trend chart.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Routing | React Router |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database Integration | node-postgres (`pg`) |
| Authentication | JWT (`jsonwebtoken`) |
| Password Security | bcrypt |
| API Communication | REST APIs |
| Frontend Testing | Vitest, React Testing Library |
| Containerization | Docker, Docker Compose |
| Chart Visualization | Recharts, if used in the implementation |

## 4. Application Architecture

The application follows a frontend-backend-database architecture.

```text
                 USER
                   |
                   v
            REACT FRONTEND
              (React + Vite)
                   |
              REST API
          JWT Authentication
                   |
                   v
            NODE.JS BACKEND
               (Express)
                   |
        -----------------------
        |          |          |
        v          v          v
      AUTH     READINGS    REPORTS
      ROUTES    ROUTES      ROUTES
        |          |          |
        -----------------------
                   |
                   v
              POSTGRESQL
                DATABASE
```

**Frontend:** Handles the user interface, navigation, forms, client-side validation, and report visualization.

**Backend:** Handles authentication, business logic, input validation, and REST API requests.

**Database:** Stores user profiles and glucose readings.

**Authentication:** JWT tokens protect authenticated API requests.

**Data Isolation:** Backend authorization ensures users can access only their own reading records.

## 5. Project Folder Structure

```text
sweety-glucose-tracker/
│
├── backend/
│   ├── db/
│   │   ├── schema.sql
│   │   ├── seed.sql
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
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   │   └── __tests__/
│   │   ├── context/
│   │   ├── pages/
│   │   │   └── __tests__/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
│
├── screenshots/
│   ├── register.png
│   ├── login.png
│   ├── dashboard.png
│   ├── add-reading.png
│   ├── reading-history.png
│   ├── daily-report.png
│   ├── monthly-report.png
│   ├── previous-month-report.png
│   └── profile.png
│
├── docker-compose.yml
├── .dockerignore
├── .gitignore
└── README.md
```

Refer to the repository for the complete file list.

## 6. Prerequisites

For local development:

- Node.js (v18 or later recommended).
- npm.
- PostgreSQL.
- Git.
- A modern web browser.

For Docker-based setup:

- Docker Desktop or Docker Engine.
- Docker Compose.

Check installed versions:

```powershell
node --version
npm --version
psql --version
docker --version
docker compose version
```

## 7. Installation and Setup

### Option A: Run Locally

#### Step 1: Clone the Repository

```bash
git clone https://github.com/kalyanramps/Sweety-Blood-Glucose-Tracker.git

cd Sweety-Blood-Glucose-Tracker
```

#### Step 2: Create the PostgreSQL Database

Create a database named `sweety_db` using PostgreSQL or pgAdmin.

```sql
CREATE DATABASE sweety_db;
```

#### Step 3: Initialize the Database Schema

From the project root:

```bash
psql -U postgres -d sweety_db -f backend/db/schema.sql
```

For an existing database that requires the profile-field migration:

```bash
psql -U postgres -d sweety_db -f backend/db/migrations/001_add_user_profile_fields.sql
```

#### Step 4: Configure Environment Variables

Copy the example files:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Update the environment variables according to the supplied examples and your local configuration.

Example backend configuration:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/sweety_db
JWT_SECRET=replace_with_a_secure_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Example frontend configuration:

```env
VITE_API_URL=http://localhost:5000
```

Use the actual variable names required by the application.

**Security:**
- Never commit actual `.env` files.
- Never expose database passwords or JWT secrets.
- Keep `.env.example` files free of real credentials.

#### Step 5: Install and Run the Backend

```powershell
cd backend
npm install
npm run db:test
npm start
```

Backend URL:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

#### Step 6: Install and Run the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

Open the URL in your browser to use Sweety.

#### Step 7: Insert Demonstration Data

After initializing the database schema, execute the seed script:

```bash
psql -U postgres -d sweety_db -f backend/db/seed.sql
```

The seed script should contain synthetic demonstration data, including a demo user and sample glucose readings.

Use the demo credentials defined by the seed script. Demo passwords must be stored as bcrypt hashes, never as plaintext.

### Option B: Run with Docker Compose

Docker Compose starts PostgreSQL, the backend, and the frontend together.

From the project root:

```powershell
docker compose up --build -d
```

Check container status:

```powershell
docker compose ps
```

Open the application:

- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:5000/api/health`

View service logs:

```powershell
docker compose logs -f
```

Stop the services:

```powershell
docker compose down
```

**Database persistence:** Docker Compose uses a named PostgreSQL volume. Running `docker compose down` preserves database data. Avoid `docker compose down -v` unless you intentionally want to delete the database volume and its contents.

The default Compose credentials are for local development only. Use strong credentials and a secure JWT secret before deploying the application.

## 8. Environment Variables

### Backend `.env.example`

```env
PORT=5000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/sweety_db
JWT_SECRET=replace_with_a_secure_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend `.env.example`

```env
VITE_API_URL=http://localhost:5000
```

These files should document every environment variable required by the application.

Actual credentials must be configured in local `.env` files and excluded from version control.

## 9. REST API Documentation

All protected endpoints require a valid JWT access token.

Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Authenticate a user | No |
| GET | `/api/auth/me` | Retrieve authenticated user details | Yes |

### Glucose Reading APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/readings` | Retrieve user readings | Yes |
| POST | `/api/readings` | Create a glucose reading | Yes |
| PUT | `/api/readings/:id` | Update a glucose reading | Yes |
| DELETE | `/api/readings/:id` | Delete a glucose reading | Yes |

Optional query parameters:

```text
GET /api/readings?date=YYYY-MM-DD

GET /api/readings?page=1&limit=20

GET /api/readings?date=YYYY-MM-DD&page=1&limit=20
```

The paginated response includes the readings array and pagination metadata.

### Reports APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily glucose report | Yes |
| GET | `/api/reports/month-to-date` | Month-to-date report | Yes |
| GET | `/api/reports/previous-month` | Previous-month report | Yes |

The month-to-date report also supports an optional end-date parameter:

```text
GET /api/reports/month-to-date?date=2026-12-03
```

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |

## 10. Database Design

PostgreSQL provides persistent storage for the application.

### Main Tables

**users**

Stores registered user information, including:

- User ID.
- Full name.
- Email address.
- Phone number.
- Date of birth.
- Gender.
- Hashed password.
- Timestamps, where defined in the schema.

**glucose_readings**

Stores glucose readings, including:

- Reading ID.
- User ID.
- Reading date.
- Reading slot.
- Glucose value in mg/dL.
- Timestamps, where defined in the schema.

### Database Integrity

The schema uses database constraints and relationships to support:

- Unique email addresses.
- Foreign key relationship between users and readings.
- Valid glucose values.
- Prevention of duplicate user/date/slot combinations.
- Efficient reading retrieval through indexes.

User deletion behavior follows the foreign-key configuration in the schema.

### Database Seed Data

The repository includes a database seed script at:

`backend/db/seed.sql`

The seed script is intended to provide:

- A synthetic demo user.
- Sample glucose readings across different dates and reading slots.
- Properly hashed demo credentials.

Execute it after initializing the database schema:

```bash
psql -U postgres -d sweety_db -f backend/db/seed.sql
```

Use only synthetic demonstration records. Never include personal health information or plaintext passwords in seed data.

## 11. Authentication and Data Security

Security measures include:

- Password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- Backend authentication middleware.
- User-specific reading access.
- Database constraints for data integrity.
- Environment variables for sensitive configuration.

**User Data Isolation:** Reading operations are scoped to the authenticated user. Users cannot access another user's readings through the normal authenticated API operations.

## 12. Reports and Calculation Logic

Sweety calculates statistics using the readings stored for the requested reporting period.

| Metric | Description |
|---|---|
| Highest | Maximum glucose value |
| Lowest | Minimum glucose value |
| Average | Sum of glucose readings divided by reading count |
| Count | Total number of readings |

Average values are rounded to one decimal place.

When no readings are available for a selected period, the application displays an appropriate empty state.

The monthly trend chart displays daily average glucose values for the month-to-date reporting period.

## 13. Testing and Verification

### Frontend Automated Tests

The frontend uses Vitest and React Testing Library.

Run the tests:

```powershell
cd frontend
npm install
npm test
```

Run tests in watch mode:

```powershell
npm run test:watch
```

The current component-level test suite covers:

- Login form rendering.
- Login invalid-email validation.
- Glucose reading form rendering.
- Rejection of an out-of-range glucose value.

**Latest verified result:** 4 tests passed across 2 test files.

These are component-level tests and do not replace end-to-end testing against a live backend and database.

### Backend Database Connection Test

From the backend folder:

```powershell
cd backend
npm run db:test
```

This verifies PostgreSQL connectivity.

### Frontend Production Build

```powershell
cd frontend
npm run build
```

### Backend Health Check

With the backend running:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

### Manual Testing Checklist

**Authentication**

- [ ] Register a new user.
- [ ] Log in with valid credentials.
- [ ] Reject incorrect login credentials.
- [ ] Reject duplicate email registration.
- [ ] Validate required registration fields.
- [ ] Verify logout.
- [ ] Verify protected routes.

**Reading Management**

- [ ] Add a glucose reading.
- [ ] View saved readings.
- [ ] Edit an existing reading.
- [ ] Delete a reading.
- [ ] Filter readings by date.
- [ ] Verify pagination.
- [ ] Prevent duplicate readings for the same slot and date.
- [ ] Reject values below 40 mg/dL.
- [ ] Reject values above 600 mg/dL.
- [ ] Reject decimal values.
- [ ] Reject future dates.
- [ ] Verify the maximum of four readings per day.
- [ ] Verify time-based slot availability.

**Reports**

- [ ] Verify the Daily Report.
- [ ] Verify the Month-to-Date Report.
- [ ] Verify the Previous-Month Report.
- [ ] Verify highest and lowest values.
- [ ] Verify average calculation.
- [ ] Verify reading count.
- [ ] Verify monthly trend chart.
- [ ] Verify empty states.

**Security and Persistence**

- [ ] Verify user-specific reading access.
- [ ] Verify that one user cannot access another user's readings.
- [ ] Verify data persistence after refreshing.
- [ ] Verify data persistence after logout and login.

**Build and Deployment**

- [ ] Verify backend database connectivity.
- [ ] Verify frontend automated tests.
- [ ] Verify frontend production build.
- [ ] Verify Docker Compose startup.
- [ ] Verify backend health endpoint.

Only mark manual checks as complete after testing them.

## 14. Application Screenshots

<<<<<<< HEAD
The following screenshots show the application in both **Light Theme** and **Dark Theme**. All 40 screenshots are included in the repository under the `Screenshots/` directory. The original screenshot filenames have been preserved.

### Authentication

| Screen / Scenario | Light Theme | Dark Theme |
|---|---|---|
| **Registration** | ![Registration – Light Theme](Screenshots/Register_Light_Theme.png) | ![Registration – Dark Theme](Screenshots/Register_Dark_Theme.png) |
| **Login** | ![Login – Light Theme](Screenshots/Log_In_Light_Theme.png) | ![Login – Dark Theme](Screenshots/Log_In_Dark_Theme.png) |

### Dashboard

| Screen / Scenario | Light Theme | Dark Theme |
|---|---|---|
| **Dashboard – View 1** | ![Dashboard – View 1 – Light Theme](Screenshots/Dashboard_1_Light_Theme.png) | ![Dashboard – View 1 – Dark Theme](Screenshots/Dashboard_1_Dark_Theme.png) |
| **Dashboard – View 2** | ![Dashboard – View 2 – Light Theme](Screenshots/Dashboard_2_Light_Theme.png) | ![Dashboard – View 2 – Dark Theme](Screenshots/Dashboard_2_Dark_Theme.png) |

### Glucose Reading CRUD Operations

| Screen / Scenario | Light Theme | Dark Theme |
|---|---|---|
| **Add reading** | ![Add reading – Light Theme](Screenshots/CRUD_Ops_Add_Reading_Light_Theme.png) | ![Add reading – Dark Theme](Screenshots/CRUD_Ops_Add_Reading_Dark_Theme.png) |
| **Update reading – View 1** | ![Update reading – View 1 – Light Theme](Screenshots/CRUD_Ops_Updating_Reading1_Light_Theme.png) | ![Update reading – View 1 – Dark Theme](Screenshots/CRUD_Ops_Updating_Reading1_Dark_Theme.png) |
| **Update reading – View 2** | ![Update reading – View 2 – Light Theme](Screenshots/CRUD_Ops_Updating_Reading2_Light_Theme.png) | ![Update reading – View 2 – Dark Theme](Screenshots/CRUD_Ops_Updating_Reading2_Dark_Theme.png) |
| **Delete reading – View 1** | ![Delete reading – View 1 – Light Theme](Screenshots/CRUD_Ops_Deleting_Reading1_Light_Theme.png) | ![Delete reading – View 1 – Dark Theme](Screenshots/CRUD_Ops_Deleting_Reading1_Dark_Theme.png) |
| **Delete reading – View 2** | ![Delete reading – View 2 – Light Theme](Screenshots/CRUD_Ops_Deleting_Reading2_Light_Theme.png) | ![Delete reading – View 2 – Dark Theme](Screenshots/CRUD_Ops_Deleting_Reading2_Dark_Theme.png) |

### CRUD Validation and Test Scenarios

| Screen / Scenario | Light Theme | Dark Theme |
|---|---|---|
| **CRUD Test 1** | ![CRUD Test 1 – Light Theme](Screenshots/CRUD_Test_1_Light_Theme.png) | ![CRUD Test 1 – Dark Theme](Screenshots/CRUD_Test_1_Dark_Theme.png) |
| **CRUD Test 2** | ![CRUD Test 2 – Light Theme](Screenshots/CRUD_Test_2_Light_Theme.png) | ![CRUD Test 2 – Dark Theme](Screenshots/CRUD_Test_2_Dark_Theme.png) |
| **CRUD Test 3** | ![CRUD Test 3 – Light Theme](Screenshots/CRUD_Test_3_Light_Theme.png) | ![CRUD Test 3 – Dark Theme](Screenshots/CRUD_Test_3_Dark_Theme.png) |
| **CRUD Test 4** | ![CRUD Test 4 – Light Theme](Screenshots/CRUD_Test_4_Light_Theme.png) | ![CRUD Test 4 – Dark Theme](Screenshots/CRUD_Test_4_Dark_Theme.png) |
| **CRUD Test 5** | ![CRUD Test 5 – Light Theme](Screenshots/CRUD_Test_5_Light_Theme.png) | ![CRUD Test 5 – Dark Theme](Screenshots/CRUD_Test_5_Dark_Theme.png) |

### Reports and Analytics

| Screen / Scenario | Light Theme | Dark Theme |
|---|---|---|
| **Daily report** | ![Daily report – Light Theme](Screenshots/Reports_Daily_Light_Theme.png) | ![Daily report – Dark Theme](Screenshots/Reports_Daily_Dark_Theme.png) |
| **Month-to-date report – View 1** | ![Month-to-date report – View 1 – Light Theme](Screenshots/Reports_MonthToDate1_Light_Theme.png) | ![Month-to-date report – View 1 – Dark Theme](Screenshots/Reports_MonthToDate1_Dark_Theme.png) |
| **Month-to-date report – View 2** | ![Month-to-date report – View 2 – Light Theme](Screenshots/Reports_MonthToDate2_Light_Theme.png) | ![Month-to-date report – View 2 – Dark Theme](Screenshots/Reports_MonthToDate2_Dark_Theme.png) |
| **Previous-month report** | ![Previous-month report – Light Theme](Screenshots/Reports_Previous_Month_Light_Theme.png) | ![Previous-month report – Dark Theme](Screenshots/Reports_Previous_Month_Dark_Theme.png) |

### Other Application Screens

| Screen / Scenario | Light Theme | Dark Theme |
|---|---|---|
| **Pagination** | ![Pagination – Light Theme](Screenshots/Pagination_Light_Theme.png) | ![Pagination – Dark Theme](Screenshots/Pagination_Dark_Theme.png) |
| **Profile** | ![Profile – Light Theme](Screenshots/Profile_Light_Theme.png) | ![Profile – Dark Theme](Screenshots/Profile_Dark_Theme.png) |

Screenshot directory:

```text
Screenshots/
├── Register_Light_Theme.png / Register_Dark_Theme.png
├── Log_In_Light_Theme.png / Log_In_Dark_Theme.png
├── Dashboard_1_Light_Theme.png / Dashboard_1_Dark_Theme.png
├── Dashboard_2_Light_Theme.png / Dashboard_2_Dark_Theme.png
├── CRUD_Ops_*.png
├── CRUD_Test_*.png
├── Reports_*.png
├── Pagination_*.png
└── Profile_*.png
```
=======
The following screenshots demonstrate the application's user interface and core functionality.

Add actual screenshots to the repository under the `screenshots/` directory.

### Registration Page

![Registration Page](screenshots/register.png)

### Login Page

![Login Page](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)
>>>>>>> 80a5ec91febf195fb1dc996bc0459022cb9091b7

### Add Glucose Reading

![Add Glucose Reading](screenshots/add-reading.png)

### Reading History

![Reading History](screenshots/reading-history.png)

### Daily Report

![Daily Report](screenshots/daily-report.png)

### Month-to-Date Report and Trend Chart

![Monthly Report](screenshots/monthly-report.png)

### Previous-Month Report

![Previous Month Report](screenshots/previous-month-report.png)

### User Profile

![User Profile](screenshots/profile.png)

## 15. Application Demo

A short screen recording (approximately 2–3 minutes) can demonstrate the application's primary workflows.

Suggested demonstration sequence:

1. Register or log in to the application.
2. Navigate through the dashboard.
3. Add a glucose reading.
4. View, edit, and delete a reading.
5. Demonstrate date filtering and pagination.
6. View the Daily Report.
7. View the Month-to-Date Report and trend chart.
8. View the Previous-Month Report.
9. Open the user profile.
10. Demonstrate logout.

**Demo recording:** Add your actual video link here once uploaded.

## 16. Notes

### Assumptions

- Each user can record a maximum of four glucose readings per day, one for each configured reading slot.
- Reading slots become available according to their configured unlock times.
- Historical dates allow all four reading slots.
- Glucose readings are restricted to whole-number values between 40 and 600 mg/dL.
- Future-dated readings are not permitted.
- All reading operations are restricted to the authenticated user.
- Reports calculate statistics using the readings available within the selected reporting period.
- Demonstration users and readings use synthetic data.

### Future Improvements

With additional development time, the following improvements could be implemented:

- Comprehensive backend unit and integration tests.
- End-to-end testing for complete user workflows.
- Exportable PDF and CSV reports.
- Cloud deployment with production-grade configuration.
- Enhanced accessibility and keyboard navigation.
- Additional reporting filters and visualizations.
- Notification and reminder functionality.

These are potential enhancements and are not represented as currently implemented features.

## 17. Future Enhancements

Potential improvements for future versions include:

- Exportable PDF reports.
- Additional reporting filters.
- Expanded automated backend and end-to-end tests.
- Cloud deployment.
- Enhanced accessibility.
- Additional notification and reminder functionality.

These are possible future enhancements and are not represented as implemented features.

## 18. Project Information

| Detail | Information |
|---|---|
| Project | Sweety – Blood Glucose Tracker |
| Project Type | Full-Stack Web Application |
| Frontend | React + Vite |
| Backend | Node.js + Express.js |
| Database | PostgreSQL |
| Testing | Vitest + React Testing Library |
| Containerization | Docker Compose |
| Purpose | Secure glucose reading management and reporting |

## 19. Author and Repository

**Project:** Sweety – Blood Glucose Tracker

**GitHub Repository:**

https://github.com/kalyanramps/Sweety-Blood-Glucose-Tracker

**Assignment:** Kenpath – Junior Full Stack Developer, JavaScript & AI

---

⭐ Thank you for reviewing Sweety – Blood Glucose Tracker!

**Built with React, Node.js, Express.js, and PostgreSQL.**