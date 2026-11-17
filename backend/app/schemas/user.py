from typing import Optional, List
from pydantic import BaseModel

class UserProfileUpdate(BaseModel):
    full_name: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    occupation_type: str = "student"  # "student" or "working_professional"
    institution_name: Optional[str] = None
    gender: Optional[str] = None
    dob: Optional[str] = None

class UserProfileResponse(BaseModel):
    id: str
    user_id: str
    full_name: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    occupation_type: str
    institution_name: Optional[str] = None
    gender: Optional[str] = None
    dob: Optional[str] = None

    class Config:
        from_attributes = True

class RoommatePreferenceUpdate(BaseModel):
    budget_min: float = 5000.0
    budget_max: float = 25000.0
    preferred_localities: List[str] = []
    move_in_date: Optional[str] = None
    sleep_schedule: str = "flexible"
    cleanliness_level: str = "moderate"
    smoking_policy: str = "non_smoker"
    drinking_policy: str = "social"
    pet_policy: str = "any"
    guest_policy: str = "weekends_only"
    food_preference: str = "vegetarian"
    wfh_status: str = "hybrid"

class RoommatePreferenceResponse(RoommatePreferenceUpdate):
    id: str
    user_id: str

    class Config:
        from_attributes = True

class UserMeResponse(BaseModel):
    id: str
    phone: str
    role_preference: str
    is_active: bool
    roles: List[str] = []
    profile: Optional[UserProfileResponse] = None
    preferences: Optional[RoommatePreferenceResponse] = None
