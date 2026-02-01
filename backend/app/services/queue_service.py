from datetime import datetime
from typing import Optional, List
from app.core.database import supabase
from app.models.token import Token, TokenState, TokenCreate
from app.models.service import Service
import uuid

class QueueService:
    
    @staticmethod
    def join_queue(service_id: int, user_identifier: str) -> dict:
        # Atomic token number assignment would be ideal, but for MVP fetching max + 1
        # In Supabase/Postgres, we can use a trigger or serial, but let's query for now or use a function.
        # Assuming token_number is handled by logic or DB. 
        # Let's simple query count first (Race condition possible, but ok for MVP single instance)
        
        # Check if user already has active token
        existing = supabase.table("tokens").select("*").eq("service_id", service_id).eq("user_identifier", user_identifier).in_("state", ["CREATED", "WAITING", "NEAR", "CONFIRMING", "CONFIRMED", "CALLED", "SERVING"]).execute()
        if existing.data:
            raise ValueError("User already has an active token for this service")

        # Get max token number
        # Note: This is not concurrency safe without locking. 
        # For MVP, we proceed.
        # Alternatively, use a DB function.
        
        # Insert
        # We need to calculate token_number. 
        # Let's rely on backend logic.
        resp = supabase.table("tokens").select("token_number").eq("service_id", service_id).order("token_number", desc=True).limit(1).execute()
        last_num = resp.data[0]['token_number'] if resp.data else 0
        new_num = last_num + 1
        
        token_data = {
            "service_id": service_id,
            "user_identifier": user_identifier,
            "token_number": new_num,
            "state": TokenState.CREATED,
            "issued_at": datetime.now().isoformat()
        }
        
        res = supabase.table("tokens").insert(token_data).execute()
        return res.data[0]

    @staticmethod
    def verify_presence(token_id: int, lat: float, lon: float) -> dict:
        token_resp = supabase.table("tokens").select("*").eq("id", token_id).execute()
        if not token_resp.data:
            raise ValueError("Token not found")
        token = token_resp.data[0]
        
        # Check service location
        service_resp = supabase.table("services").select("*").eq("id", token['service_id']).execute()
        service = service_resp.data[0]
        
        # Simple distance calc (Haversine or approximation)
        # 1 deg lat ~ 111km. 50m is very small.
        # Let's use simple Euclidean for small distances or import geopy?
        # Creating a simple distance helper.
        dist = ((lat - service['latitude'])**2 + (lon - service['longitude'])**2)**0.5 * 111000 # Approx meters
        
        if dist <= service['presence_radius_meters']:
            # Confirm
            # Only if in valid state
            if token['state'] in [TokenState.CREATED, TokenState.WAITING, TokenState.NEAR, TokenState.CONFIRMING]:
                update_data = {
                    "state": TokenState.CONFIRMED,
                    "confirmed_at": datetime.now().isoformat()
                }
                res = supabase.table("tokens").update(update_data).eq("id", token_id).execute()
                return res.data[0]
        
        return token

    @staticmethod
    def call_next(service_id: int) -> dict:
        # Find earliest CONFIRMED token
        resp = supabase.table("tokens").select("*").eq("service_id", service_id).eq("state", TokenState.CONFIRMED).order("token_number", desc=False).limit(1).execute()
        
        if not resp.data:
            return None
            
        token = resp.data[0]
        
        # Generate Entry QR
        entry_qr = str(uuid.uuid4())
        
        update_data = {
            "state": TokenState.CALLED,
            "called_at": datetime.now().isoformat(),
            "entry_qr_code": entry_qr
        }
        
        res = supabase.table("tokens").update(update_data).eq("id", token['id']).execute()
        return res.data[0]

    @staticmethod
    def verify_entry(token_id: int, qr_code: str) -> dict:
        token_resp = supabase.table("tokens").select("*").eq("id", token_id).execute()
        token = token_resp.data[0]
        
        if token['state'] != TokenState.CALLED:
            raise ValueError("Token not in CALLED state")
            
        if token['entry_qr_code'] != qr_code:
            raise ValueError("Invalid QR Code")
            
        # Success -> SERVING
        # Also generate Exit QR
        exit_qr = str(uuid.uuid4())
        
        update_data = {
            "state": TokenState.SERVING,
            "service_start": datetime.now().isoformat(),
            "exit_qr_code": exit_qr
        }
        res = supabase.table("tokens").update(update_data).eq("id", token_id).execute()
        return res.data[0]

    @staticmethod
    def verify_exit(token_id: int, qr_code: str) -> dict:
        token_resp = supabase.table("tokens").select("*").eq("id", token_id).execute()
        token = token_resp.data[0]
        
        if token['state'] != TokenState.SERVING:
            raise ValueError("Token not in SERVING state")
            
        if token['exit_qr_code'] != qr_code:
            raise ValueError("Invalid QR Code")
            
        # Success -> DONE
        update_data = {
            "state": TokenState.DONE,
            "service_end": datetime.now().isoformat()
        }
        res = supabase.table("tokens").update(update_data).eq("id", token_id).execute()
        
        # Auto-call next?
        # QueueService.call_next(token['service_id']) 
        # Might want to do this async or let Admin trigger it. 
        # Requirement: "10. System auto-calls next".
        # So yes.
        next_token = QueueService.call_next(token['service_id'])
        
        return {"done_token": res.data[0], "next_token": next_token}

