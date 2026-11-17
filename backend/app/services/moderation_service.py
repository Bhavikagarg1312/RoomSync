from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from app.models.safety import Block, Report, ModerationCase, Appeal, AuditLog
from app.models.chat import Conversation
from app.models.listing import Property
from app.models.user import User

class ModerationService:
    @staticmethod
    async def log_audit(
        actor_id: str,
        action: str,
        resource_type: str,
        resource_id: str,
        details: Dict[str, Any],
        db: AsyncSession,
        ip_address: Optional[str] = None
    ) -> AuditLog:
        """
        Record an immutable entry in the audit log for all sensitive actions
        (document views, moderation decisions, suspensions, role switches).
        """
        entry = AuditLog(
            actor_id=actor_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            ip_address=ip_address,
            details=details,
            created_at=datetime.utcnow()
        )
        db.add(entry)
        await db.commit()
        await db.refresh(entry)
        return entry

    @staticmethod
    async def create_report(
        reporter_id: str,
        target_type: str,
        target_id: str,
        category: str,
        description: str,
        db: AsyncSession
    ) -> Report:
        """Submit a safety report and queue a moderation case."""
        report = Report(
            reporter_id=reporter_id,
            target_type=target_type,
            target_id=target_id,
            category=category,
            description=description,
            status="open",
            created_at=datetime.utcnow()
        )
        db.add(report)
        await db.flush()

        case = ModerationCase(
            case_type="report",
            target_id=target_id,
            status="pending",
            created_at=datetime.utcnow()
        )
        db.add(case)
        await db.commit()
        await db.refresh(report)
        return report

    @staticmethod
    async def block_user(
        blocker_id: str,
        blocked_user_id: str,
        reason: Optional[str],
        db: AsyncSession
    ) -> Block:
        """
        Block a user.
        Invariants:
        1. Cannot block yourself.
        2. Deactivates any active 1:1 conversation between these two users immediately.
        """
        if blocker_id == blocked_user_id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot block yourself.")

        # Check existing block
        stmt = select(Block).where(Block.blocker_id == blocker_id, Block.blocked_user_id == blocked_user_id)
        res = await db.execute(stmt)
        if res.scalars().first():
            return res.scalars().first()

        block = Block(
            blocker_id=blocker_id,
            blocked_user_id=blocked_user_id,
            reason=reason,
            created_at=datetime.utcnow()
        )
        db.add(block)

        # Deactivate any active conversation between them
        stmt_conv = select(Conversation).where(
            or_(
                and_(Conversation.participant_one_id == blocker_id, Conversation.participant_two_id == blocked_user_id),
                and_(Conversation.participant_one_id == blocked_user_id, Conversation.participant_two_id == blocker_id)
            )
        )
        res_conv = await db.execute(stmt_conv)
        conv = res_conv.scalars().first()
        if conv:
            conv.is_active = False

        await db.commit()
        await db.refresh(block)
        return block

    @staticmethod
    async def is_blocked(user_a: str, user_b: str, db: AsyncSession) -> bool:
        """Check if either user has blocked the other."""
        stmt = select(Block).where(
            or_(
                and_(Block.blocker_id == user_a, Block.blocked_user_id == user_b),
                and_(Block.blocker_id == user_b, Block.blocked_user_id == user_a)
            )
        )
        res = await db.execute(stmt)
        return res.scalars().first() is not None

    @staticmethod
    async def decide_moderation_case(
        moderator_id: str,
        case_id: str,
        action: str,
        decision_notes: str,
        db: AsyncSession
    ) -> ModerationCase:
        """
        Moderator takes adverse action on a case.
        Strict Invariant: Every decision must include mandatory written decision_notes.
        """
        if not decision_notes or len(decision_notes.strip()) < 5:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A written explanation of at least 5 characters is required for every moderation decision."
            )

        stmt = select(ModerationCase).where(ModerationCase.id == case_id)
        res = await db.execute(stmt)
        case = res.scalars().first()
        if not case:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Moderation case not found.")

        now = datetime.utcnow()
        case.assigned_moderator_id = moderator_id
        case.decision_notes = decision_notes.strip()
        case.decision_date = now

        if action.lower() == "approve":
            case.status = "approved"
        elif action.lower() == "reject":
            case.status = "rejected"
        elif action.lower() == "suspend":
            case.status = "rejected"
            # If target is user, suspend
            stmt_user = select(User).where(User.id == case.target_id)
            res_user = await db.execute(stmt_user)
            target_user = res_user.scalars().first()
            if target_user:
                target_user.is_suspended = True
        else:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Action must be 'approve', 'reject', or 'suspend'.")

        await db.flush()

        # Audit log entry
        await ModerationService.log_audit(
            actor_id=moderator_id,
            action=f"MODERATION_{action.upper()}",
            resource_type="moderation_case",
            resource_id=case_id,
            details={"action": action, "notes": decision_notes, "target_id": case.target_id},
            db=db
        )

        await db.commit()
        await db.refresh(case)
        return case

    @staticmethod
    async def submit_appeal(
        user_id: str,
        case_id: str,
        reason: str,
        db: AsyncSession
    ) -> Appeal:
        """User appeals an adverse moderation decision."""
        stmt = select(ModerationCase).where(ModerationCase.id == case_id)
        res = await db.execute(stmt)
        case = res.scalars().first()
        if not case:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found.")

        appeal = Appeal(
            moderation_case_id=case_id,
            user_id=user_id,
            appeal_reason=reason.strip(),
            status="submitted",
            created_at=datetime.utcnow()
        )
        case.status = "appeal_requested"
        db.add(appeal)
        await db.commit()
        await db.refresh(appeal)
        return appeal
