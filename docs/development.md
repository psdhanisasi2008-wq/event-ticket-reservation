# Development, testing, and environment

## Requirements

- Node.js 22 and npm.
- MongoDB access for running the backend application locally.
- Docker and Docker Compose only when using the container workflow.

Install dependencies independently in each application:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Set `MONGO_URI` and `JWT_SECRET` in `backend/.env`, then run `npm run dev`.
The backend loads environment variables from its current working directory.
Never commit `.env` files.

In another terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `frontend/.env` if the API is not at
`http://localhost:5000/api`. Set the backend `FRONTEND_URL` to the frontend
origin (Vite defaults to `http://localhost:5173`).

## Tests

Run the backend suite from `backend/` with `npm test`. Jest runs in-band and
uses MongoDB Memory Server in replica-set mode for API and transaction tests.
The suite creates its own test-only JWT secret and does not read the configured
development `MONGO_URI`. MongoDB Memory Server may download its binary the first
time it runs.

Run frontend checks from `frontend/`:

```powershell
npm run lint
npm run build
```

## Environment reference

| Variable | Description |
| --- | --- |
| `NODE_ENV` | Runtime environment. Production startup requires the database URI, JWT secret, and frontend origin. |
| `PORT` | Backend port; defaults to `5000`. |
| `MONGO_URI` | Connection string for the selected MongoDB database. |
| `JWT_SECRET` | Private JWT signing secret. |
| `JWT_EXPIRES_IN` | Token lifetime; defaults to `7d`. |
| `FRONTEND_URL` | CORS allowlisted frontend origin. `CLIENT_URL` is retained as a fallback. |
| `TRUST_PROXY` | Trust proxy headers only when behind a trusted reverse proxy. |
| `VITE_API_BASE_URL` | Browser-visible API URL embedded during Vite build. |
| `BACKEND_PORT`, `FRONTEND_PORT` | Optional host port mappings for Compose. |

The root `.env.example` is for Docker Compose. Use
`backend/.env.example` for local API development and
`frontend/.env.example` for local Vite configuration.
