import os
import sys
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

import pytest
from fastapi import HTTPException, status
from app.services.auth_service import AuthService
from app.core.config import settings

@pytest.mark.asyncio
async def test_demo_otp_allowed():
    # Set demo environment and enable mock OTP
    settings.ENVIRONMENT = "demo"
    settings.ALLOW_MOCK_OTP = True
    allowed, msg, is_mock = await AuthService.request_otp("+919876543210", None)
    assert allowed is True
    assert "mock otp" in msg.lower()
    assert is_mock is True

@pytest.mark.asyncio
async def test_demo_otp_blocked_in_production():
    settings.ENVIRONMENT = "production"
    settings.ALLOW_MOCK_OTP = False
    with pytest.raises(HTTPException) as exc_info:
        await AuthService.request_otp("+919876543210", None)
    exc = exc_info.value
    assert exc.status_code == status.HTTP_403_FORBIDDEN
    assert "mock otp" in exc.detail.lower()
