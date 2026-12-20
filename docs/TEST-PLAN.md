# OpsPilot Test Plan

## Preconditions
- MongoDB connection configured in `server/.env`.
- API and Vite client running.
- Demo data seeded or a fresh user registered.

## Test cases

| ID | Area | Steps | Expected result |
|---|---|---|---|
| AUTH-01 | Register | Submit name, valid email and password >= 8 chars | 201 response, JWT and user returned |
| AUTH-02 | Register validation | Submit missing field or short password | 400 response with message |
| AUTH-03 | Login | Submit valid credentials | 200 response and JWT |
| AUTH-04 | Login failure | Submit incorrect password | 401 response |
| AUTH-05 | Protected route | Call services without token | 401 response |
| SVC-01 | Create service | Submit name, owner and environment | Service stored and returned |
| SVC-02 | Duplicate service | Create same name for same user | 409 duplicate response |
| SVC-03 | Update service | Change owner/environment | Updated service returned |
| SVC-04 | Delete guard | Delete service with active incident | 409 response; service remains |
| SVC-05 | Simulate | Trigger health simulation | Service health, latency and check timestamp updated |
| INC-01 | Create incident | Valid title and owned service | Incident with initial timeline event created |
| INC-02 | Invalid service | Submit service ID not owned | 400 response |
| INC-03 | Status | Change incident to investigating/resolved | Status and event timeline updated |
| INC-04 | Add event | Add a non-empty note | Timeline contains note and actor |
| INC-05 | Delete | Delete owned incident | 200 response; record removed |
| DATA-01 | Tenant isolation | User A requests User B record ID | 404; no cross-user access |
| DASH-01 | Analytics | Create/resolve incidents and refresh dashboard | Counts reflect database records |

## Evidence to capture
- API health response.
- Successful login and dashboard.
- Service creation and simulated status.
- Incident create/update/timeline.
- Analytics screen.
- Browser console and server logs showing no unhandled errors.

Record actual results, date and environment. Do not mark a case passed until it has been executed.
