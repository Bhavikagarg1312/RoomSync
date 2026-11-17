import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Numeric, Text, JSON, Integer, Float
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class Property(Base):
    __tablename__ = "properties"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    host_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    locality = Column(String(100), nullable=False, index=True)
    city = Column(String(50), default="Delhi NCR", nullable=False)
    
    # Deterministic Fuzzed Coordinates (500m Anti-Triangulation Grid Centroid)
    approx_latitude = Column(Float, nullable=False)
    approx_longitude = Column(Float, nullable=False)
    approx_radius_meters = Column(Integer, default=500, nullable=False)
    
    # Concealed Exact Address (Restricted Access)
    exact_address = Column(Text, nullable=False)
    
    property_type = Column(String(30), nullable=False)  # "1bhk", "2bhk", "3bhk", "independent_house"
    room_type = Column(String(30), nullable=False)      # "entire_flat", "private_room", "shared_room"
    
    # Pricing Breakdown (Total vs Per-Person)
    total_rent = Column(Numeric(10, 2), nullable=False)
    rent_per_person = Column(Numeric(10, 2), nullable=False)
    security_deposit = Column(Numeric(10, 2), nullable=False)
    maintenance_charges = Column(Numeric(10, 2), default=0.0, nullable=False)
    brokerage_charges = Column(Numeric(10, 2), default=0.0, nullable=False)
    
    furnishing_status = Column(String(30), default="semi_furnished", nullable=False)
    total_bedrooms = Column(Integer, default=2, nullable=False)
    total_bathrooms = Column(Integer, default=2, nullable=False)
    available_beds = Column(Integer, default=1, nullable=False)
    current_occupants = Column(Integer, default=1, nullable=False)
    host_relationship = Column(String(30), default="existing_tenant", nullable=False)  # "owner", "property_manager", "existing_tenant"
    
    amenities = Column(JSON, default=list, nullable=False)   # ["WiFi", "AC", "Power Backup", "RO Water"]
    house_rules = Column(JSON, default=list, nullable=False) # ["No Smoking Inside", "Pets Welcome"]
    min_stay_months = Column(Integer, default=6, nullable=False)
    available_from = Column(String(20), nullable=False)
    status = Column(String(30), default="active", nullable=False, index=True)  # draft, pending_review, active, paused, closed
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    host = relationship("User", back_populates="listings", foreign_keys=[host_id])
    media = relationship("PropertyMedia", back_populates="property", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="property", cascade="all, delete-orphan")
    video_challenges = relationship("FreshVideoChallenge", back_populates="property", cascade="all, delete-orphan")

class PropertyMedia(Base):
    __tablename__ = "property_media"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    property_id = Column(String(36), ForeignKey("properties.id", ondelete="CASCADE"), nullable=False, index=True)
    media_type = Column(String(20), default="photo", nullable=False)  # "photo" or "walkthrough_video"
    storage_key = Column(String(255), nullable=False)
    is_cover = Column(Boolean, default=False, nullable=False)
    display_order = Column(Integer, default=0, nullable=False)
    
    # Image-Only Perceptual Hashing
    perceptual_hash = Column(String(64), nullable=True, index=True)
    duplicate_flag = Column(Boolean, default=False, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    property = relationship("Property", back_populates="media")

class FreshVideoChallenge(Base):
    __tablename__ = "fresh_video_challenges"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    property_id = Column(String(36), ForeignKey("properties.id", ondelete="CASCADE"), nullable=False)
    host_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    challenge_code = Column(String(12), unique=True, nullable=False, index=True)
    issued_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    submitted_at = Column(DateTime, nullable=True)
    media_storage_key = Column(String(255), nullable=True)
    status = Column(String(20), default="issued", nullable=False)  # "issued", "submitted", "verified", "expired", "rejected"
    disclaimer = Column(
        Text, 
        default="Proves recency of physical access only; does not prove property ownership, rental authority, or absence of digital alterations.", 
        nullable=False
    )

    property = relationship("Property", back_populates="video_challenges")
