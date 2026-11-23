from datetime import datetime
from typing import List, Dict
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.database import get_db, AsyncSessionLocal
from app.api.deps import get_current_user
from app.schemas.chat import MessageCreate, MessageResponse, ConversationResponse
from app.models.chat import Conversation, Message
from app.models.application import Match
from app.models.listing import Property
from app.models.user import User
from app.services.moderation_service import ModerationService

router = APIRouter(prefix="/conversations", tags=["Match-Only Private Chat"])
ws_router = APIRouter(tags=["Chat WebSockets"])

# Active WebSocket connections dictionary: {conversation_id: [WebSocket, ...]}
active_connections: Dict[str, List[WebSocket]] = {}

@router.get("", response_model=List[ConversationResponse])
async def list_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List all active 1:1 conversations.
    Strict Invariant: Conversations exist ONLY for confirmed matches!
    """
    stmt = (
        select(Conversation)
        .where(
            or_(
                Conversation.participant_one_id == current_user.id,
                Conversation.participant_two_id == current_user.id
            )
        )
        .options(
            selectinload(Conversation.match).selectinload(Match.property),
            selectinload(Conversation.messages)
        )
        .order_by(Conversation.created_at.desc())
    )
    res = await db.execute(stmt)
    convs = res.scalars().all()

    output = []
    for c in convs:
        other_user_id = c.participant_two_id if c.participant_one_id == current_user.id else c.participant_one_id
        
        # Fetch other user's public profile
        stmt_user = select(User).where(User.id == other_user_id).options(selectinload(User.profile))
        res_user = await db.execute(stmt_user)
        other_user = res_user.scalars().first()

        last_msg = c.messages[-1].content if c.messages else "Match confirmed! Say hello."
        last_msg_at = c.messages[-1].created_at.isoformat() if c.messages else c.created_at.isoformat()

        # Check if address was shared
        exact_address = None
        if c.match and c.match.exact_address_shared:
            exact_address = c.match.property.exact_address

        output.append(
            ConversationResponse(
                id=c.id,
                match_id=c.match_id,
                other_user_id=other_user_id,
                other_user_name=other_user.profile.full_name if other_user and other_user.profile else "RoomSync Member",
                other_user_avatar=other_user.profile.avatar_url if other_user and other_user.profile else None,
                exact_address=exact_address,
                property_title=c.match.property.title if c.match and c.match.property else "Delhi NCR Property",
                is_active=c.is_active,
                last_message=last_msg,
                last_message_at=last_msg_at,
                created_at=c.created_at.isoformat()
            )
        )
    return output

@router.get("/{id}", response_model=ConversationResponse)
async def get_conversation(
    id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve metadata for a single conversation (participants, other_user_id, is_active, etc.).
    Required by the chat page to know who the other participant is before performing actions like Block.
    """
    stmt = (
        select(Conversation)
        .where(Conversation.id == id)
        .options(
            selectinload(Conversation.match).selectinload(Match.property),
            selectinload(Conversation.messages)
        )
    )
    res = await db.execute(stmt)
    conv = res.scalars().first()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

    if current_user.id not in [conv.participant_one_id, conv.participant_two_id]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to this conversation.")

    other_user_id = conv.participant_two_id if conv.participant_one_id == current_user.id else conv.participant_one_id

    stmt_user = select(User).where(User.id == other_user_id).options(selectinload(User.profile))
    res_user = await db.execute(stmt_user)
    other_user = res_user.scalars().first()

    last_msg = conv.messages[-1].content if conv.messages else "Match confirmed! Say hello."
    last_msg_at = conv.messages[-1].created_at.isoformat() if conv.messages else conv.created_at.isoformat()

    exact_address = None
    if conv.match and conv.match.exact_address_shared:
        exact_address = conv.match.property.exact_address

    return ConversationResponse(
        id=conv.id,
        match_id=conv.match_id,
        other_user_id=other_user_id,
        other_user_name=other_user.profile.full_name if other_user and other_user.profile else "RoomSync Member",
        other_user_avatar=other_user.profile.avatar_url if other_user and other_user.profile else None,
        exact_address=exact_address,
        property_title=conv.match.property.title if conv.match and conv.match.property else "Delhi NCR Property",
        is_active=conv.is_active,
        last_message=last_msg,
        last_message_at=last_msg_at,
        created_at=conv.created_at.isoformat()
    )

