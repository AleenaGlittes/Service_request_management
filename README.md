# Mini Service Request Management System

A role-based MERN app for managing internal service requests.

- **Admin:** View stats, create requests, assign employees, filter/search all requests, update status.
- **Employee:** View stats, view and filter assigned requests, update status.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, shadcn/ui (Radix), React Router, Axios, Context API
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (HttpOnly cookies), bcryptjs, Zod
- **Tests:** Jest, Supertest, mongodb-memory-server

---

## Setup & Run

**Prerequisites:** Node.js 18+ and MongoDB 6+

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
npm run seed              # Seed users & 10 sample requests
npm run dev               # Runs on http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev               # Runs on http://localhost:5173
```

**Environment (`backend/.env`):** `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV`, `FRONTEND_URL`

**Tests (no external MongoDB needed):**
```bash
cd backend && npm test
```

---

## Seed Accounts

Password for all accounts: `Password123!`

| Email | Role | Status |
| --- | --- | --- |
| `admin@servicedesk.local` | ADMIN | Active |
| `marcus@servicedesk.local` | EMPLOYEE | Active |
| `priya@servicedesk.local` | EMPLOYEE | Active |
| `daniel@servicedesk.local` | EMPLOYEE | Active |
| `hannah@servicedesk.local` | EMPLOYEE | Inactive (cannot log in or be assigned) |

---
