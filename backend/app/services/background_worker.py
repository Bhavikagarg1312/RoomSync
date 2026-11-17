import asyncio
import logging
from app.core.database import AsyncSessionLocal
from app.services.matching_service import MatchingService

logger = logging.getLogger("roomsync.worker")

async def application_expiry_worker(interval_seconds: int = 300):
    """
    Background worker that runs every `interval_seconds` (default 5 minutes)
    to enforce:
    1. 7-day application expiry for pending host reviews.
    2. 48-hour seeker confirmation deadline for host-accepted applications.
    """
    logger.info("Application expiry background worker started.")
    while True:
        try:
            async with AsyncSessionLocal() as session:
                expired_count = await MatchingService.check_and_expire_applications(session)
                if expired_count > 0:
                    logger.info(f"Background worker expired {expired_count} application(s).")
        except Exception as e:
            logger.error(f"Error in background expiry worker: {e}")
        
        await asyncio.sleep(interval_seconds)
