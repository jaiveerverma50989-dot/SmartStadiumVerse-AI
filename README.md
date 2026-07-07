# 🏟 StadiumVerse AI
### "One Intelligent AI Platform for FIFA World Cup 2026 Stadium Operations"

StadiumVerse AI is an enterprise-grade, Generative AI-enabled stadium operations and tournament spectator experience platform built for the FIFA World Cup 2026. The solution leverages Google Gemini API for real-time multilingual text/voice translation, smart seat/gate routing, sustainability optimizations, and coordinate-assigned emergency rescue dispatches. 

---

## 🏛 Solution Overview & Architecture

StadiumVerse AI is structured as a decoupled full-stack platform:
1. **Frontend**: Next.js 15, TypeScript, and Tailwind CSS.
2. **Backend**: Python FastAPI, standardizing communications with Google Gemini, Firebase, and simulated telemetry endpoints.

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
│   └── Dockerfile               # NextJS container recipe
├── deploy/
│   └── cloudbuild.yaml          # GCP automated building workflows
├── docker-compose.yml           # Runs local unified stacks
├── setup.sh                     # Bootstraps venv, installs packages, runs pytest
└── README.md                    # Project documentation
```

---

## ⚡ Quick Start - Running Locally

### Option A: Automate using `setup.sh` (Recommended for local tests)
1. Initialize the environments, install backend/frontend folders, and run API unit tests:
   ```bash
   ./setup.sh
   ```
2. Launch the docker-compose stack:
   ```bash
   docker-compose up --build
   ```
3. Load the interfaces in your browser:
   - **Frontend application**: `http://localhost:3000`
   - **Backend API Docs**: `http://localhost:8000/docs`

---

## 🛠 GCP Deployment Guide

This repository contains deployment templates to deploy the application immediately in Google Cloud.

### 1. Build and Deploy Containers using Cloud Build
We configure continuous builds in [deploy/cloudbuild.yaml](file:///Users/mac/Desktop/Smart%20stadium%20and%20tournament/deploy/cloudbuild.yaml). Run the build trigger using the Google Cloud SDK CLI:

```bash
# Set your GCP Project ID
gcloud config set project YOUR_PROJECT_ID

# Trigger Cloud Build using target substitutions
gcloud builds submit --config=deploy/cloudbuild.yaml \
  --substitutions=_AR_LOCATION="us-central1",_AR_REPOSITORY="stadiumverse-repo",_GCP_REGION="us-central1",_GEMINI_API_KEY="YOUR_GEMINI_KEY"
```

The trigger executes the following actions:
1. Compiles backend and frontend Docker containers.
2. Pushes images to your **GCP Artifact Registry** repository (`stadiumverse-repo`).
3. Deploys both services to **Google Cloud Run** with public endpoints.
4. Inject environment variables (such as `GEMINI_API_KEY`) safely.

### 2. Connect Firestore & Firebase Auth (Cloud Native Mode)
1. Navigate to the **Firebase Console** and link your GCP Project.
2. Under **Project Settings**, download your private service account credentials JSON.
3. Place the file inside `backend/` and configure environment variables in your Cloud Run instance:
   - `MOCK_MODE=False`
   - `FIREBASE_CREDENTIALS_PATH=/app/service-account.json`
   - `FIREBASE_PROJECT_ID=stadiumverse-2026`
4. Set up rules for Firestore collection access paths.

---

## ♿ Accessibility Compliance (WCAG 2.1)

StadiumVerse AI integrates design patterns supporting inclusive spectator navigation:
- **Screen Reader Support**: Semantic HTML tags with aria structures.
- **High Contrast Toggle**: Renders monochrome high-contrast ratios immediately via the top accessibility header icon.
- **Keyboard-only Navigation**: Visual focus rings and input highlights.
- **Accessible Routing**: Generates ramp and elevator path instructions when selecting the "Wheelchair Friendly Route" option.
