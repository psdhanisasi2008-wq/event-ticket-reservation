# Docker development and production containers

The Compose stack builds a Node.js API image and a static React site served by
unprivileged Nginx. MongoDB is not containerized; the API connects to the MongoDB
Atlas URI supplied as `MONGO_URI`.

## Start the stack

1. Copy the root `.env.example` to `.env`.
2. Set `MONGO_URI` to the MongoDB Atlas connection string and `JWT_SECRET` to a
   strong, random secret. Keep `.env` private; it is ignored by Git and excluded
   from both Docker build contexts.
3. Keep `FRONTEND_URL` set to the browser-visible frontend origin. Its local
   default is `http://localhost:8081`.
4. Run `docker compose up --build -d`.

Open `http://localhost:8081`. The frontend API URL is injected at build time
through `VITE_API_BASE_URL`, which must be reachable by the user's browser. For
local Compose it defaults to `http://localhost:5000/api`; do not set it to the
internal Compose hostname.

Check `http://localhost:5000/api/health` for API and database connection status.
Compose health checks confirm that the API endpoint and frontend HTTP server
respond; inspect the health response for Atlas connectivity.

## Configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend listening port; Compose uses `5000` inside the container. |
| `MONGO_URI` | Required MongoDB Atlas connection string. |
| `JWT_SECRET` | Required private signing secret; never bake it into an image. |
| `JWT_EXPIRES_IN` | JWT lifetime, defaults to `7d`. |
| `FRONTEND_URL` | Allowed browser origin for backend CORS. `CLIENT_URL` remains a compatibility fallback. |
| `TRUST_PROXY` | Set to `true` only when the API is behind a trusted reverse proxy. |
| `VITE_API_BASE_URL` | Public API base URL compiled into the frontend build. |
| `BACKEND_PORT` | Host port mapped to backend port `5000`. |
| `FRONTEND_PORT` | Host port mapped to Nginx port `8080`. |

Build the images independently with `docker compose build backend frontend`.
Stop the containers with `docker compose down`.
