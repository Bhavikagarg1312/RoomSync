import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Text, JSON
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class Block(Base):
    __tablename__ = "blocks"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    blocker_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    blocked_user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reason = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class Report(Base):
    __tablename__ = "reports"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    reporter_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    target_type = Column(String(20), nullable=False)  # "user", "listing", "message"
    target_id = Column(String(36), nullable=False)
    category = Column(String(50), nullable=False)     # "scam", "inappropriate", "fake_listing", "harassment"
    description = Column(Text, nullable=False)
    status = Column(String(20), default="open", nullable=False)  # open, under_review, resolved, dismissed
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class ModerationCase(Base):
    __tablename__ = "moderation_cases"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_type = Column(String(30), nullable=False)  # "report", "verification", "duplicate_media", "suspicious_listing"
    target_id = Column(String(36), nullable=False, index=True)
    assigned_moderator_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    status = Column(String(20), default="pending", nullable=False)  # pending, approved, rejected, appeal_requested
    decision_notes = Column(Text, nullable=True)    # Mandatory written justification
    decision_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class Appeal(Base):
    __tablename__ = "appeals"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    moderation_case_id = Column(String(36), ForeignKey("moderation_cases.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    appeal_reason = Column(Text, nullable=False)
    additional_evidence_keys = Column(JSON, default=list, nullable=False)
    status = Column(String(20), default="submitted", nullable=False)  # submitted, under_review, upheld, overturned
    reviewed_by_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    actor_id = Column(String(36), nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)  # VIEW_PRIVATE_DOCUMENT, MODERATION_REJECT, etc.
    resource_type = Column(String(50), nullable=False)
    resource_id = Column(String(36), nullable=False)
    ip_address = Column(String(45), nullable=True)
    details = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

class SavedListing(Base):
    __tablename__ = "saved_listings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    property_id = Column(String(36), ForeignKey("properties.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class SavedSearch(Base):
    __tablename__ = "saved_searches"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    filters = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
