from typing import Optional, List
from pydantic import BaseModel, Field

class MessageCreate(BaseModel):
    content: str = Field(..., max_length=1000)
    message_type: str = "text"  # "text", "address_share", "phone_share"

class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    sender_id: str
    content: str
    message_type: str
    is_read: bool
    created_at: str

    class Config:
        from_attributes = True

class ConversationResponse(BaseModel):
    id: str
    match_id: str
    other_user_id: str
    other_user_name: str
    other_user_avatar: Optional[str] = None
    other_user_phone: Optional[str] = None  # Only present if shared!
    exact_address: Optional[str] = None     # Only present if shared!
    property_title: str
    is_active: bool
    last_message: Optional[str] = None
    last_message_at: Optional[str] = None
    created_at: str
