from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.schemas.application import ApplicationCreate, ApplicationDecision, ApplicationConfirm, ApplicationResponse
from app.models.application import Application, Match
from app.models.listing import Property
from app.models.user import User
from app.services.matching_service import MatchingService

router = APIRouter(prefix="/applications", tags=["Applications & Matching Engine"])

@router.post("", response_model=ApplicationResponse)
async def create_application(
    payload: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Seeker applies for a room.
    Enforces server-side invariants:
    - Seeker cannot apply to their own listing.
    - Listing must be active.
    - No duplicate active applications.
    - Sets 7-day auto-expiry timer.
    """
    app = await MatchingService.apply_to_listing(
        seeker_id=current_user.id,
        property_id=payload.property_id,
        note=payload.note,
        db=db
    )
    
    # Fetch details for rich response
    stmt = select(Application).where(Application.id == app.id).options(
        selectinload(Application.property),
        selectinload(Application.seeker).selectinload(User.profile),
        selectinload(Application.host).selectinload(User.profile)
    )
    res = await db.execute(stmt)
    full_app = res.scalars().first()

    return ApplicationResponse(
        id=full_app.id,
        property_id=full_app.property_id,
        seeker_id=full_app.seeker_id,
        host_id=full_app.host_id,
        note=full_app.note,
        status=full_app.status,
        expires_at=full_app.expires_at.isoformat(),
        created_at=full_app.created_at.isoformat(),
        property_title=full_app.property.title if full_app.property else None,
        property_locality=full_app.property.locality if full_app.property else None,
        seeker_name=full_app.seeker.profile.full_name if full_app.seeker and full_app.seeker.profile else None,
        host_name=full_app.host.profile.full_name if full_app.host and full_app.host.profile else None
    )

@router.get("/me", response_model=List[ApplicationResponse])
async def list_my_applications(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all applications where current user is either seeker or host."""
    stmt = (
        select(Application)
        .where(or_(Application.seeker_id == current_user.id, Application.host_id == current_user.id))
        .options(
            selectinload(Application.property),
            selectinload(Application.seeker).selectinload(User.profile),
            selectinload(Application.host).selectinload(User.profile),
            selectinload(Application.match)
        )
        .order_by(Application.created_at.desc())
    )
    res = await db.execute(stmt)
    apps = res.scalars().all()

    output = []
    for a in apps:
        output.append(
            ApplicationResponse(
                id=a.id,
                property_id=a.property_id,
                seeker_id=a.seeker_id,
                host_id=a.host_id,
                note=a.note,
                status=a.status,
                host_decided_at=a.host_decided_at.isoformat() if a.host_decided_at else None,
                seeker_confirmed_at=a.seeker_confirmed_at.isoformat() if a.seeker_confirmed_at else None,
                expires_at=a.expires_at.isoformat(),
                confirmation_deadline=a.confirmation_deadline.isoformat() if a.confirmation_deadline else None,
                created_at=a.created_at.isoformat(),
                property_title=a.property.title if a.property else None,
                property_locality=a.property.locality if a.property else None,
                seeker_name=a.seeker.profile.full_name if a.seeker and a.seeker.profile else None,
                seeker_avatar=a.seeker.profile.avatar_url if a.seeker and a.seeker.profile else None,
                host_name=a.host.profile.full_name if a.host and a.host.profile else None,
                match_id=a.match.id if a.match else None
            )
        )
    return output

@router.get("/{id}")
async def get_application_detail(
    id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get application details.
    Strict Invariant: Accessible ONLY by the applicant seeker or the listing host.
    Third-party users are strictly forbidden.
    """
    stmt = (
        select(Application)
        .where(Application.id == id)
        .options(
            selectinload(Application.property),
            selectinload(Application.seeker).selectinload(User.profile),
            selectinload(Application.host).selectinload(User.profile),
            selectinload(Application.match).selectinload(Match.conversation)
        )
    )
    res = await db.execute(stmt)
    a = res.scalars().first()
    if not a:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

    if current_user.id != a.seeker_id and current_user.id != a.host_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to this application.")

    conv_id = None
    if a.match and a.match.conversation:
        conv_id = a.match.conversation.id

    return {
        "id": a.id,
        "property_id": a.property_id,
        "seeker_id": a.seeker_id,
        "host_id": a.host_id,
        "note": a.note,
        "status": a.status,
        "host_decided_at": a.host_decided_at.isoformat() if a.host_decided_at else None,
        "seeker_confirmed_at": a.seeker_confirmed_at.isoformat() if a.seeker_confirmed_at else None,
        "expires_at": a.expires_at.isoformat(),
        "confirmation_deadline": a.confirmation_deadline.isoformat() if a.confirmation_deadline else None,
        "created_at": a.created_at.isoformat(),
        "property_title": a.property.title if a.property else None,
        "property_locality": a.property.locality if a.property else None,
        "property_rent": float(a.property.rent_per_person) if a.property else None,
        "seeker_name": a.seeker.profile.full_name if a.seeker and a.seeker.profile else None,
        "seeker_avatar": a.seeker.profile.avatar_url if a.seeker and a.seeker.profile else None,
        "host_name": a.host.profile.full_name if a.host and a.host.profile else None,
        "match_id": a.match.id if a.match else None,
        "conversation_id": conv_id
    }

@router.post("/{id}/decide")
async def host_decide_application(
    id: str,
    payload: ApplicationDecision,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Host accepts or rejects an application.
    If accepted, the 48-hour Seeker Confirmation Window starts.
    Chat is NOT yet unlocked!
    """
    app = await MatchingService.host_decide_application(
        host_id=current_user.id,
        application_id=id,
        action=payload.action,
        db=db
    )
    return {
        "success": True,
        "status": app.status,
        "confirmation_deadline": app.confirmation_deadline.isoformat() if app.confirmation_deadline else None,
        "message": "Application accepted. Waiting for seeker's confirmation within 48 hours." if app.status == "host_accepted" else "Application rejected."
    }

@router.post("/{id}/confirm")
async def seeker_confirm_application(
    id: str,
    payload: ApplicationConfirm,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Seeker confirms after host acceptance.
    Double opt-in complete! Creates match and UNLOCKS private 1:1 chat.
    """
    app, match = await MatchingService.seeker_confirm_application(
        seeker_id=current_user.id,
        application_id=id,
        action=payload.action,
        db=db
    )
    return {
        "success": True,
        "status": app.status,
        "matched": match is not None,
        "match_id": match.id if match else None,
        "message": "It's a Match! Private 1:1 chat is now unlocked." if match else "Application declined."
    }

@router.post("/{id}/withdraw")
async def seeker_withdraw_application(
    id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Seeker cancels application before match."""
    app = await MatchingService.seeker_withdraw_application(
        seeker_id=current_user.id,
        application_id=id,
        db=db
    )
    return {"success": True, "status": app.status, "message": "Application withdrawn."}
