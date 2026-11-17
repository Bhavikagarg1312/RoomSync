import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class Verification(Base):
    __tablename__ = "verifications"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    target_type = Column(String(20), nullable=False)  # "user" or "property"
    target_id = Column(String(36), nullable=False, index=True)
    check_type = Column(String(30), nullable=False)   # "phone_otp", "demo_id", "college_affiliation", "fresh_video", "ownership_proof"
    status = Column(String(20), default="not_started", nullable=False) # not_started, pending, passed, needs_update, flagged, rejected, expired
    method = Column(String(50), nullable=False)
    evidence_summary = Column(Text, nullable=False)
    limitations_disclaimer = Column(Text, nullable=False)
    verified_by_user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    verified_at = Column(DateTime, nullable=True)
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class TrustEvent(Base):
    __tablename__ = "trust_events"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    target_id = Column(String(36), nullable=False, index=True)
    event_type = Column(String(50), nullable=False)
    summary = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
