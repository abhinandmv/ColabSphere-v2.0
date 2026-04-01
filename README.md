# ColabSphere

> Connect with developers worldwide and build amazing projects together.

ColabSphere is a full-stack collaboration platform for tech enthusiasts to find teammates, post projects, collaborate in real-time, and level up through an XP/leaderboard system. It features a glassmorphic UI, Clerk-powered authentication, MongoDB Atlas for storage, and a FastAPI backend.

---

## Features

- **Project Discovery** — browse, filter, and search projects by tech stack, difficulty, and status
- **Team Collaboration** — send/accept join requests, real-time team chat via WebSocket
- **XP & Leaderboard** — earn XP for creating projects, joining teams, completing milestones; compete on All Time / Monthly / Weekly leaderboards
- **Notifications** — real-time bell notifications for join requests, acceptances, and project events
- **Consensual Project Deletion** — projects can only be deleted when all team members vote to approve
- **Member Protection** — team members cannot be removed after 3 days of joining
- **Project Links** — attach GitHub, Figma, Notion, Linear, Vercel, Trello, Slack, Discord, Jira, and custom links to any project
- **Settings** — change password, manage account, and delete account via Clerk; built-in support contact

---

## Tech Stack

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + Shadcn/Radix UI |
| State | TanStack React Query |
| Routing | React Router v6 |
| Auth | Clerk (`@clerk/react`) |

### Backend
| Layer | Technology |
|---|---|
| Framework | FastAPI (Python 3.13) |
| Database | MongoDB Atlas (Motor + Beanie ODM) |
| Auth | Clerk JWT verification via PyJWT + JWKS |
| Rate Limiting | SlowAPI + Redis |
| Real-time | WebSocket (built-in FastAPI) |

---

## Prerequisites

- **Node.js** v18+
- **Python** 3.11+
- **Redis** (for rate limiting)
- A **MongoDB Atlas** account (free tier works)
- A **Clerk** account (free tier works)

### macOS quick install
```bash
brew install node python redis
brew services start redis
```

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/ColabSphere.git
cd ColabSphere
```

### 2. Backend

```bash
cd backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
```

Edit `backend/.env`:

| Variable | Description |
|---|---|
| `MONGODB_URL` | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `CLERK_PUBLISHABLE_KEY` | From Clerk Dashboard → API Keys |
| `CLERK_JWKS_URL` | From Clerk Dashboard → API Keys → Advanced → JWKS URL |
| `CORS_ORIGINS` | Comma-separated allowed origins (e.g. `http://localhost:5173`) |
| `REDIS_URL` | Redis connection string (default: `redis://localhost:6379/0`) |
| `ENVIRONMENT` | `development` \| `production` |

```bash
# Start the backend (from backend/ with venv active)
uvicorn app.main:app --reload --port 8001
```

API available at `http://localhost:8001` · Docs at `http://localhost:8001/docs`

### 3. Frontend

```bash
# From the project root
cp .env.example .env.local
```

Edit `.env.local`:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API URL (e.g. `http://localhost:8001/api`) |
| `VITE_CLERK_PUBLISHABLE_KEY` | From Clerk Dashboard → API Keys → Publishable key |

```bash
npm install
npm run dev
```

App available at `http://localhost:5173`

---

## Project Structure

```
ColabSphere/
├── src/                        # React frontend
│   ├── components/
│   │   ├── layout/             # Header, Footer
│   │   ├── notifications/      # NotificationDropdown
│   │   ├── onboarding/         # OnboardingWizard
│   │   └── ui/                 # Shadcn components
│   ├── contexts/
│   │   └── AuthContext.tsx     # Clerk wrapper, syncs backend user
│   ├── lib/
│   │   ├── api.ts              # API client (token-injected)
│   │   ├── types.ts            # TypeScript interfaces
│   │   └── transformers.ts     # snake_case ↔ camelCase helpers
│   └── pages/                  # All route pages
│
├── backend/
│   └── app/
│       ├── api/routes/         # FastAPI route handlers
│       ├── core/               # Config, security, XP engine
│       └── db/                 # Beanie models, Motor session
│
├── .env.example                # Frontend env template
└── backend/.env.example        # Backend env template
```

---

## XP System

| Action | XP Earned |
|---|---|
| Create a project | +20 |
| Join a team | +15 |
| Accept a join request | +10 |
| Upload a file | +5 |
| Complete onboarding | +25 |
| Every 10 messages sent | +5 |
| Complete a project | +100 |

**Levels:** Rookie (0) → Builder (100) → Collaborator (300) → Architect (600) → Legend (1000+)

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please open an issue first for major changes.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
