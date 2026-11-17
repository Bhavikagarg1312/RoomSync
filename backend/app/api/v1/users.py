from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.schemas.user import UserProfileUpdate, UserProfileResponse, RoommatePreferenceUpdate, RoommatePreferenceResponse
from app.models.user import User, UserProfile, RoommatePreference
from app.services.trust_service import TrustService

router = APIRouter(prefix="/users", tags=["User Profiles & Preferences"])

@router.put("/profile", response_model=UserProfileResponse)
async def update_profile(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's profile information."""
    stmt = select(UserProfile).where(UserProfile.user_id == current_user.id)
    res = await db.execute(stmt)
    profile = res.scalars().first()

    if not profile:
        profile = UserProfile(user_id=current_user.id, **payload.dict())
        db.add(profile)
    else:
        for k, v in payload.dict().items():
            setattr(profile, k, v)

    await db.commit()
    await db.refresh(profile)
    return profile

@router.put("/preferences", response_model=RoommatePreferenceResponse)
async def update_preferences(
    payload: RoommatePreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's roommate and lifestyle preferences."""
    stmt = select(RoommatePreference).where(RoommatePreference.user_id == current_user.id)
    res = await db.execute(stmt)
    prefs = res.scalars().first()

    if not prefs:
        prefs = RoommatePreference(user_id=current_user.id, **payload.dict())
        db.add(prefs)
    else:
        for k, v in payload.dict().items():
            setattr(prefs, k, v)

    await db.commit()
    await db.refresh(prefs)
    return prefs

@router.get("/{user_id}/preview")
async def preview_public_profile(
    user_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Public profile preview ("See What Others See").
    Strict Invariant: Never reveals private phone number or private identity documents.
    Only shows verified check statuses, public bio, and lifestyle compatibility signals.
    """
    stmt = select(User).where(User.id == user_id).options(
        selectinload(User.profile),
        selectinload(User.preferences)
    )
    res = await db.execute(stmt)
    user = res.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    trust_card = await TrustService.get_trust_card(user_id, "user", db)

    return {
        "user_id": user.id,
        "full_name": user.profile.full_name if user.profile else "RoomSync Member",
        "avatar_url": user.profile.avatar_url if user.profile else None,
        "bio": user.profile.bio if user.profile else None,
        "occupation_type": user.profile.occupation_type if user.profile else "student",
        "institution_name": user.profile.institution_name if user.profile else None,
        "gender": user.profile.gender if user.profile else None,
        "lifestyle": {
            "sleep_schedule": user.preferences.sleep_schedule if user.preferences else "flexible",
            "cleanliness_level": user.preferences.cleanliness_level if user.preferences else "moderate",
            "smoking_policy": user.preferences.smoking_policy if user.preferences else "non_smoker",
            "drinking_policy": user.preferences.drinking_policy if user.preferences else "social",
            "pet_policy": user.preferences.pet_policy if user.preferences else "any",
            "food_preference": user.preferences.food_preference if user.preferences else "vegetarian",
            "wfh_status": user.preferences.wfh_status if user.preferences else "hybrid",
        },
        "trust_card": trust_card
    }
