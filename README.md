# OpsPilot — Intelligent DevOps Incident Management Platform

OpsPilot is a MERN-stack incident and service-reliability workspace built as a software engineering assessment project. It helps an engineering team register services, review simulated health checks, create and manage incidents, record investigation events, and review operational analytics.

> **Scope and honesty note:** Service health checks are simulated inside the application. OpsPilot does not connect to AWS, Azure, GCP, Kubernetes, or production monitoring agents. The UI and documentation label this clearly.

## Features

- JWT-based registration and login; passwords are hashed with bcrypt.
- User-scoped service and incident records.
- Service CRUD: register, edit, list, delete (deletion is blocked while active incidents exist).
- Incident CRUD: create, view, edit, delete, assign, set severity, and move through Open → Investigating → Monitoring → Resolved.
- Incident activity timeline and operator notes.
- Simulated health checks update service status, latency, uptime and last-checked time; a simulated down event can create an incident.
- Dashboard metrics and analytics derived from MongoDB records.
- Search and filters, responsive UI, API validation, central error handling, Helmet, rate limiting and CORS configuration.

## Technology

- Frontend: React 18, Vite, React Router, Axios, Recharts, Lucide React, CSS.
- Backend: Node.js, Express, Mongoose, MongoDB Atlas, JWT, bcryptjs.
- Quality: Node's built-in test runner and manual API workflow checklist.

## Architecture

```text
Browser (React + Vite)
  ├── AuthContext / protected routes
  ├── Dashboard, Services, Incidents, Analytics
  └── Axios API client + Bearer JWT
             │ HTTP / JSON
             ▼
Express REST API (Node.js)
  ├── Routes → Controllers → Validation / auth middleware
  ├── Security: Helmet, CORS, rate limiting
  └── Mongoose models
             │
             ▼
MongoDB
  ├── users
  ├── services
  └── incidents (embedded event timeline)
```

## Prerequisites

- Node.js 20 LTS or newer (Node 22 LTS recommended).
- npm.
- MongoDB Atlas free deployment or a local MongoDB instance.
- Git (for source control).

## Setup

1. Extract the repository and open its root folder in VS Code.
2. Create a MongoDB Atlas database and database user. Add your current IP to Network Access.
3. Copy `server/.env.example` to `server/.env` and set real values:

```env
PORT=5000
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER/opspilot
JWT_SECRET=use_a_long_random_secret_at_least_32_characters
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Do not commit `.env` or expose credentials in screenshots. URL-encode special characters in the MongoDB password.

4. Install dependencies:

```bash
npm install --prefix server
npm install --prefix client
```

5. Seed demonstration records (optional but recommended):

```bash
npm run seed --prefix server
```

Demo login after seeding:

- Email: `demo@opspilot.dev`
- Password: `OpsPilotDemo!2026`

Change or remove this demo account before any public production deployment. The seed script is idempotent for the demo account's initial data: it only inserts sample records when that account has no services.

6. Start the API in terminal 1:

```bash
npm run dev --prefix server
```

7. Start React in terminal 2:

```bash
npm run dev --prefix client
```

8. Open `http://localhost:5173`.

## API overview

All routes except health and auth register/login require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/services` | List own services |
| POST | `/api/services` | Create service |
| PUT | `/api/services/:id` | Update service |
| DELETE | `/api/services/:id` | Delete service if no active incidents |
| POST | `/api/services/simulate` | Run simulated health checks |
| GET | `/api/incidents` | List/filter incidents |
| POST | `/api/incidents` | Create incident |
| PUT | `/api/incidents/:id` | Update incident/status |
| DELETE | `/api/incidents/:id` | Delete incident |
| POST | `/api/incidents/:id/events` | Add timeline note |
| GET | `/api/dashboard/stats` | Dashboard and analytics data |

## Testing checklist

Run these manual workflows after starting the API and client:

1. Register a new user; log out and log back in.
2. Confirm an unauthenticated request to `/api/services` returns 401.
3. Create, edit and delete a service. Confirm deletion is blocked if it has an unresolved incident.
4. Run a simulated health check and confirm status/latency/last checked values change.
5. Create an incident against an owned service; test each severity and status.
6. Add an event note, edit the incident, resolve it, and verify the timeline.
7. Search/filter incidents and check dashboard/analytics counts.
8. Try invalid form values, an invalid ID and an unknown API route; verify helpful errors.
9. Confirm one user cannot see or edit another user's services/incidents.

A small Node test file is provided at `server/utils/api.test.js`. With the API running, execute:

```bash
node --test server/utils/api.test.js
```

The test checks the health endpoint, anonymous access rejection and 404 handling. It is an integration smoke test and requires the API server to be running.

## Known limitations

- Monitoring is deterministic only in the sense that it updates random simulated readings; it does not probe the optional endpoint field.
- No external alert delivery (email, Slack, PagerDuty) or cloud provider integration is configured.
- Analytics are based on the current user's stored service and incident records; this is not a multi-tenant enterprise reporting product.
- JWT is stored in localStorage for assessment simplicity. A production system should consider secure, httpOnly cookies, refresh-token rotation, stronger authorization roles and additional audit controls.
- Automated test coverage is intentionally small; complete the manual workflow checklist and record actual results before submission.

## Code0 AI development record

Complete this section only after using the required Code0 VS Code extension. For each activity, save the real prompt, a screenshot, what Code0 suggested, what you independently inspected/tested, and the final outcome. Do not claim an activity or result that did not occur.

| Activity | Code0 task / prompt | Independent verification | Outcome |
|---|---|---|---|
| 1. Architecture review | Ask Code0 to review the MERN folder structure and identify coupling or missing layers. | Inspect route/controller/model separation and run both apps. | Fill after performing |
| 2. API validation | Ask Code0 to review service and incident input validation and error responses. | Send valid, missing-field, invalid-enum and invalid-ID requests. | Fill after performing |
| 3. MongoDB schema review | Ask Code0 to review indexes, ownership fields and incident event modelling. | Check unique service index and user-scoped queries. | Fill after performing |
| 4. React review | Ask Code0 to review component state, API error handling and responsive layout. | Exercise create/edit/filter flows and inspect browser console. | Fill after performing |
| 5. Test planning | Ask Code0 to identify edge cases for service deletion, status transitions and authentication. | Execute the relevant test cases and record pass/fail evidence. | Fill after performing |

## Screenshots and demonstration

Add genuine screenshots to `screenshots/` after running the app. Add a short screen recording URL here only after creating and testing it.

## Author

Built for the Frigga Cloud Labs Software Developer Intern MERN assessment. Update this section with your own details and repository/demo links before submission.
