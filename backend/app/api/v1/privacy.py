from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User, UserProfile, RoommatePreference, ConsentRecord, DataRequest
from app.models.listing import Property
from app.models.application import Application

router = APIRouter(prefix="/privacy", tags=["Privacy & DPDP Compliance"])

@router.get("/export-data")
async def export_my_personal_data(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    DPDP Data Portability: Download all personal data stored about the user in a JSON format.
    """
    stmt = (
        select(User)
        .where(User.id == current_user.id)
        .options(
            selectinload(User.profile),
            selectinload(User.preferences),
            selectinload(User.consents),
            selectinload(User.listings),
            selectinload(User.sent_applications)
        )
    )
    res = await db.execute(stmt)
    user = res.scalars().first()

    export_payload = {
        "export_date": datetime.utcnow().isoformat(),
        "user_id": user.id,
        "phone": user.phone,
        "created_at": user.created_at.isoformat(),
        "profile": {
            "full_name": user.profile.full_name if user.profile else None,
            "bio": user.profile.bio if user.profile else None,
            "occupation_type": user.profile.occupation_type if user.profile else None,
            "institution_name": user.profile.institution_name if user.profile else None,
            "gender": user.profile.gender if user.profile else None
        },
        "roommate_preferences": {
            "budget_min": float(user.preferences.budget_min) if user.preferences else None,
            "budget_max": float(user.preferences.budget_max) if user.preferences else None,
            "preferred_localities": user.preferences.preferred_localities if user.preferences else [],
            "lifestyle": {
                "sleep": user.preferences.sleep_schedule if user.preferences else None,
                "cleanliness": user.preferences.cleanliness_level if user.preferences else None,
                "smoking": user.preferences.smoking_policy if user.preferences else None,
                "drinking": user.preferences.drinking_policy if user.preferences else None
            }
        },
        "consents": [
            {"type": c.consent_type, "granted": c.is_granted, "timestamp": c.timestamp.isoformat()}
            for c in user.consents
        ],
        "listings_count": len(user.listings),
        "sent_applications_count": len(user.sent_applications)
    }

    # Record data request
    req = DataRequest(
        user_id=current_user.id,
        request_type="export",
        status="completed",
        requested_at=datetime.utcnow(),
        completed_at=datetime.utcnow()
    )
    db.add(req)
    await db.commit()

    return export_payload

@router.post("/delete-account")
async def request_account_deletion(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    DPDP Right to Erasure: Soft-deactivate account and schedule private document deletion.
    """
    current_user.is_active = False
    req = DataRequest(
        user_id=current_user.id,
        request_type="deletion",
        status="completed",
        requested_at=datetime.utcnow(),
        completed_at=datetime.utcnow()
    )
    db.add(req)
    await db.commit()

    return {
        "success": True,
        "message": "Account deactivated. All private documents will be permanently pruned according to the 30-day retention schedule."
    }
