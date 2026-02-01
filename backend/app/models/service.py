from enum import Enum
from pydantic import BaseModel
from typing import Optional
from datetime import time, datetime

class ServiceStatus(str, Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"

class CounterStatus(str, Enum):
    FREE = "FREE"
    BUSY = "BUSY"

class ServiceBase(BaseModel):
    name: str
    latitude: float
    longitude: float
    presence_radius_meters: int = 50
    open_time: Optional[time] = None
    close_time: Optional[time] = None

class ServiceCreate(ServiceBase):
    pass

class Service(ServiceBase):
    id: int
    status: ServiceStatus
    created_at: datetime

class CounterBase(BaseModel):
    service_id: int

class Counter(CounterBase):
    id: int
    status: CounterStatus
    current_token_id: Optional[int] = None
    created_at: datetime
