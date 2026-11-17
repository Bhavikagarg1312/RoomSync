import io
import random
import string
from datetime import datetime, timedelta
from typing import Optional, List, Tuple
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from PIL import Image
import imagehash
from app.core.config import settings
from app.models.listing import Property, PropertyMedia, FreshVideoChallenge
from app.models.trust import Verification, TrustEvent
from app.models.user import User, UserProfile

class TrustService:
    @staticmethod
    def compute_image_phash(image_bytes: bytes) -> str:
        """Calculate perceptual hash (pHash) for static images."""
        try:
            image = Image.open(io.BytesIO(image_bytes))
            # Convert to RGB if needed
            if image.mode != "RGB":
                image = image.convert("RGB")
            h = imagehash.phash(image)
            return str(h)
        except Exception:
            # Fallback if image cannot be parsed
            return ""

    @staticmethod
    async def screen_duplicate_image(phash_str: str, db: AsyncSession) -> bool:
        """
        Screen if an image hash has high similarity (>= 90% match / hamming distance <= 5)
        against existing images in the database.
        Returns True if flagged as duplicate for human review. Never auto-bans.
        """
        if not phash_str:
            return False
        
        try:
            target_hash = imagehash.hex_to_hash(phash_str)
            stmt = select(PropertyMedia.perceptual_hash).where(PropertyMedia.perceptual_hash.isnot(None))
            result = await db.execute(stmt)
            existing_hashes = result.scalars().all()

            for h_str in existing_hashes:
                if h_str:
                    existing_hash = imagehash.hex_to_hash(h_str)
                    hamming_dist = target_hash - existing_hash
                    # A difference <= 5 out of 64 bits represents > 92% similarity
                    if hamming_dist <= 5:
                        return True
            return False
        except Exception:
            return False

    @staticmethod
    async def create_fresh_video_challenge(property_id: str, host_id: str, db: AsyncSession) -> FreshVideoChallenge:
        """
        Generate a single-use random challenge code that expires in 15 minutes.
        Clearly disclaims that this proves recency of access only.
        """
        # Verify property ownership
        stmt = select(Property).where(Property.id == property_id, Property.host_id == host_id)
        result = await db.execute(stmt)
        prop = result.scalars().first()
        if not prop:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found or unauthorized.")

        # Generate single-use random code (e.g. SYNC-7429)
        random_digits = "".join(random.choices(string.digits, k=4))
        code = f"SYNC-{random_digits}"

        now = datetime.utcnow()
        expires = now + timedelta(minutes=settings.FRESH_VIDEO_EXPIRY_MINUTES)

        challenge = FreshVideoChallenge(
            property_id=property_id,
            host_id=host_id,
            challenge_code=code,
            issued_at=now,
            expires_at=expires,
            status="issued",
            disclaimer="Proves recency of physical access only; does not prove property ownership, rental authority, or absence of digital alterations."
        )
        db.add(challenge)
        await db.commit()
        await db.refresh(challenge)
        return challenge

    @staticmethod
    async def submit_fresh_video_challenge(
        challenge_id: str, 
        host_id: str, 
        video_storage_key: str, 
        db: AsyncSession
    ) -> FreshVideoChallenge:
        """
        Submit a recorded video against a single-use challenge code.
        Enforces 15-minute expiry and marks code consumed.
        """
        stmt = select(FreshVideoChallenge).where(
            FreshVideoChallenge.id == challenge_id,
            FreshVideoChallenge.host_id == host_id
        )
        result = await db.execute(stmt)
        challenge = result.scalars().first()
        if not challenge:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found.")

        if challenge.status != "issued":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Challenge code has already been used.")

        now = datetime.utcnow()
        if now > challenge.expires_at:
            challenge.status = "expired"
            await db.commit()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Challenge has expired (15-minute limit exceeded). Please generate a fresh code."
            )

        challenge.submitted_at = now
        challenge.media_storage_key = video_storage_key
        challenge.status = "submitted"  # Consumed, pending review
        
        # Add a verification entry for property
        verification = Verification(
            target_type="property",
            target_id=challenge.property_id,
            check_type="fresh_video",
            status="pending",
            method="VIDEO_CHALLENGE",
            evidence_summary=f"Fresh video submitted with code {challenge.challenge_code} within 15 min window.",
            limitations_disclaimer=challenge.disclaimer
        )
        db.add(verification)
        await db.commit()
        await db.refresh(challenge)
        return challenge

    @staticmethod
    async def simulate_demo_id_verification(
        user_id: str, 
        mock_id_type: str, 
        full_name: str, 
        db: AsyncSession
    ) -> Verification:
        """
        Simulate an identity check for demo/learning purposes.
        Prominently labeled 'Demo verification — not a real identity check'.
        """
        disclaimer = "Demo verification — not a real identity check. Simulated identity check for evaluation purposes only."
        
        # Check if already verified
        stmt = select(Verification).where(
            Verification.target_id == user_id,
            Verification.check_type == "demo_id"
        )
        result = await db.execute(stmt)
        existing = result.scalars().first()
        
        if existing:
            existing.status = "passed"
            existing.evidence_summary = f"{mock_id_type} verified (Simulated). Name: {full_name}."
            existing.verified_at = datetime.utcnow()
            await db.commit()
            await db.refresh(existing)
            return existing

        verification = Verification(
            target_type="user",
            target_id=user_id,
            check_type="demo_id",
            status="passed",
            method="DEMO_SIMULATOR",
            evidence_summary=f"{mock_id_type} verified (Simulated). Name: {full_name}.",
            limitations_disclaimer=disclaimer,
            verified_at=datetime.utcnow()
        )
        db.add(verification)
        await db.commit()
        await db.refresh(verification)
        return verification

    @staticmethod
    async def get_trust_card(target_id: str, target_type: str, db: AsyncSession) -> dict:
        """
        Generate itemized Trust Card showing every completed check, date, method,
        evidence summary and explicit limitations.
        """
        stmt = select(Verification).where(
            Verification.target_id == target_id,
            Verification.target_type == target_type
        )
        result = await db.execute(stmt)
        checks = result.scalars().all()

        passed_count = sum(1 for c in checks if c.status == "passed")
        
        if passed_count >= 3:
            level = "Strong"
        elif passed_count >= 1:
            level = "Standard"
        else:
            level = "Basic"

        return {
            "target_id": target_id,
            "target_type": target_type,
            "overall_trust_level": level,
            "checks": [
                {
                    "id": c.id,
                    "target_type": c.target_type,
                    "target_id": c.target_id,
                    "check_type": c.check_type,
                    "status": c.status,
                    "method": c.method,
                    "evidence_summary": c.evidence_summary,
                    "limitations_disclaimer": c.limitations_disclaimer,
                    "verified_at": c.verified_at.isoformat() if c.verified_at else None,
                    "expires_at": c.expires_at.isoformat() if c.expires_at else None,
                }
                for c in checks
            ],
            "limitations_notice": "RoomSync presents individual verification evidence transparently. Verification demonstrates that specific checks were completed at a given point in time; it does not guarantee ongoing safety, personal character, or future conduct."
        }
