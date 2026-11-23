from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class ModerationDecisionRequest(BaseModel):
    action: str = Field(..., description="'approve', 'request_changes', 'reject', 'suspend'")
    decision_notes: str = Field(..., min_length=5, description="Mandatory written justification for auditable decision")

class AppealCreateRequest(BaseModel):
    moderation_case_id: str
    appeal_reason: str = Field(..., min_length=10, description="Detailed explanation of why the decision should be reconsidered")

class ReportCreateRequest(BaseModel):
    target_type: str = Field(..., description="'user', 'listing', 'message'")
    target_id: str
    category: str = Field(..., description="'scam', 'inappropriate', 'fake_listing', 'harassment'")
    description: str = Field(..., min_length=10)

class BlockCreateRequest(BaseModel):
    blocked_user_id: str
    reason: Optional[str] = None

class UnblockRequest(BaseModel):
    blocked_user_id: str
    blocker_id: Optional[str] = None

class BlockedUserResponse(BaseModel):
    id: str
    blocked_user_id: str
    blocked_user_name: str
    reason: Optional[str] = None
    created_at: str

    class Config:
        from_attributes = True

class AuditLogResponse(BaseModel):
    id: str
    actor_id: str
    action: str
    resource_type: str
    resource_id: str
    ip_address: Optional[str] = None
    details: Dict[str, Any]
    created_at: str

    class Config:
        from_attributes = True
