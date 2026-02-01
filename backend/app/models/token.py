from enum import Enum
from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime

class TokenState(str, Enum):
    CREATED = "CREATED"
    WAITING = "WAITING"
    NEAR = "NEAR"
    CONFIRMING = "CONFIRMING"
    CONFIRMED = "CONFIRMED"
    CALLED = "CALLED"
    SERVING = "SERVING"
    DONE = "DONE"
    MISSED = "MISSED"
    EXPIRED = "EXPIRED"

class TokenBase(BaseModel):
    service_id: int
    user_identifier: str
    
class TokenCreate(TokenBase):
    pass

class Token(TokenBase):
    id: int
    token_number: int
    state: TokenState
    created_at: datetime
    updated_at: datetime
    
    # Optional fields for timestamps
    confirmed_at: Optional[datetime] = None
    called_at: Optional[datetime] = None
    service_start: Optional[datetime] = None
    service_end: Optional[datetime] = None

class TokenUpdate(BaseModel):
    state: Optional[TokenState] = None
    # Add other updateable fields as needed
