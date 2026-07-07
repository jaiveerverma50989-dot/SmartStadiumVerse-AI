from fastapi import APIRouter
from typing import Dict, Any, List
from app.services.db import get_document

router = APIRouter()

@router.get("/status")
def get_crowd_status() -> Dict[str, Any]:
    """Returns live telemetry regarding gate occupancy, queue durations, and warning flags."""
    telemetry = get_document("telemetry", "stadium_state")
    if not telemetry:
        return {}
    
    gates = telemetry.get("gates", {})
    
    # Generate crowd alerts based on occupancy
    alerts = []
    for name, data in gates.items():
        if data["occupancy"] > 80:
            alerts.append({
                "type": "warning",
                "gate": name,
                "message": f"{name} queue is heavily congested ({data['wait_time_mins']} mins wait). Recommend routing incoming fans to nearby gates."
            })
            
    return {
        "gates": gates,
        "alerts": alerts,
        "attendance": telemetry.get("attendance", 0),
        "capacity": telemetry.get("capacity", 72000),
    }

@router.get("/heatmap")
def get_heatmap_coordinates() -> List[Dict[str, Any]]:
    """Returns coordinates and density weights for visual maps overlays (e.g. food court, gate zones)."""
    # Coordinates mapping to mock stadiums
    return [
        {"lat": 34.052234, "lng": -118.243684, "weight": 0.8, "name": "Gate A (South)"},
        {"lat": 34.053123, "lng": -118.244789, "weight": 0.3, "name": "Gate B (North)"},
        {"lat": 34.051980, "lng": -118.245201, "weight": 0.1, "name": "Gate C (West)"},
        {"lat": 34.052950, "lng": -118.242500, "weight": 0.6, "name": "Gate D (East)"},
        {"lat": 34.052500, "lng": -118.244000, "weight": 0.95, "name": "Concession Area A (West Wing)"},
        {"lat": 34.052800, "lng": -118.243100, "weight": 0.45, "name": "Concession Area B (East Wing)"}
    ]

@router.get("/evacuation")
def get_evacuation_routes() -> Dict[str, Any]:
    """Returns fastest evacuation sectors for security officers."""
    return {
        "status": "nominal",
        "primary_exits": ["Gate B (North)", "Gate C (West)"],
        "emergency_exits": ["Sector 4 Fire Corridor", "Main Stadium Tunnel"],
        "instructions": "In case of evacuation, direct spectators away from Gate A which is currently congested."
    }