@router.get("/{id}/messages", response_model=List[MessageResponse])
async def get_messages(
    id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve message history for an authorized conversation."""
    stmt = select(Conversation).where(Conversation.id == id).options(selectinload(Conversation.messages))
    res = await db.execute(stmt)
    conv = res.scalars().first()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

    if current_user.id not in [conv.participant_one_id, conv.participant_two_id]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to this conversation.")

    return [
        MessageResponse(
            id=m.id,
            conversation_id=m.conversation_id,
            sender_id=m.sender_id,
            content=m.content,
            message_type=m.message_type,
            is_read=m.is_read,
            created_at=m.created_at.isoformat()
        )
        for m in conv.messages
    ]

@router.post("/{id}/messages", response_model=MessageResponse)
async def send_message(
    id: str,
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Send a message in a confirmed match conversation.
    Strict Invariants:
    1. Only participants can send messages.
    2. Blocked users cannot send messages (HTTP 403).
    3. Inactive/closed conversations reject messages.
    """
    stmt = select(Conversation).where(Conversation.id == id)
    res = await db.execute(stmt)
    conv = res.scalars().first()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

    if current_user.id not in [conv.participant_one_id, conv.participant_two_id]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    if not conv.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="This conversation is closed because one of the users blocked or cancelled the match."
        )

    other_user_id = conv.participant_two_id if conv.participant_one_id == current_user.id else conv.participant_one_id
    if await ModerationService.is_blocked(current_user.id, other_user_id, db):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot send message: a block exists between participants."
        )

    msg = Message(
        conversation_id=conv.id,
        sender_id=current_user.id,
        content=payload.content.strip(),
        message_type=payload.message_type,
        created_at=datetime.utcnow()
    )
    db.add(msg)
    await db.commit()
    await db.refresh(msg)

    # Broadcast via WebSocket if recipient is connected
    if id in active_connections:
        data = {
            "id": msg.id,
            "conversation_id": msg.conversation_id,
            "sender_id": msg.sender_id,
            "content": msg.content,
            "message_type": msg.message_type,
            "created_at": msg.created_at.isoformat()
        }
        for ws in active_connections[id]:
            try:
                await ws.send_json(data)
            except Exception:
                pass

    return MessageResponse(
        id=msg.id,
        conversation_id=msg.conversation_id,
        sender_id=msg.sender_id,
        content=msg.content,
        message_type=msg.message_type,
        is_read=msg.is_read,
        created_at=msg.created_at.isoformat()
    )

@router.post("/{id}/share-address")
async def share_exact_address(
    id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Host voluntarily shares the exact address inside a confirmed match.
    Strict Invariant: Only the host can reveal the address.
    """
    stmt = select(Conversation).where(Conversation.id == id).options(
        selectinload(Conversation.match).selectinload(Match.property)
    )
    res = await db.execute(stmt)
    conv = res.scalars().first()
    if not conv or not conv.match:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found.")

    if current_user.id != conv.match.host_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the host can share the exact address.")

    if not conv.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot share address: conversation is closed."
        )

    other_user_id = conv.participant_two_id if conv.participant_one_id == current_user.id else conv.participant_one_id
    if await ModerationService.is_blocked(current_user.id, other_user_id, db):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot share address: a block exists between participants."
        )

    conv.match.exact_address_shared = True
    conv.match.address_shared_at = datetime.utcnow()

    # System message in chat
    address_msg = Message(
        conversation_id=conv.id,
        sender_id=current_user.id,
        content=f"Exact Address Shared by Host: {conv.match.property.exact_address}",
        message_type="address_share"
    )
    db.add(address_msg)
    await db.commit()

    return {
        "success": True,
        "message": "Exact address has been shared with the confirmed applicant.",
        "exact_address": conv.match.property.exact_address
    }

@router.post("/{id}/share-phone")
async def share_phone_number(
    id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    User voluntarily shares their contact phone number.
    Strict Invariant: Phone sharing is voluntary and never automated.
    """
    stmt = select(Conversation).where(Conversation.id == id)
    res = await db.execute(stmt)
    conv = res.scalars().first()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

    if current_user.id not in [conv.participant_one_id, conv.participant_two_id]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    if not conv.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot share phone number: conversation is closed."
        )

    other_user_id = conv.participant_two_id if conv.participant_one_id == current_user.id else conv.participant_one_id
    if await ModerationService.is_blocked(current_user.id, other_user_id, db):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot share phone number: a block exists between participants."
        )

    phone_msg = Message(
        conversation_id=conv.id,
        sender_id=current_user.id,
        content=f"Contact Phone Number Shared: {current_user.phone}",
        message_type="phone_share"
    )
    db.add(phone_msg)
    await db.commit()

    return {
        "success": True,
        "message": "Phone number shared in chat.",
        "phone": current_user.phone
    }

