from typing import Optional
from pydantic import BaseModel, Field

class OTPRequest(BaseModel):
    phone: str = Field(..., description="Indian phone number in E.164 format, e.g. +919876543210")

class OTPResponse(BaseModel):
    success: bool
    message: str
    is_mock: bool = False
    cooldown_seconds: int = 30

class OTPVerifyRequest(BaseModel):
    phone: str = Field(..., description="Phone number")
    otp_code: str = Field(..., description="6-digit OTP code")
    role: Optional[str] = Field(None, description="Selected role: 'seeker' or 'host'")

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    phone: str
    role_preference: str
    is_new_user: bool = False

class RoleSwitchRequest(BaseModel):
    new_role: str = Field(..., description="'seeker' or 'host'")
