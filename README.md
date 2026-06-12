# ColabSphere

> A high-density, professional collaboration platform designed for technical teams.

ColabSphere connects developers worldwide to collaborate on projects, build portfolios, and level up through a sophisticated XP architecture. Built with a responsive dual-mode glassmorphic interface, comprehensive team mechanics, and real-time connectivity.

---

## Technical Architecture

### Frontend Infrastructure
- **Core Engine:** React 18 + Vite (TypeScript)
- **Styling Matrix:** Tailwind CSS with a custom dynamic dual-mode (`zinc` dark / `stone` light) token system
- **Component Library:** Headless Radix UI + shadcn/ui
- **State Management:** TanStack React Query
- **Routing:** React Router v6
- **Authentication:** Clerk (`@clerk/react`)

### Backend & Services
- **Primary API:** FastAPI (Python 3.13)
- **Real-time:** FastAPI WebSockets + Redis pub/sub
- **Database:** MongoDB Atlas (Motor + Beanie ODM)
- **Auth Verification:** Clerk JWT via PyJWT + JWKS
- **Rate Limiting:** SlowAPI + Redis

---

## Core Systems

- **Advanced Project Discovery:** High-performance filtering and search logic by tech stack, difficulty, and status.
- **Team Dynamics:** Consensual workflows for project deletion, 3-day retention policies for members, and dynamic invite states.
- **Gamified Progression (XP):** Event-driven XP allocation (creating projects, joining teams, completing milestones) surfacing on realtime leaderboards.
- **Dual-Mode Aesthetics:** A professional "8x Engineers" aesthetic featuring a high-contrast `zinc-950` dark mode and a warm `stone-50` light mode with dynamic semantic variable injection.

---

## Environment Setup

### 1. Prerequisites
- Python 3.11+
- Redis (running locally or via Docker)
- MongoDB Atlas cluster
- Clerk project configuration

### 2. Backend Initialization (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

**Required `.env` Variables:**
```ini
MONGODB_URL="mongodb+srv://..."
CLERK_PUBLISHABLE_KEY="pk_..."
CLERK_JWKS_URL="https://.../.well-known/jwks.json"
CORS_ORIGINS="http://localhost:5173,http://localhost:8080"
REDIS_URL="redis://localhost:6379/0"
ENVIRONMENT="development"
```

```bash
# 1. Start the Python FastAPI backend (primary)
cd backend
# Activate venv if needed: source .venv/bin/activate  (or python -m venv .venv)
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001

# API docs: http://localhost:8001/docs
# Routes live under /api (e.g. /api/projects, /api/notifications)
```

### 3. (Optional) Real-time / Legacy Node layer
Some WebSocket features may still reference the Node backend:

```bash
cd backend
npm install
npm run dev   # runs on port 8000 by default
```

### 4. Frontend

```bash
# From repository root
npm install
npm run dev
# Runs on http://localhost:8080 (Vite proxies /api to backend:8001)
```

**Important:** Make sure MongoDB and Redis are running locally before starting the backend. Copy and fill `backend/.env` (see `.env.example` guidance in root).

**Required `.env.local` Variables:**
```ini
# For local dev (with built-in Vite proxy): often no need to set VITE_API_URL
# or set VITE_API_URL="/api"
VITE_API_URL="/api"
VITE_CLERK_PUBLISHABLE_KEY="pk_..."
```

```bash
npm install
npm run dev
```
*Client available at `http://localhost:8080` (Vite). The proxy in `vite.config.ts` forwards `/api` calls to the backend on 8001.*

> **Security note:** Only `VITE_*` vars are safe for the frontend. Never store `CLERK_SECRET_KEY`, database URLs, or any secrets in `.env.local` or anywhere in the frontend. See `.env.example` for details. All secrets live in `backend/.env` and are used only server-side via JWKS verification (no secret keys are required on the backend either).

---

## Deployment Strategy

ColabSphere is optimized for distributed PaaS environments.

**Recommended Topology (current):**
- **Frontend + Backend:** Google Cloud Platform (asia-south1 / Mumbai region for compute)
- **Database:** MongoDB Atlas (US data centers)
- **Cache:** Redis (managed, e.g. on Google Cloud Memorystore or Upstash)
- **Auth:** Clerk
- **File storage:** Local `uploads/` in dev; recommend Google Cloud Storage in production

See `backend/app/main.py` and `vite.config.ts` for local dev setup (Python FastAPI on 8001, Vite proxy).

For production on Google Cloud, use Cloud Run / Compute Engine for the FastAPI app + appropriate static hosting / Cloud CDN for frontend. Update `uploads/` handling to use Google Cloud Storage buckets for scalable file storage.

---

## License

This project is licensed under the MIT License.
