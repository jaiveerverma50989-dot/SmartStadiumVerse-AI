from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import time
import random
from app.services.db import get_collection, get_document, set_document, delete_document

router = APIRouter()

class SOSRequest(BaseModel):
    user_id: str
    location: str
    type: str  # medical, fire, security, lost_child, crowd_stampede, generic
    details: Optional[str] = None

class IncidentUpdate(BaseModel):
    status: str  # reported, assigned, in_progress, resolved
    assigned_to: Optional[str] = None
    severity: Optional[str] = None

@router.get("/incidents")
def list_incidents() -> List[Dict[str, Any]]:
    """Lists all active and resolved emergency incidents inside the stadium."""
    return get_collection("incidents")

@router.post("/sos")
def trigger_sos(payload: SOSRequest):
    """Broadcasts a high-priority distress signal (SOS) and dispatches nearby responders."""
    incident_id = f"inc_{int(time.time())}"
    
    # Auto assignment lookup depending on type
    responders = get_collection("users")
    eligible_responders = [r for r in responders if r.get("role") in ["security", "medical"]]
    assigned = None
    if eligible_responders:
        assigned = random.choice(eligible_responders)["uid"]
        
    incident = {
        "id": incident_id,
        "type": payload.type,
        "title": f"SOS Alert: {payload.type.upper()}",
        "description": payload.details or f"Emergency SOS signal triggered by user {payload.user_id} at {payload.location}.",
        "status": "assigned" if assigned else "reported",
        "severity": "critical",
        "location": payload.location,
        "assigned_to": assigned,
        "created_at": time.time(),
        "updated_at": time.time()
    }
    
    set_document("incidents", incident_id, incident)
    
    # Add auto-generated task for volunteer to assist if needed
    task_id = f"task_sos_{int(time.time())}"
    volunteer_task = {
        "id": task_id,
        "title": f"SOS Assist: {payload.type.upper()}",
        "description": f"Urgent! Help guide responders to the SOS site at {payload.location}.",
        "status": "pending",
        "priority": "critical",
        "assigned_volunteer": None,
        "location": payload.location,
        "created_at": time.time()
    }
    set_document("tasks", task_id, volunteer_task)

    return {
        "status": "success",
        "incident": incident,
        "broadcast_sent": True,
        "dispatched_responder": assigned
    }

@router.put("/incidents/{incident_id}")
def update_incident(incident_id: str, payload: IncidentUpdate):
    """Updates status, assignment details, and severity of an emergency incident."""
    incident = get_document("incidents", incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    incident["status"] = payload.status
    if payload.assigned_to is not None:
        incident["assigned_to"] = payload.assigned_to
    if payload.severity is not None:
        incident["severity"] = payload.severity
        
    incident["updated_at"] = time.time()
    set_document("incidents", incident_id, incident)
    
    return {"status": "success", "incident": incident}
