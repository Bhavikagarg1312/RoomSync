import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Numeric, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    phone = Column(String(20), unique=True, nullable=False, index=True)
    phone_verified_at = Column(DateTime, nullable=True)
    role_preference = Column(String(10), default="seeker", nullable=False)  # "seeker" or "host"
    is_active = Column(Boolean, default=True, nullable=False)
    is_suspended = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    preferences = relationship("RoommatePreference", back_populates="user", uselist=False, cascade="all, delete-orphan")
    roles = relationship("UserRole", back_populates="user", cascade="all, delete-orphan")
    listings = relationship("Property", back_populates="host", foreign_keys="Property.host_id")
    sent_applications = relationship("Application", back_populates="seeker", foreign_keys="Application.seeker_id")
    received_applications = relationship("Application", back_populates="host", foreign_keys="Application.host_id")
    consents = relationship("ConsentRecord", back_populates="user", cascade="all, delete-orphan")

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    full_name = Column(String(100), nullable=False)
    avatar_url = Column(String(255), nullable=True)
    bio = Column(Text, nullable=True)
    occupation_type = Column(String(30), default="student", nullable=False)  # "student" or "working_professional"
    institution_name = Column(String(150), nullable=True)  # College or company
    gender = Column(String(20), nullable=True)
    dob = Column(String(15), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="profile")

class UserRole(Base):
    __tablename__ = "user_roles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(20), nullable=False)  # "seeker", "host", "moderator", "admin"
    is_active = Column(Boolean, default=True, nullable=False)
    granted_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="roles")

class RoommatePreference(Base):
    __tablename__ = "roommate_preferences"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    budget_min = Column(Numeric(10, 2), default=5000.0, nullable=False)
    budget_max = Column(Numeric(10, 2), default=25000.0, nullable=False)
    preferred_localities = Column(JSON, default=list, nullable=False)  # ["Saket", "Hauz Khas"]
    move_in_date = Column(String(20), nullable=True)
    sleep_schedule = Column(String(20), default="flexible", nullable=False)  # early_bird, night_owl, flexible
    cleanliness_level = Column(String(20), default="moderate", nullable=False)  # neat_freak, moderate, relaxed
    smoking_policy = Column(String(20), default="non_smoker", nullable=False)  # non_smoker, smoker_outside, smoker
    drinking_policy = Column(String(20), default="social", nullable=False)  # non_drinker, social, regular
    pet_policy = Column(String(20), default="any", nullable=False)  # no_pets, dog_friendly, cat_friendly, any
    guest_policy = Column(String(20), default="weekends_only", nullable=False)  # no_guests, weekends_only, flexible
    food_preference = Column(String(20), default="vegetarian", nullable=False)  # pure_veg, vegetarian, non_veg
    wfh_status = Column(String(20), default="hybrid", nullable=False)  # daily_office, hybrid, full_remote

    user = relationship("User", back_populates="preferences")

class ConsentRecord(Base):
    __tablename__ = "consent_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    consent_type = Column(String(50), nullable=False)  # "terms_v1", "privacy_v1", "demo_id_notice"
    is_granted = Column(Boolean, default=True, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    ip_address = Column(String(45), nullable=True)

    user = relationship("User", back_populates="consents")

class DataRequest(Base):
    __tablename__ = "data_requests"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    request_type = Column(String(30), nullable=False)  # "export", "deletion"
    status = Column(String(20), default="completed", nullable=False)
    requested_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, default=datetime.utcnow, nullable=False)
