from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, require_role
from app.core.storage import get_storage_service
from app.schemas.admin import ModerationDecisionRequest, AuditLogResponse
from app.models.safety import ModerationCase, Report, Appeal, AuditLog
from app.models.listing import Property, PropertyMedia, FreshVideoChallenge
from app.models.application import Application, Match
from app.models.user import User, UserProfile
from app.models.trust import Verification
from app.services.moderation_service import ModerationService

router = APIRouter(prefix="/admin", tags=["Staff Moderation & Auditing"])

@router.get("/dashboard")
async def get_admin_metrics(
    current_user: User = Depends(require_role("moderator")),
    db: AsyncSession = Depends(get_db)
):
    """Staff dashboard metrics overview."""
    total_users = await db.scalar(select(func.count(User.id)))
    total_listings = await db.scalar(select(func.count(Property.id)))
    active_applications = await db.scalar(select(func.count(Application.id)).where(Application.status == "pending_host_review"))
    total_matches = await db.scalar(select(func.count(Match.id)))
    pending_cases = await db.scalar(select(func.count(ModerationCase.id)).where(ModerationCase.status == "pending"))
    open_reports = await db.scalar(select(func.count(Report.id)).where(Report.status == "open"))
    open_appeals = await db.scalar(select(func.count(Appeal.id)).where(Appeal.status == "submitted"))
    duplicate_images = await db.scalar(select(func.count(PropertyMedia.id)).where(PropertyMedia.duplicate_flag == True))

    return {
        "metrics": {
            "total_users": total_users,
            "total_listings": total_listings,
            "active_applications": active_applications,
            "total_matches": total_matches,
            "pending_moderation_cases": pending_cases,
            "open_reports": open_reports,
            "open_appeals": open_appeals,
            "duplicate_media_flags": duplicate_images
        }
    }

@router.get("/cases")
async def list_moderation_cases(
    status_filter: str = Query("pending"),
    current_user: User = Depends(require_role("moderator")),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve moderation review queue."""
    stmt = select(ModerationCase)
    if status_filter != "all":
        stmt = stmt.where(ModerationCase.status == status_filter)
    stmt = stmt.order_by(ModerationCase.created_at.desc())

    res = await db.execute(stmt)
    cases = res.scalars().all()

    return [
        {
            "id": c.id,
            "case_type": c.case_type,
            "target_id": c.target_id,
            "status": c.status,
            "decision_notes": c.decision_notes,
            "created_at": c.created_at.isoformat()
        }
        for c in cases
    ]

@router.post("/cases/{id}/decide")
async def decide_case(
    id: str,
    payload: ModerationDecisionRequest,
    current_user: User = Depends(require_role("moderator")),
    db: AsyncSession = Depends(get_db)
):
    """
    Staff decides on a moderation case.
    Strict Invariant: Mandatory written decision_notes and immutable audit log entry.
    """
    case = await ModerationService.decide_moderation_case(
        moderator_id=current_user.id,
        case_id=id,
        action=payload.action,
        decision_notes=payload.decision_notes,
        db=db
    )
    return {
        "success": True,
        "case_id": case.id,
        "status": case.status,
        "decision_notes": case.decision_notes,
        "message": f"Moderation decision '{payload.action}' recorded with audit log entry."
    }

@router.get("/audit-logs", response_model=List[AuditLogResponse])
async def list_audit_logs(
    limit: int = Query(50, le=100),
    current_user: User = Depends(require_role("moderator")),
    db: AsyncSession = Depends(get_db)
):
    """View immutable system audit logs."""
    stmt = select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit)
    res = await db.execute(stmt)
    logs = res.scalars().all()

    return [
        AuditLogResponse(
            id=l.id,
            actor_id=l.actor_id,
            action=l.action,
            resource_type=l.resource_type,
            resource_id=l.resource_id,
            ip_address=l.ip_address,
            details=l.details or {},
            created_at=l.created_at.isoformat()
        )
        for l in logs
    ]

@router.get("/private-document/{file_key:path}")
async def view_private_document(
    file_key: str,
    current_user: User = Depends(require_role("moderator")),
    db: AsyncSession = Depends(get_db)
):
    """
    Staff accesses a private verification document or video.
    Strict Invariant: Generates a 5-minute signed URL AND logs an audit event.
    """
    storage = get_storage_service()
    url = storage.get_url(file_key, is_private=True, expires_in=300)

    # Log audit event
    await ModerationService.log_audit(
        actor_id=current_user.id,
        action="VIEW_PRIVATE_DOCUMENT",
        resource_type="storage_file",
        resource_id=file_key,
        details={"expiry_seconds": 300},
        db=db
    )

    return {
        "access_url": url,
        "expires_in_seconds": 300,
        "message": "Authorized signed URL generated and logged to audit trail."
    }
