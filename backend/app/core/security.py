import hmac
import hashlib
import time
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from jose import jwt, JWTError
from app.core.config import settings

ALGORITHM = "HS256"

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a signed JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    """Decode and validate a JWT access token."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

def generate_signed_storage_token(file_key: str, expires_in_seconds: int = 300) -> str:
    """
    Generate an HMAC-SHA256 time-limited signature token for private storage access.
    Expires in 300 seconds (5 minutes) by default.
    """
    expiry_timestamp = int(time.time()) + expires_in_seconds
    message = f"{file_key}:{expiry_timestamp}".encode('utf-8')
    signature = hmac.new(settings.SECRET_KEY.encode('utf-8'), message, hashlib.sha256).hexdigest()
    return f"{expiry_timestamp}.{signature}"

def verify_signed_storage_token(file_key: str, token: str) -> bool:
    """
    Verify the validity and expiration of an HMAC-SHA256 storage token.
    """
    try:
        parts = token.split('.')
        if len(parts) != 2:
            return False
        expiry_timestamp = int(parts[0])
        provided_signature = parts[1]
        
        # Check expiration
        if int(time.time()) > expiry_timestamp:
            return False
            
        message = f"{file_key}:{expiry_timestamp}".encode('utf-8')
        expected_signature = hmac.new(settings.SECRET_KEY.encode('utf-8'), message, hashlib.sha256).hexdigest()
        return hmac.compare_digest(provided_signature, expected_signature)
    except Exception:
        return False
