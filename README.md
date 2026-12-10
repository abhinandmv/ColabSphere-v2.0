# ColabSphere

> A collaboration platform for developers: find teammates, post projects, chat in real time and level up through XP.

**Live:** [colabsphere.com](https://colabsphere.com)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

---

## Features

- **Project discovery:** browse, search and filter projects by tech stack, difficulty and status. Bookmark the ones you like.
- **Teams:** send and accept join requests, manage members, and delete a project only once the whole team agrees, with a 3-day retention period for members.
- **Real-time team chat:** a WebSocket chat for every project, kept in sync across server instances with Redis pub/sub.
- **XP and leaderboard:** earn XP for creating projects, joining teams and completing milestones, then climb the leaderboard.
- **Dashboard and notifications:** activity feed, notifications and file uploads in one place.
- **Dark and light themes:** a `zinc` dark mode and a `stone` light mode (see [THEME_GUIDE.md](THEME_GUIDE.md)).

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui (Radix UI), TanStack Query, React Router v6 |
| Backend | FastAPI (Python 3.12), WebSockets, SlowAPI rate limiting |
| Data | MongoDB Atlas (Motor + Beanie ODM), Redis (pub/sub and rate limits) |
| Auth | Clerk on the client; JWTs checked on the server against Clerk's public keys (JWKS) |
| Hosting | Firebase Hosting (frontend), Google Cloud Run (backend) |

## Project structure

```
.
├── src/                 # React frontend (pages, components, hooks, contexts)
├── public/              # Static assets
├── backend/
│   ├── app/
│   │   ├── api/routes/  # projects, team, chat, leaderboard, notifications, ...
│   │   ├── core/        # config and security
│   │   ├── db/          # MongoDB models and session
│   │   ├── middleware/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/           # pytest security tests
│   ├── scripts/         # seed data
│   └── Dockerfile
├── cloudbuild.yaml      # Backend deploy to Cloud Run
└── .github/workflows/   # Frontend deploy to Firebase Hosting
```

## Getting started

### Prerequisites

- Node.js 18+ and npm
- Python 3.12
- Redis, running locally or in Docker (`docker run -p 6379:6379 redis`)
- A MongoDB Atlas cluster
- A Clerk application

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then fill in the values
uvicorn app.main:app --reload --port 8001
```

The API runs at `http://localhost:8001`, with interactive docs at `http://localhost:8001/docs`. All routes live under `/api`.

### 2. Frontend

In a second terminal, from the repository root:

```bash
npm install
cp .env.example .env.local  # then fill in the values
npm run dev
```

The app runs at `http://localhost:8080`. Vite forwards `/api` requests to the backend on port 8001.

### Environment variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `MONGODB_URL` | MongoDB Atlas connection string |
| | `CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| | `CLERK_JWKS_URL` | Clerk JWKS URL, used to check tokens |
| | `CORS_ORIGINS` | Allowed frontend origins, comma-separated |
| | `REDIS_URL` | Redis connection URL |
| | `ENVIRONMENT` | `development`, `production` or `test` |
| `.env.local` | `VITE_API_URL` | Backend URL (`/api` when developing locally) |
| | `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |

Both `.env.example` files explain each value.

> **Security:** only `VITE_*` variables reach the browser, so never put secrets in `.env.local`. The backend checks Clerk tokens against Clerk's public keys, so you don't need `CLERK_SECRET_KEY` anywhere.

## Running tests

```bash
cd backend
pytest
```

The suite covers authentication, authorization, CORS, file uploads, input validation, rate limiting, security headers and WebSocket auth.

## Deployment

Every push to `main` deploys automatically:

- **Frontend:** a GitHub Action builds the app with Vite and deploys `dist/` to Firebase Hosting.
- **Backend:** Cloud Build builds `backend/Dockerfile` and deploys it to Cloud Run (`asia-south1`).

[GCP_DEPLOY.md](GCP_DEPLOY.md) has the full one-time setup.

## License

MIT. See [LICENSE](LICENSE).
