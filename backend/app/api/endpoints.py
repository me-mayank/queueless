from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.models.service import ServiceCreate, Service
from app.models.token import Token, TokenCreate
from app.services.queue_service import QueueService
from app.core.database import supabase
from datetime import datetime

router = APIRouter()

@router.post("/services", response_model=Service)
def create_service(service: ServiceCreate):
    data = service.dict()
    data["created_at"] = datetime.now().isoformat()
    # Insert into DB
    res = supabase.table("services").insert(data).execute()
    if not res.data:
        raise HTTPException(status_code=400, detail="Could not create service")
    return res.data[0]

@router.get("/services", response_model=List[Service])
def list_services():
    res = supabase.table("services").select("*").execute()
    return res.data

@router.post("/queue/join", response_model=Token)
def join_queue(service_id: int, user_identifier: str): 
    # In real app, user_identifier comes from Auth token
    try:
        return QueueService.join_queue(service_id, user_identifier)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/queue/verify-presence", response_model=Token)
def verify_presence(token_id: int, latitude: float, longitude: float):
    try:
        return QueueService.verify_presence(token_id, latitude, longitude)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/queue/call-next")
def call_next(service_id: int):
    # Admin only
    try:
        token = QueueService.call_next(service_id)
        if not token:
            raise HTTPException(status_code=404, detail="No confirmed tokens to call")
        return token
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/queue/entry")
def verify_entry(token_id: int, qr_code: str):
    # Admin scans Entry QR
    try:
        return QueueService.verify_entry(token_id, qr_code)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/queue/exit")
def verify_exit(token_id: int, qr_code: str):
    # Admin scans Exit QR
    try:
        return QueueService.verify_exit(token_id, qr_code)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/queue/{service_id}/tokens", response_model=List[Token])
def get_service_tokens(service_id: int):
    # Get active tokens
    res = supabase.table("tokens").select("*").eq("service_id", service_id).order("token_number").execute()
    return res.data
