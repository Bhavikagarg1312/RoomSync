import os
import mimetypes
from fastapi import APIRouter, HTTPException, status, Query, Response
from app.core.config import settings
from app.core.security import verify_signed_storage_token

router = APIRouter(prefix="/storage", tags=["Storage & Media Delivery"])

@router.get("/public/{file_key:path}")
async def serve_public_media(file_key: str):
    """Serve publicly viewable media (e.g. listing cover photos, avatars)."""
    base_dir = os.path.join(settings.STORAGE_LOCAL_DIR, "public")
    file_path = os.path.abspath(os.path.join(base_dir, file_key))

    # Path traversal protection
    if not file_path.startswith(os.path.abspath(base_dir)):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    if not os.path.exists(file_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found.")

    mime_type, _ = mimetypes.guess_type(file_path)
    with open(file_path, "rb") as f:
        content = f.read()

    return Response(content=content, media_type=mime_type or "application/octet-stream")

@router.get("/private/{file_key:path}")
async def serve_private_media(
    file_key: str,
    token: str = Query(..., description="HMAC-SHA256 signed time-limited token")
):
    """
    Serve private documents (ownership proofs, ID proofs, fresh video recordings).
    Strict Invariant: Requires a valid, non-expired signed HMAC token!
    """
    if not verify_signed_storage_token(file_key, token):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: signed token is missing, invalid, or expired."
        )

    base_dir = os.path.join(settings.STORAGE_LOCAL_DIR, "private")
    file_path = os.path.abspath(os.path.join(base_dir, file_key))

    # Path traversal protection
    if not file_path.startswith(os.path.abspath(base_dir)):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    if not os.path.exists(file_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found.")

    mime_type, _ = mimetypes.guess_type(file_path)
    with open(file_path, "rb") as f:
        content = f.read()

    return Response(content=content, media_type=mime_type or "application/octet-stream")
