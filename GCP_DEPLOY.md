# ColabSphere — Google Cloud Platform Deployment Guide
## GitHub-Connected, Auto-Deploy on Every Push

**What this guide sets up:**
- Every `git push` to `main` automatically redeploys both frontend and backend
- No manual steps needed after the initial setup
- Backend (Node.js/Express) → Google Cloud Run (via Cloud Build)
- Frontend (React/Vite) → Firebase Hosting (via GitHub Actions)
- Database → MongoDB Atlas (stays external, no changes needed)
- Auth → Clerk (stays external, no changes needed)

---

## How It Works (Big Picture)

```
You push to GitHub (main branch)
        │
        ├──▶ Cloud Build detects the push
        │         └── builds Docker image of backend
        │         └── pushes image to Artifact Registry
        │         └── deploys new revision to Cloud Run
        │
        └──▶ GitHub Actions detects the push
                  └── runs npm run build (Vite)
                  └── deploys dist/ to Firebase Hosting
```

---

## Files You Need to Add to the Repo

Before setting anything up on GCP, you need to add 3 files to your project.
Do this first so they exist in GitHub when you connect the services.

### File 1 — `backend/Dockerfile`

This tells Google Cloud how to package your Node.js backend into a container.

Create the file `backend/Dockerfile` with exactly this content:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 8080
ENV PORT=8080
CMD ["node", "src/app.js"]
```

**What each line does:**
- `FROM node:20-alpine` — use a small, official Node.js 20 image as the base
- `WORKDIR /app` — all commands run inside the `/app` folder in the container
- `COPY package*.json ./` — copy dependency files first (Docker caches this layer)
- `RUN npm install --production` — install only production dependencies
- `COPY . .` — copy all backend source code
- `EXPOSE 8080` — document that the app uses port 8080
- `ENV PORT=8080` — set the PORT environment variable (Cloud Run sends traffic to this port)
- `CMD ["node", "src/app.js"]` — command to start the server

> **Important:** Make sure your `src/app.js` listens on `process.env.PORT || 8080`.
> If it currently has a hardcoded port like `3000`, update it to:
> `const PORT = process.env.PORT || 8080;`
> `app.listen(PORT, ...)`

---

### File 2 — `backend/.dockerignore`

This tells Docker which files to skip when building the image (keeps it small and secure).

Create the file `backend/.dockerignore` with exactly this content:

```
node_modules
.env
.env.*
.env.local
uploads
*.log
.git
.gitignore
README.md
```

---

### File 3 — `cloudbuild.yaml`

This is the build pipeline. Cloud Build reads this file and knows exactly what to do
when you push code to GitHub.

Create the file `cloudbuild.yaml` in the **project root** (not inside backend/) with this content:

```yaml
steps:
  # Step 1: Build the Docker image from the backend folder
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-t'
      - 'us-central1-docker.pkg.dev/$PROJECT_ID/colabsphere-repo/backend:$COMMIT_SHA'
      - '-t'
      - 'us-central1-docker.pkg.dev/$PROJECT_ID/colabsphere-repo/backend:latest'
      - './backend'

  # Step 2: Push the image to Artifact Registry
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - '--all-tags'
      - 'us-central1-docker.pkg.dev/$PROJECT_ID/colabsphere-repo/backend'

  # Step 3: Deploy the new image to Cloud Run
  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    entrypoint: gcloud
    args:
      - 'run'
      - 'deploy'
      - 'colabsphere-backend'
      - '--image'
      - 'us-central1-docker.pkg.dev/$PROJECT_ID/colabsphere-repo/backend:$COMMIT_SHA'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--quiet'

images:
  - 'us-central1-docker.pkg.dev/$PROJECT_ID/colabsphere-repo/backend:$COMMIT_SHA'
  - 'us-central1-docker.pkg.dev/$PROJECT_ID/colabsphere-repo/backend:latest'

options:
  logging: CLOUD_LOGGING_ONLY
