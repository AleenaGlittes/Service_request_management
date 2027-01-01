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

## Architecture

- **Backend:** `Routes → Middleware (auth, role, Zod validation) → Controllers → Services → Models → MongoDB`
  - Controllers handle HTTP only; services hold business rules, status transitions, and aggregations.
  - Central error middleware returns consistent JSON errors and hides stack traces in production.
- **Frontend:** `Pages → Reusable Components → API layer (Axios) → AuthContext / ProtectedRoute`
  - Vite proxies `/api` requests to the backend.

**Security basics:** HttpOnly JWT cookie (`srm_token`), CSRF origin check on state-changing requests, server-side RBAC, bcrypt password hashing (`select: false`), Zod input validation, regex escaping on search, and valid status transitions (`PENDING → IN_PROGRESS / CANCELLED`, `IN_PROGRESS → COMPLETED / CANCELLED`).

---

## Database Schema

- **User:** `name`, `email` (unique), `password` (hashed, excluded from queries), `role` (`ADMIN` | `EMPLOYEE`), `isActive` (boolean), timestamps. Indexes: `email`, `{ role, isActive }`.
- **ServiceRequest:** `title`, `description`, `priority` (`LOW` | `MEDIUM` | `HIGH`), `status` (`PENDING` | `IN_PROGRESS` | `COMPLETED` | `CANCELLED`), `assignedTo` (ref `User`, optional), `createdBy` (ref `User`), timestamps. Indexes: `{ status, priority, createdAt }`, `{ assignedTo, status, createdAt }`, `{ createdAt }`.

---

## API Endpoints

Base URL: `/api`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Health check |
| `POST` | `/auth/login` | Public | Log in and set HttpOnly cookie |
| `POST` | `/auth/logout` | Public | Clear session cookie |
| `GET` | `/auth/me` | Authenticated | Current user info |
| `POST` | `/requests` | Admin | Create request |
| `GET` | `/requests` | Admin | List requests (`status`, `priority`, `search`, `page`, `limit`) |
| `GET` | `/requests/dashboard/stats` | Admin | Org stats + 5 recent requests |
| `GET` | `/requests/employees` | Admin | Active employees with workload counts |
| `GET` | `/requests/my` | Employee | List own assigned requests |
| `GET` | `/requests/my/stats` | Employee | Own request stats |
| `GET` | `/requests/:id` | Admin / Assigned | Request details |
| `PATCH` | `/requests/:id/assign` | Admin | Assign active employee |
| `PATCH` | `/requests/:id/status` | Admin / Assigned | Update status (validated transition) |

---

## Reusable Components

- **Layout:** `DashboardLayout`, `Sidebar`, `Header`
- **Common:** `Loader`, `PageLoader`, `StatsGridSkeleton`, `TableSkeleton`, `EmptyState`, `ErrorMessage`, `StatusBadge`, `PriorityBadge`, `Pagination`
- **Requests:** `DashboardCard`, `RequestTable`, `RequestFilters`, `RequestForm`, `AssignEmployeeModal`, `RequestDetailModal`
- **Auth:** `AuthProvider`, `useAuth`, `ProtectedRoute`, `PublicOnlyRoute`
- **UI Primitives (`components/ui/`):** shadcn/ui components (Button, Input, Select, Dialog, Table, Card, Badge, Toast, etc.)

---

## Limitations & Assumptions

- No public signup or password reset (users come from seed script).
- No request edit or delete endpoints (focused on core workflow).
- One assignee per request; `COMPLETED` and `CANCELLED` are final states.
- Future improvements: login rate limiting, audit trail, comments, notifications, frontend tests.

---

## AI Usage

AI tools helped speed up boilerplate, UI styling, test scaffolding, and documentation. All code, security controls (HttpOnly cookies, RBAC, Zod validation, status transitions), and flows were reviewed and verified with Jest/Supertest tests and manual testing.
