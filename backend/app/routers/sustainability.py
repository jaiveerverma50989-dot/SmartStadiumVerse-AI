from fastapi import APIRouter
from typing import Dict, Any, List
from app.services.db import get_document
from app.services.gemini import generate_sustainability_recommendations

router = APIRouter()

@router.get("/metrics")
def get_sustainability_metrics() -> Dict[str, Any]:
    """Returns real-time and cumulative sustainability usage indicators (power, water, waste, carbon)."""
    telemetry = get_document("telemetry", "stadium_state")
    if not telemetry:
        return {
            "electricity_kw": 0,
            "water_liters": 0,
            "waste_kg": 0,
            "carbon_emissions_kg": 0
        }
        
    return {
        "electricity_kw": telemetry.get("electricity_kw", 4000),
        "water_liters": telemetry.get("water_liters", 10000),
        "waste_kg": telemetry.get("waste_kg", 3000),
        "carbon_emissions_kg": telemetry.get("carbon_emissions_kg", 1500),
        "plastic_saved_kg": int(telemetry.get("waste_kg", 3000) * 0.15)  # simulated savings
    }

@router.get("/audit")
def run_green_audit() -> Dict[str, Any]:
    """Calls Gemini AI to analyze environmental impact telemetry and draft custom mitigations."""
    telemetry = get_document("telemetry", "stadium_state") or {}
    recommendations = generate_sustainability_recommendations(telemetry)
    
    return {
        "score": 82,  # B+ grade
        "carbon_offset_equivalent_trees": int(telemetry.get("carbon_emissions_kg", 1500) * 0.4),
        "recommendations": recommendations,
        "green_zones": ["Lot B Solar Grid", "South Wing Hydration Deck"],
        "high_waste_zones": ["Gate A Food Court (Heavy Plastic usage)"]
    }
