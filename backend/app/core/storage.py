import os
import shutil
from abc import ABC, abstractmethod
from typing import Optional
from app.core.config import settings
from app.core.security import generate_signed_storage_token

class IStorageService(ABC):
    """Abstract storage interface for RoomSync."""
    
    @abstractmethod
    async def save_file(self, file_key: str, content: bytes, content_type: str, is_private: bool = True) -> str:
        """Save bytes and return storage key."""
        pass

    @abstractmethod
    def get_url(self, file_key: str, is_private: bool = True, expires_in: int = 300) -> str:
        """Generate access URL. For private files, generates a time-limited signed URL."""
        pass

    @abstractmethod
    async def get_file_bytes(self, file_key: str, is_private: bool = True) -> Optional[bytes]:
        """Retrieve raw file content."""
        pass

class LocalStorageService(IStorageService):
    """
    Local filesystem storage with signed-token URL generation.
    Ideal for zero-dependency local development while enforcing strict privacy invariants.
    """
    def __init__(self, base_dir: str = settings.STORAGE_LOCAL_DIR):
        self.base_dir = base_dir
        self.public_dir = os.path.join(base_dir, "public")
        self.private_dir = os.path.join(base_dir, "private")
        os.makedirs(self.public_dir, exist_ok=True)
        os.makedirs(self.private_dir, exist_ok=True)

    async def save_file(self, file_key: str, content: bytes, content_type: str, is_private: bool = True) -> str:
        target_dir = self.private_dir if is_private else self.public_dir
        file_path = os.path.join(target_dir, file_key)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        with open(file_path, "wb") as f:
            f.write(content)
        return file_key

    def get_url(self, file_key: str, is_private: bool = True, expires_in: int = 300) -> str:
        if not is_private:
            return f"/api/v1/storage/public/{file_key}"
        token = generate_signed_storage_token(file_key, expires_in_seconds=expires_in)
        return f"/api/v1/storage/private/{file_key}?token={token}"

    async def get_file_bytes(self, file_key: str, is_private: bool = True) -> Optional[bytes]:
        target_dir = self.private_dir if is_private else self.public_dir
        file_path = os.path.join(target_dir, file_key)
        if not os.path.exists(file_path):
            return None
        with open(file_path, "rb") as f:
            return f.read()

class S3StorageService(IStorageService):
    """
    Production-grade S3 / MinIO storage implementation.
    Generates standard S3 presigned URLs.
    """
    def __init__(self):
        # Dynamically imported so boto3 is only required if S3 mode is explicitly configured
        try:
            import boto3
            from botocore.client import Config
            self.s3_client = boto3.client(
                's3',
                endpoint_url=settings.S3_ENDPOINT_URL,
                aws_access_key_id=settings.S3_ACCESS_KEY,
                aws_secret_access_key=settings.S3_SECRET_KEY,
                config=Config(signature_version='s3v4')
            )
            self.public_bucket = settings.S3_BUCKET_PUBLIC
            self.private_bucket = settings.S3_BUCKET_PRIVATE
        except ImportError:
            raise RuntimeError("boto3 is required for S3StorageService. Install boto3 or set STORAGE_BACKEND=local.")

    async def save_file(self, file_key: str, content: bytes, content_type: str, is_private: bool = True) -> str:
        bucket = self.private_bucket if is_private else self.public_bucket
        self.s3_client.put_object(
            Bucket=bucket,
            Key=file_key,
            Body=content,
            ContentType=content_type
        )
        return file_key

    def get_url(self, file_key: str, is_private: bool = True, expires_in: int = 300) -> str:
        bucket = self.private_bucket if is_private else self.public_bucket
        if not is_private:
            return f"{settings.S3_ENDPOINT_URL}/{bucket}/{file_key}"
        return self.s3_client.generate_presigned_url(
            'get_object',
            Params={'Bucket': bucket, 'Key': file_key},
            ExpiresIn=expires_in
        )

    async def get_file_bytes(self, file_key: str, is_private: bool = True) -> Optional[bytes]:
        bucket = self.private_bucket if is_private else self.public_bucket
        try:
            response = self.s3_client.get_object(Bucket=bucket, Key=file_key)
            return response['Body'].read()
        except Exception:
            return None

def get_storage_service() -> IStorageService:
    """Dependency provider for storage service based on configuration."""
    if settings.STORAGE_BACKEND == "s3":
        return S3StorageService()
    return LocalStorageService()
