import os
from typing import List
from pydantic_settings import BaseSettings

_PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
_DEFAULT_DB_FILE = os.path.join(_PROJECT_ROOT, "roomsync.db").replace("\\", "/")
_DEFAULT_STORAGE_DIR = os.path.join(_PROJECT_ROOT, "storage")

class Settings(BaseSettings):
    PROJECT_NAME: str = "RoomSync"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "demo")
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "roomsync-development-secret-key-change-in-production-2026")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days for dev convenience
    
    # Production Safeguard for Mock OTP
    # For local development defaults to True in demo mode; strictly disabled in production
    ALLOW_MOCK_OTP: bool = (
        os.getenv("ALLOW_MOCK_OTP", "true").lower() in ("true", "1", "yes")
        if os.getenv("ENVIRONMENT", "demo").lower() != "production"
        else False
    )
    
    # Database (Anchored to project root to avoid split databases when run from subdirectories)
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite+aiosqlite:///{_DEFAULT_DB_FILE}")
    
    # Storage Configuration
    STORAGE_BACKEND: str = os.getenv("STORAGE_BACKEND", "local")  # "local" or "s3"
    STORAGE_LOCAL_DIR: str = os.getenv("STORAGE_LOCAL_DIR", _DEFAULT_STORAGE_DIR)
    S3_BUCKET_PUBLIC: str = os.getenv("S3_BUCKET_PUBLIC", "roomsync-public")
    S3_BUCKET_PRIVATE: str = os.getenv("S3_BUCKET_PRIVATE", "roomsync-private")
    S3_ENDPOINT_URL: str = os.getenv("S3_ENDPOINT_URL", "http://localhost:9000")
    S3_ACCESS_KEY: str = os.getenv("S3_ACCESS_KEY", "minioadmin")
    S3_SECRET_KEY: str = os.getenv("S3_SECRET_KEY", "minioadmin")
    
    # Matching and Timers
    APPLICATION_EXPIRY_DAYS: int = 7
    SEEKER_CONFIRMATION_HOURS: int = 48
    FRESH_VIDEO_EXPIRY_MINUTES: int = 15
    LOCATION_FUZZ_RADIUS_METERS: int = 500
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "https://roomsync-frontend.vercel.app",
    ]
    
    # Delhi NCR Localities
    DELHI_NCR_LOCALITIES: List[str] = [
        "Saket",
        "Hauz Khas",
        "Mukherjee Nagar",
        "Laxmi Nagar",
        "Noida Sector 62",
        "Gurugram Cyber Hub",
        "Dwarka Sector 10",
        "Rohini Sector 15",
        "Janakpuri",
        "Green Park",
        "Malviya Nagar",
        "Kalu Sarai",
        "Greater Kailash"
    ]

    def model_post_init(self, __context):
        # Production secret key guard: prevent using development placeholder in production
        if self.ENVIRONMENT.lower() == "production" and self.SECRET_KEY == "roomsync-development-secret-key-change-in-production-2026":
            raise ValueError("SECRET_KEY must be set to a strong random value in production")
        # Ensure mock OTP is disabled in production (even if env var was true)
        if self.ENVIRONMENT.lower() == "production":
            self.ALLOW_MOCK_OTP = False

settings = Settings()
