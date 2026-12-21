# OpsPilot — Intelligent DevOps Incident Management Platform

OpsPilot is a MERN-stack DevOps incident and service-reliability management platform developed as a software engineering assessment project. It helps engineering teams manage services, monitor simulated service health, track incidents, review operational analytics, and maintain visibility into system activities.

The platform provides a centralized workspace for service management, incident response, operational reporting, and system monitoring.

> **Scope and honesty note:** Service health checks are simulated inside the application. OpsPilot does not currently connect to AWS, Azure, GCP, Kubernetes, or production monitoring agents. Cloud-provider reports are formatted using application data and do not represent live cloud-provider telemetry.

## Features and Functionality

### 1. Authentication and Dashboard
- JWT-based user registration and login.
- Password hashing using bcrypt.
- Protected application routes.
- Dashboard with service health and incident statistics.
- User-scoped service and incident records.

### 2. Service Management
- Create, view, edit, and delete services.
- Configure service name, environment, owner, and endpoint.
- View service health, latency, uptime, and last-checked information.
- Optional predefined service templates.
- Service deletion is blocked while active incidents exist.

### 3. Incident Management
- Create, view, update, assign, and delete incidents.
- Configure incident severity: Critical, High, Medium, and Low.
- Manage incident lifecycle:
  - Open
  - Investigating
  - Monitoring
  - Resolved
- Optional predefined incident templates.
- Incident activity timeline and operator notes.
- Simulated service failures can generate incidents.

### 4. Advanced Analytics and Reporting
- Service performance analytics.
- Uptime and reliability statistics.
- Incident summaries and severity information.
- Cloud-provider-style reporting formats for AWS, Azure, and GCP.
- Export reports in supported formats, including PDF, CSV, and JSON.

> Reports use OpsPilot application data. They do not fetch live metrics from external cloud providers.

### 5. Operations Management
- **Notification Center:** Notification interface and notification API.
- **Audit Log:** Track important service and incident activities.
- **Global Search:** Search across available operational records.
- **System Health:** View application and system health information.
- **User Roles:** Role-related authorization structure.

> Notification generation and delivery are not yet fully implemented as an end-to-end alerting workflow.

### 6. Security and Reliability
- JWT authentication.
- Protected API routes.
- User-scoped database queries.
- Helmet security middleware.
- CORS configuration.
- API rate limiting.
- Centralized error handling.
- Input validation and Mongoose schema constraints.

## Technologies Used

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Charts | Recharts |
| Icons | Lucide React |
| Reporting | jsPDF, CSV and JSON export |
| Styling | CSS |
| Version Control | Git, GitHub |
| AI-assisted Development | Code0 |

## Application Architecture

OpsPilot follows a modular MERN-stack architecture.

```text
                 User / Browser
                       |
                       v
             React + Vite Frontend
                       |
        +--------------+--------------+
        |              |              |
     Dashboard       Services       Incidents
        |              |              |
        +--------------+--------------+
                       |
              Analytics / Operations
                       |
                       v
               Axios API Client
                 Bearer JWT
                       |
                 HTTP / JSON
                       |
                       v
              Node.js + Express
                       |
          +------------+------------+
          |            |            |
        Routes     Middleware   Controllers
          |            |            |
          +------------+------------+
                       |
                 Mongoose Models
                       |
                       v
                    MongoDB
                       |
       +---------------+----------------+
       |          |          |          |
      Users    Services   Incidents   Audit Logs
                                  Notifications
```

## Prerequisites

- Node.js 20 LTS or newer.
- npm.
- MongoDB Atlas account or a local MongoDB instance.
- Git.
- Visual Studio Code (recommended).

## Setup and Installation

### 1. Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd OpsPilot
```

### 2. Configure MongoDB

Create a MongoDB Atlas database or use a local MongoDB instance.

For MongoDB Atlas:
- Create a database and database user.
- Add your current IP address to Network Access.
- Copy your MongoDB connection string.

### 3. Configure environment variables

Create `server/.env` using the following configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Do not commit `.env` files or expose database credentials and secrets.

### 4. Install dependencies

```bash
npm install --prefix server
npm install --prefix client
```

### 5. Start the backend

Open the first terminal:

```bash
npm run dev --prefix server
```

The API will run at:

```text
http://localhost:5000
```

### 6. Start the frontend

Open a second terminal:

```bash
npm run dev --prefix client
```

### 7. Open the application

Visit:

```text
http://localhost:5173
```

Register an account and log in to access the application.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/services` | List services |
| POST | `/api/services` | Create service |
| PUT | `/api/services/:id` | Update service |
| DELETE | `/api/services/:id` | Delete service |
| POST | `/api/services/simulate` | Simulate health checks |
| GET | `/api/incidents` | List incidents |
| POST | `/api/incidents` | Create incident |
| PUT | `/api/incidents/:id` | Update incident |
| DELETE | `/api/incidents/:id` | Delete incident |
| POST | `/api/incidents/:id/events` | Add incident event |
| GET | `/api/dashboard/stats` | Dashboard and analytics |
| GET | `/api/audit` | Audit log records |
| GET | `/api/notifications` | Notification records |
| GET | `/api/search` | Global search |
| GET | `/api/system/health` | System health information |

