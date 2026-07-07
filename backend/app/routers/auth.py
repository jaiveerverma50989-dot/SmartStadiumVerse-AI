from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Dict, Any, Optional
from jose import jwt
from app.config import settings
from app.services.db import get_document, set_document

router = APIRouter()

class LoginRequest(BaseModel):
    uid: str
    email: str
    name: str
    role: str  # fan, volunteer, organizer, security, medical, admin

class UserProfileResponse(BaseModel):
    uid: str
    email: str
    name: str
    role: str
    seat: Optional[str] = None
    preferred_language: Optional[str] = None

@router.post("/login")
def login(payload: LoginRequest):
    """Mocks user login and stores or updates profile in database."""
    # Check if user already exists or needs creation
    user = get_document("users", payload.uid)
    if not user:
        # Create default mock seat if they are a fan
        seat = "A-120" if payload.role == "fan" else None
        user = {
            "uid": payload.uid,
            "email": payload.email,
            "name": payload.name,
            "role": payload.role,
            "seat": seat,
            "preferred_language": "English"
        }
        set_document("users", payload.uid, user)
    
    # Generate a lightweight JWT token containing role claims
    token_data = {
        "sub": user["uid"],
        "role": user["role"],
        "name": user["name"]
    }
    token = jwt.encode(token_data, settings.JWT_SECRET, algorithm="HS256")
    
    return {
        "token": token,
        "user": user
    }

@router.get("/profile/{uid}", response_model=UserProfileResponse)
def get_profile(uid: str):
    """Fetches user profile by user id."""
    user = get_document("users", uid)
    if not user:
        raise HTTPException(status_code=404, detail="User profile not found")
    return user

@router.put("/profile/{uid}")
def update_profile(uid: str, data: Dict[str, Any]):
    """Updates user profile details."""
    user = get_document("users", uid)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    set_document("users", uid, data)
    return {"status": "success", "user": get_document("users", uid)}
