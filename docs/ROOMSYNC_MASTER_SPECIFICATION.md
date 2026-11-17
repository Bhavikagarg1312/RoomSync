# RoomSync — Master Technical Specification (Approved & Updated)

> **Status:** APPROVED WITH OWNER CORRECTIONS  
> **Initial Market:** Delhi NCR, India (Mukherjee Nagar, Laxmi Nagar, Saket, Hauz Khas, Noida Sec 62, Gurugram, Dwarka, Rohini)  
> **Architecture:** Modular Monolith (FastAPI + Next.js + PostgreSQL/SQLite + Private Storage)

---

## 1. Approved Architecture & Core Directives

### 1.1 Mock OTP & Production Safeguards
*   **Local Development (`ENVIRONMENT=development`)**: Supports fixed OTP `123456` for rapid development without incurring SMS costs.
*   **Production Guard (`ENVIRONMENT=production`)**: Mock OTP is hard-disabled at the code level. Any attempt to use mock authentication in production raises a security exception.
*   **Interface Abstraction (`IAuthProvider`)**: Clean dependency injection interface so the app toggles between `MockAuthProvider` and `FirebaseAuthService` via configuration without code changes.

### 1.2 Anti-Triangulation 500m Approximate Location System
*   **Triangulation Prevention**: To prevent an attacker from computing the exact centroid of a property through repeated queries, RoomSync generates a single, deterministic fuzzy coordinate pair (`approx_latitude`, `approx_longitude`) at listing creation time (or snaps coordinates to a fixed 500m spatial grid).
*   **Consistent Response**: Every search query for that listing returns the exact same fuzzy center.
*   **Concealed Address**: The `exact_address` field is stripped (`null`) on all public endpoints and can only be accessed by a confirmed matched seeker if the host voluntarily shares it via `POST /api/v1/conversations/{id}/share-address`.

### 1.3 Fresh Video Challenge: Server-Generated 15-Minute Codes
*   Single-use server-generated challenge code (e.g., `SYNC-7429`) with an expiration timer of 15 minutes.
*   Single-use enforcement: Code transitions from `issued` to `submitted` upon upload; re-submissions are rejected.
*   Mandatory Trust Card disclaimer:
    > *"Fresh Video Verified: Recorded within challenge window. Limitations: Proves recency of physical access only; does not prove property ownership, lease authority, or absence of digital alterations."*

### 1.4 Image-Only Perceptual Hashing vs Video Deduplication
*   **Static Image Screening**: Uses perceptual hashing (`imagehash.phash`) on property photos. Similarities $\ge 90\%$ flag the media for manual staff review (`duplicate_flag = TRUE`).
*   **No Auto-Bans**: Automated flags never result in an automated ban or accusation.
*   **Video Deduplication Separation**: Video deduplication is recognized as a separate capability (requiring keyframe extraction or acoustic/visual fingerprinting) and is clearly documented as a future expansion, not claimed under pHash.

### 1.5 Next.js Release & Frontend Architecture
*   Responsive mobile-first layout with desktop optimization.
*   Dark mode support and English/Hindi dictionary architecture.
*   Current supported stable Next.js release with App Router.

---

## 2. Storage & Database Abstraction

*   **Storage Abstraction (`IStorageService`)**:
    *   `LocalStorageService`: Local disk storage with HMAC-SHA256 signed temporary URLs (5-minute expiry) for zero-setup development.
    *   `S3StorageService`: Direct compatibility with AWS S3 and MinIO private buckets with presigned URLs.
*   **Database Abstraction**:
    *   SQLAlchemy models supporting PostgreSQL with PostGIS for production, and SQLite with Python Haversine calculation for local development.

---

## 3. Double Opt-In State Machine Invariants

```text
[Seeker Applies] (7-day timer starts)
       │
       ▼
 [Host Review]
   ├── Reject ──────────► [Rejected] (Terminal)
   ├── Withdraw ────────► [Seeker Withdrawn] (Terminal)
   ├── 7-day timeout ───► [Expired] (Terminal)
   └── Accept ──────────► [Host Accepted] (48-hour Seeker confirmation window)
                                │
                                ├── Seeker Declines ──► [Seeker Withdrawn] (Terminal)
                                ├── 48h timeout ─────► [Expired] (Terminal)
                                └── Seeker Confirms ─► [Confirmed Match] ──► [Private Chat Unlocked]
```

*Invariants:*
*   Seekers cannot apply to their own listing (`CHECK (seeker_id != host_id)`).
*   Only one active application per seeker per listing.
*   Private chat is locked until `status == 'confirmed_match'`.
*   Phone sharing is strictly voluntary.
