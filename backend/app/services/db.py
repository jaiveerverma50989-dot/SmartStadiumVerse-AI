import time
import random
from typing import Dict, Any, List, Optional
from app.config import settings

# In-memory mock database for fallback/development
_mock_db: Dict[str, Dict[str, Any]] = {
    "users": {
        "user_fan_1": {"uid": "user_fan_1", "email": "fan@stadiumverse.com", "name": "Diego Silva", "role": "fan", "seat": "A-120", "preferred_language": "Spanish"},
        "user_vol_1": {"uid": "user_vol_1", "email": "volunteer@stadiumverse.com", "name": "Yuki Tanaka", "role": "volunteer", "location": "Gate A", "status": "active"},
        "user_org_1": {"uid": "user_org_1", "email": "organizer@stadiumverse.com", "name": "Sarah Connor", "role": "organizer"},
        "user_sec_1": {"uid": "user_sec_1", "email": "security@stadiumverse.com", "name": "Marcus Aurelius", "role": "security", "zone": "Zone B"},
        "user_med_1": {"uid": "user_med_1", "email": "medical@stadiumverse.com", "name": "Dr. Elizabeth Blackwell", "role": "medical", "unit": "First Aid Room A"},
        "user_admin_1": {"uid": "user_admin_1", "email": "admin@stadiumverse.com", "name": "Administrator", "role": "admin"}
    },
    "incidents": {
        "inc_1": {
            "id": "inc_1",
            "type": "medical",
            "title": "Heart Palpitation near Concession A",
            "description": "Fan reporting dizziness and chest discomfort near Concession A.",
            "status": "in_progress",
            "severity": "high",
            "location": "Concession A",
            "assigned_to": "user_med_1",
            "created_at": time.time() - 600,
            "updated_at": time.time() - 300
        },
        "inc_2": {
            "id": "inc_2",
            "type": "lost_child",
            "title": "Lost 6-year-old child near Gate C",
            "description": "Child wearing a green Brazil jersey separated from parents near gate exit.",
            "status": "reported",
            "severity": "medium",
            "location": "Gate C",
            "assigned_to": None,
            "created_at": time.time() - 120,
            "updated_at": time.time() - 120
        }
    },
    "tasks": {
        "task_1": {
            "id": "task_1",
            "title": "Guide wheelchair visitor",
            "description": "Assist an elderly fan in wheelchair from Gate B to Accessible Seating Zone B1.",
            "status": "assigned",
            "priority": "high",
            "assigned_volunteer": "user_vol_1",
            "location": "Gate B",
            "created_at": time.time() - 400
        },
        "task_2": {
            "id": "task_2",
            "title": "Translate conversation",
            "description": "Help security officer at Gate D speak with French-speaking tourist regarding baggage restrictions.",
            "status": "pending",
            "priority": "medium",
            "assigned_volunteer": None,
            "location": "Gate D",
            "created_at": time.time() - 50
        }
    },
    "telemetry": {
        "stadium_state": {
            "attendance": 68500,
            "capacity": 72000,
            "electricity_kw": 4850,
            "water_liters": 12400,
            "waste_kg": 3420,
            "carbon_emissions_kg": 1560,
            "weather": {
                "temp_c": 24,
                "humidity": 60,
                "condition": "Clear Sky"
            },
            "gates": {
                "Gate A": {"occupancy": 85, "wait_time_mins": 25, "status": "heavy"},
                "Gate B": {"occupancy": 40, "wait_time_mins": 8, "status": "normal"},
                "Gate C": {"occupancy": 15, "wait_time_mins": 3, "status": "light"},
                "Gate D": {"occupancy": 65, "wait_time_mins": 18, "status": "moderate"}
            },
            "parking": {
                "Lot A": {"capacity": 2000, "occupied": 1850, "status": "near_full"},
                "Lot B": {"capacity": 3000, "occupied": 1200, "status": "available"},
                "Lot C": {"capacity": 1500, "occupied": 1450, "status": "near_full"},
                "Lot D": {"capacity": 2500, "occupied": 400, "status": "available"}
            }
        }
    }
}

