# ColabSphere — Google Cloud Platform Deployment Guide
## GitHub-Connected, Auto-Deploy on Every Push

**What this guide sets up:**
- Every `git push` to `main` automatically redeploys both frontend and backend
- No manual steps needed after the initial setup
- Backend (Python/FastAPI) → Google Cloud Run (via Cloud Build)
- Frontend (React/Vite) → Firebase Hosting (via GitHub Actions)
- Database → MongoDB Atlas (stays external, no changes needed)
- Auth → Clerk (stays external, no changes needed)

> **Note:** This repo previously documented a Node.js/Express backend. The backend
> is now **FastAPI (Python 3.12)**, containerized with `backend/Dockerfile` and
> deployed as a container to Cloud Run. The old Node instructions have been removed.

---

## How It Works (Big Picture)

```
You push to GitHub (main branch)
        │
        ├──▶ Cloud Build detects the push
        │         └── builds Docker image of backend (./backend)
        │         └── pushes image to Artifact Registry
        │         └── deploys new revision to Cloud Run
        │
        └──▶ GitHub Actions detects the push
                  └── runs npm run build (Vite)
                  └── deploys dist/ to Firebase Hosting
```

---

## Files Already In The Repo

You do **not** need to create these — they ship with the project:

| File | Purpose |
|---|---|
| `backend/Dockerfile` | Python 3.12 slim image running `uvicorn app.main:app` on port 8080 |
| `backend/.dockerignore` | Keeps `.env`, tests, etc. out of the image |
| `cloudbuild.yaml` | Cloud Build pipeline: build → push → deploy to Cloud Run (**asia-south1**) |

**One-time prerequisites on GCP (CLI or console):**

```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# Artifact Registry repo (region must match cloudbuild.yaml: asia-south1)
gcloud artifacts repositories create colabsphere-repo \
  --repository-format=docker \
  --location=asia-south1 \
  --description="ColabSphere container images"
```

Then connect the repo to Cloud Build (Cloud Build → Triggers → Connect Repository,
GitHub App auth) and create a push-to-`main` trigger pointing at `cloudbuild.yaml`.
Grant the Cloud Build service account the **Cloud Run Admin**, **Service Account
User**, and **Artifact Registry Writer** roles (Cloud Build → Settings toggles).

---

## Part 1 — Backend Environment Variables (Cloud Run)

After the first deploy (or before it, via "Edit & Deploy New Revision"):

