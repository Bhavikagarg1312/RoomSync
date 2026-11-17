from typing import Optional
from pydantic import BaseModel, Field

class ApplicationCreate(BaseModel):
    property_id: str
    note: Optional[str] = Field(None, max_length=500, description="Short introductory note to the host")

class ApplicationDecision(BaseModel):
    action: str = Field(..., description="'accept' or 'reject'")
    reason: Optional[str] = None

class ApplicationConfirm(BaseModel):
    action: str = Field(..., description="'confirm' or 'decline'")

class ApplicationResponse(BaseModel):
    id: str
    property_id: str
    seeker_id: str
    host_id: str
    note: Optional[str] = None
    status: str
    host_decided_at: Optional[str] = None
    seeker_confirmed_at: Optional[str] = None
    expires_at: str
    confirmation_deadline: Optional[str] = None
    created_at: str
    
    # Associated info
    property_title: Optional[str] = None
    property_locality: Optional[str] = None
    seeker_name: Optional[str] = None
    seeker_avatar: Optional[str] = None
    host_name: Optional[str] = None
    match_id: Optional[str] = None
    conversation_id: Optional[str] = None

    class Config:
        from_attributes = True
