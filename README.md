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
- **Real-Time Layer:** Node.js/Express + WebSockets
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
- Node.js v18+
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
CORS_ORIGINS="http://localhost:5173"
REDIS_URL="redis://localhost:6379/0"
ENVIRONMENT="development"
```

```bash
# Initialize API
uvicorn app.main:app --reload --port 8001
```
*API Reference available at `http://localhost:8001/docs`*

### 3. Real-Time Layer (Node.js)

```bash
cd backend/src
npm install
node app.js
```

### 4. Frontend Client

```bash
# From repository root
cp .env.example .env.local
```

**Required `.env.local` Variables:**
```ini
VITE_API_URL="http://localhost:8001/api"
VITE_CLERK_PUBLISHABLE_KEY="pk_..."
```

```bash
npm install
npm run dev
```
*Client available at `http://localhost:5173`*

---

## Deployment Strategy

ColabSphere is optimized for distributed PaaS environments.

**Recommended Topology:**
- **Frontend:** Vercel (zero-config Vite deployment)
- **Primary API + WebSockets:** Railway or Render
- **Database:** MongoDB Atlas
- **Cache:** Upstash Redis or Railway Redis Plugin

For detailed production configurations, reference the `railway.toml` and `nixpacks.toml` deployment specifications in the repository root.

---

## License

This project is licensed under the MIT License.
