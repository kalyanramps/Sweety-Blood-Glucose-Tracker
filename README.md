# Sweety – Blood Glucose Tracker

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
- `GET /api/reports/previous-month` — Previous-month summary *(JWT required)*
