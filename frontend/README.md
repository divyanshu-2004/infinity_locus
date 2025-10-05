# Frontend (Campus Event Platform)

Quick run instructions for development and Docker.

Development (fast, with hot reload):

```bash
cd frontend
npm install
npm run dev
# opens at http://localhost:3000
```

Notes:
- The CRA dev server proxies unknown requests to the `proxy` value in `package.json`. For local dev the project uses `http://localhost:5000` so run the backend locally to use API features.
- Use `.env` with REACT_APP_* variables to override API endpoints in dev.

Docker (production-like static build served by nginx):

```bash
# from project root
# builds mongo, backend, frontend and serves frontend at http://localhost:3000
docker compose up --build
```

Important Docker networking notes:
- The compose setup builds the frontend static bundle with REACT_APP_API_URL set to `http://backend:5000/api` so the frontend container talks to the backend container by service name.
- If you change the service name or ports, update `docker-compose.yml` accordingly.

Troubleshooting:
- If Docker isn't installed, install it first (platform instructions vary).
- If frontend shows API errors when running with Docker, check `docker compose logs backend` and `docker compose logs frontend`.
