import os
import sys
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

import pytest
from fastapi import HTTPException, status
from app.services.auth_service import AuthService
from app.core.config import settings, Settings
from app.core.database import AsyncSessionLocal, engine, Base
from app.seed.seed_data import seed_delhi_ncr_data

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    import asyncio
    async def init():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
            await conn.run_sync(Base.metadata.create_all)
        await seed_delhi_ncr_data()
    asyncio.run(init())

@pytest.mark.asyncio
async def test_demo_otp_allowed_in_demo_mode():
    """Demo OTP is allowed when ENVIRONMENT=demo and ALLOW_MOCK_OTP=True."""
    settings.ENVIRONMENT = "demo"
    settings.ALLOW_MOCK_OTP = True

    demo_phones = ["+919876543210", "+919876543211", "+911234567890"]
    for phone in demo_phones:
        allowed, msg, is_mock = await AuthService.request_otp(phone, None)
        assert allowed is True
        assert "mock otp" in msg.lower()
        assert is_mock is True
        # Ensure no real SMS claim is made
        assert "sms" not in msg.lower() or "demo" in msg.lower()

@pytest.mark.asyncio
async def test_demo_otp_verification_success():
    """Verify demo accounts succeed with 123456 in demo mode."""
    settings.ENVIRONMENT = "demo"
    settings.ALLOW_MOCK_OTP = True

    async with AsyncSessionLocal() as session:
        # Request OTP for Host A
        phone = "+919876543210"
        await AuthService.request_otp(phone, session)
        
        # Verify with 123456
        user, token, is_new = await AuthService.verify_otp(phone, "123456", session)
        assert user is not None
        assert user.phone == phone
        assert len(token) > 20

@pytest.mark.asyncio
async def test_demo_otp_verification_invalid_code():
    """Invalid OTP code is rejected with 400 Bad Request."""
    settings.ENVIRONMENT = "demo"
    settings.ALLOW_MOCK_OTP = True

    async with AsyncSessionLocal() as session:
        phone = "+919876543210"
        await AuthService.request_otp(phone, session)
        
        with pytest.raises(HTTPException) as exc_info:
            await AuthService.verify_otp(phone, "999999", session)
        assert exc_info.value.status_code == status.HTTP_400_BAD_REQUEST
        assert "invalid otp" in exc_info.value.detail.lower()

@pytest.mark.asyncio
async def test_demo_otp_blocked_when_disabled():
    """Demo OTP is blocked if ALLOW_MOCK_OTP=False even in demo mode."""
    settings.ENVIRONMENT = "demo"
    settings.ALLOW_MOCK_OTP = False

    with pytest.raises(HTTPException) as exc_info:
        await AuthService.request_otp("+919876543210", None)
    exc = exc_info.value
    assert exc.status_code == status.HTTP_403_FORBIDDEN
    assert "unavailable" in exc.detail.lower()

@pytest.mark.asyncio
async def test_demo_otp_blocked_in_non_demo_env():
    """Mock OTP is blocked in other environments (e.g. development/staging)."""
    settings.ENVIRONMENT = "development"
    settings.ALLOW_MOCK_OTP = True

    with pytest.raises(HTTPException) as exc_info:
        await AuthService.request_otp("+919876543210", None)
    exc = exc_info.value
    assert exc.status_code == status.HTTP_403_FORBIDDEN
    assert "unavailable" in exc.detail.lower()

@pytest.mark.asyncio
async def test_demo_otp_strictly_blocked_in_production():
    """Production mode strictly forbids mock OTP."""
    settings.ENVIRONMENT = "production"
    settings.ALLOW_MOCK_OTP = True  # Attempting to enable mock OTP in production

    with pytest.raises(HTTPException) as exc_info:
        await AuthService.request_otp("+919876543210", None)
    exc = exc_info.value
    assert exc.status_code == status.HTTP_403_FORBIDDEN
    assert "mock otp is disabled in production" in exc.detail.lower()

    # Reset settings back to demo for subsequent tests
    settings.ENVIRONMENT = "demo"
    settings.ALLOW_MOCK_OTP = True
