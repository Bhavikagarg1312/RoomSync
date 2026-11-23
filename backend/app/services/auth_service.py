from datetime import datetime, timedelta
from typing import Tuple, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from app.core.config import settings
from app.core.security import create_access_token
from app.models.user import User, UserProfile, UserRole, RoommatePreference, ConsentRecord

# In-memory OTP storage for dev rate-limiting and mock verification
# (Production uses Firebase Authentication)
_otp_store = {}
_otp_attempts = {}

class AuthService:
    @staticmethod
    async def request_otp(phone: str, db: AsyncSession) -> Tuple[bool, str, bool]:
        """
        Request an SMS OTP for authentication.
        In development, supports mock OTP '123456'.
        In production, Mock OTP is strictly disabled by config guard.
        """
        # Validate format (E.164-like)
        clean_phone = phone.strip()
        if not clean_phone.startswith("+") or len(clean_phone) < 10:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please provide a valid phone number with country code (e.g. +919876543210)"
            )

        # Demo‑mode guard: allow mock OTP **only** when ENVIRONMENT == "demo"
        if settings.ENVIRONMENT.lower() == "production":
            # In production mock OTP is never allowed
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Mock OTP is disabled in production. Configure a real SMS provider."
            )
        if settings.ENVIRONMENT.lower() != "demo" or not settings.ALLOW_MOCK_OTP:
            # Any non‑demo environment (e.g., development) should not expose the mock OTP publicly.
            # We keep the existing dev behaviour (mock OTP) only when explicitly in demo mode.
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="OTP request is unavailable. Set ENVIRONMENT=demo and ALLOW_MOCK_OTP=true for demo mode."
            )

        # Dev Mock OTP
        _otp_store[clean_phone] = "123456"
        _otp_attempts[clean_phone] = 0
        return True, "Demo verification — mock OTP 123456 sent successfully.", True

    @staticmethod
    async def verify_otp(phone: str, code: str, db: AsyncSession, role: Optional[str] = None) -> Tuple[User, str, bool]:
        """
        Verify the phone OTP, create user if new with selected role, and return (User, JWT_Token, is_new_user).
        """
        clean_phone = phone.strip()
        expected_code = _otp_store.get(clean_phone)

        # Check code validity
        if not expected_code or code.strip() != expected_code:
            attempts = _otp_attempts.get(clean_phone, 0) + 1
            _otp_attempts[clean_phone] = attempts
            if attempts >= 5:
                _otp_store.pop(clean_phone, None)
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many failed attempts. Please request a new OTP."
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid OTP code. In demo mode, use code 123456."
            )

        # OTP verified! Clear from store
        _otp_store.pop(clean_phone, None)
        _otp_attempts.pop(clean_phone, None)

        valid_role = role if role in ["seeker", "host"] else None

        # Find or create user
        stmt = select(User).where(User.phone == clean_phone)
        result = await db.execute(stmt)
        user = result.scalars().first()
        is_new_user = False

        if not user:
            is_new_user = True
            chosen_role = valid_role or "seeker"
            user = User(
                phone=clean_phone,
                phone_verified_at=datetime.utcnow(),
                role_preference=chosen_role,
                is_active=True
            )
            db.add(user)
            await db.flush()

            # Create default profile
            profile = UserProfile(
                user_id=user.id,
                full_name="New RoomSync Member",
                occupation_type="student",
                bio="Looking for trusted accommodation in Delhi NCR." if chosen_role == "seeker" else "Offering verified accommodation in Delhi NCR."
            )
            db.add(profile)

            # Create default preferences
            preferences = RoommatePreference(
                user_id=user.id,
                budget_min=5000.0,
                budget_max=20000.0,
                preferred_localities=["Saket", "Hauz Khas"]
            )
            db.add(preferences)

            # Assign primary chosen role
            db.add(UserRole(user_id=user.id, role=chosen_role))

            # Log consent
            db.add(ConsentRecord(
                user_id=user.id,
                consent_type="terms_v1",
                is_granted=True
            ))
            await db.commit()
            await db.refresh(user)
        else:
            changed = False
            if not user.phone_verified_at:
                user.phone_verified_at = datetime.utcnow()
                changed = True

            # If user explicitly selected a role on login, update preference
            if valid_role and user.role_preference != valid_role:
                user.role_preference = valid_role
                changed = True
                # Ensure the chosen role is present in UserRole table without affecting other roles
                stmt_r = select(UserRole).where(UserRole.user_id == user.id, UserRole.role == valid_role)
                res_r = await db.execute(stmt_r)
                if not res_r.scalars().first():
                    db.add(UserRole(user_id=user.id, role=valid_role))

            if changed:
                await db.commit()
                await db.refresh(user)

        # Generate JWT Token
        token = create_access_token({
            "sub": user.id,
            "phone": user.phone,
            "role": user.role_preference
        })

        return user, token, is_new_user