```

**What each step does:**
- `$PROJECT_ID` — Cloud Build automatically fills this in with your GCP project ID
- `$COMMIT_SHA` — Cloud Build fills this in with the Git commit hash (e.g. `a3f9c2d`)
  This means every deployment is tied to a specific commit — easy to roll back
- Step 1 builds the Docker image using your `backend/Dockerfile`
- Step 2 pushes the image to Artifact Registry (GCP's private container registry)
- Step 3 tells Cloud Run to use the new image

---

### Commit and push these 3 files to GitHub

```bash
git add backend/Dockerfile backend/.dockerignore cloudbuild.yaml
git commit -m "feat: add GCP deployment config"
git push origin main
```

---

## Part 1 — Set Up the Backend (Cloud Run + Cloud Build)

### Step 1.1 — Create a Google Cloud Account and Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Sign in with your Google account
3. If this is your first time, you'll be prompted to activate a free trial
   ($300 credit, no charges until you manually upgrade)
4. At the very top of the page you'll see a project dropdown that says **"My First Project"**
   or similar — click on it
5. In the popup window, click **"New Project"** (top right of the popup)
6. Fill in:
   - **Project name:** `colabsphere`
   - **Project ID:** GCP auto-generates this — it might look like `colabsphere-483920`
     **Write this ID down.** You'll use it in multiple places.
7. Click **Create**
8. Wait a few seconds, then click the project dropdown again and select `colabsphere`
   to make sure you're now working inside that project

---

### Step 1.2 — Enable Billing

Cloud Run requires a billing account (even on the free tier). You won't be charged
during normal development traffic.

1. In the left sidebar, click the **≡ (hamburger menu)** → scroll down to **Billing**
2. Click **Link a billing account**
3. If you don't have one, click **Create billing account** and enter a credit/debit card
4. After linking, go back to the project

---

### Step 1.3 — Enable Required APIs

APIs are GCP services that need to be "turned on" before you can use them.
You only do this once per project.

1. In the left sidebar click **APIs & Services** → **Library**
2. Search for and enable each of these (click the service name, then click **Enable**):
   - **Cloud Run API**
   - **Cloud Build API**
   - **Artifact Registry API**

   Alternatively, if you have the Google Cloud CLI installed locally, run:
   ```bash
   gcloud services enable \
     run.googleapis.com \
     cloudbuild.googleapis.com \
     artifactregistry.googleapis.com
   ```

---

### Step 1.4 — Install the Google Cloud CLI (gcloud)

The CLI lets you run GCP commands from your terminal. You need it for a few
one-time setup steps.

**macOS:**
```bash
brew install --cask google-cloud-sdk
```

**Or download the installer** from:
[cloud.google.com/sdk/docs/install](https://cloud.google.com/sdk/docs/install)

After installing, log in and set your project:

```bash
# Open a new terminal after installing, then:
gcloud auth login
# A browser window opens — log in with your Google account

gcloud config set project YOUR_PROJECT_ID
# Replace YOUR_PROJECT_ID with the ID you wrote down in Step 1.1
# Example: gcloud config set project colabsphere-483920
```

Verify it worked:
```bash
gcloud config get project
# Should print your project ID
```

---

### Step 1.5 — Create an Artifact Registry Repository

Artifact Registry is where GCP stores your Docker images (like a private Docker Hub).

Run this command in your terminal:

```bash
gcloud artifacts repositories create colabsphere-repo \
  --repository-format=docker \
  --location=asia-south1 \
  --description="ColabSphere container images"
```

You should see: `Created repository [colabsphere-repo]`

> **Why `us-central1`?** It's the most commonly used GCP region with the broadest
> service availability and reasonable global latency. You can pick a region closer
> to your users if you prefer (e.g. `europe-west1` for Europe).

---

### Step 1.6 — Do the First Cloud Run Deployment Manually

Cloud Build needs an existing Cloud Run service to update. So you deploy once manually,
then every future deploy happens automatically from GitHub.

First, make sure Docker Desktop is running on your Mac. Then:

```bash
# Authenticate Docker to use GCP's registry
gcloud auth configure-docker us-central1-docker.pkg.dev

