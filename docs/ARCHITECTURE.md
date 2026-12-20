# Architecture notes

## Request lifecycle
1. React page invokes an API method through the shared Axios client.
2. Axios attaches the JWT from localStorage when present.
3. Express route applies `protect` middleware for private resources.
4. Controller validates input and scopes database queries to `req.user._id`.
5. Mongoose reads/writes MongoDB documents.
6. Controller returns a JSON response; central error middleware normalizes unexpected errors.

## Data model
- User: identity, email, password hash, role.
- Service: owner, environment, endpoint label, simulated status/latency/uptime, creator.
- Incident: service reference, severity, status, assignee, source, creator, embedded event timeline and resolution timestamp.

## Security boundaries
- Passwords are bcrypt-hashed with cost 12 and excluded from default query projections.
- JWT is signed with an environment secret and expires after 12 hours.
- All service/incident reads and mutations are scoped to the authenticated user's ID.
- Helmet, rate limiting, JSON size limit and configured CORS are enabled.
- This is an assessment-grade implementation, not a production security certification.
