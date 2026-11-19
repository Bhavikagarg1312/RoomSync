import math
import uuid
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user, get_optional_user
from app.core.storage import get_storage_service, IStorageService
from app.schemas.listing import ListingCreate, ListingPublicResponse, PropertyMediaResponse
from app.models.listing import Property, PropertyMedia, FreshVideoChallenge
from app.models.application import Application, Match
from app.models.user import User
from app.models.trust import Verification
from app.services.trust_service import TrustService

router = APIRouter(prefix="/listings", tags=["Listings & Discovery"])

def snap_to_anti_triangulation_grid(lat: float, lon: float) -> (float, float):
    """
    Deterministic Spatial Grid Snapping:
    Snaps exact coordinates to a fixed ~500m spatial grid centroid.
    Ensures repeated queries return the exact same fuzzy center,
    completely preventing statistical location triangulation.
    """
    # 0.0045 degrees latitude is roughly 500 meters
    grid_size = 0.0045
    snapped_lat = round(lat / grid_size) * grid_size
    snapped_lon = round(lon / grid_size) * grid_size
    return round(snapped_lat, 6), round(snapped_lon, 6)

@router.post("", response_model=ListingPublicResponse)
async def create_listing(
    payload: ListingCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Host creates a new listing. Exact address is stored privately."""
    # Deterministic grid snapping for anti-triangulation
    raw_lat = payload.approx_latitude or 28.5244  # Default Saket latitude
    raw_lon = payload.approx_longitude or 77.2167  # Default Saket longitude
    snapped_lat, snapped_lon = snap_to_anti_triangulation_grid(raw_lat, raw_lon)

    prop = Property(
        host_id=current_user.id,
        title=payload.title,
        description=payload.description,
        locality=payload.locality,
        city=payload.city,
        approx_latitude=snapped_lat,
        approx_longitude=snapped_lon,
        approx_radius_meters=500,
        exact_address=payload.exact_address,
        property_type=payload.property_type,
        room_type=payload.room_type,
        total_rent=payload.total_rent,
        rent_per_person=payload.rent_per_person,
        security_deposit=payload.security_deposit,
        maintenance_charges=payload.maintenance_charges,
        brokerage_charges=payload.brokerage_charges,
        furnishing_status=payload.furnishing_status,
        total_bedrooms=payload.total_bedrooms,
        total_bathrooms=payload.total_bathrooms,
        available_beds=payload.available_beds,
        current_occupants=payload.current_occupants,
        host_relationship=payload.host_relationship,
        amenities=payload.amenities,
        house_rules=payload.house_rules,
        min_stay_months=payload.min_stay_months,
        available_from=payload.available_from,
        status="active"
    )
    db.add(prop)
    await db.commit()
    await db.refresh(prop)

    # Return response with exact address masked
    return ListingPublicResponse(
        id=prop.id,
        host_id=prop.host_id,
        title=prop.title,
        description=prop.description,
        locality=prop.locality,
        city=prop.city,
        approx_latitude=prop.approx_latitude,
        approx_longitude=prop.approx_longitude,
        approx_radius_meters=prop.approx_radius_meters,
        exact_address=None,  # Masked!
        property_type=prop.property_type,
        room_type=prop.room_type,
        total_rent=float(prop.total_rent),
        rent_per_person=float(prop.rent_per_person),
        security_deposit=float(prop.security_deposit),
        maintenance_charges=float(prop.maintenance_charges),
        brokerage_charges=float(prop.brokerage_charges),
        furnishing_status=prop.furnishing_status,
        total_bedrooms=prop.total_bedrooms,
        total_bathrooms=prop.total_bathrooms,
        available_beds=prop.available_beds,
        current_occupants=prop.current_occupants,
        host_relationship=prop.host_relationship,
        amenities=prop.amenities or [],
        house_rules=prop.house_rules or [],
        min_stay_months=prop.min_stay_months,
        available_from=prop.available_from,
        status=prop.status,
        created_at=prop.created_at.isoformat()
    )

@router.get("", response_model=List[ListingPublicResponse])
async def search_listings(
    locality: Optional[str] = Query(None),
    max_rent: Optional[float] = Query(None),
    property_type: Optional[str] = Query(None),
    room_type: Optional[str] = Query(None),
    furnishing: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Search and filter active listings in Delhi NCR.
    Strict Invariant: exact_address is always None on public search endpoints.
    """
    stmt = (
        select(Property)
        .where(Property.status == "active")
        .options(
            selectinload(Property.media),
            selectinload(Property.host).selectinload(User.profile)
        )
    )

    if locality and locality.strip():
        stmt = stmt.where(Property.locality.ilike(f"%{locality.strip()}%"))
    if max_rent:
        stmt = stmt.where(Property.rent_per_person <= max_rent)
    if property_type:
        stmt = stmt.where(Property.property_type == property_type)
    if room_type:
        stmt = stmt.where(Property.room_type == room_type)
    if furnishing:
        stmt = stmt.where(Property.furnishing_status == furnishing)

    res = await db.execute(stmt)
    properties = res.scalars().all()

    storage = get_storage_service()
    output = []

    for p in properties:
        cover_url = None
        media_list = []
        for m in p.media:
            m_url = storage.get_url(m.storage_key, is_private=False)
            if m.is_cover or not cover_url:
                cover_url = m_url
            media_list.append(
                PropertyMediaResponse(
                    id=m.id,
                    media_type=m.media_type,
                    url=m_url,
                    is_cover=m.is_cover,
                    duplicate_flag=m.duplicate_flag
                )
            )

        output.append(
            ListingPublicResponse(
                id=p.id,
                host_id=p.host_id,
                title=p.title,
                description=p.description,
                locality=p.locality,
                city=p.city,
                approx_latitude=p.approx_latitude,
                approx_longitude=p.approx_longitude,
                approx_radius_meters=p.approx_radius_meters,
                exact_address=None,  # Invariant: Never shown on search!
                property_type=p.property_type,
                room_type=p.room_type,
                total_rent=float(p.total_rent),
                rent_per_person=float(p.rent_per_person),
                security_deposit=float(p.security_deposit),
                maintenance_charges=float(p.maintenance_charges),
                brokerage_charges=float(p.brokerage_charges),
                furnishing_status=p.furnishing_status,
                total_bedrooms=p.total_bedrooms,
                total_bathrooms=p.total_bathrooms,
                available_beds=p.available_beds,
                current_occupants=p.current_occupants,
                host_relationship=p.host_relationship,
                amenities=p.amenities or [],
                house_rules=p.house_rules or [],
                min_stay_months=p.min_stay_months,
                available_from=p.available_from,
                status=p.status,
                created_at=p.created_at.isoformat(),
                cover_image_url=cover_url,
                media=media_list,
                host_name=p.host.profile.full_name if p.host and p.host.profile else "Host",
                host_avatar=p.host.profile.avatar_url if p.host and p.host.profile else None
            )
        )

    return output

@router.get("/{id}")
async def get_listing_detail(
    id: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve listing details and itemised Trust Card.
    Strict Address Privacy Invariant:
    exact_address is ONLY included if:
    1. The viewer is the listing's host.
    2. The viewer is a seeker with a 'confirmed_match' where exact_address_shared is TRUE.
    """
    # Allow direct UUID lookup or friendly reference for demo Saket listing
    lookup_condition = Property.id == id
    if id == "list-saket-01":
        lookup_condition = or_(Property.id == id, and_(Property.locality == "Saket", Property.status == "active"))

    stmt = (
        select(Property)
        .where(lookup_condition)
        .options(
            selectinload(Property.media),
            selectinload(Property.host).selectinload(User.profile),
            selectinload(Property.video_challenges)
        )
    )
    res = await db.execute(stmt)
    p = res.scalars().first()
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found.")

    # Check permission to see exact address
    can_see_exact_address = False
    if current_user:
        if current_user.id == p.host_id:
            can_see_exact_address = True
        else:
            # Check if there is an active match with address shared
            stmt_match = select(Match).where(
                Match.property_id == p.id,
                Match.seeker_id == current_user.id,
                Match.exact_address_shared == True,
                Match.status == "active"
            )
            res_match = await db.execute(stmt_match)
            if res_match.scalars().first():
                can_see_exact_address = True

    storage = get_storage_service()
    media_list = []
    for m in p.media:
        media_list.append({
            "id": m.id,
            "media_type": m.media_type,
            "url": storage.get_url(m.storage_key, is_private=False),
            "is_cover": m.is_cover,
            "duplicate_flag": m.duplicate_flag
        })

    # Trust Card for this listing
    trust_card = await TrustService.get_trust_card(p.id, "property", db)

    # Fresh video check status
    fresh_video_verified = any(v.status == "verified" for v in p.video_challenges)

    return {
        "id": p.id,
        "host_id": p.host_id,
        "title": p.title,
        "description": p.description,
        "locality": p.locality,
        "city": p.city,
        "approx_latitude": p.approx_latitude,
        "approx_longitude": p.approx_longitude,
        "approx_radius_meters": p.approx_radius_meters,
        "exact_address": p.exact_address if can_see_exact_address else None,
        "can_see_exact_address": can_see_exact_address,
        "property_type": p.property_type,
        "room_type": p.room_type,
        "total_rent": float(p.total_rent),
        "rent_per_person": float(p.rent_per_person),
        "security_deposit": float(p.security_deposit),
        "maintenance_charges": float(p.maintenance_charges),
        "brokerage_charges": float(p.brokerage_charges),
        "furnishing_status": p.furnishing_status,
        "total_bedrooms": p.total_bedrooms,
        "total_bathrooms": p.total_bathrooms,
        "available_beds": p.available_beds,
        "current_occupants": p.current_occupants,
        "host_relationship": p.host_relationship,
        "amenities": p.amenities or [],
        "house_rules": p.house_rules or [],
        "min_stay_months": p.min_stay_months,
        "available_from": p.available_from,
        "status": p.status,
        "created_at": p.created_at.isoformat(),
        "media": media_list,
        "host_name": p.host.profile.full_name if p.host and p.host.profile else "Host",
        "host_avatar": p.host.profile.avatar_url if p.host and p.host.profile else None,
        "fresh_video_verified": fresh_video_verified,
        "trust_card": trust_card
    }

@router.post("/{id}/media")
async def upload_listing_media(
    id: str,
    file: UploadFile = File(...),
    is_cover: bool = Query(False),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Host uploads a listing image.
    Perceptual Hashing (pHash):
    Calculates image perceptual hash and screens for duplicates.
    Flagged images are routed to staff review and are NEVER auto-banned.
    """
    stmt = select(Property).where(Property.id == id, Property.host_id == current_user.id)
    res = await db.execute(stmt)
    prop = res.scalars().first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found or unauthorized.")

    content = await file.read()
    storage = get_storage_service()

    file_ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    storage_key = f"properties/{id}/{uuid.uuid4()}.{file_ext}"

    # Calculate pHash
    phash = TrustService.compute_image_phash(content)
    is_duplicate = await TrustService.screen_duplicate_image(phash, db)

    # Save to storage (public for listing gallery)
    await storage.save_file(storage_key, content, file.content_type, is_private=False)

    media = PropertyMedia(
        property_id=prop.id,
        media_type="photo",
        storage_key=storage_key,
        is_cover=is_cover,
        perceptual_hash=phash,
        duplicate_flag=is_duplicate
    )
    db.add(media)
    await db.commit()
    await db.refresh(media)

    return {
        "id": media.id,
        "storage_key": storage_key,
        "url": storage.get_url(storage_key, is_private=False),
        "is_cover": media.is_cover,
        "duplicate_flag": media.duplicate_flag,
        "message": "Image uploaded successfully." + (" Note: Duplicate similarity detected; flagged for staff quality review." if is_duplicate else "")
    }
