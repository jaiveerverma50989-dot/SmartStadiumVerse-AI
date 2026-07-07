import asyncio
import threading
import time
from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.services.db import update_telemetry_sensors

# Import routers (to be created next)
from app.routers import (
    auth, navigation, crowd, assistant, 
    transport, emergency, volunteer, sustainability
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Intelligent AI-driven operations and fan experience platform for FIFA World Cup 2026",
    version="1.0.0"
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Background telemetry updater thread
def telemetry_simulation_loop():
    """Background loop that simulates active sensor metrics periodically."""
    print("Telemetry Simulation loop started.")
    while True:
        try:
            update_telemetry_sensors()
        except Exception as e:
            print(f"Error updating telemetry sensors: {e}")
        time.sleep(5)  # Simulate updates every 5 seconds

# Start simulation thread on startup
@app.on_event("startup")
def startup_event():
    thread = threading.Thread(target=telemetry_simulation_loop, daemon=True)
    thread.start()

# Mount API routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(navigation.router, prefix=f"{settings.API_V1_STR}/navigation", tags=["navigation"])
app.include_router(crowd.router, prefix=f"{settings.API_V1_STR}/crowd", tags=["crowd"])
app.include_router(assistant.router, prefix=f"{settings.API_V1_STR}/assistant", tags=["assistant"])
app.include_router(transport.router, prefix=f"{settings.API_V1_STR}/transport", tags=["transport"])
app.include_router(emergency.router, prefix=f"{settings.API_V1_STR}/emergency", tags=["emergency"])
app.include_router(volunteer.router, prefix=f"{settings.API_V1_STR}/volunteer", tags=["volunteer"])
app.include_router(sustainability.router, prefix=f"{settings.API_V1_STR}/sustainability", tags=["sustainability"])

@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "stadium": "StadiumVerse Arena (FIFA 2026)",
        "mode": "Simulated Native" if settings.MOCK_MODE else "Cloud Native"
    }
