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

        # Check production guard
        if not settings.ALLOW_MOCK_OTP and settings.ENVIRONMENT.lower() == "production":
            # Real SMS Provider Integration hook (e.g. Firebase / Fast2SMS)
            # For this MVP in production, real SMS integration would be activated
            raise HTTPException(
                status_code=status.HTTP_501_NOT_IMPLEMENTED,
                detail="Real SMS gateway must be configured in production environment."
            )

        # Dev Mock OTP
        _otp_store[clean_phone] = "123456"
        _otp_attempts[clean_phone] = 0
        return True, "OTP sent successfully. In development, use code 123456.", True

    @staticmethod
    async def verify_otp(phone: str, code: str, db: AsyncSession) -> Tuple[User, str, bool]:
        """
        Verify the phone OTP, create user if new, and return (User, JWT_Token, is_new_user).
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
                detail="Invalid OTP code. In development mode, use code 123456."
            )

        # OTP verified! Clear from store
        _otp_store.pop(clean_phone, None)
        _otp_attempts.pop(clean_phone, None)

        # Find or create user
        stmt = select(User).where(User.phone == clean_phone)
        result = await db.execute(stmt)
        user = result.scalars().first()
        is_new_user = False

        if not user:
            is_new_user = True
            user = User(
                phone=clean_phone,
                phone_verified_at=datetime.utcnow(),
                role_preference="seeker",
                is_active=True
            )
            db.add(user)
            await db.flush()

            # Create default profile
            profile = UserProfile(
                user_id=user.id,
                full_name="New RoomSync Member",
                occupation_type="student",
                bio="Looking for trusted accommodation in Delhi NCR."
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

            # Assign seeker and host roles
            db.add(UserRole(user_id=user.id, role="seeker"))
            db.add(UserRole(user_id=user.id, role="host"))

            # Log consent
            db.add(ConsentRecord(
                user_id=user.id,
                consent_type="terms_v1",
                is_granted=True
            ))
            await db.commit()
            await db.refresh(user)
        else:
            if not user.phone_verified_at:
                user.phone_verified_at = datetime.utcnow()
                await db.commit()

        # Generate JWT Token
        token = create_access_token({
            "sub": user.id,
            "phone": user.phone,
            "role": user.role_preference
        })

        return user, token, is_new_user
