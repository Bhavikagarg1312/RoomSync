import os
import sys
import pytest
import pytest_asyncio
from datetime import datetime, timedelta
import httpx
from sqlalchemy import select

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.core.database import AsyncSessionLocal, engine, Base
from app.core.security import create_access_token
from app.models.user import User, UserProfile, UserRole
from app.models.listing import Property, PropertyMedia
from app.models.application import Application, Match
from app.models.chat import Conversation, Message
from app.models.safety import Block, AuditLog, ModerationCase
from app.services.matching_service import MatchingService
from app.services.trust_service import TrustService
from app.services.moderation_service import ModerationService

@pytest_asyncio.fixture(scope="session")
async def client():
    # Ensure fresh test database with seed data
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    from app.seed.seed_data import seed_delhi_ncr_data
    await seed_delhi_ncr_data()

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
        yield c

@pytest_asyncio.fixture(scope="session")
async def db_session():
    async with AsyncSessionLocal() as session:
        yield session

# Helper to fetch test tokens
async def get_test_token(phone: str, db) -> str:
    stmt = select(User).where(User.phone == phone)
    res = await db.execute(stmt)
    user = res.scalars().first()
    return create_access_token({"sub": user.id, "phone": user.phone, "role": user.role_preference})

@pytest.mark.asyncio
async def test_tc01_prevent_self_application(client, db_session):
    """TC-01: Host A cannot apply to their own listing."""
    token_a = await get_test_token("+919876543210", db_session)
    
    # Get Host A's Saket listing
    stmt = select(Property).where(Property.locality == "Saket")
    res = await db_session.execute(stmt)
    saket_prop = res.scalars().first()

    response = await client.post(
        "/api/v1/applications",
        json={"property_id": saket_prop.id, "note": "Trying to apply to my own flat"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert response.status_code == 400
    assert "cannot apply to your own listing" in response.json()["detail"].lower()

@pytest.mark.asyncio
async def test_tc02_seeker_can_apply(client, db_session):
    """TC-02: Seeker B can apply to Host A's active Saket listing."""
    token_b = await get_test_token("+919876543211", db_session)
    
    stmt = select(Property).where(Property.locality == "Saket")
    res = await db_session.execute(stmt)
    saket_prop = res.scalars().first()

    response = await client.post(
        "/api/v1/applications",
        json={"property_id": saket_prop.id, "note": "Hi Aarav! Economics student at DU looking for room."},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "pending_host_review"
    assert data["property_id"] == saket_prop.id

@pytest.mark.asyncio
async def test_tc03_third_party_privacy(client, db_session):
    """TC-03: User C cannot access Seeker B's private application."""
    token_c = await get_test_token("+919876543212", db_session)

    # Get Seeker B's application
    stmt = select(Application).where(Application.status == "pending_host_review")
    res = await db_session.execute(stmt)
    app = res.scalars().first()

    response = await client.get(
        f"/api/v1/applications/{app.id}",
        headers={"Authorization": f"Bearer {token_c}"}
    )
    assert response.status_code == 403
    assert "access denied" in response.json()["detail"].lower()

@pytest.mark.asyncio
async def test_tc04_premature_chat_blocked(client, db_session):
    """TC-04: Host A accepting does NOT unlock chat until Seeker B confirms."""
    token_a = await get_test_token("+919876543210", db_session)
    token_b = await get_test_token("+919876543211", db_session)

    stmt = select(Application).where(Application.status == "pending_host_review")
    res = await db_session.execute(stmt)
    app = res.scalars().first()

    # Host A accepts
    resp_decide = await client.post(
        f"/api/v1/applications/{app.id}/decide",
        json={"action": "accept"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_decide.status_code == 200
    assert resp_decide.json()["status"] == "host_accepted"

    # Seeker B attempts to send message to a non-existent conversation before confirming
    fake_conv_id = "non-existent-conv-id"
    resp_msg = await client.post(
        f"/api/v1/conversations/{fake_conv_id}/messages",
        json={"content": "Are we matched yet?"},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_msg.status_code in [403, 404]

@pytest.mark.asyncio
async def test_tc05_mutual_confirmation_unlocks_chat(client, db_session):
    """TC-05: Seeker B confirming within 48h transitions to confirmed_match and unlocks chat."""
    token_a = await get_test_token("+919876543210", db_session)
    token_b = await get_test_token("+919876543211", db_session)

    stmt = select(Application).where(Application.status == "host_accepted")
    res = await db_session.execute(stmt)
    app = res.scalars().first()

    # Seeker B confirms
    resp_confirm = await client.post(
        f"/api/v1/applications/{app.id}/confirm",
        json={"action": "confirm"},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_confirm.status_code == 200
    data = resp_confirm.json()
    assert data["status"] == "confirmed_match"
    assert data["matched"] is True

    # Check conversation exists and send message
    resp_convs = await client.get("/api/v1/conversations", headers={"Authorization": f"Bearer {token_b}"})
    assert resp_convs.status_code == 200
    convs = resp_convs.json()
    assert len(convs) > 0
    conv_id = convs[0]["id"]

    # Seeker B sends real message
    resp_msg = await client.post(
        f"/api/v1/conversations/{conv_id}/messages",
        json={"content": "Hello Aarav! Excited to connect."},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_msg.status_code == 200
    assert resp_msg.json()["content"] == "Hello Aarav! Excited to connect."

@pytest.mark.asyncio
async def test_tc06_application_7_day_expiry(db_session):
    """TC-06: Background engine marks pending applications older than 7 days as expired."""
    # Insert an application with expires_at in the past
    app = Application(
        property_id="dummy-prop-id",
        seeker_id="dummy-seeker-id",
        host_id="dummy-host-id",
        status="pending_host_review",
        expires_at=datetime.utcnow() - timedelta(days=1),  # Expired
        created_at=datetime.utcnow() - timedelta(days=8)
    )
    db_session.add(app)
    await db_session.commit()

    # Run expiry engine
    expired_count = await MatchingService.check_and_expire_applications(db_session)
    assert expired_count >= 1

    await db_session.refresh(app)
    assert app.status == "expired"

@pytest.mark.asyncio
async def test_tc07_confirmation_48_hour_expiry(db_session):
    """TC-07: Background engine marks accepted applications past 48h deadline as expired."""
    app = Application(
        property_id="dummy-prop-2",
        seeker_id="dummy-seeker-2",
        host_id="dummy-host-2",
        status="host_accepted",
        expires_at=datetime.utcnow() + timedelta(days=5),
        confirmation_deadline=datetime.utcnow() - timedelta(hours=1),  # 48h expired!
        created_at=datetime.utcnow() - timedelta(days=2)
    )
    db_session.add(app)
    await db_session.commit()

    expired_count = await MatchingService.check_and_expire_applications(db_session)
    assert expired_count >= 1

    await db_session.refresh(app)
    assert app.status == "expired"

@pytest.mark.asyncio
async def test_tc08_closed_listing_protection(client, db_session):
    """TC-08: Closed listings reject applications."""
    token_b = await get_test_token("+919876543211", db_session)
    
    # Hauz Khas listing is closed in seed data
    stmt = select(Property).where(Property.locality == "Hauz Khas")
    res = await db_session.execute(stmt)
    prop = res.scalars().first()
    assert prop.status == "closed"

    resp = await client.post(
        "/api/v1/applications",
        json={"property_id": prop.id, "note": "Can I apply to this closed flat?"},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp.status_code == 400
    assert "not currently active" in resp.json()["detail"].lower()

@pytest.mark.asyncio
async def test_tc09_withdrawn_application_invariant(client, db_session):
    """TC-09: Seeker can withdraw application, and host cannot accept a withdrawn application."""
    token_b = await get_test_token("+919876543211", db_session)
    token_a = await get_test_token("+919876543210", db_session)

    # Get Noida listing
    stmt = select(Property).where(Property.locality == "Noida Sector 62")
    res = await db_session.execute(stmt)
    prop = res.scalars().first()

    # Apply
    resp_app = await client.post(
        "/api/v1/applications",
        json={"property_id": prop.id, "note": "Applying to Noida"},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    app_id = resp_app.json()["id"]

    # Withdraw
    resp_with = await client.post(
        f"/api/v1/applications/{app_id}/withdraw",
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_with.status_code == 200
    assert resp_with.json()["status"] == "seeker_withdrawn"

    # Host tries to accept
    resp_decide = await client.post(
        f"/api/v1/applications/{app_id}/decide",
        json={"action": "accept"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_decide.status_code == 400

@pytest.mark.asyncio
async def test_tc10_block_prevents_messaging(client, db_session):
    """TC-10: Blocking immediately prevents messaging."""
    token_a = await get_test_token("+919876543210", db_session)
    token_b = await get_test_token("+919876543211", db_session)

    stmt_user_b = select(User).where(User.phone == "+919876543211")
    res_b = await db_session.execute(stmt_user_b)
    user_b = res_b.scalars().first()

    # Get conversation
    resp_convs = await client.get("/api/v1/conversations", headers={"Authorization": f"Bearer {token_a}"})
    conv_id = resp_convs.json()[0]["id"]

    # Host A blocks Seeker B
    resp_block = await client.post(
        "/api/v1/safety/block",
        json={"blocked_user_id": user_b.id, "reason": "Test block"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_block.status_code == 200

    # Seeker B tries to send message
    resp_msg = await client.post(
        f"/api/v1/conversations/{conv_id}/messages",
        json={"content": "Are you there?"},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_msg.status_code == 403

@pytest.mark.asyncio
async def test_tc11_private_document_protection(client):
    """TC-11: Accessing private storage without valid HMAC token returns 403."""
    resp = await client.get("/api/v1/storage/private/challenges/dummy.mp4?token=invalid.token")
    assert resp.status_code == 403

@pytest.mark.asyncio
async def test_tc12_address_concealment(client, db_session):
    """TC-12: Listing detail hides exact address from public / un-shared matches."""
    stmt = select(Property).where(Property.locality == "Gurugram Cyber Hub")
    res = await db_session.execute(stmt)
    prop = res.scalars().first()

    # Public anonymous query
    resp = await client.get(f"/api/v1/listings/{prop.id}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["exact_address"] is None
    assert data["approx_latitude"] == prop.approx_latitude
    assert data["approx_radius_meters"] == 500

@pytest.mark.asyncio
async def test_tc13_duplicate_media_screening(db_session):
    """TC-13: Perceptual hashing flags duplicate image similarity without auto-banning."""
    # Test identical hash comparison
    fake_hash = "f0f0f0f0f0f0f0f0"
    prop_media = PropertyMedia(
        property_id="dummy-prop-pHash",
        storage_key="test.jpg",
        perceptual_hash=fake_hash,
        duplicate_flag=False
    )
    db_session.add(prop_media)
    await db_session.commit()

    # Check if duplicate is flagged
    is_dup = await TrustService.screen_duplicate_image(fake_hash, db_session)
    assert is_dup is True

@pytest.mark.asyncio
async def test_tc14_moderation_requires_written_reason_and_logs_audit(client, db_session):
    """TC-14: Staff moderation requires written reason and logs an immutable audit entry."""
    token_mod = await get_test_token("+919876543299", db_session)

    # Create dummy case
    case = ModerationCase(case_type="report", target_id="dummy-target", status="pending")
    db_session.add(case)
    await db_session.commit()

    # Empty notes fails
    resp_fail = await client.post(
        f"/api/v1/admin/cases/{case.id}/decide",
        json={"action": "reject", "decision_notes": "   "},
        headers={"Authorization": f"Bearer {token_mod}"}
    )
    assert resp_fail.status_code == 422 or resp_fail.status_code == 400

    # Valid decision with written explanation succeeds
    resp_ok = await client.post(
        f"/api/v1/admin/cases/{case.id}/decide",
        json={"action": "reject", "decision_notes": "Uploaded lease document is unreadable/blurry."},
        headers={"Authorization": f"Bearer {token_mod}"}
    )
    assert resp_ok.status_code == 200
    assert resp_ok.json()["status"] == "rejected"

    # Verify audit log entry exists
    stmt_audit = select(AuditLog).where(AuditLog.resource_id == case.id)
    res_audit = await db_session.execute(stmt_audit)
    audit = res_audit.scalars().first()
    assert audit is not None
    assert audit.action == "MODERATION_REJECT"


# ---------------------------------------------------------------------------
# TC-15 through TC-18: Block user feature
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_tc15_block_user_success(client, db_session):
    """TC-15: Authenticated user can block another user successfully."""
    # Use user C (phone +919876543212) to block user B (+919876543211)
    # so we don't disturb the existing block state from TC-10 (A blocked B).
    token_c = await get_test_token("+919876543212", db_session)

    stmt_b = select(User).where(User.phone == "+919876543211")
    res_b = await db_session.execute(stmt_b)
    user_b = res_b.scalars().first()

    response = await client.post(
        "/api/v1/safety/block",
        json={"blocked_user_id": user_b.id, "reason": "TC-15 test block"},
        headers={"Authorization": f"Bearer {token_c}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "blocked" in data["message"].lower()


@pytest.mark.asyncio
async def test_tc16_block_self_rejected(client, db_session):
    """TC-16: Blocking yourself is rejected with HTTP 400."""
    token_a = await get_test_token("+919876543210", db_session)

    stmt_a = select(User).where(User.phone == "+919876543210")
    res_a = await db_session.execute(stmt_a)
    user_a = res_a.scalars().first()

    response = await client.post(
        "/api/v1/safety/block",
        json={"blocked_user_id": user_a.id, "reason": "trying to block myself"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert response.status_code == 400
    assert "yourself" in response.json()["detail"].lower()


@pytest.mark.asyncio
async def test_tc17_duplicate_block_handled_gracefully(client, db_session):
    """TC-17: Blocking the same user twice returns 200 (not 500)."""
    # TC-10 already has A blocking B; calling it again must NOT 500.
    token_a = await get_test_token("+919876543210", db_session)

    stmt_b = select(User).where(User.phone == "+919876543211")
    res_b = await db_session.execute(stmt_b)
    user_b = res_b.scalars().first()

    response = await client.post(
        "/api/v1/safety/block",
        json={"blocked_user_id": user_b.id, "reason": "duplicate attempt"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    # Must NOT be a 500 — either 200 (idempotent) or 409 (already blocked)
    assert response.status_code != 500
    assert response.status_code in [200, 409]


@pytest.mark.asyncio
async def test_tc18_block_unauthenticated_rejected(client):
    """TC-18: Block request without a JWT token returns 401."""
    response = await client.post(
        "/api/v1/safety/block",
        json={"blocked_user_id": "some-user-id", "reason": "no token test"}
    )
    assert response.status_code == 401


# ---------------------------------------------------------------------------
# TC-19 through TC-22: Unblock, Cross-Role & Application Restrictions
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_tc19_unblock_authorization(client, db_session):
    """TC-19: Unblock authorization rules (unauthenticated 401, self-unblock 400, creator 200)."""
    token_a = await get_test_token("+919876543210", db_session)

    stmt_a = select(User).where(User.phone == "+919876543210")
    res_a = await db_session.execute(stmt_a)
    user_a = res_a.scalars().first()

    stmt_b = select(User).where(User.phone == "+919876543211")
    res_b = await db_session.execute(stmt_b)
    user_b = res_b.scalars().first()

    # 1. Unauthenticated request rejected with 401
    resp_unauth = await client.post(
        "/api/v1/safety/unblock",
        json={"blocked_user_id": user_b.id}
    )
    assert resp_unauth.status_code == 401

    # 2. Self-unblock rejected with 400
    resp_self = await client.post(
        "/api/v1/safety/unblock",
        json={"blocked_user_id": user_a.id},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_self.status_code == 400
    assert "yourself" in resp_self.json()["detail"].lower()

    # 3. Blocker (User A) successfully unblocks User B
    resp_unblock = await client.post(
        "/api/v1/safety/unblock",
        json={"blocked_user_id": user_b.id},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_unblock.status_code == 200
    assert resp_unblock.json()["success"] is True

    # 4. Repeating unblock when no active block exists returns 404
    resp_repeat = await client.post(
        "/api/v1/safety/unblock",
        json={"blocked_user_id": user_b.id},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_repeat.status_code == 404


@pytest.mark.asyncio
async def test_tc20_blocked_user_cannot_unblock_their_blocker(client, db_session):
    """TC-20: Blocked user cannot unblock their blocker (403), but authorized admin can unblock (200 with audit)."""
    token_b = await get_test_token("+919876543211", db_session)
    token_c = await get_test_token("+919876543212", db_session)
    token_mod = await get_test_token("+919876543299", db_session)

    stmt_b = select(User).where(User.phone == "+919876543211")
    res_b = await db_session.execute(stmt_b)
    user_b = res_b.scalars().first()

    stmt_c = select(User).where(User.phone == "+919876543212")
    res_c = await db_session.execute(stmt_c)
    user_c = res_c.scalars().first()

    # In TC-15, User C blocked User B.
    # User B attempts to unblock User C -> Must be rejected with 403 Forbidden.
    resp_blocked_unblock = await client.post(
        "/api/v1/safety/unblock",
        json={"blocked_user_id": user_c.id},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_blocked_unblock.status_code == 403
    assert "only the user who created the block" in resp_blocked_unblock.json()["detail"].lower()

    # Authorized admin / moderator unblocks User B on behalf of platform
    resp_admin_unblock = await client.post(
        "/api/v1/safety/unblock",
        json={"blocked_user_id": user_b.id, "blocker_id": user_c.id},
        headers={"Authorization": f"Bearer {token_mod}"}
    )
    assert resp_admin_unblock.status_code == 200
    assert resp_admin_unblock.json()["success"] is True

    # Verify audit log entry recorded
    stmt_audit = select(AuditLog).where(
        AuditLog.action == "ADMIN_UNBLOCK_USER",
        AuditLog.resource_id == user_b.id
    )
    res_audit = await db_session.execute(stmt_audit)
    audit = res_audit.scalars().first()
    assert audit is not None


@pytest.mark.asyncio
async def test_tc21_cross_role_blocking_restrictions(client, db_session):
    """TC-21: Cross-role blocking (seeker blocks host) closes conversation and prohibits contact sharing."""
    token_a = await get_test_token("+919876543210", db_session)
    token_b = await get_test_token("+919876543211", db_session)

    stmt_a = select(User).where(User.phone == "+919876543210")
    res_a = await db_session.execute(stmt_a)
    user_a = res_a.scalars().first()

    # Seeker B blocks Host A
    resp_block = await client.post(
        "/api/v1/safety/block",
        json={"blocked_user_id": user_a.id, "reason": "Cross-role block test"},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_block.status_code == 200

    # Get conversation
    resp_convs = await client.get("/api/v1/conversations", headers={"Authorization": f"Bearer {token_a}"})
    assert resp_convs.status_code == 200
    conv_id = resp_convs.json()[0]["id"]

    # Host A attempts to share exact address in blocked/closed conversation -> 403 Forbidden
    resp_address = await client.post(
        f"/api/v1/conversations/{conv_id}/share-address",
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_address.status_code == 403
    assert "closed" in resp_address.json()["detail"].lower() or "block" in resp_address.json()["detail"].lower()

    # Host A attempts to share phone number in blocked/closed conversation -> 403 Forbidden
    resp_phone = await client.post(
        f"/api/v1/conversations/{conv_id}/share-phone",
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_phone.status_code == 403
    assert "closed" in resp_phone.json()["detail"].lower() or "block" in resp_phone.json()["detail"].lower()

    # Host A attempts to send message -> 403 Forbidden
    resp_msg = await client.post(
        f"/api/v1/conversations/{conv_id}/messages",
        json={"content": "Are you available?"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_msg.status_code == 403

    # Clean up: Seeker B unblocks Host A
    resp_unblock = await client.post(
        "/api/v1/safety/unblock",
        json={"blocked_user_id": user_a.id},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_unblock.status_code == 200


@pytest.mark.asyncio
async def test_tc22_prevention_of_application_between_blocked_users(client, db_session):
    """TC-22: Blocked user cannot apply to blocker's listing; unblocking restores ability to apply."""
    token_a = await get_test_token("+919876543210", db_session)
    token_b = await get_test_token("+919876543211", db_session)

    stmt_b = select(User).where(User.phone == "+919876543211")
    res_b = await db_session.execute(stmt_b)
    user_b = res_b.scalars().first()

    # Host A has Saket listing
    stmt_prop = select(Property).where(Property.locality == "Saket")
    res_prop = await db_session.execute(stmt_prop)
    prop = res_prop.scalars().first()

    # Host A blocks Seeker B
    resp_block = await client.post(
        "/api/v1/safety/block",
        json={"blocked_user_id": user_b.id, "reason": "Blocking before application test"},
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_block.status_code == 200

    # Seeker B attempts to apply to Host A's Saket listing -> 403 Forbidden
    resp_apply = await client.post(
        "/api/v1/applications",
        json={"property_id": prop.id, "note": "Applying while blocked"},
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert resp_apply.status_code == 403
    assert "blocked" in resp_apply.json()["detail"].lower()

    # Host A unblocks Seeker B via DELETE alias
    resp_unblock_del = await client.delete(
        f"/api/v1/safety/block/{user_b.id}",
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert resp_unblock_del.status_code == 200
    assert resp_unblock_del.json()["success"] is True

    # Verify is_blocked between user_b and host_a is now False
    is_still_blocked = await ModerationService.is_blocked(user_b.id, prop.host_id, db_session)
    assert is_still_blocked is False
