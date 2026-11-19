import os
import sys
from pathlib import Path
import pytest
from starlette.testclient import TestClient
from sqlalchemy import select

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app.main import app
from app.core.database import AsyncSessionLocal, engine, Base
from app.core.security import create_access_token
from app.models.user import User
from app.models.listing import Property
from app.models.chat import Conversation
from app.services.matching_service import MatchingService
from app.services.moderation_service import ModerationService
from app.seed.seed_data import seed_delhi_ncr_data

async def get_token_for(phone: str) -> str:
    async with AsyncSessionLocal() as session:
        res = await session.execute(select(User).where(User.phone == phone))
        user = res.scalars().first()
        return create_access_token({"sub": str(user.id), "phone": user.phone, "role": user.role_preference})

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    import asyncio
    async def init():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
            await conn.run_sync(Base.metadata.create_all)
        await seed_delhi_ncr_data()
    asyncio.run(init())

def test_ws_unconfirmed_conversation_rejected():
    """Unconfirmed conversation or non-existent conversation rejects WebSocket connection."""
    import asyncio
    token = asyncio.run(get_token_for("+919876543210"))
    fake_conv_id = "non-existent-conv-id"

    with TestClient(app) as client:
        with client.websocket_connect(f"/api/v1/ws/{fake_conv_id}") as ws:
            ws.send_json({"token": token, "content": ""})
            data = ws.receive_json()
            assert data.get("error") == "Conversation not found."

def test_ws_confirmed_participant_and_non_participant():
    """Mutual confirmation unlocks WebSocket chat; non-participants are rejected."""
    import asyncio

    async def prepare():
        async with AsyncSessionLocal() as session:
            # Find active property and seeker
            res_prop = await session.execute(select(Property).where(Property.status == "active"))
            prop = res_prop.scalars().first()
            res_seeker = await session.execute(select(User).where(User.phone == "+919876543211"))
            seeker = res_seeker.scalars().first()

            # 1. Seeker applies
            application = await MatchingService.apply_to_listing(
                seeker_id=seeker.id,
                property_id=prop.id,
                note="I want to move in!",
                db=session
            )

            # 2. Host accepts
            app_accepted = await MatchingService.host_decide_application(
                host_id=prop.host_id,
                application_id=application.id,
                action="accept",
                db=session
            )

            # 3. Seeker confirms -> creates match & conversation
            app_confirmed, match = await MatchingService.seeker_confirm_application(
                seeker_id=seeker.id,
                application_id=application.id,
                action="confirm",
                db=session
            )

            res_conv = await session.execute(select(Conversation).where(Conversation.match_id == match.id))
            conv = res_conv.scalars().first()

            token_seeker = await get_token_for("+919876543211")
            token_host = await get_token_for(prop.host_id) if prop.host_id.startswith("+") else await get_token_for("+919876543210")
            token_third_party = await get_token_for("+919876543212")
            return conv.id, token_seeker, token_host, token_third_party

    conv_id, token_seeker, token_host, token_third_party = asyncio.run(prepare())

    with TestClient(app) as client:
        # 1. Non-participant attempts connection
        with client.websocket_connect(f"/api/v1/ws/{conv_id}") as ws_intruder:
            ws_intruder.send_json({"token": token_third_party, "content": "Can I join?"})
            resp = ws_intruder.receive_json()
            assert resp.get("error") == "Access denied."

        # 2. Confirmed participant connects and sends message
        with client.websocket_connect(f"/api/v1/ws/{conv_id}") as ws_participant:
            # Initial auth handshake
            ws_participant.send_json({"token": token_seeker, "content": ""})
            handshake = ws_participant.receive_json()
            assert handshake.get("status") == "authenticated"

            # Send actual message
            ws_participant.send_json({"token": token_seeker, "content": "Hello via WebSocket!"})
            msg_broadcast = ws_participant.receive_json()
            assert msg_broadcast.get("content") == "Hello via WebSocket!"
            assert msg_broadcast.get("conversation_id") == conv_id

def test_ws_blocked_user_rejected():
    """Blocked user cannot send or authenticate over WebSocket."""
    import asyncio

    async def prepare():
        async with AsyncSessionLocal() as session:
            res_conv = await session.execute(select(Conversation).where(Conversation.is_active == True))
            conv = res_conv.scalars().first()

            res_user1 = await session.execute(select(User).where(User.id == conv.participant_one_id))
            user1 = res_user1.scalars().first()
            token_user1 = create_access_token({"sub": str(user1.id), "phone": user1.phone, "role": user1.role_preference})

            # Participant two blocks Participant one
            await ModerationService.block_user(
                blocker_id=conv.participant_two_id,
                blocked_user_id=conv.participant_one_id,
                reason="Harassment",
                db=session
            )
            return conv.id, token_user1

    conv_id, token_blocked_user = asyncio.run(prepare())

    with TestClient(app) as client:
        # Blocked user attempts to connect after block
        with client.websocket_connect(f"/api/v1/ws/{conv_id}") as ws_blocked:
            ws_blocked.send_json({"token": token_blocked_user, "content": "Are you there?"})
            data = ws_blocked.receive_json()
            assert "blocked" in data.get("error", "").lower() or "closed" in data.get("error", "").lower()
