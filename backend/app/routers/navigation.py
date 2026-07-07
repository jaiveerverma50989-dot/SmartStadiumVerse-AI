from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from app.services.gemini import generate_directions, extract_ticket_info, validate_gate

router = APIRouter()

class RouteResponse(BaseModel):
    directions: str
    route: List[str]
    estimated_time_mins: int
    accessibility_notes: str

class TicketScanRequest(BaseModel):
    ticket_context: str  # Image description or OCR text (production: base64 image)

class GateValidateRequest(BaseModel):
    ticket_gate: str
    current_gate: str

@router.get("/route", response_model=RouteResponse)
def get_route(
    query: str = Query(..., description="Destination query (e.g. 'Seat B-214', 'Washroom')"),
    wheelchair_friendly: bool = Query(False)
):
    """Uses Gemini AI to generate natural language directions and accessibility guidance."""
    return generate_directions(query, wheelchair_friendly)

@router.post("/ticket-scan")
def scan_ticket(payload: TicketScanRequest) -> Dict[str, Any]:
    """Processes a ticket image description via Gemini OCR to extract structured ticket data."""
    return extract_ticket_info(payload.ticket_context)

@router.post("/validate-gate")
def check_gate(payload: GateValidateRequest) -> Dict[str, Any]:
    """Validates whether the fan is at the correct gate for their ticket."""
    return validate_gate(payload.ticket_gate, payload.current_gate)
