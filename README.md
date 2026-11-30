# Sweety – Blood Glucose Tracker

A full-stack web application for tracking daily blood glucose readings and generating summary reports.

## Tech Stack
- **Frontend:** React + Vite (JavaScript)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Auth (Phase 2):** JWT + bcrypt

## Folder Structure
```text
sweety-glucose-tracker/
├── backend/    # Express REST API & PostgreSQL schema
└── frontend/   # React + Vite web app
```

## Phase 1 Setup Instructions

### 1. Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL (running locally)

### 2. Create the PostgreSQL Database
Open `psql` (or pgAdmin) and create the database:
```sql
CREATE DATABASE sweety_db;
```

Run the schema file to create the tables and constraints:
```bash
psql -U postgres -d sweety_db -f backend/db/schema.sql
```

### 3. Configure Environment Variables
Copy the example files and fill in your local values:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `DATABASE_URL` in `backend/.env` with your PostgreSQL username and password.

### 4. Install Dependencies & Verify Database Connection
```bash
cd backend
npm install
npm run db:test
```

### 5. Run Backend & Frontend
In one terminal (backend):
```bash
cd backend
npm start
```
Backend health check: `http://localhost:5000/api/health`

In a second terminal (frontend):
```bash
cd frontend
npm install
npm run dev
```
Frontend URL: `http://localhost:5173`
