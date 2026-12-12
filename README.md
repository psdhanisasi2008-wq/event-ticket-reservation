# Eventora — Event Ticket Reservation System

Eventora is a responsive event discovery and ticket reservation application. It
provides a React interface and a separate Express API for authentication, event
management, and reservations. Reservations do not collect or process payment.

## Project status

The backend API, its automated tests, and the Docker setup are implemented.
Cloud deployment has not been performed. The frontend is not yet fully connected
to the backend: event browsing still uses local sample data, and booking and
event-management screens are not end-to-end integrated with the backend API.
See [Current limitations](#current-limitations).

## Problem statement

Event discovery and ticket reservations need a clear, secure flow for finding
events and reserving available seats without requiring online payment. Eventora
provides a responsive event experience and a backend designed to enforce
authenticated reservations, admin-managed listings, and inventory consistency.
The frontend-to-backend integration is still in progress.

## Features

- Register and log in with JWT authentication.
- Browse and search sample events in the responsive React interface.
- Backend APIs for public event search, category/date filtering, pagination,
  sorting, and admin event management.
- Backend reservation APIs with availability checks, concurrency-safe inventory
  updates, unique booking references, booking history, and cancellation.
- Role-based admin authorization and read-only admin booking endpoints.
- Jest/Supertest tests using an isolated MongoDB Memory Server replica set.
- Multi-stage Docker images with a Node.js API and Nginx-served frontend.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, JavaScript, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express, JavaScript ES modules, Mongoose, JWT, bcrypt |
| Database | MongoDB (Atlas-compatible) |
| Testing | Jest, Supertest, MongoDB Memory Server |
| Containers | Docker, Docker Compose, Nginx |
| Planned hosting | Vercel (frontend), Render (backend), MongoDB Atlas |

## Architecture

The frontend and backend are independent applications. The frontend is a Vite
single-page application; production Docker builds serve its static assets with
Nginx. The Express API owns authentication, validation, authorization, event
operations, and reservation inventory logic. MongoDB stores application data.
Docker Compose connects the frontend and API; it does not run MongoDB.

### Repository structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/       # Environment and database configuration
│   │   ├── controllers/  # HTTP request handlers
│   │   ├── middleware/   # Authentication, validation protection, errors
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API route declarations
│   │   ├── services/     # Business logic
│   │   └── utils/        # Shared validation and helpers
│   └── tests/
│       ├── api/
│       └── unit/
├── docs/                 # API, environment, development, and Docker guides
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/         # Local sample event data
│   │   ├── pages/
│   │   └── services/
│   └── nginx.conf
├── .github/workflows/    # Backend and frontend CI
├── docker-compose.yml
└── README.md
```

## Screenshots

Screenshots have not been captured for this repository yet.

## Local development

Requirements: Node.js 22, npm, and access to a MongoDB database for running the
API locally. Automated backend tests use an isolated in-memory replica set and
do not use the development database.

### Backend

From the repository root, install dependencies and create a private local
environment file:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Set `MONGO_URI` to a development MongoDB connection string and set `JWT_SECRET`
to a strong, private value in `backend/.env`. Then start the API:

```powershell
npm run dev
```

The API listens at `http://localhost:5000` by default. Check
`http://localhost:5000/api/health` for service/database health.

### Frontend

In a second terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Vite starts at `http://localhost:5173`. Set `VITE_API_BASE_URL` in
`frontend/.env` to the browser-reachable API base URL, normally
`http://localhost:5000/api`. The API's `FRONTEND_URL` must allow the frontend's
origin.

### Environment variables

`backend/.env.example`, `frontend/.env.example`, and the root `.env.example`
provide templates. Never place real credentials in an example file or commit an
actual `.env` file.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | Backend | API listen port; defaults to `5000`. |
| `MONGO_URI` | Backend / Compose | MongoDB connection string. Use a separate development database; Compose expects Atlas or another reachable MongoDB server. |
| `JWT_SECRET` | Backend / Compose | Private JWT signing secret; required in production. |
| `JWT_EXPIRES_IN` | Backend / Compose | Token lifetime; defaults to `7d`. |
| `FRONTEND_URL` | Backend / Compose | Allowed frontend origin for CORS. `CLIENT_URL` is supported as a compatibility fallback. |
| `TRUST_PROXY` | Backend / Compose | Enable only when deployed behind a trusted reverse proxy. |
| `VITE_API_BASE_URL` | Frontend / Compose | API base URL compiled into the browser application. It must be reachable from the user's browser. |
| `BACKEND_PORT` | Compose | Host port mapped to backend port `5000`. |
| `FRONTEND_PORT` | Compose | Host port mapped to Nginx port `8080` (defaults to host port `8081`). |

## Testing and quality checks

Run backend tests from `backend/`:

```powershell
npm ci
npm test
```

The suite includes unit and API integration tests. MongoDB Memory Server starts
a replica set for database transaction and concurrency coverage; its MongoDB
binary may need to be downloaded on the first run. Tests generate their own
test-only JWT secret and do not connect to `MONGO_URI`.

Run frontend checks from `frontend/`:

```powershell
npm ci
npm run lint
npm run build
```

GitHub Actions runs the backend tests and frontend lint/build on pushes and pull
requests targeting `main`.

## Docker

Copy the root environment template and provide `MONGO_URI` and a strong
`JWT_SECRET`:

```powershell
Copy-Item .env.example .env
docker compose up --build -d
```

Open `http://localhost:8081` for the frontend and
`http://localhost:5000/api/health` for the API. Review
[Docker setup](docs/docker.md) for configuration, health checks, and shutdown.
MongoDB is external to Compose. Do not set `VITE_API_BASE_URL` to an internal
Compose service name: browsers need a host-reachable API URL.

## API documentation

- [Authentication API](docs/authentication.md)
- [Event APIs](docs/events-api.md)
- [Booking APIs](docs/bookings-api.md)
- [Environment and development guide](docs/development.md)
- [Docker setup](docs/docker.md)

The API is mounted under `/api`. Admin endpoints require a JWT for a user with
the `admin` role. Registration creates ordinary `user` accounts; admin accounts
must be provisioned through a trusted administrative process.

## Deployment architecture

The target hosting arrangement is a Vercel static frontend, a Render-hosted
Node.js API, and MongoDB Atlas. **No production deployment has been completed
or verified; live URLs are not available.**

### Vercel frontend

Create a Vercel project with the frontend root directory set to `frontend`.
`frontend/vercel.json` declares the Vite build command, `dist` output directory,
and SPA fallback. Configure `VITE_API_BASE_URL` in the Vercel project
environment settings to the public HTTPS Render API URL ending in `/api`.
Vercel production builds fail if that variable is missing, invalid, or points
to a local address. This variable is public client configuration, not a secret.

### Render backend

Create a Render Web Service using the Docker runtime, with `backend` as the
service root and its existing `Dockerfile`. The image runs `npm start`, listens
on the `PORT` provided by Render (defaulting to `5000` for local containers),
and handles `SIGTERM`. Set the health check path to `/api/health`.
Configure these values in Render's environment settings:

- `NODE_ENV=production`
- `MONGO_URI` — the Atlas connection string; do not put it in source control.
- `JWT_SECRET` — a strong, randomly generated secret.
- `FRONTEND_URL` — the exact deployed Vercel origin, with no wildcard.
- `JWT_EXPIRES_IN` — optional; defaults to `7d`.
- `TRUST_PROXY=true` when using Render's trusted reverse proxy.

The API does not start in production when it cannot connect to MongoDB, and its
health endpoint reports `503` while the database is disconnected.

### MongoDB Atlas

Use an Atlas cluster that supports replica-set transactions. Create a dedicated
database user with `readWrite` access only to the application's database, and
allow network access from the backend hosting service. Store the URI only in
Render's environment settings. Reservation and cancellation transactions have
passed against the MongoDB Memory Server replica set; Atlas transaction behavior
has not been verified.

### Deployment verification status

Production health, database connectivity, authentication, event/booking APIs,
CORS, and browser workflows remain unverified until the provider services are
created and configured. The frontend event and booking screens are not fully
integrated with the backend; see [Current limitations](#current-limitations).

## Security

- Passwords are hashed with bcrypt; authentication uses signed JWTs.
- Protected routes enforce authentication and role checks.
- Request validation, ObjectId validation, field allowlists, and Mongo query
  protections are used by the API.
- Helmet, restricted CORS, authentication rate limiting, and centralized error
  handling are configured.
- Reservations calculate totals from the event's stored ticket price and use
  atomic inventory changes inside MongoDB transactions.
- Keep secrets in environment variables, use HTTPS in production, and restrict
  database network access. No payment data is collected or processed.

## Current limitations

- The event pages currently render local sample event data; they do not yet
  fetch the backend event list and detail APIs.
- Frontend event-management and booking flows are not fully connected to the
  backend. Some frontend service paths and HTTP methods do not match the
  backend contracts; use the API documentation as the source of truth.
- Dashboard summary values are not a complete live view of persisted backend
  data.
- Admin-user provisioning is not exposed as a public API.
- Real MongoDB Atlas connectivity and cloud deployment require operator-provided
  configuration and have not been verified here.
- Reservations are not purchases: there is no payment gateway or payment
  processing.
