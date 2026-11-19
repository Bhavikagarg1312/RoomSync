#!/usr/bin/env python
"""Idempotent demo data seed script for RoomSync.

Runs with the same code path for SQLite (default) or PostgreSQL
when `DATABASE_URL` points to a PostgreSQL instance.
The script:
1. Creates a demo admin user (+911234567890).
2. Creates two demo regular users (seeker & host) with mock OTP-enabled numbers.
3. Inserts a few synthetic property listings owned by the demo host.
All inserts are idempotent so the script can be executed repeatedly
without creating duplicates.
"""
import asyncio
from datetime import datetime
from sqlalchemy import func, select
from app.core.database import AsyncSessionLocal, Base, engine
from app.models.user import User, UserProfile, UserRole, RoommatePreference
from app.models.listing import Property
from app.core.config import settings

DEMO_USERS = [
    {"phone": "+911234567890", "full_name": "Demo Admin", "role": "admin"},
    {"phone": "+919876543210", "full_name": "Demo Seeker", "role": "seeker"},
    {"phone": "+919876543211", "full_name": "Demo Host", "role": "host"},
]

DEMO_LISTINGS = [
    {
        "title": "Cozy 1BHK near Saket",
        "description": "A fully furnished 1BHK, perfect for students.",
        "locality": "Saket",
        "city": "Delhi NCR",
        "approx_latitude": 28.525,
        "approx_longitude": 77.185,
        "exact_address": "Demo address, Saket, Delhi",
        "property_type": "1bhk",
        "room_type": "entire_flat",
        "total_rent": 12000,
        "rent_per_person": 12000,
        "security_deposit": 12000,
        "amenities": ["WiFi", "AC", "Power Backup"],
        "house_rules": ["No Smoking Inside"],
        "available_from": "2023-09-01",
    }
]

async def upsert_user(session, phone, full_name, role):
    result = await session.execute(select(User).where(User.phone == phone))
    user = result.scalars().first()
    if not user:
        user = User(
            phone=phone,
            phone_verified_at=func.now(),
            role_preference=role,
            is_active=True,
        )
        session.add(user)
        await session.flush()

    result_profile = await session.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = result_profile.scalars().first()
    if not profile:
        profile = UserProfile(
            user_id=user.id,
            full_name=full_name,
            occupation_type="student",
        )
        session.add(profile)

    result_pref = await session.execute(select(RoommatePreference).where(RoommatePreference.user_id == user.id))
    pref = result_pref.scalars().first()
    if not pref:
        pref = RoommatePreference(
            user_id=user.id,
            budget_min=5000,
            budget_max=25000,
            preferred_localities=["Saket", "Hauz Khas"],
        )
        session.add(pref)

    result_role = await session.execute(
        select(UserRole).where(UserRole.user_id == user.id, UserRole.role == role)
    )
    user_role = result_role.scalars().first()
    if not user_role:
        user_role = UserRole(
            user_id=user.id,
            role=role,
            is_active=True,
        )
        session.add(user_role)

    return user

async def upsert_listing(session, host_user):
    for data in DEMO_LISTINGS:
        stmt = select(Property).where(Property.title == data["title"], Property.host_id == host_user.id)
        res = await session.execute(stmt)
        if not res.scalars().first():
            prop = Property(
                host_id=host_user.id,
                title=data["title"],
                description=data["description"],
                locality=data["locality"],
                city=data["city"],
                approx_latitude=data["approx_latitude"],
                approx_longitude=data["approx_longitude"],
                exact_address=data["exact_address"],
                property_type=data["property_type"],
                room_type=data["room_type"],
                total_rent=data["total_rent"],
                rent_per_person=data["rent_per_person"],
                security_deposit=data["security_deposit"],
                amenities=data["amenities"],
                house_rules=data["house_rules"],
                available_from=data["available_from"],
            )
            session.add(prop)

async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        users = {}
        for u in DEMO_USERS:
            users[u["role"]] = await upsert_user(session, u["phone"], u["full_name"], u["role"])
        await upsert_listing(session, users["host"])
        await session.commit()
        print("✅ Demo data seeded (idempotent).")

if __name__ == "__main__":
    asyncio.run(main())