# Build the backend image locally
# (run this from the ColabSphere project root, not from inside backend/)
docker build \
  -t us-central1-docker.pkg.dev/YOUR_PROJECT_ID/colabsphere-repo/backend:latest \
  ./backend

# Push the image to Artifact Registry
docker push us-central1-docker.pkg.dev/YOUR_PROJECT_ID/colabsphere-repo/backend:latest

# Deploy to Cloud Run for the first time
gcloud run deploy colabsphere-backend \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/colabsphere-repo/backend:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 0 \
  --max-instances 10 \
  --memory 512Mi
```

When it finishes, you'll see a line like:
```
Service URL: https://colabsphere-backend-xxxxxxxxxx-uc.a.run.app
```

**Save this URL** — you'll need it when setting up the frontend.

https://colabsphere-backend-83047021437.asia-south1.run.app

---

### Step 1.7 — Add Environment Variables to Cloud Run

1. Go to [console.cloud.google.com/run](https://console.cloud.google.com/run)
2. You'll see `colabsphere-backend` listed — click on it
3. Click **"Edit & Deploy New Revision"** (blue button near the top right)
4. Scroll down to the **"Variables & Secrets"** section
5. Click **"Add Variable"** for each row below:

| Variable Name | Value |
|---|---|
| `MONGODB_URL` | `mongodb+srv://youruser:yourpass@cluster0.xxxxx.mongodb.net/colabsphere?retryWrites=true&w=majority` |
| `CLERK_JWKS_URL` | `https://your-clerk-domain.clerk.accounts.dev/.well-known/jwks.json` |
| `CORS_ORIGINS` | *(leave empty for now — you'll fill this in after Step 2.4)* |
| `ENVIRONMENT` | `production` |
| `EMAIL_HOST` | `smtp.hostinger.com` |
| `EMAIL_PORT` | `465` |
| `EMAIL_SECURE` | `true` |
| `EMAIL_USER` | `notifications@colabsphere.com` |
| `EMAIL_PASS` | your Hostinger email password |
| `EMAIL_FROM` | `ColabSphere <notifications@colabsphere.com>` |

6. Scroll to the bottom and click **"Deploy"**
7. Wait for the green checkmark — the revision is now live with your env vars

**Where to find your Clerk JWKS URL:**
- Log into [dashboard.clerk.com](https://dashboard.clerk.com)
- Select your ColabSphere app
- Go to **API Keys** in the left sidebar
- Look for the **JWKS URL** — it looks like:
  `https://clerk.your-app-name.dev/.well-known/jwks.json`

---

### Step 1.8 — Give Cloud Build Permission to Deploy to Cloud Run

Cloud Build needs permission to push images and deploy to Cloud Run.
By default it doesn't have this — you need to grant it.

1. Go to [console.cloud.google.com/cloud-build/settings](https://console.cloud.google.com/cloud-build/settings)
2. You'll see a table of **Service account permissions**
3. Find **"Cloud Run"** in the list → toggle it to **"Enabled"**
4. Find **"Service Accounts"** in the list → toggle it to **"Enabled"**
   (needed so Cloud Build can act on behalf of the service)
5. A popup may appear asking to grant additional roles — click **"Grant"**

---

### Step 1.9 — Connect GitHub to Cloud Build

This is what makes auto-deploy happen — Cloud Build watches your GitHub repo
and runs `cloudbuild.yaml` on every push to `main`.

1. Go to [console.cloud.google.com/cloud-build/triggers](https://console.cloud.google.com/cloud-build/triggers)
2. Click **"Connect Repository"**
3. Under **"Select source"** choose **GitHub (Cloud Build GitHub App)** → click **Continue**
4. A popup opens asking you to authorize the Cloud Build GitHub App:
   - Click **"Authorize Google Cloud Build"**
   - Select the GitHub account that owns the `ColabSphere` repo
   - Under **"Repository access"** choose **"Only select repositories"**
   - Select `ColabSphere` from the list
   - Click **"Save"**
5. Back in GCP, the popup shows your repos — select `ColabSphere` → check the
   acknowledgement box → click **"Connect"**
6. You'll be taken to a screen asking to create a trigger — click **"Create a trigger"**
   (or it may redirect automatically)

---

### Step 1.10 — Create the Cloud Build Trigger

This is the rule that says "when main is pushed, run cloudbuild.yaml".

Fill in the trigger form:

| Field | Value |
|---|---|
| **Name** | `deploy-backend-on-push` |
| **Description** | Deploys backend to Cloud Run on push to main |
| **Event** | Push to a branch |
| **Source — Repository** | your ColabSphere repo |
| **Source — Branch** | `^main$` (this is a regex that matches only `main`) |
| **Configuration — Type** | Cloud Build configuration file (yaml or json) |
| **Configuration — Location** | Repository |
| **Cloud Build configuration file location** | `cloudbuild.yaml` |

Click **"Save"**.

That's it for the backend. From now on, every `git push origin main` will
automatically build and deploy the backend. You'll see the build progress at:
[console.cloud.google.com/cloud-build/builds](https://console.cloud.google.com/cloud-build/builds)

**Test it:**
```bash
# Make a tiny change, commit, and push
git commit --allow-empty -m "test: trigger Cloud Build"
git push origin main
```

Then go to Cloud Build → Builds and watch the build run live.

---

## Part 2 — Set Up the Frontend (Firebase Hosting + GitHub Actions)

Firebase Hosting has a built-in GitHub Actions integration. When you set it up,
Firebase creates a workflow file in your repo that automatically builds and deploys
the frontend on every push to `main`.

### Step 2.1 — Create a Firebase Project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add project"**
3. In the dropdown, select your existing GCP project (`colabsphere` / your project ID)
   — this links Firebase to the same GCP project, so billing is shared
4. It will say **"You're adding Firebase to an existing Google Cloud project"** — this is correct
5. On the next screen, you can disable Google Analytics if you don't need it
6. Click **"Add Firebase"** and wait for it to finish
7. Click **"Continue"** when done

---

### Step 2.2 — Install Firebase CLI and Log In

```bash
# Install the Firebase CLI globally
npm install -g firebase-tools

# Log in to Firebase
firebase login
# A browser window opens — log in with the same Google account used for GCP
```

Verify it worked:
```bash
firebase projects:list
# Should show your colabsphere project in the list
```

---

### Step 2.3 — Initialize Firebase Hosting in the Project

Run this from the **ColabSphere project root** (the folder that contains `src/`, `backend/`, etc.):

```bash
firebase init hosting
```

Answer each prompt **exactly** as shown:

```
? Please select an option:
  Use an existing project          ← select this

? Select a default Firebase project for this directory:
  colabsphere-483920 (colabsphere)  ← select your project

? What do you want to use as your public directory?
  dist                              ← type "dist" and press Enter

? Configure as a single-page app (rewrite all urls to /index.html)?
  Yes                               ← type "y" and press Enter

? Set up automatic builds and deploys with GitHub?
  Yes                               ← type "y" and press Enter
```

At this point, a browser window opens to authorize Firebase to access your GitHub.
Click **"Authorize firebase"** and log in to GitHub if prompted.

```
? For which GitHub repository would you like to set up a GitHub workflow?
  YourGitHubUsername/ColabSphere    ← type your GitHub username/reponame

? Set up the workflow to run a build script before every deploy?
  Yes                               ← type "y"

? What script should be run before every deploy?
  npm ci && npm run build           ← press Enter to accept this default

? Set up automatic deployment to your site's live channel when a PR is merged?
  Yes                               ← type "y"

? What is the name of the GitHub branch associated with your site's live channel?
  main                              ← press Enter to accept this default

? Would you like to overwrite dist/index.html?
  No                                ← type "n"
```

Firebase will now:
- Create `firebase.json` and `.firebaserc` in your project root
- Create `.github/workflows/firebase-hosting-merge.yml` in your repo
- Store a deploy secret in your GitHub repo's settings automatically

---

### Step 2.4 — Add the Backend URL to the Workflow File

The GitHub Actions workflow needs to know your backend URL to set `VITE_API_URL`
during the build. Open `.github/workflows/firebase-hosting-merge.yml` — it was
just created by Firebase. Find the build step and add the env vars:

The file will look something like this by default:

```yaml
- name: Build
  run: npm ci && npm run build
```

Update that step to include the environment variables:

```yaml
- name: Build
  run: npm ci && npm run build
  env:
    VITE_API_URL: https://colabsphere-backend-xxxxxxxxxx-uc.a.run.app/api
    VITE_CLERK_PUBLISHABLE_KEY: ${{ secrets.VITE_CLERK_PUBLISHABLE_KEY }}
```

Replace `https://colabsphere-backend-xxxxxxxxxx-uc.a.run.app` with the actual
Cloud Run URL you saved in Step 1.6.

> **Why use a secret for the Clerk key?**
> Even though Clerk's publishable key (`pk_live_...`) is technically safe to expose
> (it's designed to be public), it's good practice to keep it out of your code.

---

### Step 2.5 — Add the Clerk Key as a GitHub Secret

1. Go to your GitHub repo → **Settings** tab (top navigation of the repo page)
2. In the left sidebar click **Secrets and variables** → **Actions**
3. Click **"New repository secret"**
4. Fill in:
   - **Name:** `VITE_CLERK_PUBLISHABLE_KEY`
   - **Secret:** your Clerk publishable key (starts with `pk_live_...`)
5. Click **"Add secret"**

---

### Step 2.6 — Commit and Push the Firebase Files

Firebase created new files in your repo. Push them to GitHub:

```bash
git add firebase.json .firebaserc .github/workflows/
git commit -m "feat: add Firebase Hosting auto-deploy"
git push origin main
```

This push will immediately trigger both pipelines:
- Cloud Build → rebuilds and redeploys the backend
- GitHub Actions → builds the Vite app and deploys to Firebase Hosting

Watch the GitHub Actions run:
1. Go to your GitHub repo → **Actions** tab
2. You'll see the workflow `Deploy to Firebase Hosting on merge` running
3. Click on it to see the live logs

When it finishes (usually 2–3 minutes), your frontend URL will be printed in the logs:
```
https://colabsphere-483920.web.app
```

Open that URL — your site is live!

---

### Step 2.7 — Update CORS on the Backend

Now that you have the Firebase hosting URL, go back and fill in the CORS variable:

1. Go to [console.cloud.google.com/run](https://console.cloud.google.com/run)
2. Click `colabsphere-backend` → **"Edit & Deploy New Revision"**
3. Scroll to **Variables & Secrets**
4. Find `CORS_ORIGINS` and set it to your Firebase URL:
   ```
   https://colabsphere-483920.web.app
   ```
   (Use the exact URL from the Firebase deploy output — no trailing slash)
5. Click **"Deploy"** and wait for the green checkmark

---

### Step 2.8 — Update Clerk Allowed Origins

1. Log into [dashboard.clerk.com](https://dashboard.clerk.com)
2. Select your ColabSphere app
3. In the left sidebar go to **Domains** (sometimes listed under **Settings**)
4. Add your Firebase URL: `https://colabsphere-483920.web.app`
5. Save

---

## Part 3 — Test the Full Auto-Deploy Flow

Now let's confirm that pushing to GitHub really redeploys everything automatically.

```bash
# Open any file and make a tiny visible change
# For example, open src/pages/Index.tsx and add a space somewhere

git add .
git commit -m "test: verify auto-deploy works"
git push origin main
```

Then check both pipelines:

**Backend (Cloud Build):**
- Go to [console.cloud.google.com/cloud-build/builds](https://console.cloud.google.com/cloud-build/builds)
- A new build appears with status "Running"
- Click on it to see real-time logs
- Takes about 3–5 minutes

**Frontend (GitHub Actions):**
- Go to your GitHub repo → **Actions** tab
- The workflow starts within seconds of the push
- Takes about 2–3 minutes
- When done, changes are live at your Firebase URL

---

## Part 4 — Custom Domain (Optional)

If you have a domain like `colabsphere.com`, here's how to connect it.

### Frontend custom domain on Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Select your project → click **Hosting** in the left sidebar
3. Click **"Add custom domain"**
4. Enter `colabsphere.com` → click **Continue**
5. Firebase shows you DNS records to add (TXT record first for verification,
   then A records for the domain)
6. Go to wherever your DNS is managed (Hostinger, Cloudflare, Namecheap, etc.)
   and add those exact records
7. Click **Verify** in Firebase — it may take up to 24 hours for DNS to propagate
8. Once verified, Firebase automatically provisions a free SSL certificate

Repeat the process for `www.colabsphere.com`.

### Backend custom domain on Cloud Run

```bash
gcloud beta run domain-mappings create \
  --service colabsphere-backend \
  --domain api.colabsphere.com \
  --region us-central1
```

The command outputs a CNAME record. Add it at your DNS provider:
- **Type:** CNAME
- **Name:** `api`
- **Value:** `ghs.googlehosted.com`

### After custom domains go live — update these:

**1. Update `cloudbuild.yaml`** — no change needed, Cloud Run URL stays the same

**2. Update the GitHub Actions workflow** (`.github/workflows/firebase-hosting-merge.yml`):
```yaml
VITE_API_URL: https://api.colabsphere.com/api
```

**3. Update Cloud Run** → `CORS_ORIGINS`:
```
https://colabsphere.com,https://www.colabsphere.com
```

**4. Update Clerk** → Domains: add `https://colabsphere.com` and `https://www.colabsphere.com`

Then push a commit and the auto-deploy picks up the new env vars automatically.

---

## Part 5 — Viewing Logs and Monitoring

### Backend logs (Cloud Run)
1. Go to [console.cloud.google.com/run](https://console.cloud.google.com/run)
2. Click `colabsphere-backend`
3. Click the **"Logs"** tab
4. You'll see live request logs, errors, and anything your app logs with `console.log`

### Build history (Cloud Build)
- [console.cloud.google.com/cloud-build/builds](https://console.cloud.google.com/cloud-build/builds)
- Shows every build, its status, duration, and full logs

### Frontend logs (Firebase Hosting)
- [console.firebase.google.com](https://console.firebase.google.com) → Hosting
- Shows deploy history, bandwidth usage, and active URLs

---

## Part 6 — Rolling Back a Bad Deploy

### Backend rollback
Cloud Run keeps all previous revisions. If a new deploy breaks something:

1. Go to [console.cloud.google.com/run](https://console.cloud.google.com/run)
2. Click `colabsphere-backend` → **"Revisions"** tab
3. Find the last working revision (they're listed by timestamp)
4. Click on it → click **"Manage Traffic"** → set it to receive 100% of traffic
5. Click **"Save"**

The old version is live again instantly — no redeploy needed.

### Frontend rollback
1. Go to [console.firebase.google.com](https://console.firebase.google.com) → Hosting
2. Scroll to **"Release history"**
3. Find a previous release → click the **⋮ (three dots)** → **"Rollback"**

---

## Environment Variables — Full Reference

### Backend (set in Cloud Run console)

| Variable | Description |
|---|---|
| `MONGODB_URL` | MongoDB Atlas connection string |
| `CLERK_JWKS_URL` | Clerk JWKS URL for JWT verification |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins |
| `ENVIRONMENT` | `production` |
| `EMAIL_HOST` | `smtp.hostinger.com` |
| `EMAIL_PORT` | `465` |
| `EMAIL_SECURE` | `true` |
| `EMAIL_USER` | `notifications@colabsphere.com` |
| `EMAIL_PASS` | Hostinger email password |
| `EMAIL_FROM` | `ColabSphere <notifications@colabsphere.com>` |

### Frontend (set in GitHub Actions workflow file + GitHub Secrets)

| Variable | Where to set it |
|---|---|
| `VITE_API_URL` | Directly in the workflow `.yml` file |
| `VITE_CLERK_PUBLISHABLE_KEY` | GitHub repo → Settings → Secrets → Actions |

---

## Estimated Monthly Cost

| Resource | Free Tier Limit | Cost Beyond Free Tier |
|---|---|---|
| Cloud Run | 2M requests/month, 360,000 GB-sec compute | ~$0.40/million requests |
| Cloud Build | 120 build-minutes/day free | $0.003/build-minute |
| Artifact Registry | 0.5 GB storage free | $0.10/GB/month |
| Firebase Hosting | 10 GB storage, 360 MB/day transfer | $0.026/GB transfer |
| MongoDB Atlas | M0 Free cluster | $0 |
| Clerk | 10,000 MAUs free | Pay per user above limit |
| **Total (low traffic)** | | **$0/month** |

For a new project with low traffic, you will realistically pay $0.

---

## Troubleshooting

**Cloud Build fails with "permission denied" pushing to Artifact Registry**
- Go to Cloud Build settings and make sure the service account has the
  **Artifact Registry Writer** role
- Run: `gcloud projects add-iam-policy-binding YOUR_PROJECT_ID --member="serviceAccount:YOUR_PROJECT_NUMBER@cloudbuild.gserviceaccount.com" --role="roles/artifactregistry.writer"`
- Find your project number at: GCP Console → Home → Project info card

**Cloud Build fails with "permission denied" deploying to Cloud Run**
- Go to [console.cloud.google.com/cloud-build/settings](https://console.cloud.google.com/cloud-build/settings)
- Make sure both **Cloud Run** and **Service Accounts** are toggled **Enabled**

**Cloud Run container crashes on startup**
- Go to Cloud Run → `colabsphere-backend` → Logs
- Look for the error (usually a missing env var or wrong port)
- Most common cause: the app listens on a hardcoded port instead of `process.env.PORT`

**GitHub Actions workflow fails on "npm run build"**
- Check the Actions log — it usually shows a missing env var error
- Make sure `VITE_CLERK_PUBLISHABLE_KEY` is added as a GitHub secret (Step 2.5)
- Make sure `VITE_API_URL` is set directly in the workflow yml file (Step 2.4)

**Website loads but API calls fail (CORS error in browser console)**
- Set `CORS_ORIGINS` in Cloud Run to exactly match the Firebase URL
- No trailing slash: `https://your-app.web.app` not `https://your-app.web.app/`
- After changing, Cloud Run automatically deploys a new revision

**WebSocket disconnects or doesn't connect**
- Cloud Run supports WebSockets natively
- If you scale to multiple instances, run:
  `gcloud run services update colabsphere-backend --session-affinity --region us-central1`
  This ensures a user always hits the same instance (required for WebSocket state)

**Firebase says "dist directory does not exist"**
- The workflow runs `npm run build` first, which creates `dist/`
- If the build step fails, check the GitHub Actions log for the actual error

**Auth (Clerk) not working on the deployed site**
- Confirm `VITE_CLERK_PUBLISHABLE_KEY` is the **live** key (`pk_live_...`) not test key
- Confirm your Firebase URL is added to Clerk's allowed origins (Step 2.8)
- Confirm `CLERK_JWKS_URL` in Cloud Run matches the URL from the Clerk dashboard
