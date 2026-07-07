from fastapi import APIRouter
from pydantic import BaseModel
from typing import Dict, Any, Optional
import random
from app.services.db import get_document, set_document

router = APIRouter()

class ParkingReservation(BaseModel):
    user_id: str
    lot_id: str
    license_plate: str

@router.get("/status")
def get_transit_status() -> Dict[str, Any]:
    """Returns local highway congestion, parking states, and transit shuttles schedules."""
    telemetry = get_document("telemetry", "stadium_state")
    parking_lots = telemetry.get("parking", {}) if telemetry else {}
    
    return {
        "parking": parking_lots,
        "traffic": {
            "North_Boulevard": "congested",
            "South_Highway": "nominal",
            "East_Expressway": "light"
        },
        "shuttles": [
            {"id": "SH-101", "route": "Metro Hub to Gate A", "eta_mins": 4, "status": "active"},
            {"id": "SH-102", "route": "Parking Lot B to Gate C", "eta_mins": 8, "status": "active"},
            {"id": "SH-103", "route": "East Express to Gate D", "eta_mins": 12, "status": "delayed"}
        ],
        "metro_trains": [
            {"line": "Red Line (Northbound)", "next_train_mins": 5},
            {"line": "Blue Line (Southbound)", "next_train_mins": 7}
        ]
    }

@router.post("/reserve")
def reserve_parking(payload: ParkingReservation):
    """Reserves a parking space under the user profile (mock reservation)."""
    telemetry = get_document("telemetry", "stadium_state")
    if not telemetry:
        return {"status": "error", "message": "Telemetry store not reachable"}
        
    lot_id = payload.lot_id
    parking = telemetry.get("parking", {})
    
    if lot_id not in parking:
        return {"status": "error", "message": "Lot not found"}
        
    lot = parking[lot_id]
    if lot["occupied"] >= lot["capacity"]:
        return {"status": "error", "message": "Lot is fully booked"}
        
    # Book spot
    lot["occupied"] += 1
    set_document("telemetry", "stadium_state", telemetry)
    
    # Store ticket reference
    ticket_id = f"PRK-{random.randint(10000, 99999)}"
    return {
        "status": "success",
        "ticket_id": ticket_id,
        "lot_id": lot_id,
        "spot_number": f"Row {random.choice(['A','B','C','D'])}-{random.randint(1,100)}",
        "instructions": f"Display ticket {ticket_id} on dashboard. Enter via {lot_id} Express Lane."
    }
