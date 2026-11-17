from typing import Optional, List
from pydantic import BaseModel, Field

class PropertyMediaResponse(BaseModel):
    id: str
    media_type: str
    url: str
    is_cover: bool
    duplicate_flag: bool = False

    class Config:
        from_attributes = True

class ListingCreate(BaseModel):
    title: str = Field(..., max_length=150)
    description: str
    locality: str
    city: str = "Delhi NCR"
    exact_address: str = Field(..., description="Full private address (concealed until voluntarily shared)")
    approx_latitude: Optional[float] = None
    approx_longitude: Optional[float] = None
    property_type: str = "2bhk"
    room_type: str = "private_room"
    total_rent: float
    rent_per_person: float
    security_deposit: float
    maintenance_charges: float = 0.0
    brokerage_charges: float = 0.0
    furnishing_status: str = "semi_furnished"
    total_bedrooms: int = 2
    total_bathrooms: int = 2
    available_beds: int = 1
    current_occupants: int = 1
    host_relationship: str = "existing_tenant"
    amenities: List[str] = []
    house_rules: List[str] = []
    min_stay_months: int = 6
    available_from: str

class ListingPublicResponse(BaseModel):
    id: str
    host_id: str
    title: str
    description: str
    locality: str
    city: str
    approx_latitude: float
    approx_longitude: float
    approx_radius_meters: int = 500
    exact_address: Optional[str] = None  # None for public / unverified seekers!
    property_type: str
    room_type: str
    total_rent: float
    rent_per_person: float
    security_deposit: float
    maintenance_charges: float
    brokerage_charges: float
    furnishing_status: str
    total_bedrooms: int
    total_bathrooms: int
    available_beds: int
    current_occupants: int
    host_relationship: str
    amenities: List[str]
    house_rules: List[str]
    min_stay_months: int
    available_from: str
    status: str
    created_at: str
    cover_image_url: Optional[str] = None
    media: List[PropertyMediaResponse] = []
    host_name: Optional[str] = None
    host_avatar: Optional[str] = None
    host_trust_level: str = "Basic"
    fresh_video_verified: bool = False
    compatibility_score: Optional[int] = None

    class Config:
        from_attributes = True
