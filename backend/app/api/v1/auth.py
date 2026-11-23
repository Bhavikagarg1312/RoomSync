from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.schemas.auth import OTPRequest, OTPResponse, OTPVerifyRequest, TokenResponse, RoleSwitchRequest
from app.schemas.user import UserMeResponse, UserProfileResponse, RoommatePreferenceResponse
from app.services.auth_service import AuthService
from app.models.user import User, UserProfile, RoommatePreference, UserRole

router = APIRouter(prefix="/auth", tags=["Authentication & Roles"])

@router.post("/request-otp", response_model=OTPResponse)
async def request_otp(payload: OTPRequest, db: AsyncSession = Depends(get_db)):
    """Request an SMS OTP. In development, code 123456 is used."""
    success, message, is_mock = await AuthService.request_otp(payload.phone, db)
    return OTPResponse(success=success, message=message, is_mock=is_mock)

@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(payload: OTPVerifyRequest, db: AsyncSession = Depends(get_db)):
    """Verify phone OTP and retrieve JWT bearer token."""
    user, token, is_new = await AuthService.verify_otp(payload.phone, payload.otp_code, db, role=payload.role)
    return TokenResponse(
        access_token=token,
        user_id=user.id,
        phone=user.phone,
        role_preference=user.role_preference,
        is_new_user=is_new
    )

@router.patch("/role-mode")
async def switch_role_mode(
    payload: RoleSwitchRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Switch active role between 'seeker' and 'host' seamlessly without logging out.
    """
    if payload.new_role not in ["seeker", "host"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Role must be 'seeker' or 'host'.")

    current_user.role_preference = payload.new_role
    await db.commit()
    return {
        "success": True,
        "message": f"Active role switched to {payload.new_role}.",
        "active_role": payload.new_role
    }

@router.get("/me", response_model=UserMeResponse)
async def get_my_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve current authenticated user's complete account profile and preferences."""
    stmt = (
        select(User)
        .where(User.id == current_user.id)
        .options(
            selectinload(User.profile),
            selectinload(User.preferences),
            selectinload(User.roles)
        )
    )
    result = await db.execute(stmt)
    user = result.scalars().first()

    roles_list = [r.role for r in user.roles if r.is_active]

    profile_data = None
    if user.profile:
        profile_data = UserProfileResponse.from_orm(user.profile)

    pref_data = None
    if user.preferences:
        pref_data = RoommatePreferenceResponse.from_orm(user.preferences)

    return UserMeResponse(
        id=user.id,
        phone=user.phone,
        role_preference=user.role_preference,
        is_active=user.is_active,
        roles=roles_list,
        profile=profile_data,
        preferences=pref_data
    )
