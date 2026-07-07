from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import time
from app.services.db import get_collection, get_document, set_document

router = APIRouter()

class TaskCreate(BaseModel):
    title: str
    description: str
    priority: str  # low, medium, high, critical
    location: str

class TaskUpdate(BaseModel):
    status: str  # pending, assigned, in_progress, completed, cancelled
    assigned_volunteer: Optional[str] = None

@router.get("/tasks")
def list_tasks() -> List[Dict[str, Any]]:
    """Returns a list of all volunteer task assignments."""
    return get_collection("tasks")

@router.post("/tasks")
def create_task(payload: TaskCreate):
    """Allows organizers or system events to dispatch tasks to the volunteer queue."""
    task_id = f"task_{int(time.time())}"
    task = {
        "id": task_id,
        "title": payload.title,
        "description": payload.description,
        "status": "pending",
        "priority": payload.priority,
        "assigned_volunteer": None,
        "location": payload.location,
        "created_at": time.time()
    }
    set_document("tasks", task_id, task)
    return {"status": "success", "task": task}

@router.put("/tasks/{task_id}")
def update_task(task_id: str, payload: TaskUpdate):
    """Enables volunteers to claim, begin, or check off tasks as completed."""
    task = get_document("tasks", task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    task["status"] = payload.status
    if payload.assigned_volunteer is not None:
        task["assigned_volunteer"] = payload.assigned_volunteer
        
    set_document("tasks", task_id, task)
    return {"status": "success", "task": task}