Protected endpoints require a valid JWT Bearer token. Refer to the source code for the exact route configuration and supported request parameters.

## Screenshots and Demonstration

## Screenshots and Demonstration

The following screenshots showcase the main pages and functionality of OpsPilot.

### 1. Welcome Page
The landing page introduces the OpsPilot platform and its core capabilities.

![Welcome Page](screenshots/welcome.png)

### 2. Login Page
Secure user authentication and access to the application.

![Login Page](screenshots/login.png.png)

### 3. Dashboard / Overview
Centralized overview of service health, incidents, and operational statistics.

![Dashboard Overview](screenshots/dashboard.png)

### 4. Incident Management
Create, manage, assign, and track incidents through their lifecycle.

![Incidents Page](screenshots/incidents.png)

### 5. Service Management
Manage registered services and review their simulated health information.

![Services Page](screenshots/services.png)

### 6. Advanced Analytics
Review service performance, reliability metrics, incident summaries, and exportable reports.

![Analytics Page](screenshots/analytics.png)

### 7. Operations Management
Access operational modules including notifications, audit logs, and system health.

![Operations Page](screenshots/operations.png)

### 8. Global Search
Search across available operational records from a centralized interface.

![Global Search Page](screenshots/global_search.png)

## AI-Assisted Development Experience — Code0

Code0 was used as an AI-assisted development tool during the development and enhancement of OpsPilot.

It helped with understanding the existing project structure, planning feature additions, generating and refining implementation code, and reviewing changes while preserving existing application functionality.

The following are specific development activities where Code0 was used:

| No. | Development Task | How Code0 Assisted |
|---|---|---|
| 1 | Welcome / Landing Page | Assisted in developing a professional landing page while retaining the existing login and authentication flow. |
| 2 | Service and Incident Templates | Assisted in adding predefined templates while preserving the existing manual creation workflows. |
| 3 | Advanced Analytics | Assisted in developing analytics views, service performance reporting, cloud-provider-style report formats, and export functionality. |
| 4 | Operations Management | Assisted in implementing the Operations interface, Audit Log, Notification Center, Global Search, and System Health modules. |
| 5 | Backend Integration | Assisted in extending Express routes, controllers, models, and middleware to support the additional application features. |

**Verification and development approach:**

- Reviewed generated code and integrated it into the existing project.
- Preserved existing working functionality wherever possible.
- Ran the frontend and backend during development.
- Checked application pages and tested relevant workflows.
- Used Git and GitHub to track and manage development changes.

Code0 was used as a development assistant; implementation decisions, integration, and testing remained part of the development workflow.

## Testing

The following workflows can be used to verify the application:

1. Register a user and log in.
2. Create, edit, and delete a service.
3. Create an incident and update its severity and status.
4. Add notes to the incident timeline.
5. Run simulated service health checks.
6. Review dashboard statistics and analytics.
7. Export available reports.
8. Open the Operations and Global Search pages.
9. Review audit records and system health information.

## Known Limitations

- Service monitoring uses simulated readings and does not probe actual production endpoints.
- No live AWS, Azure, GCP, or Kubernetes integration is configured.
- External alert delivery through email, Slack, or PagerDuty is not configured.
- Notification generation is not yet fully implemented as an end-to-end workflow.
- Analytics are based on the current user's stored application records.
- JWT is stored in localStorage for assessment simplicity.
- Production deployment would require stronger authorization, secure cookie handling, and expanded automated testing.

## Future Enhancements

- Integrate real-time service monitoring.
- Add external cloud-provider integrations.
- Implement complete notification and alert delivery.
- Add role-based access control with granular permissions.
- Expand automated testing and deployment automation.

## Author

## Author

**Dhanashri Bondre**

- **GitHub Profile:** [@dhanashribondre06](https://github.com/dhanashribondre06)
- **Project Repository:** [OpsPilot – Intelligent DevOps Incident Management Platform](https://github.com/dhanashribondre06/opspilot-incident-management)

Thank you for reviewing my project!
---

*Developed as a software engineering assessment project using the MERN stack and AI-assisted development with Code0.*