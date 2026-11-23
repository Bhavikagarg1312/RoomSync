from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.schemas.admin import BlockCreateRequest, UnblockRequest, BlockedUserResponse, ReportCreateRequest, AppealCreateRequest
from app.models.safety import Block, Report, Appeal, SavedListing
from app.models.listing import Property
from app.models.user import User
from app.services.moderation_service import ModerationService
from app.core.storage import get_storage_service

router = APIRouter(prefix="/safety", tags=["Safety, Blocking & Reports"])

@router.post("/block")
async def block_user(
    payload: BlockCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Block a user.
    Immediately prevents messages and closes active conversations.
    """
    block = await ModerationService.block_user(
        blocker_id=current_user.id,
        blocked_user_id=payload.blocked_user_id,
        reason=payload.reason,
        db=db
    )
    return {
        "success": True,
        "message": "User has been blocked. Active conversations are now closed."
    }

@router.post("/unblock")
async def unblock_user(
    payload: UnblockRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Unblock a user.
    Strict Invariant: Only the user who created the block can unblock that user,
    unless an authorized admin/moderator action applies.
    """
    await ModerationService.unblock_user(
        actor_id=current_user.id,
        blocked_user_id=payload.blocked_user_id,
        db=db,
        blocker_id=payload.blocker_id
    )
    return {
        "success": True,
        "message": "User has been successfully unblocked."
    }

@router.delete("/block/{blocked_user_id}")
async def unblock_user_delete(
    blocked_user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    DELETE endpoint alias to unblock a user.
    """
    await ModerationService.unblock_user(
        actor_id=current_user.id,
        blocked_user_id=blocked_user_id,
        db=db
    )
    return {
        "success": True,
        "message": "User has been successfully unblocked."
    }

@router.get("/blocked", response_model=List[BlockedUserResponse])
async def list_blocked_users(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List all users blocked by the authenticated user."""
    stmt = (
        select(Block)
        .where(Block.blocker_id == current_user.id)
        .order_by(Block.created_at.desc())
    )
    res = await db.execute(stmt)
    blocks = res.scalars().all()

    output = []
    for b in blocks:
        stmt_u = select(User).where(User.id == b.blocked_user_id).options(selectinload(User.profile))
        res_u = await db.execute(stmt_u)
        target_u = res_u.scalars().first()
        output.append(
            BlockedUserResponse(
                id=b.id,
                blocked_user_id=b.blocked_user_id,
                blocked_user_name=target_u.profile.full_name if target_u and target_u.profile else "RoomSync Member",
                reason=b.reason,
                created_at=b.created_at.isoformat()
            )
        )
    return output

@router.post("/report")
async def report_entity(
    payload: ReportCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit a safety report for staff moderation review."""
    report = await ModerationService.create_report(
        reporter_id=current_user.id,
        target_type=payload.target_type,
        target_id=payload.target_id,
        category=payload.category,
        description=payload.description,
        db=db
    )
    return {
        "success": True,
        "report_id": report.id,
        "message": "Report received and queued for moderator review."
    }

@router.post("/appeal")
async def appeal_moderation_decision(
    payload: AppealCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit an appeal against an adverse moderation decision."""
    appeal = await ModerationService.submit_appeal(
        user_id=current_user.id,
        case_id=payload.moderation_case_id,
        reason=payload.appeal_reason,
        db=db
    )
    return {
        "success": True,
        "appeal_id": appeal.id,
        "message": "Appeal submitted for secondary moderator review."
    }

@router.post("/save-listing/{property_id}")
async def toggle_save_listing(
    property_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Save or un-save a listing to favourites."""
    stmt = select(SavedListing).where(
        SavedListing.user_id == current_user.id,
        SavedListing.property_id == property_id
    )
    res = await db.execute(stmt)
    existing = res.scalars().first()

    if existing:
        await db.delete(existing)
        await db.commit()
        return {"saved": False, "message": "Listing removed from saved."}
    else:
        new_saved = SavedListing(user_id=current_user.id, property_id=property_id)
        db.add(new_saved)
        await db.commit()
        return {"saved": True, "message": "Listing saved to favourites."}

@router.get("/saved-listings")
async def list_saved_listings(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List all listings saved by current user."""
    # Direct join query
    stmt_props = (
        select(Property)
        .join(SavedListing, SavedListing.property_id == Property.id)
        .where(SavedListing.user_id == current_user.id)
        .options(selectinload(Property.media))
    )
    res = await db.execute(stmt_props)
    props = res.scalars().all()
    storage = get_storage_service()

    output = []
    for p in props:
        cover_url = None
        for m in p.media:
            if m.is_cover or not cover_url:
                cover_url = storage.get_url(m.storage_key, is_private=False)
        output.append({
            "id": p.id,
            "title": p.title,
            "locality": p.locality,
            "city": p.city,
            "rent_per_person": float(p.rent_per_person),
            "room_type": p.room_type,
            "cover_image_url": cover_url
        })
    return output
