import uuid
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user
from app.core.storage import get_storage_service
from app.schemas.trust import TrustCardResponse, FreshVideoChallengeResponse, DemoIDVerifyRequest
from app.models.user import User
from app.models.trust import Verification
from app.services.trust_service import TrustService

router = APIRouter(prefix="/trust", tags=["Trust Cards & Verifications"])

@router.get("/card/{target_type}/{target_id}", response_model=TrustCardResponse)
async def get_trust_card(
    target_type: str,
    target_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve an itemised Trust Card for a user or property.
    Shows individual checks, dates, methods, evidence summaries, and clear limitations.
    Never claims 100% safety or genuine status.
    """
    if target_type not in ["user", "property"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="target_type must be 'user' or 'property'.")

    return await TrustService.get_trust_card(target_id, target_type, db)

@router.post("/demo-id")
async def verify_demo_id(
    payload: DemoIDVerifyRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Simulated Demo Identity Verification.
    Strict Invariant: Prominently marked 'Demo verification — not a real identity check'.
    Never collects or stores real identity documents.
    """
    verification = await TrustService.simulate_demo_id_verification(
        user_id=current_user.id,
        mock_id_type=payload.mock_id_type,
        full_name=payload.full_name_on_doc,
        db=db
    )
    return {
        "success": True,
        "status": verification.status,
        "evidence_summary": verification.evidence_summary,
        "disclaimer": verification.limitations_disclaimer,
        "message": "Demo identity verification completed successfully."
    }

@router.post("/fresh-video/challenge", response_model=FreshVideoChallengeResponse)
async def request_fresh_video_challenge(
    property_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Generate a server-generated single-use challenge code expiring in 15 minutes.
    Disclaimer: Proves recency of physical access only; does not prove property ownership.
    """
    challenge = await TrustService.create_fresh_video_challenge(
        property_id=property_id,
        host_id=current_user.id,
        db=db
    )
    return FreshVideoChallengeResponse(
        challenge_id=challenge.id,
        property_id=challenge.property_id,
        challenge_code=challenge.challenge_code,
        issued_at=challenge.issued_at.isoformat(),
        expires_at=challenge.expires_at.isoformat(),
        status=challenge.status,
        disclaimer=challenge.disclaimer
    )

@router.post("/fresh-video/submit")
async def submit_fresh_video(
    challenge_id: str = Form(...),
    video: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Submit recorded video against single-use code.
    Enforces 15-minute expiration and saves video directly to private storage.
    """
    content = await video.read()
    storage = get_storage_service()

    file_ext = video.filename.split(".")[-1] if "." in video.filename else "mp4"
    storage_key = f"challenges/{challenge_id}/{uuid.uuid4()}.{file_ext}"

    # Save to private storage
    await storage.save_file(storage_key, content, video.content_type, is_private=True)

    challenge = await TrustService.submit_fresh_video_challenge(
        challenge_id=challenge_id,
        host_id=current_user.id,
        video_storage_key=storage_key,
        db=db
    )

    return {
        "success": True,
        "status": challenge.status,
        "submitted_at": challenge.submitted_at.isoformat(),
        "disclaimer": challenge.disclaimer,
        "message": "Fresh video challenge submitted for moderator review. Code has been consumed."
    }

@router.post("/affiliation")
async def upload_affiliation_document(
    affiliation_type: str = Form(...),  # "student" or "working_professional"
    document: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Upload student ID card or employee badge.
    Saved to private storage with restricted access.
    """
    content = await document.read()
    storage = get_storage_service()

    file_ext = document.filename.split(".")[-1] if "." in document.filename else "jpg"
    storage_key = f"affiliations/{current_user.id}/{uuid.uuid4()}.{file_ext}"

    await storage.save_file(storage_key, content, document.content_type, is_private=True)

    verification = Verification(
        target_type="user",
        target_id=current_user.id,
        check_type="college_affiliation" if affiliation_type == "student" else "company_affiliation",
        status="pending",
        method="DOCUMENT_UPLOAD",
        evidence_summary=f"Affiliation document uploaded for {affiliation_type} status.",
        limitations_disclaimer="Confirms document provided; does not independently verify active employment or enrollment."
    )
    db.add(verification)
    await db.commit()
    await db.refresh(verification)

    return {
        "success": True,
        "status": "pending",
        "message": "Affiliation document submitted to staff queue for review."
    }
