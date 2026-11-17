from typing import Optional, List
from pydantic import BaseModel, Field

class VerificationCheckResponse(BaseModel):
    id: str
    target_type: str
    target_id: str
    check_type: str
    status: str
    method: str
    evidence_summary: str
    limitations_disclaimer: str
    verified_at: Optional[str] = None
    expires_at: Optional[str] = None

class TrustCardResponse(BaseModel):
    target_id: str
    target_type: str
    overall_trust_level: str  # "Basic", "Standard", "Strong"
    checks: List[VerificationCheckResponse] = []
    limitations_notice: str

class FreshVideoChallengeResponse(BaseModel):
    challenge_id: str
    property_id: str
    challenge_code: str
    issued_at: str
    expires_at: str
    status: str
    disclaimer: str

class DemoIDVerifyRequest(BaseModel):
    mock_id_type: str = Field(..., description="e.g. 'Aadhaar Card (Simulated)', 'Passport (Simulated)'")
    full_name_on_doc: str
    demo_notes: Optional[str] = "Student verification demonstration"
