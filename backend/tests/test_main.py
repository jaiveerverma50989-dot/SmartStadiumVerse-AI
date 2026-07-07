import pytest
from fastapi.testclient import TestClient
import sys
import os

# Adjust path to find app module
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert "StadiumVerse Arena" in response.json()["stadium"]

def test_auth_login():
    payload = {
        "uid": "user_fan_test",
        "email": "testfan@stadiumverse.com",
        "name": "Test Fan",
        "role": "fan"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "token" in data
    assert data["user"]["role"] == "fan"
    assert data["user"]["seat"] == "A-120"

def test_navigation_route():
    # Test standard seat navigation
    response = client.get("/api/v1/navigation/route?query=Seat A-120&wheelchair_friendly=false")
    assert response.status_code == 200
    data = response.json()
    assert "directions" in data
    assert "route" in data
    assert len(data["route"]) > 0
    assert data["estimated_time_mins"] > 0

    # Test wheelchair-friendly route
    response_wc = client.get("/api/v1/navigation/route?query=Seat A-120&wheelchair_friendly=true")
    assert response_wc.status_code == 200
    data_wc = response_wc.json()
    assert "ADA Compliant" in data_wc["accessibility_notes"] or "wheelchair" in data_wc["directions"].lower()

def test_crowd_status():
    response = client.get("/api/v1/crowd/status")
    assert response.status_code == 200
    data = response.json()
    assert "gates" in data
    assert "attendance" in data
    assert data["capacity"] == 72000

def test_emergency_sos_dispatch():
    payload = {
        "user_id": "user_fan_1",
        "location": "Concession A",
        "type": "medical",
        "details": "Heat palpitation check request."
    }
    response = client.post("/api/v1/emergency/sos", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["broadcast_sent"] is True
    assert "incident" in data
    assert data["incident"]["type"] == "medical"
    assert data["incident"]["location"] == "Concession A"

def test_sustainability_metrics():
    response = client.get("/api/v1/sustainability/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "electricity_kw" in data
    assert "water_liters" in data
    assert "waste_kg" in data
