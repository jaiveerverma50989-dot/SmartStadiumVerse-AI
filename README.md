# 🏟 StadiumVerse AI
### "One Intelligent AI Platform for FIFA World Cup 2026 Stadium Operations"

StadiumVerse AI is an enterprise-grade, Generative AI-enabled stadium operations and tournament spectator experience platform built for the FIFA World Cup 2026. The solution leverages Google Gemini API for real-time multilingual text/voice translation, smart seat/gate routing, sustainability optimizations, and coordinate-assigned emergency rescue dispatches.

---

## 🚀 Live Demo

| Service | URL | Status |
|---|---|---|
| 🌐 **Frontend (Vercel)** | [https://smart-stadium-verse-ai.vercel.app](https://smart-stadium-verse-ai.vercel.app) | ✅ Live |
| 🔧 **Backend API (Render)** | [https://stadiumverse-backend.onrender.com](https://stadiumverse-backend.onrender.com) | ✅ Live |
| 📖 **API Docs (Swagger)** | [https://stadiumverse-backend.onrender.com/docs](https://stadiumverse-backend.onrender.com/docs) | ✅ Live |

> **Note**: The backend is hosted on Render's free tier and may take ~30 seconds to wake up on first request (cold start). GCP Cloud Run deployment is also configured in `deploy/cloudbuild.yaml` for when billing is enabled.

---

## 🏛 Solution Overview & Architecture

StadiumVerse AI is structured as a decoupled full-stack platform:
1. **Frontend**: Next.js 16, TypeScript, and Tailwind CSS — deployed on **Vercel**.
2. **Backend**: Python FastAPI, standardizing communications with Google Gemini, Firebase, and simulated telemetry endpoints — deployed on **Render**.

```mermaid
graph TD
    %% Users
    Fan[Spectator Mobile App]
    Vol[Volunteer Task Terminal]
    Org[Organizer Command Center]
    Sec[Security Coordinator Console]
    Med[Medical Dispatch Terminal]
    Admin[Telemetry Admin Console]

    %% Gateway
    Gateway[FastAPI Backend]

    %% Databases & Engines
    Gemini[Google Gemini API]
    Firestore[Firebase Auth & Firestore]
    SimThread[Simulated Stadium Telemetry Thread]

    %% Routing lines
    Fan -->|JWT Session| Gateway
    Vol -->|JWT Session| Gateway
    Org -->|JWT Session| Gateway
    Sec -->|JWT Session| Gateway
    Med -->|JWT Session| Gateway
    Admin -->|Modify Telemetry| Gateway

    Gateway -->|Directions & Sustainability Audits| Gemini
    Gateway -->|Write Records / Get Profiles| Firestore
    SimThread -->|Periodic Updates| Firestore
```

---

## 🛢 Database ER Diagram

```mermaid
erDiagram
    USERS {
        string uid PK
        string email
        string name
        string role
        string seat
        string preferred_language
    }
    INCIDENTS {
        string id PK
        string type
        string title
        string description
        string status
        string severity
        string location
        string assigned_to FK
        float created_at
        float updated_at
    }
    TASKS {
        string id PK
        string title
        string description
        string status
        string priority
        string assigned_volunteer FK
        string location
        float created_at
    }
    TELEMETRY {
        string id PK
        int attendance
        int capacity
        int electricity_kw
        int water_liters
        int waste_kg
        int carbon_emissions_kg
    }
    USERS ||--o{ INCIDENTS : "assigns triage"
    USERS ||--o{ TASKS : "claims duty"
```

---

## 📂 Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint & background simulation loops
│   │   ├── config.py            # Environment configurations (MOCK_MODE toggle)
│   │   ├── services/
│   │   │   ├── db.py            # Firebase Firestore + Mock storage layer
│   │   │   └── gemini.py        # Google Gemini AI integrations (structured outputs)
│   │   └── routers/
│   │       ├── auth.py          # JWT credentials generation & RBAC controls
│   │       ├── navigation.py    # Pathfinding routing prompts
│   │       ├── crowd.py         # Gate occupancy rates & evacuation directions
│   │       ├── assistant.py     # Voice translator & text translations
│   │       ├── transport.py     # Lot parking allocations & transit lists
│   │       ├── emergency.py     # SOS dispatches & triage triggers
│   │       ├── volunteer.py     # Task board queuing controls
│   │       └── sustainability.py # Carbon footprint audits & resource logs
│   ├── tests/
│   │   └── test_main.py         # Pytest API validation files
│   ├── requirements.txt         # Python package requirements
│   ├── Procfile                 # Render/Heroku process declaration
│   └── Dockerfile               # Backend container recipe
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css      # CSS system (HSL theme, dark/light modes)
│   │   │   ├── layout.tsx       # State Providers (Theme, Auth)
│   │   │   └── page.tsx         # Dashboard landing page
│   │   ├── context/
│   │   │   ├── AuthContext.tsx  # Authentication session & Role switcher
│   │   │   └── ThemeContext.tsx # Style toggles (light, dark, high contrast)
│   │   ├── components/
│   │   │   ├── Navbar.tsx       # Top headers containing role select dropdowns
│   │   │   ├── Sidebar.tsx      # Sidebar module targets
│   │   │   ├── Map/
│   │   │   │   └── InteractiveMap.tsx # SVG blueprint stadium overlays
│   │   │   ├── Chat/
│   │   │   │   └── AIAssistant.tsx    # Floating Gemini conversational chat box
│   │   │   └── Dashboard/       # Dynamic views for Fan, Volunteer, Organizer, Security, Medical, Admin
│   ├── vercel.json              # Vercel deployment configuration
│   └── Dockerfile               # NextJS container recipe
├── deploy/
│   └── cloudbuild.yaml          # GCP Cloud Run automated building workflows
├── render.yaml                  # Render.com deployment configuration
├── docker-compose.yml           # Runs local unified stacks
├── setup.sh                     # Bootstraps venv, installs packages, runs pytest
└── README.md                    # Project documentation
```

---

## ⚡ Quick Start - Running Locally

### Option A: Manual Setup (Recommended)

**1. Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate     # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**2. Frontend** (new terminal):
```bash
cd frontend
npm install
npm run dev
```

**3. Open in browser:**
- Frontend: http://localhost:3000
- Backend API Docs: http://localhost:8000/docs

### Option B: Automate using `setup.sh`
```bash
./setup.sh              # Installs all deps & runs pytest
docker-compose up --build  # Starts full stack with Docker
```

---

## ☁️ Cloud Deployment

### Option 1: Render (Backend) + Vercel (Frontend) — Free Tier

#### Backend → Render
1. Go to [https://render.com](https://render.com) → **New Web Service**
2. Connect your GitHub repo: `https://github.com/jaiveerverma50989-dot/SmartStadiumVerse-AI`
3. Set **Root Directory** to `backend`
4. Set **Build Command**: `pip install -r requirements.txt`
5. Set **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add **Environment Variable**: `MOCK_MODE=True`
7. Click **Deploy** → copy the live URL (e.g. `https://stadiumverse-backend.onrender.com`)

#### Frontend → Vercel
1. Go to [https://vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo: `https://github.com/jaiveerverma50989-dot/SmartStadiumVerse-AI`
3. Set **Root Directory** to `frontend`
4. Add **Environment Variable**:
   - `NEXT_PUBLIC_API_URL` = `https://stadiumverse-backend.onrender.com` *(your Render URL)*
5. Click **Deploy** → your live frontend URL will be generated

---

### Option 2: GCP Cloud Run (When Billing Enabled)

This repository includes a fully configured Cloud Build pipeline at [`deploy/cloudbuild.yaml`](./deploy/cloudbuild.yaml).

```bash
# Set your GCP Project ID
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# Create Artifact Registry repo
gcloud artifacts repositories create stadiumverse-repo \
  --repository-format=docker --location=us-central1

# Trigger Cloud Build (builds + deploys both services)
gcloud builds submit --config=deploy/cloudbuild.yaml \
  --substitutions=COMMIT_SHA=latest,_GEMINI_API_KEY="YOUR_GEMINI_KEY"
```

The pipeline automatically:
1. Builds and pushes backend Docker image
2. Deploys backend to Cloud Run → captures its live URL
3. Builds frontend Docker image with the backend URL baked in
4. Deploys frontend to Cloud Run

---

### Option 3: Connect Firestore & Firebase Auth (Cloud Native Mode)
1. Navigate to the **Firebase Console** and link your GCP Project.
2. Under **Project Settings**, download your private service account credentials JSON.
3. Configure environment variables:
   - `MOCK_MODE=False`
   - `FIREBASE_CREDENTIALS_PATH=/app/service-account.json`
   - `FIREBASE_PROJECT_ID=stadiumverse-2026`
   - `GEMINI_API_KEY=YOUR_GEMINI_KEY`

---

## 🎭 Available User Roles

Switch roles from the Navbar dropdown to explore different dashboards:

| Role | Dashboard | Key Features |
|---|---|---|
| 🎫 **Fan** | Smart Map, AI Seat Finder, Translator | Navigation, ticket scanning, multilingual AI |
| 🤝 **Volunteer** | Task Board, Incident Map | Task management, voice translation |
| 🗂 **Organizer** | Operations Command, Sustainability Audit | Telemetry charts, AI recommendations |
| 🛡 **Security** | SOS Logs, Incident Map | Real-time alerts, evacuation routes |
| 🏥 **Medical** | Triage & First Aid, Responder Map | Incident dispatch, medical resource tracking |
| ⚙️ **Admin** | Telemetry Simulator, User Management | Live sensor controls, user RBAC |

---

## ♿ Accessibility Compliance (WCAG 2.1)

StadiumVerse AI integrates design patterns supporting inclusive spectator navigation:
- **Screen Reader Support**: Semantic HTML tags with aria structures.
- **High Contrast Toggle**: Renders monochrome high-contrast ratios immediately via the top accessibility header icon.
- **Keyboard-only Navigation**: Visual focus rings and input highlights.
- **Accessible Routing**: Generates ramp and elevator path instructions when selecting the "Wheelchair Friendly Route" option.

---

## 🔑 Environment Variables

| Variable | Description | Default |
|---|---|---|
| `MOCK_MODE` | Run with simulated data (no API keys needed) | `True` |
| `GEMINI_API_KEY` | Google Gemini API Key | `""` |
| `JWT_SECRET` | JWT token signing secret | `super-secret-key-for-fifa-stadiumverse-2026` |
| `FIREBASE_PROJECT_ID` | Firebase project ID | `""` |
| `FIREBASE_CREDENTIALS_PATH` | Path to Firebase service account JSON | `""` |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (frontend env var) | `http://localhost:8000` |
