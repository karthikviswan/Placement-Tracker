# Placement Tracker — API Documentation

Base URL (local development): `http://localhost:5000/api`

All protected routes require the header:
```
Authorization: Bearer <jwt_token>
```

Standard response envelope:
```json
// Success
{ "success": true, "message": "...", "data": { ... } }

// Error
{ "success": false, "message": "..." }
```

---

## 1. Authentication

### 1.1 Register Student
`POST /auth/student/register` — Public

**Body**
```json
{
  "name": "Sreya R",
  "email": "sreya@example.com",
  "password": "secret123",
  "rollNumber": "CS2022001",
  "department": "Computer Science",
  "batch": "2022-2026",
  "cgpa": 8.7,
  "phone": "9876543210"
}
```
**Response 201**
```json
{
  "success": true,
  "message": "Student registered successfully",
  "data": { "token": "...", "student": { "id": "...", "name": "...", "email": "...", "rollNumber": "...", "department": "...", "batch": "...", "role": "student" } }
}
```

### 1.2 Student Login
`POST /auth/student/login` — Public
**Body:** `{ "email": "sreya@example.com", "password": "secret123" }`
**Response 200:** same shape as registration, with a fresh `token`.

### 1.3 Admin Login
`POST /auth/admin/login` — Public
**Body:** `{ "email": "admin@placementtracker.com", "password": "ChangeMe123!" }`
**Response 200:** `{ "data": { "token": "...", "admin": { "id", "name", "email", "role" } } }`

> Admin accounts are not self-registered. Create the first admin with `npm run seed:admin` (reads `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`).

---

## 2. Students

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/students/me` | Student | Get own profile |
| PUT | `/students/me` | Student | Update own profile |
| GET | `/students` | Admin | List students (filters: `department`, `batch`, `search`, `page`, `limit`) |
| GET | `/students/:id` | Admin | Get a single student |
| PUT | `/students/:id/status` | Admin | Activate/deactivate a student account (`{ "isActive": false }`) |

**Update own profile — editable fields:** `name`, `department`, `batch`, `cgpa`, `phone`, `skills`, `resumeUrl`.

---

## 3. Companies (CRUD)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/companies` | Admin | Create a company |
| GET | `/companies` | Student, Admin | List companies (filters: `search`, `industry`) |
| GET | `/companies/:id` | Student, Admin | Get a single company |
| PUT | `/companies/:id` | Admin | Update a company |
| DELETE | `/companies/:id` | Admin | Delete a company |

**Create/Update body**
```json
{
  "name": "Acme Corp",
  "industry": "Software",
  "description": "Product-based company",
  "website": "https://acme.example.com",
  "contactEmail": "hr@acme.example.com",
  "contactPhone": "9876543210",
  "location": "Bengaluru"
}
```

---

## 4. Placement Drives (CRUD)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/drives` | Admin | Create a placement drive |
| GET | `/drives` | Student, Admin | List drives. For students, auto-filtered to drives they're eligible for (pass `?all=true` to see everything) |
| GET | `/drives/:id` | Student, Admin | Get a single drive |
| PUT | `/drives/:id` | Admin | Update a drive |
| DELETE | `/drives/:id` | Admin | Delete a drive |

**Create body**
```json
{
  "company": "<companyId>",
  "jobRole": "Software Engineer",
  "description": "Full stack role on the platform team",
  "jobType": "Full-Time",
  "packageCTC": "6-8 LPA",
  "eligibility": {
    "minCgpa": 7,
    "allowedDepartments": ["Computer Science", "Information Technology"],
    "allowedBatches": ["2022-2026"]
  },
  "driveDate": "2026-08-15",
  "applicationDeadline": "2026-08-01",
  "status": "Upcoming"
}
```
`eligibility.allowedDepartments` / `allowedBatches` left as empty arrays mean "open to all".
`status` is one of `Upcoming`, `Ongoing`, `Closed`.

---

## 5. Applications

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/applications` | Student | Apply to a drive: `{ "placementDriveId": "..." }` |
| GET | `/applications/me` | Student | List own applications |
| GET | `/applications` | Admin | List all applications (filters: `placementDriveId`, `status`, `studentId`) |
| GET | `/applications/:id` | Student (own only), Admin | Get a single application |
| PUT | `/applications/:id/status` | Admin | Update status: `{ "status": "Shortlisted", "remarks": "..." }` |
| DELETE | `/applications/:id` | Student | Withdraw own application (only while status is `Applied`) |

**Valid statuses:** `Applied`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`.
Every status change is appended to `statusHistory` with a timestamp and the admin who made the change, so the full timeline is auditable.

**Business rules enforced by the API:**
- A student cannot apply twice to the same drive (returns `409 Conflict`).
- Applying to a `Closed` drive, or after `applicationDeadline` has passed, returns `400 Bad Request`.
- A student can only withdraw while status is still `Applied`; once an admin moves it forward, withdrawal is blocked.

---

## 6. Error Codes Reference

| Code | Meaning |
|---|---|
| 400 | Bad request — missing/invalid fields, business rule violation |
| 401 | Not authenticated — missing/invalid/expired token, or wrong credentials |
| 403 | Authenticated but not authorized for this action (wrong role, or not the resource owner) |
| 404 | Resource not found |
| 409 | Conflict — duplicate email/roll number/company name, or duplicate application |
| 500 | Unexpected server error |

---

## 7. Quick Reference — Health Check

`GET /api/health` → `{ "success": true, "message": "Placement Tracker API is running" }`
Useful for confirming the server + `.env` are configured before wiring up the frontend.
