import asyncio
import os
import sys
from datetime import datetime, timedelta

# Ensure backend root is on Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from sqlalchemy import select
from app.core.database import AsyncSessionLocal, engine, Base
from app.core.storage import get_storage_service
from app.models.user import User, UserProfile, UserRole, RoommatePreference, ConsentRecord
from app.models.listing import Property, PropertyMedia, FreshVideoChallenge
from app.models.application import Application, Match
from app.models.chat import Conversation, Message
from app.models.trust import Verification, TrustEvent
from app.models.safety import AuditLog, ModerationCase

async def seed_delhi_ncr_data():
    print("🌱 Initializing RoomSync Delhi NCR Seed Database...")

    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # Check if already seeded
        res = await db.execute(select(User).where(User.phone == "+919876543210"))
        if res.scalars().first():
            print("Database already seeded. Skipping.")
            return

        print("Creating User Accounts...")
        # 1. Host A (Aarav Sharma - Host in Saket)
        host_a = User(
            phone="+919876543210",
            phone_verified_at=datetime.utcnow(),
            role_preference="host",
            is_active=True
        )
        db.add(host_a)
        await db.flush()

        db.add(UserProfile(
            user_id=host_a.id,
            full_name="Aarav Sharma",
            occupation_type="working_professional",
            institution_name="Zomato India (Gurugram)",
            bio="Friendly marketing professional looking for a clean, non-smoking flatmate in Saket."
        ))
        db.add(RoommatePreference(
            user_id=host_a.id,
            budget_min=12000,
            budget_max=18000,
            preferred_localities=["Saket", "Malviya Nagar"],
            sleep_schedule="early_bird",
            cleanliness_level="neat_freak",
            smoking_policy="non_smoker",
            drinking_policy="social",
            food_preference="vegetarian"
        ))
        db.add(UserRole(user_id=host_a.id, role="seeker"))
        db.add(UserRole(user_id=host_a.id, role="host"))

        # 2. Seeker B (Priya Verma - Student in South Delhi)
        seeker_b = User(
            phone="+919876543211",
            phone_verified_at=datetime.utcnow(),
            role_preference="seeker",
            is_active=True
        )
        db.add(seeker_b)
        await db.flush()

        db.add(UserProfile(
            user_id=seeker_b.id,
            full_name="Priya Verma",
            occupation_type="student",
            institution_name="Delhi University (South Campus)",
            bio="Postgraduate economics student at DU. Quiet, respectful, studying for exams."
        ))
        db.add(RoommatePreference(
            user_id=seeker_b.id,
            budget_min=10000,
            budget_max=16000,
            preferred_localities=["Saket", "Hauz Khas", "Green Park"],
            sleep_schedule="early_bird",
            cleanliness_level="neat_freak",
            smoking_policy="non_smoker",
            drinking_policy="non_drinker",
            food_preference="vegetarian"
        ))
        db.add(UserRole(user_id=seeker_b.id, role="seeker"))
        db.add(UserRole(user_id=seeker_b.id, role="host"))

        # 3. User C (Rohan Malhotra - Unrelated User in Laxmi Nagar)
        user_c = User(
            phone="+919876543212",
            phone_verified_at=datetime.utcnow(),
            role_preference="seeker",
            is_active=True
        )
        db.add(user_c)
        await db.flush()

        db.add(UserProfile(
            user_id=user_c.id,
            full_name="Rohan Malhotra",
            occupation_type="working_professional",
            institution_name="Tech Mahindra (Noida)",
            bio="Software engineer commuting to Noida Sec 62."
        ))
        db.add(UserRole(user_id=user_c.id, role="seeker"))

        # 4. Moderator Staff (Kavita Rao)
        moderator = User(
            phone="+919876543299",
            phone_verified_at=datetime.utcnow(),
            role_preference="host",
            is_active=True
        )
        db.add(moderator)
        await db.flush()

        db.add(UserProfile(
            user_id=moderator.id,
            full_name="Kavita Rao",
            occupation_type="working_professional",
            institution_name="RoomSync Trust Operations",
            bio="Official RoomSync Delhi NCR Moderator."
        ))
        db.add(UserRole(user_id=moderator.id, role="moderator"))
        db.add(UserRole(user_id=moderator.id, role="admin"))

        print("Adding Verifications & Trust Cards...")
        # Add demo verifications for Host A
        db.add(Verification(
            target_type="user",
            target_id=host_a.id,
            check_type="phone_otp",
            status="passed",
            method="SMS_OTP",
            evidence_summary="Phone number verified via OTP on 18 Nov 2026.",
            limitations_disclaimer="Confirms phone ownership only; does not verify identity."
        ))
        db.add(Verification(
            target_type="user",
            target_id=host_a.id,
            check_type="demo_id",
            status="passed",
            method="DEMO_SIMULATOR",
            evidence_summary="Aadhaar Card (Simulated) verified for Aarav Sharma.",
            limitations_disclaimer="Demo verification — not a real identity check. For prototype demonstration only."
        ))

        # Add demo verifications for Seeker B
        db.add(Verification(
            target_type="user",
            target_id=seeker_b.id,
            check_type="phone_otp",
            status="passed",
            method="SMS_OTP",
            evidence_summary="Phone number verified via OTP on 18 Nov 2026.",
            limitations_disclaimer="Confirms phone ownership only."
        ))
        db.add(Verification(
            target_type="user",
            target_id=seeker_b.id,
            check_type="college_affiliation",
            status="passed",
            method="DOCUMENT_UPLOAD",
            evidence_summary="Delhi University Student ID card verified by staff.",
            limitations_disclaimer="Confirms student ID card was submitted; does not guarantee academic standing."
        ))

        print("Creating Fictional Delhi NCR Listings...")
        # 1. Saket 2BHK (Active Listing by Host A)
        prop_saket = Property(
            host_id=host_a.id,
            title="Sunny 2BHK in Saket Block J — Private Room for Flatmate",
            description="Looking for a flatmate in a spacious 2BHK near Select CITYWALK and Saket Metro Station. High-speed WiFi, modern kitchen, and 24/7 security.",
            locality="Saket",
            city="Delhi NCR",
            approx_latitude=28.5244,
            approx_longitude=77.2167,
            approx_radius_meters=500,
            exact_address="J-Block, Plot 42, 2nd Floor, Saket, New Delhi 110017",
            property_type="2bhk",
            room_type="private_room",
            total_rent=28000.0,
            rent_per_person=14000.0,
            security_deposit=28000.0,
            maintenance_charges=1500.0,
            brokerage_charges=0.0,
            furnishing_status="fully_furnished",
            total_bedrooms=2,
            total_bathrooms=2,
            available_beds=1,
            current_occupants=1,
            host_relationship="existing_tenant",
            amenities=["High-Speed WiFi", "Air Conditioning", "Power Backup", "RO Water Purifier", "Washing Machine"],
            house_rules=["No Smoking Inside", "Visitors Allowed on Weekends", "Keep Common Areas Clean"],
            min_stay_months=6,
            available_from="2026-12-01",
            status="active"
        )
        db.add(prop_saket)
        await db.flush()

        # Add property verification & fresh video challenge for Saket
        challenge_saket = FreshVideoChallenge(
            property_id=prop_saket.id,
            host_id=host_a.id,
            challenge_code="SYNC-7429",
            issued_at=datetime.utcnow() - timedelta(hours=2),
            expires_at=datetime.utcnow() + timedelta(minutes=15),
            submitted_at=datetime.utcnow() - timedelta(hours=1, minutes=50),
            media_storage_key="challenges/saket_demo_walkthrough.mp4",
            status="verified",
            disclaimer="Proves recency of physical access only; does not prove property ownership or lease authority."
        )
        db.add(challenge_saket)

        db.add(Verification(
            target_type="property",
            target_id=prop_saket.id,
            check_type="fresh_video",
            status="passed",
            method="VIDEO_CHALLENGE",
            evidence_summary="Fresh walkthrough video recorded with code SYNC-7429 submitted within 10 minutes of issuance.",
            limitations_disclaimer="Confirms physical presence at recording time only; does not prove title or legal right to lease."
        ))

        # 2. Hauz Khas 1BHK (Closed Listing by Host A)
        prop_hk = Property(
            host_id=host_a.id,
            title="Studio Apartment near Hauz Khas Village",
            description="Quiet studio apartment near deer park.",
            locality="Hauz Khas",
            city="Delhi NCR",
            approx_latitude=28.5494,
            approx_longitude=77.2001,
            approx_radius_meters=500,
            exact_address="House 18, Hauz Khas Village, New Delhi 110016",
            property_type="1bhk",
            room_type="entire_flat",
            total_rent=22000.0,
            rent_per_person=22000.0,
            security_deposit=22000.0,
            maintenance_charges=1000.0,
            furnishing_status="semi_furnished",
            available_beds=0,
            current_occupants=1,
            host_relationship="owner",
            amenities=["WiFi", "Power Backup"],
            house_rules=["Quiet hours after 11 PM"],
            min_stay_months=11,
            available_from="2026-11-01",
            status="closed"  # Closed listing for testing!
        )
        db.add(prop_hk)

        # 3. Noida Sector 62 3BHK (Active Listing)
        prop_noida = Property(
            host_id=host_a.id,
            title="Shared Room in Noida Sector 62 IT Hub",
            description="Ideal for professionals working in Sector 62 / Electronic City. Close to metro.",
            locality="Noida Sector 62",
            city="Delhi NCR",
            approx_latitude=28.6258,
            approx_longitude=77.3653,
            approx_radius_meters=500,
            exact_address="Tower B, Sector 62, Noida 201309",
            property_type="3bhk",
            room_type="shared_room",
            total_rent=33000.0,
            rent_per_person=11000.0,
            security_deposit=22000.0,
            maintenance_charges=2000.0,
            furnishing_status="fully_furnished",
            available_beds=2,
            current_occupants=2,
            host_relationship="existing_tenant",
            amenities=["WiFi", "AC", "Gym", "Swimming Pool"],
            house_rules=["No Late Night Parties"],
            min_stay_months=6,
            available_from="2026-12-15",
            status="active"
        )
        db.add(prop_noida)

        # 4. Gurugram Cyber Hub 2BHK (Active Listing)
        prop_gurugram = Property(
            host_id=host_a.id,
            title="Modern 2BHK near Cyber Hub & Phase 2 Rapid Metro",
            description="Luxury apartment walking distance to Cyber City corporate offices.",
            locality="Gurugram Cyber Hub",
            city="Delhi NCR",
            approx_latitude=28.4950,
            approx_longitude=77.0895,
            approx_radius_meters=500,
            exact_address="DLF Phase 2, Gurugram 122002",
            property_type="2bhk",
            room_type="private_room",
            total_rent=36000.0,
            rent_per_person=18000.0,
            security_deposit=36000.0,
            maintenance_charges=2500.0,
            furnishing_status="fully_furnished",
            available_beds=1,
            current_occupants=1,
            host_relationship="owner",
            amenities=["High-Speed WiFi", "Central AC", "Covered Parking", "Lift"],
            house_rules=["No Pets", "Smoking on Balcony Only"],
            min_stay_months=6,
            available_from="2026-12-01",
            status="active"
        )
        db.add(prop_gurugram)

        # 5. Mukherjee Nagar Student Room (Active Listing)
        prop_mn = Property(
            host_id=host_a.id,
            title="Student-Friendly Room in Mukherjee Nagar for UPSC Aspirants",
            description="Study environment with library desk, high-speed internet and quiet atmosphere.",
            locality="Mukherjee Nagar",
            city="Delhi NCR",
            approx_latitude=28.7077,
            approx_longitude=77.2084,
            approx_radius_meters=500,
            exact_address="Batra Cinema Road, Mukherjee Nagar, Delhi 110009",
            property_type="1bhk",
            room_type="shared_room",
            total_rent=17000.0,
            rent_per_person=8500.0,
            security_deposit=8500.0,
            maintenance_charges=500.0,
            furnishing_status="semi_furnished",
            available_beds=1,
            current_occupants=1,
            host_relationship="existing_tenant",
            amenities=["Study Table", "RO Water", "WiFi", "Power Backup"],
            house_rules=["Strict Silence During Study Hours"],
            min_stay_months=3,
            available_from="2026-11-20",
            status="active"
        )
        db.add(prop_mn)

        print("Recording Initial Audit Logs...")
        db.add(AuditLog(
            actor_id=moderator.id,
            action="SYSTEM_INIT_SEED",
            resource_type="system",
            resource_id="delhi_ncr_seed",
            details={"description": "Initial fictional Delhi NCR database seed executed with test accounts."}
        ))

        await db.commit()
        print("✅ RoomSync Delhi NCR seed completed successfully!")

if __name__ == "__main__":
    asyncio.run(seed_delhi_ncr_data())