@router.websocket("/ws/{id}")
@ws_router.websocket("/ws/{id}")
async def websocket_chat_endpoint(websocket: WebSocket, id: str):
    """Real-time WebSocket chat connection for a confirmed conversation."""
    await websocket.accept()
    if id not in active_connections:
        active_connections[id] = []
    active_connections[id].append(websocket)

    try:
        while True:
            # Receive incoming message payload from client
            data = await websocket.receive_json()
            token = data.get("token")
            content = data.get("content", "").strip()

            # Verify token and authorization on every payload
            from app.core.security import decode_access_token
            payload = decode_access_token(token)
            if not payload or "sub" not in payload:
                await websocket.send_json({"error": "Unauthorized token."})
                await websocket.close()
                return

            try:
                sender_id = UUID(str(payload.get("sub")))
            except (ValueError, TypeError):
                await websocket.send_json({"error": "Invalid token subject."})
                await websocket.close()
                return
            sender_id_str = str(sender_id)

            # Verify conversation, participant, active status, and block before storing message
            async with AsyncSessionLocal() as verify_session:
                stmt = select(Conversation).where(Conversation.id == id)
                res = await verify_session.execute(stmt)
                conv = res.scalars().first()
                if not conv:
                    await websocket.send_json({"error": "Conversation not found."})
                    await websocket.close()
                    return
                if sender_id_str not in [str(conv.participant_one_id), str(conv.participant_two_id)]:
                    await websocket.send_json({"error": "Access denied."})
                    await websocket.close()
                    return
                if not conv.is_active:
                    await websocket.send_json({"error": "Conversation closed."})
                    await websocket.close()
                    return
                other_user_id = str(conv.participant_two_id) if str(conv.participant_one_id) == sender_id_str else str(conv.participant_one_id)
                if await ModerationService.is_blocked(sender_id_str, other_user_id, verify_session):
                    await websocket.send_json({"error": "Blocked communication."})
                    await websocket.close()
                    return

            # If it's the initial auth handshake packet without content, acknowledge and wait
            if not content:
                await websocket.send_json({"status": "authenticated"})
                continue

            async with AsyncSessionLocal() as session:
                msg = Message(
                    conversation_id=id,
                    sender_id=sender_id_str,
                    content=content,
                    message_type="text",
                    created_at=datetime.utcnow()
                )
                session.add(msg)
                await session.commit()
                await session.refresh(msg)

                broadcast_data = {
                    "id": msg.id,
                    "conversation_id": msg.conversation_id,
                    "sender_id": msg.sender_id,
                    "content": msg.content,
                    "message_type": msg.message_type,
                    "created_at": msg.created_at.isoformat()
                }

                # Broadcast to all connected sockets in this conversation
                for client in active_connections.get(id, []):
                    try:
                        await client.send_json(broadcast_data)
                    except Exception:
                        pass

    except WebSocketDisconnect:
        pass
    finally:
        if id in active_connections and websocket in active_connections[id]:
            active_connections[id].remove(websocket)
            if not active_connections[id]:
                active_connections.pop(id, None)
