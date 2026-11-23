from datetime import datetime, timedelta
from typing import Tuple, List, Optional
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from app.core.config import settings
from app.models.listing import Property
from app.models.application import Application, Match
from app.models.chat import Conversation, Message
from app.models.user import User
from app.services.moderation_service import ModerationService

class MatchingService:
    @staticmethod
    async def apply_to_listing(
        seeker_id: str, 
        property_id: str, 
        note: Optional[str], 
        db: AsyncSession
    ) -> Application:
        """
        Create a new application.
        Strict Invariants:
        1. Seeker cannot apply to their own listing (seeker_id != host_id).
        2. Listing must be active (closed/paused listings reject applications).
        3. No duplicate active application for the same seeker and listing.
        4. Expiry timer is set to exactly 7 days from creation.
        """
        # Fetch property
        stmt = select(Property).where(Property.id == property_id)
        result = await db.execute(stmt)
        prop = result.scalars().first()
        if not prop:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property listing not found.")

        # Invariant 1: Prevent self-application
        if prop.host_id == seeker_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot apply to your own listing."
            )

        # Invariant 2: Closed listings cannot receive applications
        if prop.status != "active":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This listing is not currently active and cannot receive new applications."
            )

        # Invariant 3: Blocked relationship cannot apply
        if await ModerationService.is_blocked(seeker_id, prop.host_id, db):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot apply to this listing: communication between seeker and host is blocked."
            )

        # Invariant 4: Prevent duplicate active applications
        stmt_dup = select(Application).where(
            Application.property_id == property_id,
            Application.seeker_id == seeker_id,
            Application.status.in_(["pending_host_review", "host_accepted", "confirmed_match"])
        )
        res_dup = await db.execute(stmt_dup)
        if res_dup.scalars().first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You already have an active application for this listing."
            )

        now = datetime.utcnow()
        expires_at = now + timedelta(days=settings.APPLICATION_EXPIRY_DAYS)

        application = Application(
            property_id=property_id,
            seeker_id=seeker_id,
            host_id=prop.host_id,
            note=note,
            status="pending_host_review",
            expires_at=expires_at,
            created_at=now
        )
        db.add(application)
        await db.commit()
        await db.refresh(application)
        return application

    @staticmethod
    async def host_decide_application(
        host_id: str, 
        application_id: str, 
        action: str, 
        db: AsyncSession
    ) -> Application:
        """
        Host accepts or rejects an application.
        Strict Invariants:
        1. Only the listing's authorized host can decide.
        2. Must be in 'pending_host_review' status.
        3. If accepted, starts 48-hour Seeker Confirmation Window.
        """
        stmt = select(Application).where(Application.id == application_id)
        result = await db.execute(stmt)
        app = result.scalars().first()
        if not app:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

        if app.host_id != host_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the listing host can decide on this application.")

        # Blocked relationship cannot advance application
        if await ModerationService.is_blocked(app.seeker_id, app.host_id, db):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot process application: communication between seeker and host is blocked."
            )

        if app.status != "pending_host_review":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail=f"Cannot decide on an application with status '{app.status}'."
            )

        now = datetime.utcnow()
        if now > app.expires_at:
            app.status = "expired"
            await db.commit()
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This application has expired (7-day review window elapsed).")

        app.host_decided_at = now

        if action.lower() == "accept":
            app.status = "host_accepted"
            app.confirmation_deadline = now + timedelta(hours=settings.SEEKER_CONFIRMATION_HOURS)
        elif action.lower() == "reject":
            app.status = "rejected"
        else:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Action must be 'accept' or 'reject'.")

        await db.commit()
        await db.refresh(app)
        return app

    @staticmethod
    async def seeker_confirm_application(
        seeker_id: str, 
        application_id: str, 
        action: str, 
        db: AsyncSession
    ) -> Tuple[Application, Optional[Match]]:
        """
        Seeker confirms or declines after host acceptance.
        Strict Invariants:
        1. Only the applying seeker can confirm.
        2. Status must be 'host_accepted'.
        3. Confirmation must be within 48 hours of host acceptance.
        4. Mutual confirmation unlocks the Match and Private Conversation.
        """
        stmt = select(Application).where(Application.id == application_id)
        result = await db.execute(stmt)
        app = result.scalars().first()
        if not app:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

        if app.seeker_id != seeker_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the applicant seeker can confirm this application.")

        # Blocked relationship cannot advance application or match
        if await ModerationService.is_blocked(app.seeker_id, app.host_id, db):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot confirm application: communication between seeker and host is blocked."
            )

        if app.status != "host_accepted":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail=f"Cannot confirm application with status '{app.status}'. Host must accept first."
            )

        now = datetime.utcnow()
        if app.confirmation_deadline and now > app.confirmation_deadline:
            app.status = "expired"
            await db.commit()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="The 48-hour seeker confirmation window has expired."
            )

        match = None
        if action.lower() == "confirm":
            app.status = "confirmed_match"
            app.seeker_confirmed_at = now

            # Create Match
            match = Match(
                application_id=app.id,
                property_id=app.property_id,
                seeker_id=app.seeker_id,
                host_id=app.host_id,
                matched_at=now,
                exact_address_shared=False,
                status="active"
            )
            db.add(match)
            await db.flush()

            # Unlock Private 1:1 Conversation
            conversation = Conversation(
                match_id=match.id,
                participant_one_id=app.seeker_id,
                participant_two_id=app.host_id,
                is_active=True,
                created_at=now
            )
            db.add(conversation)
            await db.flush()

            # Insert initial educational scam warning message
            welcome_msg = Message(
                conversation_id=conversation.id,
                sender_id=app.host_id,
                content="System Security Notice: Congratulations on your mutual match! Never transfer money, deposits, or token amounts before viewing the property in person. RoomSync staff will never ask for advance payments via chat.",
                message_type="system_warning"
            )
            db.add(welcome_msg)

        elif action.lower() == "decline":
            app.status = "seeker_withdrawn"
        else:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Action must be 'confirm' or 'decline'.")

        await db.commit()
        await db.refresh(app)
        return app, match

    @staticmethod
    async def seeker_withdraw_application(
        seeker_id: str, 
        application_id: str, 
        db: AsyncSession
    ) -> Application:
        """Seeker voluntarily withdraws their application before matching."""
        stmt = select(Application).where(Application.id == application_id)
        result = await db.execute(stmt)
        app = result.scalars().first()
        if not app:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

        if app.seeker_id != seeker_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized.")

        if app.status not in ["pending_host_review", "host_accepted"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail=f"Cannot withdraw an application with status '{app.status}'."
            )

        app.status = "seeker_withdrawn"
        await db.commit()
        await db.refresh(app)
        return app

    @staticmethod
    async def check_and_expire_applications(db: AsyncSession) -> int:
        """
        Background expiry engine:
        1. Transitions 'pending_host_review' past 7-day expires_at to 'expired'.
        2. Transitions 'host_accepted' past 48-hour confirmation_deadline to 'expired'.
        Returns total number of applications expired.
        """
        now = datetime.utcnow()
        count = 0

        # Phase 1: 7-day rule
        stmt_7d = select(Application).where(
            Application.status == "pending_host_review",
            Application.expires_at < now
        )
        res_7d = await db.execute(stmt_7d)
        expired_7d = res_7d.scalars().all()
        for app in expired_7d:
            app.status = "expired"
            count += 1

        # Phase 2: 48-hour seeker confirmation deadline
        stmt_48h = select(Application).where(
            Application.status == "host_accepted",
            Application.confirmation_deadline < now
        )
        res_48h = await db.execute(stmt_48h)
        expired_48h = res_48h.scalars().all()
        for app in expired_48h:
            app.status = "expired"
            count += 1

        if count > 0:
            await db.commit()
        return count
