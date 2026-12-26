# TeleCRM

TeleCRM is a role-based lead, campaign, call, and field-team management CRM built with React, Express, Socket.IO, and MySQL.

## Portfolio Demo Access (Admin)

TeleCRM's top-level role is `admin` (there is no separate `superadmin` role in the database or route guards; an active `admin` has full access across dashboards, users, campaigns, leads, and reports).

Use these credentials on the **Login** page (`/#/login`):

| Field | Value |
| --- | --- |
| **Role** | `Admin` |
| **Email** | `portfolio.admin@telecrm.com` |
| **Password** | `TeleCRM@Demo2026` |

> **Note:** This is a shared portfolio demo account in the configured database. Anyone signing in with these credentials can view, create, edit, and delete records in the workspace.

## Roles

- **Admin (`admin`)**: Full system access — manage users, roles, campaigns, leads, and reports (`/admin`).
- **Manager (`manager`)**: Manage assigned teams, campaigns, leads, and performance tracking (`/manager-dashboard`).
- **Caller (`caller`)**: Handle assigned leads, calls, callbacks, and reports (`/caller-dashboard`).
- **Field Employee (`field_employee`)**: Manage field visits and assigned leads (`/field_employee-dashboard`).

## Tech Stack

- **Frontend** (`frontend/`): React 19, React Router (`HashRouter`), Tailwind CSS, Recharts, Axios, Socket.IO Client
- **Backend** (`backend/`): Node.js, Express, MySQL (`mysql2`), JWT (`jsonwebtoken`), `bcrypt`, Socket.IO

## Local Setup

### 1. Backend

```bash
cd backend
npm install
```

Configure `backend/.env` with your MySQL and auth settings (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `CORS_ORIGIN`), then start the server:

```bash
npm start
# or for development with nodemon
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
```

Configure `frontend/.env` with `REACT_APP_API_BASE_URL` pointing to your backend server, then start the app:

```bash
npm start
```

### Utility Scripts

Export non-sensitive account identifiers by role from the configured database:

```bash
node backend/scripts/export-role-accounts.js
```
