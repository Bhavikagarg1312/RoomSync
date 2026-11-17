import uuid
from datetime import datetime, timedelta
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Text, CheckConstraint, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.core.config import settings

def generate_uuid() -> str:
    return str(uuid.uuid4())

class Application(Base):
    __tablename__ = "applications"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    property_id = Column(String(36), ForeignKey("properties.id", ondelete="RESTRICT"), nullable=False, index=True)
    seeker_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    host_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    note = Column(Text, nullable=True)
    
    # State Machine: pending_host_review -> host_accepted -> confirmed_match | rejected | seeker_withdrawn | expired | cancelled
    status = Column(String(30), default="pending_host_review", nullable=False, index=True)
    
    host_decided_at = Column(DateTime, nullable=True)
    seeker_confirmed_at = Column(DateTime, nullable=True)
    
    # Expiry Timers
    expires_at = Column(DateTime, nullable=False)           # 7-day rule from creation
    confirmation_deadline = Column(DateTime, nullable=True) # 48-hour rule from host acceptance
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    __table_args__ = (
        # Invariant: Seeker can never apply to their own listing
        CheckConstraint("seeker_id != host_id", name="check_no_self_application"),
    )

    # Relationships
    property = relationship("Property", back_populates="applications")
    seeker = relationship("User", foreign_keys=[seeker_id], back_populates="sent_applications")
    host = relationship("User", foreign_keys=[host_id], back_populates="received_applications")
    match = relationship("Match", back_populates="application", uselist=False)

class Match(Base):
    __tablename__ = "matches"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    application_id = Column(String(36), ForeignKey("applications.id", ondelete="RESTRICT"), unique=True, nullable=False)
    property_id = Column(String(36), ForeignKey("properties.id", ondelete="RESTRICT"), nullable=False)
    seeker_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    host_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    matched_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Voluntary Exact Address Sharing
    exact_address_shared = Column(Boolean, default=False, nullable=False)
    address_shared_at = Column(DateTime, nullable=True)
    
    status = Column(String(20), default="active", nullable=False)  # "active", "cancelled"

    # Relationships
    application = relationship("Application", back_populates="match")
    conversation = relationship("Conversation", back_populates="match", uselist=False)
    property = relationship("Property")