# Initialize Firebase if possible, otherwise use Mock Mode
db_client = None
firebase_initialized = False

if not settings.MOCK_MODE:
    try:
        import firebase_admin
        from firebase_admin import credentials, firestore
        
        if settings.FIREBASE_CREDENTIALS_PATH:
            cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
            firebase_admin.initialize_app(cred)
        else:
            firebase_admin.initialize_app()
        db_client = firestore.client()
        firebase_initialized = True
        print("Firebase Firestore successfully initialized in Cloud Native Mode.")
    except Exception as e:
        print(f"Error initializing Firebase ({e}). Falling back to Local Mock Mode.")
        firebase_initialized = False

# Database Access Functions
def get_document(collection: str, doc_id: str) -> Optional[Dict[str, Any]]:
    if firebase_initialized and db_client:
        try:
            doc = db_client.collection(collection).document(doc_id).get()
            return doc.to_dict() if doc.exists else None
        except Exception as e:
            print(f"Firestore get error ({e}), falling back to mock database.")
    
    return _mock_db.get(collection, {}).get(doc_id)

def get_collection(collection: str) -> List[Dict[str, Any]]:
    if firebase_initialized and db_client:
        try:
            docs = db_client.collection(collection).stream()
            return [doc.to_dict() for doc in docs]
        except Exception as e:
            print(f"Firestore collection read error ({e}), falling back to mock database.")
            
    return list(_mock_db.get(collection, {}).values())

def set_document(collection: str, doc_id: str, data: Dict[str, Any]) -> None:
    if firebase_initialized and db_client:
        try:
            db_client.collection(collection).document(doc_id).set(data, merge=True)
            return
        except Exception as e:
            print(f"Firestore set error ({e}), falling back to mock database.")
            
    if collection not in _mock_db:
        _mock_db[collection] = {}
    
    # If document already exists, merge it
    if doc_id in _mock_db[collection]:
        _mock_db[collection][doc_id].update(data)
    else:
        _mock_db[collection][doc_id] = data

def delete_document(collection: str, doc_id: str) -> None:
    if firebase_initialized and db_client:
        try:
            db_client.collection(collection).document(doc_id).delete()
            return
        except Exception as e:
            print(f"Firestore delete error ({e}), falling back to mock database.")
            
    if collection in _mock_db and doc_id in _mock_db[collection]:
        del _mock_db[collection][doc_id]

# Simulated sensor update routine
def update_telemetry_sensors():
    """Simulates real-time sensor updates for stadium operations telemetry."""
    state = _mock_db["telemetry"]["stadium_state"]
    
    # Fluctuations in energy & water usage
    state["electricity_kw"] += random.randint(-50, 55)
    state["electricity_kw"] = max(3000, min(6500, state["electricity_kw"]))
    
    state["water_liters"] += random.randint(-80, 95)
    state["water_liters"] = max(8000, min(15000, state["water_liters"]))
    
    state["waste_kg"] += random.randint(1, 10)
    state["carbon_emissions_kg"] += random.randint(1, 3)
    
    # Randomly fluctuate gate queue sizes
    for gate, info in state["gates"].items():
        change = random.randint(-3, 3)
        current_occ = info["occupancy"] + change
        current_occ = max(5, min(100, current_occ))
        
        info["occupancy"] = current_occ
        info["wait_time_mins"] = int(current_occ * 0.3)
        if current_occ > 80:
            info["status"] = "heavy"
        elif current_occ > 50:
            info["status"] = "moderate"
        elif current_occ > 25:
            info["status"] = "normal"
        else:
            info["status"] = "light"
            
    # Randomly fluctuate parking lots
    for lot, info in state["parking"].items():
        change = random.randint(-10, 10)
        current_occ = info["occupied"] + change
        current_occ = max(0, min(info["capacity"], current_occ))
        info["occupied"] = current_occ
        
        ratio = current_occ / info["capacity"]
        if ratio > 0.9:
            info["status"] = "near_full"
        elif ratio > 0.7:
            info["status"] = "moderate"
        else:
            info["status"] = "available"

    # Save changes back
    set_document("telemetry", "stadium_state", state)