1. Go to [console.cloud.google.com/run](https://console.cloud.google.com/run)
2. Click `colabsphere-backend` → **"Edit & Deploy New Revision"**
3. Under **"Variables & Secrets"**, add:

| Variable | Value |
|---|---|
| `MONGODB_URL` | `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/colabsphere?retryWrites=true&w=majority` |
| `CLERK_JWKS_URL` | `https://your-clerk-domain.clerk.accounts.dev/.well-known/jwks.json` |
| `CORS_ORIGINS` | your Firebase URL(s), comma-separated, **no trailing slash** |
| `ENVIRONMENT` | `production` |
| `GHOST_COMMUNITY_ID` | *(optional)* defaults to `ghost-colabsphere-community` |

4. Click **"Deploy"** and wait for the green checkmark.

**Where to find your Clerk JWKS URL:** Clerk dashboard → your app → API Keys →
JWKS URL (looks like `https://clerk.your-app.dev/.well-known/jwks.json`).

---

## Part 2 — Frontend (Firebase Hosting + GitHub Actions)

`.github/workflows/firebase-hosting-merge.yml` is already in the repo and runs
`npm ci && npm run build` on every push to `main`, then deploys `dist/`.

Repository secrets it needs (GitHub → Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | your Clerk publishable key (`pk_live_…`) |
| `VITE_GA_MEASUREMENT_ID` | *(optional)* Google Analytics ID |
| `FIREBASE_TOKEN` | Firebase CI token (`firebase login:ci`) |

The build injects `VITE_API_URL` (your Cloud Run URL) directly in the workflow file.

### Caching (firebase.json)

- `/assets/**` → `public, max-age=31536000, immutable` (hashed filenames, safe forever)
- `/index.html`, `/logo-mark.svg`, `/favicon.ico` → `no-cache` (always fresh)

---

## Part 3 — Test the Full Auto-Deploy Flow

```bash
git commit --allow-empty -m "test: trigger pipelines"
git push origin main
```

- **Backend:** Cloud Build → Builds shows the run (~3–5 min). Cloud Run keeps the
  previous revision serving if a build fails — deploys are never half-applied.
- **Frontend:** GitHub → Actions shows the run (~2–3 min). If `npm run build`
  fails, the previous site stays live.

---

## Part 4 — Community Starter Projects (automatic)

The landing page has an **"Adopt a project"** section that lists community starter
projects — open projects the **first joiner automatically becomes the owner of**
(+20 XP bonus). They live in MongoDB owned by a transparent **"ColabSphere
Community"** account.

**No manual step needed:** the backend seeds them automatically on every startup
(idempotent — missing starters are created, unclaimed ones refreshed, adopted ones
untouched). Watch for `Ghost community user ready` in the Cloud Run logs after the
first deploy.

Prefer to run it manually anyway (e.g. to seed before the first deploy):

```bash
# From the project root — one-time, from any machine with Python 3.12+
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# Atlas connection string (same value as Cloud Run's MONGODB_URL)
MONGODB_URL="mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/colabsphere?retryWrites=true&w=majority" \
  python -m scripts.seed_projects
```

What it does:

- Creates the transparent `ColabSphere Community` user (excluded from the leaderboard)
- Creates 8 starter projects across difficulties (or refreshes the ones still unclaimed)
- **Never touches** a starter project that a real user has already adopted
- Safe to run again at any time (idempotent)

After seeding, the landing page section and the "Open to adopt" badges fill in
automatically on the next page load — no frontend change needed. The manual run
is optional; startup seeding keeps everything in sync regardless.

> **Adoption flow (for reference):** joining a starter project skips the approval
> cycle. The first joiner atomically becomes the owner (+20 XP `became_owner`
> bonus); later joiners are accepted instantly while slots remain, and the project
> closes automatically when full.

---

## Part 5 — Custom Domain (Optional)

### Frontend custom domain on Firebase

1. [console.firebase.google.com](https://console.firebase.google.com) → Hosting → **"Add custom domain"**
2. Enter your domain → Firebase shows the DNS records (TXT to verify, then A records)
3. Add the records at your DNS provider → verify (up to 24 h to propagate)
4. Firebase provisions SSL automatically. Repeat for `www.`

### Backend custom domain on Cloud Run

```bash
gcloud beta run domain-mappings create \
  --service colabsphere-backend \
  --domain api.yourdomain.com \
  --region asia-south1
```

Add the output CNAME at your DNS provider.

### After custom domains go live — update:

1. `.github/workflows/firebase-hosting-merge.yml` → `VITE_API_URL: https://api.yourdomain.com/api`
2. Cloud Run → `CORS_ORIGINS: https://yourdomain.com,https://www.yourdomain.com`
3. Clerk → Domains → add both frontend URLs

Then push; the auto-deploy picks everything up.

---

## Part 6 — Logs, Monitoring & Rollback

### Backend logs (Cloud Run)
console.cloud.google.com/run → `colabsphere-backend` → **Logs** tab

### Build history (Cloud Build)
console.cloud.google.com/cloud-build/builds

### Frontend logs (Firebase Hosting)
console.firebase.google.com → Hosting → usage + release history

### Rollback
- **Backend:** Cloud Run → Revisions → pick the last good one → **Manage Traffic** → 100%
- **Frontend:** Firebase Hosting → Release history → **Rollback**

---

## Troubleshooting

**Cloud Build fails with "permission denied" pushing to Artifact Registry**
- Grant the Cloud Build service account `roles/artifactregistry.writer`:
  `gcloud projects add-iam-policy-binding YOUR_PROJECT_ID --member="serviceAccount:YOUR_PROJECT_NUMBER@cloudbuild.gserviceaccount.com" --role="roles/artifactregistry.writer"`

**Cloud Build fails deploying to Cloud Run**
- Cloud Build → Settings: enable the **Cloud Run** and **Service Accounts** toggles

**Cloud Run container crashes on startup**
- Cloud Run → Logs → usually a missing env var. Required: `MONGODB_URL`, `CLERK_JWKS_URL`
- The container must listen on `PORT` (the Dockerfile defaults it to 8080 — correct for Cloud Run)

**GitHub Actions fails on `npm run build`**
- Check the Actions log; usually a missing secret (`VITE_CLERK_PUBLISHABLE_KEY`)

**Website loads but API calls fail (CORS error)**
- Set `CORS_ORIGINS` in Cloud Run to exactly the Firebase URL — no trailing slash
- Changing env vars deploys a new revision automatically

**WebSocket (team chat) disconnects**
- Cloud Run supports WebSockets natively. With multiple instances run:
  `gcloud run services update colabsphere-backend --session-affinity --region asia-south1`

**Auth (Clerk) not working on the deployed site**
- Confirm `VITE_CLERK_PUBLISHABLE_KEY` is the live key (`pk_live_...`)
- Confirm the Firebase URL is added to Clerk's allowed origins

**"Adopt a project" section is empty**
- Check Cloud Run logs for `Ghost community user ready` — startup seeding creates
  the starters automatically. If seeding failed, the log shows
  `Starter-project seeding failed` with the reason (usually a DB connection issue).

---

## Environment Variables — Full Reference

### Backend (Cloud Run console)

| Variable | Description |
|---|---|
| `MONGODB_URL` | MongoDB Atlas connection string |
| `CLERK_JWKS_URL` | Clerk JWKS URL for JWT verification |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins |
| `ENVIRONMENT` | `production` |
| `GHOST_COMMUNITY_ID` | *(optional)* owner id for starter projects, default `ghost-colabsphere-community` |

### Frontend (GitHub Actions workflow + GitHub Secrets)

| Variable | Where to set it |
|---|---|
| `VITE_API_URL` | Directly in `.github/workflows/firebase-hosting-merge.yml` |
| `VITE_CLERK_PUBLISHABLE_KEY` | GitHub repo → Settings → Secrets → Actions |
| `VITE_GA_MEASUREMENT_ID` | GitHub repo → Settings → Secrets → Actions (optional) |
| `FIREBASE_TOKEN` | GitHub repo → Settings → Secrets → Actions |

---

## Estimated Monthly Cost

| Resource | Free Tier Limit | Cost Beyond Free Tier |
|---|---|---|
| Cloud Run | 2M requests/month, 360,000 GB-sec | ~$0.40/million requests |
| Cloud Build | 120 build-minutes/day | $0.003/build-minute |
| Artifact Registry | 0.5 GB storage | $0.10/GB/month |
| Firebase Hosting | 10 GB storage, 360 MB/day transfer | $0.026/GB transfer |
| MongoDB Atlas | M0 Free cluster | $0 |
| Clerk | 10,000 MAUs | Pay per user above limit |
| **Total (low traffic)** | | **$0/month** |
